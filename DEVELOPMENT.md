# Desarrollo de brechas.gt

La web está hecha con Astro y se ejecuta en un Worker de Cloudflare. Las fichas se leen de una base de datos D1. Una tarea programada recoge sola los [casos no verificados](#casos-no-verificados). El formulario cifra el texto en el navegador y lo entrega al Worker.

## Puesta en marcha

Con Bun 1.5.0 y Node 26 (`cf` no funciona sobre Bun, y los scripts y Astro se ejecutan con Node), instala con `bun install`, crea la base de datos local con `bun run datos` y arranca con `bun run dev`. El desarrollo local usa almacenamiento simulado de Cloudflare y no requiere credenciales.

El registro completo está en `migrations/`. `scripts/registro.mjs` aplica esas migraciones en memoria, y de ahí salen las fichas estáticas, las tarjetas sociales, el sitemap y las comprobaciones. La base de datos solo hace falta para la portada, las listas y el MCP.

El nombre, la dirección y el titular de la web están en `src/data/sitio.ts`. Si cambias el dominio, cámbialo ahí y en los enlaces de `README.md` y `.github/SECURITY.md`.

Después de cada cambio:

```bash
bun run check                             # tipos, también los de .astro y los de los tests
bun run comprobar                         # lint, base de datos local, compilación y tests
bun run verificar                         # datos, títulos y fuentes
bun run preview                           # en otro terminal
bun run verificar http://localhost:4321   # todas las páginas
```

GitHub repite estas comprobaciones en cada propuesta de cambio y en cada envío a `dev` (`.github/workflows/comprobar.yml`).

Formatea el código con `bun fmt`. La configuración está en `bunfig.toml`. Bun no formatea ni analiza los archivos `.astro`: sus tipos se comprueban con `bun run check`.

Los tests de extremo a extremo de `e2e/` usan `bun test` y happy-dom en lugar de un navegador. Necesitan la base de datos local (`bun run datos`) y una compilación reciente. `bun run e2e` ejecuta `bun test --isolate`: sin aislarlos, las páginas compartirían el motor de búsqueda. Arrancan la vista previa de esa compilación, abren cada página con su HTML y sus scripts compilados y comprueban la búsqueda, los filtros, «Mis entidades», los botones de las fichas, los estándares y el envío cifrado de avisos. Solo `desarrollo.test.ts` arranca `bun run dev`, para comprobar que sus páginas también responden.

## Publicar

Guarda en `config.local.json` los identificadores de Cloudflare: la cuenta (`accountId`), la base de datos D1 (`baseDatos`), el espacio KV (`namespace`) y la zona del dominio (`zona`). Este archivo está excluido de Git. Con `zona`, el despliegue asocia el Worker al dominio de `src/data/sitio.ts`. Inicia sesión con `bunx cf auth login`.

```bash
bun run publicar                                      # comprueba, compila, despliega y publica los datos
bun run verificar https://brechasgt.d3sarrollo.dev    # media hora después
```

- `publicar` despliega antes de publicar los datos. Las fichas son páginas estáticas de la compilación y las listas leen la base de datos: así ninguna lista enlaza a una ficha que aún no existe.
- Si una migración añade una columna que el código nuevo necesita, aplícala antes con `bun run datos --remoto` y publica después: el código anterior no la usa y sigue funcionando.
- La primera vez, con la base de datos vacía, hazlo al revés: `bun run datos --remoto`, `bun run build:ci` y `bunx cf deploy --prebuilt --secrets-file <archivo>`, con una línea `TURNSTILE=…` en ese archivo, que no puede estar en el proyecto.
- `bunx cf deploy --prebuilt --dry-run` ensaya el despliegue sin subir nada.
- El Worker necesita el secreto `TURNSTILE`. Sin él, el formulario de avisos falla. El dominio también tiene que figurar en el widget de Turnstile.
- La web necesita HTTPS: sin él, el navegador no permite cifrar los avisos. Los dominios `.dev` lo exigen siempre. Con otro, como `.gt`, activa «Always Use HTTPS» en la zona.
- Una cuenta de Cloudflare que nunca ha usado Workers necesita antes un nombre de `workers.dev`. Sin él, el primer despliegue falla con el error 10063. Se crea al abrir «Workers & Pages» en el panel.
- Las URL de versiones y de `workers.dev` quedan desactivadas. `workersDevTemporal` en `config.local.json` mantiene el acceso provisional mientras se activa el dominio.
- Una instancia independiente necesita su propio dominio, su widget de Turnstile y su par de claves.

## Añadir un incidente

1. Comprueba que se cumplen las dos condiciones de `/criterios/`: ya es público, con una fuente que cualquiera puede abrir, y hay algo más que la palabra del atacante. Si la entidad lo niega y nadie aporta pruebas, no lo añadas. Lee cada fuente entera antes de citarla. No copies mensajes recibidos, datos de víctimas, identificadores de informantes ni enlaces a los datos filtrados.
2. Crea una migración en `migrations` con el número siguiente, como `0012_nombre.sql`. Toma como modelo `0002_primeros_casos.sql` y, para las fuentes, el ejemplo de [Citar una fuente](#citar-una-fuente). No modifiques una migración ya aplicada: corrige los datos con otra. Si dos propuestas traen el mismo número, renumera la última antes de fusionarla; `bun run verificar` lo comprueba.
3. Añade la entidad en `empresas` si falta. Usa su identificador si ya figura en el registro.
   - `id`: letras minúsculas y números, sin espacios. Forma la dirección de la ficha y no se cambia.
   - `nombre`: el más conocido. `src/data/nombres.ts` le pone el artículo en los textos («del Ministerio de Trabajo»).
   - `sigla`: cómo se la conoce, si no es por su nombre, como «USAC» o «Mintrab». Sale en el título de su página. Si no, `NULL`.
   - `sector`: uno de estos, si encaja: Banca, Comercio, Educación, Energía, Gobierno, Justicia, Minería, Salud, Tecnología, Telecomunicaciones.
   - `publica`: `organismo` si es el Estado o depende de él y `empresa` si es una sociedad con mayoría pública. Si no, `NULL`. Los sectores Gobierno y Justicia la llevan siempre. Si es de otro país, añade su ley en `leyExtranjera` (`src/data/pregunta.ts`): la guatemalteca no la obliga a responder. Si deja que cada persona descargue sus datos en línea, añade esa página en `descargas`, en el mismo archivo.
   - `participacion_publica`: qué parte del capital tiene el Estado si es menos de la mitad.
   - `privacidad`: el correo para datos personales o información pública que publica la entidad.
   - Ejecuta `bun run logos` para dibujar su monograma en `public/logos`. No usamos los logotipos de las entidades.
4. Añade la ficha en `brechas`. La combinación de entidad y fecha determina la dirección y debe ser única. Si es una novedad de un caso que ya está, no crees otra: [corrige su ficha](#corregir-una-ficha). A igual fecha, las listas muestran primero la última que se añadió.
   - `fecha`: el día en que la brecha se reportó por primera vez, por quien fuera: la entidad, la prensa, una alerta o quien atacó. No es el del incidente ni el de la confirmación. Tiene que constar en una de las fuentes.
   - `riesgo`: según los criterios de `/criterios/#riesgo`, resumidos en `src/components/AyudaRiesgo.astro`.
   - `resumen`: los datos afectados en pocas palabras, como «DPI, salario y datos bancarios». Si no se sabe, «Sin datos personales confirmados».
   - `titulo`: qué pasó, en una frase corta y sin punto.
   - `hechos`: el relato, con la fecha del incidente si se conoce. Distingue lo que dice la entidad, lo que dice quien atacó y lo que comprobó un tercero.
   - `datos`: qué pudo quedar expuesto. Distingue lo confirmado de lo posible, y registros de personas. Si nadie lo ha aclarado, empieza por «Sin confirmar.».
   - `respuesta`: qué hizo la entidad.
   - `consejo`: qué puede hacer una persona afectada, con acciones concretas.
   - `revision`: el día en que revisaste las fuentes.
   - `revisar`: el día en que hay que volver a mirarlo si no se ha aclarado si hubo datos personales afectados o cuáles, un mes después si es reciente. La ficha muestra «Alcance por confirmar» mientras tenga fecha. `bun run verificar` lista estos casos y avisa con ⚠ de los que ya toca revisar. No la uses si solo falta el número de personas afectadas.
   - `expuestos`: los datos con guía, separados por comas: `salud`, `dpi`, `tarjeta`, `cuenta`, `contrasena` y `contacto`. «Mis entidades» saca además del texto de `datos` el nombre, el teléfono, la dirección y otros detalles (`src/data/detalle.ts`). Si una ficha usa otra forma de decirlo, añádela ahí.
   - `incidente` y `deteccion`: el primer día del incidente y el día en que la entidad lo supo. Solo si una fuente da el día exacto. Si no, `NULL`.
   - `aviso`: el día en que se avisó a las personas afectadas, solo si es distinto de `fecha`.
5. Añade en `fuentes` al menos una con enlace, con los datos de [Citar una fuente](#citar-una-fuente). Pon primero el comunicado de la entidad si existe. Si el aviso solo llegó a cada persona, titúlalo `Aviso enviado a las personas afectadas`, pon a la entidad en `autor`, deja `url` vacía y acompáñalo de otra fuente que se pueda abrir: la copia web de un correo muestra a quien lo recibió.
6. Comprueba el resultado con `bun run verificar` y `bun run datos`, y publícalo como se explica en [Publicar](#publicar).

## Corregir una ficha

Corrígela con una migración nueva, que además:

- sube `revision` al día en que revisaste las fuentes;
- inserta una fila en `cambios` con ese mismo `dia` y, en `motivo`, qué cambió y por qué. La ficha la muestra en «Cambios en esta ficha».

Si cambias la fecha del caso, cambia también su dirección. Añade la anterior en `public/_redirects`, encima de `/brecha/:caso`, como `/brecha/<anterior>/ /brecha/<nueva>/ 301`.

`bun run verificar` falla si falta la fila o la dirección anterior.

## Citar una fuente

Las fuentes se muestran en formato APA (7.ª edición). `src/data/apa.ts` forma la referencia con estos datos:

```sql
INSERT INTO fuentes (empresa, fecha, orden, autor, publicada, titulo, medio, url, aporta) VALUES
  ('mintrab', '2026-04-26', 1, 'Morales, R.', '2026-04-27',
   'Mintrab confirma mitigación de vulnerabilidad de sus sistemas informáticos',
   'Agencia Guatemalteca de Noticias',
   'https://agn.gt/mintrab-confirma-mitigacion-de-vulnerabilidad-de-sus-sistemas-informaticos/',
   'Respuesta del ministerio');
```

- `autor`: quien firma, con las iniciales de sus nombres: `Cuevas, D. y Román, J.`. Si no firma una persona, la institución o el medio.
- `publicada`: el día que muestra la página, como `2026-08-12`. Si solo dice el mes o el año, `2022-10` o `2024`. Si no dice nada, `NULL`: la referencia pondrá «s.f.».
- `titulo`: exacto y en su idioma. Si es una publicación en X, las primeras 20 palabras como mucho.
- `traduccion`: el título en español, si está en inglés.
- `detalle`: el número y el formato, si no es una página normal: `(Decreto 57-2008) [Archivo PDF]`, `[Comunicado de prensa]` o `[Imagen adjunta] [Publicación]`.
- `medio`: el periódico, la revista o la web. Si es un periódico o una revista que no está en `periodicos` (`src/data/apa.ts`), añádelo: cambia lo que va en cursiva.
- `aporta`: qué sacamos de esa fuente, como «Respuesta del ministerio». Se muestra debajo de la referencia.

El día de «Recuperado el» es el de la última revisión: `revision` en las fichas y `revisionGuias`, `revisionAtaques` o `revisionEstandares` en las demás páginas. Cámbialo solo después de abrir los enlaces y comprobar que siguen diciendo lo mismo.

Los datos de las fuentes que no están en ninguna ficha van en `src/data/bibliografia.ts` y los de las leyes y los estándares, en `src/data/bibliografia-normas.ts`. Si falta alguno, la compilación se detiene.

## Guías y estándares

Los textos de `/guias/` están en `src/data/guias-textos.ts`. Si cambias un consejo, contrástalo con [su fuente](#citar-una-fuente) y actualiza `revisionGuias`.

Los textos de `/estandares/` y de «Qué te protege hoy en Guatemala» están en `src/data/estandares.ts`. Cada norma enlaza a su texto oficial. Al revisarlos, abre todos los enlaces y actualiza `revisionEstandares`. Dos cambian con facilidad: la suspensión provisional de la Ley Marco de Ciberseguridad (Decreto 26-2026) y la iniciativa 6464, de protección de datos personales.

## Ciberataques confirmados

`/ataques/` reúne los ataques a los sistemas del Estado, la salud y las telecomunicaciones que la propia entidad ha reconocido, aunque no expusieran datos personales. Los textos están en `src/data/ataques.ts`. Para añadir uno:

1. Comprueba que la entidad lo reconoce como un ataque. No basta la palabra de quien atacó ni una alerta de terceros. Si solo habla de un incidente, sin más, no va aquí.
2. Ponlo en `ataques` si hay una fuente oficial en línea: una web del Estado, la AGN, el Diario de Centro América o la cuenta oficial de la entidad. Si solo consta en la prensa, ponlo en `sinDocumento`.
3. Cuenta la versión de la entidad y nada que no esté en sus fuentes o en la ficha. Si ninguna fuente da el día, escribe solo el mes: `2022-09`.
4. Si hubo o pudo haber datos personales expuestos, añade también [su ficha](#añadir-un-incidente) y enlázala en `ficha`.
5. Añade los datos de [cada fuente](#citar-una-fuente), abre los enlaces y actualiza `revisionAtaques`. Las cuentas de X admitidas están en `e2e/ataques.test.ts`.

## Casos no verificados

`/no-verificadas/` se recoge sola, pero [nada se publica hasta que una persona lo aprueba](#aprobar-lo-recogido). Cada cinco minutos, la tarea programada de `cloudflare.config.ts` lee una dirección, guarda en D1 lo que habla de un ataque (tabla `hallazgos`) y anota cómo fue (tabla `lecturas`). Nadie escribe esos casos, y no los elige ningún modelo de IA. Estos archivos de `src/data` se reparten el trabajo:

- `origenes.ts`: qué direcciones se leen y cada cuánto.
- `lectores.ts`: convierte un canal RSS, un mapa del sitio o la lista de Ransomware.live en hallazgos. De los anuncios, deja fuera los que [no se ve que sean de Guatemala](#de-qué-país-es-un-anuncio).
- `instituciones.ts`: las entidades que se reconocen y los nombres que les da la prensa.
- `titulares.ts`: decide, por las palabras del titular, [a quién atacaron](#cómo-se-lee-un-titular), con `objeto.ts`, `sujeto.ts`, `reservas.ts`, `respuestas.ts` y `descartes.ts`.
- `cuerpo.ts` y `datos-nota.ts`: al revisar, leen la noticia entera y proponen [qué datos se llevaron](#de-dónde-salen-los-datos-afectados-y-el-riesgo).
- `datos-nombrados.ts`: saca del titular o del anuncio [qué datos se llevaron](#de-dónde-salen-los-datos-afectados-y-el-riesgo).
- `datos-casos.ts`: la tabla de esos datos, con el riesgo que da cada uno, su guía y cómo lo escriben la prensa y los grupos.
- `recoger.ts`: un turno de la tarea. Si un origen falla, lo anota, conserva lo que había y sigue con otro.
- `casos.ts`: agrupa los hallazgos por entidad y fecha, quita los ya comprobados y los que solo cuentan un desmentido, y escribe el título y la dirección de cada uno.
- `linea.ts`: une los casos con las verificadas en una sola lista, los filtra y los ordena, y pone los meses.
- `dichos.ts`: qué se cuenta en contra de un ataque cuando las fuentes no coinciden.
- `comprobados.ts`: los ataques confirmados, para no repetirlos.
- `no-verificadas.ts`: lee los aprobados para sus páginas, la portada y las listas.

Las verificadas y las no verificadas salen en una sola lista (`Listado.astro`), como una línea de tiempo por el día en que cada brecha se reportó por primera vez, con lo último antes. Se distinguen por el punto de la línea, la etiqueta con texto y el fondo, para que no dependa del color. Las pestañas «Todas», «Verificadas» y «No verificadas» son un filtro. De los casos sin verificar no se sabe el sector: al filtrar por sector o por entidades repetidas solo salen verificadas, y la lista lo dice. `e2e/linea.test.ts` comprueba todo esto. Si cambias las columnas de `Filas.astro`, cambia las de `FilaCaso.astro`.

Damos por filtrada la información que indica la publicación, siempre citada, hasta que quien confirme el caso diga cuál fue de verdad. `Proceso.astro` lo explica en tres pasos, y si la entidad lo niega se dice junto a los datos. Si la publicación no nombra ninguno, el caso queda «Sin detallar»: no se supone nada. Cada caso tiene su página en `/no-verificadas/<id>/`, que no se indexa. Si cambia de fecha, su dirección anterior lleva a la nueva; si pasa al registro, a la página de la entidad.

Para probarlo en local, ejecuta `bun run preview` y pide `http://localhost:4321/cdn-cgi/local/scheduled?format=json`. Cada petición es un turno y lee una fuente de verdad. En producción, esta consulta dice cuándo se leyó cada dirección y qué falló:

```bash
bunx cf d1 query <baseDatos> --sql="SELECT url, leida, error FROM lecturas ORDER BY intento DESC"
```

- **Cambiar las reglas o añadir una entidad.** Escribe en `e2e/titulares-ejemplos.ts` el titular que fallaba, cambia [las reglas](#cómo-se-lee-un-titular) o `instituciones.ts` y sube `versionReglas`: el recolector vuelve a clasificar lo que espera una decisión. Lo ya decidido no cambia. En `instituciones.ts`, cada entidad va en la lista de las públicas o en la de las privadas: la página lo dice, así que compruébalo.
- **Verificar un caso.** [Añade su ficha](#añadir-un-incidente) y saldrá solo de la lista. Se reconoce si la fecha de la ficha está a menos de 60 días de lo publicado. La prensa sigue contando un ataque durante meses: para sus noticias son 180.
- **Retirar un caso.** `bun run revisar --remoto --retirar <id>` lo quita. Si además no debe volver a proponerse nada de esa entidad en esas semanas, añádelo a `retirados` en `casos.ts`, con su fecha y el motivo, y publica.
- **Añadir un origen.** Pon en `cuerpo` la clase del elemento que lleva el texto de sus noticias: sin ella no se pueden leer ni aprobar. Solo sirven los que ofrecen un canal o un mapa del sitio y lo permiten en su `robots.txt` y en sus condiciones. Google Noticias, por ejemplo, no lo permite.
- **Añadir una noticia suelta.** Si quien la publica no tiene canal, pon la dirección del artículo en `urls` de un origen con `sueltas: true`, como DarknetSearch. El título y la fecha se leen de la página, y el caso espera una decisión como los demás.
- **Un origen que no responde.** Si lleva más de tres días así, la página lo dice y `bun run verificar <dirección>` avisa.
- **Ransomware.live** es gratuito para proyectos no comerciales. Pide un enlace en cada página que use sus datos y no consultarlo más de una vez cada 30 minutos. No permite volver a distribuirlos en un archivo, un canal o una API: por eso estos casos no están en las descargas, el RSS ni el MCP.
- **El plan gratuito** da diez milisegundos de procesador por turno. Por eso cada uno lee una sola dirección, guarda todas las filas con una consulta y no vuelve a clasificar más de cuarenta.

### Aprobar lo recogido

Cada fila de `hallazgos` tiene una `decision`: vacía si espera, `si` si se publica y `no` si no. El sitio solo lee las que dicen `si`. Desde Claude Code, en la carpeta de trabajo, `/revisar` enseña lo pendiente y guarda lo que decidas. Sin él:

```bash
bun run revisar --remoto                                    # lo que espera, con el código de cada caso
bun run revisar --remoto --aprobar sat-2026-05-01:3fa9c1    # o --rechazar
bun run revisar --remoto --publicados                       # lo que se ve en el sitio
bun run revisar --remoto --retirar sat-2026-05-01
bun run revisar --remoto --repasar                          # vuelve a leer también las noticias ya publicadas
# Otros datos que los propuestos. Hay que aprobar el caso en la misma orden:
bun run revisar --remoto --aprobar sat-2026-05-01:3fa9c1 --datos sat-2026-05-01:3fa9c1=dpi,contacto
```

- Se aprueban fuentes, no solo casos: otra noticia sobre un caso ya publicado también espera. Si una noticia nombra a dos entidades, la decisión vale para las dos.
- Una noticia que no se puede leer entera no se puede aprobar.
- El código cambia si cambian las fuentes pendientes o los datos que se proponen. Así no se aprueba nada que no se haya visto.
- Si el origen cambia el título, la fecha, la firma o los datos de algo aprobado, deja de verse y vuelve a esperar.
- Aprobar no es verificar: el caso sigue diciendo que nadie lo ha comprobado.
- Sin `--remoto` se usa la base local.

### De qué país es un anuncio

El país que da Ransomware.live no siempre es el de la entidad: de los 23 anuncios que daba por guatemaltecos en diciembre de 2026, seis eran de otros países, como Puerto Rico, Honduras o Bolivia. Por eso `lectores.ts` pide que lo diga algo más: un dominio `.gt`, que el nombre o el texto del anuncio mencionen a Guatemala, o que el dominio sea de una entidad de `instituciones.ts`. Los que acaban en el código de otro país quedan fuera siempre.

Alguno de aquí puede quedarse fuera: compara de vez en cuando la lista con [la de Ransomware.live](https://www.ransomware.live/map/GT). Si falta uno, mira en la web de la entidad dónde está y si es pública o privada, y añádela a `instituciones.ts` con su dominio.

A un grupo solo se le cree el dominio. Si dice «SAT» y da el dominio de otra, el caso no se mezcla con los de la SAT. Si no da ninguno, vale la entidad que se llame exactamente igual.

### Cómo se lee un titular

Lo que sale de aquí es lo que se propone para aprobar, así que un titular solo abre un caso si está escrito de una de las pocas formas que dicen sin duda a quién atacaron. Una palabra inesperada entre el ataque y el nombre basta para dejarlo fuera. Es mejor perder un caso que proponer acusar a quien no es.

1. `lexico.ts` cambia cada palabra por su clase, según la tabla de `clases.ts`: «Hackeo a la página de la SAT» es `hackeo a el pagina de el entidad`. Las que no conoce son `otra`.
2. `marcas.ts` cambia por una señal lo que habla de un ataque: `ataque`, `saqueo` (se llevaron datos), `ataques`, `atacan` o `atacado`. Si no hay ninguna, la noticia no se guarda.
3. `respuestas.ts` mira si el titular lo niega, dice que no causó daños, que no pasó de un intento o que no se llevaron datos. En «Renap niega hackeo; SAT confirma ataque», el desmentido es solo del Renap.
4. `descartes.ts` quita las estafas, los rumores, los otros países y los ataques antiguos.
5. `objeto.ts` busca a la entidad detrás del ataque («hackeo a la SAT») y `sujeto.ts`, delante («la SAT sufre un hackeo»). `piezas.ts` tiene los trozos de frase que comparten.
6. `reservas.ts` aparta lo que queda en el aire: preguntas, hipótesis, estadísticas, algo que lo desmiente detrás del nombre o alguien a quien no se le cree sin más.
7. `titulares.ts` lo junta. Devuelve `sat` si el titular cuenta el ataque y `(sat)` si lo niega, lo deja en el aire o lo recuerda de paso: ese se añade a las fuentes de un caso, pero no abre uno.

Las reglas se escriben con los nombres de las clases, como `patron('(robo|fuga) de datos')`. Para reconocer una palabra nueva, añádela a su clase en `clases.ts`. Para admitir una forma nueva, añade también a los ejemplos los titulares parecidos que no deben entrar.

### De dónde salen los datos afectados y el riesgo

La lista tiene las mismas columnas que la del registro, pero nadie comprueba lo que pone. Por eso solo dice lo que nombra la fuente y, ante la duda, «Sin detallar» y «Sin estimar».

- **En una noticia** se lee el texto entero al revisarla, en Node: el Worker no tiene tiempo para una página de 700 KB. Cada dato se enseña con la frase que lo nombra. `+` es una propuesta: la frase dice que se lo llevaron de esa entidad. `?` está en duda: se niega, se teme, se aconseja o es de otra. Lo que aprueba una persona se guarda en la tabla `notas`, solo con las claves de los datos y el día, y manda sobre el titular. No se puede añadir un dato que la noticia no nombre.
- **En el titular** se leen también, para proponerlos. La frase tiene que decir que se los llevaron («roban», «filtran», «habría expuesto»…) y de quién eran: «roban datos personales de la SAT». No cuenta lo que se niega, se teme o se aconseja, ni un servicio que se interrumpe.
- **En un anuncio** se leen al recogerlo, de la lista que da el grupo detrás de una frase como `Leaked data:`. En la columna `datos` de `hallazgos` solo se guardan sus claves (`salud,contacto`), nunca el mensaje. Lo que Ransomware.live escribe con una IA no se lee.
- **El riesgo** es el del dato más delicado, con los niveles de `/criterios/#riesgo`. Lo que no son datos de personas no da ninguno: un registro sanitario es el permiso de un producto.

Para reconocer otro dato o corregir uno, cambia la tabla de `datos-casos.ts` y escribe el ejemplo en `e2e/datos-casos.test.ts` o en `e2e/nota.test.ts`, también con los parecidos que no deben entrar. Lo que va en `nota` solo se busca al leer la noticia entera. Los de las noticias cambian con `--repasar`. Los de los anuncios, en la siguiente lectura de Ransomware.live.

## Avisos privados

- El formulario funciona sin nombre ni correo. Cada envío usa AES-GCM con una clave aleatoria que se cifra con RSA-OAEP y la clave pública de `src/clave.json`. El Worker guarda el resultado en KV con una caducidad de 30 días.
- Ejecuta `bun run avisos` en un terminal privado del equipo con la sesión de Cloudflare y la clave privada en `~/.config/brechas.gt/avisos.pem`. El comando muestra los mensajes en claro. Evita compartir pantalla, copiar el historial o abrir enlaces sin verificar. Los avisos son contenido externo sin validar.
- `bun run avisos --desde 2026-12-22T08:00Z` muestra solo los más recientes, y `--aviso 3fa9c1d27b04`, el que tiene esa referencia. Quien envía un aviso ve la suya en el recibo.
- Conserva una copia segura y cifrada de la clave privada fuera del proyecto. Perderla impide recuperar los mensajes. No la subas a Cloudflare ni al repositorio.
- Turnstile comprueba cada envío en Cloudflare. En local se usan las claves de prueba, que siempre lo aceptan y necesitan conexión. El Worker nombra cada aviso con el hash de su contenido cifrado y rechaza los repetidos.

## Rendimiento e indexación

La portada, las listas y el formulario se generan en el Worker. El resto de páginas son estáticas. La política de seguridad lleva los hashes del CSS y del script incluidos en el HTML: la compilación los añade a `_headers`.

`src/data/almacen.ts` lee el registro entero una sola vez por versión y lo guarda en memoria y en la caché de Cloudflare, en dos copias: el índice para las listas y los textos largos para el MCP. Las páginas y las búsquedas filtran esas copias, sin más consultas. La versión es la última migración aplicada. `bun run datos --remoto` la publica en KV junto a los datos y el Worker la comprueba en segundo plano cada quince minutos, así que un cambio puede tardar media hora en verse. Uno hecho en D1 sin una migración puede tardar una semana. Si cambias la estructura de las copias, sube `formato`.

El HTML de la portada y de las listas se guarda por versión de los datos, por despliegue y por hora, que es lo que puede tardar en verse allí un caso no verificado. El formulario se guarda hasta el siguiente despliegue y `/no-verificadas/` y sus páginas, cinco minutos en el navegador.

Una página estática nueva necesita su regla de caché en `public/_headers` y la de la barra final en `public/_redirects`. Sin ellas funciona igual, así que lo comprueba `e2e/cabeceras.test.ts`.

Al buscar o filtrar, el navegador descarga el registro y lo filtra él mismo con `src/registro-motor.ts`. Tiene que dar lo mismo que el Worker y repite el marcado de `Listado.astro`, `Filas.astro` y `Etiquetas.astro`: si cambias uno, cambia el otro. Las filas de los casos sin verificar no se descargan ni se vuelven a escribir: van todas en la página, las que no se ven dentro de `<template id="otros-casos">` (`OtrosCasos.astro`), y el motor las intercala tal cual. El mensaje de las búsquedas sin resultados sale siempre de `src/data/sin-resultados.ts`. El panel de filtros es de `src/cajon-filtros.ts`, igual en la portada y en las listas.

El buscador mira el nombre, la sigla (`empresas.sigla`), el resumen, el titular, los datos y el sector. Un dato personal, como «contraseña», solo cuenta en las fichas que dicen que salió, no en las que lo descartan: lo decide `src/data/indexar.ts`, que usan la compilación y el Worker.

Lo que parece un DPI, un teléfono o un correo no se busca ni se pone en la dirección de la página (`patronPersonal`, en `src/data/busqueda.ts`).

`/datos/brechas.csv` y `/datos/brechas.json` llevan todas las fichas y se generan en la compilación con `src/data/abiertos.ts`. Hay quien puede depender de los nombres de sus campos: añade los que hagan falta, con su significado en `campos`, pero no cambies ni quites los que ya están. `/datos/ataques.csv` y `/datos/ataques.json` hacen lo mismo con los ataques de `/ataques/` (`src/data/ataques-abiertos.ts`).

`/.well-known/security.txt` dice dónde avisar de un fallo de seguridad de la web. Caduca once meses después de la última publicación.

En Chrome de escritorio, `public/precarga.json` prepara la página siguiente al pulsar un enlace. En el móvil no se usa, porque cada toque para desplazarse pediría una ficha.

Cada combinación de filtros tiene su propia URL, como `/brechas/2026/riesgo-alto/`, `/brechas/instituciones-publicas/`, `/brechas/entidades-privadas/` o `/empresas/2026/?q=dpi`. `src/data/filtros.ts` las genera, las interpreta y escribe el título, la descripción y el recuento de cada lista. El orden va aparte, en `?orden=` (`antiguas`, `mayor-riesgo` o `menor-riesgo`), y no cambia la URL canónica. Las búsquedas y las listas vacías no se indexan. `/brechas/` enseña las dos categorías, `/brechas/verificadas/…` solo las verificadas y `/no-verificadas/`, con los filtros en `?anio=`, `?riesgo=` y los demás, solo las otras. `/empresas/` es otra forma de ver las verificadas.

Los títulos y las descripciones de las fichas se generan en `src/data/textos.ts`. Se elige la versión más completa que no pasa de 65 y 165 caracteres. `bun run verificar` falla si alguno se pasa o se repite.

Las fuentes WOFF2 de `src/fonts` son subconjuntos de Inter y Source Serif 4 con [licencia OFL](src/fonts/OFL.txt). Solo contienen los caracteres del español y las letras acentuadas de Europa occidental. `bun run verificar` avisa si el registro usa alguno que falte. No hay archivo de cursiva: el navegador inclina la letra normal. La serif solo conserva los ejes de peso (400–700) y de tamaño óptico (20–60), y la sans, las cifras tabulares.

Según cómo esté la zona, Cloudflare añade scripts a las páginas: el de su analítica web y el de Bot Fight Mode. La política de seguridad los bloquea en todas y la consola del navegador muestra ese aviso. No pongas un nonce en la política: Cloudflare lo copia en sus scripts y se ejecutarían. Con uno en `/avisar/`, su analítica medía las visitas al formulario.

## Servidor MCP

`/mcp` permite consultar el registro desde un asistente con la herramienta `search_breaches`. La ruta `src/pages/mcp.ts` implementa el protocolo sin dependencias ni sesiones y `src/data/mcp.ts` define la herramienta y hace la búsqueda. Para probarlo en local, ejecuta `bun run dev` y conéctate a `http://localhost:4321/mcp`.

Admite la versión 2026-07-28 del protocolo, en la que cada petición declara su versión, y las anteriores, que empiezan con `initialize`. No admite el antiguo transporte HTTP+SSE. Cualquier web puede consultarlo, porque los datos son públicos y no hay credenciales.

## Límites y abusos

`src/limite.ts` es un Durable Object que cuenta de forma exacta las peticiones de cada IP: 5 avisos y 30 búsquedas en `/mcp` por minuto, con cuentas independientes. Las IPv6 se agrupan por /64. La cuenta se guarda aparte del aviso y se borra sola al minuto.

`src/data/abuso.ts` también reconoce por su `User-Agent` a herramientas como curl. `/api/aviso` les responde 201 al cabo de un minuto y no guarda nada, porque el formulario solo funciona en un navegador. En `/mcp` solo se las hace esperar cuando pasan del límite. Quien cambie su `User-Agent` se salta la espera, pero no el límite.
