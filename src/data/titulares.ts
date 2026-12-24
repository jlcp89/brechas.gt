import { esOtra, recuerda, seDescarta } from './descartes.ts'
import { patron, type Titular } from './lexico.ts'
import { hayAtaque, marcar } from './marcas.ts'
import { loNombra, objeto, type Papel } from './objeto.ts'
import { menciones, type Mencion } from './piezas.ts'
import { quedaEnElAire, seDesdice } from './reservas.ts'
import { daPorHecho, niegaOtra, respuestasDe, type Respuesta } from './respuestas.ts'
import { algoResponde, diceQueNo, esVictima, hablaElla, loConfirma, loCuentaElla } from './sujeto.ts'

// Decide, solo por las palabras del titular, si una noticia dice que han atacado a una entidad. Lo que elige
// se propone para aprobar, así que no busca palabras sospechosas: el titular tiene que estar escrito de una de las pocas
// formas que lo dicen sin duda. Una palabra que no se espera basta para dejarlo fuera.
//
//   objeto.ts   «Detectan posible hackeo a la página web de la SAT»: solo caben cosas de la entidad en medio
//   sujeto.ts   «La página de la SAT fue hackeada», «SAT confirma un hackeo a sus sistemas»
//
// Lo que niega el ataque, lo deja en el aire (reservas.ts) o lo recuerda de paso («tras el hackeo a la SAT») se
// devuelve entre paréntesis: puede acompañar a otro titular, pero no abre un caso.

/** Sube al cambiar las reglas o las instituciones: el recolector vuelve a clasificar lo que ya tenía. */
export const versionReglas = 5

/** Con una de estas, el titular no cuenta un ataque que haya pasado. Que no hubiera daños no lo quita. */
export const loImpide = (respuestas: Respuesta[]) =>
  respuestas.includes('niega') || respuestas.includes('intento')

/** «SIB descarta que Banrural haya sufrido un ciberataque», «es falso que el Renap…». */
const deQuienLoNiegan = patron('(niega|falso) de? que el?$')

function papelDe(mencion: Mencion, titular: Titular): Papel {
  const contra = loImpide(respuestasDe(titular, mencion))
  const papel = objeto(mencion)
  if (
    contra &&
    (papel || loNombra(mencion) || diceQueNo(mencion) || deQuienLoNiegan.test(mencion.antes))
  )
    return 'aludida'
  if (papel === 'atacada' && seDesdice(mencion) && !niegaOtra(titular, mencion)) return 'aludida'
  if (papel) return papel
  if (esVictima(mencion) || loCuentaElla(mencion)) return contra ? 'aludida' : 'atacada'
  return
}

/**
 * Lo que el titular dice de cada entidad: `sat`, si la atacaron, o `(sat)`, si lo niega o lo recuerda de paso.
 * El día en que se publicó descarta los que hablan de otro año.
 */
export function afectadas(titulo: string, dia?: string): string[] {
  const titular = marcar(titulo)
  if (!titular.entidades.length || !hayAtaque(titular)) return []
  if (seDescarta(titular, respuestasDe(titular).includes('niega'))) return []
  const soloAcompana = recuerda(titular, dia) || quedaEnElAire(titular) || daPorHecho(titular)
  const nombradas = menciones(titular).filter(
    ({ institucion, despues }) => !esOtra(institucion.id, despues),
  )
  const papeles = nombradas.map((mencion) => papelDe(mencion, titular))
  // Si ya se sabe de quién es el ataque, los demás solo opinan.
  const seSabe = papeles.some(Boolean)
  const elegidas = new Map<string, string>()
  nombradas.forEach((mencion, i) => {
    const { id } = mencion.institucion
    const contra = respuestasDe(titular, mencion).length > 0
    const acompana = !seSabe && algoResponde(mencion, titular.letras, contra)
    if (papeles[i] === 'atacada' && !soloAcompana) elegidas.set(id, id)
    else if ((papeles[i] || acompana) && !elegidas.has(id)) elegidas.set(id, `(${id})`)
  })
  return [...elegidas.values()]
}

const seLlevaron = patron('saqueo|(datos|registro|informacion) [^coma punto]{0,4} atacado')
/** Lo que un titular dice de una entidad en contra del ataque, y si es ella quien habla. */
export function respuestasA(titulo: string, id: string) {
  const titular = marcar(titulo)
  const suyas = menciones(titular).filter(({ institucion }) => institucion.id === id)
  const dadas = suyas.length
    ? suyas.flatMap((mencion) => respuestasDe(titular, mencion))
    : respuestasDe(titular)
  return {
    respuestas: [...new Set(dadas)],
    hablaElla: suyas.some(hablaElla),
    loConfirma: !loImpide(dadas) && suyas.some(loConfirma),
    /** Si además reconoce que se llevaron datos. */
    confirmaRobo: !dadas.length && suyas.some(loConfirma) && seLlevaron.test(titular.letras),
  }
}

const unoNuevo = patron('atacan|otro|sufre|sufren|alerta|confirma|denuncia|detecta|reporta')
/** «Hackean la SAT» cuenta un ataque. «Hackeo a la SAT: qué se sabe» puede hablar de uno que ya se conoce. */
export const cuentaUnoNuevo = (titulo: string) => unoNuevo.test(marcar(titulo).letras)
const otroMas = patron('otro (ataque|saqueo|atacan)|(atacan|atacado) (por? otro vez|de otro)')
/** «Nuevo hackeo a la SAT»: no es el que ya se conocía. */
export const diceQueEsOtro = (titulo: string) => otroMas.test(marcar(titulo).letras)
const deRedes = patron('cosa (de|en)? redes|(cuentas|cosa|pagina) (de|en) redes')
/** «Hackean la cuenta de X de la SAT»: no es un ataque a sus sistemas. */
export const esDeRedes = (titulo: string) => deRedes.test(marcar(titulo).letras)
