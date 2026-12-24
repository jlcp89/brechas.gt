import { palabras } from './clases.ts'
import { instituciones, type Institucion } from './instituciones.ts'

// Las reglas no miran las letras de un titular, sino de qué clase es cada palabra. «Hackeo a la página de la
// SAT» se traduce a «hackeo a el pagina de el entidad», con un solo carácter por clase. Así cada regla es una
// frase corta y se decide deprisa: el plan gratuito da 10 ms por turno.

type Conocida = keyof typeof palabras
/** Además de esas: los signos y las palabras desconocidas, según cómo empiezan o acaban. */
const demas = [
  ...['coma', 'punto', 'abre', 'cierra', 'ciento'],
  ...['anio', 'adjetivo', 'mente', 'seria', 'propio', 'otra'],
] as const
/** Un nombre y las señales que pone marcas.ts. */
const especiales = { entidad: '@', ataque: '#', saqueo: '%', ataques: '&', atacan: '=', atacado: '~' }
type Clase = Conocida | (typeof demas)[number] | keyof typeof especiales

const letra = { ...especiales } as Record<Clase, string>
;[...(Object.keys(palabras) as Conocida[]), ...demas].forEach((clase, i) => {
  letra[clase] = String.fromCharCode(0x100 + i)
})

function expandir(forma: string): string[] {
  const [, antes, opciones, opcional, despues] = forma.match(/^(.*?)(?:\[(\w+)\]|(\w)\?)(.*)$/) ?? []
  if (antes === undefined) return [forma]
  return (opciones ? [...opciones] : ['', opcional]).flatMap((o) => expandir(antes + o + despues))
}
const porPalabra = new Map<string, string>()
const porComienzo: [comienzo: string, letra: string][] = []
for (const [clase, formas] of Object.entries(palabras)) {
  for (const palabra of formas.split(' ').flatMap(expandir)) {
    if (palabra.endsWith('*')) porComienzo.push([palabra.slice(0, -1), letra[clase as Conocida]])
    else if (porPalabra.has(palabra)) throw new Error(`«${palabra}» está en dos clases`)
    else porPalabra.set(palabra, letra[clase as Conocida])
  }
}

function claseDe(palabra: string, propio = false) {
  const conocida =
    porPalabra.get(palabra) ?? porComienzo.find(([comienzo]) => palabra.startsWith(comienzo))?.[1]
  if (conocida) return conocida
  if (/^\d/.test(palabra)) return /^(?:19|20)\d\d$/.test(palabra) ? letra.anio : letra.cantidad
  if (palabra.endsWith('mente')) return letra.mente
  if (/rian?$/.test(palabra)) return letra.seria
  return /(?:al|ales|istas?|enses?|icos?|ian[oa]s?)$/.test(palabra) &&
    !/^(?:general|local)/.test(palabra)
    ? letra.adjetivo
    : propio
      ? letra.propio
      : letra.otra
}
const signos: Record<string, string> = {
  ',': letra.coma,
  '(': letra.coma,
  ')': letra.coma,
  '¿': letra.abre,
  '?': letra.cierra,
  '%': letra.ciento,
}

// Los nombres de cada entidad, por su primera palabra y del más largo al más corto.
const porNombre = new Map<string, { resto: string[]; institucion: Institucion; corto: boolean }[]>()
for (const institucion of instituciones) {
  const { alias, sujeto } = institucion
  for (const nombre of [...alias.split('|'), ...(sujeto ? [sujeto] : [])]) {
    const [primera, ...resto] = nombre.split(/[ -]/)
    const iguales = [...(porNombre.get(primera) ?? []), { resto, institucion, corto: nombre === sujeto }]
    porNombre.set(
      primera,
      iguales.sort((a, b) => b.resto.length - a.resto.length),
    )
  }
}
/** «Salud» solo es el Ministerio si empieza la frase y habla: no en «datos de salud» ni en «salud y hackers». */
const empieza = new RegExp(`(?:^|${letra.coma}|${letra.punto}|@${letra.y})$`)
const deHablar: Conocida[] = [
  ...(['se', 'confirma', 'niega', 'alerta', 'detecta', 'investiga', 'asegura'] as const),
  ...(['denuncia', 'reporta', 'explica', 'suspende', 'restablece', 'sufre'] as const),
]
const habla = new Set(deHablar.map((clase) => letra[clase]))
/** Instituciones de otros países cuyo nombre empieza igual que el de una de aquí. */
const deFuera = [
  'instituto nacional de estadistica y censos',
  'instituto nacional de estadistica y geografia',
  'instituto nacional de estadisticas',
].map((nombre) => nombre.split(' '))

