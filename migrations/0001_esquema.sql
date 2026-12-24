-- Entidades, brechas y fuentes. DEVELOPMENT.md explica cada columna y cómo añadir un caso.
CREATE TABLE empresas (
  id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9]*'),
  nombre TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL,
  publica TEXT CHECK (publica IN ('empresa', 'organismo')),
  participacion_publica TEXT CHECK (participacion_publica <> ''),
  privacidad TEXT
) STRICT;

CREATE TABLE brechas (
  empresa TEXT NOT NULL REFERENCES empresas (id),
  fecha TEXT NOT NULL CHECK (fecha IS date(fecha)),
  riesgo TEXT NOT NULL CHECK (riesgo IN ('Muy alto', 'Alto', 'Medio', 'Bajo')),
  resumen TEXT NOT NULL,
  titulo TEXT NOT NULL,
  hechos TEXT NOT NULL,
  datos TEXT NOT NULL,
  respuesta TEXT NOT NULL,
  consejo TEXT NOT NULL,
  revision TEXT NOT NULL CHECK (revision IS date(revision) AND revision >= fecha),
  revisar TEXT CHECK (revisar IS NULL OR (revisar IS date(revisar) AND revisar > revision)),
  expuestos TEXT NOT NULL DEFAULT '',
  incidente TEXT CHECK (incidente IS NULL OR (incidente IS date(incidente) AND incidente <= fecha)),
  deteccion TEXT CHECK (deteccion IS NULL OR deteccion IS date(deteccion)),
  aviso TEXT CHECK (aviso IS NULL OR aviso IS date(aviso)),
  PRIMARY KEY (empresa, fecha)
) STRICT;
CREATE INDEX brechas_por_fecha ON brechas (fecha DESC, empresa);

CREATE TABLE fuentes (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  orden INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  url TEXT NOT NULL CHECK (url = '' OR url GLOB 'https://?*'),
  PRIMARY KEY (empresa, fecha, orden),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas (empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;
