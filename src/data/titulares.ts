import { normalizar } from './busqueda.ts'
import { instituciones, type Institucion } from './instituciones.ts'

// Decide, solo por las palabras del titular, si una noticia habla de un ataque y a quién. Nadie revisa lo
// que elige: ante la duda, la deja fuera. DEVELOPMENT.md explica cómo cambiar las reglas y probarlas.
//
// Primero marca el titular: «#» donde habla de un ataque, «~» donde habla de una posible filtración y
// «<sat>» donde nombra a una entidad. Luego bastan unas pocas reglas cortas, y cada turno del recolector
// cabe en los diez milisegundos de procesador del plan gratuito.

/** Sube al cambiar las reglas o las instituciones: el recolector vuelve a clasificar lo que ya tenía. */
export const versionReglas = 2

const tipo = '(?:ciberneti[ck][oa]s?|informatic[oa]s?|de ciberseguridad)'
/** Palabras que ya hablan de un ataque informático. */
const ataque = [
  'ciber ?ataques?',
  `(?:ataques?|amenazas?|incidentes?|intrusion(?:es)?|vulneracion(?:es)?|vulnerabilidad(?:es)?) ${tipo}`,
  'hacke(?:o|os|ad[oa]s?|an|aron|ar)',
  'jaque(?:o|os|an|ad[oa]s?|aron|ar)',
  'hackers?(?: \\w+){0,4}? (?:ata[cq]|vulner|rob|filtr|extra|acced|publi[cq]|difund|secuestr|tumb)\\w+',
  'ataques? (?:de (?:hackers|ransomware|denegacion de servicio)|ddos)',
  'secuestro de datos|fugas? de datos|brechas? de (?:datos|seguridad informatica)',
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

/** Consejos, simulacros, hipótesis, leyes y congresos: hablan de ataques que no han ocurrido. */
const preventivo =
  /\b(?:evitar|prevenir|prevencion de|contra|riesgos? de|simulacro de|protegerse de)(?: (?!el |la )\w+){0,2} [#~]|\bcongreso (?:de (?!la republica|guatemala)|sobre |\w+al\b|latinoamericano)|\by si\b|\bque pasaria\b|\basi seria\b|\bsimula\w*\b/
/** Aniversarios y análisis: cuentan otra vez un ataque antiguo, que no es un caso nuevo. */
const recuerdo =
  /\ba \w+ (?:anos?|meses) del? [#~]|\baniversario\b|\blecciones? del? [#~]|\bensen(?:o|a|an|aron)\b/
/** Avisos de estafas en nombre de una entidad: la suplantan, pero nadie ha entrado en sus sistemas. */
const estafa =
  /\b(?:fals[oa]s?|suplant\w*|estaf\w*|fraud\w*|phishing|engan\w*|copias?|a nombre de|haciendose pasar)\b/
/** La SAT de México y el Ministerio de Salud de Costa Rica se llaman igual que los de aquí. */
const deFuera =
  /\b(?:mexic\w+|salvador\w*|hondur\w+|costa rica|costarricens\w+|nicaragu\w+|panam\w+|colombi\w+|ecuator\w+|ecuador|peru\w*|bolivi\w+|chile\w*|argentin\w+|paragua\w+|urugua\w+|venez\w+|brasil\w*|dominican\w+|espan(?:a|ol\w*)|estados unidos|ee ?uu|estadounidens\w+|puerto rico|cuba|belice|francia|ucrania|rusia|israel|corea|china|taiwan|japon|alemania|reino unido|italia|portugal|canada|india|australia)\b/
/**
 * Detrás del nombre: «Ejército ruso» o «Ministerio de Salud de Kenia». Vale para cualquier país, esté o no en la
 * lista. «Hackers rusos atacan al Ministerio Público» sí es de aquí.
 */
const deOtroLugar =
  /^ (?:(?:rus|chin|ucranian|italian|australian|canadiens|cuban|surcorean|norcorean|europe|britanic)[oae]s?\b|(?:israeli|irani|frances|aleman|japones|portugues|indi)\w*\b|(?:de|del|de la|de los) (?!guatemala|la (?:republica|nacion)|\d)\w)/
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
  /^(?: y (?:el |la )?\w+)? (?:no |ya |se |sin )*(?:(?:confirma|reconoce|admite|descarta|niega|desmiente|aclara|asegura|restablece|recupera|suspende|investiga|reacciona|responde|pronuncia)n?|pronunciarse|pronuncio)\b/
/** Solo las usa quien sufrió el ataque: valen también para quien suele investigarlos. */
const victima =
  /^(?: y (?:el |la )?\w+)? (?:no |ya )*(?:sufren?|sufrio|sufrieron|(?:es|son|fue|fueron) (?:victimas?|blanco|objeto|#|atacad)|(?:ha|habria|han|habrian) (?:sufrido|sido (?:victimas?|blanco|objeto|#|~|atacad)))/
/** Verbos que también usa quien avisa de estafas o informa de ataques a otros: además ha de nombrar lo suyo. */
const dudoso =
  /^(?: y (?:el |la )?\w+)? (?:no |ya |se |sin )*(?:(?:afirma|dice|informa|reporta|denuncia|analiza|evalua|detecta|identifica|alerta|advierte|senala|revela|detalla|presenta|efectua|evidencia|mantiene|trabaja)n?|dijo|dijeron)\b/
const loSuyo =
  /\bsus? (?:sistemas?|paginas?|portal(?:es)?|sitios?|servidor(?:es)?|bases?|red(?:es)?|plataformas?|cuentas?|servicios?)\b/

/** Los `id` de las entidades que el titular presenta como atacadas. Vacío si no nombra a ninguna conocida. */
export function afectadas(titulo: string): string[] {
  const texto = marcar(titulo)
  if (!hablaDeAtaque(texto) || preventivo.test(texto) || recuerdo.test(texto)) return []
  // «Hackeado por grupos de China»: ahí el país es el de los atacantes.
  const lugares = texto.replace(
    / por (?:un |el )?(?:grupos?|hackers|ciberdelincuentes|atacantes)\b[^.,:;?]*/,
    '',
  )
  if (deFuera.test(lugares) && !texto.includes('guatemal')) return []
  const nombradas = menciones(texto).filter(({ despues }) => !deOtroLugar.test(despues))
  const habla = !aOtras.test(texto)
  const nombraLoSuyo = loSuyo.test(texto)
  const avisaDeEstafa = estafa.test(texto)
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
          (victima.test(despues) ||
            (!avisaDeEstafa &&
              (propio.test(despues)
                ? nombraLoSuyo || !institucion.interviene
                : nombraLoSuyo && dudoso.test(despues)))),
      )
  return [...new Set(elegidas.map(({ institucion }) => institucion.id))]
}
