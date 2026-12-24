import { Database } from 'bun:sqlite'
import { afterAll } from 'bun:test'
import { versionReglas } from '../src/data/titulares'
import { baseLocal } from './base-local'

/** Todas las direcciones inventadas acaban así: es lo que se borra al terminar. */
export const marca = '/prueba-inventada'
export const zapateria = 'zapateria-inventada-2026-12-20'
export const enlaceZapateria = 'https://www.ransomware.live/id' + marca
export const conap = 'conap-2019-03-03'

/**
 * Escribe en la base local unos casos sin verificar que duran lo que el archivo de pruebas. Hay que pedirlos antes
 * de la primera petición, porque el Worker recuerda lo que lee durante unos minutos.
 */
export function inventarCasos() {
  const base = new Database(baseLocal()!)
  base.exec('PRAGMA busy_timeout = 5000')
  const limpiar = () => {
    for (const tabla of ['hallazgos', 'notas'])
      base.query(`DELETE FROM ${tabla} WHERE url LIKE '%' || ?`).run(marca)
  }
  const insertar = (fila: Record<string, string | number | null>) =>
    base
      .query(`INSERT INTO hallazgos (${Object.keys(fila)}) VALUES (${Object.keys(fila).map(() => '?')})`)
      .run(...Object.values(fila))
  const comun = { decision: 'si', reglas: versionReglas, visto: '2026-12-21T03:00:00.000Z' }
  limpiar()
  insertar({
    ...comun,
    url: enlaceZapateria,
    origen: 'ransomware',
    dia: '2026-12-20',
    titulo: 'Zapatería Inventada',
    grupo: 'Grupoinventado',
    entidades: '',
    datos: 'salud,personales,contacto,clientes,contratos',
  })
  insertar({
    ...comun,
    url: 'https://lahora.gt/nacionales' + marca,
    origen: 'lahora',
    dia: '2019-03-03',
    titulo: 'Conap niega hackeo: <img src=x onerror=alert(1)> (inventado)',
    autor: 'Pérez, A.',
    entidades: '(conap)',
  })
  insertar({
    ...comun,
    url: 'https://agn.gt/alerta' + marca,
    origen: 'agn',
    dia: '2019-03-03',
    titulo: 'Alertan de hackeo al Conap (inventado)',
    entidades: 'conap',
  })
  base
    .query("INSERT INTO notas VALUES (?, 'conap', '', '2026-12-21')")
    .run('https://agn.gt/alerta' + marca)
  afterAll(() => {
    limpiar()
    base.close()
  })
  return base
}
