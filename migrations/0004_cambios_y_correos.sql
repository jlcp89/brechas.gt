-- Fichas corregidas, historial de cambios, siglas y correos. Fuentes comprobadas el 23 de diciembre de 2026.

-- Qué cambió en una ficha ya publicada y por qué: un motivo por ficha y día.
CREATE TABLE cambios (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL CHECK (dia IS date(dia) AND dia >= fecha),
  motivo TEXT NOT NULL CHECK (motivo <> ''),
  PRIMARY KEY (empresa, fecha, dia),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas (empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;

-- Ninguna fuente atribuye a Vecert las cifras, y un medio encontró el portal caído tras el restablecimiento.
UPDATE brechas SET
  hechos = 'El 26 de abril de 2026 el Ministerio de Trabajo (Mintrab) dijo que investigaba un incidente en su portal Tu Empleo. Al día siguiente confirmó un ataque que entró por una conexión antigua (API), sin precisar si salieron datos. Reportes de ciberseguridad hablaban ya de más de 200,000 registros y unos 40 GB de documentos, y un grupo puso la base de datos a la venta.',
  respuesta = 'Sacó el portal de servicio y el 27 de abril dijo que había corregido la falla y lo había restablecido. El medio Vector Crítico publicó el 28 de abril que seguía fuera de servicio. El ministerio dijo que tomaba medidas para proteger los datos de sus demás servicios.',
  incidente = '2026-04-26'
WHERE empresa = 'mintrab' AND fecha = '2026-04-26';

-- Los 106 paquetes no son 106 países, y la multa europea es posterior a la ficha original.
UPDATE brechas SET
  hechos = 'El 3 de abril de 2021 se publicaron en un foro los teléfonos y perfiles de unos 533 millones de cuentas de Facebook, repartidos por país en 106 paquetes. La lista que los acompañaba atribuye 1,645,068 a Guatemala. The Record revisó muestras y encontró números que sus dueños no habían hecho públicos. Facebook confirmó la filtración y explicó que los datos se recopilaron antes de septiembre de 2019 con la función que busca amigos a partir de la agenda, sin entrar en sus sistemas.',
  respuesta = 'Dijo que corrigió la falla en agosto de 2019. No tenía previsto avisar a cada persona afectada: explicó que no sabía con certeza quiénes eran y que ellas no podían hacer nada por su cuenta para corregirlo. En noviembre de 2022 la autoridad irlandesa de protección de datos multó a su filial en Irlanda con 265 millones de euros: concluyó que no protegió los datos desde el diseño.'
WHERE empresa = 'facebook' AND fecha = '2021-04-03';
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('facebook', '2021-04-03', 4, 'Comisión de Protección de Datos de Irlanda · Multa a Meta (en inglés)', 'https://www.dataprotection.ie/en/news-media/press-releases/data-protection-commission-announces-decision-in-facebook-data-scraping-inquiry');

-- Las fuentes describen con más detalle a quién afectan los archivos y qué respondió la empresa.
UPDATE brechas SET
  resumen = 'Correos internos y fotos de un periodista',
  datos = 'Correos y documentos internos. Los medios encontraron decenas de fotos e informes sobre un periodista local que cubría la mina, con datos de su familia, y fotos de otros periodistas que la visitaron en 2019. También hay documentos sobre líderes comunitarios de El Estor. No se ha aclarado qué datos hay de trabajadores o proveedores.',
  respuesta = 'Dijeron que lo publicado estaba adulterado. Sobre el seguimiento al periodista, Pronico respondió que esa información «no corresponde a la realidad». Solway informó del ataque al Centro Nacional de Ciberseguridad de Suiza y anunció una investigación interna sobre lo que revelaron los medios.',
  consejo = 'Si trabajaste para la mina, fuiste su proveedor o trataste con ella como periodista o líder comunitario, da por hecho que tu nombre y tus correos pueden estar entre los archivos. Cambia las contraseñas que enviaste por correo y desconfía de quien cite esos documentos para pedirte dinero o datos.'
WHERE empresa = 'pronico' AND fecha = '2022-03-06';

-- Ninguna fuente dice qué día lo detectó la Digecam. El 9 de abril el ministerio negó el hackeo, no la extracción.
UPDATE brechas SET
  hechos = 'El ataque al portal de la Dirección General de Control de Armas y Municiones (Digecam) empezó a las 3:00 del 7 de abril de 2026 y duró unas 13 horas. Primero saturó el sistema. Después, con credenciales robadas y un programa automático, extrajo datos. El 9 de abril el Ministerio de la Defensa dijo que no había evidencia de un hackeo, y el 10 confirmó el ataque y la extracción de datos. El director de la Digecam calculó 18,000 personas afectadas. Sobre el volumen hay dos cifras oficiales: menos de 5 GB y 30 GB.',
  consejo = 'Con estos datos alguien puede saber quién tiene un arma: revisa la seguridad de tu casa. La Digecam avisa por teléfono, por correo y en su portal, donde en abril se podía comprobar si tus datos estaban entre los afectados. Reponer la licencia no cuesta. Si te llaman o te escriben, no des datos ni pagues, y comprueba el número o el remitente en sus canales oficiales antes de ir. Si usabas la misma contraseña en otra cuenta, cámbiala.',
  deteccion = NULL
WHERE empresa = 'digecam' AND fecha = '2026-04-10';
UPDATE fuentes SET titulo = 'Escudo Digital · Qué incluía la información y cómo avisa'
WHERE empresa = 'digecam' AND fecha = '2026-04-10' AND orden = 6;

-- Faltaba el segundo ataque, el que dañó Guatecompras.
UPDATE brechas SET
  hechos = 'La noche del 26 de noviembre de 2023 un ataque afectó al SIAF, los sistemas con los que el Estado lleva sus cuentas y sus compras, como SICOIN, SIGES y Guatecompras. El Ministerio de Finanzas Públicas (Minfin) los desconectó por seguridad y avisó al día siguiente en sus redes sociales. El 29 de noviembre hubo un segundo ataque que, según el ministro, dañó el sistema de Guatecompras. El 8 de diciembre el ministerio anunció que los sistemas funcionaban de nuevo.',
  datos = 'Sin confirmar. El 5 de diciembre el ministro dijo que trabajaban en recuperar la información de Guatecompras y que había copias de seguridad. El 8 de diciembre el ministerio aseguró que las bases de datos no se alteraron. No consta si alguien copió información de proveedores o de trabajadores del Estado.'
WHERE empresa = 'minfin' AND fecha = '2023-11-27';
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('minfin', '2023-11-27', 4, 'AGN · El segundo ataque', 'https://agn.gt/ministro-de-finanzas-aclara-que-unidades-ejecutoras-deben-realizar-registro-de-adquisiciones-al-restablecerse-guatecompras/');

UPDATE brechas SET
  consejo = 'La alerta habla de datos del personal de la universidad, sin confirmar; no menciona a estudiantes. Si trabajas en la USAC, activa los avisos de movimientos de tu cuenta y revisa tu historial crediticio. Cuelga si te llama «tu banco» y cita tu salario: ese dato no prueba nada.'
WHERE empresa = 'usac' AND fecha = '2026-04-27';

INSERT INTO cambios (empresa, fecha, dia, motivo) VALUES
  ('mintrab', '2026-04-26', '2026-12-23', 'Subimos el riesgo de medio a alto y añadimos los datos expuestos, porque un medio especializado examinó la muestra publicada. Quitamos una alerta que atribuíamos a la firma Vecert sin respaldo en las fuentes. Añadimos que un medio encontró el portal caído después de que el ministerio lo diera por restablecido.'),
  ('minex', '2022-10-05', '2026-12-23', 'Añadimos que el acceso a los datos del ministerio duró hasta febrero de 2025, como admitió ese año, y ampliamos el consejo a quienes hicieron trámites hasta entonces.'),
  ('facebook', '2021-04-03', '2026-12-23', 'Corregimos el reparto por países y el motivo que dio Facebook para no avisar a cada persona. Añadimos la multa de la autoridad irlandesa.'),
  ('pronico', '2022-03-06', '2026-12-23', 'Añadimos qué muestran los archivos sobre periodistas y líderes comunitarios y qué respondió la empresa sobre el seguimiento.'),
  ('digecam', '2026-04-10', '2026-12-23', 'Aclaramos qué negó el ministerio el 9 de abril y qué confirmó el 10. Quitamos el día en que se detectó, porque ninguna fuente lo da. Añadimos que la Digecam también avisa por correo y en su portal.'),
  ('minfin', '2023-11-27', '2026-12-23', 'Añadimos el segundo ataque, del 29 de noviembre, y lo que dijo el ministro sobre la recuperación de Guatecompras.'),
  ('usac', '2026-04-27', '2026-12-23', 'Aclaramos en el consejo que la alerta habla del personal de la universidad y no menciona a estudiantes.');

-- Siglas con las que se conoce y se busca a cada entidad.
ALTER TABLE empresas ADD COLUMN sigla TEXT CHECK (sigla <> '');
UPDATE empresas SET sigla = 'CC' WHERE id = 'cc';
UPDATE empresas SET sigla = 'Incan' WHERE id = 'incan';
UPDATE empresas SET sigla = 'LNS' WHERE id = 'lns';
UPDATE empresas SET sigla = 'Mineduc' WHERE id = 'mineduc';
UPDATE empresas SET sigla = 'Minex' WHERE id = 'minex';
UPDATE empresas SET sigla = 'Minfin' WHERE id = 'minfin';
UPDATE empresas SET sigla = 'Mintrab' WHERE id = 'mintrab';
UPDATE empresas SET sigla = 'USAC' WHERE id = 'usac';

-- Correos que cada entidad publica en su página, vistos allí el 23 de diciembre de 2026.
-- cemaco.com (atención al cliente, en su página de privacidad)
UPDATE empresas SET privacidad = 'tusamigos@cemaco.com' WHERE id = 'cemaco';
-- digecam.mil.gt/contacto
UPDATE empresas SET privacidad = 'correodigecam@digecam.mil.gt' WHERE id = 'digecam';
-- ligacancerguate.org (política de privacidad, apartado 9)
UPDATE empresas SET privacidad = 'consultas@ligacancerguate.org' WHERE id = 'incan';
-- mineduc.gob.gt (solicitud de información pública)
UPDATE empresas SET privacidad = 'infopublica@mineduc.gob.gt' WHERE id = 'mineduc';
-- minex.gob.gt/contacto
UPDATE empresas SET privacidad = 'uip@minex.gob.gt' WHERE id = 'minex';
-- laip.minfin.gob.gt (Unidad de Acceso a la Información Pública)
UPDATE empresas SET privacidad = 'cau@minfin.gob.gt' WHERE id = 'minfin';
-- uip.mintrabajo.gob.gt
UPDATE empresas SET privacidad = 'uip@mintrabajo.gob.gt' WHERE id = 'mintrab';
-- cip.usac.edu.gt/contactenos
UPDATE empresas SET privacidad = 'solicitudescip@usac.edu.gt' WHERE id = 'usac';
