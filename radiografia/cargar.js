/*
  Radiografía de Ventas · página de agendamiento · Lancer Agencia
  Modos (data-modo en el contenedor): sin modo = calendario en la página; "registro" = formulario en lugar del calendario; "gracias" = página de gracias que avisa que le escribimos por WhatsApp.
  GHL la carga con un bloque de código (ver README). Versión A (sin data-pagina): resumida.html. Versión B: data-pagina="completa.html". Los cambios se hacen en esos archivos, no en el constructor.
*/
(function () {
  var SCRIPT = document.currentScript;
  var BASE = (SCRIPT && SCRIPT.src) ? SCRIPT.src.replace(/cargar\.js.*$/, '') : 'https://lanceragencia.github.io/lancer-paginas/radiografia/';
  var PAGINA = (SCRIPT && SCRIPT.getAttribute('data-pagina')) || 'resumida.html';
  var raiz = document.getElementById('lancer-radiografia');
  if (!raiz) return;

  /* ======== CONFIG (solo la usan los modos registro y gracias) ======== */
  var CONFIG = {
    PIXEL: '1238277011487015', /* píxel "Sistema de Ventas" */
    CLARITY: 'zvnljf2oib', /* proyecto "Lancer Agencia" en Microsoft Clarity */
    FORMULARIO: 'KV5IKjeHMYxbUrarhwei', /* formulario "ASESORIA - Registro" de GHL. Las UTM de la URL pasan a sus campos ocultos */
    ALTO_FORMULARIO: 1000
  };
  /* ==================================================================== */
  var MODO = raiz.getAttribute('data-modo') || '';
  if (MODO === 'gracias') PAGINA = 'gracias.html';

  /* Píxel propio de la página. Los eventos van con trackSingle para que no se mezclen con otro píxel que tenga GHL. El Lead lo manda GHL por servidor, no esta página. */
  function pixel() {
    if (!window.fbq) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    }
    if (window.__radPixel) return;
    window.__radPixel = 1;
    window.fbq('init', CONFIG.PIXEL);
    window.fbq('trackSingle', CONFIG.PIXEL, 'PageView');
    window.fbq('trackSingleCustom', CONFIG.PIXEL, MODO === 'gracias' ? 'VerGraciasRadiografia' : 'VerPaginaRadiografia');
  }
  function clarity() {
    if (!window.clarity) (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script',CONFIG.CLARITY);
    window.clarity('set', 'pagina', 'radiografia-' + MODO);
  }
  /* Cambia el calendario por el formulario, en la misma sección #agenda. */
  function registro(frag) {
    var cal = frag.querySelector('#agenda iframe'); if (!cal) return;
    var f = document.createElement('iframe'), id = 'inline-' + CONFIG.FORMULARIO;
    f.id = id; f.title = 'Formulario de registro';
    f.setAttribute('data-src', 'https://api.leadconnectorhq.com/widget/form/' + CONFIG.FORMULARIO + location.search);
    f.setAttribute('data-form-id', CONFIG.FORMULARIO);
    f.setAttribute('data-layout', "{'id':'INLINE'}"); f.setAttribute('data-height', CONFIG.ALTO_FORMULARIO);
    f.style.cssText = 'width:100%;border:0;display:block;background:#ffffff;height:' + CONFIG.ALTO_FORMULARIO + 'px';
    /* Estas dos cajas las arma form_embed.js y mueve el formulario adentro, con lo que se carga dos veces. Si ya existen con estos id, no lo mueve. */
    var ext = document.createElement('div'), int = document.createElement('div');
    ext.id = id + '-div'; int.id = id + '-wrapper'; int.className = 'ep-wrapper';
    int.appendChild(f); ext.appendChild(int);
    cal.parentNode.replaceChild(ext, cal);
    ext.parentNode.style.maxWidth = '620px';
    var texto = frag.querySelector('#agenda .lead');
    if (texto) texto.textContent = 'Déjame tus datos y te escribo por WhatsApp para agendar. Sin costo hasta el 31 de enero.';
  }
  if (MODO) { pixel(); clarity(); }

  fetch(BASE + PAGINA + '?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var nodos = [].slice.call(doc.head.childNodes).concat([].slice.call(doc.body.childNodes));
      var frag = document.createDocumentFragment();
      nodos.forEach(function (n) { frag.appendChild(document.importNode(n, true)); });
      if (MODO === 'registro') registro(frag);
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
