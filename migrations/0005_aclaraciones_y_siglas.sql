-- Dos fichas más claras y dos siglas que faltaban. Fuentes comprobadas el 23 de diciembre de 2026.

-- «Al mismo usuario» parecía la cuenta que dio la alerta, no quien publicó las fotos.
UPDATE brechas SET
  hechos = 'El 27 de abril de 2026 la cuenta Dark Web Informer alertó de que en un foro se habían publicado 84,620 fotografías de estudiantes y docentes de la Universidad Rafael Landívar, con datos personales. Al día siguiente la universidad reconoció un incidente limitado a páginas de servicios estudiantiles. Según la alerta, las publicó el mismo usuario del foro al que se señala por el ataque a la Universidad de San Carlos.'
WHERE empresa = 'landivar' AND fecha = '2026-04-27';

UPDATE brechas SET
  consejo = 'Si compraste en la tienda en línea de Cemaco, tu correo y tu teléfono pueden estar en el archivo. No conocemos una forma segura de comprobarlo. No lo busques en foros ni en páginas que prometan decírtelo: tiene datos de otras personas y esas páginas suelen ser engaños. Desconfía de mensajes que usen tu nombre para ofrecerte un premio, un reembolso o un pedido de Cemaco. Escribe tú la dirección de la tienda. Si diste tu DPI al comprar, revisa tu historial crediticio.'
WHERE empresa = 'cemaco' AND fecha = '2026-11-18';

INSERT INTO cambios (empresa, fecha, dia, motivo) VALUES
  ('landivar', '2026-04-27', '2026-12-23', 'Aclaramos que el ataque a la Universidad de San Carlos se atribuye al usuario del foro que publicó las fotos, no a la cuenta que dio la alerta.'),
  ('cemaco', '2026-11-18', '2026-12-23', 'Añadimos al consejo que no conviene buscar el archivo publicado.');

UPDATE empresas SET sigla = 'URL' WHERE id = 'landivar';
UPDATE empresas SET sigla = 'Mindef' WHERE id = 'defensa';
