// La lista única: une las brechas del registro y los casos sin verificar por el día en que se reportaron.
import { contiene, palabras } from './busqueda.ts'
import {
  enRegistro,
  esPorRiesgo,
  ordenar,
  type Cuentas,
  type Filtros,
  type Orden,
  type TipoCaso,
} from './filtros.ts'
import type { Riesgo } from './registro.ts'
import { idioma } from './sitio.ts'

interface Buscable {
  /** El día en que se reportó por primera vez. */
  dia: string
  nombre: string
  /** Por lo que se encuentra, ya normalizado. */
  texto: string
  tipo: TipoCaso
  /** El que tendría si fuera cierto. Falta si la fuente no dice qué datos se llevaron. */
  riesgo?: Riesgo
}

/** Los casos sin verificar de un año, de un riesgo, de un tipo de entidad y con esas palabras. */
export function buscarCasos<T extends Buscable>(casos: T[], filtros: Filtros) {
  const buscadas = palabras(filtros.q)
  return casos.filter(
    ({ dia, texto, tipo, riesgo }) =>
      (!filtros.anio || dia.startsWith(filtros.anio)) &&
      (!filtros.riesgo || riesgo === filtros.riesgo) &&
      (!filtros.tipo || tipo === filtros.tipo) &&
      contiene(texto, buscadas),
  )
}
/** De los casos no se sabe el sector ni si la entidad tuvo otros: con esos filtros solo quedan las verificadas. */
export const soloVerificadas = ({ estado, sector, reiteradas }: Filtros) =>
  estado !== 'no-verificadas' && (estado === 'verificadas' || !!sector || !!reiteradas)
/** Los casos sin verificar que se ven con esos filtros. */
export const casosALaVista = <T extends Buscable>(casos: T[], filtros: Filtros) =>
  soloVerificadas(filtros) ? [] : buscarCasos(casos, filtros)

/** ¿Se ofrece separar las que no se sabe si son públicas o privadas? Solo si hay alguna. */
export const haySinClasificar = (casos: Pick<Buscable, 'tipo'>[], filtros: Filtros) =>
  filtros.tipo === 'sin-clasificar' || casos.some(({ tipo }) => tipo === 'sin-clasificar')

/** Del más reciente al más antiguo si no se pide otro orden. */
export const ordenarCasos = <T extends Buscable>(casos: T[], { orden }: Filtros) =>
  ordenar(
    casos.toSorted((a, b) => b.dia.localeCompare(a.dia) || a.nombre.localeCompare(b.nombre, 'es')),
    orden,
  )

/** Cuántas hay en cada pestaña. `verificadas` son las del registro con los mismos filtros. */
export const contar = <T extends Buscable>(
  verificadas: number,
  casos: T[],
  filtros: Filtros,
): Cuentas => ({
  todas: verificadas + casosALaVista(casos, { ...enRegistro(filtros), estado: undefined }).length,
  verificadas,
  noVerificadas: buscarCasos(casos, filtros).length,
})

/** Una fila de la lista: una brecha del registro o un caso sin verificar. */
export interface Hito<B, C> {
  dia: string
  riesgo?: Riesgo
  brecha?: B
  caso?: C
}
/**
 * Une las brechas ya filtradas, de la más reciente a la más antigua, y los casos que tocan. El mismo día va
 * primero la verificada.
 */
export function enLinea<B extends { fecha: string; riesgo: Riesgo }, C extends Buscable>(
  brechas: B[],
  casos: C[],
  filtros: Filtros,
): Hito<B, C>[] {
  const hitos: Hito<B, C>[] =
    filtros.estado === 'no-verificadas'
      ? []
      : brechas.map((brecha) => ({ dia: brecha.fecha, riesgo: brecha.riesgo, brecha }))
  for (const caso of ordenarCasos(casosALaVista(casos, filtros), {}))
    hitos.push({ dia: caso.dia, riesgo: caso.riesgo, caso })
  return ordenar(
    hitos.sort((a, b) => (a.dia === b.dia ? 0 : a.dia < b.dia ? 1 : -1)),
    filtros.orden,
  )
}

const mesLargo = new Intl.DateTimeFormat(idioma, { month: 'long', year: 'numeric', timeZone: 'UTC' })
/** «Diciembre de 2026». */
export function nombreMes(dia: string) {
  const nombre = mesLargo.format(new Date(dia.slice(0, 7) + '-01'))
  return nombre[0].toUpperCase() + nombre.slice(1)
}
/** Cada fila con el mes que abre, si es la primera de ese mes. Por riesgo no hay línea de tiempo. */
export function conMeses<T extends { dia: string }>(hitos: T[], orden?: Orden) {
  let anterior = ''
  return hitos.map((hito) => {
    const mes = hito.dia.slice(0, 7)
    const abre = !esPorRiesgo(orden) && mes !== anterior
    anterior = mes
    return { ...hito, mes: abre ? nombreMes(hito.dia) : undefined }
  })
}

const suposicion =
  'Lo dicen los atacantes o la prensa y nadie lo ha comprobado. Damos por filtrada la información que indica la ' +
  'publicación hasta que quien confirme el caso diga cuál fue de verdad. '
/** Lo que hay que saber antes de leer la lista. La de las verificadas no lo necesita. */
export function explicacion(filtros: Filtros) {
  if (filtros.estado === 'verificadas') return ''
  const [titular, resto] =
    filtros.estado === 'no-verificadas'
      ? ['Estar aquí no prueba que haya habido un ataque.', suposicion]
      : filtros.sector
        ? ['Con este filtro solo salen las verificadas.', 'De las demás no sabemos el sector. ']
        : filtros.reiteradas
          ? [
              'Con este filtro solo salen las verificadas.',
              'Las demás no cuentan como brechas repetidas. ',
            ]
          : ['«No verificada» no prueba que haya habido un ataque.', suposicion]
  return `<p class="advertencia"><strong>${titular}</strong> ${resto}<a href="/criterios/#no-verificadas">Cómo pasa un caso a verificado</a></p>`
}
