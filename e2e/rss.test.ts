import { beforeAll, describe, expect, test } from 'bun:test'

interface Novedad {
  titulo: string
  enlace: string
  id: string
  texto: string
}
let novedades: Novedad[]
let fichas: {
  url: string
  titulo: string
  cambios: { dia: string; motivo: string }[]
}[]
const pedir = (ruta: string) => Bun.fetch(process.env.E2E_URL + ruta)

beforeAll(async () => {
  const xml = await (await pedir('/rss.xml')).text()
  const canal = new DOMParser().parseFromString(xml, 'text/xml')
  const leer = (item: Element, etiqueta: string) => item.getElementsByTagName(etiqueta)[0].textContent!
  novedades = [...canal.getElementsByTagName('item')].map((item) => ({
    titulo: leer(item, 'title'),
    enlace: leer(item, 'link'),
    id: leer(item, 'guid'),
    texto: leer(item, 'description'),
  }))
  fichas = ((await (await pedir('/datos/brechas.json')).json()) as { brechas: typeof fichas }).brechas
})

describe('canal RSS', () => {
  test('una ficha corregida llega como novedad y dice qué cambió', () => {
    const corregidas = novedades.filter(({ titulo }) => titulo.startsWith('Corregida: '))
    expect(corregidas.length).toBeGreaterThan(0)
    for (const { titulo, enlace, texto } of corregidas) {
      const ficha = fichas.find((f) => f.url === enlace)!
      expect(titulo).toBe('Corregida: ' + ficha.titulo)
      expect(texto).toStartWith(ficha.cambios[0].motivo)
    }
  })

  test('solo se anuncian como corregidas las que lo están', () => {
    for (const { titulo, enlace } of novedades) {
      const { cambios } = fichas.find((f) => f.url === enlace)!
      expect(titulo.startsWith('Corregida: ')).toBe(cambios.length > 0)
    }
  })

  test('solo una corrección cambia el identificador: revisarla sin tocar nada no es noticia', () => {
    for (const { id, enlace } of novedades) {
      const [ultimo] = fichas.find((f) => f.url === enlace)!.cambios
      expect(id).toBe(ultimo ? `${enlace}#${ultimo.dia}` : enlace)
    }
    expect(new Set(novedades.map(({ id }) => id)).size).toBe(novedades.length)
  })
})
