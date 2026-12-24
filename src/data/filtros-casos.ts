import { contiene, palabras } from './busqueda.ts'
import { atributos, ruta, tipoDe, type Filtros, type Tipo } from './filtros.ts'

/** De muchas entidades que nombran los atacantes solo se sabe el nombre: antes que suponer, se dice. */
export type TipoCaso = Tipo | 'sin-clasificar'
export const nombresTipo: Record<TipoCaso, string> = {
  publicas: 'Institución pública',
  privadas: 'Entidad privada',
  'sin-clasificar': 'Sin clasificar',
}

/** Los filtros de la página de casos sin verificar. De ellos no se sabe el riesgo ni el sector. */
export interface FiltrosCasos {
  q?: string
  anio?: string
  tipo?: TipoCaso
}
interface Buscable {
  dia: string
  /** Por lo que se encuentra, ya normalizado. */
  texto: string
  tipo: TipoCaso
}

export function rutaCasos({ q, anio, tipo }: FiltrosCasos = {}) {
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (anio) query.set('anio', anio)
  if (tipo) query.set('tipo', tipo)
  return '/no-verificadas/' + (query.size ? '?' + query : '')
}

export function leerFiltrosCasos(query: URLSearchParams): FiltrosCasos {
  const tipo = query.get('tipo')
  const anio = query.get('anio') ?? ''
  return {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    anio: /^20\d\d$/.test(anio) ? anio : undefined,
    tipo: tipo === 'sin-clasificar' ? tipo : tipoDe(tipo),
  }
}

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

/** Las dos pestañas del registro, las mismas en las páginas y en el buscador del navegador. */
export const pestanas = (
  verificadas: boolean,
  filtros: Filtros | FiltrosCasos,
  total: { brechas: number; noVerificadas: number },
) =>
  `<a ${atributos(ruta('brechas', { ...filtros, tipo: tipoDe(filtros.tipo) }), verificadas)}>Verificadas <span>${total.brechas}</span></a> ` +
  `<a ${atributos(rutaCasos(filtros), !verificadas)}>No verificadas <span>${total.noVerificadas}</span></a>`
