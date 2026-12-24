import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { estilos } from './scripts/estilos.mjs'
import { leerRegistro } from './scripts/registro.mjs'
import { defineConfig, passthroughImageService } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import { codigoTransiciones } from './src/data/transiciones.ts'
import { atacadasSinFicha } from './src/data/ataques.ts'
import { detallar } from './src/data/detalle.ts'
import { leerDatos } from './src/data/guias.ts'
import { textoAdicional } from './src/data/indexar.ts'
import { rutaMosaico } from './src/data/mosaico.ts'
import { riesgos, slug } from './src/data/registro.ts'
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
        const { brechas: brechasRaw, empresas: empresasRaw, altas, ...registro } = leerRegistro()
        const entidades = new Map(empresasRaw.map((e) => [e.id, e]))
        const fuentes = Map.groupBy(registro.fuentes, slug)
        const cambios = Map.groupBy(registro.cambios, slug)
        const brechas = brechasRaw.map((b) => {
          const e = entidades.get(b.empresa)
          const s = slug(b)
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
            fuentes: (fuentes.get(s) ?? []).map((f) => ({
              autor: f.autor,
              publicada: f.publicada,
              titulo: f.titulo,
              traduccion: f.traduccion,
              detalle: f.detalle,
              medio: f.medio,
              url: f.url,
              aporta: f.aporta,
            })),
            publicada: altas.get(s),
            cambios: (cambios.get(s) ?? []).map((c) => [c.dia, c.motivo]),
          }
        })
        const indiceEmpresa = new Map(empresasRaw.map((e, i) => [e.id, i]))
        const registroCliente = {
          e: empresasRaw.map((e) => [
            e.id,
            e.nombre,
            e.publica,
            e.participacion_publica,
            e.sector,
            e.sigla,
          ]),
          b: brechas.map((b) => [
            indiceEmpresa.get(b.empresa),
            b.fecha,
            riesgos.indexOf(b.riesgo),
            b.resumen,
            textoAdicional({ ...b, expuestos: b.expuestos.join() }, b.sector),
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

// Los ataques sin ficha, en pocas palabras: el buscador los propone y así no carga la lista completa.
function ataquesSinFichaPlugin() {
  const id = 'virtual:ataques-sin-ficha'
  return {
    name: 'ataques-sin-ficha',
    resolveId: (origen) => (origen === id ? '\0' + id : undefined),
    load: (origen) =>
      origen === '\0' + id ? `export const sinFicha = ${JSON.stringify(atacadasSinFicha())}` : undefined,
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

// En desarrollo, el complemento de Cloudflare no deja leer lo que importa cloudflare.config.ts. sitio.ts es
// público y lo usan todas las páginas: sin esto, `bun run dev` responde siempre con un error.
function sitioEnDesarrolloPlugin() {
  return {
    name: 'sitio-en-desarrollo',
    config: {
      order: 'post',
      handler({ server }) {
        if (!server?.fs?.deny) return
        server.fs.deny = server.fs.deny.filter((ruta) => !ruta.endsWith('/src/data/sitio.ts'))
      },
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
    plugins: [
      registroEstaticoPlugin(),
      ataquesSinFichaPlugin(),
      sinModulePreloadPlugin(),
      sitioEnDesarrolloPlugin(),
    ],
    build: { assetsInlineLimit: 0, modulePreload: false },
    define: {
      'import.meta.env.BRECHAS_BUILD': JSON.stringify(Date.now().toString(36)),
      'import.meta.env.BRECHAS_TRANSICIONES_HASH': JSON.stringify(hashTransiciones),
    },
  },
})
