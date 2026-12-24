import type { Dato } from './guias.ts'
import { enumerar } from './nombres.ts'
import { riesgos, type Riesgo } from './registro.ts'

// Los datos que se habrían llevado en un caso sin verificar. Lo que no está en esta tabla no se cuenta: nadie lo
// revisa antes de publicarlo.

interface Clase {
  nombre: string
  /** El que da a la brecha, según /criterios/#riesgo. Los que no son datos de personas no dan ninguno. */
  riesgo?: Riesgo
  /** La guía que explica qué hacer. */
  guia?: Dato
  /** Cómo lo dice un titular, en minúsculas y sin tildes. */
  prensa: string
  /** Otras formas de decirlo que solo se admiten al leer la noticia entera, donde una persona ve la frase. */
  nota?: string
  /** Cómo lo dice un grupo de atacantes al enumerar lo que tiene, casi siempre en inglés. */
  grupos: string
}

const cosas = '(?:data|information|info|documents?|docs|files?|records?|details?|lists?|databases?)'
/** «Clients», «customer data» o «information of clients». */
const suyos = (quien: string) =>
  `(?:${quien})(?:'s|s')?(?: personal)?(?: ${cosas})?|${cosas} (?:of|about) (?:the )?(?:${quien})`
const de = '(?:datos|informacion|registros?|expedientes?)'
const deSus = `${de} de(?:l| los| las| sus?)?`
/** «Datos médicos» y también lo que sigue en «datos personales y médicos». */
const sonDatos = (adjetivo: string) => `${de} ${adjetivo}|(?<=${de} (?:\\w+, )*\\w+(?:,| y) )${adjetivo}`

