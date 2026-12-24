// Arranca la web en un puerto libre y la para al acabar el archivo de pruebas.
import { afterAll } from 'bun:test'
import { raiz } from './navegador'

/** `preview` sirve la última compilación y `dev`, el código tal como está. Devuelve su dirección. */
export async function arrancar(orden: 'preview' | 'dev') {
  const libre = Bun.serve({ port: 0, fetch: () => new Response() })
  const puerto = String(libre.port)
  libre.stop(true)
  const servidor = Bun.spawn(
    ['node', 'node_modules/astro/bin/astro.mjs', orden, '--ignore-lock', '--port', puerto],
    // En local se usa la clave de prueba de Turnstile; sin esta variable, cada arranque avisa de que falta.
    { cwd: raiz, stdout: 'ignore', env: { ...process.env, TURNSTILE: 'local' } },
  )
  afterAll(() => servidor.kill())
  const url = 'http://localhost:' + puerto
  // Con el fetch de Bun: el de happy-dom anota cada intento fallido. En desarrollo basta con que conteste:
  // si lo hace con un error, lo cuenta mejor la prueba.
  const listo = () =>
    Bun.fetch(url + '/robots.txt').then(
      (r) => r.ok || orden === 'dev',
      () => false,
    )
  // De sobra, por si la máquina está ocupada: se sigue en cuanto responde.
  const limite = Date.now() + 60_000
  while (!(await listo())) {
    if (servidor.exitCode !== null || Date.now() > limite)
      throw new Error(`astro ${orden} no ha arrancado en el puerto ${puerto}`)
    await Bun.sleep(20)
  }
  return url
}
