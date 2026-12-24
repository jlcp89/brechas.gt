import { riesgos, type Riesgo } from './registro.ts'

const ordenes = ['antiguas', 'mayor-riesgo', 'menor-riesgo'] as const
/** Orden de la lista de brechas. Sin valor, de la más reciente a la más antigua. */
export type Orden = (typeof ordenes)[number]
export const ordenDe = (valor?: string | null) => ordenes.find((orden) => orden === valor)

/** Cada combinación de filtros tiene una única URL: /brechas/2026/riesgo-alto/sector-salud/instituciones-publicas/?q=dpi */
export interface Filtros {
  anio?: string
  riesgo?: Riesgo
  /** Clave del sector, como «salud». */
  sector?: string
  /** Del Estado o privadas: ningún sector las separa. */
  tipo?: Tipo
  reiteradas?: boolean
  q?: string
  orden?: Orden
}
export type Vista = 'brechas' | 'empresas'

/** Cómo va en la URL cada tipo de entidad. */
const tipos = { publicas: 'instituciones-publicas', privadas: 'entidades-privadas' } as const
export type Tipo = keyof typeof tipos
const tipoDeRuta = (parte: string) => (Object.keys(tipos) as Tipo[]).find((t) => tipos[t] === parte)
export const tipoDe = (valor?: string | null) =>
  (Object.keys(tipos) as Tipo[]).find((tipo) => tipo === valor)

export const clave = (riesgo: Riesgo) => riesgo.toLowerCase().replace(' ', '-')
/** El sector tal como va en la URL: sin tildes, espacios ni mayúsculas. */
export const claveSector = (sector: string) =>
  sector
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const esSector = (valor?: string | null) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor ?? '')
const riesgoDe = (valor?: string | null) => riesgos.find((r) => clave(r) === valor)
const esAnio = (valor?: string | null) => /^20\d\d$/.test(valor ?? '')

/** El formulario envía los filtros como parámetros; la página los redirige a su camino. */
const parametros = ['anio', 'riesgo', 'sector', 'tipo', 'reiteradas']
export const llevaParametros = (query: URLSearchParams) => parametros.some((campo) => query.has(campo))

export function ruta(vista: Vista, { anio, riesgo, sector, tipo, reiteradas, q, orden }: Filtros = {}) {
  const partes = [
    vista,
    anio,
    riesgo && 'riesgo-' + clave(riesgo),
    sector && 'sector-' + sector,
    tipo && tipos[tipo],
    reiteradas && 'reiteradas',
  ]
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (orden) query.set('orden', orden)
  return '/' + partes.filter(Boolean).join('/') + '/' + (query.size ? '?' + query : '')
}

/** Filtros de una URL. Devuelve null si el camino no existe. */
export function leer(camino: string | undefined, query: URLSearchParams): Filtros | null {
  const filtros: Filtros = {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    orden: ordenDe(query.get('orden')),
  }
  for (const parte of camino?.split('/').filter(Boolean) ?? []) {
    const riesgo = parte.startsWith('riesgo-') && riesgoDe(parte.slice(7))
    const sector = parte.startsWith('sector-') && parte.slice(7)
    if (esAnio(parte) && !filtros.anio) filtros.anio = parte
    else if (riesgo && !filtros.riesgo) filtros.riesgo = riesgo
    else if (sector && esSector(sector) && !filtros.sector) filtros.sector = sector
    else if (tipoDeRuta(parte) && !filtros.tipo) filtros.tipo = tipoDeRuta(parte)
    else if (parte === 'reiteradas' && !filtros.reiteradas) filtros.reiteradas = true
    else return null
  }
  if (esAnio(query.get('anio'))) filtros.anio = query.get('anio')!
  filtros.riesgo = riesgoDe(query.get('riesgo')) ?? filtros.riesgo
  if (esSector(query.get('sector'))) filtros.sector = query.get('sector')!
  filtros.tipo = tipoDe(query.get('tipo')) ?? filtros.tipo
  filtros.reiteradas ||= query.has('reiteradas') || undefined
  return filtros
}

export const esCanonica = (url: URL, vista: Vista, filtros: Filtros) => {
  const destino = ruta(vista, filtros)
  const corte = destino.indexOf('?')
  return (
    url.pathname === (corte < 0 ? destino : destino.slice(0, corte)) &&
    !llevaParametros(url.searchParams) &&
    url.searchParams.get('q') !== ''
  )
}

/** Recibe la lista de la más reciente a la más antigua: con el mismo riesgo se conserva ese orden. */
export function ordenar<T extends { fecha: string; riesgo: Riesgo }>(brechas: T[], orden?: Orden): T[] {
  if (!orden) return brechas
  if (orden === 'antiguas') return [...brechas].reverse()
  const sentido = orden === 'mayor-riesgo' ? 1 : -1
  return [...brechas].sort((a, b) => sentido * (riesgos.indexOf(a.riesgo) - riesgos.indexOf(b.riesgo)))
}

