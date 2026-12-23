interface Fechas {
  incidente: string | null
  deteccion: string | null
  aviso: string
}

const entre = (desde: string | null, hasta: string) =>
  desde ? Math.round((Date.parse(hasta) - Date.parse(desde)) / 864e5) : null

/** Días hasta el aviso desde el incidente y desde que la entidad lo detectó. Null si no consta el día. */
export const diasHastaAviso = ({ incidente, deteccion, aviso }: Fechas) => ({
  incidente: entre(incidente, aviso),
  deteccion: entre(deteccion, aviso),
})

const pasaron = (n: number) => (n === 1 ? 'Pasó 1 día' : `Pasaron ${n} días`)

/** «Pasaron 15 días desde el incidente hasta el aviso y 2 desde que se detectó». */
export function frasePlazo(fechas: Fechas) {
  const { incidente, deteccion } = diasHastaAviso(fechas)
  if (incidente === 0) return 'El aviso llegó el mismo día del incidente.'
  if (incidente !== null)
    return (
      pasaron(incidente) +
      ' desde el incidente hasta el aviso' +
      (deteccion === null || deteccion === incidente ? '' : ` y ${deteccion} desde que se detectó`) +
      '.'
    )
  if (deteccion === null) return ''
  return deteccion === 0
    ? 'El aviso llegó el mismo día en que se detectó.'
    : pasaron(deteccion) + ' desde que se detectó hasta el aviso.'
}
