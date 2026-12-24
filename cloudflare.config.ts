import { config } from './scripts/config.mjs'
import { dominio } from './src/data/sitio.ts'
import { bindings, defineConfig, exports, triggers } from 'cf/config'
export default defineConfig({
  accountId: config.accountId,
  worker: {
    name: 'brechas-gt',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-10',
    domains: config.zona ? [dominio] : [],
    workersDev: config.workersDevTemporal === true,
    previewUrls: false,
    observability: { enabled: false },
    assets: { runWorkerFirst: ['/api/*', '/mcp', '/mcp/'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: config.baseDatos }),
      AVISOS: bindings.kv({ id: config.namespace }),
      TURNSTILE: bindings.secret(),
    },
    exports: { Limite: exports.durableObject({ storage: 'sqlite' }) },
    // Cada turno lee una sola fuente de las que se recogen solas: ver src/data/recoger.ts.
    triggers: [triggers.scheduled({ schedule: '*/5 * * * *' })],
  },
})
