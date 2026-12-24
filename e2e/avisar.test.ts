import { beforeAll, expect, spyOn, test } from 'bun:test'
import { join } from 'node:path'
import { $, abrir, assets, escribir, hasta } from './navegador'

const mensaje = 'La empresa Ejemplo avisó ayer a sus clientes de un acceso indebido.'
let texto: HTMLTextAreaElement
let enviar: HTMLButtonElement

beforeAll(async () => {
  await abrir('/avisar/')
  texto = $('#texto')
  enviar = $('#aviso button[type="submit"]')
})

test('en el formulario solo se pueden ejecutar nuestro código y Turnstile', async () => {
  // Cloudflare copia el nonce de la política en los scripts que añade, como el de su analítica: con uno
  // aquí, se ejecutaría justo en la página donde se escriben los avisos.
  const res = await Bun.fetch(new URL('/avisar/', process.env.E2E_URL))
  const politica = res.headers.get('content-security-policy')!
  expect(politica.match(/script-src ([^;]+)/)?.[1]).toBe("'self' https://challenges.cloudflare.com")
  expect(politica.match(/frame-src ([^;]+)/)?.[1]).toBe('https://challenges.cloudflare.com')
})

test('sin venir de una ficha no habla de corregirla', () => {
  expect($('#corrige').hidden).toBe(true)
  expect(texto.value).toBe('')
})

test('la nota bajo el formulario ocupa todo el ancho, sin equilibrar las líneas', async () => {
  // happy-dom no descarga el CSS: se añade el de la compilación.
  for (const hoja of document.querySelectorAll('link[rel="stylesheet"]')) {
    const estilo = document.createElement('style')
    estilo.textContent = await Bun.file(join(assets, hoja.getAttribute('href')!)).text()
    document.head.append(estilo)
  }
  expect(getComputedStyle($('article .note')).getPropertyValue('text-wrap')).toBe('pretty')
})

test('no deja enviar hasta el mínimo de caracteres', () => {
  expect(enviar.disabled).toBe(true)
  escribir(texto, 'Hola')
  expect($('#minimo').textContent).toBe('Faltan 16 caracteres')
  expect(enviar.disabled).toBe(true)
  escribir(texto, mensaje)
  expect(enviar.disabled).toBe(false)
})

type Opciones = { callback: (codigo: string) => void; 'error-callback': () => void }
// El formulario guarda el primer Turnstile que encuentra: se cambia su respuesta, no el objeto.
let responder: (opciones: Opciones) => void
const conTurnstile = (respuesta: typeof responder) => {
  responder = respuesta
  Object.assign(window, {
    turnstile: {
      render(_: HTMLElement, opciones: Opciones) {
        queueMicrotask(() => responder(opciones))
        return 'widget'
      },
      remove() {},
    },
  })
}

test('sin la comprobación no se envía nada y se conserva el texto', async () => {
  conTurnstile((opciones) => opciones['error-callback']())
  const envio = spyOn(window, 'fetch')
  $<HTMLFormElement>('#aviso').requestSubmit()
  await hasta(() => $('#estado').textContent!.includes('no eres un programa'))
  await hasta(() => !enviar.disabled)
  expect(envio).not.toHaveBeenCalled()
  envio.mockRestore()
  expect(texto.value).toBe(mensaje)
})

test('envía el aviso cifrado y muestra el recibo', async () => {
  // Sin llegar a la API local: guardaría el aviso y gastaría el límite de envíos.
  conTurnstile((opciones) => opciones.callback('codigo-de-prueba'))
  const envio = spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 201 }))
  $<HTMLFormElement>('#aviso').requestSubmit()
  await hasta(() => !$('#recibo').hidden)
  const [url, opciones] = envio.mock.calls[0]
  envio.mockRestore()
  expect(url).toBe('/api/aviso')
  expect(opciones?.method).toBe('POST')
  expect(opciones?.headers).toEqual({ 'X-Turnstile': 'codigo-de-prueba' })
  const paquete = await (opciones!.body as Blob).arrayBuffer()
  expect(new TextDecoder().decode(paquete)).not.toContain('Ejemplo')
  // El Worker nombra el aviso con este mismo hash: la referencia permite encontrarlo en el buzón.
  const nombre = new Bun.CryptoHasher('sha256').update(paquete).digest('hex')
  expect($('#referencia').textContent).toBe(nombre.slice(0, 12))
  expect(texto.value).toBe('')
})
