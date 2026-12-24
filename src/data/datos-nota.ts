import { clases, enOrden, type DatoCaso } from './datos-casos.ts'
import { datosEnTitular } from './datos-nombrados.ts'
import { deLista } from './cuerpo.ts'
import { traducir } from './lexico.ts'

// Busca qué datos dice una noticia, leída entera, que se llevaron de una entidad. Una noticia cuenta también otros
// ataques, consejos y desmentidos: por eso aquí solo se propone, con la frase delante, y decide una persona.

const ids = Object.keys(clases) as DatoCaso[]
const formas = (id: DatoCaso) => {
  const { prensa, nota }: { prensa: string; nota?: string } = clases[id]
  return nota ? `${prensa}|${nota}` : prensa
}
const buscadas = ids.map((id) => [id, new RegExp(`(?<![a-z0-9])(?:${formas(id)})(?![a-z0-9])`)] as const)
const llano = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Que se los llevaron, aunque sea «supuestamente»: el caso entero está sin verificar. */
const seLosLlevaron =
  /\b(?:ex)?filtr(?:o|ad|an|ar|ac|and)|\bextra(?:id|er|ido|jo|jeron|yendo|cc)|\brob(?:o|ad|an|ar|aron)\b|\brobad|sustra(?:id|jo|cc)|\bexpuest|\bexpon|\bexposicion|vulnerad|vulneracion|comprometi|compromentiendo|a la venta|se vende|publicacion directa|registros de pedidos|tambien se mencionan|se estima que son|campos (?:relacionados|anunciados)|podrian haber sido afectados/
/** Lo que se niega, se teme, se aconseja o explica otra cosa. */
const enDuda =
  /[?¿]|\bno (?:se|es|existe|hay|ha|han|fue|fueron|hubo|confirma|permite|implica|equivale|demuestra|sufri|presenta)|\bsin (?:que|evidencia)|\bdescart|\bniega|\bnego\b|recomien|recomend|sugier|\binsta\b|\bdeber?(?:ia|ian|n)?\b|\bevitar|\bprevenir|\bsi se confirma|\bsi los|podrian? (?:utilizar|aprovechar|usar)|\bsuplant|politica de privacidad|\ben otros? (?:caso|pais)/

/** Los que se proponen para una fila de `hallazgos`, por entidad. Al titular también se le cree. */
export function proponer(titulo: string, entidades: string[], parrafos: string[]) {
  const enTitular = new Map(entidades.map((id) => [id, datosEnTitular(titulo, id)]))
  return entidades.map((entidad) => {
    const suyos = enTitular.get(entidad)!
    const deOtras = [...enTitular].flatMap(([id, datos]) => (id === entidad ? [] : datos))
    const ajenos = deOtras.filter((dato) => !suyos.includes(dato))
    const nota = datosEnNota(parrafos, entidad, entidades, ajenos)
    const faltan = suyos.filter((dato) => !nota.propuestos.some((m) => m.dato === dato))
    return {
      entidad,
      propuestos: [...faltan.map((dato) => ({ dato, frase: titulo })), ...nota.propuestos],
      dudosos: nota.dudosos.filter(({ dato }) => !faltan.includes(dato)),
    }
  })
}

export interface Mencion {
  dato: DatoCaso
  /** La primera frase que lo nombra: es lo que lee quien decide. */
  frase: string
}
export interface EnNota {
  /** Los que la noticia dice que se llevaron de esta entidad. */
  propuestos: Mencion[]
  /** Los que nombra sin que esté claro: los niega, los teme, aconseja sobre ellos o son de otra. */
  dudosos: Mencion[]
}

/** «Facturas de la SAT» y «DPI del Renap» dicen quién los emite, no a quién se los robaron. */
const emisor =
  /((?:facturas|dpi|certificados|declaraciones)(?: de| del)?(?: la| el)? )(?:Superintendencia de Administraci[oó]n Tributaria(?: \(SAT\))?|SAT|Registro Nacional de las Personas(?: \(Renap\))?|Renap)/gi
const entidadesDe = (frase: string) => {
  const nombradas = new Set<string>()
  const texto = frase.replace(emisor, '$1')
  // `traducir` solo mira los primeros 300 caracteres.
  for (let i = 0; i < texto.length; i += 250)
    for (const { id } of traducir(texto.slice(i, i + 300)).entidades) nombradas.add(id)
  return nombradas
}
const enFrases = (parrafo: string) => parrafo.split(/(?<=[.!?…]["»”)]?)\s+(?=["«“(¿]?\p{Lu})/u)

/**
 * Los datos que nombra una noticia, para una de las entidades que ataca. `juntas` son todas ellas y `deOtras`, los datos
 * que el titular da a otra: en «vulneró el Renap y la SAT, extrayendo la identidad y los vehículos» no se sabe de quién
 * es cada uno.
 */
export function datosEnNota(
  parrafos: string[],
  entidad: string,
  juntas: string[] = [entidad],
  deOtras: DatoCaso[] = [],
): EnNota {
  const propuestos = new Map<DatoCaso, string>()
  const dudosos = new Map<DatoCaso, string>()
  // De quién se habla y si lo último que se dijo abre una lista de lo que se llevaron.
  let esSuya = true
  let abreLista = false
  for (const parrafo of parrafos) {
    const deUnaLista = parrafo.startsWith(deLista)
    if (!deUnaLista) abreLista = false
    for (const frase of enFrases(parrafo)) {
      const texto = llano(frase)
      const nombradas = entidadesDe(frase)
      // Si nombra a varias, vale si son las del mismo caso: «la PGN y la SIT».
      if (nombradas.size)
        esSuya = nombradas.has(entidad) && [...nombradas].every((id) => juntas.includes(id))
      const cuenta = seLosLlevaron.test(texto) && !enDuda.test(texto)
      const vale = esSuya && (cuenta || (deUnaLista && abreLista && !enDuda.test(texto)))
      for (const [dato, forma] of buscadas) {
        if (!forma.test(texto)) continue
        const donde = vale && !deOtras.includes(dato) ? propuestos : dudosos
        if (!donde.has(dato)) donde.set(dato, frase.replace(deLista, ''))
      }
      // «Los datos que podrían haber sido vulnerados son:» y también un título, que no acaba en punto.
      if (!deUnaLista)
        abreLista =
          esSuya &&
          !enDuda.test(texto) &&
          (cuenta || /categorias:$/.test(texto)) &&
          !/[.!…]["»”)]?$/.test(frase)
    }
  }
  const lista = (mapa: Map<DatoCaso, string>) =>
    enOrden([...mapa.keys()]).map((dato) => ({ dato, frase: mapa.get(dato)! }))
  for (const dato of propuestos.keys()) dudosos.delete(dato)
  return { propuestos: lista(propuestos), dudosos: lista(dudosos) }
}
