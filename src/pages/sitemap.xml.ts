import type { APIRoute } from 'astro'
import { brechas } from 'virtual:registro-estatico'
import { revisionAtaques } from '../data/ataques'
import { revisionEstandares } from '../data/estandares'
import { claveSector, ruta } from '../data/filtros'
import { datos, datosConGuia } from '../data/guias'
import { revisionGuias } from '../data/guias-textos'

export const prerender = true

export const GET: APIRoute = ({ site }) => {
  const reciente = (filas: typeof brechas) => {
    let max = ''
    for (const b of filas) if (b.revision > max) max = b.revision
    return max
  }
  const porEmpresa = Map.groupBy(brechas, (b) => b.empresa)
  const porAnio = Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))
  const porRiesgo = Map.groupBy(brechas, (b) => b.riesgo)
  const porSector = Map.groupBy(brechas, (b) => claveSector(b.sector))
  const fechasAnio = [...porAnio].map(([anio, filas]) => [anio, reciente(filas)] as const)
  const fechasRiesgo = [...porRiesgo].map(([riesgo, filas]) => [riesgo, reciente(filas)] as const)
  const fechasSector = [...porSector].map(([sector, filas]) => [sector, reciente(filas)] as const)
  const ultima = reciente(brechas)
  const ultimaPublica = reciente(brechas.filter((b) => b.publica))
  const ultimaPrivada = reciente(brechas.filter((b) => !b.publica))
  const paths: [string, string?][] = [
    ['/', ultima],
    ...['/avisar/', '/aviso-legal/', '/criterios/', '/mis-empresas/', '/no-verificadas/'].map(
      (path): [string] => [path],
    ),
    [ruta('brechas', { estado: 'verificadas' }), ultima],
    ['/estandares/', revisionEstandares],
    ['/ataques/', revisionAtaques],
    ...['/guias/', ...datos.map((dato) => datosConGuia[dato].ruta)].map((path): [string, string] => [
      path,
      revisionGuias,
    ]),
    ...(['brechas', 'empresas'] as const).flatMap((vista): [string, string][] => [
      [ruta(vista), ultima],
      ...fechasAnio.map(([anio, fecha]): [string, string] => [ruta(vista, { anio }), fecha]),
      ...fechasRiesgo.map(([riesgo, fecha]): [string, string] => [ruta(vista, { riesgo }), fecha]),
      ...fechasSector.map(([sector, fecha]): [string, string] => [ruta(vista, { sector }), fecha]),
      [ruta(vista, { tipo: 'publicas' }), ultimaPublica],
      [ruta(vista, { tipo: 'privadas' }), ultimaPrivada],
    ]),
    ...[...porEmpresa].map(([id, filas]): [string, string] => [`/empresa/${id}/`, reciente(filas)]),
    ...brechas.map((b): [string, string] => [`/brecha/${b.slug}/`, b.revision]),
  ]
  const origin = site!.origin
  const urls = paths.map(
    ([path, fecha]) =>
      `<url><loc>${origin}${path}</loc>${fecha ? `<lastmod>${fecha}</lastmod>` : ''}</url>`,
  )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
