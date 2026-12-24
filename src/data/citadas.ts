import { brechas } from 'virtual:registro-estatico'
import type { Cita, Fuente } from './apa'
import { bibliografia } from './bibliografia'
import { bibliografiaNormas } from './bibliografia-normas'

const porDireccion = new Map(
  [...bibliografia, ...bibliografiaNormas, ...brechas.flatMap((b) => b.fuentes)].map((f) => [f.url, f]),
)

/**
 * Los datos de las fuentes que se citan fuera de una ficha. Si falta alguna, la compilación se detiene:
 * ninguna página puede citar algo sin su referencia.
 */
export const citadas = (citas: Cita[]): Fuente[] =>
  citas.map(([aporta, url]) => {
    const fuente = porDireccion.get(url)
    if (!fuente) throw Error('Faltan en bibliografia.ts los datos de ' + url)
    return { ...fuente, aporta }
  })
