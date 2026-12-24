-- Nada de lo que se recoge se publica hasta que una persona lo aprueba con `bun run revisar`.
-- Vacío: pendiente. «si»: se publica. «no»: no se publica.
ALTER TABLE hallazgos ADD COLUMN decision TEXT CHECK (decision IN ('si', 'no'));
-- El día de la decisión.
ALTER TABLE hallazgos ADD COLUMN decidido TEXT CHECK (decidido IS date(decidido));
