import { ataquesEnCsv } from '../../data/ataques-abiertos'

export const prerender = true

export const GET = () =>
  new Response(ataquesEnCsv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
