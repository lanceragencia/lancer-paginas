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

Archivos en `radiografia/`: `resumida.html` (versión A, la que se ve hoy), `completa.html` (versión B, la página larga) y `cargar.js` (la trae con fetch, la mete en el contenedor y corre sus scripts). Copy aprobado en el documento "Página Radiografía de Ventas - Revisión de copy" (19 dic 2026).

En GHL: embudo **Sistema de Clientes - 2026** (carpeta SISTEMA DE CLIENETS 2027), paso **Landing**, publicado en `lanceragency.co` y `lanceragency.co/sistema-de-clientes-org`. Un solo elemento **Código personalizado**:

```html
<div id="lancer-radiografia"></div>
<script>(function(){var s=document.createElement('script');s.charset='utf-8';s.src='https://lanceragencia.github.io/lancer-paginas/radiografia/cargar.js?v='+Date.now();document.getElementById('lancer-radiografia').insertAdjacentElement('afterend',s);})();</script>
```

La versión A usa ese mismo código y carga `resumida.html`. La versión B del paso (prueba A/B apagada, con todo el tráfico a la A) agrega `s.setAttribute('data-pagina','completa.html');` antes de insertar el script.

**Versión con formulario (automatización Asesoría):** el mismo código con `data-modo` en el contenedor. `<div id="lancer-radiografia" data-modo="registro"></div>` cambia el calendario por el formulario "ASESORIA - Registro" en la misma sección `#agenda`, y `data-modo="gracias"` carga `gracias.html` (aviso de que se le escribe por WhatsApp para agendar, sin calendario) en `lanceragency.co/radiografia-gracias`. En estos dos modos se instalan el píxel "Sistema de Ventas" y Clarity, y las UTM de la dirección pasan al formulario. Sin `data-modo`, la página sigue igual, con el calendario. El evento Lead lo manda GHL por servidor. Vistas previas: `radiografia/vista-registro.html` y `radiografia/vista-gracias.html`.

Vistas previas: resumida en https://lanceragencia.github.io/lancer-paginas/radiografia/vista-resumida.html y completa en https://lanceragencia.github.io/lancer-paginas/radiografia/

**Pendiente (19 dic 2026):** la Matriz para reels cierra por ahora con la Radiografía. Cuando exista el link del producto Ángulos, cambiar la primera línea de `recursos/reels.html` por: `data-oferta-etiqueta="Ángulos" data-oferta-titulo="¿Quieres que lo hagamos contigo?" data-oferta-url="<link>" data-oferta-boton="Quiero Ángulos" data-oferta-nota="Investigación, guiones y prueba con reels." data-frase="En Ángulos encontramos tus ángulos con lo que dicen tus compradores, te escribimos los guiones y los probamos con reels y poca pauta hasta tener tu ángulo ganador."`

## Informes de pauta: panel de métricas

Un solo panel con todas las campañas de Lancer, sin indexar en buscadores. Los de clientes no se publican aquí porque el repositorio es público, y tampoco nombres, teléfonos ni correos de prospectos: solo cantidades.

El diseño y los datos están separados. **Para actualizar el informe solo se cambian los datos**, en `informes/panel/`:

| Archivo | Qué tiene | Cuándo se toca |
|---|---|---|
| `metricas.csv` | La base: una fila por día, campaña y pieza | Cada día, con `actualizar.py` |
| `info.json` | Hora de corte, campañas (estado, fechas, presupuesto, color), embudo, orgánico de los reels, etiquetas y notas | Cuando algo cambie |
| `panel.js`, `panel.css` | El diseño. Calcula todos los totales, porcentajes y costos | Solo para cambiar el diseño |

Columnas de `metricas.csv`: `v3s` = reproducciones de 3 s, `v15s` = ThruPlay. Producción sale de la pestaña Extraccion Meta de su hoja (`clics` = Link, `visitas` = Landing, `clics_wa` = Contactos); los reels, de Meta por conjunto y día.

Actualizar: `python3 informes/panel/actualizar.py nuevas.csv --corte AAAA-MM-DDTHH:MM --total campaña=gasto`. Primero se edita `info.json` y después se corre. Reemplaza o agrega filas, revisa los dos archivos y no guarda nada si el gasto no cuadra con Meta, si falta una campaña o un reel, o si hay un correo o teléfono. Un cambio que solo toca datos no necesita capturas; uno de diseño sí (420 y 1280 px).

Campaña nueva: se agrega en `campanas` de `info.json` y sus filas en `metricas.csv`. Aparece sola en Resumen y Por días; una sección propia sí se arma en `panel.js`.

Informes anteriores (fijos, no se actualizan): `informes/produccion-contenido/AAAA-MM-DD.html` y `informes/reels/AAAA-MM-DD.html`.

Vista directa: https://lanceragencia.github.io/lancer-paginas/informes/panel/

En GHL: página `lanceragency.co/informes-produccion` con un solo elemento **Código personalizado** (sección y fila en "Full width", padding 0). `informes/cargar.js` lo monta en un shadow DOM (los estilos no se mezclan con GHL). `?i=` elige la sección (`resumen`, `produccion`, `reels`, `dias`, `archivo`) o un informe anterior (`AAAA-MM-DD`, `reels-AAAA-MM-DD`):

```html
<div id="lancer-informes" data-informe="produccion-contenido"></div>
<script>(function(){var s=document.createElement('script');s.charset='utf-8';s.src='https://lanceragencia.github.io/lancer-paginas/informes/cargar.js?v='+Date.now();document.getElementById('lancer-informes').insertAdjacentElement('afterend',s);})();</script>
```

## Demos para prospectos

Una carpeta por demo: `demos/<nombre>/index.html`, una página completa en un solo archivo. **Solo cifras inventadas, nunca datos reales de un cliente o prospecto:** el repositorio es público. `demos/cargar.js` la muestra a pantalla completa y sin indexar.

| Demo | Carpeta | Link |
|---|---|---|
| Luque Academy · Informe en vivo, lanzamiento Máquina del dinero | `demos/luque/` | `lanceragency.co/demo-luque` |

En GHL: embudo **Demos**, un paso por demo, con un solo elemento **Código personalizado**. Solo cambia `data-demo`:

```html
<div id="lancer-demo" data-demo="luque"></div>
<script>(function(){var s=document.createElement('script');s.charset='utf-8';s.src='https://lanceragencia.github.io/lancer-paginas/demos/cargar.js?v='+Date.now();document.getElementById('lancer-demo').insertAdjacentElement('afterend',s);})();</script>
```

Para cambiar una demo se edita su archivo aquí; no se toca GHL.

Vista directa: https://lanceragencia.github.io/lancer-paginas/demos/luque/
