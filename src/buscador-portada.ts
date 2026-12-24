// Script ligero de la portada: búsqueda y envío a la URL canónica. El panel es de cajon-filtros.ts.
// No importa filtros.ts para evitar un micro-chunk compartido (859 B) que forzaba 2 RTT en serie en / y /brechas/.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const panel = campo('filtros')
const filtros = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const sector = campo<HTMLSelectElement>('sector')
const tipo = campo<HTMLSelectElement>('tipo')
const reiteradas = campo<HTMLInputElement>('repite')

// Un DPI o un teléfono no salen del navegador: quedarían en la URL y en el historial.
const personal = new RegExp(buscar.dataset.personal!)

const ir = () => {
  const vista = new URL(buscador.action).pathname.split('/')[1] || 'brechas'
  const partes = [
    vista,
    /^20\d\d$/.test(year.value) && year.value,
    risk.value && 'riesgo-' + risk.value,
    sector.value && 'sector-' + sector.value,
    tipo.value && (tipo.value === 'publicas' ? 'instituciones-publicas' : 'entidades-privadas'),
    reiteradas.checked && 'reiteradas',
  ]
  const q = personal.test(buscar.value) ? '' : buscar.value.trim().slice(0, 100)
  const query = q ? '?q=' + encodeURIComponent(q) : ''
  location.assign('/' + partes.filter(Boolean).join('/') + '/' + query)
}

// Al escribir, la lista se filtra aquí mismo con el motor de /brechas/, que se descarga al enfocar el campo.
type Motor = typeof import('./registro-motor')
let motor: Promise<Motor> | undefined
const cargar = () =>
  (motor ??= import('./registro-motor').catch((error: unknown) => {
    motor = undefined
    throw error
  }))
const precargar = () => void cargar().catch(() => {})
// Si un despliegue ha borrado el motor, busca en el servidor.
const filtrarLista = () =>
  void cargar().then(
    (m) => m.actualizar(true),
    () => {
      if (buscar.value.trim() && !personal.test(buscar.value)) ir()
    },
  )
let espera: ReturnType<typeof setTimeout>

const borrar = () => {
  clearTimeout(espera)
  buscar.value = ''
  filtrarLista()
  buscar.focus()
}

buscar.addEventListener('focus', precargar, { once: true })
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  precargar()
  espera = setTimeout(filtrarLista, 80)
})
// Sin motor no se ha buscado nada y la URL sigue siendo la de la portada.
window.addEventListener('popstate', () => void motor?.then((m) => m.alVolver()))

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  clearTimeout(espera)
  // El motor no busca un dato personal: explica por qué y dónde mirar.
  if (personal.test(buscar.value)) filtrarLista()
  else ir()
})
panel.addEventListener('change', ir)
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtros) f.value = ''
  reiteradas.checked = false
})
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
    return
  if (event.key === 'Escape' && event.target === buscar) {
    event.preventDefault()
    if (buscar.value) borrar()
    else buscar.blur()
  }
})

export {}
