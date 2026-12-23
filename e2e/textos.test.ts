import { describe, expect, test } from 'bun:test'
import { detallar } from '../src/data/detalle'
import { enCuantas } from '../src/data/guias'
import { aEntidad, conArticulo, deEntidad, iniciales } from '../src/data/nombres'
import { frasePlazo } from '../src/data/plazos'
import { correo, solicitudPrivada, solicitudPublica } from '../src/data/pregunta'
import { resumirHistorial, tituloBrecha } from '../src/data/textos'

describe('nombres de las entidades', () => {
  test('las instituciones llevan artículo y las marcas, no', () => {
    expect(deEntidad('Ministerio de Trabajo')).toBe('del Ministerio de Trabajo')
    expect(deEntidad('Universidad de San Carlos')).toBe('de la Universidad de San Carlos')
    expect(deEntidad('Cemaco')).toBe('de Cemaco')
    expect(aEntidad('Laboratorio Nacional de Salud')).toBe('al Laboratorio Nacional de Salud')
    expect(conArticulo('Corte de Constitucionalidad')).toBe('la Corte de Constitucionalidad')
    expect(aEntidad('Embajada de México')).toBe('a la Embajada de México')
  })

  test('una marca que empieza como una institución no se confunde con ella', () => {
    expect(conArticulo('Centroamericana de Seguros')).toBe('Centroamericana de Seguros')
  })

  test('el monograma se salta las palabras de enlace', () => {
    expect(iniciales('Ministerio de Trabajo')).toBe('MT')
    expect(iniciales('Cemaco')).toBe('C')
  })

  test('aparecen con su artículo en los títulos y los resúmenes', () => {
    const caso = { fecha: '2026-04-26', riesgo: 'Alto' as const, resumen: 'DPI' }
    expect(tituloBrecha({ ...caso, nombre: 'Ministerio de Trabajo' })).toBe(
      'Brecha del Ministerio de Trabajo (2026) · DPI',
    )
    expect(resumirHistorial('Ministerio de Trabajo', [caso])).toStartWith(
      'El Ministerio de Trabajo registra',
    )
  })
})

describe('días hasta el aviso', () => {
  test('un aviso del mismo día no dice que pasaron 0 días', () => {
    const dia = '2026-04-27'
    expect(frasePlazo({ incidente: dia, deteccion: null, aviso: dia })).toBe(
      'El aviso llegó el mismo día del incidente.',
    )
  })

  test('cuenta desde el incidente y desde que se detectó', () => {
    expect(frasePlazo({ incidente: '2026-04-07', deteccion: '2026-04-09', aviso: '2026-04-10' })).toBe(
      'Pasaron 3 días desde el incidente hasta el aviso y 1 desde que se detectó.',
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
