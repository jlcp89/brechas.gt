import { env } from 'cloudflare:workers'
import { handle } from '@astrojs/cloudflare/handler'

export { Limite } from './limite'

export default {
  fetch: handle,
  /** La tarea programada de cloudflare.config.ts. Carga el recolector solo entonces: las páginas no lo usan. */
  async scheduled() {
    const { recoger } = await import('./data/recoger')
    await recoger(env.DB, (url, opciones) => fetch(url, opciones), new Date())
  },
}
