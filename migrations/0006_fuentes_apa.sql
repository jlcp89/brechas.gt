-- Los datos con los que se forma la referencia APA de cada fuente. DEVELOPMENT.md explica cada columna.
ALTER TABLE fuentes ADD COLUMN autor TEXT;
ALTER TABLE fuentes ADD COLUMN publicada TEXT;
ALTER TABLE fuentes ADD COLUMN traduccion TEXT;
ALTER TABLE fuentes ADD COLUMN detalle TEXT;
ALTER TABLE fuentes ADD COLUMN medio TEXT;
ALTER TABLE fuentes ADD COLUMN aporta TEXT;

-- Hasta ahora el título era «AGN · Respuesta del ministerio». Lo que va detrás del punto es lo que aporta.
UPDATE fuentes SET aporta = replace(substr(titulo, instr(titulo, ' · ') + 3), ' (en inglés)', '');
UPDATE fuentes SET aporta = 'Multa de la autoridad irlandesa a Meta'
WHERE empresa = 'facebook' AND orden = 4;

UPDATE fuentes SET
  autor = 'Cuevas, D. y Román, J.', publicada = '2026-08-12', medio = 'Prensa Libre',
  titulo = 'Presidenta de la CC denuncia en el MP ataque informático que vulneró sistemas de la institución'
WHERE url = 'https://www.prensalibre.com/guatemala/justicia/presidenta-de-la-cc-denuncia-en-el-mp-ataque-informatico-que-vulnero-sistemas-de-la-institucion/';
UPDATE fuentes SET
  autor = 'Assardo, L.', publicada = '2026-08-12', medio = 'Vector Crítico',
  titulo = 'Sobre el ataque cibernético a la Corte de Constitucionalidad'
WHERE url = 'https://vectorcritico.com/sobre-el-ataque-cibernetico-a-la-corte-de-constitucionalidad/';
UPDATE fuentes SET
  autor = 'Alvarez, N.', publicada = '2026-08-12', medio = 'Emisoras Unidas',
  titulo = 'Morfin habla del ciberataque a la CC: “No hay sistema perfecto”'
WHERE url = 'https://emisorasunidas.com/nacional/2026/08/12/presidenta-corte-constitucionalidad-cc-morfin-ataque-cibernetico/';
UPDATE fuentes SET
  autor = 'Assardo, L.', publicada = '2026-11-20', medio = 'Vector Crítico',
  titulo = 'Base de clientes de una tienda guatemalteca en línea circula en un foro de filtraciones'
WHERE url = 'https://vectorcritico.com/base-de-clientes-de-una-tienda-guatemalteca-en-linea-circula-en-un-foro-de-filtraciones/';
UPDATE fuentes SET
  autor = 'Redacción', publicada = '2026-11-20', medio = 'CRN Noticias',
  titulo = 'Cemaco investiga acceso no autorizado tras reporte de filtración de 1.2 millones de registros'
WHERE url = 'https://crnnoticias.com/cemaco-filtracion-datos-clientes-guatemala-2026/';
UPDATE fuentes SET
  autor = 'Vásquez, J.', publicada = '2026-11-19', medio = 'El Heraldo Guate',
  titulo = 'CEMACO prioriza la seguridad y confianza de sus clientes'
WHERE url = 'https://www.elheraldoguate.com/2026/11/19/cemaco-prioriza-la-seguridad-y-confianza-de-sus-clientes/';
UPDATE fuentes SET
  autor = 'Romero, F.', publicada = '2024-02-02', medio = 'Bloomberg Línea',
  titulo = 'Claro explica las razones de las fallas en sus servicios en Centroamérica'
WHERE url = 'https://www.bloomberglinea.com/2024/02/03/claro-explica-las-razones-de-las-fallas-en-sus-servicios-en-centroamerica/';
UPDATE fuentes SET
  autor = 'Barrera, J. A.', publicada = '2024-02-07', medio = 'Estrategia y Negocios',
  titulo = '¿Qué se sabe del incidente de ransomware de Claro en Centroamérica?'
WHERE url = 'https://www.revistaeyn.com/empresasymanagement/que-se-sabe-del-incidente-de-ransomware-de-claro-en-centroamerica-BC17405334';
UPDATE fuentes SET
  autor = 'Redacción Perspectiva', publicada = '2023-07-05', medio = 'Perspectiva',
  titulo = 'Ejército de Guatemala desmiente supuesto “hackeo” en su sistema de datos'
