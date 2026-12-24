import { beforeAll, expect, test } from 'bun:test'
import { inventarCasos, zapateria } from './casos-inventados'
import { $, abrir, delServidor } from './navegador'

const ruta = `/no-verificadas/${zapateria}/`

inventarCasos()
beforeAll(() => abrir('/avisar/#caso=' + zapateria))

test('quien corrige un caso sin verificar llega al formulario con la dirección de su página', async () => {
  const pagina = await delServidor(ruta)
  expect($(`.note a[href="/avisar/#caso=${zapateria}"]`, pagina)).not.toBeNull()
  expect($<HTMLTextAreaElement>('#texto').value).toStartWith(`Corrección de ${location.origin}${ruta}`)
  expect($('#corrige').hidden).toBe(false)
  expect($('#corrige a').getAttribute('href')).toBe(ruta)
})
