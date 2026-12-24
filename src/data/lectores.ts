import { datosEnAnuncio } from './datos-nombrados.ts'
import { porDominio, soloDominio } from './instituciones.ts'
import { pareceIncidente } from './marcas.ts'

// Convierten lo que publica cada origen en una lista con la misma forma. Todo es texto de otros: se limpia
// aquí y Astro lo escapa al mostrarlo.

/** Algo que publicó un origen y que habla de un ataque. */
export interface Hallazgo {
  url: string
  /** Día en que se publicó, en hora de Guatemala. */
  dia: string
  titulo: string
  autor?: string
  /** El grupo que dice haber atacado, si lo anunció un grupo. */
  grupo?: string
  /** El dominio de la entidad que nombra el grupo. */
  dominio?: string
  /** Las clases de datos que el grupo dice tener, separadas por comas. */
  datos?: string
  /** El título sale de la dirección: para tener el de verdad hay que abrir la noticia. */
  provisional?: true
}

const nombradas: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
function descodificar(_: string, hex?: string, decimal?: string, nombre?: string) {
  if (nombre) return nombradas[nombre.toLowerCase()] ?? ''
  const codigo = hex ? parseInt(hex, 16) : Number(decimal)
  return codigo <= 0x10ffff ? String.fromCodePoint(codigo) : ''
}
/** Texto en una línea, sin etiquetas ni caracteres invisibles, que podrían ocultar parte de él. */
export const textoLimpio = (texto: string) =>
  texto
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, descodificar)
    .replace(/<[^>]*>/g, '')
    .replace(/\p{C}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
/** Un título o una firma: ninguno de verdad es más largo. */
const limpio = (texto: string) => textoLimpio(texto).slice(0, 300)

/** Los trozos entre dos marcas. Los archivos pasan de 200 KB: buscar así cuesta menos que con una expresión. */
function* trozos(texto: string, abre: string, cierra: string) {
  for (let i = texto.indexOf(abre); i >= 0; i = texto.indexOf(abre, i)) {
    const fin = texto.indexOf(cierra, i)
    if (fin < 0) return
    yield texto.slice(i, fin)
    i = fin
  }
}
const crudo = (trozo: string, etiqueta: string) =>
  trozo.match(new RegExp(`<${etiqueta}(?: [^>]*)?>([\\s\\S]*?)</${etiqueta}>`))?.[1] ?? ''
const campo = (trozo: string, etiqueta: string) => limpio(crudo(trozo, etiqueta))

/** El día en Guatemala, que todo el año va seis horas por detrás de UTC. */
export const diaLocal = (fecha: Date) => new Date(+fecha - 6 * 3_600_000).toISOString().slice(0, 10)
/** Algunos medios dan la hora local como si fuera UTC: si la dirección lleva el día, es más fiable. */
function diaDe(url: string, fecha: string) {
  const enDireccion = url.match(/\/(20\d\d)\/(\d\d)\/(\d\d)\//)
  if (enDireccion) return enDireccion.slice(1).join('-')
  const momento = new Date(fecha)
  return Number.isNaN(+momento) ? undefined : diaLocal(momento)
}

/**
 * Sin los parámetros que no forman parte de la dirección: los que cuentan de dónde llegan los lectores y los del
 * buscador de Prensa Libre, que cambian en cada lectura y guardarían la misma noticia muchas veces.
 */
function enlace(texto: string) {
  if (!URL.canParse(texto)) return ''
  const url = new URL(texto)
  for (const clave of [...url.searchParams.keys()])
    if (/^(?:utm_|swpmtx)/.test(clave)) url.searchParams.delete(clave)
  return url.href
}

/** «Kenneth Jordan» pasa a «Jordan, K.». Con más nombres no se sabe cuál es el apellido y se dejan igual. */
function firma(autor: string) {
  if (!autor || autor.includes('<')) return undefined
  const nombre = limpio(autor)
  const [, pila, apellido] = nombre.match(/^(\p{Lu}\p{Ll}+) (\p{Lu}\p{Ll}+)$/u) ?? []
  return pila && !/^(Agencia|Equipo|Redacción)$/.test(pila)
    ? `${apellido}, ${pila[0]}.`
    : nombre || undefined
}

/** «… | Nacional»: algunos añaden al título el nombre de la sección. */
const sinSeccion = (titulo: string) => titulo.replace(/ \| [^|]{1,20}$/, '')

function noticia(
  trozo: string,
  titulo: string,
  [direccion, fecha]: string[],
  autor?: string,
): Hallazgo[] {
  const url = enlace(campo(trozo, direccion))
  const dia = diaDe(url, campo(trozo, fecha))
  return url && dia ? [{ url, dia, titulo, autor }] : []
}

/** Un canal RSS. */
const leerRss = (texto: string) =>
  [...trozos(texto, '<item', '</item>')].flatMap((trozo) => {
    const titulo = sinSeccion(campo(trozo, 'title'))
    if (!pareceIncidente(titulo)) return []
    const autor = firma(crudo(trozo, 'dc:creator').replace(/<!\[CDATA\[|\]\]>/g, ''))
    return noticia(trozo, titulo, ['link', 'pubDate'], autor)
  })

/** Descarta de un vistazo la mayoría de las direcciones: un mapa tiene más de mil. */
const interesa =
  /hack|jaque|ciber|cyber|inform[aá]tic|ransom|filtr|vulner|extra|intrus|rob[oa]|expu|expon|incident/i

/** Un mapa del sitio. El de noticias trae el título; los demás, solo la dirección. */
const leerMapa = (texto: string) =>
  [...trozos(texto, '<url>', '</url>')].flatMap((trozo): Hallazgo[] => {
    if (!interesa.test(trozo)) return []
    const titulo = campo(trozo, '\\w+:title')
    if (titulo)
      return pareceIncidente(titulo) ? noticia(trozo, titulo, ['loc', '\\w+:publication_date']) : []
    const direccion = campo(trozo, 'loc').replace(/\/$/, '').split('/').at(-1)!.replaceAll('-', ' ')
    if (!pareceIncidente(direccion)) return []
    return noticia(trozo, direccion, ['loc', 'lastmod']).map((h) => ({ ...h, provisional: true }))
  })

/** El título y el día de una noticia, para cuando solo se sabe la dirección. */
export function leerNota(html: string): Pick<Hallazgo, 'titulo' | 'dia'> | undefined {
  const titulo = campo(html, 'h1')
  const dia = html.match(/<time [^>]*datetime="(20\d\d-\d\d-\d\d)/i)?.[1]
  return titulo && dia ? { titulo, dia } : undefined
}

/** Lo que se usa de cada anuncio. Cualquier campo puede faltar. */
type Reclamo = Partial<
  Record<
    'post_title' | 'group_name' | 'discovered' | 'country' | 'website' | 'description',
    string | null
  >
>
// Terminaciones de país que también usan empresas de cualquier sitio, como «.co» o «.tv».
const deOtroPais =
  /\.(?:com|net|org|gob|gov|edu)\.(?!gt$)[a-z]{2}$|\.(?!(?:gt|ai|cc|co|io|la|me|tv)$)[a-z]{2}$/
/**
 * ¿La entidad es de Guatemala o trabaja aquí? El país con el que llega el anuncio a veces está mal: una cooperativa de
 * Puerto Rico y una aseguradora de Bolivia figuraban como de aquí. Tiene que decirlo algo más: su dominio, el propio
 * anuncio o que ya la conozcamos.
 */
const esDeAqui = (dominio: string, anuncio: string) =>
  !deOtroPais.test(dominio) &&
  (dominio.endsWith('.gt') || /guatemal/i.test(anuncio) || !!porDominio(dominio))

/** La página de Ransomware.live sobre un anuncio. Allí las capturas están tapadas y no hay enlaces al grupo. */
const paginaDe = ({ post_title, group_name }: Reclamo) => {
  const bytes = new TextEncoder().encode(`${post_title}@${group_name}`)
  return 'https://www.ransomware.live/id/' + btoa(String.fromCharCode(...bytes)).replace(/=+$/, '')
}
/** El nombre que da el grupo. A veces es una dirección; con asteriscos, no dice de quién se trata. */
function nombrada({ post_title }: Reclamo) {
  const nombre = limpio(post_title ?? '')
  if (nombre.includes('**')) return ''
  return /^(https?:|www\.)/i.test(nombre) ? soloDominio(nombre) : nombre
}

/**
 * Lo que anuncian los grupos de atacantes, según Ransomware.live. De sus datos solo se usa a quién nombran,
 * quién lo dice, cuándo y qué clases de datos enumera: nunca el mensaje del grupo ni su dirección.
 */
const leerReclamos = (texto: string) =>
  (JSON.parse(texto) as Reclamo[]).flatMap((r): Hallazgo[] => {
    const titulo = nombrada(r)
    const grupo = limpio(r.group_name ?? '')
    const anuncio = new Date(r.discovered ?? '')
    if (r.country !== 'GT' || !titulo || !grupo || Number.isNaN(+anuncio)) return []
    const dominio = soloDominio(r.website ?? '')
    if (!esDeAqui(dominio || soloDominio(titulo), `${titulo} ${r.description}`)) return []
    return [
      {
        url: paginaDe(r),
        dia: diaLocal(anuncio),
        titulo,
        grupo: grupo[0].toUpperCase() + grupo.slice(1),
        dominio: dominio || undefined,
        datos: datosEnAnuncio(r.description ?? '').join(','),
      },
    ]
  })

/** Reconoce el formato por su contenido. Una página de error también llega con código 200: no es ninguno. */
export function leer(texto: string): Hallazgo[] {
  const inicio = texto.slice(0, 2000)
  if (/^\s*\[/.test(inicio)) return leerReclamos(texto)
  if (/<rss[ >]/.test(inicio)) return leerRss(texto)
  if (/<urlset[ >]/.test(inicio)) return leerMapa(texto)
  throw new Error('El formato no es el esperado')
}
