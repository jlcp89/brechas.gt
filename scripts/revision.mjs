import { createHash } from 'node:crypto'
import { agruparCasos, entidadDe } from '../src/data/casos.ts'
import { leerCuerpo } from '../src/data/cuerpo.ts'
import { esDato } from '../src/data/datos-casos.ts'
import { proponer } from '../src/data/datos-nota.ts'

/**
 * Cambia si cambia algo de lo que se aprobaría. Así no se aprueba sin verla una fuente que llegó después de
 * enseñar la lista.
 */
const codigoDe = (filas) =>
  createHash('sha256')
    .update(
      JSON.stringify(
        filas.map((f) => [
          f.url,
          f.dia,
          f.titulo,
          f.autor,
          f.grupo,
          f.dominio,
          f.entidades,
          f.datos,
          f.notas,
        ]),
      ),
    )
    .digest('hex')
    .slice(0, 6)

/** Las entidades a las que una noticia presenta como atacadas. Las que van entre paréntesis solo la acompañan. */
const atacadas = ({ grupo, entidades }) =>
  grupo ? [] : entidades.split(',').filter((id) => id && !id.startsWith('('))
const guardar = (lecturas) =>
  JSON.stringify(
    Object.fromEntries(lecturas.map((l) => [l.entidad, l.propuestos.map((m) => m.dato).join()])),
  )

/**
 * Lee enteras las noticias que esperan una decisión y pone en cada una los datos que propone (`notas`), con sus frases
 * (`lecturas`), o por qué no se pudo leer (`fallo`). A cada medio se le piden de una en una.
 */
export async function leerNoticias(filas, pedir) {
  const pendientes = Map.groupBy(
    filas.filter((fila) => esperan(fila) && atacadas(fila).length),
    ({ origen }) => origen,
  )
  await Promise.all(
    [...pendientes.values()].map(async (suyas) => {
      for (const fila of suyas) {
        try {
          const parrafos = leerCuerpo(await pedir(fila.url), fila.origen)
          fila.lecturas = proponer(fila.titulo, atacadas(fila), parrafos)
          fila.notas = guardar(fila.lecturas)
        } catch (error) {
          fila.fallo = error.message
          fila.notas = null
        }
      }
    }),
  )
}
/** Lo nuevo y, al repasar, también lo que ya se publica. */
const esperan = ({ decision, repasa }) => !decision || (repasa && decision === 'si')

/**
 * Los casos tal como quedarían, con las fuentes que esperan una decisión (`nuevas`) y las que ya se publican. Una
 * noticia puede nombrar a dos entidades: `tambien` dice en qué otros casos saldría.
 */
export function revisar(filas, comprobados) {
  // La misma noticia en dos direcciones se cita una vez: mejor por la que ya está aprobada.
  const vivas = filas
    .filter(({ decision }) => decision !== 'no')
    .toSorted((a, b) => Number(!a.decision) - Number(!b.decision))
  const porUrl = new Map(vivas.map((fila) => [fila.url, fila]))
  const casos = agruparCasos(vivas, comprobados).map((caso) => {
    const suyas = caso.fuentes.map(({ url }) => porUrl.get(url))
    const nuevas = suyas.filter(esperan)
    return {
      caso,
      nuevas,
      publicadas: suyas.filter((fila) => !esperan(fila)),
      codigo: codigoDe(nuevas),
    }
  })
  return casos.map((revisado) => ({
    ...revisado,
    tambien: casos
      .filter((otro) => otro !== revisado && otro.nuevas.some((f) => revisado.nuevas.includes(f)))
      .map(({ caso }) => caso.id),
  }))
}

