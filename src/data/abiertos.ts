import type { BrechaEstatica } from 'virtual:registro-estatico'
import { enTexto } from './apa.ts'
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
  cambios: b.cambios.map(([dia, motivo]) => ({ dia, motivo })),
  fuentes: b.fuentes,
  citas: b.fuentes.map((fuente) => enTexto(fuente, b.revision)),
})

/** Qué significa cada campo. Va en el JSON y en /criterios/#usar. */
export const campos: Record<keyof ReturnType<typeof publicar>, string> = {
  id: 'Identificador de la ficha: la entidad y la fecha.',
  url: 'Dirección de la ficha.',
  entidad: 'Nombre de la entidad.',
  tipo: 'Institución pública, empresa pública o privada.',
  sector: 'Sector de la entidad.',
  titulo: 'Qué pasó, en una frase.',
  se_hizo_publico:
    'Día en que avisó la entidad o, si no lo hizo, en que salió la primera publicación citada. No es el día del incidente.',
  incidente: 'Primer día del incidente. Vacío si ninguna fuente da el día exacto.',
  deteccion: 'Día en que la entidad lo supo. Vacío si ninguna fuente da el día exacto.',
  riesgo: 'Nuestra estimación: muy alto, alto, medio o bajo.',
  alcance_por_confirmar: 'Si falta aclarar qué datos personales se expusieron, o si hubo alguno.',
  resumen: 'Datos expuestos, en pocas palabras.',
  datos_expuestos:
    'Solo los datos que tienen guía: salud, dpi (DPI o pasaporte), tarjeta, cuenta (bancaria), contrasena y contacto (teléfono, correo o dirección). Los demás se cuentan en «datos».',
  hechos: 'Qué pasó y quién lo dice.',
  datos: 'Qué pudo quedar expuesto.',
  respuesta: 'Qué hizo la entidad.',
  consejo: 'Qué puede hacer una persona afectada.',
  publicada: 'Día en que publicamos la ficha.',
  revision: 'Último día en que revisamos sus fuentes.',
  cambios: 'Qué corregimos después de publicarla, del último cambio al primero.',
  fuentes:
    'Las fuentes citadas. En el CSV, solo sus direcciones. En el JSON, los datos de cada una: autor, cuándo se publicó (publicada), título, traducción si está en inglés, número o formato (detalle), medio, dirección (url) y para qué la citamos (aporta). Una sin dirección es un aviso que la entidad envió a cada persona afectada.',
  citas:
    'Las mismas fuentes, en el mismo orden, como referencias en formato APA con el día en que las abrimos por última vez.',
}

/** El registro completo, con lo que hay que saber para usarlo. */
export const enJson = (brechas: BrechaEstatica[]) =>
  JSON.stringify(
    {
      registro: marca,
      nota: `Registro parcial de brechas que afectan a personas en Guatemala. Criterios: ${direccion}/criterios/`,
      actualizado: brechas.reduce((ultima, b) => (b.revision > ultima ? b.revision : ultima), ''),
      campos,
      brechas: brechas.map(publicar),
    },
    null,
    2,
  )

const celda = (valor: unknown) => {
  const texto = valor === null ? '' : typeof valor === 'boolean' ? (valor ? 'sí' : 'no') : String(valor)
  return /[",;\r\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

/** Una tabla con los nombres de las columnas. La marca del principio hace que Excel lea bien las tildes. */
export function tabla(filas: Record<string, unknown>[]) {
  const lineas = [Object.keys(filas[0]), ...filas.map((fila) => Object.values(fila))]
  return '\ufeff' + lineas.map((linea) => linea.map(celda).join(',') + '\r\n').join('')
}

/** Una fila por ficha. */
export function enCsv(brechas: BrechaEstatica[]) {
  const filas = brechas.map((b) => {
    const ficha = publicar(b)
    return {
      ...ficha,
      datos_expuestos: ficha.datos_expuestos.join(' '),
      cambios: ficha.cambios.map(({ dia, motivo }) => `${dia}: ${motivo}`).join(' '),
      fuentes: ficha.fuentes.map(({ url }) => url).join(' '),
      citas: ficha.citas.join('\n'),
    }
  })
  return tabla(filas)
}
