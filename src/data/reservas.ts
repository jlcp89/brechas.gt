import { patron, type Titular } from './lexico.ts'
import { senal } from './marcas.ts'
import { articulo, type Mencion } from './piezas.ts'

// Motivos para que un titular solo acompañe: habla de un ataque a la entidad, pero lo deja en el aire o lo
// desmiente con palabras que respuestas.ts no sabe resumir.

const dudoso = patron(
  `abre|cierra|si|conjetura|cada|por dias|aumenta|ciento` +
    // «Hackearon al Renap, pero no hay pruebas».
    `|(no|sin|ni) [^coma punto]{0,3} prueba|como consejo` +
    // «Incidente en la página del TSE: se cae por exceso de visitas».
    `|cae por (?!${articulo}? ataque)`,
)
/** «…, dice un tuitero», «…, según analista»: no se le cree sin más. */
const loDiceCualquiera = patron(
  `${senal} .* coma? (segun|asegura|explica|denuncia|alerta|confirma) (un|el)? (otra|adjetivo|figurado) [^coma punto]{0,5}$`,
)

/** ¿Hay algo en el titular que impide darlo por hecho? */
export const quedaEnElAire = ({ texto, letras, entrecomillado }: Titular) =>
  entrecomillado ||
  /\bque podrian? (?:pasar|ocurrir|suceder)/.test(texto) ||
  dudoso.test(letras) ||
  loDiceCualquiera.test(letras)

/** «Hackeo a la SAT deja sin servicio…», «… expone a miles y no se limita a…»: lo que sigue ya lo afirma. */
const loAfirma = patron('^(golpea|expone|deja|obliga)')
const niega = patron('no|sin|ni|niega|descartado|falso|bulo')
/** Negar los daños o el robo no es negar el ataque. */
const soloLosDanos = patron(
  `(no|sin) [^coma punto]{0,2} (afectacion|saqueo|golpear)|(no|sin) (hubo|haber)? (saqueo|afectacion)|deja sin` +
    '|^(sin|fuera de) (servicio|sistema|rasgo|acceso|pagina|web)' +
    '|sin que [^coma punto]* (datos|informacion|registro) [^coma punto]* atacado' +
    `|(no|sin) (fue|fueron)? (caido|atacado)`,
  'g',
)
/** «Fue un invento», «es una prueba», «resultó ser…»: puede decir que no lo fue. */
const enRealidad = patron(
  '^coma? (fue|fueron) (?!sido? (confirmado|atacado|cierto|victima|expuesto|filtrado|vulnerado|caido))',
)
/** Detrás de «incidente en los servidores»: «por un corto circuito». */
const porOtraCosa = patron(
  `^por (?!${articulo}? (duda|otro|vario)? (hackers|grupo|falla|cantidad|tiempo))`,
)

/** «Hackeo a la SAT…» y, detrás, algo que lo desmiente. Con un verbo («hackean la SAT…») ya se ha afirmado. */
export function seDesdice({ antes, despues }: Mencion) {
  const ultima = antes.match(/[#%&=~](?=[^#%&=~]*$)/)?.[0]
  if (!ultima || !/[#%&]/.test(ultima) || loAfirma.test(despues)) return false
  return (
    niega.test(despues.replace(soloLosDanos, '')) ||
    enRealidad.test(despues) ||
    porOtraCosa.test(despues)
  )
}
