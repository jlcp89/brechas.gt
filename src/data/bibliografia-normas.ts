import type { Fuente } from './apa.ts'

/** Las leyes, los tratados y los estándares que se citan, y las noticias que explican cómo están. */
export const bibliografiaNormas: Fuente[] = [
  {
    autor: 'Corte de Constitucionalidad',
    publicada: '2002-08',
    titulo:
      'Constitución Política de la República de Guatemala (Aplicada en fallos de la Corte de Constitucionalidad)',
    detalle: '[Archivo PDF]',
    medio: 'Organización de los Estados Americanos',
    url: 'https://oas.org/ext/Portals/33/Files/Member-States/Guate_intro_textfun_esp_1.pdf',
  },
  {
    autor: 'Congreso de la República de Guatemala',
    publicada: '2008-09-23',
    titulo: 'Ley de Acceso a la Información Pública',
    detalle: '(Decreto 57-2008) [Archivo PDF]',
    medio: 'Secretaría General de la Presidencia',
    url: 'https://sgp.gob.gt/web/images/uip/Decreto-57-2008.pdf',
  },
  {
    autor: 'Gramajo, J.',
    publicada: '2026-12-16',
    titulo:
      'La Corte de Constitucionalidad suspende provisionalmente la Ley de Ciberseguridad recién aprobada en Guatemala',
    medio: 'Infobae',
    url: 'https://www.infobae.com/guatemala/2026/12/17/la-corte-de-constitucionalidad-suspende-provisionalmente-la-ley-de-ciberseguridad-recien-aprobada-en-guatemala/',
  },
  {
    autor: 'Congreso de la República de Guatemala',
    publicada: '2024-10-29',
    titulo:
      'Iniciativa que dispone aprobar Ley de Protección de Datos Personales y Garantía de Derechos Digitales',
    detalle: '(Iniciativa 6464)',
    medio: 'Congreso de la República de Guatemala',
    url: 'https://www.congreso.gob.gt/detalle_pdf/iniciativas/6196',
  },
  {
    autor: 'Assardo, L.',
    publicada: '2026-12-22',
    titulo: 'Qué es una Ley de Protección de Datos',
    medio: 'Vector Crítico',
    url: 'https://vectorcritico.com/que-es-una-ley-de-proteccion-de-datos/',
  },
  {
    autor: 'Organización de los Estados Americanos',
    publicada: '1969-11-22',
    titulo: 'Convención Americana sobre Derechos Humanos',
    detalle: '(B-32)',
    medio: 'Departamento de Derecho Internacional',
    url: 'https://www.oas.org/dil/esp/tratados_b-32_convencion_americana_sobre_derechos_humanos.htm',
  },
  {
    autor: 'Naciones Unidas',
    publicada: '1966-12-16',
    titulo: 'Pacto Internacional de Derechos Civiles y Políticos',
    detalle: '(Resolución 2200 A [XXI])',
    medio: 'Oficina del Alto Comisionado para los Derechos Humanos',
    url: 'https://www.ohchr.org/es/instruments-mechanisms/instruments/international-covenant-civil-and-political-rights',
  },
  {
    autor: 'Parlamento Europeo y Consejo de la Unión Europea',
    publicada: '2016-04-27',
    titulo:
      'Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo, de 27 de abril de 2016, relativo a la protección de las personas físicas en lo que respecta al tratamiento de datos personales y a la libre circulación de estos datos y por el que se deroga la Directiva 95/46/CE (Reglamento general de protección de datos)',
    detalle: '(DO L 119, 4.5.2016)',
    medio: 'EUR-Lex',
    url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:32016R0679',
  },
  {
    autor: 'Red Iberoamericana de Protección de Datos',
    publicada: '2026',
    titulo: 'Estándares de Protección de Datos de los Estados Iberoamericanos 2026',
    medio: 'Red Iberoamericana de Protección de Datos',
    url: 'https://www.redipd.org/documentos/estandares-iberoamericanos-de-proteccion-de-datos',
  },
  {
    autor: 'Comité Jurídico Interamericano',
    publicada: '2022-01-03',
    titulo: 'Principios Actualizados sobre la Privacidad y la Protección de Datos Personales',
    detalle: '(OEA/Ser.D/XIX.20) [Archivo PDF]',
    medio: 'Organización de los Estados Americanos',
    url: 'https://www.oas.org/es/sla/cji/docs/Publicacion_Proteccion_Datos_Personales_Principios_Actualizados_2021.pdf',
  },
  {
    autor: 'Council of Europe',
    titulo: 'Modernisation of Convention 108',
    traduccion: 'Modernización del Convenio 108',
    medio: 'Council of Europe',
    url: 'https://www.coe.int/en/web/data-protection/convention108/modernised',
  },
  {
    autor: 'International Organization for Standardization e International Electrotechnical Commission',
    publicada: '2022-10',
    titulo:
      'Information security, cybersecurity and privacy protection — Information security management systems — Requirements',
    traduccion:
      'Seguridad de la información, ciberseguridad y protección de la privacidad. Sistemas de gestión de la seguridad de la información. Requisitos',
    detalle: '(ISO/IEC 27001:2022, 3.ª ed.)',
    medio: 'ISO',
    url: 'https://www.iso.org/standard/27001',
  },
  {
    autor: 'International Organization for Standardization e International Electrotechnical Commission',
    publicada: '2025-10',
    titulo:
      'Information security, cybersecurity and privacy protection — Privacy information management systems — Requirements and guidance',
    traduccion:
      'Seguridad de la información, ciberseguridad y protección de la privacidad. Sistemas de gestión de la información de privacidad. Requisitos y orientación',
    detalle: '(ISO/IEC 27701:2025, 2.ª ed.)',
    medio: 'ISO',
    url: 'https://www.iso.org/standard/27701',
  },
  {
    autor: 'National Institute of Standards and Technology',
    titulo: 'Cybersecurity Framework',
    traduccion: 'Marco de Ciberseguridad',
    medio: 'National Institute of Standards and Technology',
    url: 'https://www.nist.gov/cyberframework',
  },
  {
    autor: 'Nelson, A., Rekhi, S., Souppaya, M. y Scarfone, K.',
    publicada: '2025-04',
    titulo:
      'Incident response recommendations and considerations for cybersecurity risk management: A CSF 2.0 community profile',
    traduccion:
      'Recomendaciones y consideraciones sobre la respuesta a incidentes en la gestión del riesgo de ciberseguridad: un perfil comunitario del CSF 2.0',
    detalle: '(NIST Special Publication 800-61 Rev. 3)',
    medio: 'National Institute of Standards and Technology',
    url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
  },
  {
    autor: 'Center for Internet Security',
    titulo: 'CIS Critical Security Controls',
    traduccion: 'Controles críticos de seguridad del CIS',
    medio: 'Center for Internet Security',
    url: 'https://www.cisecurity.org/controls',
  },
  {
    autor: 'OWASP Foundation',
    titulo: 'OWASP Top 10',
    medio: 'OWASP Foundation',
    url: 'https://owasp.org/projects/top-ten',
  },
  {
    autor: 'PCI Security Standards Council',
    titulo: 'PCI Data Security Standard (PCI DSS)',
    traduccion: 'Norma de seguridad de datos de la industria de tarjetas de pago',
    medio: 'PCI Security Standards Council',
    url: 'https://www.pcisecuritystandards.org/standards/pci-dss/',
  },
  {
    autor: 'Council of Europe',
    titulo: 'About the Convention',
    traduccion: 'Acerca del Convenio',
    medio: 'Council of Europe',
    url: 'https://www.coe.int/en/web/cybercrime/the-budapest-convention',
  },
  {
    autor: 'Congreso General de los Estados Unidos Mexicanos',
    publicada: '2025-03-20',
    titulo:
      'Decreto por el que se expiden la Ley General de Transparencia y Acceso a la Información Pública; la Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados; la Ley Federal de Protección de Datos Personales en Posesión de los Particulares; y se reforma el artículo 37, fracción XV, de la Ley Orgánica de la Administración Pública Federal',
    medio: 'Diario Oficial de la Federación',
    url: 'https://dof.gob.mx/nota_detalle.php?codigo=5752569&fecha=20/03/2025',
  },
  {
    autor: 'Secretaría de Relaciones Exteriores',
    titulo: 'Protección de Datos Personales',
    medio: 'Gobierno de México',
    url: 'https://sre.gob.mx/proteccion-de-datos-personales',
  },
]
