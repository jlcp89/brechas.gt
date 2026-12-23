import { beforeAll, describe, expect, test } from 'bun:test'
import { avisos, iniciativa, locales, suspension, tecnicos, tratados } from '../src/data/estandares'
import { enlaceWeb } from '../src/data/enlace-web'
import { $, abrir } from './navegador'

const normas = [...locales, ...tratados, ...tecnicos]

beforeAll(() => abrir('/estandares/'))

describe('estándares internacionales', () => {
  test('la página enlaza al texto de cada norma', () => {
    const enlaces = [...document.querySelectorAll('main a')].map((a) => a.getAttribute('href'))
    for (const { url } of [...normas, ...avisos]) {
      expect(() => enlaceWeb(url)).not.toThrow()
      expect(enlaces).toContain(url)
    }
  })

  test('no da por inconstitucional una ley que solo está suspendida', () => {
    expect(locales.find((n) => n.url === suspension)!.texto).toContain('forma provisional')
    expect($('main').textContent).not.toContain('inconstitucional')
  })

  test('la noticia enlazada también dice que la suspensión es provisional', () => {
    expect(suspension).toContain('provisional')
  })

  test('no presenta una iniciativa como si fuera ley', () => {
    expect(locales.find((n) => n.url === iniciativa)!.texto).toContain('no es ley')
  })

  test('los apartados que enlazan las fichas y las guías existen', () => {
    for (const id of ['guatemala', 'avisar']) expect(document.getElementById(id)).not.toBeNull()
  })
})
