// Dibuja un monograma para cada entidad que todavía no tiene imagen en public/logos.
// No usamos los logotipos de las entidades. Los archivos que ya existen no se tocan.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { iniciales } from '../src/data/nombres.ts'
import { original } from '../src/data/registro.ts'
import { leerRegistro } from './registro.mjs'

const lado = 128
/** Colores apagados sobre los que el blanco se lee bien. */
const fondos = ['#1f5f8b', '#2f6b4f', '#7a3e48', '#5b4b8a', '#85551c', '#3d5a6c', '#6b4226', '#24687a']

if (!GlobalFonts.register(await readFile('src/fonts/RegistroSans.woff2'), 'RegistroSans'))
  throw new Error('No se pudo cargar RegistroSans')
await mkdir('public/logos', { recursive: true })

const { empresas } = leerRegistro()
for (const [i, { id, nombre }] of empresas.entries()) {
  const archivo = 'public' + original(id)
  if (existsSync(archivo)) continue
  const lienzo = createCanvas(lado, lado)
  const ctx = lienzo.getContext('2d')
  ctx.fillStyle = fondos[i % fondos.length]
  ctx.beginPath()
  ctx.roundRect(0, 0, lado, lado, 26)
  ctx.fill()
  const letras = iniciales(nombre)
  ctx.font = `600 ${letras.length > 1 ? 62 : 78}px RegistroSans`
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  // Se centra por la caja de las letras, no por la línea de texto.
  const { actualBoundingBoxAscent: alto, actualBoundingBoxDescent: bajo } = ctx.measureText(letras)
  ctx.fillText(letras, lado / 2, (lado + alto - bajo) / 2)
  await writeFile(archivo, await lienzo.encode('png'))
  console.log('Monograma de ' + nombre)
}
