import { marca } from './sitio.ts'

/** Google puede recortar los títulos y las descripciones más largos. */
export const limites = { titulo: 65, descripcion: 165 }

/** Añade el nombre de la web solo si cabe: Google ya lo muestra encima del título. */
export function conMarca(titulo: string) {
  const completo = `${titulo} · ${marca}`
  return completo.length <= limites.titulo ? completo : titulo
}
