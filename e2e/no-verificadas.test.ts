import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, spyOn, test } from 'bun:test'
import { origenes, type Lectura } from '../src/data/origenes'
import { versionReglas } from '../src/data/titulares'
import { baseLocal } from './base-local'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

// Casos inventados que solo existen en la base local mientras dura este archivo. Se escriben antes de la primera
// petición, porque el Worker recuerda lo que lee durante unos minutos.
const base = new Database(baseLocal()!)
base.exec('PRAGMA busy_timeout = 5000')
const marca = '/prueba-inventada'
const limpiar = () => base.query("DELETE FROM hallazgos WHERE url LIKE '%' || ?").run(marca)
const insertar = (fila: Record<string, string | number | null>) =>
  base
    .query(`INSERT INTO hallazgos (${Object.keys(fila)}) VALUES (${Object.keys(fila).map(() => '?')})`)
    .run(...Object.values(fila))
const comun = { reglas: versionReglas, visto: '2026-12-21T03:00:00.000Z' }
const enlace = 'https://www.ransomware.live/id' + marca
limpiar()
insertar({
  ...comun,
  url: enlace,
  origen: 'ransomware',
  dia: '2026-12-20',
  titulo: 'Zapatería Inventada',
  grupo: 'Grupoinventado',
  entidades: '',
})
insertar({
  ...comun,
  url: 'https://lahora.gt/nacionales' + marca,
  origen: 'lahora',
  dia: '2019-03-03',
  titulo: 'Conap niega hackeo: <img src=x onerror=alert(1)> (inventado)',
  autor: 'Pérez, A.',
  entidades: '(conap)',
})
insertar({
  ...comun,
  url: 'https://agn.gt/alerta' + marca,
  origen: 'agn',
  dia: '2019-03-03',
  titulo: 'Alertan de hackeo al Conap (inventado)',
  entidades: 'conap',
})
afterAll(() => {
  limpiar()
  base.close()
})

const ancla = 'zapateria-inventada-2026-12-20'
const texto = (elemento: Element) => elemento.textContent!.replace(/\s+/g, ' ').trim()
const aLaVista = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#no-verificadas .row:not([hidden])')].map((fila) =>
    fila.getAttribute('href'),
  )

