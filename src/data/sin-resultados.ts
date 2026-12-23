import { sinFicha } from 'virtual:ataques-sin-ficha'
import { contiene, normalizar, palabras, pareceDatoPersonal } from './busqueda.ts'
import { ruta, type Filtros, type Vista } from './filtros.ts'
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

/** Un ataque reconocido por una entidad sin ficha, como la SAT: no consta que expusiera datos personales. */
function atacada(q: string) {
  const buscadas = palabras(q)
  const ataque = sinFicha.find(([entidad]) => contiene(normalizar(entidad), buscadas))
  if (!ataque) return ''
  const [entidad, efecto, cuando] = ataque
  const sujeto = conArticulo(entidad)
  return (
    `<p class="sugerencia">${esc(sujeto[0].toUpperCase() + sujeto.slice(1))} reconoció un ciberataque ` +
    `(${esc(efecto)}, ${cuando}). No tiene ficha porque no consta que expusiera datos personales. ` +
    'Está en <a href="/ataques/">Ciberataques confirmados</a>.</p>'
  )
}

/**
 * Lo que se muestra cuando una búsqueda no encuentra nada. Lo usan la página y el buscador del navegador.
 * `sinFiltros` es el número de brechas que hay al quitar los filtros.
 */
export function sinResultados(
  vista: Vista,
  { q, anio, riesgo, sector, reiteradas }: Filtros,
  empresas: { id: string; nombre: string }[],
  sinFiltros: number,
) {
  if (q && pareceDatoPersonal(q)) return avisoPersonal.html
  const filtrada = !!(anio || riesgo || sector || reiteradas)
  const sugeridas = q && !sinFiltros ? parecidos(q, empresas) : []
  const enlaces = sugeridas.map((e) => `<a href="/empresa/${e.id}/">${esc(e.nombre)}</a>`)
  const lista =
    enlaces.length > 1 ? `${enlaces.slice(0, -1).join(', ')} o ${enlaces.at(-1)}` : (enlaces[0] ?? '')
  const titular = q
    ? `No tenemos ninguna brecha documentada con «${esc(q)}»${filtrada ? ' y estos filtros' : ''}`
    : 'No tenemos ninguna brecha documentada con estos filtros'
  return (
    `<div id="empty"><p class="titular">${titular}</p>` +
    (lista ? `<p class="sugerencia">¿Buscabas ${lista}?</p>` : '') +
    (q && !sinFiltros ? atacada(q) : '') +
    (q && filtrada && sinFiltros
      ? `<p class="sugerencia"><a href="${esc(ruta(vista, { q }))}">Quitar los filtros</a> y ver ${sinFiltros === 1 ? '1 brecha' : sinFiltros + ' brechas'}</p>`
      : '') +
    '<p>Eso no significa que no la haya habido: solo recogemos los casos que hemos podido documentar. ' +
    'Si has recibido un aviso o conoces una fuente, <a href="/avisar/">cuéntanoslo</a>.</p>' +
    `<p><a href="${ruta(vista)}">Ver todo el registro</a></p></div>`
  )
}
