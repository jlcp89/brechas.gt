-- Cuatro fichas más claras. Fuentes comprobadas el 23 de diciembre de 2026.

-- «La cuenta» podía ser la de Facebook. Quien revisó las muestras fue The Record.
UPDATE brechas SET datos = replace(datos, 'Según la cuenta, también nombre', 'Según las muestras que revisó The Record, también nombre')
WHERE empresa = 'facebook' AND fecha = '2021-04-03';

-- «Algunos de guatemaltecas» parecía hablar solo de mujeres.
UPDATE brechas SET datos = replace(
  datos,
  'La mayoría son de personas mexicanas, también de diplomáticos, y algunos de guatemaltecas.',
  'La mayoría son de personas mexicanas, diplomáticos incluidos, y algunos de personas guatemaltecas.'
)
WHERE empresa = 'embajadamexico' AND fecha = '2019-04-19';

-- «Da por hecho que pueden estar» se contradecía.
UPDATE brechas SET consejo = replace(consejo, 'da por hecho que tu nombre', 'ten en cuenta que tu nombre')
WHERE empresa = 'pronico' AND fecha = '2022-03-06';

UPDATE brechas SET hechos = replace(
  hechos, 'anunció que los sistemas funcionaban de nuevo.', 'anunció que los sistemas funcionaban de nuevo desde la noche del 6.'
)
WHERE empresa = 'minfin' AND fecha = '2023-11-27';

-- Hay un motivo por ficha y día: estas tres ya tenían el suyo.
UPDATE cambios SET motivo = motivo || ' Aclaramos que la lista de datos sale de las muestras que revisó The Record.'
WHERE empresa = 'facebook' AND fecha = '2021-04-03' AND dia = '2026-12-23';
UPDATE cambios SET motivo = motivo || ' El consejo ya no da por seguro que los datos estén en los archivos.'
WHERE empresa = 'pronico' AND fecha = '2022-03-06' AND dia = '2026-12-23';
UPDATE cambios SET motivo = motivo || ' Precisamos que los sistemas volvieron la noche del 6 de diciembre.'
WHERE empresa = 'minfin' AND fecha = '2023-11-27' AND dia = '2026-12-23';
INSERT INTO cambios (empresa, fecha, dia, motivo) VALUES
  ('embajadamexico', '2019-04-19', '2026-12-23', 'Aclaramos que hay documentos de personas guatemaltecas, no solo de mujeres.');
