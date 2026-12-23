// Arranca la vista previa de la compilación, que sirve las páginas, los datos y la API local.
import { Database } from 'bun:sqlite'
import { afterAll } from 'bun:test'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { assets, raiz } from './navegador'

if (!existsSync(assets)) throw new Error('No hay compilación: ejecuta antes bun run build')

// Con la base de datos local atrasada, las listas y las fichas no coinciden y nada dice por qué.
const carpeta = join(raiz, '.cloudflare/state/v3/d1/miniflare-D1DatabaseObject')
const migraciones = readdirSync(join(raiz, 'migrations'))
const alDia = (archivo: string) => {
  const base = new Database(join(carpeta, archivo), { readonly: true })
  try {
    const aplicadas = base.query<{ name: string }, []>('SELECT name FROM d1_migrations').all()
    return migraciones.every((nombre) => aplicadas.some(({ name }) => name === nombre))
  } catch {
    return false
  } finally {
    base.close()
  }
}
const bases = existsSync(carpeta) ? readdirSync(carpeta).filter((f) => f.endsWith('.sqlite')) : []
if (!bases.some(alDia))
  throw new Error('La base de datos local no está al día: ejecuta antes bun run datos')

const libre = Bun.serve({ port: 0, fetch: () => new Response() })
const puerto = String(libre.port)
libre.stop(true)
const servidor = Bun.spawn(
  ['node', 'node_modules/astro/bin/astro.mjs', 'preview', '--ignore-lock', '--port', puerto],
  // En local se usa la clave de prueba de Turnstile; sin esta variable, cada arranque avisa de que falta.
  { cwd: raiz, stdout: 'ignore', env: { ...process.env, TURNSTILE: 'local' } },
)
afterAll(() => servidor.kill())

process.env.E2E_URL = 'http://localhost:' + puerto
// Con el fetch de Bun: el de happy-dom anota cada intento fallido.
const listo = () =>
  Bun.fetch(process.env.E2E_URL + '/robots.txt').then(
    (r) => r.ok,
    () => false,
  )
// De sobra, por si la máquina está ocupada: se sigue en cuanto responde.
const limite = Date.now() + 60_000
while (!(await listo())) {
  if (servidor.exitCode !== null || Date.now() > limite)
    throw new Error('La vista previa no ha arrancado en el puerto ' + puerto)
  await Bun.sleep(20)
}
