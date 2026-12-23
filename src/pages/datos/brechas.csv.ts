import { brechas } from 'virtual:registro-estatico'
import { enCsv } from '../../data/abiertos'

export const prerender = true

export const GET = () =>
  new Response(enCsv(brechas), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
