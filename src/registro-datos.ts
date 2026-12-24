// El registro en el navegador: lo descarga y lo filtra igual que src/data/consultas.ts en el Worker.
import type { RegistroCliente } from 'virtual:registro-estatico'
import { contiene, normalizar, palabras } from './data/busqueda'
import { claveSector, type Filtros } from './data/filtros'
import { riesgos, type Distintivos, type Riesgo } from './data/registro'

export interface EntidadLocal extends Distintivos {
  id: string
  nombre: string
  brechas: number
  ultima: string
}

export interface BrechaLocal extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  riesgoIdx: number
  /** Clave del sector, como en la URL. */
  sector: string
  resumen: string
  revisar: boolean
  texto: string
}

export interface DatosLocales {
  brechas: BrechaLocal[]
  empresasOrdenadas: EntidadLocal[]
  repetidas: Set<string>
  sectores: string[]
}

let promesaDatos: Promise<DatosLocales | null> | undefined

// Carga del índice estático (/datos/registro.json, 0 invocaciones de Worker) en paralelo al módulo.
export function cargarDatos(): Promise<DatosLocales | null> {
  if (!promesaDatos) {
    promesaDatos = fetch(`/datos/registro.json?v=${import.meta.env.BRECHAS_BUILD}`)
      .then((res) => (res.ok ? (res.json() as Promise<RegistroCliente>) : null))
      .then((raw) => {
        if (!raw) return null
        const conteo = new Int32Array(raw.e.length)
        const ultima = new Array<string>(raw.e.length).fill('')
        const clavesSector = raw.e.map((e) => claveSector(e[4]))
        const brechas: BrechaLocal[] = new Array(raw.b.length)
        for (let i = 0; i < raw.b.length; i++) {
          const [ei, fechaIso, riesgoIdx, resumen, extraNorm, revisar] = raw.b[i]
          const [id, nombre, publica, participacion_publica, , sigla] = raw.e[ei]
          conteo[ei]++
          if (!ultima[ei]) ultima[ei] = fechaIso
          brechas[i] = {
            empresa: id,
            nombre,
            publica,
            participacion_publica,
            fecha: fechaIso,
            riesgo: riesgos[riesgoIdx],
            riesgoIdx,
            sector: clavesSector[ei],
            resumen,
            revisar: !!revisar,
            texto: `${normalizar(`${nombre} ${sigla ?? ''} ${id} ${resumen}`)} ${extraNorm}`,
          }
        }
        const repetidas = new Set<string>()
        const empresasOrdenadas: EntidadLocal[] = []
        const alfabetico = new Intl.Collator('es').compare
        for (let i = 0; i < raw.e.length; i++) {
          if (!conteo[i]) continue
          const [id, nombre, publica, participacion_publica] = raw.e[i]
          if (conteo[i] > 1) repetidas.add(id)
          empresasOrdenadas.push({
            id,
            nombre,
            publica,
            participacion_publica,
            brechas: conteo[i],
            ultima: ultima[i],
          })
        }
        empresasOrdenadas.sort((a, b) => alfabetico(a.nombre, b.nombre))
        return { brechas, empresasOrdenadas, repetidas, sectores: [...new Set(raw.e.map((e) => e[4]))] }
      })
      .catch(() => {
        promesaDatos = undefined
        return null
      })
  }
  return promesaDatos
}

// Empieza a descargar el JSON en cuanto se importa este módulo.
void cargarDatos()

/** Las brechas que coinciden con los filtros, en el orden del registro. */
export function filtrarDatos({ brechas, repetidas }: DatosLocales, filtros: Filtros) {
  const { anio, riesgo, sector, tipo, reiteradas, q } = filtros
  const buscadas = palabras(q)
  return brechas.filter(
    (b) =>
      (!anio || b.fecha.startsWith(anio)) &&
      (!riesgo || b.riesgo === riesgo) &&
      (!sector || b.sector === sector) &&
      (!tipo || (tipo === 'publicas') === !!b.publica) &&
      (!reiteradas || repetidas.has(b.empresa)) &&
      contiene(b.texto, buscadas),
  )
}
