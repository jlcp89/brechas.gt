import { patron, traducir, type Titular } from './lexico.ts'

// Lo que habla de un ataque se cambia en el titular traducido por una señal, según cómo lo cuenten:
//
//   ataque   uno: «hackeo», «robo de datos»
//   ataques  varios o en general: «ciberataques», que suele ser una ola o una estadística
//   atacan   alguien lo hace: «hackean», «hackers publican»
//   atacado  alguien lo ha sufrido: «hackeada», «datos robados»

export const cuantos = '(el|su|un|cantidad de?)*'
export const personas = '(gente|personal)'
const deGente = `(datos|informacion) rasgo? de ${cuantos} ${personas}`
/** Lo que nunca se dice de una estadística. */
const secretos =
  '(datos (secreto|personal)|clave|informacion (secreto|personal)|registro (delicado|secreto)|cuentas secreto)'
const dato = `(${secretos}|${deGente}|datos)`
// «El Portal del Comercio» es un edificio.
const sistemas =
  '(servidor|portal (?!de (otra|propio|adjetivo))|sistema (cibernetico|digital|delicado)|pagina web)'
const delante = '(a|el|un|su|duda|otro|cantidad de?)*'
const cerca = '[^coma punto]{0,6}'
const cibernetico = '(cibernetico|de ciberseguridad)'
const deEsos = '(de? (hackers|hackeo|ddos (de servicio)?))'

// «Hackers podrían robar datos» no cuenta un robo. «Un hacker podría haber vulnerado…», sí.
const algo = '((?!podria (?!hubo)|no|sin)[^coma punto entidad])'
const atacan = patron(
  `hackean|(se adjudica|reivindica) (el|un)? (golpe|hackeo|robo|fuga)` +
    `|(hackers|grupo de (hackers|hackeo)) ${algo}{0,4}? (accede|tumba|vulneran|roban|filtran|vulnerado|filtrado|expone)` +
    `|(roban|filtran) (?=${delante} ${dato})|roban (?=informacion)|vulneran (?=${delante} (${sistemas}|${dato}))` +
    // «Exponer datos» también es presentarlos en un informe.
    `|(?<!entidad) expone (?=${delante} ${secretos})` +
    `|a el venta (?=de? ${delante} ${dato})`,
  'g',
)
const ataque = patron(
  `hackeo|(golpe|incidente|vulneracion) ${cibernetico}|golpe ${deEsos}` +
    // Una amenaza en general no es un ataque.
    `|(amenaza ${cibernetico}|vulneracion) (?=duda? (a|en|de) ${delante} (${sistemas}|${dato}))` +
    `|(robo|fuga) (?=(duda|otro)? de ${delante} ${dato})|robo (?=duda? de informacion)` +
    // «Extracción de datos» también es sacarlos de una tabla.
    `|extraccion (?=(duda|no? ilegal) de ${delante} ${dato})|(?<=duda) extraccion (?=de ${delante} ${dato})` +
    `|brecha (?=de (datos|ciberseguridad|seguridad cibernetico))|incidente (?=en ${delante} ${sistemas})`,
  'g',
)
const ataques = patron(`hackeos|golpes (${cibernetico}|${deEsos})|fugas (?=de datos)`, 'g')
const enInternet = '(?=en el? (internet|web|cosa|rasgo|redes))'
const aLaVenta = '(a el|en) venta'
const atacado = patron(
  `hackeado|(filtrado|vulnerado) (?<=${dato} ${cerca} (filtrado|vulnerado))` +
    `|expuesto ${enInternet} (?<=${dato} ${cerca} expuesto)` +
    `|expuesto (?<=(${secretos}|${deGente}|datos de datos) ${cerca} expuesto)` +
    `|vulnerado (?<=(sistema|pagina|cosa|servidor|portal) ${cerca} vulnerado)` +
    `|filtrado (?=${delante} ${dato})|vulnerado (?=${delante} (${sistemas}|${dato}))` +
    `|(?<=entidad) expone (?=${delante} ${secretos})|(?<=falla ${cerca}) expone (?=${delante} ${deGente})` +
    `|expuesto (?=${delante} (${secretos}|${deGente}|datos de datos))|${aLaVenta} (?<=${dato} ${cerca} ${aLaVenta})`,
  'g',
)

// «El Ejército de Guatemala» y «Tigo Guatemala» son el nombre completo.
const delPais = patron('(?<=entidad) (de|en)? guatemala', 'g')
/** El titular traducido, con una señal donde habla de un ataque. */
export function marcar(titulo: string): Titular {
  const titular = traducir(titulo)
  const letras = titular.letras
    .replace(delPais, '')
    .replace(atacan, '=')
    .replace(ataque, '#')
    .replace(ataques, '&')
    .replace(atacado, '~')
  return { ...titular, letras }
}

export const senal = '(ataque|ataques|atacan|atacado)'
export const hayAtaque = ({ letras }: Titular) => /[#&=~]/.test(letras)
/** ¿Habla de un ataque o de una filtración? Es lo que se guarda, nombre o no a una entidad conocida. */
export const pareceIncidente = (titulo: string) => hayAtaque(marcar(titulo))
