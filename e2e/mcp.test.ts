import { describe, expect, test } from 'bun:test'
import { ipNueva } from './navegador'

// Con una IP propia, las búsquedas no gastan el límite de otros tests.
const ip = ipNueva()

/** Entidades de las fichas que devuelve la herramienta. */
async function empresas(argumentos: Record<string, unknown>): Promise<string[]> {
  const res = await Bun.fetch(process.env.E2E_URL + '/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'search_breaches', arguments: argumentos },
    }),
  })
  const { result } = (await res.json()) as {
    result: { structuredContent: { notices: { company: string }[] } }
  }
  return result.structuredContent.notices.map((ficha) => ficha.company)
}

describe('búsqueda de /mcp', () => {
  test('encuentra los datos afectados con las palabras en cualquier orden', async () => {
    const trabajo = ['Ministerio de Trabajo']
    expect(await empresas({ company: 'trabajo', affectedData: 'DPI teléfono' })).toEqual(trabajo)
    expect(await empresas({ company: 'trabajo', affectedData: 'telefono dpi' })).toEqual(trabajo)
  })

  test('encuentra una entidad aunque falten palabras de su nombre', async () => {
    const landivar = ['Universidad Rafael Landívar']
    expect(await empresas({ company: 'universidad landivar' })).toEqual(landivar)
    expect(await empresas({ company: 'landívar universidad' })).toEqual(landivar)
  })

  test('encuentra una institución por su sigla', async () => {
    expect(await empresas({ company: 'USAC' })).toContain('Universidad de San Carlos')
    expect(await empresas({ company: 'URL' })).toEqual(['Universidad Rafael Landívar'])
  })

  test('no da por expuesto un dato que la ficha descarta', async () => {
    expect(await empresas({ affectedData: 'contraseña' })).toEqual(['Digecam'])
  })

  test('descarta las fichas en las que falta alguna palabra', async () => {
    expect(await empresas({ company: 'trabajo', affectedData: 'DPI pasaporte' })).toEqual([])
    expect(await empresas({ company: 'universidad cemaco' })).toEqual([])
  })
})
