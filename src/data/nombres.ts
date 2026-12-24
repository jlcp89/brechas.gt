// Las instituciones llevan artículo dentro de una frase: «del Ministerio de Trabajo», pero «de Cemaco».
const masculino =
  /^(Archivo|Banco|Centro|Colegio|Congreso|Consejo|Crédito|Fondo|Hospital|Instituto|Laboratorio|Ministerio|Organismo|Registro|Tribunal) /
const femenino =
  /^(Asociación|Contraloría|Corporación|Corte|Dirección|Embajada|Empresa|Fiscalía|Fundación|Municipalidad|Oficina|Policía|Presidencia|Procuraduría|Secretaría|Superintendencia|Universidad) |^Digecam$/

/** «el Ministerio de Trabajo», «la Universidad de San Carlos» o «Cemaco». */
export const conArticulo = (nombre: string) =>
  masculino.test(nombre) ? 'el ' + nombre : femenino.test(nombre) ? 'la ' + nombre : nombre

/** «del Ministerio de Trabajo», «de la Universidad de San Carlos» o «de Cemaco». */
export const deEntidad = (nombre: string) => ('de ' + conArticulo(nombre)).replace(/^de el /, 'del ')

/** «al Ministerio de Trabajo», «a la Universidad de San Carlos» o «a Cemaco». */
export const aEntidad = (nombre: string) => ('a ' + conArticulo(nombre)).replace(/^a el /, 'al ')

/** «Uno, dos y tres». */
export const enumerar = (nombres: string[]) =>
  nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : (nombres[0] ?? '')

const menores = new Set(['de', 'del', 'el', 'la', 'las', 'los', 'y', 'contra', 'para'])

/**
 * Una o dos iniciales para el monograma: «MT» para Ministerio de Trabajo y «C» para Cemaco. Lo que va entre
 * paréntesis es una aclaración, no parte del nombre.
 */
export const iniciales = (nombre: string) =>
  nombre
    .replace(/ \([^)]*\)/g, '')
    .split(/\s+/)
    .filter((palabra) => !menores.has(palabra.toLowerCase()))
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join('')

/**
 * El color de un monograma sin imagen, de los ocho de scripts/logos.mjs. El mismo nombre lleva siempre el mismo:
 * lo pinta la clase `tono0`…`tono7` de no-verificadas.css.
 */
export const tono = (nombre: string) =>
  'tono' + ([...nombre].reduce((suma, letra) => suma + letra.charCodeAt(0), 0) % 8)
