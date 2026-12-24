// Las piezas de la página que usa el motor de búsqueda.
import type { Orden, TipoCaso } from './data/filtros'
import type { Distintivos, Riesgo } from './data/registro'

export const buscador = document.querySelector<HTMLFormElement>('#buscador')!
export const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const panel = campo('filtros')

/** Los casos sin verificar que hay en la página, a la vista o no, con lo que hace falta para filtrarlos. */
export function leerCasos() {
  const otros = document.querySelector<HTMLTemplateElement>('#otros-casos')
  const filas = [document, ...(otros ? [otros.content] : [])].flatMap((raiz) => [
    ...raiz.querySelectorAll<HTMLElement>('.row.no-verificada'),
  ])
  return filas.map((fila) => {
    const tipo = fila.dataset.tipo as TipoCaso
    const distintivos: Distintivos = {
      publica: tipo === 'publicas' ? 'organismo' : null,
      participacion_publica: null,
    }
    return {
      html: fila.outerHTML,
      nombre: fila.dataset.nombre!,
      dia: fila.dataset.dia!,
      texto: fila.dataset.texto!,
      tipo,
      distintivos,
      riesgo: fila.dataset.riesgo as Riesgo | undefined,
    }
  })
}

/** El orden no tiene campo a la vista: va en uno oculto, para que lo lleve también el envío sin script. */
export function fijarOrden(orden?: Orden) {
  let hidden = buscador.querySelector<HTMLInputElement>('input[name="orden"]')
  if (orden) {
    if (!hidden) {
      hidden = document.createElement('input')
      hidden.type = 'hidden'
      hidden.name = 'orden'
      buscador.prepend(hidden)
    }
    hidden.value = orden
  } else hidden?.remove()
}

/**
 * Cambia la lista, con un fundido si no se está escribiendo. Quien ordena o cambia de vista con el teclado
 * conserva su sitio, aunque el enlace que pulsó sea ya otro.
 */
export async function mudar(cambiar: () => void, escribiendo: boolean) {
  const enlaces = () => [...document.querySelectorAll<HTMLElement>('#vistas a, .agrupar a, .orden')]
  const foco = enlaces().indexOf(document.activeElement as HTMLElement)
  const aplicar = () => {
    cambiar()
    if (foco >= 0) enlaces()[foco]?.focus({ preventScroll: true })
  }
  // Con el cajón de filtros abierto no hay fundido: la cabecera, con nombre propio en la transición,
  // se pintaría un instante por encima del cajón.
  const fundido =
    !escribiendo &&
    !panel.classList.contains('abierto') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (fundido && document.startViewTransition)
    await document.startViewTransition(aplicar).updateCallbackDone
  else aplicar()
}

export function aplicarSeo(descripcion: string, noindex: boolean, canonical: string) {
  const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"]'
  document.head.querySelectorAll(seo).forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  const desc = document.createElement('meta')
  desc.name = 'description'
  desc.content = descripcion
  frag.append(desc)
  if (noindex) {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    frag.append(robots)
  } else {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'max-image-preview:large'
    frag.append(link, robots)
  }
  document.head.append(frag)
}
