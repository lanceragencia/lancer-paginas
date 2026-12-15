/*
  Recursos · Cristhian Nuñez · Lancer Agencia
  Una sola página de GHL (lanceragency.co/recursos-page) muestra cualquier recurso según el link:
    ?r=costo
  Sin ?r muestra la lista. Para agregar uno nuevo: crear recursos/<nombre>.html y sumarlo a RECURSOS.
*/
(function () {
  /* ======== CONFIG ======== */
  var CONFIG = {
    OFERTA_URL: 'https://lanceragency.co/#agenda',
    OFERTA_BOTON: 'Agenda tu Radiografía de Ventas',
    OFERTA_NOTA: 'Sin costo. Revisamos tu campaña contigo.',
    RECURSOS: {
      costo: 'Las 3 señales que deberías estar midiendo y casi nadie mide'
    }
  };
  /* ======================== */

  var SCRIPT = document.currentScript;
  var BASE = (SCRIPT && SCRIPT.src) ? SCRIPT.src.replace(/cargar\.js.*$/, '') : 'https://lanceragencia.github.io/lancer-paginas/recursos/';
  var recurso = '';

  function px(nombre, extra) {
    try {
      if (!window.fbq) return;
      var d = { recurso: recurso }; for (var k in (extra || {})) d[k] = extra[k];
      window.fbq('trackCustom', nombre, d);
    } catch (e) {}
  }
  var una = {}; function pxUnaVez(n, e) { if (una[n]) return; una[n] = 1; px(n, e); }

  function num(el) { return parseFloat(String(el && el.value || '').replace(/\./g, '').replace(/,/g, '.').replace(/[^\d.]/g, '')) || 0; }
  function usd(n) { return 'USD ' + (Math.round(n * 100) / 100).toLocaleString('es-CO', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function formatear(el) {
    el.addEventListener('input', function () {
      var d = el.value.replace(/\D/g, ''); el.value = d ? (+d).toLocaleString('es-CO') : '';
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function conUtm(url) {
    var q = new URLSearchParams(location.search), p = [];
    q.forEach(function (v, k) { if (/^utm_/.test(k)) p.push(k + '=' + encodeURIComponent(v)); });
    if (!p.length) p = ['utm_source=recursos', 'utm_medium=organico', 'utm_campaign=landing-' + (recurso || 'recursos')];
    var partes = url.split('#');
    return partes[0] + (partes[0].indexOf('?') > -1 ? '&' : '?') + p.join('&') + (partes[1] ? '#' + partes[1] : '');
  }

  /* ---- widgets ---- */
  function cpl(w) {
    var i = function (n) { return w.querySelector('[data-in="' + n + '"]'); }, o = function (n) { return w.querySelector('[data-out="' + n + '"]'); };
    ['inversion', 'leads', 'calificados'].forEach(function (n) { formatear(i(n)); i(n).addEventListener('input', function () { pxUnaVez('UsoRecurso', { parte: 'calculadora' }); calc(); }); });
    function calc() {
      var inv = num(i('inversion')), l = num(i('leads')), c = num(i('calificados'));
      o('cpl').textContent = l ? usd(inv / l) : '—';
      o('cplc').textContent = c ? usd(inv / c) : '—';
      var lec = o('lectura');
      if (l && c && c <= l) {
        var veces = (inv / c) / (inv / l), pct = Math.round(c / l * 100);
        lec.textContent = 'Solo el ' + pct + ' % de tus leads hizo una acción. Cada lead que de verdad cuenta te cuesta ' + (Math.round(veces * 10) / 10).toLocaleString('es-CO') + ' veces lo que dice tu informe.';
      } else if (c > l && l) {
        lec.textContent = 'Los leads calificados no pueden ser más que los leads. Revisa los números.';
      } else lec.textContent = '';
    }
    calc();
  }

  var FALTAN = {
    1: 'Sin el costo por lead calificado no sabes si estás pagando por compradores o por curiosos, ni qué señal le estás mandando a Meta.',
    2: 'Sin las ventas por anuncio, le puedes estar aumentando el presupuesto a un falso positivo.',
    3: 'Sin cruzar las respuestas con las ventas, ajustas el filtro y los ángulos adivinando.'
  };

  function senales(w) {
    var tarjetas = [].slice.call(w.querySelectorAll('[data-senal]')), estado = {};
    var res = w.querySelector('[data-out="resultado"]'), conteo = w.querySelector('[data-out="conteo"]'), faltan = w.querySelector('[data-out="faltan"]');
    tarjetas.forEach(function (t) {
      var bs = [].slice.call(t.querySelectorAll('.marca button'));
      bs.forEach(function (b) {
        b.addEventListener('click', function () {
          bs.forEach(function (x) { x.classList.toggle('on', x === b); });
          estado[t.getAttribute('data-senal')] = b.getAttribute('data-r');
          pxUnaVez('UsoRecurso', { parte: 'marcar' });
          pintar();
        });
      });
    });
    function pintar() {
      var claves = Object.keys(estado);
      if (!claves.length) return;
      res.classList.remove('oculto');
      var si = claves.filter(function (k) { return estado[k] === 'si'; }).length;
      var total = tarjetas.length, respondidas = claves.length;
      conteo.textContent = 'Mides ' + si + ' de ' + total + ' señales';
      var f = tarjetas.map(function (t) { return t.getAttribute('data-senal'); }).filter(function (k) { return estado[k] && estado[k] !== 'si'; });
      var html = f.map(function (k) { return '<li>' + esc(FALTAN[k]) + '</li>'; }).join('');
      if (respondidas < total) html += '<li class="pend">Te falta marcar ' + (total - respondidas) + (total - respondidas === 1 ? ' señal.' : ' señales.') + '</li>';
      else if (si === total) html = '<li class="ok">Mides las 3. Ahora la pregunta es qué decisiones estás tomando con esos datos.</li>';
      faltan.innerHTML = html;
      if (respondidas === total) pxUnaVez('CompletoRecurso', { mide: si });
    }
  }

  function masRecursos() {
    var otros = Object.keys(CONFIG.RECURSOS).filter(function (k) { return k !== recurso; });
    if (!otros.length) return '';
    return '<section class="sec"><div class="cont"><h2 class="titulo2">Ver más recursos</h2><div class="pila indice">' +
      otros.map(function (k) { return '<a class="tarjeta" data-lc="otro" data-r="' + k + '" href="' + location.pathname + '?r=' + k + '"><b>' + esc(CONFIG.RECURSOS[k]) + '</b> <span class="flecha">→</span></a>'; }).join('') +
      '</div></div></section>';
  }

  /* ---- armado ---- */
  function bloqueFinal(frase, extra) {
    return '<section class="sec oferta"><div class="cont">' +
      '<span class="etiqueta">Radiografía de Ventas</span>' +
      '<h2>¿Quieres ver estas señales en tu campaña?</h2><p class="frase">' + esc(frase) + '</p>' +
      '<a class="btn" data-lc="cta" href="' + esc(conUtm(CONFIG.OFERTA_URL)) + '" target="_top">' + esc(CONFIG.OFERTA_BOTON) + '</a>' +
      '<p class="nota" style="margin-top:12px">' + esc(CONFIG.OFERTA_NOTA) + '</p></div></section>' + (extra || '') +
      '<footer class="pie">© Cristhian Nuñez · Lancer Agencia</footer>';
  }

  function indice() {
    var base = location.pathname;
    return '<section class="hero"><div class="cont"><span class="etiqueta">Recursos · Cristhian Nuñez</span><h1>Recursos para vender a compradores, no a curiosos</h1></div></section>' +
      '<section class="sec"><div class="cont pila indice">' + Object.keys(CONFIG.RECURSOS).map(function (k) {
        return '<a class="tarjeta" href="' + base + '?r=' + k + '"><b>' + esc(CONFIG.RECURSOS[k]) + '</b> <span class="flecha">→</span></a>';
      }).join('') + '</div></section><footer class="pie">© Cristhian Nuñez · Lancer Agencia</footer>';
  }

  function montar(c, css, html) {
    var raiz = document.createElement('div'); raiz.id = 'lcr';
    var st = document.createElement('style'); st.textContent = css;
    raiz.innerHTML = html;
    var datos = raiz.firstElementChild && raiz.firstElementChild.getAttribute('data-frase') ? raiz.firstElementChild : null;
    if (datos) raiz.insertAdjacentHTML('beforeend', bloqueFinal(datos.getAttribute('data-frase'), masRecursos()));
    c.innerHTML = ''; c.appendChild(st); c.appendChild(raiz);
    if (datos && datos.getAttribute('data-titulo')) document.title = datos.getAttribute('data-titulo') + ' · Cristhian Nuñez';
    [].forEach.call(raiz.querySelectorAll('[data-widget="cpl"]'), cpl);
    [].forEach.call(raiz.querySelectorAll('[data-widget="senales"]'), senales);
    [].forEach.call(raiz.querySelectorAll('[data-lc="otro"]'), function (a) { a.addEventListener('click', function () { px('ClicOtroRecurso', { destino: a.getAttribute('data-r') }); }); });
    [].forEach.call(raiz.querySelectorAll('[data-lc="cta"]'), function (a) { a.addEventListener('click', function () { px('ClicOferta'); }); });
    if (recurso) px('VerRecurso');
    document.documentElement.style.overflowX = 'hidden'; document.body.style.overflowX = 'hidden';
    /* en GHL: quita el padding y el fondo blanco de la seccion, fila y columna que contienen el codigo */
    document.body.style.setProperty('background', '#050b1f', 'important');
    for (var e = c.parentElement; e && e !== document.body; e = e.parentElement) {
      if (/(^|\s)(c-section|c-row|c-column|c-wrapper|inner|bg-section|fullSection|c-custom-code)(\s|$)|hl_page-creator--/.test(e.className || '')) { e.style.setProperty('padding', '0', 'important'); e.style.setProperty('background', 'transparent', 'important'); }
    }
  }

  function iniciar() {
    if (!document.getElementById('lcr-fuentes')) {
      var l = document.createElement('link'); l.id = 'lcr-fuentes'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Space+Grotesk:wght@500;700&display=swap';
      document.head.appendChild(l);
    }
    var todos = document.querySelectorAll('[id="lancer-recursos"]');
    for (var k = 1; k < todos.length; k++) { var w = todos[k].closest('.c-custom-code') || todos[k]; w.style.display = 'none'; }
    var c = todos[0];
    if (!c) { c = document.createElement('div'); c.id = 'lancer-recursos'; if (SCRIPT && SCRIPT.parentNode) SCRIPT.parentNode.insertBefore(c, SCRIPT); else document.body.appendChild(c); }
    recurso = (new URLSearchParams(location.search).get('r') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (recurso && !CONFIG.RECURSOS[recurso]) recurso = '';
    var v = '?v=' + Date.now(), op = { cache: 'no-store' };
    var pCss = fetch(BASE + 'estilos.css' + v, op).then(function (r) { return r.text(); });
    var pHtml = recurso ? fetch(BASE + recurso + '.html' + v, op).then(function (r) { if (!r.ok) throw 0; return r.text(); }) : Promise.resolve(indice());
    Promise.all([pCss, pHtml]).then(function (x) { montar(c, x[0], x[1]); }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
