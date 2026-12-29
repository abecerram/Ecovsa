/* Cobros 3.169 · tres formas de trabajar Cobros (A una por una, B tablero, C calendario del dinero). Usa las piezas de cobros-2.js. */
(function () {
  'use strict';
  var h = Cob2.h, E = Cob2.E, $ = h.$, $$ = h.$$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, fds = h.fds, pl = h.pl, may = h.may, cta = h.cta, hoy = h.hoy;
  var S = { op: 'b', k: '', via: '', prom: 0, x: 0, p: 0, zo: '90', ab: '', dir: '', ini: 0 };
  E.zoom = '180';   /* 3.169.1: la maqueta arrancaba Cargar Sage ya «cargado»; ahora abre en «Elegir archivos» */
  function mas(n) { return MK.masDias(hoy(), n); }
  function cd(f) { var d = new Date(f + 'T12:00:00'); return may(MK.DIAS[d.getDay()]) + ' ' + d.getDate(); }
  function todos() { return h.lista(); }
  function hechas() { return Object.keys(E.hechos).length; }
  function chip() { var c = h.corte(), t = h.tarde(); return '<button class="o-sa' + (t ? ' ta' : c.p || c.f ? '' : ' va0') + '" onclick="MK.ir(\'lote\')"><i></i>' + (c.p ? (t ? 'Pagos hasta el ' : 'Sage al ') + fl(c.p) : c.f ? 'Facturas hasta el ' + fl(c.f) : 'Cargar facturas y pagos') + '</button>'; }
  function cab(t, s, x) { return '<header class="cb-h o-h"><div><h1>' + t + '</h1><p>' + s + '</p></div><div class="o-hd">' + (x || '') + chip() + '</div></header>'; }
  function control() { if (window.Ini) Ini.control(); }
  function op(o) { S.op = o; S.k = ''; S.ab = ''; S.via = ''; S.prom = 0; cierraG(1); if (MK.seccion !== 'midia') MK.ir('midia'); else { MK.repintar(); scrollTo(0, 0); } control(); }
  function dias(n) { var L = [], i = 0; while (L.length < n) { var f = mas(i++), w = new Date(f + 'T12:00:00').getDay(); if (w && w !== 6) L.push(f); } return L; }
  function eligeDia(k, fn) { return '<div class="o-di">' + dias(8).map(function (f, i) { return '<button onclick="Cob3.' + fn + '(\'' + k + '\',\'' + f + '\')"><small>' + (i === 0 && f === hoy() ? 'Hoy' : may(MK.DIAS[new Date(f + 'T12:00:00').getDay()])) + '</small><b>' + Number(f.slice(8)) + '</b><small>' + MK.MESES[Number(f.slice(5, 7)) - 1] + '</small></button>'; }).join('') + '<label class="ot"><small>Otro</small><b>' + ic('calendario', 18) + '</b><small>día</small><input type="date" min="' + hoy() + '" aria-label="Otro día" onchange="Cob3.' + fn + '(\'' + k + '\',this.value)"></label></div>'; }
  function monto(c) { return c.vencido > 0.009 ? c.vencido : c.saldo; }
  function tel(c) { return c.telefono || ''; }

  /* ═══ A · UNA POR UNA ═══ */
  function vA() {
    var L = todos().filter(function (x) { return x.m.g < 9 || x.h; }), P = L.filter(function (x) { return !x.h; }), n = L.length;
    S.L = L; if (!S.k || !L.some(function (x) { return x.c.clave === S.k; })) { S.k = (P[0] || L[0] || { c: {} }).c.clave; E.d = hoy(); }
    var i = L.map(function (x) { return x.c.clave; }).indexOf(S.k), H = n - P.length;
    return '<div class="cb" id="oa">' + cab('Cobrar', H ? pl(H, 'cuenta atendida', 'cuentas atendidas') + ' de ' + n : pl(n, 'cuenta para hoy', 'cuentas para hoy') + ', una por una', '<span class="o-av"><i style="width:' + (H / n * 100) + '%"></i></span>') +
      '<div class="ca" aria-label="Cuentas de hoy"><div class="cr">' + L.map(function (x, j) { return '<button class="ti' + (j === i ? ' on' : '') + (x.h ? ' he' : '') + '" data-k="' + x.c.clave + '"><b>' + esc(x.c.cliente) + '</b><span class="num">' + (x.h ? ic('check', 13) + 'Hecho' : D(x.c.saldo)) + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="ho"><button class="fx iz" aria-label="Cuenta anterior" onclick="Cob3.va(-1)">' + ic('atras', 20) + '</button><div class="oz hj2 ' + S.dir + '">' + (P.length || S.ver ? hojaA(L[i]) : finA(L)) + '</div><button class="fx de" aria-label="Cuenta siguiente" onclick="Cob3.va(1)">' + ic('flecha', 20) + '</button></div></div>';
  }
  function finA(L) { var pr = L.filter(function (x) { return /^Prometió/.test(x.h); }); return '<div class="fin2"><span>' + ic('check', 34) + '</span><h2>Terminaste por hoy</h2><p>Atendiste ' + pl(L.length, 'cuenta', 'cuentas') + (pr.length ? ' y ' + pl(pr.length, 'prometió pagar', 'prometieron pagar') : '') + '.</p><button class="cb-b" onclick="Cob3.verla()">Repasar las cuentas</button></div>'; }
  function vias(x) { var c = x.c, V = []; if (tel(c)) V.push(['tel', 'Llamar']); if (tel(c)) V.push(['whatsapp', 'WhatsApp']); if (c.correo) V.push(['correo', 'Correo']); return V; }
  function guion(x) {
    var c = x.c, n = String(c.contacto || '').split(' ')[0], a = x.m.a, t;
    if (a === 'pago') t = 'Hoy es el día que dijo. Confirma si ya hizo la transferencia.';
    else if (a === 'reclamo') t = 'Primero resuelve el reclamo: revisa los kilos de esa visita y dile qué encontraste.';
    else if (c.promesa) t = 'Quedó en pagar ' + D(c.promesa.monto) + ' el ' + fl(c.promesa.fecha) + '. Pídele una fecha nueva.';
    else if (x.m.g === 3) t = 'Todavía no vence. Basta con recordarle la fecha.';
    else if (c.moraMax > 45) t = 'Tiene ' + pl(c.vencidas, 'factura vencida', 'facturas vencidas') + '. Ofrécele pagar en dos o tres partes.';
    else t = 'Pregunta qué día puede pagar.';
    return '<div class="gu3"><a class="num" href="tel:' + esc(tel(c)) + '">' + ic('telefono', 20) + esc(tel(c)) + '</a><span>Pregunta por ' + esc(n) + '</span></div><p class="gt">' + esc(t) + '</p>';
  }
  function hojaA(x) {
    var c = x.c, V = vias(x), F = h.facs(c.clave).filter(function (f) { return f.saldo > 0.009; }).sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; }), v = S.via || (x.m.a === 'escribir' ? 'whatsapp' : x.m.a === 'carta' ? 'correo' : 'tel'); if (!V.some(function (y) { return y[0] === v; })) v = V.length ? V[0][0] : '';
    S.v = v; E.msj = v && v !== 'tel' ? { canal: v, carta: x.m.a === 'carta' } : null; E.ab = c.clave;
    return '<section class="q1"><div class="q0"><div><h2>' + esc(c.cliente) + '</h2><p class="mo">' + esc(x.h || x.m.t) + '</p></div></div>' + h.bloque(c.clave) +
      '</section>' +
      '<section class="q2">' + (x.h ? '<div class="yh"><span>' + ic('check', 24) + '</span><b>Atendida</b><p>' + esc(x.h) + '</p><button class="cb-b" onclick="Cob3.va(1)">Seguir con la próxima</button></div>' :
        (V.length ? h.seg('via', V, v, 'Cob3.via') + (v === 'tel' ? guion(x) : mensaje(c)) : '<p class="gt">No hay teléfono ni correo de esta cuenta. Sin eso no se le puede cobrar.</p><button class="cb-b pri an" onclick="contacto(\'' + c.clave + '\')">' + ic('lapiz', 16) + 'Completar el contacto</button>') +
        (h.tarde() ? '<p class="o-ta">Los pagos cargados llegan hasta el ' + fl(h.corte().p) + '. Si pagó después, todavía no se ve.</p>' : '') + '<div class="qr"><b>' + (S.prom ? '¿Qué día paga?' : v === 'tel' || !v ? 'Al colgar, marca qué pasó' : 'O si ya te respondió') + '</b>' + (S.prom ? eligeDia(c.clave, 'dia') + '<button class="cb-lk" onclick="Cob3.pr(0)">Volver</button>' : '<div class="rs2">' + [['promete', 'calendario', 'Prometió pagar'], ['pago', 'billete', 'Ya pagó'], ['noContesta', 'telefono', 'No contestó'], c.reclamo ? ['resuelto', 'check', 'Reclamo resuelto'] : ['reclamo', 'alerta', 'Tiene un reclamo']].map(function (r) { return '<button onclick="Cob3.que(\'' + c.clave + '\',\'' + r[0] + '\')">' + ic(r[1], 19) + r[2] + '</button>'; }).join('') + '</div>') + '</div>' +
        '<div class="pq"><button class="cb-lk" onclick="Cob3.va(1)">Dejar para luego</button></div>') + '</section>' + (window.Fic ? Fic.html(c.clave) : '');
  }
  function mensaje(c) { return h.borr(c).replace(/<div class="cb-seg"[\s\S]*?<\/div>/, '').replace(/<button class="cb-lk"[\s\S]*?<\/button>/, ''); }
  function va(n, k) { var K = S.L.map(function (x) { return x.c.clave; }), i = K.indexOf(S.k), j = k ? K.indexOf(k) : (i + n + K.length) % K.length; if (j === i) return centra(1); S.dir = j > i || (n > 0 && !k) ? 'de' : 'iz'; S.k = K[j]; S.via = ''; S.prom = 0; E.d = hoy(); otra(); }
  function otra() { /* cambia la hoja sin mover el resto */ var o = $('#oa .ca .cr'), y = scrollY, t = o && o.style.transform; MK.repintar(); scrollTo(0, y); var c = $('#oa .cr'); if (c && t) { c.style.transition = 'none'; c.style.transform = t; c.offsetWidth; c.style.transition = ''; } centra(1); S.dir = ''; }
  function centra() { var a = $('#oa .ca'), c = $('#oa .cr'), o = c && $('.on', c); if (!o) return; var x = a.clientWidth / 2 - o.offsetLeft - o.offsetWidth / 2, mn = Math.min(0, a.clientWidth - c.scrollWidth); S.cx = Math.max(mn, Math.min(0, x)); c.style.transform = 'translateX(' + S.cx + 'px)'; }
  function trasA() {
    centra(); var z = $('#oa .oz'); if ($('.lt', z)) h.arma(z); var a = $('#oa .ca'), c = $('#oa .cr'), g = null;
    a.onpointerdown = function (e) { g = { x: e.clientX, c: S.cx, m: 0, t: e.target.closest('.ti') }; };
    a.onpointermove = function (e) { if (!g) return; var d = e.clientX - g.x; if (!g.m && Math.abs(d) < 5) return; if (!g.m) { g.m = 1; a.setPointerCapture(e.pointerId); c.classList.add('ar'); } var mn = Math.min(0, a.clientWidth - c.scrollWidth); S.cx = Math.max(mn - 40, Math.min(40, g.c + d)); c.style.transform = 'translateX(' + S.cx + 'px)'; };
    a.onpointerup = function () { if (!g) return; var o = g; g = null; c.classList.remove('ar'); if (!o.m) { if (o.t) va(0, o.t.dataset.k); return; } var mn = Math.min(0, a.clientWidth - c.scrollWidth); S.cx = Math.max(mn, Math.min(0, S.cx)); c.style.transform = 'translateX(' + S.cx + 'px)'; };
    a.onpointercancel = function () { g = null; c.classList.remove('ar'); };
    $$('.ti', c).forEach(function (b) { b.onclick = function (e) { if (e.detail === 0) va(0, b.dataset.k); }; });
  }
  function que(k, t) { if (t === 'promete') return pr(1); if (t === 'pago') return registrarPago(k); anotaA(k, { clave: k, tipo: t, canal: 'llamada' }); }
  function pr(n) { S.prom = n; E.re(); }
  function dia(k, f) { if (!f) return; anotaA(k, { clave: k, tipo: 'promete', canal: 'llamada', fechaPrometida: f, montoPrometido: monto(cta(k)) }); }
  function anotaA(k, d) {
    var z = $('#oa .oz'), f = function () { Cob2.anota(d); Cob2.di('Anotado en ' + cta(k).cliente, 1); sigueA(k); };
    if (!z || h.quieto) return f(); z.classList.add('sale'); setTimeout(f, 300);
  }
  function sigueA(k) { var L = S.L.map(function (x) { return x.c.clave; }), i = L.indexOf(k), n = L.slice(i + 1).concat(L.slice(0, i)).filter(function (q) { return !E.hechos[q]; })[0]; S.k = n || k; S.via = ''; S.prom = 0; S.ver = 0; S.dir = 'de'; E.d = hoy(); MK.base = COB.base; MK.op.alCargar(MK.base); MK.pintarMenu(); otra(); }

  /* ═══ B · TABLERO ═══ */
  var CO = [['avi', 'Por vencer', 'Un aviso corto'], ['cob', 'Cobrar', 'Ya venció'], ['esp', 'Esperando', 'Dijeron cuándo'], ['ult', 'Último aviso', 'Más de 90 días'], ['pag', 'Pagó', 'En diciembre']];
  function colDe(x) { var c = x.c; if (S.mov && S.mov[c.clave]) return S.mov[c.clave]; if (x.h) return /^No contestó|resuelto/.test(x.h) ? 'cob' : 'esp'; if (x.m.g === 9 || x.m.a === 'reclamo' || x.m.a === 'pago') return 'esp'; if (c.moraMax > 90) return 'ult'; return x.m.g === 3 ? 'avi' : 'cob'; }
  function pagos() { var P = {}; (MK.base.pagos || []).forEach(function (p) { if (p.fecha.slice(0, 7) === hoy().slice(0, 7) && !p.anulado) { var q = P[p.clave] = P[p.clave] || { k: p.clave, n: p.cliente, m: 0, f: '' }; q.m = h.r2(q.m + p.monto); if (p.fecha > q.f) q.f = p.fecha; } }); return Object.keys(P).map(function (k) { return P[k]; }).sort(function (a, z) { return a.f < z.f ? 1 : -1; }); }
  function vB() {
    var G = {}, T = {}; CO.forEach(function (c) { G[c[0]] = []; T[c[0]] = 0; }); todos().forEach(function (x) { var q = colDe(x); G[q].push(x); T[q] += x.c.saldo; }); var P = pagos(); P.forEach(function (p) { T.pag += p.m; }); G.pag = P; var tt = CO.reduce(function (s, c) { return s + T[c[0]]; }, 0), sin = T.cob + T.ult; S.T = T;
    return '<div class="cb" id="ob">' + cab('Tablero', 'Arrastra cada cuenta a donde va. <b>' + D(sin) + '</b> todavía sin respuesta.', '') +
      '<div class="em" aria-hidden="true">' + CO.map(function (c) { return '<i class="k-' + c[0] + '" style="flex-grow:' + Math.max(.02, T[c[0]] / tt).toFixed(4) + '"></i>'; }).join('') + '</div>' +
      '<div class="tb2">' + CO.map(function (c) { var L = G[c[0]]; return '<section class="co k-' + c[0] + '" data-c="' + c[0] + '"><header><b>' + c[1] + '</b><em>' + L.length + '</em><span class="num">' + D(T[c[0]]) + '</span></header><div class="cl">' + (c[0] === 'pag' ? L.map(function (p) { return '<article class="tj pg" data-k="' + p.k + '"><b>' + esc(p.n) + '</b><span class="num">' + D(p.m) + '</span><p>' + ic('check', 14) + (p.f === hoy() ? 'Hoy' : 'El ' + fl(p.f)) + '</p></article>'; }).join('') : L.map(tarj).join('')) + (L.length ? '' : '<p class="nd">' + (c[0] === 'avi' ? 'Nada por vencer' : 'Suelta aquí') + '</p>') + '</div>' + (c[0] === 'avi' && L.length > 1 ? '<button class="cb-b tdo" onclick="Cob2.avisar()">' + ic('correo', 15) + 'Avisar a las ' + L.length + '</button>' : '') + '</section>'; }).join('') + '</div></div>';
  }
  function tarj(x) {
    var c = x.c, q = colDe(x), pr = c.promesa, s = x.h || (x.m.a === 'reclamo' ? 'Reclamo sin resolver' : x.m.a === 'contacto' ? 'Falta teléfono y correo' : pr && pr.estado === 'rota' ? 'No cumplió el ' + fl(pr.fecha) : pr ? (pr.fecha === hoy() ? 'Paga hoy' : 'Paga el ' + fds(pr.fecha)) : q === 'avi' ? 'Vence el ' + fds(mas(c.paraVencerMin || 0)) : c.moraMax + ' días vencida');
    return '<article class="tj" tabindex="0" role="button" data-k="' + c.clave + '"><b>' + esc(c.cliente) + '</b><span class="num">' + D(c.saldo) + '</span><p>' + esc(s) + '</p>' + (q === 'avi' ? '' : '<i class="mr" title="' + c.moraMax + ' días"><s style="width:' + Math.min(100, c.moraMax / 180 * 100) + '%"></s></i>') + '</article>';
  }
  var G = null;
  function trasB() {
    var tb = $('#ob .tb2'); if (!tb) return;
    $$('.tj:not(.pg)', tb).forEach(function (t) {
      t.onpointerdown = function (e) { if (e.button) return; var r = t.getBoundingClientRect(); G = { t: t, k: t.dataset.k, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, r: r, id: e.pointerId, lx: e.clientX, tac: e.pointerType !== 'mouse' }; if (G.tac) G.tm = setTimeout(function () { if (G && !G.c) alza(); }, 240); };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); grande(t.dataset.k, t); } };
    });
    $$('.pg', tb).forEach(function (t) { t.onclick = function () { grande(t.dataset.k, t); }; });
  }
  function alza() { var c = G.t.cloneNode(true); c.className = 'tj vu cb'; c.style.width = G.w + 'px'; document.body.appendChild(c); G.c = c; G.t.classList.add('hu'); document.body.classList.add('o-ar'); pone(G.x, G.y); marca(G.x, G.y); }
  function pone(x, y) { var gi = Math.max(-7, Math.min(7, (x - G.lx) * .6)); G.gi = (G.gi || 0) * .75 + gi * .25; G.lx = x; G.c.style.transform = 'translate(' + (x - G.dx) + 'px,' + (y - G.dy) + 'px) rotate(' + (1.5 + G.gi).toFixed(2) + 'deg) scale(1.03)'; }
  var DICE = { avi: 'Ya venció: no va aquí', cob: 'Volver a cobrarle', esp: 'Anotar qué dijo', ult: 'Preparar la carta', pag: 'Registrar el pago' };
  function marca(x, y) { var s = null; $$('#ob .co').forEach(function (c) { var r = c.getBoundingClientRect(), d = x >= r.left && x <= r.right; if (d) s = c; c.classList.toggle('so2', d); if (d && !c.dataset.di) { c.dataset.di = 1; } }); var o = G.t.closest('.co'); G.s = s && s !== o ? s : null; $$('#ob .co').forEach(function (c) { c.classList.toggle('so2', c === G.s); c.querySelector('header').dataset.di = c === G.s ? (c.dataset.c === 'avi' && !(cta(G.k).vencido > 0.009) ? 'Aún no vence' : DICE[c.dataset.c]) : ''; }); var tb = $('#ob .tb2'), q = tb.getBoundingClientRect(); if (tb.scrollWidth > tb.clientWidth) { if (x > q.right - 46) tb.scrollLeft += 14; else if (x < q.left + 46) tb.scrollLeft -= 14; } }
  document.addEventListener('pointermove', function (e) { if (!G) return; if (!G.c) { var m = Math.hypot(e.clientX - G.x, e.clientY - G.y); if (G.tac) { if (m > 9) { clearTimeout(G.tm); G = null; } return; } if (m < 5) return; alza(); } pone(e.clientX, e.clientY); marca(e.clientX, e.clientY); });
  document.addEventListener('touchmove', function (e) { if (G && G.c) e.preventDefault(); }, { passive: false });
  function suelta(e) { if (!G) return; clearTimeout(G.tm); var g = G; G = null; document.body.classList.remove('o-ar'); if (!g.c) { if (e.type === 'pointerup') grande(g.k, g.t); return; }
    $$('#ob .co').forEach(function (c) { c.classList.remove('so2'); c.querySelector('header').dataset.di = ''; }); var d = g.s && g.s.dataset.c, c = cta(g.k), no = !d || (d === 'avi' && c.vencido > 0.009);
    if (no) { vuelve(g); if (d === 'avi') Cob2.di('Esa cuenta ya venció'); return; }
    if (d === 'cob' || d === 'avi') { h.guarda(); S.mov = S.mov || {}; S.mov[g.k] = d; delete E.hechos[g.k]; cae(g); Cob2.di(c.cliente + ' vuelve a «' + (d === 'cob' ? 'Cobrar' : 'Por vencer') + '»'); return; }
    if (d === 'pag') { vuelve(g); registrarPago(g.k); return; }
    if (d === 'ult') { vuelve(g); if (c.moraMax < 90) { Cob2.di('Todavía no llega a 90 días'); return; } S.via = 'correo'; grande(g.k, g.t); return; }
    globo(g, g.s); }
  document.addEventListener('pointerup', suelta); document.addEventListener('pointercancel', suelta);
  function vuelve(g) { var r = g.t.getBoundingClientRect(); g.c.style.transition = 'transform .35s cubic-bezier(.22,1,.36,1)'; g.c.style.transform = 'translate(' + r.left + 'px,' + r.top + 'px)'; setTimeout(function () { g.c.remove(); g.t.classList.remove('hu'); }, h.quieto ? 0 : 340); }
  /* las tarjetas se deslizan a su sitio nuevo */
  function cae(g) { var A = {}; $$('#ob .tj').forEach(function (t) { A[t.dataset.k + (t.classList.contains('pg') ? 'p' : '')] = t.getBoundingClientRect(); }); if (g && g.c) { A[g.k] = g.c.getBoundingClientRect(); g.c.remove(); } var tb = $('#ob .tb2'), sx = tb ? tb.scrollLeft : 0, W = $$('#ob .em i').map(function (i) { return i.style.flexGrow; }), y = scrollY; MK.base = COB.base; MK.op.alCargar(MK.base); MK.pintarMenu(); MK.repintar(); scrollTo(0, y); $('#ob .tb2').scrollLeft = sx; if (h.quieto) return;
    $$('#ob .em i').forEach(function (i, j) { var f = i.style.flexGrow; i.style.transition = 'none'; i.style.flexGrow = W[j]; i.offsetWidth; i.style.transition = ''; i.style.flexGrow = f; });
    $$('#ob .tj').forEach(function (t) { var a = A[t.dataset.k + (t.classList.contains('pg') ? 'p' : '')] || (t.classList.contains('pg') && A[t.dataset.k]); if (!a) return; var r = t.getBoundingClientRect(), x = a.left - r.left, y2 = a.top - r.top; if (Math.abs(x) + Math.abs(y2) < 2) return; t.style.transition = 'none'; t.style.transform = 'translate(' + x + 'px,' + y2 + 'px)'; t.style.zIndex = g && g.k === t.dataset.k ? 3 : ''; t.offsetWidth; t.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)'; t.style.transform = ''; }); }
  function globo(g, col) { S.g = g; var r = col.getBoundingClientRect(), c = cta(g.k), z = g.c; z.style.transition = 'transform .3s cubic-bezier(.22,1,.36,1)'; var w = Math.min(344, innerWidth - 24), x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)), y = Math.max(74, Math.min(innerHeight - 360, r.top + 54)); z.style.transform = 'translate(' + (x + (w - g.w) / 2) + 'px,' + (y - 26) + 'px)'; z.style.zIndex = 82;
    var o = document.createElement('div'); o.id = 'o-gl'; o.className = 'cb'; o.innerHTML = '<div class="gb" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px"><b>¿Qué día paga ' + D(monto(c)) + '?</b>' + eligeDia(g.k, 'diaB') + '<div class="bs"><button class="cb-b" onclick="Cob3.queB(\'yaPago\')">Dice que ya pagó</button><button class="cb-b" onclick="Cob3.queB(\'reclamo\')">Tiene un reclamo</button></div></div>'; o.onpointerdown = function (e) { if (e.target === o) { o.remove(); vuelve(g); } }; document.body.appendChild(o); }
  function finGlobo(d) { var g = S.g, o = $('#o-gl'); if (o) o.remove(); d.clave = g.k; d.canal = 'llamada'; Cob2.anota(d); if (S.mov) delete S.mov[g.k]; cae(g); Cob2.di('Anotado en ' + cta(g.k).cliente, 1); }
  function diaB(k, f) { if (f) finGlobo({ tipo: 'promete', fechaPrometida: f, montoPrometido: monto(cta(k)) }); }

  /* la tarjeta crece hasta ser la cuenta completa (B) */
  function ese(k) { var c = cta(k); return todos().filter(function (y) { return y.c.clave === k; })[0] || { c: c, m: { g: 0, t: c.ultimoPago ? 'Está al día. Su último pago fue el ' + fl(c.ultimoPago) + '.' : 'No tiene facturas por cobrar.', a: '' }, h: '' }; }
  function cuerpo(k) { var x = ese(k), c = x.c; return c.saldo > 0.009 ? hojaA(x) : '<section class="q1 solo"><div class="q0"><div><h2>' + esc(c.cliente) + '</h2><p class="mo">' + esc(x.m.t) + '</p></div></div>' + h.bloque(k) + '</section>' + (window.Fic ? Fic.html(k) : ''); }
  function grande(k, t) { var c = cta(k); if (!c) return; if (window.Fic) { if (Fic.S.k === k) Fic.S.k = ''; Fic.S.fk = ''; } S.k = k; S.prom = 0; E.d = hoy(); S.al = 1; cierraG(1);
    var o = document.createElement('div'); o.id = 'o-gr'; o.className = 'cb'; o.innerHTML = '<div class="hj3" role="dialog" aria-modal="true"><button class="cb-x" aria-label="Cerrar" onclick="Cob3.cierraG()">' + ic('x', 18) + '</button><div class="oz hj2">' + cuerpo(k) + '</div></div>'; o.onpointerdown = function (e) { if (e.target === o) cierraG(); }; document.body.appendChild(o); var z = $('.oz', o); h.segs(o); h.arma(z); S.t = t;
    if (h.quieto || !t) return; var b = $('.hj3', o), a = t.getBoundingClientRect(), r = b.getBoundingClientRect(); b.animate([{ transform: 'translate(' + (a.left + a.width / 2 - r.left - r.width / 2) + 'px,' + (a.top + a.height / 2 - r.top - r.height / 2) + 'px) scale(' + a.width / r.width + ',' + a.height / r.height + ')', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  function cierraG(ya) { var o = $('#o-gr'); if (!o) return; if (ya !== 1 && window.Ini) Ini.suelta(); if (ya === 1 || h.quieto) { o.remove(); return; } o.classList.add('va3'); setTimeout(function () { o.remove(); }, 200); }

  /* ═══ C · CALENDARIO DEL DINERO ═══ */
  function cuando(x) { var c = x.c, p = c.promesa; if (x.h && /reclamo/.test(x.h)) return { t: 'rec' }; if (p && p.fecha >= hoy()) return { t: 'pro', f: p.fecha, m: p.monto }; if (c.reclamo) return { t: 'rec' }; if (c.vencido < 0.01) { var ta = c.pagaTarde && c.puntualidad ? c.puntualidad.diasTarde : 0; return { t: 'est', f: mas((c.paraVencerMin || 0) + ta), m: c.saldo, ta: ta }; } return { t: 'sin', m: c.vencido }; }
  function P0() { return -190; } function P1() { return 62; }
  function vC() {
    var L = todos().map(function (x) { x.w = cuando(x); return x; }), R = { sin: 0, rec: 1, pro: 2, est: 3 }; L.sort(function (a, z) { return R[a.w.t] - R[z.w.t] || (a.w.f && z.w.f && a.w.f !== z.w.f ? (a.w.f < z.w.f ? -1 : 1) : 0) || z.p - a.p; }); S.LC = L;
    var sin = L.filter(function (x) { return x.w.t === 'sin'; }), ms = h.r2(sin.reduce(function (s, x) { return s + x.w.m; }, 0)), M = '', m = mas(P0()).slice(0, 8) + '01'; while (MK.dias(hoy(), m) <= P1()) { var dd = MK.dias(hoy(), m); if (dd > P0()) M += '<b style="--d:' + dd + '">' + may(MK.MESES[Number(m.slice(5, 7)) - 1]) + '</b>'; m = MK.masMeses(m, 1); }
    return '<div class="cb" id="oc">' + cab('Cobrar', sin.length ? '<b class="fal">' + pl(sin.length, 'cuenta vencida', 'cuentas vencidas') + ' sin fecha de pago</b>, ' + D(ms) + '. Arrastra su marca al día en que va a pagar.' : 'Todas las cuentas vencidas tienen fecha de pago.', h.seg('zc', [['42', '6 semanas'], ['90', '3 meses'], ['180', '6 meses']], S.zo, 'Cob3.zoomC')) +
      '<section class="li gc"><div class="rg cc"><div class="nm"><span>Esperas en 30 días</span><b class="num" id="oc-e"></b><small id="oc-r"></small></div><div class="bd ba2">' + semanas(L) + '</div><div></div></div>' +
      '<div class="rg cm2"><div class="nm"></div><div class="bd me">' + M + '</div><div></div></div><div class="fs2">' + L.map(filaC).join('') + '</div></section><p class="ley o-ley"><i class="ve"></i>pagada a tiempo<i class="am"></i>pagó tarde<i class="ro"></i>vencida<i class="az"></i>por vencer<span class="mrk1"></span>prometió<span class="mrk1 es"></span>cuando suele pagar</p></div>';
  }
  function semI(f) { return Math.floor((MK.dias(hoy(), f) + 700) / 7) - 100; } /* semana 0 = la que empieza hoy */
  function esperado(L) { var W = {}; L.forEach(function (x) { if (x.w.f) { var i = semI(x.w.f); W[i] = (W[i] || 0) + x.w.m; } }); return W; }
  function semanas(L) { var Q = {}, W = esperado(L), mx = 1; (MK.base.pagos || []).forEach(function (p) { if (!p.anulado && p.fecha >= mas(P0())) { var i = semI(p.fecha); Q[i] = (Q[i] || 0) + p.monto; } }); [Q, W].forEach(function (o) { Object.keys(o).forEach(function (i) { mx = Math.max(mx, o[i]); }); }); S.mx = mx; var s = ''; for (var i = Math.ceil(P0() / 7); i * 7 < P1(); i++) { var a = Q[i] || 0, b = i >= 0 ? W[i] || 0 : 0; s += '<i class="' + (i >= 0 ? 'fu' : '') + '" data-i="' + i + '" style="--d:' + i * 7 + '"><s style="height:' + (Math.sqrt((a + b) / mx) * 74).toFixed(1) + 'px"></s><em>' + (a + b > 0 ? MK.num(a + b) : '') + '</em></i>'; } return s; }
  function filaC(x) {
    var c = x.c, w = x.w, d = w.f ? MK.dias(hoy(), w.f) : 0, F = h.facs(c.clave).filter(function (f) { return f.saldo > 0.009 || (f.ultimoPago && f.ultimoPago > mas(P0())); }).sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; });
    var B = F.map(function (f, i) { var ab = f.saldo > 0.009, a = Math.max(P0(), MK.dias(hoy(), f.fecha)), z = ab ? 0 : MK.dias(hoy(), f.ultimoPago); return '<i class="' + (ab ? (f.mora ? 'ro' : 'az') : f.ultimoPago > f.vencimiento ? 'am' : 've') + '" style="--d:' + a + ';--w:' + Math.max(1, z - a) + ';top:' + (13 + i % 3 * 9) + 'px"></i>'; }).join('');
    return '<div class="fc w-' + w.t + (S.ab === c.clave ? ' ab' : '') + '" data-k="' + c.clave + '"><div class="rg"><button class="nm no" onclick="Cob3.abC(\'' + c.clave + '\')" aria-expanded="' + (S.ab === c.clave) + '"><b>' + esc(c.cliente) + '</b><small>' + esc(x.h || (w.t === 'sin' ? (c.promesa ? 'No cumplió el ' + fl(c.promesa.fecha) : 'Vencida hace ' + c.moraMax + ' días') : w.t === 'rec' ? 'Reclamo sin resolver' : w.t === 'pro' ? 'Prometió pagar' : w.ta ? 'Suele pagar ' + pl(w.ta, 'día', 'días') + ' tarde' : 'Suele pagar a tiempo')) + '</small></button><div class="bd"><div class="br">' + B + '</div>' + (w.t === 'rec' ? '<span class="mrk rc" style="--d:0">En pausa</span>' : '<button class="mrk ' + w.t + '" style="--d:' + d + '" data-d="' + d + '" aria-label="Fecha de pago de ' + esc(c.cliente) + '">' + (w.t === 'sin' ? '¿Cuándo?' : cd(w.f)) + '</button>') + '</div><b class="num mn">' + D(c.saldo) + '</b></div><div class="mas"><div>' + (S.ab === c.clave ? detC(x) : '') + '</div></div></div>';
  }
  function detC(x) { var c = x.c, V = vias(x); S.k = c.clave; var v = S.via; if (!V.some(function (y) { return y[0] === v; })) v = x.m.a === 'escribir' && V.length > 1 ? 'whatsapp' : x.m.a === 'carta' && c.correo ? 'correo' : V.length ? V[0][0] : ''; E.ab = c.clave; E.msj = v && v !== 'tel' ? { canal: v, carta: x.m.a === 'carta' } : null; return '<div class="oz dt"><div>' + (V.length ? h.seg('viac', V, v, 'Cob3.via') + (v === 'tel' ? guion(x) : mensaje(c)) : '<p class="gt">Falta el teléfono y el correo.</p><button class="cb-b pri" onclick="contacto(\'' + c.clave + '\')">Completar el contacto</button>') + '</div><div class="qr"><b>¿Qué pasó?</b><p class="gt2">Si te dio una fecha, elígela aquí o arrastra la marca.</p>' + eligeDia(c.clave, 'diaC') + '<div class="bs">' + [['pago', 'Ya pagó'], ['noContesta', 'No contestó'], c.reclamo ? ['resuelto', 'Reclamo resuelto'] : ['reclamo', 'Tiene un reclamo']].map(function (r) { return '<button class="cb-b" onclick="Cob3.queC(\'' + c.clave + '\',\'' + r[0] + '\')">' + r[1] + '</button>'; }).join('') + '<button class="cb-lk" onclick="Cob2.todo(\'' + c.clave + '\')">Más de esta cuenta</button></div></div></div>'; }
  function tamC() { var o = $('#oc'), b = o && $('.me', o); if (!b) return; S.w = b.clientWidth; S.p = S.w / Number(S.zo); if (!S.ini) { S.x = null; S.ini = 1; } var hx = S.w * (S.zo === '42' ? .32 : S.zo === '90' ? .6 : .76); if (S.x == null) S.x = hx; aplC(); }
  function lim(x) { return Math.max(S.w - P1() * S.p, Math.min(-P0() * S.p, x)); }
  function aplC() { var o = $('#oc'); S.x = lim(S.x); o.style.setProperty('--x', S.x.toFixed(1) + 'px'); o.style.setProperty('--p', S.p.toFixed(4)); o.classList.toggle('jun', S.p < 5.2); }
  function sumaC(L, an) { var s = h.r2(L.reduce(function (t, x) { return t + (x.w.f && x.w.f <= mas(30) ? x.w.m : 0); }, 0)), e = $('#oc-e'); if (an && S.es != null) h.cuenta(e, S.es, s, D); else e.textContent = D(s); S.es = s; var r = (MK.base.metricas || {}).cobradoMes; $('#oc-r').textContent = 'En diciembre entraron ' + D(r); }
  function viva(L) { var W = esperado(L), mx = S.mx; $$('#oc .ba2 .fu').forEach(function (i) { var v = W[+i.dataset.i] || 0; i.firstChild.style.height = Math.min(82, Math.sqrt(v / mx) * 74).toFixed(1) + 'px'; i.lastChild.textContent = v ? MK.num(v) : ''; }); }
  function trasC() {
    tamC(); sumaC(S.LC); var o = $('#oc'), g = null;
    var ab = $('.fc.ab .oz', o); if (ab) h.segs(ab);
    $('.gc', o).onpointerdown = function (e) { if (e.button || !e.target.closest('.bd')) return; var mk = e.target.closest('button.mrk'); if (e.target.closest('.mrk.rc')) mk = null; g = { x: e.clientX, y: e.clientY, sx: S.x, mk: mk, d: mk ? +mk.dataset.d : 0, m: 0, f: e.target.closest('.fc'), id: e.pointerId }; if (mk) { g.X = S.LC.filter(function (q) { return q.c.clave === g.f.dataset.k; })[0]; g.w = g.X.w; } };
    $('.gc', o).onpointermove = function (e) {
      if (!g) return; var dx = e.clientX - g.x; if (!g.m) { if (Math.abs(dx) < 4) return; g.m = 1; $('.gc', o).setPointerCapture(g.id); o.classList.add(g.mk ? 'lm' : 'lb'); if (g.mk) g.mk.classList.add('lv'); }
      if (!g.mk) { S.x = g.sx + dx; aplC(); return; }
      var r = $('.me', o).getBoundingClientRect(), bo = e.clientX > r.right - 34 ? -9 : e.clientX < r.left + 34 && S.x < S.w * .7 ? 9 : 0; if (bo) { S.x += bo; aplC(); }
      var d = Math.max(0, Math.min(45, Math.round((e.clientX - r.left - S.x) / S.p))); g.n = d; g.mk.style.setProperty('--d', d); g.mk.textContent = cd(mas(d)); g.X.w = { t: 'pro', f: mas(d), m: g.w.m }; viva(S.LC); sumaC(S.LC); };
    var fin = function (e) { if (!g) return; var q = g; g = null; o.classList.remove('lm', 'lb'); if (!q.m) { if (e.type === 'pointerup' && q.f) abC(q.f.dataset.k); return; } if (!q.mk) return; if (q.n == null || e.type !== 'pointerup') { MK.repintar(); return; } diaC(q.X.c.clave, mas(q.n)); };
    $('.gc', o).onpointerup = fin; $('.gc', o).onpointercancel = fin;
    $('.gc', o).onwheel = function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); S.x -= e.deltaX; aplC(); } };
    $$('button.mrk', o).forEach(function (m) { m.onkeydown = function (e) { if (e.key === 'Enter') abC(m.closest('.fc').dataset.k); }; });
  }
  function abC(k) { S.ab = S.ab === k ? '' : k; S.via = ''; S.nm = 1; var y = scrollY; $$('#oc .fc').forEach(function (f) { var s = f.dataset.k === S.ab, z = f.querySelector('.mas>div'); f.querySelector('.nm').setAttribute('aria-expanded', s); if (s) { z.innerHTML = detC(S.LC.filter(function (x) { return x.c.clave === k; })[0]); h.segs(z); f.offsetHeight; } f.classList.toggle('ab', s); }); scrollTo(0, y); }
  function moverC(f) { var A = {}, ya = S.es; $$('#oc .fc').forEach(function (r) { A[r.dataset.k] = r.offsetTop; }); f(); var y = scrollY; MK.base = COB.base; MK.op.alCargar(MK.base); MK.pintarMenu(); MK.repintar(); scrollTo(0, y); $('#oc').classList.add('qt'); var nu = S.es; S.es = ya; sumaC(S.LC, 1); if (h.quieto) return; $$('#oc .fc').forEach(function (r) { var d = A[r.dataset.k] - r.offsetTop; if (!d) return; r.style.transition = 'none'; r.style.transform = 'translateY(' + d + 'px)'; r.offsetWidth; r.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; r.style.transform = ''; }); }
  function diaC(k, f) { if (!f) return; S.ab = ''; var m = cuando({ c: cta(k) }).m || monto(cta(k)); moverC(function () { Cob2.anota({ clave: k, tipo: 'promete', canal: 'llamada', fechaPrometida: f, montoPrometido: m }); }); Cob2.di(cta(k).cliente + ' paga el ' + fl(f), 1); }
  function queC(k, t) { if (t === 'pago') return registrarPago(k); S.ab = ''; moverC(function () { Cob2.anota({ clave: k, tipo: t, canal: 'llamada' }); }); Cob2.di('Anotado en ' + cta(k).cliente, 1); }
  function zoomC(z) { var o = $('#oc'), hx = S.x / S.w; S.zo = z; $$('[data-seg=zc] button', o).forEach(function (b, i) { b.setAttribute('aria-pressed', ['42', '90', '180'][i] === z); }); h.segs(o); o.classList.add('su3'); S.x = null; tamC(); setTimeout(function () { o.classList.remove('su3'); }, 560); }

  /* ── enlace ── */
  function vista() { return (S.op === 'a' ? vA() : S.op === 'b' ? vB() : vC()); }
  function tras() {
    document.body.dataset.op = S.op;
    E.re = function () { if ($('#o-gr')) { var x = todos().filter(function (y) { return y.c.clave === S.k; })[0]; var z = $('#o-gr .oz'); if (x) { z.innerHTML = hojaA(x); h.segs(z); h.arma(z); } } else if (S.op === 'a') { var y = scrollY; S.dir = 'qu'; MK.repintar(); S.dir = ''; scrollTo(0, y); } else if (S.op === 'c' && S.ab) { var q = $('#oc .fc.ab .mas>div'); if (q) { q.innerHTML = detC(S.LC.filter(function (v) { return v.c.clave === S.ab; })[0]); h.segs(q); } } };
    E.an = function (k, d) { if ($('#o-gr')) { cierraG(); Cob2.anota(d); if (S.mov) delete S.mov[k]; cae(); Cob2.di('Anotado en ' + cta(k).cliente, 1); } else if (S.op === 'c') { S.ab = ''; moverC(function () { Cob2.anota(d); }); Cob2.di('Anotado en ' + cta(k).cliente, 1); } else anotaA(k, d); };
    if (S.op === 'a') trasA(); else if (S.op === 'b') trasB(); else trasC();
    var o = $('#o-gr'); if (o && S.op === 'b') { var c = cta(S.k); if (!c || E.hechos[S.k]) cierraG(); }
  }
  document.addEventListener('keydown', function (e) { if (e.target.matches('input,textarea,select') || $('.lado.si,.hoja.si')) return; if (e.key === 'Escape') { cierraG(); var g = $('#o-gl'); if (g) { g.remove(); vuelve(S.g); } } if (S.op === 'a' && MK.seccion === 'midia' && !e.target.closest('.lt')) { if (e.key === 'ArrowRight') va(1); else if (e.key === 'ArrowLeft') va(-1); } });
  var tr; addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(function () { if (MK.seccion !== 'midia') return; if (S.op === 'c') { S.x = null; tamC(); } else if (S.op === 'a') centra(); }, 100); });
  /* en A y B, tras un pago la cuenta queda atendida y sigue la próxima */
  var pag0 = Cob2.paga; Cob2.paga = function (d) { var r = pag0(d); if (S.mov) delete S.mov[d.clave]; if (S.op === 'a') { var L = (S.L || []).map(function (x) { return x.c.clave; }), i = L.indexOf(d.clave); S.k = L.slice(i + 1).concat(L.slice(0, i)).filter(function (q) { return !E.hechos[q]; })[0] || ''; S.dir = 'de'; } S.ab = ''; suelta2(); return r; };
  var con0 = Cob2.contacto; Cob2.contacto = function (k, d) { var r = con0(k, d); suelta2(); return r; };
  /* 3.184: la ficha se queda abierta y se pone al día; solo se cierra cuando se va cobrando de una en una */
  function suelta2() { if (!window.Fic || (window.Ini && Ini.cola())) cierraG(1); }
  $$('.cb-b'); MK.op.paginas.forEach(function (p) { if (p.id === 'midia') { p.n = 'Tablero'; p.i = 'tabla'; } });
  window.Cob3 = { vista: vista, tras: tras, control: control, op: op, va: function (n, k) { if ($('#o-gr')) return Ini.cola() ? Ini.sig() : cierraG(); va(n, k); }, via: function (v) { S.via = v; S.prom = 0; E.re(); }, que: function (k, t) { if ($('#o-gr') && t !== 'promete' && t !== 'pago') return E.an(k, { clave: k, tipo: t, canal: 'llamada' }); que(k, t); }, pr: pr, dia: function (k, f) { if (!f) return; if ($('#o-gr')) return E.an(k, { clave: k, tipo: 'promete', canal: 'llamada', fechaPrometida: f, montoPrometido: monto(cta(k)) }); dia(k, f); }, verla: function () { S.ver = 1; MK.repintar(); }, diaB: diaB, queB: function (t) { finGlobo({ tipo: t }); }, cierraG: cierraG, abC: abC, diaC: diaC, queC: queC, zoomC: zoomC, S: S };
  Cob3.h = { cuerpo: cuerpo, cuando: cuando, esperado: esperado, semI: semI, pagos: pagos, colDe: colDe, CO: CO, grande: grande, todos: todos, mas: mas, hojaA: hojaA, monto: monto, chip: chip, cd: cd };
})();
