// La búsqueda del registro, igual en el Worker y en el navegador.

/** Minúsculas y sin tildes. Con texto ASCII evita NFD y la regex Unicode, que es lo más habitual. */
export function normalizar(s: string) {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 127) return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
  }
  return s.toLowerCase().trim()
}

/** Las palabras de la búsqueda, normalizadas y sin los signos que las rodean, como en «¿cemaco?». */
export const palabras = (q?: string) =>
  q
    ? normalizar(q)
        .split(/\s+/)
        .map((p) => p.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '') || p)
        .filter(Boolean)
    : []

/** Alguna palabra del texto empieza por la buscada: «cc» encuentra «CC», pero no «acceso». */
function empieza(texto: string, buscada: string) {
  for (let i = texto.indexOf(buscada); i >= 0; i = texto.indexOf(buscada, i + 1))
    if (i === 0 || !/[a-z0-9]/.test(texto[i - 1])) return true
  return false
}

/** El texto, ya normalizado, tiene todas las palabras, en cualquier orden: «dpi cemaco» y «cemaco dpi». */
export const contiene = (texto: string, buscadas: string[]) => buscadas.every((p) => empieza(texto, p))

/**
 * Lo que se busca de una ficha además de la entidad y el resumen, normalizado. El sector y los datos
 * expuestos, como «dpi,contacto», encuentran también las fichas que los dicen con otras palabras.
 */
export const textoAdicional = (
  { datos, titulo, expuestos }: { datos: string; titulo: string; expuestos: string },
  sector: string,
) => normalizar([datos, titulo, sector, expuestos].join(' '))

/**
 * Un DPI, un NIT, un teléfono, una tarjeta o un correo. El registro no guarda datos filtrados, así que
 * buscarlos solo serviría para dejarlos en una URL. El campo lo lleva en data-personal para los scripts.
 */
export const patronPersonal = String.raw`(?:\d[\s.-]*){7,}|@`
export const pareceDatoPersonal = (q: string) => new RegExp(patronPersonal).test(q)
