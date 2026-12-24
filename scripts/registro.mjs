import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { slug } from '../src/data/registro.ts'

const consultas = {
  brechas:
    'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY b.fecha DESC, b.rowid DESC',
  // Con todas las columnas que haya: las primeras migraciones aún no tienen las de la referencia.
  fuentes: 'SELECT * FROM fuentes ORDER BY empresa, fecha, orden',
  empresas:
    'SELECT id, nombre, sigla, sector, publica, participacion_publica, privacidad FROM empresas ORDER BY id',
  cambios: 'SELECT empresa, fecha, dia, motivo FROM cambios ORDER BY empresa, fecha, dia DESC',
}
const leer = (db, tabla) => db.prepare(consultas[tabla]).all()

/**
 * Lo que alguien puede haber leído o citado de una ficha: todo menos los días de revisión. De las fuentes
 * cuenta cuáles son, no cómo se escribe su referencia.
 */
const contenido = ({ revision: _, revisar, ...ficha }, fuentes = []) =>
  JSON.stringify([ficha, !!revisar, fuentes.map((f) => f.url)])

/**
 * Aplica en memoria las migraciones, en orden, y devuelve el registro que resulta de ellas. Por el camino
 * anota qué día se publicó cada ficha, cuáles cambiaron después y cuáles se quedaron sin su dirección.
 */
export function leerRegistro() {
  const db = new DatabaseSync(':memory:')
  try {
    const altas = new Map()
    const corregidas = []
    let anteriores = new Map()
    let previas = []
    const archivos = readdirSync('migrations').filter((nombre) => nombre.endsWith('.sql'))
    for (const archivo of archivos.sort()) {
      db.exec(readFileSync('migrations/' + archivo, 'utf8'))
      const brechas = leer(db, 'brechas')
      const citadas = Map.groupBy(leer(db, 'fuentes'), slug)
      const actuales = new Map(brechas.map((b) => [slug(b), contenido(b, citadas.get(slug(b)))]))
      // Una ficha que cambia de fecha es la misma con otra dirección: lleva detrás sus cambios anteriores.
      const urls = (b) => String((citadas.get(slug(b)) ?? []).map(({ url }) => url))
      const nuevas = brechas.filter((b) => !altas.has(slug(b)))
      for (const vieja of previas.filter((b) => !actuales.has(slug(b)))) {
        const nueva = nuevas.find((b) => b.empresa === vieja.empresa && urls(b) === vieja.urls)
        if (!nueva) continue
        const [antes, ahora] = [slug(vieja), slug(nueva)]
        for (const correccion of corregidas) if (correccion.ficha === antes) correccion.ficha = ahora
        altas.set(ahora, altas.get(antes))
        anteriores.set(ahora, anteriores.get(antes))
      }
      previas = brechas.map((b) => ({ empresa: b.empresa, fecha: b.fecha, urls: urls(b) }))
      for (const b of brechas) {
        const ficha = slug(b)
        if (!altas.has(ficha)) altas.set(ficha, b.revision)
        else if (anteriores.get(ficha) !== actuales.get(ficha))
          corregidas.push({ ficha, fecha: b.revision, archivo })
      }
      anteriores = actuales
    }
    const brechas = leer(db, 'brechas')
    const movidas = [...altas.keys()].filter((ficha) => !anteriores.has(ficha))
    const historial = Map.groupBy(brechas, (b) => b.empresa)
    return {
      brechas,
      empresas: leer(db, 'empresas'),
      fuentes: leer(db, 'fuentes'),
      cambios: leer(db, 'cambios'),
      historial,
      altas,
      corregidas,
      movidas,
    }
  } finally {
    db.close()
  }
}
