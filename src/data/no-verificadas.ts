import { env } from 'cloudflare:workers'
import { leerIndice } from './almacen'
import { ataques, sinDocumento } from './ataques'
import { agruparCasos, retirados, type Caso, type Comprobado, type Fila } from './casos'
import { porNombre } from './instituciones'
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

const sqlHallazgos =
  'SELECT url, origen, dia, titulo, autor, grupo, dominio, entidades, datos, visto FROM hallazgos ' +
  "WHERE entidades <> '' OR grupo IS NOT NULL"

/** Los ataques confirmados que no tienen ficha. Los demás ya están en el registro. */
const confirmados = [...ataques, ...sinDocumento].flatMap(({ entidad, fecha }): Comprobado[] => {
  const id = porNombre(entidad)
  return id ? [{ entidad: id, fecha }] : []
})

/**
 * Lo que ha recogido el sistema y nadie ha verificado. Si la base de datos no responde, no devuelve nada: el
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
