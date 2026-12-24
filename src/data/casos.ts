import type { Fuente } from './apa.ts'
import { normalizar } from './busqueda.ts'
import type { TipoCaso } from './filtros-casos.ts'
import { claveSector } from './filtros.ts'
import { esPublica, instituciones, nombreDe } from './instituciones.ts'
import { diaLocal } from './lectores.ts'
import { origenDe } from './origenes.ts'

/** Una fila de la tabla `hallazgos`, sin lo que solo usa el recolector. */
export interface Fila {
  url: string
  origen: string
  dia: string
  titulo: string
  autor: string | null
  grupo: string | null
  /** El de la entidad, si lo da el grupo. */
  dominio: string | null
  entidades: string
  visto: string
}

/** Lo que se ha publicado sobre una entidad en unas mismas semanas, sin verificar. */
export interface Caso {
  /** «renap-2026-04-28». Es su ancla en la página. */
  id: string
  nombre: string
  tipo: TipoCaso
  /** Día en que se publicó por primera vez. */
  dia: string
  /** Los grupos que dicen haberla atacado. */
  grupos: string[]
  /** Los medios que lo publicaron. */
  medios: string[]
  /** Lo que responde la entidad, si algún titular lo dice. */
  respuesta: string | null
  /** Por lo que se encuentra en el buscador, ya normalizado. */
  texto: string
  fuentes: Fuente[]
}

/** Un ataque de la entidad que ya está en el registro o en la página de confirmados. */
export interface Comprobado {
  entidad: string
  fecha: string
}

/**
 * Casos que no se publican: porque lo pidió la entidad y tenía razón, porque se supo que era falso o porque
 * no es uno nuevo. Vale para todo lo que se diga de la entidad en esas semanas. La entidad es su `id` de
 * instituciones.ts o, si no está ahí, el nombre que dio el grupo.
 */
export const retirados: Comprobado[] = [
  // En 2025 se atribuyó a grupos chinos el ataque de 2022, que ya tiene ficha.
  { entidad: 'minex', fecha: '2025-04-29' },
]

/** Une lo que los grupos escriben de varias formas, como «La Tuerca» y «LA TUERCA», y sirve de ancla. */
const claveDe = (entidad: string) => claveSector(entidad) || entidad

const sinSigla = (nombre: string) => nombre.replace(/ \([^)]*\)$/, '')
/** El `id` de una entidad de /ataques/, por su nombre. */
export const idDe = (nombre: string) =>
  instituciones.find((i) => sinSigla(i.nombre) === sinSigla(nombre))?.id

const dias = (desde: string, hasta: string) => (Date.parse(hasta) - Date.parse(desde)) / 86_400_000
/** Lo publicado con menos de estos días de diferencia sobre una entidad se toma por el mismo caso. */
const margen = 60
/** La prensa sigue hablando durante meses de un ataque ya comprobado. Los grupos anuncian ataques nuevos. */
const margenPrensa = 180

const negacion =
  /\b(?:niegan?|descartan?|desmienten?) (?:(?:un|el|la|algun|ningun|posibles?|supuest[oa]s?|haber (?:sido|sufrido)) )*(?:hacke|jaque|ciber|ataque|intrusion|filtracion|incidente|vulner)|\bno (?:sufrio|sufrieron|(?:fue|fueron|ha sido|han sido) (?:vulnerad|atacad|hackead))|\bbase de datos (?:se encuentra|esta) integra\b|^falso:|\bes falso (?:el |la |que )?(?:(?:supuest[oa]|presunt[oa]|posible) )?(?:hacke|jaque|ciber|ataque|filtracion|vulner)|\b(?:hacke|jaque|ciber|ataque|filtracion)[^.,:;?]{0,30} es falso\b/
// «Sin afectación a sus clientes» no dice nada de los sistemas.
const ileso = /\b(?:no (?:hay|hubo)|sin) afectacion(?:es)?\b(?! (?:a|para) )/

