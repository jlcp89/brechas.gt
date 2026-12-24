import { normalizar } from './busqueda.ts'
import { instituciones, type Institucion } from './instituciones.ts'

// Decide, solo por las palabras del titular, si una noticia habla de un ataque y a quién. Nadie revisa lo
// que elige: ante la duda, la deja fuera. DEVELOPMENT.md explica cómo cambiar las reglas y probarlas.
//
// Primero marca el titular: «#» donde habla de un ataque, «~» donde habla de una posible filtración y
// «<sat>» donde nombra a una entidad. Luego bastan unas pocas reglas cortas, y cada turno del recolector
// cabe en los diez milisegundos de procesador del plan gratuito.

/** Sube al cambiar las reglas o las instituciones: el recolector vuelve a clasificar lo que ya tenía. */
export const versionReglas = 1

const tipo = '(?:ciberneti[ck][oa]s?|informatic[oa]s?|de ciberseguridad)'
/** Palabras que ya hablan de un ataque informático. */
const ataque = [
  'ciber ?ataques?',
  `(?:ataques?|amenazas?|incidentes?|intrusion(?:es)?|vulneracion(?:es)?|vulnerabilidad(?:es)?) ${tipo}`,
  'hacke(?:o|os|ad[oa]s?|an|aron|ar)',
  'jaque(?:os|ad[oa]s?|aron|ar)',
  'hackers?(?: \\w+){0,4}? (?:atac|vulner|rob|filtr|extra|acced)\\w+',
  'ransomware',
].join('|')
/** Palabras que hablan de una filtración si al lado hay datos o sistemas: «robo de datos», no «robo de motos». */
const fuga = [
  'filtracion(?:es)?|filtrad[oa]s?|filtran|filtraron',
  'vulneracion(?:es)?|vulnerad[oa]s?|vulneran|vulneraron',
  'extraccion|extraen|extrajeron|intrusion(?:es)?|incidentes?',
  'rob(?:o|ad[oa]s?|an|aron)|expuest[oa]s?|exponen?|expusieron|exposicion',
].join('|')
const golpes = new RegExp(`\\b(?:(${ataque})|${fuga})\\b`, 'g')
const datos = [
  '(?:datos|credenciales|contrasenas|firmas electronicas|servidor(?:es)?|portal(?:es)?',
  'informacion (?:personal|confidencial|sensible|privada|bancaria)',
  'sistemas? (?:informaticos?|digital(?:es)?|electronicos?)',
  '(?:sitios?|paginas?) web|registros (?:vehiculares|sanitarios|medicos))',
].join('|')
// Hasta cuarenta letras entre una y otra. «Robo de motos baja, según datos de la PNC» no es una filtración.
const cerca = '(?:(?!segun )[^.,:;?]){0,40}?'
const fugaDeDatos = new RegExp(`~${cerca}\\b${datos}\\b|\\b${datos}\\b${cerca}~`)

