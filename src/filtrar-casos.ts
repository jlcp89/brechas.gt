// Formulario de /no-verificadas/. Sin este script también funciona: lo filtra el servidor.
import { leerFiltrosCasos, rutaCasos } from './data/filtros-casos'

const formulario = document.querySelector<HTMLFormElement>('#filtrar-casos')
const buscar = formulario?.querySelector<HTMLInputElement>('[name="q"]')

formulario?.addEventListener('submit', (event) => {
  event.preventDefault()
  // Un DPI o un teléfono no salen del navegador: quedarían en la URL y en el historial.
  const personal = new RegExp(buscar!.dataset.personal!).test(buscar!.value)
  document.getElementById('aviso-personal')!.hidden = !personal
  if (personal) return
  const campos = new FormData(formulario) as unknown as Record<string, string>
  location.assign(rutaCasos(leerFiltrosCasos(new URLSearchParams(campos))))
})
formulario?.addEventListener('change', (event) => {
  if (event.target instanceof HTMLSelectElement) formulario.requestSubmit()
})
