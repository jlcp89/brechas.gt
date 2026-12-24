import { brechas } from 'virtual:registro-estatico'
import { enJson } from '../../data/abiertos'

export const prerender = true

export const GET = () =>
  new Response(enJson(brechas), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
