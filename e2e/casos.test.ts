import { describe, expect, test } from 'bun:test'
import { enTexto } from '../src/data/apa'
import {
  agruparCasos,
  casoDe,
  quienLoDice,
  retirados,
  rutaCaso,
  tituloCaso,
  type Fila,
} from '../src/data/casos'
import { cabecera, leerNoVerificadas, ruta, type Filtros, type Orden } from '../src/data/filtros'
import { buscarCasos, casosALaVista, haySinClasificar, ordenarCasos } from '../src/data/linea'
import { instituciones, porNombre } from '../src/data/instituciones'

const rutaCasos = (filtros: Filtros) => ruta('brechas', { ...filtros, estado: 'no-verificadas' })
const cabeceraCasos = (filtros: Filtros) => cabecera({ ...filtros, estado: 'no-verificadas' })

// Todo inventado: ni las noticias ni los anuncios existen.
let numero = 0
const noticia = (dia: string, titulo: string, entidades = 'sat', origen = 'lahora'): Fila => ({
  url: `https://lahora.gt/nota-${++numero}/`,
  origen,
  dia,
  titulo,
  autor: 'Pérez, A.',
  grupo: null,
  dominio: null,
  entidades,
  datos: null,
  visto: '2026-03-10T03:00:00.000Z',
})
const anuncio = (
  dia: string,
  nombre: string,
  dominio: string | null = null,
  grupo = 'Inventado',
): Fila => ({
  ...noticia(dia, nombre, '', 'ransomware'),
  url: `https://www.ransomware.live/id/${++numero}`,
  autor: null,
  grupo,
  dominio,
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
  test('un ataque más abre otro caso', () => {
    const dias = (...filas: Fila[]) => agruparCasos(filas, []).map(({ dia }) => dia)
    const primero = noticia('2026-01-05', 'Hackean la SAT')
    const otro = (dia: string) => noticia(dia, 'Nuevo hackeo a la SAT')
    expect(dias(primero, otro('2026-01-12'))).toEqual(['2026-01-05'])
    expect(dias(primero, otro('2026-01-25'))).toEqual(['2026-01-25', '2026-01-05'])
    const grupo = (dia: string, nombre: string) => anuncio(dia, 'sat.gob.gt', 'sat.gob.gt', nombre)
    expect(dias(grupo('2026-01-05', 'Uno'), grupo('2026-02-20', 'Dos'))).toHaveLength(2)
    expect(dias(grupo('2026-01-05', 'Uno'), grupo('2026-02-20', 'Uno'))).toHaveLength(1)
  })
  test('que hackeen su cuenta de X no se junta con lo que anuncia un grupo ni con su página', () => {
    const cuenta = noticia('2026-01-05', 'Hackean cuenta de X de la SAT')
    const dias = (...filas: Fila[]) => agruparCasos(filas, []).map(({ dia }) => dia)
    expect(dias(cuenta, anuncio('2026-01-09', 'sat.gob.gt', 'sat.gob.gt', 'Uno'))).toHaveLength(2)
    expect(dias(cuenta, noticia('2026-02-05', 'Hackean página web de la SAT'))).toHaveLength(2)
    expect(dias(cuenta, noticia('2026-01-08', 'Hackean la SAT'))).toHaveLength(1)
  })
  test('un titular ambiguo es del ataque comprobado, salvo si pasaron más de tres años', () => {
    const ambiguo = noticia('2026-01-05', 'Hackeo a la SAT: qué se sabe')
    const con = (fecha: string) => agruparCasos([ambiguo], [{ entidad: 'sat', fecha }])
    expect(con('2024-01-05')).toHaveLength(0)
    expect(con('2020-03-17')).toHaveLength(1)
  })
  test('dos grupos que anuncian lo mismo el mismo día se nombran los dos', () => {
    const filas = ['Uno', 'Dos'].map((g) => anuncio('2026-01-05', 'sat.gob.gt', 'sat.gob.gt', g))
    expect(agruparCasos(filas, [])[0].grupos).toEqual(['Uno', 'Dos'])
  })
  test('el mismo nombre escrito de otra forma es la misma entidad', () => {
    const filas = [
      anuncio('2026-01-05', 'La Tuerca'),
      anuncio('2026-01-20', 'LA TUERCA', null, 'Otro'),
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

describe('de qué entidad habla un anuncio', () => {
  const caso = (...datos: Parameters<typeof anuncio>) => agruparCasos([anuncio(...datos)], [])[0]
  test('a un grupo solo se le cree el dominio, no el nombre', () => {
    const suyo = caso('2026-01-05', 'Uno', 'portal.sat.gob.gt')
    expect([suyo.entidad, suyo.tipo]).toEqual(['sat', 'publicas'])
    for (const dominio of ['otra-sat.com', null])
      expect(caso('2026-01-05', 'SAT', dominio)).toMatchObject({
        id: 'sat-inventado-2026-01-05',
        nombre: 'SAT',
        tipo: 'sin-clasificar',
      })
  })
  test('si no da un dominio, vale la que se llama igual', () => {
    for (const nombre of ['Truckslogic', 'TRUCKSLOGIC'])
      expect(caso('2026-01-05', nombre)).toMatchObject({ nombre: 'Truckslogic', tipo: 'privadas' })
    expect(caso('2026-01-05', 'instituto nacional de electrificacion').entidad).toBe('inde')
    expect(caso('2026-01-05', 'Truckslogic', 'otra.com').tipo).toBe('sin-clasificar')
  })
  test('al añadirla a las conocidas cambia su nombre, pero no la dirección de su caso', () => {
    const [desconocida, conocida] = ['latuerca.com.gt', 'vitatrac.com.gt'].map((dominio) =>
      caso('2026-01-05', dominio, dominio),
    )
    expect([desconocida.id, desconocida.nombre]).toEqual([
      'latuerca-com-gt-2026-01-05',
      'latuerca.com.gt',
    ])
    expect([conocida.id, conocida.nombre]).toEqual(['vitatrac-com-gt-2026-01-05', 'Vitatrac'])
  })
})

describe('los ya comprobados no salen', () => {
  const comprobado = [{ entidad: 'sat', fecha: '2026-01-10' }]
  const quedan = (...filas: Fila[]) => agruparCasos(filas, comprobado).length
  test('ni lo que se dijo antes ni lo que cuenta después la prensa', () => {
    expect(quedan(noticia('2026-01-05', 'Hackeo a la SAT'))).toBe(0)
    expect(quedan(noticia('2026-06-01', 'SAT investiga hackeo'))).toBe(0)
    expect(quedan(noticia('2026-08-01', 'SAT confirma hackeo'))).toBe(1)
  })
  test('«el hackeo a la SAT» es siempre ese, aunque pasen años', () => {
    expect(quedan(noticia('2027-08-01', 'Hackeo a la SAT: qué se sabe'))).toBe(0)
    expect(quedan(noticia('2027-08-01', 'Investigan el hackeo a la SAT'))).toBe(0)
    expect(
      quedan(noticia('2027-08-01', 'Hackeo a la SAT'), noticia('2027-08-02', 'Hackean la SAT')),
    ).toBe(1)
  })
  test('un anuncio de un grupo meses después es otro caso', () => {
    expect(quedan(anuncio('2026-02-01', 'sat.gob.gt'))).toBe(0)
    expect(quedan(anuncio('2026-06-01', 'sat.gob.gt'))).toBe(1)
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
    expect(porNombre('Superintendencia de Administración Tributaria (SAT)')).toBe('sat')
    expect(porNombre('Tribunal Supremo Electoral (TSE)')).toBe('tse')
    expect(porNombre('Varias páginas del Gobierno')).toBeUndefined()
  })
})

describe('ante la duda, no se acusa a nadie', () => {
  test('lo que solo se ha publicado para desmentirlo no es un caso', () => {
    const niega = noticia('2026-01-05', 'SAT descarta hackeo a sus sistemas', '(sat)')
    const ileso = noticia('2026-01-06', 'SAT detecta ciberataque, sin afectación', '(sat)')
    expect(agruparCasos([niega, ileso], [])).toEqual([])
    const [caso] = agruparCasos([niega, noticia('2026-01-04', 'Alertan de hackeo a la SAT')], [])
    expect([caso.fuentes.length, caso.respuesta]).toEqual([2, 'La entidad lo niega'])
    expect(agruparCasos([niega, anuncio('2026-01-04', 'sat.gob.gt')], [])).toHaveLength(1)
  })
  test('lo que lo recuerda de paso acompaña a lo que sí lo cuenta, pero no cambia su fecha', () => {
    const recuerda = (dia: string) => noticia(dia, 'Tras el hackeo a la SAT, piden cambios', '(sat)')
    expect(agruparCasos([recuerda('2026-01-05')], [])).toEqual([])
    const filas = [
      recuerda('2026-01-05'),
      noticia('2026-01-20', 'Hackean la SAT'),
      recuerda('2026-06-01'),
    ]
    const [caso, ...otros] = agruparCasos(filas, [])
    expect([caso.id, caso.dia, caso.fuentes.length, otros]).toEqual([
      'sat-2026-01-20',
      '2026-01-20',
      2,
      [],
    ])
  })
  test('solo se nombra como fuente del ataque a quien lo cuenta', () => {
    const niega = noticia('2026-01-06', 'SAT niega hackeo', '(sat)', 'agn')
    const [caso] = agruparCasos([noticia('2026-01-05', 'Hackean la SAT'), niega], [])
    expect([caso.medios, caso.fuentes.length]).toEqual([['La Hora'], 2])
  })
  test('lo guardado con las reglas de antes tampoco abre un caso si el titular lo niega', () => {
    expect(agruparCasos([noticia('2026-01-05', 'SAT descarta hackeo a sus sistemas')], [])).toEqual([])
  })
  test('de una entidad desconocida solo un dominio del Estado dice de qué tipo es', () => {
    const tipo = (fila: Fila) => agruparCasos([fila], [])[0].tipo
    expect(tipo(noticia('2026-01-05', 'Hackeo a la SAT'))).toBe('publicas')
    expect(tipo(noticia('2026-01-05', 'Hackeo a Tigo', 'tigo'))).toBe('privadas')
    expect(tipo(anuncio('2026-01-05', 'La Tuerca'))).toBe('sin-clasificar')
    expect(tipo(anuncio('2026-01-05', 'Muni', 'muni.gob.gt'))).toBe('publicas')
    expect(tipo(anuncio('2026-01-05', 'Otra', 'gob.gt.com'))).toBe('sin-clasificar')
  })
})

describe('quién lo dice', () => {
  const frase = (...filas: Fila[]) => quienLoDice(agruparCasos(filas, [])[0])
  test('un grupo', () => {
    expect(frase(anuncio('2026-01-05', 'La Tuerca'))).toBe(
      'Lo anunció el grupo Inventado, según Ransomware.live',
    )
  })
  test('la prensa', () => {
    expect(frase(noticia('2026-01-05', 'Hackeo a la SAT'))).toBe('Lo publicó La Hora')
    expect(
      frase(
        noticia('2026-01-05', 'Hackeo a la SAT'),
        noticia('2026-01-06', 'Hackean la SAT', 'sat', 'agn'),
        noticia('2026-01-07', 'SAT confirma hackeo', 'sat', 'prensalibre'),
      ),
    ).toBe('Lo publicaron La Hora, la AGN y Prensa Libre')
  })
  test('los dos', () => {
    expect(
      frase(
        anuncio('2026-01-05', 'sat.gob.gt'),
        anuncio('2026-01-06', 'SAT', 'sat.gob.gt', 'Otro'),
        noticia('2026-01-06', 'Hackeo a la SAT'),
      ),
    ).toBe(
      'Lo anunciaron los grupos Inventado y Otro, según Ransomware.live. También lo publicó La Hora',
    )
  })
})

describe('la página de cada caso', () => {
  test('el título dice quién lo cuenta y no lo da por hecho', () => {
    const nombre = 'Tribunal Supremo Electoral (TSE)'
    expect(tituloCaso({ nombre, grupos: ['Uno'], medios: ['La Hora'] })).toBe(
      'El grupo Uno dice haber atacado al Tribunal Supremo Electoral (TSE)',
    )
    expect(tituloCaso({ nombre: 'Liztex', grupos: ['Uno', 'Dos'], medios: [] })).toBe(
      'Los grupos Uno y Dos dicen haber atacado a Liztex',
    )
    expect(tituloCaso({ nombre, grupos: [], medios: ['la AGN'] })).toBe(
      'La AGN informa de un posible ataque al Tribunal Supremo Electoral (TSE)',
    )
    expect(tituloCaso({ nombre: 'Digecam', grupos: [], medios: ['La Hora', 'la AGN'] })).toBe(
      'La Hora y la AGN informan de un posible ataque a la Digecam',
    )
  })
  test('si aparece una noticia anterior, la dirección de antes lleva a la nueva', () => {
    const casos = agruparCasos(
      [noticia('2026-03-01', 'Hackean la SAT'), anuncio('2026-02-01', 'Liztex')],
      [],
    )
    expect(casoDe(casos, 'sat-2026-03-01')?.id).toBe('sat-2026-03-01')
    expect(casoDe(casos, 'sat-2026-03-08')?.id).toBe('sat-2026-03-01')
    expect(casoDe(casos, 'renap-2026-03-01')).toBeUndefined()
  })
  test('el nombre que da un grupo puede llevar cualquier signo', () => {
    const [caso] = agruparCasos([anuncio('2026-02-01', '¿¡../!?')], [])
    expect(new URL(rutaCaso(caso.id), 'https://a.gt').pathname).toMatch(/^\/no-verificadas\/[^/]+\/$/)
  })
})

describe('lo que se dice en contra', () => {
  const alerta = noticia('2026-01-04', 'Alertan de hackeo a la SAT')
  const respuesta = (...titulos: string[]) =>
    agruparCasos([alerta, ...titulos.map((t) => noticia('2026-01-05', t, '(sat)'))], [])[0].respuesta
  test('si lo niega la entidad, se dice que es ella', () => {
    expect(respuesta('SAT niega hackeo a sus sistemas')).toBe('La entidad lo niega')
    expect(respuesta('Gobierno descarta hackeo a la SAT')).toBe('Según un titular, no hubo ataque')
    expect(respuesta('Gobierno descarta hackeo a la SAT', 'SAT niega un hackeo')).toBe(
      'La entidad lo niega',
    )
  })
  test('si no hubo daños o fue un intento, también', () => {
    expect(
      respuesta('SAT confirma intentos de ciberataque pero no hay afectación en los sistemas'),
    ).toBe('Según un titular, no hubo afectación')
    expect(respuesta('Frustran ciberataque a la SAT')).toBe('Según un titular, fue un intento')
  })
  test('si solo niega que robaran datos, no se dice que niegue el ataque', () => {
    expect(respuesta('SAT niega robo de datos tras hackeo')).toBe(
      'Según un titular, no hubo robo de datos',
    )
  })
  test('si después lo reconoce, ya no se cuenta que lo negó', () => {
    const filas = [
      alerta,
      noticia('2026-01-05', 'SAT niega hackeo', '(sat)'),
      noticia('2026-01-08', 'SAT confirma hackeo a sus sistemas'),
    ]
    expect(agruparCasos(filas, [])[0].respuesta).toBeNull()
    const alReves = [alerta, noticia('2026-01-03', 'SAT confirma hackeo'), filas[1]]
    expect(agruparCasos(alReves, [])[0].respuesta).toBe('La entidad lo niega')
  })
  test('si después reconoce el robo, ya no se cuenta que lo negó', () => {
    const niega = noticia('2026-01-05', 'SAT niega robo de datos')
    const robo = noticia('2026-01-08', 'SAT admite filtración de datos')
    const sinRobo = 'Según un titular, no hubo robo de datos'
    expect(agruparCasos([alerta, { ...niega, entidades: '(sat)' }], [])[0].respuesta).toBe(sinRobo)
    expect(agruparCasos([alerta, { ...niega, entidades: '(sat)' }, robo], [])[0].respuesta).toBeNull()
  })
  test('si la entidad lo reconoce y otro lo niega, se cuentan las dos cosas', () => {
    const filas = [
      noticia('2026-01-05', 'SAT confirma hackeo'),
      noticia('2026-01-06', 'Gobierno descarta hackeo a la SAT', '(sat)'),
    ]
    expect(agruparCasos(filas, [])[0].respuesta).toBe(
      'La entidad lo reconoce, pero según un titular no hubo ataque',
    )
  })
  test('lo que se negó semanas antes habla de otro', () => {
    const [caso] = agruparCasos([noticia('2025-12-10', 'SAT niega hackeo', '(sat)'), alerta], [])
    expect([caso.fuentes.length, caso.respuesta]).toEqual([1, null])
  })
  test('lo demás no responde nada', () => {
    expect(respuesta('Circulan correos con virus tras el ciberataque a la SAT')).toBeNull()
  })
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

describe('los datos afectados y el riesgo', () => {
  const caso = (...filas: Fila[]) => agruparCasos(filas, [])[0]
  const roban = 'Hackers roban datos personales de la SAT'

  test('son los que nombra la fuente, y se dice cuál los nombra', () => {
    expect(caso({ ...anuncio('2026-01-05', 'La Tuerca'), datos: 'salud,contacto' })).toMatchObject({
      datos: ['salud', 'contacto'],
      segun: [{ quien: 'el grupo Inventado', datos: ['salud', 'contacto'] }],
      riesgo: 'Muy alto',
    })
    expect(caso(noticia('2026-01-05', roban))).toMatchObject({
      datos: ['personales'],
      segun: [{ quien: 'el titular de La Hora', datos: ['personales'] }],
      riesgo: 'Medio',
    })
  })
  test('si ninguna los nombra, no se supone nada', () => {
    for (const fila of [
      noticia('2026-01-05', 'Hackeo a la SAT'),
      anuncio('2026-01-05', 'La Tuerca'),
      { ...anuncio('2026-01-05', 'La Tuerca'), datos: '' },
    ]) {
      const { datos, segun, riesgo } = caso(fila)
      expect({ datos, segun, riesgo }).toEqual({ datos: [], segun: [], riesgo: undefined })
    }
  })
  test('si nombra datos que no son de personas, los dice sin estimar un riesgo', () => {
    const { datos, riesgo } = caso(noticia('2026-01-05', 'Hackers roban registros sanitarios de la SAT'))
    expect({ datos, riesgo }).toEqual({ datos: ['sanitarios'], riesgo: undefined })
  })
  test('cada entidad de un titular lleva solo los suyos', () => {
    const titular = 'Hackeo en registros vehiculares de la SAT e información de identidad en el Renap'
    const casos = agruparCasos([noticia('2026-01-05', titular, 'sat,renap')], [])
    expect(casos.map(({ entidad, datos, riesgo }) => [entidad, ...datos, riesgo])).toEqual([
      ['renap', 'identidad', 'Alto'],
      ['sat', 'vehiculos', 'Medio'],
    ])
  })
  test('se suman los de todas las fuentes, sin repetir la misma', () => {
    const { datos, segun } = caso(
      { ...anuncio('2026-01-03', 'SAT', 'sat.gob.gt'), datos: 'contratos' },
      noticia('2026-01-05', roban),
      noticia('2026-01-06', 'Hackers roban contraseñas de la SAT'),
      noticia('2026-01-07', 'Filtran datos personales de la SAT', 'sat', 'prensalibre'),
    )
    expect(datos).toEqual(['contrasenas', 'personales', 'contratos'])
    expect(segun.map(({ quien, datos }) => [quien, ...datos])).toEqual([
      ['el grupo Inventado', 'contratos'],
      ['el titular de La Hora', 'contrasenas', 'personales'],
      ['el titular de Prensa Libre', 'personales'],
    ])
  })
  test('un titular que solo recuerda el caso o lo niega no añade datos', () => {
    const { datos, fuentes } = caso(
      noticia('2026-01-05', 'Hackeo a la SAT'),
      noticia('2026-01-06', roban, '(sat)'),
    )
    expect([datos.length, fuentes.length]).toEqual([0, 2])
  })
  test('el caso se encuentra por el tipo de dato, sin tildes', () => {
    const casos = agruparCasos([noticia('2026-01-05', 'Roban contraseñas de la SAT')], [])
    expect(buscarCasos(casos, { q: 'CONTRASEÑAS' })).toHaveLength(1)
    expect(buscarCasos(casos, { q: 'contrasenas sat' })).toHaveLength(1)
    expect(buscarCasos(casos, { q: 'pasaportes' })).toEqual([])
  })
})

describe('debajo de la lista del registro', () => {
  const niveles = [
    'Medio',
    undefined,
    'Muy alto',
    'Medio',
    undefined,
    'Alto',
    undefined,
    'Medio',
  ] as const
  const casos = Array.from({ length: 8 }, (_, i) => ({
    dia: i < 6 ? '2026-01-0' + (6 - i) : '2025-01-01',
    nombre: i % 2 ? 'Renap' : 'SAT',
    texto: i % 2 ? 'renap grupo uno' : 'sat grupo dos',
    tipo: i % 2 ? ('publicas' as const) : ('sin-clasificar' as const),
    riesgo: niveles[i],
  })).toSorted((a, b) => b.dia.localeCompare(a.dia) || a.nombre.localeCompare(b.nombre))
  test('se separan por tipo de entidad, y las que no se sabe no salen en ninguno de los dos', () => {
    expect(casosALaVista(casos, { tipo: 'publicas' })).toHaveLength(4)
    expect(casosALaVista(casos, { tipo: 'privadas' })).toEqual([])
    expect(buscarCasos(casos, { tipo: 'sin-clasificar', anio: '2026' })).toHaveLength(3)
  })
  test('solo se ofrece separar las que no se sabe si hay alguna, o si ya se han separado', () => {
    const publicas = casos.filter(({ tipo }) => tipo === 'publicas')
    expect(haySinClasificar(casos, {})).toBe(true)
    expect(haySinClasificar(publicas, {})).toBe(false)
    expect(haySinClasificar(publicas, { tipo: 'sin-clasificar' })).toBe(true)
  })
  test('cada filtro de la página tiene su dirección, y lo que no existe se ignora', () => {
    const url = rutaCasos({
      q: 'la tuerca',
      anio: '2026',
      riesgo: 'Muy alto',
      tipo: 'sin-clasificar',
      orden: 'mayor-riesgo',
    })
    expect(url).toBe(
      '/no-verificadas/?q=la+tuerca&anio=2026&riesgo=muy-alto&tipo=sin-clasificar&orden=mayor-riesgo',
    )
    const query = new URLSearchParams(url.split('?')[1])
    expect(rutaCasos(leerNoVerificadas(query))).toBe(url)
    const otra = new URLSearchParams('q=&anio=99&riesgo=enorme&tipo=otras&orden=raro')
    expect(rutaCasos(leerNoVerificadas(otra))).toBe('/no-verificadas/')
  })
  test('se pueden ver primero los más antiguos, y la cabecera ofrece volver', () => {
    const antiguas = leerNoVerificadas(new URLSearchParams('orden=antiguas&tipo=publicas'))
    expect(rutaCasos(antiguas)).toBe('/no-verificadas/?tipo=publicas&orden=antiguas')
    expect(ordenarCasos(casos, antiguas)).toEqual(casos.toReversed())
    expect(ordenarCasos(casos, {})).toEqual(casos)
    expect(cabeceraCasos(antiguas)).toContain('href="/no-verificadas/?tipo=publicas"')
    expect(cabeceraCasos({})).toContain('href="/no-verificadas/?orden=antiguas"')
  })
  test('por riesgo, los que no se pueden estimar van siempre al final, y dentro de cada nivel, por fecha', () => {
    const orden = (orden: Orden) =>
      ordenarCasos(casos, { orden }).map(({ dia, riesgo }) => `${riesgo ?? 'sin estimar'} ${dia}`)
    const sinEstimar = ['sin estimar 2026-01-05', 'sin estimar 2026-01-02', 'sin estimar 2025-01-01']
    const medios = ['Medio 2026-01-06', 'Medio 2026-01-03', 'Medio 2025-01-01']
    const [muyAlto, alto] = ['Muy alto 2026-01-04', 'Alto 2026-01-01']
    expect(orden('mayor-riesgo')).toEqual([muyAlto, alto, ...medios, ...sinEstimar])
    expect(orden('menor-riesgo')).toEqual([...medios, alto, muyAlto, ...sinEstimar])
    expect(cabeceraCasos({ riesgo: 'Alto' })).toContain(
      'href="/no-verificadas/?riesgo=alto&amp;orden=mayor-riesgo"',
    )
  })
  test('el orden de partida no importa: el navegador recibe la lista ya ordenada de otra forma', () => {
    for (const orden of ['antiguas', 'mayor-riesgo', 'menor-riesgo'] as const)
      expect(ordenarCasos(ordenarCasos(casos, { orden }), {})).toEqual(casos)
  })
  test('sin buscar nada se ven todos', () => {
    expect(casosALaVista(casos, {})).toEqual(casos)
    expect(casosALaVista(casos, { estado: 'verificadas' })).toEqual([])
  })
  test('al buscar o elegir un año o un riesgo, todos los que coinciden', () => {
    expect(casosALaVista(casos, { anio: '2026' })).toHaveLength(6)
    expect(casosALaVista(casos, { riesgo: 'Medio' })).toHaveLength(3)
    expect(casosALaVista(casos, { riesgo: 'Medio', anio: '2025' })).toHaveLength(1)
    expect(casosALaVista(casos, { riesgo: 'Bajo' })).toEqual([])
    expect(casosALaVista(casos, { q: 'RENAP' })).toHaveLength(4)
    expect(casosALaVista(casos, { q: 'grupo dos', anio: '2025' })).toHaveLength(1)
  })
  test('con un filtro que no se les puede aplicar no se ve ninguno, pero se cuentan los que coinciden', () => {
    for (const filtro of [{ sector: 'salud' }, { reiteradas: true }])
      expect(casosALaVista(casos, { ...filtro, q: 'renap' })).toEqual([])
    expect(buscarCasos(casos, { q: 'renap' })).toHaveLength(4)
  })
})
