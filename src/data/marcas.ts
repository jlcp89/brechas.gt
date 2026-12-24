import { patron, traducir, type Titular } from './lexico.ts'

// Lo que habla de un ataque se cambia en el titular traducido por una señal, según cómo lo cuenten:
//
//   ataque   uno: «hackeo», «ataque cibernético»
//   saqueo   lo que se llevaron: «robo de datos», «filtración de datos»
//   ataques  varios o en general: «ciberataques», que suele ser una ola o una estadística
//   atacan   alguien lo hace: «hackean», «hackers publican»
//   atacado  alguien lo ha sufrido: «hackeada», «datos robados»

export const unAtaque = '(ataque|saqueo)'
export const senal = '(ataque|saqueo|ataques|atacan|atacado)'
export const cuantos = '(el|su|un|cantidad de?)*'
export const personas = '(gente|personal)'
const deQuien = '(secreto|personal|bancario|medico)'
const deGente = `(datos|informacion) (rasgo|${deQuien})? de ${cuantos} ${personas}`
/** Lo que nunca se dice de una estadística. «Documentos confidenciales» no: se roban de un escritorio. */
const secretos =
  `(datos ${deQuien}|clave|informacion (personal|bancario|medico)|registro (delicado|medico)` +
  '|cuentas bancario)'
const dato = `(${secretos}|${deGente}|datos)`
// «El Portal del Comercio» es un edificio.
const sistemas =
  '(servidor|portal (?!de (otra|propio|adjetivo))|sistema (cibernetico|digital|delicado)|pagina web)'
const suSistema = '(sistema|servidor|pagina|web|portal)'
const delante = '(a|el|un|su|duda|otro|cantidad de?)*'
const cerca = '[^coma punto]{0,6}'
const cibernetico = '(cibernetico|de ciberseguridad)'
const quienHackea = '(hackers|pirata cibernetico)'
const unGrupo = `(${quienHackea}|grupo de (${quienHackea}|hackeo))`
const deEsos = `(de? (${quienHackea}|hackeo|ddos (de servicio)?))`

// «Hackers podrían robar datos» no cuenta un robo. «Un hacker podría haber vulnerado…», sí. Y «el hacker que
// vulneró la SAT» habla de uno que ya se conoce.
const algo =
  '((?!podria (?!haber)|no|sin|que|ajeno|figurado|conjetura|estafa|consejo)[^coma punto entidad])'
const loHacen =
  '(accede|atacada|tumba|vulneran|roban|filtran|venden|vulnerado|filtrado|expone|golpea|cifra|toma el? control)'
const atacan = patron(
  `hackean|(se adjudica|reivindica) (el|un)? (golpe|hackeo|robo|fuga)|${unGrupo} ${algo}{0,4}? ${loHacen}` +
    `|(malware|virus cibernetico) ${algo}{0,2}? cifra|desfigura (?=(el|su)? (pagina|web|portal))` +
    `|(roban|filtran|venden) (?=${delante} ${dato})|roban (?=informacion)` +
    `|vulneran (?=${delante} (${sistemas}|${dato}))` +
    // «Exponer datos» también es presentarlos en un informe: con sujeto, no se sabe.
    `|(?<=^|coma|punto|y) expone (?=${delante} ${secretos})|a el venta (?=de? ${delante} ${dato})`,
  'g',
)
const ataque = patron(
  `hackeo|(golpe|incidente|vulneracion) ${cibernetico}|golpe ${deEsos}` +
    `|golpe (?=(a|en) ((un|vario) de)? su ${suSistema}|(a|en) (el|un) ${sistemas})` +
    // Una amenaza en general no es un ataque, ni la de la que avisan otros.
    `|(?<=entidad [^coma punto]{0,6}) amenaza ${cibernetico} (?=duda? (a|en|de) ${delante} (${sistemas}|${dato}))` +
    // «Vulneración de datos personales» se dice también de quien los usa sin permiso.
    `|vulneracion (?=duda? (a|en|de) (${delante} (${sistemas}|registro delicado)|su ${suSistema}))` +
    `|acceso no? ilegal (?=(a|en) ${delante} ${suSistema})|incidente (?=en ${delante} ${sistemas})` +
    `|brecha de (ciberseguridad|seguridad cibernetico?)`,
  'g',
)
const saqueo = patron(
  `(robo|fuga) (?=(duda|otro)? de ${delante} ${dato})|robo (?=duda? de informacion)|brecha (?=de datos)` +
    // «Extracción de datos» también es sacarlos de una tabla.
    `|extraccion (?=(duda|no? ilegal) de ${delante} ${dato})|(?<=duda) extraccion (?=de ${delante} ${dato})`,
  'g',
)
const ataques = patron(`hackeos|golpes (${cibernetico}|${deEsos})|fugas (?=de datos)`, 'g')
const enInternet = '(?=en el? (internet|web|cosa|rasgo|redes))'
const aLaVenta = '(a el|en) venta'
// «Expuestos a hackeos» quiere decir que corren ese riesgo.
const atacado = patron(
  `hackeado|(filtrado|vulnerado) (?<=${dato} ${cerca} (filtrado|vulnerado))` +
    `|atacada (?=por (un|el)? ${unGrupo})|expuesto ${enInternet} (?<=${dato} ${cerca} expuesto)` +
    `|expuesto (?! a) (?<=(${secretos}|${deGente}|datos de datos) ${cerca} expuesto)` +
    `|vulnerado (?<=(sistema|pagina|cosa|servidor|portal) ${cerca} vulnerado)` +
    `|filtrado (?=${delante} ${dato})|vulnerado (?=${delante} (${sistemas}|${dato}))` +
    `|(?<=falla ${cerca}) expone (?=${delante} (${deGente}|datos ${deQuien} de el? empresa))` +
    `|expuesto (?=${delante} (${secretos}|${deGente}|datos de datos))|${aLaVenta} (?<=${dato} ${cerca} ${aLaVenta})`,
  'g',
)

// «El Ejército de Guatemala» y «Tigo Guatemala» son el nombre completo.
const delPais = patron('(?<=entidad) (de|en)? guatemala', 'g')
/** «Robo de datos en el Mineduc: les quitaron sus celulares» es uno de los de siempre. */
const robo = patron('robo|roban', 'g')
const enPersona = patron('fisico|(roban|robo) .* aparato|aparato .* (roban|robo)')
const desconocida = patron('otra').source
/** «Renap expone datos de ciudadanos» es una fuga. «Contraloría expone datos de alcaldes», un informe. */
const losExpone = patron(`(?<=entidad) expone (?=${delante} ${deGente})`, 'g')

/** El titular traducido, con una señal donde habla de un ataque. */
export function marcar(titulo: string): Titular {
  const titular = traducir(titulo)
  let { letras } = titular
  if (enPersona.test(letras)) letras = letras.replace(robo, desconocida)
  letras = letras
    .replace(delPais, '')
    .replace(atacan, '=')
    .replace(ataque, '#')
    .replace(saqueo, '%')
    .replace(ataques, '&')
    .replace(atacado, '~')
    .replace(losExpone, (expone, i: number, todas: string) => {
      const nombradas = todas.slice(0, i).split('@').length - 1
      return titular.entidades[nombradas - 1].interviene ? expone : '~'
    })
  return { ...titular, letras }
}

export const hayAtaque = ({ letras }: Titular) => /[#%&=~]/.test(letras)
/** ¿Habla de un ataque o de una filtración? Es lo que se guarda, nombre o no a una entidad conocida. */
export const pareceIncidente = (titulo: string) => hayAtaque(marcar(titulo))
