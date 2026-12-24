import { beforeAll, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { $, abrir, conEstilos, escribir, hasta, sinAlmacen } from './navegador'

const campo = () => $<HTMLInputElement>('#empresa')
const estado = () => $('#estado').textContent!
const boton = (id: string) => $<HTMLButtonElement>(`#todas [data-entidad="${id}"]`)
const visibles = () =>
  [...document.querySelectorAll<HTMLElement>('#todas li:not([hidden]) button')].map(
    (b) => b.dataset.entidad!,
  )
const marcada = (id: string) => boton(id).getAttribute('aria-pressed') === 'true'
const pulsar = async (id: string) => {
  const antes = marcada(id)
  boton(id).click()
  await hasta(() => marcada(id) !== antes)
}
let todas: string[]

beforeAll(async () => {
  await abrir('/mis-empresas/')
  todas = visibles()
})
beforeEach(async () => {
  escribir(campo(), '')
  await hasta(() => visibles().length === todas.length)
  for (const id of todas) if (marcada(id)) await pulsar(id)
})

describe('al marcar entidades', () => {
  test('las demás siguen a la vista y en su sitio para elegir la siguiente', async () => {
    expect(todas.length).toBeGreaterThan(10)
    for (const id of ['cemaco', 'usac', 'claro']) {
      await pulsar(id)
      expect(visibles()).toEqual(todas)
    }
    expect(localStorage.getItem('mis-empresas')).toBe('["cemaco","usac","claro"]')
    // El buscador no recibe el foco: en el móvil abriría el teclado encima de la lista.
    expect(document.activeElement).not.toBe(campo())
  })

  test('se ofrecen todas las del registro', async () => {
    const res = await fetch(process.env.E2E_URL + '/datos/registro.json')
    const { e } = (await res.json()) as { e: [string][] }
    expect(todas.toSorted()).toEqual(e.map(([id]) => id).toSorted())
  })

  test('la lista se guarda solo en el navegador y los logos no la delatan', async () => {
    await pulsar('cemaco')
    expect(estado()).toMatch(/^Cemaco está en tu lista\. Suma \d+ datos tuyos que pudieron salir\.$/)
    expect($('#casos a').getAttribute('href')).toStartWith('/brecha/cemaco-')
    // Pedir los logos sueltos revelaría al servidor qué entidades ha marcado cada persona.
    expect(document.querySelectorAll('#mias img')).toHaveLength(0)
    for (const logo of document.querySelectorAll<HTMLElement>('#mias .logo-mia')) {
      expect(logo.style.backgroundImage).toContain('/logos/todos.avif')
      expect(logo.style.backgroundImage).not.toContain('cemaco')
    }
  })

  test('junta los datos expuestos en todas sus brechas', async () => {
    await pulsar('cemaco')
    const antes = Number($('#cuantos').textContent)
    expect($('#de-donde').textContent).toBe('datos tuyos en 1 entidad')
    expect($('#resumen').textContent).toBe(`${antes} datos tuyos pudieron salir. Ver cuáles`)
    await pulsar('incan')
    expect($('#de-donde').textContent).toBe('datos tuyos al juntar 2 entidades')
    expect(Number($('#cuantos').textContent)).toBe(antes + 1)
    expect($('#circulando .nuevo').textContent).toContain('SaludInstituto de Cancerología')
  })

  test('una entidad de la que no se sabe qué salió no cuenta como si sumara datos', async () => {
    await pulsar('cemaco')
    await pulsar('landivar')
    expect($('#de-donde').textContent).toBe('datos tuyos en 1 entidad')
    expect($('.cruce + #sin-detalle').hidden).toBe(false)
    expect($('#sin-detalle a').getAttribute('href')).toBe('/empresa/landivar/')
  })

  test('en el móvil, una barra al pie cuenta lo que suma sin dejar de marcar', async () => {
    await pulsar('cemaco')
    const barra = () => {
      const { display, position } = getComputedStyle($('#resumen'))
      return display === 'none' ? display : position
    }
    expect(await conEstilos([390, 1280], barra)).toEqual(['sticky', 'none'])
    expect(document.getElementById($('#resumen').getAttribute('href')!.slice(1))).not.toBeNull()
  })

  test('sin datos conocidos no muestra un cero', async () => {
    await pulsar('claro')
    expect($('#cuantos').textContent).toBe('?')
    expect($('#resumen').textContent).toBe('Ver qué se sabe')
  })

  test('al quitar la última, desaparece el resultado', async () => {
    await pulsar('cemaco')
    for (const id of ['#lista', '#resumen', '#vaciar']) expect($(id).hidden).toBe(false)
    await pulsar('cemaco')
    expect(estado()).toBe('Cemaco ya no está en tu lista.')
    expect(localStorage.getItem('mis-empresas')).toBeNull()
    for (const id of ['#lista', '#resumen', '#vaciar']) expect($(id).hidden).toBe(true)
  })

  test('borrar la lista las desmarca todas', async () => {
    await pulsar('cemaco')
    await pulsar('usac')
    // happy-dom no trae confirm: si se responde que no, todo sigue igual.
    let respuesta = false
    Object.assign(window, { confirm: () => respuesta })
    $('#vaciar').click()
    expect(todas.filter(marcada)).toHaveLength(2)
    respuesta = true
    $('#vaciar').click()
    expect(todas.filter(marcada)).toEqual([])
    expect(localStorage.getItem('mis-empresas')).toBeNull()
  })
})

test('si el navegador no deja guardar nada, la lista dura lo que la visita y lo avisa', () =>
  sinAlmacen(async () => {
    await pulsar('mintrab')
    expect(marcada('mintrab')).toBe(true)
    expect($('#resumen').hidden).toBe(false)
    expect(estado()).toContain('se borrará al salir')
    await pulsar('mintrab')
    expect($('#lista').hidden).toBe(true)
  }))

describe('al escribir', () => {
  const buscar = async (texto: string, aviso: string) => {
    escribir(campo(), texto)
    await hasta(() => estado().startsWith(aviso))
  }

  test('la lista se acorta y, al marcar, vuelve a verse entera', async () => {
    await buscar('cance', '1 entidad coincide.')
    expect(visibles()).toEqual(['incan'])
    await pulsar('incan')
    expect(campo().value).toBe('')
    expect(visibles()).toEqual(todas)
  })

  test('encuentra una entidad por su sigla, también si ya está marcada', async () => {
    await pulsar('usac')
    await buscar('USAC', '1 entidad coincide.')
    expect(visibles()).toEqual(['usac'])
    expect(marcada('usac')).toBe(true)
    await buscar('URL', '1 entidad coincide.')
    expect(visibles()).toEqual(['landivar'])
  })

  test('al marcarla con el teclado sigue a la vista, y con el dedo la página no se mueve', async () => {
    const mover = spyOn(boton('landivar'), 'scrollIntoView')
    for (const [detail, veces] of [
      [1, 0],
      [0, 1],
    ]) {
      const antes = marcada('landivar')
      await buscar('landi', '1 entidad coincide.')
      boton('landivar').dispatchEvent(new MouseEvent('click', { bubbles: true, detail }))
      await hasta(() => marcada('landivar') !== antes)
      expect(mover).toHaveBeenCalledTimes(veces)
    }
  })

  test('Intro marca la primera que coincide', async () => {
    await buscar('landivar', '1 entidad coincide.')
    $<HTMLFormElement>('#anadir').requestSubmit()
    await hasta(() => marcada('landivar'))
    expect(visibles()).toEqual(todas)
  })

  test('si se equivoca en una letra propone la parecida, y si no consta lo dice', async () => {
    await buscar('cemako', 'No tenemos ninguna brecha de «cemako». ¿Es una de estas?')
    expect(visibles()).toEqual(['cemaco'])
    await buscar('zapatería', 'No tenemos ninguna brecha de «zapatería». Puede que no haya')
    expect(visibles()).toEqual([])
  })
})
