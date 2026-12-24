import { env } from 'cloudflare:workers'
import { leerIndice } from './almacen'
import { agruparCasos, retirados, type Caso, type Fila } from './casos'
import { confirmados } from './comprobados'
import type { Lectura } from './origenes'

export interface CasoRecogido extends Caso {
  /** La entidad tiene alguna ficha en el registro y, con ella, su página y su monograma. */
  registrada: boolean
}
interface Recogido {
  casos: CasoRecogido[]
  lecturas: Lectura[]
}

const vigencia = 5 * 60_000
let memoria: { hora: number; recogido: Recogido } | undefined

/** Solo lo que ha aprobado una persona (`scripts/revisar.mjs`). */
const sqlHallazgos =
  'SELECT url, origen, dia, titulo, autor, grupo, dominio, entidades, datos, visto, ' +
  '(SELECT json_group_object(entidad, datos) FROM notas WHERE notas.url = hallazgos.url) AS notas ' +
  'FROM hallazgos ' +
  "WHERE decision = 'si' AND (entidades <> '' OR grupo IS NOT NULL)"

/**
 * Lo que ha recogido el sistema y una persona ha dejado publicar, sin verificar. Si la base de datos no responde, no devuelve nada: el
 * registro se sigue viendo sin esta parte.
 */
export async function leerRecogido(): Promise<Recogido | undefined> {
  if (memoria && Date.now() - memoria.hora < vigencia) return memoria.recogido
  try {
    const { brechas } = await leerIndice()
    const [filas, lecturas] = await env.DB.batch([
      env.DB.prepare(sqlHallazgos),
      env.DB.prepare('SELECT * FROM lecturas'),
    ])
    const fichas = brechas.map(({ empresa, fecha }) => ({ entidad: empresa, fecha }))
    const registradas = new Set(brechas.map(({ empresa }) => empresa))
    const casos = agruparCasos(filas.results as Fila[], [...fichas, ...confirmados, ...retirados])
    const recogido = {
      casos: casos.map((caso) => ({ ...caso, registrada: registradas.has(caso.entidad) })),
      lecturas: lecturas.results as Lectura[],
    }
    memoria = { hora: Date.now(), recogido }
    return recogido
  } catch {
    return undefined
  }
}

/** Los casos sin verificar, o ninguno si no se pueden leer. */
export const noVerificadas = async () => (await leerRecogido())?.casos ?? []
