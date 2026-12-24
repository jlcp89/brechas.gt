import { leerIndice, type Entrada } from './almacen'
import { contiene, normalizar, palabras } from './busqueda'
import { claveSector, ordenar, type Filtros } from './filtros'
import { textoAdicional } from './indexar'
import { graves, type Empresa, type Resumen } from './registro'

export async function totales() {
  return (await leerIndice()).totales
}

export async function ultimas(cantidad: number): Promise<Resumen[]> {
  return (await leerIndice()).brechas.slice(0, cantidad)
}

/** Las de mayor riesgo del último año (graves.dias). Con el mismo riesgo, primero la más reciente. */
export async function masGraves(): Promise<Resumen[]> {
  const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
  const { brechas } = await leerIndice()
  const [primero, segundo] = graves.riesgos
  const mayores: Entrada[] = []
  const siguientes: Entrada[] = []
  // brechas está ordenado por fecha DESC: en cuanto baja de «desde», no hay más recientes.
  for (const b of brechas) {
    if (b.fecha < desde) break
    if (b.riesgo === primero) {
      mayores.push(b)
      if (mayores.length === graves.cantidad) return mayores
    } else if (b.riesgo === segundo && mayores.length + siguientes.length < graves.cantidad) {
      siguientes.push(b)
    }
  }
  return mayores.concat(siguientes).slice(0, graves.cantidad)
}

export async function anios() {
  return (await leerIndice()).anios()
}

/** Nombres de los sectores del registro, por orden alfabético. */
export async function sectores() {
  return (await leerIndice()).sectores()
}

/** Alguna entidad tiene más de una brecha: sin eso, el filtro que las separa no sirve de nada. */
export async function hayReiteradas() {
  return (await leerIndice()).reiteradas().size > 0
}

/** Una URL con un sector que no existe debe dar 404. */
export async function existeSector(clave?: string) {
  return !clave || (await sectores()).some((s) => claveSector(s) === clave)
}

// Los textos normalizados solo se calculan una vez por ficha: cada pulsación del buscador los recorre.
const textos = new WeakMap<Entrada, string>()
function textoDe(b: Entrada, sector: string) {
  let texto = textos.get(b)
  if (texto === undefined) {
    texto =
      normalizar([b.nombre, b.sigla, b.empresa, b.resumen].join(' ')) + ' ' + textoAdicional(b, sector)
    textos.set(b, texto)
  }
  return texto
}

export async function filtrar({
  anio,
  riesgo,
  sector: clave,
  tipo,
  reiteradas,
  q,
  orden,
}: Filtros): Promise<Entrada[]> {
  const idx = await leerIndice()
  const buscadas = palabras(q)
  const sector = clave && idx.sectores().find((s) => claveSector(s) === clave)
  if (clave && !sector) return []
  const origen = anio ? (idx.porAnio().get(anio) ?? []) : idx.brechas
  if (!riesgo && !sector && !tipo && !reiteradas && !buscadas.length) return ordenar(origen, orden)

  const repetidas = reiteradas ? idx.reiteradas() : undefined
  const sectorDe = (b: Entrada) => idx.entidades.get(b.empresa)!.sector
  const resultado = origen.filter(
    (b) =>
      (!riesgo || b.riesgo === riesgo) &&
      (!sector || sectorDe(b) === sector) &&
      (!tipo || (tipo === 'publicas') === !!b.publica) &&
      (!repetidas || repetidas.has(b.empresa)) &&
      contiene(textoDe(b, sectorDe(b)), buscadas),
  )
  return ordenar(resultado, orden)
}

/** Empresas con su recuento completo, también cuando la lista está filtrada. */
export async function empresas(ids?: Set<string>): Promise<Empresa[]> {
  const ordenadas = (await leerIndice()).empresasOrdenadas()
  return ids ? ordenadas.filter((e) => ids.has(e.id)) : ordenadas
}
