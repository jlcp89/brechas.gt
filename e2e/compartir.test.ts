import { beforeAll, expect, test } from 'bun:test'
import { direccion } from '../src/data/sitio'
import { $, abrir, delServidor } from './navegador'

const ficha = '/brecha/cemaco-2026-11-18/'
const mensaje = (pagina: ParentNode) => {
  const enlace = new URL($('.compartir a', pagina).getAttribute('href')!)
  expect(enlace.origin + enlace.pathname).toBe('https://wa.me/')
  return enlace.searchParams.get('text')!
}

beforeAll(() => abrir(ficha))

test('la ficha se envía por WhatsApp con su titular y su dirección', () => {
  expect(mensaje(document)).toStartWith($('h1').textContent!.trim())
  expect(mensaje(document)).toEndWith('\n' + direccion + ficha)
})

test('la guía se envía por WhatsApp con su título y su dirección', async () => {
  const guia = await delServidor('/guias/dpi/')
  expect(mensaje(guia)).toBe(`${$('h1', guia).textContent!.trim()}\n${direccion}/guias/dpi/`)
})
