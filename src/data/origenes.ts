/** De dónde sale lo que se recoge solo. */
export interface Origen {
  id: string
  /** Como se cita: «La Hora». */
  nombre: string
  /** Como se nombra en una frase, si no es igual: «la AGN». */
  corto?: string
  /** De quién son sus noticias: solo se guarda lo que enlaza a este dominio. */
  dominio: string
  urls: string[]
  /** Las direcciones son de noticias sueltas, señaladas por una persona: no hay ningún canal donde salgan. */
  sueltas?: true
  /** La clase del elemento que lleva el texto de sus noticias, para leerlas enteras. Los anuncios no la tienen. */
  cuerpo?: string
  /** Páginas con lo publicado antes. Se leen una sola vez. */
  historial?: string[]
  /** Horas entre una lectura y la siguiente. */
  cada: number
}

/** Una fila de la tabla `lecturas`. */
export interface Lectura {
  url: string
  leida: string | null
  intento: string
  error: string | null
}

// El tema y cuántas páginas tiene su historial.
const temasLaHora: [tema: string, paginas: number][] = [
  ['ciberataque', 4],
  ['ciberataques', 3],
  ['hackeo', 4],
  ['filtracion-de-datos', 1],
]
const canalLaHora = (tema: string) => `https://lahora.gt/tag/${tema}/feed/`
const buscar = (busqueda: string) =>
  `https://www.prensalibre.com/?s=${encodeURIComponent(busqueda)}&feed=rss2`

/** Solo hay medios que ofrecen un canal o un mapa del sitio y cuyo robots.txt permite leerlo. */
export const origenes: Origen[] = [
  {
    id: 'ransomware',
    nombre: 'Ransomware.live',
    dominio: 'ransomware.live',
    urls: ['https://api.ransomware.live/v2/countryvictims/GT'],
    cada: 6,
  },
  {
    id: 'lahora',
    nombre: 'La Hora',
    dominio: 'lahora.gt',
    cuerpo: 'td-post-content',
    urls: temasLaHora.map(([tema]) => canalLaHora(tema)),
    historial: temasLaHora.flatMap(([tema, paginas]) =>
      Array.from({ length: paginas - 1 }, (_, i) => `${canalLaHora(tema)}?paged=${i + 2}`),
    ),
    cada: 6,
  },
  {
    id: 'prensalibre',
    nombre: 'Prensa Libre',
    dominio: 'prensalibre.com',
    cuerpo: 'ux-note-content',
    urls: ['https://www.prensalibre.com/news-sitemap.xml'],
    historial: ['ciberataque', 'hackeo', 'vulneración cibernética'].map(buscar),
    cada: 12,
  },
  {
    id: 'agn',
    nombre: 'Agencia Guatemalteca de Noticias',
    corto: 'la AGN',
    dominio: 'agn.gt',
    cuerpo: 'post-content',
    urls: ['https://agn.gt/sitemap.xml'],
    cada: 12,
  },
  {
    id: 'emisoras',
    nombre: 'Emisoras Unidas',
    dominio: 'emisorasunidas.com',
    cuerpo: 'post-body',
    urls: ['https://emisorasunidas.com/sitemap/news-sitemap.xml'],
    cada: 12,
  },
  // Su canal RSS trae los artículos enteros y pesa más de 2 MB. El mapa, menos de 60 kB.
  {
    id: 'vectorcritico',
    nombre: 'Vector Crítico',
    dominio: 'vectorcritico.com',
    cuerpo: 'gh-content',
    urls: ['https://vectorcritico.com/sitemap-posts.xml'],
    cada: 12,
  },
  {
    id: 'publinews',
    nombre: 'Publinews',
    dominio: 'publinews.gt',
    cuerpo: 'b-article-body',
    urls: ['https://www.publinews.gt/arc/outboundfeeds/rss/?outputType=xml'],
    cada: 24,
  },
  {
    id: 'crn',
    nombre: 'CRN Noticias',
    dominio: 'crnnoticias.com',
    cuerpo: 'content-inner',
    urls: [
      'https://crnnoticias.com/?s=ciberataque&feed=rss2',
      'https://crnnoticias.com/?s=hackeo&feed=rss2',
    ],
    cada: 24,
  },
  {
    id: 'comunitaria',
    nombre: 'Prensa Comunitaria',
    dominio: 'prensacomunitaria.org',
    cuerpo: 'elementor-widget-theme-post-content',
    urls: ['https://prensacomunitaria.org/feed/'],
    cada: 24,
  },
  {
    id: 'concriterio',
    nombre: 'Con Criterio',
    dominio: 'concriterio.gt',
    cuerpo: 'et_pb_post_content',
    urls: ['https://concriterio.gt/feed/'],
    cada: 24,
  },
  // Vigila foros de atacantes. No tiene canal y su mapa del sitio no trae todos los artículos.
  {
    id: 'darknetsearch',
    nombre: 'DarknetSearch',
    dominio: 'darknetsearch.com',
    cuerpo: 'article-body',
    urls: ['https://darknetsearch.com/knowledge/news/es/filtracion-datos-anfora/'],
    sueltas: true,
    cada: 24,
  },
]

export const origenDe = (id: string) => origenes.find((o) => o.id === id)

/** Lo que se hace en un turno: leer una dirección. */
export interface Tarea {
  origen: Origen
  url: string
  /** Horas entre lecturas. Las del historial no se repiten. */
  cada?: number
}

const tareas: Tarea[] = origenes.flatMap((origen) => [
  ...origen.urls.map((url) => ({ origen, url, cada: origen.cada })),
  ...(origen.historial ?? []).map((url) => ({ origen, url })),
])
const horas = (desde: string, hasta: Date) => (+hasta - Date.parse(desde)) / 3_600_000

/**
 * La dirección a la que le toca: primero las que nunca se han leído, luego la que más se ha retrasado y, si
 * todas están al día, el historial. La que falla espera, para no insistirle a un sitio que no responde.
 */
export function siguiente(lecturas: Lectura[], ahora: Date): Tarea | undefined {
  const porUrl = new Map(lecturas.map((l) => [l.url, l]))
  const libres = tareas.filter(({ url, cada }) => {
    const intento = porUrl.get(url)?.intento
    return !intento || horas(intento, ahora) >= (cada ? 1 : 24)
  })
  const leida = ({ url }: Tarea) => porUrl.get(url)?.leida
  const nuevas = libres.filter((tarea) => !leida(tarea))
  const retraso = (tarea: Tarea) => horas(leida(tarea)!, ahora) - tarea.cada!
  const atrasadas = libres.filter((tarea) => tarea.cada && leida(tarea) && retraso(tarea) >= 0)
  return (
    nuevas.find(({ cada }) => cada) ?? atrasadas.sort((a, b) => retraso(b) - retraso(a))[0] ?? nuevas[0]
  )
}

/** Cuándo se leyó un origen por última vez. */
export const ultimaLectura = ({ urls }: Origen, lecturas: Lectura[]) =>
  lecturas
    .flatMap(({ url, leida }) => (leida && urls.includes(url) ? leida : []))
    .sort()
    .at(-1)

/** Todos se leen al menos una vez al día: con tres días de retraso, ya no es un fallo pasajero. */
export const callado = (leida: string, ahora: Date) => horas(leida, ahora) > 72
