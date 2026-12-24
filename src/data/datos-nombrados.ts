import { clases, enOrden, type DatoCaso } from './datos-casos.ts'
import { enPlural, patron, traducir } from './lexico.ts'

// Busca qué datos dice la fuente de un caso que se llevaron. Que un titular o un anuncio nombre las contraseñas no
// basta, porque puede recomendar que se cambien: la frase tiene que decir que las robaron o las expusieron, y de
// quién eran.

const ids = Object.keys(clases) as DatoCaso[]
/** Una expresión que reconoce cualquiera de los datos y dice cuál es con el nombre del grupo. */
const cualquiera = (formas: (id: DatoCaso) => string) =>
  `(?:${ids.map((id) => `(?<${id}>${formas(id)})`).join('|')})`
const cual = (grupos: Record<string, string | undefined> = {}) => ids.find((id) => grupos[id])
const sinTildes = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '')

// Los titulares se leen como en titulares.ts, por la clase de cada palabra. Cada dato se cambia antes por «nóminas»,
// que es de la clase `clave`: en ella solo hay palabras que también están en la tabla de los datos.
const enTitular = new RegExp(`(?<![a-z0-9])${cualquiera((id) => clases[id].prensa)}(?![a-z0-9])`, 'gi')
const dato = patron('clave', 'g')

// Una repetición dentro de otra haría que un titular raro tardara segundos: por eso las listas van sin su «*».
const duda = 'un|el|duda|otro|vario|cantidad'
const dudas = `(${duda})*`
const cosa =
  'a|el|un|su|de|en|pagina|web|sistema|servidor|portal|cosa|servicio|datos|registro|rasgo|bancario|medico|digital'
const delante = `(${duda}|su|de|por|sobre|datos|informacion|registro|rasgo|secreto|bancario|medico|digital)*`
const gente = '(de|el|su|cantidad|gente|personal|guatemala)*'
const suya = (preposicion: string) => `(${preposicion}) (${cosa}|gente|personal|cantidad)* entidad`
const deLaEntidad = suya('de|en')
/** «… registros vehiculares de la SAT e» información de identidad: también cuenta el segundo. */
const otrosAntes = `(clave (${deLaEntidad})? coma? y? ${delante})*`
const otrosDespues = `(coma? y? ${delante} clave)*`

const ataque = '(hackeo|(golpe|incidente|vulneracion) cibernetico) duda?'
/** Quién se los lleva o quién lo cuenta. Con cualquier otra palabra podrían ser los datos de otros. */
const quien =
  `(${dudas} (hackers|pirata cibernetico|grupo (de hackers)?)|(${cosa})* entidad (sufre ${dudas} ${ataque} y)?` +
  `|${dudas} ${ataque} (${cosa})* entidad ((coma|y) (${cosa})* entidad)*` +
  `|((hackers|entidad)? (alerta|detecta|investiga|asegura|denuncia|reporta|confirma|consta|explica|adjudica|reivindica|hubo)` +
  ` (de|que|${duda})*))`
const robo =
  '(robo|fuga|extraccion|vulneracion|hackeo|golpe|brecha) (cibernetico|ilegal|duda)* (de|en|a)'
/** «Roban», «habría expuesto»… No «afecta»: puede ser solo un servicio que se interrumpe. */
const roban =
  '(se|hubo|haber|podria|fue|fueron|duda|mente|que)* (expone|expuesto|filtran|venden|filtrado|roban|vulneran|vulnerado|hackean|accede a) mente?'
const llevado = patron(
  `(^|coma|punto|y|que) ${quien}? (${roban}|${dudas} ${robo}) ${delante} ${otrosAntes}$`,
)
/** En «hackeo a la SAT, robo de tarjetas y más noticias», el robo es de otros. */
const aparte = patron(`(coma|y) ${dudas} ${robo} ${delante} ${otrosAntes}$`)
const duenos = (preposicion: string) =>
  patron(`^${otrosDespues} ${suya(preposicion)} ((coma|y) (${preposicion}) el? entidad)*`)
const deEllas = duenos('de|en')
/** Se roba «a la SAT», pero también se venden datos «a la SAT»: entonces no eran suyos. */
const aEllas = duenos('de|en|a')
const quitan = patron('(roban|robo) [^coma punto entidad]*$')
/** No dice de quién son, y tampoco que sean de otro. */
const sinDueno = patron(
  `^${otrosDespues} (de ${gente})? ($|coma|punto|tras|conector|(a el|en) venta|en el? internet` +
    `|y [^coma punto de en a]* ($|coma|punto)|(por|en) ${dudas} (falla|hackers|grupo|${ataque}))`,
)
/** «Datos médicos del IGSS a la venta». */
const alPrincipio = patron(`(^|coma|punto|que) ${delante} ${otrosAntes}$`)
const seFiltran = patron(
  `^${otrosDespues} ${deLaEntidad} (coma|se|fue|fueron|sido|mente)* (expuesto|filtrado|vulnerado|circula|venden|(a el|en) venta)`,
)
/** Lo que se niega, se teme o se aconseja no ha pasado. */
const dudoso = patron(
  'no|ni|sin|niega|descartado|conjetura|riesgo|consejo|como|si|para|estafa|fraude|suplantacion|ajeno|falso|bulo|abre',
)
/** «A la Usac y la URL»: lo que se dice de una se dice de todas. */
const juntas = patron('^[^entidad]* entidad ((coma|y|a|en|de|el)* entidad)* [^entidad]*$')
const cuantas = (letras: string) => letras.split('@').length - 1

