-- Lo que el sistema recoge solo, sin que nadie lo revise. DEVELOPMENT.md explica cómo funciona.

-- Lo que han publicado los grupos de atacantes o la prensa sobre un ataque. Aquí no se escribe a mano.
CREATE TABLE hallazgos (
  url TEXT PRIMARY KEY CHECK (url GLOB 'https://?*'),
  origen TEXT NOT NULL,
  dia TEXT NOT NULL CHECK (dia IS date(dia)),
  titulo TEXT NOT NULL CHECK (titulo <> ''),
  -- Quien firma la noticia.
  autor TEXT,
  -- El grupo que dice haber atacado y el dominio de la entidad que nombra. Las noticias no los tienen.
  grupo TEXT,
  dominio TEXT,
  -- Las entidades conocidas a las que se refiere, como «renap,sat», y con qué versión de las reglas se eligieron.
  entidades TEXT NOT NULL,
  reglas INTEGER NOT NULL,
  -- Última vez que se vio en su origen.
  visto TEXT NOT NULL
) STRICT;

-- Cuándo se leyó cada dirección.
CREATE TABLE lecturas (
  url TEXT PRIMARY KEY,
  leida TEXT,
  intento TEXT NOT NULL,
  -- Por qué falló el último intento. Vacío si salió bien.
  error TEXT
) STRICT;
