/** Última vez que se abrió cada enlace y se comparó el texto con lo que dice la página. */
export const revisionEstandares = '2026-12-23'

export interface Norma {
  nombre: string
  /** Quién la publica. */
  autor: string
  url: string
  texto: string
}

/** Texto oficial de la ley que sí protege los datos en manos del Estado. */
export const leyAcceso = 'https://sgp.gob.gt/web/images/uip/Decreto-57-2008.pdf'
/** Noticia que confirma las dos cosas que decimos: es provisional y falta la decisión definitiva. */
export const suspension =
  'https://www.infobae.com/guatemala/2026/12/17/la-corte-de-constitucionalidad-suspende-provisionalmente-la-ley-de-ciberseguridad-recien-aprobada-en-guatemala/'
export const iniciativa = 'https://www.congreso.gob.gt/detalle_pdf/iniciativas/6196'
const rgpd = 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:32016R0679'
const ripd = 'https://www.redipd.org/documentos/estandares-iberoamericanos-de-proteccion-de-datos'
const oea =
  'https://www.oas.org/es/sla/cji/docs/Publicacion_Proteccion_Datos_Personales_Principios_Actualizados_2021.pdf'
const convenio108 = 'https://www.coe.int/en/web/data-protection/convention108/modernised'

/** Lo que hay hoy en Guatemala. */
export const locales: Norma[] = [
  {
    nombre: 'Constitución, artículos 24 y 31',
    autor: 'Edición de la Corte de Constitucionalidad',
    url: 'https://oas.org/ext/Portals/33/Files/Member-States/Guate_intro_textfun_esp_1.pdf',
    texto:
      'Tus documentos y comunicaciones son inviolables. También puedes conocer lo que los archivos del Estado dicen de ti, para qué lo usan, y pedir que lo corrijan.',
  },
  {
    nombre: 'Ley de Acceso a la Información Pública (Decreto 57-2008)',
    autor: 'Congreso de la República',
    url: leyAcceso,
    texto:
      'Obliga a las instituciones públicas, y a quienes manejan fondos públicos, a proteger tus datos, a entregártelos en diez días hábiles y a resolver en treinta si pides corregirlos (artículos 30, 33 y 34). No alcanza a las demás empresas ni obliga a avisar de una brecha.',
  },
  {
    nombre: 'Ley Marco de Ciberseguridad (Decreto 26-2026)',
    autor: 'Congreso de la República · suspendida provisionalmente',
    url: suspension,
    texto:
      'La Corte de Constitucionalidad la suspendió de forma provisional el 16 de diciembre de 2026, un día antes de que entrara en vigor. Todavía no ha dictado sentencia. El enlace lleva a la noticia de la suspensión.',
  },
  {
    nombre: 'Iniciativa 6464, de protección de datos personales',
    autor: 'Congreso de la República',
    url: iniciativa,
    texto:
      'Se presentó en octubre de 2024 y el pleno la conoció en diciembre de ese año. Sigue en comisión: no es ley.',
  },
]

/** Tratados que protegen la vida privada o ayudan a perseguir a quien ataca. Cada uno dice si obliga a Guatemala. */
export const tratados: Norma[] = [
  {
    nombre: 'Convención Americana sobre Derechos Humanos, artículo 11',
    autor: 'OEA · Guatemala la ratificó en 1978',
    url: 'https://www.oas.org/dil/esp/tratados_b-32_convencion_americana_sobre_derechos_humanos.htm',
    texto:
      'Nadie puede sufrir injerencias arbitrarias o abusivas en su vida privada, y la ley debe proteger a las personas contra ellas.',
  },
  {
    nombre: 'Pacto Internacional de Derechos Civiles y Políticos, artículo 17',
    autor: 'Naciones Unidas · Guatemala se adhirió en 1992',
    url: 'https://www.ohchr.org/es/instruments-mechanisms/instruments/international-covenant-civil-and-political-rights',
    texto: 'Reconoce el mismo derecho a la vida privada y a que la ley lo proteja.',
  },
  {
    nombre: 'Convenio de Budapest sobre la Ciberdelincuencia',
    autor: 'Consejo de Europa · Guatemala está invitada a adherirse',
    url: 'https://www.coe.int/en/web/cybercrime/the-budapest-convention',
    texto: 'Define delitos informáticos comunes y permite que los países colaboren para investigarlos.',
  },
]

