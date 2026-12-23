import { describe, expect, test } from 'bun:test'
import { direccion } from '../src/data/sitio'
import { assets } from './navegador'

// Con el fetch de Bun: el de happy-dom sigue las redirecciones aunque se le pida que no.
const pedir = (ruta: string) =>
  Bun.fetch(new URL(ruta, process.env.E2E_URL).href, { redirect: 'manual' })

/** Las páginas que se publican como archivo. Las demás las sirve el Worker, con sus propias cabeceras. */
const estaticas = [...new Bun.Glob('**/index.html').scanSync(assets)]
  .map((archivo) => '/' + archivo.slice(0, -'index.html'.length))
  .toSorted()

test('todo se sirve solo por HTTPS y aislado de otras webs, lo dé el Worker o un archivo', async () => {
  for (const ruta of ['/', '/brechas/', '/avisar/', '/criterios/', '/datos/brechas.json']) {
    const { headers } = await pedir(ruta)
    expect([ruta, headers.get('strict-transport-security')]).toEqual([ruta, 'max-age=31536000'])
    expect([ruta, headers.get('cross-origin-opener-policy')]).toEqual([ruta, 'same-origin'])
  }
})

test('dice dónde avisar de un fallo de seguridad de la web, con una fecha que no ha pasado', async () => {
  const res = await pedir('/.well-known/security.txt')
  expect(res.status).toBe(200)
  expect(res.headers.get('content-type')).toStartWith('text/plain')
  const texto = await res.text()
  expect(texto).toContain(`Contact: ${direccion}/avisar/\n`)
  const dias = (Date.parse(texto.match(/^Expires: (.+)$/m)![1]) - Date.now()) / 864e5
  expect(dias).toBeGreaterThan(60)
  expect(dias).toBeLessThan(365)
})

test('ninguna cabecera hace que una lista se sirva a medias y sin su política de seguridad', async () => {
  const res = await Bun.fetch(process.env.E2E_URL + '/brechas/', { headers: { 'X-Parcial': '1' } })
  expect(res.headers.get('content-security-policy')).toContain("default-src 'self'")
  expect(await res.text()).toStartWith('<!DOCTYPE html>')
})

// Una página nueva funciona sin sus reglas en public/_headers y public/_redirects, y nadie nota que faltan.
describe('reglas de las páginas estáticas', () => {
  test('todas se guardan en la caché del navegador', async () => {
    expect(estaticas).toContain('/ataques/')
    for (const ruta of estaticas) {
      const { status, headers } = await pedir(ruta)
      expect([ruta, status, headers.get('cache-control')]).toEqual([
        ruta,
        200,
        'public, max-age=300, stale-while-revalidate=86400',
      ])
    }
  })

  test('sin la barra final llevan para siempre a la dirección buena', async () => {
    for (const ruta of estaticas) {
      const { status, headers } = await pedir(ruta.slice(0, -1))
      expect([ruta, status, headers.get('location')]).toEqual([ruta, 301, ruta])
    }
  })
})
