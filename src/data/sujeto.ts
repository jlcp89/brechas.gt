import { patron } from './lexico.ts'
import { cuantos, personas, senal, unAtaque } from './marcas.ts'
import {
  acaba,
  articulo,
  contenido,
  cosa,
  cuentan,
  deGente,
  deQuienAtaca,
  deUno,
  dudas,
  rasgo,
  type Mencion,
} from './piezas.ts'

// La entidad como sujeto: «la página de la SAT fue hackeada», «SAT confirma un hackeo a sus sistemas».

const inicio = `(^|coma|punto|que|y|${cuentan})`
/** «La página web de», «los datos de clientes de»: lo que es de la entidad. */
const loSuyo = patron(
  `${inicio} (falla (de|en)|caido de)? (de|y|${articulo}|${cosa}|${contenido}|${rasgo}|${deGente}|entidad (?=y))*$`,
)
/** «Sufre un hackeo institucional» no es de computadoras. */
const deVerdad = '(?!otra|adjetivo|rasgo|propio)'
const padece = (ser: string, sufrir: string) =>
  `(((${ser}|sigue|podria haber) sido? mente?)? atacado|(${sufrir}|${ser} sufrido|enfrenta|bajo) ${deUno} ${unAtaque} ${deVerdad}` +
  `|(${ser} sido?)? victima de ${deUno} ${unAtaque} ${deVerdad}` +
  `|(${ser}? caido|cae|${ser}? sigue? (fuera de|sin) (rasgo|sistema|servicio)) (por|tras de?) ${deUno} ataque ${acaba})`
const victima = patron(
  `^(coma? se* ${padece('(fue|fueron)', '(sufre|sufren)')}` +
    `|coma? sufren ataques|(coma ${articulo}? entidad)* y ${articulo}? entidad coma? (${padece('fueron', 'sufren')}|sufren ataques)` +
    ')',
)
/** «Hackeado por» alguien que no hackea, como la corrupción, es otra cosa. */
const porOtros = patron(
  `atacado por (?!${articulo}? ${dudas}? (hackers|grupo|pirata|falla|cantidad|hackeo))`,
)
/** «Datos del Renap expuestos en su informe»: lo de los datos necesita un final que no deje dudas. */
export const esVictima = ({ antes, despues }: Mencion) =>
  loSuyo.test(antes) && victima.test(despues) && !porOtros.test(despues)

/** «IGSS suspende citas por un ciberataque», «Inde restablece sus servicios de energía tras el ataque». */
const seDetiene = patron(
  `^(suspende|restablece) (en rasgo|[^a en un otro vario por empresa consejo coma punto entidad]){1,7}` +
    ` (por|tras de?) ${deUno} ataque ${acaba}`,
)
/** «Tras ciberataque, IGSS suspende la atención». */
const trasElSuyo = patron(`^(por|tras de?) ${deUno} ataque coma el?$`)
const para = patron('^(suspende|restablece)')

/** Quien habla es la entidad, sola o con otra: «SAT y Renap aclaran». */
const habla = patron(`${inicio} el? (entidad (coma|y) el?)*$`)
const hablaUnCargo = patron('^(el? cargo de el?)$')
const conOtra = '((coma el? entidad)* y el? entidad)? coma? se*'
const explicar = '(detecta|investiga|asegura|denuncia|reporta|explica|enfrenta|sin explica)'
const mientras = `(que|de|por|sobre|a|lo|hubo|haber|sido|sufrido|fue|fueron|sufre|sufren|victima|asunto|denuncia|reporta|detecta|punto|${articulo}|${dudas}|${cosa}|${contenido}|${rasgo})*`
const seguido =
  '(?=$|coma (?!conector mente? otra? (a|en)|que)|punto|y (?!cosa|rasgo|redes|web)|conector|tras|por|el' +
  '|que golpea (?![^coma punto]* (entidad|un|otro|empresa)))'
const deDatos = `${dudas}? (de ${contenido} ${rasgo}* (de ${contenido} ${rasgo}*)? (de ${cuantos} ${personas})?)?`
/** «Su red de distribuidores» es de ellos. */
const soloSuyo = `(?! ${rasgo}* de (otra|propio|adjetivo|${personas}))`
/** «A sus sistemas», «en su página web». Sus cuentas no: también se habla así de las de sus clientes. */
const aLoSuyo = `(a|en|de)? ((un|vario) de)? su (?!cuentas|servicio) (${cosa}|${contenido}) ${soloSuyo}`
const aSuSitio =
  `(a|en|de) (el|(?=pagina|portal|sistema|servidor)) (?!cuentas|servicio|sistema bancario) ${cosa}` +
  ` (${cosa}|${rasgo})* ${seguido}`
