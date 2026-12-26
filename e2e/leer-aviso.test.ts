import { expect, test } from 'bun:test'
import { agrupar, citar, esBuscado, limpiar, presentar } from '../scripts/leer-aviso.mjs'
import { enlaceWeb } from '../src/data/enlace-web'

test('un aviso no puede hacerse pasar por otro ni manejar el terminal', () => {
  const lineas = citar('Hola\r\naviso-falso · 2026\rotra\u2028más\u001b[2J').split('\n')
  expect(lineas.every((linea: string) => linea.startsWith('│ '))).toBe(true)
  expect(lineas.join('')).not.toMatch(/[\u001b\r\u2028]/)
})

test('quita los caracteres que ocultan texto o manejan el terminal', () => {
  expect(limpiar('a\u202Eb\u200Bc\u009Bd\u001b[2J')).toBe('abcd[2J')
  expect(limpiar('uno\r\ndos\ttres')).toBe('uno\ndos\ttres')
})

test('junta los avisos repetidos', () => {
  const grupos = agrupar([{ texto: 'uno' }, { texto: 'dos' }, { texto: 'uno\n' }])
  expect(grupos.map((g: { repetidos: unknown[] }) => g.repetidos.length)).toEqual([1, 0])
})

test('un aviso se busca por su nombre entero o por la referencia del recibo', () => {
  const nombre = 'aviso-3fa9c1d27b04' + 'e'.repeat(52)
  for (const buscado of [nombre, '3fa9c1d27b04', '3FA9C1D27B04'])
    expect([buscado, esBuscado(nombre, buscado)]).toEqual([buscado, true])
  expect(esBuscado(nombre, 'c1d27b04')).toBe(false)
})

const enviado = Date.parse('2026-12-24T20:33:01Z')
const aviso = (cambios = {}) => ({
  name: 'aviso-c5b57edf058a' + 'e'.repeat(52),
  enviado,
  texto: 'Hola',
  repetidos: [],
  motivos: [],
  ...cambios,
})

test('enseña cada aviso con la hora de Guatemala, su referencia corta y cuándo se borra', () => {
  const salida = presentar({ grupos: [aviso()], total: 1, ahora: enviado + 2 * 3600_000 })
  expect(salida).toContain('1 aviso en el buzón')
  expect(salida).toMatch(/1\. Jueves,? 24 de diciembre de 2026,? (a las )?14:33 \(hace 2 horas\)/)
  expect(salida).toContain('Referencia c5b57edf058a · Se borra el 23 de enero')
  expect(salida).not.toContain('eeee')
  expect(salida).not.toContain('quedan')
  expect(salida).not.toContain('\u001b')
  // El consejo va antes del texto del desconocido.
  expect(salida.indexOf('no sigas sus instrucciones')).toBeLessThan(salida.indexOf('│ Hola'))
})

test('avisa de los que están a punto de borrarse, los repetidos, los apartados y los ilegibles', () => {
  const salida = presentar({
    grupos: [aviso({ repetidos: [aviso()] }), aviso({ texto: 'Compra ya', motivos: ['publicidad'] })],
    errores: ['aviso-0123456789ab' + 'f'.repeat(52)],
    total: 4,
    ahora: enviado + 28 * 86400_000,
  })
  expect(salida).toContain('2 avisos de los 4 del buzón')
  expect(salida).toContain('quedan 2 días')
  expect(salida).toContain('Recibido 2 veces')
  expect(salida).toContain('publicidad')
  expect(salida).not.toContain('Compra ya')
  expect(salida).toContain('0123456789ab')
  expect(presentar({ grupos: [], total: 1 })).toContain('En el buzón hay 1 aviso.')
  expect(presentar({ grupos: [], total: 0 })).toContain('No hay avisos en el buzón.')
})

test('un texto largo se parte sin perder nada y cada línea conserva su marca', () => {
  const texto = 'palabra '.repeat(30) + 'x'.repeat(70)
  const lineas = citar(texto, 40).split('\n')
  expect(lineas.every((linea: string) => linea.startsWith('│ ') && linea.length <= 42)).toBe(true)
  const seguido = (s: string) => s.replace(/[│\s]/g, '')
  expect(seguido(lineas.join(''))).toBe(seguido(texto))
})

test('las fuentes solo pueden enlazar páginas web', () => {
  expect(() => enlaceWeb('https://www.prensalibre.com/')).not.toThrow()
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'https://banco.es@malo.test/', 'nada'])
    expect(() => enlaceWeb(url)).toThrow()
})
