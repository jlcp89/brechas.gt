import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { segunQuien } from '../src/data/casos'
import { leer, leerDireccion, pestanas, ruta, textosLista, type Filtros } from '../src/data/filtros'
import { casosALaVista, conMeses, contar, enLinea, explicacion } from '../src/data/linea'
import type { Riesgo } from '../src/data/registro'
import { conap, inventarCasos, zapateria } from './casos-inventados'
import { $, abrir, conEstilos, delServidor, escribir, hasta } from './navegador'

inventarCasos()
const texto = (elemento: Element) => elemento.textContent!.replace(/\s+/g, ' ').trim()
const filas = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href')!)
const dias = (raiz: ParentNode) =>
  [...raiz.querySelectorAll('#resultados a.row time')].map((t) => t.getAttribute('datetime')!)
beforeAll(() => abrir('/brechas/'))
afterAll(() => Bun.sleep(100))

const brecha = (fecha: string, riesgo: Riesgo = 'Alto') => ({ fecha, riesgo })
const caso = (dia: string, riesgo?: Riesgo, nombre = 'Uno') => ({
  dia,
  riesgo,
  nombre,
  texto: nombre.toLowerCase(),
  tipo: 'sin-clasificar' as const,
})

describe('unir verificadas y no verificadas', () => {
  const brechas = [brecha('2026-03-05'), brecha('2026-02-01', 'Medio')]
  const casos = [caso('2026-02-10'), caso('2026-03-05', 'Muy alto'), caso('2025-12-31', 'Medio')]
  const orden = (filtros: Filtros) =>
    enLinea(brechas, casos, filtros).map(({ dia, brecha }) => (brecha ? 'v ' : 'n ') + dia)

  test('van por el día del primer reporte, lo último antes, y el mismo día primero la verificada', () => {
    const recientes = ['v 2026-03-05', 'n 2026-03-05', 'n 2026-02-10', 'v 2026-02-01', 'n 2025-12-31']
    expect(orden({})).toEqual(recientes)
    expect(orden({ orden: 'antiguas' })).toEqual(recientes.toReversed())
  })
  test('por riesgo se mezclan los niveles, con las que no se pueden estimar al final', () => {
    expect(orden({ orden: 'mayor-riesgo' })).toEqual([
      'n 2026-03-05',
      'v 2026-03-05',
      'v 2026-02-01',
      'n 2025-12-31',
      'n 2026-02-10',
    ])
  })
  test('cada estado enseña solo las suyas', () => {
    expect(orden({ estado: 'verificadas' })).toEqual(['v 2026-03-05', 'v 2026-02-01'])
    expect(orden({ estado: 'no-verificadas' })).toEqual(['n 2026-03-05', 'n 2026-02-10', 'n 2025-12-31'])
  })
  test('por sector o por entidades repetidas no sale ningún caso sin verificar, y la lista lo dice', () => {
    for (const filtro of [{ sector: 'salud' }, { reiteradas: true }]) {
      expect(casosALaVista(casos, filtro)).toEqual([])
      expect(explicacion(filtro)).toContain('Con este filtro solo salen las verificadas.')
      expect(contar(2, casos, filtro)).toEqual({ todas: 2, verificadas: 2, noVerificadas: 3 })
    }
    expect(explicacion({ estado: 'verificadas' })).toBe('')
  })
  test('el mes se escribe una vez, al empezar, y no al ordenar por riesgo', () => {
    const hitos = enLinea(brechas, casos, {})
    expect(conMeses(hitos).map(({ mes }) => mes)).toEqual([
      'Marzo de 2026',
      undefined,
      'Febrero de 2026',
      undefined,
      'Diciembre de 2025',
    ])
    expect(conMeses(hitos, 'mayor-riesgo').some(({ mes }) => mes)).toBe(false)
  })
})

