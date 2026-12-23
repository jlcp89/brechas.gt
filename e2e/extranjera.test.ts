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
