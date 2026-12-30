/*
  Radiografía de Ventas · página de agendamiento · Lancer Agencia
  GHL la carga con un bloque de código (ver README). Versión A (sin data-pagina): resumida.html. Versión B: data-pagina="completa.html". Los cambios se hacen en esos archivos, no en el constructor.
*/
(function () {
  var SCRIPT = document.currentScript;
  var BASE = (SCRIPT && SCRIPT.src) ? SCRIPT.src.replace(/cargar\.js.*$/, '') : 'https://lanceragencia.github.io/lancer-paginas/radiografia/';
  var PAGINA = (SCRIPT && SCRIPT.getAttribute('data-pagina')) || 'resumida.html';
  var raiz = document.getElementById('lancer-radiografia');
  if (!raiz) return;

  fetch(BASE + PAGINA + '?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var nodos = [].slice.call(doc.head.childNodes).concat([].slice.call(doc.body.childNodes));
      var frag = document.createDocumentFragment();
      nodos.forEach(function (n) { frag.appendChild(document.importNode(n, true)); });
      raiz.appendChild(frag);
      /* Los <script> que llegan por fetch no corren solos: se recrean en orden para que corran. */
      [].slice.call(raiz.querySelectorAll('script')).forEach(function (viejo) {
        var s = document.createElement('script');
        s.textContent = viejo.textContent;
        viejo.parentNode.replaceChild(s, viejo);
      });
      if (location.hash) {
        var destino = document.getElementById(location.hash.slice(1));
        if (destino) destino.scrollIntoView();
      }
    })
    .catch(function (e) { if (window.console) console.error('Radiografía: no se pudo cargar la página', e); });
})();