describe('la página', () => {
  let pagina: Document
  beforeAll(async () => {
    pagina = await delServidor('/no-verificadas/')
  })

  test('cada caso dice que no está verificado, quién lo cuenta y cuándo', () => {
    const caso = $('#' + ancla, pagina)
    expect($('h3', caso).textContent).toBe('Zapatería Inventada')
    expect($('.sello', caso).textContent).toBe('No verificada')
    expect($('time', caso).getAttribute('datetime')).toBe('2026-12-20')
    expect(texto(caso)).toContain(
      'Lo anunció el grupo de atacantes Grupoinventado, según Ransomware.live.',
    )
  })
  test('cita la fuente en formato APA, con el día en que se leyó', () => {
    const cita = $('.sources li', $('#' + ancla, pagina))
    expect(texto(cita)).toStartWith(
      'Ransomware.live. (2026, 20 de diciembre). Zapatería Inventada [Anuncio del grupo Grupoinventado]. ' +
        `Recuperado el 20 de diciembre de 2026 de ${enlace}`,
    )
    expect($('a', cita).getAttribute('href')).toBe(enlace)
  })
  test('avisa si la entidad lo niega, y no dice que lo contó quien publicó el desmentido', () => {
    const conap = $('#conap-2019-03-03', pagina)
    expect(texto(conap)).toContain('Lo publicó la AGN. La entidad lo niega.')
    expect(conap.querySelectorAll('.sources li')).toHaveLength(2)
    expect(texto($('#' + ancla, pagina))).not.toContain('lo niega')
  })
  test('lo que escriben otros no puede meter etiquetas en la página', () => {
    expect($('#conap-2019-03-03 .sources', pagina).innerHTML).toContain('&lt;img src=x')
    expect($('#conap-2019-03-03 .sello', pagina)).not.toBeNull()
    expect(pagina.querySelector('img[onerror]')).toBeNull()
  })
  test('van del más reciente al más antiguo y el recuento es el de la pestaña', () => {
    const dias = [...pagina.querySelectorAll('.ataques > li > small time')].map((t) =>
      t.getAttribute('datetime'),
    )
    expect(dias.length).toBeGreaterThan(1)
    expect(dias).toEqual(dias.toSorted().reverse())
    const actual = $('#vistas [aria-current="true"]', pagina)
    expect(texto(actual)).toBe(`No verificadas ${dias.length}`)
  })
  test('nunca enlaza a los atacantes, y sí a quien recoge sus anuncios', () => {
    const enlaces = [...pagina.querySelectorAll('main a[target="_blank"]')].map((a) =>
      a.getAttribute('href')!,
    )
    expect(enlaces).toContain('https://ransomware.live/')
    const permitidos = origenes.map(({ dominio }) => dominio)
    for (const url of enlaces) {
      const { hostname } = new URL(url)
      expect([url, permitidos.some((d) => hostname === d || hostname.endsWith('.' + d))]).toEqual([
        url,
        true,
      ])
    }
  })
  test('se filtra por el nombre de la entidad y por si es pública o privada', async () => {
    const ids = async (query: string) => {
      const filtrada = await delServidor('/no-verificadas/' + query)
      expect($('meta[name="robots"]', filtrada).getAttribute('content')).toBe('noindex')
      const casos = [...filtrada.querySelectorAll('.ataques > li')].map(({ id }) => id)
      expect(texto($('#vistas [aria-current]', filtrada))).toBe(`No verificadas ${casos.length}`)
      return casos
    }
    expect(await ids('?q=zapateria')).toEqual([ancla])
    expect(await ids('?q=conap&tipo=publicas')).toEqual(['conap-2019-03-03'])
    expect(await ids('?q=conap&tipo=privadas')).toEqual([])
    expect(await ids('?tipo=sin-clasificar&anio=2026')).toContain(ancla)
    expect(await ids('?tipo=publicas')).not.toContain(ancla)
  })
  test('al pasar de una pestaña a la otra se conservan la búsqueda y el tipo', async () => {
    const enlaces = async (ruta: string) =>
      [...(await delServidor(ruta)).querySelectorAll('#vistas a')].map((a) => a.getAttribute('href'))
    const esperados = [
      '/brechas/instituciones-publicas/?q=conap',
      '/no-verificadas/?q=conap&tipo=publicas',
    ]
    expect(await enlaces(esperados[0])).toEqual(esperados)
    expect(await enlaces(esperados[1])).toEqual(esperados)
  })
  test('un DPI no se busca ni llega a la dirección', async () => {
    const buscada = await delServidor('/no-verificadas/?q=1234567890101')
    expect($('#aviso-personal', buscada).hidden).toBe(false)
    expect(buscada.querySelectorAll('.ataques > li')).toHaveLength(0)
    await abrir('/no-verificadas/')
    const ir = spyOn(location, 'assign').mockImplementation(() => {})
    const formulario = $<HTMLFormElement>('#filtrar-casos')
    $<HTMLInputElement>('[name="q"]', formulario).value = '1234567890101'
    formulario.requestSubmit()
    expect(ir).not.toHaveBeenCalled()
    expect($('#aviso-personal').hidden).toBe(false)
    $<HTMLInputElement>('[name="q"]', formulario).value = 'conap'
    const tipo = $<HTMLSelectElement>('[name="tipo"]', formulario)
    tipo.value = 'publicas'
    tipo.dispatchEvent(new Event('change', { bubbles: true }))
    expect(ir).toHaveBeenLastCalledWith('/no-verificadas/?q=conap&tipo=publicas')
    ir.mockRestore()
  })
  test('sin la barra final lleva a la dirección buena', async () => {
    const res = await Bun.fetch(process.env.E2E_URL + '/no-verificadas', { redirect: 'manual' })
    expect([res.status, res.headers.get('location')]).toEqual([301, '/no-verificadas/'])
  })
})

