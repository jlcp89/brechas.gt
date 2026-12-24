import { textoLimpio } from './lectores.ts'
import { origenDe } from './origenes.ts'

// Lee una noticia entera: sus párrafos, listas y tablas, sin el menú, las noticias relacionadas ni el pie. Se usa al
// revisar, en Node: una página pesa hasta 700 KB y el Worker no tiene tiempo para tanto.

/** Dónde acaba el elemento que empieza en esa posición. Cuenta los de la misma etiqueta que hay dentro. */
function cierreDe(html: string, etiqueta: string, desde: number) {
  let abiertos = 0
  for (const { 0: marca, index } of html
    .slice(desde)
    .matchAll(new RegExp(`<(/?)${etiqueta}(?=[\\s>])[^>]*>`, 'gi'))) {
    abiertos += marca[1] === '/' ? -1 : 1
    if (!abiertos) return desde + index
  }
  return -1
}

/** El elemento con esa clase. */
function elemento(html: string, clase: string) {
  const abre = new RegExp(
    `<([a-z]+)\\b[^>]*\\sclass=["'](?:[^"']*\\s)?${clase}(?:\\s[^"']*)?["'][^>]*>`,
    'i',
  )
  const hallado = html.match(abre)
  if (!hallado) return undefined
  const fin = cierreDe(html, hallado[1], hallado.index!)
  return fin < 0 ? undefined : { inicio: hallado.index!, fin }
}

/** Lo que va dentro del cuerpo y no es de la noticia: anuncios, enlaces a otras, formularios. */
const ajeno =
  /<(script|style|aside|footer|form|nav|figure|noscript|iframe|svg|button)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi
/** Donde empieza un trozo de texto distinto. */
const bloque = /(<\/?(?:p|li|ul|ol|h[1-6]|tr|table|div|section|article|blockquote|br)\b[^>]*>)/i
/** Los elementos de una lista y las filas de una tabla llevan esto delante: dependen de la frase que los abre. */
export const deLista = '· '

/** El texto de cada bloque. Uno que solo es un enlace lleva a otra noticia. */
function* bloques(html: string) {
  let marca = ''
  for (const [i, trozo] of html.split(bloque).entries()) {
    if (i % 2) {
      // Un párrafo dentro de un elemento de lista sigue siendo de ella.
      const etiqueta = trozo.toLowerCase()
      if (/^<(?:li|tr)\b/.test(etiqueta)) marca = deLista
      else if (/^<\/(?:li|tr|ul|ol|table)\b/.test(etiqueta)) marca = ''
      continue
    }
    const suyo = textoLimpio(trozo.replace(/<a\b[\s\S]*?<\/a>/gi, ' '))
    if (/\p{L}{2}/u.test(suyo)) yield marca + textoLimpio(trozo)
  }
}

/**
 * Los párrafos de una noticia. Si no encuentra el cuerpo falla, porque una página que no se ha podido leer no es una
 * noticia que no diga nada.
 */
export function leerCuerpo(html: string, origen: string): string[] {
  const clases = origenDe(origen)?.cuerpo
  if (!clases) throw new Error(`No se sabe dónde empieza el cuerpo de las noticias de «${origen}»`)
  const limpia = html.replace(ajeno, ' ')
  const donde = elemento(limpia, clases)
  if (!donde) throw new Error('No se encuentra el cuerpo de la noticia')
  // Las celdas de una fila van juntas: «Contacto: correo electrónico y teléfono».
  const dentro = limpia.slice(donde.inicio, donde.fin).replace(/<\/t[dh]>\s*<t[dh]\b[^>]*>/gi, ': ')
  const parrafos = [...bloques(dentro)]
  if (parrafos.join(' ').length < 200) throw new Error('El cuerpo de la noticia está vacío')
  return parrafos
}