describe('direcciones y textos', () => {
  test('cada lista tiene la suya y se lee igual que se escribe', () => {
    for (const [direccion, filtros] of [
      ['/brechas/', {}],
      ['/brechas/verificadas/', { estado: 'verificadas' }],
      [
        '/brechas/verificadas/2026/riesgo-alto/',
        { estado: 'verificadas', anio: '2026', riesgo: 'Alto' },
      ],
      ['/no-verificadas/', { estado: 'no-verificadas' }],
      [
        '/no-verificadas/?anio=2026&riesgo=alto',
        { estado: 'no-verificadas', anio: '2026', riesgo: 'Alto' },
      ],
    ] as const) {
      expect(ruta('brechas', filtros)).toBe(direccion)
      expect(leerDireccion(new URL(direccion, 'https://a.gt'))).toEqual({ vista: 'brechas', filtros })
    }
    expect(leer('verificadas/verificadas', new URLSearchParams())).toBeNull()
    expect(leerDireccion(new URL('https://a.gt/no-verificadas/conap-2019-03-03/'))).toBeNull()
  })
  test('por entidad siempre son las verificadas', () => {
    expect(ruta('empresas', { estado: 'verificadas', anio: '2026' })).toBe('/empresas/2026/')
    const html = pestanas('empresas', { anio: '2026' }, { todas: 3, verificadas: 1, noVerificadas: 2 })
    expect(html).toContain('href="/brechas/verificadas/2026/" aria-current="true"')
  })
  test('el recuento dice cuántas están verificadas', () => {
    const total = (brechas: number, casos: number, filtros: Filtros = {}) =>
      textosLista('brechas', filtros, [], { brechas, entidades: brechas, casos }).total
    expect(total(19, 23)).toBe('42 brechas, 19 de ellas verificadas')
    expect(total(1, 1)).toBe('2 brechas, 1 de ellas verificada')
    expect(total(1, 0)).toBe('1 brecha verificada')
    expect(total(0, 1)).toBe('1 brecha no verificada')
    expect(total(2, 0, { estado: 'verificadas' })).toBe('2 brechas en 2 entidades')
  })
  test('la fila dice según quién, y quién recoge los anuncios', () => {
    expect(segunQuien({ grupos: ['Uno'], medios: ['La Hora'] })).toBe(
      'Según el grupo Uno (Ransomware.live) y también La Hora',
    )
    expect(segunQuien({ grupos: [], medios: ['La Hora', 'la AGN'] })).toBe('Según La Hora y la AGN')
  })
})

describe('la lista', () => {
  test('es una sola, de la más reciente a la más antigua, con su recuento en cada pestaña', async () => {
    const pagina = await delServidor('/brechas/')
    expect(dias(pagina)).toEqual(dias(pagina).toSorted().toReversed())
    const cuantas = (clase: string) => pagina.querySelectorAll('#brechas .row.' + clase).length
    expect(cuantas('verificada')).toBeGreaterThan(0)
    expect(filas(pagina)).toContain(`/no-verificadas/${zapateria}/`)
    expect(texto($('#vistas', pagina))).toBe(
      `Todas ${filas(pagina).length} Verificadas ${cuantas('verificada')} No verificadas ${cuantas('no-verificada')}`,
    )
    const meses = [...pagina.querySelectorAll('#brechas .mes')].map(texto)
    expect(new Set(meses).size).toBe(meses.length)
    expect(meses).toHaveLength(new Set(dias(pagina).map((dia) => dia.slice(0, 7))).size)
  })
  test('cada fila dice con palabras si está verificada, sin depender del color', async () => {
    const pagina = await delServidor('/brechas/')
    for (const fila of pagina.querySelectorAll('#brechas .row')) {
      const verificada = fila.getAttribute('href')!.startsWith('/brecha/')
      expect(texto($('.estado', fila))).toBe(verificada ? 'Verificada' : 'No verificada')
      expect(fila.classList.contains('verificada')).toBe(verificada)
      expect(!!fila.querySelector('.punto svg')).toBe(verificada)
    }
    expect(texto($(`[id="${zapateria}"] .risk`, pagina))).toBe('Riesgo Muy alto si fuera cierta')
    expect(texto($(`[id="${conap}"] .risk`, pagina))).toBe('Riesgo Sin estimar')
  })
  test('el punto y el fondo de cada clase son distintos, y las columnas, las mismas', async () => {
    const lista = document.importNode($('#brechas', await delServidor('/brechas/')), true)
    $('main').append(lista)
    const estilos = (clase: string) => {
      const fila = $('.row.' + clase, lista)
      const punto = getComputedStyle($('.punto', fila))
      const medidas = ['.data', '.risk', 'time'].map((s) => getComputedStyle($(s, fila)).gridArea)
      const { gridTemplateColumns, padding, minHeight } = getComputedStyle(fila)
      return { punto: punto.border, medidas: [...medidas, gridTemplateColumns, padding, minHeight] }
    }
    for (const [si, no] of await conEstilos([1280, 800, 375], () => [
      estilos('verificada'),
      estilos('no-verificada'),
    ])) {
      expect(no.medidas).toEqual(si.medidas)
      expect(no.punto).toContain('dashed')
      expect(si.punto).not.toContain('dashed')
    }
    lista.remove()
  })
  test('explica que se da por filtrado lo que dice la publicación, y los tres pasos', async () => {
    for (const ruta of ['/brechas/', '/no-verificadas/', '/']) {
      const pagina = await delServidor(ruta)
      expect(texto($('.advertencia', pagina))).toContain(
        'Damos por filtrada la información que indica la publicación hasta que quien confirme el caso',
      )
      expect(pagina.querySelector('a[href*="ransomware.live"]')).not.toBeNull()
    }
    for (const ruta of ['/brechas/', '/criterios/']) {
      const pasos = (await delServidor(ruta)).querySelectorAll('.proceso li')
      expect([...pasos].map((paso) => texto($('strong', paso)))).toEqual([
        'Se publica',
        'Damos por filtrado lo que indica la publicación',
        'Alguien lo confirma',
      ])
    }
  })
  test('al ordenar por riesgo no hay meses ni línea', async () => {
    const pagina = await delServidor('/brechas/?orden=mayor-riesgo')
    expect(pagina.querySelector('.mes')).toBeNull()
    expect($('#brechas', pagina).classList.contains('linea')).toBe(false)
  })
  test('las descargas, el RSS y la vista por entidad siguen solo con verificadas', async () => {
    for (const ruta of ['/rss.xml', '/datos/brechas.json', '/datos/registro.json'])
      expect(await (await Bun.fetch(process.env.E2E_URL + ruta)).text()).not.toContain('Inventada')
    expect(filas(await delServidor('/empresas/')).every((href) => href.startsWith('/empresa/'))).toBe(
      true,
    )
  })
  test('la dirección anterior de una ficha que cambió de fecha lleva a la nueva', async () => {
    const res = await Bun.fetch(process.env.E2E_URL + '/brecha/minex-2022-10-05/', {
      redirect: 'manual',
    })
    expect([res.status, res.headers.get('location')]).toEqual([301, '/brecha/minex-2022-09-27/'])
  })
})