WHERE url = 'https://perspectiva.gt/noticias/perspectivahoy/ejercito-de-guatemala-desmiente-supuesto-hackeo-en-su-sistema-de-datos/';
UPDATE fuentes SET
  autor = 'España, D.', publicada = '2023-10-13', medio = 'La Hora',
  titulo = 'Assardo: cuatro periodistas entre amenazas y factores de riesgo para la Seguridad Nacional'
WHERE url = 'https://lahora.gt/nacionales/diego/2023/10/13/assardo-cuatro-periodistas-entre-amenazas-y-factores-de-riesgo-para-la-seguridad-nacional/';
UPDATE fuentes SET
  autor = 'Sagastume, E.', publicada = '2023-10-23', medio = 'Voz de América',
  titulo = 'Periodistas guatemaltecos denuncian que son catalogados como “amenazas a la seguridad nacional”'
WHERE url = 'https://www.vozdeamerica.com/a/periodistas-guatemaltecos-denuncian-que-son-catalogados-como-amenazas-a-la-seguridad-nacional-/7322504.html';
UPDATE fuentes SET
  autor = 'Larios, B.', publicada = '2026-04-12', medio = 'Agencia Guatemalteca de Noticias',
  titulo = 'Digecam activa protocolo para atención de usuarios por ciberataque'
WHERE url = 'https://agn.gt/digecam-activa-protocolo-para-atencion-de-usuarios-por-ciberataque/';
UPDATE fuentes SET
  autor = 'Lacán, R., Garrido, J. P. y Román, J.', publicada = '2026-04-10', medio = 'Prensa Libre',
  titulo = 'Ejército confirma extracción de datos tras vulneración del portal de la Digecam'
WHERE url = 'https://www.prensalibre.com/guatemala/justicia/ejercito-confirma-extraccion-de-datos-tras-vulneracion-del-portal-de-la-digecam-breaking/';
UPDATE fuentes SET
  autor = 'Cerón, J.', publicada = '2026-04-17', medio = 'Infobae',
  titulo = 'Guatemala: Ciberataque a Dirección de Control de Armas y Municiones afectó datos personales de 18 mil usuarios'
WHERE url = 'https://www.infobae.com/guatemala/2026/04/18/guatemala-ciberataque-a-direccion-de-control-de-armas-y-municiones-afecto-datos-personales-de-18-mil-usuarios/';
UPDATE fuentes SET
  autor = 'Burrión, G.', publicada = '2026-04-10', medio = 'Prensa Libre',
  titulo = 'Hackeo a Digecam: 10 puntos para entender qué datos pudieron robar y cómo afecta a los usuarios'
WHERE url = 'https://www.prensalibre.com/guatemala/comunitario/hackeo-a-digecam-10-puntos-para-entender-que-datos-pudieron-robar-y-como-afecta-a-los-usuarios/';
UPDATE fuentes SET
  autor = 'Loarca, H.', publicada = '2026-04-11', medio = 'La Hora',
  titulo = 'Entidades en Paraguay, España y Venezuela habían sido hackeadas por el mismo grupo que atentó en la Digecam'
WHERE url = 'https://lahora.gt/nacionales/hloarca/2026/04/11/entidades-en-paraguay-espana-y-venezuela-habian-sido-hackeadas-por-el-mismo-grupo-que-atento-en-la-digecam/';
UPDATE fuentes SET
  autor = 'Delgado Martorell, S.', publicada = '2026-04-25', medio = 'Escudo Digital',
  titulo = 'El Ejército de Guatemala apunta a Venezuela por el ciberataque a la Dirección de Control de Armas'
WHERE url = 'https://www.escudodigital.com/ciberseguridad/guatemala-ciberataque-venezuela-control-armas-digecam.html';
UPDATE fuentes SET
  autor = 'Jordan, K.', publicada = '2026-04-14', medio = 'La Hora',
  titulo = 'Digecam amplía horario para atención de usuarios afectados por hackeo de certificados de portación de armas'
WHERE url = 'https://lahora.gt/nacionales/kjordan/2026/04/14/digecam-amplia-horario-para-atencion-de-usuarios-afectados-por-hackeo-de-certificados-de-portacion-de-armas/';
UPDATE fuentes SET
  autor = 'Secretaría de Relaciones Exteriores', publicada = '2019-04-19', medio = 'Gobierno de México',
  titulo = 'Information regarding cyberattack on Consular Section of Mexican Embassy in Guatemala',
  traduccion = 'Información sobre el ciberataque a la Sección Consular de la Embajada de México en Guatemala',
  detalle = '(Comunicado 89) [Comunicado de prensa]'
