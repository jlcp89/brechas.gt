import { describe, expect, test } from 'bun:test'
import { contiene, normalizar, palabras, pareceDatoPersonal } from '../src/data/busqueda'
import { $, delServidor } from './navegador'

const encuentra = (texto: string, q: string) => contiene(normalizar(texto), palabras(q))
const fichas = async (q: string) =>
  [
    ...(await delServidor('/brechas/?q=' + encodeURIComponent(q))).querySelectorAll('#resultados a.row'),
  ].map((a) => a.getAttribute('href')!.split('/')[2])

describe('palabras de la búsqueda', () => {
  test('una sigla no aparece en mitad de otra palabra', () => {
    expect(encuentra('Un acceso indebido a la dirección', 'cc')).toBe(false)
    expect(encuentra('Corte de Constitucionalidad CC', 'cc')).toBe(true)
  })

  test('encuentra lo que va detrás de un guion y no distingue tildes ni signos', () => {
    expect(encuentra('CGN-Pronico', 'pronico')).toBe(true)
    expect(encuentra('Universidad Rafael Landívar', '¿landivar?')).toBe(true)
  })
})

describe('búsqueda de datos expuestos', () => {
  test('encuentra también las fichas que los dicen con otras palabras', async () => {
    expect(await fichas('salud')).toContain('incan-2026-09-01')
    const dpi = await fichas('dpi')
    expect(dpi).toContain('digecam-2026-04-10')
    expect(dpi).toContain('embajadamexico-2019-04-19')
  })
})

describe('datos personales en el buscador', () => {
  test('reconoce un DPI, un teléfono, una tarjeta o un correo, y no un año ni una entidad', () => {
    for (const dato of [
      '1234567890101',
      '1234 56789 0101',
      '5555-1234',
      '4111 1111 1111 1111',
      'a@b.gt',
    ])
      expect([dato, pareceDatoPersonal(dato)]).toEqual([dato, true])
    for (const q of ['2026', 'cemaco 2026', 'Decreto 57-2008', 'dpi'])
      expect([q, pareceDatoPersonal(q)]).toEqual([q, false])
  })

  test('el Worker tampoco busca un DPI: explica dónde mirar', async () => {
    const pagina = await delServidor('/brechas/?q=1234567890101')
    expect($('#empty .titular', pagina).textContent).toContain('no puedes buscar tu DPI')
    expect($('#empty a[href="/mis-empresas/"]', pagina)).not.toBeNull()
    expect(pagina.querySelector('#resultados a.row')).toBeNull()
  })
})

describe('entidades sin ficha', () => {
  test('quien busca la SAT llega a los ciberataques confirmados', async () => {
    const pagina = await delServidor('/brechas/?q=SAT')
    expect($('#empty .sugerencia', pagina).textContent).toContain('reconoció un ciberataque')
    expect($('#empty .sugerencia a', pagina).getAttribute('href')).toBe('/ataques/')
  })

  test('una entidad con ficha no manda allí', async () => {
    expect(
      (await delServidor('/brechas/?q=cemaco')).querySelector('main a[href="/ataques/"]'),
    ).toBeNull()
  })
})
