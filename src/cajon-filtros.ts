// Panel de filtros de la portada y de los listados: fichas y hoja modal en el móvil, desplegable en escritorio.
// Va en su propio script, sin imports, para que las dos páginas lo descarguen a la vez que el suyo.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const filtrar = campo('filtrar')
const panel = campo('filtros')

// Fichas del móvil: reflejan el desplegable oculto de su fila y lo cambian al pulsarlas.
const filasFichas = [...panel.querySelectorAll<HTMLElement>('.chips')]
const sincronizarFichas = () => {
  for (const fila of filasFichas) {
    const valor = campo<HTMLSelectElement>(fila.dataset.campo!).value
    for (const ficha of fila.querySelectorAll<HTMLButtonElement>('.chip'))
      ficha.setAttribute('aria-pressed', String(ficha.dataset.valor === valor))
    // La marca blanca se desliza hasta la opción elegida y toma el color de su nivel de riesgo, si lo tiene.
    const activa = fila.querySelector<HTMLElement>('[aria-pressed="true"]')!
    fila.style.setProperty('--x', activa.offsetLeft + 'px')
    fila.style.setProperty('--w', activa.offsetWidth + 'px')
    const tinta = getComputedStyle(activa).getPropertyValue('--c').trim()
    if (tinta) fila.style.setProperty('--tinta', tinta)
    else fila.style.removeProperty('--tinta')
    if (!fila.classList.contains('marcada')) {
      fila.classList.add('marcada')
      // La primera colocación no se anima.
      requestAnimationFrame(() => fila.classList.add('animada'))
    }
    // La opción elegida se desliza hasta verse entera, sin mover la página.
    const caja = activa.getBoundingClientRect()
    const pista = fila.getBoundingClientRect()
    if (caja.right > pista.right) fila.scrollLeft += caja.right - pista.right + 3
    else if (caja.left < pista.left) fila.scrollLeft -= pista.left - caja.left + 3
  }
}
panel.addEventListener('click', (event) => {
  const pulsado = event.target as Element
  // Cada página vacía los desplegables al pulsar el botón; aquí ya están vacíos.
  if (pulsado.closest('#limpiar')) return sincronizarFichas()
  const ficha = pulsado.closest<HTMLButtonElement>('.chip')
  if (!ficha) return
  const select = campo<HTMLSelectElement>(ficha.parentElement!.dataset.campo!)
  if (select.value === ficha.dataset.valor) return
  select.value = ficha.dataset.valor!
  sincronizarFichas()
  select.dispatchEvent(new Event('change', { bubbles: true }))
})
// El listado lo avisa cuando cambia los desplegables al volver atrás.
panel.addEventListener('sincronizar', () => {
  if (panel.classList.contains('abierto')) sincronizarFichas()
})
// En el móvil el panel de filtros es una hoja modal que sube desde abajo; en escritorio se despliega bajo la barra.
const movil = matchMedia('(max-width: 760px)')
/** Con el cajón abierto no se puede enfocar nada de fuera. #total sigue anunciando el recuento. */
const aislar = (activo: boolean) => {
  for (
    let nodo: HTMLElement = panel;
    nodo.parentElement && nodo !== document.body;
    nodo = nodo.parentElement
  )
    for (const hermano of nodo.parentElement.children)
      if (hermano !== nodo && hermano.id !== 'velo-filtros' && hermano.id !== 'total')
        hermano.toggleAttribute('inert', activo)
}
const abrirCajon = (abrir: boolean) => {
  panel.classList.toggle('abierto', abrir)
  panel.toggleAttribute('inert', !abrir)
  aislar(abrir)
  if (abrir) {
    panel.setAttribute('role', 'dialog')
    panel.setAttribute('aria-modal', 'true')
    panel.setAttribute('aria-label', 'Filtros')
  } else for (const a of ['role', 'aria-modal', 'aria-label']) panel.removeAttribute(a)
  filtrar.setAttribute('aria-expanded', String(abrir))
  if (abrir) sincronizarFichas()
  if (abrir) campo('cerrar-filtros').focus()
  else filtrar.focus({ preventScroll: true })
}
// En el móvil el panel nunca lleva hidden (global.css lo oculta con !important): lo cierra la clase.
const ajustarCajon = () => {
  const abierto = panel.classList.contains('abierto')
  panel.toggleAttribute('inert', movil.matches && !abierto)
  if (movil.matches) panel.hidden = false
  else {
    aislar(false)
    panel.hidden = !abierto && filtrar.getAttribute('aria-expanded') !== 'true'
    panel.classList.remove('abierto')
    for (const a of ['role', 'aria-modal', 'aria-label']) panel.removeAttribute(a)
  }
  filtrar.setAttribute(
    'aria-expanded',
    String(movil.matches ? panel.classList.contains('abierto') : !panel.hidden),
  )
}
ajustarCajon()
movil.addEventListener('change', ajustarCajon)
filtrar.addEventListener('click', () => {
  if (movil.matches) return abrirCajon(!panel.classList.contains('abierto'))
  panel.dataset.animar = ''
  panel.hidden = !panel.hidden
  filtrar.setAttribute('aria-expanded', String(!panel.hidden))
})
for (const id of ['cerrar-filtros', 'listo-filtros', 'velo-filtros'])
  campo(id).addEventListener('click', () => abrirCajon(false))
// Escape también cierra el cajón.
panel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && panel.classList.contains('abierto')) {
    event.preventDefault()
    abrirCajon(false)
  }
})
// En el móvil la hoja se cierra también arrastrándola hacia abajo desde la cabecera.
{
  const cabecera = panel.querySelector<HTMLElement>('.cajon-cabecera')!
  let inicio: number | undefined
  let desplazado = 0
  cabecera.addEventListener('pointerdown', (event) => {
    if (!panel.classList.contains('abierto') || (event.target as Element).closest('button')) return
    inicio = event.clientY
    desplazado = 0
    cabecera.setPointerCapture(event.pointerId)
    panel.classList.add('arrastrando')
  })
  cabecera.addEventListener('pointermove', (event) => {
    if (inicio === undefined) return
    desplazado = Math.max(0, event.clientY - inicio)
    panel.style.translate = `0 ${desplazado}px`
  })
  const soltar = () => {
    if (inicio === undefined) return
    inicio = undefined
    panel.classList.remove('arrastrando')
    panel.style.translate = ''
    if (desplazado > Math.min(120, panel.offsetHeight / 4)) abrirCajon(false)
  }
  cabecera.addEventListener('pointerup', soltar)
  cabecera.addEventListener('pointercancel', soltar)
}

export {}