WHERE url = 'https://www.gob.mx/sre/prensa/information-regarding-cyberattack-on-the-consular-section-of-the-mexican-embassy-in-guatemala';
UPDATE fuentes SET
  autor = 'Whittaker, Z.', publicada = '2019-04-19', medio = 'TechCrunch',
  titulo = 'Hacker dumps thousands of sensitive Mexican embassy documents online',
  traduccion = 'Un hacker publica en internet miles de documentos delicados de una embajada mexicana'
WHERE url = 'https://techcrunch.com/2019/04/19/mexican-embassy-hack/';
UPDATE fuentes SET
  autor = 'García, J.', publicada = '2019-04-20', medio = 'Emisoras Unidas',
  titulo = 'Embajada de México en Guatemala sufre ataque cibernetico'
WHERE url = 'https://emisorasunidas.com/2019/04/20/hacker-embajada-mexico-guatemala-sre/';
UPDATE fuentes SET
  autor = 'Clark, M.', publicada = '2021-04-06', medio = 'Acerca de Meta',
  titulo = 'Los hechos detrás de la noticia sobre los datos de Facebook'
WHERE url = 'https://about.fb.com/ltam/news/2021/04/los-hechos-sobre-la-noticia-de-los-datos-de-facebook/';
UPDATE fuentes SET
  autor = 'Cimpanu, C.', publicada = '2021-04-03', medio = 'The Record',
  titulo = 'Phone numbers for 533 million Facebook users leaked on hacking forum',
  traduccion = 'Publican en un foro de hackers los teléfonos de 533 millones de usuarios de Facebook'
WHERE url = 'https://therecord.media/phone-numbers-for-533-million-facebook-users-leaked-on-hacking-forum';
UPDATE fuentes SET
  autor = 'Bowman, E.', publicada = '2021-04-09', medio = 'NPR',
  titulo = 'After data breach exposes 530 million, Facebook says it will not notify users',
  traduccion = 'Tras una filtración que expuso a 530 millones, Facebook dice que no avisará a los usuarios'
WHERE url = 'https://www.npr.org/2021/04/09/986005820/after-data-breach-exposes-530-million-facebook-says-it-will-not-notify-users';
UPDATE fuentes SET
  autor = 'Data Protection Commission', publicada = '2022-11-28', medio = 'Data Protection Commission',
  titulo = 'Data Protection Commission announces decision in Facebook “data scraping” inquiry',
  traduccion = 'La Comisión de Protección de Datos anuncia su decisión sobre la extracción masiva de datos de Facebook',
  detalle = '[Comunicado de prensa]'
WHERE url = 'https://www.dataprotection.ie/en/news-media/press-releases/data-protection-commission-announces-decision-in-facebook-data-scraping-inquiry';
UPDATE fuentes SET
  autor = 'Burrión, G. y Domínguez, A.', publicada = '2026-09-03', medio = 'Prensa Libre',
  titulo = 'Hackers secuestran información del Incán, exigen dinero y afectan radioterapias de 194 pacientes con cáncer'
WHERE url = 'https://www.prensalibre.com/ciudades/guatemala-ciudades/hackers-secuestran-informacion-del-incan-exigen-dinero-y-afectan-radioterapias-de-194-pacientes-con-cancer/';
UPDATE fuentes SET
  autor = 'Emisoras Unidas', publicada = '2026-09-02', medio = 'Emisoras Unidas',
  titulo = 'Incidente de ciberseguridad afecta temporalmente servicios de la Liga contra el Cáncer'
WHERE url = 'https://emisorasunidas.com/nacional/2026/09/02/ciberseguridad-servicios-incan-liga-contra-el-cancer/';
UPDATE fuentes SET
  autor = 'Gramajo, J.', publicada = '2026-09-03', medio = 'Infobae',
  titulo = 'Ataque cibernético golpea al instituto contra el cáncer en Guatemala: 194 pacientes, datos clínicos encriptados y un enlace en la deep web para negociar'
WHERE url = 'https://www.infobae.com/guatemala/2026/09/04/ataque-cibernetico-golpea-al-instituto-contra-el-cancer-en-guatemala-194-pacientes-datos-clinicos-encriptados-y-un-enlace-en-la-deep-web-para-negociar/';
UPDATE fuentes SET
  autor = 'Guzmán, D. E.', publicada = '2026-09-01', medio = 'La Hora',
  titulo = 'Incan confirma incidente de ciberseguridad que afecta a pacientes de Radioterapia'
