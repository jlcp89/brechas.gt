import { createHash } from 'node:crypto'
import { availableParallelism } from 'node:os'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { encodePng8 } from './png8.mjs'
import { leerRegistro } from './registro.mjs'
import { fecha, miniatura, original, riesgos, slug } from '../src/data/registro.ts'
import { claveSector, ruta } from '../src/data/filtros.ts'
import { datos, datosConGuia } from '../src/data/guias.ts'
import { guias } from '../src/data/guias-textos.ts'
import { marca } from '../src/data/sitio.ts'
import { sinConfirmar } from '../src/data/textos.ts'

const sha1 = (partes) => {
  const h = createHash('sha1')
  for (const p of partes) h.update(p)
  return h.digest('hex').slice(0, 20)
}

/** Imagen de la portada: la huella, el nombre de la web y qué es. */
async function portada({ dir, huella, tinta }) {
  const lienzo = createCanvas(1200, 630)
  const ctx = lienzo.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 1200, 630)
  ctx.drawImage(huella, 530, 84, 140, 148)
  ctx.fillStyle = tinta
  ctx.textAlign = 'center'
  for (const [texto, y, cuerpo] of [
    [marca, 386, 164],
    ['Registro público de brechas de seguridad', 485, 43],
    ['y exposición de datos personales en Guatemala', 539, 43],
  ]) {
    ctx.font = cuerpo + 'px RegistroSerif'
    ctx.fillText(texto, 600, y)
  }
  await writeFile(
    new URL('registro.png', dir),
    encodePng8(ctx.getImageData(0, 0, 1200, 630).data, 1200, 630),
  )
}

async function enParalelo(elementos, limite, tarea) {
  let indice = 0
  const trabajadores = Array.from({ length: Math.min(limite, elementos.length) }, async () => {
    while (indice < elementos.length) await tarea(elementos[indice++])
  })
  await Promise.all(trabajadores)
}

