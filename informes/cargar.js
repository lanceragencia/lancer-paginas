/*
  Informes de pauta · Cristhian Nuñez · Lancer Agencia
  Una página de GHL muestra el panel de métricas o un informe anterior según el link:
    (sin ?i)              panel, en el resumen de todas las campañas
    ?i=actual             panel, en Producción de contenido (link que ya circulaba)
    ?i=resumen|produccion|reels|dias|archivo   panel, en esa sección
    ?i=2026-12-21         informe anterior de Producción de contenido
    ?i=reels-2026-12-27   informe anterior de reels
  La carpeta sale del atributo data-informe del div (p. ej. "produccion-contenido").
  Se monta dentro de un shadow DOM para que los estilos de GHL y los del informe no se mezclen.
*/
(function () {
  var SCRIPT = document.currentScript;
  var BASE = (SCRIPT && SCRIPT.src) ? SCRIPT.src.replace(/cargar\.js.*$/, '') : 'https://lanceragencia.github.io/lancer-paginas/informes/';
  var CADA = 10 * 60 * 1000;

  function iniciar() {
    var c = document.getElementById('lancer-informes');
    if (!c) return;
    var carpeta = (c.getAttribute('data-informe') || '').replace(/[^a-z0-9-]/g, '');
    if (!carpeta) return;
    var i = (new URLSearchParams(location.search).get('i') || '').replace(/[^a-z0-9-]/g, '');
    var viejo = i.match(/^(reels-)?(\d{4}-\d{2}-\d{2})$/);
    if (viejo) { if (viejo[1]) carpeta = 'reels'; } else { ancho(); fuente(); panel(c); return; }
    var archivo = viejo[2] + '.html';
    var sombra = c.shadowRoot || c.attachShadow({ mode: 'open' });

    function enlace(href) {
      if (/^(https?:|mailto:|#)/.test(href)) return href;
      return location.pathname + '?i=archivo';
    }

    function montar(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var css = [].map.call(doc.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n');
      css = css.replace(/:root\s*\{/g, ':host,.lpb{').replace(/(^|[}\s,])body\s*\{/g, '$1.lpb{').replace(/(^|[}\s,])\*\s*\{/g, '$1:where(.lpb,.lpb *){');
      [].forEach.call(doc.querySelectorAll('script'), function (s) { s.remove(); });
      [].forEach.call(doc.querySelectorAll('a[href]'), function (a) { a.setAttribute('href', enlace(a.getAttribute('href'))); a.setAttribute('target', '_top'); });
      sombra.innerHTML = '<style>' + css + '</style><div class="lpb">' + doc.body.innerHTML + '</div>';
      if (doc.title) document.title = doc.title;
    }

    function traer() {
      return fetch(BASE + carpeta + '/' + archivo + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); });
    }

    traer().then(montar).catch(function () { sombra.innerHTML = '<p style="font-family:Arial;padding:24px">No se encontró el informe.</p>'; });

    ancho(); fuente();

    function ancho() {
      document.body.style.setProperty('background', '#ffffff', 'important');
    for (var e = c.parentElement; e && e !== document.body; e = e.parentElement) {
      /* GHL limita el ancho de la fila: se libera toda la cadena hasta el body */
      e.style.setProperty('max-width', 'none', 'important'); e.style.setProperty('width', '100%', 'important');
      e.style.setProperty('padding-left', '0', 'important'); e.style.setProperty('padding-right', '0', 'important');
    }
    }
    function fuente() {
      if (document.getElementById('lpb-fuentes')) return;
      var l = document.createElement('link'); l.id = 'lpb-fuentes'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap';
      document.head.appendChild(l);
    }
    function panel(c) {
      var j = document.createElement('script'); j.charset = 'utf-8'; j.src = BASE + 'panel/panel.js?v=' + Date.now();
      j.onload = function () { window.LancerPanel(c, BASE + 'panel/'); };
      document.head.appendChild(j);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
