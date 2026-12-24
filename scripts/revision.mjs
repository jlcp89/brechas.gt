import { createHash } from 'node:crypto'
import { agruparCasos } from '../src/data/casos.ts'

/**
 * Cambia si cambia algo de lo que se aprobaría. Así no se aprueba sin verla una fuente que llegó después de
 * enseñar la lista.
 */
const codigoDe = (filas) =>
  createHash('sha256')
    .update(
      JSON.stringify(
        filas.map((f) => [f.url, f.dia, f.titulo, f.autor, f.grupo, f.dominio, f.entidades, f.datos]),
      ),
    )
    .digest('hex')
    .slice(0, 6)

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
    const nuevas = suyas.filter(({ decision }) => !decision)
    return {
      caso,
      nuevas,
      publicadas: suyas.filter(({ decision }) => decision),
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
