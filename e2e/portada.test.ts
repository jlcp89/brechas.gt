import { beforeAll, expect, spyOn, test } from 'bun:test'
import { join } from 'node:path'
import type { Window } from 'happy-dom'
import { $, abrir, assets, escribir, hasta } from './navegador'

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

test('avisa, antes del recuento, de que el registro no recoge todas las brechas', () => {
  const aviso = $('.intro .parcial')
  expect(aviso.textContent).toContain('No están todas')
  expect($('a', aviso).getAttribute('href')).toBe('/criterios/#registro')
  const posicion = aviso.compareDocumentPosition($('#vistas'))
  expect(posicion & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect($('.note').textContent).toContain('no todos los que ha habido')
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
  // Con letra de 12 px, en una pantalla de 390 quedaban 4 px entre la fecha y el primer enlace.
  const { happyDOM } = window as unknown as Window
  const { innerWidth, innerHeight } = window
  const hojas = await Promise.all(
    [...document.querySelectorAll('link[rel="stylesheet"]')].map((hoja) =>
      Bun.file(join(assets, hoja.getAttribute('href')!)).text(),
    ),
  )
  // happy-dom recuerda el estilo ya calculado: se carga de nuevo en cada ancho.
  const letra = (width: number) => {
    happyDOM.setViewport({ width, height: 844 })
    const estilo = document.createElement('style')
    estilo.textContent = hojas.join('\n')
    document.head.append(estilo)
    const { fontSize } = getComputedStyle($('header'))
    estilo.remove()
    return fontSize
  }
  try {
    expect([360, 390, 393, 412].map(letra)).toEqual(['11px', '11px', '11px', '12px'])
  } finally {
    happyDOM.setViewport({ width: innerWidth, height: innerHeight })
  }
})
