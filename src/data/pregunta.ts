import { conArticulo, deEntidad } from './nombres.ts'
import { fecha } from './registro.ts'

export const asunto = 'Solicitud de acceso a mis datos personales'

const presentacion = (aviso?: string) =>
  `Me llamo [nombre completo].${aviso ? ` Les escribo por el incidente de seguridad del que se informó el ${fecha(aviso)}.` : ''}`

/**
 * Hábeas data ante una institución pública o que maneja fondos públicos. Los plazos y los artículos son los
 * de la Ley de Acceso a la Información Pública. Algunos programas de correo cortan los enlaces de más de
 * 2.000 caracteres: `bun run verificar` avisa si se pasa.
 */
export function solicitudPublica(entidad?: string, aviso?: string) {
  return `A la Unidad de Información Pública${entidad ? ' ' + deEntidad(entidad) : ''}:

${presentacion(aviso)} Con base en los artículos 30 y 33 de la Ley de Acceso a la Información Pública (Decreto 57-2008), solicito:

1. Los datos personales que tienen sobre mí y en qué archivo o sistema están.
2. Para qué los usan y a quién los han entregado.
3. Si algún incidente de seguridad ha afectado a mis datos, a cuáles y cuándo.
4. Qué medidas han tomado para protegerlos, como pide el artículo 30.

Espero su respuesta en el plazo de diez días hábiles que fija el artículo 33. Si no tienen datos sobre mí, les pido que me lo comuniquen por escrito, como dice el mismo artículo.

Díganme cómo prefieren que acredite mi identidad. Pueden notificarme en este correo.

Atentamente,
[nombre completo]`
}

/** Petición a una empresa. Ninguna ley general le fija un plazo: se apoya en los estándares internacionales. */
export function solicitudPrivada(entidad?: string, aviso?: string) {
  return `A quien corresponda${entidad ? ' en ' + conArticulo(entidad) : ''}:

${presentacion(aviso)} Quiero saber qué datos personales tienen sobre mí. Les pido que me digan:

1. Qué datos guardan, para qué los usan y con quién los comparten.
2. Si algún incidente de seguridad ha afectado a mis datos, a cuáles y cuándo.
3. Qué consecuencias puede tener para mí y qué han hecho para reducirlas.
4. Cuánto tiempo los van a guardar.

Si ya no los necesitan, les pido que los borren y me lo confirmen.

Guatemala todavía no tiene una ley general que fije un plazo para responder. Los Estándares de Protección de Datos de los Estados Iberoamericanos piden atender estas solicitudes de forma sencilla y expedita. Les pido que me contesten por escrito en un mes.

Me pueden identificar por este correo. Si necesitan comprobar mi identidad de otra forma, díganme cómo y para qué. Por seguridad, no adjunto una copia de mi DPI.

Atentamente,
[nombre completo]`
}

/**
 * Instituciones de otro país. La Ley de Acceso a la Información Pública no las obliga, así que la ficha
 * enlaza a la ley que sí da derecho a preguntar y a la oficina que atiende.
 */
const extranjeras: Record<
  string,
  { ley: string; texto: string; plazo: string; oficina: string; pagina: string }
> = {
  embajadamexico: {
    ley: 'ley mexicana de protección de datos',
    texto: 'https://dof.gob.mx/nota_detalle.php?codigo=5752569&fecha=20/03/2025',
    plazo: 'veinte días hábiles',
    oficina: 'Unidad de Transparencia de la Secretaría de Relaciones Exteriores',
    pagina: 'https://sre.gob.mx/proteccion-de-datos-personales',
  },
}
export const leyExtranjera = (id?: string) => (id ? extranjeras[id] : undefined)

/** Entidades que dejan ver en línea lo que guardan de cada persona: es más rápido que escribirles. */
const descargas: Record<string, string> = {
  facebook: 'https://www.facebook.com/help/212802592074644',
}
/** La página en la que la entidad explica cómo descargarlo, si la tiene. */
export const descargaPropia = (id?: string) => (id ? descargas[id] : undefined)

export const correo = (destino: string, texto: string, tema = asunto) =>
  `mailto:${destino}?subject=${encodeURIComponent(tema)}&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}`