/** El título de una columna que ordena la lista. `clases` dice si ya la ordena y en qué sentido. */
export const enlaceOrden = (texto: string, clases: string, href: string, etiqueta: string) =>
  `<a class="orden${clases}" href="${href.replaceAll('&', '&amp;')}" aria-label="${etiqueta}">${texto} <span class="ic ic-down ic-14" aria-hidden="true"></span></a>`

/**
 * La cabecera de las dos listas, verificadas y no verificadas. El botón abre el cuadro de ese id, que queda
 * fuera de la lista porque el buscador la reescribe.
 */
export const filaCabecera = (
  fecha: string,
  columna: string,
  ultima: string,
  ayuda: { id: string; etiqueta: string },
) =>
  `<div class="head grid">${fecha}<span>Entidad</span><span class="data">${columna}</span><span class="col-riesgo">${ultima}<button type="button" class="ayuda" popovertarget="${ayuda.id}" aria-label="${ayuda.etiqueta}">?</button></span></div>`

/** Cabecera de la lista de brechas, la misma en las páginas y en el buscador del navegador. */
export function cabecera(filtros: Filtros) {
  const { orden } = filtros
  const porRiesgo = orden === 'mayor-riesgo' || orden === 'menor-riesgo'
  const enlace = (texto: string, clases: string, siguiente: Orden | undefined, etiqueta: string) =>
    enlaceOrden(texto, clases, ruta('brechas', { ...filtros, orden: siguiente }), etiqueta)
  const fecha = porRiesgo
    ? enlace('Fecha', '', undefined, 'Ordenar por fecha, más recientes primero')
    : orden
      ? enlace('Fecha', ' activo asc', undefined, 'Fecha, más antiguas primero. Cambiar orden')
      : enlace('Fecha', ' activo', 'antiguas', 'Fecha, más recientes primero. Cambiar orden')
  const riesgo = !porRiesgo
    ? enlace('Riesgo', '', 'mayor-riesgo', 'Ordenar por riesgo, de mayor a menor')
    : orden === 'menor-riesgo'
      ? enlace('Riesgo', ' activo asc', 'mayor-riesgo', 'Riesgo, de menor a mayor. Cambiar orden')
      : enlace('Riesgo', ' activo', 'menor-riesgo', 'Riesgo, de mayor a menor. Cambiar orden')
  return filaCabecera(fecha, 'Datos afectados', riesgo, {
    id: 'ayuda-riesgo',
    etiqueta: 'Qué significa el riesgo',
  })
}

export const atributos = (href: string, actual: boolean) =>
  `href="${href.replaceAll('&', '&amp;')}"${actual ? ' aria-current="true"' : ''}`

/** Las verificadas se listan por caso o por entidad. Es otra forma de ver lo mismo, no otra categoría. */
export const agrupacion = (
  vista: Vista,
  filtros: Filtros,
  total: { brechas: number; entidades: number },
) =>
  `<nav class="agrupar" aria-label="Cómo se listan">Ver por ` +
  `<a ${atributos(ruta('brechas', filtros), vista === 'brechas')}>caso (${total.brechas})</a> ` +
  `<a ${atributos(ruta('empresas', { ...filtros, orden: undefined }), vista === 'empresas')}>entidad (${total.entidades})</a></nav>`

const nombresTipo = { publicas: 'instituciones públicas', privadas: 'entidades privadas' }
/** Los nombres de los sectores permiten escribirlos con sus tildes y mayúsculas. */
function titular(vista: Vista, filtros: Filtros, sectores: string[]) {
  const { anio, riesgo, sector, tipo, reiteradas, q } = filtros
  const porEntidad = vista === 'empresas'
  const quienes = tipo ? nombresTipo[tipo] : 'entidades'
  const detalle = [
    riesgo && 'de riesgo ' + riesgo.toLowerCase(),
    anio && (riesgo ? 'en ' : 'de ') + anio,
    sector && 'del sector ' + (sectores.find((s) => claveSector(s) === sector) ?? sector),
    !porEntidad && (tipo || reiteradas) && 'en ' + quienes,
    reiteradas && (porEntidad ? 'en más de una ocasión' : 'con varios casos'),
  ].filter(Boolean)
  const sujeto = porEntidad
    ? quienes[0].toUpperCase() + quienes.slice(1) + ' con brechas de seguridad'
    : detalle.length
      ? 'Brechas de seguridad'
      : 'Todas las brechas de seguridad'
  return [sujeto, ...detalle, q && `con «${q}»`].filter(Boolean).join(' ')
}

/** Los textos de una lista, los mismos en las páginas y en el buscador del navegador. */
export function textosLista(
  vista: Vista,
  filtros: Filtros,
  sectores: string[],
  { brechas, entidades }: { brechas: number; entidades: number },
) {
  const titulo = titular(vista, filtros, sectores)
  const total =
    `${brechas} ${brechas === 1 ? 'brecha' : 'brechas'} en ` +
    `${entidades} ${entidades === 1 ? 'entidad' : 'entidades'}`
  const contenido =
    vista === 'empresas'
      ? 'el número de casos y la fecha del último de cada una'
      : 'los datos afectados, la fecha y las fuentes de cada caso'
  return { titulo, total, descripcion: `${titulo}: ${total} en Guatemala, con ${contenido}.` }
}
