/*
  Panel de métricas · Lancer Agencia
  El diseño vive aquí y en panel.css. Los números viven en metricas.csv (una fila por día y pieza)
  y lo que no es número diario (estados, embudo, notas) en info.json.
  Para actualizar el informe solo se cambian esos dos archivos: todos los totales se calculan aquí.
  Uso: LancerPanel(contenedor, urlDeLaCarpeta)
*/
window.LancerPanel = function (cont, BASE) {
  'use strict';
  var CADA = 10 * 60 * 1000;
  var IC = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', cerrar: '<path d="M15 6l-6 6 6 6"/>',
    resumen: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    produccion: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 11l6-3.5v9L15 13"/>',
    reels: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M10.5 9.2l4 2.8-4 2.8z"/>',
    dias: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
    archivo: '<path d="M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 4h18v3H3zM10 11h4"/>'
  };
  var SECC = [['resumen', 'Resumen'], ['produccion', 'Producción de contenido'], ['reels', 'Reels pautados'], ['dias', 'Por días'], ['archivo', 'Informes anteriores']];
  var NUM = ['gasto', 'impresiones', 'clics', 'visitas', 'clics_wa', 'registros', 'v3s', 'v15s', 'seguidores'];
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var SEM = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  var raiz = cont.shadowRoot || cont.attachShadow({ mode: 'open' });
  var filas = [], info = null, hoy = '', css = '';
  var est = { s: 'resumen', prod: 'prodcont-v2', reels: 'angulos', dia: null, ancho: false };

  /* ---------- formato ---------- */
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rico(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function miles(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'); }
  function usd(n) { var p = Math.abs(n).toFixed(2).split('.'); return '$' + miles(p[0]) + ',' + p[1]; }
  function usd0(n) { return '$' + miles(n); }
  function pct(a, b, d) { return b ? (100 * a / b).toFixed(d || 0).replace('.', ',') + ' %' : '—'; }
  function cada(g, n) { return n ? usd(g / n) : '—'; }
  function fecha(d) { return new Date(d + 'T12:00:00'); }
  function corta(d) { var f = fecha(d); return f.getDate() + ' ' + MES[f.getMonth()]; }
  function larga(d) { return SEM[fecha(d).getDay()] + ' ' + corta(d); }
  function ast(d) { return d === hoy ? '*' : ''; }
  function corteTxt(c) { var h = +c.slice(11, 13); return corta(c.slice(0, 10)) + ' · ' + (h % 12 || 12) + c.slice(13, 16) + (h < 12 ? ' a. m.' : ' p. m.'); }

  /* ---------- datos ---------- */
  function leerCsv(t) {
    var l = t.trim().split(/\r?\n/), cab = l.shift().split(',');
    return l.map(function (x) { var v = x.split(','), o = {}; cab.forEach(function (k, i) { o[k] = NUM.indexOf(k) < 0 ? v[i] : +(v[i] || 0); }); return o; });
  }
  function de(f) { return filas.filter(function (r) { return Object.keys(f).every(function (k) { return r[k] === f[k]; }); }); }
  function suma(rs) { var o = {}; NUM.forEach(function (k) { o[k] = rs.reduce(function (a, r) { return a + r[k]; }, 0); }); return o; }
  function unicos(rs, k) { var v = []; rs.forEach(function (r) { if (v.indexOf(r[k]) < 0) v.push(r[k]); }); return v; }
  function rango(a, b) { var v = [], f = fecha(a); for (; ;) { var d = f.getFullYear() + '-' + ('0' + (f.getMonth() + 1)).slice(-2) + '-' + ('0' + f.getDate()).slice(-2); if (d > b) return v; v.push(d); f.setDate(f.getDate() + 1); } }
  function esReel(c) { return !/^prodcont/.test(c); }
  function resultado(c, s) {
    if (c === 'prodcont-v2') return [s.registros, s.registros === 1 ? 'registro' : 'registros'];
    if (c === 'prodcont-v1') return [s.clics_wa, s.clics_wa === 1 ? 'clic a WhatsApp' : 'clics a WhatsApp'];
    return [s.v15s, 'vieron 15 s'];
  }

  /* ---------- piezas ---------- */
  function kpi(t, v, de_, barra, cls) { return '<div class="card kpi ' + (cls || '') + '"><div class="eyebrow">' + t + '</div><div class="val">' + v + '</div><div class="of">' + de_ + '</div>' + (barra || '') + '</div>'; }
  function barra(p) { return '<div class="meter"><span style="width:' + Math.min(100, p) + '%"></span></div>'; }
  function barraRef(v, ref) { var m = Math.max(v, ref) * 1.6; return '<div class="meter ' + (v < ref ? 'under' : '') + '"><span style="width:' + 100 * v / m + '%"></span><i style="left:' + 100 * ref / m + '%"></i></div>'; }
  function inversion(g, p) { return p ? kpi('Inversión', usd(g), 'de ' + usd0(p) + ' · ' + pct(g, p) + (g < p ? ' — faltan ' + usd(p - g) : ''), barra(100 * g / p), 'inv') : kpi('Inversión', usd(g), 'Gasto total de la campaña', '', 'inv'); }
  function tabla(cab, cuerpo, cls) { return '<div class="tbl-scroll"><table class="' + (cls || '') + '"><thead><tr>' + cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + cuerpo + '</tbody></table></div>'; }
  function fila(v, cls, at) { return '<tr class="' + (cls || '') + '" ' + (at || '') + '>' + v.map(function (x) { return '<td' + (x === '—' ? ' class="dim"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }
  function tarjeta(t, h, chip) { return '<section class="card"><h2>' + t + (chip ? ' <span class="chip">' + chip + '</span>' : '') + '</h2>' + h + '</section>'; }
  function notas(k) { var n = info.notas[k] || []; return n.length ? tarjeta('Lo que estamos haciendo', '<ol class="steps">' + n.map(function (t, i) { return '<li><span class="n">' + (i + 1) + '</span><p>' + rico(t) + '</p></li>'; }).join('') + '</ol>') : ''; }
  function estado(e) { var c = /^(Activa|En pauta|Termina \d)/.test(e) ? 'act' : /pausa/i.test(e) ? 'watch' : 'wait'; return e ? '<span class="tag ' + c + '">' + esc(e) + '</span>' : ''; }
  function camp(c) { return '<span class="camp"><i class="pt" style="background:' + info.campanas[c].color + '"></i>' + esc(info.campanas[c].nombre) + '</span>'; }
  function cabeza(sobre, titulo, plan) { return '<div class="eyebrow">' + sobre + '</div><h1>' + titulo + '</h1>' + (plan ? '<p class="plan">' + plan.map(function (p) { return '<span>' + p[0] + ' <b>' + esc(p[1]) + '</b></span>'; }).join('') + '</p>' : ''); }
  function subtabs(k, ids) { return '<div class="subtabs" role="group" aria-label="Campaña">' + ids.map(function (c) { return '<button data-sub="' + k + '" data-v="' + c + '" aria-pressed="' + (est[k] === c) + '" class="' + (est[k] === c ? 'on' : '') + '">' + esc(info.campanas[c].corto) + '</button>'; }).join('') + '</div>'; }
  function pie(l) { return '<footer>' + l.concat(['Cifras en USD, salvo lo que diga COP.', '* Día en curso al momento del corte: todavía puede cambiar.']).map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</footer>'; }

  function grafica() {
    var ids = Object.keys(info.campanas), dias = rango(filas.map(function (r) { return r.dia; }).sort()[0], hoy).slice(-31);
    var tot = dias.map(function (d) { return suma(de({ dia: d })).gasto; }), mx = Math.max.apply(null, tot) || 1;
    var paso = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(function (p) { return mx / p <= 4; })[0] || 2000, techo = Math.ceil(mx / paso) * paso, gl = '';
    for (var v = 0; v <= techo; v += paso) gl += '<div class="gl" style="bottom:' + 100 * v / techo + '%"><span>' + usd0(v) + '</span></div>';
    var salto = Math.ceil(dias.length / 7);
    return '<div class="leg">' + ids.map(function (c) { return '<span><i style="background:' + info.campanas[c].color + '"></i>' + esc(info.campanas[c].nombre) + '</span>'; }).join('') + '</div>' +
      '<div class="graf">' + gl + '<div class="cols">' + dias.map(function (d, i) {
        return '<button data-dia="' + d + '" aria-label="' + larga(d) + ': ' + usd(tot[i]) + '. Ver el día">' + ids.map(function (c) { var g = suma(de({ dia: d, campana: c })).gasto; return g ? '<i style="background:' + info.campanas[c].color + ';height:' + 100 * g / techo + '%"></i>' : ''; }).join('') + '</button>';
      }).join('') + '</div><div class="tip"></div></div><div class="ejex">' + dias.map(function (d, i) { return '<span>' + ((dias.length - 1 - i) % salto ? '' : corta(d)) + '</span>'; }).join('') + '</div>';
  }

  /* ---------- secciones ---------- */
  function vResumen() {
    var ids = Object.keys(info.campanas), t = suma(filas), e = info.embudo, k = Object.keys(e);
    function em(x) { return k.reduce(function (a, c) { return a + (e[c][x] || 0); }, 0); }
    var gp = suma(filas.filter(function (r) { return !esReel(r.campana); })).gasto, act = ids.filter(function (c) { return info.campanas[c].estado === 'Activa'; }).length;
    var esc_ = em('escribio') + em('respondio'), ini = filas.map(function (r) { return r.dia; }).sort()[0];
    return cabeza('Métricas de Lancer', 'Resumen de todas las campañas', [['Período', corta(ini) + ' – ' + corta(hoy)], ['Campañas', ids.length], ['Activas', act]]) +
      '<section class="grid g4 g5">' +
      kpi('Inversión', usd(t.gasto), 'Producción ' + usd(gp) + ' · Reels ' + usd(t.gasto - gp), '', 'inv') +
      kpi('Registros', t.registros, 'Formulario de Producción') + kpi('Escribieron', esc_, 'Por WhatsApp') + kpi('Agendaron', em('agendo'), 'Citas de Producción') + kpi('Ventas', em('compro'), 'Precio ' + esc(info.producto.precio)) + '</section>' +
      tarjeta('Inversión por día', grafica()) +
      tarjeta('Por campaña', tabla(['Campaña', 'Inversión', 'Resultado', 'Costo c/u', 'Estado', 'Período', ''], ids.map(function (c) {
        var s = suma(de({ campana: c })), r = resultado(c, s), x = info.campanas[c];
        return fila([camp(c), usd(s.gasto), miles(r[0]) + ' ' + r[1], cada(s.gasto, r[0]), estado(x.estado), corta(x.inicio) + ' – ' + corta(x.fin), '<button class="lnk" data-camp="' + c + '">Ver</button>']);
      }).join('') + fila(['Total', usd(t.gasto), '', '', '', '', ''], 'tot'), 'wide')) + notas('resumen') +
      pie(['Fuente: Meta Ads y registro del embudo en GoHighLevel. Cada campaña busca algo distinto, por eso sus resultados no se suman.']);
  }

  function vProduccion() {
    var c = est.prod, x = info.campanas[c], rs = de({ campana: c }), s = suma(rs), e = info.embudo[c], f = c === 'prodcont-v2', p = info.producto;
    var et = f ? [['Clic en el anuncio', s.clics], ['Visita a la página', s.visitas], ['Se registró', s.registros], ['Respondió', e.respondio], ['Agendó', e.agendo], ['Asistió', e.asistio], ['Compró', e.compro]]
      : [['Clic a WhatsApp', s.clics_wa], ['Escribió', e.escribio], ['Agendó', e.agendo], ['Asistió', e.asistio], ['Compró', e.compro]];
    var lead = f ? 'registros' : 'clics_wa', nl = f ? 'Registros' : 'Clics a WhatsApp', n2 = f ? e.respondio : e.escribio;
    var cab = ['Gasto', 'Clics', 'Visitas', 'Carga página', nl, 'Conv. página', f ? 'Costo registro' : 'Costo clic WA'];
    function cols(o) { return [usd(o.gasto), o.clics, o.visitas, pct(o.visitas, o.clics), o[lead], pct(o[lead], o.visitas), cada(o.gasto, o[lead])]; }
    var dias = rango(x.inicio, f ? (hoy < x.fin ? hoy : x.fin) : x.fin);
    var piezas = unicos(rs, 'pieza').map(function (n) { return [n, suma(de({ campana: c, pieza: n }))]; }).sort(function (a, b) { return b[1].gasto - a[1].gasto; });
    return cabeza('Agendamiento', 'Producción de contenido') + subtabs('prod', ['prodcont-v2', 'prodcont-v1']) +
      '<p class="plan">' + [['Estado', x.estado], ['Período', corta(x.inicio) + ' – ' + corta(x.fin)], ['Diario', usd0(x.diario)], ['Precio', p.precio], ['Público', p.publico], ['Corte', p.corte]].map(function (q) { return '<span>' + q[0] + ' <b>' + esc(q[1]) + '</b></span>'; }).join('') + '</p>' +
      '<section class="grid g4 g6">' + inversion(s.gasto, x.presupuesto) +
      kpi(nl, s[lead], pct(s[lead], s.visitas) + ' de las ' + s.visitas + ' visitas · ' + (s[lead] ? cada(s.gasto, s[lead]) + ' cada uno' : 'sin costo todavía')) +
      kpi(f ? 'Respondieron' : 'Escribieron', n2, s[lead] ? pct(n2, s[lead]) + ' de los ' + (f ? 'registros' : 'clics') : 'Sin registros todavía') +
      kpi('Agendaron', e.agendo, n2 ? pct(e.agendo, n2) + ' de los que escribieron' : 'Sin conversaciones todavía') +
      kpi('Asistieron', e.asistio, e.agendo ? pct(e.asistio, e.agendo) + ' de los que agendaron' : 'Sin citas todavía') + kpi('Ventas', e.compro, 'Precio ' + esc(p.precio)) + '</section>' +
      tarjeta('Embudo', tabla(['Etapa', 'Cantidad', '% paso anterior', '% desde los clics', 'Costo c/u'], et.map(function (q, i) { return fila([q[0], q[1], i ? pct(q[1], et[i - 1][1]) : '—', pct(q[1], et[0][1]), cada(s.gasto, q[1])], q[1] ? '' : 'out'); }).join(''), 'mid')) +
      tarjeta('Día por día', tabla(['Día'].concat(cab), dias.map(function (d) { var o = suma(de({ campana: c, dia: d })); return fila([larga(d) + ast(d)].concat(cols(o)), o.gasto ? '' : 'out'); }).join('') + fila(['Total'].concat(cols(s)), 'tot'), 'wide')) +
      tarjeta('Anuncios', tabla(['Anuncio'].concat(cab, f ? ['Lectura'] : []), piezas.map(function (q) { var t = info.etiquetas[q[0]]; return fila([esc(q[0])].concat(cols(q[1]), f ? [t ? '<span class="tag ' + t[0] + '">' + esc(t[1]) + '</span>' : ''] : [])); }).join(''), 'wide'), s.visitas < 300 ? 'pocos datos todavía' : '') +
      notas(c) + pie(['Fuente: Meta Ads (carga diaria con Adveronix) y registro del embudo en GoHighLevel. Las dos campañas de Producción nunca se suman aquí.']);
  }

  function gr(s) { return [pct(s.v3s, s.impresiones, 1), pct(s.v15s, s.v3s, 1)]; }
  function vReels() {
    var c = est.reels, x = info.campanas[c], s = suma(de({ campana: c })), R = info.referencias, g = 100 * s.v3s / (s.impresiones || 1), t = 100 * s.v15s / (s.v3s || 1), o = info.organico, a = c === 'angulos';
    var h = cabeza('Contenido con pauta', 'Reels pautados') + subtabs('reels', ['angulos', 'promo']) +
      '<p class="plan">' + [['Estado', x.estado], ['Período', corta(x.inicio) + ' – ' + corta(x.fin)], ['Pauta', a ? '$1 al día × 3 días por reel' : '$1 por reel, 24 horas'], ['Objetivo', a ? 'Alcance' : 'Visitas al perfil'], ['Gancho meta', R.gancho + ' %'], ['Retención meta', R.retencion + ' %']].map(function (q) { return '<span>' + q[0] + ' <b>' + esc(q[1]) + '</b></span>'; }).join('') + '</p>' +
      '<section class="grid g4 ' + (a ? 'g5' : '') + '">' + inversion(s.gasto, x.presupuesto) +
      kpi('Gancho · 3 s', pct(s.v3s, s.impresiones, 1), 'Referencia: ' + R.gancho + ' %', barraRef(g, R.gancho)) +
      kpi('Retención · 15 s', pct(s.v15s, s.v3s, 1), 'Referencia: ' + R.retencion + ' % · ' + miles(s.v15s) + ' de ' + miles(s.v3s), barraRef(t, R.retencion));
    if (!a) {
      var al = info.alcance_promo;
      return h + kpi('Seguidores', s.seguidores, 'Atribuidos por Meta a la pauta') + '</section>' +
        tarjeta('Por reel', tabla(['Reel', 'Inversión', 'Alcance', 'Gancho', 'Retención', 'Seguidores'], unicos(de({ campana: c }), 'pieza').map(function (n) { var q = suma(de({ campana: c, pieza: n })); return fila([esc(n), usd(q.gasto), al[n] ? miles(al[n]) : '—'].concat(gr(q), [q.seguidores])); }).join('') + fila(['Total', usd(s.gasto), ''].concat(gr(s), [s.seguidores]), 'tot'), 'wide')) +
        notas(c) + pie(['Fuente: Meta Ads. El alcance total no se suma: una persona puede haber visto varios reels.', 'Gancho = reproducciones de 3 s ÷ impresiones. Retención = llegaron a 15 s (ThruPlay) ÷ reproducciones de 3 s.']);
    }
    var en = info.reels.filter(function (r) { return r.angulo !== 'Fuera'; }), com = en.reduce(function (n, r) { return n + (r.comentarios || 0); }, 0), neto = o.seguidores_ganados - o.seguidores_perdidos;
    h += kpi('Seguidores nuevos', (neto < 0 ? '−' : neto > 0 ? '+' : '') + Math.abs(neto), o.seguidores_ganados + ' ganados · ' + o.seguidores_perdidos + ' perdidos · ' + s.seguidores + ' por pauta') + kpi('Comentarios', com, 'En los reels de la prueba') + '</section>' +
      '<section class="card"><details class="read"><summary><h2 style="margin:0">Lectura</h2><span class="chev">⌄</span></summary><div class="body"><p class="sub">' + rico(info.lectura_angulos) + '</p></div></details></section><div class="two">' +
      tarjeta('Por ángulo', tabla(['Ángulo', 'Inversión', 'Gancho', 'Retención'], unicos(en, 'angulo').map(function (n) {
        var ids = en.filter(function (r) { return r.angulo === n; }).map(function (r) { return r.id; }), q = suma(filas.filter(function (r) { return r.campana === c && ids.indexOf(r.pieza) >= 0; }));
        return fila(q.impresiones ? [n, usd(q.gasto)].concat(gr(q)) : [n, 'Sin pauta', '—', '—']);
      }).join(''))) + notas(c) + '</div>' +
      tarjeta('Por reel', tabla(['Reel', 'Ángulo', 'Alcance org.', 'Gancho org.', 'Alcance pauta', 'Gancho', 'Retención', 'Inversión', 'Com.', 'Estado'], info.reels.map(function (r) {
        var q = suma(de({ campana: c, pieza: r.id }));
        return fila([esc(r.titulo), r.angulo, r.alcance_org == null ? '—' : miles(r.alcance_org), r.gancho_org == null ? '—' : r.gancho_org + ' %', r.alcance_pauta ? miles(r.alcance_pauta) : '—'].concat(gr(q), [q.impresiones ? usd(q.gasto) : '—', r.comentarios == null ? '—' : r.comentarios, estado(r.estado)]), r.angulo === 'Fuera' ? 'out' : '');
      }).join('') + fila(['Total prueba', '', '', '', ''].concat(gr(s), [usd(s.gasto), com, '']), 'tot'), 'wide densa')) +
      pie(['Fuente: Meta Ads (pauta) y Metricool (orgánico de Instagram, leído el ' + corteTxt(o.corte) + ').', 'Gancho = reproducciones de 3 s ÷ impresiones. Retención = llegaron a 15 s (ThruPlay) ÷ reproducciones de 3 s. Gancho org. = 100 − tasa de salto.', 'Seguidores nuevos: los de toda la cuenta, ' + esc(o.seguidores_periodo) + '.']);
    return h;
  }

  function vDias() {
    var ids = Object.keys(info.campanas), dias = rango(filas.map(function (r) { return r.dia; }).sort()[0], hoy).reverse(), d = est.dia, i = dias.indexOf(d);
    if (i < 0) { d = est.dia = dias[0]; i = 0; }
    var rs = de({ dia: d }), s = suma(rs), ant = i + 1 < dias.length ? suma(de({ dia: dias[i + 1] })).gasto : null, con = ids.filter(function (c) { return de({ dia: d, campana: c }).length; });
    var nom = {}; info.reels.forEach(function (r) { nom[r.id] = r.titulo; });
    return cabeza('Todas las campañas', 'Por días') +
      '<div class="navdia"><button data-dia="' + (dias[i + 1] || '') + '" aria-label="Día anterior"' + (dias[i + 1] ? '' : ' disabled') + '>←</button><select aria-label="Elegir día">' + dias.map(function (q) { return '<option value="' + q + '"' + (q === d ? ' selected' : '') + '>' + larga(q) + ast(q) + '</option>'; }).join('') + '</select><button data-dia="' + (dias[i - 1] || '') + '" aria-label="Día siguiente"' + (i ? '' : ' disabled') + '>→</button></div>' +
      '<section class="grid g4">' + kpi('Inversión', usd(s.gasto), ant == null ? 'Primer día' : 'Día anterior: ' + usd(ant)) + kpi('Registros', s.registros, 'Producción · Formulario') + kpi('Clics a WhatsApp', s.clics_wa, 'Producción · WhatsApp') + kpi('Vieron 15 s', miles(s.v15s), 'Reels · de ' + miles(s.v3s) + ' que pasaron de 3 s') + '</section>' +
      tarjeta(larga(d) + ast(d), rs.length ? tabla(['Campaña y pieza', 'Gasto', 'Resultado', 'Costo c/u'], con.map(function (c) {
        var q = suma(de({ dia: d, campana: c })), r = resultado(c, q);
        return fila([camp(c), usd(q.gasto), miles(r[0]) + ' ' + r[1], cada(q.gasto, r[0])], 'tot') + de({ dia: d, campana: c }).map(function (z) { var y = resultado(c, z); return fila([esc(nom[z.pieza] || z.pieza), usd(z.gasto), miles(y[0]) + ' ' + y[1], cada(z.gasto, y[0])], 'out'); }).join('');
      }).join(''), 'mid') : '<p class="sub" style="margin-top:10px">Ese día no corrió ninguna campaña.</p>') +
      tarjeta('Todos los días', tabla(['Día', 'Total'].concat(ids.map(function (c) { return esc(info.campanas[c].corto); }), ['']), dias.map(function (q) {
        return fila([larga(q) + ast(q), usd(suma(de({ dia: q })).gasto)].concat(ids.map(function (c) { var g = de({ dia: q, campana: c }); return g.length ? usd(suma(g).gasto) : '—'; }), ['<button class="lnk" data-dia="' + q + '">Ver</button>']), q === d ? 'sel' : '');
      }).join('') + fila(['Total', usd(suma(filas).gasto)].concat(ids.map(function (c) { return usd(suma(de({ campana: c })).gasto); }), ['']), 'tot'), 'wide'), 'inversión') + pie(['Fuente: Meta Ads.']);
  }

  function vArchivo() {
    return cabeza('Historial', 'Informes anteriores') + info.archivo.map(function (g) { return tarjeta(esc(g.titulo), '<div class="arch">' + g.links.map(function (l) { return '<a target="_top" href="' + enlaceArchivo(l[1]) + '">' + esc(l[0]) + '</a>'; }).join('') + '</div>'); }).join('');
  }
  function enlaceArchivo(i) {
    if (cont.hasAttribute('data-directo')) return /^reels-/.test(i) ? '../reels/' + i.slice(6) + '.html' : '../produccion-contenido/' + i + '.html';
    return location.pathname + '?i=' + i;
  }

  /* ---------- pintar ---------- */
  var VISTA = { resumen: vResumen, produccion: vProduccion, reels: vReels, dias: vDias, archivo: vArchivo };
  function q(s) { return raiz.querySelector(s); }
  function svg(k) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>'; }
  function pintar() {
    var a = est.ancho;
    raiz.innerHTML = '<style>' + css + '</style><div class="lpb conrail' + (a ? ' ancho' : '') + '"><div class="wrap"><header><div class="brand">Lancer<span>.</span> · Cristhian Nuñez</div><span class="chip">Corte: ' + corteTxt(info.corte) + '</span><button class="menu" data-rail aria-expanded="' + a + '">' + svg('menu') + 'Secciones</button></header><main>' + VISTA[est.s]() + '</main></div>' +
      '<div class="velo' + (a ? ' open' : '') + '" data-rail></div><nav class="rail' + (a ? ' open' : '') + '" aria-label="Secciones"><button class="item tog" data-rail aria-expanded="' + a + '" aria-label="' + (a ? 'Minimizar' : 'Abrir') + ' el menú" title="' + (a ? 'Minimizar' : 'Abrir') + ' el menú">' + svg(a ? 'cerrar' : 'menu') + '<span class="txt">Minimizar</span></button>' +
      SECC.map(function (s) { var on = s[0] === est.s; return '<button class="item' + (on ? ' on' : '') + '" data-s="' + s[0] + '" title="' + s[1] + '" aria-label="' + s[1] + '"' + (on ? ' aria-current="page"' : '') + '>' + svg(s[0]) + '<span class="txt">' + s[1] + '</span></button>'; }).join('') + '</nav></div>';
    document.title = SECC.filter(function (s) { return s[0] === est.s; })[0][1] + ' · Métricas Lancer';
  }
  function ir(s) {
    est.s = s;
    if (window.innerWidth < 900) est.ancho = false;
    var p = new URLSearchParams(location.search); p.set('i', s); if (s === 'dias' && est.dia) p.set('d', est.dia); else p.delete('d');
    try { history.replaceState(null, '', location.pathname + '?' + p); } catch (e) { }
    pintar(); window.scrollTo(0, 0);
  }
  raiz.addEventListener('click', function (e) {
    var b = e.target.closest('button,[data-rail]'); if (!b) return;
    var D = b.dataset;
    if ('rail' in D) { est.ancho = !est.ancho; if (window.innerWidth >= 900) try { localStorage.setItem('lancer-panel-ancho', est.ancho ? '1' : ''); } catch (x) { } var y = window.scrollY; pintar(); window.scrollTo(0, y); var t = q('.rail .tog'); if (est.ancho || window.innerWidth >= 900) t.focus({ preventScroll: true }); }
    else if (D.s) ir(D.s);
    else if (D.sub) { est[D.sub] = D.v; pintar(); }
    else if (D.camp) { est[esReel(D.camp) ? 'reels' : 'prod'] = D.camp; ir(esReel(D.camp) ? 'reels' : 'produccion'); }
    else if (D.dia) { est.dia = D.dia; ir('dias'); }
  });
  raiz.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') { est.dia = e.target.value; ir('dias'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && est.ancho && window.innerWidth < 900) { est.ancho = false; pintar(); } });
  function tip(e) {
    var b = e.target.closest && e.target.closest('.cols button'), t = q('.tip'); if (!t) return;
    if (!b) { t.style.display = 'none'; return; }
    var d = b.dataset.dia, h = '<b>' + larga(d) + ast(d) + ' · ' + usd(suma(de({ dia: d })).gasto) + '</b>';
    Object.keys(info.campanas).forEach(function (c) { var g = suma(de({ dia: d, campana: c })).gasto; if (g) h += '<div><i class="pt" style="background:' + info.campanas[c].color + '"></i>' + esc(info.campanas[c].corto) + '<span>' + usd(g) + '</span></div>'; });
    t.innerHTML = h; t.style.display = 'block';
    var W = t.parentElement.clientWidth, x = b.offsetLeft + b.offsetWidth + 6; if (x + t.offsetWidth > W) x = b.offsetLeft - t.offsetWidth - 6;
    t.style.left = Math.max(-24, x) + 'px'; t.style.top = '0';
  }
  raiz.addEventListener('pointerover', tip); raiz.addEventListener('focusin', tip);

  /* ---------- carga ---------- */
  function traer(a) { return fetch(BASE + a + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(a); return r.text(); }); }
  function cargar() {
    return Promise.all([traer('metricas.csv'), traer('info.json'), css || traer('panel.css')]).then(function (r) {
      var n = JSON.parse(r[1]); css = r[2];
      if (info && n.corte === info.corte) return;
      info = n; filas = leerCsv(r[0]); hoy = n.corte.slice(0, 10); pintar();
    });
  }
  var p = new URLSearchParams(location.search), i = p.get('i');
  if (i === 'actual') i = 'produccion';
  if (VISTA[i]) est.s = i;
  est.dia = p.get('d');
  try { est.ancho = window.innerWidth >= 900 && localStorage.getItem('lancer-panel-ancho') === '1'; } catch (e) { }
  cargar().catch(function () { raiz.innerHTML = '<p style="font-family:Arial;padding:24px">No se pudieron cargar las métricas. Recarga la página en un minuto.</p>'; });
  setInterval(function () { cargar().catch(function () { }); }, CADA);
};
