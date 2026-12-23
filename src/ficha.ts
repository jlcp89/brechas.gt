// Botones de las fichas, los historiales y las guías: copiar un texto y marcar una entidad como propia.
import { guardarMias, leerMias } from './data/mias'
import { idioma } from './data/sitio'

// Un lector de pantalla no siempre anuncia que ha cambiado el texto de un botón.
const voz = document.createElement('span')
voz.className = 'sr'
voz.setAttribute('role', 'status')
document.body.append(voz)

// La cita de la ficha dice qué día se consulta.
const hoy = document.getElementById('hoy')
if (hoy) hoy.textContent = `el ${new Intl.DateTimeFormat(idioma, { dateStyle: 'long' }).format()} `

/** Copia el texto. Si lleva cursiva, como la cita, también con formato, para que no se pierda al pegarla. */
function copiar(origen: HTMLElement) {
  const texto = origen.textContent!
  if (!origen.querySelector('i') || !window.ClipboardItem) return navigator.clipboard.writeText(texto)
  const versiones = { 'text/plain': texto, 'text/html': origen.innerHTML }
  const datos = Object.entries(versiones).map(([type, valor]) => [type, new Blob([valor], { type })])
  return navigator.clipboard.write([new ClipboardItem(Object.fromEntries(datos))])
}

for (const boton of document.querySelectorAll<HTMLButtonElement>('[data-copiar]')) {
  if (!navigator.clipboard) continue
  const inicial = boton.textContent
  let espera: ReturnType<typeof setTimeout>
  boton.hidden = false
  boton.addEventListener('click', async () => {
    const texto = document.getElementById(boton.dataset.copiar!)!
    clearTimeout(espera)
    try {
      await copiar(texto)
      boton.textContent = 'Texto copiado'
    } catch {
      texto.closest('details')!.open = true
      boton.textContent = 'Cópialo a mano'
    }
    voz.textContent = boton.textContent
    espera = setTimeout(() => {
      boton.textContent = inicial
      voz.textContent = ''
    }, 2500)
  })
}

// En papel no se puede desplegar nada: la solicitud y la cita se imprimen abiertas.
let desplegados: HTMLDetailsElement[] = []
addEventListener('beforeprint', () => {
  desplegados = [...document.querySelectorAll<HTMLDetailsElement>('details:not([open])')]
  for (const detalle of desplegados) detalle.open = true
})
addEventListener('afterprint', () => {
  for (const detalle of desplegados) detalle.open = false
})

const marcar = document.querySelector<HTMLButtonElement>('[data-mia]')
if (marcar) {
  const id = marcar.dataset.mia!
  const enlace = document.getElementById('ver-mias')!
  const pintar = () => {
    const mia = leerMias().includes(id)
    marcar.setAttribute('aria-pressed', String(mia))
    marcar.textContent = mia ? 'En mis entidades' : 'Añadir a mis entidades'
    enlace.hidden = !mia
  }
  marcar.addEventListener('click', () => {
    const ids = leerMias()
    const guardada = guardarMias(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id])
    pintar()
    if (!guardada) voz.textContent = marcar.textContent = 'Tu navegador no deja guardarla'
  })
  pintar()
  // Si se marca en otra pestaña o se vuelve atrás, el botón se pone al día.
  addEventListener('storage', pintar)
  addEventListener('pageshow', pintar)
}
