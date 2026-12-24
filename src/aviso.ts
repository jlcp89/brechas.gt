import clave from './clave.json'
import { idioma } from './data/sitio'
import { claveDePrueba, esLocal, origenTurnstile } from './data/turnstile'

interface Turnstile {
  render(caja: HTMLElement, opciones: Record<string, unknown>): string
  remove(id: string): void
}
const claveTurnstile = esLocal(location.hostname) ? claveDePrueba : '0x4AAAAAAG-SnK2uJZhsbTF3'
const turnstileDe = () => (window as unknown as { turnstile?: Turnstile }).turnstile
let guion: Promise<Turnstile> | undefined

// Se descarga al enviar: quien solo lee la página no se conecta a Turnstile.
const cargarTurnstile = () =>
  (guion ??= new Promise<Turnstile>((resolve, reject) => {
    const listo = () => {
      const turnstile = turnstileDe()
      if (turnstile) resolve(turnstile)
      else reject(Error('Turnstile no está disponible'))
    }
    if (turnstileDe()) return listo()
    const script = document.createElement('script')
    script.src = origenTurnstile + '/turnstile/v0/api.js?render=explicit'
    script.onload = listo
    script.onerror = () => reject(Error('No se ha podido cargar Turnstile'))
    document.head.append(script)
  }).catch((error: unknown) => {
    guion = undefined
    throw error
  }))

/** El código que demuestra al Worker que envía una persona. Solo sirve una vez y durante cinco minutos. */
async function comprobar(caja: HTMLElement, alPedirAyuda: () => void) {
  const turnstile = await cargarTurnstile()
  let id: string | undefined
  try {
    return await new Promise<string>((resolve, reject) => {
      const fallo = () => {
        reject(Error('Turnstile no ha dado el visto bueno'))
        return true
      }
      id = turnstile.render(caja, {
        sitekey: claveTurnstile,
        language: 'es',
        size: 'flexible',
        appearance: 'interaction-only',
        retry: 'never',
        callback: resolve,
        'before-interactive-callback': alPedirAyuda,
        'error-callback': fallo,
        'timeout-callback': fallo,
        'unsupported-callback': fallo,
      })
    })
  } finally {
    if (id) turnstile.remove(id)
  }
}

const formato = new Intl.NumberFormat(idioma, { useGrouping: 'always' })
const cifradoDisponible = !!globalThis.crypto?.subtle
const codificador = new TextEncoder()
let clavePublica: Promise<CryptoKey> | undefined
const obtenerClave = () =>
  (clavePublica ??= crypto.subtle.importKey('jwk', clave, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, [
    'wrapKey',
  ]))

const nodosPorForm = new WeakMap<
  HTMLFormElement,
  {
    button: HTMLButtonElement
    estado: HTMLElement
    ayuda: HTMLElement
    usados: HTMLElement
    sinScript: HTMLElement
  }
>()

function nodosDe(form: HTMLFormElement) {
  let nodos = nodosPorForm.get(form)
  if (!nodos) {
    nodos = {
      button: form.querySelector<HTMLButtonElement>('button[type="submit"]')!,
      estado: form.querySelector<HTMLElement>('#estado')!,
      ayuda: form.querySelector<HTMLElement>('#minimo')!,
      usados: form.querySelector<HTMLElement>('#usados')!,
      sinScript: form.querySelector<HTMLElement>('#sin-script')!,
    }
    nodosPorForm.set(form, nodos)
  }
  return nodos
}

const apartados = ['Qué debe cambiar:', 'Dónde se comprueba:', 'Tu correo, si quieres respuesta:']
const plantilla = (ruta: string) =>
  [`Corrección de ${location.origin}${ruta}`, ...apartados.map((a) => a + ' ')].join('\n\n')
/** Lo que ha escrito quien corrige una ficha: la plantilla sola no dice nada. */
const escrito = (mensaje: string) =>
  apartados
    .reduce((resto, apartado) => resto.replace(apartado, ''), mensaje.replace(/^Corrección de \S+/, ''))
    .trim()

function actualizar(texto: HTMLTextAreaElement) {
  const { button, estado, ayuda, usados, sinScript } = nodosDe(texto.form!)
  const mensaje = texto.value.trim()
  const faltan = texto.minLength - escrito(mensaje).length
  usados.textContent = formato.format(texto.value.length)
  if (!texto.value) ayuda.textContent = `Mínimo ${texto.minLength} caracteres`
  else if (faltan > 0)
    ayuda.textContent = faltan === 1 ? 'Falta 1 carácter' : `Faltan ${faltan} caracteres`
  else ayuda.textContent = 'Solo texto, sin archivos'

  button.disabled =
    !cifradoDisponible || texto.readOnly || faltan > 0 || texto.value.length > texto.maxLength
  if (!cifradoDisponible)
    estado.textContent =
      'Tu navegador no puede cifrar el aviso. Actualízalo o prueba con otro navegador.'
  sinScript.hidden = true
  return { button, estado, mensaje }
}

