import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { inventarCasos, zapateria } from './casos-inventados'
import { $, abrir, conEstilos, delServidor, escribir, hasta } from './navegador'

inventarCasos()
const texto = (elemento: Element) => elemento.textContent!.replace(/\s+/g, ' ').trim()
const aLaVista = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#no-verificadas .row:not([hidden])')].map((fila) =>
    fila.getAttribute('href'),
  )
beforeAll(() => abrir('/brechas/?q=zapateria+inventada'))
afterAll(() => Bun.sleep(100))

describe('verificadas y no verificadas se ven igual', () => {
  /** Las piezas de la página, en su orden. De cada fila, su contenido. */
  const piezas = (pagina: Document) => {
    const nombres =
      '.back, h1#titulo, #vistas, .search > #buscar, #filtrar, #filtros, #total, #arriba, ' +
      '.head.grid, .head > *, .note'
    const partes = [...pagina.querySelector('.listado')!.querySelectorAll(nombres)]
      .filter((e) => !e.closest('#no-verificadas'))
      .map((e) => e.localName + (e.id && '#' + e.id) + [...e.classList].map((c) => '.' + c).join(''))
    const fila = $(':is(#brechas, #casos) .row.grid:not([hidden])', pagina)
    const columnas = [...fila.children].map((e) => e.localName + '.' + (e.classList[0] ?? ''))
    return { partes, columnas }
  }
  test('las dos páginas tienen las mismas piezas en el mismo orden', async () => {
    const verificadas = piezas(await delServidor('/brechas/'))
    const sinVerificar = piezas(await delServidor('/no-verificadas/'))
    expect(sinVerificar.partes).toEqual(verificadas.partes)
    expect(sinVerificar.columnas).toEqual(['time.', 'strong.', 'span.data', 'span.risk'])
    expect(sinVerificar.columnas).toEqual(verificadas.columnas)
  })
  test('las filas tienen las mismas medidas en el escritorio, la tableta y el teléfono', async () => {
    const [fila, caso] = [document.createElement('div'), document.createElement('div')]
    const lista = await delServidor('/brechas/')
    fila.append(document.importNode($('#brechas', lista), true))
    caso.append(document.importNode($('#no-verificadas .casos', lista), true))
    $('main').append(fila, caso)
    const medidas = (raiz: Element) =>
      ['.row', '.row time', '.row strong', '.row .nombre', '.row .data', '.row .risk'].map(
        (selector) => {
          const e = $(selector, raiz)
          const s = getComputedStyle(e)
          return [
            selector,
            ...(
              ['display', 'gridTemplateColumns', 'gridArea', 'padding', 'gap', 'minHeight'] as const
            ).map((p) => s[p]),
            ...(['fontSize', 'fontWeight', 'borderBottom'] as const).map((p) => s[p]),
          ]
        },
      )
    for (const [verificada, sinVerificar] of await conEstilos([1280, 800, 375], () => [
      medidas(fila),
      medidas(caso),
    ]))
      expect(sinVerificar).toEqual(verificada)
    fila.remove()
    caso.remove()
  })
})

describe('los casos sin verificar, debajo del registro', () => {
  // Una búsqueda nunca se guarda en la caché, que podría tener la lista de antes de escribir los casos.
  test('una búsqueda sin fichas señala el caso que está sin verificar', async () => {
    const pagina = await delServidor('/brechas/?q=zapateria+inventada')
    expect(texto($('#empty', pagina))).toContain('Debajo hay 1 caso sin verificar')
    expect(aLaVista(pagina)).toEqual([`/no-verificadas/${zapateria}/`])
    expect(texto($('#vistas a:last-child', pagina))).toBe('No verificadas 1')
    expect($('#no-verificadas a[href="https://www.ransomware.live/"]', pagina)).not.toBeNull()
  })
  test('con un filtro que no se les puede aplicar no se muestran', async () => {
    const pagina = await delServidor('/brechas/sector-salud/?q=zapateria+inventada')
    expect(aLaVista(pagina)).toEqual([])
    expect($('#no-verificadas', pagina).hidden).toBe(true)
    expect(texto($('#empty', pagina))).not.toContain('sin verificar')
  })
  test('el riesgo también los filtra', async () => {
    const con = async (riesgo: string) =>
      aLaVista(await delServidor(`/brechas/riesgo-${riesgo}/?q=zapateria+inventada`))
    expect(await con('muy-alto')).toEqual([`/no-verificadas/${zapateria}/`])
    expect(await con('alto')).toEqual([])
  })
  test('el buscador del navegador muestra los mismos que el servidor', async () => {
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
  })
})
