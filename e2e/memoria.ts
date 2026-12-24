// Una base de datos en memoria con las migraciones de verdad y la forma de D1, para probar el recolector.
import { Database, type SQLQueryBindings } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Base } from '../src/data/recoger'
import { raiz } from './navegador'

export function enMemoria() {
  const sqlite = new Database(':memory:')
  const carpeta = join(raiz, 'migrations')
  for (const archivo of readdirSync(carpeta).sort())
    sqlite.exec(readFileSync(join(carpeta, archivo), 'utf8'))
  const consulta = (sql: string, valores: SQLQueryBindings[] = []) => ({
    bind: (...otros: unknown[]) => consulta(sql, otros as SQLQueryBindings[]),
    all: async <T>() => ({ results: sqlite.query(sql).all(...valores) as T[] }),
  })
  const db: Base = {
    prepare: consulta,
    // Como en D1: si una falla, no se aplica ninguna.
    batch: async (consultas) => {
      sqlite.exec('BEGIN')
      try {
        for (const una of consultas) await una.all()
        sqlite.exec('COMMIT')
      } catch (error) {
        sqlite.exec('ROLLBACK')
        throw error
      }
    },
  }
  return { sqlite, db }
}
