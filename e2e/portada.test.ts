import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, conEstilos, delServidor, escribir, hasta } from './navegador'

beforeAll(() => abrir('/'))

test('el buscador abre el listado con los filtros en la URL canónica', () => {
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const anio = $<HTMLSelectElement>('#year').options[1].value
  $<HTMLInputElement>('#buscar').value = '  Cemaco '
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = 'alto'
  $<HTMLFormElement>('#buscador').requestSubmit()
  expect(ir).toHaveBeenCalledWith(`/brechas/${anio}/riesgo-alto/?q=Cemaco`)
  ir.mockRestore()
})

const filas = () =>
  [...document.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

test('al escribir filtra la lista y cambia la URL; al borrar o volver repone la portada', async () => {
  const buscar = $<HTMLInputElement>('#buscar')
  const ultimas = filas()
  const vistas = $('#vistas').textContent
  const titulo = document.title
  const comoAlPrincipio = () => {
    expect(filas()).toEqual(ultimas)
    expect($('#vistas').textContent).toBe(vistas)
    expect(document.title).toBe(titulo)
    expect($('.todas').hidden).toBe(false)
  }
  buscar.value = ''
  $<HTMLSelectElement>('#year').value = ''
  $<HTMLSelectElement>('#risk').value = ''

  escribir(buscar, 'cemaco')
  await hasta(() => location.pathname + location.search === '/brechas/?q=cemaco')
  expect(filas().length).toBeGreaterThan(0)
  expect(filas().every((href) => href!.includes('cemaco'))).toBe(true)
  expect($('.todas').hidden).toBe(true)

  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/')
  comoAlPrincipio()

  escribir(buscar, 'cemaco')
  await hasta(() => location.search === '?q=cemaco')
  history.back()
  await hasta(() => location.pathname === '/' && !buscar.value)
  comoAlPrincipio()
})

test('un DPI no sale del navegador: explica dónde mirar y, al borrarlo, repone la portada', async () => {
  const buscar = $<HTMLInputElement>('#buscar')
  const ultimas = filas()
  escribir(buscar, '2345 67890 0101')
  await hasta(() => $('#empty .titular')?.textContent!.includes('no puedes buscar tu DPI'))
  expect(location.pathname + location.search).toBe('/')
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  $<HTMLFormElement>('#buscador').requestSubmit()
  for (const [destino] of ir.mock.calls) expect(String(destino)).not.toMatch(/\d{4}/)
  ir.mockRestore()
  $('#borrar').click()
  await hasta(() => filas().length > 0)
  expect(filas()).toEqual(ultimas)
})

test('avisa, antes del recuento, de que el registro no recoge todas las brechas', () => {
  const aviso = $('.intro .parcial')
  expect(aviso.textContent).toContain('No están todas')
  // Si hay casos sin verificar, dice cuántos y dónde están.
  const [, , casos] = [...document.querySelectorAll('#vistas span')].map((n) => Number(n.textContent))
  expect($('a', aviso).getAttribute('href')).toBe(casos ? '/no-verificadas/' : '/criterios/#registro')
  const posicion = aviso.compareDocumentPosition($('#vistas'))
  expect(posicion & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect($('#registro > .note').textContent).toContain('¿Falta un caso?')
})

test('lo primero que ofrece es mirar si te afecta', () => {
  expect($('.intro .accesos a').getAttribute('href')).toBe('/mis-empresas/')
})

test('explica qué protege hoy en Guatemala y enlaza a los estándares', () => {
  const contexto = $('.contexto')
  expect($('.hoy', contexto).textContent).toContain('suspendió de forma provisional')
  expect(contexto.querySelectorAll('.avisos a[href^="https://"]').length).toBeGreaterThan(2)
  expect($('a.mas', contexto).getAttribute('href')).toBe('/estandares/')
})

test('en un teléfono la fecha no llega a tocar el menú', async () => {
  // En una pantalla de 390 quedaban 4 px entre la fecha y el primer enlace: el menú baja a otra línea.
  const cabecera = () => {
    const { fontSize, flexWrap } = getComputedStyle($('header'))
    return [fontSize, flexWrap === 'wrap']
  }
  expect(await conEstilos([360, 390, 393, 412], cabecera)).toEqual([
    ['13px', true],
    ['13px', true],
    ['13px', true],
    ['12px', false],
  ])
})

test('el texto oculto de la tira de casos graves no ensancha la página en el móvil', async () => {
  const [oculto] = document.querySelectorAll<HTMLElement>('.tira .risk .sr')
  const posiciones = () => [oculto, oculto.parentElement!].map((el) => getComputedStyle(el).position)
  expect(await conEstilos([360, 1280], posiciones)).toEqual([
    ['absolute', 'relative'],
    ['absolute', 'relative'],
  ])
})

test('enseña los diez últimos incidentes, verificados o no, y lleva a la lista entera', async () => {
  const portada = await delServidor('/')
  const lista = await delServidor('/brechas/')
  const de = (raiz: ParentNode) =>
    [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))
  expect(de(portada)).toEqual(de(lista).slice(0, 10))
  expect($('.todas', portada).textContent!.trim()).toBe(`Ver las ${de(lista).length} brechas`)
  // Arriba, entre las más graves, no se destaca nada sin verificar.
  expect(portada.querySelector('.tira a[href^="/no-verificadas/"]')).toBeNull()
})

test('las mismas tres pestañas en todas partes; por entidad es otra forma de ver las verificadas', async () => {
  for (const [ruta, actual] of [
    ['/', 0],
    ['/brechas/', 0],
    ['/brechas/verificadas/', 1],
    ['/empresas/', 1],
    ['/no-verificadas/', 2],
  ] as const) {
    const pagina = await delServidor(ruta)
    const pestanas = [...pagina.querySelectorAll('#vistas a')]
    expect(pestanas.map((a) => a.textContent!.replace(/\s*\d+$/, ''))).toEqual([
      'Todas',
      'Verificadas',
      'No verificadas',
    ])
    expect(pestanas.map((a) => a.getAttribute('aria-current') === 'true').indexOf(true)).toBe(actual)
    const maneras = [...pagina.querySelectorAll('.agrupar a')].map((a) => a.getAttribute('href'))
    expect(maneras).toEqual(actual === 1 ? ['/brechas/verificadas/', '/empresas/'] : [])
  }
})
