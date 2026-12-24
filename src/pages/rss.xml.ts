import type { APIRoute } from 'astro'
import { brechas } from 'virtual:registro-estatico'
import { fecha } from '../data/registro'
import { idioma, marca } from '../data/sitio'

export const prerender = true

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapar = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])
const rfc822 = (iso: string) => new Date(iso + 'T00:00:00Z').toUTCString()

/** El día en que se publicó cada ficha o se corrigió por última vez. Revisarla sin cambiar nada no es noticia. */
const novedades = brechas
  .map((b) => {
    const [dia, cambio] = b.cambios[0] ?? [b.publicada]
    return { ...b, dia, cambio }
  })
  .sort((a, b) => (a.dia < b.dia ? 1 : a.dia > b.dia ? -1 : 0))
  .slice(0, 20)

export const GET: APIRoute = ({ site }) => {
  const origin = site!.origin
  const home = origin + '/'
  const rssUrl = origin + '/rss.xml'
  const xmlItems = novedades.map((b) => {
    // pubDate no es la fecha del caso: el texto aclara cuándo se hizo público y si falta confirmar el alcance.
    const contexto = `Se hizo público el ${fecha(b.fecha)}.${b.revisar ? ' Alcance por confirmar.' : ''}`
    const link = `${origin}/brecha/${b.slug}/`
    const titulo = escapar((b.cambio ? 'Corregida: ' : '') + b.titulo)
    const descripcion = escapar(
      `${b.cambio ? b.cambio + ' ' : ''}${b.nombre} · riesgo ${b.riesgo.toLowerCase()}. ${b.resumen}`,
    )
    // Cada corrección tiene su identificador: con el de siempre, un lector no la enseña como novedad.
    const id = b.cambio ? `${link}#${b.dia}` : link
    return `    <item>
      <title>${titulo}</title>
      <link>${link}</link>
      <guid isPermaLink="${!b.cambio}">${id}</guid>
      <pubDate>${rfc822(b.dia)}</pubDate>
      <category>${escapar(b.sector)}</category>
      <category>Riesgo ${b.riesgo.toLowerCase()}</category>
      <description>${descripcion}. ${contexto}</description>
    </item>`
  })
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>${marca} · Registro de brechas de seguridad</title>\n` +
    `    <link>${home}</link>\n` +
    `    <description>Fichas nuevas y corregidas de brechas de seguridad y datos personales expuestos en Guatemala.</description>\n` +
    `    <language>${idioma}</language>\n` +
    `    <atom:link href="${rssUrl}" rel="self" type="application/rss+xml" />\n` +
    `    <lastBuildDate>${rfc822(novedades[0].dia)}</lastBuildDate>\n` +
    xmlItems.join('\n') +
    `\n  </channel>\n</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
