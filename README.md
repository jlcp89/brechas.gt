[![brechas.gt: registro público de brechas de seguridad y exposición de datos personales en Guatemala](.github/portada.png)](https://brechasgt.d3sarrollo.dev)

# brechas.gt

Registro público de brechas de seguridad y exposición de datos personales en Guatemala. Cada ficha dice a qué entidad afectó, cuándo, qué datos pudieron salir, qué riesgo suponen y en qué fuentes se basa.

[Web](https://brechasgt.d3sarrollo.dev) · [Todas las brechas](https://brechasgt.d3sarrollo.dev/brechas/) · [Verificadas](https://brechasgt.d3sarrollo.dev/brechas/verificadas/) · [No verificadas](https://brechasgt.d3sarrollo.dev/no-verificadas/) · [Mis entidades](https://brechasgt.d3sarrollo.dev/mis-empresas/) · [Ciberataques confirmados](https://brechasgt.d3sarrollo.dev/ataques/) · [Guías](https://brechasgt.d3sarrollo.dev/guias/) · [Estándares](https://brechasgt.d3sarrollo.dev/estandares/) · [Avisar en privado](https://brechasgt.d3sarrollo.dev/avisar/)

En Guatemala ninguna ley general obliga a las entidades a avisar. Algunas brechas no llegan a conocerse, y de otras solo se sabe lo que publica la prensa o lo que dice quien atacó. Este registro reúne casos que ya son públicos. Es parcial: que una entidad no figure no significa que nunca haya sufrido una brecha.

## Verificadas y no verificadas

Salen en una sola lista, como una línea de tiempo: primero lo último que se reportó. Cada fila dice si está verificada.

|                              | Verificadas                                                                                                      | No verificadas                                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Qué son**                  | Casos con algo más que la palabra del atacante: la entidad lo confirmó o alguien independiente examinó los datos | Lo que anuncian los grupos de atacantes y lo que publica la prensa                                                |
| **Cómo llegan**              | Una a una, contrastadas con sus fuentes según los [criterios](https://brechasgt.d3sarrollo.dev/criterios/)       | De forma automática y con aprobación humana. Nadie ha comprobado que sean ciertas                                 |
| **Datos afectados y riesgo** | Según la entidad o la publicación citada                                                                         | Damos por filtrado lo que indica la publicación hasta que alguien confirme qué fue. Si no lo dice, «Sin detallar» |
| **Filtros**                  | Nombre, año, riesgo, sector y pública o privada                                                                  | Nombre, año, riesgo y pública o privada                                                                           |
| **Descargas, RSS y MCP**     | Sí                                                                                                               | No                                                                                                                |

Las verificadas se buscan y se redactan con ayuda de inteligencia artificial, a partir de las fuentes enlazadas. En las no verificadas no interviene ninguna: las eligen unas reglas fijas y, ante la duda, el caso se queda fuera.

Nunca se publican datos filtrados, enlaces para conseguirlos ni enlaces a las páginas de los atacantes.

## Qué más incluye

- **Mis entidades:** marca las instituciones y empresas que tienen datos tuyos y mira qué pudo salir en sus brechas y qué se sabría de ti si alguien lo junta. La lista se guarda solo en tu navegador.
- **Ciberataques confirmados:** los ataques al Estado, la salud y las telecomunicaciones que la propia entidad ha reconocido, con enlaces a sus fuentes oficiales o, si no las hay en línea, a la prensa.
- **Guías:** qué hacer si se filtró tu DPI, tu cuenta, tu tarjeta, una contraseña, tu teléfono o tus datos de salud, y cómo preguntar a una entidad qué tiene de ti.
- **Estándares:** qué protege hoy tus datos en Guatemala y qué piden los textos internacionales cuando hay una brecha, con enlaces a los originales.
- **Avisos privados:** un formulario que cifra el mensaje en el navegador y funciona sin nombre ni correo.
- **Fuentes en formato APA:** cada referencia dice quién firma, cuándo se publicó y el último día en que abrimos el enlace.

Es una iniciativa independiente, publicada por [d3sarrollo.dev](https://d3sarrollo.dev): no pertenece al Estado ni a ninguna de las entidades que aparecen. La web no tiene publicidad, analítica de terceros ni cookies propias.

## Cómo se recogen las no verificadas

Cada cinco minutos, una tarea programada lee una dirección. Así pasa al menos una vez al día por [Ransomware.live](https://www.ransomware.live/), que reúne los anuncios de los grupos, y por medios guatemaltecos como la Agencia Guatemalteca de Noticias, La Hora o Prensa Libre. La web dice [qué fuentes lee y cuándo fue la última vez](https://brechasgt.d3sarrollo.dev/no-verificadas/#fuentes).

Se recoge de forma automática y con aprobación humana: nada se publica solo. Antes de aprobar una noticia se lee entera, para saber qué datos dice que quedaron expuestos. Aprobarlo no quiere decir que el ataque esté comprobado.

Un titular solo abre un caso si dice con claridad a quién atacaron. Quedan fuera los que avisan de una estafa, hablan de otro país o recuerdan un ataque antiguo. Un caso sale de la lista cuando se comprueba y pasa al registro, o cuando el anuncio desaparece de su fuente.

En DEVELOPMENT.md están [las reglas](DEVELOPMENT.md#cómo-se-lee-un-titular) y [de dónde salen los datos afectados y el riesgo](DEVELOPMENT.md#de-dónde-salen-los-datos-afectados-y-el-riesgo).

## Datos abiertos

|                                                    | CSV                                                               | JSON                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| Fichas verificadas, con sus fuentes y correcciones | [brechas.csv](https://brechasgt.d3sarrollo.dev/datos/brechas.csv) | [brechas.json](https://brechasgt.d3sarrollo.dev/datos/brechas.json) |
| Ciberataques confirmados, con sus fuentes          | [ataques.csv](https://brechasgt.d3sarrollo.dev/datos/ataques.csv) | [ataques.json](https://brechasgt.d3sarrollo.dev/datos/ataques.json) |

El [canal RSS](https://brechasgt.d3sarrollo.dev/rss.xml) avisa de cada ficha nueva o corregida. Como el registro es parcial, los datos no sirven para calcular cuántas brechas hay en el país ni para comparar entidades.

### Desde un asistente de IA

El servidor MCP permite consultar las fichas verificadas sin cuenta ni clave. Su herramienta, `search_breaches`, busca por entidad, fecha, nivel de riesgo o datos afectados y devuelve las fichas con sus fuentes.

En Claude Code:

```bash
claude mcp add --transport http brechas-gt https://brechasgt.d3sarrollo.dev/mcp
```

En Codex:

```bash
codex mcp add brechas-gt --url https://brechasgt.d3sarrollo.dev/mcp
```

## Cómo está hecho

[Astro](https://astro.build) y TypeScript en un Worker de Cloudflare, sin ningún framework en el navegador. El registro entero son migraciones SQL, así que cada cambio queda en el historial de Git. Las fichas son páginas estáticas y las listas leen una base de datos D1. Los avisos cifrados se guardan en KV y caducan a los 30 días.

| Carpeta           | Qué hay                                                                         |
| ----------------- | ------------------------------------------------------------------------------- |
| `src/pages/`      | Las páginas, las descargas, el RSS y el servidor MCP                            |
| `src/components/` | Los componentes de Astro                                                        |
| `src/data/`       | La lógica y los textos: filtros, citas APA, guías y reglas de la recogida       |
| `migrations/`     | El registro completo                                                            |
| `scripts/`        | Las herramientas: base de datos, comprobaciones, monogramas y lectura de avisos |
| `e2e/`            | Las pruebas                                                                     |
| `public/`         | Monogramas, iconos, cabeceras y redirecciones                                   |

### Verlo en tu equipo

Necesitas [Bun](https://bun.sh) 1.5.0 y [Node.js](https://nodejs.org) 26. No hacen falta credenciales de Cloudflare.

```bash
git clone https://github.com/jlcp89/brechas.gt.git
cd brechas.gt
bun install
bun run datos    # crea la base de datos local
bun run dev      # http://localhost:4321
```

En tu equipo, la lista de no verificadas empieza vacía: [así se llena](DEVELOPMENT.md#casos-no-verificados).

`bun run comprobar` pasa el lint, compila y ejecuta las pruebas. `bun run verificar` revisa los datos, los títulos y las fuentes.

## Colaborar

Puedes abrir una propuesta de cambio con una corrección, una mejora o un incidente **ya público**, siempre con su fuente. [DEVELOPMENT.md](DEVELOPMENT.md) explica cómo:

- [añadir un incidente](DEVELOPMENT.md#añadir-un-incidente) o [corregir una ficha](DEVELOPMENT.md#corregir-una-ficha);
- [retirar un caso no verificado, mejorar las reglas o proponer otra fuente](DEVELOPMENT.md#casos-no-verificados);
- [publicar tu propia copia](DEVELOPMENT.md#publicar).

Las incidencias y las propuestas de cambio de GitHub son públicas: no incluyas datos filtrados ni enlaces para conseguirlos. Para información confidencial o un fallo de seguridad de la web, consulta [SECURITY.md](.github/SECURITY.md).

Si una ficha te alude, puedes [pedir una corrección](https://brechasgt.d3sarrollo.dev/aviso-legal/#correcciones) sin usar GitHub.

## Licencia

El código procede de [brechas.es](https://github.com/midudev/brechas.es), el registro español creado por midudev, y se distribuye bajo la misma [licencia MIT](LICENSE). Los nombres de las entidades pertenecen a sus titulares y solo se usan para identificar las fichas. Los monogramas de `public/logos` son dibujos propios.
