import { ataques, sinDocumento } from './ataques.ts'
import type { Comprobado } from './casos.ts'
import { porNombre } from './instituciones.ts'

/** Los ataques confirmados que no tienen ficha. Los demás ya están en el registro. */
export const confirmados = [...ataques, ...sinDocumento].flatMap(({ entidad, fecha }): Comprobado[] => {
  const id = porNombre(entidad)
  return id ? [{ entidad: id, fecha }] : []
})
