import { esOtra, recuerda, seDescarta } from './descartes.ts'
import type { Institucion } from './instituciones.ts'
import { patron, type Titular } from './lexico.ts'
import { cuantos, hayAtaque, marcar, personas, senal } from './marcas.ts'
import { respuestaDe, type Respuesta } from './respuestas.ts'

// Decide, solo por las palabras del titular, si una noticia dice que han atacado a una entidad. Nadie revisa lo
// que elige, así que no busca palabras sospechosas: el titular tiene que estar escrito de una de las pocas
// formas que lo dicen sin duda. Una palabra que no se espera basta para dejarlo fuera.
//
//   objeto   «Detectan posible hackeo a la página web de la SAT»: solo caben cosas de la entidad en medio
//   víctima  «La página de la SAT fue hackeada», «Usac sufre un ciberataque»
//   propia   «SAT confirma un hackeo a sus sistemas»: lo cuenta ella, y habla de lo suyo
//
// Lo que niega el ataque o lo recuerda de paso («tras el hackeo a la SAT») se devuelve entre paréntesis: puede
// acompañar a otro titular, pero no abre un caso.

/** Sube al cambiar las reglas o las instituciones: el recolector vuelve a clasificar lo que ya tenía. */
export const versionReglas = 4

// Lo que se admite en cada sitio.
const articulo = '(el|un|su)'
const dudas = '(duda|otro|vario)'
// En un banco, «las cuentas» son las de sus clientes.
const cosa = '(pagina|web|sistema|servidor|portal|cosa|servicio|cuentas (?=de redes|rasgo))'
const contenido = '(datos|clave|informacion|registro|cuentas secreto)'
const rasgo = '(rasgo|digital|secreto|delicado|cibernetico|redes)'
/** «Datos de clientes de Banrural» son suyos. «Hackean a clientes de Banrural» no es un ataque al banco. */
const deGente = `(cantidad|${personas}) (?<=${contenido} (${rasgo}|de|${articulo}|cantidad|${personas})*)`
const deQuienAtaca = '(por|de) (un|el)? (grupo|hackers) (gentilicio|adjetivo|cantidad|propio|otra){0,3}'
const golpea =
  '(golpea|vulneran|expone|tumba|deja (sin|fuera de) (servicio|sistema|rasgo|acceso) (?=a)) mente?'
/** Entre el ataque y el nombre. Cualquier otra palabra podría ser la verdadera víctima. */
const enMedio = patron(
  `^(a|en|de|y|${articulo}|${dudas}|${cosa}|${contenido}|${rasgo}|${golpea}|${deGente}|${deQuienAtaca}` +
    `|entidad (coma (?!de|en)|(?=y))|(obliga|deja) (?=a ${articulo}?$))*$`,
)
/** Justo delante del nombre: «hackeo a la SAT», «afecta la SAT». */
const alLado = patron(`(a|en|de|golpea mente?|vulneran|expone|tumba) ${articulo}? (portal|cosa)?$`)
const objetoDirecto = patron(`^${articulo}?$`)
/** «A la PGN y la SIT»: sin repetir la preposición, puede empezar otra frase, como «y el Congreso discute». */
const enLista = patron(`entidad coma? y? ${articulo}?$`)
const acabaLaLista = patron(
  `^((coma|y) ${articulo}? entidad)*($|coma|punto|fue|fueron|ocurre|golpea|expone|deja)`,
)

/** «Un ataque obliga a la SAT a cerrar» o «deja a la SAT sin sistema». Si la obliga a otra cosa, es de otros. */
const laDetiene = patron(`(obliga|deja) a ${articulo}?$`)
const detenida = patron(
  `^(a parar (?!.*(por|de el? entidad|empresa))|(sin|fuera de) (servicio|sistema|rasgo|acceso|pagina|web))`,
)

const cuentan =
  '(alerta|detecta|investiga|denuncia|reporta|confirma|consta|ocurre|expone|sufre|sufren|hubo|caido)'
