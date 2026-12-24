import { describe, expect, test } from 'bun:test'
import { guias, denunciaMp } from '../src/data/guias-textos'
import { datos, datosConGuia } from '../src/data/guias'

const texto = (dato: keyof typeof guias) => JSON.stringify(guias[dato])

describe('guías por tipo de dato', () => {
  test('las que pueden acabar en un delito enlazan a la denuncia por internet del MP', () => {
    for (const dato of ['dpi', 'cuenta', 'tarjeta', 'contacto', 'salud'] as const)
      expect(texto(dato)).toContain(denunciaMp)
  })

  test('quien ya dio un código encuentra qué hacer, también desde la guía del DPI', () => {
    const [titulo, pasos] = guias.contacto.usado.pasos[0]
    expect(titulo).toBe('Un código de WhatsApp o de SMS')
    expect(pasos).toContain('registra otra vez tu número')
    expect(texto('dpi')).toContain(datosConGuia.contacto.ruta + '#usado')
  })

  test('el plazo de la Ley de Tarjetas de Crédito y la Diaco son solo para las de crédito', () => {
    const [reclamo, diaco] = guias.tarjeta.usado.pasos
    expect(reclamo[1]).toContain('Si es de crédito, la Ley de Tarjetas de Crédito')
    expect(reclamo[1]).toContain(datosConGuia.cuenta.ruta + '#usado')
    expect(diaco[0]).toStartWith('Si es de crédito')
  })

  test('ninguna manda a un teléfono, un organismo o un documento de España', () => {
    for (const dato of datos)
      expect(texto(dato)).not.toMatch(/\b017\b|AEPD|Guardia Civil|CIRBE|\bIBAN\b|\bDNI\b|\bmóvil\b/)
  })

  test('los enlaces son páginas seguras, teléfonos o rutas de esta web', () => {
    for (const dato of datos)
      for (const [, destino] of texto(dato).matchAll(/\]\(([^)]+)\)/g))
        expect(destino).toMatch(/^(https:\/\/|tel:|\/)/)
  })

  test('cada dato tiene su ruta y su letra', () => {
    expect(new Set(datos.map((dato) => datosConGuia[dato].ruta)).size).toBe(datos.length)
    expect(new Set(datos.map((dato) => datosConGuia[dato].letra)).size).toBe(datos.length)
  })
})
