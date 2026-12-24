import { describe, expect, test } from 'bun:test'
import { cuando, enTexto, ordenar, referencia, type Fuente } from '../src/data/apa'
import { datos, datosConGuia } from '../src/data/guias'
import { $, abrir, conEstilos, delServidor } from './navegador'

const dia = '2026-12-23'
const url = 'https://ejemplo.gt/nota/'
const nota: Fuente = {
  autor: 'Assardo, L.',
  publicada: '2026-04-28',
  titulo: 'Guatemala bajo asedio digital',
  medio: 'Vector Crítico',
  url,
}
const recuperado = `Recuperado el 23 de diciembre de 2026 de ${url}`
const cursivas = (fuente: Fuente) =>
  referencia(fuente, dia)
    .filter(({ cursiva }) => cursiva)
    .map(({ texto }) => texto)

describe('referencias APA', () => {
  test('en una web, la cursiva es para el título', () => {
    expect(enTexto(nota, dia)).toBe(
      `Assardo, L. (2026, 28 de abril). Guatemala bajo asedio digital. Vector Crítico. ${recuperado}`,
    )
    expect(cursivas(nota)).toEqual([nota.titulo])
  })

  test('en un periódico, para el nombre del periódico', () => {
    const fuente = { ...nota, medio: 'Prensa Libre' }
    expect(enTexto(fuente, dia)).toContain(`${nota.titulo}. Prensa Libre. Recuperado`)
    expect(cursivas(fuente)).toEqual(['Prensa Libre'])
  })

  test('una institución que publica en su web no se nombra dos veces', () => {
    const autor = 'Superintendencia de Bancos'
    expect(enTexto({ autor, medio: autor, titulo: 'Historial crediticio', url }, dia)).toBe(
      `Superintendencia de Bancos. (s.f.). Historial crediticio. ${recuperado}`,
    )
  })

  test('de una ley o un documento dice el número y el formato', () => {
    const ley = { ...nota, titulo: 'Ley de Acceso', detalle: '(Decreto 57-2008) [Archivo PDF]' }
    expect(enTexto(ley, dia)).toContain('). Ley de Acceso (Decreto 57-2008) [Archivo PDF]. Vector')
  })

  test('un título en inglés lleva su traducción y se pronuncia en inglés', () => {
    const fuente = { ...nota, titulo: 'Data leaked', traduccion: 'Datos filtrados' }
    expect(enTexto(fuente, dia)).toContain('). Data leaked [Datos filtrados]. Vector Crítico.')
    expect(referencia(fuente, dia).filter(({ lang }) => lang)).toEqual([
      { texto: 'Data leaked', cursiva: true, lang: 'en' },
    ])
  })

  test('no duplica el punto si el título ya termina en uno o en una pregunta', () => {
    for (const titulo of ['¿Qué es el CUI?', 'Lo dice la embajada de EE. UU.'])
      expect(enTexto({ ...nota, titulo }, dia)).toContain(titulo + ' Vector Crítico.')
  })

  test('si nadie la firma, empieza por el título', () => {
    expect(enTexto({ ...nota, autor: null }, dia)).toStartWith(
      'Guatemala bajo asedio digital. (2026, 28 de abril). Vector Crítico.',
    )
  })

  test('no inventa el día ni el mes que faltan', () => {
    expect(cuando('2022-10')).toBe('2022, octubre')
    expect(cuando('2024')).toBe('2024')
    expect(cuando(null)).toBe('s.f.')
  })

  test('van por orden alfabético y, de un mismo autor, de la más antigua a la más reciente', () => {
    const lista = [
      { ...nota, autor: 'Zúñiga, A.' },
      nota,
      { ...nota, publicada: '2026-04-27' },
      { ...nota, autor: null, titulo: 'El caso' },
      { ...nota, autor: 'Álvarez, N.' },
    ]
    expect(ordenar(lista).map((f) => (f.autor ?? f.titulo) + f.publicada!.slice(-3))).toEqual([
      'Álvarez, N.-28',
      'Assardo, L.-27',
      'Assardo, L.-28',
      'El caso-28',
      'Zúñiga, A.-28',
    ])
  })
})

/** Páginas para hacer algo, como denunciar o compartir. No se citan para afirmar nada. */
const servicio = /^https:\/\/(fiscaliavirtual\.mp\.gob\.gt|wa\.me)\//

describe('las páginas', () => {
  test('los títulos en cursiva se leen como texto, no como el punto rojo de la portada', async () => {
    const estilo = (selector: string) => {
      const { display, width } = getComputedStyle($(selector))
      return [display, width]
    }
    await abrir('/')
    expect(await conEstilos([1280], () => estilo('header i'))).toEqual([['inline-block', '7px']])
    const [ficha] = (await delServidor('/brechas/verificadas/')).querySelectorAll('#resultados a.row')
    await abrir(ficha.getAttribute('href')!)
    // happy-dom deja vacío lo que ninguna regla cambia.
    for (const selector of ['.sources i', '#cita i'])
      expect([selector, ...(await conEstilos([390], () => estilo(selector)))]).toEqual([
        selector,
        ['', ''],
      ])
  })

  test('la primera línea de cada referencia empieza en el borde, sin salirse de la pantalla', async () => {
    const sangria = () => {
      const { paddingLeft, textIndent } = getComputedStyle($('.sources li'))
      return [paddingLeft, textIndent]
    }
    for (const ruta of ['/ataques/', '/estandares/', datosConGuia[datos[0]].ruta]) {
      await abrir(ruta)
      expect([ruta, ...(await conEstilos([390], sangria))]).toEqual([ruta, ['28px', '-28px']])
    }
  })

  test('dan la referencia de todo lo que citan, y siempre la misma', async () => {
    const lista = await delServidor('/brechas/verificadas/')
    const entidades = await delServidor('/empresas/')
    const rutas = [
      ...[...lista.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href')!),
      ...[...entidades.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href')!),
      ...datos.map((dato) => datosConGuia[dato].ruta),
      '/guias/',
      '/ataques/',
      '/estandares/',
    ]
    const vistas = new Map<string, string>()
    for (const ruta of rutas) {
      const pagina = await delServidor(ruta)
      const citadas = new Set<string>()
      for (const elemento of pagina.querySelectorAll('.sources li')) {
        const enlace = elemento.querySelector('a')!.getAttribute('href')!
        const [texto] = elemento.textContent!.trim().split(' Recuperado el ')
        citadas.add(enlace)
        expect([enlace, texto]).toEqual([enlace, vistas.get(enlace) ?? texto])
        vistas.set(enlace, texto)
      }
      for (const enlace of pagina.querySelectorAll('main a[target="_blank"]')) {
        const href = enlace.getAttribute('href')!
        if (!servicio.test(href)) expect([ruta, citadas.has(href), href]).toEqual([ruta, true, href])
      }
    }
    // La portada resume tres estándares y remite a su página, que tiene las referencias.
    const resumen = (await delServidor('/')).querySelectorAll('.contexto a[target="_blank"]')
    expect(resumen).toHaveLength(3)
    for (const enlace of resumen) expect([...vistas.keys()]).toContain(enlace.getAttribute('href')!)
    expect(vistas.size).toBeGreaterThan(100)
  })
})
