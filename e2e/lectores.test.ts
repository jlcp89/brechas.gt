import { describe, expect, test } from 'bun:test'
import { diaLocal, leer, leerNota } from '../src/data/lectores'

// Todos los ejemplos son inventados: ni las noticias ni los anuncios existen.
const rss = (...items: string[]) =>
  `<?xml version="1.0"?><rss version="2.0"><channel><title>Medio</title>${items.join('')}</channel></rss>`
const item = (titulo: string, resto = '') =>
  `<item><title>${titulo}</title><link>https://medio.gt/nota/</link>` +
  `<pubDate>Tue, 03 Mar 2026 15:00:00 +0000</pubDate>${resto}</item>`

describe('canales RSS', () => {
  test('solo guarda los titulares que hablan de un ataque', () => {
    const canal = rss(item('Ciberataque a una cooperativa'), item('Suben las tarifas del agua'))
    expect(leer(canal)).toEqual([
      {
        url: 'https://medio.gt/nota/',
        dia: '2026-03-03',
        titulo: 'Ciberataque a una cooperativa',
        autor: undefined,
      },
    ])
  })
  test('limpia el título: entidades, etiquetas, caracteres invisibles y sección', () => {
    const sucio = '<![CDATA[Hackeo  a <b>Banco&nbsp;Uno</b> &#8220;hoy&#8221;\u202E\u200B | Nacional]]>'
    expect(leer(rss(item(sucio)))[0].titulo).toBe('Hackeo a Banco Uno “hoy”')
  })
  test('un título que esconde una etiqueta como texto no la conserva', () => {
    expect(leer(rss(item('Hackeo &lt;script&gt;alert(1)&lt;/script&gt; a un banco')))[0].titulo).toBe(
      'Hackeo alert(1) a un banco',
    )
  })
  test('la firma de dos nombres va como en APA y las demás, como estén', () => {
    const autor = (nombre: string) =>
      leer(rss(item('Hackeo a un banco', `<dc:creator><![CDATA[${nombre}]]></dc:creator>`)))[0].autor
    expect(autor('Ana Pérez')).toBe('Pérez, A.')
    expect(autor('Ana Lucía Pérez Gómez')).toBe('Ana Lucía Pérez Gómez')
    expect(autor('Redacción Digital')).toBe('Redacción Digital')
    expect(autor('')).toBeUndefined()
  })
  test('el día de la dirección manda sobre el de publicación, y se quitan los parámetros de campaña', () => {
    const nota =
      '<item><title>Hackeo a un banco</title>' +
      '<link>https://medio.gt/2026/03/02/nota/?utm_source=rss&amp;id=7</link>' +
      '<pubDate>Tue, 03 Mar 2026 15:00:00 +0000</pubDate></item>'
    expect(leer(rss(nota))[0]).toMatchObject({
      url: 'https://medio.gt/2026/03/02/nota/?id=7',
      dia: '2026-03-02',
    })
  })
  test('los parámetros que cambian en cada lectura no guardan dos veces la misma noticia', () => {
    const nota = (clave: string) =>
      '<item><title>Hackeo a un banco</title>' +
      `<link>https://medio.gt/nota/?swpmtx=${clave}&#038;swpmtxnonce=${clave}</link>` +
      '<pubDate>Tue, 03 Mar 2026 15:00:00 +0000</pubDate></item>'
    const direcciones = leer(rss(nota('a1'), nota('b2'))).map(({ url }) => url)
    expect(direcciones).toEqual(['https://medio.gt/nota/', 'https://medio.gt/nota/'])
  })
  test('sin dirección o sin fecha no hay nada que citar', () => {
    const sinFecha = '<item><title>Hackeo a un banco</title><link>https://medio.gt/nota/</link></item>'
    const sinDireccion = '<item><title>Hackeo a un banco</title><link>nota</link></item>'
    expect(leer(rss(sinFecha, sinDireccion))).toEqual([])
  })
})

describe('mapas del sitio', () => {
  test('el de noticias trae el título y la fecha', () => {
    const mapa =
      '<urlset xmlns="x"><url><loc>https://medio.gt/hackeo-banco/</loc><news:news>' +
      '<news:publication_date>2026-03-04T02:00:00Z</news:publication_date>' +
      '<news:title>Hackeo a un banco</news:title></news:news></url></urlset>'
    expect(leer(mapa)).toMatchObject([
      { url: 'https://medio.gt/hackeo-banco/', dia: '2026-03-03', titulo: 'Hackeo a un banco' },
    ])
  })
  test('en los demás, el título sale de la dirección y queda por comprobar', () => {
    const mapa =
      '<urlset xmlns="x"><url><loc>https://medio.gt/ciberataque-a-un-banco/</loc>' +
      '<lastmod>2026-03-04T12:00:00Z</lastmod></url>' +
      '<url><loc>https://medio.gt/suben-las-tarifas/</loc><lastmod>2026-03-04</lastmod></url></urlset>'
    expect(leer(mapa)).toEqual([
      {
        url: 'https://medio.gt/ciberataque-a-un-banco/',
        dia: '2026-03-04',
        titulo: 'ciberataque a un banco',
        autor: undefined,
        provisional: true,
      },
    ])
  })
  test('de la noticia se toman el título y el día', () => {
    const html =
      '<h1 class="t">Ciberataque a un <em>banco</em></h1><time class="f" datetime="2026-03-03T10:00">'
    expect(leerNota(html)).toEqual({ titulo: 'Ciberataque a un banco', dia: '2026-03-03' })
    expect(leerNota(html.replace('datetime', 'dateTime'))?.dia).toBe('2026-03-03')
    expect(leerNota('<h1>Sin fecha</h1>')).toBeUndefined()
  })
})

