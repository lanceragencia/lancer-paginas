/*
  Producci\u00f3n de contenido \u00b7 p\u00e1gina de venta \u00b7 Lancer Agencia
  GHL la carga con un bloque de c\u00f3digo (ver README). Los cambios se hacen aqu\u00ed, no en el constructor.
*/
(function () {
  /* ======== CONFIG ======== */
  var CONFIG = {
    PIXEL: '1854649142759946', /* p\u00edxel "Producci\u00f3n de contenido" (Crislancer ADS), solo para esta p\u00e1gina */
    CLARITY: 'zvnljf2oib', /* proyecto "Lancer Agencia" en Microsoft Clarity (grabaciones y mapas de calor) */
    VALOR: 962500, MONEDA: 'COP', /* valor que se manda con el evento Contact */
    WHATSAPP: '573000607990',
    MENSAJE: 'Hola Cristhian, vi la p\u00e1gina de Producci\u00f3n de contenido y quiero m\u00e1s informaci\u00f3n.',
    /* Versi\u00f3n con formulario (data-modo="registro" y data-modo="gracias" en el contenedor) */
    FORMULARIO: 'fccNfJiM3EVyhbR5NCDk', /* formulario "PRODCONT - Registro V2" de GHL. Las UTM de la URL pasan a sus campos ocultos */
    ALTO_FORMULARIO: 335,
    MENSAJE_GRACIAS: 'Hola Cristhian, ya dej\u00e9 mis datos en la p\u00e1gina y quiero agendar mi tarde de grabaci\u00f3n.', /* sin "Producci\u00f3n de contenido": ese texto dispara el workflow 01 y mandar\u00eda otro Lead */
    FIN_BONO: '2026-12-31T23:59:59-05:00',
    VIDEOS: [
      { id: 'cuadrante', titulo: 'Cuadrante de anuncio ganador', tipo: 'A c\u00e1mara con animaciones' },
      { id: 'circuito', titulo: 'El Circuito de Ventas', tipo: 'Podcast con animaciones' },
      { id: 'obra', titulo: 'Lo que casi nadie dice de los retrasos en obra', tipo: 'A c\u00e1mara con tomas de apoyo' },
      { id: 'apto801', titulo: 'Recorrido Apto 801 \u00b7 Montpellier', tipo: 'Recorrido con voz' },
      { id: 'sola', titulo: 'No est\u00e1s sola a las 6 AM', tipo: 'A c\u00e1mara con la app en pantalla' },
      { id: 'arriendo', titulo: 'La cuenta del arriendo que casi ning\u00fan padre hace', tipo: 'A c\u00e1mara con tomas de apoyo' }
    ]
  };
  /* ======================== */

  var SCRIPT = document.currentScript;
  var BASE = (SCRIPT && SCRIPT.src) ? SCRIPT.src.replace(/cargar\.js.*$/, '') : 'https://lanceragencia.github.io/lancer-paginas/produccion/';
  var MEDIA = BASE + 'media/';

  var I = {
    WA: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
    CHECK: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke-width="1.6"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',
    LUPA: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    GUION: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    CAM: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/></svg>',
    EDIT: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5M16 4v5M10 13l5 2.5-5 2.5z"/></svg>',
    PLAY: '<svg width="26" height="26" viewBox="0 0 24 24" fill="#04120A" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };

  /* P\u00edxel propio de la p\u00e1gina. Todos los eventos van con trackSingle para que no se mezclen con otro p\u00edxel que tenga GHL. */
  function pixel() {
    if (!window.fbq) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    }
    if (!window.__lpcPixel) { window.__lpcPixel = 1; window.fbq('init', CONFIG.PIXEL); window.fbq('trackSingle', CONFIG.PIXEL, 'PageView'); }
  }
  function clarity(modo) {
    if (window.clarity) return;
    (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script',CONFIG.CLARITY);
    window.clarity('set', 'pagina', modo ? 'produccion-' + modo : 'produccion');
  }
  function px(n, d) { try { if (window.fbq) window.fbq('trackSingleCustom', CONFIG.PIXEL, n, d || {}); } catch (e) {} }
  /* Contact va una sola vez por persona (por navegador): si ya toc\u00f3 el bot\u00f3n antes, no se vuelve a contar.
     Los toques repetidos quedan solo en el evento propio ClicWhatsApp. */
  function contacto(donde) {
    var CLAVE = 'lpc_contacto_enviado';
    try { if (window.localStorage && localStorage.getItem(CLAVE)) return; } catch (e) {}
    try { if (window.fbq) window.fbq('trackSingle', CONFIG.PIXEL, 'Contact', { value: CONFIG.VALOR, currency: CONFIG.MONEDA, content_name: 'Produccion de contenido', boton: donde }); } catch (e) {}
    try { if (window.localStorage) localStorage.setItem(CLAVE, String(Date.now())); } catch (e) {}
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function videos(raiz) {
    var cont = raiz.querySelector('[data-videos]'); if (!cont) return;
    cont.innerHTML = CONFIG.VIDEOS.map(function (v) {
      return '<div class="vid"><div class="marco" data-v="' + esc(v.id) + '"><img src="' + MEDIA + v.id + '.jpg" alt="' + esc(v.titulo) + '" loading="lazy"><div class="play">' + I.PLAY + '</div></div>' +
        '<div class="info"><b>' + esc(v.tipo) + '</b></div></div>';
    }).join('');
    [].forEach.call(cont.querySelectorAll('[data-v]'), function (m) {
      m.addEventListener('click', function () {
        if (m.querySelector('video')) return;
        [].forEach.call(cont.querySelectorAll('video'), function (o) { o.pause(); });
        var id = m.getAttribute('data-v'), vd = document.createElement('video');
        vd.src = MEDIA + id + '.mp4'; vd.poster = MEDIA + id + '.jpg'; vd.controls = true; vd.playsInline = true; vd.setAttribute('playsinline', '');
        m.innerHTML = ''; m.appendChild(vd); vd.play().catch(function () {});
        px('VerVideoEjemplo', { video: id });
      });
    });
  }

  function cuenta(raiz) {
    var fin = new Date(CONFIG.FIN_BONO).getTime(), el = raiz.querySelector('[data-cuenta]');
    function t() {
      var s = Math.floor((fin - Date.now()) / 1000);
      if (s <= 0) { [].forEach.call(raiz.querySelectorAll('[data-bono]'), function (b) { b.style.display = 'none'; }); return false; }
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
      if (el) el.textContent = (d ? d + 'd ' : '') + ('0' + h).slice(-2) + 'h ' + ('0' + m).slice(-2) + 'm ' + ('0' + ss).slice(-2) + 's';
      return true;
    }
    if (t()) var iv = setInterval(function () { if (!t()) clearInterval(iv); }, 1000);
  }

  /* Versi\u00f3n con formulario: misma landing, cambia el bot\u00f3n por el formulario. El Lead lo manda GHL, no esta p\u00e1gina. */
  function registro(raiz) {
    raiz.className = 'con-registro'; /* en celular compacta la primera pantalla para que se vea el formulario */
    var primero = raiz.querySelector('.hero [data-wa]'), precio = raiz.querySelector('.hero .precio-linea');
    var caja = document.createElement('div'); caja.className = 'registro'; caja.id = 'registro';
    caja.innerHTML = '<div class="reg-t">Reg\u00edstrate y recibe toda la informaci\u00f3n</div><div class="reg-c"></div>';
    primero.parentNode.replaceChild(caja, primero); if (precio) caja.parentNode.insertBefore(precio, caja);
    var cont = caja.querySelector('.reg-c');
    if (CONFIG.FORMULARIO) {
      /* mientras carga el formulario de GHL se ve este dibujo con las mismas medidas. No son campos: no se puede escribir en \u00e9l.
         El formulario real tiene fondo s\u00f3lido y va encima, as\u00ed que lo tapa apenas aparece. */
      cont.innerHTML = '<div class="espera" aria-hidden="true"><i>Tu nombre*</i><i class="tel"><b></b>Tu WhatsApp*</i><i>\u00bfA qu\u00e9 te dedicas?*</i><u>Quiero mis 15 videos</u></div>';
      var f = document.createElement('iframe');
      f.src = 'https://api.leadconnectorhq.com/widget/form/' + CONFIG.FORMULARIO + location.search;
      f.id = 'inline-' + CONFIG.FORMULARIO; f.title = 'Formulario de registro'; f.setAttribute('data-form-id', CONFIG.FORMULARIO);
      f.setAttribute('data-layout', "{'id':'INLINE'}"); f.setAttribute('data-height', CONFIG.ALTO_FORMULARIO);
      f.style.cssText = 'width:100%;border:0;display:block;height:' + CONFIG.ALTO_FORMULARIO + 'px';
      /* Estas dos cajas las arma form_embed.js y mueve el formulario adentro, con lo que se carga dos veces y se borra lo que alguien
         ya haya escrito. Si ya existen con estos id, no lo mueve: una sola carga. */
      var ext = document.createElement('div'), int = document.createElement('div');
      ext.id = f.id + '-div'; ext.className = 'ep-iFrameContainer'; int.id = f.id + '-wrapper'; int.className = 'ep-wrapper';
      int.appendChild(f); ext.appendChild(int); cont.appendChild(ext);
      var s = document.createElement('script'); s.src = 'https://link.msgsndr.com/js/form_embed.js'; document.body.appendChild(s);
    } else {
      cont.innerHTML = '<form class="muestra"><label>Nombre<input type="text" placeholder="Tu nombre" autocomplete="name"></label>' +
        '<label>WhatsApp<span class="tel"><i>+57</i><input type="tel" inputmode="numeric" maxlength="10" placeholder="300 000 0000" autocomplete="tel-national"></span></label>' +
        '<label>\u00bfA qu\u00e9 te dedicas o qu\u00e9 vendes?<input type="text" placeholder="Ej.: soy odont\u00f3loga, vendo ropa"></label>' +
        '<button type="submit" class="btn">Quiero mis 15 videos</button></form>';
      cont.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
    }
    [].forEach.call(raiz.querySelectorAll('[data-wa]'), function (a, i) {
      var svg = a.querySelector('svg'); if (svg) a.removeChild(svg);
      a.removeAttribute('data-wa'); a.href = '#registro'; a.textContent = 'Quiero mis 15 videos';
      a.addEventListener('click', function (e) { e.preventDefault(); caja.scrollIntoView({ behavior: 'smooth', block: 'center' }); px('ClicIrAlFormulario', { boton: 'boton-' + (i + 1) }); });
    });
    var nota = raiz.querySelector('.oferta .nota'); if (nota) nota.textContent = 'Me dejas tus datos, te escribo por WhatsApp y agendamos la fecha.';
    var cierre = raiz.querySelector('.cierre p'); if (cierre) cierre.textContent = 'D\u00e9jame tus datos y agendamos tu tarde de grabaci\u00f3n.';
    /* el bot\u00f3n fijo del celular se esconde mientras el formulario est\u00e1 a la vista, para no taparlo */
    var fijo = raiz.querySelector('.fijo');
    if (fijo && window.IntersectionObserver) new IntersectionObserver(function (v) { fijo.style.visibility = v[0].isIntersecting ? 'hidden' : 'visible'; }).observe(caja);
  }

  function montar(c, html, modo) {
    html = html.replace(/MEDIA\//g, MEDIA).replace(/ICONO_(\w+)/g, function (_, k) { return I[k] || ''; });
    var raiz = document.createElement('div'); raiz.id = 'lpc'; raiz.innerHTML = html;
    var estilos = raiz.querySelector('style'); if (estilos) { c.appendChild(estilos); }
    c.appendChild(raiz);
    if (modo === 'registro') registro(raiz);
    var gracias = modo === 'gracias';
    var wa = 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(gracias ? CONFIG.MENSAJE_GRACIAS : CONFIG.MENSAJE);
    [].forEach.call(raiz.querySelectorAll('[data-wa]'), function (a, i) {
      a.href = wa; a.target = '_blank'; a.rel = 'noopener';
      var donde = a.getAttribute('data-wa') || ('boton-' + (i + 1));
      a.addEventListener('click', function () { try { window.clarity && window.clarity('event', 'ClicWhatsApp'); } catch (e) {} if (!gracias) contacto(donde); px('ClicWhatsApp', { pagina: gracias ? 'produccion-gracias' : 'produccion', boton: donde }); });
    });
    videos(raiz); cuenta(raiz);
    document.title = 'Producci\u00f3n de contenido \u00b7 Lancer Agency';
    /* en GHL: quita el padding y el fondo blanco de la secci\u00f3n, fila y columna que contienen el c\u00f3digo */
    document.documentElement.style.overflowX = 'hidden'; document.body.style.overflowX = 'hidden';
    document.body.style.setProperty('background', '#070A08', 'important');
    for (var e = c.parentElement; e && e !== document.body; e = e.parentElement) {
      if (/(^|\s)(c-section|c-row|c-column|c-wrapper|inner|bg-section|fullSection|c-custom-code)(\s|$)|hl_page-creator--/.test(e.className || '')) {
        e.style.setProperty('padding', '0', 'important'); e.style.setProperty('background', 'transparent', 'important'); e.style.setProperty('max-width', 'none', 'important');
      }
    }
    px(gracias ? 'VerGraciasProduccion' : 'VerPaginaProduccion', modo ? { version: 'formulario' } : {});
  }

  function iniciar() {
    var c = document.getElementById('lancer-produccion');
    var modo = (c && c.getAttribute('data-modo')) || '';
    if (modo === 'registro') ['https://api.leadconnectorhq.com', 'https://link.msgsndr.com'].forEach(function (u) { var k = document.createElement('link'); k.rel = 'preconnect'; k.href = u; document.head.appendChild(k); });
    pixel(); clarity(modo);
    if (!document.getElementById('lpc-fuentes')) {
      var l = document.createElement('link'); l.id = 'lpc-fuentes'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap';
      document.head.appendChild(l);
    }
    if (!c) { c = document.createElement('div'); c.id = 'lancer-produccion'; if (SCRIPT && SCRIPT.parentNode) SCRIPT.parentNode.insertBefore(c, SCRIPT); else document.body.appendChild(c); }
    fetch(BASE + (modo === 'gracias' ? 'gracias.html' : 'pagina.html') + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (h) { montar(c, h, modo); }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
