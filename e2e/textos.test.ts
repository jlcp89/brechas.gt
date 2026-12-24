import { describe, expect, test } from 'bun:test'
import { detallar } from '../src/data/detalle'
import { enCuantas } from '../src/data/guias'
import { instituciones } from '../src/data/instituciones'
import { aEntidad, conArticulo, deEntidad, iniciales, tono } from '../src/data/nombres'
import { frasePlazo } from '../src/data/plazos'
import { correo, solicitudPrivada, solicitudPublica } from '../src/data/pregunta'
import {
  descripcionBrecha,
  resumirHistorial,
  sinConfirmar,
  tituloBrecha,
  tituloEmpresa,
} from '../src/data/textos'

describe('nombres de las entidades', () => {
  test('las instituciones llevan artículo y las marcas, no', () => {
    expect(deEntidad('Ministerio de Trabajo')).toBe('del Ministerio de Trabajo')
    expect(deEntidad('Universidad de San Carlos')).toBe('de la Universidad de San Carlos')
    expect(deEntidad('Cemaco')).toBe('de Cemaco')
    expect(aEntidad('Laboratorio Nacional de Salud')).toBe('al Laboratorio Nacional de Salud')
    expect(conArticulo('Corte de Constitucionalidad')).toBe('la Corte de Constitucionalidad')
    expect(aEntidad('Embajada de México')).toBe('a la Embajada de México')
    expect(conArticulo('Digecam')).toBe('la Digecam')
    expect(deEntidad('Digecam')).toBe('de la Digecam')
    expect(aEntidad('Banco Industrial')).toBe('al Banco Industrial')
    expect(aEntidad('Crédito Hipotecario Nacional')).toBe('al Crédito Hipotecario Nacional')
    expect(aEntidad('Presidencia de la República')).toBe('a la Presidencia de la República')
    expect(aEntidad('Empresa Portuaria Quetzal')).toBe('a la Empresa Portuaria Quetzal')
    expect(aEntidad('Oficina Nacional de Servicio Civil')).toBe(
      'a la Oficina Nacional de Servicio Civil',
    )
  })

  test('una marca que empieza como una institución no se confunde con ella', () => {
    expect(conArticulo('Centroamericana de Seguros')).toBe('Centroamericana de Seguros')
  })

  test('el monograma se salta las palabras de enlace', () => {
    expect(iniciales('Ministerio de Trabajo')).toBe('MT')
    expect(iniciales('Cemaco')).toBe('C')
    expect(iniciales('Unisuper (supermercados La Torre)')).toBe('U')
  })

  test('los monogramas sin imagen usan los ocho colores, y cada nombre, siempre el suyo', () => {
    const colores = instituciones.map(({ nombre }) => tono(nombre))
    expect(new Set(colores)).toEqual(new Set(Array.from({ length: 8 }, (_, i) => `tono${i}`)))
    expect(instituciones.map(({ nombre }) => tono(nombre))).toEqual(colores)
  })

  test('aparecen con su artículo en los títulos y los resúmenes', () => {
    const caso = { fecha: '2026-04-26', riesgo: 'Alto' as const, resumen: 'DPI', titulo: 'Un ataque' }
    expect(tituloBrecha({ ...caso, nombre: 'Ministerio de Trabajo' })).toBe(
      'Brecha del Ministerio de Trabajo (2026) · DPI',
    )
    // «La entidad registra una brecha» se leería como si ella la hubiera reconocido.
    expect(resumirHistorial('Ministerio de Trabajo', [caso])).toStartWith(
      'En el registro hay 1 brecha documentada del Ministerio de Trabajo, que se hizo pública',
    )
  })

  test('el título no da por hecho lo que la ficha solo atribuye', () => {
    const publicados = { nombre: 'Cemaco', fecha: '2026-11-18', resumen: 'Correo y nombre' }
    expect(
      tituloBrecha({ ...publicados, titulo: 'Publican datos atribuidos a clientes de Cemaco' }),
    ).toBe('Publican datos atribuidos a clientes de Cemaco (2026)')
  })

  test('el título no habla de una brecha de datos si no consta que salieran', () => {
    const abril = { fecha: '2026-04-27', nombre: 'Universidad de San Carlos', titulo: 'Un ataque' }
    expect(tituloBrecha({ ...abril, resumen: 'Sin datos personales confirmados' })).toBe(
      'Brecha de la Universidad de San Carlos (abril de 2026)',
    )
    expect(tituloBrecha({ ...abril, resumen: 'DPI, salario y datos bancarios de su personal' })).toBe(
      'Brecha de datos de la Universidad de San Carlos (abril de 2026)',
    )
  })

  test('la descripción no promete datos afectados si nadie los ha confirmado', () => {
    // Una primera frase tan larga no cabe: queda la descripción corta.
    const caso = { titulo: 'Un ataque', hechos: 'Palabra '.repeat(40) }
    expect(descripcionBrecha({ ...caso, resumen: sinConfirmar })).toContain('Consulta qué se sabe')
    expect(descripcionBrecha({ ...caso, resumen: 'DPI' })).toContain('Consulta los datos afectados')
  })

  test('el historial lleva la sigla con la que se busca a la institución', () => {
    expect(tituloEmpresa('Universidad de San Carlos', 'USAC')).toContain(
      'de la Universidad de San Carlos (USAC)',
    )
    expect(tituloEmpresa('Cemaco', null)).toBe('Historial de brechas de seguridad de Cemaco')
  })
})

