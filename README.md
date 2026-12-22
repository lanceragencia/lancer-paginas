# Páginas · Cristhian Nuñez · Lancer Agencia

Páginas de recursos de la marca de Cristhian Nuñez, publicadas con GitHub Pages. GoHighLevel las carga con un bloque de código (sin iframe), así que los cambios se hacen aquí y no en el constructor.

| Recurso | Palabra | Link público |
|---|---|---|
| Las 3 señales que deberías estar midiendo y casi nadie mide | COSTO | `lanceragency.co/recursos?r=costo` |
| Matriz de ángulos para anuncios (fondo blanco) | ÁNGULOS | `lanceragency.co/recursos?r=angulos` |
| Matriz de ángulos para reels | REELS | `lanceragency.co/recursos?r=reels` |

Para uno nuevo: `recursos/<nombre>.html` y sumarlo a `RECURSOS` en `recursos/cargar.js`. No se toca GHL.

## Cómo va en GoHighLevel

Cuenta de GHL de Lancer (subcuenta Lancer Agency): https://app.centralize.es/v2/location/BsqTB0plEHqP24PswYGN/launchpad. Claude la trabaja desde su propio navegador (el de la app de Claude), no desde el Chrome del computador.

Página `lanceragency.co/recursos`, con el píxel, y un solo elemento **Código personalizado** (sección y fila en "Full width", padding 0):

```html
<div id="lancer-recursos"></div>
<script>(function(){var s=document.createElement('script');s.src='https://lanceragencia.github.io/lancer-paginas/recursos/cargar.js?v='+Date.now();document.getElementById('lancer-recursos').insertAdjacentElement('afterend',s);})();</script>
```

El botón final lleva por defecto a `lanceragency.co/#agenda` (Radiografía de Ventas) con las UTM del link, o `utm_campaign=landing-<recurso>` si no trae. Un recurso puede cambiar la oferta con `data-oferta-url`, `data-oferta-boton`, `data-oferta-nota`, `data-oferta-etiqueta` y `data-oferta-titulo`, y usar fondo blanco con `data-tema="claro"`.

Eventos del píxel (todos con el parámetro `recurso`): `VerRecurso`, `UsoRecurso`, `CompletoRecurso`, `ClicOferta`, `ClicOtroRecurso`. La matriz de ángulos suma `CopiarMatriz` y guarda lo que la persona escribe en su navegador (localStorage), para que no lo pierda si vuelve.

Vista previa: https://lanceragencia.github.io/lancer-paginas/recursos/?r=costo

## Producción de contenido (página de venta)

Archivos en `produccion/`: `pagina.html` (texto y estilos), `cargar.js` (WhatsApp, fecha del bono y videos en `CONFIG`) y `media/` (videos comprimidos y fotos).

En GHL: embudo **Producción de contenido**, publicado en `lanceragency.co/produccion-de-contenido`. Una página y un solo elemento **Código personalizado** (sección y fila en "Full width", padding 0):

```html
<div id="lancer-produccion"></div>
<script>(function(){var s=document.createElement('script');s.charset='utf-8';s.src='https://lanceragencia.github.io/lancer-paginas/produccion/cargar.js?v='+Date.now();document.getElementById('lancer-produccion').insertAdjacentElement('afterend',s);})();</script>
```

Microsoft Clarity: proyecto **Lancer Agencia** (`zvnljf2oib`), lo instala `cargar.js` con la etiqueta `pagina=produccion` y el evento `ClicWhatsApp`.

El bono se oculta solo el 31 dic 2026 a las 11:59 p. m. (Bogotá). Píxel propio: **Producción de contenido** (`1854649142759946`, cuenta Crislancer ADS). Lo instala `cargar.js` (no va en GHL) y manda todo con `trackSingle`, así que no se mezcla con otro píxel. Eventos: `PageView`, `Contact` (estándar, en cada clic a WhatsApp, con valor 962.500 COP; es el que se optimiza en la campaña), `VerPaginaProduccion`, `VerVideoEjemplo`, `ClicWhatsApp`.

