import { patron, type Titular } from './lexico.ts'
import { senal } from './marcas.ts'
import { menciones, type Mencion } from './piezas.ts'

// Lo que un titular dice en contra de un ataque. Sale en la página del caso, así que tiene que ser exacto: negar
// que robaran datos no es negar el ataque, y «no descartan un hackeo» no lo niega.

/** Que no lo hubo, que no causó daños, que no pasó de un intento o que no se llevaron datos. */
export type Respuesta = 'niega' | 'ileso' | 'intento' | 'sinRobo'

const ataque = '(ataque|ataques|atacan|atacado)'
const nexos =
  '(un|el|que|de|a|por|sobre|en|su|ningun|hubo|haber|fuera|sido|sufrido|sufre|fue|fueron|victima|asunto' +
  '|noticia|sistema|pagina|web|portal|datos|informacion|duda|otro|entidad)*'
const suelto = '[^coma punto]{0,6}'
const niega = patron(
  `niega ${nexos} ${ataque}|${senal} .* (lo niega|niega (?=$|coma|punto))` +
    `|(no|sin) (sufre|sufren|sufrido|hubo|haber|fue|fueron|se (trata|consta|detecta)) ${nexos} ${ataque}` +
    `|(no|sin) .{0,2} (prueba|registro) de ${nexos} ${ataque}|sin (ningun|duda)? ${ataque}` +
    `|no (detecta|reporta|consta|encuentra) ${nexos} ${ataque}` +
    // «Hackeo a la SAT nunca ocurrió», «…, descartado por el MP», «… resultó ser una falla».
    `|${senal} ${suelto} (no se? (ocurre|hubo|fue cierto) (?=$|coma|punto|segun|asegura|explica)|coma? (fue|fueron)? sido? descartado)` +
    `|${senal} ${suelto} (fue|fueron) (en|otra|mente|un){0,3} (falla|conjetura|prueba)` +
    `|${senal} ${suelto} fue falso|fue falso (${nexos} ${senal}|que el? entidad ${nexos} ${senal})|^falso punto|noticia falso|falso alarma (?! punto hubo)` +
    `|bulo|no fue cierto`,
)
/** «No descartan», «no es cierto que no fue hackeada», «sin desmentido», «no fue falsa alarma»: no lo niegan. */
const noLoNiega = patron(
  `(no|sin) [^coma punto ataque saqueo ataques atacan atacado]{0,4} (no|sin|niega|descartado|falso|bulo)`,
)
/** «Confirma el hackeo, pero niega que robaran datos»: el ataque no lo niega. */
const reconoce = patron(`(?<!no se?) confirma punto? ${nexos} ${senal}`)
/** «Renap niega hackeo; SAT confirma ataque»: quien lo reconoce es otra. */
const otraLoReconoce = patron('(?<=niega .*) (coma|punto|y) el? entidad confirma .*$')
/**
 * «SAT niega que el hackeo al Renap afecte a contribuyentes», «Detenido niega haber hackeado a la SAT»: niegan
 * otra cosa, y el ataque lo dan por hecho.
 */
const niegaOtraCosa = patron(
  `niega que (un|el|duda)* ${senal} [^coma punto entidad]{0,6} entidad ` +
    '(?!$|coma|punto|y|conector|tras|por|haber sido? (asunto|ocurre|hubo)|(haber|otra)? sido? cierto)' +
    '|niega (que [^coma punto entidad]{0,3} haber|haber) (atacado|atacan) [^coma punto]* entidad' +
    '|^(el|un)? antiguo niega|niega que (el|un|su)? datos atacado de el? entidad (?!$|coma|punto)',
)
export const daPorHecho = ({ letras }: Titular) => niegaOtraCosa.test(letras)

const sinRobo = patron(
  `(?<!no) niega (${nexos} saqueo|[^coma punto]* (datos|informacion|registro) [^coma punto]* atacado)` +
    `|(no|sin) (hubo|haber|sufre|sufren|detecta|reporta|consta)? ${nexos} saqueo` +
    `|sin que [^coma punto]* (datos|informacion|registro) [^coma punto]* atacado` +
    `|${senal} [^coma punto]{0,6} no (golpea|expone) (el|su)* (datos|informacion|registro)` +
    `|(datos|informacion) [^coma punto]{0,4} no (fue|fueron) (caido|atacado)`,
)
// «Sin afectación a sus clientes» no dice nada de los sistemas.
const ileso = patron(`(no|sin) .{0,2} afectacion (?!a|para)|datos [^coma punto]{0,4} integra`)
const intento = patron(
  `(intento|frustra) otra? de? ${nexos} ${senal}` +
    `|${senal} ${suelto} ((fue|fueron) (otra|mente|un|de)* (frustrado|intento)|no .{0,2} (exito|de un intento))`,
)

const niegaElla = patron(
  `^((coma el? entidad)* y el? entidad)? coma? se* (lo? niega|((explica|asegura|confirma) (de|que)*)? (no|sin) ${nexos} ${senal})`,
)
/** «SIB descarta que Banrural haya sufrido un ciberataque»: habla de Banrural. */
const niegaDeOtra = patron('^coma? se* niega de? que el? entidad')
/** «Gobierno descarta hackeo a la SAT»: lo que se niega es de la que se nombra después. */
const niegan = patron('niega [^coma punto]*$|(no|sin) [^coma punto]*$')
/** ¿El desmentido habla de esta entidad? En «Renap niega hackeo; SAT confirma ataque», solo del Renap. */
const quienesNiegan = (titular: Titular) =>
  menciones(titular).filter(
    (m) => !m.institucion.interviene && niegaElla.test(m.despues) && !niegaDeOtra.test(m.despues),
  )
function esDeElla(titular: Titular, { institucion, antes, despues }: Mencion) {
  if (niegaDeOtra.test(despues)) return false
  const quienes = quienesNiegan(titular)
  if (!quienes.length || quienes.some((mencion) => mencion.institucion === institucion)) return true
  return niegan.test(antes) || niegaElla.test(despues)
}

/** «Confirman hackeo a Renap; SAT niega ataque cibernético»: la que niega es otra, y habla de lo suyo. */
export const niegaOtra = (titular: Titular, mencion: Mencion) =>
  quienesNiegan(titular).length > 0 && !esDeElla(titular, mencion)

/** Todo lo que dice en contra un titular ya marcado; si se da una entidad, solo lo que habla de ella. */
export function respuestasDe(titular: Titular, mencion?: Mencion): Respuesta[] {
  const { letras } = titular
  const otraCosa = daPorHecho(titular)
  const niegaElAtaque =
    !otraCosa &&
    niega.test(letras) &&
    !noLoNiega.test(letras) &&
    !reconoce.test(letras.replace(otraLoReconoce, ''))
  const dadas: Respuesta[] = []
  if (niegaElAtaque && (!mencion || esDeElla(titular, mencion))) dadas.push('niega')
  if (ileso.test(letras)) dadas.push('ileso')
  if (intento.test(letras)) dadas.push('intento')
  if (!otraCosa && sinRobo.test(letras)) dadas.push('sinRobo')
  return dadas
}
