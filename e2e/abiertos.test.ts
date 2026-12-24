import { beforeAll, describe, expect, test } from 'bun:test'
import { $, delServidor } from './navegador'

interface Ficha {
  id: string
  url: string
  cambios: { dia: string; motivo: string }[]
  fuentes: { titulo: string; url: string }[]
  citas: string[]
}
let fichas: Ficha[]
let campos: Record<string, string>
let csv: string
const pedir = (ruta: string) => Bun.fetch(process.env.E2E_URL + ruta)

/** Las celdas de un CSV con las reglas de la RFC 4180. */
function leerCsv(texto: string) {
  const filas: string[][] = [[]]
  for (const [, citada, simple, fin] of texto.matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n)/g)) {
    filas.at(-1)!.push(citada?.replaceAll('""', '"') ?? simple)
    if (fin !== ',') filas.push([])
  }
  return filas.slice(0, -1)
}

beforeAll(async () => {
  const json = (await (await pedir('/datos/brechas.json')).json()) as {
    campos: Record<string, string>
    brechas: Ficha[]
  }
  fichas = json.brechas
  campos = json.campos
  csv = await (await pedir('/datos/brechas.csv')).text()
})

describe('descarga de los datos', () => {
  test('lleva todas las fichas de la lista, en el mismo orden', async () => {
    const lista = [...(await delServidor('/brechas/verificadas/')).querySelectorAll('#resultados a.row')]
    expect(fichas.map((b) => `/brecha/${b.id}/`)).toEqual(lista.map((a) => a.getAttribute('href')!))
  })

  test('cada una lleva las fuentes y los cambios que enseña su página', async () => {
    for (const { id, url, cambios, fuentes, citas } of fichas) {
      const pagina = await delServidor(`/brecha/${id}/`)
      expect($('link[rel="canonical"]', pagina).getAttribute('href')).toBe(url)
      const enlaces = [...pagina.querySelectorAll('#fuentes + ul a')].map((a) => a.getAttribute('href')!)
      expect(fuentes.map((f) => f.url).toSorted()).toEqual(enlaces.toSorted())
      expect(citas).toHaveLength(fuentes.length)
      const visibles = pagina.querySelector('#fuentes + ul')!.textContent!.replace(/\s+/g, ' ')
      for (const [i, cita] of citas.entries()) {
        expect(cita).toContain(fuentes[i].titulo)
        expect(cita).toEndWith(fuentes[i].url)
        expect(visibles).toContain(cita)
        expect(csv).toContain(cita.replaceAll('"', '""'))
      }
      const enseñados = [...pagina.querySelectorAll('#cambios + ul li')]
      expect(cambios).toHaveLength(enseñados.length)
      for (const [i, { dia, motivo }] of cambios.entries()) {
        expect($('time', enseñados[i]).getAttribute('datetime')).toBe(dia)
        expect(enseñados[i].textContent).toContain(motivo)
        expect(csv).toContain(`${dia}: ${motivo}`)
      }
    }
  })

  test('la hoja de cálculo tiene las mismas fichas y Excel lee sus tildes', async () => {
    const bytes = await (await pedir('/datos/brechas.csv')).bytes()
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const [columnas, ...filas] = leerCsv(csv.replace(/^\ufeff/, ''))
    expect(columnas).toContain('se_hizo_publico')
    expect(filas.map((fila) => fila[0])).toEqual(fichas.map((b) => b.id))
    for (const fila of filas) expect(fila).toHaveLength(columnas.length)
  })

  test('explica todos sus campos, también en la página', async () => {
    const [columnas] = leerCsv(csv.replace(/^\ufeff/, ''))
    expect(Object.keys(campos)).toEqual(columnas)
    expect(Object.keys(fichas[0])).toEqual(columnas)
    const filas = [...(await delServidor('/criterios/')).querySelectorAll('.campos dt')]
    expect(filas.map((dt) => dt.textContent!.trim())).toEqual(columnas)
  })

  test('otra web puede leerlos desde el navegador', async () => {
    for (const ruta of ['/datos/brechas.csv', '/datos/brechas.json'])
      expect((await pedir(ruta)).headers.get('access-control-allow-origin')).toBe('*')
  })

  test('ninguna celda empieza como una fórmula', () => {
    for (const celda of leerCsv(csv.replace(/^\ufeff/, '')).flat())
      expect(celda).not.toMatch(/^[=+\-@\t]/)
  })

  test('los criterios explican cómo descargarlos y que el registro es parcial', async () => {
    const criterios = await delServidor('/criterios/')
    for (const ruta of ['/datos/brechas.csv', '/datos/brechas.json'])
      expect($(`a[href="${ruta}"][download]`, criterios)).not.toBeNull()
    expect($('#usar + p', criterios).textContent).toContain('no sirve')
  })
})

describe('descarga de los ataques', () => {
  test('lleva los de la página, en el mismo orden y con sus fuentes', async () => {
    const pagina = await delServidor('/ataques/')
    for (const ruta of ['/datos/ataques.csv', '/datos/ataques.json'])
      expect($(`a[href="${ruta}"][download]`, pagina)).not.toBeNull()
    const { ataques, campos: suyos } = (await (await pedir('/datos/ataques.json')).json()) as {
      ataques: { entidad: string; fuentes: string[]; citas: string[] }[]
      campos: Record<string, string>
    }
    const texto = pagina.querySelector('main')!.textContent!.replace(/\s+/g, ' ')
    let desde = 0
    for (const { entidad, fuentes, citas } of ataques) {
      const aqui = texto.indexOf(entidad, desde)
      expect([entidad, aqui >= desde]).toEqual([entidad, true])
      desde = aqui
      for (const url of fuentes) expect(pagina.querySelector(`a[href="${url}"]`)).not.toBeNull()
      for (const cita of citas) expect(texto).toContain(cita)
    }
    const hoja = (await (await pedir('/datos/ataques.csv')).text()).replace(/^\ufeff/, '')
    const [columnas, ...filas] = leerCsv(hoja)
    expect(columnas).toEqual(Object.keys(suyos))
    expect(filas.map((fila) => fila[1])).toEqual(ataques.map((a) => a.entidad))
  })
})