/** ¿Dice que se los llevaron? Si no nombra a su dueño, tiene que estar claro que no es otro. */
function seLlevaron(antes: string, despues: string, conDueno: boolean) {
  if (alPrincipio.test(antes) && seFiltran.test(despues)) return true
  if (!llevado.test(antes)) return false
  return conDueno || (sinDueno.test(despues) && !aparte.test(antes))
}

/** Los datos de una entidad que, según un titular, se llevaron. */
export function datosEnTitular(titulo: string, entidad: string): DatoCaso[] {
  const nombrados: (DatoCaso | undefined)[] = []
  const texto = sinTildes(enPlural(titulo.slice(0, 300))).replace(enTitular, (hallado, ...resto) => {
    // «Datos de Salud» son los del Ministerio.
    nombrados.push(/ \p{Lu}\p{Ll}/u.test(hallado) ? undefined : cual(resto.at(-1)))
    return 'nominas'
  })
  // Ningún titular de verdad nombra tantos: solo harían lentas las reglas.
  if (!nombrados.length || nombrados.length > 9 || titulo.includes('?')) return []
  const { letras, entidades } = traducir(texto)
  if (dudoso.test(letras)) return []
  const suyos = [...letras.matchAll(dato)].map(({ index }, i) => {
    const antes = letras.slice(0, index)
    const despues = letras.slice(index + 1)
    const nombres = despues.match(quitan.test(antes) ? aEllas : deEllas)?.[0]
    if (!seLlevaron(antes, despues, !!nombres)) return undefined
    const desde = cuantas(antes)
    const esSuyo = nombres
      ? entidades.slice(desde, desde + cuantas(nombres)).some(({ id }) => id === entidad)
      : juntas.test(letras)
    return esSuyo ? nombrados[i] : undefined
  })
  return enOrden(suyos.filter((id) => id !== undefined))
}

const datosIn = '(?:data|information|documents?|files?|records?)'
const datosEs = '(?:datos|informacion|documentos|archivos)'
const tomados = '(?:leaked|stolen|exfiltrated)'
/**
 * Lo que un grupo escribe delante de la lista de lo que tiene. Sin una de estas frases, el texto suele describir a la
 * empresa: «ofrece equipo médico y protege de robos de contraseñas».
 */
const anuncia = new RegExp(
  `(?:${tomados} ${datosIn}|${datosIn} ${tomados}|${datosEs} (?:robad|filtrad|sustraid|exfiltrad)[oa]s)(?= ?:| inclu)` +
    `|^\\W*${datosIn}(?= includes?\\b)|\\bwe (?:are ready to|will) upload[^:]{0,150}(?=:)` +
    `|\\bwe (?:have )?(?:stole|stolen|exfiltrated|downloaded)\\b[^:.]{0,80}(?=:)`,
  'g',
)
/** Donde acaba la lista: un punto, una línea en blanco o un hueco. */
const fin = /\.(?:\s|$)|\n\s*\n| {4}/
const separadores = /[\n,;:()•*/&]|\s-\s|\b(?:and|y|includ(?:es?|ing)|incluyen?|such as|etc)\b/
const adornos =
  /^[-\s]*(?:(?:\d[\d.,]*(?: ?[kmgt]b)?|more|than|over|all|other|some|many|lots|full|detailed|corporate|company|business|internal|confidential|sensitive|scans?|copies|of|the|our|their|your)\s+)*/
const enLista = new RegExp(
  `^${cualquiera((id) => `${clases[id].grupos}|${clases[id].prensa}`)}(?: (?:of|from|de|del)(?: \\w+){0,3})?$`,
)

/** Los datos de una lista. Una frase entera ya no es de ella. */
function deLaLista(lista: string) {
  const partes = lista
    .split(separadores)
    .slice(0, 60)
    .map((parte) => parte.replace(adornos, '').trim())
  const hasta = partes.findIndex((parte) => parte.split(' ').length > 6)
  return partes
    .slice(0, hasta < 0 ? undefined : hasta)
    .flatMap((parte) => cual(parte.match(enLista)?.groups) ?? [])
}

/**
 * Los datos que un grupo dice tener, si los enumera. De su mensaje solo sale esto: ni se guarda ni se muestra. Los
 * que Ransomware.live rellena con una IA describen a la empresa.
 */
export function datosEnAnuncio(mensaje: string): DatoCaso[] {
  const texto = sinTildes(mensaje.slice(0, 4000))
    .replaceAll('\u00a0', ' ')
    .replaceAll('’', "'")
    .toLowerCase()
  if (/^\s*\[[ai]{2} generated\]/.test(texto)) return []
  const listas = [...texto.matchAll(anuncia)]
    .slice(0, 3)
    .map(({ 0: frase, index }) => texto.slice(index + frase.length).split(fin, 1)[0])
  return enOrden(listas.flatMap(deLaLista))
}
