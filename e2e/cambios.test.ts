import { beforeAll, describe, expect, test } from 'bun:test'
import { direccion } from '../src/data/sitio'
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

  test('se puede citar con su título, su revisión y su dirección', async () => {
    expect($('#cita').textContent).toContain(`«${$('h1').textContent!.trim()}»`)
    expect($('#cita').textContent).toEndWith(direccion + ruta)
    $('[data-copiar="cita"]').click()
    await hasta(() => $('[data-copiar="cita"]').textContent === 'Texto copiado')
    expect(await navigator.clipboard.readText()).toBe($('#cita').textContent!)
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
