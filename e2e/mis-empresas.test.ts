import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/mis-empresas/'))

test('añade una entidad y la guarda solo en el navegador', async () => {
  escribir($<HTMLInputElement>('#empresa'), 'cemaco')
  const anadir = await hasta(() =>
    document.querySelector<HTMLElement>('#resultados [data-anadir="cemaco"]'),
  )
  // Pedir los logos sueltos revelaría al servidor qué entidades busca o ha marcado cada persona.
  expect(document.querySelectorAll('#resultados img')).toHaveLength(0)
  anadir.click()
  expect(localStorage.getItem('mis-empresas')).toBe('["cemaco"]')
  expect($('#estado').textContent).toMatch(/^Cemaco está en tu lista\. \+\d+ datos\.$/)
  expect($('#lista').hidden).toBe(false)
  expect($('#casos a').getAttribute('href')).toStartWith('/brecha/cemaco-')
  expect(document.querySelectorAll('#lista img')).toHaveLength(0)
  const logo = $('#marcadas .logo-mia').style.backgroundImage
  expect(logo).toContain('/logos/todos.avif')
  expect(logo).not.toContain('cemaco')
})

test('junta los datos expuestos en todas sus brechas', async () => {
  const anadir = async (id: string) => {
    escribir($<HTMLInputElement>('#empresa'), id)
    const boton = await hasta(() =>
      document.querySelector<HTMLElement>(`#resultados [data-anadir="${id}"]`),
    )
    boton.click()
  }
  const antes = Number($('#cuantos').textContent)
  expect($('#de-donde').textContent).toBe('datos tuyos en 1 entidad')
  await anadir('incan')
  expect($('#de-donde').textContent).toBe('datos tuyos al juntar 2 entidades')
  expect(Number($('#cuantos').textContent)).toBe(antes + 1)
  expect($('#circulando .nuevo').textContent).toContain('SaludInstituto de Cancerología')
  $('[data-quitar="incan"]').click()
})

test('sin datos conocidos no muestra un cero', async () => {
  $('[data-quitar="cemaco"]').click()
  escribir($<HTMLInputElement>('#empresa'), 'claro')
  const claro = await hasta(() =>
    document.querySelector<HTMLElement>('#resultados [data-anadir="claro"]'),
  )
  claro.click()
  expect($('#cuantos').textContent).toBe('?')
  $('[data-quitar="claro"]').click()
  escribir($<HTMLInputElement>('#empresa'), 'cemaco')
  $('#resultados [data-anadir="cemaco"]').click()
})

test('quitarla vacía la lista', () => {
  $('[data-quitar="cemaco"]').click()
  expect(localStorage.getItem('mis-empresas')).toBeNull()
  expect($('#lista').hidden).toBe(true)
})