/** De los que más daño hacen a los que menos. */
export const clases = {
  salud: {
    nombre: 'datos de salud',
    riesgo: 'Muy alto',
    guia: 'salud',
    prensa: `${sonDatos('(?:medic|clinic)[oa]s?')}|${de} de salud(?! publica)|${deSus} pacientes|historial(?:es)? (?:medic|clinic)os?`,
    grupos: `(?:medical|health)(?: ${cosas})?|${suyos('patients?')}`,
  },
  tarjetas: {
    nombre: 'tarjetas bancarias',
    riesgo: 'Muy alto',
    guia: 'tarjeta',
    prensa:
      '(?:(?:datos|numeros) de )?tarjetas (?:bancarias|de (?:credito|debito)(?: y (?:de )?(?:credito|debito))?)',
    grupos: `(?:credit|debit|payment|bank) cards?(?: ${cosas}| numbers?)?`,
  },
  identidad: {
    nombre: 'datos de identidad',
    riesgo: 'Alto',
    guia: 'dpi',
    prensa: `${de} de identi(?:dad|ficacion)|documentos(?: personales)? de identi(?:dad|ficacion)(?: personal)?|licencias de conducir|partidas de nacimiento`,
    grupos: `ids?(?: cards?| ${cosas})?|identity(?: cards?| ${cosas})?|driv(?:er'?s?'?|ing) licen[cs]es?|dls|ssns?|social security numbers?|birth certificates?`,
    nota: 'documentos de identidad',
  },
  bancarios: {
    nombre: 'datos bancarios',
    riesgo: 'Alto',
    guia: 'cuenta',
    // «Hackeo a cuentas bancarias» suele ser un robo de dinero, y la SAT también da estados de cuenta.
    prensa: `${sonDatos('bancari[oa]s?')}|(?<!(?:hackeo|ataque) (?:a|en) (?:las )?)cuentas bancarias|numeros de cuentas?(?: bancarias?)?|estados de cuentas? bancari[oa]s?`,
    grupos: `bank(?:ing)? (?:accounts?(?: ${cosas}| numbers?)?|${cosas}|statements?)`,
    nota: 'certificaciones bancarias|informacion bancaria|cuentas de banco',
  },
  dpi: {
    nombre: 'DPI',
    riesgo: 'Alto',
    guia: 'dpi',
    prensa: '(?:(?:numeros?|copias|datos|fotos|fotografias|imagenes) de(?: los?)? )?(?:dpi|cui)',
    grupos: 'dpi|cui',
    nota: 'dpis|codigos? unicos? de identificacion',
  },
  pasaportes: {
    nombre: 'pasaportes',
    riesgo: 'Alto',
    guia: 'dpi',
    prensa: '(?:(?:numeros?|copias|datos|fotos|fotografias|imagenes) de(?: los)? )?pasaportes',
    grupos: `passports?(?: ${cosas}| scans?| copies)?`,
  },
  biometricos: {
    nombre: 'datos biométricos',
    riesgo: 'Alto',
    guia: 'dpi',
    prensa: `${sonDatos('biometric[oa]s?')}|huellas (?:dactilares|digitales)`,
    grupos: `biometrics?(?: ${cosas})?|fingerprints?`,
  },
  civiles: {
    nombre: 'registros civiles',
    riesgo: 'Alto',
    guia: 'dpi',
    prensa: 'actas de (?:nacimiento|matrimonio|defuncion)|registros civiles',
    grupos: 'civil (?:registry|records?)|(?:birth|marriage|death) records?',
    nota: 'registros? de (?:nacimientos?|matrimonios?|defunciones|fallecidos)',
  },
  firmas: {
    nombre: 'firmas electrónicas',
    riesgo: 'Alto',
    prensa: 'firmas (?:electronicas|digitales)',
    grupos: '(?:electronic|digital) signatures?',
  },
  contrasenas: {
    nombre: 'contraseñas',
    riesgo: 'Alto',
    guia: 'contrasena',
    prensa: 'contrasenas?|claves de acceso',
    grupos: '(?:(?:login|user|account|access) )?passwords?',
    nota: '(?<=usuarios? y (?:sus )?)claves',
  },
  credenciales: {
    nombre: 'credenciales de acceso',
    riesgo: 'Alto',
    guia: 'contrasena',
    prensa: 'credenciales(?: de acceso)?',
    grupos: '(?:(?:login|user|account|access) )?credentials?',
  },
  facturas: {
    nombre: 'facturas',
    riesgo: 'Alto',
    // «Factura electrónica» es el servicio de la SAT.
    prensa: 'facturas(?! electronica)',
    grupos: 'invoices?',
  },
  personales: {
    nombre: 'datos personales',
    riesgo: 'Medio',
    prensa: sonDatos('personal(?:es)?'),
    grupos: `personal(?:ly identifiable)? ${cosas}|pii`,
    nota: '(?:documentos|registros) personales|nombres completos',
  },
  contacto: {
    nombre: 'datos de contacto',
    riesgo: 'Medio',
    guia: 'contacto',
    prensa: `${de} de contacto|numeros? (?:de telefonos?|telefonicos?)`,
    grupos: `contacts?(?: ${cosas}| numbers?)?|(?:tele)?phone numbers?|(?:home |e-?mail )?addresses`,
    nota: 'telefonos?|numeros telefonicos|direcciones(?! ip)|direccion(?=,| fiscal| de (?:entrega|domicilio))',
  },
  clientes: {
    nombre: 'datos de clientes',
    riesgo: 'Medio',
    prensa: `${deSus} (?:clientes|cuentahabientes)`,
    grupos: suyos('customers?|clients?'),
  },
  nit: {
    nombre: 'NIT',
    riesgo: 'Medio',
    prensa: '(?:numeros? de )?nit|numeros? de identificacion tributari[oa]',
    grupos: 'nit|tax (?:ids?|numbers?)',
  },
  compras: {
    nombre: 'pedidos y compras',
    riesgo: 'Medio',
    prensa: '(?:registros?|datos|historial(?:es)?) de (?:pedidos|compras)',
    grupos: `(?:orders?|purchases?)(?: ${cosas}| history)?`,
  },
  usuarios: {
    nombre: 'datos de usuarios',
    riesgo: 'Medio',
    prensa: `${deSus} usuari[oa]s`,
    grupos: suyos('users?'),
    nota: 'nombres? de usuarios?',
  },
  empleados: {
    nombre: 'datos de empleados',
    riesgo: 'Medio',
    prensa: `${deSus} (?:emplead[oa]s|trabajador[ea]s|funcionari[oa]s|personal)`,
    grupos: suyos('employees?|staff|personnel|hr|human resources'),
  },
  estudiantes: {
    nombre: 'datos de estudiantes',
    riesgo: 'Medio',
    prensa: `${deSus} (?:estudiantes|alumn[oa]s)`,
    grupos: suyos('students?'),
  },
  financieros: {
    nombre: 'datos financieros',
    riesgo: 'Medio',
    prensa: sonDatos('financier[oa]s?'),
    grupos: `financ(?:e|es|ial|ials)(?: ${cosas}| statements?| reports?)?|accounting(?: ${cosas})?`,
    nota: 'balances(?: financieros)?',
  },
  vehiculos: {
    nombre: 'registros de vehículos',
    riesgo: 'Medio',
    prensa: `${de} vehicular(?:es)?|${deSus} vehiculos`,
    grupos: `vehicles? (?:${cosas}|registrations?)`,
  },
  nominas: {
    nombre: 'nóminas',
    riesgo: 'Medio',
    prensa: 'nominas|planillas de (?:pago|sueldos|salarios)',
    grupos: `payrolls?(?: ${cosas})?|salar(?:y|ies)(?: ${cosas})?`,
  },
  fotografias: {
    nombre: 'fotografías',
    riesgo: 'Medio',
    prensa: 'fotos|fotografias',
    grupos: 'photos?|photographs?',
  },
  correos: {
    nombre: 'correos electrónicos',
    riesgo: 'Medio',
    guia: 'contacto',
    prensa: 'correos(?: (?:electronicos|institucionales|internos))?',
    grupos: `e-?mails?(?: ${cosas})?`,
    nota: 'correos? electronicos?|correo(?=,| y )',
  },
  correspondencia: {
    nombre: 'correspondencia',
    riesgo: 'Medio',
    prensa: 'correspondencia',
    grupos: '(?:e-?mail )?correspondence',
  },
  contratos: {
    nombre: 'contratos',
    riesgo: 'Medio',
    prensa: 'contratos',
    grupos: `contracts?(?: ${cosas})?|agreements?`,
  },
  legales: {
    nombre: 'documentos legales',
    riesgo: 'Medio',
    prensa: 'documentos legales',
    grupos: `legal(?: ${cosas})?|ndas?|nda's`,
  },
  sanitarios: {
    nombre: 'registros sanitarios',
    // En Guatemala son los permisos que da el Ministerio de Salud a los productos de consumo humano. No tienen que
    // ver con la salud de nadie, y «datos sanitarios» puede hablar de ellos: tampoco cuenta como salud.
    prensa: 'registros? sanitarios?',
    grupos: 'sanitary (?:registrations?|records?)',
  },
} as const satisfies Record<string, Clase>

