import { describe, expect, test } from 'bun:test'
import {
  clases,
  datosGuardados,
  guiasDe,
  nombrarDatos,
  riesgoPor,
  textoDatos,
  type DatoCaso,
} from '../src/data/datos-casos'
import { datosEnAnuncio, datosEnTitular } from '../src/data/datos-nombrados'
import { datosConGuia } from '../src/data/guias'

// Salvo los cinco primeros, todos los titulares son inventados. La segunda columna es la entidad por la que se
// pregunta y la tercera, los datos que el titular dice que se llevaron de ella.
type Ejemplo = [titular: string, entidad: string, datos: string]

const reales: Ejemplo[] = [
  [
    'Hacker podría haber vulnerado firmas electrónicas del TSE, pero el tribunal suspende servicios',
    'tse',
    'firmas',
  ],
  [
    'Otro ciberataque, reportan posible vulneración de registros sanitarios en el portal web del INE',
    'ine',
    'sanitarios',
  ],
  [
    'Alertan de posible hackeo en registros vehiculares de la SAT e información de identidad en el Renap',
    'sat',
    'vehiculos',
  ],
  [
    'Alertan de posible hackeo en registros vehiculares de la SAT e información de identidad en el Renap',
    'renap',
    'identidad',
  ],
  [
    'Sistema financiero de la Usac sufre ataque cibernético y expone cuentas bancarias del personal',
    'usac',
    'bancarios',
  ],
]

const losDicen: Ejemplo[] = [
  ['Hackers roban datos personales de usuarios de la SAT', 'sat', 'personales'],
  ['Hackean al Renap y roban datos de identidad', 'renap', 'identidad'],
  ['Filtran DPI y pasaportes del Instituto Guatemalteco de Migración', 'igm', 'dpi,pasaportes'],
  ['Hackeo al IGSS expone datos médicos de afiliados', 'igss', 'salud'],
  ['Ciberataque a la Usac: roban datos de estudiantes', 'usac', 'estudiantes'],
  ['Roban contraseñas del Mineduc', 'mineduc', 'contrasenas'],
  ['Datos personales del Mintrab a la venta en internet', 'mintrab', 'personales'],
  ['Hackeo a Cemaco habría expuesto datos de clientes', 'cemaco', 'clientes'],
  ['Hackers filtran credenciales de acceso del Ministerio de Finanzas', 'minfin', 'credenciales'],
  ['Hackers roban información personal y bancaria de la SAT', 'sat', 'bancarios,personales'],
  ['Hackeo a la SAT expone datos personales, bancarios y médicos', 'sat', 'salud,bancarios,personales'],
  ['Hackeo a Pollo Campero filtró números de teléfono de clientes', 'campero', 'contacto'],
  ['MP investiga robo de datos personales en la SAT', 'sat', 'personales'],
  ['Roban datos personales a la SAT', 'sat', 'personales'],
  ['Hackeo al Renap y a la SAT: roban datos personales', 'sat', 'personales'],
  ['Filtran datos personales de la SAT y del Renap', 'renap', 'personales'],
  ['Datos personales del Renap circulan en internet tras hackeo', 'renap', 'personales'],
  ['HACKERS ROBAN DATOS PERSONALES DE LA SAT', 'sat', 'personales'],
  ['Hackers roban registros sanitarios del Ministerio de Salud', 'mspas', 'sanitarios'],
  [
    'Hackers roban registros sanitarios y datos médicos del Ministerio de Salud',
    'mspas',
    'salud,sanitarios',
  ],
]