/** Las fuentes de los casos que se piden, como `sat-2026-05-01:3fa9c1`. Falla si alguno ya no es el que se vio. */
export function elegir(casos, pedidos) {
  // Una noticia que nombra a dos entidades está en los dos casos: cuenta una vez.
  const elegidas = pedidos.flatMap((pedido) => {
    const [, id, codigo] = pedido.match(/^(.+):([0-9a-f]{6})$/) ?? []
    if (!id) throw new Error(`«${pedido}» necesita su código, como sat-2026-05-01:3fa9c1`)
    const revisado = casos.find(({ caso, nuevas }) => caso.id === id && nuevas.length)
    if (!revisado) throw new Error(`«${id}» no espera ninguna decisión`)
    if (revisado.codigo !== codigo)
      throw new Error(`«${id}» ha cambiado desde que se mostró: vuelve a ver la lista`)
    return revisado.nuevas
  })
  return [...new Set(elegidas)]
}

/** Como `elegir`, pero para publicarlas: tienen que haberse leído enteras. */
export function elegirLeidas(casos, pedidos) {
  const filas = elegir(casos, pedidos)
  const sinLeer = filas.find(({ fallo }) => fallo)
  if (sinLeer)
    throw new Error(
      `No se aprueba sin leerla entera: ${sinLeer.url} (${sinLeer.fallo}). Prueba más tarde`,
    )
  return filas
}

/**
 * Cambia los datos propuestos para un caso, como `sat-2026-05-01:3fa9c1=dpi,contacto`. Cada noticia se queda con los que
 * ella nombra: no se puede añadir uno que ninguna diga. Sin nada detrás del «=», ninguno.
 */
export function corregir(casos, correcciones, aprobados) {
  for (const correccion of correcciones) {
    const [, pedido, lista] = correccion.match(/^(.+:[0-9a-f]{6})=([a-z,]*)$/) ?? []
    if (!pedido) throw new Error(`«${correccion}» no es como sat-2026-05-01:3fa9c1=dpi,contacto`)
    if (!aprobados.includes(pedido))
      throw new Error(`Para cambiar sus datos, aprueba también «${pedido}»`)
    const [entidad, datos] = [entidadDe(pedido.split(':')[0]), lista.split(',').filter(Boolean)]
    const lecturas = elegirLeidas(casos, [pedido]).flatMap((fila) =>
      (fila.lecturas ?? []).filter((l) => l.entidad === entidad).map((lectura) => ({ fila, lectura })),
    )
    const nombra = ({ lectura }, dato) =>
      [...lectura.propuestos, ...lectura.dudosos].find((m) => m.dato === dato)
    for (const dato of datos) {
      if (!esDato(dato)) throw new Error(`«${dato}» no está en la tabla de src/data/datos-casos.ts`)
      if (!lecturas.some((l) => nombra(l, dato)))
        throw new Error(`Ninguna noticia de «${pedido}» nombra «${dato}»`)
    }
    for (const l of lecturas) {
      const elegidos = datos.flatMap((dato) => nombra(l, dato) ?? [])
      l.lectura.propuestos = elegidos
      l.fila.notas = guardar(l.fila.lecturas)
    }
  }
}

/** Guarda lo leído de esas filas. Por el número de fila: ningún texto de fuera entra en la consulta. */
export function sqlNotas(filas, dia) {
  const valores = filas.flatMap(({ fila, notas, lecturas }) =>
    lecturas
      ? Object.entries(JSON.parse(notas)).map(([entidad, datos]) => [Number(fila), entidad, datos])
      : [],
  )
  if (!valores.length) return undefined
  if (valores.some(([, ...textos]) => textos.some((texto) => !/^[a-z0-9,-]*$/.test(texto))))
    throw new Error('Una entidad o un dato tiene signos que no se esperan')
  // Una sola lista: D1 no deja unir más de cinco SELECT. Los textos ya no pueden llevar comillas.
  return (
    'INSERT INTO notas (url, entidad, datos, leida) ' +
    `SELECT h.url, v.value ->> 1, v.value ->> 2, '${dia}' FROM json_each('${JSON.stringify(valores)}') AS v ` +
    'JOIN hallazgos AS h ON h.rowid = v.value ->> 0 WHERE true ' +
    'ON CONFLICT (url, entidad) DO UPDATE SET datos = excluded.datos, leida = excluded.leida'
  )
}
