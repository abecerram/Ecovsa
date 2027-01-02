/* 3.188 · Inventario: lo que hay, lo que se pidió, lo que se entregó y todo lo que se movió, en una sola pantalla.
   Reemplaza la pantalla vieja de Inventario y la de Requisiciones. Maqueta aprobada el 28 dic.
   Todo sale de api_invVista; cada cambio va por api_invHacer, que devuelve la vista al día.
   Regla de ISO 45001: ningún equipo de protección sale sin su constancia F-SST-01 firmada, en pantalla o en papel escaneado. */
(function () {
  'use strict';
  var ML = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], DL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var TIPO = { rec: 'Recipientes y bolsas', epp: 'Equipo de protección', otr: 'Otros' }, CATS = ['Limpieza', 'Bioseguridad', 'Repuestos', 'Otro'], PASOS = ['Pedido', 'En Compras', 'Pagado', 'En bodega'], URG = ['Normal', 'Esta semana', 'Urgente'], RQT = { Insumo: 'Insumo', Repuesto: 'Repuesto', Servicio: 'Servicio o reparación', Otro: 'Otro' };
  var H = '', D = { H: '', D0: '', I: [], M: [], Q: [], P: [], E: [], A: [], cat: [], epp: [], motivos: [], puestos: [], lineas: [], camiones: [], equipos: [], pu: {}, ok: false,
    mas: function (f, n) { return new Date(Date.parse(f + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }, dow: function (f) { return new Date(f + 'T12:00:00Z').getUTCDay(); }, dif: function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); } };
  var S = window.INV5 = { v: 'ex', tipo: '', b: '', sel: '', ped: '', quien: 'persona', per: '', cli: '', mov: '', mas: 0, ct: null, raiz: null, D: D };

  /* ── utilidades ── */
  function es(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function ic(n) { return n === 'menos' ? '<svg class="mki" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>' : mkSvg_(n); }
  function chico() { return document.documentElement.classList.contains('i5-ch'); }
  function mide() { var m = q('#cuerpo>main'), a = innerWidth < 760 || m && m.clientWidth < 760; document.documentElement.classList.toggle('i5-ch', !!a); return !!a; }
  function quieto() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function sinT(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function num(n) { return Number(n).toLocaleString('es-PA'); }
  function plata(n) { return 'B/. ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function ins(id) { return D.I.filter(function (i) { return i.id === id; })[0]; }
  function un(i, n) { return n === 1 ? i.u : i.us; }
  function cu(i, n) { return num(n) + ' ' + un(i, n); }
  function pl(n, a, b) { return num(n) + ' ' + (n === 1 ? a : b); }
  function fc(f) { var n = D.dif(f, H); return n === 0 ? 'hoy' : n === 1 ? 'ayer' : n === -1 ? 'mañana' : DS[D.dow(f)] + ' ' + (+f.slice(8)) + ' ' + ML[+f.slice(5, 7) - 1] + (f.slice(0, 4) !== H.slice(0, 4) ? ' ' + f.slice(0, 4) : ''); }
  function fd(f) { return (+f.slice(8)) + ' ' + ML[+f.slice(5, 7) - 1] + (f.slice(0, 4) !== H.slice(0, 4) ? ' ' + f.slice(0, 4) : ''); }
  function may(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function pasa(t) { return !S.b || sinT(t).indexOf(sinT(S.b)) >= 0; }
  function ped(id) { return D.Q.filter(function (p) { return p.id === id; })[0]; }
  function pers(id) { return D.P.filter(function (p) { return p.id === id; })[0]; }
  function cons(id) { return D.E.filter(function (e) { return e.id === id; })[0]; }
  function clientes() { return typeof CLIENTES === 'undefined' ? [] : (CLIENTES || []).map(function (c) { return c.nombre; }).filter(Boolean); }
  /* cómo se dice uno y varios: en la ficha se guarda «cajas», «pares», «unidades» */
  function forma(t) {
    var x = String(t || '').trim().toLowerCase(); if (!x) return ['unidad', 'unidades']; if (/[^a-záéíóúüñ]/.test(x) || x.length < 3) return [x, x];
    if (/s$/.test(x)) return [/ones$/.test(x) ? x.slice(0, -4) + 'ón' : /(dad|red|[aeiou][rnl])es$/.test(x) ? x.slice(0, -2) : x.slice(0, -1), x];
    return [x, /ón$/.test(x) ? x.slice(0, -2) + 'ones' : /[aeiouáéó]$/.test(x) ? x + 's' : x + 'es'];
  }

  /* ── el servidor ── */
  function llama() { var a = [].slice.call(arguments), f = a.shift(); return new Promise(function (ok, no) { var g = google.script.run.withSuccessHandler(ok).withFailureHandler(no); g[f].apply(g, a); }); }
  function pone(v) {
    H = D.H = v.hoy; D.D0 = v.d0; D.ok = true; D.pu = v.puede || {};
    ['I', 'M', 'Q', 'P', 'E', 'A', 'cat', 'epp', 'motivos', 'puestos', 'lineas', 'camiones', 'equipos'].forEach(function (k) { D[k] = v[k] || []; });
    D.I.forEach(function (i) { var f = forma(i.us); i.u = f[0]; i.us = f[1]; });
    D.E.forEach(function (e) { e.as = e.as || []; e.as.forEach(function (x) { x.eq = 1; }); e.todo = e.it.concat(e.as); });      // 3.253: equipo de protección y aseo, en la misma constancia
    var s = ins(S.sel); if (!s || !s.uso) S.sel = (faltaPedir()[0] || D.I.filter(function (i) { return i.uso; })[0] || {}).id || '';
    if (!ped(S.ped)) S.ped = (teToca()[0] || D.Q[0] || {}).id || '';
    if (!pers(S.per)) S.per = (D.P.filter(function (p) { return porC(p).length; })[0] || leToca()[0] || D.P[0] || {}).id || '';
  }
  var VA = null, VEZ = 0;
  function carga() {
    if (VA) return VA; var n = ++VEZ;
    return VA = llama('api_invVista', PIN).then(function (r) { VA = null; if (!r || r.ok === false) throw new Error((r && r.error) || 'No se pudo abrir el inventario'); if (n === VEZ) pone(r); S.hora = Date.now(); }, function () { VA = null; throw new Error('No hubo respuesta. Revisa la señal.'); });
  }
  /* guarda: el botón dice «Guardando», la pantalla cambia solo cuando el servidor ya guardó */
  function guarda(b, tarea, ya) {
    if (b.disabled) return; var t = b.innerHTML; b.disabled = true; b.textContent = 'Guardando'; b.classList.add('gu'); error('');
    function mal(m) { S.va = 0; if (b.isConnected) { b.disabled = false; b.innerHTML = t; b.classList.remove('gu'); } error(m); }
    S.va = 1;
    tarea().then(function (r) { if (!r || r.ok === false) return mal((r && r.error) || 'No se pudo guardar.'); S.va = 0; VEZ++; if (r.vista) pone(r.vista); ya(r); }, function (e) { mal(e && e.mia ? e.message : 'No hubo respuesta. Antes de repetirlo, revisa en Movimientos si quedó anotado.'); if (S.raiz) carga().then(function () { if (!S.ct) pinta(); }, function () {}); });
  }
  function haz(b, acc, d, ya) { guarda(b, function () { return llama('api_invHacer', PIN, acc, d); }, ya); }
  function error(t) { var e = q('.i5-h .i-er') || q('.i-gu .i-er'); if (e) { e.textContent = t; e.hidden = !t; if (t) e.scrollIntoView({ block: 'nearest' }); } else if (t) aviso(t); }
  function aviso(t, des) {
    var a = q('#i5-t'); if (!a) { a = document.createElement('div'); a.id = 'i5-t'; a.setAttribute('role', 'status'); document.body.append(a); }
    a.textContent = t; if (des) { var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Deshacer'; x.onclick = function () { deshace(x, des); }; a.append(x); }
    a.classList.add('v'); clearTimeout(a._); a._ = setTimeout(function () { a.classList.remove('v'); }, des ? 9000 : /respuesta|señal/.test(t) ? 7000 : 3600);
  }
  function quitaAviso() { var a = q('#i5-t'); if (a) a.classList.remove('v'); }
  function deshace(x, des) { clearTimeout(q('#i5-t')._); x.disabled = true; x.textContent = 'Deshaciendo'; var dir = des.que === 'rango' || des.que === 'uso';
    llama('api_invHacer', PIN, dir ? des.que : 'deshacer', des).then(function (r) { if (!r || r.ok === false) return aviso((r && r.error) || 'No se pudo deshacer.'); VEZ++; pone(r.vista); if (S.raiz && !S.ct) pinta(); aviso('Quedó como estaba'); }, function () { aviso('No hubo respuesta. No se pudo deshacer.'); }); }

  /* ── cuentas: todo sale de los movimientos, los pedidos y las constancias ── */
  function vivos(id) { return D.M.filter(function (m) { return m.i === id && !m.anul; }); }
  function viene(id) { var n = 0; D.Q.forEach(function (p) { if (p.paso < 4) p.l.forEach(function (l) { if (l.i === id) n += Math.max(0, l.q - l.r); }); }); return n; }
  function pedidoDe(id) { return D.Q.filter(function (p) { return p.paso < 4 && p.l.some(function (l) { return l.i === id; }); })[0]; }
  function salio(id, d) { return vivos(id).reduce(function (t, m) { return t + (m.k === 's' && D.dif(m.f, H) < d ? m.q : 0); }, 0); }
  function est(i) {
    var v = viene(i.id);
    if (i.min && i.hay <= i.min) { if (v) return ['cur', 'Vienen ' + v]; return i.hay < i.min ? ['mal', 'Bajo el mínimo'] : ['avi', 'En el mínimo']; }
    return i.min ? ['ok', v ? 'Vienen ' + v : 'Suficiente'] : ['ok nm', 'Sin mínimo'];
  }
  function faltaPedir() { return D.I.filter(function (i) { return i.uso && i.min && i.hay <= i.min && !viene(i.id); }); }
  function teToca() { return D.Q.filter(function (p) { return p.paso === 3 || p.preg; }); }
  function sugiere(i) { return Math.max(1, (i.max || i.min * 3) - i.hay - viene(i.id)); }
  /* 3.253 · lo que el conductor firmó en su tablet y falta confirmar, y los «Me queda poco» */
  function porC(p) { return D.E.filter(function (e) { return e.cf && !e.an && (!p || e.p === p.id); }); }
  function poco(p) { return D.A.filter(function (a) { return a.p === p.id || a.p === 'U:' + p.n; }).map(function (a) { return ins(a.i); }).filter(Boolean); }
  function h12(h) { var n = +h.slice(0, 2); return (n % 12 || 12) + h.slice(2, 5) + (n < 12 ? ' a. m.' : ' p. m.'); }
  S.pendiente = function () { return faltaPedir().length + teToca().length + porC().length; };
  /* la vida útil cuenta desde la última constancia de cada cosa */
  function deP(p) { return D.E.filter(function (e) { return !e.an && (e.p === p.id || !p.ficha && e.n === p.n); }); }
  /* lo consumible que firmó su compañero de equipo también es suyo */
  function conE(e, p) { return !!e.co && e.co.id === p.id; }
  function suyo(e, p) { return conE(e, p) ? e.todo.filter(function (x) { return x.eq; }) : e.todo; }
  function vence(p) { var u = {}; deP(p).concat(D.E.filter(function (e) { return !e.an && conE(e, p); })).forEach(function (e) { e.it.forEach(function (x) { if (conE(e, p) && !x.eq) return; var i = ins(x.i); if (i && i.vida && i.uso && (!u[x.i] || u[x.i].f < e.f)) u[x.i] = { i: i, f: e.f, r: D.mas(e.f, i.vida) }; }); }); return Object.keys(u).map(function (k) { return u[k]; }).sort(function (a, b) { return a.r < b.r ? -1 : 1; }); }
  function leToca() { return D.P.filter(function (p) { return p.si && vence(p).some(function (x) { return x.r <= H; }); }); }
  function toca(x) { var n = D.dif(H, x.r); return n <= 0 ? ['mal', 'Ya le toca'] : n <= 14 ? ['avi', 'Le toca ' + fc(x.r)] : ['', 'Le toca el ' + fd(x.r)]; }

  /* ── piezas ── */
  function seg(k, v, L) { return '<div class="i-seg" data-seg="' + k + '" role="group"><s></s>' + L.map(function (x) { return '<button type="button" data-k="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + (x[2] ? '<em>' + x[2] + '</em>' : '') + '</button>'; }).join('') + '</div>'; }
  function nivel(i, hay, v) { var t = Math.max(i.max || 1, hay + v, i.min) || 1, c = i.min && hay <= i.min ? (hay < i.min ? 'mal' : 'avi') : ''; return '<span class="i-niv ' + c + '" data-niv="' + i.id + '"><i style="width:' + Math.min(100, hay / t * 100) + '%"></i><b style="left:' + Math.min(100, hay / t * 100) + '%;width:' + v / t * 100 + '%"></b>' + (i.min ? '<u style="left:' + i.min / t * 100 + '%"></u>' : '') + '</span>'; }
  function paso(id, v, o) { o = o || {}; return '<span class="i-pa' + (o.g ? ' g' : '') + '" data-pa="' + id + '"><button type="button" data-k="menos" data-n="' + id + '" aria-label="Uno menos">' + ic('menos') + '</button><input inputmode="numeric" autocomplete="off" data-n="' + id + '" value="' + v + '"' + (o.ph !== undefined ? ' placeholder="' + o.ph + '"' : '') + ' aria-label="' + es(o.r || 'Cantidad') + '"><button type="button" data-k="mas1" data-n="' + id + '" aria-label="Uno más">' + ic('mas') + '</button></span>'; }
  function lado(f) { return chico() ? '' : '<aside class="i-c i-pn" id="i-pn">' + f() + '</aside>'; }
  function nada(i, t, d) { return '<div class="i-nada">' + ic(i) + '<b>' + t + '</b>' + (d ? '<span>' + d + '</span>' : '') + '</div>'; }
  function op(L, v) { return L.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + es(x) + '</option>'; }).join(''); }
  function opI(L) { return ['rec', 'epp', 'otr'].map(function (t) { var X = L.filter(function (i) { return i.t === t; }); return X.length ? '<optgroup label="' + TIPO[t] + '">' + X.map(function (i) { return '<option value="' + i.id + '">' + es(i.n) + ', hay ' + num(i.hay) + '</option>'; }).join('') + '</optgroup>' : ''; }).join(''); }
  var ER = '<p class="i-er" role="alert" hidden></p>';

  /* ── encabezado ── */
  function resumen() {
    if (S.ct && S.ct.primero) return 'Cuenta lo que hay hoy y con eso empieza el inventario';
    if (S.ct) return 'Escribe lo que hay en la bodega. Lo que no toques queda igual';
    if (vacio()) return 'La bodega todavía no se ha contado';
    var a = faltaPedir().length, b = teToca().length, c = leToca().length, d = porC().length;
    return [a ? '<b class="mal">' + (a === 1 ? 'Falta pedir 1 cosa' : 'Falta pedir <span data-cu="a">' + a + '</span> cosas') + '</b>' : D.I.some(function (i) { return i.uso && i.min; }) ? 'Nada por pedir' : 'Todavía no se avisa de nada: falta decir el mínimo de cada insumo', b ? '<b class="avi">' + pl(b, 'pedido espera por ti', 'pedidos esperan por ti') + '</b>' : '', c ? '<b class="avi">' + pl(c, 'persona necesita', 'personas necesitan') + ' equipo nuevo</b>' : '', d ? '<b class="avi">' + pl(d, 'entrega', 'entregas') + ' por confirmar</b>' : ''].filter(Boolean).join(' · ');
  }
  function vacio() { return D.I.filter(function (i) { return i.uso; }).length < 3; }
  function cabeza() {
    var L = [['ex', 'Existencias'], ['pe', 'Pedidos', teToca().length || ''], ['en', 'Entregas', D.P.filter(function (p) { return porC(p).length || leToca().indexOf(p) >= 0; }).length || ''], ['mo', 'Movimientos']];
    return '<div class="i-cab"><div><h1>Inventario</h1><p>' + resumen() + '</p></div>' + (S.ct ? '' : '<div class="i-acc">' + (D.pu.corrige && !vacio() ? '<button type="button" class="i-b" data-k="contar">' + ic('lista') + 'Contar</button>' : '') +
      (D.pu.pide ? '<button type="button" class="i-b" data-k="pedir">' + ic('carrito') + 'Pedir</button>' : '') + (D.I.length ? '<button type="button" class="i-b p" data-k="entregar">Entregar</button>' : '') + '</div>') + '</div>' +
      (S.ct ? '' : '<div class="i-bar">' + seg('v', S.v, L) + '<label class="i-bus">' + ic('buscar') + '<input type="search" data-bus aria-label="Buscar" placeholder="' + { ex: 'Buscar un insumo', pe: 'Buscar un pedido', en: 'Buscar persona o cliente', mo: 'Buscar insumo, recibo o persona' }[S.v] + '" value="' + es(S.b) + '"></label></div>');
  }

  /* ═══ Existencias ═══ */
  function fila(i, n) {
    var e = est(i), v = viene(i.id), s = salio(i.id, 30), pide = D.pu.pide && i.min && i.hay <= i.min && !v;
    return '<div class="i-f' + (S.sel === i.id && !chico() ? ' sel' : '') + '" data-fl="i' + i.id + '" style="--n:' + n + '"><button type="button" class="i-fs" data-k="ver" data-i="' + i.id + '" aria-label="Ver ' + es(i.n) + '"></button>' +
      '<span class="i-no"><b>' + es(i.n) + '</b><small>' + (s ? (s === 1 ? 'Salió 1' : 'Salieron ' + num(s)) + ' en 30 días' : 'Sin salidas en 30 días') + '</small></span>' + nivel(i, Math.max(0, i.hay), v) +
      '<span class="i-ca"><b data-cu="h' + i.id + '"' + (i.hay < 0 ? ' class="mal"' : '') + '>' + num(i.hay) + '</b><small>' + un(i, i.hay) + '</small></span>' +
      '<span class="i-es ' + e[0] + '">' + (pide ? '<button type="button" class="i-b c" data-k="pedir" data-i="' + i.id + '">Pedir ' + num(sugiere(i)) + '</button>' : '') + '<small class="' + e[0] + '">' + e[1] + '</small></span></div>';
  }
  function vEx() {
    var L = D.I.filter(function (i) { return i.uso && (!S.tipo || i.t === S.tipo) && pasa(i.n + ' ' + i.nor + (i.t === 'rec' ? '' : ' ' + i.cat)); }), n = 0, h = '', otr = D.I.some(function (i) { return i.uso && i.t === 'otr'; }), co = chico() || innerWidth < 1240 || otr && innerWidth < 1480;
    var A = L.filter(function (i) { return i.min && i.hay <= i.min && !viene(i.id); }), B = L.filter(function (i) { return i.min && i.hay <= i.min && viene(i.id); }), C = L.filter(function (i) { return A.indexOf(i) < 0 && B.indexOf(i) < 0; });
    function g(t, X, x) { if (X.length) h += '<section class="i-g" data-fl="g' + t.slice(0, 4) + '"><h2>' + t + ' <b>' + X.length + '</b>' + (x || '') + '</h2>' + X.map(function (i) { return fila(i, n++); }).join('') + '</section>'; }
    if (vacio() && !S.b && !S.tipo) h = '<div class="i-em"><b>Empieza contando la bodega</b><p>Escribes cuánto hay hoy de cada cosa y desde ahí el sistema lleva la cuenta: resta lo que se entrega y suma lo que llega.</p>' + (D.pu.corrige ? '<button type="button" class="i-b p" data-k="empezar">Contar por primera vez</button>' : '<p>El primer conteo lo hace un supervisor.</p>') + '</div>';
    var ta = A.filter(function () { return D.pu.pide; }).length;
    g('Hay que pedir', A, ta > 1 ? '<button type="button" class="i-l" data-k="pedirtodo">Pedir ' + (ta === 2 ? 'las dos juntas' : 'todo junto') + '</button>' : ''); g('Ya vienen en camino', B); g(D.I.some(function (i) { return i.min; }) ? 'Con suficiente' : 'En la bodega', C);
    var fuera = D.I.filter(function (i) { return !i.uso; });
    return '<div class="i-2"><div class="i-c"><div class="i-fil">' + seg('tipo', S.tipo, [['', 'Todo'], ['rec', co ? 'Recipientes' : TIPO.rec], ['epp', co ? 'Protección' : TIPO.epp]].concat(otr ? [['otr', 'Otros']] : [])) + '<button type="button" class="i-l" data-k="insumo">' + ic('mas') + 'Insumo nuevo</button></div>' + (h || nada('caja', S.b ? 'No hay ningún insumo con ese nombre' : 'No hay insumos de este tipo')) + (fuera.length ? '<p class="i-pie">Ya no se usan: ' + fuera.map(function (i) { return es(i.n) + ' <button type="button" class="i-l" data-k="vuelve" data-i="' + i.id + '">Volver a usar</button>'; }).join(', ') + '</p>' : '') + '</div>' + lado(panelEx) + '</div>';
  }
  function serie(i) { /* con cuánto cerró cada día, desde el primer conteo */
    var por = {}, a = i.hay, L = [], f, d0 = i.ini && i.ini > D.D0 ? i.ini : D.D0; vivos(i.id).forEach(function (m) { por[m.f] = (por[m.f] || 0) + (m.k === 's' ? m.q : -m.q); });
    for (f = H; f >= d0; f = D.mas(f, -1)) { L.unshift({ f: f, n: a }); a += por[f] || 0; }
    return L;
  }
  function grafica(i) {
    var L = i.ini ? serie(i) : []; if (L.length < 3) return '<p class="i-gris">' + (L.length ? 'Se va llenando desde el primer conteo, que fue ' + fc(L[0].f) + '.' : 'Se va llenando desde el primer conteo.') + '</p>';
    var N = L.length - 1, t = Math.max(i.max, i.min, Math.max.apply(0, L.map(function (x) { return x.n; }))) * 1.06 || 1, W = 300, A = 104, y = function (n) { return (A - Math.max(0, n) / t * A).toFixed(1); }, p = '';
    L.forEach(function (x, k) { p += (k ? 'H' : 'M0,') + (k ? (k / N * W).toFixed(1) + 'V' : '') + y(x.n); });
    return '<div class="i-gr" data-gr="' + i.id + '" data-t="' + t + '"><svg viewBox="0 0 ' + W + ' ' + A + '" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="' + p + 'V' + A + 'H0Z"/>' + (i.min ? '<path class="m" d="M0,' + y(i.min) + 'H' + W + '"/>' : '') + '<path class="l" d="' + p + '" pathLength="1"/></svg>' + (i.min ? '<em style="top:' + (104 - i.min / t * 104) + 'px">avisa en ' + num(i.min) + '</em>' : '') + '<div class="i-pt" hidden><s></s><span></span></div><div class="i-ej"><span>' + fd(L[0].f) + '</span>' + (N > 13 ? '<span>' + fd(D.mas(L[0].f, Math.round(N / 2))) + '</span>' : '') + '<span>hoy</span></div></div>';
  }
  function docM(m) { return m.con ? '<button type="button" class="i-l li" data-k="acta" data-c="' + es(m.con) + '">' + es(m.doc) + '</button>' : es(m.doc); }
  function movi(m, corto) {
    var i = ins(m.i) || { n: '' }, n = (m.k === 's' ? -m.q : m.q), tt = m.k === 'e' ? 'Entró de ' + es(m.a) : m.k === 'c' && !/conteo/i.test(m.a) ? 'Conteo: ' + es(m.a) : es(m.a);
    return '<li class="' + (m.anul ? 'an' : '') + (m.k === 'e' ? ' en' : '') + '" data-fl="m' + m.id + '"><b>' + (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n)) + '</b><span>' + (corto ? tt : '<strong>' + es(i.n) + '</strong><small>' + tt + '</small>') + '<small>' + docM(m) + (m.rec ? ', se descontó solo' : corto || !m.por ? '' : ', ' + es(m.por)) + (m.ob ? '. ' + es(m.ob) : '') + '</small>' + (m.anul ? '<small class="mal">Anulado por ' + es(m.anul.por) + ': ' + es(m.anul.motivo) + '</small>' : '') + '</span>' + (corto ? '<time>' + fc(m.f) + '</time>' : m.anul || !D.pu.corrige ? '' : '<button type="button" class="i-l" data-k="anular" data-m="' + m.id + '">Anular</button>') + '</li>';
  }
  function panelEx() {
    var i = ins(S.sel); if (!i) return nada('caja', D.I.length ? 'Toca un insumo para ver su historia' : 'Aquí se ve la historia de cada insumo');
    var v = viene(i.id), e = est(i), p = pedidoDe(i.id), M = vivos(i.id);
    return '<div class="i-ph"><div><small>' + (i.t === 'otr' && i.cat !== 'Otro' ? es(i.cat) : TIPO[i.t]) + '</small><h2>' + es(i.n) + '</h2></div><button type="button" class="i-ib" data-k="editar" data-i="' + i.id + '" aria-label="Cambiar los datos de este insumo">' + ic('lapiz') + '</button></div>' +
      '<div class="i-px"><p class="i-gd"><b data-cu="p"' + (i.hay < 0 ? ' class="mal"' : '') + '>' + num(i.hay) + '</b><span>' + un(i, i.hay) + '<small class="' + e[0] + '">' + e[1] + '</small></span></p>' +
      (i.hay < 0 ? '<p class="i-gris">Se anotaron más salidas de las que había. Cuéntalo para corregirlo.</p>' : '') +
      (p ? '<button type="button" class="i-av" data-k="verped" data-p="' + p.id + '"><span><b>' + p.id + '</b> trae ' + num(v) + '. ' + (p.preg ? 'Compras te preguntó algo' : p.paso === 3 ? 'Ya está pagado, falta recibirlo' : 'Compras lo está tramitando') + '</span>' + ic('flecha') + '</button>' : '') +
      '<div class="i-ab"><button type="button" class="i-b" data-k="entregar" data-i="' + i.id + '">Entregar</button>' + (D.pu.corrige ? '<button type="button" class="i-b" data-k="contar1" data-i="' + i.id + '">Contar</button>' : '') + (D.pu.pide ? '<button type="button" class="i-b' + (faltaPedir().indexOf(i) >= 0 ? ' p' : '') + '" data-k="pedir" data-i="' + i.id + '">Pedir</button>' : '') + '</div>' +
      (i.t === 'epp' ? '<p class="i-nt">' + (i.nor ? 'Norma ' + es(i.nor) : '<span class="avi">Falta escribir su norma. Sale en cada constancia</span>') + (i.vida ? '. Se repone cada ' + i.vida + ' días' : '') + (i.eq ? '. Se entrega al equipo de ruta' : '. Se entrega a cada uno') + '</p>' : i.cat1 ? '<p class="i-nt">Lo que se deja en ruta se descuenta solo con el recibo.</p>' : '') +
      '<h3>Lo que hubo cada día</h3>' + grafica(i) + '<h3>Cuándo avisar y hasta dónde pedir</h3>' + regla(i) +
      '<h3>Últimos movimientos</h3>' + (M.length ? '<ul class="i-mv">' + M.slice(0, 5).map(function (m) { return movi(m, 1); }).join('') + '</ul>' + (M.length > 5 ? '<button type="button" class="i-l" data-k="todosmov" data-i="' + i.id + '">Ver los ' + M.length + ' de estos 90 días</button>' : '') : '<p class="i-gris">No se ha movido en 90 días.</p>') + '</div>';
  }
  function tope(i) { return Math.max(10, Math.ceil(Math.max(i.max, i.min, i.hay) * 1.35 / 5) * 5); }
  function regla(i) {
    var t = tope(i), a = i.min / t * 100, b = i.max / t * 100;
    return '<div class="i-re" data-re="' + i.id + '" data-t="' + t + '"><div class="i-rl"><s style="left:' + a + '%;width:' + Math.max(0, b - a) + '%"></s><i style="left:' + Math.max(0, Math.min(100, i.hay / t * 100)) + '%"></i><button type="button" role="slider" data-as="max" aria-label="Pedir hasta" aria-valuemin="0" aria-valuemax="' + t + '" aria-valuenow="' + i.max + '" style="left:' + b + '%"></button><button type="button" role="slider" data-as="min" aria-label="Avisar cuando queden" aria-valuemin="0" aria-valuemax="' + t + '" aria-valuenow="' + i.min + '" style="left:' + a + '%"></button></div><p><span>Avisar cuando queden <b data-re-min>' + i.min + '</b></span><span>Pedir hasta <b data-re-max>' + i.max + '</b></span></p></div>';
  }

  /* ═══ Contar: la misma lista se vuelve para escribir ═══ */
  function vCt() {
    var C = S.ct, L = C.primero ? C.L : D.I.filter(function (i) { return i.uso && (!C.solo || C.solo === i.id); }), n = 0;
    var g = ['rec', 'epp', 'otr'].map(function (t) { var X = L.filter(function (i) { return i.t === t; }); return X.length ? '<section class="i-g"><h2>' + TIPO[t] + '</h2>' + X.map(function (i) { return filaCt(i, n++); }).join('') + '</section>' : ''; }).join('');
    return '<div class="i-c i-ct">' + g + (C.primero ? '<div class="i-mas1"><button type="button" class="i-l" data-k="insumo">' + ic('mas') + 'Agregar otro insumo</button></div>' : '') + '</div><div class="i-gu">' + ER + '<span id="i-ctr"></span>' + (C.primero ? '' : '<label hidden>Motivo<input id="i-mot" value="Conteo físico" maxlength="120"></label>') + '<button type="button" class="i-b" data-k="dejar">' + (C.primero ? 'Salir' : 'Cancelar') + '</button><button type="button" class="i-b p" data-k="guardact"></button></div>';
  }
  function deCt(id) { return S.ct.primero ? S.ct.L.filter(function (x) { return x.id === id; })[0] : ins(id); }
  function filaCt(i, n) { var C = S.ct, v = C.v[i.id]; return '<div class="i-f cta" data-fl="i' + i.id + '" data-ct="' + i.id + '" style="--n:' + n + '"><span class="i-no"><b>' + es(i.n) + '</b><small>' + (C.primero ? 'Se cuenta en ' + i.us + (i.hay ? '. El sistema dice ' + num(i.hay) : '') : 'El sistema dice ' + cu(i, i.hay)) + '</small></span><span class="i-df"></span>' + (C.primero ? '' : '<button type="button" class="i-b c ig" data-k="igual" data-i="' + i.id + '" aria-pressed="false">' + ic('check') + 'Igual</button>') + paso('c-' + i.id, v === undefined ? '' : v, { g: 1, ph: C.primero ? '0' : i.hay, r: 'Cuántos hay de ' + i.n }) + '</div>'; }
  function difs() { return Object.keys(S.ct.v).filter(function (id) { var i = deCt(id); return i && (S.ct.primero ? S.ct.v[id] > 0 || !/^\*/.test(id) : S.ct.v[id] !== i.hay); }); }
  function pintaCt() {
    var C = S.ct; if (!C) return;
    qa('[data-ct]', S.raiz).forEach(function (e) {
      var id = e.dataset.ct, i = deCt(id), v = C.v[id], d = v === undefined ? null : v - i.hay, x = q('.i-df', e), b = q('.ig', e);
      e.classList.toggle('ya', v !== undefined && (!C.primero || v > 0)); if (b) b.setAttribute('aria-pressed', String(d === 0));
      if (!C.primero) { x.textContent = d ? (d > 0 ? 'Hay ' + num(d) + ' más' : (d === -1 ? 'Falta 1' : 'Faltan ' + num(-d))) : ''; x.className = 'i-df' + (d < 0 ? ' mal' : d > 0 ? ' cur' : ''); }
    });
    var n = Object.keys(C.v).length, m = difs().length, tot = qa('[data-ct]', S.raiz).length, b = q('[data-k=guardact]', S.raiz);
    q('#i-ctr', S.raiz).innerHTML = C.primero ? '<b>' + m + '</b> de ' + tot + ' con cantidad' : '<b>' + n + '</b> de ' + tot + (tot === 1 ? ' contado' : ' contados') + (m ? ', ' + pl(m, 'diferencia', 'diferencias') : '');
    var mo = q('.i-gu label', S.raiz); if (mo) mo.hidden = !m;
    if (b.classList.contains('gu')) return; b.disabled = C.primero ? !m : !n; b.textContent = C.primero ? (m ? 'Empezar con ' + pl(m, 'insumo', 'insumos') : 'Escribe al menos uno') : !n ? 'Cuenta al menos uno' : m ? 'Guardar el conteo' : 'Todo está igual, guardar';
    if (!C.solo) try { if (n) localStorage.setItem('eco_inv_ct', JSON.stringify({ f: H, p: C.primero ? 1 : 0, v: C.v, x: C.primero ? C.L.filter(function (i) { return /^\*n/.test(i.id); }) : [] })); else localStorage.removeItem('eco_inv_ct'); } catch (e) {}
  }
  function abreCt(solo, L) {
    S.ct = { solo: solo, v: {}, primero: !!L, L: L }; quitaAviso(); S.b = ''; var g = null; try { g = JSON.parse(localStorage.getItem('eco_inv_ct') || 'null'); } catch (e) {}
    if (g && !solo && g.f === H && !!g.p === !!L) { if (L) S.ct.L = L.concat(g.x || []); Object.keys(g.v).forEach(function (k) { if (deCt(k)) S.ct.v[k] = g.v[k]; }); }
    cierra(); pinta('v'); if (Object.keys(S.ct.v).length) aviso('Sigue donde lo dejaste hoy');
  }
  function sueltaCt() { S.ct = null; try { localStorage.removeItem('eco_inv_ct'); } catch (e) {} }
  /* el primer conteo parte de lo que ya se deja en ruta (el catálogo) y del equipo de protección de siempre */
  function primerDia() {
    var L = D.I.filter(function (i) { return i.uso; }).map(function (i) { return Object.assign({}, i); }), n = 0; function hay(t) { return L.some(function (i) { return sinT(i.n) === sinT(t); }); }
    D.cat.forEach(function (c) { if (c.i || hay(c.n)) return; var f = forma(c.u || 'unidades'), r = /recipiente|bolsa|caja|envase|punzo|contenedor|galon/.test(sinT(c.n)); L.push({ id: '*c' + (n++), n: c.n, t: r ? 'rec' : 'otr', cat: r ? TIPO.rec : 'Otro', u: f[0], us: f[1], hay: 0, min: 0, max: 0, vida: 0, catId: c.id, uso: true }); });
    D.epp.forEach(function (x) { if (hay(x[0])) return; var f = forma(x[1]); L.push({ id: '*e' + (n++), n: x[0], t: 'epp', cat: 'EPP', u: f[0], us: f[1], esp: x[2], nor: x[3], hay: 0, min: 0, max: 0, vida: 0, uso: true }); });
    return L;
  }

  /* ═══ Pedidos ═══ */
  function queP(p) { return p.l.map(function (l) { var i = l.i && ins(l.i); return i ? i.n : l.x; }).join(', '); }
  function cuL(l, n) { var i = l.i && ins(l.i); n = n === undefined ? l.q : n; if (i) return cu(i, n); var f = forma(l.u); return num(n) + ' ' + (n === 1 ? f[0] : f[1]); }
  function cuP(p) { return p.l.map(function (l) { return cuL(l); }).join(', '); }
  function esP(p) { var r = p.l.some(function (l) { return l.r > 0; }), s = p.tipo === 'Servicio'; if (p.fin) return ['i-gris', p.fin]; if (p.preg) return ['mal', 'Compras te pregunta']; if (p.paso === 4) return ['ok', s ? 'Se hizo' : /bodega/i.test(p.para) ? 'En bodega' : 'Se recibió']; if (r) return ['avi', 'Llegó una parte']; if (p.paso === 3) return ['avi', s ? 'Pagado, falta que se haga' : 'Pagado, falta recibirlo']; return ['cur', p.sp ? 'Compras lo tramita' : 'Enviado a Compras']; }
  function via(p, g) { return '<span class="i-vi' + (g ? ' g' : '') + (p.preg ? ' pr' : '') + (p.fin ? ' no' : '') + '" style="--p:' + (p.fin ? 0 : (p.paso - 1) / 3) + '"><s><s></s></s>' + PASOS.map(function (t, k) { return '<i class="' + (p.fin ? '' : k + 1 < p.paso || p.paso === 4 ? 'ok' : k + 1 === p.paso ? 'ya' : '') + '">' + (g ? '<em>' + (k === 3 && p.tipo === 'Servicio' ? 'Hecho' : t) + '</em>' : '') + '</i>'; }).join('') + '</span>'; }
  function filaP(p, n) { var e = esP(p); return '<div class="i-f pe' + (S.ped === p.id && !chico() ? ' sel' : '') + '" data-fl="p' + p.id + '" style="--n:' + n + '"><button type="button" class="i-fs" data-k="verp" data-p="' + p.id + '" aria-label="Ver el pedido ' + p.id + '"></button><span class="i-no"><b>' + es(queP(p)) + '</b><small>' + p.id + ', ' + es(cuP(p)) + (p.para && !/^bodega/i.test(p.para) ? ', para ' + es(p.para) : '') + '</small></span>' + via(p) + '<span class="i-es"><small class="' + e[0] + '">' + e[1] + '</small>' + (p.urg === 2 && p.paso < 4 ? '<small class="mal">Urgente</small>' : p.urg === 1 && p.paso < 4 ? '<small class="avi">Esta semana</small>' : '<small class="i-gris">' + fc(p.h[p.h.length - 1][0]) + '</small>') + '</span></div>'; }
  function vPe() {
    var L = D.Q.filter(function (p) { return pasa(p.id + ' ' + queP(p) + ' ' + p.para + ' ' + (p.prov || '') + ' ' + (p.sp || '') + ' ' + p.tipo); }), n = 0, h = '';
    function g(t, X) { if (X.length) h += '<section class="i-g" data-fl="g' + t.slice(0, 5) + '"><h2>' + t + ' <b>' + X.length + '</b></h2>' + X.map(function (p) { return filaP(p, n++); }).join('') + '</section>'; }
    g('Esperan por ti', L.filter(function (p) { return p.preg || p.paso === 3; })); g('Los tiene Compras', L.filter(function (p) { return !p.preg && p.paso < 3; })); g('Terminados en 90 días', L.filter(function (p) { return p.paso === 4; }));
    return '<div class="i-2"><div class="i-c">' + (h || nada('carrito', S.b ? 'No hay pedidos con ese nombre' : 'Todavía no hay pedidos', S.b ? '' : 'Cuando algo llegue a su mínimo, lo pides desde Existencias.')) + '</div>' + lado(panelPe) + '</div>';
  }
  function panelPe() {
    var p = ped(S.ped); if (!p) return nada('carrito', 'Toca un pedido para ver en qué va');
    var serv = p.tipo === 'Servicio', cuenta = !serv && (p.paso === 3 || p.paso < 4 && p.sp && S.cont === p.id), algo = p.l.some(function (l) { return l.r > 0; });
    var h = '<div class="i-ph"><div><small>' + p.id + ', ' + es(p.tipo.toLowerCase()) + (p.para ? ' para ' + es(p.para) : '') + '</small><h2>' + es(queP(p)) + '</h2></div></div><div class="i-px">' + via(p, 1);
    if (p.fin) h += '<div class="i-pr"><p>' + p.fin + '</p>' + (p.mot && p.fin !== 'Retirado' ? '<small>' + es(p.mot) + '</small>' : '') + '</div>';
    if (p.preg) h += '<div class="i-pr"><p>' + es(p.preg.t) + '</p><small>' + es(p.preg.por) + ', ' + fc(p.preg.f) + '</small><textarea id="i-rs" rows="2" maxlength="500" aria-label="Tu respuesta" placeholder="Escribe la respuesta"></textarea><button type="button" class="i-b p" data-k="responde" data-p="' + p.id + '" disabled>Responder a Compras</button></div>';
    if (p.paso === 3 && serv) h += '<button type="button" class="i-b p w" data-k="hecho" data-p="' + p.id + '">Ya se hizo</button>';
    else if (cuenta) h += '<h3>Cuenta lo que llegó</h3>' + p.l.map(function (l, k) { var i = l.i && ins(l.i), f = Math.max(0, l.q - l.r); if (!f) return '<div class="i-li"><span><b>' + es(i ? i.n : l.x) + '</b><small>Ya entró completo</small></span></div>'; return '<div class="i-li"><span><b>' + es(i ? i.n : l.x) + '</b><small>' + (l.r ? 'Ya entraron ' + num(l.r) + ', faltan ' + num(f) : 'Se pidieron ' + cuL(l)) + '</small></span>' + paso('l-' + k, f, { r: 'Cuántos llegaron' }) + '</div>' + (i ? '' : queEs(p, l, k)); }).join('') + '<label class="i-ca2">Número de factura o guía<input id="i-fac" maxlength="30" placeholder="Opcional"></label><p class="i-nt" id="i-lln"></p><button type="button" class="i-b p w" data-k="recibe" data-p="' + p.id + '"></button>';
    else h += '<h3>Qué se pidió</h3>' + p.l.map(function (l) { var i = l.i && ins(l.i); return '<div class="i-li"><span><b>' + es(i ? i.n : l.x) + '</b>' + (p.paso < 4 && (l.r || i) ? '<small>' + (l.r ? 'Ya entraron ' + num(l.r) : 'Hoy hay ' + cu(i, i.hay)) + '</small>' : p.paso === 4 && !p.fin && !serv && l.r < l.q ? '<small>Entraron ' + num(l.r) + '</small>' : '') + '</span><strong>' + cuL(l) + '</strong></div>'; }).join('');
    h += '<div class="i-ln">' + (!cuenta && !serv && p.sp && p.paso < 3 ? '<button type="button" class="i-l" data-k="llego" data-p="' + p.id + '">Ya llegó, contarlo</button>' : '') + (p.paso < 4 && p.sp && !serv && (algo || p.paso === 3) ? '<button type="button" class="i-l" data-k="nollega" data-p="' + p.id + '">' + (algo ? 'Lo que falta no va a llegar' : 'No va a llegar') + '</button>' : '') +
      (p.paso === 1 && !p.preg && /^RQ/.test(p.id) && p.de === USUARIO.nombre ? '<button type="button" class="i-l" data-k="retira" data-p="' + p.id + '">Retirar el pedido</button>' : '') + (p.adj ? '<button type="button" class="i-l" data-k="adj" data-p="' + p.id + '">' + ic('clip') + 'Ver la foto o cotización</button>' : '') + (p.sp ? '<button type="button" class="i-l" data-k="versp" data-p="' + p.id + '">Ver la solicitud ' + es(p.sp) + '</button>' : '') + '</div>';
    if (p.prov || p.total || p.sug) h += '<h3>La compra</h3><div class="i-li"><span><b>' + es(p.prov || 'Sin proveedor todavía') + '</b>' + (p.sug && p.sug !== p.prov ? '<small>Se sugirió ' + es(p.sug) + '</small>' : '') + '</span>' + (p.total ? '<strong>' + plata(p.total) + '</strong>' : '') + '</div>';
    if (p.nota) h += '<h3>Por qué</h3><p class="i-gris">' + es(p.nota) + '</p>';
    return h + '<h3>Cómo ha ido</h3><ol class="i-hi">' + p.h.slice().reverse().map(function (x) { return '<li><span>' + es(x[1]) + '<small>' + es(x[2]) + '</small></span><time>' + fc(x[0]) + '</time></li>'; }).join('') + '</ol></div>';
  }
  /* un renglón que se escribió a mano: hay que decir qué insumo es, o que no se guarda en la bodega */
  function queEs(p, l, k) { var no = /^RQ/.test(p.id); return '<label class="i-ot"><select data-ln="' + k + '" aria-label="Qué insumo es"><option value="">¿A qué insumo se le suma?</option>' + (no ? '<option value="-"' + (p.tipo === 'Insumo' ? '' : ' selected') + '>No se guarda en la bodega</option>' : '') + '<option value="+">Es un insumo nuevo</option>' + opI(D.I.filter(function (i) { return i.uso; })) + '</select></label><label class="i-ot" hidden><select data-lc="' + k + '" aria-label="De qué tipo es">' + [[TIPO.rec, TIPO.rec], ['EPP', TIPO.epp]].concat(CATS.map(function (c) { return [c, c]; })).map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === 'Otro' ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label>'; }
  function llegaron(p, P) { return p.l.map(function (l, k) { var x = q('input[data-n="l-' + k + '"]', P), s = q('[data-ln="' + k + '"]', P), v = s ? s.value : l.i, r = { k: k, q: x ? +(x.value || 0) : 0 }; if (v === '+') r.nuevo = { cat: q('[data-lc="' + k + '"]', P).value }; else r.i = v; r.sin = !v; return r; }); }
  function pintaRec() { /* el botón dice lo que va a entrar */
    var b = q('[data-k=recibe]', q('.i5-h') || S.raiz); if (!b || b.classList.contains('gu')) return; var p = ped(b.dataset.p), P = b.parentNode, V = llegaron(p, P), n = 0, f = 0, bo = 0;
    V.forEach(function (v) { var l = p.l[v.k], s = q('[data-lc="' + v.k + '"]', P); n += v.q; if (v.i !== '-') bo += v.q; f += Math.max(0, l.q - l.r - v.q); if (s) s.parentNode.hidden = !v.nuevo; });
    var sin = V.some(function (v) { return v.q && v.sin; }); b.disabled = !n || sin; b.textContent = !n ? 'Escribe cuántos llegaron' : sin ? 'Falta decir a qué insumo se suma' : bo ? 'Dar entrada a ' + (p.l.length === 1 ? cuL(p.l[0], n) : num(bo)) : 'Recibido'; q('#i-lln', P).textContent = n && f ? 'El pedido queda abierto: ' + (f === 1 ? 'falta 1' : 'faltan ' + num(f)) + ' por llegar.' : '';
  }

  /* ═══ Entregas: qué tiene cada persona y cuánto se le ha dado a cada cliente ═══ */
  function deC(n) { return D.M.filter(function (m) { return m.k === 's' && !m.anul && m.d === 'cliente' && m.a === n; }); }
  function costo(L) { return L.reduce(function (t, m) { var i = ins(m.i); return t + m.q * (i ? i.costo : 0); }, 0); }
  function juega(it) { return it.map(function (x) { return x.n; }).join(', '); }
  function vEn() {
    var per = S.quien === 'persona', h, L;
    if (per) { L = D.P.filter(function (p) { return pasa(p.n + ' ' + p.c); }).map(function (p) { var V = vence(p), E = deP(p), co = porC(p).length; return { p: p, v: p.si ? V : [], u: E[0], co: co, po: poco(p), ep: E.some(function (e) { return e.it.length; }), o: co ? '0' : !p.si ? '9' : V[0] ? V[0].r : E[0] ? '8' : '7' }; }).sort(function (a, b) { return a.o < b.o ? -1 : a.o > b.o ? 1 : a.p.n < b.p.n ? -1 : 1; });
      h = L.map(function (x, n) { var t = x.v[0] && toca(x.v[0]), z = x.co ? '<small class="avi">Por confirmar</small>' : x.po.length ? '<small class="avi">Le queda poco</small><small class="i-gris">' + es(x.po[0].n) + (x.po.length > 1 ? ' y ' + (x.po.length - 1) + ' más' : '') + '</small>' : t && t[0] ? '<small class="' + t[0] + '">' + t[1] + '</small><small class="i-gris">' + es(x.v[0].i.n) + '</small>' : !x.p.si ? '<small class="i-gris">Su puesto no lleva equipo</small>' : !x.ep ? '<small class="avi">Sin constancia</small>' : '<small class="ok">Al día</small>'; return '<div class="i-f qu' + (S.per === x.p.id && !chico() ? ' sel' : '') + '" data-fl="q' + es(x.p.id) + '" style="--n:' + n + '"><button type="button" class="i-fs" data-k="verq" data-q="' + es(x.p.id) + '" aria-label="Ver lo de ' + es(x.p.n) + '"></button><span class="i-no"><b>' + es(x.p.n) + '</b><small>' + es(x.p.c) + '</small></span><span class="i-no"><b class="n">' + (x.u ? es(juega(x.u.todo)) : 'Nada todavía') + '</b><small>' + (x.u ? 'Lo último, ' + fc(x.u.f) : '') + '</small></span><span class="i-es">' + z + '</span></div>'; }).join(''); }
    else { var G = {}; D.M.forEach(function (m) { if (m.k === 's' && !m.anul && m.d === 'cliente') (G[m.a] = G[m.a] || []).push(m); }); L = Object.keys(G).filter(pasa).map(function (c) { return { c: c, m: G[c], b: costo(G[c]) }; }).sort(function (a, b) { return b.b - a.b || b.m.length - a.m.length; }); if (!G[S.cli]) S.cli = L[0] ? L[0].c : ''; var mx = L.length && L[0].b || 1;
      h = L.map(function (x, n) { return '<div class="i-f cl' + (S.cli === x.c && !chico() ? ' sel' : '') + '" data-fl="q' + es(x.c) + '" style="--n:' + n + '"><button type="button" class="i-fs" data-k="verq" data-q="' + es(x.c) + '" aria-label="Ver lo de ' + es(x.c) + '"></button><span class="i-no"><b>' + es(x.c) + '</b><small>' + pl(x.m.length, 'entrega', 'entregas') + ', la última ' + fc(x.m[0].f) + '</small></span><span class="i-niv s"><i style="width:' + x.b / mx * 100 + '%"></i></span><span class="i-pl">' + (x.b ? plata(x.b) : 'Sin precio') + '</span></div>'; }).join(''); }
    return '<div class="i-2"><div class="i-c"><div class="i-fil">' + seg('quien', S.quien, [['persona', 'Personas'], ['cliente', 'Clientes']]) + (per ? D.pu.lista ? '<button type="button" class="i-l" data-k="auditor">' + ic('documento') + 'Lista para auditoría</button>' : '' : '<span class="i-gris">Últimos 90 días, al último precio de compra</span>') + '</div><section class="i-g">' + (h || (S.b ? nada('buscar', 'No hay nadie con ese nombre') : per ? nada('persona', 'Todavía no hay personas') : nada('personas', 'No se le ha entregado nada a un cliente en 90 días'))) + '</section></div>' + lado(panelEn) + '</div>';
  }
  function panelEn() {
    if (S.quien === 'persona') return panelPer();
    var n = S.cli, M = deC(n); if (!n) return nada('personas', 'Toca un nombre para ver lo que se le ha entregado');
    var u = {}, c = costo(M); M.forEach(function (m) { u[m.i] = (u[m.i] || 0) + m.q; });
    return '<div class="i-ph"><div><small>Cliente, últimos 90 días</small><h2>' + es(n) + '</h2></div></div><div class="i-px">' + (c ? '<p class="i-gd"><b data-cu="p">' + plata(c) + '</b></p>' : '') + '<h3>Qué se le dejó</h3>' + Object.keys(u).map(function (k) { var i = ins(k); return i ? '<div class="i-li"><span><b>' + es(i.n) + '</b><small>' + (i.costo ? plata(i.costo) + ' cada ' + (i.u === 'unidad' ? 'una' : i.u) : 'Todavía no tiene precio de compra') + '</small></span><strong>' + cu(i, u[k]) + '</strong></div>' : ''; }).join('') +
      '<h3>Entregas</h3><ul class="i-mv">' + M.slice(0, 12).map(function (m) { return '<li><b>' + num(m.q) + '</b><span>' + es((ins(m.i) || {}).n) + '<small>' + es(m.doc) + (m.ob ? '. ' + es(m.ob) : '') + '</small></span><time>' + fc(m.f) + '</time></li>'; }).join('') + '</ul></div>';
  }
  /* 3.253 · el conductor firmó en su equipo: aquí se confirma que eso fue lo que se le dio */
  function confirma(p) {
    var L = porC(p), po = poco(p);
    return (po.length ? '<p class="i-nt avi">Avisó que le queda poco: ' + es(po.map(function (i) { return i.n.toLowerCase(); }).join(', ')) + '</p>' : '') + (L.length ? '<h3>Por confirmar</h3>' : '') + L.map(function (e) {
      return '<div class="i-cf"><p><b>' + es(e.num) + '</b><small>Firmó ' + fc(e.f) + (e.h ? ' a las ' + h12(e.h) : '') + ' en ' + (e.tb && e.tb !== e.n ? 'la tablet de ' + es(e.tb) : 'su equipo') + (e.co ? '. Lo consumible es también para ' + es(e.co.n) : '') + '</small></p><ul>' + e.todo.map(function (x) { var i = ins(x.i); return '<li><span>' + es(x.n) + (x.t ? ', talla ' + es(x.t) : '') + '</span><b>' + (i ? cu(i, x.q) : num(x.q)) + '</b></li>'; }).join('') + '</ul>' + (e.rv ? '<p class="i-nt mal">' + es(e.rv) + '. Cuenta lo que queda en la bodega.</p>' : '') +
        '<button type="button" class="i-b p w" data-k="confc" data-c="' + e.id + '">Confirmar que se le entregó</button><div class="i-ab"><button type="button" class="i-b" data-k="nocoin" data-c="' + e.id + '">No coincide</button><button type="button" class="i-b" data-k="acta" data-c="' + e.id + '">Ver la constancia</button></div></div>'; }).join('');
  }
  function abreNo(id) {
    var e = cons(id); AC = { q: 'no', d: { con: id } };
    hoja(cab('No coincide', es(e.num) + ', ' + es(e.n)) + '<div class="i-hc">' + e.todo.map(function (x) { return '<div class="i-li"><span>' + es(x.n) + '</span><strong>' + num(x.q) + '</strong></div>'; }).join('') + '<p class="i-nt">Se anula completa, todo vuelve a la bodega y el conductor firma otra vez con lo que de verdad se llevó.</p><label class="i-ca2">Qué no coincide<input id="x-m" maxlength="120" placeholder="Por ejemplo, se llevó 2 cajas y no 3"></label></div><div class="i-hf">' + ER + '<button type="button" class="i-b p w" data-k="hazno" disabled>Escribe el motivo</button></div>', 'ch'); q('#x-m').focus();
  }
  function panelPer() {
    var p = pers(S.per); if (!p) return nada('persona', 'Toca un nombre para ver lo que se le ha entregado');
    var V = p.si ? vence(p) : [], E = D.E.filter(function (e) { return e.p === p.id || conE(e, p) || !p.ficha && e.n === p.n; }), O = D.M.filter(function (m) { return m.k === 's' && !m.anul && m.d === 'persona' && !m.con && m.a === p.n; });
    return '<div class="i-ph"><div><small>' + es(p.c || 'Sin puesto') + '</small><h2>' + es(p.n) + '</h2></div></div><div class="i-px"><div class="i-ab"><button type="button" class="i-b p" data-k="entregar" data-q="' + es(p.id) + '">Entregarle algo</button></div>' + confirma(p) +
      (p.si && !p.ced ? '<p class="i-nt avi">Falta su cédula. Se pide al entregarle equipo de protección.</p>' : '') + (p.otro && !deP(p).length ? '<p class="i-nt">Su ficha dice que se le entregó equipo el ' + fd(p.otro.f) + ', pero no hay constancia firmada.</p>' : '') +
      (V.length ? '<h3>Lo que hay que reponerle</h3>' + V.map(function (x) { var t = toca(x); return '<div class="i-li"><span><b>' + es(x.i.n) + '</b><small>Se le dio el ' + fd(x.f) + '</small></span><strong class="' + t[0] + '">' + t[1] + '</strong></div>'; }).join('') : '') +
      '<h3>Constancias firmadas</h3>' + (E.length ? '<ul class="i-mv i-co">' + E.slice(0, S.masE === p.id ? 200 : 6).map(function (e) { return '<li class="' + (e.an ? 'an' : '') + '"><button type="button" data-k="acta" data-c="' + e.id + '"><strong>' + suyo(e, p).map(function (x) { return es(num(x.q) + ' ' + x.n + (x.t && !/talla/i.test(x.n) ? ', talla ' + x.t : '')); }).join('<br>') + '</strong><small>' + e.num + (conE(e, p) ? ', la firmó ' + es(e.n) : '') + '</small>' + (e.an ? '<small class="mal">Anulada por ' + es(e.an.por) + ': ' + es(e.an.mot) + '</small>' : e.cf ? '<small class="avi">Por confirmar</small>' : e.fi ? '' : '<small class="mal">Falta la firma</small>') + '</button><time>' + fd(e.f) + '</time></li>'; }).join('') + '</ul>' + (E.length > 6 && S.masE !== p.id ? '<button type="button" class="i-l" data-k="mase">Ver las ' + E.length + '</button>' : '') : '<p class="i-gris">Ninguna todavía.</p>') +
      (O.length ? '<h3>Otras entregas</h3><ul class="i-mv">' + O.slice(0, 8).map(function (m) { return '<li><b>' + num(m.q) + '</b><span>' + es((ins(m.i) || {}).n) + '<small>' + es(m.doc) + (m.ob ? '. ' + es(m.ob) : '') + '</small></span><time>' + fc(m.f) + '</time></li>'; }).join('') + '</ul>' : '') + '</div>';
  }

  /* ═══ Movimientos ═══ */
  function vMo() {
    var L = D.M.filter(function (m) { return (!S.mov || m.k === S.mov) && pasa((ins(m.i) || {}).n + ' ' + m.a + ' ' + m.doc + ' ' + m.por); }), N = 40 + S.mas * 60, X = L.slice(0, N), h = '', f = '';
    X.forEach(function (m) { if (m.f !== f) { if (f) h += '</ul></section>'; f = m.f; h += '<section class="i-g i-dm"><h2>' + (D.dif(f, H) < 2 ? may(fc(f)) + ', ' : '') + (D.dif(f, H) < 2 ? DL[D.dow(f)].toLowerCase() : DL[D.dow(f)]) + ' ' + fd(f) + '</h2><ul class="i-mv">'; } h += movi(m); }); if (f) h += '</ul></section>';
    return '<div class="i-c"><div class="i-fil">' + seg('mov', S.mov, [['', 'Todos'], ['e', 'Entradas'], ['s', 'Entregas'], ['c', 'Conteos']]) + '<span class="i-gris">' + pl(L.length, 'movimiento', 'movimientos') + ' en 90 días</span></div><div class="i-md">' + (h || nada('lista', S.b || S.mov ? 'No hay movimientos así' : 'Todavía no hay movimientos')) + '</div>' + (L.length > N ? '<div class="i-mas1"><button type="button" class="i-b" data-k="mas">Ver más días</button></div>' : '') + '</div>';
  }

  /* ═══ pintar ═══ */
  var CU = {}, SG = {};
  function cuerpo() { return S.ct ? vCt() : { ex: vEx, pe: vPe, en: vEn, mo: vMo }[S.v](); }
  function segs(r) { qa('.i-seg', r).forEach(function (g) { var b = q('[aria-pressed=true]', g), s = q('s', g), k = g.dataset.seg, a = SG[k]; if (!b || !b.offsetWidth) return; var n = [b.offsetLeft, b.offsetWidth]; s.style.width = n[1] + 'px'; s.style.transform = 'translateX(' + n[0] + 'px)'; if (a && (a[0] !== n[0]) && !quieto()) s.animate([{ transform: 'translateX(' + a[0] + 'px)', width: a[1] + 'px' }, { transform: 'translateX(' + n[0] + 'px)', width: n[1] + 'px' }], { duration: 420, easing: 'cubic-bezier(.34,1.4,.64,1)' }); SG[k] = n; }); }
  function cuentas(r, sube) { qa('[data-cu]', r).forEach(function (e) { var k = (e.closest('.i-pn') ? S.v + S.sel : '') + e.dataset.cu, t = e.textContent, v = parseFloat(t.replace(/[^\d.]/g, '')), a = CU[k]; CU[k] = v; if (quieto() || !/^\d+$/.test(t.replace(/[,.\s]/g, '')) || a === v || a === undefined && !sube) return; a = a || 0; var t0 = 0; e.style.minWidth = e.offsetWidth + 'px'; requestAnimationFrame(function p(z) { t0 = t0 || z; var x = Math.min(1, (z - t0) / 620); if (!e.isConnected) return; e.textContent = num(Math.round(a + (v - a) * (1 - Math.pow(1 - x, 3)))); if (x < 1) requestAnimationFrame(p); else e.style.minWidth = ''; }); }); }
  function entra(r, sel) { if (quieto()) return; qa(sel, r).slice(0, 26).forEach(function (e, n) { e.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: n * 32, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }); }
  /* como: 'v' cambia de vista, 'e' entra por primera vez, vacío solo se mueve lo que cambió */
  function pinta(como) {
    var r = S.raiz, m = q('#cuerpo>main') || document.scrollingElement, y = m.scrollTop; if (!r || !D.ok) return;
    var a = {}, w = {}; if (!como) { qa('[data-fl]', r).forEach(function (e) { a[e.dataset.fl] = e.getBoundingClientRect().top; }); qa('[data-niv] i', r).forEach(function (e) { w[e.parentNode.dataset.niv] = e.style.width; }); }
    function pon() {
      r.innerHTML = cabeza() + '<div id="i-cu">' + cuerpo() + '</div>'; m.scrollTop = como ? 0 : y; segs(r); pintaCt(); pintaRec(); menu();
      if (como) { cuentas(r, como === 'e'); if (como === 'e') entra(r, '.i-cab,.i-bar'); entra(r, '.i-fil,.i-g>h2,.i-f,.i-md .i-mv>li,.i-nada'); var p = q('.i-pn', r); if (p && !quieto()) { p.animate([{ opacity: 0, transform: 'translateX(22px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); } trazo(r); return; }
      cuentas(r); if (quieto()) return;
      qa('[data-fl]', r).forEach(function (e) { var k = e.dataset.fl, b = e.getBoundingClientRect().top, d = a[k] === undefined ? null : a[k] - b; if (d === null) e.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); else if (Math.abs(d) > 1) { if (e.classList.contains('i-g')) return; e.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' }); } });
      qa('[data-niv] i', r).forEach(function (e) { var k = e.parentNode.dataset.niv; if (w[k] && w[k] !== e.style.width) e.animate([{ width: w[k] }, { width: e.style.width }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    }
    var c = q('#i-cu', r); if (como === 'v' && c && !quieto()) { var z = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }); z.onfinish = pon; setTimeout(function () { if (c.isConnected && q('#i-cu', r) === c) pon(); }, 260); } else pon();
  }
  S.pinta = pinta;
  function menu() { try { INI.menu = INI.menu || {}; var n = S.pendiente(); if (INI.menu.inv !== n) { INI.menu.inv = n; pintarMenuSup_(); } } catch (e) {} }
  function trazo(r) { if (quieto()) return; var l = q('.i-gr .l', r); if (l) l.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 760, delay: 160, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }); }
  function panel(h) { /* solo cambia la ficha de al lado; en el teléfono sube desde abajo */
    if (chico()) { hoja('<div class="i-pn">' + h + '</div>', 'fi'); trazo(q('.i5-h')); pintaRec(); return; }
    qa('.i-f.sel', S.raiz).forEach(function (e) { e.classList.remove('sel'); });
    var k = S.v === 'ex' ? 'i' + S.sel : S.v === 'pe' ? 'p' + S.ped : 'q' + (S.quien === 'persona' ? S.per : S.cli); qa('[data-fl]', S.raiz).forEach(function (e) { if (e.dataset.fl === k) e.classList.add('sel'); });
    var p = q('#i-pn', S.raiz); if (!p) return; function pon() { p.innerHTML = h; p.scrollTop = 0; p.style.opacity = ''; pintaRec(); cuentas(p); entra(p, '.i-ph,.i-px>*'); trazo(p); }
    if (quieto()) pon(); else { p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130 }).onfinish = pon; }
  }
  function lista() { var c = q('#i-cu', S.raiz); c.innerHTML = cuerpo(); segs(c); }

  /* ═══ ventana: se cierra tocando fuera ═══ */
  var AC = null, foco = null;
  function hoja(h, cls) { var v = q('.i5-fo:not(.sale)'), nueva = !v; if (nueva) { quitaAviso(); foco = document.activeElement; v = document.createElement('div'); v.className = 'i5 i5-fo'; document.body.append(v); } v.innerHTML = '<div class="i5-h ' + (cls || '') + '" role="dialog" aria-modal="true" tabindex="-1">' + h + '</div>'; var x = q('.i5-h', v); if (!quieto()) x.animate(chico() ? [{ transform: 'translateY(60%)', opacity: .4 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateY(14px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); segs(v); x.focus({ preventScroll: true }); return x; }
  function cierra() { var v = q('.i5-fo'); if (!v) return; v.classList.add('sale'); v.className = 'i5 i5-fo sale'; AC = null; setTimeout(function () { v.remove(); }, quieto() ? 0 : 170); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); }
  function cab(t, d) { return '<div class="i-hh"><div><h2>' + t + '</h2>' + (d ? '<p>' + d + '</p>' : '') + '</div><button type="button" class="i-ib" data-k="cierra" aria-label="Cerrar">' + ic('x') + '</button></div>'; }
  S.cierra = cierra;
  function pie(k, x) { return '<div class="i-hf">' + ER + (x || '') + '<button type="button" class="i-b p w" data-k="' + k + '"></button></div>'; }

  /* ── renglones que se comparten entre Entregar y Pedir ── */
  function ep(l) { var i = l.i && ins(l.i); return AC.q === 'en' && AC.d === 'persona' && i && i.t === 'epp'; }
  function hayEpp() { return AC.l.some(ep); }
  function renglones() {
    var A = AC, en = A.q === 'en', libres = D.I.filter(function (i) { return i.uso && !A.l.some(function (l) { return l.i === i.id; }); });
    return A.l.map(function (l, k) {
      var i = l.i && ins(l.i), serv = A.tipo === 'Servicio';
      return '<div class="i-li" data-r="' + k + '">' + (i ? '<span><b>' + es(i.n) + '</b><small data-qd></small></span>' : '<span><input class="i-in" data-x="' + k + '" value="' + es(l.x) + '" maxlength="200" aria-label="Qué hace falta" placeholder="' + (serv ? 'Qué hay que hacer' : A.tipo === 'Repuesto' ? 'Qué repuesto hace falta' : 'Qué hace falta') + '">' + (serv ? '' : '<input class="i-in un" data-u="' + k + '" value="' + es(l.u) + '" maxlength="30" aria-label="Se cuenta en" placeholder="unidades, cajas">') + '</span>') + paso('r-' + k, l.q) + (A.l.length > 1 || en && i ? '<button type="button" class="i-ib" data-k="quita" data-n="' + k + '" aria-label="Quitar">' + ic('x') + '</button>' : '') + '</div>' +
        (ep(l) ? '<div class="i-ep"><label>Talla<input data-ta="' + k + '" maxlength="12" value="' + es(l.t || '') + '" placeholder="Si lleva"></label><label>Es<select data-nr="' + k + '">' + op(['Nuevo', 'Reposición'], l.nr) + '</select></label><label>Motivo<select data-mo="' + k + '">' + op(D.motivos, l.mo) + '</select></label></div>' : ''); }).join('') +
      (A.tipo && A.tipo !== 'Insumo' ? '<button type="button" class="i-l" data-k="otror">' + ic('mas') + 'Agregar otro renglón</button>' : libres.length || !en ? '<label class="i-ot"><select data-ot aria-label="Agregar otro insumo"><option value="">' + (A.l.length ? 'Agregar otro insumo' : 'Elige el insumo') + '</option>' + (en ? '' : '<option value="+">Algo que no está en la lista</option>') + opI(libres) + '</select></label>' : '');
  }
  /* lo último que se le dio dice si es nuevo o reposición; se puede cambiar */
  function defecto(l) { if (!ep(l) || l.tocado) return; var p = pers(AC.a), u = p && deP(p).map(function (e) { return e.it.filter(function (x) { return x.i === l.i; })[0]; }).filter(Boolean)[0]; l.nr = u ? 'Reposición' : 'Nuevo'; l.mo = u ? 'Consumo normal' : 'Ingreso'; if (!l.t) l.t = (/\btalla\s+(\S{1,6})$/i.exec(ins(l.i).n) || [])[1] || u && u.t || ''; }
  function pintaR(todo) {
    var r = q('#i-rg'); if (!r) return; if (todo) { AC.l.forEach(defecto); r.innerHTML = renglones(); }
    AC.l.forEach(function (l, k) { var e = q('[data-r="' + k + '"] [data-qd]', r), i = l.i && ins(l.i); if (!e) return; if (AC.q === 'en') { var z = i.hay - l.q; e.textContent = (z < 0 ? 'No alcanza: hay ' + num(i.hay) : 'Hay ' + num(i.hay) + ', quedan ' + num(z)) + (ep(l) && i.nor ? '. ' + i.nor : ''); e.className = z < 0 ? 'mal' : i.min && z <= i.min ? 'avi' : ''; } else { e.textContent = 'Hay ' + num(i.hay) + (viene(i.id) ? ', vienen ' + num(viene(i.id)) : '') + '. Con esto quedan ' + num(i.hay + viene(i.id) + l.q); e.className = ''; } }); listoAC();
  }
  function corta(L) { return L.some(function (l) { return l.i && l.q > ins(l.i).hay; }); }
  function val(id) { var e = q(id); return e ? e.value.trim() : ''; }
  function listoAC() {
    var A = AC, b = q('.i-hf .p'), n = A.l.reduce(function (t, l) { return t + l.q; }, 0), f = ''; if (!b || b.classList.contains('gu')) return;
    if (!A.l.length) f = A.q === 'en' ? 'Elige qué se entrega' : 'Elige qué pedir'; else if (A.l.some(function (l) { return !l.q; })) f = 'Falta la cantidad'; else if (A.l.some(function (l) { return !l.i && !l.x.trim(); })) f = 'Escribe qué hace falta';
    if (A.q === 'en') {
      var m = q('#i-mo'), c = corta(A.l), e = hayEpp(), P = pers(A.a), nom = A.a === '+' ? val('#e-n') : P ? P.n : A.a; m.hidden = !c;
      if (!f) f = !A.a ? 'Elige a quién' : A.a === '+' && nom.length < 3 ? 'Escribe su nombre' : A.a === '+' && !val('#e-p') ? 'Elige su puesto' : e && q('#e-c') && val('#e-c').length < 4 ? 'Falta la cédula' : c && A.mot.trim().length < 3 ? 'Escribe el motivo' : !e ? '' : A.modo === 'papel' ? (A.sube ? 'Subiendo la hoja' : A.originalId ? '' : 'Falta subir la hoja firmada') : A.firma ? '' : 'Falta la firma';
      b.textContent = f || (c ? 'Se entregó igual, anotar' : 'Entregar ' + (A.l.length === 1 ? cu(ins(A.l[0].i), n) : pl(A.l.length, 'cosa', 'cosas')) + (chico() ? '' : ' a ' + nom));
    } else { if (!f && !val('#i-pa')) f = 'Falta para qué es'; if (!f && A.sube) f = 'Subiendo el archivo'; b.textContent = f || 'Enviar a Compras'; }
    b.disabled = !!f;
  }

  /* ═══ Entregar ═══ */
  function abreEntregar(id, quien) {
    AC = { q: 'en', d: 'persona', a: quien || '', l: id ? [{ i: id, q: 1 }] : [], firma: false, mot: '', modo: 'pantalla', bp: '', bc: '', f: H }; if (id && ins(id).t === 'rec') AC.d = 'cliente';
    hoja(cab('Entregar') + '<div class="i-hc"><div id="i-qn"></div><h3>Qué se entrega</h3><div id="i-rg"></div><label class="i-ca2" id="i-mo" hidden>Se entrega más de lo que hay. ¿Por qué?<input id="i-mt" maxlength="120" placeholder="Por ejemplo, llegó una compra sin registrar"></label><div id="i-fi"></div><p class="i-dia"><button type="button" class="i-l" data-k="otrodia">Fue otro día</button><label class="i-ca2" hidden>Qué día se entregó<input type="date" id="i-fe" max="' + H + '" value="' + H + '"></label></p></div>' + pie('hazen')); quienes(); pintaR(1); firma();
  }
  function quienes() {
    var A = AC, per = A.d === 'persona';
    q('#i-qn').innerHTML = seg('d', A.d, [['persona', 'A una persona'], ['cliente', 'A un cliente']]) + (per ? (D.P.length > 9 ? '<input class="i-in bu" data-bp aria-label="Buscar persona" placeholder="Buscar persona">' : '') + '<div class="i-op" id="i-ps"></div><div id="i-nu"></div>' : '<p class="i-nt">Lo que va en un recibo se descuenta solo. Usa esto si se entregó sin recibo.</p><div id="i-cl"></div>'); segs(q('#i-qn')); if (per) { chips(); datosP(); } else losC();
  }
  function chips() { var A = AC, L = D.P.filter(function (p) { return p.id === A.a || !A.bp || sinT(p.n).indexOf(sinT(A.bp)) >= 0; }).slice(0, 12); if (A.a && A.a !== '+' && !L.some(function (p) { return p.id === A.a; })) L.unshift(pers(A.a)); q('#i-ps').innerHTML = L.concat([{ id: '+', n: 'Persona nueva' }]).map(function (p) { return '<button type="button" data-k="a" data-v="' + es(p.id) + '" aria-pressed="' + (A.a === p.id) + '">' + es(p.n) + '</button>'; }).join(''); }
  function datosP() { /* solo se pide lo que falta para la constancia */
    var A = AC, p = pers(A.a), b = q('#i-nu'); if (!b) return; var nu = A.a === '+', ce = nu || p && !p.ced && hayEpp(), cl = nu ? 'n' : ce ? 'c' : ''; if (b.dataset.c === cl + A.a) return; b.dataset.c = cl + A.a;
    b.innerHTML = nu ? '<label class="i-ca2">Nombre completo<input id="e-n" maxlength="80"></label><div class="i-d2"><label class="i-ca2">Cédula<input id="e-c" maxlength="30"></label><label class="i-ca2">Puesto<select id="e-p"><option value="">Elige</option>' + op(D.puestos) + '</select></label></div><label class="i-ca2">Trabaja en<select id="e-l">' + op(D.lineas) + '</select></label>' : ce ? '<label class="i-ca2">Su cédula, para la constancia<input id="e-c" maxlength="30"></label>' : '';
  }
  function losC() { /* se busca escribiendo: hay cientos de clientes */
    var A = AC, b = q('#i-cl'); if (A.a) { b.innerHTML = '<div class="i-li"><span><b>' + es(A.a) + '</b></span><button type="button" class="i-l" data-k="otroc">Cambiar</button></div>'; return; }
    b.innerHTML = '<input class="i-in bu" data-bc aria-label="Buscar el cliente" placeholder="Busca el cliente" value="' + es(A.bc) + '"><div class="i-op" id="i-cs"></div>'; sugC();
  }
  function sugC() { var t = sinT(AC.bc).trim(), L = t.length < 2 ? [] : clientes().filter(function (n) { return sinT(n).indexOf(t) >= 0; }).slice(0, 6); q('#i-cs').innerHTML = L.map(function (n) { return '<button type="button" data-k="ac" data-v="' + es(n) + '">' + es(n) + '</button>'; }).join('') + (t.length > 1 && !L.length ? '<span class="i-gris">No hay ningún cliente con ese nombre</span>' : ''); }
  function firma() {
    var f = q('#i-fi'), A = AC; if (!f) return; var va = hayEpp(); if (!va) { f.innerHTML = ''; A.firma = false; return; }
    f.innerHTML = '<h3>Firma de quien recibe <button type="button" class="i-l" data-k="borraf" hidden>Borrar</button></h3>' + seg('fm', A.modo, [['pantalla', 'Firma aquí'], ['papel', 'Firmó en papel']]) +
      (A.modo === 'papel' ? '<label class="i-ad' + (A.originalId ? ' ya' : '') + '"><span id="i-an">' + (A.originalId ? es(A.origN) : 'Subir la hoja firmada, en foto o PDF') + '</span><input type="file" accept="image/*,application/pdf" data-fo="original"></label><button type="button" class="i-l" data-k="paraf">' + ic('imprimir') + 'Imprimir la hoja para que la firme</button>' : '<canvas class="i-cv" aria-label="Firmar aquí con el dedo"></canvas>') +
      '<p class="i-nt">Queda como constancia F-SST-01 en el expediente de quien recibe.</p>'; segs(f); A.firma = false; A.firmaId = '';
    var c = q('canvas', f); if (!c) return; var g = c.getContext('2d'), z = Math.min(2, devicePixelRatio || 1), on = 0, tr = 0; c.width = c.offsetWidth * z; c.height = c.offsetHeight * z; g.scale(z, z); g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#14306b';
    function p(e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    c.onpointerdown = function (e) { on = 1; try { c.setPointerCapture(e.pointerId); } catch (x) {} var a = p(e); g.beginPath(); g.moveTo(a[0], a[1]); e.preventDefault(); };
    c.onpointermove = function (e) { if (!on) return; var a = p(e); g.lineTo(a[0], a[1]); g.stroke(); A.firmaId = ''; if (++tr > 6 && !A.firma) { A.firma = true; c.classList.add('ya'); q('[data-k=borraf]', f).hidden = false; listoAC(); } };
    c.onpointerup = c.onpointercancel = function () { on = 0; };
  }
  function mia(t) { var e = new Error(t); e.mia = 1; return e; }
  /* sube la firma o la hoja; devuelve su número de archivo */
  function sube(clase, pr) { return llama('api_invSubida', PIN, clase, pr.meta).then(function (r) { if (!r || r.ok === false) throw mia((r && r.error) || 'No se pudo subir.'); return ARCH.subir(r.subida, pr).then(function () { return r.archivoId; }, function (e) { throw mia(e.message || 'No se pudo subir.'); }); }, function () { throw mia('Sin señal: no se subió. Intenta de nuevo.'); }); }
  function subeFirma(A) {
    if (!hayEpp() || A.modo === 'papel' || A.firmaId) return Promise.resolve();
    return new Promise(function (ok, no) { q('.i-cv').toBlob(function (b) { b ? ok(b) : no(mia('No se pudo leer la firma. Firma otra vez.')); }, 'image/png'); }).then(function (b) { return sube('firma', { blob: b, meta: { nombre: 'firma.png', mime: 'image/png', tamano: b.size } }); }).then(function (id) { A.firmaId = id; });
  }
  function personaAC() { var A = AC, p = pers(A.a); return { nombre: A.a === '+' ? val('#e-n') : p.n, ced: val('#e-c'), puesto: A.a === '+' ? val('#e-p') : p.c, linea: A.a === '+' ? val('#e-l') : p.li }; }

  /* ═══ Pedir ═══ */
  function vacioR(t) { return { x: '', q: 1, u: t === 'Servicio' ? 'servicio' : 'unidades' }; }
  function abrePedir(L, tipo, o) {
    o = o || {}; AC = { q: 'pe', tipo: tipo || 'Insumo', l: L, urg: 0, origen: o.origen || '', pt: o.paraTipo || '' };
    hoja(cab('Pedir a Compras', 'No hace falta el precio: lo consigue Compras.') + '<div class="i-hc"><div id="i-tp">' + seg('pt', AC.tipo, [['Insumo', 'Insumo'], ['Repuesto', 'Repuesto'], ['Servicio', 'Servicio'], ['Otro', 'Otro']]) + '</div><div id="i-rg"></div><label class="i-ca2">Para qué es<input id="i-pa" list="i-pl" maxlength="120" value="' + es(o.para || (AC.tipo === 'Insumo' ? 'Bodega de logística' : '')) + '" placeholder="Un camión, un equipo, un cliente"></label><datalist id="i-pl">' + op(['Bodega de logística', 'Oficina'].concat(D.camiones, D.equipos, clientes())) + '</datalist>' +
      '<h3>Para cuándo</h3>' + seg('urg', '0', [['0', 'Normal'], ['1', 'Esta semana'], ['2', 'Urgente']]) + '<label class="i-ca2">Por qué hace falta<input id="i-no" maxlength="600" placeholder="Opcional"></label><label class="i-ca2">Proveedor que conoces<input id="i-pv" maxlength="120" placeholder="Opcional"></label><label class="i-ad"><span id="i-an">Agregar una foto o una cotización</span><input type="file" accept="image/*,application/pdf" data-fo="adjunto"></label></div>' + pie('hazpe')); pintaR(1);
  }
  /* desde Flota y mantenimiento llega ya escrito */
  S.pedir = function (p) { p = p || {}; function va() { var t = /^serv/i.test(p.tipo || '') ? 'Servicio' : /^rep/i.test(p.tipo || '') ? 'Repuesto' : /^otro/i.test(p.tipo || '') ? 'Otro' : p.tipo || !p.desc ? 'Insumo' : 'Servicio', i = p.desc && D.I.filter(function (x) { return sinT(x.n) === sinT(p.desc); })[0], r = vacioR(t); r.x = p.desc || ''; r.q = +p.cant || 1; if (p.unidad) r.u = p.unidad; mide(); abrePedir(i && t === 'Insumo' ? [{ i: i.id, q: +p.cant || 1 }] : p.desc || t !== 'Insumo' ? [r] : [], t, p); } if (D.ok) va(); else { aviso('Abriendo el pedido'); carga().then(function () { q('#i5-t').classList.remove('v'); va(); }, function (e) { aviso(e.message); }); } };

  /* ═══ Insumo ═══ */
  function abreInsumo(id) {
    var i = id ? ins(id) : null, un1 = D.cat.filter(function (c) { return !c.i || i && c.i === i.id; }); AC = { q: 'in', id: id, t: i ? i.t : S.tipo || 'rec' };
    hoja(cab(i ? 'Cambiar ' + es(i.n) : 'Insumo nuevo', i ? 'Lo que hay no se cambia aquí. Para eso está Contar.' : '') + '<div class="i-hc"><label class="i-ca2">Nombre<input id="n-n" maxlength="80" value="' + es(i ? i.n : '') + '" placeholder="Por ejemplo, Recipiente rojo 20 galones"></label><h3>De qué tipo es</h3>' + seg('nt', AC.t, [['rec', 'Recipientes'], ['epp', 'Protección'], ['otr', 'Otro']]) +
      '<label class="i-ca2" data-s="otr">Qué clase de cosa<select id="n-c">' + op(CATS, i && CATS.indexOf(i.cat) >= 0 ? i.cat : 'Otro') + '</select></label><div class="i-d2"><label class="i-ca2">Se cuenta en<input id="n-u" maxlength="30" value="' + es(i ? i.us : '') + '" placeholder="cajas, pares"></label><label class="i-ca2" id="n-dv">Se repone cada<input id="n-v" inputmode="numeric" value="' + (i && i.vida || '') + '" placeholder="días, si aplica"></label></div>' +
      '<div data-s="epp"><label class="i-ca2">Norma que cumple<input id="n-r" maxlength="60" value="' + es(i ? i.nor : '') + '" placeholder="Por ejemplo, ASTM F2413"></label><label class="i-ca2">Cómo es<input id="n-e" maxlength="100" value="' + es(i ? i.esp : '') + '" placeholder="Por ejemplo, puntera de acero"></label><label class="i-ca2">Se entrega a<select id="n-en">' + (i ? '' : '<option value="">Lo consumible al equipo, lo demás a cada uno</option>') + '<option value="equipo"' + (i && i.eq ? ' selected' : '') + '>El equipo de ruta, con una firma</option><option value="persona"' + (i && i.t === 'epp' && !i.eq ? ' selected' : '') + '>Cada uno, con su firma</option></select></label></div>' +
      (un1.length ? '<label class="i-ca2" data-s="rec otr">En los recibos se llama<select id="n-k"><option value="">No va en los recibos</option>' + un1.map(function (c) { return '<option value="' + es(c.id) + '"' + (i && c.i === i.id ? ' selected' : '') + '>' + es(c.n) + '</option>'; }).join('') + '</select></label><p class="i-nt" data-s="rec otr">Así, lo que se deja en ruta se descuenta solo.</p>' : '') +
      (i ? '' : '<div class="i-d3"><label class="i-ca2">Hay hoy<input id="n-h" inputmode="numeric" placeholder="0"></label><label class="i-ca2">Avisar en<input id="n-mi" inputmode="numeric" placeholder="0"></label><label class="i-ca2">Pedir hasta<input id="n-ma" inputmode="numeric" placeholder="0"></label></div>') + '</div>' + pie('hazin', i ? '<button type="button" class="i-b" data-k="nouso" data-i="' + id + '">Ya no se usa</button>' : '')); listoIn();
  }
  function dura() { return AC.t === 'epp' || AC.t === 'otr' && /^(Limpieza|Bioseguridad)$/.test(val('#n-c')); }
  function listoIn() { qa('.i5-h [data-s]').forEach(function (e) { e.hidden = e.dataset.s.indexOf(AC.t) < 0; }); if (q('#n-dv')) q('#n-dv').hidden = !dura(); var b = q('.i-hf .p'), f = !val('#n-n') ? 'Falta el nombre' : !val('#n-u') ? 'Falta en qué se cuenta' : ''; b.disabled = !!f; b.textContent = f || (AC.id ? 'Guardar' : 'Agregar'); }

  /* ═══ Anular ═══ */
  function abreAnular(id, con) {
    var m = id && D.M.filter(function (x) { return x.id === id; })[0]; if (m && m.con) con = m.con; var e = con && cons(con), L = con ? e.todo.map(function (x) { return [x.n, x.q]; }) : [[ins(m.i).n, null]], i = m && ins(m.i);
    AC = { q: 'an', d: con ? { con: con } : { id: id } };
    hoja(cab(con ? 'Anular la constancia' : 'Anular este movimiento', 'No se borra. Queda tachado, con tu nombre y el motivo.') + '<div class="i-hc">' + (con ? '<div class="i-li"><span><b>' + es(e.num) + '</b><small>' + es(e.n) + ', ' + fd(e.f) + '</small></span></div>' + L.map(function (x) { return '<div class="i-li"><span>' + es(x[0]) + '</span><strong>' + num(x[1]) + '</strong></div>'; }).join('') + '<p class="i-nt">Se anula completa y todo vuelve a la bodega. Su número no se vuelve a usar.</p>' : '<div class="i-li"><span><b>' + es(i.n) + '</b><small>' + es(m.a) + ', ' + es(m.doc) + '</small></span><strong>' + (m.k === 's' ? '−' : m.q > 0 ? '+' : '−') + num(Math.abs(m.q)) + '</strong></div><p class="i-nt">Hoy hay ' + num(i.hay) + '. Al anularlo quedan ' + num(i.hay + (m.k === 's' ? m.q : -m.q)) + '.</p>') + '<label class="i-ca2">Motivo<input id="a-m" maxlength="120" placeholder="Por ejemplo, se anotó a quien no era"></label></div><div class="i-hf">' + ER + '<button type="button" class="i-b p w" data-k="hazan" disabled>Escribe el motivo</button></div>', 'ch'); q('#a-m').focus();
  }

  /* ═══ La constancia F-SST-01 y la lista para el auditor ═══ */
  function abreActa(id) {
    EPPA.estilo(); AC = { q: 'ac', id: id }; hoja(cab('Constancia de entrega') + '<div class="i-hc"><p class="i-gris">Abriendo la constancia</p></div>', 'gr');
    llama('api_invConstancia', PIN, id).then(function (r) {
      if (!AC || AC.id !== id || !q('.i5-h')) return; if (!r || r.ok === false) { q('.i5-h .i-hc').innerHTML = '<p class="i-gris">' + es((r && r.error) || 'No se pudo abrir.') + '</p>'; return; }
      AC.r = r; var o = r.c.original, im = o && /^image/.test(o.mime || '');
      hoja(cab(es(r.c.num), es(r.c.nombre) + ', ' + fd(r.c.fecha)) + '<div class="i-hc">' + (r.formato.aprobado ? '' : '<p class="i-nt avi">El formato F-SST-01 todavía está por aprobar en Calidad.</p>') + (r.c.originalId && !o ? '<p class="i-nt mal">La hoja firmada no está disponible.</p>' : '') + (im ? '<img class="i-or" src="' + es(o.url) + '" alt="Hoja firmada a mano">' : '') + '<div class="i-doc">' + EPPA.hoja(r) + '</div></div><div class="i-hf">' + ER + (D.pu.corrige && !r.c.anulada ? '<button type="button" class="i-b" data-k="anulac" data-c="' + es(id) + '">Anular</button>' : '') + (o ? '<button type="button" class="i-b" data-k="verorig">Ver la hoja firmada</button>' : '') + '<button type="button" class="i-b p w" data-k="imprac">Imprimir</button></div>', 'gr');
    }, function () { if (AC && AC.id === id && q('.i5-h .i-hc')) q('.i5-h .i-hc').innerHTML = '<p class="i-gris">Sin señal. No se pudo abrir.</p>'; });
  }
  function abreAud() {
    EPPA.estilo(); AC = { q: 'au', a: D.mas(H, -364), b: H, p: '' };
    hoja(cab('Entregas de equipo de protección', 'Lo que pide el auditor de ISO 45001: cada entrega con su constancia, y lo que falta.') + '<div class="i-hc"><div class="i-au"><label class="i-ca2">Desde<input type="date" data-au="a" max="' + H + '" value="' + AC.a + '"></label><label class="i-ca2">Hasta<input type="date" data-au="b" max="' + H + '" value="' + AC.b + '"></label><label class="i-ca2">De quién<select data-au="p"><option value="">Todas las personas</option>' + D.P.filter(function (p) { return p.ficha; }).map(function (p) { return '<option value="' + es(p.id) + '">' + es(p.n) + '</option>'; }).join('') + '</select></label></div><div id="i-al"><p class="i-gris">Buscando</p></div></div><div class="i-hf">' + ER + '<button type="button" class="i-b p w" data-k="impral" disabled>Imprimir la lista</button></div>', 'gr'); cargaAud();
  }
  function cargaAud() {
    var A = AC, n = A.n = (A.n || 0) + 1, b = q('[data-k=impral]'); b.disabled = true; q('#i-al').classList.add('esp');
    llama('api_invAuditor', PIN, { desde: A.a, hasta: A.b, persona: A.p }).then(function (r) {
      if (AC !== A || A.n !== n) return; var c = q('#i-al'); c.classList.remove('esp'); if (!r || r.ok === false) { c.innerHTML = '<p class="i-gris">' + es((r && r.error) || 'No se pudo abrir.') + '</p>'; return; }
      A.r = r; var P = pers(A.p), v = r.lista.filter(function (e) { return !e.an; });
      c.innerHTML = '<p class="i-nt"><b>' + pl(v.length, 'constancia', 'constancias') + '</b>' + (r.lista.length - v.length ? ' y ' + pl(r.lista.length - v.length, 'anulada', 'anuladas') : '') + (r.falta.length ? '. A ' + pl(r.falta.length, 'persona le falta', 'personas les falta') + ' algo' : '. Nadie tiene equipo pendiente') + (r.sueltas.length ? '. ' + pl(r.sueltas.length, 'entrega se anotó', 'entregas se anotaron') + ' sin constancia' : '') + '.</p>' + (r.formato.aprobado ? '' : '<p class="i-nt avi">El formato F-SST-01 todavía está por aprobar en Calidad. El auditor lo va a preguntar.</p>') + '<div class="i-doc">' + EPPA.lista(r, P && P.n) + '</div>'; b.disabled = false;
    }, function () { if (AC === A && A.n === n) q('#i-al').innerHTML = '<p class="i-gris">Sin señal. No se pudo abrir.</p>'; });
  }

  /* ═══ lo que hace cada botón ═══ */
  function listo(r, t, sel) { cierra(); if (S.raiz) pinta(); aviso(t, r.des); }
  var K = {
    v: function (b) { S.v = b.dataset.v; S.b = ''; S.mas = 0; S.mov = ''; S.cont = ''; qa('[data-k=v]', S.raiz).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); segs(S.raiz); pinta('v'); },
    tipo: function (b) { S.tipo = b.dataset.v; var L = D.I.filter(function (i) { return i.uso && (!S.tipo || i.t === S.tipo); }); if (L.length && !L.some(function (i) { return i.id === S.sel; })) S.sel = L[0].id; pinta(); },
    quien: function (b) { S.quien = b.dataset.v; pinta(); entra(S.raiz, '.i-f'); }, mov: function (b) { S.mov = b.dataset.v; S.mas = 0; pinta(); }, mas: function () { S.mas++; pinta(); }, mase: function () { S.masE = S.per; if (chico()) { var y = q('.i5-h .i-pn').scrollTop; q('.i5-h .i-pn').innerHTML = panelEn(); q('.i5-h .i-pn').scrollTop = y; } else pinta(); },
    ver: function (b) { S.sel = b.dataset.i; panel(panelEx()); }, verp: function (b) { S.ped = b.dataset.p; S.cont = ''; panel(panelPe()); }, verq: function (b) { if (S.quien === 'persona') S.per = b.dataset.q; else S.cli = b.dataset.q; panel(panelEn()); },
    verped: function (b) { S.ped = b.dataset.p; S.v = 'pe'; S.b = ''; cierra(); pinta('v'); if (chico()) setTimeout(function () { panel(panelPe()); }, 420); },
    todosmov: function (b) { S.v = 'mo'; S.mov = ''; S.b = ins(b.dataset.i).n; cierra(); pinta('v'); },
    cierra: cierra, entregar: function (b) { abreEntregar(b.dataset.i, b.dataset.q); },
    pedir: function (b) { var i = b.dataset.i && ins(b.dataset.i), F = faltaPedir(); if (!i && S.v !== 'pe') i = F[0]; abrePedir(i ? [{ i: i.id, q: sugiere(i) }] : []); }, pedirtodo: function () { abrePedir(faltaPedir().map(function (i) { return { i: i.id, q: sugiere(i) }; })); },
    insumo: function () { abreInsumo(); }, editar: function (b) { abreInsumo(b.dataset.i); }, contar: function () { abreCt(); }, contar1: function (b) { abreCt(b.dataset.i); }, empezar: function () { abreCt(null, primerDia()); },
    dejar: function () { sueltaCt(); pinta('v'); },
    igual: function (b) { var id = b.dataset.i, C = S.ct, i = ins(id), x = q('input[data-n="c-' + id + '"]', S.raiz); if (C.v[id] === i.hay) { delete C.v[id]; x.value = ''; } else { C.v[id] = i.hay; x.value = i.hay; } pintaCt(); },
    guardact: function (b) {
      var C = S.ct, L = difs(), mt = (q('#i-mot') || {}).value || 'Conteo físico';
      if (C.primero) return haz(b, 'empezar', { lineas: L.map(function (id) { var i = deCt(id); return /^\*/.test(id) ? { n: i.n, cat: i.cat, us: i.us, hay: C.v[id], min: i.min, max: i.max, vida: i.vida, nor: i.nor, esp: i.esp, ent: i.ent, catId: i.catId } : { i: id, hay: C.v[id] }; }) }, function () { sueltaCt(); S.v = 'ex'; S.tipo = ''; pinta('v'); aviso('El inventario empieza con ' + pl(L.length, 'insumo', 'insumos')); });
      if (L.length && mt.trim().length < 3) { q('#i-mot').focus(); return; }
      haz(b, 'contar', { motivo: mt, lineas: Object.keys(C.v).map(function (id) { return { i: id, q: C.v[id] }; }) }, function (r) { sueltaCt(); pinta('v'); aviso(r.ajustes ? 'Conteo guardado con ' + pl(r.ajustes, 'diferencia', 'diferencias') : 'Conteo guardado, todo está igual', r.des); });
    },
    d: function (b) { AC.d = b.dataset.v; AC.a = ''; quienes(); pintaR(1); firma(); listoAC(); },
    a: function (b) { AC.a = b.dataset.v; qa('#i-ps button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); datosP(); pintaR(1); if (AC.a === '+') q('#e-n').focus(); }, ac: function (b) { AC.a = b.dataset.v; losC(); listoAC(); }, otroc: function () { AC.a = ''; AC.bc = ''; losC(); q('[data-bc]').focus(); listoAC(); },
    quita: function (b) { var e = hayEpp(); AC.l.splice(+b.dataset.n, 1); pintaR(1); if (AC.q === 'en') { datosP(); if (e !== hayEpp()) firma(); listoAC(); } }, otror: function () { AC.l.push(vacioR(AC.tipo)); pintaR(1); var x = qa('#i-rg [data-x]').pop(); if (x) x.focus(); }, borraf: function () { AC.firma = false; firma(); listoAC(); }, fm: function (b) { AC.modo = b.dataset.v; marca(b); firma(); listoAC(); },
    otrodia: function (b) { b.hidden = true; b.nextElementSibling.hidden = false; q('#i-fe').focus(); },
    paraf: function () { var A = AC, P = A.a && personaAC(), L; if (!P || !P.nombre) { error('Elige primero a quién se le entrega.'); return; } error(''); L = A.l.filter(ep).map(function (l) { var i = ins(l.i); return { nombre: i.n, cant: l.q, talla: l.t, espec: i.esp, nor: i.nor, nr: l.nr, mot: l.mo }; });
      llama('api_invConstancia', PIN, '', A.a === '+' ? '' : A.a).then(function (r) { if (!r || r.ok === false) throw 0; if (!EPPA.imprime(EPPA.hoja({ empresa: r.empresa, formato: r.formato, c: { num: '', nombre: P.nombre, ced: P.ced || r.ced || '', cargo: P.puesto, linea: P.linea, fecha: A.f, items: L, entregadoPor: USUARIO.nombre } }), 'Constancia de entrega de EPP')) error('El navegador no dejó abrir la hoja. Permite las ventanas para este sitio.'); }).catch(function () { error('No se pudo preparar la hoja. Intenta de nuevo.'); }); },
    pt: function (b) { AC.tipo = b.dataset.v; AC.l = AC.tipo === 'Insumo' ? faltaPedir().slice(0, 1).map(function (i) { return { i: i.id, q: sugiere(i) }; }) : [vacioR(AC.tipo)]; marca(b); var p = q('#i-pa'); if (AC.tipo === 'Insumo' && !p.value) p.value = 'Bodega de logística'; else if (AC.tipo !== 'Insumo' && p.value === 'Bodega de logística') p.value = ''; pintaR(1); }, urg: function (b) { AC.urg = +b.dataset.v; marca(b); }, nt: function (b) { AC.t = b.dataset.v; marca(b); listoIn(); },
    hazen: function (b) {
      var A = AC, L = A.l.map(function (l) { return { i: l.i, q: l.q, talla: l.t || '', nr: l.nr || '', mot: l.mo || '' }; }), mot = corta(A.l) ? A.mot.trim() : '';
      if (A.d === 'cliente') return haz(b, 'cliente', { a: A.a, lineas: L, motivo: mot, f: A.f }, function (r) { S.cli = A.a; listo(r, 'Entregado a ' + A.a); });
      var P = personaAC(); guarda(b, function () { return subeFirma(A).then(function () { return llama('api_invHacer', PIN, 'persona', { pid: A.a === '+' ? '' : A.a, persona: P, lineas: L, firmaId: A.modo === 'papel' ? '' : A.firmaId || '', originalId: A.modo === 'papel' ? A.originalId || '' : '', motivo: mot, f: A.f }); }); }, function (r) { if (r.pid) S.per = r.pid; listo(r, 'Entregado a ' + P.nombre + (r.num ? ', constancia ' + r.num : '')); });
    },
    hazpe: function (b) { var A = AC, pa = val('#i-pa'); haz(b, 'pedir', { tipo: RQT[A.tipo], paraTipo: D.camiones.indexOf(pa) >= 0 ? 'camion' : /^bodega/i.test(pa) ? 'bodega' : /^oficina/i.test(pa) ? 'oficina' : clientes().indexOf(pa) >= 0 ? 'cliente' : 'otro', para: pa, renglones: A.l.map(function (l) { var i = l.i && ins(l.i); return i ? { desc: i.n, cant: l.q, unidad: l.q === 1 ? i.u : i.us, insumoId: i.id } : { desc: l.x.trim(), cant: l.q, unidad: l.u }; }), porque: val('#i-no'), urgencia: URG[A.urg], proveedorSugerido: val('#i-pv'), archivoId: A.archivoId || '', origen: A.origen }, function (r) { S.ped = r.reqId; listo(r, r.reqId + ' enviado a Compras'); }); },
    hazin: function (b) {
      var A = AC, v = function (s) { return Math.max(0, parseInt(val(s), 10) || 0); }, e = A.t === 'epp', k = q('#n-k'), d = { n: val('#n-n'), us: val('#n-u').toLowerCase(), cat: e ? 'EPP' : A.t === 'rec' ? TIPO.rec : val('#n-c'), vida: dura() ? v('#n-v') : 0, nor: e ? val('#n-r') : '', esp: e ? val('#n-e') : '', ent: e ? val('#n-en') : '', catId: e || !k ? '' : k.value };
      if (S.ct && S.ct.primero) { var f = forma(d.us), id = '*n' + Date.now().toString(36); S.ct.L.push(Object.assign(d, { id: id, t: A.t, u: f[0], us: f[1], hay: 0, min: v('#n-mi'), max: Math.max(v('#n-mi'), v('#n-ma')), uso: true })); if (v('#n-h')) S.ct.v[id] = v('#n-h'); cierra(); pinta(); return; }
      if (A.id) d.i = A.id; else { d.hay = v('#n-h'); d.min = v('#n-mi'); d.max = v('#n-ma'); }
      haz(b, 'insumo', d, function (r) { S.sel = r.i; if (!A.id) S.tipo = ''; listo(r, A.id ? 'Cambio guardado' : d.n + ' agregado'); });
    },
    nouso: function (b) { var i = ins(b.dataset.i); haz(b, 'uso', { i: i.id, si: 0 }, function (r) { listo(r, i.n + ' sale de la lista. Su historia se queda'); }); }, vuelve: function (b) { var i = b.dataset.i; haz(b, 'uso', { i: i, si: 1 }, function (r) { S.sel = i; pinta(); aviso(ins(i).n + ' vuelve a la lista', r.des); }); },
    anular: function (b) { abreAnular(b.dataset.m); }, anulac: function (b) { abreAnular('', b.dataset.c); }, hazan: function (b) { var A = AC, c = !!A.d.con; haz(b, 'anular', Object.assign({ motivo: val('#a-m') }, A.d), function (r) { listo({}, c ? 'Constancia anulada. Todo volvió a la bodega' : 'Movimiento anulado'); }); },
    confc: function (b) { haz(b, 'confirmar', { con: b.dataset.c }, function (r) { listo({}, r.num + ' confirmada'); }); }, nocoin: function (b) { abreNo(b.dataset.c); }, hazno: function (b) { haz(b, 'nocoincide', Object.assign({ motivo: val('#x-m') }, AC.d), function (r) { listo({}, r.num + ' anulada. El conductor tiene que firmar otra vez'); }); },
    responde: function (b) { haz(b, 'responder', { id: b.dataset.p, texto: q('textarea', b.parentNode).value.trim() }, function () { listo({}, 'Respuesta enviada a Compras'); }); },
    llego: function (b) { S.cont = b.dataset.p; panel(panelPe()); }, hecho: function (b) { var id = b.dataset.p; haz(b, 'hecho', { id: id }, function (r) { listo(r, id + ' terminado'); }); },
    recibe: function (b) { var p = ped(b.dataset.p), P = b.parentNode, V = llegaron(p, P).filter(function (v) { return v.q; }), bo = V.reduce(function (t, v) { return t + (v.i === '-' ? 0 : v.q); }, 0); haz(b, 'recibir', { id: p.id, lineas: V, factura: val('#i-fac') }, function (r) { S.cont = ''; listo(r, bo ? (bo === 1 ? 'Entró 1' : 'Entraron ' + num(bo)) + ' a la bodega' + (r.falta ? ', faltan ' + num(r.falta) : '') : p.id + ' recibido'); }); },
    nollega: function (b) { AC = { q: 'nl', id: b.dataset.p }; hoja(cab('Cerrar ' + AC.id, 'Lo que ya entró se queda. Lo que falta deja de esperarse.') + '<div class="i-hc"><label class="i-ca2">Por qué no va a llegar<input id="c-m" maxlength="120" placeholder="Por ejemplo, el proveedor ya no lo tiene"></label></div><div class="i-hf">' + ER + '<button type="button" class="i-b p w" data-k="hazce" disabled>Escribe el motivo</button></div>', 'ch'); q('#c-m').focus(); },
    hazce: function (b) { var id = AC.id; haz(b, 'cerrar', { id: id, motivo: val('#c-m') }, function () { listo({}, id + ' cerrado'); }); },
    retira: function (b) { var id = b.dataset.p; haz(b, 'deshacer', { req: id, que: 'pedido' }, function () { listo({}, id + ' retirado'); }); },
    adj: function (b) { llama('api_reqVerAdjunto', PIN, b.dataset.p).then(function (r) { if (!r || r.ok === false) return aviso((r && r.error) || 'No se pudo abrir.'); if (window.VR && VR.pestana) VR.pestana(r.url); else window.open(r.url, '_blank'); }, function () { aviso('Sin señal. No se pudo abrir.'); }); },
    versp: function (b) { var p = ped(b.dataset.p); cierra(); VR.abrir('SolicitudVista.html?id=' + encodeURIComponent(p.sp), 'Solicitud de pago ' + p.sp, p.prov); },
    acta: function (b) { abreActa(b.dataset.c); }, auditor: abreAud, imprac: function () { if (!EPPA.imprime(EPPA.hoja(AC.r), AC.r.c.num)) error('El navegador no dejó abrir la hoja. Permite las ventanas para este sitio.'); }, impral: function () { var P = pers(AC.p); if (!EPPA.imprime(EPPA.lista(AC.r, P && P.n), 'Entregas de equipo de protección', 1)) error('El navegador no dejó abrir la hoja. Permite las ventanas para este sitio.'); },
    verorig: function () { var o = AC.r.c.original; if (window.VR && VR.pestana) VR.pestana(o.url); else window.open(o.url, '_blank'); }, recarga: function () { S.monta(); }
  };
  function marca(b) { qa('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); segs(b.closest('.i5')); }
  K.menos = function (b) { suma(b, -1); }; K.mas1 = function (b) { suma(b, 1); };
  function suma(b, d) { var x = q('input', b.parentNode), v = parseInt(x.value, 10); if (isNaN(v)) v = parseInt(x.placeholder, 10) || 0; x.value = Math.max(0, v + d); cambioN(x); if (!quieto()) x.animate([{ transform: 'translateY(' + (d > 0 ? 9 : -9) + 'px)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  function cambioN(x) { var k = x.dataset.n, t = x.value.replace(/\D/g, ''), v = t === '' ? null : Math.min(99999, +t); if (x.value !== t) x.value = t; if (k[0] === 'c') { if (v === null) delete S.ct.v[k.slice(2)]; else S.ct.v[k.slice(2)] = v; pintaCt(); } else if (k[0] === 'r') { AC.l[+k.slice(2)].q = v || 0; pintaR(); } else pintaRec(); }

  document.addEventListener('click', function (e) { var b = e.target.closest('.i5 [data-k]'); if (b && !b.disabled && K[b.dataset.k]) { K[b.dataset.k](b); return; } if (e.target.classList && e.target.classList.contains('i5-fo') && !S.va) cierra(); });
  function motivo(x, k, t) { var b = q('[data-k=' + k + ']'); b.disabled = x.value.trim().length < 3; b.textContent = b.disabled ? 'Escribe el motivo' : t; }
  document.addEventListener('input', function (e) {
    var x = e.target, d = x.dataset; if (!x.closest || !x.closest('.i5')) return;
    if (d.n) cambioN(x); else if (x.matches('[data-bus]')) { S.b = x.value; lista(); } else if (d.x) { AC.l[+d.x].x = x.value; listoAC(); } else if (d.u) AC.l[+d.u].u = x.value; else if (d.ta) AC.l[+d.ta].t = x.value; else if (x.id === 'i-mt') { AC.mot = x.value; listoAC(); } else if (/^n-/.test(x.id)) listoIn();
    else if (d.bp !== undefined) { AC.bp = x.value; chips(); } else if (d.bc !== undefined) { AC.bc = x.value; sugC(); } else if (/^e-/.test(x.id) || x.id === 'i-pa') listoAC(); else if (x.id === 'i-fe') AC.f = x.value && x.value <= H ? x.value : H;
    else if (x.id === 'a-m') motivo(x, 'hazan', 'Anular'); else if (x.id === 'x-m') motivo(x, 'hazno', 'Anular y pedir otra firma'); else if (x.id === 'c-m') motivo(x, 'hazce', 'Cerrar el pedido'); else if (x.id === 'i-rs') q('[data-k=responde]', x.parentNode).disabled = x.value.trim().length < 2;
  });
  document.addEventListener('change', function (e) {
    var x = e.target, d = x.dataset; if (!x.closest || !x.closest('.i5')) return;
    if (d.ot !== undefined && x.value) { var h = hayEpp(); if (x.value === '+') AC.l.push(vacioR('Insumo')); else { var i = ins(x.value); AC.l.push({ i: i.id, q: AC.q === 'pe' ? sugiere(i) : 1 }); } pintaR(1); if (AC.q === 'en') { datosP(); if (h !== hayEpp()) firma(); listoAC(); } }
    else if (d.nr) { AC.l[+d.nr].nr = x.value; AC.l[+d.nr].tocado = 1; } else if (d.mo) { AC.l[+d.mo].mo = x.value; AC.l[+d.mo].tocado = 1; } else if (d.ln || d.lc) pintaRec();
    else if (d.au) { if (!x.value && d.au !== 'p') return; AC[d.au] = x.value; cargaAud(); } else if (d.fo && x.files[0]) archivo(x);
  });
  function archivo(x) { /* la hoja firmada o la cotización */
    var A = AC, f = x.files[0], t = q('#i-an'), l = x.closest('.i-ad'), or = x.dataset.fo === 'original', a0 = t.textContent; A.sube = 1; l.classList.remove('ya'); t.textContent = 'Subiendo ' + f.name; listoAC(); error('');
    ARCH.preparar(f).then(function (pr) { return or ? sube('original', pr).then(function (id) { A.originalId = id; A.origN = pr.meta.nombre; return pr.meta.nombre; }) : llama('api_reqPedirSubida', PIN, pr.meta).then(function (r) { if (!r || r.ok === false) throw mia((r && r.error) || 'No se pudo subir.'); return ARCH.subir(r.subida, pr).then(function () { return llama('api_reqAdjuntoListo', PIN, r.archivoId); }); }).then(function (r) { if (!r || r.ok === false) throw mia((r && r.error) || 'No se pudo subir.'); A.archivoId = r.archivo.archivoId; return r.archivo.nombre; }); })
      .then(function (n) { A.sube = 0; if (AC !== A) return; t.textContent = n; l.classList.add('ya'); listoAC(); }, function (e) { A.sube = 0; if (AC !== A) return; t.textContent = a0; x.value = ''; error((e && e.message) || 'No se pudo subir. Intenta de nuevo.'); listoAC(); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && q('.i5-fo') && !S.va) cierra(); var h = e.target.closest && e.target.closest('.i5 .i-rl button'), d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (h && d) { e.preventDefault(); var r = h.closest('.i-re'), i = ins(r.dataset.re); clearTimeout(S.tr); S.a0 = S.a0 || [i.min, i.max]; ajusta(r, h.dataset.as, i[h.dataset.as] + d); S.tr = setTimeout(function () { fija(r, S.a0, h.dataset.as); S.a0 = null; }, 700); } });

  /* la regla se arrastra: la lista responde mientras se mueve y se guarda al soltar */
  function ajusta(r, k, v) { var i = ins(r.dataset.re), t = +r.dataset.t; v = Math.round(Math.max(0, Math.min(t, v))); if (i[k] === v) return; i[k] = v; if (i.max < i.min) i[k === 'min' ? 'max' : 'min'] = v; ['min', 'max'].forEach(function (z) { var b = q('[data-as=' + z + ']', r); b.style.left = i[z] / t * 100 + '%'; b.setAttribute('aria-valuenow', i[z]); q('[data-re-' + z + ']', r).textContent = i[z]; }); var s = q('.i-rl s', r); s.style.left = i.min / t * 100 + '%'; s.style.width = (i.max - i.min) / t * 100 + '%'; var f = q('[data-fl="i' + i.id + '"] .i-niv', S.raiz); if (f) f.outerHTML = nivel(i, Math.max(0, i.hay), viene(i.id)); }
  function fija(r, a, k) {
    var i = ins(r.dataset.re), min = i.min, max = i.max; if (min === a[0] && max === a[1]) return; function rep() { if (chico()) { pinta(); var p = q('.i5-h .i-pn'); if (p) p.innerHTML = panelEx(); } else pinta(); }
    rep(); llama('api_invHacer', PIN, 'rango', { i: i.id, min: min, max: max }).then(function (x) { if (!x || x.ok === false) throw mia((x && x.error) || 'No se pudo guardar.'); VEZ++; pone(x.vista); rep(); aviso(k === 'min' ? 'Se avisará cuando queden ' + min : 'Se pedirá hasta ' + max, x.des); }).catch(function (e) { var j = ins(i.id); if (j) { j.min = a[0]; j.max = a[1]; } rep(); aviso(e && e.mia ? e.message : 'Sin señal: no se guardó.'); });
  }
  document.addEventListener('pointerdown', function (e) {
    var h = e.target.closest && e.target.closest('.i5 .i-rl button'); if (!h) return; e.preventDefault(); h.focus({ preventScroll: true }); var r = h.closest('.i-re'), l = q('.i-rl', r).getBoundingClientRect(), t = +r.dataset.t, i = ins(r.dataset.re), a = [i.min, i.max]; h.classList.add('ag');
    function mv(x) { ajusta(r, h.dataset.as, (x.clientX - l.left) / l.width * t); } function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); h.classList.remove('ag'); fija(r, a, h.dataset.as); }
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  /* la gráfica dice cuánto había el día que se señala */
  document.addEventListener('pointermove', function (e) { var g = e.target.closest && e.target.closest('.i-gr'); qa('.i-pt').forEach(function (p) { if (!g || !g.contains(p)) p.hidden = true; }); if (!g) return; var i = ins(g.dataset.gr); if (g._id !== i.hay) { g._s = serie(i); g._id = i.hay; } var b = q('svg', g).getBoundingClientRect(), k = Math.max(0, Math.min(g._s.length - 1, Math.round((e.clientX - b.left) / b.width * (g._s.length - 1)))), x = g._s[k], p = q('.i-pt', g), px = k / (g._s.length - 1) * b.width; p.hidden = false; p.style.left = px + 'px'; q('s', p).style.top = (104 - x.n / +g.dataset.t * 104) + 'px'; var s = q('span', p); s.textContent = fd(x.f) + ', ' + cu(i, x.n); s.style.transform = 'translateX(' + (px < 60 ? 0 : px > b.width - 60 ? -100 : -50) + '%)'; });
  var AN = 0; function anchoCambia() { if (!S.raiz || !S.raiz.offsetWidth) return; var c = chico(); if (Math.abs(S.raiz.offsetWidth - AN) < 2) return; AN = S.raiz.offsetWidth; SG = {}; if (mide() !== c) { cierra(); pinta(); } else segs(S.raiz); }

  /* ═══ entrar ═══ */
  S.monta = function (v) {
    var p = document.getElementById('pantalla-inv'), nueva = !S.raiz || !S.raiz.isConnected; if (v) { S.v = v; if (!S.ct) S.b = ''; }
    if (nueva) { p.innerHTML = '<div class="i5" id="i5"></div>'; S.raiz = document.getElementById('i5'); new ResizeObserver(anchoCambia).observe(S.raiz); }
    mide(); AN = S.raiz.offsetWidth; CU = {}; SG = {};
    if (D.ok) pinta('e'); else S.raiz.innerHTML = '<div class="i-cab"><div><h1>Inventario</h1><p>Abriendo</p></div></div><div class="i-c i-es0">' + '<s></s>'.repeat(6) + '</div>';
    var ya = D.ok; carga().then(function () { if (window.INI_TAB !== 'inv') return menu(); if (!ya) pinta('e'); else if (!S.ct && !ocupado()) pinta(); }, function (e) { if (!ya) S.raiz.innerHTML = '<div class="i-cab"><div><h1>Inventario</h1></div></div><div class="i-c">' + nada('alerta', 'No se pudo abrir el inventario', es(e.message)) + '<p class="i-mas1 ce"><button type="button" class="i-b p" data-k="recarga">Intentar de nuevo</button></p></div>'; else aviso('Sin señal. Esto es lo último que se cargó'); });
  };
  function ocupado() { var a = document.activeElement; return S.va || !!q('.i5-fo') || a && S.raiz && S.raiz.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }
  /* «Requisiciones» ahora es la vista Pedidos; el aviso de insumos bajos del Inicio también llega aquí */
  mostrarTab = (function (o) { return function (t) { if (t !== 'req') { if (t !== 'inv') cierra(); return o.apply(this, arguments); } S.v = 'pe'; S.b = ''; return o.call(this, 'inv'); }; })(mostrarTab);
  if (typeof tocarAtencionIni_ === 'function') tocarAtencionIni_ = (function (o) { return function (i) { var a = INI && INI.atencion && INI.atencion[i]; if (a && a.tipo === 'inventario') { mostrarTab('inv'); return; } return o.apply(this, arguments); }; })(tocarAtencionIni_);
  /* al volver a la pantalla se pone al día sola */
  document.addEventListener('visibilitychange', function () { if (document.hidden || window.INI_TAB !== 'inv' || !D.ok || S.ct || ocupado() || Date.now() - (S.hora || 0) < 60000) return; carga().then(function () { if (!S.ct && !ocupado()) pinta(); }, function () {}); });
})();
