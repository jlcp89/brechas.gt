import { beforeAll, expect, test } from 'bun:test'
import { join } from 'node:path'
import { $, abrir, assets, escribir, hasta } from './navegador'

// Cada despliegue borra los archivos del anterior: la página abierta antes pide un motor que ya no existe.
beforeAll(() =>
  abrir('/brechas/', (codigo) =>
    codigo.replace(/registro-motor\.[\w-]+\.js/, 'registro-motor.borrado.js'),
  ),
)

test('si tras un despliegue ya no está el motor, la búsqueda va al servidor', async () => {
  const enviadas: string[] = []
  const buscador = $<HTMLFormElement>('#buscador')
  buscador.submit = () => enviadas.push(new URLSearchParams(new FormData(buscador) as never).get('q')!)
  escribir($<HTMLInputElement>('#buscar'), 'cemaco')
  expect(await hasta(() => enviadas[0])).toBe('cemaco')
})

test('la tarea que recoge los casos sin verificar va en la configuración que se despliega', async () => {
  // Sin ella no falla nada: la lista, simplemente, deja de crecer.
  const { triggers } = await Bun.file(join(assets, '../worker.config.json')).json()
  expect(triggers).toEqual([{ type: 'scheduled', schedule: '*/5 * * * *' }])
})
