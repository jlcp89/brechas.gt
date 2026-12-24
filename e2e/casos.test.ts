import { describe, expect, test } from 'bun:test'
import { enTexto } from '../src/data/apa'
import { agruparCasos, idDe, quienLoDice, retirados, type Fila } from '../src/data/casos'
import { buscarCasos, casosALaVista } from '../src/data/filtros'
import { instituciones } from '../src/data/instituciones'

// Todo inventado: ni las noticias ni los anuncios existen.
let numero = 0
const noticia = (dia: string, titulo: string, entidades = 'sat', origen = 'lahora'): Fila => ({
  url: `https://lahora.gt/nota-${++numero}/`,
  origen,
  dia,
  titulo,
  autor: 'Pérez, A.',
  grupo: null,
  entidades,
  visto: '2026-03-10T03:00:00.000Z',
})
const anuncio = (dia: string, nombre: string, entidades = '', grupo = 'Inventado'): Fila => ({
  ...noticia(dia, nombre, entidades, 'ransomware'),
  url: `https://www.ransomware.live/id/${++numero}`,
  autor: null,
  grupo,
})

describe('agrupar lo recogido en casos', () => {
  test('junta lo que se dice de una entidad en unas mismas semanas, del más reciente al más antiguo', () => {
    const casos = agruparCasos(
      [
        noticia('2026-01-05', 'Hackeo a la SAT'),
        noticia('2026-02-20', 'SAT confirma hackeo', 'sat', 'prensalibre'),
        noticia('2026-08-01', 'Nuevo hackeo a la SAT'),
        noticia('2026-03-01', 'Hackeo al Renap', 'renap'),
      ],
      [],
    )
    expect(casos.map(({ id, fuentes }) => [id, fuentes.length])).toEqual([
      ['sat-2026-08-01', 1],
      ['renap-2026-03-01', 1],
      ['sat-2026-01-05', 2],
    ])
  })
  test('un titular con dos entidades cuenta para las dos', () => {
    const casos = agruparCasos([noticia('2026-01-05', 'Hackeo a la SAT y al INE', 'sat,ine')], [])
    expect(casos.map(({ id }) => id).sort()).toEqual(['ine-2026-01-05', 'sat-2026-01-05'])
  })
  test('de un grupo se publica el nombre que da; de la prensa, solo entidades conocidas', () => {
    const casos = agruparCasos(
      [anuncio('2026-01-05', 'La Tuerca, S. A.'), noticia('2026-01-05', 'Hackeo a una tienda', '')],
      [],
    )
    expect(casos).toHaveLength(1)
    expect(casos[0]).toMatchObject({ id: 'la-tuerca-s-a-2026-01-05', nombre: 'La Tuerca, S. A.' })
  })
  test('la misma noticia en dos direcciones se cita una vez', () => {
    const repetida = [noticia('2026-01-05', 'Hackeo a la SAT'), noticia('2026-01-05', 'Hackeo a la SAT')]
    expect(agruparCasos(repetida, [])[0].fuentes).toHaveLength(1)
  })
  test('el mismo nombre escrito de otra forma es la misma entidad', () => {
    const filas = [
      anuncio('2026-01-05', 'La Tuerca'),
      anuncio('2026-01-20', 'LA TUERCA', '', 'Otro'),
      anuncio('2026-01-20', '中国'),
    ]
    const casos = agruparCasos(filas, [])
    expect(casos.map(({ id, nombre }) => [id, nombre])).toEqual([
      ['中国-2026-01-20', '中国'],
      ['la-tuerca-2026-01-05', 'La Tuerca'],
    ])
    expect(casos[1].grupos).toEqual(['Inventado', 'Otro'])
  })
})

describe('los ya comprobados no salen', () => {
  const comprobado = [{ entidad: 'sat', fecha: '2026-01-10' }]
  const quedan = (...filas: Fila[]) => agruparCasos(filas, comprobado).length
  test('ni lo que se dijo antes ni lo que cuenta después la prensa', () => {
    expect(quedan(noticia('2026-01-05', 'Hackeo a la SAT'))).toBe(0)
    expect(quedan(noticia('2026-06-01', 'SAT investiga hackeo'))).toBe(0)
    expect(quedan(noticia('2026-08-01', 'SAT investiga hackeo'))).toBe(1)
  })
  test('un anuncio de un grupo meses después es otro caso', () => {
    expect(quedan(anuncio('2026-02-01', 'sat.gob.gt', 'sat'))).toBe(0)
    expect(quedan(anuncio('2026-06-01', 'sat.gob.gt', 'sat'))).toBe(1)
  })
  test('el de una entidad no quita los de otra', () => {
    expect(quedan(noticia('2026-01-10', 'Hackeo al Renap', 'renap'))).toBe(1)
  })
  test('los retirados a mano se escriben como en el registro', () => {
    const ids = new Set(instituciones.map(({ id }) => id))
    for (const { entidad, fecha } of retirados) {
      expect(fecha).toMatch(/^20\d\d-\d\d-\d\d$/)
      if (/^[a-z]+$/.test(entidad)) expect(ids).toContain(entidad)
    }
  })
  test('las entidades de «Ciberataques confirmados» se reconocen por su nombre', () => {
    expect(idDe('Superintendencia de Administración Tributaria (SAT)')).toBe('sat')
    expect(idDe('Tribunal Supremo Electoral (TSE)')).toBe('tse')
    expect(idDe('Varias páginas del Gobierno')).toBeUndefined()
  })
})

