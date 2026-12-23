import { describe, expect, test } from 'bun:test'
import { assets } from './navegador'

// Con el fetch de Bun: el de happy-dom sigue las redirecciones aunque se le pida que no.
const pedir = (ruta: string) =>
  Bun.fetch(new URL(ruta, process.env.E2E_URL).href, { redirect: 'manual' })

/** Las páginas que se publican como archivo. Las demás las sirve el Worker, con sus propias cabeceras. */
const estaticas = [...new Bun.Glob('**/index.html').scanSync(assets)]
  .map((archivo) => '/' + archivo.slice(0, -'index.html'.length))
  .toSorted()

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
