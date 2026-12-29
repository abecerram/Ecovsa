/* 3.185 · Calendario: quién va, quién falta y qué quedó sin hacer. El mes con su día al lado, la semana, el día por horas y una
   cinta de tres meses para moverse. La ficha de cada ruta y los permisos siguen en calendario3120.js.
   Pasar un cliente a una ruta usa lo mismo que Planificar. Maqueta aprobada por Álvaro el 28 dic. */
(function () {
  'use strict';
  var CL = window.CL3120; if (!CL || typeof CAL38 === 'undefined') return;
  var D = null, H = '', T = [], AN = '', CACHE = {}, SEQ = 0, SIG = '', ERR = '', VAN = 0, PEND = 0, TIC = null, A = null, OCUPA = '';
  var DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], DL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], ML = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], LEJOS = 14, SUA = 'cubic-bezier(.22,1,.36,1)';
  var CAPAS = [['r', 'Rutas'], ['q', 'Faltan por programar'], ['p', 'Viajes a planta'], ['m', 'Mantenimiento y documentos'], ['i', 'Inspecciones'], ['c', 'Recordatorios'], ['x', 'Incidencias'], ['f', 'Feriados'], ['u', 'Fumigación']], EVC = { mto: 'm', doc: 'm', ins: 'i', rec: 'c', inc: 'x', nr: 'x', fer: 'f', fum: 'u' }, EVI = { mto: 'llave', doc: 'documento', ins: 'buscar', rec: 'campana', inc: 'alerta', nr: 'alerta', fer: 'bandera', fum: 'fumigacion' };
  var K = window.CALM = { sel: '', marc: {}, raiz: null };
  if (typeof MK_IC !== 'undefined' && !MK_IC.ampliar) MK_IC.ampliar = '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>';
  if (typeof MK_IC !== 'undefined' && !MK_IC.bandera) MK_IC.bandera = '<path d="M5 21V4h13l-2.5 4.5L18 13H5"/>';

  /* ── lo de siempre ── */
  var es = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }, ic = function (n) { return mkSvg_(n); }, q = function (s, r) { return (r || document).querySelector(s); }, qa = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); }, chico = function () { return innerWidth < 760; }, quieto = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var mas = function (f, n) { return new Date(Date.parse(f + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }, dow = function (f) { return new Date(f + 'T12:00:00Z').getUTCDay(); }, dif = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }, hm = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + Math.round(m) % 60).slice(-2); }, mi = function (h) { return +h.slice(0, 2) * 60 + +h.slice(3, 5); };
  var dd = function (f) { return Number(f.slice(8)); }, mes = function (f) { return ML[+f.slice(5, 7) - 1]; }, corto = function (f) { return f === H ? 'hoy' : DS[dow(f)] + ' ' + dd(f) + (f.slice(0, 7) !== H.slice(0, 7) ? ' ' + mes(f).slice(0, 3) : ''); }, largo = function (f) { return DL[dow(f)] + ' ' + dd(f) + ' de ' + mes(f); }, lunes = function (f) { return mas(f, -((dow(f) + 6) % 7)); }, el = function (f) { return f === H ? 'hoy' : 'el ' + corto(f); };
  var may = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }, pl = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); }, kilos = function (n) { return Number(n || 0).toLocaleString('es-PA', { maximumFractionDigits: 1 }) + ' kg'; }, pila = function (s) { return String(s || '').trim().split(/\s+/)[0]; }, igual = function (a, b) { return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase(); };
  var ahora = function () { return CL.clock(Date.now()); };
  var dia = function (f) { return D.dias[f] || { r: [], pl: [], ev: [] }; }, rutas = function (f) { return K.capas.r ? dia(f).r : []; }, planta = function (f) { return K.capas.p ? dia(f).pl : []; }, suya = function (c, f) { return dia(f).ev.filter(function (e) { return e.t === 'nr' && e.c === c; })[0]; }, evs = function (f) { return dia(f).ev.filter(function (e) { return (!EVC[e.t] || K.capas[EVC[e.t]]) && !(e.t === 'nr' && e.c && K.capas.r && dia(f).r.some(function (r) { return !r.fue && r.p.some(function (p) { return p.c === e.c && !p.ok; }); }) && suya(e.c, f) === e); }); }, faltan = function (f) { return K.capas.q ? D.falta.filter(function (x) { return x.f === f; }) : []; };
  var vista = function () { return CAL38.vista; }, camion = function (r) { return r.vr || r.veh || (r.fue ? 'Fuera de ruta' : 'Sin camión'); }, nombre = function (c) { return (D.C[c] || {}).n || 'Cliente ' + c; }, zona = function (c) { return (D.C[c] || {}).z || ''; };
  var hechos = function (r) { return r.p.filter(function (p) { return p.ok; }).length; }, paso = function (r) { return r.f < H || (r.f === H && !!r.cer); }, roja = function (p, r) { return !p.ok && paso(r) && !r.bor && !(p.q && p.q[0] === 'antes'); }, sin = function (r) { return r.p.filter(function (p) { return roja(p, r); }); };
  var salio = function (r) { return !!(hechos(r) || r.ab || r.km || r.fin); };
  /* el estado de la ruta, siempre también en palabras */
  function est(r) {
    var n = hechos(r), s = r.p.length - n, x = sin(r).length;
    if (r.fue) return ['ok', 'Recogido'];
    if (r.bor) return ['bor', r.f < H ? 'No salió' : 'Borrador'];
    if (paso(r)) return x ? ['mal', salio(r) ? x + ' sin hacer' : 'No salió'] : ['ok', 'Completa'];
    if (r.f === H) return !s ? ['ok', 'Completa'] : salio(r) ? ['cur', 'En curso'] : ['pro', 'Programada'];
    return ['pro', 'Programada'];
  }
  var sumaKg = function (r) { return r.p.reduce(function (t, p) { return t + (p.kg || 0); }, 0); };
  function porque(x) { var n = dif(x.v, H), z = zona(x.c), t = x.k === 'arr' ? x.mot + ' ' + el(x.v) : x.mot ? x.mot : n > 0 ? 'Venció hace ' + pl(n, 'día', 'días') : 'Le toca ' + el(x.f); return t + (z ? ' · ' + z : ''); }
  /* dónde quedó un cliente que no se pudo atender */
  function quedo(p) {
    var k = p.q ? p.q[0] : '', f = p.q ? p.q[1] : '';
    return k === 'antes' ? 'Se hizo antes, ' + el(f) : k === 'hecho' ? 'Se hizo ' + el(f) : k === 'va' ? (f === H ? 'Va hoy' : 'Pasa al ' + corto(f)) : k === 'toca' ? 'Le toca ' + el(f) : k === 'baja' ? 'Ya no está en servicio' : k === 'pausa' ? 'En pausa' + (f ? ' hasta el ' + corto(f) : '') : k === 'salto' ? 'Se decidió saltar esa visita' : '';
  }

  /* ── piezas ── */
  var clave = function (x) { return x.c + '|' + x.f; }, mueve1 = function (p, r) { return D.puede && r.id && !r.fue && !r.pla && !p.ok && r.f >= H && !paso(r); };
  function nom(x) { var m = K.marc[clave(x)]; return '<div class="k4-n' + (m ? ' m' : '') + (x.v < H ? ' v' : '') + (D.puede ? '' : ' ve') + '" data-n="' + x.c + '" data-f="' + x.f + '">' + (D.puede ? '<button type="button" class="k4-ck" data-k="marca" aria-pressed="' + !!m + '" aria-label="Elegir ' + es(nombre(x.c)) + '">' + ic('check') + '</button>' : '') + '<span><b>' + es(nombre(x.c)) + '</b><small>' + es(porque(x)) + '</small></span>' + (D.puede ? '<button type="button" class="k4-ir" data-k="elige" aria-label="Pasar ' + es(nombre(x.c)) + ' a una ruta">' + ic('flecha') + '</button>' : '') + '</div>'; }
  function parada(p, r) {
    var s = p.ok ? 'ok' : roja(p, r) ? 'mal' : paso(r) && !r.bor ? 'ant' : 'pro', t = '';
    if (s === 'mal' || s === 'ant') { var g = quedo(p); t = '<small>' + (s === 'mal' ? es(p.mot || 'No se registró el motivo') + '. ' : '') + (g ? es(g) : '<em>Sigue sin fecha</em>') + '</small>'; } else if (p.gu) t = '<small>Guardando…</small>'; else if (p.mot) t = '<small>' + es(p.mot) + '</small>'; var su = !p.ok && !p.gu && suya(p.c, r.f); if (su) t += '<button type="button" class="k4-in" data-k="ev" data-i="' + su.i + '" aria-label="Ver la incidencia de ' + es(nombre(p.c)) + '">Ver incidencia</button>';
    return '<li class="' + s + (p.gu ? ' gu' : '') + '"' + (mueve1(p, r) && !p.gu ? ' data-n="' + p.c + '" data-f="' + r.f + '" data-r="' + es(r.id) + '"' : '') + ' data-p="' + es(r.id || r.cond) + '-' + p.c + '"><i>' + (s === 'ok' || s === 'ant' ? ic('check') : s === 'mal' ? ic('x') : '') + '</i><span><b>' + es(nombre(p.c)) + '</b>' + t + '</span><time>' + (p.ok ? p.vi ? 'Sin desechos' : kilos(p.kg) : r.f >= H ? p.h || '' : '') + '</time></li>';
  }
  function plantaTxt(p) {
    if (p.acta) return [kilos(p.kg) + ' en planta', [p.sal && p.vol ? p.sal + ' a ' + p.vol : p.ab ? 'En curso, salió ' + p.sal : p.h ? 'Acta de las ' + p.h : '', p.km ? p.km + ' km' : '', p.veh].filter(Boolean).join(' · ')];
    return ['Viaje a planta', [p.prog ? (p.bor ? 'En borrador' : 'Programado') + (p.sal ? ', sale ' + p.sal : '') : p.ab ? 'En curso' + (p.sal ? ', salió ' + p.sal : '') : (p.vol ? p.sal + ' a ' + p.vol + ', sin acta' : 'Sin acta'), p.km ? p.km + ' km' : '', p.veh].filter(Boolean).join(' · ')];
  }
  function planta1(p) { var t = plantaTxt(p); return '<button type="button" class="k4-pl' + (p.sin ? ' sin' : '') + '" data-k="acta" data-a="' + es(p.acta || '') + '">' + ic('planta') + '<span><b>' + es(t[0]) + '</b><small>' + es(t[1]) + '</small></span>' + (p.acta ? '<em>Ver acta</em>' : '') + '</button>'; }
  function ev1(e) { var b = ic(EVI[e.t] || 'calendario') + '<span>' + es(e.x) + (e.por ? '<small>' + es(e.por) + '</small>' : '') + '</span>'; return e.a ? '<button type="button" class="k4-ev" data-k="ev" data-i="' + e.i + '">' + b + '</button>' : '<div class="k4-ev no">' + b + '</div>'; }
  function rutaCab(r) {
    var e = est(r), n = hechos(r), s = [r.cond];
    if (r.f < H || (r.f === H && salio(r))) { if (r.ab) s.push(r.f < H ? 'jornada sin cerrar' : 'salió ' + r.sal); else if (r.km) s.push(r.km + ' km' + (r.comp ? ' en la jornada' : '')); if (n) s.push(kilos(sumaKg(r))); } else if (r.sal) s.push('sale ' + r.sal);
    var d = '<span class="k4-rt"><b>' + es(camion(r)) + '</b><small>' + es(s.filter(Boolean).join(' · ')) + '</small></span><span class="k4-re"><b>' + (r.f > H || r.fue ? r.p.length : n + '/' + r.p.length) + '</b><small class="' + e[0] + '">' + e[1] + '</small></span>';
    return r.nv ? '<div class="k4-rc">' + d + '</div>' : '<button type="button" class="k4-rc" data-k="ruta" data-f="' + r.f + '" data-i="' + dia(r.f).r.indexOf(r) + '" aria-label="Abrir la ruta de ' + es(camion(r)) + ' del ' + es(largo(r.f)) + '">' + d + '</button>';
  }
  function barraMarc() { var n = Object.keys(K.marc).length; return n ? '<div class="k4-bm"><span>' + pl(n, 'cliente elegido', 'clientes elegidos') + '</span><button type="button" data-k="suelta">Quitar</button><button type="button" class="p" data-k="elige">Pasar a una ruta</button></div>' : ''; }

  /* ── encabezado ── */
  function cabeza() {
    var v = vista(), a = CAPAS.filter(function (x) { return !K.capas[x[0]]; }).length;
    return '<div class="cl3120-heading"><div><span>Logística</span><h1>Calendario de Logística</h1></div><div class="cl3120-updated" role="status">' + resumen() + '</div></div><div class="cl3120-toolbar"><div class="cl3120-period"><button type="button" class="cl3120-button" data-k="mueve" data-n="-1" aria-label="Período anterior">' + ic('atras') + '</button><button type="button" class="cl3120-button" data-k="mueve" data-n="1" aria-label="Período siguiente">' + ic('flecha') + '</button><h2 id="k4-tit">' + titulo() + '</h2><button type="button" class="cl3120-button" data-k="hoy">Hoy</button></div><div class="cl3120-viewgroup" aria-label="Vista del calendario">' + [['dia', 'Día'], ['sem', 'Semana'], ['mes', 'Mes']].map(function (x) { return '<button type="button" class="cl3120-button" data-k="vista" data-v="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><button type="button" class="cl3120-button k4-mos" data-k="capas" aria-haspopup="true" aria-label="Mostrar u ocultar lo que se ve">' + ic('filtro') + '<span>Mostrar</span>' + (a ? '<i>' + (CAPAS.length - a) + ' de ' + CAPAS.length + '</i>' : '') + '</button><button type="button" class="cl3120-button k4-act" data-k="act" aria-label="Actualizar calendario" title="' + (K.hora ? 'Consultado a las ' + K.hora : '') + '">' + ic('renovar') + '</button></div>' + (ERR ? '<div class="cl3120-error" role="alert">' + es(ERR) + '<button type="button" class="cl3120-button" data-k="act">Reintentar</button></div>' : '');
  }
  function resumen() {
    if (!D) return ''; var m = K.sel.slice(0, 7), t = 0, h = 0, s = 0, v = 0;
    Object.keys(D.dias).forEach(function (f) { if (f.slice(0, 7) !== m) return; dia(f).r.forEach(function (r) { if (r.bor && f < H) return; t += r.p.filter(function (p) { return p.ok || !(p.q && p.q[0] === 'antes'); }).length; h += hechos(r); }); v += dia(f).pl.length; }); D.falta.forEach(function (x) { if (x.f.slice(0, 7) === m) s++; });
    return '<p>' + [t ? '<span data-cu="h">' + h + '</span> de <span data-cu="t">' + t + '</span> clientes hechos' : '', s ? '<b data-cu="s">' + s + '</b><b> ' + (s === 1 ? 'falta' : 'faltan') + ' por programar</b>' : m >= H.slice(0, 7) ? 'todos con ruta' : ''].filter(Boolean).join(' · ') + (v ? '<span class="nw"> · ' + pl(v, 'viaje a planta', 'viajes a planta') + '</span>' : '') + '</p>';
  }
  function titulo() { var v = vista(), f = K.sel; if (v === 'dia') return largo(f); if (v === 'sem') { var a = lunes(f), b = mas(a, 6); return a.slice(0, 7) === b.slice(0, 7) ? dd(a) + ' al ' + dd(b) + ' de ' + mes(b) : dd(a) + ' ' + mes(a).slice(0, 3) + ' al ' + dd(b) + ' ' + mes(b).slice(0, 3); } return may(mes(f)) + ' de ' + f.slice(0, 4); }
  function ponTit() { var t = q('#k4-tit'); if (t) t.textContent = titulo(); }

  /* ── el mes, la semana y el día ── */
  var fin = function (f) { return dow(f) % 6 === 0; }, hay = function (f) { return rutas(f).length || faltan(f).length || planta(f).length || evs(f).length; };
  var clase = function (f) { return (f === H ? ' hoy' : f < H ? ' pas' : '') + (fin(f) ? ' fin' : '') + (f === K.sel ? ' sel' : '') + (hay(f) ? '' : ' nada'); };
  /* cada cliente, un tramo: hecho, por hacer o sin hacer */
  function barra(r) { var ya = 0, cur = r.f === H && est(r)[0] === 'cur'; return '<span class="a-ba" style="--n:' + r.p.length + '">' + r.p.map(function (p, i) { var c = p.ok ? 'ok' : roja(p, r) ? 'mal' : 'pr'; if (c === 'pr' && cur && !ya) { ya = 1; c += ' ya'; } return '<i class="' + c + '" style="--i:' + i + '"></i>'; }).join('') + '</span>'; }
  function bloques(f) {
    var B = {}, Q = faltan(f), R = rutas(f), P = planta(f), E = evs(f);
    if (Q.length) B.q = '<section class="k4-s q' + (dif(H, f) > LEJOS ? ' lj' : '') + '"><h3>Faltan por programar<b data-cu="q' + f + '">' + Q.length + '</b></h3>' + Q.map(nom).join('') + '</section>'; else if (f >= H && K.capas.q) B.q = '<section class="k4-s q"><h3>Faltan por programar</h3><p class="k4-v"><i>' + ic('check') + '</i>' + (R.length ? 'Todos los de este día ya tienen ruta.' : 'Este día no le toca a ningún cliente.') + '</p></section>';
    if (R.length) B.r = '<section class="k4-s r"><h3>' + (f < H ? 'Rutas de ese día' : 'Van en ruta') + '<b data-cu="r' + f + '">' + R.reduce(function (t, r) { return t + r.p.length; }, 0) + '</b></h3>' + R.map(function (r) { return '<div class="k4-ru"' + (destinoOk(r) ? ' data-dest="' + f + '|' + es(r.id) + '"' : '') + '>' + rutaCab(r) + barra(r) + '<ul class="k4-pa">' + r.p.map(function (p) { return parada(p, r); }).join('') + '</ul></div>'; }).join('') + '</section>';
    else if (f >= H && K.capas.r && Q.length && D.puede) B.r = '<section class="k4-s r"><h3>Van en ruta</h3><div class="k4-ru no" data-dest="' + f + '|"><p>Este día todavía no tiene ruta.</p><button type="button" data-k="hazla" data-f="' + f + '">Hacer una con ' + (Q.length === 1 ? 'el que falta' : 'los ' + Q.length + ' que faltan') + '</button></div></section>';
    if (P.length) B.p = '<section class="k4-s p"><h3>Planta</h3>' + P.map(planta1).join('') + '</section>';
    if (E.length) B.e = '<section class="k4-s e"><h3>También ese día</h3>' + E.map(ev1).join('') + '</section>';
    return B;
  }
  var vacio = function (f) { return '<div class="k4-nada">' + ic('calendario') + '<b>' + (fin(f) ? 'Fin de semana, sin rutas' : 'Sin rutas ni clientes') + '</b></div>'; };
  var chPlanta = function (p) { return '<span class="a-p' + (p.prog ? ' pg' : '') + '">' + ic('planta') + (p.acta ? kilos(p.kg) : p.prog ? '<span class="a-ps">Planta</span>' + (p.sal || '') : p.ab ? 'En curso' : 'Sin acta') + '</span>'; };
  function celda(f, m, larga, i) {
    var R = rutas(f), Q = faltan(f), P = planta(f), E = evs(f), h = '<button type="button" class="a-d' + clase(f) + (m && f.slice(0, 7) !== m ? ' otro' : '') + '" style="--c:' + i + '" data-k="dia" data-f="' + f + '"' + (f >= H && D.puede ? ' data-dest="' + f + '|"' : '') + ' aria-label="' + es(largo(f)) + '"' + (f === K.sel ? ' aria-current="date"' : '') + '><span class="a-h"><b>' + dd(f) + '</b>' + (f === H ? '<em>Hoy</em>' : '') + '<i>' + E.filter(function (e) { return e.t !== 'nr'; }).slice(0, 4).map(function (e) { return '<u title="' + es(e.x) + '">' + ic(EVI[e.t] || 'calendario') + '</u>'; }).join('') + '</i></span>';
    R.forEach(function (r) { var s = est(r), n = hechos(r); h += '<span class="a-r ' + s[0] + '"><b>' + es(camion(r)) + '</b><i data-cu="' + es(r.id) + '">' + (f > H || r.fue ? r.p.length : n + '/' + r.p.length) + '</i>' + barra(r) + '</span>'; if (larga) h += '<span class="a-ns">' + r.p.map(function (p) { return '<small class="' + (p.ok ? 'ok' : roja(p, r) ? 'mal' : '') + '">' + es(nombre(p.c)) + '</small>'; }).join('') + '</span>'; });
    if (Q.length) { h += '<span class="a-q' + (dif(H, f) > LEJOS ? ' lj' : '') + '"><span data-cu="q' + f + '">' + Q.length + '</span> ' + (Q.length === 1 ? 'falta' : 'faltan') + '</span>'; if (larga) h += '<span class="a-ns fa">' + Q.map(function (x) { return '<small>' + es(nombre(x.c)) + '</small>'; }).join('') + '</span>'; }
    h += P.map(chPlanta).join('');
    if (larga) E.forEach(function (e) { h += '<span class="a-e">' + es(e.x) + '</span>'; });
    return h + '</button>';
  }
  function panel(f) { var B = bloques(f); return hay(f) ? (B.q || '') + (B.r || '') + (B.p || '') + (B.e || '') : vacio(f); }
  function cabDia(f) { return '<h2>' + (f === H ? 'Hoy, ' + largo(f).toLowerCase() : largo(f)) + '</h2><button type="button" class="a-ver" data-k="abreDia" data-f="' + f + '" aria-label="Ver el día completo">' + ic('ampliar') + '</button>'; }

  /* ── el día por horas: solo lo que tiene hora ── */
  function horas(f) {
    var F = rutas(f).map(function (r) { return { r: r, v: camion(r), p: [] }; }); planta(f).forEach(function (p) { if (!(p.sal || p.h)) return; var x = F.filter(function (y) { return y.v === p.veh; })[0]; if (!x) F.push(x = { v: p.veh, cond: p.cond, p: [] }); x.p.push(p); });
    var h = []; F.forEach(function (x) { if (x.r) { x.h = x.r.p.filter(function (p) { return p.h; }).sort(function (a, b) { return a.h < b.h ? -1 : 1; }); if (x.r.sal) h.push(x.r.sal); if (x.r.fin) h.push(x.r.fin); x.h.forEach(function (p) { h.push(p.h); }); } x.p.forEach(function (p) { h.push(p.sal || p.h); if (p.vol) h.push(p.vol); }); });
    F = F.filter(function (x) { return x.p.length || (x.r && (x.r.sal || x.h.length)); }); if (!h.length || !F.length || (!F.some(function (x) { return x.p.length || x.h.length; }))) return '';
    var ah = ahora(), hoy = f === H; h.sort(); var a0 = Math.min(6, Math.floor(mi(h[0]) / 120) * 2), a1 = Math.max(18, Math.ceil(Math.max(mi(h[h.length - 1]), hoy ? mi(ah) : 0) / 120) * 2), px = function (t) { return Math.max(0, Math.min(100, (mi(t) - a0 * 60) / ((a1 - a0) * 60) * 100)).toFixed(2) + '%'; }, der = function (t) { return (100 - parseFloat(px(t))).toFixed(2) + '%'; }, re = []; for (var i = a0; i <= a1; i += 2) re.push(i);
    var veo = hoy && mi(ah) >= a0 * 60 && mi(ah) <= a1 * 60;
    return '<div class="h-ca" style="--se:' + 200 / (a1 - a0) + '%;--f:' + F.length + '">' + F.map(function (x) {
      var r = x.r, e = r && est(r), ya = 0, cur = e && e[0] === 'cur', L = r ? x.h : [], u = L.filter(function (p) { return p.ok; }).pop(), ini = r && (r.sal || (L[0] || {}).h), fi = r && (r.fin || (L.length ? L[L.length - 1].h2 || L[L.length - 1].h : ini));
      return '<div class="h-fi"><div class="h-qu"><b>' + es(pila(r ? r.cond : x.cond) || x.v) + '</b><small>' + es(x.v) + '</small></div><div class="h-li">' + (ini && fi > ini ? '<s style="left:' + px(ini) + ';right:' + der(fi) + '"></s>' : '') + (u && u.h > ini ? '<s class="he" style="left:' + px(ini) + ';right:' + der(u.h) + '"></s>' : '') + L.map(function (p, i) { var c = p.ok ? 'ok' : roja(p, r) ? 'mal' : 'pr'; if (c === 'pr' && cur && !ya) { ya = 1; c += ' ya'; } return '<i class="' + c + '" style="left:' + px(p.h) + ';--i:' + i + '" data-p="' + es(r.id || r.cond) + '-' + p.c + '"><span>' + es(nombre(p.c)) + '<em>' + p.h + '</em></span></i>'; }).join('') + x.p.map(function (p) { var a = p.sal || p.h; return '<button type="button" class="h-pl' + (p.prog ? ' pg' : '') + '" data-k="acta" data-a="' + es(p.acta || '') + '" style="left:' + px(a) + (p.vol && p.vol > a ? ';width:' + (parseFloat(px(p.vol)) - parseFloat(px(a))).toFixed(2) + '%' : '') + '" aria-label="' + es(plantaTxt(p).join(', ')) + '">' + ic('planta') + '<span>' + (p.acta ? kilos(p.kg) : p.prog ? 'Sale ' + p.sal : p.ab ? 'En curso' : 'Sin acta') + '</span></button>'; }).join('') + '</div><div class="h-es ' + (e ? e[0] : '') + '">' + (e ? e[1] : 'Solo planta') + '</div></div>';
    }).join('') + '<div class="h-re"><span></span><div>' + re.map(function (x) { return '<b' + (veo && Math.abs(x * 60 - mi(ah)) < 96 * (a1 - a0) / 12 ? ' class="ce"' : '') + ' style="left:' + (x - a0) / (a1 - a0) * 100 + '%">' + x + ':00</b>'; }).join('') + (veo ? '<em class="h-ah" style="left:' + px(ah) + '">' + ah + '</em>' : '') + '</div><span></span></div></div>';
  }

  /* ── la cinta: tres meses a la vista y una ventana que se desliza ── */
  function lente() { var v = vista(), f = K.sel; if (v === 'dia') return [f, f]; if (v === 'sem') { var a = lunes(f); return [a, mas(a, 6)]; } var m = f.slice(0, 7), z = m + '-28'; while (mas(z, 1).slice(0, 7) === m) z = mas(z, 1); return [m + '-01', z]; }
  function cinta() {
    var X = T.map(function (f) { var n = 0, s = 0; rutas(f).forEach(function (r) { if (r.bor && f < H) return; n += r.p.length; s += sin(r).length; }); return [n, s, faltan(f).length]; }), top = X.reduce(function (t, x) { return Math.max(t, x[0] + x[2]); }, 12), k = 100 / top;
    return '<div class="a-br"><div class="b-tr">' + T.map(function (f, i) { var n = X[i][0], s = X[i][1], z = X[i][2]; return '<i class="' + (f === H ? 'hoy' : '') + '"' + (dd(f) === 1 ? ' data-m="' + mes(f) + '"' : '') + '>' + (z ? '<u class="q' + (dif(H, f) > LEJOS ? ' lj' : '') + '" style="height:' + z * k + '%"></u>' : '') + (s ? '<u class="mal" style="height:' + s * k + '%"></u>' : '') + (n - s ? '<u class="' + (f < H ? 'ok' : 'pr') + '" style="height:' + (n - s) * k + '%"></u>' : '') + '</i>'; }).join('') + '<div class="b-ve" role="slider" tabindex="0" aria-label="Desliza para moverte por los días"></div></div></div>';
  }
  function ventana(ya) { var v = q('.b-ve', K.raiz); if (!v) return; var L = lente(), i = Math.max(0, T.indexOf(L[0] < T[0] ? T[0] : L[0])), j = L[1] > T[T.length - 1] ? T.length - 1 : T.indexOf(L[1]); if (ya) v.style.transition = 'none'; v.style.left = 100 * i / T.length + '%'; v.style.width = 100 * (j - i + 1) / T.length + '%'; v.setAttribute('aria-valuetext', largo(K.sel)); if (ya) { v.offsetWidth; v.style.transition = ''; } }
  function desliza() {
    var tr = q('.b-tr', K.raiz), v = q('.b-ve', K.raiz); if (!tr) return;
    v.addEventListener('keydown', function (e) { var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (n) { e.preventDefault(); q('[data-k=mueve][data-n="' + n + '"]', K.raiz).click(); } });
    tr.addEventListener('pointerdown', function (e) {
      if (e.button) return; e.preventDefault(); var r = tr.getBoundingClientRect(), a = v.getBoundingClientRect(), g = e.clientX >= a.left - 4 && e.clientX <= a.right + 4, d = g ? e.clientX - a.left : a.width / 2, id = e.pointerId; OCUPA = 'cinta';
      function en(x) { return Math.max(0, Math.min(r.width - a.width, x - d - r.left)); }
      function mo(x) { v.style.left = en(x) / r.width * 100 + '%'; }
      if (!g) mo(e.clientX); v.classList.add('ag');
      function m(x) { if (x.pointerId !== id) return; v.style.transition = 'none'; mo(x.clientX); var f = T[Math.round((en(x.clientX) + (vista() === 'dia' ? 0 : a.width / 2)) / r.width * T.length - .5)] || K.sel, t = q('#k4-tit'); if (t && f) t.textContent = vista() === 'mes' ? may(mes(f)) + ' de ' + f.slice(0, 4) : vista() === 'sem' ? 'Semana del ' + dd(lunes(f)) + ' de ' + mes(lunes(f)) : largo(f); }
      function s(x) { if (x.pointerId !== id) return; OCUPA = ''; removeEventListener('pointermove', m); removeEventListener('pointerup', s); removeEventListener('pointercancel', s); v.classList.remove('ag'); v.style.transition = ''; var c = (en(x.clientX) + a.width / 2) / r.width * T.length, f = T[Math.max(0, Math.min(T.length - 1, Math.floor(c)))], w = vista(); if (w === 'mes') { if (f.slice(0, 7) === K.sel.slice(0, 7)) return ventana(); f = primero(f.slice(0, 7)); } else if (w === 'sem') { if (lunes(f) === lunes(K.sel)) return ventana(); f = lunes(f); } if (f === K.sel) { ponTit(); return ventana(); } ir(f); }
      addEventListener('pointermove', m); addEventListener('pointerup', s); addEventListener('pointercancel', s);
    });
  }
  /* el día en que se abre un mes: hoy, o su primer día de trabajo */
  function primero(m) { if (m === H.slice(0, 7)) return H; var f = m + '-01'; while (fin(f)) f = mas(f, 1); return f; }

  function antes(L) { if (K.pasado || K.sel < H || !L.length || L[0].slice(0, 7) !== H.slice(0, 7)) return [L, '']; var p = L.filter(function (y) { return y < H; }), s = p.filter(function (y) { return rutas(y).some(function (r) { return sin(r).length; }); }).length; return p.length ? [L.filter(function (y) { return y >= H; }), '<button type="button" class="k4-an" data-k="pasado">' + ic('atras') + 'Ver ' + pl(p.length, 'día anterior', 'días anteriores') + (s ? '<small>' + s + ' con clientes sin hacer</small>' : '') + '</button>'] : [L, '']; }
  function filaTel(y, i) {
    var R = rutas(y), Q = faltan(y), P = planta(y), E = evs(y).filter(function (e) { return e.t !== 'nr'; }), ab = y === K.sel && K.abierto !== 0;
    return '<article class="' + clase(y) + '" style="--c:' + Math.min(i, 14) + '" data-f="' + y + '"' + (y >= H && D.puede ? ' data-dest="' + y + '|"' : '') + '><button type="button" class="a-lc" data-k="abre" data-f="' + y + '" aria-expanded="' + ab + '"><span class="a-lf"><b>' + dd(y) + '</b><small>' + (y === H ? 'hoy' : DS[dow(y)]) + '</small></span><span class="a-lt">' + (R.length ? R.map(function (r) { var s = est(r); return '<span class="a-r ' + s[0] + '"><b>' + es(camion(r)) + '</b><small>' + s[1] + '</small><i>' + (y > H || r.fue ? r.p.length : hechos(r) + '/' + r.p.length) + '</i>' + barra(r) + '</span>'; }).join('') : Q.length ? '<span class="a-si">Sin ruta</span>' : '') + P.map(function (p) { return '<span class="a-p' + (p.prog ? ' pg' : '') + '">' + ic('planta') + (p.acta ? kilos(p.kg) + ' en planta' : p.prog ? 'Planta' + (p.sal ? ', sale ' + p.sal : '') : p.ab ? 'Planta, en curso' : 'Planta, sin acta') + '</span>'; }).join('') + (E.length ? '<span class="a-e">' + es(E.map(function (e) { return e.x; }).join(' · ')) + '</span>' : '') + (Q.length ? '<span class="a-q' + (dif(H, y) > LEJOS ? ' lj' : '') + '"><span data-cu="q' + y + '">' + Q.length + '</span> ' + (Q.length === 1 ? 'falta' : 'faltan') + '</span>' : '') + '</span>' + ic('flecha') + '</button>' + (ab ? '<div class="a-lb">' + panel(y) + '</div>' : '') + '</article>';
  }
  function per() { var v = vista(), f = K.sel, m = f.slice(0, 7), a = v === 'mes' ? lunes(m + '-01') : lunes(f), L = [], x, i; if (v === 'mes') for (x = a; x.slice(0, 7) <= m || dow(x) !== 1; x = mas(x, 1)) L.push(x); else for (i = 0; i < 7; i++) L.push(mas(a, i)); return L; }
  function cuerpo() {
    if (!D) return '<div class="k4-nada a-dia">' + ic('calendario') + '<b>' + (ERR ? 'Sin información disponible' : 'Consultando el calendario…') + '</b></div>';
    var v = vista(), f = K.sel, m = f.slice(0, 7), L = per();
    if (v === 'dia') { var B = bloques(f); return cinta() + '<div class="a-dia k5-mv" data-f="' + f + '">' + (hay(f) ? horas(f) + '<div class="a-co">' + [B.q, B.r, (B.p || '') + (B.e || '')].filter(Boolean).map(function (y) { return '<div>' + y + '</div>'; }).join('') + '</div>' : vacio(f)) + '</div>'; }
    if (chico()) { L = L.filter(function (y) { return (v === 'sem' || y.slice(0, 7) === m) && (hay(y) || y === f); }); var an = v === 'mes' ? antes(L) : [L, '']; return cinta() + '<div class="a-li k5-mv">' + an[1] + an[0].map(filaTel).join('') + '</div>'; }
    return '<div class="a-g ' + v + '"><section class="a-cal">' + cinta() + '<div class="a-ds">' + ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div><div class="a-m k5-mv">' + L.map(function (y, i) { return celda(y, v === 'mes' ? m : '', v === 'sem', i); }).join('') + '<div class="a-an"></div></div></section><aside class="a-pn"><div class="a-pt">' + cabDia(f) + '</div><div class="a-pc">' + panel(f) + '</div></aside></div>';
  }
  /* mismo mes o misma semana: solo se mueve la marca y cambia el día de al lado */
  function mismo(a, f) { return !chico() && vista() !== 'dia' && per().indexOf(f) >= 0 && (vista() === 'sem' || a.slice(0, 7) === f.slice(0, 7)); }
  function cambiaDia(a, f, d) {
    qa('.a-d.sel', K.raiz).forEach(function (x) { x.classList.remove('sel'); x.removeAttribute('aria-current'); }); var c = q('.a-d[data-f="' + f + '"]', K.raiz), p = q('.a-pc', K.raiz), t = q('.a-pt', K.raiz); if (c) { c.classList.add('sel'); c.setAttribute('aria-current', 'date'); } anillo();
    var pone = function () { t.innerHTML = cabDia(K.sel); p.innerHTML = panel(K.sel); p.scrollTop = 0; }; if (quieto()) return pone();
    var eje = Math.abs(dif(a, f)) >= 7 ? 'Y' : 'X'; p.getAnimations().forEach(function (x) { x.cancel(); });
    p.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate' + eje + '(' + -d * 22 + 'px)' }], { duration: 110, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { this.cancel(); pone(); [].concat(qa('h2', t), qa('.k4-s>h3,.k4-n,.k4-ru,.k4-pl,.k4-ev,.k4-nada,.k4-v', p)).slice(0, 18).forEach(function (e, i) { e.animate([{ opacity: 0, transform: 'translate' + eje + '(' + d * 26 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 22, easing: SUA, fill: 'backwards' }); }); qa('.a-ba>i', p).forEach(function (e) { e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 340, delay: 90 + (+e.style.getPropertyValue('--i')) * 26, easing: SUA, fill: 'backwards' }); }); };
  }
  function anillo(ya) { var r = q('.a-an', K.raiz), c = q('.a-d.sel', K.raiz); if (!r) return; if (!c) { r.style.opacity = 0; return; } if (ya) r.style.transition = 'none'; r.style.cssText += ';opacity:1;width:' + c.offsetWidth + 'px;height:' + c.offsetHeight + 'px;transform:translate(' + c.offsetLeft + 'px,' + c.offsetTop + 'px)'; if (ya) { r.offsetWidth; r.style.transition = ''; } }
  function listo(dir) {
    anillo(1); ventana(dir !== 1 && dir !== -1); desliza(); requestAnimationFrame(function () { anillo(1); });
    var c = q('.a-dia.k5-mv', K.raiz); if (c) c.addEventListener('pointerover', function (e) { var x = e.target.closest('[data-p]'); qa('.lz', c).forEach(function (y) { y.classList.remove('lz'); }); if (x) qa('[data-p]', c).forEach(function (y) { if (y.dataset.p === x.dataset.p) y.classList.add('lz'); }); });
  }

  /* ── los cambios grandes pasan de una forma a la otra ── */
  var VT = 0, vt = null, HT = document.documentElement;
  /* tocar o arrastrar no espera a que termine el efecto: lo corta y sigue en lo que está debajo */
  addEventListener('pointerdown', function (e) {
    if (!vt || !e.isTrusted) return; var t = vt, x = e.clientX, y = e.clientY, id = e.pointerId, real = 0; t.skipTransition();
    function clic(c) { if (c.isTrusted && c.target.closest('button')) real = 1; }
    function sube(u) { if (u.pointerId !== id) return; removeEventListener('pointerup', sube, true); if (Math.hypot(u.clientX - x, u.clientY - y) > 6) return; addEventListener('click', clic, true); setTimeout(function () { removeEventListener('click', clic, true); var o = document.elementFromPoint(x, y), b = o && o.closest('button'); if (!real && b) b.click(); }, 70); }
    addEventListener('pointerup', sube, true);
    t.finished.then(function () { var o = document.elementFromPoint(x, y); if (o && K.raiz && K.raiz.contains(o)) o.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: id, pointerType: e.pointerType, clientX: x, clientY: y, button: e.button })); });
  }, true);
  function nombra(on) { var m = q('#cuerpo>main'), b = m ? m.getBoundingClientRect() : { top: 0, bottom: innerHeight }, L = [['.a-d,.a-dia', function (e) { return 'd' + e.dataset.f; }], ['.a-pn .k4-n,.a-pn li[data-p],.a-dia .k4-n,.a-dia li[data-p],.a-lb .k4-n,.a-lb li[data-p]', function (e) { return 'n' + (e.dataset.n || e.dataset.p.split('-').pop()); }], ['.a-br', function () { return 'k4br'; }], ['.a-pn', function () { return 'k4pn'; }], ['.a-li article', function (e) { return 'l' + e.dataset.f; }]], u = {}; if (/k4-(sig|ant)/.test(HT.className)) L = L.slice(2, 4); L.forEach(function (x) { qa(x[0], K.raiz).forEach(function (e) { var r = e.getBoundingClientRect(), n = x[1](e), ve = on && r.width && r.top > b.top - 4 && r.top < b.bottom - 8 && !u[n]; e.style.viewTransitionName = ve ? n : ''; if (ve) u[n] = 1; }); }); }
  function anima(f, cls) { if (quieto() || !document.startViewTransition || document.hidden) { f(); return; } VT++; HT.classList.add('k4-vt'); if (cls) HT.classList.add(cls); nombra(1); var t = vt = document.startViewTransition(function () { f(); nombra(1); }), z = function () { if (vt === t) vt = null; if (cls) HT.classList.remove(cls); if (!--VT) { HT.classList.remove('k4-vt'); nombra(0); } }; t.finished.then(z, z); t.ready && t.ready.catch(function () {}); }
  var CU = {};
  function cuentas() { qa('[data-cu]', K.raiz).forEach(function (e) { var k = e.dataset.cu, v = e.textContent; if (CU[k] !== undefined && CU[k] !== v && !quieto()) e.animate([{ transform: 'translateY(' + (parseInt(v, 10) > parseInt(CU[k], 10) ? 70 : -70) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: 180, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }); CU[k] = v; }); }
  /* al entrar, los números suben hasta su valor */
  function suben() { if (quieto()) return; qa('.cl3120-updated [data-cu]', K.raiz).forEach(function (e) { var v = +e.textContent, t0 = 0; if (!v) return; e.style.minWidth = e.offsetWidth + 'px'; e.textContent = 0; requestAnimationFrame(function p(t) { t0 = t0 || t; var x = Math.min(1, (t - t0) / 800); if (e.isConnected) { e.textContent = Math.round(v * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(p); } }); }); }
  function pinta(dir) {
    var r = K.raiz, y = q('#cuerpo>main'), t = y ? y.scrollTop : 0, pc = q('.a-pc', r), t2 = pc && !dir ? pc.scrollTop : 0; if (!r) return;
    var f = function () { r.className = 'cal3120 k4 k5' + (dir === 'e' ? ' ent' : ''); r.setAttribute('aria-busy', String(!D && !ERR)); r.innerHTML = cabeza() + '<div class="k4-c">' + cuerpo() + '</div>' + barraMarc(); if (y) y.scrollTop = dir === 'z' || dir === 'e' ? 0 : t; pc = q('.a-pc', r); if (pc && t2) pc.scrollTop = t2; if (D) { listo(dir); if (dir !== 'e') cuentas(); else qa('[data-cu]', r).forEach(function (e) { CU[e.dataset.cu] = e.textContent; }); } };
    if (dir && dir !== 'e') anima(f, dir === 'z' ? 'k4-zoom' : dir > 0 ? 'k4-sig' : 'k4-ant'); else f();
    if (dir === 'e') { suben(); setTimeout(function () { r.classList.remove('ent'); }, 1500); }
  }
  /* ir a un día. Si está fuera de los tres meses cargados, se traen los suyos. */
  function ir(f, dir) {
    var a = K.sel, d = dir === undefined ? (f > a ? 1 : f < a ? -1 : 0) : dir; if (f === a && !dir) return; if (f !== a) K.marc = {}; CAL38.ref = CAL38.sel = f;
    if (f < D.D0 || f > D.D1) { K.sel = f; ponTit(); var c = CACHE[f.slice(0, 7)]; if (c) { pon(c); pinta(d); } else { var s = q('.k5-mv', K.raiz), u = q('.cl3120-updated', K.raiz); if (s) s.style.opacity = .4; if (u) u.innerHTML = '<p>Consultando…</p>'; } carga(c ? 0 : d); return; }
    if (mismo(a, f)) { K.sel = f; cambiaDia(a, f, d); ponTit(); var x = q('.k4-bm', K.raiz); if (x) x.remove(); return; }
    K.sel = f; pinta(d); if (f.slice(0, 7) !== AN) carga(0);
  }

  /* ── traer los datos ── */
  function adapta(r) {
    var v = r.v2, o = { D0: v.d0, D1: v.d1, C: {}, dias: v.dias, falta: v.falta, cam: v.cam, cond: v.cond, puede: !!v.puede, salida: v.salida, H: r.hoy };
    Object.keys(v.cl).forEach(function (id) { var z = v.cl[id][1].toLowerCase(); o.C[id] = { n: v.cl[id][0], z: /sin regi/.test(z) ? '' : z.replace(/(^|\s)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }) }; });
    Object.keys(o.dias).forEach(function (f) { o.dias[f].ev = []; });
    (r.eventos || []).forEach(function (e, i) { var d = o.dias[e.fecha] = o.dias[e.fecha] || { r: [], pl: [], ev: [] }; d.ev.push({ t: e.tipo, x: e.titulo, por: e.por, i: i, c: e.c, a: !!e.incId || ['mto', 'doc', 'ins', 'fum'].indexOf(e.tipo) >= 0 }); });
    return o;
  }
  function pon(x) { D = x.d; H = D.H; AN = x.m; CAL38.r = x.r; T = []; for (var f = D.D0; f <= D.D1; f = mas(f, 1)) T.push(f); Object.keys(K.marc).forEach(function (k) { if (!D.falta.some(function (y) { return clave(y) === k; })) delete K.marc[k]; }); }
  var hoyLocal = function () { return typeof hoyISO === 'function' ? hoyISO() : new Date().toISOString().slice(0, 10); };
  function carga(dir) {
    if (!CL.guard()) return Promise.resolve(); if (SIG !== CL.session()) { SIG = CL.session(); D = null; CACHE = {}; }
    var m = K.sel.slice(0, 7), d = new Date(m + '-01T12:00:00Z'), s = ++SEQ, g = SIG; d.setUTCMonth(d.getUTCMonth() - 1); var a = d.toISOString().slice(0, 10); d.setUTCMonth(d.getUTCMonth() + 3); var b = mas(d.toISOString().slice(0, 10), -1); VAN = 1;
    return CL.call('api_calLogistica', [PIN, a, b, 'v2']).then(CL.checkResponse).then(function (r) {
      if (CL.session() !== g || !CL.allowed()) { CL.guard(); return; } if (s !== SEQ) return; VAN = 0;
      if (!r.v2) throw new Error('El servidor todavía no tiene el Calendario nuevo. Vuelve a intentar en unos minutos.');
      var j = JSON.stringify([r.v2, r.eventos]), nada = D && CACHE[m] && CACHE[m].j === j && AN === m && !PEND && !dir && !ERR; ERR = ''; K.hora = ahora(); CACHE[m] = { m: m, j: j, r: r, get d() { return adapta(JSON.parse(JSON.stringify(this.r))); } };
      /* solo se vuelve a dibujar si algo cambió, y nunca mientras se arrastra o se está eligiendo */
      if (nada) { var c = q('.k4-act', K.raiz); if (c) c.title = 'Consultado a las ' + K.hora; return; } aplica(m, dir);
    }).catch(function (e) { if (CL.session() !== g || s !== SEQ) return; VAN = 0; if (e.login || e.denied) { D = null; CACHE = {}; CL.authorizedError(e); } ERR = e.message; if (D && (K.sel < D.D0 || K.sel > D.D1)) { K.sel = CAL38.ref = AN === H.slice(0, 7) ? H : primero(AN); } if (CL.allowed()) pinta(0); });
  }
  function aplica(m, dir) { if (m !== K.sel.slice(0, 7) || !CACHE[m]) return; if (PEND || COLA) return; if (A || OCUPA || vt) { setTimeout(function () { aplica(m, dir); }, 400); return; } var era = !D; pon(CACHE[m]); if (CL.active()) pinta(era ? 'e' : dir || 0); }
  function late() { clearTimeout(TIC); TIC = setTimeout(function () { if (CL.active() && !document.hidden && !A && !OCUPA && !PEND && !COLA && !VAN) carga(0); late(); }, 60000); }

  /* ── pasar clientes a una ruta: el mismo guardado de Planificar ── */
  var COLA = 0, fila = Promise.resolve(), ITEMS = [];
  function pide(fn) { var a = [].slice.call(arguments, 1), P = window.PUENTE; return new Promise(function (ok, no) { var malo = function (e) { no(new Error(!e || e.reintentable || !e.message ? 'Sin conexión' : e.message.replace(/\.$/, ''))); }; if (P && P.activo && P.guardar) P.guardar.apply(P, [fn, PIN].concat(a)).then(ok, malo); else { var x = google.script.run.withSuccessHandler(ok).withFailureHandler(malo); x[fn].apply(x, [PIN].concat(a)); } }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'No se pudo guardar'); return r; }); }
  function destinoOk(r) { return D.puede && r.id && !r.fue && !r.pla && r.f >= H && !paso(r) && !r.nv; }
  var tope = function (v) { var c = D.cam.filter(function (x) { return igual(x.p, v); })[0]; return c ? c.tope : 0; };
  /* un camión y un conductor libres ese día */
  function libre(f) { var R = dia(f).r.filter(function (r) { return !r.fue; }), oc = R.map(function (r) { return r.cond; }), P = D.cond.filter(function (c) { return !oc.some(function (o) { return igual(o, c); }); }); if (!P.length) return null; var v = D.cam.filter(function (c) { return !c.blo && !R.some(function (r) { return igual(r.veh, c.p) || igual(r.vr, c.p); }); }).sort(function (a, b) { return (P.some(function (p) { return igual(p, b.cond); }) - P.some(function (p) { return igual(p, a.cond); })) || b.n - a.n; })[0]; if (!v) return null; return { veh: v.p, cond: P.filter(function (p) { return igual(p, v.cond); })[0] || P[0] }; }
  function deItem(e) { var c = +e.dataset.n, f = e.dataset.f, x = e.dataset.r ? null : D.falta.filter(function (y) { return y.c === c && y.f === f; })[0]; return e.dataset.r ? { c: c, f: f, r: e.dataset.r } : x; }
  var marcados = function () { return D.falta.filter(function (x) { return K.marc[clave(x)]; }); };
  function problema(I, r) {
    if (I.some(function (x) { return x.k === 'ped'; }) && !r.bor) return 'Lo pidió en el portal: elige una ruta en borrador';
    var ya = I.filter(function (x) { return r.p.some(function (p) { return p.c === x.c; }); }).length, t = tope(r.veh); if (ya === I.length) return 'Ya va en esta ruta'; if (t && r.p.length + I.length - ya > t) return 'Pasa del máximo del camión, ' + t + ' clientes'; return '';
  }
  function destinos(I, solo) {
    var L = [], f = solo || I[0].f, n = 0, z = I.map(function (x) { return zona(x.c); }); if (!solo) f = f < H || dif(H, f) <= 6 ? H : mas(f, -2);
    for (; n < (solo ? 1 : 6) && f <= D.D1; f = mas(f, 1)) {
      var R = dia(f).r.filter(destinoOk); if (!solo && !R.length && (fin(f) || dia(f).ev.some(function (e) { return e.t === 'fer'; }))) continue; n++;
      R.forEach(function (r) { L.push({ f: f, r: r, no: problema(I, r), z: r.p.filter(function (p) { return zona(p.c) && z.indexOf(zona(p.c)) >= 0; }).length }); });
      var v = libre(f); if (v && !(f === H && mi(ahora()) > 840) && !I.some(function (x) { return x.r; })) L.push({ f: f, v: v }); else if (v && I.length === 1 && I[0].r && !dia(f).r.some(function (r) { return !r.fue; })) L.push({ f: f, v: v });
    }
    return L;
  }
  function elige(I, ancla, solo) {
    if (!I.length) return; var L = destinos(I, solo), u = '', uno = I.length === 1, h = '<h3>' + (uno ? es(nombre(I[0].c)) : I.length + ' clientes') + '</h3><p>¿A qué ruta ' + (uno ? 'pasa' : 'pasan') + '?</p><div class="k4-ds">'; ITEMS = I;
    L.forEach(function (x) { if (x.f !== u) { h += '<h4>' + (x.f === H ? 'Hoy, ' + largo(x.f).toLowerCase() : largo(x.f)) + '</h4>'; u = x.f; } var zs = !x.no && x.z ? pl(x.z, 'cliente', 'clientes') + (uno ? ' en ' + zona(I[0].c) : ' de las mismas zonas') : ''; h += '<button type="button" data-k="pasa" data-f="' + x.f + '" data-r="' + es(x.r ? x.r.id : '') + '" data-v="' + es(x.v ? x.v.veh : '') + '" data-o="' + es(x.v ? x.v.cond : '') + '"' + (x.no ? ' disabled' : '') + '><b>' + es(x.r ? x.r.veh : x.v.veh) + '</b><span>' + (x.r ? es(est(x.r)[0] === 'cur' ? 'En curso, ' + hechos(x.r) + ' de ' + x.r.p.length : pl(x.r.p.length, 'cliente', 'clientes') + (x.r.bor ? ', borrador' : x.r.sal ? ', sale ' + x.r.sal : '')) + (x.no ? '<small class="no">' + es(x.no) + '</small>' : zs ? '<small>' + es(zs) + '</small>' : '') : 'Ruta nueva con ' + es(pila(x.v.cond))) + '</span>' + ic('flecha') + '</button>'; });
    if (!L.length) h += '<p>' + (solo ? 'Ese día no hay una ruta abierta ni un conductor libre. Prueba otro día.' : 'No hay rutas abiertas ni conductores libres en los próximos días.') + '</p>';
    globo(h + '</div>', ancla, 'k4-el');
  }
  /* antes de tocar una ruta que el conductor ya tiene, se avisa */
  function pregunta(I, f, r, pub, ancla, si) { K.si = si; globo('<h3>La ruta ya está publicada</h3><p>' + (I.length === 1 ? '<b>' + es(nombre(I[0].c)) + '</b> ' + (I[0].r ? 'pasa' : 'queda') : '<b>' + I.length + ' clientes</b> quedan') + ' ' + es(el(f)) + '. A ' + pub.map(function (c) { return '<b>' + es(c) + '</b>'; }).join(' y a ') + ' le cambia la ruta en su teléfono.</p><div class="k4-sn"><button type="button" data-k="no">Cancelar</button><button type="button" class="p" data-k="si">Sí, pasar</button></div>', ancla, 'k4-pr'); }
  function pasa(I, f, rid, v, ancla) {
    var r = rid && dia(f).r.filter(function (x) { return x.id === rid; })[0]; if (rid && !r) return; if (r) { var no = problema(I, r); if (no) { aviso(no + '.'); return; } I = I.filter(function (x) { return !r.p.some(function (p) { return p.c === x.c; }); }); if (!I.length) return; }
    var pub = []; [r].concat(I.map(function (x) { return x.r && ruta(x.r); })).forEach(function (x) { if (x && !x.bor && pub.indexOf(x.cond) < 0) pub.push(x.cond); }); var hacer = function () { cierra(); hazlo(I, f, r, v); };
    if (pub.length) pregunta(I, f, r, pub, ancla || q('.a-d[data-f="' + f + '"]', K.raiz) || K.raiz, hacer); else hacer();
  }
  function ruta(id) { var y = null; Object.keys(D.dias).forEach(function (f) { D.dias[f].r.forEach(function (r) { if (r.id && r.id === id) y = r; }); }); return y; }
  function hazlo(I, f, r, v) {
    var de = {}, nueva = !r, op = { fal: D.falta, I: I, f: f, r: r ? r.id : '', nueva: nueva, veh: r ? r.veh : v.veh, cond: r ? r.cond : v.cond, ok: [], mal: [] };
    I.forEach(function (x) { var e = q('.k4 [data-n="' + x.c + '"][data-f="' + x.f + '"]'); if (e) de[x.c] = e.getBoundingClientRect(); if (x.r) { var o = ruta(x.r); x.ord = o.p.map(function (p) { return p.c; }); x.de = [o, o.p.slice(), D.dias[x.f].r.slice()]; o.p = o.p.filter(function (p) { return p.c !== x.c; }); if (!o.p.length) D.dias[x.f].r = D.dias[x.f].r.filter(function (y) { return y !== o; }); } });
    if (nueva) { r = { id: 'nueva', nv: 1, f: f, veh: v.veh, cond: v.cond, sal: '', fin: '', bor: 1, p: [] }; (D.dias[f] = D.dias[f] || { r: [], pl: [], ev: [] }).r.push(r); }
    I.forEach(function (x) { r.p.push({ c: x.c, h: '', ok: 0, gu: 1 }); }); D.falta = D.falta.filter(function (x) { return I.indexOf(x) < 0; }); op.en = r; K.marc = {}; anima(function () { pinta(0); });
    /* el nombre viaja hasta su ruta */
    setTimeout(function () { var a = f !== K.sel && q('.k4 .a-d[data-f="' + f + '"],.k4 .a-li [data-f="' + f + '"]'); if (!a || quieto()) return; var z = a.getBoundingClientRect(); I.forEach(function (y, i) { var o = de[y.c]; if (!o) return; var x = document.createElement('div'); x.className = 'k4-vuela'; x.textContent = nombre(y.c); x.style.cssText = 'left:' + o.left + 'px;top:' + o.top + 'px'; document.body.append(x); x.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (z.left + z.width / 2 - o.left - 60) + 'px,' + (z.top + Math.min(z.height / 2, 60) - o.top) + 'px) scale(.7)', opacity: .2 }], { duration: 620, delay: i * 70, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).onfinish = function () { x.remove(); }; }); setTimeout(function () { a.classList.add('k4-cae'); setTimeout(function () { a.classList.remove('k4-cae'); }, 1100); }, 520); }, 60);
    encola(function () { return guarda(op); }, function () { queda(op); cuenta(op); });
  }
  /* lo guardado deja de decir «Guardando…» y lo que no pasó vuelve a su sitio, aunque no haya red para leer de nuevo */
  function queda(op) {
    var r = op.en, no = op.mal.map(function (y) { return y[0]; }); if (op.ok.length && op.r) { r.id = op.r; r.nv = 0; }
    r.p = r.p.filter(function (p) { if (!p.gu) return true; if (op.ok.some(function (x) { return x.c === p.c; })) { p.gu = 0; return true; } return !no.some(function (x) { return x.c === p.c; }); });
    if (!r.p.length && op.nueva) D.dias[op.f].r = D.dias[op.f].r.filter(function (y) { return y !== r; });
    no.forEach(function (x) { if (x.r) { var o = x.de[0]; if (D.dias[x.f].r.indexOf(o) < 0) D.dias[x.f].r = x.de[2]; o.p = x.de[1].filter(function (p) { return p.c === x.c || o.p.indexOf(p) >= 0; }); } });
    D.falta = op.fal.filter(function (x) { return D.falta.indexOf(x) >= 0 || no.indexOf(x) >= 0; }); if (CL.active()) anima(function () { pinta(0); });
  }
  /* un guardado a la vez, en orden; al terminar se vuelve a leer lo que quedó en el servidor */
  function encola(fn, luego) { COLA++; PEND++; fila = fila.then(fn).catch(function (e) { aviso(e.message + '.'); }).then(function () { COLA--; CACHE = {}; CL.olvida(); if (luego) luego(); if (!COLA) { PEND = 0; return carga(0).then(function () { if (D && CL.active() && !A && !OCUPA && q('.gu', K.raiz)) pinta(0); }); } }); return fila; }
  async function guarda(op) {
    var I = op.I, x, i, r;
    if (op.nueva && !I.some(function (y) { return y.r; })) {
      var s = mi(D.salida || '07:30'); if (op.f === H) s = Math.max(s, Math.ceil((mi(ahora()) + 30) / 15) * 15);
      try { r = await pide('api_guardarPlan', { fecha: op.f, conductor: op.cond, vehiculo: op.veh, horaSalida: hm(s), estadoPlan: 'borrador', tipo: 'recoleccion', paradas: I.map(function (y) { return { clienteId: y.c, origen: y.o || '' }; }) }); op.r = r.rutaId; op.ok = I.slice(); } catch (e) { op.mal = I.map(function (y) { return [y, e.message]; }); return; }
      /* lo pedido por el cliente se anota en su solicitud, ya con su ruta */
      for (i = 0; i < I.length; i++) if (I[i].pid) try { await pide(I[i].k === 'ped' ? 'api_planPonerPedida' : 'api_solProgramarExtra', I[i].pid, op.f, op.r); } catch (e) { op.nota = nombre(I[i].c) + ' va en la ruta, pero su solicitud no quedó anotada: ' + e.message; }
      return;
    }
    for (i = 0; i < I.length; i++) { x = I[i]; try {
      if (x.k === 'ped') r = await pide('api_planPonerPedida', x.pid, op.f, op.r); else if (x.k === 'ext') { r = await pide('api_solProgramarExtra', x.pid, op.f, op.r); if (r.yaEstaba) x.ya = 1; } else r = await pide('api_moverParada', x.r || '', x.c, op.f, op.r);
      if (op.nueva && r.destino) { op.r = r.destino.rutaId; op.cond = r.destino.conductor || op.cond; } op.ok.push(x);
    } catch (e) { op.mal.push([x, e.message]); } }
  }
  function cuenta(op) {
    var n = op.ok.length, m = op.mal; if (!n) { aviso(m[0][1] + '. ' + (m.length === 1 ? nombre(m[0][0].c) + ' volvió' : 'Los ' + m.length + ' clientes volvieron') + ' a donde ' + (m.length === 1 ? 'estaba' : 'estaban') + '.', null, 1); return; }
    var t = (n === 1 ? nombre(op.ok[0].c) + ' va ' : n + ' clientes van ') + el(op.f) + ' con ' + op.veh + (op.nueva ? ', en una ruta nueva en borrador' : ''); if (m.length) t += '. ' + (m.length === 1 ? nombre(m[0][0].c) + ' no pasó: ' : m.length + ' no pasaron: ') + m[0][1];
    /* lo pedido en el portal ya le avisó al cliente: eso se cambia pasándolo a otro día */
    var si = op.r && !op.ok.some(function (x) { return x.k === 'ped' || (x.ya && !op.nueva) || (x.r && x.ord.length < 2); }); if (op.nota) t += '. ' + op.nota; aviso(t + '.', si ? function () { encola(function () { return deshace(op); }, null); } : null, m.length);
  }
  async function deshace(op) {
    aviso('Deshaciendo…', null, 1); var x, i, S = [];
    for (i = 0; i < op.ok.length; i++) { x = op.ok[i]; if (x.r) { await pide('api_moverParada', op.r, x.c, x.f, x.r); await ordena(x.r, x.f, x.ord); } else { if (x.k === 'ext') await pide('api_solDeshacerExtra', x.pid); if (x.k !== 'ext' || op.nueva) S.push(x.c); } }
    if (S.length) await saca(op.r, op.f, S); aviso(op.ok.length === 1 ? nombre(op.ok[0].c) + ' volvió a donde estaba.' : 'Los ' + op.ok.length + ' clientes volvieron a donde estaban.');
  }
  async function leeRuta(id, f) { var S = await CL.call('api_planSemana', [PIN, f]).then(CL.checkResponse), y = null; S.dias.forEach(function (d) { d.rutas.forEach(function (r) { if (r.rutaId === id) y = r; }); }); if (!y) throw new Error('Esa ruta ya no está'); return [y, S]; }
  function vuelveA(r, S, f, P) { var c = p42Calc_({ horaSalida: r.horaSalida, paradas: P }, S); return pide('api_guardarPlan', { rutaId: r.rutaId, fecha: f, conductor: r.conductor, vehiculo: r.vehiculo, horaSalida: r.horaSalida || '', estadoPlan: r.estadoPlan, tipo: r.tipo || 'recoleccion', camionOcupadoOk: true, regresoMin: Math.round(c.regreso), paradas: P.map(function (p, i) { return { clienteId: p.clienteId, origen: p.origen || '', horaPlan: plHH_(c.p[i].lleg) }; }) }); }
  async function saca(id, f, ids) { var y = await leeRuta(id, f), r = y[0], P = r.paradas.filter(function (p) { return ids.indexOf(Number(p.clienteId)) < 0; }); if (r.paradas.some(function (p) { return p.hecha; })) throw new Error('Esa ruta ya empezó, no se puede deshacer'); if (P.length === r.paradas.length) return; if (!P.length) return pide('api_borrarPlan', id); return vuelveA(r, y[1], f, P); }
  async function ordena(id, f, ord) { try { var y = await leeRuta(id, f), r = y[0], P = r.paradas.slice(), a = P.map(function (p) { return Number(p.clienteId); }); if (P.some(function (p) { return p.hecha; }) || a.length !== ord.length || a.join() === ord.join()) return; P.sort(function (m, n) { return ord.indexOf(Number(m.clienteId)) - ord.indexOf(Number(n.clienteId)); }); await vuelveA(r, y[1], f, P); } catch (e) { aviso('Volvió, pero quedó al final de su ruta.'); } }

  /* ── avisos con «Deshacer» ── */
  function aviso(m, des, largo) { var t = q('#k4-t'); if (!t) { t = document.createElement('div'); t.id = 'k4-t'; t.setAttribute('role', 'status'); document.body.append(t); t.offsetWidth; } t.textContent = m; if (des) { var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Deshacer'; x.onclick = function () { t.classList.remove('v'); des(); }; t.append(x); } t.classList.add('v'); clearTimeout(t._); var s = function () { t._ = setTimeout(function () { t.classList.remove('v'); }, des ? 9000 : largo ? 6500 : 3500); }; s(); t.onpointerenter = function () { clearTimeout(t._); }; t.onpointerleave = s; }

  /* ── ventanas pequeñas ── */
  function globo(h, ancla, cls) {
    var ya = ancla && ancla.closest('.k4-g'), a = ya && K.anc || ancla.getBoundingClientRect(), av = q('#k4-t'); K.anc = a; if (av && chico()) av.classList.remove('v'); cierra(); qa('.k4-fondo').forEach(function (x) { x.remove(); }); OCUPA = 'globo'; var f = document.createElement('div'); f.className = 'k4-fondo'; f.innerHTML = '<div class="k4-g ' + (cls || '') + '" role="dialog" aria-modal="true">' + h + '</div>'; document.body.append(f); var g = f.firstChild, w = g.offsetWidth, t = g.offsetHeight; g.setAttribute('aria-label', q('h3', g).textContent);
    if (chico()) f.classList.add('ab'); else { var x = Math.min(Math.max(12, a.right - w), innerWidth - w - 12), y = a.bottom + 8 + t > innerHeight - 12 ? Math.max(12, Math.min(a.top - t - 8, innerHeight - t - 12)) : a.bottom + 8; if (y < 12) y = 12; g.style.left = x + 'px'; g.style.top = y + 'px'; }
    K.foco = document.activeElement; g.tabIndex = -1; g.focus({ preventScroll: true });
    f.addEventListener('click', function (e) { if (e.target === f) return cierra(); toca(e); }); f.addEventListener('pointerover', function (e) { var b = e.target.closest('[data-k=pasa]'); mira(b && b.dataset.f); });
  }
  function mira(f) { qa('.k4 .k4-mi').forEach(function (x) { x.classList.remove('k4-mi'); }); if (f) qa('.k4 .a-d[data-f="' + f + '"]').forEach(function (x) { x.classList.add('k4-mi'); }); }
  function cierra() { mira(''); if (OCUPA === 'globo') OCUPA = ''; var L = qa('.k4-fondo:not(.sale)'); L.forEach(function (x) { x.classList.add('sale'); x.style.pointerEvents = 'none'; setTimeout(function () { x.remove(); }, quieto() ? 0 : 170); }); if (L.length && K.foco && K.foco.isConnected) K.foco.focus({ preventScroll: true }); }
  function capas(a) { globo('<h3>Mostrar en el calendario</h3>' + CAPAS.map(function (x) { return '<button type="button" class="k4-cp" data-k="capa" data-c="' + x[0] + '" aria-pressed="' + !!K.capas[x[0]] + '"><i>' + ic('check') + '</i>' + x[1] + '</button>'; }).join(''), a, 'k4-gc'); }

  /* ── tocar ── */
  function toca(e) {
    var b = e.target.closest('[data-k]'); if (!b || K.arrastro || !CL.guard()) return; var k = b.dataset.k, c = b.dataset.c, v = vista(); if (k === 'act') { if (b.disabled) return; b.disabled = true; var s = q('svg', b); if (s && !quieto()) s.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(720deg)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }); CL.olvida(); carga(0).then(function () { b.disabled = false; if (!ERR) aviso('Calendario al día.'); }); return; } if (!D) return;
    var n = b.closest('[data-n]');
    if (k === 'marca') { var x = deItem(n); if (!x) return; c = clave(x); if (K.marc[c]) delete K.marc[c]; else K.marc[c] = 1; n.classList.toggle('m', !!K.marc[c]); b.setAttribute('aria-pressed', !!K.marc[c]); var o = q('.k4-bm', K.raiz); if (o) o.remove(); K.raiz.insertAdjacentHTML('beforeend', barraMarc()); }
    else if (k === 'suelta') { K.marc = {}; pinta(0); }
    else if (k === 'elige') elige(n ? [deItem(n)] : marcados(), b);
    else if (k === 'hazla') elige(D.falta.filter(function (y) { return y.f === b.dataset.f; }), b, b.dataset.f);
    else if (k === 'pasa') pasa(ITEMS, b.dataset.f, b.dataset.r, b.dataset.v ? { veh: b.dataset.v, cond: b.dataset.o } : null, b);
    else if (k === 'no') cierra(); else if (k === 'si') { var si = K.si; K.si = null; if (si) si(); }
    else if (k === 'capas') capas(b);
    else if (k === 'capa') { K.capas[c] = K.capas[c] ? 0 : 1; try { localStorage.setItem('eco_cal38_c', JSON.stringify(K.capas)); } catch (_) { /* sin memoria, vale para esta vez */ } b.setAttribute('aria-pressed', !!K.capas[c]); pinta(0); }
    else if (k === 'pasado') { K.pasado = 1; pinta(0); }
    else if (k === 'dia') ir(b.dataset.f);
    else if (k === 'abreDia') { K.sel = CAL38.ref = b.dataset.f; ponVista('dia'); pinta('z'); }
    else if (k === 'vista') { if (v === b.dataset.v) return; ponVista(b.dataset.v); pinta('z'); }
    else if (k === 'hoy') { ir(H); var hy = q('.a-d.hoy,.a-li .hoy', K.raiz); if (hy && !quieto()) hy.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.045)' }, { transform: 'scale(1)' }], { duration: 480, delay: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    else if (k === 'mueve') { var d = +b.dataset.n, f = K.sel; if (v === 'mes') { var z = new Date(f.slice(0, 7) + '-15T12:00:00Z'); z.setUTCMonth(z.getUTCMonth() + d); f = primero(z.toISOString().slice(0, 7)); } else f = mas(f, d * (v === 'sem' ? 7 : 1)); ir(f, d); }
    else if (k === 'ruta') { var r = dia(b.dataset.f).r[+b.dataset.i]; if (r) CL.openRoute({ fecha: r.f, rutaId: r.id, conductor: r.cond, vehiculo: r.veh }, b, false); }
    else if (k === 'acta') { if (b.dataset.a && typeof abrirActa === 'function') abrirActa(b.dataset.a); else mostrarTab('disposicion'); }
    else if (k === 'ev') CL.eventGo(+b.dataset.i);
    else if (k === 'abre') { var y = b.dataset.f, ig = K.sel === y && b.getAttribute('aria-expanded') === 'true'; anima(function () { K.abierto = ig ? 0 : 1; if (K.sel !== y) K.marc = {}; K.sel = CAL38.ref = y; pinta(0); }); if (!ig) setTimeout(function () { var a = q('.a-li .sel', K.raiz); if (!a) return; var m = q('#cuerpo>main'), r = a.getBoundingClientRect(), w = m.getBoundingClientRect(); if (r.top < w.top || r.top > w.top + 260) m.scrollTo({ top: m.scrollTop + r.top - w.top - 10, behavior: quieto() ? 'auto' : 'smooth' }); }, 430); }
  }
  function ponVista(v) { CAL38.vista = v; try { localStorage.setItem('eco_cal38_v', v); } catch (_) { /* sin memoria, vale para esta vez */ } }

  /* ── arrastrar un nombre hasta un día o un camión ── */
  function zonas(I) { var z = I.map(function (x) { return zona(x.c); }).filter(Boolean); qa('.k4 .a-d[data-dest]').forEach(function (e) { var n = 0; dia(e.dataset.f).r.forEach(function (r) { r.p.forEach(function (p) { if (z.indexOf(zona(p.c)) >= 0) n++; }); }); if (n) { var s = document.createElement('span'); s.className = 'a-zo'; s.textContent = n + ' de la zona'; e.append(s); } }); }
  function arrastre(r) {
    r.addEventListener('pointerdown', function (e) { var n = e.target.closest('[data-n]'); if (!n || !D || !D.puede || e.button || e.target.closest('.k4-ck,.k4-ir')) return; A = { n: n, x: e.clientX, y: e.clientY, id: e.pointerId, t: 0, toque: e.pointerType !== 'mouse' }; if (A.toque) A.t = setTimeout(function () { if (A) { empieza(A.x, A.y); navigator.vibrate && navigator.vibrate(15); } }, 320); });
    function empieza(x, y) { var i = deItem(A.n); if (!i) { A = null; return; } A.I = !i.r && K.marc[clave(i)] ? marcados() : [i]; A.g = document.createElement('div'); A.g.className = 'k4-vuela f'; A.g.innerHTML = '<b>' + es(A.I.length > 1 ? A.I.length + ' clientes' : nombre(i.c)) + '</b><small></small>'; A.g.style.transform = 'translate(' + (x + 14) + 'px,' + (y - 20) + 'px)'; var av = q('#k4-t'); av && av.classList.remove('v'); document.body.append(A.g); A.p = [x, y, x, y, 0]; var G = A; (function bucle() { if (!G.g.isConnected) return; var p = G.p, dx = p[2] - p[0]; p[0] += dx * .28; p[1] += (p[3] - p[1]) * .28; p[4] += (Math.max(-9, Math.min(9, dx * .22)) - p[4]) * .2; G.g.style.transform = 'translate(' + (p[0] + 14) + 'px,' + (p[1] - 20) + 'px) rotate(' + (quieto() ? 0 : p[4]) + 'deg)'; requestAnimationFrame(bucle); })(); zonas(A.I); r.classList.add('k4-arr'); A.n.classList.add('va'); mueve(x, y); }
    function mueve(x, y) { A.p[2] = x; A.p[3] = y; var o = document.elementFromPoint(x, y), t = o && o.closest('[data-dest]'); if (t !== A.d) { A.d && A.d.classList.remove('k4-so'); t && t.classList.add('k4-so'); A.d = t; var g = t && t.dataset.dest.split('|'), R = g ? dia(g[0]).r.filter(function (r) { return destinoOk(r) && (!g[1] || r.id === g[1]); }) : [], sm = q('small', A.g); sm.textContent = !t ? '' : corto(g[0]) + ', ' + (!R.length ? libre(g[0]) ? 'ruta nueva' : 'sin conductor libre' : R.length > 1 ? 'elige el camión al soltar' : problema(A.I, R[0]) || R[0].veh + ' queda con ' + (R[0].p.length + A.I.length)); A.g.classList.toggle('on', !!t); } var y0 = q('#cuerpo>main'), z = y0 && y0.getBoundingClientRect(); if (z) { if (y > z.bottom - 60) y0.scrollTop += 12; else if (y < z.top + 40) y0.scrollTop -= 12; } }
    addEventListener('pointermove', function (e) { if (!A || e.pointerId !== A.id) return; if (!A.g) { var l = Math.hypot(e.clientX - A.x, e.clientY - A.y); if (A.toque) { if (l > 9) { clearTimeout(A.t); A = null; } return; } if (l < 6) return; empieza(e.clientX, e.clientY); if (!A) return; } e.preventDefault(); mueve(e.clientX, e.clientY); }, { passive: false });
    addEventListener('touchmove', function (e) { if (A && A.g) e.preventDefault(); }, { passive: false });
    function fin(no) {
      if (!A) return; clearTimeout(A.t); var a = A; A = null; if (!a.g) return; a.g.remove(); r.classList.remove('k4-arr'); a.n.classList.remove('va'); qa('.k4 .a-zo').forEach(function (x) { x.remove(); }); K.arrastro = 1; setTimeout(function () { K.arrastro = 0; }, 60); if (a.d) a.d.classList.remove('k4-so'); if (no || !a.d) return;
      var t = a.d.dataset.dest.split('|'), R = dia(t[0]).r.filter(destinoOk); if (t[1]) { if (t[1] !== a.I[0].r) pasa(a.I, t[0], t[1], null, a.d); return; } if (a.I[0].r && t[0] === a.I[0].f) return;
      if (R.length === 1 && t[0] !== H) return pasa(a.I, t[0], R[0].id, null, a.d); if (!R.length) { var v = libre(t[0]); return v ? pasa(a.I, t[0], '', v, a.d) : aviso('No hay un conductor libre ' + el(t[0]) + '.'); } elige(a.I, a.d, t[0]);
    }
    addEventListener('pointerup', function (e) { if (A && e.pointerId === A.id) fin(); }); addEventListener('pointercancel', function (e) { if (A && e.pointerId === A.id) fin(1); });
    r.addEventListener('click', function (e) { if (K.arrastro) { e.stopPropagation(); e.preventDefault(); } }, true); r.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-n]') && chico()) e.preventDefault(); });
  }

  /* ── abrir la pantalla ── */
  function monta() { var r = cal38Raiz_(); K.raiz = r; K.capas = CAL38.capas; CAPAS.forEach(function (x) { if (K.capas[x[0]] === undefined) K.capas[x[0]] = 1; }); if (['mes', 'sem', 'dia'].indexOf(CAL38.vista) < 0) CAL38.vista = 'mes'; if (r.dataset.k4) return; r.dataset.k4 = 1; r.addEventListener('click', toca); arrastre(r); var w = innerWidth; addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; if (CL.active() && D) pinta(0); } }); addEventListener('keydown', function (e) { if (e.key === 'Escape' && q('.k4-fondo:not(.sale)')) { e.preventDefault(); cierra(); } }); var lee = function () { if (!document.hidden && CL.active() && !PEND && !OCUPA) carga(0); }; document.addEventListener('visibilitychange', lee); addEventListener('online', lee); }
  K.limpia = function () { D = null; CACHE = {}; SEQ++; cierra(); }; K.error = function (m) { ERR = m; D = null; if (K.raiz) pinta(0); };
  cal38Cargar_ = function () {
    if (!CL.guard()) { CL.antes(); return; } monta(); var hoy = hoyLocal(); if (SIG !== CL.session()) { SIG = CL.session(); D = null; CACHE = {}; } if (!/^\d{4}-\d{2}-\d{2}$/.test(String(CAL38.ref || ''))) CAL38.ref = hoy; K.sel = CAL38.ref; K.marc = {}; ERR = '';
    H = H || hoy; if (D && (D.H !== hoy || K.sel < D.D0 || K.sel > D.D1)) { D = null; CACHE = {}; if (H !== hoy) { if (K.sel === H) K.sel = CAL38.ref = hoy; H = hoy; } } pinta('e'); carga(0); late();
  };
  cal38Pintar_ = function () { if (!CL.guard()) return; if (!K.raiz) return cal38Cargar_(); pinta(0); };
})();
