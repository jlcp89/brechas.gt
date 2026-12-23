import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, delServidor } from './navegador'

const ficha = 'mintrab-2026-04-26'

beforeAll(() => abrir('/avisar/#ficha=' + ficha))

test('quien corrige una ficha llega al formulario con su dirección ya escrita', async () => {
  const pagina = await delServidor(`/brecha/${ficha}/`)
  expect($(`.note a[href="/avisar/#ficha=${ficha}"]`, pagina)).not.toBeNull()
  const texto = $<HTMLTextAreaElement>('#texto').value
  expect(texto).toStartWith(`Corrección de ${location.origin}/brecha/${ficha}/`)
  expect(texto).toContain('Qué debe cambiar:')
})
