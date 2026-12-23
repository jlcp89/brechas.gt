import { beforeAll, describe, expect, test } from 'bun:test'
import { enTexto } from '../src/data/apa'
import { direccion, marca } from '../src/data/sitio'
import { $, abrir, delServidor, hasta } from './navegador'

const ruta = '/brecha/mintrab-2026-04-26/'

beforeAll(() => abrir(ruta))

describe('una ficha corregida', () => {
  test('dice qué cambió, por qué y cuándo', () => {
    const lista = $('#cambios + ul')
    expect($('time', lista).getAttribute('datetime')).toMatch(/^\d{4}-\d\d-\d\d$/)
    expect($('li', lista).textContent).toContain('Quitamos una alerta')
  })

  test('las demás no llevan ese apartado', async () => {
    expect((await delServidor('/brecha/incan-2026-09-01/')).querySelector('#cambios')).toBeNull()
  })

  test('se puede citar en formato APA, con el día de su último cambio y el de hoy', async () => {
    const titulo = $('h1').textContent!.trim()
    const publicada = $('#cambios + ul time').getAttribute('datetime')
    const ficha = { autor: marca, publicada, titulo, medio: marca, url: direccion + ruta }
    const cita = enTexto(ficha, new Date().toISOString().slice(0, 10))
    expect($('#cita').textContent).toBe(cita)
    $('[data-copiar="cita"]').click()
    await hasta(() => $('[data-copiar="cita"]').textContent === 'Texto copiado')
    // También con formato: al pegarla en un documento, el título sigue en cursiva.
    const [copiado] = await navigator.clipboard.read()
    expect(await (await copiado.getType('text/plain')).text()).toBe(cita)
    expect(await (await copiado.getType('text/html')).text()).toContain(`<i>${titulo}</i>`)
    // Un lector de pantalla no siempre anuncia que ha cambiado el texto de un botón.
    expect($('body > [role="status"]').textContent).toBe('Texto copiado')
  })

  test('al imprimir se despliegan la solicitud y la cita, y después vuelven a cerrarse', () => {
    const detalles = [...document.querySelectorAll('details')]
    expect(detalles.length).toBeGreaterThan(1)
    dispatchEvent(new Event('beforeprint'))
    expect(detalles.every((d) => d.open)).toBe(true)
    dispatchEvent(new Event('afterprint'))
    expect(detalles.some((d) => d.open)).toBe(false)
  })

  test('en el móvil, el punto que separa el recuento no queda al principio de otra línea', () => {
    expect($('a.history').textContent).toContain('\u00a0·')
  })
})
