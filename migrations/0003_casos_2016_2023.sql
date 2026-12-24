-- Cinco casos anteriores a 2024 y dos fichas corregidas. Fuentes comprobadas el 23 de diciembre de 2026.
INSERT INTO empresas (id, nombre, sector, publica, privacidad) VALUES
  ('kingo', 'Kingo', 'Energía', NULL, NULL),
  ('embajadamexico', 'Embajada de México', 'Gobierno', 'organismo', NULL),
  ('facebook', 'Facebook', 'Tecnología', NULL, NULL),
  ('pronico', 'CGN-Pronico', 'Minería', NULL, NULL),
  ('defensa', 'Ministerio de la Defensa', 'Gobierno', 'organismo', NULL);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion) VALUES (
  'kingo', '2016-08-30', 'Alto',
  'DPI, contratos y ubicación de la casa',
  'Una base sin contraseña expuso a clientes de Kingo',
  'Kingo, una empresa guatemalteca de energía solar prepago para zonas rurales, tenía en internet una base de datos sin contraseña. La descubrió el investigador Chris Vickery y ZDNet lo publicó el 30 de agosto de 2016. Guardaba más de 18,800 registros de clientes de Guatemala y Sudáfrica. Se cree que estuvo abierta durante meses y no se sabe si alguien más la copió.',
  'Nombre completo, dirección, coordenadas exactas de la casa, ocupación y, en algunos casos, celular. ZDNet revisó decenas de registros y todos llevaban fotos de la casa y de los dos lados del documento de identidad, donde se lee su número. También había copias del contrato firmado, muchas veces con la huella.',
  'Puso una contraseña a la base, pero tardó casi una semana en responder a quien la encontró. A ZDNet le dijo que había tomado medidas inmediatas y que invertiría en proteger la información de sus clientes. No consta que les avisara.',
  'Si contrataste a Kingo antes de septiembre de 2016, revisa tu historial crediticio por si alguien pidió un préstamo con tu DPI. Que una persona conozca tu número de DPI o dónde está tu casa no prueba que venga de la empresa: llámala tú antes de pagar o firmar algo.',
  '2026-12-23', NULL, 'dpi,contacto', NULL, NULL
), (
  'embajadamexico', '2019-04-19', 'Muy alto',
  'Pasaportes, visas y algunas tarjetas',
  'Publican documentos de la Embajada de México',
  'A mediados de abril de 2019 alguien publicó en internet más de 4,800 documentos que descargó de un servidor vulnerable de la Embajada de México en Guatemala. Dijo que antes había avisado a funcionarios mexicanos y que no le respondieron. TechCrunch examinó los archivos. El 19 de abril el Gobierno de México confirmó el ataque a los sistemas de su sección consular.',
  'TechCrunch contó más de mil documentos de identidad, como pasaportes, visas y actas de nacimiento. La mayoría son de personas mexicanas, también de diplomáticos, y algunos de guatemaltecas. Varios archivos muestran los dos lados de una tarjeta de pago. El resto trata de trámites consulares y asuntos internos. México dijo que la información obtenida correspondía a un número muy pequeño de casos.',
  'Dijo que encontró y corrigió las fallas, que su sistema general de datos personales no se vio comprometido y que tomaría acciones legales. No consta que avisara a las personas afectadas.',
  'Si hiciste un trámite en ese consulado antes de mayo de 2019, pregunta si tus documentos están entre los publicados. Revisa tu historial crediticio y, si pagaste con una tarjeta que aún usas, pide a tu banco que la cambie.',
  '2026-12-23', NULL, 'dpi,tarjeta', NULL, NULL
), (
  'facebook', '2021-04-03', 'Medio',
  'Teléfono, nombre y datos del perfil',
  'Publican teléfonos de cuentas de Facebook de Guatemala',
  'El 3 de abril de 2021 se publicaron en un foro los teléfonos y perfiles de unos 533 millones de cuentas de Facebook de 106 países. La lista que los acompañaba atribuye 1,645,068 a Guatemala. The Record revisó muestras y encontró números que sus dueños no habían hecho públicos. Facebook confirmó la filtración y explicó que los datos se recopilaron antes de septiembre de 2019 con la función que busca amigos a partir de la agenda, sin entrar en sus sistemas.',
  'Todos los registros llevan un número de teléfono. Según la cuenta, también nombre, ubicación, género, trabajo, correo y otros datos del perfil. Facebook asegura que no incluyen contraseñas ni datos financieros o de salud.',
  'Dijo que corrigió la falla en agosto de 2019. No tenía previsto avisar a cada persona afectada: explicó que no sabía con certeza quiénes eran y que no podían arreglarlo por su cuenta.',
  'Si tenías tu número en Facebook antes de septiembre de 2019, da por hecho que circula junto con tu nombre. Desconfía de mensajes que te saluden por tu nombre, no des códigos que te lleguen por SMS y activa la verificación en dos pasos de WhatsApp.',
  '2026-12-23', NULL, 'contacto', NULL, NULL
), (
  'pronico', '2022-03-06', 'Medio',
  'Correos internos y seguimiento a un periodista',
  'Filtran archivos internos de la mina Fénix',
  'El 6 de marzo de 2022 una veintena de medios coordinados por Forbidden Stories empezó a publicar una investigación basada en archivos de CGN y Pronico, las empresas de la mina Fénix, en El Estor, Izabal. Se los entregó un grupo de hackers. Eran más de 8 millones de archivos y 470 buzones de correo. Las empresas, del grupo suizo Solway, dijeron que habían sufrido varios ataques informáticos.',
  'Correos y documentos internos. Los medios encontraron decenas de imágenes e informes de seguimiento sobre un periodista que cubría la mina. No se ha aclarado qué datos hay de trabajadores, proveedores o vecinos.',
  'Dijeron que lo publicado estaba adulterado. Solway informó del ataque al Centro Nacional de Ciberseguridad de Suiza y anunció una investigación interna sobre lo que revelaron los medios.',
  'Si trabajaste para la mina o fuiste su proveedor, da por hecho que tus correos y documentos pueden estar entre los archivos. Cambia las contraseñas que enviaste por correo y desconfía de quien cite esos documentos para pedirte dinero o datos.',
  '2026-12-23', '2027-06-23', '', NULL, NULL
), (
  'defensa', '2023-07-05', 'Medio',
  'Sin datos personales confirmados',
  'Publican documentos atribuidos al Ministerio de la Defensa',
  'El 1 de julio de 2023 la cuenta de ciberseguridad Better Cyber alertó de que el grupo Cyclops decía haber robado más de 5 GB al Ministerio de la Defensa. El 5 de julio el Ejército lo negó: aseguró que sus servidores no habían sido hackeados. En octubre el periodista Luis Assardo publicó una presentación sacada de esos archivos y dijo que fuentes del ministerio la habían verificado. El ministerio respondió que era falsa.',
  'Sin confirmar. La presentación incluye a cuatro periodistas entre las amenazas a la seguridad nacional. No se sabe qué más hay en los archivos ni si contienen datos de otras personas.',
  'Negó el hackeo y la autenticidad de los documentos. Dijo que no hace ese tipo de investigaciones o presentaciones y que considera aliados a los medios de comunicación.',
  'Si trabajas en el ministerio o hiciste un trámite allí, no respondas a quien cite un documento interno para pedirte dinero o datos. Guarda el mensaje como prueba.',
  '2026-12-23', '2027-06-23', '', NULL, NULL
);

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('defensa', '2023-07-05', 1, 'Perspectiva · Desmentido del Ejército', 'https://perspectiva.gt/noticias/perspectivahoy/ejercito-de-guatemala-desmiente-supuesto-hackeo-en-su-sistema-de-datos/'),
  ('defensa', '2023-07-05', 2, 'La Hora · Presentación publicada y respuesta del ministerio', 'https://lahora.gt/nacionales/diego/2023/10/13/assardo-cuatro-periodistas-entre-amenazas-y-factores-de-riesgo-para-la-seguridad-nacional/'),
  ('defensa', '2023-07-05', 3, 'Voz de América · Verificación de los documentos', 'https://www.vozdeamerica.com/a/periodistas-guatemaltecos-denuncian-que-son-catalogados-como-amenazas-a-la-seguridad-nacional-/7322504.html'),
  ('pronico', '2022-03-06', 1, 'Centro de Información sobre Empresas y Derechos Humanos · Respuesta de CGN y Pronico', 'https://www.business-humanrights.org/es/%C3%BAltimas-noticias/solways-response-on-the-content-of-leaked-documents/'),
  ('pronico', '2022-03-06', 2, 'Forbidden Stories · Qué contienen los archivos (en inglés)', 'https://forbiddenstories.org/in-guatemala-the-devils-metal-is-ravaging-local-environments/'),
  ('pronico', '2022-03-06', 3, 'OCCRP · Seguimiento al periodista (en inglés)', 'https://www.occrp.org/en/investigations/mining-secrets-major-nickel-producer-accused-of-polluting-guatemalas-largest-lake'),
  ('pronico', '2022-03-06', 4, 'The Intercept · Origen de los archivos e investigación interna (en inglés)', 'https://theintercept.com/2022/03/27/solway-guatemala-nickel-mine/'),
  ('facebook', '2021-04-03', 1, 'Facebook · Explicación de la empresa', 'https://about.fb.com/ltam/news/2021/04/los-hechos-sobre-la-noticia-de-los-datos-de-facebook/'),
  ('facebook', '2021-04-03', 2, 'The Record · Muestras revisadas y cifras por país (en inglés)', 'https://therecord.media/phone-numbers-for-533-million-facebook-users-leaked-on-hacking-forum'),
  ('facebook', '2021-04-03', 3, 'NPR · Por qué no avisó a los usuarios (en inglés)', 'https://www.npr.org/2021/04/09/986005820/after-data-breach-exposes-530-million-facebook-says-it-will-not-notify-users'),
  ('embajadamexico', '2019-04-19', 1, 'Gobierno de México · Comunicado (en inglés)', 'https://www.gob.mx/sre/prensa/information-regarding-cyberattack-on-the-consular-section-of-the-mexican-embassy-in-guatemala'),
  ('embajadamexico', '2019-04-19', 2, 'TechCrunch · Documentos examinados (en inglés)', 'https://techcrunch.com/2019/04/19/mexican-embassy-hack/'),
  ('embajadamexico', '2019-04-19', 3, 'Emisoras Unidas · Publicación y respuesta de México', 'https://emisorasunidas.com/2019/04/20/hacker-embajada-mexico-guatemala-sre/'),
  ('kingo', '2016-08-30', 1, 'ZDNet · Registros examinados y respuesta de la empresa (en inglés)', 'https://www.zdnet.com/article/off-the-grid-thousands-exposed-after-database-leak/'),
  ('kingo', '2016-08-30', 2, 'Estrategia y Negocios · Reportaje en español', 'https://www.revistaeyn.com/lasclavesdeldia/startup-en-guatemala-dejo-expuesta-por-meses-la-informacion-de-miles-de-BLEN995576');

