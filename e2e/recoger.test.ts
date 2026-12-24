import { beforeEach, describe, expect, test } from 'bun:test'
import { callado, origenes, siguiente, ultimaLectura, type Lectura } from '../src/data/origenes'
import { recoger, type Pedir } from '../src/data/recoger'
import { versionReglas } from '../src/data/titulares'
import { enMemoria } from './memoria'

const inicio = new Date('2026-03-10T12:00:00Z')
const tras = (horas: number) => new Date(+inicio + horas * 3_600_000)
const [anuncios] = origenes.find(({ id }) => id === 'ransomware')!.urls
const regulares = origenes.flatMap(({ urls }) => urls)
const historial = origenes.flatMap(({ historial = [] }) => historial)

/** Todo leído a la hora de inicio, salvo lo que se cambie. */
const leidas = (cambios: Record<string, Partial<Lectura> | null> = {}) =>
  [...regulares, ...historial].flatMap((url): Lectura[] => {
    const momento = inicio.toISOString()
    const cambio = cambios[url]
    return cambio === null ? [] : [{ url, leida: momento, intento: momento, error: null, ...cambio }]
  })

describe('a qué dirección le toca', () => {
  test('la primera vez se leen todas, y el historial al final', () => {
    const lecturas: Lectura[] = []
    const orden: string[] = []
    for (let i = 0; i < 100; i++) {
      const ahora = new Date(+inicio + i * 300_000)
      const tarea = siguiente(lecturas, ahora)
      if (!tarea) break
      orden.push(tarea.url)
      const momento = ahora.toISOString()
      lecturas.push({ url: tarea.url, leida: momento, intento: momento, error: null })
    }
    expect(orden).toEqual([...regulares, ...historial])
  })
  test('con todo al día no toca ninguna', () => {
    expect(siguiente(leidas(), tras(1))).toBeUndefined()
  })
  test('después, la que más se ha retrasado', () => {
    const lecturas = leidas({ [regulares[1]]: { leida: tras(-20).toISOString() } })
    expect(siguiente(lecturas, tras(1))?.url).toBe(regulares[1])
  })
  test('la que falla espera una hora y no frena a las demás', () => {
    const fallida = { leida: null, intento: tras(1).toISOString(), error: 'Respondió 500' }
    const lecturas = leidas({ [anuncios]: fallida })
    expect(siguiente(lecturas, tras(1.5))).toBeUndefined()
    expect(siguiente(lecturas, tras(2))?.url).toBe(anuncios)
  })
  test('el historial no se repite', () => {
    expect(historial).not.toContain(siguiente(leidas(), tras(500))!.url)
  })
  test('la página dice cuándo se leyó cada origen por última vez', () => {
    const [origen] = origenes
    expect(ultimaLectura(origen, leidas())).toBe(inicio.toISOString())
    expect(ultimaLectura(origen, leidas({ [anuncios]: { leida: null } }))).toBeUndefined()
  })
})

