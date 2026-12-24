// La base de datos local, la misma que lee la vista previa.
import { Database } from 'bun:sqlite'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { raiz } from './navegador'

const carpeta = join(raiz, '.cloudflare/state/v3/d1/miniflare-D1DatabaseObject')
const migraciones = readdirSync(join(raiz, 'migrations'))
const alDia = (archivo: string) => {
  const base = new Database(archivo, { readonly: true })
  try {
    const aplicadas = base.query<{ name: string }, []>('SELECT name FROM d1_migrations').all()
    return migraciones.every((nombre) => aplicadas.some(({ name }) => name === nombre))
  } catch {
    return false
  } finally {
    base.close()
  }
}

/** El archivo con todas las migraciones aplicadas, o undefined si falta ejecutar bun run datos. */
export const baseLocal = () =>
  existsSync(carpeta)
    ? readdirSync(carpeta)
        .filter((archivo) => archivo.endsWith('.sqlite'))
        .map((archivo) => join(carpeta, archivo))
        .find(alDia)
    : undefined
