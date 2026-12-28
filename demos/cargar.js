/* Demos para prospectos: muestra demos/<nombre>/index.html a pantalla completa, aislada de los estilos de GHL.
   En GHL: <div id="lancer-demo" data-demo="luque"></div> y este script. */
(function () {
  'use strict';
  var caja = document.getElementById('lancer-demo');
  if (!caja || caja.dataset.listo) return;
  caja.dataset.listo = '1';
  var demo = caja.dataset.demo || '';
  if (!/^[a-z0-9-]+$/.test(demo)) return;
  var base = new URL('.', document.currentScript.src).href;

  var meta = document.createElement('meta');
  meta.name = 'robots';
  meta.content = 'noindex,nofollow';
  document.head.appendChild(meta);

  var marco = document.createElement('iframe');
  marco.allow = 'autoplay';
  marco.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100vh;height:100dvh;border:0;z-index:2147483000;background:#17181A';
  document.documentElement.style.overflow = document.body.style.overflow = 'hidden';
  document.body.appendChild(marco);

  var url = base + demo + '/index.html';
  fetch(url + '?v=' + Date.now())
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (html) {
      var t = html.match(/<title>([^<]*)<\/title>/);
      if (t) document.title = marco.title = t[1];
      marco.srcdoc = html;
    })
    .catch(function () { marco.src = url; });
})();
