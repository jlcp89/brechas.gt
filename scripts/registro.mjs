import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

const consultas = [
  'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY b.fecha DESC, b.rowid DESC',
  'SELECT id, nombre, sector, publica, participacion_publica, privacidad FROM empresas ORDER BY id',
  'SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden',
]

/** Aplica en memoria las migraciones, en orden, y devuelve el registro que resulta de ellas. */
export function leerRegistro() {
  const db = new DatabaseSync(':memory:')
  try {
    for (const archivo of readdirSync('migrations')
      .filter((nombre) => nombre.endsWith('.sql'))
      .sort())
      db.exec(readFileSync('migrations/' + archivo, 'utf8'))
    const [brechas, empresas, fuentes] = consultas.map((sql) => db.prepare(sql).all())
    return { brechas, empresas, fuentes, historial: Map.groupBy(brechas, (b) => b.empresa) }
  } finally {
    db.close()
  }
}
