import { limites } from './marca.ts'
import { deEntidad } from './nombres.ts'
import { fecha, riesgos, type Brecha, type Resumen } from './registro.ts'
import { idioma } from './sitio.ts'

/** La primera opción que cabe. Van de la más completa a la más corta. */
const elegir = (maximo: number, ...opciones: string[]) =>
  opciones.find((texto) => texto.length <= maximo) ?? opciones.at(-1)!

export const mesAnio = /* @__PURE__ */ new Intl.DateTimeFormat(idioma, {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})

/** Resumen de las fichas en las que no consta que se expusieran datos personales. */
export const sinConfirmar = 'Sin datos personales confirmados'

export function tituloBrecha(b: Pick<Resumen, 'nombre' | 'fecha' | 'resumen' | 'titulo'>) {
  const { nombre, fecha, resumen, titulo } = b
  const anio = fecha.slice(0, 4)
  // «Brecha de…» daría por hecho lo que el titular solo atribuye a la entidad.
  if (/atribuid/.test(titulo)) return elegir(limites.titulo, `${titulo} (${anio})`, titulo)
  const entidad = deEntidad(nombre)
  const conAnio = `Brecha ${entidad} (${anio}) · ${resumen}`
  if (conAnio.length <= limites.titulo) return conAnio
  const sinAnio = `Brecha ${entidad} · ${resumen}`
  if (sinAnio.length <= limites.titulo) return sinAnio
  const mes = mesAnio.format(new Date(fecha))
  return elegir(
    limites.titulo,
    // Sin datos confirmados, «brecha de datos» afirmaría lo que la ficha niega.
    ...(resumen === sinConfirmar ? [] : [`Brecha de datos ${entidad} (${mes})`]),
    `Brecha ${entidad} (${mes})`,
    `Brecha ${entidad} (${anio})`,
    `${nombre} (${anio})`,
  )
}

const regexFrases = new Map<number, RegExp>()
/** Las frases enteras que caben en la descripción, si pasan del mínimo de caracteres. */
function frases(texto: string, minimo: number) {
  let patron = regexFrases.get(minimo)
  if (!patron) {
    patron = new RegExp(`^.{${minimo},}[.?!»](?= [\\p{Lu}\\d¿¡«])`, 'u')
    regexFrases.set(minimo, patron)
  }
  // Dos caracteres más para comprobar que tras el punto empieza otra frase.
  const inicio = texto.slice(0, limites.descripcion + 2)
  return inicio.match(patron)?.[0]
}

/** Los hechos completos o, si no caben, sus primeras frases, con el titular delante si hay sitio. */
export function descripcionBrecha({
  hechos,
  titulo,
  resumen,
}: Pick<Brecha, 'hechos' | 'titulo' | 'resumen'>) {
  if (hechos.length <= limites.descripcion) return hechos
  return (
    frases(`${titulo}. ${hechos}`, titulo.length + 2) ??
    frases(hechos, 80) ??
    `${titulo}. Consulta ${resumen === sinConfirmar ? 'qué se sabe' : 'los datos afectados'}, la respuesta de la entidad y qué puedes hacer.`
  )
}

/** Con la sigla, si la tiene: es como se busca a muchas instituciones. */
export const tituloEmpresa = (nombre: string, sigla?: string | null) =>
  elegir(
    limites.titulo,
    ...(sigla
      ? [
          `Historial de brechas de seguridad ${deEntidad(nombre)} (${sigla})`,
          `Brechas de seguridad ${deEntidad(nombre)} (${sigla})`,
          `Brechas ${deEntidad(nombre)} (${sigla})`,
        ]
      : []),
    `Historial de brechas de seguridad ${deEntidad(nombre)}`,
    `Brechas de seguridad ${deEntidad(nombre)}`,
    `${nombre}: brechas`,
  )

const lista = /* @__PURE__ */ new Intl.ListFormat(idioma)

/** «2 de riesgo alto y 5 de riesgo medio». */
export const porRiesgo = (casos: Pick<Resumen, 'riesgo'>[]) => {
  const conteo = [0, 0, 0, 0]
  for (const c of casos) conteo[riesgos.indexOf(c.riesgo)]++
  const partes: string[] = []
  for (let i = 0; i < riesgos.length; i++)
    if (conteo[i]) partes.push(`${conteo[i]} de riesgo ${riesgos[i].toLowerCase()}`)
  return lista.format(partes)
}

/** Resumen del historial de una entidad. Los casos van del más reciente al más antiguo. */
export function resumirHistorial(nombre: string, casos: Pick<Resumen, 'fecha' | 'riesgo'>[]) {
  const [ultimo] = casos
  const riesgo = ultimo.riesgo.toLowerCase()
  if (casos.length === 1)
    return `En el registro hay 1 brecha documentada ${deEntidad(nombre)}, que se hizo pública el ${fecha(ultimo.fecha)}, con riesgo estimado ${riesgo}.`
  const niveles = casos.every((c) => c.riesgo === ultimo.riesgo)
    ? `${casos.length === 2 ? 'ambas' : 'todas'} de riesgo ${riesgo}`
    : porRiesgo(casos)
  return `En el registro hay ${casos.length} brechas documentadas ${deEntidad(nombre)} entre el ${fecha(casos.at(-1)!.fecha)} y el ${fecha(ultimo.fecha)}: ${niveles}.`
}

export function descripcionEmpresa(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'riesgo'>[],
  historial = resumirHistorial(nombre, casos),
) {
  return elegir(
    limites.descripcion,
    historial + ' Consulta los datos afectados, las medidas y las fuentes.',
    historial + ' Consulta los datos afectados y las fuentes.',
    historial + ' Consulta las fuentes.',
    historial,
    `Brechas documentadas ${deEntidad(nombre)}: ${casos.length}, la última del ${fecha(casos[0].fecha)}. Consulta los datos afectados y las fuentes.`,
  )
}