/** Un titular, con una letra por palabra. */
export interface Titular {
  /** Sin tildes ni comillas. */
  texto: string
  letras: string
  /** Las que nombra, en orden: la primera es la primera «@» de `letras`. */
  entidades: Institucion[]
  anios: string[]
  /** «El 'hackeo' de la SAT»: entre comillas, puede ser una ironía. */
  entrecomillado: boolean
}

/** Sin su tilde, «hackeó» se confundiría con «un hackeo». En plural dice lo mismo y no se confunde. */
export const enPlural = (titulo: string) =>
  titulo.replace(/(hacke|jaque|filtr|rob|vulner)ó(?!\p{L})/giu, '$1aron')
/** «Sí hubo un hackeo» lo afirma. Sin su tilde, «si hubo un hackeo» parecería una duda. */
const sinSi = (titulo: string) => titulo.replace(/(?<!\p{L})sí (?=\p{L})/giu, '')
const limpiar = (titulo: string) =>
  sinSi(enPlural(titulo))
    .normalize('NFD')
    .replace(/[\p{M}"'“”«»‘’]/gu, '')
    .replace(/\bee\.? ?uu\b\.?/gi, 'eeuu')
    .replace(/\bciber[ -](?=ataque|incidente)/gi, 'ciber')

/**
 * El nombre de una entidad que empieza en esa palabra, si es que empieza alguno. Lleva alguna mayúscula: es «el
 * Congreso», no «un congreso de odontólogos» ni «un claro mensaje».
 */
function nombreEn(trozos: string[], originales: string[], i: number, letras: string) {
  if (deFuera.some((nombre) => nombre.every((palabra, n) => trozos[i + n] === palabra))) return
  return porNombre
    .get(trozos[i])
    ?.find(
      ({ resto, corto }) =>
        resto.every((palabra, n) => trozos[i + 1 + n] === palabra) &&
        originales.slice(i, i + 1 + resto.length).some((palabra) => /^[A-Z]/.test(palabra)) &&
        (!corto || (empieza.test(letras) && habla.has(claseDe(trozos[i + 1] ?? '')))),
    )
}
const hackeoEntreComillas = /["'“”«»‘’](?:hacke|jaque|ciberataqu?)\p{L}*["'“”«»‘’]/iu

/** Traduce un titular. Los más largos se cortan: ninguno de verdad pasa de 300 caracteres. */
export function traducir(titulo: string): Titular {
  const limpio = limpiar(titulo.slice(0, 300))
  const originales = limpio.match(/[a-z0-9&]+(?:[.,]\d+)*|[.,:;!?¿()|–—%]| -(?= )/gi) ?? []
  const trozos = originales.map((trozo) => trozo.toLowerCase())
  const entidades: Institucion[] = []
  let letras = ''
  for (let i = 0; i < trozos.length; i++) {
    const trozo = trozos[i]
    const nombre = nombreEn(trozos, originales, i, letras)
    if (nombre) {
      entidades.push(nombre.institucion)
      // «Portal Tu Empleo» es un nombre, pero también dice que es un portal.
      if (/^(?:portal|plataforma)$/.test(trozo)) letras += claseDe(trozo)
      letras += letra.entidad
      i += nombre.resto.length
    } else if (/^[a-z0-9&]/.test(trozo)) letras += claseDe(trozo, /^[A-Z]/.test(originales[i]))
    else letras += signos[trozo] ?? letra.punto
  }
  return {
    texto: limpio.toLowerCase(),
    letras,
    entidades,
    anios: trozos.filter((t) => /^(?:19|20)\d\d$/.test(t)),
    entrecomillado: hackeoEntreComillas.test(titulo),
  }
}

/** Una expresión regular escrita con nombres de clases: `patron('(robo|fuga) de datos')`. */
export function patron(frase: string, opciones?: string) {
  const fuente = frase
    .replace(/[a-z]+/g, (nombre) => {
      if (!(nombre in letra)) throw new Error(`No hay ninguna clase «${nombre}»`)
      return letra[nombre as Clase]
    })
    .replace(/\((?!\?)/g, '(?:')
    .replaceAll(' ', '')
  return new RegExp(fuente, opciones)
}
