import { expect, test } from 'bun:test'
import { agrupar, citar, esBuscado, limpiar } from '../scripts/leer-aviso.mjs'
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

test('las fuentes solo pueden enlazar páginas web', () => {
  expect(() => enlaceWeb('https://www.prensalibre.com/')).not.toThrow()
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'https://banco.es@malo.test/', 'nada'])
    expect(() => enlaceWeb(url)).toThrow()
})
