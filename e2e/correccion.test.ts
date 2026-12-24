import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, delServidor, escribir } from './navegador'

const ficha = 'mintrab-2026-04-26'

beforeAll(() => abrir('/avisar/#ficha=' + ficha))

test('quien corrige una ficha llega al formulario con su dirección ya escrita', async () => {
  const pagina = await delServidor(`/brecha/${ficha}/`)
  expect($(`.note a[href="/avisar/#ficha=${ficha}"]`, pagina)).not.toBeNull()
  const texto = $<HTMLTextAreaElement>('#texto').value
  expect(texto).toStartWith(`Corrección de ${location.origin}/brecha/${ficha}/`)
  expect(texto).toContain('Qué debe cambiar:')
  expect(texto).toContain('Tu correo, si quieres respuesta:')
})

test('lo explica encima del formulario y se empieza a escribir en el primer apartado', () => {
  const corrige = $('#corrige')
  expect(corrige.hidden).toBe(false)
  expect($('a', corrige).getAttribute('href')).toBe(`/brecha/${ficha}/`)
  const texto = $<HTMLTextAreaElement>('#texto')
  expect(document.activeElement).toBe(texto)
  expect(texto.value.slice(0, texto.selectionStart)).toEndWith('Qué debe cambiar: ')
})

test('la plantilla sola no se puede enviar', () => {
  const texto = $<HTMLTextAreaElement>('#texto')
  const enviar = $<HTMLButtonElement>('#aviso button[type="submit"]')
  expect(enviar.disabled).toBe(true)
  escribir(texto, texto.value.replace('cambiar: ', 'cambiar: la fecha'))
  expect(enviar.disabled).toBe(true)
  escribir(texto, texto.value.replace('comprueba: ', 'comprueba: en el comunicado del 27'))
  expect(enviar.disabled).toBe(false)
})
