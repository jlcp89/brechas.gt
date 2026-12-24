import { tabla } from './abiertos'
import { enTexto } from './apa'
import { ataques, revisionAtaques, sinDocumento } from './ataques'
import { citadas } from './citadas'
import { direccion, marca } from './sitio'

const conNombres = (documento: boolean) => (a: (typeof ataques)[number]) => ({
  fecha: a.fecha,
  entidad: a.entidad,
  efecto: a.efecto,
  texto: a.texto,
  documento_oficial: documento,
  ficha: a.ficha ? `${direccion}/brecha/${a.ficha}/` : null,
  fuentes: a.fuentes.map(([, url]) => url),
  citas: citadas(a.fuentes).map((fuente) => enTexto(fuente, revisionAtaques)),
})

/** Los ataques de /ataques/, en el mismo orden, con nombres de campo que se entienden fuera del sitio. */
const publicados = () => [...ataques.map(conNombres(true)), ...sinDocumento.map(conNombres(false))]

const campos: Record<keyof ReturnType<typeof publicados>[number], string> = {
  fecha: 'Primer día del ataque o, si ninguna fuente lo precisa, solo el mes.',
  entidad: 'Entidad que reconoció el ataque.',
  efecto: 'Qué consiguió el ataque, en pocas palabras.',
  texto: 'Resumen de la versión de la entidad.',
  documento_oficial:
    'Si enlazamos a una fuente oficial. Si no, a la prensa que recogió lo que dijo la entidad.',
  ficha: 'Su ficha en el registro, si hubo o pudo haber datos personales expuestos.',
  fuentes: 'Direcciones de las fuentes.',
  citas: 'Las mismas fuentes, en el mismo orden, como referencias en formato APA.',
}

export const ataquesEnJson = () =>
  JSON.stringify(
    {
      registro: marca,
      nota: `Ciberataques reconocidos por la propia entidad. No están todos. Más información: ${direccion}/ataques/`,
      actualizado: revisionAtaques,
      campos,
      ataques: publicados(),
    },
    null,
    2,
  )

export const ataquesEnCsv = () =>
  tabla(publicados().map((a) => ({ ...a, fuentes: a.fuentes.join(' '), citas: a.citas.join('\n') })))