describe('anuncios de los grupos de atacantes', () => {
  const anuncio = {
    post_title: 'Ferretería La Tuerca',
    group_name: 'grupoinventado',
    discovered: '2026-03-04 03:30:00.000000+00:00',
    country: 'GT',
    website: 'https://www.latuerca.gt/',
    description: 'Tenemos 40 GB',
    post_url: 'http://inventado.onion/x',
  }
  const leerUno = (cambios: object) => leer(JSON.stringify([{ ...anuncio, ...cambios }]))

  test('guarda a quién nombran, quién lo dice y cuándo, en hora de Guatemala', () => {
    expect(leerUno({})).toEqual([
      {
        url: 'https://www.ransomware.live/id/' + btoa('Ferreter\u00c3\u00ada La Tuerca@grupoinventado'),
        dia: '2026-03-03',
        titulo: 'Ferretería La Tuerca',
        grupo: 'Grupoinventado',
        dominio: 'latuerca.gt',
        datos: '',
      },
    ])
  })
  test('de su mensaje solo guarda qué clases de datos enumera', () => {
    const description = 'Vendemos tornillos.\nLeaked data:\n- passports\n- medical\n- secretos de Juan'
    const [{ datos, ...resto }] = leerUno({ description })
    expect(datos).toBe('salud,pasaportes')
    expect(JSON.stringify(resto)).not.toMatch(/tornillos|passports|Juan/)
    expect(leerUno({ description: null })[0].datos).toBe('')
  })
  test('nunca guarda el mensaje del grupo ni su dirección', () => {
    const guardado = JSON.stringify(leerUno({}))
    expect(guardado).not.toContain('40 GB')
    expect(guardado).not.toContain('onion')
  })
  test('descarta los de otros países, aunque el origen los dé por guatemaltecos', () => {
    expect(leerUno({ country: 'MX' })).toEqual([])
    const description = 'Offices in Guatemala'
    expect(leerUno({ website: 'seguros.com.bo', description })).toEqual([])
    expect(leerUno({ post_title: 'seguros.hn', website: '', description })).toEqual([])
  })
  test('tiene que verse que son de Guatemala: por el dominio, el nombre, el anuncio o porque se conocen', () => {
    const sinDominio = { website: '' }
    const generico = { website: 'latuerca.com' }
    for (const dudoso of [sinDominio, generico, { ...generico, description: null }])
      expect(leerUno(dudoso)).toEqual([])
    for (const claro of [
      { ...sinDominio, post_title: 'latuerca.com.gt' },
      { ...sinDominio, description: 'La Tuerca tiene su sede en Ciudad de Guatemala' },
      { ...generico, description: 'A leading Guatemalan hardware store' },
      { ...generico, post_title: 'La Tuerca GUATEMALA' },
      { website: 'https://www.granjazul.com/' },
      { ...sinDominio, post_title: 'granjazul.com' },
    ])
      expect(leerUno(claro)).toHaveLength(1)
  })
  test('descarta los nombres tapados con asteriscos', () => {
    expect(leerUno({ post_title: 'F**** L* T*****' })).toEqual([])
  })
  test('si el nombre es una dirección, deja solo el dominio', () => {
    expect(leerUno({ post_title: 'https://www.latuerca.gt/inicio' })[0].titulo).toBe('latuerca.gt')
  })
  test('uno mal formado no impide leer los demás', () => {
    const rotos = [
      {},
      { ...anuncio, group_name: '' },
      { ...anuncio, post_title: null },
      { ...anuncio, discovered: 'ayer' },
    ]
    expect(leer(JSON.stringify([...rotos, anuncio]))).toHaveLength(1)
  })
})

test('una página de error no se confunde con un canal vacío', () => {
  expect(() => leer('<!doctype html><title>Un momento…</title>')).toThrow('formato')
  expect(() => leer('{"message":"error"}')).toThrow('formato')
})
test('el día se cuenta en hora de Guatemala', () => {
  expect(diaLocal(new Date('2026-03-04T05:59:00Z'))).toBe('2026-03-03')
  expect(diaLocal(new Date('2026-03-04T06:00:00Z'))).toBe('2026-03-04')
})
