import { patron } from './lexico.ts'
import { personas, unAtaque } from './marcas.ts'
import {
  articulo,
  contenido,
  cosa,
  cuando,
  cuentan,
  deGente,
  deQuienAtaca,
  dudas,
  loCuentan,
  rasgo,
  type Mencion,
} from './piezas.ts'

// La entidad como objeto del ataque: «hackeo a la SAT», «hackean la SAT», «roban datos de la SAT».

export type Papel = 'atacada' | 'aludida' | undefined

const golpea =
  '(golpea|vulneran|expone|tumba|cifra|deja (sin|fuera de) (servicio|sistema|rasgo|acceso) (?=a))'
/** «Datos de 3 mil clientes»: la cantidad va aparte. */
const gente = `${personas} (?<=${contenido} (${rasgo}|de|${articulo}|cantidad|${personas})*)`
/**
 * Entre el ataque y el nombre. Cualquier otra palabra podría ser la verdadera víctima. Ninguna opción puede
 * empezar donde acaba otra igual: si un trozo se lee de dos maneras, un titular raro tarda segundos.
 */
const enMedio = patron(
  `^(a|en|de|y|${articulo}|${dudas}|${cosa}|${contenido}|${rasgo}|${golpea}|${gente}|${deQuienAtaca}` +
    `|cantidad|unidad|mensaje|mente|por? otro vez|tiempo|que (?=golpea|sufre)|sufre (?=${articulo}?$)` +
    `|entidad (coma (?!de|en)|(?=y))|(obliga|deja) (?=a ${articulo}?$))*$`,
)
/** Justo delante del nombre: «hackeo a la SAT», «afecta la SAT». */
const alLado = patron(
  `(a|en|de|golpea mente?|vulneran|expone|tumba|cifra|que sufre) ${articulo}? (portal|cosa)?$`,
)
const objetoDirecto = patron(`^${cuando}? ${articulo}?$`)
/** «A la PGN y la SIT»: sin repetir la preposición, puede empezar otra frase, como «y el Congreso discute». */
const enLista = patron(`entidad coma? y? ${articulo}?$`)
const acabaLaLista = patron(
  `^((coma|y) ${articulo}? entidad)*($|coma|punto|fue|fueron|ocurre|golpea|expone|deja)`,
)
/** «Hackeo a Cemaco y la SIB, en alerta»: la que interviene solo cuenta si ahí acaba la frase. */
const nadaMas = patron('^($|punto que se consta)')

/** «Un ataque obliga a la SAT a cerrar» o «deja a la SAT sin sistema». Si la obliga a otra cosa, es de otros. */
const laDetiene = patron(`(obliga|deja) a ${articulo}?$`)
const detenida = patron(
  `^(a parar (?!.*(por|de el? entidad|empresa))|(sin|fuera de) (servicio|sistema|rasgo|acceso|pagina|web))`,
)

const enlaces = `(de|por|sobre|que|hubo|${articulo}|${dudas})*`
/** Delante de «un hackeo»: el principio de la frase o alguien que lo cuenta. No «taller de» ni «cómo evitar». */
const seCuenta = patron(
  `(^|coma|punto|y (?=que se consta)) ((${loCuentan}) ${enlaces}|(${articulo}|${dudas}|vario)*)$`,
)
/** Al principio de la frase: «alertan de», «reportan». */
const seCuentanVarios = patron(`(^|coma|punto) ((${loCuentan}) (${dudas}|el|de|sobre)*)?$`)
const estadistica = patron('cantidad|aumenta|ciento|dias')
const dePaso = patron(`(tras|dias) de? (alerta|denuncia|reporta)? ${enlaces}$`)
/** «Piden explicaciones por el hackeo a la SAT» no lo cuenta: lo da por sabido. */
const porEse = patron(`por ${enlaces}$`)
/** «Debate por robo de datos en el Congreso»: puede ser el sitio del debate. */
const quizaElSitio = patron('en')
/** «Así hackean…», «para que hackeen…», «el hacker que…»: no cuentan que haya pasado. */
const sinCerteza = patron('(como|si|para|no|ni|por que) [^coma punto]*$')
/** «Diputado asegura que hackearon…» solo vale si a quien lo dice se le cree. */
const loDiceAlguien = patron(`${cuentan} (que|${dudas}|de|sobre)*$`)
/** «Datos robados de la SAT», «hackeada la página de la SAT». */
const loSufrido = patron(
  `(^|coma|punto|${cuentan}|filtran|venden|accede|circula) ` +
    `(falla (de|en)|de|que|fue|fueron|sido|${articulo}|${dudas}|${contenido}|${cosa}|${rasgo}|${deGente})*$`,
)
const unoCualquiera = patron('(^|coma|punto) (un|otro)$')
const loImagina = patron('^.{0,3} (seria|podria)')
const deEllaMisma = patron(`^de ${articulo}?$`)
/** Detrás de «hackeo de la SAT»: si no, puede que lo haga ella. */
const loSufreElla = patron('^($|coma|punto|fue|fueron|golpea|expone|deja|ocurre|tras)')
const loDenuncian = patron('(denuncia|reporta) [^coma punto]*$')

