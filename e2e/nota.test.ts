import { describe, expect, test } from 'bun:test'
import { corregir, elegirLeidas, leerNoticias, revisar, sqlNotas } from '../scripts/revision.mjs'
import { agruparCasos, type Fila } from '../src/data/casos'
import { deLista, leerCuerpo } from '../src/data/cuerpo'
import { datosEnNota, proponer } from '../src/data/datos-nota'
import { origenes } from '../src/data/origenes'
import { enMemoria } from './memoria'

// Todas las noticias son inventadas.
const relleno =
  'La entidad fue consultada por este medio y respondió que su equipo técnico revisa lo ocurrido desde primera hora. ' +
  'Los servicios en línea funcionaban con normalidad al cierre de esta nota, según su oficina de comunicación.'
const pagina = (clase: string, cuerpo: string) =>
  `<html><nav><p>Roban pasaportes en otra parte</p></nav><h1>Hackean la SAT</h1>
  <div class="otra ${clase} mas"><div><p>${relleno}</p></div>${cuerpo}</div>
  <div class="relacionadas"><p>Filtran historiales médicos de un hospital</p></div></html>`

describe('el cuerpo de una noticia', () => {
  test('cada medio dice dónde empieza el suyo', () => {
    for (const { id, cuerpo } of origenes) {
      if (id === 'ransomware') continue
      expect([id, typeof cuerpo]).toEqual([id, 'string'])
      expect(leerCuerpo(pagina(cuerpo!, '<p>Fin &amp; punto.</p>'), id)).toEqual([
        relleno,
        'Fin & punto.',
      ])
    }
  })
  test('sin menús, guiones, pies ni enlaces a otras noticias, y con sus listas y tablas', () => {
    const html = pagina(
      'td-post-content',
      `<script>var a = "<p>DPI</p>"</script><aside><p>Anuncio</p></aside>
      <p><a href="/otra/">Roban DPI de otra entidad</a></p>
      <p>Según <a href="/x/">el portal</a>, se llevaron:</p><ul><li>Datos de pacientes</li></ul>
      <table><tr><th>Contacto</th><td>teléfono</td></tr></table>`,
    )
    expect(leerCuerpo(html, 'lahora')).toEqual([
      relleno,
      'Según el portal, se llevaron:',
      deLista + 'Datos de pacientes',
      deLista + 'Contacto: teléfono',
    ])
  })
  test('si no lo encuentra o está vacío falla: no es lo mismo que no decir nada', () => {
    expect(() => leerCuerpo(pagina('otra-cosa', ''), 'lahora')).toThrow('No se encuentra el cuerpo')
    expect(() =>
      leerCuerpo('<div class="td-post-content"><p>Inicia sesión</p></div>', 'lahora'),
    ).toThrow('vacío')
    expect(() => leerCuerpo(pagina('td-post-content', ''), 'ransomware')).toThrow('No se sabe dónde')
  })
})

describe('los datos que nombra', () => {
  const leer = (parrafos: string[], ...resto: [string, string[]?]) => {
    const { propuestos, dudosos } = datosEnNota(parrafos, ...resto)
    return [propuestos, dudosos].map((lista) => lista.map(({ dato }) => dato).join())
  }
  test('los que dice que se llevaron, también en la frase que sigue', () => {
    expect(
      leer(
        [
          'Entre los datos presuntamente comprometidos de la SAT figuran NIT, CUI, direcciones y correos electrónicos.',
          'También se mencionan estados de cuenta bancarios y facturas de la SAT.',
        ],
        'sat',
      ),
    ).toEqual(['bancarios,dpi,facturas,contacto,nit,correos', ''])
    expect(
      leer(['El atacante afirma haber logrado extraer expedientes médicos de pacientes.'], 'mspas'),
    ).toEqual(['salud', ''])
  })
  test('los de una lista, según la frase que la abre', () => {
    const lista = [deLista + 'Datos de pacientes', deLista + 'Registro de nacimientos']
    expect(leer(['Los datos que podrían haber sido vulnerados son:', ...lista], 'mspas')).toEqual([
      'salud,civiles',
      '',
    ])
    expect(leer(['El ministerio atiende estos trámites:', ...lista], 'mspas')).toEqual([
      '',
      'salud,civiles',
    ])
  })
  test('lo que se llevaron de otra entidad no es suyo, aunque la frase siguiente no la nombre', () => {
    expect(
      leer(
        [
          'Hackearon a la SAT y se filtraron contraseñas.',
          'En abril fue atacada la Usac.',
          'Habrían sido extraídos datos de nóminas, CUI y fotografías.',
        ],
        'sat',
      ),
    ).toEqual(['contrasenas', 'dpi,nominas,fotografias'])
  })
  test('lo que se niega, se pregunta, se teme o se aconseja queda en duda', () => {
    for (const frase of [
      '¿Se han expuesto tarjetas bancarias?',
      'No se observaron tarjetas bancarias entre lo expuesto.',
      'La SAT descarta que se filtraran tarjetas bancarias.',
      'Recomiendan cancelar las tarjetas bancarias expuestas.',
    ])
      expect([frase, ...leer([frase], 'sat')]).toEqual([frase, '', 'tarjetas'])
  })
  test('de una noticia sobre dos, el titular decide de quién es cada dato', () => {
    const [sat, renap] = proponer(
      'Alertan de posible hackeo en registros vehiculares de la SAT e información de identidad en el Renap',
      ['sat', 'renap'],
      [
        'Afirma haber vulnerado los sistemas del Renap y de la SAT, extrayendo datos de identidad y registros vehiculares.',
      ],
    )
    expect(sat.propuestos.map(({ dato }) => dato)).toEqual(['vehiculos'])
    expect(renap.propuestos.map(({ dato }) => dato)).toEqual(['identidad'])
  })
})

