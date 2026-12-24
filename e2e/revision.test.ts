import { beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { elegir, revisar } from '../scripts/revision.mjs'
import type { Fila } from '../src/data/casos'
import { origenes } from '../src/data/origenes'
import { recoger, type Pedir } from '../src/data/recoger'
import { versionReglas } from '../src/data/titulares'
import { enMemoria } from './memoria'
import { raiz } from './navegador'

// Todo inventado.
type Decision = 'si' | 'no' | null
let numero = 0
const noticia = (dia: string, titulo: string, entidades: string, decision: Decision = null) =>
  ({
    fila: ++numero,
    url: `https://lahora.gt/nota-${numero}/`,
    origen: 'lahora',
    dia,
    titulo,
    autor: null,
    grupo: null,
    dominio: null,
    entidades,
    datos: null,
    visto: '2026-03-10T03:00:00.000Z',
    decision,
  }) satisfies Fila & { fila: number; decision: Decision }

describe('lo que espera una decisión', () => {
  test('separa las fuentes nuevas de las que ya se publican y no enseña las rechazadas', () => {
    const [caso, ...otros] = revisar(
      [
        noticia('2026-01-05', 'Hackean la SAT', 'sat', 'si'),
        noticia('2026-01-06', 'SAT confirma hackeo', 'sat'),
        noticia('2026-01-07', 'Hackean el Renap', 'renap', 'no'),
      ],
      [],
    )
    expect(otros).toEqual([])
    expect(caso.publicadas.map(({ titulo }) => titulo)).toEqual(['Hackean la SAT'])
    expect(caso.nuevas.map(({ titulo }) => titulo)).toEqual(['SAT confirma hackeo'])
  })
  test('avisa si la noticia saldría también en otro caso', () => {
    const casos = revisar([noticia('2026-01-05', 'Hackeo a la SAT y al INE', 'sat,ine')], [])
    expect(casos.map(({ caso, tambien }) => [caso.id, tambien]).sort()).toEqual([
      ['ine-2026-01-05', ['sat-2026-01-05']],
      ['sat-2026-01-05', ['ine-2026-01-05']],
    ])
    const pedidos = casos.map(({ caso, codigo }) => `${caso.id}:${codigo}`)
    expect(elegir(casos, pedidos)).toHaveLength(1)
  })
  test('no se aprueba un caso que cambió después de mostrarlo', () => {
    const primera = noticia('2026-01-05', 'Hackean la SAT', 'sat')
    const vistos = revisar([primera], [])
    const pedido = `sat-2026-01-05:${vistos[0].codigo}`
    expect(elegir(vistos, [pedido]).map(({ fila }: { fila: number }) => fila)).toEqual([primera.fila])
    const despues = revisar([primera, noticia('2026-01-06', 'SAT confirma hackeo', 'sat')], [])
    expect(() => elegir(despues, [pedido])).toThrow('ha cambiado')
    expect(() => elegir(vistos, ['sat-2026-01-05'])).toThrow('necesita su código')
    expect(() => elegir(vistos, ['ine-2026-01-05:abcdef'])).toThrow('no espera')
  })
})

test('el sitio solo lee lo aprobado', () => {
  const codigo = readFileSync(join(raiz, 'src/data/no-verificadas.ts'), 'utf8')
  expect(codigo).toContain("WHERE decision = 'si' AND (")
})

describe('al recoger', () => {
  let { sqlite, db } = enMemoria()
  beforeEach(() => {
    ;({ sqlite, db } = enMemoria())
  })
  const [anuncios] = origenes.find(({ id }) => id === 'ransomware')!.urls
  const publica = (nombre: string, description = 'Una empresa de Guatemala'): Pedir => {
    const anuncio = {
      post_title: nombre,
      group_name: 'grupoinventado',
      discovered: '2026-03-04 15:00:00+00:00',
      country: 'GT',
      website: '',
      description,
    }
    return async () => new Response(JSON.stringify([anuncio]))
  }
  const leer = async (pedir: Pedir) => {
    sqlite.exec('DELETE FROM lecturas')
    await recoger(db, pedir, new Date('2026-03-10T12:00:00Z'))
    return sqlite.query('SELECT decision, decidido FROM hallazgos').all()
  }
  const decidir = (decision: string) =>
    sqlite.query('UPDATE hallazgos SET decision = ?, decidido = ?').run(decision, '2026-03-10')

  test('lo nuevo espera; lo decidido se conserva mientras no cambie', async () => {
    expect(await leer(publica('Uno'))).toEqual([{ decision: null, decidido: null }])
    for (const decision of ['si', 'no']) {
      decidir(decision)
      expect(await leer(publica('Uno'))).toEqual([{ decision, decidido: '2026-03-10' }])
    }
  })
  test('si el origen cambia lo que dice, vuelve a esperar', async () => {
    await leer(publica('Uno'))
    decidir('si')
    expect(await leer(publica('Uno', 'De Guatemala. Leaked data: passports'))).toEqual([
      { decision: null, decidido: null },
    ])
  })
  test('unas reglas nuevas no cambian a quién nombra lo ya aprobado', async () => {
    const momento = '2026-03-10T11:00:00.000Z'
    const direcciones = origenes.flatMap(({ urls, historial = [] }) => [...urls, ...historial])
    expect(direcciones).toContain(anuncios)
    for (const url of direcciones)
      sqlite.query('INSERT INTO lecturas VALUES (?, ?, ?, NULL)').run(url, momento, momento)
    const guardar = sqlite.query(
      'INSERT INTO hallazgos (url, origen, dia, titulo, entidades, reglas, visto, decision) ' +
        "VALUES (?, 'lahora', '2026-03-03', 'Hackeo a la SAT', 'usac', ?, '', ?)",
    )
    guardar.run('https://lahora.gt/a/', versionReglas - 1, 'si')
    guardar.run('https://lahora.gt/b/', versionReglas - 1, null)
    await recoger(db, publica('Uno'), new Date('2026-03-10T12:00:00Z'))
    expect(sqlite.query('SELECT entidades, reglas FROM hallazgos ORDER BY url').all()).toEqual([
      { entidades: 'usac', reglas: versionReglas },
      { entidades: 'sat', reglas: versionReglas },
    ])
  })
})
