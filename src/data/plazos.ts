interface Fechas {
  incidente: string | null
  deteccion: string | null
  aviso: string
}

const entre = (desde: string | null, hasta: string) =>
  desde ? Math.round((Date.parse(hasta) - Date.parse(desde)) / 864e5) : null

/** Días desde el incidente y desde que se detectó hasta que se hizo público. Null si no consta el día. */
export const diasHastaAviso = ({ incidente, deteccion, aviso }: Fechas) => ({
  incidente: entre(incidente, aviso),
  deteccion: entre(deteccion, aviso),
})

const pasaron = (n: number) => (n === 1 ? 'Pasó 1 día' : `Pasaron ${n} días`)

/** «Pasaron 15 días desde el incidente hasta que se hizo público y 2 desde que se detectó». */
export function frasePlazo(fechas: Fechas) {
  const { incidente, deteccion } = diasHastaAviso(fechas)
  if (incidente === 0) return 'El caso se hizo público el mismo día del incidente.'
  if (incidente !== null)
    return (
      pasaron(incidente) +
      ' desde el incidente hasta que se hizo público' +
      (deteccion === null || deteccion === incidente ? '' : ` y ${deteccion} desde que se detectó`) +
      '.'
    )
  if (deteccion === null) return ''
  return deteccion === 0
    ? 'Se hizo público el mismo día en que se detectó.'
    : pasaron(deteccion) + ' desde que se detectó hasta que se hizo público.'
}