const noLosDicen: Ejemplo[] = [
  // Aconsejan, temen o niegan.
  ['Hackeo a la SAT: cómo proteger tus datos personales', 'sat', ''],
  ['Hackeo a la SAT: piden a usuarios cambiar contraseñas', 'sat', ''],
  ['Hackeo a la SAT no expuso datos personales', 'sat', ''],
  ['SAT niega filtración de datos personales', 'sat', ''],
  ['Hackeo al Renap: ¿están en riesgo los datos personales?', 'renap', ''],
  ['Hackeo a la SAT: roban datos personales?', 'sat', ''],
  ['Hackeo a TSE podría exponer datos personales', 'tse', ''],
  ['Hackeo a la SAT expone a contribuyentes a robo de datos personales', 'sat', ''],
  // Un servicio que se interrumpe no es un dato que se llevan.
  ['Hackeo a la SAT afecta facturas electrónicas', 'sat', ''],
  ['Hackeo a la SAT deja sin acceso a registros vehiculares', 'sat', ''],
  ['Renap suspende entrega de DPI por ciberataque', 'renap', ''],
  ['Hackeo a Migración impide entregar pasaportes', 'igm', ''],
  ['Ataque cibernético al IGSS afecta citas médicas', 'igss', ''],
  ['Hackers roban dinero de cuentas bancarias de la Usac', 'usac', ''],
  ['Hackeo a cuentas bancarias de la Usac', 'usac', ''],
  // Son de otros.
  ['MP investiga robo de datos personales en la SAT', 'mp', ''],
  ['Hackers atacan la SAT y roban datos personales del Renap', 'sat', ''],
  ['Hackers venden datos personales a la SAT', 'sat', ''],
  ['Filtran datos personales de la SAT y el Renap se pronuncia', 'renap', ''],
  ['Hackeo a la SAT: Claro denuncia robo de datos personales', 'sat', ''],
  ['Hackeo a la SAT, y Facebook expone datos personales', 'sat', ''],
  ['Hackeo a la SAT: roban contraseñas de Netflix', 'sat', ''],
  ['Hackeo a la SAT: filtran datos personales de políticos de México', 'sat', ''],
  ['Roban datos personales de clientes de un banco tras hackeo a la SAT', 'sat', ''],
  ['Hackeo a la SAT, robo de tarjetas de crédito y más noticias del día', 'sat', ''],
  // En Guatemala, lo «sanitario» suele ser de los productos, y la SAT da estados de cuenta de los impuestos.
  ['Hackers roban datos sanitarios del Ministerio de Salud', 'mspas', ''],
  ['Hackers filtran información de salud pública del Ministerio de Salud', 'mspas', ''],
  ['Hackers filtran estados de cuenta de la SAT', 'sat', ''],
  // «Salud» es el Ministerio, y un ministro que expone datos los presenta.
  ['Hackeo al Ministerio de Salud expone datos de Salud', 'mspas', ''],
  ['Hackeo a la SAT: ministro expone datos financieros', 'sat', ''],
]

describe('los datos que nombra un titular', () => {
  const leer = ([titular, entidad]: Ejemplo) => [
    titular,
    entidad,
    String(datosEnTitular(titular, entidad)),
  ]
  test('de una noticia de verdad, los de cada entidad', () => {
    for (const ejemplo of reales) expect(leer(ejemplo)).toEqual(ejemplo)
  })
  test('solo si dice que se los llevaron y de quién son', () => {
    for (const ejemplo of losDicen) expect(leer(ejemplo)).toEqual(ejemplo)
  })
  test('ninguno si los niega, los teme, aconseja sobre ellos o son de otros', () => {
    for (const ejemplo of noLosDicen) expect(leer(ejemplo)).toEqual(ejemplo)
  })
  test('un titular raro no bloquea el Worker', () => {
    // El primero solo prepara las expresiones.
    datosEnTitular('Hackers roban datos personales de la SAT', 'sat')
    const inicio = performance.now()
    for (const pieza of ['DPI de ', 'el ', 'datos personales y ', 'de la SAT, ', 'robo de datos '])
      datosEnTitular('Hackers roban contraseñas ' + pieza.repeat(200) + 'x', 'sat')
    expect(performance.now() - inicio).toBeLessThan(500)
  })
})

