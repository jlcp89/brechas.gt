import { fecha } from './registro.ts'
import { idioma } from './sitio.ts'

/** Lo que se sabe de una fuente. Con esto se forma su referencia. */
export interface Fuente {
  /** Quien la firma: «Cuevas, D. y Román, J.» o el nombre de la institución. */
  autor?: string | null
  /** «2026-08-12» o, si no se sabe el día, «2022-10» o «2024». Sin nada, la referencia dice «s.f.». */
  publicada?: string | null
  /** El título exacto, en su idioma. */
  titulo: string
  /** Si el título está en inglés, cómo se diría en español. */
  traduccion?: string | null
  /** Con qué número o en qué formato se publicó: «(Decreto 57-2008) [Archivo PDF]». */
  detalle?: string | null
  /** El periódico, la revista o la web. */
  medio?: string | null
  /** Solo está vacía en el aviso que una entidad envió a cada persona. */
  url: string
  /** Para qué se cita. No es parte de la referencia: va debajo. */
  aporta?: string | null
  /** Último día en que se abrió, si no es el mismo que el de las demás de su lista. */
  recuperada?: string
}

/** Para qué se cita una fuente y su dirección. Los demás datos están en el registro o en `bibliografia.ts`. */
export type Cita = [aporta: string, url: string]

/** Un trozo de la referencia. */
export interface Parte {
  texto: string
  cursiva?: boolean
  /** Idioma del texto si no es español, para que un lector de pantalla lo pronuncie bien. */
  lang?: string
}

/** En estos, la cursiva es para el nombre del periódico o la revista. En las demás webs, para el título. */
const periodicos = new Set([
  'Diario de Centro América',
  'Diario Oficial de la Federación',
  'El Financiero',
  'Estrategia y Negocios',
  'La Hora',
  'Prensa Libre',
  'Publinews',
])

const formato = (day?: 'numeric') =>
  new Intl.DateTimeFormat(idioma, { timeZone: 'UTC', day, month: 'long' })
const mes = formato()
const diaYMes = formato('numeric')

/** «2026, 12 de agosto». Si solo se sabe el mes o el año, no inventa el resto. */
export function cuando(iso?: string | null) {
  if (!iso) return 's.f.'
  const anio = iso.slice(0, 4)
  if (iso === anio) return anio
  return `${anio}, ${(iso.length === 7 ? mes : diaYMes).format(new Date(iso))}`
}

/** La referencia en formato APA (7.ª edición), por partes. Termina justo antes de la dirección, que es un enlace. */
export function referencia(fuente: Fuente, recuperada: string): Parte[] {
  const { autor, titulo, traduccion, detalle, medio, url } = fuente
  const periodico = periodicos.has(medio ?? '')
  const aclaracion = [traduccion && `[${traduccion}]`, detalle].filter(Boolean).join(' ')
  const cierre = aclaracion ? ` ${aclaracion}.` : /[.?!…]$/.test(titulo) ? '' : '.'
  const dia = `(${cuando(fuente.publicada)}).`
  const obra: Parte = { texto: titulo, cursiva: !periodico, lang: traduccion ? 'en' : undefined }
  // Si nadie la firma, empieza por el título.
  const partes: Parte[] = autor
    ? [{ texto: `${autor}${autor.endsWith('.') ? '' : '.'} ${dia} ` }, obra, { texto: cierre }]
    : [obra, { texto: `${cierre} ${dia}` }]
  // Una institución que publica en su propia web no se nombra dos veces.
  if (medio && (periodico || medio !== autor))
    partes.push({ texto: ' ' }, { texto: medio, cursiva: periodico }, { texto: '.' })
  if (url) partes.push({ texto: ` Recuperado el ${fecha(fuente.recuperada ?? recuperada)} de ` })
  return partes
}

/** La misma referencia en una sola línea, para las descargas, los buscadores y los asistentes. */
export const enTexto = (fuente: Fuente, recuperada: string) =>
  referencia(fuente, recuperada)
    .map(({ texto }) => texto)
    .join('') + fuente.url

const alfabetico = new Intl.Collator('es', { sensitivity: 'base' }).compare
const clave = ({ autor, titulo }: Fuente) => autor || titulo.replace(/^(el|la|los|las|un|una)\s/i, '')

/** Orden de una lista de referencias: por quien firma y, si es el mismo, de la más antigua a la más reciente. */
export const ordenar = (fuentes: Fuente[]) =>
  fuentes.toSorted(
    (a, b) => alfabetico(clave(a), clave(b)) || alfabetico(a.publicada ?? '', b.publicada ?? ''),
  )