describe('días hasta que se hizo público', () => {
  test('un caso conocido el mismo día no dice que pasaron 0 días', () => {
    const dia = '2026-04-27'
    expect(frasePlazo({ incidente: dia, deteccion: null, aviso: dia })).toBe(
      'El caso se hizo público el mismo día del incidente.',
    )
    expect(frasePlazo({ incidente: null, deteccion: dia, aviso: dia })).toBe(
      'Se hizo público el mismo día en que se detectó.',
    )
  })

  test('cuenta desde el incidente y desde que se detectó', () => {
    expect(frasePlazo({ incidente: '2026-04-07', deteccion: '2026-04-09', aviso: '2026-04-10' })).toBe(
      'Pasaron 3 días desde el incidente hasta que se hizo público y 1 desde que se detectó.',
    )
  })
})

describe('solicitud de los datos propios', () => {
  test('a una institución pública le cita la ley y el plazo', () => {
    const texto = solicitudPublica('Ministerio de Trabajo', '2026-04-26')
    expect(texto).toContain('Unidad de Información Pública del Ministerio de Trabajo')
    expect(texto).toContain('Decreto 57-2008')
    expect(texto).toContain('diez días hábiles')
  })

  test('a una empresa no le atribuye una obligación que no existe', () => {
    const texto = solicitudPrivada('Cemaco')
    expect(texto).not.toContain('Decreto 57-2008')
    expect(texto).toContain('Guatemala todavía no tiene una ley general')
  })

  test('cabe en un enlace de correo', () => {
    for (const solicitud of [solicitudPublica, solicitudPrivada]) {
      const texto = solicitud('Ministerio de Relaciones Exteriores', '2026-12-31')
      expect(correo('informacion.publica@institucion.gob.gt', texto).length).toBeLessThanOrEqual(2000)
    }
  })
})

describe('datos expuestos en el texto de una ficha', () => {
  test('reconoce los datos con el vocabulario de Guatemala', () => {
    expect(detallar('Número de celular, NIT y datos de cada arma.', ['contacto'])).toBe('oqw')
    expect(detallar('Copias de DPI y hoja de vida.', ['dpi'])).toBe('dgl')
  })

  test('no cuenta lo que nadie ha confirmado', () => {
    expect(detallar('Sin confirmar. La nota de rescate hablaba de nombres.', [])).toBe('')
  })
})

test('la lista de guías no dice que un dato aparece en 0 brechas', () => {
  expect(enCuantas(0)).toBe('Todavía no aparece en el registro')
  expect(enCuantas(1)).toBe('Aparece en 1 brecha del registro')
  expect(enCuantas(5)).toBe('Aparece en 5 brechas del registro')
})