const deLoSuyo = `${deDatos} ((${deQuienAtaca})? ${seguido}|${aLoSuyo}|${aSuSitio})`
const reconocido = patron(`^${conOtra} confirma ${mientras} (${unAtaque}|atacan|atacado) ${deLoSuyo}`)
const explicado = patron(
  `^${conOtra} (${explicar}|alerta) ${mientras} (${unAtaque} ${deDatos} (${aLoSuyo}|${aSuSitio})|atacan ${aLoSuyo})`,
)
/** «Usac denuncia un ciberataque», y nada más. */
const denunciado = patron(`^${conOtra} (denuncia|reporta) ${deUno} ataque$`)
/** «Usac informa que su página fue hackeada». */
const lePaso = patron(
  `^${conOtra} (confirma|${explicar}|alerta) (de? que) su ${cosa} (de|en|${cosa}|${rasgo})* (fue|fueron) sido? atacado`,
)
/** «Investiga una filtración de datos de sus afiliados». Un robo que denuncia suele ser una estafa a clientes. */
const deLosSuyos = patron(
  `^${conOtra} (confirma|investiga|detecta) ${mientras} ${unAtaque} ${dudas}? de ${contenido} ${rasgo}* ` +
    `de su (cantidad de?)* ${personas} ${acaba}`,
)
const explicadoPorQuienInterviene = patron(
  `^${conOtra} (confirma|${explicar}|alerta) ${mientras} ((${unAtaque}|atacado) ${deDatos}|atacan) ${aLoSuyo}`,
)
const confirmaUnCargo = patron(`^confirma ${deUno} ataque ${dudas}? (de hackeo)? ${acaba}`)
/** «Fuimos hackeados, reconoce la SAT», «IGSS: sufrimos un ciberataque». */
const enPrimeraPersona = `(sufrimos ${deUno} ${unAtaque}|fuimos (atacado|victima de ${deUno} ${unAtaque}))`
const loDijo = patron(
  `^${enPrimeraPersona} (coma|punto)? (explica|confirma|asegura|reporta|denuncia) el?$`,
)
const loDice = patron(
  `^(explica|confirma|asegura|denuncia|reporta)? (coma|punto|que)* ${enPrimeraPersona}`,
)
/** «SAT confirma un hackeo, el tercero contra un ministerio»: hay otra víctima. */
const deOtro = patron(
  `${senal} [^ataque saqueo ataques atacan atacado]* ((a|en) (un|otro|vario|empresa|su empresa)|coma que golpea)`,
)

/** ¿La entidad habla de un ataque a lo suyo, como en «SAT confirma un hackeo a sus sistemas»? */
export function loCuentaElla({ institucion, antes, despues }: Mencion) {
  const { interviene } = institucion
  if (loDijo.test(antes) && !interviene) return true
  if (hablaUnCargo.test(antes)) return !interviene && confirmaUnCargo.test(despues)
  if (trasElSuyo.test(antes)) return !interviene && para.test(despues)
  if (!habla.test(antes)) return false
  if (deLosSuyos.test(despues) || lePaso.test(despues) || loDice.test(despues)) return true
  if (interviene) return explicadoPorQuienInterviene.test(despues)
  if (explicado.test(despues) || denunciado.test(despues)) return true
  return (reconocido.test(despues) || seDetiene.test(despues)) && !deOtro.test(despues)
}

const respondido = patron(`^${conOtra} (confirma|${explicar}|niega)`)
const suyo = patron(`${senal} ${deLoSuyo}`)
const suyoSinDuda = patron(
  `${senal} ${deDatos} ${aLoSuyo}|su (${cosa}|${contenido}) [^coma punto]* ${senal}`,
)
/** «Se pronuncia por el ataque», «luego de la suspensión por un ataque»: habla de uno en concreto. */
const deEse = patron(`(tras|por|sobre|de) (que|hubo|${articulo}|${dudas})* (${unAtaque}|atacan|atacado)`)
const daConsejos = patron('consejo|como|si')
const trasElAtaque = patron('^coma? tras de? (un|el)? ataque')
/** «URL se pronuncia por el ataque», «SAT, tras el hackeo, revisa…»: no dice de quién es, pero lo sabe el caso. */
export function algoResponde({ institucion, antes, despues }: Mencion, letras: string, contra: boolean) {
  if (!habla.test(antes) || deOtro.test(letras) || !(suyo.test(letras) || suyoSinDuda.test(letras)))
    return false
  if (!contra && (!deEse.test(letras) || daConsejos.test(letras))) return false
  if (respondido.test(despues)) return !institucion.interviene || contra || suyoSinDuda.test(letras)
  return !institucion.interviene && trasElAtaque.test(despues)
}

const noLoPadece = patron(`^coma? (no|sin) [^coma punto entidad]{0,3} ${senal}`)
export const diceQueNo = ({ antes, despues }: Mencion) => loSuyo.test(antes) && noLoPadece.test(despues)

/** ¿Habla la propia entidad? Así, si niega el ataque, se sabe quién lo niega. */
export const hablaElla = ({ antes, despues }: Mencion) => habla.test(antes) && respondido.test(despues)
/** ¿Reconoce el ataque? */
const loReconoce = patron(`^${conOtra} (confirma|denuncia|reporta)`)
export const loConfirma = (mencion: Mencion) =>
  habla.test(mencion.antes) && loReconoce.test(mencion.despues) && loCuentaElla(mencion)