/** El titular en minúsculas, sin tildes ni comillas, con los ataques marcados. */
const marcar = (titulo: string) =>
  normalizar(titulo)
    .replace(/["'“”«»‘’<>#~]/g, '')
    .replace(/\s+/g, ' ')
    .replace(golpes, (_, esAtaque) => (esAtaque ? '#' : '~'))
const hablaDeAtaque = (marcado: string) => marcado.includes('#') || fugaDeDatos.test(marcado)

/** ¿Habla de un ataque o de una filtración? Es lo que se guarda, nombre o no a una entidad conocida. */
export const pareceIncidente = (titulo: string) => hablaDeAtaque(marcar(titulo))

const porNombre = new Map<string, Institucion>()
const porNombreCorto = new Map<string, Institucion>()
for (const institucion of instituciones) {
  for (const nombre of institucion.alias.split('|')) porNombre.set(nombre, institucion)
  if (institucion.sujeto) porNombreCorto.set(institucion.sujeto, institucion)
}
/** «Registro general de la propiedad» son seis palabras; el más largo, siete. */
const masLargo = Math.max(...[...porNombre.keys()].map((nombre) => nombre.split(' ').length))

/** Cada entidad que nombra el titular, con lo que tiene delante y detrás. El nombre más largo gana. */
function menciones(marcado: string) {
  const palabras = [...marcado.matchAll(/[a-z0-9&]+/g)]
  const encontradas: { institucion: Institucion; corto: boolean; antes: string; despues: string }[] = []
  for (let i = 0; i < palabras.length; i++) {
    const desde = palabras[i].index
    for (let n = Math.min(masLargo, palabras.length - i); n > 0; n--) {
      const hasta = palabras[i + n - 1].index + palabras[i + n - 1][0].length
      const nombre = marcado.slice(desde, hasta)
      const institucion = porNombre.get(nombre) ?? porNombreCorto.get(nombre)
      if (!institucion) continue
      const corto = !porNombre.has(nombre)
      encontradas.push({
        institucion,
        corto,
        antes: marcado.slice(0, desde),
        despues: marcado.slice(hasta),
      })
      i += n - 1
      break
    }
  }
  return encontradas
}

/** Consejos, simulacros, leyes y congresos: hablan de ataques que no han ocurrido. */
const preventivo =
  /\b(?:evitar|prevenir|prevencion de|contra|riesgos? de|simulacro de|protegerse de)(?: (?!el |la )\w+){0,2} [#~]|\bcongreso (?:de (?!la republica)|sobre |\w+al\b|latinoamericano)/
/** La SAT de México y el Ministerio de Salud de Costa Rica se llaman igual que los de aquí. */
const deFuera =
  /\b(?:mexic\w+|salvador\w*|hondur\w+|costa rica|costarricens\w+|nicaragu\w+|panam\w+|colombi\w+|ecuator\w+|ecuador|peru\w*|bolivi\w+|chile\w*|argentin\w+|paragua\w+|urugua\w+|venez\w+|brasil\w*|dominican\w+|espan(?:a|ol\w*))\b/
/** «Tras hackeos a otras instituciones»: la que habla no es la atacada. */
const aOtras =
  /[#~][^.,:;?]{0,20}? (?:a|en|de|contra) (?:las |los )?(?:otr[oa]s|vari[oa]s|instituciones|entidades|universidades|empresas|bancos)\b/
/** Entre el ataque y el nombre: «no afectó a la SAT», «página falsa del IGSS». */
const desmentido = /\b(?:no|ni|sin|fals[oa]s?|otr[oa]s)\b/

// «Hackeo a la PGN y a la SIT» o «ciberataque a registros de la Digecam». De quien suele investigar, como el
// Ejército, solo si va muy cerca: «hackeo a Digecam en plena creación del comando del Ejército» no es suyo.
const aQuien = '(?:al?|del?|en|contra)(?: el| la| los| las)?(?: (?:banco|empresa|grupo|universidad))? $'
const esObjeto = new RegExp(`[#~][^.,:;?]{0,80}? ${aQuien}`)
const esObjetoCercano = new RegExp(`[#~][^.,:;?]{0,24}? ${aQuien}`)
/** «Digecam tras hackeo». */
const vieneDespues = /^,? (?:tras|luego de|despues de) (?:un |el |la |posible |supuesto )*[#~]/
/** Verbos de quien habla de su propio ataque: «Usac confirma…», «SAT y Renap aclaran…». */
const propio =
  /^(?: y (?:el |la )?\w+)? (?:no |ya |se |sin )*(?:(?:confirma|reconoce|admite|descarta|niega|desmiente|aclara|asegura|sufre|restablece|recupera|suspende|investiga|reacciona|responde|pronuncia)n?|sufrio|sufrieron|pronunciarse|pronuncio|es victima|fue|(?:ha|habria|han|habrian) (?:sido|sufrido))\b/
/** Verbos que también usa quien avisa de estafas o informa de ataques a otros: además ha de nombrar lo suyo. */
const dudoso =
  /^(?: y (?:el |la )?\w+)? (?:no |ya |se |sin )*(?:(?:afirma|dice|informa|reporta|denuncia|analiza|evalua|detecta|identifica|alerta|advierte|senala|revela|detalla|presenta|efectua|evidencia|mantiene|trabaja)n?|dijo|dijeron)\b/
const loSuyo =
  /\bsus? (?:sistemas?|paginas?|portal(?:es)?|sitios?|servidor(?:es)?|bases?|red(?:es)?|plataformas?|cuentas?|servicios?)\b/

/** Los `id` de las entidades que el titular presenta como atacadas. Vacío si no nombra a ninguna conocida. */
export function afectadas(titulo: string): string[] {
  const texto = marcar(titulo)
  if (!hablaDeAtaque(texto) || preventivo.test(texto)) return []
  if (deFuera.test(texto) && !texto.includes('guatemal')) return []
  const nombradas = menciones(texto)
  const habla = !aOtras.test(texto)
  const nombraLoSuyo = loSuyo.test(texto)
  const directas = nombradas.filter(({ institucion, corto, antes, despues }) => {
    const tramo = !corto && antes.match(institucion.interviene ? esObjetoCercano : esObjeto)?.[0]
    return (!!tramo && !desmentido.test(tramo)) || (!corto && habla && vieneDespues.test(despues))
  })
  // En «Salud confirma un ataque al Laboratorio Nacional», la atacada es la segunda.
  const elegidas = directas.length
    ? directas
    : nombradas.filter(
        ({ institucion, despues }) =>
          habla &&
          (nombraLoSuyo
            ? propio.test(despues) || dudoso.test(despues)
            : !institucion.interviene && propio.test(despues)),
      )
  return [...new Set(elegidas.map(({ institucion }) => institucion.id))]
}
