import type { Institucion } from './instituciones.ts'
import type { Titular } from './lexico.ts'
import { personas } from './marcas.ts'

// Los trozos de frase con que se escriben las reglas de objeto.ts y sujeto.ts.

/** Una entidad que nombra el titular y las clases de lo que tiene delante y detrás. */
export interface Mencion {
  institucion: Institucion
  antes: string
  despues: string
}
export const menciones = ({ letras, entidades }: Titular): Mencion[] =>
  [...letras.matchAll(/@/g)].map(({ index }, i) => ({
    institucion: entidades[i],
    antes: letras.slice(0, index),
    despues: letras.slice(index + 1),
  }))

export const articulo = '(el|un|su)'
export const dudas = '(duda|otro|vario)'
export const deUno = `(${articulo}|${dudas})*`
// En un banco, «las cuentas» son las de sus clientes.
export const cosa =
  '(pagina|web|sistema|servidor|portal|cosa|servicio|aparato|cuentas (?=de redes|rasgo))'
export const contenido = '(datos|clave|informacion|registro|cuentas secreto)'
export const rasgo = '(rasgo|digital|secreto|bancario|medico|delicado|cibernetico|redes)'
/** «Datos de clientes de Banrural» son suyos. «Hackean a clientes de Banrural» no es un ataque al banco. */
export const deGente = `(cantidad|${personas}) (?<=${contenido} (${rasgo}|de|${articulo}|cantidad|${personas})*)`
/** «De hackers rusos». Si son «hackers ligados a» alguien, ese alguien no es la víctima. */
export const deQuienAtaca = '(por|de) (un|el)? (grupo|hackers) (gentilicio|adjetivo|propio){0,3}'

/** Los verbos y sustantivos con que se cuenta un ataque. */
export const cuentan = '(alerta|detecta|investiga|asegura|denuncia|reporta|confirma|consta|ocurre|hubo)'
const unoQueSabe =
  `${articulo}? vario? (entidad|cargo propio{0,2}|quien|hackers|embajada)` +
  ' ((de|en) el? (entidad|guatemala|nacion|pais|propio|cibernetico|ciberseguridad|seguridad))*'
/** A un diputado, un candidato o un tuitero no se les cree sin más. */
export const quienesSaben = `${unoQueSabe} ((coma|y) ${unoQueSabe})*`
/** «Alertan de», «Expertos detectan», «Kaspersky confirma que», «lo que se sabe de». */
export const loCuentan =
  `(${quienesSaben})? mente? se? ${cuentan}|(${quienesSaben} y)? propio{1,3} (detecta|investiga|confirma)` +
  '|(lo|el)? que se consta'
/** Donde acaba lo que se dice de un nombre. Detrás de otra cosa, puede que se hable de otro. */
export const acaba = '(?=$|coma (?!que)|punto|y|conector)'
/** «Ayer», «nuevamente», «por segunda vez». */
export const cuando = '(mente|por? otro vez|el? tiempo)'
