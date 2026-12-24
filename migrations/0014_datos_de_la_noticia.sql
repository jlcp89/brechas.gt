-- Los datos que una noticia, leída entera, dice que se llevaron de cada entidad que nombra. Los propone
-- `bun run revisar` y los aprueba una persona. Aparte de `hallazgos`, que se reescribe en cada lectura de su origen.
CREATE TABLE notas (
  url TEXT NOT NULL,
  entidad TEXT NOT NULL,
  -- Las clases, como «salud,contacto» (src/data/datos-casos.ts). Vacío: se leyó y no nombra ninguna. Sin fila: no se
  -- ha leído.
  datos TEXT NOT NULL,
  leida TEXT NOT NULL CHECK (leida IS date(leida)),
  PRIMARY KEY (url, entidad)
) STRICT;