const enlaces = `(de|por|que|hubo|${articulo}|${dudas})*`
/** Delante de «un hackeo»: el principio de la frase o alguien que lo cuenta. No «taller de» ni «cómo evitar». */
const seCuenta = patron(`(^|coma|punto|${cuentan}) ${enlaces}$`)
const seCuentanVarios = patron(`(confirma|detecta|reporta|denuncia|sufre|sufren) (${dudas}|el)*$`)
const estadistica = patron('cantidad|aumenta|dias')
const dePaso = patron(`(tras|dias) de? (alerta|denuncia|reporta)? ${enlaces}$`)
/** «Piden explicaciones por el hackeo a la SAT» no lo cuenta: lo da por sabido. */
const porEse = patron(`por ${enlaces}$`)
/** «Debate por robo de datos en el Congreso»: puede ser el sitio del debate. */
const quizaElSitio = patron('en')
/** «Así hackean…», «si hackean…»: no cuentan que haya pasado. */
const sinCerteza = patron('(como|para|no|por que) [^coma punto]*$')
/** «Datos robados de la SAT», «hackeada la página de la SAT». */
const loSufrido = patron(
  `(^|coma|punto|${cuentan}|filtran|accede|circula) ` +
    `(falla (de|en)|de|que|fue|fueron|sido|${articulo}|${dudas}|${contenido}|${cosa}|${rasgo})*$`,
)
const unoCualquiera = patron('(^|coma|punto) (un|otro)$')
const loImagina = patron('^.{0,3} (seria|podria)')
const deEllaMisma = patron(`^de ${articulo}?$`)
const loDenuncian = patron('(denuncia|reporta) [^coma punto]*$')

interface Mencion {
  institucion: Institucion
  /** Las clases de lo que tiene delante y detrás. */
  antes: string
  despues: string
}
const menciones = ({ letras, entidades }: Titular): Mencion[] =>
  [...letras.matchAll(/@/g)].map(({ index }, i) => ({
    institucion: entidades[i],
    antes: letras.slice(0, index),
    despues: letras.slice(index + 1),
  }))

type Papel = 'atacada' | 'aludida' | undefined

/** Una señal de ataque, lo que tiene delante y lo que hay entre ella y el nombre de la entidad. */
interface Golpe {
  previo: string
  hecho: string
  medio: string
}
/** ¿Va unido al nombre, como en «hackeo a la SAT», «hackean la SAT» o «hackeo a Renap y la SAT»? */
function vaUnido({ hecho, medio }: Golpe, despues: string) {
  if (!enMedio.test(medio)) return false
  if (alLado.test(medio) || (/[=~]/.test(hecho) && objetoDirecto.test(medio))) return true
  return enLista.test(medio) && acabaLaLista.test(despues)
}
const haciaOtro = patron('^a')
/** Va unido, pero puede que el ataque sea de otros. */
function quizaEsDeOtros({ previo, medio }: Golpe, { institucion, despues }: Mencion) {
  // «El hackeo de la PNC a periodistas» lo hace ella.
  if (deEllaMisma.test(medio) && haciaOtro.test(despues)) return true
  // «Denuncian un robo de datos en el MP» o «al MP»: puede ser el sitio donde lo denuncian.
  if (institucion.interviene && loDenuncian.test(previo)) return true
  return laDetiene.test(medio) && (institucion.interviene || !detenida.test(despues))
}
/** ¿Lo cuenta como algo que ha pasado? */
function haPasado({ previo, hecho }: Golpe, { antes, despues }: Mencion) {
  if (hecho === '=') return !sinCerteza.test(previo)
  if (hecho === '~') return loSufrido.test(previo)
  // «Ciberataques a la SAT aumentan un 20 %» no es un caso.
  if (hecho === '&') return seCuentanVarios.test(previo) && !estadistica.test(antes + despues)
  return seCuenta.test(previo) && !(unoCualquiera.test(previo) && loImagina.test(despues))
}

