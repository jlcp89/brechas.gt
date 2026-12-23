-- Los 12 primeros casos. Cada dato se comprobó en las fuentes enlazadas el 23 de diciembre de 2026.
INSERT INTO empresas (id, nombre, sector, publica) VALUES
  ('cemaco', 'Cemaco', 'Comercio', NULL),
  ('incan', 'Instituto de Cancerología', 'Salud', NULL),
  ('cc', 'Corte de Constitucionalidad', 'Justicia', 'organismo'),
  ('landivar', 'Universidad Rafael Landívar', 'Educación', NULL),
  ('usac', 'Universidad de San Carlos', 'Educación', 'organismo'),
  ('mintrab', 'Ministerio de Trabajo', 'Gobierno', 'organismo'),
  ('lns', 'Laboratorio Nacional de Salud', 'Salud', 'organismo'),
  ('digecam', 'Digecam', 'Gobierno', 'organismo'),
  ('mineduc', 'Ministerio de Educación', 'Educación', 'organismo'),
  ('claro', 'Claro', 'Telecomunicaciones', NULL),
  ('minfin', 'Ministerio de Finanzas Públicas', 'Gobierno', 'organismo'),
  ('minex', 'Ministerio de Relaciones Exteriores', 'Gobierno', 'organismo');

-- Del más antiguo al más reciente: a igual fecha, las listas muestran primero el último que se añadió.
INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion) VALUES (
  'minex', '2022-10-05', 'Alto',
  'Copias de DPI y partidas de nacimiento',
  'Publican documentos del Minex tras un ataque',
  'El Ministerio de Relaciones Exteriores (Minex) admitió el 5 de octubre de 2022 una intrusión en sus sistemas. Los servicios de los consulados habían fallado el 19 y el 20 de septiembre. El grupo Onyx se atribuyó el ataque el 27 de septiembre y empezó a publicar archivos el 6 de octubre. En abril de 2025 la Embajada de Estados Unidos informó de que grupos de espionaje con sede en China habían entrado en todo el sistema del ministerio.',
  'Entre lo publicado hay copias de DPI y partidas de nacimiento, miles de apostillas de 2021 y 2022 con nombre y firma, y carpetas sobre asistencia a personas detenidas, repatriaciones y menores migrantes. El grupo decía tener 6 TB, una cifra sin comprobar.',
  'Hizo un análisis forense y dijo que los servicios ya funcionaban. Después reservó hasta 2029 la información del caso.',
  'Si hiciste un trámite en un consulado o una apostilla en esos años, revisa tu historial crediticio. Desconfía de quien cite ese trámite para pedirte dinero y no pagues a quien prometa borrar tus documentos.',
  '2026-12-23', NULL, 'dpi', NULL, NULL
), (
  'minfin', '2023-11-27', 'Medio',
  'Sin datos personales confirmados',
  'Un ataque detuvo Guatecompras y otros sistemas del Minfin',
  'La noche del 26 de noviembre de 2023 un ataque afectó a los sistemas con los que el Estado lleva sus cuentas y sus compras: SIAF, SICOIN, SIGES y Guatecompras. El Ministerio de Finanzas Públicas (Minfin) avisó al día siguiente en sus redes sociales y aisló la red. El 8 de diciembre anunció que los sistemas funcionaban de nuevo.',
  'Sin confirmar. El ministerio dijo que las bases de datos no se alteraron. No consta si alguien copió información de proveedores o de trabajadores del Estado.',
  'Presentó tres denuncias en el Ministerio Público, informó a la Procuraduría General de la Nación y pidió a la Contraloría General de Cuentas una auditoría especial.',
  'Si vendes al Estado, confirma en Guatecompras cualquier requisito o cambio de cuenta que te llegue por correo. Si no has cambiado tu contraseña desde entonces, hazlo.',
  '2026-12-23', '2027-06-23', '', '2023-11-26', NULL
), (
  'claro', '2024-02-02', 'Medio',
  'Sin datos personales confirmados',
  'Un programa de secuestro interrumpió servicios de Claro',
  'Claro detectó el 25 de enero de 2024 actividad anómala en sus sistemas. El 2 de febrero explicó que era un programa de secuestro en algunos equipos. Hubo fallas en Guatemala, El Salvador, Honduras, Nicaragua y Costa Rica. El ataque se atribuyó al grupo Trigona, algo que la empresa no ha confirmado.',
  'Sin confirmar. La nota de rescate que se difundió decía que habían robado datos. Claro no ha aclarado si es cierto.',
  'Aisló los equipos afectados, apagó otros sistemas por precaución y siguió operando con medios alternos mientras los restauraba.',
  'Desconfía de mensajes y llamadas que hablen de tu línea o de tu saldo y te pidan un código. Si te quedas sin señal sin motivo, llama a Claro desde otro teléfono.',
  '2026-12-23', '2027-06-23', '', NULL, '2024-01-25'
), (
  'mineduc', '2024-08-30', 'Medio',
  'Sin datos personales confirmados',
  'El Mineduc denunció un ataque a sus sistemas',
  'El Ministerio de Educación (Mineduc) informó el 30 de agosto de 2024 de un ataque a sus sistemas ocurrido la semana anterior. No precisó el día.',
  'Sin confirmar. El ministerio dijo que los datos sensibles de estudiantes y personal estaban resguardados y que todavía evaluaba los daños en sus aplicaciones.',
  'Presentó una denuncia y tomó medidas para mantener los programas de apoyo a las escuelas y el pago de salarios.',
  'Si trabajas en el ministerio o tienes hijos en una escuela pública, confirma en el centro educativo cualquier mensaje que te pida datos o dinero.',
  '2026-12-23', '2027-06-23', '', NULL, NULL
), (
  'digecam', '2026-04-10', 'Alto',
  'DPI, dirección y armas registradas',
  'Extraen datos de personas con armas registradas',
  'Con credenciales robadas y un programa automático, alguien extrajo datos del portal de la Dirección General de Control de Armas y Municiones (Digecam) durante unas 13 horas, desde las 3:00 del 7 de abril de 2026. El 9 de abril se negó el ataque y el 10 el Ejército lo confirmó. Primero habló de menos de 5 GB. Después, el director de la Digecam citó 30 GB y 18,000 usuarios.',
  'Nombre, número de documento, dirección, teléfono, correo y datos de cada arma: número de serie, calibre y tenencia. Las contraseñas estaban guardadas como un código derivado (hash), no como texto. El Ejército sostiene que la información era pública.',
  'Cambió todas las contraseñas y denunció el caso en el Ministerio Público. Anunció que contactaría a las personas afectadas para anular su licencia y darles otra sin costo.',
  'Quien tenga estos datos sabe quién guarda un arma y dónde vive: no confirmes nada por teléfono y revisa la seguridad de tu casa. Tramita la licencia nueva solo en las oficinas de la Digecam. Si usabas la misma contraseña en otra cuenta, cámbiala.',
  '2026-12-23', NULL, 'dpi,contacto,contrasena', '2026-04-07', '2026-04-09'
), (
  'lns', '2026-04-14', 'Medio',
  'Sin datos personales confirmados',
  'Un ataque cifró archivos internos del laboratorio',
  'El 9 de marzo de 2026 un programa de secuestro entró por el portal web del Laboratorio Nacional de Salud y cifró archivos internos. Los equipos de informática lo contuvieron al día siguiente. El Ministerio de Salud lo confirmó el 14 de abril, a preguntas de La Hora.',
  'Sin confirmar. El ministerio dice que solo se afectaron archivos internos, como formatos de formularios, y que no hay evidencia de acceso a datos de pacientes.',
  'Restauró los archivos con sus copias de respaldo entre finales de marzo y principios de abril, reforzó los controles de acceso y presentó una denuncia en el Ministerio Público.',
  'Por ahora no hace falta que hagas nada. Si recibes un resultado de laboratorio que no esperabas, no abras el archivo: llama tú al centro donde te hicieron la prueba.',
  '2026-12-23', '2027-01-22', '', '2026-03-09', NULL
), (
  'mintrab', '2026-04-26', 'Alto',
  'DPI, dirección, teléfono y hoja de vida',
  'Filtración en Tu Empleo, el portal de trabajo del Mintrab',
  'El ataque entró por una conexión antigua (API) del portal Tu Empleo, del Ministerio de Trabajo (Mintrab). La noche del 26 de abril de 2026 se confirmaron más de 2,000 registros extraídos, que se ofrecieron a la venta. Las alertas de seguridad hablaban de más de 200,000 registros y 40 GB.',
  'DPI, dirección, teléfono y hoja de vida de personas que buscaban trabajo. Según las alertas, también correo, estudios, experiencia laboral y salario.',
  'Sacó el portal de servicio, corrigió la falla y lo restableció el 27 de abril. Dijo que seguía revisando sus demás sistemas.',
  'Desconfía de ofertas de trabajo que pidan un pago, una foto de tu DPI o los datos de tu cuenta. Confirma la vacante llamando tú a la empresa y revisa tu historial crediticio.',
  '2026-12-23', NULL, 'dpi,contacto', '2026-04-26', NULL
), (
  'usac', '2026-04-27', 'Alto',
  'DPI, salario y datos bancarios',
  'Ataque al sistema financiero de la USAC',
  'La Universidad de San Carlos (USAC) confirmó el 27 de abril de 2026 un ataque ese mismo día a su Sistema Integrado de Información Financiera. Entró por el módulo de reportes, que es público. La firma de seguridad Vecert alertó de que se había publicado información de su personal de 2025 y 2026.',
  'Según la alerta, nombre, CUI (el número del DPI), nómina, montos de depósitos y datos bancarios. La universidad dice que las bases de datos no se alteraron y que la información de su personal está resguardada.',
  'Confirmó el ataque el mismo día y anunció que reforzaría sus sistemas.',
  'Si trabajas en la USAC, activa los avisos de movimientos de tu cuenta y revisa tu historial crediticio. Cuelga si te llama «tu banco» y cita tu salario: ese dato no prueba nada.',
  '2026-12-23', '2027-01-22', 'dpi,cuenta', '2026-04-27', NULL
), (
  'landivar', '2026-04-28', 'Medio',
  'Foto, nombre y fecha de nacimiento',
  'Publican 84,620 fotos de estudiantes y docentes',
  'El 27 de abril de 2026 se publicaron en un foro 84,620 fotografías de estudiantes y docentes de la Universidad Rafael Landívar, con datos personales. Al día siguiente la universidad reconoció un incidente limitado a páginas de servicios estudiantiles. A la misma persona se le atribuye el ataque a la Universidad de San Carlos.',
  'Según lo publicado, fotografía, nombre completo, número de carné universitario y fecha de nacimiento. La universidad dice que sus bases de datos centrales no se vieron comprometidas y que no hay evidencia de un acceso masivo a datos sensibles.',
  'Reforzó la seguridad de esas páginas e inició una auditoría técnica independiente.',
  'Con tu foto y tu nombre alguien puede crear un perfil falso. Búscate en las redes sociales y denuncia las cuentas que te suplanten. No uses tu fecha de nacimiento como contraseña ni como respuesta de seguridad.',
  '2026-12-23', NULL, '', NULL, NULL
), (
  'cc', '2026-08-11', 'Medio',
  'Sin datos personales confirmados',
  'Un ataque dejó sin sistemas a la Corte de Constitucionalidad',
  'El 10 de agosto de 2026, a las 5:30, la Corte de Constitucionalidad (CC) detectó un programa capaz de cifrar sus archivos. Se quedó sin servicios informáticos y suspendió el pleno de ese día. Quienes atacaron exigían dinero. La Corte informó del incidente el 11 de agosto y lo denunció al día siguiente.',
  'Sin confirmar. La Corte dijo que sus copias de respaldo estaban íntegras y no ha aclarado si alguien copió datos. Vector Crítico documentó que entre febrero y junio se vendieron accesos a sus sistemas, también al que notifica a los abogados, robados de computadoras infectadas que pueden no ser de la Corte.',
  'Contuvo el ataque y presentó una denuncia por destrucción de registros informáticos. El Ministerio Público informó de que la información se recuperó.',
  'Si usas su sistema de notificaciones, cambia la contraseña y no la repitas en otra cuenta. Comprueba en la página oficial cualquier mensaje que hable de tu expediente.',
  '2026-12-23', '2027-01-22', '', '2026-08-10', '2026-08-10'
), (
  'incan', '2026-09-01', 'Muy alto',
  'Planes e imágenes de radioterapia',
  'Un ataque detuvo la radioterapia del Incan',
  'El 31 de agosto de 2026 el Instituto de Cancerología (Incan), de la Liga Nacional contra el Cáncer, descubrió que un programa de secuestro había cifrado el sistema con el que planifica la radioterapia. Suspendió el tratamiento de unos 194 pacientes mientras reconstruía sus planes. Quienes atacaron dejaron instrucciones para negociar un pago.',
  'Quedaron cifrados los planes de tratamiento, las dosis y las imágenes de los pacientes. No se ha aclarado si además alguien copió esa información.',
  'Dijo que no pagó ni negoció y lo denunció en el Ministerio Público, el Ministerio de Gobernación y la PNC. Refirió a otros centros a los pacientes que no podían esperar y asumió la diferencia de costo. Los equipos que dan la radioterapia no se dañaron.',
  'Si te atiendes allí, confirma tus citas por los teléfonos de siempre y pregunta si copiaron tus datos. No pagues a quien diga tener tu expediente: guarda el mensaje y denúncialo.',
  '2026-12-23', '2027-01-22', 'salud', NULL, '2026-08-31'
), (
  'cemaco', '2026-11-18', 'Alto',
  'Correo, nombre, teléfono y algunos DPI',
  'Publican datos de clientes de la tienda en línea de Cemaco',
  'El 17 de noviembre de 2026 alguien publicó en un foro, gratis, una copia de la tabla de clientes de la tienda en línea de Cemaco. Al día siguiente la empresa dijo que investigaba un acceso no autorizado. El medio especializado Vector Crítico examinó el archivo y contó 1,235,151 registros, uno por correo electrónico. No se sabe quién lo extrajo ni cuándo.',
  'Según Vector Crítico, todos los registros llevan un correo, 792,863 un nombre y 754,743 un teléfono. Hay 30,221 números de documento, casi todos con los 13 dígitos del DPI. Menos del 5 % incluye el género o la fecha de nacimiento. No encontró contraseñas. Cemaco no ha detallado qué salió y afirma que no guarda datos de tarjetas ni de cuentas bancarias.',
  'Investiga lo ocurrido con especialistas y dijo que contactará a sus clientes si encuentra algo relevante para ellos.',
  'Desconfía de mensajes que usen tu nombre para ofrecerte un premio, un reembolso o un pedido de Cemaco. Escribe tú la dirección de la tienda. Si diste tu DPI al comprar, revisa tu historial crediticio.',
  '2026-12-23', '2027-01-22', 'dpi,contacto', NULL, NULL
);

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('cemaco', '2026-11-18', 1, 'Vector Crítico · Análisis del archivo publicado', 'https://vectorcritico.com/base-de-clientes-de-una-tienda-guatemalteca-en-linea-circula-en-un-foro-de-filtraciones/'),
  ('cemaco', '2026-11-18', 2, 'CRN Noticias · Comunicado de Cemaco', 'https://crnnoticias.com/cemaco-filtracion-datos-clientes-guatemala-2026/'),
  ('cemaco', '2026-11-18', 3, 'El Heraldo Guate · Respuesta de la empresa', 'https://www.elheraldoguate.com/2026/11/19/cemaco-prioriza-la-seguridad-y-confianza-de-sus-clientes/'),
  ('incan', '2026-09-01', 1, 'Prensa Libre · Conferencia de prensa del instituto', 'https://www.prensalibre.com/ciudades/guatemala-ciudades/hackers-secuestran-informacion-del-incan-exigen-dinero-y-afectan-radioterapias-de-194-pacientes-con-cancer/'),
  ('incan', '2026-09-01', 2, 'Emisoras Unidas · Comunicado y denuncias', 'https://emisorasunidas.com/nacional/2026/09/02/ciberseguridad-servicios-incan-liga-contra-el-cancer/'),
  ('incan', '2026-09-01', 3, 'Infobae · Qué datos quedaron cifrados', 'https://www.infobae.com/guatemala/2026/09/04/ataque-cibernetico-golpea-al-instituto-contra-el-cancer-en-guatemala-194-pacientes-datos-clinicos-encriptados-y-un-enlace-en-la-deep-web-para-negociar/'),
  ('incan', '2026-09-01', 4, 'La Hora · Primera noticia del ataque', 'https://lahora.gt/nacionales/dguzman/2026/09/01/extraoficial-reportan-ataque-en-sistema-informatico-del-incan-que-afecta-a-pacientes-now/'),
  ('cc', '2026-08-11', 1, 'Prensa Libre · Denuncia de la Corte', 'https://www.prensalibre.com/guatemala/justicia/presidenta-de-la-cc-denuncia-en-el-mp-ataque-informatico-que-vulnero-sistemas-de-la-institucion/'),
  ('cc', '2026-08-11', 2, 'Vector Crítico · Comunicado y accesos a la venta', 'https://vectorcritico.com/sobre-el-ataque-cibernetico-a-la-corte-de-constitucionalidad/'),
  ('landivar', '2026-04-28', 1, 'Prensa Libre · Datos publicados y comunicado', 'https://www.prensalibre.com/guatemala/comunitario/hackeo-simultaneo-a-la-usac-y-la-url-expone-nominas-cuentas-bancarias-y-fotografias-de-estudiantes-breaking/'),
  ('landivar', '2026-04-28', 2, 'Prensa Comunitaria · Ataques a entidades de Guatemala', 'https://prensacomunitaria.org/2026/05/ciberataques-a-entidades-publicas-comenzaron-en-2025-y-exponen-datos-de-la-poblacion-en-guatemala/'),
  ('usac', '2026-04-27', 1, 'Emisoras Unidas · Confirmación de la universidad', 'https://emisorasunidas.com/nacional/2026/04/27/usac-confirma-ataque-cibernetico/'),
  ('usac', '2026-04-27', 2, 'Prensa Libre · Alerta sobre los datos publicados', 'https://www.prensalibre.com/guatemala/comunitario/hackeo-simultaneo-a-la-usac-y-la-url-expone-nominas-cuentas-bancarias-y-fotografias-de-estudiantes-breaking/'),
  ('mintrab', '2026-04-26', 1, 'AGN · Respuesta del ministerio', 'https://agn.gt/mintrab-confirma-mitigacion-de-vulnerabilidad-de-sus-sistemas-informaticos/'),
  ('mintrab', '2026-04-26', 2, 'Infobae · Registros confirmados y a la venta', 'https://www.infobae.com/guatemala/2026/04/28/un-grupo-de-ciberdelincuentes-pone-a-la-venta-datos-robados-del-ministerio-de-trabajo-de-guatemala/'),
  ('mintrab', '2026-04-26', 3, 'Emisoras Unidas · Primera información', 'https://emisorasunidas.com/nacional/2026/04/26/mintrab-investiga-incidente-en-portal-tu-empleo/'),
  ('mintrab', '2026-04-26', 4, 'Prensa Libre · Confirmación y restablecimiento', 'https://www.prensalibre.com/guatemala/comunitario/mintrab-confirma-ataque-informatico-al-portal-tu-empleo-y-afirma-que-restablecio-el-sistema-breaking/'),
  ('lns', '2026-04-14', 1, 'La Hora · Confirmación del ministerio y del laboratorio', 'https://lahora.gt/nacionales/kjordan/2026/04/14/salud-confirma-ataque-cibernetico-en-laboratorio-nacional-pero-asegura-que-fue-contenido-sin-que-datos-sensibles-fuera-robados/'),
  ('digecam', '2026-04-10', 1, 'AGN · Protocolo para las personas afectadas', 'https://agn.gt/digecam-activa-protocolo-para-atencion-de-usuarios-por-ciberataque/'),
  ('digecam', '2026-04-10', 2, 'Prensa Libre · Confirmación del Ejército', 'https://www.prensalibre.com/guatemala/justicia/ejercito-confirma-extraccion-de-datos-tras-vulneracion-del-portal-de-la-digecam-breaking/'),
  ('digecam', '2026-04-10', 3, 'Infobae · Cifras del director de la Digecam', 'https://www.infobae.com/guatemala/2026/04/18/guatemala-ciberataque-a-direccion-de-control-de-armas-y-municiones-afecto-datos-personales-de-18-mil-usuarios/'),
  ('digecam', '2026-04-10', 4, 'La Hora · Qué datos salieron a la venta', 'https://lahora.gt/nacionales/dguzman/2026/04/10/que-ocurrio-en-digecam-hackeo-informacion-a-la-venta-en-el-mercado-negro-y-la-reaccion-del-ejercito/'),
  ('digecam', '2026-04-10', 5, 'Prensa Libre · Cómo afecta a los usuarios', 'https://www.prensalibre.com/guatemala/comunitario/hackeo-a-digecam-10-puntos-para-entender-que-datos-pudieron-robar-y-como-afecta-a-los-usuarios/'),
  ('mineduc', '2024-08-30', 1, 'AGN · Denuncia del ministerio', 'https://agn.gt/mineduc-denuncia-ciberataque-a-sus-sistemas-informaticos/'),
  ('mineduc', '2024-08-30', 2, 'Emisoras Unidas · Comunicado', 'https://emisorasunidas.com/2024/08/30/ministerio-educacion-ataque-cibernetico-agosto-2024/'),
  ('claro', '2024-02-02', 1, 'Bloomberg Línea · Comunicado de Claro', 'https://www.bloomberglinea.com/2024/02/03/claro-explica-las-razones-de-las-fallas-en-sus-servicios-en-centroamerica/'),
  ('claro', '2024-02-02', 2, 'Estrategia y Negocios · Atribución y nota de rescate', 'https://www.revistaeyn.com/empresasymanagement/que-se-sabe-del-incidente-de-ransomware-de-claro-en-centroamerica-BC17405334'),
  ('minfin', '2023-11-27', 1, 'AGN · Restablecimiento y auditoría', 'https://agn.gt/minfin-restablece-el-siaf-y-garantiza-operaciones-financieras/'),
  ('minfin', '2023-11-27', 2, 'La Hora · Primeros avisos y sistemas afectados', 'https://lahora.gt/nacionales/hquino/2023/11/29/persiste-ataque-cibernetico-a-estructura-informatica-de-finanzas/'),
  ('minfin', '2023-11-27', 3, 'Emisoras Unidas · Denuncias del ministerio', 'https://emisorasunidas.com/2023/12/08/ministerio-finanzas-denuncias-ataques-ciberneticos/'),
  ('minex', '2022-10-05', 1, 'La Hora · Comunicado del ministerio', 'https://lahora.gt/nacionales/fatima/2022/10/06/tras-guardar-silencio-minex-confirma-ataque-de-hackers/'),
  ('minex', '2022-10-05', 2, 'Bloomberg Línea · Primeros documentos publicados', 'https://www.bloomberglinea.com/2022/10/07/ciberataque-al-minex-deja-como-resultado-filtracion-de-datos-sensibles/'),
  ('minex', '2022-10-05', 3, 'Bloomberg Línea · Apostillas de 2021 y 2022', 'https://www.bloomberglinea.com/2022/10/11/ciberataque-al-minex-en-guatemala-hacen-publicos-apostillados-de-dos-anos/'),
  ('minex', '2022-10-05', 4, 'The Record · Investigación del ministerio (en inglés)', 'https://therecord.media/guatemalas-foreign-ministry-investigating-ransomware-attack'),
  ('minex', '2022-10-05', 5, 'Prensa Libre · Informe de la Embajada de Estados Unidos', 'https://www.prensalibre.com/guatemala/politica/sistema-informatico-del-minex-habria-sido-hackeado-por-grupos-de-espionaje-de-china-informa-embajada-de-ee-uu-breaking/'),
  ('minex', '2022-10-05', 6, 'Expediente Público · Información reservada hasta 2029', 'https://www.expedientepublico.org/el-hackeo-made-in-china-del-que-guatemala-no-quiere-hablar/');
