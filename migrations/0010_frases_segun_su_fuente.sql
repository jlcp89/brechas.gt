-- Frases que decían algo más de lo que dice su fuente. Comparadas una por una el 23 de diciembre de 2026.

-- Las fechas de enero de 2026 no prueban de dónde salieron los datos: desmienten que el ataque fuera de 2023.
UPDATE brechas SET datos = replace(
  datos,
  'examinó la muestra publicada y concluyó que los datos se extrajeron del portal: tenía registros modificados en enero de 2026.',
  'examinó la muestra publicada y encontró registros modificados en enero de 2026, lo que contradice al presidente, que había situado el ataque en 2023.'
)
WHERE empresa = 'mintrab' AND fecha = '2026-04-26';

-- La cifra no es del director. Se dio en el Congreso, y otra fuente añade de cuántos usuarios.
UPDATE brechas SET
  hechos = replace(
    hechos,
    'El director de la Digecam calculó 18,000 personas afectadas.',
    'Según lo expuesto en el Congreso, afectó a unos 18,000 de los 125,000 usuarios activos del portal.'
  ),
  datos = replace(
    replace(datos, 'El periodista Luis Assardo describió una base', 'El periodista Luis Assardo describió en X una base'),
    'La firma Vecert añade números de identificación.',
    'Según el portal Vecert Analyzer, también habrían quedado expuestos números de identificación personal.'
  ),
  respuesta = replace(
    respuesta, 'Cambió todas las contraseñas y denunció', 'Restableció las contraseñas de todos los usuarios del portal y denunció'
  )
WHERE empresa = 'digecam' AND fecha = '2026-04-10';

-- Better Cyber no dijo que el grupo lo anunciara.
UPDATE brechas SET hechos = replace(
  hechos,
  'alertó de que el grupo Cyclops decía haber robado más de 5 GB al Ministerio de la Defensa.',
  'publicó que el grupo Cyclops habría hackeado al Ministerio de la Defensa y filtrado más de 5 GB de datos.'
)
WHERE empresa = 'defensa' AND fecha = '2023-07-05';

-- Hasta cuándo duró lo cuenta AP. El comunicado del ministerio no lo dice.
UPDATE brechas SET hechos = replace(
  replace(
    hechos,
    'habían fallado el 19 y el 20 de septiembre.',
    'habían fallado el 19 y el 20 de septiembre; el ministerio decía que estaba dando mantenimiento a su servidor central.'
  ),
  'se trataba de este mismo caso y admitió que el acceso a datos oficiales duró hasta febrero de 2025, sin precisar a cuáles.',
  'se trataba de este mismo caso. Según la agencia AP, la intrusión duró hasta febrero de 2025 y alcanzó datos oficiales, sin que se informara de cuáles.'
)
WHERE empresa = 'minex' AND fecha = '2022-10-05';
UPDATE fuentes SET aporta = 'Hasta cuándo duró la intrusión'
WHERE empresa = 'minex' AND url LIKE 'https://apnews.com/%';

UPDATE brechas SET hechos = replace(
  hechos, 'durante meses y no se sabe si alguien más la copió.', 'durante meses. No consta si alguien más la copió.'
)
WHERE empresa = 'kingo' AND fecha = '2016-08-30';

-- The Record encontró teléfonos que no eran públicos. Faltaba la versión de la empresa.
UPDATE brechas SET hechos = replace(
  hechos,
  'a partir de la agenda, sin entrar en sus sistemas.',
  'a partir de la agenda, sin entrar en sus sistemas. Según la empresa, ya estaban a la vista en los perfiles públicos.'
)
WHERE empresa = 'facebook' AND fecha = '2021-04-03';

UPDATE brechas SET respuesta = replace(
  respuesta,
  'Los equipos que dan la radioterapia no se dañaron.',
  'El ataque no alcanzó los equipos que dan la radioterapia.'
)
WHERE empresa = 'incan' AND fecha = '2026-09-01';

-- Dos frases tenían su fuente en «Ciberataques confirmados», pero no en la ficha.
INSERT INTO fuentes (empresa, fecha, orden, autor, publicada, titulo, medio, url, aporta)
SELECT 'digecam', '2026-04-10', max(orden) + 1, 'Mazariegos, X. y León, M.', '2026-04-10',
  'Digecam anuncia sustitución gratuita de licencias tras incidente informático', 'Diario de Centro América',
  'https://dca.gob.gt/noticias-guatemala-diario-centro-america/digecam-anuncia-sustitucion-gratuita-de-licencias-tras-incidente-informatico/',
  'Cambio de contraseñas'
FROM fuentes WHERE empresa = 'digecam' AND fecha = '2026-04-10';
INSERT INTO fuentes (empresa, fecha, orden, autor, publicada, titulo, medio, url, aporta)
SELECT 'minfin', '2023-11-27', max(orden) + 1, 'Contreras, V.', '2023-12-11',
  'Minfin restablece portales que fiscalizan el gasto', 'Diario de Centro América',
  'https://dca.gob.gt/noticias-guatemala-diario-centro-america/minfin-restablece-portales-que-fiscalizan-el-gasto-2/',
  'Cuándo volvieron los sistemas'
FROM fuentes WHERE empresa = 'minfin' AND fecha = '2023-11-27';

-- Hay un motivo por ficha y día: cinco ya tenían el suyo.
UPDATE cambios SET motivo = motivo || ' Corregimos qué demuestran, según ese medio, las fechas de enero de 2026: que el ataque no fue en 2023.'
WHERE empresa = 'mintrab' AND fecha = '2026-04-26' AND dia = '2026-12-23';
UPDATE cambios SET motivo = motivo || ' Corregimos de dónde sale la cifra de personas afectadas y añadimos la fuente sobre las contraseñas.'
WHERE empresa = 'digecam' AND fecha = '2026-04-10' AND dia = '2026-12-23';
UPDATE cambios SET motivo = motivo || ' Añadimos la fuente que da esa fecha.'
WHERE empresa = 'minfin' AND fecha = '2023-11-27' AND dia = '2026-12-23';
UPDATE cambios SET motivo = motivo || ' Añadimos que, según la empresa, los datos ya estaban en los perfiles públicos.'
WHERE empresa = 'facebook' AND fecha = '2021-04-03' AND dia = '2026-12-23';
UPDATE cambios SET motivo = 'Añadimos que, según la agencia AP, la intrusión duró hasta febrero de 2025, y ampliamos el consejo a quienes hicieron trámites hasta entonces. Antes decíamos que lo había admitido el ministerio. Añadimos también cómo explicó al principio las fallas.'
WHERE empresa = 'minex' AND fecha = '2022-10-05' AND dia = '2026-12-23';
INSERT INTO cambios (empresa, fecha, dia, motivo) VALUES
  ('defensa', '2023-07-05', '2026-12-23', 'Corregimos lo que publicó Better Cyber: que el grupo habría hackeado al ministerio, no que el grupo lo anunciara.'),
  ('kingo', '2016-08-30', '2026-12-23', 'Aclaramos que no consta si alguien más copió la base de datos. Antes decíamos que no se sabía.'),
  ('incan', '2026-09-01', '2026-12-23', 'Precisamos que el ataque no alcanzó los equipos que dan la radioterapia. Antes decíamos que no se dañaron.');
