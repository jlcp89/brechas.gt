import { contiene, palabras } from './busqueda.ts'
import {
  atributos,
  enlaceOrden,
  filaCabecera,
  ruta,
  tipoDe,
  type Filtros,
  type Orden,
  type Tipo,
} from './filtros.ts'

/** De muchas entidades que nombran los atacantes solo se sabe el nombre: antes que suponer, se dice. */
export type TipoCaso = Tipo | 'sin-clasificar'
export const nombresTipo: Record<TipoCaso, string> = {
  publicas: 'Institución pública',
  privadas: 'Entidad privada',
  'sin-clasificar': 'Sin clasificar',
}

/** Los filtros de los casos sin verificar. De ellos no se sabe el riesgo ni el sector. */
export interface FiltrosCasos {
  q?: string
  anio?: string
  tipo?: TipoCaso
  /** Sin riesgo por el que ordenar, solo vale «antiguas». */
  orden?: Orden
}
interface Buscable {
  dia: string
  /** Por lo que se encuentra, ya normalizado. */
  texto: string
  tipo: TipoCaso
}

export function rutaCasos({ q, anio, tipo, orden }: FiltrosCasos = {}) {
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (anio) query.set('anio', anio)
  if (tipo) query.set('tipo', tipo)
  if (orden === 'antiguas') query.set('orden', orden)
  return '/no-verificadas/' + (query.size ? '?' + query : '')
}

export function leerFiltrosCasos(query: URLSearchParams): FiltrosCasos {
  const tipo = query.get('tipo')
  const anio = query.get('anio') ?? ''
  return {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    anio: /^20\d\d$/.test(anio) ? anio : undefined,
    tipo: tipo === 'sin-clasificar' ? tipo : tipoDe(tipo),
    orden: query.get('orden') === 'antiguas' ? 'antiguas' : undefined,
  }
}

/** Los mismos filtros en el registro, que no tiene entidades sin clasificar. */
export const enRegistro = (filtros: Filtros | FiltrosCasos): Filtros => ({
  ...filtros,
  tipo: tipoDe(filtros.tipo),
})

/** Los casos sin verificar de un año, de un tipo de entidad y con esas palabras. */
export function buscarCasos<T extends Buscable>(casos: T[], filtros: FiltrosCasos) {
  const buscadas = palabras(filtros.q)
  return casos.filter(
    ({ dia, texto, tipo }) =>
      (!filtros.anio || dia.startsWith(filtros.anio)) &&
      (!filtros.tipo || tipo === filtros.tipo) &&
      contiene(texto, buscadas),
  )
}
/** Los que se ven debajo de la lista: los cinco últimos o, al buscar, todos los que coinciden. */
export function casosALaVista<T extends Buscable>(casos: T[], filtros: Filtros) {
  const { q, anio, riesgo, sector, tipo, reiteradas } = filtros
  if (riesgo || sector || reiteradas) return []
  return q || anio || tipo ? buscarCasos(casos, filtros) : casos.slice(0, 5)
}
/** Los recibe del más reciente al más antiguo. */
export const ordenarCasos = <T>(casos: T[], { orden }: FiltrosCasos) =>
  orden === 'antiguas' ? casos.toReversed() : casos

/** Las dos pestañas del registro, las mismas en las páginas y en el buscador del navegador. */
export const pestanas = (
  verificadas: boolean,
  filtros: Filtros | FiltrosCasos,
  total: { brechas: number; noVerificadas: number },
) =>
  `<a ${atributos(ruta('brechas', enRegistro(filtros)), verificadas)}>Verificadas <span>${total.brechas}</span></a> ` +
  `<a ${atributos(rutaCasos(filtros), !verificadas)}>No verificadas <span>${total.noVerificadas}</span></a>`

/** La cabecera de la lista, con las mismas columnas que la del registro. */
export function cabeceraCasos(filtros: FiltrosCasos) {
  const antiguas = filtros.orden === 'antiguas'
  const fecha = enlaceOrden(
    'Fecha',
    antiguas ? ' activo asc' : ' activo',
    rutaCasos({ ...filtros, orden: antiguas ? undefined : 'antiguas' }),
    `Fecha, más ${antiguas ? 'antiguas' : 'recientes'} primero. Cambiar orden`,
  )
  return filaCabecera(fecha, 'Quién lo dice', 'Estado', {
    id: 'ayuda-estado',
    etiqueta: 'Qué significa que no esté verificada',
  })
}

const deTipo: Record<TipoCaso, string> = {
  publicas: 'en instituciones públicas',
  privadas: 'en entidades privadas',
  'sin-clasificar': 'en entidades sin clasificar',
}
/** Los textos de la lista, los mismos en la página y en el buscador del navegador. */
export function textosCasos({ q, anio, tipo }: FiltrosCasos, cuantos: number) {
  const detalle = [anio && 'de ' + anio, tipo && deTipo[tipo], q && `con «${q}»`].filter(Boolean)
  const filtrada = detalle.length > 0
  const titulo = ['Brechas no verificadas', ...detalle].join(' ')
  return {
    titulo: filtrada ? titulo : 'Todas las brechas no verificadas',
    /** El de la pestaña del navegador y los buscadores. */
    pagina: filtrada ? titulo : 'Brechas de seguridad no verificadas en Guatemala',
    descripcion:
      'Lo que anuncian los grupos de atacantes y publica la prensa sobre ataques a entidades de Guatemala, recogido de forma automática, sin verificar y con sus fuentes.',
    total: cuantos === 1 ? '1 brecha no verificada' : `${cuantos} brechas no verificadas`,
    /** Las listas filtradas no se indexan. */
    filtrada,
  }
}
