// El motor de búsqueda de la lista única y de las verificadas por entidad. Ha de dar lo mismo que Listado.astro.
import {
  agrupacion,
  cabecera,
  clave,
  enRegistro,
  esPorRiesgo,
  leer,
  leerDireccion,
  leerNoVerificadas,
  pestanas,
  ruta,
  textosLista,
  type Filtros,
  type Vista,
} from './data/filtros'
import { fecha, miniatura, original, type Distintivos } from './data/registro'
import { pareceDatoPersonal } from './data/busqueda'
import { casosALaVista, conMeses, contar, enLinea, explicacion } from './data/linea'
import { avisoAtaque, avisoPersonal, sinCasos, sinResultados } from './data/sin-resultados'
import { conMarca } from './data/marca'
import { aplicarSeo, buscador, campo, fijarOrden, leerCasos, mudar } from './lista'
import { cargarDatos, filtrarDatos, type BrechaLocal, type DatosLocales } from './registro-datos'

const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
// En la lista de solo las no verificadas no se ofrecen: de ellas no se sabe.
const sector = buscador.querySelector<HTMLSelectElement>('#sector')
const tipo = campo<HTMLSelectElement>('tipo')
const reiteradas = buscador.querySelector<HTMLInputElement>('#repite')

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

/** Los casos sin verificar vienen todos en la página, con su fila ya escrita. */
const casos = leerCasos()

const filaBrecha = (b: BrechaLocal, i: number) =>
  `<a class="row grid verificada" href="/brecha/${b.empresa}-${b.fecha}/"><span class="punto" aria-hidden="true">${iconoUse('verificada', 13)}</span><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.empresa, i)}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, b.revisar)}<span class="estado">Verificada</span></span></strong><span class="data">${esc(b.resumen)}</span><span class="risk level${b.riesgoIdx}"><span class="sr">Riesgo </span>${b.riesgo}</span></a>`

/** La lista que se está viendo: la dice el formulario, que en la portada lleva a todas. */
const vistaActual = () => leerDireccion(new URL(buscador.action))!

function filtrosFormulario({ estado }: Filtros): Filtros {
  const campos = new URLSearchParams(new FormData(buscador) as unknown as Record<string, string>)
  return estado === 'no-verificadas' ? leerNoVerificadas(campos) : { ...leer('', campos)!, estado }
}

