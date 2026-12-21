/*
  Informes de pauta · Cristhian Nuñez · Lancer Agencia
  Una página de GHL muestra los informes de una carpeta según el link:
    (sin ?i)          inicio: botón al informe en tiempo real + lista de informes diarios
    ?i=actual         informe en tiempo real (se refresca solo cada 10 minutos)
    ?i=2026-12-21     informe de ese día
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
    var archivo = i ? i + '.html' : 'index.html';
    var sombra = c.shadowRoot || c.attachShadow({ mode: 'open' });
    var corte = null;

    function enlace(href) {
      if (/^(https?:|mailto:|#)/.test(href)) return href;
      var m = href.match(/^([a-z0-9-]+)\.html$/);
      if (m && m[1] !== 'index') return location.pathname + '?i=' + m[1];
      return location.pathname;
    }

    function montar(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var css = [].map.call(doc.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n');
      css = css.replace(/:root\s*\{/g, ':host,.lpb{').replace(/(^|[}\s,])body\s*\{/g, '$1.lpb{').replace(/(^|[}\s,])\*\s*\{/g, '$1:where(.lpb,.lpb *){');
      [].forEach.call(doc.querySelectorAll('script'), function (s) { s.remove(); });
      [].forEach.call(doc.querySelectorAll('a[href]'), function (a) { a.setAttribute('href', enlace(a.getAttribute('href'))); a.setAttribute('target', '_top'); });
      sombra.innerHTML = '<style>' + css + '</style><div class="lpb">' + doc.body.innerHTML + '</div>';
      if (doc.title) document.title = doc.title;
      var m = html.match(/Corte: [^<]+/); corte = m ? m[0] : html.length;
    }

    function traer() {
      return fetch(BASE + carpeta + '/' + archivo + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); });
    }

    traer().then(montar).catch(function () { sombra.innerHTML = '<p style="font-family:Arial;padding:24px">No se encontró el informe.</p>'; });

    /* el informe actual y el inicio se refrescan solos */
    if (!i || i === 'actual') {
      setInterval(function () {
        traer().then(function (h) { var m = h.match(/Corte: [^<]+/); var k = m ? m[0] : h.length; if (k !== corte) montar(h); }).catch(function () {});
      }, CADA);
    }

    document.body.style.setProperty('background', '#ffffff', 'important');
    for (var e = c.parentElement; e && e !== document.body; e = e.parentElement) {
      /* GHL limita el ancho de la fila: se libera toda la cadena hasta el body */
      e.style.setProperty('max-width', 'none', 'important'); e.style.setProperty('width', '100%', 'important');
      e.style.setProperty('padding-left', '0', 'important'); e.style.setProperty('padding-right', '0', 'important');
    }
    if (!document.getElementById('lpb-fuentes')) {
      var l = document.createElement('link'); l.id = 'lpb-fuentes'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap';
      document.head.appendChild(l);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
