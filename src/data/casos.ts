import type { Fuente } from './apa.ts'
import { normalizar } from './busqueda.ts'
import { datosGuardados, enOrden, nombrarDatos, riesgoPor, type DatoCaso } from './datos-casos.ts'
import { datosEnTitular } from './datos-nombrados.ts'
import { ordenarCasos, type TipoCaso } from './filtros-casos.ts'
import { claveSector } from './filtros.ts'
import { esPublica, instituciones, nombreDe } from './instituciones.ts'
import { diaLocal } from './lectores.ts'
import { aEntidad, enumerar } from './nombres.ts'
import { origenDe } from './origenes.ts'
import type { Riesgo } from './registro.ts'
import { respuestaEn, type Respuesta } from './respuestas.ts'
import { cuentaUnoNuevo, hablaDeSi } from './titulares.ts'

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
  /** Las que da `afectadas`, separadas por comas. */
  entidades: string
  /** Los que da `datosEnAnuncio`, separados por comas. Las noticias no los tienen. */
  datos: string | null
  visto: string
}

/** Lo que se ha publicado sobre una entidad en unas mismas semanas, sin verificar. */
export interface Caso {
  /** «renap-2026-04-28». Va en la dirección de su página. */
  id: string
  /** Su `id` de instituciones.ts, que es también el del registro, o el nombre que dio el grupo. */
  entidad: string
  nombre: string
  tipo: TipoCaso
  /** Día en que se publicó por primera vez. */
  dia: string
  /** Los grupos que dicen haberla atacado. */
  grupos: string[]
  /** Los medios que lo publicaron. */
  medios: string[]
  /** Lo que se dice en contra: que la entidad lo niega, que no hubo daños… */
  respuesta: string | null
  /** Los datos que se habrían llevado, si los nombra alguna fuente. */
  datos: DatoCaso[]
  /** Los que nombra cada una: «el grupo Krybit», «el titular de La Hora». */
  segun: { quien: string; datos: DatoCaso[] }[]
  /** El que tendría si fuera cierto. Falta si no se sabe qué datos son. */
  riesgo?: Riesgo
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
/**
 * La prensa sigue hablando durante meses de un ataque ya comprobado, y «el hackeo a la SAT» es siempre ese
 * mientras no diga que hay otro. Los grupos anuncian ataques nuevos.
 */
const margenPrensa = 180

const respuestas: Record<Respuesta, string> = {
  niega: 'Según un titular, no hubo ataque',
  ileso: 'Según un titular, no hubo afectación',
  intento: 'Según un titular, fue un intento',
}
/** Lo que se dice en contra. Si lo dice la propia entidad, eso es lo que se cuenta. */
function respuestaA(clave: string, dichos: Dicho[]) {
  if (dichos.some(({ fila, respuesta }) => respuesta === 'niega' && hablaDeSi(fila.titulo, clave)))
    return 'La entidad lo niega'
  const dada = (['niega', 'ileso', 'intento'] as const).find((r) =>
    dichos.some((d) => d.respuesta === r),
  )
  return dada ? respuestas[dada] : null
}

const citar = ({ url, origen, dia, titulo, autor, grupo, visto }: Fila): Fuente => {
  const medio = origenDe(origen)?.nombre ?? new URL(url).hostname
  const recuperada = diaLocal(new Date(visto))
  return grupo
    ? { autor: medio, publicada: dia, titulo, detalle: `[Anuncio del grupo ${grupo}]`, url, recuperada }
    : { autor, publicada: dia, titulo, medio, url, recuperada }
}

/** Una fila y lo que dice de una entidad. */
interface Dicho {
  fila: Fila
  /** Cuenta un ataque. Si no, lo niega o lo recuerda de paso: solo acompaña a otra. */
  abre: boolean
  respuesta?: Respuesta
}
/** Lo que se dice de una entidad en unas mismas semanas. */
interface Parte {
  /** Los días de la primera y la última fila que cuentan un ataque. */
  desde: string
  hasta: string
  dichos: Dicho[]
}

/** Lo que se ha dicho de una entidad, de lo más antiguo a lo más reciente, partido en casos. */
function partir(dichos: Dicho[]) {
  const partes: Parte[] = []
  for (const dicho of dichos.filter(({ abre }) => abre)) {
    const { dia } = dicho.fila
    const ultima = partes.at(-1)
    if (!ultima || dias(ultima.hasta, dia) > margen)
      partes.push({ desde: dia, hasta: dia, dichos: [dicho] })
    else {
      ultima.hasta = dia
      ultima.dichos.push(dicho)
    }
  }
  for (const dicho of dichos.filter(({ abre }) => !abre)) {
    const { dia } = dicho.fila
    const cerca = ({ desde, hasta }: Parte) => dias(dia, desde) <= margen && dias(hasta, dia) <= margen
    partes.findLast(cerca)?.dichos.push(dicho)
  }
  return partes
}

const medioDe = (origen: string) => origenDe(origen)?.corto ?? origenDe(origen)?.nombre ?? origen
/** Los datos que cada fuente dice que se llevaron. Lo que solo recuerda el caso no cuenta. */
function quienNombraDatos(clave: string, dichos: Dicho[]): Caso['segun'] {
  const porFuente = new Map<string, DatoCaso[]>()
  for (const { fila, abre } of dichos) {
    const datos = fila.grupo
      ? datosGuardados(fila.datos)
      : abre
        ? datosEnTitular(fila.titulo, clave)
        : []
    const quien = fila.grupo ? 'el grupo ' + fila.grupo : 'el titular de ' + medioDe(fila.origen)
    if (datos.length) porFuente.set(quien, enOrden([...(porFuente.get(quien) ?? []), ...datos]))
  }
  return [...porFuente].map(([quien, datos]) => ({ quien, datos }))
}

const unicos = (valores: string[]) => [...new Set(valores)]
function formar(clave: string, { desde, dichos }: Parte): Caso {
  const filas = dichos.map(({ fila }) => fila).toSorted((a, b) => a.dia.localeCompare(b.dia))
  const nombre = nombreDe(clave) ?? filas[0].titulo
  const dominio = filas.find((fila) => fila.dominio)?.dominio ?? null
  const publica = esPublica(clave, dominio)
  const grupos = unicos(filas.flatMap(({ grupo }) => grupo ?? []))
  // Quien solo publica el desmentido está entre las fuentes, pero no es quien lo cuenta.
  const medios = unicos(
    dichos.filter(({ abre, fila }) => abre && !fila.grupo).map(({ fila }) => medioDe(fila.origen)),
  )
  const segun = quienNombraDatos(clave, dichos)
  const datos = enOrden(segun.flatMap((fuente) => fuente.datos))
  return {
    id: `${clave}-${desde}`,
    entidad: clave,
    nombre,
    tipo: publica === undefined ? 'sin-clasificar' : publica ? 'publicas' : 'privadas',
    dia: desde,
    grupos,
    medios,
    respuesta: respuestaA(clave, dichos),
    datos,
    segun,
    riesgo: riesgoPor(datos),
    texto: normalizar([nombre, clave, ...grupos, nombrarDatos(datos)].join(' ')),
    fuentes: filas.map(citar),
  }
}

/** Las entidades de una fila y si cuenta un ataque a cada una. */
function dichosDe(fila: Fila): [entidad: string, dicho: Dicho][] {
  // De un grupo se publica el nombre que da, aunque no sea de una entidad conocida.
  if (fila.grupo) return [[claveDe(fila.entidades || fila.titulo), { fila, abre: true }]]
  if (!fila.entidades) return []
  const respuesta = respuestaEn(fila.titulo)
  return fila.entidades.split(',').map((entidad) => {
    const abre = !entidad.startsWith('(') && !respuesta
    return [entidad.replace(/[()]/g, ''), { fila, abre, respuesta }]
  })
}

/**
 * Junta por entidad y fecha lo recogido, del caso más reciente al más antiguo. Deja fuera los comprobados:
 * cuando un caso entra en el registro, sale solo de aquí. Tampoco hay caso si nadie cuenta un ataque: lo que lo
 * niega o lo recuerda solo acompaña a lo que sí.
 */
export function agruparCasos(filas: Fila[], comprobados: Comprobado[]): Caso[] {
  const porEntidad = new Map<string, Dicho[]>()
  for (const fila of filas.toSorted((a, b) => a.dia.localeCompare(b.dia))) {
    for (const [entidad, dicho] of dichosDe(fila)) {
      const suyos = porEntidad.get(entidad) ?? []
      // Algunos medios publican la misma noticia en dos direcciones.
      const repetida = ({ fila: f }: Dicho) =>
        f.origen === fila.origen && f.titulo === fila.titulo && f.dia === fila.dia
      if (!suyos.some(repetida)) porEntidad.set(entidad, [...suyos, dicho])
    }
  }
  const comprobado = (entidad: string, { desde, hasta, dichos }: Parte) => {
    const cuentan = dichos.filter(({ abre }) => abre).map(({ fila }) => fila)
    const despues = cuentan.some(({ grupo }) => grupo)
      ? margen
      : cuentan.some(({ titulo }) => cuentaUnoNuevo(titulo))
        ? margenPrensa
        : Infinity
    return comprobados.some(
      (c) =>
        claveDe(c.entidad) === entidad &&
        dias(c.fecha, desde) <= despues &&
        dias(hasta, c.fecha) <= margen,
    )
  }
  const casos = [...porEntidad].flatMap(([entidad, suyos]) =>
    partir(suyos)
      .filter((parte) => !comprobado(entidad, parte))
      .map((parte) => formar(entidad, parte)),
  )
  return ordenarCasos(casos, {})
}

/** «Lo anunció el grupo Krybit, según Ransomware.live. También lo publicó La Hora». */
export function quienLoDice({ grupos, medios }: Pick<Caso, 'grupos' | 'medios'>) {
  const anuncio = grupos.length > 1 ? 'Lo anunciaron los grupos' : 'Lo anunció el grupo'
  const noticia = `${grupos.length ? 'También lo' : 'Lo'} ${medios.length > 1 ? 'publicaron' : 'publicó'}`
  return [
    grupos.length && `${anuncio} ${enumerar(grupos)}, según ${origenDe('ransomware')!.nombre}`,
    medios.length && `${noticia} ${enumerar(medios)}`,
  ]
    .filter(Boolean)
    .join('. ')
}

/** La página de un caso. El nombre que da un grupo puede llevar cualquier signo. */
export const rutaCaso = (id: string) => `/no-verificadas/${encodeURIComponent(id)}/`

/** «El grupo Krybit dice haber atacado a Liztex» o «La Hora informa de un posible ataque al INDE». */
export function tituloCaso({ nombre, grupos, medios }: Pick<Caso, 'nombre' | 'grupos' | 'medios'>) {
  if (grupos.length > 1) return `Los grupos ${enumerar(grupos)} dicen haber atacado ${aEntidad(nombre)}`
  if (grupos.length) return `El grupo ${grupos[0]} dice haber atacado ${aEntidad(nombre)}`
  const quienes = enumerar(medios)
  return (
    quienes[0].toUpperCase() +
    quienes.slice(1) +
    ` ${medios.length > 1 ? 'informan' : 'informa'} de un posible ataque ${aEntidad(nombre)}`
  )
}

/**
 * El caso de una dirección. Su fecha cambia si aparece una noticia anterior: entonces vale el otro de la misma
 * entidad.
 */
export const casoDe = <T extends Pick<Caso, 'id' | 'entidad'>>(casos: T[], id: string) =>
  casos.find((caso) => caso.id === id) ?? casos.find(({ entidad }) => entidad === entidadDe(id))
/** «renap», de «renap-2026-04-28». */
export const entidadDe = (id: string) => id.replace(/-\d{4}-\d{2}-\d{2}$/, '')