describe('los datos que un grupo dice tener', () => {
  const leer = (mensaje: string) => String(datosEnAnuncio(mensaje))

  test('los de la lista que da en su anuncio, y nada de lo que cuenta de la empresa', () => {
    expect(
      leer(
        'Fábrica inventada. Vende tarjetas de crédito.\nWhat kind of data leaked:\n- SAP\n- contacts\n' +
          '-\u00a0medical\n- customers\n- other sensitive business data\n\nIt also prints passports.',
      ),
    ).toBe('salud,contacto,clientes')
    expect(
      leer(
        'Documents include Legal, Financials, passports, licenses      Una flota que guarda facturas.',
      ),
    ).toBe('pasaportes,financieros,legales')
    expect(
      leer(
        'We are ready to upload 25 GB of essential corporate documents such as: personal information of ' +
          'employees, information of clients, financial data (audits, credit card details), corporate NDA’s.',
      ),
    ).toBe('tarjetas,personales,clientes,financieros,legales')
    expect(leer('Datos robados: contraseñas, facturas y DPI de clientes')).toBe(
      'dpi,contrasenas,facturas',
    )
    expect(leer('Datos robados: registros sanitarios, fórmulas')).toBe('sanitarios')
  })
  test('ninguno si solo describe a la empresa o dice cuánto ocupa', () => {
    for (const mensaje of [
      '',
      '400GB stolen',
      'It offers medical equipment, credit cards and electronic invoices.',
      'The company protects businesses against stolen data, passwords and identity theft.',
      'La empresa recupera datos robados y contraseñas.',
      'Data stolen: 400GB of databases. Passports are sold in the store.',
    ])
      expect([mensaje, leer(mensaje)]).toEqual([mensaje, ''])
  })
  test('no lee lo que Ransomware.live rellena con una IA', () => {
    for (const aviso of ['[AI generated]', '[IA generated]'])
      expect(leer(aviso + ' Leaked data: passports, medical records')).toBe('')
  })
})

describe('lo que se cuenta de esos datos', () => {
  test('el riesgo es el del más delicado, y sin datos no hay riesgo', () => {
    expect(riesgoPor(['contacto', 'salud'])).toBe('Muy alto')
    expect(riesgoPor(['contratos', 'dpi'])).toBe('Alto')
    expect(riesgoPor(['personales'])).toBe('Medio')
    expect(riesgoPor([])).toBeUndefined()
  })
  test('un registro sanitario es el permiso de un producto: no da riesgo ni quita el de otro dato', () => {
    expect(riesgoPor(['sanitarios'])).toBeUndefined()
    expect(riesgoPor(['personales', 'sanitarios'])).toBe('Medio')
    expect(textoDatos(['sanitarios'])).toBe('Registros sanitarios')
    expect(guiasDe(['sanitarios'])).toEqual([])
  })
  test('la columna dice los que caben en una línea, los más delicados, y no repite «datos»', () => {
    expect(textoDatos([])).toBe('Sin detallar')
    expect(textoDatos(['dpi'])).toBe('DPI')
    expect(textoDatos(['dpi', 'contrasenas', 'facturas'])).toBe('DPI, contraseñas y facturas')
    expect(textoDatos(['salud', 'personales', 'contacto', 'clientes'])).toBe(
      'Datos de salud, personales y otros',
    )
    expect(textoDatos(['pasaportes', 'financieros', 'legales'])).toBe(
      'Pasaportes, datos financieros y otros',
    )
    for (const uno of Object.keys(clases) as DatoCaso[])
      for (const otro of Object.keys(clases) as DatoCaso[])
        expect(textoDatos([uno, otro, 'legales']).length).toBeLessThanOrEqual(45)
    expect(nombrarDatos(['salud', 'personales', 'contacto', 'clientes', 'contratos'])).toBe(
      'datos de salud, personales, de contacto, de clientes y contratos',
    )
  })
  test('lo guardado que ya no está en la tabla se ignora', () => {
    expect(datosGuardados('contacto,otro,salud')).toEqual(['salud', 'contacto'])
    expect(datosGuardados('')).toEqual([])
    expect(datosGuardados(null)).toEqual([])
  })
  test('lleva a las guías de esos datos, sin repetirlas', () => {
    expect(guiasDe(['dpi', 'pasaportes', 'contratos', 'contacto'])).toEqual(['dpi', 'contacto'])
    for (const dato of Object.keys(clases) as DatoCaso[])
      for (const guia of guiasDe([dato])) expect(datosConGuia).toHaveProperty(guia)
  })
})
