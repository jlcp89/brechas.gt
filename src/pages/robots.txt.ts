import type { APIRoute } from 'astro'

export const prerender = true

/** Se genera para que la dirección del sitemap sea siempre la de la web. */
export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *
Allow: /
Disallow: /api/
Disallow: /mcp
Disallow: /*?q=
Disallow: /*?orden=

Sitemap: ${site!.origin}/sitemap.xml
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  )
