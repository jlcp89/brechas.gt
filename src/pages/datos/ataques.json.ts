import { ataquesEnJson } from '../../data/ataques-abiertos'

export const prerender = true

export const GET = () =>
  new Response(ataquesEnJson(), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
