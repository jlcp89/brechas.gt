import { contiene, palabras } from './busqueda.ts'
import {
  atributos,
  cabeceraLista,
  clave,
  ordenar,
  ordenDe,
  riesgoDe,
  ruta,
  tipoDe,
  type Filtros,
  type Orden,
  type Tipo,
} from './filtros.ts'
import type { Riesgo } from './registro.ts'

/** De muchas entidades que nombran los atacantes solo se sabe el nombre: antes que suponer, se dice. */
export type TipoCaso = Tipo | 'sin-clasificar'

/** Los filtros de los casos sin verificar. De ellos no se sabe el sector. */
export interface FiltrosCasos {
  q?: string
  anio?: string
  riesgo?: Riesgo
  tipo?: TipoCaso
  orden?: Orden
}
interface Buscable {
  dia: string
  nombre: string
  /** Por lo que se encuentra, ya normalizado. */
  texto: string
  tipo: TipoCaso
  /** El que tendría si fuera cierto. Falta si la fuente no dice qué datos se llevaron. */
  riesgo?: Riesgo
}

export function rutaCasos({ q, anio, riesgo, tipo, orden }: FiltrosCasos = {}) {
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (anio) query.set('anio', anio)
  if (riesgo) query.set('riesgo', clave(riesgo))
  if (tipo) query.set('tipo', tipo)
  if (orden) query.set('orden', orden)
  return '/no-verificadas/' + (query.size ? '?' + query : '')
}

export function leerFiltrosCasos(query: URLSearchParams): FiltrosCasos {
  const tipo = query.get('tipo')
  const anio = query.get('anio') ?? ''
  return {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    anio: /^20\d\d$/.test(anio) ? anio : undefined,
    riesgo: riesgoDe(query.get('riesgo')),
    tipo: tipo === 'sin-clasificar' ? tipo : tipoDe(tipo),
    orden: ordenDe(query.get('orden')),
  }
}

/** Los mismos filtros en el registro, que no tiene entidades sin clasificar. */
export const enRegistro = (filtros: Filtros | FiltrosCasos): Filtros => ({
  ...filtros,
  tipo: tipoDe(filtros.tipo),
})

/** Los casos sin verificar de un año, de un riesgo, de un tipo de entidad y con esas palabras. */
export function buscarCasos<T extends Buscable>(casos: T[], filtros: FiltrosCasos) {
  const buscadas = palabras(filtros.q)
  return casos.filter(
    ({ dia, texto, tipo, riesgo }) =>
      (!filtros.anio || dia.startsWith(filtros.anio)) &&
      (!filtros.riesgo || riesgo === filtros.riesgo) &&
      (!filtros.tipo || tipo === filtros.tipo) &&
      contiene(texto, buscadas),
  )
}
/** ¿Se ofrece separar las que no se sabe si son públicas o privadas? Solo si hay alguna. */
export const haySinClasificar = (casos: Pick<Buscable, 'tipo'>[], filtros: FiltrosCasos) =>
  filtros.tipo === 'sin-clasificar' || casos.some(({ tipo }) => tipo === 'sin-clasificar')
/** Los que se ven debajo de la lista: los cinco últimos o, al buscar, todos los que coinciden. */
export function casosALaVista<T extends Buscable>(casos: T[], filtros: Filtros) {
  const { q, anio, riesgo, sector, tipo, reiteradas } = filtros
  if (sector || reiteradas) return []
  return q || anio || riesgo || tipo ? buscarCasos(casos, filtros) : casos.slice(0, 5)
}
/** Del más reciente al más antiguo si no se pide otro orden. */
export const ordenarCasos = <T extends Buscable>(casos: T[], { orden }: FiltrosCasos) =>
  ordenar(
    casos.toSorted((a, b) => b.dia.localeCompare(a.dia) || a.nombre.localeCompare(b.nombre, 'es')),
    orden,
  )

/** Las dos pestañas del registro, las mismas en las páginas y en el buscador del navegador. */
export const pestanas = (
  verificadas: boolean,
  filtros: Filtros | FiltrosCasos,
  total: { brechas: number; noVerificadas: number },
) =>
  `<a ${atributos(ruta('brechas', enRegistro(filtros)), verificadas)}>Verificadas <span>${total.brechas}</span></a> ` +
  `<a ${atributos(rutaCasos(filtros), !verificadas)}>No verificadas <span>${total.noVerificadas}</span></a>`

export const cabeceraCasos = (filtros: FiltrosCasos) =>
  cabeceraLista(filtros.orden, (orden) => rutaCasos({ ...filtros, orden }))

const deTipo: Record<TipoCaso, string> = {
  publicas: 'en instituciones públicas',
  privadas: 'en entidades privadas',
  'sin-clasificar': 'en entidades sin clasificar',
}
/** Los textos de la lista, los mismos en la página y en el buscador del navegador. */
export function textosCasos({ q, anio, riesgo, tipo }: FiltrosCasos, cuantos: number) {
  const detalle = [
    riesgo && 'de riesgo ' + riesgo.toLowerCase(),
    anio && (riesgo ? 'en ' : 'de ') + anio,
    tipo && deTipo[tipo],
    q && `con «${q}»`,
  ].filter(Boolean)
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
