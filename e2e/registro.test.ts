import { afterAll, beforeAll, expect, test } from 'bun:test'
import type { Window } from 'happy-dom'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const fichas = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

// El listado se filtra en el navegador y ha de dar lo mismo que la página del Worker.
async function comoElServidor() {
  const servidor = await delServidor(location.pathname + location.search)
  expect($('#titulo').textContent).toBe($('#titulo', servidor).textContent)
  expect(fichas()).toEqual(fichas(servidor))
}

beforeAll(() => abrir('/brechas/'))
// El buscador espera 80 ms a que se deje de escribir: la última búsqueda no puede llegar con la página cerrada.
afterAll(() => Bun.sleep(100))

test('la búsqueda filtra sin recargar y deja la URL', async () => {
  const todas = fichas().length
  escribir($<HTMLInputElement>('#buscar'), 'cemaco')
  await hasta(() => location.search === '?q=cemaco')
  expect(fichas().length).toBeGreaterThan(0)
  expect(fichas().length).toBeLessThan(todas)
  await comoElServidor()
})

test('la búsqueda encuentra las palabras en cualquier orden', async () => {
  escribir($<HTMLInputElement>('#buscar'), 'cemaco dpi')
  await hasta(() => location.search === '?q=cemaco+dpi')
  const enOrden = fichas()
  expect(enOrden.length).toBeGreaterThan(0)
  escribir($<HTMLInputElement>('#buscar'), 'dpi  cemaco')
  await hasta(() => location.search === '?q=dpi++cemaco')
  expect(fichas()).toEqual(enOrden)
  await comoElServidor()
})

test('los filtros llevan a su URL canónica', async () => {
  $('#borrar').click()
  await hasta(() => !location.search)
  // Los de la primera ficha, para que haya resultados.
  const anio = $('#resultados a.row time').getAttribute('datetime')!.slice(0, 4)
  const nivel = Number($('#resultados a.row .risk').className.match(/level(\d)/)![1])
  const riesgo = $<HTMLSelectElement>('#risk').options[nivel + 1].value
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = riesgo
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === `/brechas/${anio}/riesgo-${riesgo}/`)
  expect(fichas().length).toBeGreaterThan(0)
  await comoElServidor()
})

test('un DPI no se busca ni llega a la URL, tampoco sus primeras cifras', async () => {
  const buscar = $<HTMLInputElement>('#buscar')
  escribir(buscar, '123456')
  await hasta(() => location.search === '?q=123456')
  escribir(buscar, '1234567890101')
  await hasta(() => $('#empty .titular')?.textContent!.includes('no puedes buscar tu DPI'))
  expect(location.search).toBe('')
  expect(document.title).not.toContain('123456')
  expect($('#total').textContent).toContain('no puedes buscar tu DPI')
  $('#borrar').click()
  await hasta(() => fichas().length > 0)
  await comoElServidor()
})

test('el navegador encuentra lo mismo que el Worker al buscar un tipo de dato', async () => {
  $('#limpiar').click()
  for (const q of ['salud', 'dpi', 'contraseña', 'gobierno', 'URL']) {
    escribir($<HTMLInputElement>('#buscar'), q)
    await hasta(() => new URLSearchParams(location.search).get('q') === q)
    expect(fichas().length).toBeGreaterThan(0)
    await comoElServidor()
  }
  $('#borrar').click()
  await hasta(() => !location.search)
})

test('al ordenar con el teclado, el foco se queda en el mismo enlace', async () => {
  const orden = () => document.querySelectorAll<HTMLElement>('.orden')[0]
  orden().focus()
  orden().click()
  await hasta(() => location.search.startsWith('?orden='))
  expect(document.activeElement).toBe(orden())
  await comoElServidor()
  // Otra vez, para dejar el orden como estaba.
  orden().click()
  await hasta(() => !location.search)
  expect(document.activeElement).toBe(orden())
})

test('cada fila dice que el nivel es el del riesgo', async () => {
  expect($('#resultados a.row .risk').textContent).toStartWith('Riesgo ')
  expect($('#resultados a.row .risk', await delServidor('/brechas/')).textContent).toStartWith('Riesgo ')
})

