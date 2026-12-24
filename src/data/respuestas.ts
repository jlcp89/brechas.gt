import { patron, type Titular } from './lexico.ts'
import { marcar, senal } from './marcas.ts'

// Lo que un titular dice en contra de un ataque: que no lo hubo, que no causó daños o que no pasó de un intento.

const dudas =
  '(un|el|que|de|a|por|en|su|ningun|hubo|sido|sufrido|fue|fueron|victima|asunto|sistema|datos|informacion|duda|otro)*'
const niega = patron(
  `niega ${dudas} ${senal}|${senal} .* lo niega` +
    `|(no|sin) (sufre|sufren|sufrido|hubo|fue|fueron|se (trata|consta|detecta)) ${dudas} ${senal}` +
    `|(no|sin) .{0,2} (prueba|registro) de ${dudas} ${senal}` +
    `|no (detecta|reporta|consta|encuentra) ${dudas} ${senal}|sin (ningun|duda)? ${senal}` +
    `|${senal} [^coma punto]{0,6} fue falso|fue falso ${dudas} ${senal}|^falso punto|noticia falso|falso alarma` +
    `|bulo|no fue cierto|datos se? .{0,2} integra`,
)
// «Sin afectación a sus clientes» no dice nada de los sistemas.
const ileso = patron('(no hubo|sin) afectacion (?!a|para)')
const intento = patron(`intento otra? de ${dudas} ${senal}|frustra ${dudas} ${senal}`)
/** «Confirma el hackeo, pero niega que robaran datos»: el ataque no lo niega. */
const reconoce = patron(`confirma ${dudas} ${senal}`)

export type Respuesta = 'niega' | 'ileso' | 'intento'

/** Lo que dice en contra del ataque un titular ya marcado, si dice algo. */
export function respuestaDe({ letras }: Titular): Respuesta | undefined {
  if (reconoce.test(letras)) return ileso.test(letras) ? 'ileso' : undefined
  if (niega.test(letras)) return 'niega'
  if (ileso.test(letras)) return 'ileso'
  return intento.test(letras) ? 'intento' : undefined
}
export const respuestaEn = (titular: string) => respuestaDe(marcar(titular))
