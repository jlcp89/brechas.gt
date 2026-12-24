-- Ataque a la terminal de contenedores de Puerto Quetzal. Fuentes comprobadas el 24 de diciembre de 2026.
INSERT INTO empresas (id, nombre, sector, publica, sigla) VALUES
  ('apmquetzal', 'APM Terminals Quetzal', 'Transporte', NULL, NULL);

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion) VALUES (
  'apmquetzal', '2022-11-07', 'Medio',
  'Sin datos personales confirmados',
  'Un programa de secuestro paralizó la terminal y se publicaron datos',
  'La noche del lunes 17 de octubre de 2022 empezaron a fallar los sistemas de APM Terminals Quetzal, la terminal de contenedores de Puerto Quetzal, en Escuintla. La terminal habló entonces de «problemas técnicos» y durante semanas registró la carga con un sistema alterno. El 7 de noviembre el grupo Hive se atribuyó el ataque y dijo que había cifrado los sistemas el 17 de octubre. Ese mes, APM Terminals confirmó el ataque al medio danés Version2 y dijo que sabía que el grupo había publicado datos de la terminal. Según la Empresa Portuaria Quetzal, la terminal también informó a las autoridades portuarias y a sus usuarios de que había sido víctima de un «ataque cibernético».',
  'Sin confirmar. APM Terminals dijo que investigaba qué datos se habían publicado y no hemos encontrado el resultado. Version2 revisó una parte y solo contó que, a primera vista, no había grandes cantidades de datos daneses. Ninguna fuente dice si había información de trabajadores, pilotos o clientes.',
  'Al principio cerró la terminal, que reanudó operaciones la noche del 18 de octubre con un plan de contingencia. En noviembre dijo que era un ataque aislado, que no había afectado su negocio en Dinamarca, y que seguía investigando qué datos se habían publicado.',
  'Si en 2022 trabajabas en la terminal, retirabas o entregabas carga allí o eras su cliente, confirma por teléfono cualquier factura o cambio de cuenta bancaria que te llegue por correo en su nombre. Si no has cambiado desde entonces la contraseña que usabas con ella, hazlo.',
  '2026-12-24', '2027-06-24', '', '2022-10-17', '2022-10-17'
);

INSERT INTO fuentes (empresa, fecha, orden, autor, publicada, titulo, traduccion, detalle, medio, url, aporta) VALUES
  ('apmquetzal', '2022-11-07', 1, 'Maritime Danmark', '2022-11-16',
   'Maersk-selskab ramt af ransomware-angreb', 'Una empresa de Maersk, afectada por un ataque de ransomware', NULL, 'Maritime Danmark',
   'https://www.maritimedanmark.dk/maersk-selskab-ramt-af-ransomware-angreb',
   'Confirmación de la empresa y datos publicados, según Version2'),
  ('apmquetzal', '2022-11-07', 2, 'The Cyber Express', '2022-11-09',
   'Hive Ransomware Hits Maersk’s Guatemala Terminal', 'El ransomware Hive ataca la terminal de Maersk en Guatemala', NULL, 'The Cyber Express',
   'https://thecyberexpress.com/hive-ransomware-hits-maersks-guatemala-terminal/',
   'Anuncio del grupo, con sus fechas'),
  ('apmquetzal', '2022-11-07', 3, 'Estrategia y Negocios', '2023-01-12',
   'Guatemala: Continúa el retraso en la carga y descarga de mercancías de puerto', NULL, NULL, 'Estrategia y Negocios',
   'https://www.revistaeyn.com/centroamericaymundo/guatemala-continua-el-retraso-en-la-carga-y-descarga-de-mercancias-de-puerto-DF11725457',
   'Versión de la Empresa Portuaria Quetzal'),
  ('apmquetzal', '2022-11-07', 4, 'Gamarro, U.', '2022-10-26',
   'Desde hace 10 días, esta terminal portuaria registra el despacho de mercancías de manera manual', NULL, NULL, 'Prensa Libre',
   'https://www.prensalibre.com/economia/desde-hace-10-dias-esta-terminal-portuaria-registra-el-despacho-de-mercancias-de-manera-manual/',
   'Efectos en la terminal y su primera respuesta'),
  ('apmquetzal', '2022-11-07', 5, 'Arellano, P.', '2022-10-18',
   'Servicio aduanero confirma fallas en sistemas informáticos, pero garantiza operaciones de embarque y desembarque', NULL, NULL, 'Prensa Libre',
   'https://www.prensalibre.com/economia/servicio-aduanero-confirma-fallas-en-sistemas-informaticos-pero-garantiza-operaciones-de-embarque-y-desembarque/',
   'Inicio de las fallas');
