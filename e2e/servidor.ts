// Arranca la vista previa de la compilación, que sirve las páginas, los datos y la API local.
import { existsSync } from 'node:fs'
import { arrancar } from './arrancar'
import { baseLocal } from './base-local'
import { assets } from './navegador'

if (!existsSync(assets)) throw new Error('No hay compilación: ejecuta antes bun run build')
// Con la base de datos local atrasada, las listas y las fichas no coinciden y nada dice por qué.
if (!baseLocal()) throw new Error('La base de datos local no está al día: ejecuta antes bun run datos')

process.env.E2E_URL = await arrancar('preview')
