import { patron, type Titular } from './lexico.ts'
import { senal } from './marcas.ts'

// Motivos para no creer un titular que parece hablar de un ataque. Miran el titular ya marcado.

const noEsNoticia = patron(
  `abre [^punto]* ${senal}|ajeno|(el|un) (otra|duda|otro)? (riesgo|amenaza)|fraude .* atacan|atacan .* fraude`,
)
/** Avisos de estafas: suplantan a la entidad, pero nadie ha entrado en sus sistemas. */
const estafa = patron('falso|estafa|suplantacion (?!de rasgo)')
const deFuera = patron('pais')
/** Ahí el país no es el de la víctima: «hackeado por grupos de China», «informa la embajada de EE. UU.». */
const deQuienAtacaOInforma = patron(
  '(por|de) (un|el)? (grupo|hackers) [^coma punto]*|embajada de el? pais',
  'g',
)
/** El SAT y la credencial para votar son de México. Aquí es «la SAT». */
const deMexico =
  /\b(?:al|del|el) sat\b|\bpadron electoral\b|\bcredencial(?:es)? (?:para votar|de elector)\b/

/** ¿Hay algo en el titular que impide creerlo, nombre a quien nombre? «Es falso el hackeo» sí se cree. */
export const seDescarta = ({ texto, letras }: Titular, loNiega: boolean) =>
  noEsNoticia.test(letras) ||
  (estafa.test(letras) && !loNiega) ||
  deMexico.test(texto) ||
  (deFuera.test(letras.replace(deQuienAtacaOInforma, '')) && !texto.includes('guatemal'))

const haceTiempo = patron(
  'antiguo|(un|vario|cantidad) anos (tras|atras|cantidad atras|de)|hace (de|cantidad)* (un|vario|cantidad) anos',
)
/** Un ataque de otro año, una condena o una ley: puede hablar de uno antiguo como si fuera de hoy. */
export const recuerda = ({ letras, anios }: Titular, dia?: string) =>
  haceTiempo.test(letras) || (!!dia && anios.some((anio) => !dia.startsWith(anio)))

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