-- El ministerio admitió en 2025 que el acceso duró hasta febrero de ese año: la ficha no lo decía.
UPDATE brechas SET
  hechos = 'El Ministerio de Relaciones Exteriores (Minex) admitió el 5 de octubre de 2022 una intrusión en sus sistemas. Los servicios de los consulados habían fallado el 19 y el 20 de septiembre. El grupo Onyx se atribuyó el ataque el 27 de septiembre y empezó a publicar archivos el 6 de octubre. En abril de 2025 la Embajada de Estados Unidos dijo que grupos de espionaje con sede en China habían entrado en todo el sistema del ministerio. El Minex aclaró que se trataba de este mismo caso y admitió que el acceso a datos oficiales duró hasta febrero de 2025, sin precisar a cuáles.',
  consejo = 'Si hiciste un trámite en un consulado o una apostilla entre 2021 y febrero de 2025, revisa tu historial crediticio. Desconfía de quien cite ese trámite para pedirte dinero y no pagues a quien prometa borrar tus documentos.'
WHERE empresa = 'minex' AND fecha = '2022-10-05';
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('minex', '2022-10-05', 8, 'AP · El acceso duró hasta febrero de 2025', 'https://apnews.com/article/guatemala-china-eeuu-hackeo-gobierno-cancilleria-a15cf5c500ee1e1f2a090e27691eb76e');

-- Un tercero examinó la muestra: la ficha solo citaba las alertas.
UPDATE brechas SET
  riesgo = 'Alto',
  resumen = 'DPI, contacto, salario y hoja de vida',
  datos = 'El medio especializado Vector Crítico examinó la muestra publicada y concluyó que los datos se extrajeron del portal: tenía registros modificados en enero de 2026. Según ese medio son más de 200,000 registros, con nombre, DPI, dirección, teléfono, salario, historial laboral, estudios, pertenencia étnica, discapacidad y condición de migrante retornado, y 40 GB de hojas de vida. El ministerio confirmó el ataque, pero su comunicado no dice qué datos salieron. Infobae publicó que el ministerio reconoció más de 2,000 registros.',
  expuestos = 'dpi,contacto'
WHERE empresa = 'mintrab' AND fecha = '2026-04-26';
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('mintrab', '2026-04-26', 5, 'Vector Crítico · Análisis de la muestra publicada', 'https://vectorcritico.com/guatemala-bajo-asedio-digital/'),
  ('mintrab', '2026-04-26', 6, 'Vector Crítico · Datos que incluye', 'https://vectorcritico.com/continua-domino-de-ataques-ciberneticos/');