Vista previa: https://lanceragencia.github.io/lancer-paginas/produccion/

### Versión con formulario

Misma landing y mismo bloque de código, en páginas aparte del embudo. Lo único que cambia es el contenedor:

- Registro: `<div id="lancer-produccion" data-modo="registro"></div>`. Cambia el botón de WhatsApp por el formulario de GHL (`FORMULARIO` en `CONFIG`; vacío muestra un formulario de muestra que no envía).
- Gracias: `<div id="lancer-produccion" data-modo="gracias"></div>` (`gracias.html`), con el botón de WhatsApp de respaldo.

El evento `Lead` lo manda solo el workflow de GHL; estas páginas no envían `Lead` ni `Contact`. El mensaje de respaldo no debe decir "Producción de contenido", porque ese texto dispara el workflow `PRODCONT · 01` y contaría otro Lead.

Vistas: `produccion/vista-registro.html` y `produccion/vista-gracias.html`.

## Página de agendamiento: Radiografía de Ventas

Archivos en `radiografia/`: `pagina.html` (todo el texto, estilos y scripts de la página) y `cargar.js` (la trae con fetch, la mete en el contenedor y corre sus scripts). Copy aprobado en el documento "Página Radiografía de Ventas - Revisión de copy" (19 dic 2026).

En GHL: embudo **Sistema de Clientes - 2026** (carpeta SISTEMA DE CLIENETS 2027), paso **Landing**, publicado en `lanceragency.co` y `lanceragency.co/sistema-de-clientes-org`. Un solo elemento **Código personalizado**:

```html
<div id="lancer-radiografia"></div>
<script>(function(){var s=document.createElement('script');s.charset='utf-8';s.src='https://lanceragencia.github.io/lancer-paginas/radiografia/cargar.js?v='+Date.now();document.getElementById('lancer-radiografia').insertAdjacentElement('afterend',s);})();</script>
```

Vista previa: https://lanceragencia.github.io/lancer-paginas/radiografia/

**Pendiente (19 dic 2026):** la Matriz para reels cierra por ahora con la Radiografía. Cuando exista el link del producto Ángulos, cambiar la primera línea de `recursos/reels.html` por: `data-oferta-etiqueta="Ángulos" data-oferta-titulo="¿Quieres que lo hagamos contigo?" data-oferta-url="<link>" data-oferta-boton="Quiero Ángulos" data-oferta-nota="Investigación, guiones y prueba con reels." data-frase="En Ángulos encontramos tus ángulos con lo que dicen tus compradores, te escribimos los guiones y los probamos con reels y poca pauta hasta tener tu ángulo ganador."`

## Informes de pauta

Informes diarios de la pauta de Meta (skill informe-pauta), sin indexar en buscadores. Solo los de Lancer: los de clientes no se publican aquí porque el repositorio es público.

Carpeta `informes/produccion-contenido/`:
- `index.html`: inicio, con un botón grande al informe en tiempo real y la lista de informes diarios (el más reciente arriba, debajo del comentario `INFORMES`).
- `actual.html`: el informe en tiempo real. La tarea de las 8:05 a. m. lo reemplaza cada día; se refresca solo cada 10 minutos.
- `AAAA-MM-DD.html`: el informe de cada corte.

Vista directa: https://lanceragencia.github.io/lancer-paginas/informes/produccion-contenido/

En GHL: página `lanceragency.co/informes-produccion` con un solo elemento **Código personalizado** (sección y fila en "Full width", padding 0). `informes/cargar.js` lo monta en un shadow DOM (los estilos no se mezclan con GHL) y cambia los links a `?i=actual` o `?i=AAAA-MM-DD`:

```html
<div id="lancer-informes" data-informe="produccion-contenido"></div>
<script>(function(){var s=document.createElement('script');s.charset='utf-8';s.src='https://lanceragencia.github.io/lancer-paginas/informes/cargar.js?v='+Date.now();document.getElementById('lancer-informes').insertAdjacentElement('afterend',s);})();</script>
```