describe('en el registro', () => {
  // Una búsqueda nunca se guarda en la caché, que podría tener la lista de antes de escribir los casos.
  test('una búsqueda sin fichas señala el caso que está sin verificar', async () => {
    const pagina = await delServidor('/brechas/?q=zapateria+inventada')
    expect(texto($('#empty', pagina))).toContain('Debajo hay 1 caso sin verificar')
    expect(aLaVista(pagina)).toEqual(['/no-verificadas/#' + ancla])
    expect(texto($('#vistas a:last-child', pagina))).toBe('No verificadas 1')
    expect($('#no-verificadas a[href="https://www.ransomware.live/"]', pagina)).not.toBeNull()
  })
  test('con un filtro que no se les puede aplicar no se muestran', async () => {
    const pagina = await delServidor('/brechas/riesgo-alto/?q=zapateria+inventada')
    expect(aLaVista(pagina)).toEqual([])
    expect($('#no-verificadas', pagina).hidden).toBe(true)
    expect(texto($('#empty', pagina))).not.toContain('sin verificar')
  })
  test('el buscador del navegador muestra los mismos que el servidor', async () => {
    await abrir('/brechas/?q=zapateria+inventada')
    for (const [q, cuantos] of [
      ['conap hackeo', 0],
      ['conap', 1],
      ['grupoinventado', 1],
    ] as const) {
      escribir($<HTMLInputElement>('#buscar'), q)
      await hasta(() => new URLSearchParams(location.search).get('q') === q)
      expect([q, aLaVista().length]).toEqual([q, cuantos])
      const servidor = await delServidor(location.pathname + location.search)
      expect(aLaVista()).toEqual(aLaVista(servidor))
      expect(texto($('#vistas'))).toBe(texto($('#vistas', servidor)))
      expect(texto($('#empty'))).toBe(texto($('#empty', servidor)))
    }
    $('#borrar').click()
    await hasta(() => !location.search)
    expect(aLaVista()).toHaveLength(
      Math.min(5, document.querySelectorAll('#no-verificadas .row').length),
    )
    await Bun.sleep(100)
  })
})

test('la tarea programada se ejecuta en el Worker y vuelve a clasificar lo antiguo', async () => {
  // Con todo recién leído no pide nada a nadie. Las lecturas de verdad se reponen al terminar.
  const lecturas = base.query<Lectura, []>('SELECT url, leida, intento, error FROM lecturas').all()
  const anotar = base.query(
    'INSERT OR REPLACE INTO lecturas (url, leida, intento, error) VALUES (?, ?, ?, ?)',
  )
  const ahora = new Date().toISOString()
  try {
    for (const { urls, historial = [] } of origenes)
      for (const url of [...urls, ...historial]) anotar.run(url, ahora, ahora, null)
    base.query('UPDATE hallazgos SET entidades = ?, reglas = 0 WHERE url LIKE ?').run('sat', '%' + marca)
    // Va por tandas: si las reglas acaban de cambiar, la base local tiene cientos de titulares antiguos.
    const pendientes = base.query('SELECT 1 FROM hallazgos WHERE reglas < ? LIMIT 1')
    for (let turno = 0; turno < 10 && pendientes.get(versionReglas); turno++) {
      const res = await Bun.fetch(process.env.E2E_URL + '/cdn-cgi/local/scheduled?format=json')
      expect(await res.json()).toMatchObject({ outcome: 'ok' })
    }
    expect(
      base
        .query('SELECT entidades, reglas FROM hallazgos WHERE url LIKE ? ORDER BY origen')
        .all('%' + marca),
    ).toEqual([
      { entidades: 'conap', reglas: versionReglas },
      { entidades: '(conap)', reglas: versionReglas },
      { entidades: '', reglas: versionReglas },
    ])
  } finally {
    base.exec('DELETE FROM lecturas')
    for (const { url, leida, intento, error } of lecturas) anotar.run(url, leida, intento, error)
  }
})