export type DatoCaso = keyof typeof clases
const todos = Object.keys(clases) as DatoCaso[]
const clase = (dato: DatoCaso): Clase => clases[dato]

/** Sin repetir y en el orden de la tabla. */
export const enOrden = (datos: DatoCaso[]) => todos.filter((dato) => datos.includes(dato))
/** Los de la base de datos: «salud,contacto». Lo que ya no está en la tabla se ignora. */
export const datosGuardados = (lista: string | null) => enOrden((lista ?? '').split(',') as DatoCaso[])

/** El mayor de los que dan esos datos. Sin saber cuáles son, no se puede estimar. */
export const riesgoPor = (datos: DatoCaso[]) =>
  riesgos.find((riesgo) => datos.some((dato) => clase(dato).riesgo === riesgo))

/** Los que dan ese riesgo: los más delicados. */
export const losQueLoDan = (datos: DatoCaso[], riesgo: Riesgo) =>
  datos.filter((dato) => clase(dato).riesgo === riesgo)
export const esDato = (id: string): id is DatoCaso => id in clases

/** Las guías que explican qué hacer con esos datos. */
export const guiasDe = (datos: DatoCaso[]) => [
  ...new Set(datos.flatMap((dato) => clase(dato).guia ?? [])),
]

/** «Datos de salud, personales, de contacto y contratos»: no repite «datos». */
export function nombrarDatos(datos: DatoCaso[], resto: string[] = []) {
  const nombres = datos.map((dato) => clase(dato).nombre)
  const seguidos = nombres.map((nombre, i) =>
    nombres[i - 1]?.startsWith('datos ') ? nombre.replace(/^datos /, '') : nombre,
  )
  return enumerar([...seguidos, ...resto])
}
/** Lo que pone en las listas, con lo más delicado delante: «Datos de salud, personales y otros». */
export function textoDatos(datos: DatoCaso[]) {
  if (!datos.length) return 'Sin detallar'
  let texto = nombrarDatos(datos)
  // Lo que ocupa, como mucho, el resumen de una ficha.
  for (let caben = datos.length - 1; texto.length > 45 && caben > 0; caben--)
    texto = nombrarDatos(datos.slice(0, caben), ['otros'])
  return texto[0].toUpperCase() + texto.slice(1)
}
