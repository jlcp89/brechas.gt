import { leer, leerNota, type Hallazgo } from './lectores.ts'
import { siguiente, type Lectura, type Origen, type Tarea } from './origenes.ts'
import { afectadas, versionReglas } from './titulares.ts'

interface Consulta {
  bind(...valores: unknown[]): Consulta
  all<T>(): Promise<{ results: T[] }>
}
/** Lo que se usa de D1. Las pruebas ponen en su lugar una base de datos en memoria. */
export interface Base {
  prepare(sql: string): Consulta
  batch(consultas: Consulta[]): Promise<unknown>
}
export type Pedir = (url: string, opciones?: RequestInit) => Promise<Response>

const maximo = 3_000_000
/** El texto de una dirección, si responde y no es enorme. */
export async function descargar(pedir: Pedir, url: string) {
  const res = await pedir(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; lector-rss/1.0)' },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`Respondió ${res.status}`)
  if (Number(res.headers.get('Content-Length')) > maximo)
    throw new Error('La respuesta es demasiado grande')
  // Muchos canales no dicen cuánto ocupan.
  const texto = await res.text()
  if (texto.length > maximo) throw new Error('La respuesta es demasiado grande')
  return texto
}

// En «/internacional/» y «/deportes/» las siglas son de otros: el SAT de México, el INE de España. En
// «/opinion/» se comenta lo que ya pasó o lo que podría pasar.
const seccionAjena = /\/(?:inter\w*|mundo|deportes|espectaculos|farandula|opinion|columnas?|blogs?)\//
/** Las entidades de una noticia. La de un anuncio la busca `casos.ts`. */
const clasificar = ({ url, dia, titulo, grupo }: Pick<Hallazgo, 'url' | 'dia' | 'titulo' | 'grupo'>) =>
  grupo || seccionAjena.test(url) ? '' : afectadas(titulo, dia).join(',')

const esDe = ({ dominio }: Origen, { url }: Hallazgo) => {
  const { protocol, hostname } = new URL(url)
  return protocol === 'https:' && (hostname === dominio || hostname.endsWith('.' + dominio))
}

const esDia = (dia: string) => {
  const fecha = new Date(dia)
  return !Number.isNaN(+fecha) && fecha.toISOString().startsWith(dia)
}

/**
 * Abre las noticias de las que solo se sabe la dirección. Pocas cada vez: las demás, y las que no respondan,
 * en la próxima lectura.
 */
async function completar(db: Base, pedir: Pedir, hallazgos: Hallazgo[]) {
  const provisionales = hallazgos.filter((h) => h.provisional)
  if (!provisionales.length) return hallazgos
  const { results } = await db
    .prepare('SELECT url FROM hallazgos WHERE url IN (SELECT value FROM json_each(?))')
    .bind(JSON.stringify(provisionales.map(({ url }) => url)))
    .all<{ url: string }>()
  const guardadas = new Set(results.map(({ url }) => url))
  const completos = hallazgos.filter((h) => !h.provisional)
  for (const { url } of provisionales.filter((h) => !guardadas.has(h.url)).slice(0, 5)) {
    const nota = await descargar(pedir, url).then(leerNota, () => undefined)
    if (nota) completos.push({ url, ...nota })
  }
  return completos
}

// Lo aprobado vale para lo que se vio. Si su origen lo cambia, vuelve a esperar una decisión; si no, tampoco lo
// cambian unas reglas nuevas.
const igual = ['dia', 'titulo', 'autor', 'grupo', 'dominio', 'datos']
  .map((columna) => `hallazgos.${columna} IS excluded.${columna}`)
  .join(' AND ')
// Todas las filas van en un solo parámetro: el plan gratuito limita las consultas de cada turno.
const guardar =
  'INSERT INTO hallazgos (url, origen, dia, titulo, autor, grupo, dominio, datos, entidades, reglas, visto) ' +
  "SELECT value ->> 'url', ?2, value ->> 'dia', value ->> 'titulo', value ->> 'autor', value ->> 'grupo', " +
  "value ->> 'dominio', value ->> 'datos', value ->> 'entidades', ?3, ?4 FROM json_each(?1) WHERE true " +
  'ON CONFLICT (url) DO UPDATE SET dia = excluded.dia, ' +
  'titulo = excluded.titulo, autor = excluded.autor, grupo = excluded.grupo, dominio = excluded.dominio, ' +
  'datos = excluded.datos, ' +
  `entidades = iif(decision IS NOT NULL AND ${igual}, entidades, excluded.entidades), ` +
  `decision = iif(${igual}, decision, NULL), decidido = iif(${igual}, decidido, NULL), ` +
  'reglas = excluded.reglas, visto = excluded.visto'