test('solo ofrece las entidades con más de una brecha si hay alguna', () => {
  const entidades = fichas()
    .filter((href) => href!.startsWith('/brecha/'))
    .map((href) => href!.slice(0, -'-2026-01-01/'.length))
  const repetidas = new Set(entidades).size < entidades.length
  expect($('#repite').closest('.opcion')!.hasAttribute('hidden')).toBe(!repetidas)
})

test('separa las brechas de las instituciones públicas, sean del sector que sean', async () => {
  const delEstado = [...document.querySelectorAll('#resultados a.row')]
    .filter((fila) => fila.querySelector('.publica-organismo, .publica-empresa'))
    .map((fila) => fila.getAttribute('href'))
  const todas = fichas()
  const tipo = $<HTMLSelectElement>('#tipo')
  const elegir = (valor: string) => {
    tipo.value = valor
    tipo.dispatchEvent(new Event('change', { bubbles: true }))
  }
  elegir('publicas')
  await hasta(() => location.pathname === '/brechas/instituciones-publicas/')
  expect(fichas()).toEqual(delEstado)
  expect($('#titulo').textContent).toBe('Brechas de seguridad en instituciones públicas')
  await comoElServidor()
  elegir('privadas')
  await hasta(() => location.pathname === '/brechas/entidades-privadas/')
  // De algunas no verificadas no se sabe si son privadas: no salen en ninguno de los dos.
  const sinClasificar = [
    ...(await delServidor('/brechas/')).querySelectorAll('[data-tipo="sin-clasificar"]'),
  ].map((fila) => fila.getAttribute('href'))
  expect(fichas()).toEqual(
    todas.filter((ficha) => !delEstado.includes(ficha) && !sinClasificar.includes(ficha)),
  )
  expect($('#titulo').textContent).toBe('Brechas de seguridad en entidades privadas')
  await comoElServidor()
  $('#limpiar').click()
  await hasta(() => location.pathname === '/brechas/')
  expect(tipo.value).toBe('')
})

test('sin resultados propone la entidad parecida', async () => {
  $('#limpiar').click()
  escribir($<HTMLInputElement>('#buscar'), 'cemako')
  const sugerencia = await hasta(() => document.querySelector('#empty .sugerencia a'))
  expect(sugerencia.getAttribute('href')).toBe('/empresa/cemaco/')
  expect(location.pathname + location.search).toBe('/brechas/?q=cemako')
})

test('en el móvil, al volver atrás con el cajón abierto las fichas marcan el filtro de la URL', async () => {
  const { happyDOM } = window as unknown as Window
  const { innerWidth, innerHeight } = window
  happyDOM.setViewport({ width: 390, height: 844 })
  try {
    $('#limpiar').click()
    $('#borrar').click()
    await hasta(() => location.pathname + location.search === '/brechas/')
    $('#filtrar').click()
    expect($('#filtros').classList.contains('abierto')).toBe(true)
    // Con el cajón abierto, el tabulador no puede salir de él. El recuento se sigue anunciando.
    for (const fuera of ['header', '.toolbar', 'footer'])
      expect($(fuera).hasAttribute('inert')).toBe(true)
    for (const dentro of ['#filtros', '#total']) expect($(dentro).hasAttribute('inert')).toBe(false)
    const fila = $('.chips[data-campo="year"]')
    const todos = $<HTMLButtonElement>('.chip[data-valor=""]', fila)
    const anio = $<HTMLButtonElement>('.chip:not([data-valor=""])', fila)
    anio.click()
    await hasta(() => location.pathname === `/brechas/${anio.dataset.valor}/`)
    expect(anio.getAttribute('aria-pressed')).toBe('true')

    history.back()
    await hasta(() => location.pathname === '/brechas/' && !$<HTMLSelectElement>('#year').value)
    expect(todos.getAttribute('aria-pressed')).toBe('true')
    expect(anio.getAttribute('aria-pressed')).toBe('false')
    await comoElServidor()

    // Y la ficha del año vuelve a filtrar.
    anio.click()
    await hasta(() => location.pathname === `/brechas/${anio.dataset.valor}/`)
    $('#cerrar-filtros').click()
    expect([...document.querySelectorAll('[inert]')].map((el) => el.id)).toEqual(['filtros'])
  } finally {
    if ($('#filtros').classList.contains('abierto')) $('#cerrar-filtros').click()
    happyDOM.setViewport({ width: innerWidth, height: innerHeight })
  }
})