function renderLocal(datos: DatosLocales, vista: Vista, filtros: Filtros) {
  const porEmpresa = vista === 'empresas'
  const { estado, q } = filtros
  const sinVerificar = !porEmpresa && estado === 'no-verificadas'
  const registro = filtrarDatos(datos, enRegistro(filtros))
  const brechas = sinVerificar ? [] : registro
  const ids = new Set(brechas.map((b) => b.empresa))
  const empresas = porEmpresa ? datos.empresasOrdenadas.filter((e) => ids.has(e.id)) : []
  const hitos = porEmpresa ? [] : enLinea(registro, casos, filtros)

  const textos = textosLista(vista, filtros, datos.sectores, {
    brechas: brechas.length,
    entidades: ids.size,
    casos: hitos.filter(({ caso }) => caso).length,
  })
  const canonical = location.origin + ruta(vista, filtros).split('?')[0]

  let resultadosHtml: string
  if (porEmpresa ? !empresas.length : !hitos.length) {
    const deTexto = filtrarDatos(datos, { q }).length
    resultadosHtml = sinVerificar
      ? sinCasos(filtros, registro.length)
      : sinResultados(vista, filtros, datos.empresasOrdenadas, {
          sinFiltros: porEmpresa ? deTexto : deTexto + casosALaVista(casos, { estado, q }).length,
          noVerificadas: casosALaVista(casos, { ...filtros, estado: undefined }).length,
        })
  } else {
    resultadosHtml =
      porEmpresa || estado === 'verificadas'
        ? agrupacion(vista, filtros, { brechas: brechas.length, entidades: ids.size })
        : avisoAtaque(filtros, brechas.length) + explicacion(filtros)
    if (porEmpresa) {
      const filas = empresas
        .map(
          (e, i) =>
            `<a class="row grid" href="/empresa/${e.id}/"><strong>${logoHtml(e.id, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e, false)}</span></strong><span>${e.brechas}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
        )
        .join('')
      resultadosHtml += `<div id="empresas">${leyendaHtml(empresas)}<div class="head grid"><span>Entidad</span><span>Brechas</span><span>Último caso</span></div>${filas}</div>`
    } else {
      // En la portada los meses van dentro de un apartado.
      const h = portada ? 'h3' : 'h2'
      const filas = conMeses(hitos, filtros.orden)
        .map(
          ({ mes, brecha, caso }, i) =>
            (mes ? `<${h} class="mes">${mes}</${h}>` : '') +
            (brecha ? filaBrecha(brecha, i) : caso!.html),
        )
        .join('')
      const leyenda = leyendaHtml(hitos.map(({ brecha, caso }) => brecha ?? caso!.distintivos))
      resultadosHtml += `<div id="brechas"${esPorRiesgo(filtros.orden) ? '' : ' class="linea"'}>${leyenda}${cabecera(filtros)}${filas}</div>`
    }
  }
  return {
    ...textos,
    canonical,
    resultadosHtml,
    vistasHtml: pestanas(vista, filtros, contar(registro.length, casos, filtros)),
  }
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
  const { vista, filtros: elegida } = objetivo ?? vistaActual()
  const filtros = objetivo ? { ...elegida } : filtrosFormulario(elegida)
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

  const { titulo, pagina, descripcion, noindex, canonical, vistasHtml, ...lista } = renderLocal(
    datos,
    vista,
    filtros,
  )
  const total = personal ? avisoPersonal.titular : lista.total
  const resultadosHtml = personal ? avisoPersonal.html : lista.resultadosHtml
  await mudar(() => {
    const h1 = document.getElementById('titulo')
    if (h1) h1.textContent = titulo
    document.getElementById('vistas')!.innerHTML = vistasHtml
    document.getElementById('resultados')!.innerHTML = resultadosHtml
  }, escribiendo)
  if (portada) {
    document.querySelector<HTMLElement>('.todas')!.hidden = true
    // La lista cambia de alto y debajo hay más secciones: si ya se había bajado, vuelve a su principio.
    const registro = document.getElementById('registro')!
    if (registro.getBoundingClientRect().top < 0) registro.scrollIntoView()
  }
  document.getElementById('total')!.textContent = total
  document.title = conMarca(pagina)
  if (!escribiendo) aplicarSeo(descripcion, noindex, canonical)
  buscador.action = ruta(vista, { estado: filtros.estado })
  fijarOrden(vista === 'brechas' ? filtros.orden : undefined)
  filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || !!reiteradas?.checked)
  if (actual !== url) {
    actual = url
    // La primera búsqueda desde la portada deja una entrada para poder volver a ella.
    const sustituir = escribiendo && location.pathname !== '/'
    if (!historial) history[sustituir ? 'replaceState' : 'pushState'](null, '', actual)
  }
}

/** Las pestañas cambian los filtros que se ofrecen: las abre el navegador. */
const mismosFiltros = ({ filtros }: { filtros: Filtros }) =>
  (filtros.estado === 'no-verificadas') === (vistaActual().filtros.estado === 'no-verificadas')

export function navegarEnlace(href: string) {
  const destino = leerDireccion(new URL(href))
  if (!destino || !mismosFiltros(destino)) return location.assign(href)
  void actualizar(false, false, destino)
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
  const destino = leerDireccion(new URL(location.href))
  if (!destino || !mismosFiltros(destino)) return location.reload()
  const { vista, filtros } = destino
  buscador.action = ruta(vista, { estado: filtros.estado })
  buscar.value = filtros.q ?? ''
  year.value = filtros.anio ?? ''
  risk.value = filtros.riesgo ? clave(filtros.riesgo) : ''
  tipo.value = filtros.tipo ?? ''
  if (sector) sector.value = filtros.sector ?? ''
  if (reiteradas) reiteradas.checked = !!filtros.reiteradas
  fijarOrden(vista === 'brechas' ? filtros.orden : undefined)
  void actualizar(false, true, destino)
}
