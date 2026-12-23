import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { estilos } from './scripts/estilos.mjs'
import { leerRegistro } from './scripts/registro.mjs'
import { defineConfig, passthroughImageService } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import { codigoTransiciones } from './src/data/transiciones.ts'
import { normalizar } from './src/data/busqueda.ts'
import { detallar } from './src/data/detalle.ts'
import { leerDatos } from './src/data/guias.ts'
import { rutaMosaico } from './src/data/mosaico.ts'
import { riesgos } from './src/data/registro.ts'
import { direccion } from './src/data/sitio.ts'

const hashTransiciones = 'sha256-' + createHash('sha256').update(codigoTransiciones).digest('base64')

// Expone el registro en compilación solo para páginas prerenderizadas (fichas, empresas, sitemap, RSS y
// el índice estático del buscador): 0 bytes añadidos al Worker en runtime.
function registroEstaticoPlugin() {
  const id = 'virtual:registro-estatico'
  const resuelto = '\0' + id
  let cache
  return {
    name: 'registro-estatico',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      if (!cache) {
        const { brechas: brechasRaw, empresas: empresasRaw, fuentes: fuentesRaw } = leerRegistro()
        const entidades = new Map(empresasRaw.map((e) => [e.id, e]))
        const fuentesPorSlug = new Map()
        for (const f of fuentesRaw) {
          const k = f.empresa + '-' + f.fecha
          let lista = fuentesPorSlug.get(k)
          if (!lista) fuentesPorSlug.set(k, (lista = []))
          lista.push([f.titulo, f.url])
        }
        const brechas = brechasRaw.map((b) => {
          const e = entidades.get(b.empresa)
          const s = b.empresa + '-' + b.fecha
          return {
            empresa: b.empresa,
            nombre: e.nombre,
            sector: e.sector,
            publica: e.publica,
            participacion_publica: e.participacion_publica,
            fecha: b.fecha,
            fechaMs: Date.parse(b.fecha),
            riesgo: b.riesgo,
            resumen: b.resumen,
            titulo: b.titulo,
            hechos: b.hechos,
            datos: b.datos,
            respuesta: b.respuesta,
            consejo: b.consejo,
            revision: b.revision,
            revisar: b.revisar,
            expuestos: leerDatos(b.expuestos),
            incidente: b.incidente,
            deteccion: b.deteccion,
            aviso: b.aviso ?? b.fecha,
            privacidad: e.privacidad,
            slug: s,
            fuentes: fuentesPorSlug.get(s) ?? [],
          }
        })
        const indiceEmpresa = new Map(empresasRaw.map((e, i) => [e.id, i]))
        const registroCliente = {
          e: empresasRaw.map((e) => [e.id, e.nombre, e.publica, e.participacion_publica, e.sector]),
          b: brechas.map((b) => [
            indiceEmpresa.get(b.empresa),
            b.fecha,
            riesgos.indexOf(b.riesgo),
            b.resumen,
            normalizar(b.datos + ' ' + b.titulo),
            b.revisar ? 1 : 0,
            detallar(b.datos, b.expuestos),
          ]),
        }
        cache = `export const brechas = ${JSON.stringify(brechas)};\nexport const empresas = ${JSON.stringify(empresasRaw)};\nexport const registroCliente = ${JSON.stringify(registroCliente)};`
      }
      return cache
    },
  }
}

// Evita el helper __vitePreload (~1,8 KB) en import() dinámicos del cliente (solo cargan JS puro).
function sinModulePreloadPlugin() {
  return {
    name: 'sin-module-preload',
    configEnvironment(name) {
      if (name === 'client') return { build: { modulePreload: false } }
    },
  }
}

export default defineConfig({
  site: direccion,
  // No usamos astro:assets en runtime: evita empaquetar el endpoint /_image y ~43 KB muertos en el Worker.
  adapter: cloudflare({ imageService: 'custom' }),
  image: {
    service: passthroughImageService(),
    endpoint: { entrypoint: './src/data/sin-imagen.ts' },
  },
  session: false,
  integrations: [
    { name: 'estilos', hooks: { 'astro:build:done': estilos } },
    {
      name: 'mosaico-logos',
      hooks: {
        'astro:server:setup': ({ server }) => {
          server.middlewares.use(rutaMosaico, async (_, res, next) => {
            try {
              const { mosaico } = await import('./scripts/mosaico.mjs')
              const imagen = await mosaico()
              res.setHeader('Content-Type', 'image/avif')
              res.end(imagen)
            } catch (error) {
              next(error)
            }
          })
        },
        'astro:build:done': async ({ dir }) => {
          const { mosaico } = await import('./scripts/mosaico.mjs')
          await writeFile(new URL(rutaMosaico.slice(1), dir), await mosaico())
        },
      },
    },
    {
      name: 'tarjetas-sociales',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const { tarjetas } = await import('./scripts/tarjetas.mjs')
          await tarjetas({ dir })
        },
      },
    },
  ],
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [registroEstaticoPlugin(), sinModulePreloadPlugin()],
    build: { assetsInlineLimit: 0, modulePreload: false },
    define: {
      'import.meta.env.BRECHAS_BUILD': JSON.stringify(Date.now().toString(36)),
      'import.meta.env.BRECHAS_TRANSICIONES_HASH': JSON.stringify(hashTransiciones),
    },
  },
})