describe('un turno', () => {
  let { sqlite, db } = enMemoria()
  beforeEach(() => {
    ;({ sqlite, db } = enMemoria())
  })
  const pagina =
    (cuerpo: string, status = 200): Pedir =>
    async () =>
      new Response(cuerpo, { status })
  const anuncio = (nombre: string) => ({
    post_title: nombre,
    group_name: 'grupoinventado',
    discovered: '2026-03-04 15:00:00+00:00',
    country: 'GT',
    website: '',
    description: 'Una empresa de Guatemala',
  })
  const conAnuncios = (...nombres: string[]) => pagina(JSON.stringify(nombres.map((n) => anuncio(n))))
  const hallazgos = () =>
    sqlite
      .query<Record<string, string>, []>('SELECT * FROM hallazgos ORDER BY titulo')
      .all()
      .map(({ titulo }) => titulo)
  const lecturas = () => sqlite.query<Lectura, []>('SELECT * FROM lecturas').all()
  /** Deja todo leído menos una dirección, para que sea la que toca. */
  const soloFalta = (url: string) => {
    for (const lectura of leidas({ [url]: null }))
      sqlite
        .query('INSERT INTO lecturas VALUES (?, ?, ?, ?)')
        .run(lectura.url, lectura.leida, lectura.intento, lectura.error)
  }

  test('lee una dirección, guarda lo que encuentra y anota cuándo', async () => {
    await recoger(db, conAnuncios('Uno', 'Dos'), inicio)
    expect(hallazgos()).toEqual(['Dos', 'Uno'])
    const momento = inicio.toISOString()
    expect(lecturas()).toEqual([{ url: anuncios, leida: momento, intento: momento, error: null }])
  })
  test('de un anuncio guarda qué clases de datos enumera, y las cambia si cambia el anuncio', async () => {
    const con = (description: string) =>
      pagina(JSON.stringify([{ ...anuncio('Uno de Guatemala'), description }]))
    const guardado = () => sqlite.query('SELECT datos FROM hallazgos').all()
    await recoger(db, con('Leaked data: passports, contacts'), inicio)
    expect(guardado()).toEqual([{ datos: 'pasaportes,contacto' }])
    sqlite.exec('DELETE FROM lecturas')
    await recoger(db, con('Vende pasaportes'), tras(7))
    expect(guardado()).toEqual([{ datos: '' }])
  })
  test('el intento se anota antes de pedir nada, por si el Worker se queda sin tiempo', async () => {
    let anotado: Lectura[] = []
    const pedir: Pedir = async () => {
      anotado = lecturas()
      return new Response('[]')
    }
    await recoger(db, pedir, inicio)
    expect(anotado).toMatchObject([{ url: anuncios, leida: null, error: 'No terminó' }])
  })
  test('si el origen falla, conserva lo que había y sigue con otro', async () => {
    await recoger(db, conAnuncios('Uno'), inicio)
    sqlite.exec('DELETE FROM lecturas')
    await recoger(db, pagina('', 503), tras(7))
    expect(hallazgos()).toEqual(['Uno'])
    expect(lecturas()[0]).toMatchObject({ url: anuncios, error: 'Respondió 503' })
    expect(siguiente(lecturas(), tras(7.1))!.url).not.toBe(anuncios)
  })
  test('una página de error con código 200 también cuenta como fallo', async () => {
    await recoger(db, pagina('<html>Comprobando tu navegador</html>'), inicio)
    expect(lecturas()[0].error).toContain('formato')
  })
  test('una respuesta enorme se descarta aunque no diga cuánto ocupa', async () => {
    await recoger(db, pagina(' '.repeat(3_000_001)), inicio)
    expect(hallazgos()).toEqual([])
    expect(lecturas()[0].error).toBe('La respuesta es demasiado grande')
  })
  test('el anuncio que desaparece de su origen se retira', async () => {
    await recoger(db, conAnuncios('Uno', 'Dos', 'Tres'), inicio)
    await recoger(db, conAnuncios('Uno', 'Tres'), tras(6))
    // En el segundo turno tocaba otra dirección: se adelanta el reloj de los anuncios.
    sqlite.exec('DELETE FROM lecturas')
    await recoger(db, conAnuncios('Uno', 'Tres'), tras(12))
    expect(hallazgos()).toEqual(['Tres', 'Uno'])
  })
  test('si desaparecen la mitad de golpe, lo más probable es que falle el origen y no se retira nada', async () => {
    await recoger(db, conAnuncios('Uno', 'Dos', 'Tres', 'Cuatro'), inicio)
    sqlite.exec('DELETE FROM lecturas')
    await recoger(db, conAnuncios('Uno', 'Dos'), tras(6))
    expect(hallazgos()).toHaveLength(4)
    sqlite.exec('DELETE FROM lecturas')
    await recoger(db, pagina('[]'), tras(12))
    expect(hallazgos()).toHaveLength(4)
  })

  const deLaHora = 'https://lahora.gt/tag/ciberataque/feed/'
  const nota = (titulo: string, enlace: string) =>
    `<item><title>${titulo}</title><link>${enlace}</link><pubDate>Tue, 03 Mar 2026 15:00:00 +0000</pubDate></item>`
  test('solo guarda noticias del propio medio y con una fecha que exista', async () => {
    soloFalta(deLaHora)
    const canal =
      '<rss version="2.0">' +
      nota('Hackeo a la SAT', 'https://lahora.gt/nota-1/') +
      nota('Hackeo al Renap', 'https://otro-sitio.com/nota-2/') +
      nota('Hackeo al INE', 'https://lahora.gt.otro-sitio.com/nota-3/') +
      nota('Hackeo al IGSS', 'http://lahora.gt/nota-4/') +
      nota('Hackeo a la PGN', 'https://lahora.gt/2026/13/45/nota-5/') +
      '</rss>'
    await recoger(db, pagina(canal), inicio)
    expect(hallazgos()).toEqual(['Hackeo a la SAT'])
  })
  test('en las secciones de otros países, las siglas no son de aquí', async () => {
    soloFalta(deLaHora)
    const canal =
      '<rss version="2.0">' +
      nota('Hackeo a la SAT', 'https://lahora.gt/internacional/nota/') +
      nota('Hackeo al INE', 'https://lahora.gt/nacionales/nota/') +
      '</rss>'
    await recoger(db, pagina(canal), inicio)
    expect(sqlite.query('SELECT titulo, entidades FROM hallazgos ORDER BY titulo').all()).toEqual([
      { titulo: 'Hackeo a la SAT', entidades: '' },
      { titulo: 'Hackeo al INE', entidades: 'ine' },
    ])
  })

  const mapa = 'https://agn.gt/sitemap.xml'
  test('si el mapa solo da direcciones, abre hasta cinco noticias nuevas y salta las que fallan', async () => {
    soloFalta(mapa)
    const direccion = (n: number) => `https://agn.gt/ciberataque-numero-${n}/`
    const urls = Array.from({ length: 8 }, (_, i) => direccion(i + 1))
    const pedidas: string[] = []
    const pedir: Pedir = async (url) => {
      pedidas.push(url)
      if (url === mapa)
        return new Response(
          `<urlset xmlns="x">${urls.map((u) => `<url><loc>${u}</loc><lastmod>2026-03-04</lastmod></url>`).join('')}</urlset>`,
        )
      if (url === direccion(2)) return new Response('', { status: 404 })
      return new Response(`<h1>Ciberataque ${url.at(-2)}</h1><time datetime="2026-03-03">`)
    }
    await recoger(db, pedir, inicio)
    expect(pedidas).toHaveLength(6)
    expect(hallazgos()).toEqual(['Ciberataque 1', 'Ciberataque 3', 'Ciberataque 4', 'Ciberataque 5'])
    pedidas.length = 0
    sqlite.query('DELETE FROM lecturas WHERE url = ?').run(mapa)
    await recoger(db, pedir, tras(12))
    expect(pedidas).toEqual([mapa, ...[2, 6, 7, 8].map(direccion)])
  })

  test('un artículo de Vector Crítico entra con su título y su día, no con los del mapa', async () => {
    const [suMapa] = origenes.find(({ id }) => id === 'vectorcritico')!.urls
    soloFalta(suMapa)
    const pedir: Pedir = async (url) =>
      new Response(
        url === suMapa
          ? '<urlset xmlns="x"><url><loc>https://vectorcritico.com/roban-bases-de-datos-a-la-digecam/</loc>' +
              '<lastmod>2026-04-20T21:54:03.000Z</lastmod></url></urlset>'
          : '<h1 class="is-title">Roban bases de datos a la DIGECAM</h1><time datetime="2026-04-10">',
      )
    await recoger(db, pedir, inicio)
    expect(sqlite.query('SELECT origen, dia, titulo, entidades FROM hallazgos').all()).toEqual([
      {
        origen: 'vectorcritico',
        dia: '2026-04-10',
        titulo: 'Roban bases de datos a la DIGECAM',
        entidades: 'digecam',
      },
    ])
  })

  test('una noticia suelta entra con su título y su día; si deja de estar, se conserva', async () => {
    const [suelta] = origenes.find(({ sueltas }) => sueltas)!.urls
    soloFalta(suelta)
    const html =
      '<h1><span>Posible filtración de datos de Cemaco</span>: 20.500 pedidos</h1><time dateTime="2026-03-09T11:28">'
    await recoger(db, pagina(html), inicio)
    const guardado = () => sqlite.query('SELECT url, dia, titulo, entidades FROM hallazgos').all()
    const noticia = {
      url: suelta,
      dia: '2026-03-09',
      titulo: 'Posible filtración de datos de Cemaco: 20.500 pedidos',
      entidades: 'cemaco',
    }
    expect(guardado()).toEqual([noticia])
    sqlite.query('DELETE FROM lecturas WHERE url = ?').run(suelta)
    await recoger(db, pagina('<html>Ya no está</html>'), tras(1))
    expect(guardado()).toEqual([noticia])
    expect(lecturas().find(({ url }) => url === suelta)!.error).toContain('título')
  })

  test('con todo al día, vuelve a clasificar lo que se guardó con otras reglas', async () => {
    soloFalta('ninguna')
    const guardar = sqlite.query(
      'INSERT INTO hallazgos (url, origen, dia, titulo, entidades, reglas, visto) ' +
        "VALUES (?, 'lahora', '2026-03-03', ?, 'usac', ?, '')",
    )
    guardar.run('https://lahora.gt/a/', 'Hackeo a la SAT', versionReglas - 1)
    guardar.run('https://lahora.gt/b/', 'Hackeo al Renap', versionReglas)
    await recoger(db, pagina('no se pide nada', 500), tras(1))
    expect(sqlite.query('SELECT entidades, reglas FROM hallazgos ORDER BY url').all()).toEqual([
      { entidades: 'sat', reglas: versionReglas },
      { entidades: 'usac', reglas: versionReglas },
    ])
  })
})

test('cada dirección es del dominio de su origen y no se repite', () => {
  const todas = [...regulares, ...historial]
  expect(new Set(todas).size).toBe(todas.length)
  for (const { dominio, urls, historial = [] } of origenes)
    for (const url of [...urls, ...historial]) {
      expect(url).toStartWith('https://')
      expect(new URL(url).hostname).toEndWith(dominio)
    }
})

test('una fuente que lleva más de tres días sin responder se señala', () => {
  expect(callado('2026-01-01T00:00:00.000Z', new Date('2026-01-03T00:00:00Z'))).toBe(false)
  expect(callado('2026-01-01T00:00:00.000Z', new Date('2026-01-05T00:00:00Z'))).toBe(true)
})
