import { riesgos, type Riesgo } from './registro.ts'

const ordenes = ['antiguas', 'mayor-riesgo', 'menor-riesgo'] as const
/** Orden de la lista de brechas. Sin valor, de la más reciente a la más antigua. */
export type Orden = (typeof ordenes)[number]
export const esPorRiesgo = (orden?: Orden) => orden === 'mayor-riesgo' || orden === 'menor-riesgo'
export const ordenDe = (valor?: string | null) => ordenes.find((orden) => orden === valor)

/** Lo que se ve de la lista única. Sin valor, todas. */
export type Estado = 'verificadas' | 'no-verificadas'

/**
 * Cada combinación de filtros tiene una única URL: /brechas/2026/riesgo-alto/sector-salud/instituciones-publicas/?q=dpi.
 * Las no verificadas conservan la suya: /no-verificadas/?anio=2026&riesgo=alto.
 */
export interface Filtros {
  estado?: Estado
  anio?: string
  riesgo?: Riesgo
  /** Clave del sector, como «salud». */
  sector?: string
  /** Del Estado o privadas: ningún sector las separa. */
  tipo?: TipoCaso
  reiteradas?: boolean
  q?: string
  orden?: Orden
}
export type Vista = 'brechas' | 'empresas'

/** Cómo va en la URL cada tipo de entidad. */
const tipos = { publicas: 'instituciones-publicas', privadas: 'entidades-privadas' } as const
export type Tipo = keyof typeof tipos
/** De muchas entidades que nombran los atacantes solo se sabe el nombre: antes que suponer, se dice. */
export type TipoCaso = Tipo | 'sin-clasificar'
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
export const riesgoDe = (valor?: string | null) => riesgos.find((r) => clave(r) === valor)
const esAnio = (valor?: string | null) => /^20\d\d$/.test(valor ?? '')

/** El formulario envía los filtros como parámetros; la página los redirige a su camino. */
const parametros = ['anio', 'riesgo', 'sector', 'tipo', 'reiteradas']
export const llevaParametros = (query: URLSearchParams) => parametros.some((campo) => query.has(campo))

/** De las no verificadas no se sabe el sector, y en el registro no hay entidades sin clasificar. */
export const enRegistro = (filtros: Filtros): Filtros & { tipo?: Tipo } => ({
  ...filtros,
  tipo: tipoDe(filtros.tipo),
})