/** Lo que responde la entidad en un titular. */
function respuestaEn(titular: string) {
  const limpio = normalizar(titular).replace(/["'“”«»]/g, '')
  if (negacion.test(limpio)) return 'La entidad lo niega'
  return ileso.test(limpio) ? 'Según el titular, no hubo afectación' : null
}
/** Si un titular la niega y otro no, se dice que la niega. */
function respuestaDe(titulos: string[]) {
  const respuestas = titulos.map(respuestaEn)
  return respuestas.find((r) => r?.includes('niega')) ?? respuestas.find(Boolean) ?? null
}
/** ¿Alguien dice que hubo un ataque? Si solo se ha publicado que no lo hubo, no hay caso que contar. */
const alguienLoDice = (filas: Fila[]) => filas.some(({ grupo, titulo }) => grupo || !respuestaEn(titulo))

const citar = ({ url, origen, dia, titulo, autor, grupo, visto }: Fila): Fuente => {
  const medio = origenDe(origen)?.nombre ?? new URL(url).hostname
  const recuperada = diaLocal(new Date(visto))
  return grupo
    ? { autor: medio, publicada: dia, titulo, detalle: `[Anuncio del grupo ${grupo}]`, url, recuperada }
    : { autor, publicada: dia, titulo, medio, url, recuperada }
}

/** Filas de una misma entidad, de la más antigua a la más reciente, partidas en casos. */
function partir(filas: Fila[]) {
  const partes: Fila[][] = []
  for (const fila of filas) {
    const ultima = partes.at(-1)
    if (ultima && dias(ultima.at(-1)!.dia, fila.dia) <= margen) ultima.push(fila)
    else partes.push([fila])
  }
  return partes
}

const unicos = (valores: string[]) => [...new Set(valores)]
function formar(clave: string, filas: Fila[]): Caso {
  const nombre = nombreDe(clave) ?? filas[0].titulo
  const dominio = filas.find((fila) => fila.dominio)?.dominio ?? null
  const publica = esPublica(clave, dominio)
  const grupos = unicos(filas.flatMap(({ grupo }) => grupo ?? []))
  const noticias = filas.filter(({ grupo }) => !grupo)
  const medios = unicos(
    noticias.map(({ origen }) => origenDe(origen)?.corto ?? origenDe(origen)?.nombre ?? origen),
  )
  return {
    id: `${clave}-${filas[0].dia}`,
    nombre,
    tipo: publica === undefined ? 'sin-clasificar' : publica ? 'publicas' : 'privadas',
    dia: filas[0].dia,
    grupos,
    medios,
    respuesta: respuestaDe(noticias.map(({ titulo }) => titulo)),
    texto: normalizar([nombre, clave, ...grupos].join(' ')),
    fuentes: filas.map(citar),
  }
}

/**
 * Junta por entidad y fecha lo recogido, del caso más reciente al más antiguo. Deja fuera los comprobados:
 * cuando un caso entra en el registro, sale solo de aquí. También los que solo cuentan un desmentido.
 */
export function agruparCasos(filas: Fila[], comprobados: Comprobado[]): Caso[] {
  const porEntidad = new Map<string, Fila[]>()
  for (const fila of filas.toSorted((a, b) => a.dia.localeCompare(b.dia))) {
    // De un grupo se publica el nombre que da, aunque no sea de una entidad conocida.
    const entidades = fila.entidades ? fila.entidades.split(',') : fila.grupo ? [fila.titulo] : []
    for (const entidad of entidades.map(claveDe)) {
      const suyas = porEntidad.get(entidad) ?? []
      // Algunos medios publican la misma noticia en dos direcciones.
      if (suyas.some((f) => f.origen === fila.origen && f.titulo === fila.titulo && f.dia === fila.dia))
        continue
      porEntidad.set(entidad, [...suyas, fila])
    }
  }
  const comprobado = (entidad: string, parte: Fila[]) => {
    const despues = parte.some(({ grupo }) => grupo) ? margen : margenPrensa
    return comprobados.some(
      (c) =>
        claveDe(c.entidad) === entidad &&
        dias(c.fecha, parte[0].dia) <= despues &&
        dias(parte.at(-1)!.dia, c.fecha) <= margen,
    )
  }
  return [...porEntidad]
    .flatMap(([entidad, suyas]) =>
      partir(suyas)
        .filter((parte) => alguienLoDice(parte) && !comprobado(entidad, parte))
        .map((parte) => formar(entidad, parte)),
    )
    .sort((a, b) => b.dia.localeCompare(a.dia) || a.nombre.localeCompare(b.nombre))
}

const enumerar = (nombres: string[]) =>
  nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : nombres[0]

/** «Lo anunció el grupo de atacantes Krybit, según Ransomware.live. También lo publicó La Hora». */
export function quienLoDice({ grupos, medios }: Pick<Caso, 'grupos' | 'medios'>) {
  const anuncio =
    grupos.length > 1 ? 'Lo anunciaron los grupos de atacantes' : 'Lo anunció el grupo de atacantes'
  const noticia = `${grupos.length ? 'También lo' : 'Lo'} ${medios.length > 1 ? 'publicaron' : 'publicó'}`
  return [
    grupos.length && `${anuncio} ${enumerar(grupos)}, según ${origenDe('ransomware')!.nombre}`,
    medios.length && `${noticia} ${enumerar(medios)}`,
  ]
    .filter(Boolean)
    .join('. ')
}
