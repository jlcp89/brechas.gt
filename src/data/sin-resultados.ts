import { sinFicha } from 'virtual:ataques-sin-ficha'
import { contiene, normalizar, palabras, pareceDatoPersonal } from './busqueda.ts'
import { enRegistro, ruta, type Filtros, type Vista } from './filtros.ts'
import { conArticulo } from './nombres.ts'
import { parecidos } from './parecidos.ts'

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])

/** Quien busca su DPI o su teléfono espera saber si está en una filtración: esto le dice dónde mirar. */
const titularPersonal = 'Aquí no puedes buscar tu DPI, tu teléfono ni tu correo'
export const avisoPersonal = {
  titular: titularPersonal,
  html:
    `<div id="empty"><p class="titular">${titularPersonal}</p>` +
    '<p>No guardamos los datos filtrados: solo describimos cada caso. Marca en ' +
    '<a href="/mis-empresas/">Mis entidades</a> dónde tienes datos y te decimos cuáles pudieron salir. ' +
    'También puedes ver <a href="/guias/dpi/">qué hacer si se filtró tu DPI</a>.</p>' +
    '<p>Si alguien te llama y cita tu DPI, cuelga y llama tú a la entidad por su número oficial.</p></div>',
}

/** Un ataque reconocido por una entidad sin ficha, como la SAT: que se sepa, solo afectó a sus páginas. */
function atacada(q: string) {
  const buscadas = palabras(q)
  const ataque = sinFicha.find(([entidad]) => contiene(normalizar(entidad), buscadas))
  if (!ataque) return ''
  const [entidad, efecto, cuando] = ataque
  const sujeto = conArticulo(entidad)
  return (
    `<p class="sugerencia">${esc(sujeto[0].toUpperCase() + sujeto.slice(1))} reconoció un ciberataque ` +
    `(${esc(efecto)}, ${cuando}). No tiene ficha porque, hasta donde se sabe, solo afectó a sus páginas o servicios en línea. ` +
    'Está en <a href="/ataques/">Ciberataques confirmados</a>.</p>'
  )
}

/** Encima de la lista, si lo que se busca solo tiene casos sin verificar: puede haber un ataque reconocido. */
export const avisoAtaque = ({ estado, q }: Filtros, verificadas: number) =>
  !estado && q && !verificadas ? atacada(q) : ''

/**
 * Lo que se muestra cuando una búsqueda no encuentra nada. Lo usan la página y el buscador del navegador.
 * `sinFiltros` es cuántas hay al quitar los filtros, y `noVerificadas`, los casos sin verificar que coinciden y
 * que están en la otra pestaña.
 */
export function sinResultados(
  vista: Vista,
  filtros: Filtros,
  empresas: { id: string; nombre: string }[],
  { sinFiltros, noVerificadas }: { sinFiltros: number; noVerificadas: number },
) {
  const { estado, q, anio, riesgo, sector, tipo, reiteradas } = filtros
  if (q && pareceDatoPersonal(q)) return avisoPersonal.html
  const filtrada = !!(anio || riesgo || sector || tipo || reiteradas)
  const sugeridas = q && !sinFiltros ? parecidos(q, empresas) : []
  const enlaces = sugeridas.map((e) => `<a href="/empresa/${e.id}/">${esc(e.nombre)}</a>`)
  const lista =
    enlaces.length > 1 ? `${enlaces.slice(0, -1).join(', ')} o ${enlaces.at(-1)}` : (enlaces[0] ?? '')
  const atacado = q && !sinFiltros ? atacada(q) : ''
  const casos = noVerificadas === 1 ? '1 caso' : noVerificadas + ' casos'
  const titular = q
    ? `No tenemos ninguna brecha documentada con «${esc(q)}»${filtrada ? ' y estos filtros' : ''}`
    : 'No tenemos ninguna brecha documentada con estos filtros'
  return (
    `<div id="empty"><p class="titular">${titular}</p>` +
    (lista ? `<p class="sugerencia">¿Buscabas ${lista}?</p>` : '') +
    atacado +
    (noVerificadas
      ? `<p class="sugerencia">Hay <a href="${esc(ruta('brechas', { ...filtros, estado: 'no-verificadas' }))}">${casos} sin verificar</a>.</p>`
      : '') +
    (q && !sinFiltros && !lista && !atacado && !noVerificadas
      ? '<p class="sugerencia">Si se filtró un dato tuyo o te robaron una cuenta, mira ' +
        '<a href="/guias/">qué hacer según el dato</a>.</p>'
      : '') +
    (q && filtrada && sinFiltros
      ? `<p class="sugerencia"><a href="${esc(ruta(vista, { estado, q }))}">Quitar los filtros</a> y ver ${sinFiltros === 1 ? '1 brecha' : sinFiltros + ' brechas'}</p>`
      : '') +
    '<p>Eso no significa que no la haya habido: solo recogemos los casos que hemos podido documentar. ' +
    'Si has recibido un aviso o conoces una fuente, <a href="/avisar/">cuéntanoslo</a>.</p>' +
    `<p><a href="${ruta(vista)}">Ver todo el registro</a></p></div>`
  )
}

/** La base de datos no responde y no hay lista que enseñar. */
export const sinLista =
  '<div id="empty"><p class="titular">Ahora mismo no podemos leer la lista</p>' +
  '<p>Vuelve a probar en unos minutos.</p></div>'

/** Lo mismo en las no verificadas. `verificadas` son las brechas del registro que sí coinciden. */
export function sinCasos(filtros: Filtros, verificadas: number) {
  const { q, anio, riesgo, tipo } = filtros
  const titular = q
    ? `No hay ninguna brecha sin verificar con «${esc(q)}»${anio || riesgo || tipo ? ' y estos filtros' : ''}`
    : 'No hay ninguna brecha sin verificar con estos filtros'
  const cuantas = verificadas === 1 ? '1 brecha verificada' : `${verificadas} brechas verificadas`
  return (
    `<div id="empty"><p class="titular">${titular}</p>` +
    (verificadas
      ? `<p class="sugerencia">En el registro hay <a href="${esc(ruta('brechas', { ...enRegistro(filtros), estado: 'verificadas' }))}">${cuantas}</a>.</p>`
      : '') +
    '<p>Eso no significa que no la haya habido: aquí solo está lo que anuncian los atacantes y publica la prensa. ' +
    'Si conoces una fuente, <a href="/avisar/">cuéntanoslo</a>.</p>' +
    `<p><a href="${ruta('brechas', { estado: 'no-verificadas' })}">Ver todas las no verificadas</a></p></div>`
  )
}
