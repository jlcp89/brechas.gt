import { describe, expect, test } from 'bun:test'
import { contiene, normalizar, palabras, pareceDatoPersonal } from '../src/data/busqueda'
import { $, delServidor } from './navegador'

const encuentra = (texto: string, q: string) => contiene(normalizar(texto), palabras(q))
const fichas = async (q: string) =>
  [
    ...(await delServidor('/brechas/verificadas/?q=' + encodeURIComponent(q))).querySelectorAll(
      '#resultados a.row',
    ),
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
    expect(dpi).toContain('digecam-2026-04-09')
    expect(dpi).toContain('embajadamexico-2019-04-19')
    expect(await fichas('tarjeta de crédito')).toEqual(['embajadamexico-2019-04-19'])
  })

  test('no cuenta los que la ficha descarta ni los que nadie ha confirmado', async () => {
    // Cemaco y Facebook dicen que no salieron contraseñas, y la base de Kingo estaba «sin contraseña».
    expect(await fichas('contraseña')).toEqual(['digecam-2026-04-09'])
    expect(await fichas('pasaporte')).toEqual(['embajadamexico-2019-04-19'])
    expect(await fichas('salud')).not.toContain('facebook-2021-04-03')
    expect(await fichas('dpi')).not.toContain('usac-2026-04-27')
  })

  test('buscar una entidad no lleva a la ficha de otra que solo la nombra para descartarla', async () => {
    // En la del Minex, el canciller niega que se comprometiera la base del Renap.
    expect(await fichas('Renap')).toEqual([])
    expect(await fichas('apostillas')).toEqual(['minex-2022-09-27'])
  })

  test('da las mismas brechas que anuncia la guía de ese dato', async () => {
    for (const [q, ruta] of [
      ['dpi', '/guias/dpi/'],
      ['contraseñas', '/guias/contrasena/'],
      ['tarjeta', '/guias/tarjeta/'],
    ]) {
      const enlaces = (await delServidor(ruta)).querySelectorAll('article a[href^="/brecha/"]')
      const anunciadas = [...enlaces].map((a) => a.getAttribute('href')!.split('/')[2])
      expect([q, (await fichas(q)).sort()]).toEqual([q, [...new Set(anunciadas)].sort()])
    }
  })

  test('las demás palabras se buscan en todo el texto', async () => {
    expect(await fichas('periodistas')).toContain('defensa-2023-07-01')
  })
})

test('encuentra una entidad por la sigla con la que se la conoce', async () => {
  expect(await fichas('URL')).toEqual(['landivar-2026-04-27'])
  expect(await fichas('Mindef')).toEqual(['defensa-2023-07-01'])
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
  test('quien cuenta lo que le ha pasado llega a las guías', async () => {
    const pagina = await delServidor('/brechas/?q=' + encodeURIComponent('me robaron la cuenta'))
    expect($('#empty .sugerencia a', pagina).getAttribute('href')).toBe('/guias/')
  })

  test('quien busca la SAT llega a los ciberataques confirmados', async () => {
    // También si hay casos sin verificar que coinciden: entonces va encima de la lista.
    for (const ruta of ['/brechas/?q=SAT', '/brechas/verificadas/?q=SAT']) {
      const pagina = await delServidor(ruta)
      expect($('#resultados .sugerencia', pagina).textContent).toContain('reconoció un ciberataque')
      expect($('#resultados .sugerencia a', pagina).getAttribute('href')).toBe('/ataques/')
    }
  })

  test('una entidad con ficha no manda allí', async () => {
    expect(
      (await delServidor('/brechas/?q=cemaco')).querySelector('main a[href="/ataques/"]'),
    ).toBeNull()
  })
})
