import {
  agrupacion,
  cabecera,
  clave,
  leer,
  ordenar,
  ruta,
  textosLista,
  type Filtros,
  type Vista,
} from './data/filtros'
import { fecha, miniatura, original, type Distintivos } from './data/registro'
import { pareceDatoPersonal } from './data/busqueda'
import { buscarCasos, casosALaVista, pestanas } from './data/filtros-casos'
import { avisoPersonal, sinResultados } from './data/sin-resultados'
import { conMarca } from './data/marca'
import { aplicarSeo, buscador, campo, fijarOrden, leerCasos, mudar } from './lista'
import { cargarDatos, filtrarDatos, type DatosLocales } from './registro-datos'

const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const sector = campo<HTMLSelectElement>('sector')
const tipo = campo<HTMLSelectElement>('tipo')
const reiteradas = campo<HTMLInputElement>('repite')

const entidadesHtml: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidadesHtml[c])
const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`
const logoHtml = (id: string, i: number) =>
  `<img src="${import.meta.env.PROD ? miniatura(id) : original(id)}" width="28" height="28" decoding="async" loading="${i < 6 ? 'eager' : 'lazy'}" fetchpriority="low" alt="">`

function leyendaHtml(lista: (Distintivos & { revisar?: boolean })[]) {
  let pendiente = false
  let publica = false
  let participada = false
  for (const e of lista) {
    if (!pendiente && e.revisar) pendiente = true
    if (!publica && e.publica) publica = true
    if (!participada && e.participacion_publica) participada = true
    if (pendiente && publica && participada) break
  }
  const items: [string, string][] = []
  if (pendiente) items.push(['pendiente', 'Alcance por confirmar'])
  if (publica) items.push(['publica', 'Institución o empresa pública'])
  if (participada) items.push(['participada', 'Participación pública'])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml({ publica, participacion_publica }: Distintivos, porConfirmar: boolean) {
  const partes: string[] = []
  if (porConfirmar)
    partes.push(
      `<span class="icono pendiente" role="img" aria-label="Alcance por confirmar">${iconoUse('pendiente', 17)}</span>`,
    )
  if (publica) {
    const fija = publica === 'empresa' ? 'publica-empresa' : 'publica-organismo'
    const label = publica === 'empresa' ? 'Empresa pública' : 'Institución pública'
    partes.push(
      `<span class="icono ${fija}" role="img" aria-label="${label}">${iconoUse('publica', 17)}</span>`,
    )
  }
  if (participacion_publica) {
    const d = esc('Participación pública: ' + participacion_publica)
    partes.push(
      `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('participada', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

const bloque = document.getElementById('no-verificadas')
const casos = leerCasos(bloque)
/** Los casos sin verificar ya están en la página: solo se muestran los que tocan. */
function mostrarNoVerificadas(filtros: Filtros) {
  if (!bloque) return
  const aLaVista = new Set(casosALaVista(casos, filtros))
  for (const caso of casos) caso.fila.hidden = !aLaVista.has(caso)
  bloque.hidden = !aLaVista.size
}

const vistaActual = (): Vista => (new URL(buscador.action).pathname.split('/')[1] as Vista) || 'brechas'

function filtrosFormulario(): Filtros {
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return leer('', new URLSearchParams(campos))!
}

function renderLocal(datos: DatosLocales, vista: Vista, filtros: Filtros) {
  const porEmpresa = vista === 'empresas'
  const filtradas = ordenar(filtrarDatos(datos, filtros), filtros.orden)
  const ids = new Set(filtradas.map((b) => b.empresa))
  const empresas = porEmpresa ? datos.empresasOrdenadas.filter((e) => ids.has(e.id)) : []

  const textos = textosLista(vista, filtros, datos.sectores, {
    brechas: filtradas.length,
    entidades: ids.size,
  })
  const noindex = !!filtros.q || !filtradas.length
  const url = ruta(vista, filtros)
  const path = url.split('?')[0]
  const canonical = location.origin + path

  let resultadosHtml: string
  if (!filtradas.length) {
    const sinFiltros = filtrarDatos(datos, { q: filtros.q }).length
    const noVerificadas = casosALaVista(casos, filtros).length
    resultadosHtml = sinResultados(vista, filtros, datos.empresasOrdenadas, {
      sinFiltros,
      noVerificadas,
    })
  } else if (porEmpresa) {
    const filas = empresas
      .map(
        (e, i) =>
          `<a class="row grid" href="/empresa/${e.id}/"><strong>${logoHtml(e.id, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e, false)}</span></strong><span>${e.brechas}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
      )
      .join('')
    resultadosHtml = `<div id="empresas">${leyendaHtml(empresas)}<div class="head grid"><span>Entidad</span><span>Brechas</span><span>Último caso</span></div>${filas}</div>`
  } else {
    const filas = filtradas
      .map(
        (b, i) =>
          `<a class="row grid" href="/brecha/${b.empresa}-${b.fecha}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.empresa, i)}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, b.revisar)}</span></strong><span class="data">${esc(b.resumen)}</span><span class="risk level${b.riesgoIdx}"><span class="sr">Riesgo </span>${b.riesgo}</span></a>`,
      )
      .join('')
    resultadosHtml = `<div id="brechas">${leyendaHtml(filtradas)}${cabecera(filtros)}${filas}</div>`
  }

  if (filtradas.length)
    resultadosHtml =
      agrupacion(vista, filtros, { brechas: filtradas.length, entidades: ids.size }) + resultadosHtml
  const vistasHtml = pestanas(true, filtros, {
    brechas: filtradas.length,
    noVerificadas: buscarCasos(casos, filtros).length,
  })

  return { ...textos, noindex, canonical, resultadosHtml, vistasHtml }
}

let peticionId = 0
let actual = location.pathname + location.search
/** En lugar de la lista se ve el aviso de que aquí no se buscan datos personales. */
let avisado = false

// En la portada, la búsqueda sustituye las últimas brechas. Se guardan para reponerlas al borrarla.
const guardarPortada = () => {
  const guardados = ['vistas', 'resultados'].map((id) => {
    const el = document.getElementById(id)!
    return [el, [...el.childNodes]] as const
  })
  const titulo = document.title
  const url = actual
  return {
    url,
    reponer() {
      for (const [el, nodos] of guardados) el.replaceChildren(...nodos)
      document.getElementById('total')!.textContent = ''
      mostrarNoVerificadas({})
      document.title = titulo
      document.querySelector<HTMLElement>('.todas')!.hidden = false
      actual = url
    },
  }
}
const portada = location.pathname === '/' ? guardarPortada() : undefined

export async function actualizar(
  escribiendo = false,
  historial = false,
  objetivo?: { vista: Vista; filtros: Filtros },
) {
  const vista = objetivo?.vista ?? vistaActual()
  const filtros = objetivo?.filtros ?? filtrosFormulario()
  // Un DPI o un teléfono no se busca ni llega a la URL, tampoco sus primeras cifras.
  const personal = !!filtros.q && pareceDatoPersonal(filtros.q)
  if (personal) delete filtros.q
  let url = historial ? location.pathname + location.search : ruta(vista, filtros)
  if (portada && url === ruta('brechas')) url = portada.url
  const turno = ++peticionId
  if (!historial && url === actual && !personal && !avisado) return
  if (url === portada?.url) {
    avisado = personal
    portada.reponer()
    history.replaceState(null, '', url)
    if (personal) {
      document.getElementById('resultados')!.innerHTML = avisoPersonal.html
      document.getElementById('total')!.textContent = avisoPersonal.titular
    }
    return
  }

  const datos = await cargarDatos()
  if (turno !== peticionId) return
  if (!datos) {
    location.assign(url)
    return
  }
  avisado = personal

  const vistaFinal = historial ? (location.pathname.split('/')[1] as Vista) || vista : vista
  const filtrosFinal = historial
    ? (leer(
        location.pathname.split('/').filter(Boolean).slice(1).join('/'),
        new URLSearchParams(location.search),
      ) ?? filtros)
    : filtros
  const { titulo, descripcion, noindex, canonical, vistasHtml, ...lista } = renderLocal(
    datos,
    vistaFinal,
    filtrosFinal,
  )
  const total = personal ? avisoPersonal.titular : lista.total
  const resultadosHtml = personal ? avisoPersonal.html : lista.resultadosHtml
  await mudar(() => {
    const h1 = document.getElementById('titulo')
    if (h1) h1.textContent = titulo
    document.getElementById('vistas')!.innerHTML = vistasHtml
    document.getElementById('resultados')!.innerHTML = resultadosHtml
    mostrarNoVerificadas(filtrosFinal)
  }, escribiendo)
  if (portada) {
    document.querySelector<HTMLElement>('.todas')!.hidden = true
    // La lista cambia de alto y debajo hay más secciones: si ya se había bajado, vuelve a su principio.
    const registro = document.getElementById('registro')!
    if (registro.getBoundingClientRect().top < 0) registro.scrollIntoView()
  }
  document.getElementById('total')!.textContent = total
  document.title = conMarca(titulo)
  if (!escribiendo) aplicarSeo(descripcion, noindex, canonical)
  buscador.action = ruta(vistaFinal)
  fijarOrden(vistaFinal === 'brechas' ? filtrosFinal.orden : undefined)
  filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || reiteradas.checked)
  if (actual !== url) {
    actual = url
    // La primera búsqueda desde la portada deja una entrada para poder volver a ella.
    const sustituir = escribiendo && location.pathname !== '/'
    if (!historial) history[sustituir ? 'replaceState' : 'pushState'](null, '', actual)
  }
}

export function navegarEnlace(href: string) {
  const destino = new URL(href)
  const partes = destino.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  if (vista !== 'brechas' && vista !== 'empresas') return location.assign(href)
  const estado = leer(partes.slice(1).join('/'), destino.searchParams)
  if (!estado) return location.assign(href)
  void actualizar(false, false, { vista, filtros: estado })
}

export function alVolver() {
  if (actual === location.pathname + location.search && !avisado) return
  if (portada && location.pathname === '/') {
    peticionId++
    avisado = false
    buscar.value = ''
    portada.reponer()
    return
  }
  const partes = location.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  const estado = leer(partes.slice(1).join('/'), new URLSearchParams(location.search))
  if ((vista !== 'brechas' && vista !== 'empresas') || !estado) return location.reload()
  buscador.action = ruta(vista)
  buscar.value = estado.q ?? ''
  year.value = estado.anio ?? ''
  risk.value = estado.riesgo ? clave(estado.riesgo) : ''
  sector.value = estado.sector ?? ''
  tipo.value = estado.tipo ?? ''
  reiteradas.checked = !!estado.reiteradas
  fijarOrden(vista === 'brechas' ? estado.orden : undefined)
  void actualizar(false, true, { vista, filtros: estado })
}
