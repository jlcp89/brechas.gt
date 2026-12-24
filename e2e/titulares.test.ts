import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { instituciones } from '../src/data/instituciones'
import { pareceIncidente } from '../src/data/marcas'
import { respuestaEn } from '../src/data/respuestas'
import { afectadas, cuentaUnoNuevo, hablaDeSi } from '../src/data/titulares'
import { baseLocal } from './base-local'
import { ajenas, aludidas, atacadas } from './titulares-ejemplos'

const elegidas = (titular: string) => afectadas(titular, '2026-05-04').sort().join()

describe('qué entidad presenta un titular como atacada', () => {
  test.each(atacadas)('%s', (titular, ids) => {
    expect(elegidas(titular)).toBe(ids)
  })
  test.each(aludidas)('no abre un caso: %s', (titular, ids) => {
    expect(elegidas(titular)).toBe(ids)
  })
  test.each(ajenas)('ninguna, porque %s: %s', (_, titular) => {
    expect(elegidas(titular)).toBe('')
  })

  test('un titular con el año en que se publica habla de ahora', () => {
    expect(afectadas('Hackeo a la SAT en 2026', '2026-05-04')).toEqual(['sat'])
    expect(afectadas('Hackeo a la SAT en 2026', '2027-01-04')).toEqual(['(sat)'])
  })
  test('se guarda todo lo que habla de un ataque, aunque no nombre a nadie conocido', () => {
    expect(pareceIncidente('Hackean a una ferretería de Jalapa')).toBe(true)
    expect(pareceIncidente('Una base de datos de clientes quedó expuesta')).toBe(true)
    expect(pareceIncidente('Inauguran una exposición de fotografía')).toBe(false)
    expect(pareceIncidente('Capturan a tres por robo de vehículos')).toBe(false)
  })
  // Con otra forma de escribir las reglas, uno así las ocupaba un minuto. El Worker tiene 10 ms.
  test('ningún titular las entretiene', () => {
    const inicio = performance.now()
    for (const trozo of [
      'de datos ',
      'de datos base de datos ',
      'un de grupos ',
      'de gestion de datos ',
    ])
      for (const comienzo of ['SAT confirma ', 'Hackeo ', 'La SAT '])
        afectadas(comienzo + trozo.repeat(40), '2026-05-04')
    expect(performance.now() - inicio).toBeLessThan(500)
  })
})

describe('qué dice un titular en contra del ataque', () => {
  test.each([
    ['SAT niega hackeo a sus sistemas', 'niega'],
    ['SAT descarta un ciberataque', 'niega'],
    ['Renap asegura que no fue hackeado', 'niega'],
    ['SAT dice que su base de datos se encuentra íntegra tras hackeo', 'niega'],
    ['Es falso el supuesto hackeo a la SAT, aclara la institución', 'niega'],
    ['Hackeo a la SAT: el superintendente lo descarta', 'niega'],
    ['Caída del portal de la SAT no fue por un ciberataque', 'niega'],
    ['Mindef afirma no tener evidencia de hackeo', 'niega'],
    ['SAT opera con normalidad y sin hackeos', 'niega'],
    ['INE confirma intentos de ciberataque pero no hay afectación en los sistemas', 'ileso'],
    ['Frustran ciberataque a la SAT', 'intento'],
    ['INE sufre ciberataque sin afectación a sus usuarios', undefined],
    ['Circulan correos con virus tras el ciberataque a la SAT', undefined],
    ['SAT confirma hackeo', undefined],
    ['Renap confirma hackeo, pero descarta robo de datos', undefined],
    ['SAT niega haber pagado por el hackeo', undefined],
    ['SAT descarta pagar tras el ciberataque', undefined],
    ['MP no investiga el hackeo a la SAT', undefined],
  ])('«%s»: %p', (titular, respuesta) => {
    expect(respuestaEn(titular)).toBe(respuesta as ReturnType<typeof respuestaEn>)
  })
  test('se sabe si lo dice la propia entidad', () => {
    expect(hablaDeSi('SAT y Renap niegan un hackeo', 'renap')).toBe(true)
    expect(hablaDeSi('Gobierno niega el hackeo a la SAT', 'sat')).toBe(false)
  })
})

test('«el hackeo a la SAT» puede ser uno que ya se conoce; «hackean la SAT», no', () => {
  expect(cuentaUnoNuevo('Hackeo a la SAT: qué se sabe')).toBe(false)
  for (const titular of ['Hackean la SAT', 'Nuevo hackeo a la SAT', 'SAT confirma un hackeo'])
    expect(cuentaUnoNuevo(titular)).toBe(true)
})

describe('las instituciones que se reconocen', () => {
  test('las que tienen ficha son públicas o privadas igual que en el registro', () => {
    const fichas = new Database(baseLocal()!, { readonly: true })
      .query<{ id: string; publica: string | null }, []>('SELECT id, publica FROM empresas')
      .all()
    const conocidas = new Map(instituciones.map(({ id, publica }) => [id, publica]))
    for (const { id, publica } of fichas)
      if (conocidas.has(id)) expect([id, conocidas.get(id)]).toEqual([id, !!publica])
  })

  test('no se repiten y sus nombres están en minúsculas y sin tildes', () => {
    expect(new Set(instituciones.map(({ id }) => id)).size).toBe(instituciones.length)
    for (const { alias, sujeto = '' } of instituciones)
      expect(alias + sujeto).toBe((alias + sujeto).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())
  })

  test('cada una se reconoce por su nombre', () => {
    for (const { id, nombre } of instituciones) {
      const [largo, sigla] = nombre.replace(')', '').split(' (')
      const frase = (nombrada: string) => afectadas(`Confirman hackeo a ${nombrada} en Guatemala`)
      expect([id, frase(largo).includes(id) || frase(sigla).includes(id)]).toEqual([id, true])
    }
  })
})