WHERE url = 'https://lahora.gt/nacionales/dguzman/2026/09/01/extraoficial-reportan-ataque-en-sistema-informatico-del-incan-que-afecta-a-pacientes-now/';
UPDATE fuentes SET
  autor = 'Jordan, K.', publicada = '2026-09-18', medio = 'La Hora',
  titulo = 'INCAN restablece sus servicios de radioterapia tras ciberataque'
WHERE url = 'https://lahora.gt/nacionales/kjordan/2026/09/18/incan-restablece-sus-servicios-de-radioterapia-tras-ciberataque-now/';
UPDATE fuentes SET
  autor = 'Whittaker, Z.', publicada = '2016-08-30', medio = 'ZDNET',
  titulo = 'An unsecured database leaves off-the-grid energy customers exposed',
  traduccion = 'Una base de datos sin protección deja expuestos a clientes de energía sin conexión a la red eléctrica'
WHERE url = 'https://www.zdnet.com/article/off-the-grid-thousands-exposed-after-database-leak/';
UPDATE fuentes SET
  autor = 'CNET', publicada = '2016-08-31', medio = 'Estrategia y Negocios',
  titulo = 'Startup en Guatemala dejó expuesta -por meses- la información de miles de clientes'
WHERE url = 'https://www.revistaeyn.com/lasclavesdeldia/startup-en-guatemala-dejo-expuesta-por-meses-la-informacion-de-miles-de-BLEN995576';
UPDATE fuentes SET
  autor = 'Pérez Marroquín, C.', publicada = '2026-04-27', medio = 'Prensa Libre',
  titulo = 'Hackeo simultáneo a la Usac y la URL habría expuesto nóminas, cuentas bancarias y fotografías de estudiantes'
WHERE url = 'https://www.prensalibre.com/guatemala/comunitario/hackeo-simultaneo-a-la-usac-y-la-url-expone-nominas-cuentas-bancarias-y-fotografias-de-estudiantes-breaking/';
UPDATE fuentes SET
  autor = 'Antonio Ramón, S.', publicada = '2026-05-08', medio = 'Prensa Comunitaria',
  titulo = 'Ciberataques a entidades públicas comenzaron en 2025 y exponen datos de la población en Guatemala'
WHERE url = 'https://prensacomunitaria.org/2026/05/ciberataques-a-entidades-publicas-comenzaron-en-2025-y-exponen-datos-de-la-poblacion-en-guatemala/';
UPDATE fuentes SET
  autor = 'Pérez Marroquín, C. y Ola, A. L.', publicada = '2026-04-13', medio = 'Prensa Libre',
  titulo = 'Ataque informático afecta al Laboratorio Nacional de Salud y activa protocolos de seguridad'
WHERE url = 'https://www.prensalibre.com/guatemala/comunitario/ataque-informatico-afecta-al-laboratorio-nacional-de-salud-y-activa-protocolos-de-seguridad-breaking/';
UPDATE fuentes SET
  autor = 'Jordan, K.', publicada = '2026-04-14', medio = 'La Hora',
  titulo = 'Salud confirma ataque cibernético en Laboratorio Nacional, pero asegura que fue contenido sin que datos sensibles fueran robados'
WHERE url = 'https://lahora.gt/nacionales/kjordan/2026/04/14/salud-confirma-ataque-cibernetico-en-laboratorio-nacional-pero-asegura-que-fue-contenido-sin-que-datos-sensibles-fuera-robados/';
UPDATE fuentes SET
  autor = 'Coromac, D.', publicada = '2024-08-30', medio = 'Agencia Guatemalteca de Noticias',
  titulo = 'Mineduc denuncia ciberataque a sus sistemas informáticos'
WHERE url = 'https://agn.gt/mineduc-denuncia-ciberataque-a-sus-sistemas-informaticos/';
UPDATE fuentes SET
  autor = 'Alvarez, N.', publicada = '2024-08-30', medio = 'Emisoras Unidas',
  titulo = 'Ministerio de Educación denuncia ataque cibernético a sus sistemas'
WHERE url = 'https://emisorasunidas.com/2024/08/30/ministerio-educacion-ataque-cibernetico-agosto-2024/';
UPDATE fuentes SET
  autor = 'Najarro, F.', publicada = '2022-10-06', medio = 'La Hora',
  titulo = 'Tras guardar silencio, Minex confirma ataque de hackers'