/** Las páginas que se pueden corregir: la ficha de una brecha y la de un caso sin verificar. */
const paginas: Record<string, string> = { ficha: '/brecha/', caso: '/no-verificadas/' }
/** Quien llega desde una de ellas la lleva detrás de la almohadilla: no se envía al servidor. */
function prepararCorreccion(texto: HTMLTextAreaElement) {
  const [, tipo, id] = location.hash.match(/^#(ficha|caso)=([a-z0-9-]+-\d{4}-\d\d-\d\d)$/) ?? []
  if (!id || texto.value) return
  const ruta = `${paginas[tipo]}${id}/`
  texto.value = plantilla(ruta)
  const corrige = document.getElementById('corrige')!
  corrige.querySelector('a')!.href = ruta
  corrige.hidden = false
  // Se empieza a escribir en el primer apartado, no al final de la plantilla.
  texto.focus()
  const inicio = texto.value.indexOf(apartados[0]) + apartados[0].length + 1
  texto.setSelectionRange(inicio, inicio)
}

function iniciar() {
  const texto = document.querySelector<HTMLTextAreaElement>('#aviso textarea#texto')
  if (!texto) return
  prepararCorreccion(texto)
  actualizar(texto)
}

/** El principio del nombre con el que el Worker guarda el aviso. Con él se encuentra en el buzón. */
async function referenciaDe(paquete: Blob) {
  const resumen = new Uint8Array(await crypto.subtle.digest('SHA-256', await paquete.arrayBuffer()))
  return Array.from(resumen.subarray(0, 6), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function mostrarRecibo(form: HTMLFormElement, recibido: boolean) {
  const recibo = form.querySelector<HTMLElement>('#recibo')!
  const texto = form.querySelector<HTMLTextAreaElement>('#texto')!
  form.querySelector<HTMLElement>('#redaccion')!.hidden = recibido
  recibo.hidden = !recibido
  const destino = recibido ? recibo : texto
  destino.focus({ preventScroll: true })
  destino.scrollIntoView({ block: 'nearest' })
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return
  const otro = event.target.closest<HTMLButtonElement>('#aviso #otro')
  if (otro?.form) mostrarRecibo(otro.form, false)
})

document.addEventListener('input', (event) => {
  const texto = event.target
  if (!(texto instanceof HTMLTextAreaElement) || !texto.matches('#aviso #texto')) return
  const { estado } = actualizar(texto)
  if (cifradoDisponible) estado.textContent = ''
})

document.addEventListener('submit', async (event) => {
  const form = event.target
  if (!(form instanceof HTMLFormElement) || form.id !== 'aviso') return
  event.preventDefault()
  const texto = form.querySelector<HTMLTextAreaElement>('#texto')!
  const { button, estado, mensaje } = actualizar(texto)
  if (button.disabled) return

  button.disabled = texto.readOnly = true
  button.setAttribute('aria-busy', 'true')
  estado.textContent = ''
  const sinComprobar =
    'No hemos podido comprobar que no eres un programa. Inténtalo de nuevo, desactiva los bloqueadores en esta página o prueba con otro navegador.'
  try {
    const codigo = await comprobar(form.querySelector<HTMLElement>('#comprobacion')!, () => {
      estado.textContent = 'Marca la casilla para terminar de enviar el aviso.'
    }).catch(() => undefined)
    if (!codigo) {
      estado.textContent = sinComprobar
      return
    }
    estado.textContent = ''
    const [pub, key] = await Promise.all([
      obtenerClave(),
      crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']),
    ])
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const [wrapped, data] = await Promise.all([
      crypto.subtle.wrapKey('raw', key, pub, 'RSA-OAEP'),
      crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, codificador.encode(mensaje)),
    ])
    const paquete = new Blob([wrapped, iv, data], { type: 'application/octet-stream' })
    const res = await fetch('/api/aviso', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'X-Turnstile': codigo },
      body: paquete,
    })
    // 409: el navegador ha repetido el envío y ya estaba guardado.
    if (res.status === 201 || res.status === 409) {
      texto.value = ''
      form.querySelector('#referencia')!.textContent = await referenciaDe(paquete)
      mostrarRecibo(form, true)
    } else {
      estado.textContent =
        res.status === 429
          ? 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.'
          : res.status === 403
            ? sinComprobar
            : 'No se pudo guardar el aviso. Vuelve a intentarlo más tarde.'
    }
  } catch {
    estado.textContent =
      'No hemos podido confirmar el envío. Comprueba tu conexión e inténtalo de nuevo.'
  } finally {
    button.removeAttribute('aria-busy')
    texto.readOnly = false
    actualizar(texto)
  }
})

iniciar()
window.addEventListener('pageshow', iniciar)
