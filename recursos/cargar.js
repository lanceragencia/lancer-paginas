/*
  Recursos \u00b7 Cristhian Nu\u00f1ez \u00b7 Lancer Agencia
  Una sola p\u00e1gina de GHL (lanceragency.co/recursos) muestra cualquier recurso seg\u00fan el link:
    ?r=costo
    ?r=sistema
    ?r=orden
  Sin ?r muestra la lista. Para agregar uno nuevo: crear recursos/<nombre>.html y sumarlo a RECURSOS.
*/
(function () {
  /* ======== CONFIG ======== */
  var CONFIG = {
    OFERTA_URL: 'https://lanceragency.co/#agenda',
    OFERTA_BOTON: 'Agenda tu Radiograf\u00eda de Ventas',
    OFERTA_NOTA: 'Sin costo. Revisamos tu campa\u00f1a contigo.',
    RECURSOS: {
      costo: 'Las 3 se\u00f1ales que deber\u00edas estar midiendo y casi nadie mide',
      sistema: 'Las 5 preguntas que le har\u00eda a tu equipo',
      orden: 'El checklist para organizar tus procesos antes de automatizar',
      angulos: 'Matriz de \u00e1ngulos para anuncios',
      reels: 'Matriz de \u00e1ngulos para reels'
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
      o('cpl').textContent = l ? usd(inv / l) : '\u2014';
      o('cplc').textContent = c ? usd(inv / c) : '\u2014';
      var lec = o('lectura');
      if (l && c && c <= l) {
        var veces = (inv / c) / (inv / l), pct = Math.round(c / l * 100);
        lec.textContent = 'Solo el ' + pct + ' % de tus leads hizo una acci\u00f3n. Cada lead que de verdad cuenta te cuesta ' + (Math.round(veces * 10) / 10).toLocaleString('es-CO') + ' veces lo que dice tu informe.';
      } else if (c > l && l) {
        lec.textContent = 'Los leads calificados no pueden ser m\u00e1s que los leads. Revisa los n\u00fameros.';
      } else lec.textContent = '';
    }
    calc();
  }

  var FALTAN = {
    1: 'Sin el costo por lead calificado no sabes si est\u00e1s pagando por compradores o por curiosos, ni qu\u00e9 se\u00f1al le est\u00e1s mandando a Meta.',
    2: 'Sin las ventas por anuncio, le puedes estar aumentando el presupuesto a un falso positivo.',
    3: 'Sin cruzar las respuestas con las ventas, ajustas el filtro y los \u00e1ngulos adivinando.'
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
      conteo.textContent = 'Mides ' + si + ' de ' + total + ' se\u00f1ales';
      var f = tarjetas.map(function (t) { return t.getAttribute('data-senal'); }).filter(function (k) { return estado[k] && estado[k] !== 'si'; });
      var html = f.map(function (k) { return '<li>' + esc(FALTAN[k]) + '</li>'; }).join('');
      if (respondidas < total) html += '<li class="pend">Te falta marcar ' + (total - respondidas) + (total - respondidas === 1 ? ' se\u00f1al.' : ' se\u00f1ales.') + '</li>';
      else if (si === total) html = '<li class="ok">Mides las 3. Ahora la pregunta es qu\u00e9 decisiones est\u00e1s tomando con esos datos.</li>';
      faltan.innerHTML = html;
      if (respondidas === total) pxUnaVez('CompletoRecurso', { mide: si });
    }
  }


  /* ---- preguntas (Si / No, resultado por rangos) ---- */
  function preguntas(w) {
    var tarjetas = [].slice.call(w.querySelectorAll('[data-senal]')), estado = {};
    var o = function (n) { return w.querySelector('[data-out="' + n + '"]'); };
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
      o('resultado').classList.remove('oculto');
      var total = tarjetas.length, resp = claves.length;
      var si = claves.filter(function (k) { return estado[k] === 'si'; }).length;
      if (resp < total) {
        o('conteo').textContent = si + ' S\u00ed de ' + total;
        o('lectura').textContent = '';
        o('faltan').innerHTML = '<li class="pend">Te falta marcar ' + (total - resp) + (total - resp === 1 ? ' pregunta.' : ' preguntas.') + '</li>';
        return;
      }
      var lectura = si <= 2 ? 'A tu equipo no le falta experiencia, le falta sistema.'
        : si <= 4 ? 'Tienes partes del sistema, pero nadie mira el camino completo.'
        : 'Tienes sistema. Si igual no vende, ah\u00ed s\u00ed revisa la ejecuci\u00f3n.';
      o('conteo').textContent = lectura;
      o('lectura').textContent = si + ' S\u00ed de ' + total + '.' + (si < total ? ' Lo que le falta a tu sistema:' : '');
      o('faltan').innerHTML = tarjetas.filter(function (t) { return estado[t.getAttribute('data-senal')] !== 'si'; })
        .map(function (t) { return '<li>' + esc(t.getAttribute('data-falta')) + '</li>'; }).join('');
      pxUnaVez('CompletoRecurso', { si: si });
    }
  }

  /* ---- checklist (casillas por proceso, estado por proceso) ---- */
  function checklist(w) {
    var procs = [].slice.call(w.querySelectorAll('[data-proc]')), tocados = {};
    var o = function (n) { return w.querySelector('[data-out="' + n + '"]'); };
    procs.forEach(function (p) {
      [].forEach.call(p.querySelectorAll('.chk'), function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          var on = !b.classList.contains('on');
          b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
          tocados[p.getAttribute('data-proc')] = 1;
          pxUnaVez('UsoRecurso', { parte: 'marcar' });
          pintar();
        });
      });
    });
    function estado(n, t) {
      if (n === t) return ['ok', 'Listo para automatizar'];
      if (n >= t / 2) return ['casi', 'Define lo que falta primero'];
      return ['no', 'Todav\u00eda automatizar\u00edas tu desorden'];
    }
    function pintar() {
      o('resultado').classList.remove('oculto');
      var listos = [];
      o('procs').innerHTML = procs.map(function (p) {
        var t = p.querySelectorAll('.chk').length, n = p.querySelectorAll('.chk.on').length, e = estado(n, t);
        if (e[0] === 'ok') listos.push(p.getAttribute('data-nombre'));
        return '<li class="' + e[0] + '"><b>' + esc(p.getAttribute('data-nombre')) + '</b> <small>' + n + ' de ' + t + '</small><span>' + e[1] + '</span></li>';
      }).join('');
      var total = procs.length;
      o('conteo').textContent = listos.length + ' de ' + total + ' procesos listos para automatizar';
      o('lectura').textContent = listos.length === total ? 'Tus 5 procesos est\u00e1n definidos. Ya puedes automatizarlos con IA, sin perder tu sello.'
        : listos.length ? 'Empieza a automatizar por: ' + listos.join(', ') + '. Los dem\u00e1s, ord\u00e9nalos primero.'
        : 'Todav\u00eda ninguno est\u00e1 listo. Si automatizas hoy, automatizas tu desorden. Empieza por definir lo que no marcaste.';
      if (Object.keys(tocados).length === total) pxUnaVez('CompletoRecurso', { listos: listos.length });
    }
  }

  /* ---- matriz de angulos ---- */
  var ANG = [['deseo', 'Deseo'], ['dolor', 'Dolor'], ['objecion', 'Objeci\u00f3n']];
  var TIPOS = [['t1', 'El que est\u00e1 empezando'], ['t2', 'El que lo intent\u00f3'], ['t3', 'El que llega por otro motivo']];
  var PH = {
    't1-deseo': 'Quiero entender una reuni\u00f3n en ingl\u00e9s sin pedir que me traduzcan', 't1-dolor': 'Me hablan en ingl\u00e9s, digo que s\u00ed con la cabeza y no entend\u00ed nada', 't1-objecion': 'Ya estoy muy grande para aprender otro idioma',
    't2-deseo': 'Quiero terminar un curso por primera vez', 't2-dolor': 'Llevo meses en la app y no s\u00e9 pedir un caf\u00e9', 't2-objecion': 'Ya pagu\u00e9 una academia y no me sirvi\u00f3',
    't3-deseo': 'Quiero pasar la entrevista para el cargo nuevo', 't3-dolor': 'El ascenso se lo dieron al que hablaba ingl\u00e9s', 't3-objecion': 'Trabajo todo el d\u00eda, no tengo tiempo'
  };
  function matriz(w) {
    var CLAVE = 'lcr-matriz-angulos', d = {};
    try { d = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { d = {}; }
    d.v = d.v || {}; d.p = d.p || [];
    var o = function (n) { return w.querySelector('[data-out="' + n + '"]'); };
    var cont = o('casillas');
    cont.innerHTML = TIPOS.map(function (t) {
      return '<div class="grupo" data-t="' + t[0] + '"><b class="g-tit" data-tn="' + t[0] + '">' + esc(t[1]) + '</b><div class="g-cas">' +
        ANG.map(function (a) {
          var k = t[0] + '-' + a[0];
          return '<div class="casilla" data-k="' + k + '"><div class="c-cab"><span class="c-ang">' + esc(a[1]) + '</span>' +
            '<button type="button" class="probar" data-p="' + k + '" aria-pressed="false">Probar</button></div>' +
            '<textarea rows="2" maxlength="160" data-c="' + k + '" placeholder="Ej.: ' + esc(PH[k]) + '"></textarea></div>';
        }).join('') + '</div></div>';
    }).join('');
    var ins = [].slice.call(w.querySelectorAll('[data-in]')), cas = [].slice.call(w.querySelectorAll('[data-c]')), bts = [].slice.call(w.querySelectorAll('[data-p]'));
    ins.forEach(function (i) { i.value = d.v[i.getAttribute('data-in')] || ''; });
    cas.forEach(function (c) { c.value = d.v[c.getAttribute('data-c')] || ''; });
    function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {} }
    function tipo(t) { var n = (d.v[t] || '').trim(); return n || TIPOS.filter(function (x) { return x[0] === t; })[0][1]; }
    function angulo(k) { return ANG.filter(function (a) { return k.split('-')[1] === a[0]; })[0][1]; }
    function cambio(el, attr) {
      el.addEventListener('input', function () { d.v[el.getAttribute(attr)] = el.value; guardar(); pxUnaVez('UsoRecurso', { parte: 'llenar' }); pintar(); });
    }
    ins.forEach(function (i) { cambio(i, 'data-in'); });
    cas.forEach(function (c) { cambio(c, 'data-c'); });
    var aviso = '';
    bts.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-p'), i = d.p.indexOf(k);
        aviso = '';
        if (i > -1) d.p.splice(i, 1);
        else if (d.p.length >= 3) aviso = 'Ya escogiste 3. Quita una para escoger otra.';
        else d.p.push(k);
        guardar(); pxUnaVez('UsoRecurso', { parte: 'probar' }); pintar();
      });
    });
    function texto() {
      var l = ['MATRIZ DE \u00c1NGULOS'];
      if ((d.v.oferta || '').trim()) l.push('Oferta: ' + d.v.oferta.trim());
      TIPOS.forEach(function (t) {
        l.push(''); l.push(tipo(t[0]).toUpperCase());
        ANG.forEach(function (a) { var k = t[0] + '-' + a[0], v = (d.v[k] || '').trim(); l.push((d.p.indexOf(k) > -1 ? '[PROBAR] ' : '') + a[1] + ': ' + (v || '\u2014')); });
      });
      if (d.p.length) { l.push(''); l.push('PARA PROBAR'); d.p.forEach(function (k, n) { l.push((n + 1) + '. ' + tipo(k.split('-')[0]) + ' \u00b7 ' + angulo(k) + ': ' + ((d.v[k] || '').trim() || '\u2014')); }); }
      return l.join('\n');
    }
    function pintar() {
      w.querySelectorAll('[data-tn]').forEach(function (b) { b.textContent = tipo(b.getAttribute('data-tn')); });
      bts.forEach(function (b) { var on = d.p.indexOf(b.getAttribute('data-p')) > -1; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '\u2713 Probar' : 'Probar'; b.closest('.casilla').classList.toggle('elegida', on); });
      var llenas = cas.filter(function (c) { return c.value.trim(); }).length;
      var res = o('resultado');
      if (!llenas && !d.p.length) { res.classList.add('oculto'); return; }
      res.classList.remove('oculto');
      o('conteo').textContent = llenas + ' de 9 casillas \u00b7 ' + d.p.length + ' de 3 para probar';
      var angs = d.p.map(function (k) { return k.split('-')[1]; }), tps = d.p.map(function (k) { return k.split('-')[0]; });
      var unicos = function (a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).length; };
      var lec = aviso;
      if (!lec) {
        if (d.p.length < 3) lec = 'Marca \u201cProbar\u201d en ' + (3 - d.p.length) + (3 - d.p.length === 1 ? ' casilla m\u00e1s' : ' casillas m\u00e1s') + ': un deseo, un dolor y una objeci\u00f3n.';
        else if (unicos(angs) < 3) lec = 'Tus 3 repiten \u00e1ngulo. Para que cada prueba le d\u00e9 a Meta una se\u00f1al distinta, escoge un deseo, un dolor y una objeci\u00f3n.';
        else if (unicos(tps) < 3) lec = 'Bien: tienes un deseo, un dolor y una objeci\u00f3n. Si puedes, rep\u00e1rtelos entre tipos de cliente distintos.';
        else lec = 'Listo: 3 \u00e1ngulos distintos para 3 tipos de cliente. Copia tu matriz y empieza por estos.';
      }
      o('lectura').textContent = lec;
      o('mimatriz').innerHTML = d.p.length ? '<ol>' + d.p.map(function (k) {
        return '<li><small>' + esc(tipo(k.split('-')[0])) + ' \u00b7 ' + esc(angulo(k)) + '</small>' + esc((d.v[k] || '').trim() || 'Casilla sin llenar') + '</li>';
      }).join('') + '</ol>' : '';
      if (d.p.length === 3 && unicos(angs) === 3) pxUnaVez('CompletoRecurso', { llenas: llenas });
    }
    o('copiar').addEventListener('click', function () {
      var t = texto(), ok = function () { o('copiado').textContent = 'Copiada. P\u00e9gala en tus notas o en tu documento de anuncios.'; };
      px('CopiarMatriz');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { manual(t); });
      else manual(t);
    });
    function manual(t) {
      var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select();
      try { document.execCommand('copy'); o('copiado').textContent = 'Copiada. P\u00e9gala en tus notas o en tu documento de anuncios.'; } catch (e) { o('copiado').textContent = 'No se pudo copiar. Selecci\u00f3nala y c\u00f3piala a mano.'; }
      document.body.removeChild(a);
    }
    pintar();
  }

  function masRecursos() {
    var otros = Object.keys(CONFIG.RECURSOS).filter(function (k) { return k !== recurso; });
    if (!otros.length) return '';
    return '<section class="sec"><div class="cont"><h2 class="titulo2">Ver m\u00e1s recursos</h2><div class="pila indice">' +
      otros.map(function (k) { return '<a class="tarjeta" data-lc="otro" data-r="' + k + '" href="' + location.pathname + '?r=' + k + '"><b>' + esc(CONFIG.RECURSOS[k]) + '</b> <span class="flecha">\u2192</span></a>'; }).join('') +
      '</div></div></section>';
  }

  /* ---- armado ---- */
  function bloqueFinal(frase, extra, titulo, dt) {
    dt = dt || {};
    return '<section class="sec oferta"><div class="cont">' +
      '<span class="etiqueta">' + esc(dt.etiqueta || 'Radiograf\u00eda de Ventas') + '</span>' +
      '<h2>' + esc(titulo || '\u00bfQuieres ver estas se\u00f1ales en tu campa\u00f1a?') + '</h2><p class="frase">' + esc(frase) + '</p>' +
      '<a class="btn" data-lc="cta" href="' + esc(conUtm(dt.url || CONFIG.OFERTA_URL)) + '" target="_top">' + esc(dt.boton || CONFIG.OFERTA_BOTON) + '</a>' +
      '<p class="nota" style="margin-top:12px">' + esc(dt.nota || CONFIG.OFERTA_NOTA) + '</p></div></section>' + (extra || '') +
      '<footer class="pie">\u00a9 Cristhian Nu\u00f1ez \u00b7 Lancer Agencia</footer>';
  }

  function indice() {
    var base = location.pathname;
    return '<section class="hero"><div class="cont"><span class="etiqueta">Recursos \u00b7 Cristhian Nu\u00f1ez</span><h1>Recursos para vender a compradores, no a curiosos</h1></div></section>' +
      '<section class="sec"><div class="cont pila indice">' + Object.keys(CONFIG.RECURSOS).map(function (k) {
        return '<a class="tarjeta" href="' + base + '?r=' + k + '"><b>' + esc(CONFIG.RECURSOS[k]) + '</b> <span class="flecha">\u2192</span></a>';
      }).join('') + '</div></section><footer class="pie">\u00a9 Cristhian Nu\u00f1ez \u00b7 Lancer Agencia</footer>';
  }

  function montar(c, css, html) {
    var raiz = document.createElement('div'); raiz.id = 'lcr';
    var st = document.createElement('style'); st.textContent = css;
    raiz.innerHTML = html;
    var datos = raiz.firstElementChild && raiz.firstElementChild.getAttribute('data-frase') ? raiz.firstElementChild : null;
    if (datos) raiz.insertAdjacentHTML('beforeend', bloqueFinal(datos.getAttribute('data-frase'), masRecursos(), datos.getAttribute('data-oferta-titulo'), { etiqueta: datos.getAttribute('data-oferta-etiqueta'), url: datos.getAttribute('data-oferta-url'), boton: datos.getAttribute('data-oferta-boton'), nota: datos.getAttribute('data-oferta-nota') }));
    c.innerHTML = ''; c.appendChild(st); c.appendChild(raiz);
    if (datos && datos.getAttribute('data-titulo')) document.title = datos.getAttribute('data-titulo') + ' \u00b7 Cristhian Nu\u00f1ez';
    [].forEach.call(raiz.querySelectorAll('[data-widget="cpl"]'), cpl);
    [].forEach.call(raiz.querySelectorAll('[data-widget="senales"]'), senales);
    [].forEach.call(raiz.querySelectorAll('[data-widget="preguntas"]'), preguntas);
    [].forEach.call(raiz.querySelectorAll('[data-widget="checklist"]'), checklist);
    [].forEach.call(raiz.querySelectorAll('[data-widget="matriz"]'), matriz);
    [].forEach.call(raiz.querySelectorAll('[data-ir]'), function (a) { a.href = location.pathname + '?r=' + a.getAttribute('data-ir'); a.target = '_top'; a.addEventListener('click', function () { px('ClicOtroRecurso', { destino: a.getAttribute('data-ir') }); }); });
    [].forEach.call(raiz.querySelectorAll('[data-lc="otro"]'), function (a) { a.addEventListener('click', function () { px('ClicOtroRecurso', { destino: a.getAttribute('data-r') }); }); });
    [].forEach.call(raiz.querySelectorAll('[data-lc="cta"]'), function (a) { a.addEventListener('click', function () { px('ClicOferta'); }); });
    if (recurso) px('VerRecurso');
    document.documentElement.style.overflowX = 'hidden'; document.body.style.overflowX = 'hidden';
    /* en GHL: quita el padding y el fondo blanco de la seccion, fila y columna que contienen el codigo */
    var claro = datos && datos.getAttribute('data-tema') === 'claro';
    if (claro) raiz.classList.add('claro');
    document.body.style.setProperty('background', claro ? '#ffffff' : '#050b1f', 'important');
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