// Un anuncio que desaparece de su origen se retira, porque a veces los quitan por falsos. Si faltan la mitad de
// golpe, es más probable un fallo del origen. Las noticias se quedan: los canales solo dan las últimas.
const retirar =
  'DELETE FROM hallazgos WHERE origen = ?1 AND grupo IS NOT NULL AND visto < ?2 AND ' +
  '(SELECT 2 * sum(visto = ?2) > count(*) FROM hallazgos WHERE origen = ?1)'
const anotar =
  'INSERT INTO lecturas (url, leida, intento, error) VALUES (?, ?, ?, ?) ON CONFLICT (url) DO UPDATE ' +
  'SET leida = coalesce(excluded.leida, leida), intento = excluded.intento, error = excluded.error'

/** Una noticia suelta. Si ya no está, es un fallo del origen: lo guardado se conserva. */
function leerSuelta(url: string, html: string): Hallazgo[] {
  const nota = leerNota(html)
  if (!nota) throw new Error('La noticia no tiene título o fecha')
  return [{ url, ...nota }]
}

async function leerTarea(db: Base, pedir: Pedir, { origen, url }: Tarea, momento: string) {
  const texto = await descargar(pedir, url)
  const leidos = origen.sueltas ? leerSuelta(url, texto) : leer(texto)
  const propios = leidos.filter((h) => esDe(origen, h))
  const completos = await completar(db, pedir, propios)
  const filas = completos
    .filter(({ titulo, dia }) => titulo && esDia(dia))
    .map((h) => ({ ...h, entidades: clasificar(h) }))
  await db.batch([
    db.prepare(guardar).bind(JSON.stringify(filas), origen.id, versionReglas, momento),
    db.prepare(retirar).bind(origen.id, momento),
    db.prepare(anotar).bind(url, momento, momento, null),
  ])
}

/** Vuelve a clasificar lo guardado con unas reglas anteriores, por tandas. Lo ya decidido se queda como estaba. */
async function reclasificar(db: Base) {
  const { results } = await db
    .prepare('SELECT url, dia, titulo, grupo FROM hallazgos WHERE reglas < ? LIMIT 40')
    .bind(versionReglas)
    .all<Hallazgo>()
  if (!results.length) return
  const filas = results.map((fila) => ({ url: fila.url, entidades: clasificar(fila) }))
  const cambiar =
    "UPDATE hallazgos SET entidades = iif(decision IS NULL, fila.value ->> 'entidades', entidades), reglas = ?2 " +
    "FROM json_each(?1) AS fila WHERE url = fila.value ->> 'url'"
  await db.batch([db.prepare(cambiar).bind(JSON.stringify(filas), versionReglas)])
}

/**
 * Un turno de la recogida: lee la dirección a la que le toca, si hay alguna, y guarda lo que habla de un
 * ataque. Lo llama la tarea programada del Worker. Si falla, lo anota y conserva lo que ya había.
 */
export async function recoger(db: Base, pedir: Pedir, ahora: Date) {
  const { results: lecturas } = await db.prepare('SELECT * FROM lecturas').all<Lectura>()
  const tarea = siguiente(lecturas, ahora)
  if (!tarea) return reclasificar(db)
  const momento = ahora.toISOString()
  const fallo = (motivo: string) =>
    db.batch([db.prepare(anotar).bind(tarea.url, null, momento, motivo.slice(0, 200))])
  // Se anota antes de empezar: si el Worker se queda sin tiempo, el siguiente turno sigue con otra dirección.
  await fallo('No terminó')
  try {
    await leerTarea(db, pedir, tarea, momento)
  } catch (error) {
    await fallo(error instanceof Error ? error.message : String(error))
  }
}
