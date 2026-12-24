/** Datos expuestos con guía propia, del más delicado al menos. La letra es la de cruce.ts. */
export const datosConGuia = {
  salud: { letra: 's', ruta: '/guias/salud/', nombre: 'Datos de salud', tuyo: 'tus datos de salud' },
  dpi: { letra: 'd', ruta: '/guias/dpi/', nombre: 'DPI o pasaporte', tuyo: 'tu DPI' },
  tarjeta: { letra: 't', ruta: '/guias/tarjeta/', nombre: 'Tarjeta bancaria', tuyo: 'tu tarjeta' },
  cuenta: {
    letra: 'i',
    ruta: '/guias/cuenta/',
    nombre: 'Cuenta bancaria',
    tuyo: 'tu cuenta bancaria',
  },
  contrasena: { letra: 'c', ruta: '/guias/contrasena/', nombre: 'Contraseña', tuyo: 'tu contraseña' },
  contacto: {
    letra: 'm',
    ruta: '/guias/telefono/',
    nombre: 'Teléfono, correo o dirección',
    tuyo: 'tu teléfono, tu correo o tu dirección',
  },
} as const

export type Dato = keyof typeof datosConGuia
export const datos = Object.keys(datosConGuia) as Dato[]

/** Convierte «dpi,cuenta» en una lista en el orden de las guías. */
export function leerDatos(lista: string): Dato[] {
  const claves = lista ? lista.split(',') : []
  for (const c of claves) if (!(c in datosConGuia)) throw new Error('Dato expuesto desconocido: ' + c)
  return datos.filter((d) => claves.includes(d))
}
export const codigoDatos = (lista: Dato[]) => lista.map((d) => datosConGuia[d].letra).join('')

/** En cuántas fichas aparece un dato, para la lista de guías. */
export const enCuantas = (casos: number) =>
  casos === 0
    ? 'Todavía no aparece en el registro'
    : `Aparece en ${casos} ${casos === 1 ? 'brecha' : 'brechas'} del registro`
