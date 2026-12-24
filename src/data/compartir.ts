import { direccion } from './sitio.ts'

/** Abre WhatsApp con el mensaje escrito. Es un enlace normal: no carga nada de WhatsApp hasta que se pulsa. */
export const porWhatsapp = (texto: string, ruta: string) =>
  'https://wa.me/?text=' + encodeURIComponent(`${texto}\n${direccion}${ruta}`)
