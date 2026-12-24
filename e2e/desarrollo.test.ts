import { expect, test } from 'bun:test'
import { arrancar } from './arrancar'

// Las demás pruebas usan la web compilada. El complemento de Cloudflare puede impedir que se lea en
// desarrollo un archivo que sí entra en la compilación, y entonces fallan todas las páginas.
test('bun run dev sirve las fichas, las listas, los datos y el servidor MCP', async () => {
  const url = await arrancar('dev')
  const rutas = ['/', '/brechas/', '/no-verificadas/', '/criterios/', '/datos/brechas.json', '/mcp']
  const estados: [string, number][] = []
  for (const ruta of rutas) estados.push([ruta, (await Bun.fetch(url + ruta)).status])
  // El servidor MCP solo admite POST.
  expect(estados).toEqual(rutas.map((ruta) => [ruta, ruta === '/mcp' ? 405 : 200]))
}, 120_000)
