// Enseña lo recogido que espera una decisión y guarda la que toma una persona. Sin --remoto, en la base local.
import { globSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { parseArgs } from 'node:util'
import { quienLoDice, retirados } from '../src/data/casos.ts'
import { confirmados } from '../src/data/comprobados.ts'
import { nombrarDatos } from '../src/data/datos-casos.ts'
import { diaLocal } from '../src/data/lectores.ts'
import { descargar } from '../src/data/recoger.ts'
import { ejecutarCf } from './cf.mjs'
import { config } from './config.mjs'
import { leerRegistro } from './registro.mjs'
import { corregir, elegir, elegirLeidas, leerNoticias, revisar, sqlNotas } from './revision.mjs'

const lista = { type: 'string', multiple: true, default: [] }
const { values: opciones } = parseArgs({
  options: {
    remoto: { type: 'boolean', default: false },
    publicados: { type: 'boolean', default: false },
    repasar: { type: 'boolean', default: false },
    datos: lista,
    aprobar: lista,
    rechazar: lista,
    retirar: lista,
  },
})

/** `cf` no consulta la base local: se abre su archivo. */
function enLocal(sql) {
  for (const archivo of globSync('.cloudflare/state/**/*.sqlite')) {
    const db = new DatabaseSync(archivo)
    try {
      if (db.prepare("SELECT 1 FROM sqlite_schema WHERE name = 'hallazgos'").get())
        return db.prepare(sql).all()
    } finally {
      db.close()
    }
  }
  throw new Error('No hay base local: ejecuta `bun run datos`')
}
function consultar(sql) {
  if (!opciones.remoto) return enLocal(sql)
  const argumentos = ['d1', 'query', config.baseDatos, '--sql=' + sql]
  const salida = ejecutarCf(argumentos, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
  return JSON.parse(salida)[0].results
}
const leer = async (conNoticias) => {
  const fichas = leerRegistro().brechas.map(({ empresa, fecha }) => ({ entidad: empresa, fecha }))
  const filas = consultar(
    'SELECT rowid AS fila, url, origen, dia, titulo, autor, grupo, dominio, entidades, datos, visto, decision, ' +
      '(SELECT json_group_object(entidad, datos) FROM notas WHERE notas.url = hallazgos.url) AS notas ' +
      "FROM hallazgos WHERE entidades <> '' OR grupo IS NOT NULL",
  )
  for (const fila of filas) fila.repasa = conNoticias && opciones.repasar && !fila.grupo
  if (conNoticias) await leerNoticias(filas, (url) => descargar(fetch, url))
  return revisar(filas, [...fichas, ...confirmados, ...retirados])
}
/** Los titulares son texto de desconocidos: se muestran sin signos de control. */
const limpio = (texto) => String(texto).replace(/\p{C}/gu, ' ')
const corta = (frase) => limpio(frase.length > 420 ? frase.slice(0, 420) + '…' : frase)

const casos = await leer(!opciones.publicados)
/** Por el número de fila: ningún texto de fuera entra en la consulta. */
function decidir(filas, decision, solo) {
  if (!filas.length) return
  const numeros = [...new Set(filas.map(({ fila }) => Number(fila)))]
  consultar(
    `UPDATE hallazgos SET decision = '${decision}', decidido = '${diaLocal(new Date())}' ` +
      `WHERE rowid IN (${numeros}) AND decision ${solo}`,
  )
}
// Se comprueba todo antes de escribir nada.
const aprobadas = elegirLeidas(casos, opciones.aprobar)
corregir(casos, opciones.datos, opciones.aprobar)
const rechazadas = elegir(casos, opciones.rechazar)
if (aprobadas.some((fila) => rechazadas.includes(fila)))
  throw new Error('Una misma noticia está en un caso que se aprueba y en otro que se rechaza')
const retiradas = opciones.retirar.flatMap((id) => {
  const publicado = casos.find(({ caso, publicadas }) => caso.id === id && publicadas.length)
  if (!publicado) throw new Error(`«${id}» no está publicado`)
  return publicado.publicadas
})
// Antes que la decisión: si algo falla en medio, no queda nada publicado sin sus datos.
const notas = sqlNotas(aprobadas, diaLocal(new Date()))
if (notas) consultar(notas)
decidir(aprobadas, 'si', 'IS NULL')
decidir(rechazadas, 'no', 'IS NULL')
decidir(retiradas, 'no', "= 'si'")

const cambia = aprobadas.length + rechazadas.length + retiradas.length > 0
if (cambia)
  console.log(
    `Fuentes aprobadas: ${aprobadas.length}. Rechazadas: ${rechazadas.length}. Retiradas: ${retiradas.length}.\n`,
  )
// Lo que queda por decidir se enseña con lo que dicen sus noticias; lo ya guardado no hace falta volver a leerlo.
const ahora = cambia ? await leer(!opciones.publicados && !opciones.repasar) : casos
const visibles = ahora.filter(({ nuevas, publicadas }) =>
  opciones.publicados ? publicadas.length : nuevas.length,
)
console.log(
  `${opciones.publicados ? 'Casos publicados' : 'Casos por decidir'} (${opciones.remoto ? 'producción' : 'local'}): ${visibles.length}`,
)
for (const { caso, nuevas, publicadas, codigo, tambien } of visibles) {
  const estado = publicadas.length ? `ya publicado con ${publicadas.length} fuentes` : 'nuevo'
  console.log(`\n${caso.id}${nuevas.length ? ':' + codigo : ''}  (${estado})`)
  console.log(`  ${limpio(caso.nombre)} · ${caso.tipo} · riesgo ${caso.riesgo ?? 'sin estimar'}`)
  console.log(`  ${limpio(quienLoDice(caso))}. ${caso.respuesta ?? ''}`)
  if (caso.datos.length) console.log(`  Datos: ${nombrarDatos(caso.datos)}`)
  for (const f of opciones.publicados ? publicadas : nuevas)
    console.log(`  - ${f.dia} ${f.origen}: ${limpio(f.titulo)}\n    ${limpio(f.url)}`)
  const deCaso = opciones.publicados ? [] : nuevas
  for (const { origen, fallo, lecturas = [] } of deCaso) {
    if (fallo) console.log(`  ✗ ${origen}: no se pudo leer (${fallo}). No se puede aprobar todavía`)
    for (const { propuestos, dudosos } of lecturas.filter((l) => l.entidad === caso.entidad)) {
      for (const { dato, frase } of propuestos) console.log(`  + ${dato} (${origen}): ${corta(frase)}`)
      for (const { dato, frase } of dudosos)
        console.log(`  ? ${dato} (${origen}, dudoso): ${corta(frase)}`)
      if (!propuestos.length) console.log(`  · ${origen}: leída entera, no propone ningún dato`)
    }
  }
  if (tambien.length) console.log(`  La misma decisión vale para sus noticias en: ${tambien.join(', ')}`)
}
