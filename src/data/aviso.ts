/** Caracteres que puede tener un aviso. */
export const largo = { minimo: 20, maximo: 3000 }

// Lo que añade el cifrado: 384 bytes de la clave, 12 del vector inicial y 16 de la firma.
const cifrado = 384 + 12 + 16

/** Bytes del aviso ya cifrado que acepta la API. En UTF-8, cada carácter ocupa como mucho tres. */
export const bytes = { minimo: cifrado + largo.minimo, maximo: cifrado + 3 * largo.maximo }
