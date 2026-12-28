/* Cobros 3.169 · el núcleo de las pantallas nuevas (maqueta «Cartera de Cobros con Planes de pago», aprobada por Álvaro el 27 dic 2026).
   Va encima de la pantalla de siempre (Cobros.html): Inicio, Cargar Sage en un paso, la cuenta como línea de tiempo y
   lo recolectado contra lo facturado. Lo que se guarda pasa por cobros-fuente.js (CobF). */
(function () {
  'use strict';
  var esc = MK.esc, ic = MK.ic, MESL = MK.MESES_L, MESC = MK.MESES;
  var E = { ab: '', tab: 'hoy', mes: '', zoom: 180, d: '', hechos: {}, his: [], carga: { fase: 'vacio', ver: 'des', rev: {} }, vfac: 'mes', solo: 'falta', conta: {}, abm: '', q: '', msj: null };
  var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function b() { return COB.base || {}; }
  function hoy() { return (MK.base && MK.base.hoy) || MK.hoy || new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10); }
  function D(v) { return MK.dinero(v); }
  function D0(v) { return 'B/. ' + MK.num(v, 0); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function fl(f, a) { var d = new Date(f + 'T12:00:00'); return d.getDate() + ' de ' + MESL[d.getMonth()] + (a ? ' de ' + d.getFullYear() : ''); }
  function fds(f) { var d = new Date(f + 'T12:00:00'); return MK.DIAS_L[d.getDay()] + ' ' + d.getDate(); }
  function pl(n, x, y) { return n + ' ' + (n === 1 ? x : y); }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function cta(k) { return (b().cuentas || []).filter(function (c) { return c.clave === k; })[0]; }
  function facs(k) { return (b().facturas || []).filter(function (f) { return f.clave === k; }); }
  function maxf(L, c) { return L.reduce(function (m, x) { return x[c] > m ? x[c] : m; }, ''); }
  function seg(id, L, v, fn) { return '<div class="cb-seg" data-seg="' + id + '" role="group"><i></i>' + L.map(function (x) { return '<button aria-pressed="' + (x[0] === v) + '" onclick="' + fn + '(\'' + x[0] + '\')">' + x[1] + (x[2] != null ? ' <em>' + x[2] + '</em>' : '') + '</button>'; }).join('') + '</div>'; }
  var POS = {};
  function segs(r) { $$('.cb-seg', r).forEach(function (s) { var on = $('[aria-pressed=true]', s), i = s.firstChild, k = s.dataset.seg; if (!on || !on.offsetWidth) return; var a = POS[k]; if (a) { i.style.transform = 'translateX(' + a[0] + 'px)'; i.style.width = a[1] + 'px'; i.offsetWidth; s.classList.add('mueve'); } i.style.transform = 'translateX(' + on.offsetLeft + 'px)'; i.style.width = on.offsetWidth + 'px'; POS[k] = [on.offsetLeft, on.offsetWidth]; if (s.scrollWidth > s.clientWidth) s.scrollLeft = on.offsetLeft - 30; }); }
  function cuenta(el, a, z, fmt) { if (!el) return; if (quieto || a === z) { el.textContent = fmt(z); return; } var t0 = performance.now(); (function p(t) { var u = Math.min(1, Math.max(0, (t - t0) / 700)), e = 1 - Math.pow(1 - u, 4); el.textContent = fmt(u < 1 ? a + (z - a) * e : z); if (u < 1 && el.isConnected) requestAnimationFrame(p); })(t0); }

  /* ── aviso con «Deshacer» ── */
  function di(t, des) { var e = $('.cb-to'); if (e) e.remove(); e = document.createElement('div'); e.className = 'cb-to'; e.setAttribute('role', 'status'); e.innerHTML = '<span>' + esc(t) + '</span>' + (des ? '<button onclick="Cob2.atras()">Deshacer</button>' : ''); document.body.appendChild(e); clearTimeout(E.to); E.to = setTimeout(function () { e.remove(); }, des ? 9000 : 3600); }
  function guarda() { E.his.push(JSON.stringify([COB.modo, COB.base, E.hechos, E.conta, E.carga, E.mov || {}, CobF.marca()])); if (E.his.length > 12) E.his.shift(); }
  function atras() { var h = E.his.pop(); if (!h) return; h = JSON.parse(h); var n = CobF.deshaceDesde(h[6] || 0); var e = $('.cb-to'); if (e) e.remove(); if (!n) { di('Eso ya se había guardado'); CobF.pideBase(); return; } COB.modo = h[0]; COB.base = h[1]; E.hechos = h[2]; E.conta = h[3]; E.carga = h[4]; E.mov = h[5] || {}; if (window.Cob3) Cob3.S.mov = E.mov; pon(); di('Listo, quedó como antes'); }
  function pon() { MK.base = COB.base; MK.op.alCargar(MK.base); MK.pintarMenu(); MK.repintar(); if (!enDia() && E.ab && $('#mk-lado.si .cb-fi')) enLado(); }

  /* ── datos al día ── */
  function corte() { return { f: maxf(b().facturas || [], 'fecha'), p: maxf((b().pagos || []).filter(function (p) { return !p.mano; }), 'fecha') }; }
  /* al día si el último cobro es reciente, o si en los últimos 10 días se cargó un lote de Sage que sí traía cobros */
  function viejo() { return MK.dias(corte().p, hoy()) > 10 && !(b().lotes || []).some(function (l) { return l.estado === 'CARGADO' && l.pagos > 0 && l.fecha && MK.dias(l.fecha.slice(0, 10), hoy()) <= 10; }); }
  /* las facturas ya se cargaron pero los cobros no: se dice eso, no «carga Sage» */
  function faltanCobros() { var c = corte(); return viejo() && !!c.p && MK.dias(c.p, c.f) > 10; }
  function franja() {
    var c = corte(), v = viejo(), n = MK.dias(c.p, hoy());
    return '<div class="cb cb-fr' + (v ? ' v' : '') + '"><span class="pu"></span><p>' + (v ? faltanCobros() ? '<b>Faltan los cobros.</b> Las facturas llegan hasta el ' + fl(c.f) + ', pero los cobros solo hasta el ' + fl(c.p) + ': algunas cuentas ya pueden haber pagado.' : '<b>Los datos llegan hasta el ' + fl(c.p) + '.</b> Van ' + n + ' días sin cargar Sage: algunas cuentas ya pueden haber pagado.' : '<b>Datos al día hasta el ' + fl(c.p) + '.</b>') + '</p>' +
      (v ? '<span class="pa">' + ic('pausa', 14) + 'Cartas en pausa</span>' + (MK.seccion === 'lote' ? '' : '<button class="cb-b pri" onclick="MK.ir(\'lote\')">' + ic('subir', 15) + (faltanCobros() ? 'Cargar los cobros' : 'Cargar Sage') + '</button>') : MK.seccion === 'lote' ? '' : '<button class="cb-lk" onclick="MK.ir(\'lote\')">Cargar Sage</button>') + '</div>';
  }
  function modo() { E.his = []; E.ab = ''; MK.cerrarLado(); var t = $('.cb-to'); if (t) t.remove(); CobF.pideBase(); }
  function demo() { if (window.Cob3) Cob3.control(); }

  /* ═══ MI DÍA ═══ */
  var AC = { llamar: ['telefono', 'Llamar'], escribir: ['whatsapp', 'Escribir'], carta: ['documento', 'Ver carta'], contacto: ['lapiz', 'Completar contacto'], pago: ['billete', 'Revisar el pago'], reclamo: ['ojo', 'Ver el reclamo'], ver: ['ojo', 'Ver la cuenta'] };
  function ult(k, t) { return (b().gestiones || []).filter(function (g) { return g.clave === k && (!t || g.tipo === t); }).sort(function (x, y) { return x.fecha < y.fecha ? 1 : -1; })[0]; }
  function motivo(c) {
    var p = c.paso || {}, pr = c.promesa || {}, m = c.moraMax, g = ult(c.clave);
    if (p.tipo === 'promesaRota') return { g: 1, t: 'Prometió ' + D(pr.monto) + ' para el ' + fl(pr.fecha) + ' y no entró.', a: 'llamar' };
    if (p.tipo === 'promesa') return p.fecha <= hoy() ? { g: 1, t: 'Prometió ' + D(pr.monto) + ' para hoy.', a: 'pago' } : { g: 9, t: 'Prometió ' + D(pr.monto) + ' para el ' + fds(pr.fecha) + '.', a: 'ver' };
    if (p.tipo === 'contacto') return { g: 1, t: 'Debe desde hace ' + m + ' días y no hay teléfono ni correo.', a: 'contacto' };
    if (p.tipo === 'reclamo') { var q = ult(c.clave, 'reclamo'); return { g: 1, t: 'Reclamo sin resolver hace ' + MK.dias(c.reclamo.fecha, hoy()) + ' días: ' + String(q && q.notas || '').replace(/^Dice que /, '') + '.', a: 'reclamo' }; }
    if (p.canal === 'carta') return { g: 1, t: 'Pasó los 90 días' + (g ? ' y no respondió desde el ' + fl(g.fecha) : '') + '. Toca la carta de último aviso.', a: 'carta' };
    if (p.tipo === 'antes' || c.escalon === 'antes') return { g: 3, t: 'Su factura vence el ' + fds(MK.masDias(hoy(), c.paraVencerMin || 0)) + '.', a: 'escribir' };
    if (g && /noContesta|estado|enviado/.test(g.tipo) && MK.dias(g.fecha, hoy()) < 40) return { g: 2, t: (g.tipo === 'noContesta' ? 'No contestó el ' : 'Se le escribió el ') + fl(g.fecha) + (g.tipo === 'noContesta' ? '.' : ' y no ha respondido.'), a: m > 45 ? 'llamar' : 'escribir' };
    return { g: 2, t: m > 45 ? 'Lleva ' + m + ' días vencida. Toca ofrecer un arreglo de pago.' : 'Lleva ' + m + ' días vencida.', a: m > 45 ? 'llamar' : 'escribir' };
  }
  function lista() {
    var pe = {}; (b().agenda || []).forEach(function (a) { pe[a.clave] = a.peso; });
    return (b().cuentas || []).filter(function (c) { return c.saldo > 0.009; }).map(function (c) { var m = motivo(c); return { c: c, m: m, p: pe[c.clave] || 0, h: E.hechos[c.clave] }; }).sort(function (x, y) { return x.m.g - y.m.g || y.p - x.p || y.c.saldo - x.c.saldo; });
  }
  function fila(x, i) {
    var c = x.c, a = AC[x.m.a], v = viejo();
    return '<div class="fi' + (E.ab === c.clave ? ' on' : '') + '" data-k="' + c.clave + '" style="--n:' + i + '" onclick="Cob2.abre(\'' + c.clave + '\')"><span class="rk">' + (i + 1) + '</span><button class="no"><b>' + esc(c.cliente) + '</b><small>' + (x.h ? esc(x.h) : v ? pl(c.abiertas, 'factura abierta', 'facturas abiertas') + ', la más vieja del ' + fl(facs(c.clave).filter(function (f) { return f.saldo > 0.009; }).reduce(function (m, f) { return f.fecha < m ? f.fecha : m; }, hoy())) : esc(x.m.t)) + '</small></button><span class="sa"><b class="num">' + D(c.saldo) + '</b><small>' + (c.vencido > 0.009 ? c.moraMax + ' días' : 'por vencer') + '</small></span>' +
      '<span class="ac">' + (x.h ? '<span class="ok">' + ic('check', 15) + 'Hecho</span>' : v ? '<span class="es">En espera</span>' : '<button class="cb-b" onclick="event.stopPropagation();Cob2.hace(\'' + c.clave + '\',\'' + x.m.a + '\')">' + ic(a[0], 15) + '<span>' + a[1] + '</span></button>') + '</span></div>';
  }
  function enDia() { return MK.seccion === 'midia'; }
  function vDia() {
    var L = lista(), v = viejo(), t = b().totales || {}, m = b().metricas || {}, H = L.filter(function (x) { return x.h; }), P = L.filter(function (x) { return !x.h; });
    var G = { hoy: P.filter(function (x) { return x.m.g < 9; }), espera: P.filter(function (x) { return x.m.g === 9; }), hecho: H }, tab = v ? 'hoy' : E.tab, X = G[tab];
    var prom = (b().cuentas || []).reduce(function (s, c) { var p = c.promesa; return s + (p && p.fecha >= hoy() && p.fecha <= MK.masDias(hoy(), 7) ? p.monto : 0); }, 0);
    var nom = { 1: ['Primero', ''], 2: ['Después', ''], 3: ['Por vencer', 'un aviso corto y listo'] }, h = '', g0 = 0;
    if (!X.length) h = '<div class="va">' + (tab === 'hecho' ? 'Aquí van quedando las cuentas que atiendas hoy.' : tab === 'espera' ? 'Nadie tiene una promesa pendiente.' : 'Terminaste por hoy.') + '</div>';
    X.forEach(function (x, i) { if (tab === 'hoy' && !v && x.m.g !== g0) { g0 = x.m.g; var n = X.filter(function (y) { return y.m.g === g0; }); h += '<div class="gp"><b>' + nom[g0][0] + '</b><span>' + pl(n.length, 'cuenta', 'cuentas') + (nom[g0][1] ? ', ' + nom[g0][1] : '') + '</span>' + (g0 === 3 && n.length > 1 ? '<button class="cb-b" onclick="Cob2.avisar()">' + ic('correo', 15) + 'Avisar ' + (n.length === 2 ? 'a las dos' : 'a las ' + n.length) + '</button>' : '') + '</div>'; } h += fila(x, i); });
    var ab = E.ab && cta(E.ab);
    return franja() + '<div class="cb" id="cb-dia"><header class="cb-h"><div><h1>Mi día</h1><p>' + may(MK.fechaLarga(hoy())) + '. ' + (v ? 'Primero carga Sage; después sale a quién cobrarle.' : G.hoy.length ? pl(G.hoy.length, 'cuenta por atender', 'cuentas por atender') + ', en el orden en que conviene.' : 'No queda ninguna cuenta por atender.') + '</p></div>' +
      '<button class="cb-b" onclick="Cob2.pregunta()">' + ic('asistente', 16) + 'Preguntar al asistente</button></header>' +
      '<div class="nu' + (v ? ' v' : '') + '">' + [['Vencido', D(t.vencido), pl(t.facturasVencidas, 'factura', 'facturas')], ['Más de 90 días', D(t.mas90), t.vencido ? MK.num(t.mas90 / t.vencido * 100) + ' % de lo vencido' : ''], ['Prometido esta semana', D(prom), prom ? 'por confirmar' : 'sin promesas'], ['Cobrado este mes', D(m.cobradoMes), pl(m.pagosMes, 'pago', 'pagos')]].map(function (x) { return '<div><span>' + x[0] + '</span><b class="num">' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('') + '</div>' +
      '<div class="z' + (ab ? ' ab' : '') + '"><section class="li"><div class="to">' + (v ? '<b class="tv">' + pl(X.length, 'cuenta', 'cuentas') + ' con la deuda del ' + fl(corte().p) + '</b>' : seg('dia', [['hoy', 'Para hoy', G.hoy.length], ['espera', 'Prometieron', G.espera.length], ['hecho', 'Hecho', G.hecho.length]], tab, 'Cob2.tab') + (H.length ? '<span class="av"><i style="width:' + Math.round(H.length / (H.length + G.hoy.length) * 100) + '%"></i></span>' : '')) + '</div><div class="fs' + (E.qu ? ' qu' : '') + '">' + h + '</div></section><aside id="cb-f">' + (ab ? '<div class="cb-fi ' + (E.dir || '') + '">' + ficha(E.ab) + '</div>' : '') + '</aside></div></div>';
  }
  function abre(k) {
    if (E.ab === k && (enDia() ? $('#cb-f .cb-fi') : 0)) return cierra();
    var L = $$('#cb-dia .fi').map(function (f) { return f.dataset.k; }), a = L.indexOf(E.ab), n = L.indexOf(k);
    E.dir = E.ab ? (n > a ? 'der' : 'izq') : 'en'; E.ab = k; E.d = hoy(); E.msj = null;
    if (enDia()) { E.qu = 1; MK.repintar(); E.qu = 0; if (innerWidth < 1100) document.body.classList.add('cb-tapa'); } else enLado();
  }
  function cierra() { E.ab = ''; E.msj = null; document.body.classList.remove('cb-tapa'); if (enDia()) { E.qu = 1; MK.repintar(); E.qu = 0; } else MK.cerrarLado(); }
  function enLado() { var l = MK.lado('<div class="cb cb-fi">' + ficha(E.ab) + '</div>', { ancho: true }); l.classList.add('cb-la'); arma(l); }
  function hace(k, a) {
    if (a === 'contacto') return contacto(k);
    if (a === 'pago') return registrarPago(k);
    if (E.ab !== k || !(enDia() ? $('#cb-f .cb-fi') : $('#mk-lado.si .cb-fi'))) abre(k);
    if (a === 'escribir' || a === 'carta') { E.msj = { canal: cta(k).correo && a === 'carta' ? 'correo' : 'whatsapp', carta: a === 'carta' }; refi(); }
    else if (a === 'llamar') { E.msj = { tel: 1 }; refi(); }
  }
  function refi() { if (E.re && !$('#mk-lado.si')) return E.re(); var f = $('#cb-f .cb-fi') || $('#mk-lado.si .cb-fi'); if (!f || !E.ab) return; f.innerHTML = ficha(E.ab); f.className = f.className.replace(/ ?(en|der|izq)\b/g, ''); arma(f); }

  /* ═══ FICHA: la cuenta como línea de tiempo ═══ */
  function saldoEn(k, d) { return r2(facs(k).reduce(function (s, f) { return s + (f.fecha <= d ? f.total : 0); }, 0) - (b().pagos || []).reduce(function (s, p) { return s + (p.clave === k && !p.anulado && p.fecha <= d ? p.monto : 0); }, 0)); }
  function hechosDe(k) {
    var H = [], R = b().resultados || {};
    facs(k).forEach(function (f) { H.push({ d: f.fecha, t: 'f', x: 'Factura ' + f.factura.replace(/^0+/, '') + ' por ' + D(f.total) }); });
    (b().pagos || []).forEach(function (p) { if (p.clave === k && !p.anulado) H.push({ d: p.fecha, t: 'p', i: 'billete', x: 'Pagó ' + D(p.monto) + (p.factura ? ' de la factura ' + p.factura.replace(/^0+/, '') : '') }); });
    (b().gestiones || []).forEach(function (g) {
      if (g.clave !== k) return; var q = g.tipo === 'promete';
      H.push({ d: g.fecha, t: g.tipo === 'reclamo' ? 'r' : 'g', i: g.canal === 'whatsapp' ? 'whatsapp' : g.canal === 'correo' ? 'correo' : 'telefono', x: (q ? 'Prometió ' + D(g.montoPrometido) + ' para el ' + fl(g.fechaPrometida) : (R[g.tipo] || { n: 'Gestión' }).n) + (g.notas ? '. ' + g.notas : '') });
      if (q) H.push({ d: g.fechaPrometida, t: 'm', i: 'calendario', x: 'Vencía su promesa de ' + D(g.montoPrometido) });
    });
    return H.sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; });
  }
  function rango(k) { var F = facs(k), i = F.reduce(function (m, f) { return f.fecha < m ? f.fecha : m; }, hoy()); return { a: MK.masDias(i, -6), z: MK.masDias(hoy(), 40) }; }
  function linea(k) {
    var R = rango(k), H = hechosDe(k), n = MK.dias(R.a, R.z), x = function (d) { return MK.dias(R.a, d) / n * 100; }, ds = [], v = {};
    H.forEach(function (h) { if ((h.t === 'f' || h.t === 'p') && !v[h.d]) { v[h.d] = 1; ds.push(h.d); } });
    var S = ds.map(function (d) { return [x(d), saldoEn(k, d)]; }), mx = Math.max.apply(null, S.map(function (s) { return s[1]; }).concat([1])), Y = function (s) { return (60 - Math.max(0, s) / mx * 54).toFixed(1); }, p = 'M0 60', up = 60;
    S.forEach(function (s) { p += 'H' + s[0].toFixed(2) + 'V' + Y(s[1]); up = Y(s[1]); }); var hx = x(hoy()).toFixed(2);
    var B = facs(k).slice().sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; }).map(function (f, i) { var ab = f.saldo > 0.009, fin = ab ? hoy() : (f.ultimoPago || f.fecha), ta = !ab && f.ultimoPago > f.vencimiento, a = x(f.fecha); return '<i class="' + (ab ? (f.mora > 0 ? 'ro' : 'az') : ta ? 'am' : 've') + '" style="left:' + a + '%;width:' + Math.max(.4, x(fin) - a) + '%;top:' + (i % 3 * 9) + 'px"></i>'; }).join('');
    var pr = {}, O = H.filter(function (h) { return h.i; }).map(function (h) { pr[h.d] = (pr[h.d] || 0) + 1; return '<button class="t' + h.t + '" tabindex="-1" data-d="' + h.d + '" style="left:' + x(h.d) + '%;transform-origin:center;margin-left:' + ((pr[h.d] - 1) * 20 - 12) + 'px">' + ic(h.i, 13) + '</button>'; }).join('');
    var T = '', m = R.a.slice(0, 8) + '01'; while (m <= R.z) { if (m >= R.a) T += '<b style="left:' + x(m) + '%">' + may(MESC[Number(m.slice(5, 7)) - 1]) + '</b>'; m = MK.masMeses(m, 1); }
    return '<div class="lt" data-k="' + k + '" data-n="' + n + '" data-a="' + R.a + '" tabindex="0" role="slider" aria-label="Línea de tiempo de la cuenta" aria-valuetext=""><div class="ci"><svg viewBox="0 0 100 62" preserveAspectRatio="none"><path class="ar" d="' + p + 'H' + hx + 'V60Z"/><path class="li2" d="' + p + 'H' + hx + '"/></svg><div class="ms">' + T + '</div><div class="ba">' + B + '</div><div class="ev">' + O + '</div><u style="left:' + hx + '%"><em>Hoy</em></u></div><s></s></div>';
  }
  function dias(L) { var Z = E.zoom, n = +L.dataset.n; return Z === 'todo' ? n : Math.min(+Z, n); }
  function mueve(L, suave) {
    var w = L.clientWidth, n = +L.dataset.n, p = w / dias(L), c = $('.ci', L), d = MK.dias(L.dataset.a, E.d), ojo = E.zoom === 'todo' ? d * p : Math.min(w * .72, Math.max(d * p - (n * p - w), Math.min(w * .72, d * p)));
    L.classList.toggle('su', !!suave && !quieto); c.style.width = n * p + 'px'; L.style.setProperty('--x', (ojo - d * p) + 'px'); L.style.setProperty('--o', ojo + 'px'); L._p = p; L._o = ojo;
    lee(L);
  }
  function lee(L) {
    var k = L.dataset.k, r = L.parentNode, h = E.d === hoy(), fu = E.d > hoy(), s = saldoEn(k, fu ? hoy() : E.d), H = hechosDe(k), en = H.filter(function (x) { return x.d === E.d; });
    $('.le span', r).textContent = h ? 'Hoy debe' : fu ? 'El ' + fl(E.d) : 'El ' + fl(E.d) + (E.d.slice(0, 4) !== hoy().slice(0, 4) ? ' de ' + E.d.slice(0, 4) : '') + ' debía'; $('.le b', r).textContent = fu ? 'Aún no llega' : D(Math.max(0, s));
    var u = ''; if (en.length) u = en.map(function (x) { return x.x; }).join('. '); else { var a = H.filter(function (x) { return x.d < E.d; }).pop(); u = a ? 'Antes, el ' + fl(a.d) + ': ' + a.x : ''; }
    $('.le p', r).textContent = u; $$('.ev button', L).forEach(function (q) { q.classList.toggle('on', q.dataset.d === E.d); }); L.setAttribute('aria-valuetext', $('.le span', r).textContent + ' ' + $('.le b', r).textContent); var v = $('.vh', r); if (v) v.disabled = h;
  }
  function salta(n) { var L = $('.lt', zonaF()); if (!L) return; var H = hechosDe(L.dataset.k).map(function (h) { return h.d; }).concat([hoy()]).sort(), S = H.filter(function (d) { return n > 0 ? d > E.d : d < E.d; }); if (n === 0) E.d = hoy(); else if (S.length) E.d = n > 0 ? S[0] : S.pop(); mueve(L, 1); }
  function zonaF() { return ($('#mk-lado.si') ? null : $('.oz')) || $('#cb-f .cb-fi') || $('#mk-lado .cb-fi'); }
  function arma(r) {
    segs(r); var L = $('.lt', r); if (!L) return; if (!E.d) E.d = hoy(); mueve(L); var g = null, raf = 0;
    L.onpointerdown = function (e) { if (e.button) return; g = { x: e.clientX, d: E.d, id: e.pointerId, m: 0, t: e.target.closest('.ev button'), lx: e.clientX, lt: e.timeStamp, v: 0 }; L.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); };
    var lleva = function (q) { var z = MK.masDias(L.dataset.a, +L.dataset.n), n = MK.masDias(g.d, Math.round(q)); E.d = n < L.dataset.a ? L.dataset.a : n > z ? z : n; mueve(L); };
    L.onpointermove = function (e) { if (!g) return; var dx = e.clientX - g.x; if (!g.m && Math.abs(dx) < 4) return; g.m = 1; L.classList.add('ar2'); g.v = (e.clientX - g.lx) / Math.max(1, e.timeStamp - g.lt); g.lx = e.clientX; g.lt = e.timeStamp; lleva((E.zoom === 'todo' ? 1 : -1) * dx / L._p); };
    L.onpointerup = function (e) { if (!g) return; L.classList.remove('ar2'); var o = g; g = null;
      if (!o.m) { if (o.t) E.d = o.t.dataset.d; else { var q = L.getBoundingClientRect(), nd = MK.masDias(E.d, Math.round((e.clientX - q.left - L._o) / L._p)), z = MK.masDias(L.dataset.a, +L.dataset.n); E.d = nd < L.dataset.a ? L.dataset.a : nd > z ? z : nd; } }
      /* se detiene en el hecho más cercano */
      var H = hechosDe(L.dataset.k).map(function (h) { return h.d; }).concat([hoy()]), ca = H.reduce(function (m, d) { return Math.abs(MK.dias(d, E.d)) < Math.abs(MK.dias(m, E.d)) ? d : m; }, hoy()); if (Math.abs(MK.dias(ca, E.d)) * L._p < 26) E.d = ca; mueve(L, 1); };
    L.onpointercancel = function () { g = null; L.classList.remove('ar2'); };
    L.onkeydown = function (e) { if (e.key === 'ArrowLeft') salta(-1); else if (e.key === 'ArrowRight') salta(1); else return; e.preventDefault(); };
  }
  function bloque(k) { return '<div class="lin"><div class="le"><div><span></span><b class="num"></b></div><nav><button aria-label="Hecho anterior" onclick="Cob2.salta(-1)">' + ic('atras', 16) + '</button><button class="vh" onclick="Cob2.salta(0)">Hoy</button><button aria-label="Hecho siguiente" onclick="Cob2.salta(1)">' + ic('flecha', 16) + '</button></nav><p></p></div>' + linea(k) +
      '<footer>' + seg('zoom', [['90', '3 meses'], ['180', '6 meses'], ['todo', 'Todo']], String(E.zoom), 'Cob2.zoom') + '<span class="ley"><i class="ve"></i>a tiempo<i class="am"></i>pagó tarde<i class="ro"></i>vencida<i class="az"></i>por vencer</span></footer></div>'; }
  function ficha(k) {
    var c = cta(k); if (!c) return ''; var v = viejo(), x = { c: c, m: motivo(c) }, h = E.hechos[k], A = facs(k).filter(function (f) { return f.saldo > 0.009; }).sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; }), a = AC[x.m.a];
    return '<header><div><h2>' + esc(c.cliente) + '</h2><p>' + esc([c.contacto, c.telefono, c.correo].filter(Boolean).join(' · ') || 'Sin teléfono ni correo') + '</p></div><button class="cb-x" aria-label="Cerrar" onclick="Cob2.cierra()">' + ic('x', 17) + '</button></header>' +
      bloque(k) +
      (v ? '<div class="qh v"><b>No se le cobra todavía</b><p>La deuda es la del ' + fl(corte().p) + '. Al cargar Sage se sabe si ya pagó.</p><button class="cb-b pri" onclick="MK.ir(\'lote\')">' + ic('subir', 15) + 'Cargar Sage</button></div>'
        : '<div class="qh"><b>' + (h ? 'Atendida hoy' : 'Qué toca') + '</b><p>' + esc(h || x.m.t) + '</p>' + (E.msj ? borr(c) : (h ? '' : '<div class="bs"><button class="cb-b pri" onclick="Cob2.hace(\'' + k + '\',\'' + x.m.a + '\')">' + ic(a[0], 15) + a[1] + '</button>' + (x.m.a !== 'llamar' && c.telefono ? '<button class="cb-b" onclick="Cob2.hace(\'' + k + '\',\'llamar\')">' + ic('telefono', 15) + 'Llamar</button>' : '') + (x.m.a !== 'escribir' && (c.telefono || c.correo) ? '<button class="cb-b" onclick="Cob2.hace(\'' + k + '\',\'escribir\')">' + ic('whatsapp', 15) + 'Escribir</button>' : '') + '</div>')) + '</div>' +
          '<div class="qp"><b>¿Qué pasó?</b><div class="bs">' + [['promete', 'Prometió pagar'], ['yaPago', 'Dice que ya pagó'], ['noContesta', 'No contestó']].concat([c.reclamo ? ['resuelto', 'Reclamo resuelto'] : ['reclamo', 'Tiene un reclamo']]).map(function (t) { return '<button class="cb-b" onclick="Cob2.paso(\'' + k + '\',\'' + t[0] + '\',this)">' + t[1] + '</button>'; }).join('') + '</div><div class="pr"></div></div>') +
      '<div class="fa"><b>' + pl(A.length, 'factura abierta', 'facturas abiertas') + '</b>' + A.map(function (f) { return '<div><span>' + esc(f.factura.replace(/^0+/, '')) + '</span><span>' + may(MK.mesNombre(f.periodo).split(' ')[0]) + '</span><span class="' + (f.mora ? 'ro' : '') + '">' + (f.mora ? pl(f.mora, 'día', 'días') + ' vencida' : 'vence el ' + fl(f.vencimiento)) + '</span><b class="num">' + D(f.saldo) + '</b></div>'; }).join('') + '</div>' +
      '<div class="bs pi"><button class="cb-b" onclick="registrarPago(\'' + k + '\')">' + ic('billete', 15) + 'Registrar pago</button><button class="cb-b" onclick="Cob2.todo(\'' + k + '\')">Más opciones de la cuenta</button></div>';
  }
  function borr(c) {
    var m = E.msj; if (m.tel) return '<div class="bo"><p class="gu"><b class="num">' + esc(c.telefono || 'Sin teléfono') + '</b> ' + esc(c.contacto || '') + '</p><p>' + (c.promesa ? 'Pídele una fecha nueva: la anterior era el ' + fl(c.promesa.fecha) + '.' : c.moraMax > 45 ? 'Debe ' + D(c.vencido) + ' vencidos. Puedes ofrecerle pagar en partes.' : 'Debe ' + D(c.saldo) + '. Pregunta qué día puede pagar.') + ' Al colgar, marca abajo qué pasó.</p></div>';
    var r = CobF.mensaje(c, m.canal);
    if (!r) return '<div class="bo">' + (m.carta ? '' : seg('can', [['whatsapp', 'WhatsApp'], ['correo', 'Correo']], m.canal, 'Cob2.canal')) + '<p class="gu">Armando el mensaje…</p><div class="bs"><button class="cb-lk" onclick="Cob2.sinMsj()">Cancelar</button></div></div>';
    var O = r.opciones || [], cl = m.carta ? 'ultimo' : (c.escalon === 'antes' ? 'por_vencer' : ''), o = O.filter(function (x) { return cl && x.clave.indexOf(cl) === 0; })[0] || O.filter(function (x) { return x.enRango; })[0] || O[0] || {};
    m.original = o.cuerpo || ''; m.plantilla = o.clave || '';
    return '<div class="bo">' + (m.carta ? '' : seg('can', [['whatsapp', 'WhatsApp'], ['correo', 'Correo']], m.canal, 'Cob2.canal')) + (r.ok === false ? '<p class="gu">' + esc(r.error || 'No se pudo armar el mensaje.') + ' Puedes escribirlo aquí.</p>' : '') + '<textarea aria-label="Mensaje" id="cb-tx">' + esc(o.cuerpo || '') + '</textarea><div class="bs"><button class="cb-b pri" onclick="Cob2.enviado(\'' + c.clave + '\')">' + ic('check', 15) + 'Ya lo envié</button><button class="cb-b" onclick="Cob2.abreMsj(\'' + c.clave + '\')">' + (m.canal === 'whatsapp' ? 'Abrir WhatsApp' : 'Abrir el correo') + '</button><button class="cb-lk" onclick="Cob2.sinMsj()">Cancelar</button></div></div>';
  }
  function paso(k, t, bt) {
    if (t !== 'promete') return anotaUI(k, { clave: k, tipo: t, canal: 'llamada' });
    var c = cta(k), z = bt.closest('.qp').querySelector('.pr'), L = [1, 3, 7, 14].map(function (n) { return MK.masDias(hoy(), n); });
    if (z.innerHTML) { z.innerHTML = ''; return; }
    z.innerHTML = '<label>Pagará<input class="num" id="cb-mo" inputmode="decimal" value="' + (c.vencido || c.saldo).toFixed(2) + '"></label><div class="bs">' + L.map(function (d) { return '<button class="cb-b" onclick="Cob2.prom(\'' + k + '\',\'' + d + '\')">' + may(fds(d)) + '</button>'; }).join('') + '<label class="cb-b ot">Otro día<input type="date" min="' + hoy() + '" onchange="Cob2.prom(\'' + k + '\',this.value)"></label></div>';
  }
  function prom(k, d) { if (!d) return; anotaUI(k, { clave: k, tipo: 'promete', canal: 'llamada', fechaPrometida: d, montoPrometido: Number(String($('#cb-mo').value).replace(/,/g, '')) || cta(k).saldo }); }
  function anotaUI(k, d) { if (E.an && !$('#mk-lado.si')) return E.an(k, d); sale(k, function () { anota(d); E.msj = null; di('Anotado en ' + cta(k).cliente, 1); sigue(k); }); }
  function sale(k, f) { var x = $('#cb-dia .fi[data-k="' + k + '"]'); if (!x || quieto) return f(); x.style.height = x.offsetHeight + 'px'; x.offsetWidth; x.classList.add('va2'); setTimeout(f, 330); }
  function sigue(k) { if (enDia()) { E.d = hoy(); E.qu = 1; pon(); E.qu = 0; } else pon(); }

  /* ── se ve al instante y se guarda en el servidor (cobros-fuente.js) ── */
  function quien() { return (MK.usuario && MK.usuario.nombre) || ''; }
  function anota(d) {
    guarda(); var B = COB.base, c = B.cuentas.filter(function (x) { return x.clave === d.clave; })[0], R = B.resultados[d.tipo] || { paso: '', dias: 0 }, fs = d.tipo === 'promete' ? d.fechaPrometida : d.fechaSiguiente || MK.masDias(hoy(), R.dias || 0);
    B.gestiones.unshift({ id: 'G' + Date.now(), fecha: hoy(), clave: d.clave, cliente: c.cliente, canal: d.canal || 'llamada', seCompromete: d.tipo === 'promete', montoPrometido: d.montoPrometido || 0, fechaPrometida: d.fechaPrometida || '', tipo: d.tipo, planId: d.planId || '', notas: d.notas || '', hechoPor: quien(), siguientePaso: R.paso, fechaSiguiente: fs });
    B.metricas.gestionesSemana++;
    if (d.tipo === 'promete') { c.promesa = { fecha: d.fechaPrometida, monto: d.montoPrometido, desde: hoy(), estado: 'vigente' }; c.paso = { tipo: 'promesa', texto: 'Prometió ' + D(d.montoPrometido) + ' para el ' + fl(d.fechaPrometida), canal: 'revisar', fecha: d.fechaPrometida, tono: 'info' }; }
    else { if (d.tipo === 'reclamo') c.reclamo = { fecha: hoy() }; if (d.tipo === 'resuelto') c.reclamo = null; c.paso = { tipo: d.tipo === 'reclamo' ? 'reclamo' : 'siguiente', texto: R.paso, canal: 'llamada', fecha: fs, tono: '' }; }
    E.hechos[d.clave] = { promete: 'Prometió ' + D(d.montoPrometido) + ' para el ' + fl(d.fechaPrometida || hoy()), yaPago: 'Dice que ya pagó. Mañana se pide el comprobante.', noContesta: 'No contestó. Vuelve a salir el ' + fl(fs) + '.', reclamo: 'Tiene un reclamo. El cobro queda en pausa.', resuelto: 'Reclamo resuelto. Sigue el cobro normal.', enviado: 'Se le escribió hoy. Vuelve a salir el ' + fl(fs) + '.' }[d.tipo] || (B.resultados[d.tipo] || {}).n || 'Anotado';
    agenda();
    var q = { clave: d.clave, tipo: d.tipo, canal: d.canal || 'llamada' };
    ['fechaPrometida', 'montoPrometido', 'notas', 'mensaje', 'conQuien', 'fechaSiguiente', 'siguientePaso', 'planId', 'facturas'].forEach(function (k) { if (d[k] != null && d[k] !== '') q[k] = d[k]; });
    if (d.nota && !q.notas) q.notas = d.nota;
    CobF.encola('api_cobAnotar', [q], c.cliente);
    return { ok: true, siguiente: R.paso || 'Seguir', fecha: fs };
  }
  function agenda() { var B = COB.base; B.agenda = B.agenda.filter(function (a) { return !E.hechos[a.clave] && B.cuentas.some(function (c) { return c.clave === a.clave && c.saldo > 0.009; }); }); }
  function paga(d) {
    guarda(); var B = COB.base, c = B.cuentas.filter(function (x) { return x.clave === d.clave; })[0], ap = 0;
    if (d.pagoId) B.pagos = B.pagos.filter(function (p) { return p.pagoId !== d.pagoId; });   /* amarrar un pago que ya estaba: no es un pago nuevo */
    (d.reparto || []).forEach(function (r) { var f = B.facturas.filter(function (x) { return x.factura === r.factura; })[0]; var m = Math.min(r.monto, f.saldo); ap += m; var ve = f.mora > 0; f.saldo = r2(f.saldo - m); f.cobrado = r2(f.cobrado + m); f.ultimoPago = d.fecha; if (f.saldo < 0.01) { f.estado = 'PAGADA'; if (ve) B.totales.facturasVencidas--; }
      c.saldo = r2(c.saldo - m); if (ve) { c.vencido = r2(c.vencido - m); B.totales.vencido = r2(B.totales.vencido - m); if (f.mora > 90) B.totales.mas90 = r2(B.totales.mas90 - m); } B.totales.saldo = r2(B.totales.saldo - m); if (f.saldo < 0.01) f.mora = 0;
      B.pagos.unshift({ pagoId: 'P' + Date.now() + f.factura, factura: f.factura, fecha: d.fecha, monto: m, metodo: d.metodo, referencia: d.referencia || '', cliente: c.cliente, clave: c.clave, facturaExiste: true, mano: 1, notas: '', lote: '' }); });
    var A = B.facturas.filter(function (f) { return f.clave === c.clave && f.saldo > 0.009; }); c.abiertas = A.length; c.moraMax = A.reduce(function (m, f) { return Math.max(m, f.mora || 0); }, 0); if (c.vencido < 0.01) c.vencido = 0; c.ultimoPago = d.fecha; c.diasSinPago = 0; c.promesa = null; c.paso = { tipo: 'siguiente', texto: 'Seguir', canal: 'llamada', fecha: hoy(), tono: '' };
    if (c.saldo < 0.01) { c.saldo = 0; B.totales.cuentasDeben--; } B.metricas.cobradoMes = r2(B.metricas.cobradoMes + d.monto); B.metricas.pagosMes++; E.hechos[c.clave] = 'Pagó ' + D(d.monto) + '. Queda debiendo ' + D(c.saldo) + '.'; agenda(); setTimeout(function () { di('Pago registrado en ' + c.cliente, 1); }, 500);
    CobF.encola(d.pagoId ? 'api_cobConciliar' : 'api_cobRegistrarPago', d.pagoId ? [d.pagoId, (d.reparto || []).map(function (x) { return { factura: x.factura, monto: x.monto }; }), c.clave] : [{ clave: c.clave, monto: d.monto, fecha: d.fecha, metodo: d.metodo, referencia: d.referencia || '', reparto: (d.reparto || []).map(function (x) { return { factura: x.factura, monto: x.monto }; }) }], c.cliente);
    return { ok: true, pagos: [], aFavor: r2(d.monto - ap) };
  }
  function contactoG(k, d) { guarda(); var c = COB.base.cuentas.filter(function (x) { return x.clave === k; })[0]; c.contacto = d.contacto; c.telefono = d.telefono; c.correo = d.correo; if ((d.telefono || d.correo) && c.paso && c.paso.tipo === 'contacto') c.paso = { tipo: 'escalon', canal: 'carta', texto: 'Enviar la carta de último aviso', fecha: hoy(), tono: 'bad' }; CobF.encola('api_cobGuardarContacto', [k, { contacto: d.contacto || '', telefono: d.telefono || '', correo: d.correo || '' }], c.cliente); return { ok: true }; }
  function avisar() { var L = lista().filter(function (x) { return !x.h && x.m.g === 3; }); MK.hoja('<div class="cb cb-ho"><h2>Avisar a ' + pl(L.length, 'cuenta', 'cuentas') + '</h2><p>Cada una recibe su propio mensaje, con su factura y su fecha. Quita las que no quieras.</p><div class="av2">' + L.map(function (x) { return '<label><input type="checkbox" checked value="' + x.c.clave + '"><span><b>' + esc(x.c.cliente) + '</b><small>' + esc(x.m.t) + '</small></span><b class="num">' + D(x.c.saldo) + '</b></label>'; }).join('') + '</div><div class="bs fin"><button class="cb-b" onclick="MK.cerrarHoja()">Cancelar</button><button class="cb-b pri" onclick="Cob2.avisa2()">' + ic('check', 15) + 'Dejar listos los mensajes</button></div></div>'); }
  function avisa2() { var K = $$('.av2 input:checked').map(function (i) { return i.value; }); if (!K.length) return; MK.cerrarHoja(); guarda(); E.listos = E.listos || {}; K.forEach(function (k) { E.listos[k] = 1; }); sigue(); di(pl(K.length, 'mensaje listo', 'mensajes listos') + ': ábrelos uno por uno para mandarlos', 1); abre(K[0]); hace(K[0], 'escribir'); }

  /* ═══ CARGAR SAGE ═══
     Los archivos se leen con los mismos lectores de siempre (leerSage, leerSageFac, leerLote, en Cobros.html):
     la lista de facturas primero, para que los cobros de esas facturas nuevas amarren en el mismo lote.
     «Antes» es la cartera de hoy; «Después», cómo quedaría con lo que entra. Nada se guarda hasta «Guardar todo». */
  var XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  function conXlsx(f) { if (window.XLSX) return f(); var t = document.createElement('script'); t.src = XLSX_URL; t.onload = f; t.onerror = function () { E.carga = { fase: 'vacio', ver: 'des', rev: {} }; MK.repintar(); MK.aviso('No se pudo cargar el lector de Excel. Revisa la conexión.'); }; document.head.appendChild(t); }
  function leeArchivo(f) {
    return new Promise(function (ok) {
      var rd = new FileReader(), xl = /\.xlsx?$/i.test(f.name);
      rd.onload = function (e) {
        try {
          if (!xl) return ok({ nombre: f.name, txt: String(e.target.result) });
          var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' }), H = [];
          wb.SheetNames.forEach(function (n) { var ws = wb.Sheets[n], rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }); if (rows.length) H.push({ hoja: n, rows: rows, csv: XLSX.utils.sheet_to_csv(ws, { FS: '\t', rawNumbers: false, dateNF: 'dd/mm/yyyy' }) }); });
          ok({ nombre: f.name, hojas: H });
        } catch (x) { ok({ nombre: f.name, error: 'No se pudo leer ' + f.name + '.' }); }
      };
      rd.onerror = function () { ok({ nombre: f.name, error: 'No se pudo leer ' + f.name + '.' }); };
      if (xl) rd.readAsArrayBuffer(f); else rd.readAsText(f);
    });
  }
  /* los títulos no siempre están en la primera fila (Sage pone arriba la empresa y el período):
     se buscan en las primeras 15. Si las facturas y los cobros vienen lado a lado, se separan. */
  function tablas(h) {
    if (!h.rows) return [h];
    for (var i = 0; i < Math.min(15, h.rows.length); i++) {
      var r = h.rows[i], sf = esSageFac(r), sp = esSage(r); if (!sf && !sp) continue;
      if (!(sf && sp)) return [{ hoja: h.hoja, rows: h.rows.slice(i) }];
      var T = [], a = 0, j; for (j = 0; j <= r.length; j++) if (j === r.length || String(r[j] == null ? '' : r[j]).trim() === '') { if (j > a) T.push([a, j]); a = j + 1; }
      return T.map(function (t) { return { hoja: h.hoja, rows: h.rows.slice(i).map(function (f) { return f.slice(t[0], t[1]); }).filter(function (f, n) { return !n || f.some(function (x) { return x !== ''; }); }) }; });
    }
    return [h];
  }
  /* corre un lector de la pantalla de siempre y devuelve lo que dejó en LOTE */
  function corre(fn) { var rp = MK.repintar, av = MK.aviso; corre.t = ''; MK.repintar = function () {}; MK.aviso = function (t) { corre.t = t; }; window.LOTE = null; try { fn(); } finally { MK.repintar = rp; MK.aviso = av; } return window.LOTE; }
  function leeS(files) {
    files = [].slice.call(files || []); if (!files.length) return;
    E.carga = { fase: 'lee', ver: 'ant', rev: {} }; MK.repintar();
    conXlsx(function () {
      Promise.all(files.map(leeArchivo)).then(function (A) {
        var F = [], P = [], O = [], mal = [], nada = [];
        A.forEach(function (a) {
          if (a.error) return mal.push(a.error);
          (a.hojas || [{ txt: a.txt }]).reduce(function (l, h) { return l.concat(tablas(h)); }, []).forEach(function (h) {
            var c0 = h.rows ? h.rows[0] : null;
            if (c0 && esSageFac(c0)) F.push({ a: a.nombre, h: h }); else if (c0 && esSage(c0)) P.push({ a: a.nombre, h: h }); else if ((h.csv || h.txt || '').trim()) O.push({ a: a.nombre, h: h });
          });
        });
        var filas = [], sage = null, sageFac = null, base = b(), viejas = base.facturas, nombres = [];
        F.forEach(function (x) { var L = corre(function () { leerSageFac(x.h.rows, x.a, 'archivo'); }); if (L) { filas = filas.concat(L.filas); sageFac = L.sageFac; nombres.push(x.a); } else mal.push(corre.t || 'No se pudo leer ' + x.a + '.'); });
        /* las facturas nuevas cuentan para que sus cobros amarren en el mismo lote */
        var som = filas.filter(function (r) { return r.tipo === 'F' && (r.g === 'n' || r.g === 's'); }).map(function (r) { return { factura: r.factura, fecha: r.fecha, total: r.monto, saldo: r.monto, cobrado: 0, clave: r.cuenta ? r.cuenta.clave : '', cliente: r.cuenta ? r.cuenta.cliente : r.cliente, mora: 0, nueva: 1 }; });
        base.facturas = viejas.concat(som);
        try {
          P.forEach(function (x) { var L = corre(function () { leerSage(x.h.rows, x.a, 'archivo'); }); if (L) { filas = filas.concat(L.filas); sage = L.sage; nombres.push(x.a); } else mal.push(corre.t || 'No se pudo leer ' + x.a + '.'); });
          O.forEach(function (x) { var L = corre(function () { window.LOTE = { txt: x.h.csv || x.h.txt, archivo: x.a }; leerLote(true); }); if (L && L.filas) { filas = filas.concat(L.filas); if (L.sage) sage = L.sage; if (L.sageFac) sageFac = L.sageFac; nombres.push(x.a); } else nada.push(x.h.hoja ? 'la hoja «' + x.h.hoja + '» de ' + x.a : x.a); });
        } finally { base.facturas = viejas; }
        filas.forEach(function (r, i) { r.n = i + 2; });
        if (!filas.length) { E.carga = { fase: 'vacio', ver: 'des', rev: {} }; MK.repintar(); MK.aviso(mal[0] || 'No reconocí los archivos. Sube la lista de facturas o el diario de cobros de Sage.'); return; }
        E.carga = { fase: 'previa', ver: 'ant', rev: {}, filas: filas, sage: sage, sageFac: sageFac, archivo: nombres.filter(function (n, i, l) { return l.indexOf(n) === i; }).join(' + '), mal: mal, nada: nada };
        window.LOTE = null;
        if (MK.seccion !== 'lote') return; MK.repintar(); setTimeout(function () { if (E.carga.fase === 'previa' && E.carga.ver === 'ant') ver('des'); }, 900);
      });
    });
  }
  function entra(r) { return r.g === 'n' || r.g === 's' || (r.g === 'd' && r.acepta); }
  function dudas() { return (E.carga.filas || []).filter(function (r) { return r.g === 'd' && r.monto > 0 && r.fecha; }); }
  function comp() {
    var C = E.carga, R = (C.filas || []).filter(entra), base = b(), m = {}, num = {}, hy = hoy();
    if (C.sage && !C.sage.cuadra) R = [];
    (base.facturas || []).forEach(function (f) { num[f.factura] = f; });
    (base.cuentas || []).forEach(function (c) { m[c.clave] = { k: c.clave, n: c.cliente, a: c.saldo, d: c.saldo }; });
    var V = base.totales || {}, N = { saldo: V.saldo || 0, vencido: V.vencido || 0, mas90: V.mas90 || 0 }, f = 0, p = 0, f1 = '', p1 = '', fi = '';
    var nuevas = {};
    R.forEach(function (r) {
      var k = r.cuenta && r.cuenta.clave;
      if (r.tipo === 'F') { f++; if (r.fecha > f1) f1 = r.fecha; if (!fi || r.fecha < fi) fi = r.fecha; nuevas[r.factura] = { k: k, fecha: r.fecha }; if (k && m[k]) m[k].d += r.monto; N.saldo += r.monto; if (r.fecha && MK.dias(r.fecha, hy) > 30) N.vencido += r.monto; }
    });
    R.forEach(function (r) {
      var x = num[r.factura || r.aplicaA], k = (r.cuenta && r.cuenta.clave) || (x && x.clave) || (nuevas[r.factura] || {}).k;
      if (r.tipo === 'P') { p++; if (r.fecha > p1) p1 = r.fecha; }
      if (r.tipo === 'P' || r.tipo === 'NC') { if (k && m[k]) m[k].d -= r.monto; N.saldo -= r.monto; if (x && x.mora > 0) N.vencido -= r.monto; if (x && x.mora > 90) N.mas90 -= r.monto; }
    });
    var L = Object.keys(m).map(function (k) { var x = m[k]; x.d = Math.max(0, r2(x.d)); return x; }).filter(function (x) { return x.a > 0.009 || x.d > 0.009; });
    ['saldo', 'vencido', 'mas90'].forEach(function (k) { N[k] = Math.max(0, r2(N[k])); });
    var c = corte();
    return { L: L, V: V, N: N, f: f, p: p, f0: c.f, fi: fi, f1: f1 || c.f, p0: c.p, p1: p1 || c.p };
  }
  /* lo que no se pudo leer se dice antes de guardar: una hoja que no se reconoce ya no se pierde callada */
  function sinP(C, X) { return X.f > 0 && !(C.filas || []).some(function (r) { return r.tipo === 'P'; }); }
  function avisoL(C, X) {
    var N = (C.mal || []).concat((C.nada || []).map(function (n) { return 'No reconocí ' + n + '.'; })), s = sinP(C, X); if (!N.length && !s) return '';
    return '<section class="li cb-ojo"><b class="gd">' + (s ? 'No encontré los cobros' : 'Algo no se leyó') + '</b>' + N.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + (s ? '<p>Si guardas así, estas facturas van a salir como deuda aunque ya estén pagadas. Sube también el diario de cobros de Sage.</p>' : '<p>Lo demás sí se puede guardar.</p>') + '<div class="bs"><button class="cb-b" onclick="Cob2.otra()">Subir los archivos otra vez</button></div></section>';
  }
  function vCarga() {
    var C = E.carga, h = franja() + '<div class="cb" id="cb-car"><header class="cb-h"><div><h1>Cargar Sage</h1><p>' + (C.fase === 'previa' ? 'Esto es lo que cambia. Todavía no se ha guardado nada.' : 'Las facturas y los cobros se cargan juntos, en un solo lote.') + '</p></div></header>';
    if (C.fase === 'vacio' || C.fase === 'lee') {
      h += '<div class="so' + (C.fase === 'lee' ? ' lee' : '') + '" id="cb-so"><input type="file" id="cb-ar" multiple accept=".xlsx,.xls,.csv,.txt"><div class="hj"><div class="h1' + (C.fase === 'lee' ? ' si' : '') + '">' + ic('factura', 26) + '<b>Lista de facturas</b><small>' + (C.fase === 'lee' ? 'Leyendo…' : 'Lo que se facturó') + '</small></div><div class="h2' + (C.fase === 'lee' ? ' si' : '') + '">' + ic('billete', 26) + '<b>Diario de cobros</b><small>' + (C.fase === 'lee' ? 'Leyendo…' : 'Lo que pagaron') + '</small></div></div>' +
        (C.fase === 'lee' ? '<input type="hidden" id="lt-fmt" value="' + esc(E.fmt || 'auto') + '"><p class="ld"><i></i></p>' : '<h2>Suelta aquí los dos archivos de Sage</h2><p>En cualquier orden, o un solo Excel con dos hojas. El sistema reconoce cuál es cuál.</p><div class="bs escribe"><label class="cb-b pri" for="cb-ar">' + ic('subir', 15) + 'Elegir archivos</label></div>') + '</div>';
      return h + (C.fase === 'lee' || !window.Her ? '' : Her.pega()) + '<div class="lh"><b>Última carga</b><span>Facturas hasta el ' + fl(corte().f, 1) + ' y cobros hasta el ' + fl(corte().p, 1) + '.</span></div>' + (window.Her ? Her.lotes() : '') + '</div>';
    }
    if (C.fase === 'listo') { var R0 = C.lote || {}; return h + '<div class="ya"><span class="pa2">' + ic('check', 22) + '</span><div><b>Todo quedó en un solo lote</b><p>' + esc(R0.loteId || '') + ': ' + pl(R0.facturas || 0, 'factura', 'facturas') + ' y ' + pl(R0.pagos || 0, 'cobro', 'cobros') + (R0.notas ? ' y ' + pl(R0.notas, 'nota de crédito', 'notas de crédito') : '') + ', cargados hoy. Facturas hasta el ' + fl(corte().f) + ' y cobros hasta el ' + fl(corte().p) + '.' + (R0.saltadas && R0.saltadas.length ? ' Se saltaron ' + R0.saltadas.length + ' que ya estaban.' : '') + '</p></div><div class="bs"><button class="cb-b pri" onclick="MK.ir(\'inicio\')">Ir al Inicio</button><button class="cb-b escribe" onclick="Cob2.quita()">Quitar este lote</button></div></div></div>'; }
    var X = comp();
    var de = C.ver === 'des', T = de ? X.N : X.V, K = de ? 'd' : 'a', mx = Math.max.apply(null, X.L.map(function (x) { return Math.max(x.a, x.d); }).concat([1])), O = X.L.slice().sort(function (p, q) { return q[K] - p[K] || q.a - p.a; }), li = X.L.filter(function (x) { return x.a > 0.009 && x.d < 0.01; }).length;
    var REV = dudas(), nr = REV.filter(function (r) { return C.rev[r.n] == null; }).length, sc = (C.filas || []).filter(function (r) { return r.g === 's'; }).length, ya = (C.filas || []).filter(function (r) { return r.g === 'y'; }).length, S = C.sage, rar = (S && S.raros) || [], noCu = S && !S.cuadra;
    h += '<div class="ar3"><span>' + ic('factura', 15) + '<b>' + pl(X.f, 'factura nueva', 'facturas nuevas') + '</b>' + (X.f ? X.fi === X.f1 ? ' del ' + fl(X.f1) : ' del ' + fl(X.fi) + ' al ' + fl(X.f1) : '') + '</span><span>' + ic('billete', 15) + '<b>' + pl(X.p, 'cobro nuevo', 'cobros nuevos') + '</b>' + (X.p ? ' hasta el ' + fl(X.p1) : '') + '</span>' + (ya ? '<span>' + pl(ya, 'fila ya estaba', 'filas ya estaban') + '</span>' : '') + '<button class="cb-lk" onclick="Cob2.otra()">Cambiar archivos</button></div>';
    h += avisoL(C, X) + '<div class="pv2"><section class="li"><div class="to">' + seg('ver', [['ant', 'Antes'], ['des', 'Después']], C.ver, 'Cob2.ver') + '<div class="tt">' + [['Deben', T.saldo], ['Vencido', T.vencido], ['Más de 90 días', T.mas90]].map(function (x, i) { return '<div><span>' + x[0] + '</span><b class="num" data-t="' + i + '">' + D(x[1]) + '</b></div>'; }).join('') + '</div></div><div class="cs">' + O.map(function (x) { return '<div class="c2" data-k="' + esc(x.k) + '"><span>' + esc(x.n) + '</span><i><s style="width:' + (Math.sqrt(x[K] / mx) * 100).toFixed(1) + '%"></s></i><b class="num">' + (x[K] > 0.009 ? D(x[K]) : 'No debe') + '</b></div>'; }).join('') + '</div></section>' +
      '<aside class="rv">' + (noCu ? '<section><b class="gd">El diario no cuadra</b><p>Débitos ' + D(S.deb) + ' y créditos ' + D(S.cre) + '. No se carga nada hasta que contabilidad lo corrija.</p></section>' : '') +
      (li ? '<section><b class="gd">' + pl(li, 'cuenta deja de deber', 'cuentas dejan de deber') + '</b><p>Ya habían pagado. Con los datos viejos se les habría cobrado por error.</p></section>' : '') +
      (sc ? '<section><b class="gd">' + pl(sc, 'fila sin cuenta', 'filas sin cuenta') + '</b><p>Entran y quedan en «Por conciliar» para amarrarlas a su cliente.</p></section>' : '') +
      '<section><b class="gd">' + (nr ? nr + ' por revisar' : REV.length ? 'Todo revisado' : 'Nada por revisar') + '</b>' + REV.map(function (r) { var q = C.rev[r.n], o = [['Cargarla igual', 'Entra en el lote'], ['Dejar para después', 'No entra; queda fuera de este lote']]; return '<div class="rr' + (q != null ? ' ok' : '') + '"><b>' + esc((r.tipo === 'F' ? 'Factura ' : r.tipo === 'NC' ? 'Nota de crédito ' : 'Cobro ') + (r.factura || '') + ' · ' + D(r.monto) + (r.cliente ? ' · ' + r.cliente : '')) + '</b>' + (q != null ? '<p>' + ic('check', 14) + esc(o[q][1]) + '. <button class="cb-lk" onclick="Cob2.rev(' + r.n + ')">Cambiar</button></p>' : '<p>' + esc(r.why) + '</p><div class="bs">' + o.map(function (x, i) { return '<button class="cb-b" onclick="Cob2.rev(' + r.n + ',' + i + ')">' + esc(x[0]) + '</button>'; }).join('') + '</div>') + '</div>'; }).join('') + '</section>' +
      (rar.length ? '<section><b class="gd">Para preguntarle a contabilidad</b><ul>' + rar.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>' : '') + '</aside></div>';
    return h + '<div class="gu2"><span>' + (noCu ? 'El diario no cuadra: no se guarda nada.' : sinP(C, X) ? 'No hay cobros en lo que subiste.' : nr ? 'Lo que no decidas queda apartado, sin sumar.' : 'Listo para guardar.') + '</span><button class="cb-b" onclick="Cob2.otra()">Cancelar</button><button class="cb-b' + (sinP(C, X) ? '' : ' pri') + ' escribe" onclick="Cob2.guarda(this)"' + (noCu || !(C.filas || []).some(entra) ? ' disabled' : '') + '>' + (sinP(C, X) ? 'Guardar solo las facturas' : ic('check', 15) + 'Guardar todo') + '</button></div></div>';
  }
  function ver(v) {
    if (E.carga.ver === v) return; var A = {}, o = $('#cb-car .cs'); $$('.c2', o).forEach(function (r) { A[r.dataset.k] = [r.offsetTop, $('s', r).style.width]; }); var X = comp(), T0 = v === 'des' ? X.V : X.N, T1 = v === 'des' ? X.N : X.V; E.carga.ver = v; var sy = scrollY; MK.repintar(); scrollTo(0, sy);
    [['saldo'], ['vencido'], ['mas90']].forEach(function (k, i) { cuenta($('#cb-car [data-t="' + i + '"]'), T0[k[0]] || 0, T1[k[0]] || 0, D); });
    if (!quieto) $$('#cb-car .c2').forEach(function (r) { var a = A[r.dataset.k], s = $('s', r), w = s.style.width; if (!a) return; r.style.transition = 'none'; r.style.transform = 'translateY(' + (a[0] - r.offsetTop) + 'px)'; s.style.transition = 'none'; s.style.width = a[1]; r.offsetWidth; r.style.transition = ''; r.style.transform = ''; s.style.transition = ''; s.style.width = w; });
  }
  function rev(n, i) { var r = (E.carga.filas || []).filter(function (x) { return x.n === n; })[0]; if (!r) return; if (i == null) { delete E.carga.rev[n]; r.acepta = false; } else { E.carga.rev[n] = i; r.acepta = i === 0; } var y = scrollY; MK.repintar(); scrollTo(0, y); }
  function guardaL(btn) {
    var C = E.carga, R = (C.filas || []).filter(entra); if (!R.length) return; if (C.sage && !C.sage.cuadra) { MK.aviso('El diario no cuadra: no se carga nada.'); return; }
    var facs = R.filter(function (r) { return r.tipo === 'F'; }).map(function (r) { return { factura: r.factura, fecha: r.fecha, cliente: r.cuenta ? r.cuenta.cliente : r.cliente, razon: r.cuenta ? r.cuenta.razon : r.cliente, ruc: r.ruc || (r.cuenta ? r.cuenta.ruc : ''), monto: r.monto, clienteId: r.cuenta && r.cuenta.clienteIds ? r.cuenta.clienteIds[0] : '', subtotal: r.subtotal, itbms: r.itbms }; });
    var ncs = R.filter(function (r) { return r.tipo === 'NC' && r.aplicaA; }).map(function (r) { return { nota: r.factura, fecha: r.fecha, monto: r.monto, factura: r.aplicaA, cliente: r.cliente }; });
    var pags = R.filter(function (r) { return r.tipo === 'P'; }).map(function (r) { return { factura: r.factura, fecha: r.fecha, monto: r.monto, referencia: r.ref, metodo: r.metodo, nota: r.nota || '', cliente: r.cuenta ? (r.cuenta.razon || r.cuenta.cliente) : r.cliente }; });
    if (btn) MK.ocupado(btn, true, 'Guardando…');
    MK.llamar('api_cobCargarLote', { archivo: C.archivo || 'Sage ' + hoy(), facturas: facs, pagos: pags, notas: ncs }).then(function (r) {
      E.carga = { fase: 'listo', ver: 'des', rev: {}, lote: r }; E.hechos = {}; E.ab = '';
      MK.recargar().then(function () { MK.ir('inicio'); di('Sage cargado en un solo lote: ' + r.loteId); });
    }, function () { if (btn) MK.ocupado(btn, false); });
  }
  function quita() {
    var L = (E.carga.lote || {}).loteId; if (!L) return;
    MK.hoja('<div class="cb cb-ho"><h2>Quitar el lote ' + esc(L) + '</h2><p>Las facturas y los cobros de este lote salen juntos y todo queda como antes de cargarlo. Solo se puede si nadie les registró pagos a mano.</p><label class="lb">Por qué se quita</label><input class="in" id="cb-qm"><div class="bs fin"><button class="cb-b" onclick="MK.cerrarHoja()">Cancelar</button><button class="cb-b pri" id="cb-qs">Sí, quitarlo</button></div></div>');
    $('#cb-qs').onclick = function () { var m = MK.val('cb-qm'); if (!m) { MK.aviso('Escribe por qué se quita.'); return; } MK.llamar('api_cobAnularLote', L, m).then(function () { MK.cerrarHoja(); E.carga = { fase: 'vacio', ver: 'des', rev: {} }; MK.recargar(); di('Lote quitado'); }); };
  }

  /* ═══ RECOLECTADO Y FACTURADO ═══ */
  function claveDe(id) { var c = (b().cuentas || []).filter(function (c) { return (c.clienteIds || []).map(Number).indexOf(Number(id)) >= 0; })[0]; return c ? c.clave : ''; }
  /* el mes del servicio de una factura: su «periodo» si viene como AAAA-MM; si no, el mes anterior a su fecha
     (en Cobros se factura al cerrar el mes: la factura de diciembre es lo recolectado en noviembre) */
  function mesDe(f) { var p = String(f.periodo || ''); if (/^\d{4}-\d{2}$/.test(p)) return p; return f.fecha ? MK.masMeses(f.fecha.slice(0, 7) + '-01', -1).slice(0, 7) : ''; }
  function fac(ym) { var F = {}; (b().facturas || []).forEach(function (f) { if (mesDe(f) !== ym || f.incobrable) return; var x = F[f.clave]; if (!x) F[f.clave] = { factura: f.factura, total: f.total, varias: [f.factura] }; else { x.total = r2(x.total + f.total); x.varias.push(f.factura); x.factura = x.varias.join(', '); } }); return F; }
  function doce() { var L = [], m = hoy().slice(0, 7) + '-01'; for (var i = 11; i >= 0; i--) L.push(MK.masMeses(m, -i).slice(0, 7)); return L; }
  function meses() {
    var Y = doce(), V = Y.map(function (ym) { var l = CobF.mesLI(ym); return l ? (l._error ? 'e' : 'l') : 'c'; }).join('');
    if (E._m && E._mb === b().facturas && E._mv === V) return E._m; E._mb = b().facturas; E._mv = V;
    return E._m = Y.map(function (ym) {
      var LI = CobF.mesLI(ym), F = fac(ym), cur = ym === hoy().slice(0, 7), car = !LI, err = LI && LI._error;
      var L = car || err ? [] : Object.keys(LI).filter(function (id) { return id[0] !== '_'; }).map(function (id) { var l = LI[id], k = claveDe(Number(id)), f = k ? F[k] : null; if (!(l.t > 0)) return null; var d = r2(l.t - (f ? f.total : 0)); return { id: Number(id), n: (cta(k) || {}).cliente || l.n, l: l, f: f, k: k, dif: Math.abs(d) < 0.02 || d < 0 ? 0 : d }; }).filter(Boolean),
        S = function (k) { return r2(L.reduce(function (s, x) { return s + k(x); }, 0)); };
      return { ym: ym, cur: cur, car: car, err: err, L: L, rec: S(function (x) { return x.l.t; }), fac: S(function (x) { return x.f ? x.f.total : 0; }), dif: cur ? 0 : S(function (x) { return x.dif; }), n: cur ? 0 : L.filter(function (x) { return x.dif; }).length };
    });
  }
  function vFac() {
    var cab = '<header class="cb-h"><div><h1>Recolectado y facturado</h1><p>', sg = seg('vfac', [['mes', 'Mes por mes'], ['rep', 'Reporte para contabilidad']], E.vfac, 'Cob2.vfac'); if (E.vfac === 'rep') return franja() + '<div class="cb cb-sv">' + sg + '</div>' + ORI.vParaFacturar();
    var M = meses(), T = M.filter(function (m) { return !m.cur; }), falta = r2(T.reduce(function (s, m) { return s + m.dif; }, 0)), nf = T.reduce(function (s, m) { return s + m.n; }, 0); 
    M.forEach(function (m) { m.L.forEach(function (x) { x.ym = m.ym; }); });
    var A = M.filter(function (m) { return m.ym === E.mes; })[0] || { todo: 1, rec: r2(T.reduce(function (s, m) { return s + m.rec; }, 0)), fac: r2(T.reduce(function (s, m) { return s + m.fac; }, 0)), n: nf, L: T.reduce(function (l, m) { return l.concat(m.L.filter(function (x) { return x.dif; })); }, []) }, mx = Math.max.apply(null, M.map(function (m) { return m.rec; }).concat([1])), carga = M.filter(function (m) { return m.car; }).length, X = A.L.filter(function (x) { return A.cur || E.solo === 'todos' || x.dif; }).sort(function (p, q) { return (A.todo ? (p.ym < q.ym ? 1 : p.ym > q.ym ? -1 : 0) : 0) || q.dif - p.dif || q.l.t - p.l.t; }), cn = Object.keys(E.conta), ct = r2(cn.reduce(function (s, k) { return s + E.conta[k]; }, 0));
    var h = franja() + '<div class="cb" id="cb-fac">' + cab + (nf ? '<b class="fal">' + D(falta) + '</b> ' + (viejo() ? 'sin factura en el sistema. Al cargar Sage se sabe cuáles faltan de verdad.' : 'de servicios ya dados que no tienen factura.') : 'Todo lo recolectado tiene su factura.') + '</p></div>' + sg + '</header>';
    h += '<section class="li gx"><div class="gm" role="group" aria-label="Meses">' + M.map(function (m) { return '<button class="' + (m.ym === E.mes ? 'on' : '') + (m.cur ? ' cu2' : '') + '" onclick="Cob2.mes(\'' + m.ym + '\')" aria-pressed="' + (m.ym === E.mes) + '" aria-label="' + esc(MK.mesNombre(m.ym)) + '"><em class="num">' + (m.car ? '…' : m.err ? 'sin datos' : m.cur ? 'En curso' : m.dif ? D0(m.dif) : '') + '</em><span style="height:' + (m.rec / mx * 100).toFixed(1) + '%"><i style="height:' + (m.cur || !m.rec ? 0 : m.dif ? Math.min(93, m.fac / m.rec * 100) : 100).toFixed(1) + '%"></i></span><b>' + may(MESC[Number(m.ym.slice(5)) - 1]) + '</b></button>'; }).join('') + '</div><p class="ley"><i class="ve"></i>facturado<i class="fx"></i>recolectado sin factura<i class="cx"></i>mes en curso' + (carga ? ' · calculando ' + pl(carga, 'mes', 'meses') + '…' : '') + '</p></section>';
    h += '<section class="li"><div class="to"><h2>' + (A.todo ? pl(nf, 'servicio por facturar', 'servicios por facturar') : may(MK.mesNombre(E.mes))) + '</h2><span class="rs">' + (A.cur ? 'Van ' + D(A.rec) + ' en servicios. Se factura al cerrar el mes.' : 'Recolectado ' + D(A.rec) + ', facturado ' + D(A.fac)) + '</span>' + (A.todo ? '' : '<button class="cb-lk" onclick="Cob2.mes(\'' + E.mes + '\')">Ver todo el año</button>') + (A.cur || A.todo ? '' : seg('solo', [['falta', 'Sin factura', A.n], ['todos', 'Todos', A.L.length]], E.solo, 'Cob2.solo')) + '</div><div class="fs">' + (X.length ? X.map(function (x, i) {
      var id = x.ym + '|' + x.id, ab = E.abm === id, q = E.conta[id] != null, R = ab ? CobF.recibos(x.id, x.ym, x.l.recibos) : [];
      return '<div class="ff' + (ab ? ' ab' : '') + (x.dif && !A.cur ? ' fa2' : '') + '" style="--n:' + i + '"><div class="f1" onclick="Cob2.abm(\'' + id + '\')"><button class="no" aria-expanded="' + ab + '"><b>' + esc(x.n) + '</b><small>' + (A.todo ? may(MK.mesNombre(x.ym).split(' ')[0]) + ', ' : '') + pl(x.l.v, 'recolección', 'recolecciones') + ', ' + MK.num(x.l.kg, 1) + ' kg</small></button><span class="tr" aria-hidden="true">' + M.map(function (m) { var y = m.L.filter(function (z) { return z.id === x.id; })[0]; return '<i class="' + (!y ? 'n' : m.cur ? 'c' : y.dif ? 'f' : '') + (m.ym === x.ym ? ' on' : '') + '" title="' + esc(MK.mesNombre(m.ym)) + '"></i>'; }).join('') + '</span><span class="sa"><b class="num">' + D(x.dif && !A.cur ? x.dif : x.l.t) + '</b><small>' + (A.cur ? 'hasta hoy' : !x.dif ? 'factura ' + x.f.factura.replace(/^0+/, '') : x.f ? 'se facturó de menos' : 'sin factura') + '</small></span><span class="ac">' + (x.dif && !A.cur && !viejo() ? (q ? '<button class="cb-b si" onclick="event.stopPropagation();Cob2.pasa(\'' + id + '\',' + x.dif + ')">' + ic('check', 15) + 'En la lista</button>' : '<button class="cb-b" onclick="event.stopPropagation();Cob2.pasa(\'' + id + '\',' + x.dif + ')">Pasar a contabilidad</button>') : '') + '</span></div><div class="f2b"><div><p>' + esc(x.l.d) + '. ' + D(x.l.sub) + ' más ITBMS ' + D(x.l.itb) + ' da ' + D(x.l.t) + (x.f ? '. La factura ' + x.f.factura.replace(/^0+/, '') + ' salió por ' + D(x.f.total) : '') + '.</p><ul>' + R.map(function (r) { return '<li><b>' + esc(r[0]) + '</b><span>' + may(fds(r[1])) + '</span><span class="num">' + MK.num(r[2], 1) + ' kg</span></li>'; }).join('') + '</ul></div></div></div>'; }).join('') : '<div class="va">Todo lo ' + (A.todo ? 'recolectado' : 'de ' + MK.mesNombre(E.mes).split(' ')[0]) + ' tiene su factura.</div>') + '</div></section>';
    return h + (cn.length ? '<div class="gu2"><span><b>' + pl(cn.length, 'servicio', 'servicios') + '</b> para contabilidad, ' + D(ct) + '</span><button class="cb-b" onclick="Cob2.limpia()">Vaciar</button><button class="cb-b pri" onclick="Cob2.manda()">Dejar lista la relación</button></div>' : '') + '</div>';
  }

  /* la relación para contabilidad: una hoja para imprimir o guardar en PDF; no se envía nada */
  function relacion() {
    var M = meses(), F = [];
    Object.keys(E.conta).forEach(function (id) { var q = id.split('|'), m = M.filter(function (x) { return x.ym === q[0]; })[0], x = m && m.L.filter(function (z) { return String(z.id) === q[1]; })[0]; if (x) F.push([may(MK.mesNombre(q[0])), x.n, x.l.d, x.l.t, x.f ? x.f.total : 0, E.conta[id], x.f ? x.f.factura : '']); });
    F.sort(function (a, z) { return a[0] < z[0] ? -1 : a[0] > z[0] ? 1 : a[1] < z[1] ? -1 : 1; });
    var tot = r2(F.reduce(function (s, x) { return s + x[5]; }, 0)), w = window.open('', '_blank'); if (!w) { MK.aviso('Permite las ventanas nuevas para ver la relación.'); return; }
    w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Servicios por facturar · ECOVSA</title><link rel="stylesheet" href="tema.css"><style>body{font-family:Archivo,system-ui,sans-serif;color:#14306b;margin:28px}h1{font-size:20px;margin:0 0 4px}p{color:#5b6880;margin:0 0 16px}table{border-collapse:collapse;width:100%;font-size:12.5px}th,td{border-bottom:1px solid #dde3ee;padding:7px 6px;text-align:left;vertical-align:top}td.n,th.n{text-align:right;white-space:nowrap}tfoot td{font-weight:800}button{margin-top:16px}@media print{button{display:none}}</style></head><body>' +
      '<img src="ecovsa-letras-azul.png" alt="ECOVSA" style="height:34px;margin-bottom:12px"><h1>Servicios dados sin factura</h1><p>Relación para contabilidad, preparada en Cobros el ' + esc(fl(hoy(), 1)) + '. Lo recolectado sale de los recibos de Logística; lo facturado, de lo cargado de Sage.</p>' +
      '<table><thead><tr><th>Mes</th><th>Cliente</th><th>Detalle</th><th class="n">Recolectado</th><th class="n">Facturado</th><th class="n">Falta</th></tr></thead><tbody>' +
      F.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + (x[6] ? '<br><small>Factura ' + esc(x[6]) + '</small>' : '') + '</td><td class="n">' + D(x[3]) + '</td><td class="n">' + D(x[4]) + '</td><td class="n">' + D(x[5]) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td colspan="5">Total por facturar</td><td class="n">' + D(tot) + '</td></tr></tfoot></table><button onclick="print()">Imprimir o guardar en PDF</button></body></html>');
    w.document.close();
  }

  /* ── enlace con la pantalla real ── */
  var ORI = { vParaFacturar: window.vParaFacturar, abrirCuenta: window.abrirCuenta, pintar: MK.op.pintar, pintar319: window.pintar319 }, NUEVAS = { cartera: function () { return Car.vista(); }, inicio: function () { return window.Ini ? Ini.vista() : ''; }, lote: vCarga, pfac: vFac };
  MK.op.paginas.splice(1, 0, { id: 'inicio', n: 'Inicio', i: 'casa' }); MK.op.inicio = 'inicio'; MK.op.paginas = MK.op.paginas.filter(function (p) { return p.id !== 'seg' && p.id !== 'midia'; }); MK.op.paginas.forEach(function (p) { if (p.id === 'pfac') p.n = 'Recolectado y facturado'; if (p.id === 'lote') { p.n = 'Cargar Sage'; } if (p.id === 'asis') p.oculto = true; });
  MK.op.pintar = function (id) {
    if (id !== 'midia') document.body.classList.remove('cb-tapa'); if (id !== 'cartera') document.body.classList.remove('c-con'); var m = $('#main'); if (!MK.base) return;
    if (NUEVAS[id]) { if (id !== 'pfac') window.PF = null; m.innerHTML = NUEVAS[id](); } else { ORI.pintar(id); if (!$('.cb-fr', m)) m.insertAdjacentHTML('afterbegin', franja()); }
    segs(m); if (id === 'inicio' && window.Ini) Ini.tras(); else if (id === 'cartera' && window.Car) Car.tras(); else { E.re = window.Ini ? Ini.h.re : null; E.an = window.Ini ? Ini.h.an : null; } /* 3.182: la cuenta también se abre desde Buzón, Cobros al Estado y las demás */ var f = $('#cb-f .cb-fi'); if (f) arma(f); if (id === 'lote') suelta(); if (id === 'pfac') { var g = $('.gm'), o = g && $('.on', g); if (g && g.scrollWidth > g.clientWidth) g.scrollLeft = o ? o.offsetLeft - g.clientWidth / 2 : 9999; } if (id === 'midia' && !E.ab) document.body.classList.remove('cb-tapa');
  };
  function suelta() { var s = $('#cb-so'), i = $('#cb-ar'); if (!s || !i) return; i.onchange = function () { if (i.files.length) leeS(i.files); }; ['dragenter', 'dragover'].forEach(function (e) { s.addEventListener(e, function (x) { x.preventDefault(); s.classList.add('en2'); }); }); s.addEventListener('dragleave', function () { s.classList.remove('en2'); }); s.addEventListener('drop', function (x) { x.preventDefault(); s.classList.remove('en2'); if (MK.soloVer) return; leeS(x.dataTransfer && x.dataTransfer.files); }); }
  window.abrirCuenta = function (k) { if (E.todo) return ORI.abrirCuenta(k); if (!cta(k)) { MK.aviso('Esa cuenta ya no debe nada o no existe.'); return; } if (enDia()) { E.ab = ''; } abre(k); };
  function todo(k) { E.todo = 1; ORI.abrirCuenta(k); E.todo = 0; }
  document.addEventListener('pointerdown', function (e) { if (enDia() && E.ab && !e.target.closest('#cb-f,.li,.lado,.hoja,.cb-to,#cb-demo,.sysbar,button,a')) cierra(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && E.ab && !$('.lado.si,.hoja.si')) cierra(); });
  var tr; addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(function () { POS = {}; segs(document); var L = $('.lt', zonaF() || document); if (L) mueve(L); }, 120); });
  window.Cob2 = { h: { $: $, $$: $$, esc: esc, ic: ic, D: D, D0: D0, fl: fl, fds: fds, pl: pl, may: may, cta: cta, facs: facs, seg: seg, segs: segs, cuenta: cuenta, lista: lista, bloque: bloque, arma: arma, faltanCobros: faltanCobros, viejo: viejo, franja: franja, corte: corte, hoy: hoy, ult: ult, AC: AC, quieto: quieto, r2: r2, pon: pon, borr: borr, guarda: guarda, paso: paso, POS: POS, demo0: demo, meses: meses, claveDe: claveDe, saldoEn: saldoEn }, di: di, atras: atras, modo: modo, abre: abre, cierra: cierra, hace: hace, tab: function (t) { E.tab = t; E.ab = ''; MK.repintar(); }, zoom: function (z) { E.zoom = z; var f = zonaF(); $$('[data-seg=zoom] button', f).forEach(function (q, i) { q.setAttribute('aria-pressed', ['90', '180', 'todo'][i] === z); }); segs(f); mueve($('.lt', f), 1); }, salta: salta, paso: paso, prom: prom, canal: function (c) { E.msj.canal = c; refi(); }, sinMsj: function () { E.msj = null; refi(); }, enviado: function (k) { var t = $('#cb-tx'), m = E.msj || {}; anotaUI(k, { clave: k, tipo: 'enviado', canal: m.canal || 'whatsapp', mensaje: t ? t.value : '', notas: 'plantilla: ' + (m.plantilla || 'escrita a mano') + (t && t.value !== m.original ? ' · editada antes de enviar' : '') }); },
    abreMsj: function (k) { var t = $('#cb-tx'), m = E.msj || {}; CobF.abreMsj(cta(k), m.canal || 'whatsapp', t ? t.value : ''); }, refi: function () { refi(); }, todo: todo, avisar: avisar, avisa2: avisa2, anota: anota, paga: paga, contacto: contactoG,
    pregunta: function () { IA.pest = 'chat'; MK.ir('asis'); }, lee: leeS, ver: ver, rev: rev, guarda: guardaL, quita: quita, otra: function () { E.carga = { fase: 'vacio', ver: 'des', rev: {} }; MK.repintar(); },
    vfac: function (v) { E.vfac = v; MK.repintar(); }, mes: function (m) { E.mes = E.mes === m ? '' : m; E.abm = ''; var g = $('.gm'), x = g.scrollLeft, y = scrollY; MK.repintar(); $('.gm').scrollLeft = x; scrollTo(0, y); }, solo: function (s) { E.solo = s; var y = scrollY; MK.repintar(); scrollTo(0, y); }, abm: function (id) { E.abm = E.abm === id ? '' : id; if (E.abm) { var q0 = E.abm.split('|'), R0 = CobF.recibos(Number(q0[1]), q0[0], []); if (R0.length && R0[0][1]) { var y0 = scrollY; MK.repintar(); scrollTo(0, y0); return; } } $$('#cb-fac .ff').forEach(function (f) { var q = f.querySelector('.f1').getAttribute('onclick').indexOf("'" + E.abm + "'") > 0 && !!E.abm; f.classList.toggle('ab', q); $('.no', f).setAttribute('aria-expanded', q); }); },
    pasa: function (id, v) { if (E.conta[id] != null) delete E.conta[id]; else E.conta[id] = v; var y = scrollY; $('#cb-fac').classList.add('qu'); MK.repintar(); $('#cb-fac').classList.add('qu'); scrollTo(0, y); }, limpia: function () { E.conta = {}; MK.repintar(); }, manda: relacion, E: E };

})();
