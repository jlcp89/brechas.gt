import { expect, spyOn, test } from 'bun:test'
import { esPersona } from '../src/data/turnstile'

async function comprobar(respuesta: object, hostname = 'brechasgt.d3sarrollo.dev') {
  const envio = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(respuesta)))
  try {
    return await esPersona('codigo', hostname, 'secreto')
  } finally {
    envio.mockRestore()
  }
}

test('solo vale un código obtenido en esta misma web', async () => {
  expect(await comprobar({ success: true, hostname: 'brechasgt.d3sarrollo.dev' })).toBe(true)
  expect(await comprobar({ success: true, hostname: 'malo.test' })).toBe(false)
  expect(await comprobar({ success: true })).toBe(false)
  expect(await comprobar({ success: false, hostname: 'brechasgt.d3sarrollo.dev' })).toBe(false)
})

test('en local, las claves de prueba responden con otro nombre y también valen', async () => {
  expect(await comprobar({ success: true, hostname: 'example.com' }, 'localhost')).toBe(true)
})