/** Una señal de ataque, lo que tiene delante y lo que hay entre ella y el nombre de la entidad. */
interface Golpe {
  previo: string
  hecho: string
  medio: string
}
/** ¿Va unido al nombre, como en «hackeo a la SAT», «hackean la SAT» o «hackeo a Renap y la SAT»? */
function vaUnido({ hecho, medio }: Golpe, { institucion, despues }: Mencion) {
  if (!enMedio.test(medio)) return false
  if (alLado.test(medio) || (/[=~]/.test(hecho) && objetoDirecto.test(medio))) return true
  if (!enLista.test(medio) || !acabaLaLista.test(despues)) return false
  return !institucion.interviene || nadaMas.test(despues)
}

const hayDatos = patron(contenido)
const lista = `((coma|y|a|en|de|el)* entidad)*`
/**
 * Detrás de un robo de datos. Con otra cosa suele ser una estafa a los clientes («mediante mensajes»), una
 * filtración a la prensa («sobre un caso») o un robo de los de siempre.
 */
const finSeguro = patron(
  `^${lista} ($|punto (${cuando} ${loCuentan}|(${loCuentan}))|coma (conector|(${loCuentan}))` +
    // «Filtración de datos de Cemaco: 20 mil registros».
    `|punto cantidad{1,3} ${contenido} $|punto que se consta|en el? (${dudas}|rasgo)? internet|(a el|en) venta|por (un|el)? (hackers|grupo|falla|cantidad)` +
    `|(tras|y|coma|punto) [^coma punto]{0,4} (ataque|atacan|atacado))`,
)
/** «Hackers encriptan datos del IGSS y piden rescate». */
const sigueElAtaque = patron('^y (?!el? entidad)')
const esSeguro = ({ hecho, medio }: Golpe, despues: string) =>
  (hecho !== '%' && !(/[=~]/.test(hecho) && hayDatos.test(medio))) ||
  finSeguro.test(despues) ||
  (hecho === '=' && sigueElAtaque.test(despues))

/** Va unido, pero puede que el ataque sea de otros. */
function quizaEsDeOtros(golpe: Golpe, { institucion, despues }: Mencion) {
  const { previo, hecho, medio } = golpe
  // «El hackeo de la PNC a periodistas» lo hace ella.
  if (/[#&]/.test(hecho) && deEllaMisma.test(medio) && !loSufreElla.test(despues)) return true
  // «Denuncian un robo de datos en el MP» o «al MP»: puede ser el sitio donde lo denuncian.
  if (institucion.interviene && loDenuncian.test(previo)) return true
  if (!esSeguro(golpe, despues)) return true
  return laDetiene.test(medio) && (institucion.interviene || !detenida.test(despues))
}

const varias = patron(`^y ${articulo}? entidad`)
/** ¿Lo cuenta como algo que ha pasado? */
function haPasado({ previo, hecho, medio }: Golpe, { antes, despues }: Mencion) {
  if (hecho === '=')
    return !sinCerteza.test(previo) && (!loDiceAlguien.test(previo) || seCuenta.test(previo))
  if (hecho === '~') return loSufrido.test(previo)
  // «Ciberataques a la SAT aumentan un 20 %» no es un caso.
  if (hecho === '&') {
    if (!seCuentanVarios.test(previo) || estadistica.test(antes + despues)) return false
    return !!previo || varias.test(despues) || medio.includes('@')
  }
  return seCuenta.test(previo) && !(unoCualquiera.test(previo) && loImagina.test(despues))
}

const partes = patron(`^(.*)(?=${unAtaque}|ataques|atacan|atacado)`)

function golpeA({ antes }: Mencion): Golpe | undefined {
  const previo = antes.match(partes)?.[0]
  if (previo === undefined) return
  return { previo, hecho: antes[previo.length], medio: antes.slice(previo.length + 1) }
}
/** El ataque que va unido a su nombre, si es suyo sin duda. */
function suGolpe(mencion: Mencion) {
  const golpe = golpeA(mencion)
  return golpe && vaUnido(golpe, mencion) && !quizaEsDeOtros(golpe, mencion) ? golpe : undefined
}

/** Lo que se dice de ella si es el objeto del ataque. */
export function objeto(mencion: Mencion): Papel {
  const golpe = suGolpe(mencion)
  if (!golpe) return
  const { previo, hecho, medio } = golpe
  if (dePaso.test(previo)) return 'aludida'
  if (haPasado(golpe, mencion)) return 'atacada'
  if (/[#%]/.test(hecho) && porEse.test(previo) && !quizaElSitio.test(medio)) return 'aludida'
  return
}
/** ¿Va unido a su nombre, aunque no se cuente como algo que ha pasado? Basta para quien lo niega. */
export const loNombra = (mencion: Mencion) => !!suGolpe(mencion)
