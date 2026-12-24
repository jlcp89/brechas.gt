import { codigoDatos, type Dato } from './guias.ts'

// Se buscan en el texto en minúsculas y sin tildes.
const patrones: [letra: string, patron: RegExp][] = [
  [
    'n',
    /\bnombres?\b(?! de usuario| y clave de la red)|\bapellidos?\b|datos identificativos|datos (basicos|de (identidad|identificacion))/,
  ],
  [
    'g',
    /(copias?|imagen|imagenes|fotocopias?) (escaneadas? )?(de los?|del|de) (dpi|documento|pasaporte)|documentos? de identidad escaneados|selfis?\b|selfies?\b|imagen del rostro|\bfoto(grafia)?s?\b/,
  ],
  ['f', /(fecha|ano|lugar) (y el lugar )?de nacimiento/],
  ['e', /\bcorreos?\b(?! postal)/],
  ['o', /\btelefonos?\b|\bcelular(es)?\b/],
  ['a', /\bdireccion(es)?\b(?! (ip|de correo|del? correo|electronica|profesional))|\bdomicilios?\b/],
  ['q', /\bnit\b|\bigss\b/],
  ['w', /\barmas?\b/],
  ['x', /\bsexo\b|(?<!violencia de )\bgenero\b|\bnacionalidad\b|estado civil/],
  [
    'l',
    /\bplanillas?\b|\bnominas?\b|\bsalarios?\b|salariales|laboral(es)?|\bpuestos?\b|hojas? de vida|\bcurriculums?\b|\bprofesion\b|academicos?|\bcarnes? (universitario|de estudiante)/,
  ],
  ['k', /\bpolizas?\b|\bcontratos?\b|productos? contratados?/],
  ['p', /\bpedidos?\b|\bcompras?\b|comprados|\bfacturas?\b/],
  ['r', /\breservas?\b|\bboletos?\b|\bhotel(es)?\b|\bviajes\b|\bvuelos?\b/],
  ['v', /\bplacas?\b|\bchasis\b/],
]

const sinTildes = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Desde aquí, la frase dice qué queda fuera, qué se ignora o qué asegura solo el atacante. */
const descarte =
  /\b(no|ni|sin|exclu\w+|descart\w+|niega|nego|atacantes? (dicen?|afirm\w+|asegur\w+))\b.*/
const sinConfirmar = /^(no hay datos afectados confirmados|sin confirmar|no ha confirmado)/

/**
 * El texto de una ficha en minúsculas y sin tildes. Pasa por `cambiar` lo que no da por expuesto: lo que la
 * entidad excluye, lo que asegura solo el atacante o, si nadie lo ha confirmado, el texto entero.
 */
export function separar(texto: string, cambiar: (parte: string, entero: boolean) => string) {
  const limpio = sinTildes(texto)
  if (sinConfirmar.test(limpio)) return cambiar(limpio, true)
  return limpio
    .split(/[.;:]\s+/)
    .map((frase) => frase.replace(descarte, (parte) => cambiar(parte, false)))
    .join('. ')
}

/**
 * Letras de `cruzables` que cita el texto de una ficha. Los datos con guía salen de `expuestos`, que se
 * revisa a mano. El resto se busca en el texto, sin lo que la entidad excluye.
 */
export function detallar(texto: string, expuestos: Dato[]) {
  const afirmado = separar(texto, () => '')
  const contacto = expuestos.includes('contacto')
  const letras = patrones
    .filter(([letra, patron]) => (contacto || !'eoa'.includes(letra)) && patron.test(afirmado))
    .map(([letra]) => letra)
  const detallado = letras.some((letra) => 'eoa'.includes(letra))
  const guias = codigoDatos(expuestos.filter((dato) => dato !== 'contacto' || !detallado))
  return guias + letras.join('')
}
