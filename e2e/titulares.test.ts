import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { instituciones } from '../src/data/instituciones'
import { marcar, pareceIncidente } from '../src/data/marcas'
import { respuestasDe } from '../src/data/respuestas'
import { afectadas, cuentaUnoNuevo, diceQueEsOtro, respuestasA } from '../src/data/titulares'
import { baseLocal } from './base-local'
import { ajenas, aludidas, atacadas } from './titulares-ejemplos'
import { abren, noAbren } from './titulares-revisados'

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

  test.each(abren)('revisado: %s', (titular, ids) => {
    expect(afectadas(titular, '2026-12-23').sort().join()).toBe(ids)
  })
  test('ninguno de los que se inventaron para engañarlas abre un caso', () => {
    const acusan = noAbren.flatMap(({ titular, dia, admite }) => {
      const abiertos = afectadas(titular, dia).filter(
        (id) => !id.startsWith('(') && !admite.includes(id),
      )
      return abiertos.length ? [`${abiertos}: ${titular}`] : []
    })
    expect(acusan).toEqual([])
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
    ['SAT dice que su base de datos se encuentra íntegra tras hackeo', 'ileso'],
    ['Es falso el supuesto hackeo a la SAT, aclara la institución', 'niega'],
    ['Hackeo a la SAT: el superintendente lo descarta', 'niega'],
    ['Caída del portal de la SAT no fue por un ciberataque', 'niega'],
    ['Mindef afirma no tener evidencia de hackeo', 'niega'],
    ['SAT opera con normalidad y sin hackeos', 'niega'],
    ['INE confirma intentos de ciberataque pero no hay afectación en los sistemas', 'ileso,intento'],
    ['Frustran ciberataque a la SAT', 'intento'],
    ['INE sufre ciberataque sin afectación a sus usuarios', ''],
    ['Circulan correos con virus tras el ciberataque a la SAT', ''],
    ['SAT confirma hackeo', ''],
    ['Renap confirma hackeo, pero descarta robo de datos', 'sinRobo'],
    ['SAT no descarta hackeo a sus sistemas', ''],
    ['Hackeo a la SAT no fue falso', ''],
    ['SAT niega haber pagado por el hackeo', ''],
    ['SAT descarta pagar tras el ciberataque', ''],
    ['MP no investiga el hackeo a la SAT', ''],
  ])('«%s»: %p', (titular, respuesta) => {
    expect(respuestasDe(marcar(titular)).join()).toBe(respuesta)
  })
  test('se sabe si lo dice la propia entidad', () => {
    expect(respuestasA('SAT y Renap niegan un hackeo', 'renap').hablaElla).toBe(true)
    expect(respuestasA('Gobierno niega el hackeo a la SAT', 'sat').hablaElla).toBe(false)
  })
  test.each([
    ['Banco Industrial niega que hackeo a Banrural afectara a sus clientes', 'banrural'],
    ['MP descarta que hackeo al TSE afectara investigación', 'tse'],
    ['Renap niega que datos filtrados de la SAT provengan de su base', 'sat'],
    ['Claro niega haber filtrado datos del Renap', 'renap'],
    ['Detenido niega haber hackeado a la SAT', 'sat'],
    ['Capturado niega hackeo a la SAT', 'sat'],
  ])('quien niega otra cosa no niega el ataque: %s', (titular, id) => {
    expect(respuestasA(titular, id).respuestas).toEqual([])
  })
  test.each([
    'SAT niega haber sido hackeada',
    'SAT niega que el hackeo a la SAT haya ocurrido',
    'Es falso que la SAT haya sido hackeada',
  ])('este sí lo niega: %s', (titular) => {
    expect(respuestasA(titular, 'sat').respuestas).toEqual(['niega'])
    expect(afectadas(titular)).toEqual(['(sat)'])
  })
  test('lo que se niega de otra es de la otra', () => {
    const titular = 'SIB descarta que Banrural haya sufrido ciberataque'
    expect(afectadas(titular)).toEqual(['(banrural)'])
    expect(respuestasA(titular, 'sib').respuestas).toEqual([])
    expect(respuestasA(titular, 'banrural').respuestas).toEqual(['niega'])
  })
  test('el desmentido de una entidad no se le atribuye a otra', () => {
    const titular = 'Renap niega hackeo; SAT confirma ataque a sus sistemas'
    expect(respuestasA(titular, 'renap').respuestas).toEqual(['niega'])
    expect(respuestasA(titular, 'sat')).toMatchObject({ respuestas: [], loConfirma: true })
  })
})

test('«el hackeo a la SAT» puede ser uno que ya se conoce; «hackean la SAT», no', () => {
  expect(cuentaUnoNuevo('Hackeo a la SAT: qué se sabe')).toBe(false)
  for (const titular of ['Hackean la SAT', 'Nuevo hackeo a la SAT', 'SAT confirma un hackeo'])
    expect(cuentaUnoNuevo(titular)).toBe(true)
})

test('«nuevo hackeo» y «hackean por segunda vez» hablan de otro ataque', () => {
  for (const titular of ['Nuevo hackeo a la SAT', 'Hackean por segunda vez la SAT'])
    expect(diceQueEsOtro(titular)).toBe(true)
  expect(diceQueEsOtro('SAT confirma hackeo')).toBe(false)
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
