-- Las clases de datos que un grupo dice tener, como «salud,contacto» (src/data/datos-casos.ts). Vacío si no las
-- detalla. En las noticias no hay valor: se leen del titular al mostrarlas.
ALTER TABLE hallazgos ADD COLUMN datos TEXT;