export function ruta(vista: Vista, filtros: Filtros = {}) {
  const { estado, anio, riesgo, sector, reiteradas, q, orden } = filtros
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  const partes: (string | false | undefined)[] = []
  if (vista === 'brechas' && estado === 'no-verificadas') {
    partes.push(estado)
    if (anio) query.set('anio', anio)
    if (riesgo) query.set('riesgo', clave(riesgo))
    if (filtros.tipo) query.set('tipo', filtros.tipo)
  } else {
    const { tipo } = enRegistro(filtros)
    partes.push(
      vista,
      vista === 'brechas' && estado,
      anio,
      riesgo && 'riesgo-' + clave(riesgo),
      sector && 'sector-' + sector,
      tipo && tipos[tipo],
      reiteradas && 'reiteradas',
    )
  }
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
    if (parte === 'verificadas' && !filtros.estado) filtros.estado = parte
    else if (esAnio(parte) && !filtros.anio) filtros.anio = parte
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

/** Los de /no-verificadas/, que van todos como parámetros. Lo que no existe se ignora. */
export function leerNoVerificadas(query: URLSearchParams): Filtros {
  const { q, anio, riesgo, tipo, orden } = leer('', query)!
  const sinClasificar = query.get('tipo') === 'sin-clasificar' && 'sin-clasificar'
  return { estado: 'no-verificadas', q, anio, riesgo, tipo: sinClasificar || tipo, orden }
}

/** La lista de una dirección, o null si no es de ninguna. */
export function leerDireccion({ pathname, searchParams }: Pick<URL, 'pathname' | 'searchParams'>) {
  const [vista, ...resto] = pathname.split('/').filter(Boolean)
  if (vista === 'no-verificadas' && !resto.length)
    return { vista: 'brechas' as Vista, filtros: leerNoVerificadas(searchParams) }
  if (vista !== 'brechas' && vista !== 'empresas') return null
  const filtros = leer(resto.join('/'), searchParams)
  return filtros && { vista: vista as Vista, filtros }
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

/**
 * Recibe la lista de la más reciente a la más antigua: con el mismo riesgo se conserva ese orden. Los casos sin
 * riesgo conocido van siempre al final.
 */
export function ordenar<T extends { riesgo?: Riesgo }>(lista: T[], orden?: Orden): T[] {
  if (!orden) return lista
  if (orden === 'antiguas') return [...lista].reverse()
  const sentido = orden === 'mayor-riesgo' ? 1 : -1
  const puesto = ({ riesgo }: T) => (riesgo ? sentido * riesgos.indexOf(riesgo) : riesgos.length)
  return [...lista].sort((a, b) => puesto(a) - puesto(b))
}

/**
 * La cabecera de la lista, en las páginas y en el buscador del navegador. El botón abre AyudaRiesgo.astro, que
 * queda fuera de la lista porque el buscador la reescribe.
 */
export function cabecera(filtros: Filtros) {
  const { orden } = filtros
  const irA = (otro?: Orden) => ruta('brechas', { ...filtros, orden: otro })
  const porRiesgo = esPorRiesgo(orden)
  const enlace = (texto: string, clases: string, siguiente: Orden | undefined, etiqueta: string) =>
    `<a class="orden${clases}" href="${irA(siguiente).replaceAll('&', '&amp;')}" aria-label="${etiqueta}">${texto} <span class="ic ic-down ic-14" aria-hidden="true"></span></a>`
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
  return `<div class="head grid">${fecha}<span>Entidad</span><span class="data">Datos afectados</span><span class="col-riesgo">${riesgo}<button type="button" class="ayuda" popovertarget="ayuda-riesgo" aria-label="Qué significa el riesgo">?</button></span></div>`
}

const atributos = (href: string, actual: boolean) =>
  `href="${href.replaceAll('&', '&amp;')}"${actual ? ' aria-current="true"' : ''}`

/** Las verificadas se listan por caso o por entidad. Es otra forma de ver lo mismo, no otra categoría. */
export const agrupacion = (
  vista: Vista,
  filtros: Filtros,
  total: { brechas: number; entidades: number },
) =>
  `<nav class="agrupar" aria-label="Cómo se listan">Ver por ` +
  `<a ${atributos(ruta('brechas', { ...filtros, estado: 'verificadas' }), vista === 'brechas')}>caso (${total.brechas})</a> ` +
  `<a ${atributos(ruta('empresas', { ...filtros, orden: undefined }), vista === 'empresas')}>entidad (${total.entidades})</a></nav>`

export interface Cuentas {
  todas: number
  verificadas: number
  noVerificadas: number
}
/** Las tres pestañas de la lista, las mismas en las páginas y en el buscador del navegador. */
export function pestanas(vista: Vista, filtros: Filtros, total: Cuentas) {
  const elegida = vista === 'empresas' ? 'verificadas' : filtros.estado
  const pestana = (texto: string, estado: Estado | undefined, cuantas: number) =>
    `<a ${atributos(ruta('brechas', { ...filtros, estado }), elegida === estado)}>${texto} <span>${cuantas}</span></a>`
  return [
    pestana('Todas', undefined, total.todas),
    pestana('Verificadas', 'verificadas', total.verificadas),
    pestana('No verificadas', 'no-verificadas', total.noVerificadas),
  ].join(' ')
}

const nombresTipo = {
  publicas: 'instituciones públicas',
  privadas: 'entidades privadas',
  'sin-clasificar': 'entidades sin clasificar',
}
/** Los nombres de los sectores permiten escribirlos con sus tildes y mayúsculas. */
function titular(vista: Vista, filtros: Filtros, sectores: string[]) {
  const { estado, anio, riesgo, sector, tipo, reiteradas, q } = filtros
  const porEntidad = vista === 'empresas'
  const quienes = tipo ? nombresTipo[tipo] : 'entidades'
  const detalle = [
    riesgo && 'de riesgo ' + riesgo.toLowerCase(),
    anio && (riesgo ? 'en ' : 'de ') + anio,
    sector && 'del sector ' + (sectores.find((s) => claveSector(s) === sector) ?? sector),
    !porEntidad && (tipo || reiteradas) && 'en ' + quienes,
    reiteradas && (porEntidad ? 'en más de una ocasión' : 'con varios casos'),
  ].filter(Boolean)
  const cuales = estado ? 'Brechas ' + estado.replace('-', ' ') : 'Brechas de seguridad'
  const sujeto = porEntidad
    ? quienes[0].toUpperCase() + quienes.slice(1) + ' con brechas de seguridad'
    : detalle.length || (estado && q)
      ? cuales
      : 'Todas las ' + cuales[0].toLowerCase() + cuales.slice(1)
  return [sujeto, ...detalle, q && `con «${q}»`].filter(Boolean).join(' ')
}

const deSinVerificar =
  'Ataques a entidades de Guatemala que anuncian sus autores o cuenta la prensa, recogidos de forma automática y con aprobación humana, sin verificar.'
/** Los textos de una lista, los mismos en las páginas y en el buscador del navegador. */
export function textosLista(
  vista: Vista,
  filtros: Filtros,
  sectores: string[],
  { brechas, entidades, casos }: { brechas: number; entidades: number; casos: number },
) {
  const { estado, orden: _, ...elegidos } = filtros
  const filtrada = Object.values(elegidos).some(Boolean)
  const titulo = titular(vista, filtros, sectores)
  const verificadas =
    `${brechas} ${brechas === 1 ? 'brecha' : 'brechas'} en ` +
    `${entidades} ${entidades === 1 ? 'entidad' : 'entidades'}`
  const sinVerificar = casos === 1 ? '1 brecha no verificada' : `${casos} brechas no verificadas`
  if (vista === 'brechas' && estado === 'no-verificadas')
    return {
      titulo,
      /** El de la pestaña del navegador y los buscadores. */
      pagina: filtrada ? titulo : 'Brechas de seguridad no verificadas en Guatemala',
      total: sinVerificar,
      descripcion: deSinVerificar,
      /** De las no verificadas solo se indexa la lista entera. */
      noindex: filtrada,
    }
  const mezcla = vista === 'brechas' && !estado
  const total = !mezcla
    ? verificadas
    : !brechas && casos
      ? sinVerificar
      : casos
        ? `${brechas + casos} brechas, ${brechas} de ellas ${brechas === 1 ? 'verificada' : 'verificadas'}`
        : `${brechas} ${brechas === 1 ? 'brecha verificada' : 'brechas verificadas'}`
  const contenido =
    vista === 'empresas'
      ? 'el número de casos y la fecha del último de cada una'
      : 'los datos afectados, la fecha y las fuentes de cada caso'
  return {
    titulo,
    pagina: titulo,
    total,
    descripcion: `${titulo}: ${total} en Guatemala, con ${contenido}.`,
    // Con «Verificadas» y un filtro se ve parte de la misma lista que sin elegirlas: no se indexa dos veces.
    noindex: !!filtros.q || !brechas || (vista === 'brechas' && !!estado && filtrada),
  }
}