WHERE url = 'https://lahora.gt/nacionales/fatima/2022/10/06/tras-guardar-silencio-minex-confirma-ataque-de-hackers/';
UPDATE fuentes SET
  autor = 'Gándara, N.', publicada = '2022-10-07', medio = 'Bloomberg Línea',
  titulo = 'Ciberataque al Minex deja como resultado filtración de datos sensibles'
WHERE url = 'https://www.bloomberglinea.com/2022/10/07/ciberataque-al-minex-deja-como-resultado-filtracion-de-datos-sensibles/';
UPDATE fuentes SET
  autor = 'Gándara, N.', publicada = '2022-10-11', medio = 'Bloomberg Línea',
  titulo = 'Ciberataque al Minex en Guatemala: hacen públicos apostillados de dos años'
WHERE url = 'https://www.bloomberglinea.com/2022/10/11/ciberataque-al-minex-en-guatemala-hacen-publicos-apostillados-de-dos-anos/';
UPDATE fuentes SET
  autor = 'Greig, J.', publicada = '2022-11-30', medio = 'The Record',
  titulo = 'Guatemala’s Foreign Ministry investigating ransomware attack',
  traduccion = 'La Cancillería de Guatemala investiga un ataque de ransomware'
WHERE url = 'https://therecord.media/guatemalas-foreign-ministry-investigating-ransomware-attack';
UPDATE fuentes SET
  autor = 'Arellano, P.', publicada = '2025-04-29', medio = 'Prensa Libre',
  titulo = 'Sistema informático del Minex habría sido hackeado por grupos de espionaje de China, informa embajada de EE. UU.'
WHERE url = 'https://www.prensalibre.com/guatemala/politica/sistema-informatico-del-minex-habria-sido-hackeado-por-grupos-de-espionaje-de-china-informa-embajada-de-ee-uu-breaking/';
UPDATE fuentes SET
  autor = 'Expediente Público', publicada = '2026-06-24', medio = 'Expediente Público',
  titulo = 'El hackeo ‘made in China’ del que Guatemala no quiere hablar'
WHERE url = 'https://www.expedientepublico.org/el-hackeo-made-in-china-del-que-guatemala-no-quiere-hablar/';
UPDATE fuentes SET
  autor = 'Coromac, D.', publicada = '2025-04-29', medio = 'Agencia Guatemalteca de Noticias',
  titulo = 'Minex afirma que el ataque cibernético ocurrió en 2022'
WHERE url = 'https://agn.gt/minex-afirma-que-el-ataque-cibernetico-ocurrio-en-2022/';
UPDATE fuentes SET
  autor = 'Associated Press', publicada = '2025-04-30', medio = 'AP News',
  titulo = 'Gobierno de Guatemala dice que hackers chinos infiltraron sus sistemas informáticos de 2022 a 2025'
WHERE url = 'https://apnews.com/article/guatemala-china-eeuu-hackeo-gobierno-cancilleria-a15cf5c500ee1e1f2a090e27691eb76e';
UPDATE fuentes SET
  autor = 'Rodríguez, L.', publicada = '2023-12-08', medio = 'Agencia Guatemalteca de Noticias',
  titulo = 'Minfin restablece el SIAF y garantiza operaciones financieras'
WHERE url = 'https://agn.gt/minfin-restablece-el-siaf-y-garantiza-operaciones-financieras/';
UPDATE fuentes SET
  autor = 'Quino Tzoc, H.', publicada = '2023-11-29', medio = 'La Hora',
  titulo = 'Persiste ataque cibernético a estructura informática de Finanzas'
WHERE url = 'https://lahora.gt/nacionales/hquino/2023/11/29/persiste-ataque-cibernetico-a-estructura-informatica-de-finanzas/';
UPDATE fuentes SET
  autor = 'Alvarez, N.', publicada = '2023-12-08', medio = 'Emisoras Unidas',
  titulo = 'Finanzas presenta denuncias en el MP por ataques cibernéticos'
WHERE url = 'https://emisorasunidas.com/2023/12/08/ministerio-finanzas-denuncias-ataques-ciberneticos/';
UPDATE fuentes SET
  autor = 'Larios, B.', publicada = '2023-12-05', medio = 'Agencia Guatemalteca de Noticias',
  titulo = 'Unidades ejecutoras deben registrar adquisiciones al restablecerse Guatecompras'
