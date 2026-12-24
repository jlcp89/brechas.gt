// Motor de /no-verificadas/. Las filas ya están todas en la página: muestra las que coinciden y las ordena.
import { pareceDatoPersonal } from './data/busqueda'
import {
  buscarCasos,
  cabeceraCasos,
  enRegistro,
  leerFiltrosCasos,
  ordenarCasos,
  pestanas,
  rutaCasos,
  textosCasos,
  type FiltrosCasos,
} from './data/filtros-casos'
import { conMarca } from './data/marca'
import { avisoPersonal, sinCasos } from './data/sin-resultados'
import { aplicarSeo, buscador, campo, fijarOrden, leerCasos, mudar } from './lista'
import { cargarDatos, filtrarDatos } from './registro-datos'

const lista = document.getElementById('casos')
/** Del más reciente al más antiguo, como los da el servidor si no se le pide otra cosa. */
const casos = leerCasos(lista)
if (new URLSearchParams(location.search).get('orden') === 'antiguas') casos.reverse()

let peticion = 0
let actual = location.pathname + location.search
/** En lugar de la lista se ve el aviso de que aquí no se buscan datos personales. */
let avisado = false

function pintar(filtros: FiltrosCasos, personal: boolean, verificadas: number) {
  const visibles = new Set(buscarCasos(casos, filtros))
  const { titulo } = textosCasos(filtros, visibles.size)
  document.getElementById('titulo')!.textContent = titulo
  document.getElementById('vistas')!.innerHTML = pestanas(false, filtros, {
    brechas: verificadas,
    noVerificadas: visibles.size,
  })
  document.getElementById('sin-casos')!.innerHTML = personal
    ? avisoPersonal.html
    : visibles.size
      ? ''
      : sinCasos(filtros, verificadas)
  if (!lista) return
  lista.hidden = personal || !visibles.size
  lista.querySelector('.head')!.outerHTML = cabeceraCasos(filtros)
  lista.querySelector<HTMLElement>('.leyenda-lista')!.hidden = ![...visibles].some(
    ({ tipo }) => tipo === 'publicas',
  )
  for (const caso of casos) caso.fila.hidden = !visibles.has(caso)
  lista.append(...ordenarCasos(casos, filtros).map(({ fila }) => fila))
}

const delFormulario = () =>
  leerFiltrosCasos(new URLSearchParams(new FormData(buscador) as unknown as Record<string, string>))

export async function actualizar(
  escribiendo = false,
  historial = false,
  filtros: FiltrosCasos = delFormulario(),
) {
  // Un DPI o un teléfono no se busca ni llega a la URL, tampoco sus primeras cifras.
  const personal = !!filtros.q && pareceDatoPersonal(filtros.q)
  if (personal) delete filtros.q
  const url = historial ? location.pathname + location.search : rutaCasos(filtros)
  const turno = ++peticion
  if (!historial && url === actual && !personal && !avisado) return
  // Del registro solo hace falta cuántas brechas coinciden, para su pestaña.
  const datos = await cargarDatos()
  if (turno !== peticion) return
  if (!datos) return location.assign(url)
  avisado = personal

  const verificadas = filtrarDatos(datos, enRegistro(filtros)).length
  await mudar(() => pintar(filtros, personal, verificadas), escribiendo)
  const { pagina, descripcion, total, filtrada } = textosCasos(
    filtros,
    buscarCasos(casos, filtros).length,
  )
  document.getElementById('total')!.textContent = personal ? avisoPersonal.titular : total
  document.title = conMarca(pagina)
  if (!escribiendo) aplicarSeo(descripcion, filtrada, location.origin + rutaCasos())
  fijarOrden(filtros.orden)
  campo('filtrar').classList.toggle('active', !!(filtros.anio || filtros.tipo))
  if (actual === url) return
  actual = url
  if (!historial) history[escribiendo ? 'replaceState' : 'pushState'](null, '', url)
}

export function navegarEnlace(href: string) {
  const { pathname, searchParams } = new URL(href)
  if (pathname !== location.pathname) return location.assign(href)
  void actualizar(false, false, leerFiltrosCasos(searchParams))
}

export function alVolver() {
  if (actual === location.pathname + location.search && !avisado) return
  const filtros = leerFiltrosCasos(new URLSearchParams(location.search))
  campo<HTMLInputElement>('buscar').value = filtros.q ?? ''
  campo<HTMLSelectElement>('year').value = filtros.anio ?? ''
  campo<HTMLSelectElement>('tipo').value = filtros.tipo ?? ''
  void actualizar(false, true, filtros)
}
