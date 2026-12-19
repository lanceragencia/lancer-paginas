# Páginas · Cristhian Nuñez · Lancer Agencia

Páginas de recursos de la marca de Cristhian Nuñez, publicadas con GitHub Pages. GoHighLevel las carga con un bloque de código (sin iframe), así que los cambios se hacen aquí y no en el constructor.

| Recurso | Palabra | Link público |
|---|---|---|
| Las 3 señales que deberías estar midiendo y casi nadie mide | COSTO | `lanceragency.co/recursos-page?r=costo` |

Para uno nuevo: `recursos/<nombre>.html` y sumarlo a `RECURSOS` en `recursos/cargar.js`. No se toca GHL.

## Cómo va en GoHighLevel

Página `lanceragency.co/recursos-page`, con el píxel, y un solo elemento **Código personalizado** (sección y fila en "Full width", padding 0):

```html
<div id="lancer-recursos"></div>
<script>(function(){var s=document.createElement('script');s.src='https://lanceragencia.github.io/lancer-paginas/recursos/cargar.js?v='+Date.now();document.getElementById('lancer-recursos').insertAdjacentElement('afterend',s);})();</script>
```

El botón final lleva a `lanceragency.co/#agenda` (Radiografía de Ventas) con las UTM del link, o `utm_campaign=landing-<recurso>` si no trae.

Eventos del píxel (todos con el parámetro `recurso`): `VerRecurso`, `UsoRecurso`, `CompletoRecurso`, `ClicOferta`, `ClicOtroRecurso`.

Vista previa: https://lanceragencia.github.io/lancer-paginas/recursos/?r=costo

## Página de agendamiento: Radiografía de Ventas

`radiografia/index.html` es la página de lanceragency.co (embudo de GHL). Es un documento HTML completo que se pega en el elemento de código personalizado del embudo que ya existe, en lugar del código anterior. Copy aprobado en el documento "Página Radiografía de Ventas - Revisión de copy" (19 dic 2026).
