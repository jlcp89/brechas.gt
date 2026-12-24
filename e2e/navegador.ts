/// <reference lib="dom" />
// Abre las páginas como lo haría el navegador: el HTML lo da el servidor y los scripts son los compilados.
import { join } from 'node:path'
import type { Window } from 'happy-dom'

export const raiz = join(import.meta.dir, '..')
export const assets = join(raiz, '.cloudflare/output/v1/workers/default/assets')

/** happy-dom no descarga CSS ni JS: los scripts se importan de la compilación. */
const sinDescargas = () => {
  const { happyDOM } = window as unknown as Window
  happyDOM.settings.handleDisabledFileLoadingAsSuccess = true
}

/**
 * Todos los archivos comparten la ventana: abre una página por archivo y deja todo como estaba.
 * `retocar` cambia el código de los scripts, por ejemplo para pedir un archivo que ya no existe.
 */
export async function abrir(ruta: string, retocar?: (codigo: string) => string) {
  const { happyDOM } = window as unknown as Window
  const url = new URL(ruta, process.env.E2E_URL)
  const html = await (await fetch(url)).text()
  happyDOM.setURL(url.href)
  sinDescargas()
  document.open()
  document.write(html)
  document.close()
  for (const script of document.querySelectorAll('script[type="module"][src]')) {
    const archivo = join(assets, script.getAttribute('src')!)
    if (!retocar) {
      await import(archivo)
      continue
    }
    // Junto al original, para que sus import relativos lleguen a los mismos archivos.
    const copia = archivo.replace(/\.js$/, '.retocado.js')
    await Bun.write(copia, retocar(await Bun.file(archivo).text()))
    try {
      await import(copia)
    } finally {
      await Bun.file(copia).delete()
    }
  }
}

/**
 * Una IP distinta en cada pasada: la cuenta de envíos dura un minuto y, con otra IP, repetir las pruebas
 * no hereda la de antes.
 */
export const ipNueva = () => '2001:db8:' + crypto.randomUUID().slice(9, 18).replace('-', ':') + '::1'

/** La misma página servida por el Worker, sin ejecutar sus scripts. */
export async function delServidor(ruta: string) {
  const html = await (await fetch(new URL(ruta, process.env.E2E_URL))).text()
  sinDescargas()
  return new DOMParser().parseFromString(html, 'text/html')
}

/** Como Safari con todas las cookies bloqueadas: usar localStorage da un error. */
export async function sinAlmacen(accion: () => unknown) {
  const almacen = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')!
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('SecurityError')
    },
  })
  try {
    await accion()
  } finally {
    Object.defineProperty(globalThis, 'localStorage', almacen)
  }
}

/** Espera a que la condición se cumpla y devuelve su valor. */
export async function hasta<T>(condicion: () => T, ms = 10_000): Promise<NonNullable<T>> {
  const limite = Date.now() + ms
  for (;;) {
    const valor = condicion()
    if (valor) return valor
    if (Date.now() > limite) throw new Error('No se ha cumplido a tiempo: ' + condicion)
    await Bun.sleep(10)
  }
}

export function escribir(campo: HTMLInputElement | HTMLTextAreaElement, texto: string) {
  campo.value = texto
  campo.dispatchEvent(new Event('input', { bubbles: true }))
}

/** Aplica las hojas de la compilación, que happy-dom no descarga, y lee un estilo con cada ancho. */
export async function conEstilos<T>(anchos: number[], leer: () => T) {
  const { happyDOM } = window as unknown as Window
  const { innerWidth, innerHeight } = window
  const hojas = await Promise.all(
    [...document.querySelectorAll('link[rel="stylesheet"]')].map((hoja) =>
      Bun.file(join(assets, hoja.getAttribute('href')!)).text(),
    ),
  )
  try {
    // happy-dom recuerda el estilo ya calculado: se carga de nuevo en cada ancho.
    return anchos.map((width) => {
      happyDOM.setViewport({ width, height: 844 })
      const estilo = document.createElement('style')
      estilo.textContent = hojas.join('\n')
      document.head.append(estilo)
      const leido = leer()
      estilo.remove()
      return leido
    })
  } finally {
    happyDOM.setViewport({ width: innerWidth, height: innerHeight })
  }
}

export const $ = <T extends HTMLElement = HTMLElement>(selector: string, raiz: ParentNode = document) =>
  raiz.querySelector<T>(selector)!