WHERE url = 'https://agn.gt/ministro-de-finanzas-aclara-que-unidades-ejecutoras-deben-realizar-registro-de-adquisiciones-al-restablecerse-guatecompras/';
UPDATE fuentes SET
  autor = 'Morales, R.', publicada = '2026-04-27', medio = 'Agencia Guatemalteca de Noticias',
  titulo = 'Mintrab confirma mitigación de vulnerabilidad de sus sistemas informáticos'
WHERE url = 'https://agn.gt/mintrab-confirma-mitigacion-de-vulnerabilidad-de-sus-sistemas-informaticos/';
UPDATE fuentes SET
  autor = 'Galicia, S.', publicada = '2026-04-28', medio = 'Infobae',
  titulo = 'Un grupo de ciberdelincuentes pone a la venta datos robados del Ministerio de Trabajo de Guatemala'
WHERE url = 'https://www.infobae.com/guatemala/2026/04/28/un-grupo-de-ciberdelincuentes-pone-a-la-venta-datos-robados-del-ministerio-de-trabajo-de-guatemala/';
UPDATE fuentes SET
  autor = 'Paniagua, O.', publicada = '2026-04-26', medio = 'Emisoras Unidas',
  titulo = 'Mintrab investiga incidente en portal Tu Empleo tras alerta por posible filtración de datos'
WHERE url = 'https://emisorasunidas.com/nacional/2026/04/26/mintrab-investiga-incidente-en-portal-tu-empleo/';
UPDATE fuentes SET
  autor = 'García, Ó.', publicada = '2026-04-27', medio = 'Prensa Libre',
  titulo = 'Mintrab confirma ataque informático al portal Tu Empleo y afirma que restableció el sistema'
WHERE url = 'https://www.prensalibre.com/guatemala/comunitario/mintrab-confirma-ataque-informatico-al-portal-tu-empleo-y-afirma-que-restablecio-el-sistema-breaking/';
UPDATE fuentes SET
  autor = 'Assardo, L.', publicada = '2026-04-28', medio = 'Vector Crítico',
  titulo = 'Guatemala bajo asedio digital'
WHERE url = 'https://vectorcritico.com/guatemala-bajo-asedio-digital/';
UPDATE fuentes SET
  autor = 'Assardo, L.', publicada = '2026-04-27', medio = 'Vector Crítico',
  titulo = 'Continúa dominó de ataques cibernéticos'
WHERE url = 'https://vectorcritico.com/continua-domino-de-ataques-ciberneticos/';
UPDATE fuentes SET
  autor = 'Compañía Guatemalteca de Níquel y Compañía Procesadora de Níquel de Izabal', publicada = '2022-03-21', medio = 'Centro de Empresas y Derechos Humanos',
  titulo = 'Respuesta de Solway sobre el contenido de documentos filtrados'
WHERE url = 'https://www.business-humanrights.org/es/%C3%BAltimas-noticias/solways-response-on-the-content-of-leaked-documents/';
UPDATE fuentes SET
  autor = 'Peruchon, L.', publicada = '2022-03-06', medio = 'Forbidden Stories',
  titulo = 'In Guatemala, the devil’s metal is ravaging local environments',
  traduccion = 'En Guatemala, el metal del diablo arrasa el entorno local'
WHERE url = 'https://forbiddenstories.org/in-guatemala-the-devils-metal-is-ravaging-local-environments/';
UPDATE fuentes SET
  autor = 'Moskowitz, E., Saúl Rodriguez, L., Peruchon, L. y Pietri, J.', publicada = '2022-03-07', medio = 'OCCRP',
  titulo = 'Mining Secrets: Major nickel producer accused of polluting Guatemala’s largest lake',
  traduccion = 'Secretos mineros: un gran productor de níquel, acusado de contaminar el lago más grande de Guatemala'
WHERE url = 'https://www.occrp.org/en/investigations/mining-secrets-major-nickel-producer-accused-of-polluting-guatemalas-largest-lake';
UPDATE fuentes SET
  autor = 'Cuffe, S.', publicada = '2022-03-27', medio = 'The Intercept',
  titulo = 'The hidden story of a notorious Guatemalan nickel mine',
  traduccion = 'La historia oculta de una tristemente célebre mina de níquel guatemalteca'
WHERE url = 'https://theintercept.com/2022/03/27/solway-guatemala-nickel-mine/';
UPDATE fuentes SET
  autor = 'Emisoras Unidas', publicada = '2026-04-27', medio = 'Emisoras Unidas',
  titulo = 'Usac confirma ataque cibernético'
WHERE url = 'https://emisorasunidas.com/nacional/2026/04/27/usac-confirma-ataque-cibernetico/';
