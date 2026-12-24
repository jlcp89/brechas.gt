import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { $, abrir, conEstilos, delServidor, raiz } from './navegador'

describe('cabecera y apartados', () => {
  test('el menú es el mismo en todas las páginas y marca dónde estás', async () => {
    const menu = (pagina: ParentNode) =>
      [...pagina.querySelectorAll('header nav a')].map((a) => a.getAttribute('href'))
    const estandares = await delServidor('/estandares/')
    expect($('header nav a[href="/estandares/"]', estandares).getAttribute('aria-current')).toBe('page')
    expect(menu(estandares)).toEqual(menu(await delServidor('/')))
    expect(menu(estandares)).toEqual(menu(await delServidor('/avisar/')))
  })

  test.each(['/criterios/', '/estandares/'])(
    'el índice de %s lleva a todos sus apartados',
    async (ruta) => {
      const pagina = await delServidor(ruta)
      const enlaces = [...pagina.querySelectorAll('.indice a')]
      const apartados = [...pagina.querySelectorAll('article h2')]
      expect(enlaces.map((a) => a.getAttribute('href'))).toEqual(apartados.map((h2) => '#' + h2.id))
      expect(enlaces.map((a) => a.textContent)).toEqual(apartados.map((h2) => h2.textContent))
    },
  )

  test('el icono de un enlace externo no puede caer solo a otra línea', async () => {
    for (const ruta of ['/estandares/', '/ataques/', '/no-verificadas/', '/criterios/', '/guias/dpi/'])
      for (const enlace of (await delServidor(ruta)).querySelectorAll('main a[target="_blank"]'))
        expect(enlace.innerHTML).not.toMatch(/\s<span class="externo"/)
  })

  test('nada queda fuera del árbol de accesibilidad hasta bajar por la página', async () => {
    // Con content-visibility: auto, Chrome no da a los lectores de pantalla lo que no se ve todavía.
    for (const [hoja, selector] of [
      ['global', 'footer'],
      ['contexto', '.contexto'],
    ]) {
      const css = await Bun.file(join(raiz, `src/styles/${hoja}.css`)).text()
      const [, regla] = css.split(`\n${selector} {`)
      expect(regla.split('}')[0]).not.toContain('content-visibility')
    }
  })
})

test('todas las páginas de texto empiezan con la vuelta a la portada', async () => {
  for (const ruta of [
    '/avisar/',
    '/criterios/',
    '/aviso-legal/',
    '/estandares/',
    '/ataques/',
    '/no-verificadas/',
    '/guias/',
  ])
    expect([ruta, !!$('main a.back[href="/"]', await delServidor(ruta))]).toEqual([ruta, true])
})

describe('guías', () => {
  test('cada una enumera todas las brechas que anuncia', async () => {
    const indice = await delServidor('/guias/')
    for (const enlace of indice.querySelectorAll('.lista-guias a')) {
      const anunciadas = Number(enlace.querySelector('span')!.textContent!.match(/\d+/)?.[0] ?? 0)
      const guia = await delServidor(enlace.getAttribute('href')!)
      expect([
        enlace.getAttribute('href'),
        guia.querySelectorAll('#casos ~ p + ul > li > a[href^="/brecha/"]').length,
      ]).toEqual([enlace.getAttribute('href'), anunciadas])
    }
  })
})

test('el formulario dice cómo recibir respuesta y que también sirve para fallos de este sitio', async () => {
  const texto = $('main', await delServidor('/avisar/')).textContent!.replace(/\s+/g, ' ')
  expect(texto).toContain('Solo podemos responderte si escribes un correo en el aviso')
  expect(texto).toContain('fallo de seguridad de este sitio')
  expect(texto).not.toContain('No podemos responderte')
})

test('la página de error ayuda a seguir', async () => {
  const pagina = await delServidor('/no-existe/')
  for (const ruta of ['/brechas/', '/empresas/', '/guias/'])
    expect($(`main a[href="${ruta}"]`, pagina)).not.toBeNull()
})

test('en una pantalla de 320 un nombre largo no empuja la fecha fuera de su fila', async () => {
  // «Constitucionalidad» no se puede partir: ocupaba sitio de la fecha y la flecha se salía.
  await abrir('/empresas/')
  const columnas = () =>
    getComputedStyle($('#empresas a.row')).gridTemplateColumns.replace(/\s+/g, '').replace(')', ') ')
  expect(await conEstilos([320, 375], columnas)).toEqual([
    'minmax(0,1fr) 50px76px',
    'minmax(0,1fr) 18%29%15px',
  ])
})
