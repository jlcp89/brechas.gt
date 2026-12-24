// Lo que se busca de cada ficha. Solo lo usan la compilación y el Worker: el navegador recibe el texto hecho.
import { normalizar } from './busqueda.ts'
import { separar } from './detalle.ts'
import { leerDatos, type Dato } from './guias.ts'

const datosPersonales =
  /\b(salud|dpi|cui|pasaportes?|tarjetas?|bancari[oa]s?|contrasenas?|telefonos?|celular(es)?|correos?|direccion(es)?)\b/g
/** Otras formas de buscar los datos con guía, para las fichas que los dicen con otras palabras. */
const tambien: Record<Dato, string> = {
  salud: 'datos de salud',
  dpi: 'dpi cui',
  tarjeta: 'tarjetas bancarias de credito o debito',
  cuenta: 'cuentas bancarias',
  contrasena: 'contrasenas claves',
  contacto: 'contacto',
}

interface Buscable {
  datos: string
  titulo: string
  /** Datos con guía propia, como «dpi,contacto». */
  expuestos: string
}
const sinPersonales = (parte: string) => parte.replace(datosPersonales, '')
/**
 * El titular y los datos de una ficha, para buscar en ellos. «Negó que se comprometiera la base del Renap»
 * también lo nombra: lo que una ficha descarta no cuenta. Si nadie ha confirmado los datos, se busca en todo el
 * texto menos en los datos personales.
 */
export const textoDatos = ({ datos, titulo, expuestos }: Buscable) =>
  [
    separar(datos, (parte, entero) => (entero ? sinPersonales(parte) : '')),
    separar(titulo, sinPersonales),
    ...leerDatos(expuestos).map((dato) => tambien[dato]),
  ].join(' ')

/** Lo que se busca de una ficha además de la entidad y el resumen, normalizado. */
export const textoAdicional = (ficha: Buscable, sector: string) =>
  textoDatos(ficha) + ' ' + normalizar(sector)
