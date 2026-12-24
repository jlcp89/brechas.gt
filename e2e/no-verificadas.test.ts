import { afterAll, beforeAll, describe, expect, spyOn, test } from 'bun:test'
import { clases, riesgoPor, type DatoCaso } from '../src/data/datos-casos'
import { origenes, type Lectura } from '../src/data/origenes'
import { riesgos } from '../src/data/registro'
import { versionReglas } from '../src/data/titulares'
import { conap, enlaceZapateria, inventarCasos, marca, zapateria } from './casos-inventados'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const base = inventarCasos()
const texto = (elemento: Element) => elemento.textContent!.replace(/\s+/g, ' ').trim()
const aLaVista = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#brechas .row')].map(({ id }) => id)
const pedir = (ruta: string) => Bun.fetch(process.env.E2E_URL + ruta, { redirect: 'manual' })
// Lo que hay por recoger mientras se escribe la última búsqueda, que espera 80 ms.
afterAll(() => Bun.sleep(100))

describe('la lista', () => {
  let pagina: Document
  beforeAll(async () => {
    pagina = await delServidor('/no-verificadas/')
  })

  test('cada fila dice qué datos serían, su riesgo, quién lo cuenta y cuándo, y lleva a su página', () => {
    const fila = $('#' + zapateria, pagina)
    expect(texto($('.nombre', fila))).toBe('Zapatería Inventada No verificada')
    expect(texto($('.risk', fila))).toBe('Riesgo Muy alto si fuera cierta')
    expect($('time', fila).getAttribute('datetime')).toBe('2026-12-20')
    expect(texto($('.data', fila))).toBe(
      'Datos de salud, personales y otros Según el grupo Grupoinventado (Ransomware.live)',
    )
    expect(fila.getAttribute('href')).toBe(`/no-verificadas/${zapateria}/`)
  })
  test('si nadie dice qué datos son, la fila lo dice y no pone un riesgo', () => {
    const fila = $('#' + conap, pagina)
    expect(texto($('.data', fila))).toBe('Sin detallar Según la AGN. La entidad lo niega')
    expect(texto($('.risk', fila))).toBe('Riesgo Sin estimar')
    expect($('.risk', fila).className).toBe('risk sin-estimar')
    expect(fila.dataset.riesgo).toBeUndefined()
  })
  test('el cuadro del riesgo explica que es el que tendría si fuera cierta', () => {
    const boton = $('#brechas .ayuda', pagina)
    const cuadro = $('#' + boton.getAttribute('popovertarget'), pagina)
    expect(texto(cuadro)).toStartWith('Es el que tendría la brecha si fuera cierta.')
    expect($('a', cuadro).getAttribute('href')).toBe('/criterios/#no-verificadas')
    // Solo los niveles que puede dar el programa.
    const datos = Object.keys(clases) as DatoCaso[]
    const posibles = riesgos.filter((nivel) => datos.some((dato) => riesgoPor([dato]) === nivel))
    expect([...cuadro.querySelectorAll('li strong')].map(texto)).toEqual(
      [...posibles, 'Sin estimar'].map((nivel) => nivel + '.'),
    )
  })
  test('avisa antes de la lista de que estar en ella no prueba nada', () => {
    const aviso = $('.advertencia', pagina)
    expect(texto(aviso)).toStartWith('Estar aquí no prueba que haya habido un ataque.')
    const orden = aviso.compareDocumentPosition($('#brechas', pagina))
    expect(orden & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  test('quien no tiene ficha lleva sus iniciales, y quien la tiene, su monograma', () => {
    const inicial = $('.inicial', $('#' + zapateria, pagina))
    expect(texto(inicial)).toBe('ZI')
    expect(inicial.className).toMatch(/\btono[0-7]\b/)
    expect($('#' + conap, pagina).querySelector('.icono.publica-organismo')).not.toBeNull()
    for (const fila of pagina.querySelectorAll('#brechas .row'))
      expect([fila.id, fila.querySelectorAll('strong > :is(img, .inicial)').length]).toEqual([
        fila.id,
        1,
      ])
  })
  test('van del más reciente al más antiguo y el recuento es el de la pestaña', async () => {
    const dias = (p: Document) =>
      [...p.querySelectorAll('#brechas .row time')].map((t) => t.getAttribute('datetime')!)
    expect(dias(pagina).length).toBeGreaterThan(1)
    expect(dias(pagina)).toEqual(dias(pagina).toSorted().reverse())
    expect(texto($('#vistas [aria-current="true"]', pagina))).toBe(
      `No verificadas ${dias(pagina).length}`,
    )
    const antiguas = await delServidor($('#brechas .orden', pagina).getAttribute('href')!)
    expect(dias(antiguas)).toEqual(dias(pagina).toSorted())
    expect($('link[rel="canonical"]', antiguas).getAttribute('href')).toEndWith('/no-verificadas/')
  })
  test('se filtra por el nombre de la entidad y por si es pública o privada', async () => {
    const ids = async (query: string) => {
      const filtrada = await delServidor('/no-verificadas/' + query)
      expect($('meta[name="robots"]', filtrada).getAttribute('content')).toBe('noindex')
      const casos = aLaVista(filtrada)
      expect(texto($('#vistas [aria-current]', filtrada))).toBe(`No verificadas ${casos.length}`)
      return casos
    }
    expect(await ids('?q=zapateria')).toEqual([zapateria])
    expect(await ids('?q=conap&tipo=publicas')).toEqual([conap])
    expect(await ids('?q=conap&tipo=privadas')).toEqual([])
    expect(await ids('?tipo=sin-clasificar&anio=2026')).toContain(zapateria)
    expect(await ids('?tipo=publicas')).not.toContain(zapateria)
    // En el registro se sabe de todas: allí no se ofrece.
    const opciones = (p: Document) =>
      [...p.querySelectorAll<HTMLOptionElement>('#tipo option')].map(({ value }) => value)
    expect(opciones(pagina)).toEqual(['', 'publicas', 'privadas', 'sin-clasificar'])
    expect(opciones(await delServidor('/brechas/'))).toEqual(['', 'publicas', 'privadas'])
  })
  test('se filtra por el riesgo y por el tipo de dato', async () => {
    const ids = async (query: string) => aLaVista(await delServidor('/no-verificadas/' + query))
    expect(await ids('?q=zapateria&riesgo=muy-alto')).toEqual([zapateria])
    expect(await ids('?q=zapateria&riesgo=alto')).toEqual([])
    expect(await ids('?q=salud+contratos')).toContain(zapateria)
    expect(await ids('?q=conap&riesgo=medio')).toEqual([])
    const elegido = await delServidor('/no-verificadas/?riesgo=muy-alto')
    expect($<HTMLOptionElement>('#risk option[selected]', elegido).value).toBe('muy-alto')
    expect(texto($('#titulo', elegido))).toBe('Brechas no verificadas de riesgo muy alto')
  })
  test('se ordenan por riesgo, con las que no se pueden estimar al final', async () => {
    const niveles = async (orden: string) => {
      const ordenada = await delServidor('/no-verificadas/?orden=' + orden)
      return [...ordenada.querySelectorAll('#brechas .row .risk')].map((e) => {
        const nivel = e.className.match(/level(\d)/)
        return nivel ? Number(nivel[1]) : undefined
      })
    }
    for (const [orden, sentido] of [
      ['mayor-riesgo', 1],
      ['menor-riesgo', -1],
    ] as const) {
      const todos = await niveles(orden)
      const conocidos = todos.filter((nivel) => nivel !== undefined)
      expect(todos.slice(0, conocidos.length)).toEqual(conocidos.toSorted((a, b) => sentido * (a - b)))
      expect(todos.length).toBeGreaterThan(conocidos.length)
    }
  })
  test('al pasar de una pestaña a la otra se conservan la búsqueda, los filtros y el orden', async () => {
    const enlaces = async (ruta: string) =>
      [...(await delServidor(ruta)).querySelectorAll('#vistas a')].map((a) => a.getAttribute('href'))
    const esperados = [
      '/brechas/riesgo-alto/instituciones-publicas/?q=conap&orden=mayor-riesgo',
      '/brechas/verificadas/riesgo-alto/instituciones-publicas/?q=conap&orden=mayor-riesgo',
      '/no-verificadas/?q=conap&riesgo=alto&tipo=publicas&orden=mayor-riesgo',
    ]
    expect(await enlaces(esperados[0])).toEqual(esperados)
    expect(await enlaces(esperados[1])).toEqual(esperados)
    expect(await enlaces(esperados[2])).toEqual(esperados)
  })
  test('si nada coincide lo dice y lleva a las verificadas que sí', async () => {
    const vacia = await delServidor('/no-verificadas/?q=cemaco')
    expect(aLaVista(vacia)).toEqual([])
    expect(texto($('#empty .titular', vacia))).toBe('No hay ninguna brecha sin verificar con «cemaco»')
    expect($('#empty .sugerencia a', vacia).getAttribute('href')).toBe('/brechas/verificadas/?q=cemaco')
  })
  test('sin la barra final lleva a la dirección buena', async () => {
    for (const ruta of ['/no-verificadas', '/no-verificadas/' + zapateria]) {
      const res = await pedir(ruta)
      expect([res.status, res.headers.get('location')]).toEqual([301, ruta + '/'])
    }
  })
})

describe('la página de un caso', () => {
  const leer = (id: string) => delServidor(`/no-verificadas/${id}/`)

  test('dice quién lo cuenta y que nadie lo ha comprobado, y no se indexa', async () => {
    const pagina = await leer(zapateria)
    expect($('h1', pagina).textContent).toBe(
      'El grupo Grupoinventado dice haber atacado a Zapatería Inventada',
    )
    expect(texto($('.meta', pagina))).toContain('No verificada')
    expect(texto($('article', pagina))).toContain(
      'Eso no prueba que haya habido un ataque. Nadie lo ha comprobado',
    )
    expect($('meta[name="robots"]', pagina).getAttribute('content')).toBe('noindex')
    expect(texto($('article', pagina))).not.toContain('lo niega')
  })
  const apartado = (pagina: Document, titulo: RegExp) =>
    [...pagina.querySelectorAll('h2')].find((h) => titulo.test(h.textContent!))!

  test('dice qué datos serían, según quién, el riesgo si fuera cierta y qué hacer con cada uno', async () => {
    const pagina = await leer(zapateria)
    expect(texto($('.rating', pagina))).toBe('Riesgo si fuera cierta Muy alto ¿Cómo lo valoramos?')
    const datos = apartado(pagina, /damos por filtrada/).nextElementSibling!
    expect(texto(datos)).toBe(
      'Según el grupo Grupoinventado: datos de salud, personales, de contacto, de clientes y contratos.',
    )
    expect(texto(datos.nextElementSibling!)).toStartWith(
      'Es la información que indica la publicación. La damos por filtrada, sin haberla comprobado, hasta que',
    )
    expect(texto(datos.nextElementSibling!)).toEndWith(
      'Con ella, el riesgo sería muy alto por lo más delicado que se nombra: datos de salud.',
    )
    expect([...pagina.querySelectorAll('.guias-ficha a')].map((a) => a.getAttribute('href'))).toEqual([
      '/guias/salud/',
      '/guias/telefono/',
    ])
  })
  test('si nadie dice qué datos son, no los supone', async () => {
    const pagina = await leer(conap)
    expect(texto($('.rating', pagina))).toBe('Riesgo Sin estimar ¿Cómo lo valoramos?')
    expect(texto(apartado(pagina, /Qué información/).nextElementSibling!)).toBe(
      'Leímos entero lo que publicó la AGN y no dice qué datos serían. ' +
        'Mientras nadie lo diga, no damos ninguna por filtrada.',
    )
    expect(pagina.querySelector('.guias-ficha')).toBeNull()
  })
  test('señala en qué paso está el caso', async () => {
    const paso = async (id: string) => texto($('.proceso [aria-current="step"] strong', await leer(id)))
    expect(await paso(zapateria)).toBe(
      'Damos por filtrado lo que indica la publicación Este caso está aquí',
    )
    expect(await paso(conap)).toBe('Se publica Este caso está aquí')
  })
  test('dice que se recoge solo y con aprobación humana, y nunca que no se ha leído la noticia', async () => {
    for (const pagina of [await leer(zapateria), await leer(conap), await delServidor('/criterios/')]) {
      const todo = texto($('main', pagina))
      expect(todo).toContain('de forma automática y con aprobación humana')
      expect(todo).not.toMatch(
        /solo lee el titular|un programa (?:lee|eligió|recoge)|recogió un programa/,
      )
    }
  })
  test('cita la fuente en formato APA, con el día en que se leyó', async () => {
    const cita = $('.sources li', await leer(zapateria))
    expect(texto(cita)).toStartWith(
      'Ransomware.live. (2026, 20 de diciembre). Zapatería Inventada [Anuncio del grupo Grupoinventado]. ' +
        `Recuperado el 20 de diciembre de 2026 de ${enlaceZapateria}`,
    )
    expect($('a', cita).getAttribute('href')).toBe(enlaceZapateria)
  })
  test('avisa si la entidad lo niega, y no dice que lo contó quien publicó el desmentido', async () => {
    const pagina = await leer(conap)
    expect($('h1', pagina).textContent).toBe(
      'La AGN informa de un posible ataque al Consejo Nacional de Áreas Protegidas',
    )
    expect(texto($('article', pagina))).toContain('Lo publicó la AGN.')
    // El desmentido va junto a los datos, antes de los pasos y de los consejos.
    const desmentido = $('.desmentido', pagina)
    expect(texto(desmentido)).toStartWith('La entidad lo niega.')
    expect(texto(desmentido.nextElementSibling!)).toStartWith('Se publica')
    expect(pagina.querySelectorAll('.sources li')).toHaveLength(2)
  })
  test('lo que escriben otros no puede meter etiquetas en la página', async () => {
    const pagina = await leer(conap)
    expect($('.sources', pagina).innerHTML).toContain('&lt;img src=x')
    expect(pagina.querySelector('img[onerror]')).toBeNull()
  })
  test('nunca enlaza a los atacantes, y sí a quien recoge sus anuncios', async () => {
    const permitidos = origenes.map(({ dominio }) => dominio)
    const lista = await delServidor('/no-verificadas/')
    for (const pagina of [lista, await leer(zapateria), await leer(conap)])
      for (const enlace of pagina.querySelectorAll('main a[target="_blank"]')) {
        const { hostname } = new URL(enlace.getAttribute('href')!)
        expect([hostname, permitidos.some((d) => hostname === d || hostname.endsWith('.' + d))]).toEqual(
          [hostname, true],
        )
      }
    expect(lista.querySelector('main a[href="https://ransomware.live/"]')).not.toBeNull()
  })
  test('si el caso cambia de fecha, su dirección anterior lleva a la nueva', async () => {
    const res = await pedir('/no-verificadas/conap-2019-04-01/')
    expect([res.status, res.headers.get('location')]).toEqual([302, `/no-verificadas/${conap}/`])
  })
  test('si ya está en el registro lleva a la entidad, y si no existe no se encuentra', async () => {
    const comprobada = await pedir('/no-verificadas/cemaco-2026-11-18/')
    expect([comprobada.status, comprobada.headers.get('location')]).toEqual([302, '/empresa/cemaco/'])
    expect((await pedir('/no-verificadas/no-existe-2026-01-01/')).status).toBe(404)
  })
})

describe('en el navegador', () => {
  beforeAll(() => abrir('/no-verificadas/'))
  const elegir = (id: string, valor: string) => {
    const select = $<HTMLSelectElement>('#' + id)
    select.value = valor
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }

  test('al escribir y al filtrar se ve lo mismo que da el servidor', async () => {
    for (const [accion, query] of [
      [() => escribir($<HTMLInputElement>('#buscar'), 'conap'), '?q=conap'],
      [() => elegir('tipo', 'privadas'), '?q=conap&tipo=privadas'],
      [() => elegir('tipo', ''), '?q=conap'],
      [() => $('#borrar').click(), ''],
      [() => elegir('risk', 'muy-alto'), '?riesgo=muy-alto'],
      [() => elegir('risk', ''), ''],
      [() => $('#brechas .col-riesgo .orden').click(), '?orden=mayor-riesgo'],
      [() => $('#brechas .col-riesgo .orden').click(), '?orden=menor-riesgo'],
      [() => $('#brechas .orden').click(), ''],
      [() => elegir('year', '2026'), '?anio=2026'],
      [() => $('#brechas .orden').click(), '?anio=2026&orden=antiguas'],
    ] as const) {
      accion()
      await hasta(() => location.search === query)
      await Bun.sleep(10)
      const servidor = await delServidor('/no-verificadas/' + query)
      expect([query, aLaVista()]).toEqual([query, aLaVista(servidor)])
      const junto = (e: Element) => e.textContent!.replace(/\s+/g, '')
      for (const parte of ['#titulo', '#vistas', '#total', '#resultados', 'title'])
        expect([query, parte, junto($(parte))]).toEqual([query, parte, junto($(parte, servidor))])
      const enlaces = (raiz: ParentNode) =>
        [...raiz.querySelectorAll(':is(#vistas, .head, #empty) a')].map((a) => a.getAttribute('href'))
      expect(enlaces(document)).toEqual(enlaces(servidor))
    }
  })
  test('volver atrás repone los filtros y la lista', async () => {
    history.back()
    await hasta(() => location.search === '?anio=2026')
    window.dispatchEvent(new PopStateEvent('popstate'))
    const recientes = aLaVista(await delServidor('/no-verificadas/?anio=2026'))
    await hasta(() => String(aLaVista()) === String(recientes))
    expect($<HTMLSelectElement>('#year').value).toBe('2026')
  })
  test('la otra pestaña no se resuelve aquí: la abre el navegador', () => {
    const pulsar = new MouseEvent('click', { bubbles: true, cancelable: true })
    const parar = (event: Event) => {
      expect(event.defaultPrevented).toBe(false)
      event.preventDefault()
    }
    addEventListener('click', parar, { once: true })
    $('#vistas a:not([aria-current])').dispatchEvent(pulsar)
    removeEventListener('click', parar)
  })
  test('un DPI no se busca ni llega a la dirección', async () => {
    const buscada = await delServidor('/no-verificadas/?q=1234567890101')
    const titular = 'Aquí no puedes buscar tu DPI, tu teléfono ni tu correo'
    expect(texto($('#empty .titular', buscada))).toBe(titular)
    expect(aLaVista(buscada)).toEqual([])
    const ir = spyOn(location, 'assign').mockImplementation(() => {})
    escribir($<HTMLInputElement>('#buscar'), '1234567890101')
    expect(texto(await hasta(() => $('#empty .titular')))).toBe(titular)
    expect(aLaVista()).toEqual([])
    expect(location.href).not.toContain('1234567')
    expect(ir).not.toHaveBeenCalled()
    ir.mockRestore()
    $('#borrar').click()
    await hasta(() => aLaVista().length)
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
    base
      .query('UPDATE hallazgos SET entidades = ?, reglas = 0, decision = NULL WHERE url LIKE ?')
      .run('sat', '%' + marca)
    // Va por tandas: si las reglas acaban de cambiar, la base local tiene cientos de titulares antiguos.
    const pendientes = base.query('SELECT 1 FROM hallazgos WHERE reglas < ? LIMIT 1')
    for (let turno = 0; turno < 25 && pendientes.get(versionReglas); turno++) {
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
