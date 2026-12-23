import type { BrechaEstatica } from 'virtual:registro-estatico'
import { direccion, marca } from './sitio.ts'

const tipos = { organismo: 'institución pública', empresa: 'empresa pública' }

/** Una ficha con nombres de campo que se entienden fuera de la web. */
export const publicar = (b: BrechaEstatica) => ({
  id: b.slug,
  url: `${direccion}/brecha/${b.slug}/`,
  entidad: b.nombre,
  tipo: b.publica ? tipos[b.publica] : 'privada',
  sector: b.sector,
  titulo: b.titulo,
  se_hizo_publico: b.fecha,
  incidente: b.incidente,
  deteccion: b.deteccion,
  riesgo: b.riesgo,
  alcance_por_confirmar: !!b.revisar,
  resumen: b.resumen,
  datos_expuestos: b.expuestos,
  hechos: b.hechos,
  datos: b.datos,
  respuesta: b.respuesta,
  consejo: b.consejo,
  publicada: b.publicada,
  revision: b.revision,
  fuentes: b.fuentes.map(([titulo, url]) => ({ titulo, url })),
})

/** El registro completo, con lo que hay que saber para usarlo. */
export const enJson = (brechas: BrechaEstatica[]) =>
  JSON.stringify(
    {
      registro: marca,
      nota: `Registro parcial de brechas que afectan a personas en Guatemala. Criterios: ${direccion}/criterios/`,
      actualizado: brechas.reduce((ultima, b) => (b.revision > ultima ? b.revision : ultima), ''),
      brechas: brechas.map(publicar),
    },
    null,
    2,
  )

const celda = (valor: unknown) => {
  const texto = valor === null ? '' : typeof valor === 'boolean' ? (valor ? 'sí' : 'no') : String(valor)
  return /[",;\r\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

/** Una fila por ficha. La marca del principio hace que Excel lea bien las tildes. */
export function enCsv(brechas: BrechaEstatica[]) {
  const filas = brechas.map((b) => {
    const ficha = publicar(b)
    return {
      ...ficha,
      datos_expuestos: ficha.datos_expuestos.join(' '),
      fuentes: ficha.fuentes.map(({ url }) => url).join(' '),
    }
  })
  const lineas = [Object.keys(filas[0]), ...filas.map((fila) => Object.values(fila))]
  return '\ufeff' + lineas.map((linea) => linea.map(celda).join(',') + '\r\n').join('')
}
