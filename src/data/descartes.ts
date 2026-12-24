import { patron, type Titular } from './lexico.ts'
import { senal } from './marcas.ts'

// Motivos para no creer un titular que parece hablar de un ataque. Miran el titular ya marcado.

const noEsNoticia = patron(
  `abre [^punto]* ${senal}|ajeno|figurado|(el|un) (otra|duda|otro)? (riesgo|amenaza)|fraude .* atacan|atacan .* fraude` +
    // «Hackean su cuenta de Banrural y le roban sus ahorros»: la víctima es un cliente.
    `|(atacan|ataque|saqueo) (a|de|en)? su (cosa|cuentas) (de|en) el? entidad`,
)
/** Avisos de estafas: suplantan a la entidad, pero nadie ha entrado en sus sistemas. */
const estafa = patron('falso|estafa|suplantacion (?!de rasgo)')
const deFuera = patron('pais')
/** Ahí el país no es el de la víctima: «hackeado por grupos de China», «informa la embajada de EE. UU.». */
const deQuienAtacaOInforma = patron(
  '(por|de) (un|el)? (grupo|hackers) [^coma punto]*|embajada de el? pais',
  'g',
)
/** «Hackeo a Tigo en Honduras»: aunque el titular hable también de guatemaltecos. */
const enOtroPais = patron('entidad en (el|propio|otra)? pais')
/** El SAT y la credencial para votar son de México. Aquí es «la SAT». */
const deMexico =
  /\b(?:al|del|el) sat\b|\bpadron electoral\b|\bcredencial(?:es)? (?:para votar|de elector)\b/

/** ¿Hay algo en el titular que impide creerlo, nombre a quien nombre? «Es falso el hackeo» sí se cree. */
export const seDescarta = ({ texto, letras }: Titular, loNiega: boolean) =>
  noEsNoticia.test(letras) ||
  (estafa.test(letras) && !loNiega) ||
  deMexico.test(texto) ||
  enOtroPais.test(letras) ||
  texto.includes('punto de vista') ||
  (deFuera.test(letras.replace(deQuienAtacaOInforma, '')) && !texto.includes('guatemal'))

const haceTiempo = patron(
  'antiguo|(un|vario|cantidad) anos (tras|atras|cantidad atras|de)|hace (de|cantidad|un|vario)* anos' +
    '|anos pasado|vez que|deja el? anio',
)
const enOtroGobierno =
  /\bdurante (?:el|la) (?:gobierno|administracion|gestion)\b|\b(?:gobierno|administracion|gestion) (?:anterior|pasad[oa])\b|\bel pasado(?! \p{L}|\p{N})|\bpandemia\b|\brecuerdan? que\b|\bel dia (?:en )?que\b|^(?:cae|buscan?|interpol busca) .*\bque (?:rob|hacke)/u
const meses =
  'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre'.split('|')
const unMes = new RegExp(`\\b(?:de|en) (${meses.join('|')})\\b`)
/** «El hackeo de enero», en abril. En los primeros días de un mes aún se habla del anterior. */
function esDeOtroMes(texto: string, dia: string) {
  const nombrado = meses.indexOf(texto.match(unMes)?.[1] ?? '')
  const mes = Number(dia.slice(5, 7)) - 1
  const anterior = Number(dia.slice(8, 10)) <= 7 ? (mes + 11) % 12 : mes
  return nombrado >= 0 && nombrado !== mes && nombrado !== anterior
}
/** Un ataque de otro año, una condena o una ley: puede hablar de uno antiguo como si fuera de hoy. */
export const recuerda = ({ texto, letras, anios }: Titular, dia?: string) =>
  haceTiempo.test(letras) ||
  enOtroGobierno.test(texto) ||
  (!!dia && (anios.some((anio) => !dia.startsWith(anio)) || esDeOtroMes(texto, dia)))

/**
 * Lo que sigue al nombre dice que es otro: «Ejército ruso», «Ministerio de Salud de Kenia», «Laboratorio
 * Nacional Lawrence Livermore».
 */
const sigueOtra = patron(
  '^(gentilicio|pais|adjetivo|marca|propio|de el? (?!guatemala|nacion|cantidad|anio|tiempo|entidad|el|un|vario).)',
)
const deOtraEntidad = patron('^de el? entidad')
export const esOtra = (id: string, despues: string) =>
  sigueOtra.test(despues) || (id === 'presidencia' && deOtraEntidad.test(despues))
