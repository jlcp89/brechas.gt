import { expect, test } from 'bun:test'
import { $, delServidor } from './navegador'

test.each(['/brecha/embajadamexico-2019-04-19/', '/empresa/embajadamexico/'])(
  '%s no cita la ley guatemalteca como obligación de una embajada',
  async (ruta) => {
    const pregunta = $('#preguntar', await delServidor(ruta))
    expect(pregunta.textContent).toContain('ley mexicana')
    expect(pregunta.querySelector('a[href^="https://sre.gob.mx/"]')).not.toBeNull()
    expect(pregunta.querySelector('pre, [data-copiar], .nota')).toBeNull()
  },
)

test('una institución guatemalteca sí lleva la solicitud con su ley', async () => {
  const pregunta = $('#preguntar', await delServidor('/empresa/defensa/'))
  expect($('#solicitud', pregunta).textContent).toContain('Decreto 57-2008')
})

test('si la entidad deja descargar lo que guarda, su ficha lo dice antes de proponer una carta', async () => {
  const pregunta = $('#preguntar', await delServidor('/brecha/facebook-2021-04-03/'))
  expect($('p > a[target="_blank"]', pregunta).textContent).toContain('cómo descargar una copia')
  expect($('.sources', pregunta).textContent).toContain('Servicio de ayuda de Facebook')
  expect($('#solicitud', pregunta).textContent).toContain('Facebook')
  const otra = $('#preguntar', await delServidor('/empresa/kingo/'))
  expect(otra.textContent).not.toContain('descargar una copia')
})