describe('al revisar', () => {
  const fila = (cambios: Partial<Fila> & Record<string, unknown> = {}) => ({
    fila: 1,
    url: 'https://lahora.gt/nota/',
    origen: 'lahora',
    dia: '2026-01-05',
    titulo: 'Hackean la SAT',
    autor: null,
    grupo: null,
    dominio: null,
    entidades: 'sat',
    datos: null,
    notas: null as string | null,
    visto: '2026-03-10T03:00:00.000Z',
    decision: null as string | null,
    ...cambios,
  })
  const responde = (cuerpo: string) => async () => pagina('td-post-content', cuerpo)
  const conDatos = responde(
    '<p>Se filtraron contraseñas de la SAT. No se filtraron tarjetas bancarias.</p>',
  )
  const listar = async (
    filas: ReturnType<typeof fila>[],
    pedir: (url: string) => Promise<string> = conDatos,
  ) => {
    await leerNoticias(filas, pedir)
    const casos = revisar(filas, [])
    return { casos, pedido: `${casos[0].caso.id}:${casos[0].codigo}` }
  }

  test('la propuesta cambia los datos y el riesgo del caso', async () => {
    const { casos } = await listar([fila()])
    expect(casos[0].caso).toMatchObject({
      datos: ['contrasenas'],
      riesgo: 'Alto',
      leidas: true,
      segun: [{ quien: 'La Hora', datos: ['contrasenas'] }],
    })
  })
  test('lo que no se pudo leer no se puede aprobar', async () => {
    const { casos, pedido } = await listar([fila()], async () => {
      throw new Error('Respondió 503')
    })
    expect(casos[0].caso.leidas).toBe(false)
    expect(() => elegirLeidas(casos, [pedido])).toThrow('Respondió 503')
  })
  test('el código cambia si cambia lo que dice la noticia', async () => {
    const { pedido } = await listar([fila()])
    const { casos } = await listar([fila()], responde('<p>Se filtraron facturas de la SAT.</p>'))
    expect(() => elegirLeidas(casos, [pedido])).toThrow('ha cambiado')
  })
  test('se pueden cambiar por otros que la noticia nombre, y por ninguno más', async () => {
    const { casos, pedido } = await listar([fila()])
    const con = (datos: string, aprobados = [pedido]) =>
      corregir(casos, [`${pedido}=${datos}`], aprobados)
    expect(() => con('salud')).toThrow('Ninguna noticia')
    expect(() => con('inventado')).toThrow('no está en la tabla')
    expect(() => con('contrasenas', [])).toThrow('aprueba también')
    con('tarjetas')
    expect(elegirLeidas(casos, [pedido])[0].notas).toBe('{"sat":"tarjetas"}')
    con('')
    expect(elegirLeidas(casos, [pedido])[0].notas).toBe('{"sat":""}')
  })
  test('lo ya publicado solo se vuelve a leer al repasar, y no se lee un desmentido', async () => {
    const pedidas: string[] = []
    const pedir = async (url: string) => {
      pedidas.push(url)
      return conDatos()
    }
    const filas = (repasa: boolean) => [
      fila({ decision: 'si', repasa }),
      fila({
        fila: 2,
        url: 'https://lahora.gt/no/',
        titulo: 'SAT niega hackeo',
        entidades: '(sat)',
        repasa,
      }),
    ]
    await leerNoticias(filas(false), pedir)
    expect(pedidas).toEqual([])
    const { casos } = await listar(filas(true), pedir)
    expect(pedidas).toEqual(['https://lahora.gt/nota/'])
    expect(casos[0].nuevas).toHaveLength(2)
  })
  test('se guarda y se lee de la base de datos', async () => {
    const { sqlite } = enMemoria()
    sqlite.exec(
      "INSERT INTO hallazgos (url, origen, dia, titulo, entidades, reglas, visto) VALUES ('https://lahora.gt/nota/', 'lahora', '2026-01-05', 'Hackean la SAT', 'sat', 1, '')",
    )
    const { casos, pedido } = await listar([fila()])
    const guardado = () => sqlite.query('SELECT * FROM notas').all()
    const nota = {
      url: 'https://lahora.gt/nota/',
      entidad: 'sat',
      datos: 'contrasenas',
      leida: '2026-03-10',
    }
    for (let veces = 0; veces < 2; veces++)
      sqlite.exec(sqlNotas(elegirLeidas(casos, [pedido]), '2026-03-10')!)
    expect(guardado()).toEqual([nota])
    expect(sqlNotas([fila({ grupo: 'Uno' })], '2026-03-10')).toBeUndefined()
    // D1 no une más de cinco SELECT: muchas noticias van en uno solo.
    const muchas = Array.from({ length: 12 }, (_, i) => ({ ...casos[0].nuevas[0], fila: i + 1 }))
    expect(sqlNotas(muchas, '2026-03-10')!.match(/SELECT/g)).toHaveLength(1)
  })
})

test('lo aprobado manda sobre el titular', () => {
  const noticia = {
    url: 'https://lahora.gt/nota/',
    origen: 'lahora',
    dia: '2026-01-05',
    titulo: 'Hackers roban datos personales de la SAT',
    autor: null,
    grupo: null,
    dominio: null,
    entidades: 'sat',
    datos: null,
    visto: '2026-03-10T03:00:00.000Z',
  }
  const [sinLeer] = agruparCasos([{ ...noticia, notas: '{}' }], [])
  expect(sinLeer).toMatchObject({ leidas: false, datos: ['personales'] })
  const [leida] = agruparCasos([{ ...noticia, notas: '{"sat":""}' }], [])
  expect(leida).toMatchObject({ leidas: true, datos: [], segun: [] })
})