describe('en el navegador', () => {
  /** Lo que se ve ha de ser lo mismo que da el servidor en esa dirección. */
  async function comoElServidor() {
    const donde = location.pathname + location.search
    const servidor = await delServidor(donde)
    expect([donde, filas()]).toEqual([donde, filas(servidor)])
    // Los espacios entre etiquetas no son los mismos, y no se ven. Bun abrevia septiembre como «sep»; el
    // Worker y los navegadores, como «sept».
    const junto = (e: Element) => e.textContent!.replace(/\s+/g, '').replace(/(\d)sept?(?=\d)/g, '$1sep')
    for (const parte of ['#titulo', '#vistas', '#total', '#resultados', 'title'])
      expect([donde, parte, junto($(parte))]).toEqual([donde, parte, junto($(parte, servidor))])
    const marcado = (raiz: ParentNode) =>
      [...raiz.querySelectorAll('#resultados :is(a, .mes, .punto, .estado, #brechas)')].map((e) => [
        e.localName,
        e.className,
        e.getAttribute('href'),
      ])
    expect([donde, marcado(document)]).toEqual([donde, marcado(servidor)])
  }
  const elegir = (id: string, valor: string) => {
    const select = $<HTMLSelectElement>('#' + id)
    select.value = valor
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }
  test('cada búsqueda, filtro y orden da la misma lista que el servidor', async () => {
    for (const [accion, direccion] of [
      [() => escribir($<HTMLInputElement>('#buscar'), 'conap'), '/brechas/?q=conap'],
      [() => escribir($<HTMLInputElement>('#buscar'), 'grupoinventado'), '/brechas/?q=grupoinventado'],
      [() => $('#borrar').click(), '/brechas/'],
      [() => elegir('risk', 'muy-alto'), '/brechas/riesgo-muy-alto/'],
      [() => elegir('year', '2026'), '/brechas/2026/riesgo-muy-alto/'],
      [() => elegir('year', '2019'), '/brechas/2019/riesgo-muy-alto/'],
      [() => elegir('risk', ''), '/brechas/2019/'],
      [() => elegir('year', ''), '/brechas/'],
      [() => elegir('sector', 'salud'), '/brechas/sector-salud/'],
      [() => elegir('sector', ''), '/brechas/'],
      [() => elegir('tipo', 'publicas'), '/brechas/instituciones-publicas/'],
      [() => elegir('tipo', ''), '/brechas/'],
      [() => $('.col-riesgo .orden').click(), '/brechas/?orden=mayor-riesgo'],
      [() => $('.col-riesgo .orden').click(), '/brechas/?orden=menor-riesgo'],
      [() => $('.orden').click(), '/brechas/'],
      [() => $('.orden').click(), '/brechas/?orden=antiguas'],
    ] as const) {
      accion()
      await hasta(() => location.pathname + location.search === direccion)
      await Bun.sleep(10)
      await comoElServidor()
    }
  })
  test('volver atrás repone la lista', async () => {
    history.back()
    await hasta(() => location.search === '')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await hasta(() => $('.orden').getAttribute('href') === '/brechas/?orden=antiguas')
    await comoElServidor()
  })
})
