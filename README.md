[![brechas.gt: registro público de brechas de seguridad y exposición de datos personales en Guatemala](.github/portada.png)](https://brechasgt.d3sarrollo.dev)

# brechas.gt

Registro público de brechas de seguridad y exposición de datos personales en Guatemala. Cada ficha recoge la entidad, la fecha, los datos afectados, el nivel de riesgo y las fuentes públicas del caso.

[Web](https://brechasgt.d3sarrollo.dev) · [No verificadas](https://brechasgt.d3sarrollo.dev/no-verificadas/) · [Ciberataques confirmados](https://brechasgt.d3sarrollo.dev/ataques/) · [Estándares internacionales](https://brechasgt.d3sarrollo.dev/estandares/) · [Avisar en privado](https://brechasgt.d3sarrollo.dev/avisar/)

## Qué incluye

- **Registro:** brechas y entidades con buscador y filtros por año, riesgo, sector y tipo de entidad. Los [criterios](https://brechasgt.d3sarrollo.dev/criterios/) explican cómo se verifican los casos.
- **No verificadas:** lo que anuncian los grupos de atacantes y publica la prensa, con su fuente. El sitio lo recoge, lo clasifica y lo publica solo, sin que nadie lo revise.
- **Ciberataques confirmados:** los ataques al Estado, la salud y las telecomunicaciones que la propia entidad ha reconocido, con enlaces a sus fuentes oficiales.
- **Estándares:** qué protege hoy tus datos en Guatemala y qué piden los textos internacionales cuando hay una brecha, con enlaces a los originales.
- **Guías:** qué hacer si se ha filtrado tu DPI, tu cuenta, tu tarjeta, una contraseña, tu teléfono o tus datos de salud.
- **Avisos privados:** un formulario que cifra el mensaje en el navegador y funciona sin nombre ni correo.
- **Fuentes en formato APA:** cada referencia dice quién firma, cuándo se publicó y el último día en que abrimos el enlace.
- **Datos:** todas las fichas con sus referencias en [CSV](https://brechasgt.d3sarrollo.dev/datos/brechas.csv) y [JSON](https://brechasgt.d3sarrollo.dev/datos/brechas.json), y un [canal RSS](https://brechasgt.d3sarrollo.dev/rss.xml).

## MCP

La herramienta `search_breaches` permite consultar el registro desde un asistente. Busca por entidad, fecha, nivel de riesgo o datos afectados y devuelve las fichas con sus fuentes.

### Claude Code

```bash
claude mcp add --transport http brechas-gt https://brechasgt.d3sarrollo.dev/mcp
```

### Codex

```bash
codex mcp add brechas-gt --url https://brechasgt.d3sarrollo.dev/mcp
```

## Colaborar

Puedes abrir una propuesta de cambio con una corrección, una mejora o un incidente **ya público**. Incluye la fuente. Las incidencias y las propuestas de cambio de GitHub son públicas. Para información confidencial consulta [SECURITY.md](.github/SECURITY.md).

Para instalar el proyecto o añadir un incidente, sigue [DEVELOPMENT.md](DEVELOPMENT.md).

## Licencia

El código procede de [brechas.es](https://github.com/midudev/brechas.es), el registro español creado por midudev, y se distribuye bajo la misma [licencia MIT](LICENSE). Los nombres de las entidades pertenecen a sus titulares y solo se usan para identificar las fichas. Los monogramas de `public/logos` son dibujos propios.