describe('quién lo dice', () => {
  const frase = (...filas: Fila[]) => quienLoDice(agruparCasos(filas, [])[0])
  test('un grupo', () => {
    expect(frase(anuncio('2026-01-05', 'La Tuerca'))).toBe(
      'Lo anunció el grupo de atacantes Inventado, según Ransomware.live',
    )
  })
  test('la prensa', () => {
    expect(frase(noticia('2026-01-05', 'Hackeo a la SAT'))).toBe('Lo publicó La Hora')
    expect(
      frase(
        noticia('2026-01-05', 'Hackeo a la SAT'),
        noticia('2026-01-06', 'SAT niega hackeo', 'sat', 'agn'),
        noticia('2026-01-07', 'SAT, sin hackeo', 'sat', 'prensalibre'),
      ),
    ).toBe('Lo publicaron La Hora, la AGN y Prensa Libre')
  })
  test('los dos', () => {
    expect(
      frase(
        anuncio('2026-01-05', 'sat.gob.gt', 'sat'),
        anuncio('2026-01-06', 'SAT', 'sat', 'Otro'),
        noticia('2026-01-06', 'Hackeo a la SAT'),
      ),
    ).toBe(
      'Lo anunciaron los grupos de atacantes Inventado y Otro, según Ransomware.live. También lo publicó La Hora',
    )
  })
})

test.each([
  ['SAT niega hackeo a sus sistemas', true],
  ['SAT descarta un ciberataque', true],
  ['Renap asegura que no fue hackeado', true],
  ['SAT dice que su base de datos se encuentra íntegra tras hackeo', true],
  ['SAT confirma hackeo', false],
  ['SAT niega haber pagado por el hackeo', false],
  ['SAT descarta pagar tras el ciberataque', false],
])('«%s»: ¿la entidad lo niega? %p', (titulo, negado) => {
  expect(agruparCasos([noticia('2026-01-05', titulo)], [])[0].respuesta).toBe(
    negado ? 'La entidad lo niega' : null,
  )
})

test('si la entidad reconoce el intento pero no daños, también se dice', () => {
  const respuesta = (titulo: string) => agruparCasos([noticia('2026-01-05', titulo)], [])[0].respuesta
  expect(respuesta('INE confirma intentos de ciberataque pero no hay afectación en los sistemas')).toBe(
    'Según el titular, no hubo afectación',
  )
  expect(respuesta('INE sufre ciberataque sin afectación a sus usuarios')).toBeNull()
})

describe('las fuentes', () => {
  const cita = (fila: Fila) => enTexto(agruparCasos([fila], [])[0].fuentes[0], '')
  test('un anuncio se cita por Ransomware.live y dice de qué grupo es', () => {
    const texto = cita(anuncio('2026-01-05', 'La Tuerca'))
    expect(texto).toStartWith(
      'Ransomware.live. (2026, 5 de enero). La Tuerca [Anuncio del grupo Inventado]. Recuperado el',
    )
  })
  test('una noticia lleva quién la firma, el medio y el día en que se leyó, en hora de Guatemala', () => {
    const texto = cita(noticia('2026-01-05', 'Hackeo a la SAT'))
    expect(texto).toStartWith('Pérez, A. (2026, 5 de enero). Hackeo a la SAT. La Hora. Recuperado el')
    expect(agruparCasos([noticia('2026-01-05', 'Hackeo')], [])[0].fuentes[0].recuperada).toBe(
      '2026-03-09',
    )
  })
})

describe('debajo de la lista del registro', () => {
  const casos = Array.from({ length: 8 }, (_, i) => ({
    dia: i < 6 ? '2026-01-0' + (i + 1) : '2025-01-01',
    texto: i % 2 ? 'renap grupo uno' : 'sat grupo dos',
  }))
  test('sin buscar nada se ven los cinco últimos', () => {
    expect(casosALaVista(casos, {})).toEqual(casos.slice(0, 5))
    expect(casosALaVista(casos, { orden: 'antiguas' })).toHaveLength(5)
  })
  test('al buscar o elegir un año, todos los que coinciden', () => {
    expect(casosALaVista(casos, { anio: '2026' })).toHaveLength(6)
    expect(casosALaVista(casos, { q: 'RENAP' })).toHaveLength(4)
    expect(casosALaVista(casos, { q: 'grupo dos', anio: '2025' })).toHaveLength(1)
  })
  test('con un filtro que no se les puede aplicar no se ve ninguno, pero se cuentan los que coinciden', () => {
    for (const filtro of [{ riesgo: 'Alto' }, { sector: 'salud' }, { publicas: true }] as const)
      expect(casosALaVista(casos, { ...filtro, q: 'renap' })).toEqual([])
    expect(buscarCasos(casos, { riesgo: 'Alto', q: 'renap' })).toHaveLength(4)
  })
})
