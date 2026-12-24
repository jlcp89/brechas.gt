-- La fecha de una ficha es el día en que la brecha se reportó por primera vez, aunque la entidad la negara o la
-- confirmara después. Cinco llevaban la de la respuesta de la entidad. Las fuentes y los cambios siguen a la ficha.
UPDATE brechas SET fecha = '2026-11-17', revision = '2026-12-24' WHERE empresa = 'cemaco' AND fecha = '2026-11-18';
UPDATE brechas SET
  fecha = '2026-04-09',
  revision = '2026-12-24',
  hechos = replace(
    hechos,
    'El 9 de abril el Ministerio de la Defensa dijo que no había evidencia de un hackeo, y el 10 confirmó',
    'La mañana del 9 de abril circuló una alerta de que se habían extraído registros de armas. Ese día el Ministerio de la Defensa dijo que no había evidencia de un hackeo, y el 10 confirmó'
  )
WHERE empresa = 'digecam' AND fecha = '2026-04-10';
UPDATE brechas SET fecha = '2023-07-01', revision = '2026-12-24' WHERE empresa = 'defensa' AND fecha = '2023-07-05';
UPDATE brechas SET fecha = '2023-04-21', revision = '2026-12-24' WHERE empresa = 'progreso' AND fecha = '2023-04-28';
UPDATE brechas SET fecha = '2022-09-27', revision = '2026-12-24' WHERE empresa = 'minex' AND fecha = '2022-10-05';

INSERT INTO cambios (empresa, fecha, dia, motivo) VALUES
  ('cemaco', '2026-11-17', '2026-12-24',
   'La fecha pasa del 18 al 17 de noviembre, cuando se publicó el archivo y una alerta informó de ello: ahora contamos desde el primer reporte.'),
  ('digecam', '2026-04-09', '2026-12-24',
   'La fecha pasa del 10 al 9 de abril, cuando circuló la primera alerta, que ahora contamos en los hechos. Antes usábamos el día en que el ministerio lo confirmó.'),
  ('defensa', '2023-07-01', '2026-12-24',
   'La fecha pasa del 5 al 1 de julio, cuando lo publicó Better Cyber. Antes usábamos el día en que el Ejército lo negó.'),
  ('progreso', '2023-04-21', '2026-12-24',
   'La fecha pasa del 28 al 21 de abril, cuando el grupo BlackCat anunció el ataque. Antes usábamos la del comunicado de la empresa.'),
  ('minex', '2022-09-27', '2026-12-24',
   'La fecha pasa del 5 de octubre al 27 de septiembre, cuando el grupo Onyx anunció el ataque. Antes usábamos el día en que el ministerio lo admitió.');
