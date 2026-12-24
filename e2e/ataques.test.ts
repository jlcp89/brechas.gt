import { beforeAll, describe, expect, test } from 'bun:test'
import { ataques, cuando, sinDocumento } from '../src/data/ataques'
import { enlaceWeb } from '../src/data/enlace-web'
import { $, abrir, delServidor } from './navegador'

const todos = [...ataques, ...sinDocumento]
/** Webs del Estado, la agencia de noticias del Gobierno y las cuentas de X de las propias entidades. */
const oficial =
  /^https:\/\/(([\w-]+\.)+(gob|mil)\.gt|agn\.gt|x\.com\/(MPguatemala|OJGuatemala|MineducGT|MinSaludGuate|claroguatemala)\/status)\//

beforeAll(() => abrir('/ataques/'))

describe('ciberataques confirmados', () => {
  test('todas las fuentes de la lista principal son oficiales', () => {
    for (const { fuentes } of ataques) {
      expect(fuentes.length).toBeGreaterThan(0)
      for (const [, url] of fuentes) expect(url).toMatch(oficial)
    }
  })

  test('los que solo constan en la prensa están aparte y también enlazan a su fuente', () => {
    for (const { fuentes } of sinDocumento) {
      expect(fuentes.length).toBeGreaterThan(0)
      for (const [, url] of fuentes) expect(url).not.toMatch(oficial)
    }
  })

  test('la página muestra cada ataque con su entidad, su fecha y todos sus enlaces', () => {
    const elementos = [...document.querySelectorAll('.ataques > li')]
    expect(elementos.length).toBe(todos.length)
    todos.forEach(({ entidad, fecha, fuentes, ficha }, i) => {
      expect($('h3', elementos[i]).textContent).toBe(entidad)
      expect($('time', elementos[i]).getAttribute('datetime')).toBe(fecha)
      const enlaces = [...elementos[i].querySelectorAll('.sources a')].map((a) => a.getAttribute('href'))
      expect(enlaces.toSorted()).toEqual(fuentes.map(([, url]) => url).toSorted())
      const suFicha = elementos[i].querySelector('p a')?.getAttribute('href')
      expect(suFicha).toBe(ficha && `/brecha/${ficha}/`)
    })
  })

  test('van del más reciente al más antiguo y ningún enlace se repite ni engaña', () => {
    for (const lista of [ataques, sinDocumento]) {
      const fechas = lista.map(({ fecha }) => fecha)
      expect(fechas).toEqual(fechas.toSorted().reverse())
    }
    const urls = todos.flatMap(({ fuentes }) => fuentes.map(([, url]) => url))
    for (const url of urls) expect(() => enlaceWeb(url)).not.toThrow()
    expect(new Set(urls).size).toBe(urls.length)
  })

  test('las fichas enlazadas existen en el registro', async () => {
    const fichas = todos.flatMap(({ ficha }) => ficha ?? [])
    expect(fichas.length).toBeGreaterThan(0)
    for (const ficha of fichas) {
      const { status } = await fetch(new URL(`/brecha/${ficha}/`, process.env.E2E_URL))
      expect([ficha, status]).toEqual([ficha, 200])
    }
  })

  test('si solo se sabe el mes, no inventa el día', () => {
    expect(cuando('2022-09')).toBe('septiembre de 2022')
    expect(cuando('2026-08-10')).toBe('10 de agosto de 2026')
  })

  test('explica por qué otras cifras hablan de billones', () => {
    expect($('a[href="#cifras"]')).not.toBeNull()
    expect(document.getElementById('cifras')).not.toBeNull()
  })

  test('se llega desde la portada y desde el pie de cualquier página', async () => {
    expect($('.accesos a[href="/ataques/"]', await delServidor('/'))).not.toBeNull()
    expect($('footer a[href="/ataques/"]', await delServidor('/criterios/'))).not.toBeNull()
  })
})
