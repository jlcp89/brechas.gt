import type { APIRoute } from 'astro'

export const prerender = true

/**
 * Dónde avisar de un fallo de seguridad de esta web (RFC 9116). Caduca once meses después de la última
 * publicación: si nadie mantiene la web, el contacto deja de valer.
 */
export const GET: APIRoute = ({ site }) => {
  // La hora se lee aquí: fuera de una petición, en un Worker siempre es 1970.
  const caducidad = new Date(Date.now() + 330 * 864e5).toISOString().slice(0, 10) + 'T00:00:00Z'
  return new Response(
    `Contact: ${site!.origin}/avisar/
Expires: ${caducidad}
Preferred-Languages: es
Canonical: ${site!.origin}/.well-known/security.txt
Policy: ${site!.origin}/criterios/#privacidad
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  )
}