export interface Aviso {
  norma: string
  url: string
  autoridad: string
  personas: string
}

/** Qué pide cada estándar cuando hay una brecha. Es una vara para medir, no una obligación en Guatemala. */
export const avisos: Aviso[] = [
  {
    norma: 'Reglamento europeo de protección de datos (RGPD), artículos 33 y 34',
    url: rgpd,
    autoridad: 'Sin demora y, si es posible, en 72 horas, salvo que sea improbable que haya riesgo.',
    personas: 'Sin demora cuando el riesgo es alto, en un lenguaje claro y sencillo.',
  },
  {
    norma: 'Estándares Iberoamericanos de 2026 (RIPD), artículo 22',
    url: ripd,
    autoridad: 'Sin demora, salvo que no haya riesgo. Además, hay que documentar cada brecha.',
    personas:
      'Cuando el riesgo es alto, en lenguaje sencillo: qué pasó, qué datos, qué se hizo, qué pueden hacer y con quién hablar.',
  },
  {
    norma:
      'Principios Actualizados de la OEA sobre la Privacidad y la Protección de Datos Personales, principio 6',
    url: oea,
    autoridad: 'Avisar a las autoridades penales o civiles que correspondan.',
    personas: 'Avisar a quienes tengan, o puedan tener, sus datos comprometidos.',
  },
  {
    norma: 'Convenio 108 modernizado del Consejo de Europa, artículo 7',
    url: convenio108,
    autoridad: 'Sin demora, al menos cuando la brecha pueda afectar gravemente a los derechos.',
    personas: 'No lo exige. Como mínimo, obliga a avisar a la autoridad.',
  },
]

/** Estándares técnicos con los que una organización puede prevenir una brecha y responder a ella. */
export const tecnicos: Norma[] = [
  {
    nombre: 'ISO/IEC 27001:2022',
    autor: 'ISO e IEC',
    url: 'https://www.iso.org/standard/27001',
    texto:
      'Requisitos para gestionar la seguridad de la información en una organización de cualquier tamaño. Se puede certificar.',
  },
  {
    nombre: 'ISO/IEC 27701:2025',
    autor: 'ISO e IEC',
    url: 'https://www.iso.org/standard/27701',
    texto: 'Requisitos para gestionar la privacidad de los datos personales.',
  },
  {
    nombre: 'Marco de Ciberseguridad 2.0 (CSF)',
    autor: 'NIST, Estados Unidos',
    url: 'https://www.nist.gov/cyberframework',
    texto:
      'Ordena el trabajo en seis funciones: gobernar, identificar, proteger, detectar, responder y recuperar.',
  },
  {
    nombre: 'SP 800-61, revisión 3',
    autor: 'NIST, Estados Unidos',
    url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
    texto: 'Recomendaciones para prepararse para un incidente y responder a él. De abril de 2025.',
  },
  {
    nombre: 'Controles CIS',
    autor: 'Center for Internet Security',
    url: 'https://www.cisecurity.org/controls',
    texto: 'Medidas concretas y priorizadas, útiles para una institución o empresa con pocos recursos.',
  },
  {
    nombre: 'OWASP Top 10',
    autor: 'OWASP',
    url: 'https://owasp.org/projects/top-ten',
    texto: 'Los riesgos más graves de las aplicaciones web, con la forma de evitarlos.',
  },
  {
    nombre: 'PCI DSS',
    autor: 'PCI Security Standards Council',
    url: 'https://www.pcisecuritystandards.org/standards/pci-dss/',
    texto: 'Lo que debe cumplir quien guarda, procesa o transmite datos de tarjetas de pago.',
  },
]
