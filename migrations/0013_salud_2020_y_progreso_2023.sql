-- Dos casos anteriores a 2024. Fuentes comprobadas el 24 de diciembre de 2026.
INSERT INTO empresas (id, nombre, sector, publica, sigla) VALUES
  ('mspas', 'Ministerio de Salud', 'Salud', 'organismo', 'MSPAS'),
  ('progreso', 'Cementos Progreso', 'Industria', NULL, NULL);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion) VALUES (
  'mspas', '2020-03-17', 'Muy alto',
  'Personas en cuarentena, con dirección y teléfono',
  'Circula la lista de personas en cuarentena por covid-19',
  'La tarde del 17 de marzo de 2020, cuatro días después del primer caso de covid-19 en el país, circuló en redes sociales y grupos de mensajería un documento de unas 20 páginas con las personas que guardaban cuarentena en sus casas. Prensa Libre contó 506 nombres. Esa misma noche el Ministerio de Salud reconoció que se había publicado información personal y pidió disculpas. No consta quién la sacó ni cómo, y ninguna fuente habla de un ataque informático.',
  'Nombre, dirección, teléfono y lugar al que habían viajado. Estar en la lista indicaba además que la persona estaba bajo vigilancia sanitaria. No quería decir que estuviera enferma: el 18 de marzo solo había seis casos confirmados.',
  'Pidió disculpas, abrió una investigación interna y pidió a la población que no difundiera la lista. El 18 de marzo denunció el caso en el Ministerio Público, que lo asignó a la Fiscalía de Delitos Administrativos por posible abuso de autoridad y revelación de secretos. No hemos encontrado el resultado.',
  'Si estuviste en cuarentena en marzo de 2020, da por hecho que tu dirección y tu teléfono circularon junto a tu nombre. Desconfía de quien los cite para hablarte de tu salud, ofrecerte un trámite o pedirte dinero. Si aún conservas la lista, bórrala y no la reenvíes.',
  '2026-12-24', NULL, 'salud,contacto', '2020-03-17', NULL
), (
  'progreso', '2023-04-28', 'Medio',
  'Sin datos personales confirmados',
  'Un programa de secuestro interrumpió servicios de Progreso',
  'El 12 de abril de 2023 fallaron los servicios tecnológicos de Progreso, el grupo de Cementos Progreso. La empresa explicó en un comunicado que era un ataque con un programa de secuestro, obra de un grupo criminal internacional, y que afectó la atención a clientes, proveedores y trabajadores en Guatemala, Belice y El Salvador. El comunicado no lleva fecha: tomamos la de su archivo, el 28 de abril. El grupo BlackCat (ALPHV) se había atribuido el ataque el 21 de abril y retiró su anuncio el 27.',
  'Sin confirmar. La empresa dijo que investigaba qué información pudo quedar comprometida y no hemos encontrado el resultado. Según DataBreaches, el grupo mostró como prueba algunos documentos internos.',
  'Inició una investigación con especialistas de Guatemala y de otros países, y dijo que trabajaba para normalizar sus operaciones. No respondió a las consultas de DataBreaches.',
  'Si trabajabas en la empresa, le vendías o eras su cliente en 2023, confirma por teléfono cualquier cambio de cuenta bancaria o factura que te llegue por correo en su nombre. Si no has cambiado desde entonces la contraseña que usabas con ella, hazlo.',
  '2026-12-24', '2027-06-24', '', '2023-04-12', '2023-04-12'
);

INSERT INTO fuentes (empresa, fecha, orden, autor, publicada, titulo, traduccion, detalle, medio, url, aporta) VALUES
  ('mspas', '2020-03-17', 1, 'Oliva, W.', '2020-03-17',
   'Coronavirus: Salud informa sobre filtración de datos personales', NULL, NULL, 'Prensa Libre',
   'https://www.prensalibre.com/ahora/guatemala/comunitario/coronavirus-salud-informa-sobre-filtracion-de-datos-personales/',
   'Disculpa del ministerio'),
  ('mspas', '2020-03-17', 2, 'Coronado, E.', '2020-03-18',
   'Coronavirus: cuestionan a Ministerio de Salud por filtración de casos en cuarentena', NULL, NULL, 'Prensa Libre',
   'https://www.prensalibre.com/guatemala/comunitario/coronavirus-cuestionan-a-ministerio-de-salud-por-filtracion-de-casos-en-cuarentena/',
   'Contenido del documento y reacciones'),
  ('mspas', '2020-03-17', 3, 'Sanchez, G.', '2020-03-18',
   'Salud presentó denuncia por filtrar datos de personas en cuarentena', NULL, NULL, 'República',
   'https://republica.com/guatemala/2020-3-18-21-24-50-salud-presento-denuncia-por-filtrar-datos-de-personas-en-cuarentena',
   'Denuncia en el Ministerio Público'),
  ('mspas', '2020-03-17', 4, 'Publinews', '2020-03-18',
   'Salud investiga filtración de información de personas en cuarentena', NULL, NULL, 'Publinews',
   'https://www.publinews.gt/gt/noticias/2020/03/18/guatemala-salud-informacion-filtracion.html',
   'Comunicado del ministerio y casos confirmados ese día'),
  ('progreso', '2023-04-28', 1, 'Progreso', '2023-04',
   'To our clients, suppliers, and friends', 'A nuestros clientes, proveedores y amigos', '[Comunicado de prensa]', 'Progreso',
   'https://progreso.com/wp-content/uploads/2023/04/COMUNICADO.pdf',
   'Comunicado de la empresa'),
  ('progreso', '2023-04-28', 2, 'chum1ng0', '2023-05-01',
   'Bits ‘n Pieces (Trozos y Piezas)', 'Trozos y piezas', NULL, 'DataBreaches.Net',
   'https://databreaches.net/2023/05/01/bits-n-pieces-trozos-y-piezas-37/',
   'Anuncio del grupo y falta de respuesta');