/** Lo que se dice de ella si es el objeto del ataque, como en «hackeo a la SAT». */
function objeto(mencion: Mencion, respuesta?: Respuesta): Papel {
  const [, previo, hecho, medio] = mencion.antes.match(/^(.*)([#&=~])([^#&=~]*)$/) ?? []
  if (!hecho) return
  const golpe = { previo, hecho, medio }
  if (!vaUnido(golpe, mencion.despues) || quizaEsDeOtros(golpe, mencion)) return
  if (respuesta || dePaso.test(previo)) return 'aludida'
  if (haPasado(golpe, mencion)) return 'atacada'
  if (hecho === '#' && porEse.test(previo) && !quizaElSitio.test(medio)) return 'aludida'
}

const inicio = `(^|coma|punto|que|y|${cuentan})`
/** «La página web de», «los datos de clientes de»: lo que es de la entidad. */
const loSuyo = patron(
  `${inicio} (falla (de|en))? (de|y|${articulo}|${cosa}|${contenido}|${rasgo}|${deGente}|entidad (?=y))*$`,
)
const deUno = `(${articulo}|${dudas})*`
const acaba = '(?=$|coma|punto|y|conector)'
const padece = (ser: string, sufrir: string) =>
  `(((${ser}|podria hubo) sido? mente?)? atacado|(${sufrir}|${ser} sufrido|enfrenta|bajo) ${deUno} ataque` +
  `|(${ser} sido?)? victima de ${deUno} ataque|${ser}? caido (por|tras de?) ${deUno} ataque ${acaba})`
const victima = patron(
  `^(coma? se* ${padece('(fue|fueron)', '(sufre|sufren)')}` +
    `|(coma ${articulo}? entidad)* y ${articulo}? entidad coma? ${padece('fueron', 'sufren')}` +
    ')',
)
/** «IGSS suspende citas por un ciberataque», «Inde restablece sus servicios de energía tras el ataque». */
const seDetiene = patron(
  `^(suspende|restablece) (su (${cosa}|${rasgo}) [^a en un otro vario empresa consejo coma punto entidad]{0,6}` +
    `|el? (${cosa}|${rasgo}) ((de|en)? el? (${cosa}|${rasgo}|mente))*) (por|tras de?) ${deUno} ataque ${acaba}`,
)

/** Quien habla es la entidad, sola o con otra: «SAT y Renap aclaran». */
const habla = patron(`${inicio} el? (entidad (coma|y) el?)*$`)
const conOtra = '((coma el? entidad)* y el? entidad)? coma? se*'
const explicar = '(detecta|investiga|denuncia|reporta|explica|enfrenta|sin explica)'
const mientras = `(que|de|por|a|lo|hubo|sido|sufrido|fue|fueron|sufre|sufren|victima|asunto|denuncia|reporta|detecta|${articulo}|${dudas}|${cosa}|${contenido}|${rasgo})*`
const seguido = '(?=$|coma|punto|y|conector|tras|para|por|el|que (?![^coma punto]* entidad))'
const deDatos = `${dudas}? (de ${contenido} ${rasgo}* (de ${contenido} ${rasgo}*)? (de ${cuantos} ${personas})?)?`
/** «A sus sistemas», «en su página web». Sus cuentas no: también se habla así de las de sus clientes. */
const aLoSuyo = `(a|en|de)? ((un|vario) de)? su (?!cuentas|servicio) (${cosa}|${contenido})`
const aSuSitio = `(a|en|de) el? (?!cuentas|servicio) ${cosa} (${cosa}|${rasgo})* ${seguido}`
const deLoSuyo = `${deDatos} ((${deQuienAtaca})? ${seguido}|${aLoSuyo}|${aSuSitio})`
const reconocido = patron(`^${conOtra} confirma ${mientras} (ataque|atacan|atacado) ${deLoSuyo}`)
const explicado = patron(
  `^${conOtra} (${explicar}|alerta) ${mientras} (ataque ${deDatos} (${aLoSuyo}|${aSuSitio})|atacan ${aLoSuyo})`,
)
/** «Investiga una filtración de datos de sus afiliados». Un robo que denuncia suele ser una estafa a clientes. */
const deLosSuyos = patron(
  `^${conOtra} (confirma|investiga|detecta) ${mientras} ataque ${dudas}? de ${contenido} ${rasgo}* ` +
    `de su (cantidad de?)* ${personas} ${acaba}`,
)
const explicadoPorQuienInterviene = patron(
  `^${conOtra} (confirma|${explicar}|alerta) ${mientras} ((ataque|atacado) ${deDatos}|atacan) ${aLoSuyo}`,
)
/** «SAT confirma un hackeo, el tercero contra un ministerio»: hay otra víctima. */
const deOtro = patron(`${senal} [^ataque ataques atacan atacado]* (a|en) (un|otro|vario|empresa)`)

/** ¿La entidad habla de un ataque a lo suyo, como en «SAT confirma un hackeo a sus sistemas»? */
function loCuentaElla({ institucion, antes, despues }: Mencion) {
  if (!habla.test(antes)) return false
  if (deLosSuyos.test(despues)) return true
  if (institucion.interviene) return explicadoPorQuienInterviene.test(despues)
  if (explicado.test(despues)) return true
  return (reconocido.test(despues) || seDetiene.test(despues)) && !deOtro.test(despues)
}

const respondido = patron(`^${conOtra} (confirma|${explicar}|niega)`)
const suyo = patron(`${senal} ${deLoSuyo}`)
const suyoSinDuda = patron(
  `${senal} ${deDatos} ${aLoSuyo}|su (${cosa}|${contenido}) [^coma punto]* ${senal}`,
)
/** «Se pronuncia por el ataque», «luego de la suspensión por un ataque»: habla de uno en concreto. */
const deEse = patron(`(tras|por|de) (que|hubo|${articulo}|${dudas})* (ataque|atacan|atacado)`)
const daConsejos = patron('consejo|como')
const trasElAtaque = patron('^coma? tras de? (un|el)? ataque')
/** «URL se pronuncia por el ataque», «SAT, tras el hackeo, revisa…»: no dice de quién es, pero lo sabe el caso. */
function algoResponde({ institucion, antes, despues }: Mencion, letras: string, respuesta?: Respuesta) {
  if (!habla.test(antes) || deOtro.test(letras) || !suyo.test(letras)) return false
  if (!respuesta && (!deEse.test(letras) || daConsejos.test(letras))) return false
  if (respondido.test(despues)) return !institucion.interviene || suyoSinDuda.test(letras)
  return !institucion.interviene && trasElAtaque.test(despues)
}

const noLoPadece = patron(`^coma? (no|sin) [^coma punto entidad]{0,3} ${senal}`)

function papelDe(mencion: Mencion, respuesta?: Respuesta): Papel {
  const papel = objeto(mencion, respuesta)
  if (papel) return papel
  const { antes, despues } = mencion
  const esSuyo = loSuyo.test(antes)
  if ((esSuyo && victima.test(despues)) || loCuentaElla(mencion))
    return respuesta ? 'aludida' : 'atacada'
  if (esSuyo && respuesta && noLoPadece.test(despues)) return 'aludida'
}

/**
 * Lo que el titular dice de cada entidad: `sat`, si la atacaron, o `(sat)`, si lo niega o lo recuerda de paso.
 * El día en que se publicó descarta los que hablan de otro año.
 */
export function afectadas(titulo: string, dia?: string): string[] {
  const titular = marcar(titulo)
  if (!titular.entidades.length || !hayAtaque(titular)) return []
  const respuesta = respuestaDe(titular)
  if (seDescarta(titular, respuesta === 'niega')) return []
  const antiguo = recuerda(titular, dia)
  const nombradas = menciones(titular).filter(
    ({ institucion, despues }) => !esOtra(institucion.id, despues),
  )
  const papeles = nombradas.map((mencion) => papelDe(mencion, respuesta))
  // Si ya se sabe de quién es el ataque, los demás solo opinan.
  const seSabe = papeles.some(Boolean)
  const elegidas = new Map<string, string>()
  nombradas.forEach((mencion, i) => {
    const { id } = mencion.institucion
    const acompana = !seSabe && algoResponde(mencion, titular.letras, respuesta)
    if (papeles[i] === 'atacada' && !antiguo) elegidas.set(id, id)
    else if ((papeles[i] || acompana) && !elegidas.has(id)) elegidas.set(id, `(${id})`)
  })
  return [...elegidas.values()]
}

/** ¿En este titular habla la propia entidad? Así, si niega el ataque, se sabe quién lo niega. */
export const hablaDeSi = (titulo: string, id: string) =>
  menciones(marcar(titulo)).some(
    ({ institucion, antes, despues }) =>
      institucion.id === id && habla.test(antes) && respondido.test(despues),
  )

const unoNuevo = patron('atacan|otro|sufre|sufren|alerta|confirma|denuncia|detecta|reporta')
/** «Hackean la SAT» cuenta un ataque. «Hackeo a la SAT: qué se sabe» puede hablar de uno que ya se conoce. */
export const cuentaUnoNuevo = (titulo: string) => unoNuevo.test(marcar(titulo).letras)