export async function tarjetas({ dir }) {
  const { brechas, empresas, historial } = leerRegistro()
  const carpetaCache = '.astro/cache-tarjetas'
  await mkdir(carpetaCache, { recursive: true })

  const huellaBuf = await readFile('public/huella.svg')
  const fuentesBuf = []
  for (const family of ['RegistroSerif', 'RegistroSans']) {
    const buf = await readFile('src/fonts/' + family + '.woff2')
    fuentesBuf.push(buf)
    if (!GlobalFonts.register(buf, family)) throw new Error('No se pudo cargar ' + family)
  }
  const firmaBase = sha1(['og-v2-png8:', marca, huellaBuf, ...fuentesBuf])
  const huella = await loadImage(huellaBuf)
  const tinta = '#19191b'
  const gris = '#575759'
  const rojo = '#c32a21'
  const concurrencia = Math.max(2, availableParallelism())
  await portada({ dir, huella, tinta })

  // Cada PNG se lee una sola vez (hash para caché incremental + imagen decodificada solo si hace falta).
  const bytesLogo = new Map()
  const hashLogo = new Map()
  const imagenes = new Map()
  const leerLogo = (id) => {
    let promesa = bytesLogo.get(id)
    if (!promesa) {
      promesa = readFile('public' + original(id))
      bytesLogo.set(id, promesa)
    }
    return promesa
  }
  const firmaLogo = async (id) => {
    let firma = hashLogo.get(id)
    if (!firma) {
      firma = sha1([await leerLogo(id)])
      hashLogo.set(id, firma)
    }
    return firma
  }
  const marcaDe = (id) => {
    let promesa = imagenes.get(id)
    if (!promesa) {
      promesa = leerLogo(id).then((buf) => loadImage(buf))
      imagenes.set(id, promesa)
    }
    return promesa
  }

  const directorios = new Map()
  function crearDirectorio(archivo) {
    const carpeta = new URL('.', archivo).href
    let promesa = directorios.get(carpeta)
    if (!promesa) {
      promesa = mkdir(new URL(carpeta), { recursive: true })
      directorios.set(carpeta, promesa)
    }
    return promesa
  }

  function crearPintor() {
    const canvas = createCanvas(1200, 630)
    const ctx = canvas.getContext('2d')

    function texto(value, x, y, font, color = tinta, max = 1060) {
      ctx.fillStyle = color
      ctx.font = font
      ctx.fillText(value, x, y, max)
    }

    function titular(value, y, max, size) {
      // Equilibra las dos líneas y reduce el cuerpo antes de cortar nombres largos.
      for (; size >= 36; size -= 2) {
        ctx.font = size + 'px RegistroSerif'
        const width = (s) => ctx.measureText(s).width
        if (width(value) <= max) return texto(value, 70, y, ctx.font)
        const words = value.split(' ')
        let best = max
        let lines
        for (let i = 1; i < words.length; i++) {
          const a = words.slice(0, i).join(' ')
          const b = words.slice(i).join(' ')
          const longitud = Math.max(width(a), width(b))
          if (longitud < best) {
            best = longitud
            lines = [a, b]
          }
        }
        if (lines) {
          texto(lines[0], 70, y - size * 0.53, ctx.font)
          texto(lines[1], 70, y + size * 0.53, ctx.font)
          return
        }
      }
      throw new Error('Titular demasiado largo para la tarjeta ' + value)
    }

    return async function guardar({ path, categoria, titulo, pie, detalle, empresa }) {
      const file = new URL('og' + path.slice(0, -1) + '.png', dir)
      await crearDirectorio(file)
      const nombreEmpresa = empresa ? historial.get(empresa)[0].nombre : ''
      const clave = sha1([
        firmaBase,
        categoria,
        '\0',
        titulo,
        '\0',
        pie,
        '\0',
        detalle,
        '\0',
        nombreEmpresa,
        '\0',
        empresa ? await firmaLogo(empresa) : '',
      ])
      const enCache = join(carpetaCache, 'og-' + clave + '.png')
      try {
        await copyFile(enCache, file)
        return
      } catch {
        // No estaba en caché: se renderiza y se guarda para los siguientes builds.
      }
      ctx.fillStyle = '#fcfbf8'
      ctx.fillRect(0, 0, 1200, 630)
      ctx.drawImage(huella, 68, 54, 51, 54)
      texto(marca, 132, 98, '50px RegistroSerif')
      ctx.textAlign = 'right'
      texto(categoria.toUpperCase(), 1130, 92, '24px RegistroSans', rojo)
      ctx.textAlign = 'left'
      ctx.fillStyle = '#d6d3cd'
      for (const y of [146, 492]) ctx.fillRect(70, y, 1060, 2)
      if (empresa) {
        const marca = await marcaDe(empresa)
        const scale = 96 / Math.max(marca.width, marca.height)
        const w = marca.width * scale
        const h = marca.height * scale
        ctx.drawImage(marca, 70, 211 + (96 - h) / 2, w, h)
        let size = 58
        while (size > 34) {
          ctx.font = size + 'px RegistroSerif'
          if (ctx.measureText(nombreEmpresa).width <= 936) break
          size -= 2
        }
        texto(nombreEmpresa, 194, 259 + size * 0.35, size + 'px RegistroSerif', tinta, 936)
        titular(titulo, 411, 1060, 57)
      } else titular(titulo, 348, 1060, 86)
      texto(pie, 70, 572, '29px RegistroSans', gris, 650)
      ctx.textAlign = 'right'
      texto(detalle, 1130, 572, '29px RegistroSans', tinta, 385)
      ctx.textAlign = 'left'
      const png8 = encodePng8(ctx.getImageData(0, 0, 1200, 630).data, 1200, 630)
      await Promise.all([writeFile(file, png8), writeFile(enCache, png8)])
    }
  }

  const contar = (casos) =>
    casos.length === 1 ? '1 brecha verificada' : casos.length + ' brechas verificadas'
  const entidades = (casos) => {
    const { size } = new Set(casos.map((b) => b.empresa))
    return size === 1 ? '1 entidad' : size + ' entidades'
  }
  const resumen = (path, titulo, total) => ({
    path,
    categoria: 'Registro público',
    titulo,
    pie: total,
    detalle: 'Guatemala',
  })

  const sectores = new Map(empresas.map((e) => [e.id, e.sector]))
  const publicas = new Set(empresas.filter((e) => e.publica).map((e) => e.id))
  const delEstado = brechas.filter((b) => publicas.has(b.empresa))
  const delResto = brechas.filter((b) => !publicas.has(b.empresa))

  const tareas = [
    ...brechas.map((b) => ({
      path: '/brecha/' + slug(b) + '/',
      categoria: 'Ficha de seguridad',
      titulo: b.titulo,
      // Es lo que más se ve al compartirla: que no parezca que salieron datos si nadie lo ha confirmado.
      pie: b.resumen === sinConfirmar ? sinConfirmar : 'Se hizo público el ' + fecha(b.fecha),
      detalle: 'Riesgo estimado ' + b.riesgo.toLowerCase(),
      empresa: b.empresa,
    })),
    ...empresas.map((e) => {
      const casos = historial.get(e.id)
      return {
        path: '/empresa/' + e.id + '/',
        categoria: 'Historial',
        titulo: contar(casos),
        pie: 'Último caso: ' + fecha(casos[0].fecha),
        detalle: e.sector,
        empresa: e.id,
      }
    }),
    resumen('/empresas/', 'Entidades con brechas de seguridad', empresas.length + ' entidades'),
    // Las listas tienen también casos sin verificar, que cambian sin compilar: la tarjeta solo cuenta las fichas.
    resumen('/brechas/', 'Todas las brechas de seguridad', contar(brechas)),
    resumen(ruta('brechas', { estado: 'verificadas' }), 'Brechas verificadas', contar(brechas)),
    ...[...Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))].flatMap(([anio, casos]) => [
      resumen(ruta('brechas', { anio }), 'Brechas de seguridad de ' + anio, contar(casos)),
      resumen(ruta('empresas', { anio }), 'Entidades con brechas de ' + anio, entidades(casos)),
    ]),
    ...riesgos.flatMap((riesgo) => {
      const casos = brechas.filter((b) => b.riesgo === riesgo)
      const nivel = 'de riesgo ' + riesgo.toLowerCase()
      return [
        resumen(ruta('brechas', { riesgo }), 'Brechas ' + nivel, contar(casos)),
        resumen(ruta('empresas', { riesgo }), 'Entidades con brechas ' + nivel, entidades(casos)),
      ]
    }),
    ...[...Map.groupBy(brechas, (b) => sectores.get(b.empresa))].flatMap(([nombre, casos]) => {
      const sector = claveSector(nombre)
      return [
        resumen(ruta('brechas', { sector }), 'Brechas del sector ' + nombre, contar(casos)),
        resumen(
          ruta('empresas', { sector }),
          'Entidades con brechas del sector ' + nombre,
          entidades(casos),
        ),
      ]
    }),
    resumen(
      ruta('brechas', { tipo: 'publicas' }),
      'Brechas en instituciones públicas',
      contar(delEstado),
    ),
    resumen(ruta('brechas', { tipo: 'privadas' }), 'Brechas en entidades privadas', contar(delResto)),
    resumen(
      ruta('empresas', { tipo: 'privadas' }),
      'Entidades privadas con brechas',
      entidades(delResto),
    ),
    resumen(
      ruta('empresas', { tipo: 'publicas' }),
      'Instituciones públicas con brechas',
      entidades(delEstado),
    ),
    resumen(
      '/estandares/',
      'Estándares internacionales y leyes de Guatemala',
      'Con sus textos oficiales',
    ),
    resumen('/ataques/', 'Ciberataques confirmados en Guatemala', 'Con sus fuentes oficiales'),
    resumen(
      '/no-verificadas/',
      'Brechas no verificadas en Guatemala',
      'Según los atacantes y la prensa',
    ),
    resumen('/avisar/', 'Avisar de una brecha de seguridad', 'Formulario cifrado'),
    resumen('/criterios/', 'Cómo verificamos las brechas de seguridad', 'Criterios y privacidad'),
    resumen('/aviso-legal/', 'Aviso legal', 'Titular y condiciones'),
    resumen('/guias/', 'Qué hacer si se filtraron tus datos', 'Guías paso a paso'),
    ...datos.map((dato) => resumen(datosConGuia[dato].ruta, guias[dato].titulo, 'Guía paso a paso')),
    resumen('/mis-empresas/', 'Qué datos tuyos se pueden juntar', 'La lista no sale de tu navegador'),
  ]

  // Genera las tarjetas OG con un pool acotado de lienzos en paralelo (o copia desde caché incremental).
  let indiceTarjeta = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrencia, tareas.length) }, async () => {
      const guardar = crearPintor()
      while (indiceTarjeta < tareas.length) await guardar(tareas[indiceTarjeta++])
    }),
  )

  // Los logos se muestran a 24–40 px. 64 px cubre >2x retina en listas/fichas y ahorra ~26 % en AVIF.
  await enParalelo(empresas, concurrencia, async ({ id }) => {
    const destino = (path) => new URL(path.slice(1), dir)
    const archivoAvif = destino(miniatura(id))
    const clave = sha1(['avif-64-q45-s4:', await firmaLogo(id)])
    const enCache = join(carpetaCache, 'logo-' + clave + '.avif')
    try {
      await copyFile(enCache, archivoAvif)
    } catch {
      const marca = await marcaDe(id)
      const mayor = Math.max(marca.width, marca.height)
      const lado = Math.min(64, mayor)
      const w = (marca.width * lado) / mayor
      const h = (marca.height * lado) / mayor
      const icono = createCanvas(lado, lado)
      const pincel = icono.getContext('2d')
      pincel.imageSmoothingQuality = 'high'
      pincel.drawImage(marca, (lado - w) / 2, (lado - h) / 2, w, h)
      const avif = await icono.encode('avif', { quality: 45, speed: 4, threads: 1 })
      await Promise.all([writeFile(archivoAvif, avif), writeFile(enCache, avif)])
    }
    await rm(destino(original(id)))
  })
}
