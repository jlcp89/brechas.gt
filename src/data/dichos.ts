import type { Fila } from './casos.ts'
import type { Respuesta } from './respuestas.ts'

/** Una fila y lo que dice de una entidad. */
export interface Dicho {
  fila: Fila
  /** Cuenta un ataque. Si no, lo niega o lo recuerda de paso: solo acompaña a otra. */
  abre: boolean
  respuestas: Respuesta[]
  /** Quien habla en el titular es la propia entidad. */
  hablaElla?: boolean
  /** La entidad reconoce el ataque. */
  loConfirma?: boolean
  /** Y reconoce que se llevaron datos. */
  confirmaRobo?: boolean
}

const respuestas: Record<Respuesta, string> = {
  niega: 'Según un titular, no hubo ataque',
  ileso: 'Según un titular, no hubo afectación',
  intento: 'Según un titular, fue un intento',
  sinRobo: 'Según un titular, no hubo robo de datos',
}
const ultimoDia = (dichos: Dicho[]) =>
  dichos.reduce((ultimo, { fila }) => (fila.dia > ultimo ? fila.dia : ultimo), '')

/**
 * Lo que se dice en contra. Si lo dice la propia entidad, eso es lo que se cuenta. Si después reconoce el
 * ataque o el robo, ya no vale que alguien lo negara antes.
 */
export function respuestaA(dichos: Dicho[]) {
  const reconocido = ultimoDia(dichos.filter(({ loConfirma }) => loConfirma))
  const robo = ultimoDia(dichos.filter(({ confirmaRobo }) => confirmaRobo))
  const vale = (r: Respuesta) => (d: Dicho) =>
    d.respuestas.includes(r) &&
    (r !== 'niega' || d.fila.dia > reconocido) &&
    (r !== 'sinRobo' || d.fila.dia > robo)
  const niegan = dichos.filter(vale('niega'))
  if (niegan.some(({ hablaElla }) => hablaElla)) return 'La entidad lo niega'
  if (niegan.length && reconocido) return 'La entidad lo reconoce, pero según un titular no hubo ataque'
  const dada = (['niega', 'ileso', 'intento', 'sinRobo'] as const).find((r) => dichos.some(vale(r)))
  return dada ? respuestas[dada] : null
}
