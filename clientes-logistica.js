/* Clientes de Logística: la lista con el ritmo de visitas, la ficha al lado y la situación de cada cliente.
   3.163 · Maqueta aprobada por Álvaro el 26 dic 2026. Usa las piezas de Planificar (Planificar2.ui): va después de planificar-2.js.
   La situación la da el servidor (c.caso, api_clientesLogistica 3.163); lo que debe, api_clientesDeuda; decidir, api_clienteSituacion. */
var ClientesLog = (function () {
  'use strict';
  var U = Planificar2.ui, bot = U.bot, sinMov = U.sinMov;
  var X = {}, E = { g: 'todos', x: null, p: 0, z: '3', ab: 0, t: 'res', col: {}, ult: '', dir: 1 };
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var ZO = { '3': [82, 24], '6': [160, 34], '12': [330, 50] };

  function $$(q, r) { return [].slice.call((r || document).querySelectorAll(q)); }
  function id$(i) { return document.getElementById(i); }
  function ms(f) { return Date.parse(f + 'T12:00:00Z'); }
  function mas(f, n) { return new Date(ms(f) + n * 864e5).toISOString().slice(0, 10); }
  function dd(a, b) { return Math.round((ms(b) - ms(a)) / 864e5); }
  function hoy() { return C2.hoy; }
  function co(f) { return f ? Number(f.slice(8, 10)) + ' ' + MES[Number(f.slice(5, 7)) - 1] : ''; }
  function la(f) { return DS[new Date(ms(f)).getUTCDay()] + ' ' + co(f); }
  function nn(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function plata(m) { return 'B/. ' + Number(m).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fr(c) { return String(c.frecuencia || 'Sin frecuencia').toLowerCase().replace(/^./, function (a) { return a.toUpperCase(); }).replace('2x semana', '2 veces por semana').replace('2X semana', '2 veces por semana'); }
  function zo(c) { return String(c.zona || '').toLowerCase().replace(/(^|\s)\S/g, function (a) { return a.toUpperCase(); }); }
  function habil(f) { while ([0, 6].indexOf(new Date(ms(f)).getUTCDay()) >= 0) f = mas(f, 1); return f; }
  function ic(p, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ({
    x: '<path d="M18 6 6 18M6 6l12 12"/>', sig: '<path d="m9 6 6 6-6 6"/>', ant: '<path d="m15 6-6 6 6 6"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', pau: '<path d="M9 5v14M15 5v14"/>',
    sal: '<path d="M5 5v14l9-7zM19 5v14"/>', pes: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.500c-.5-1-1.600-1.500-3-1.500-1.700 0-3 .8-3 2s1.300 1.700 3 2 3 .8 3 2-1.300 2-3 2c-1.400 0-2.500-.5-3-1.500"/>', baj: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
    uni: '<path d="M8 12h8M12 8v8"/><rect x="3" y="3" width="18" height="18" rx="5"/>', ok: '<path d="m5 12 5 5L20 7"/>', tel: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5"/>', ir: '<path d="m3 11 18-8-8 18-2-8z"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    baja: '<path d="M12 4v11m-5-5 5 5 5-5M4 20h16"/>', bus: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', lis: '<path d="M4 12l3 3 4-6M14 8h6M14 16h6"/>', vol: '<path d="M4 12a8 8 0 1 0 3-6M4 4v4h4"/>'
  })[p] + '</svg>'; }

  /* ═══ la situación: una sola respuesta para cada cliente ═══ */
  function cx(c) { return X[c.id] || (X[c.id] = { v: [], nr: [] }); }
  function ulti(x) { return x.v[x.v.length - 1] || x.ult || ''; }
  function pend(x) { return x.nr.filter(function (q) { return q[2]; }); }
  function sinFr(c) { return /suspend/i.test(c.frecuencia || ''); }
  function lee() {
    var h = hoy(); X = {};
    C2.clientes.forEach(function (c) { var s = c.caso || {}, x = X[c.id] = { v: (s.v || []).map(function (n) { return mas(h, n); }), nr: (s.nr || []).map(function (q) { return q.slice(); }), ult: s.ult || '', dias: s.dias || 0, rec: s.rec || '', esp: !!s.esp, hecho: !!s.hecho, era: s.era || '', sit: s.sit || '', mot: s.mot || '', fb: s.fb || '', pausa: s.pausa || null, gap: s.gap || null, av: s.av || null, hab: !!s.dz && (!s.cu || s.dz.slice(0, 10) >= s.cu) };
      if (x.sit === 'pausa') { x.pausa = { h: '', m: x.mot || 'sin motivo anotado', de: x.fb }; x.sit = ''; } });
    ponDeuda();
  }
  /* lo de Cobros llega aparte: cob = 1 conectada, 0 sin conectar, sin valor = todavía no se sabe */
  var DE = null, DEp = 0;
  function ponDeuda() { if (DE) C2.clientes.forEach(function (c) { var q = DE.clientes[c.id], x = cx(c); x.cob = q ? !!q.c : undefined; x.deu = q && q.d || null; x.cand = q && q.q || []; }); }
  function deuda(otra) { if (DEp && !otra) return; DEp = 1; PUENTE.llamar('api_clientesDeuda', PIN).then(function (r) { if (!r || !r.ok) throw 0; DE = r; if (!C2) return; ponDeuda(); if (!id$('cl4')) return; cabeza(); refresca(); if (D && D.op === 'mor') pintaD(); }).catch(function () { DEp = 0; }); }
  function viejaD() { return !DE || !DE.al || dd(DE.al, hoy()) > 30; }
  function alD() { return DE && DE.al ? 'datos al ' + co(DE.al) : ''; }
  function ocupada() { var a = document.activeElement, f = id$('cl4-f'); return !!(id$('cl4') && id$('cl4').classList.contains('ar') || f && a && f.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
  /* lo nuevo no interrumpe a quien arrastra o escribe: entra al terminar */
  function refresca() { if (!E.ab || !viva()) return; if (ocupada()) { E.deb = 1; return; } E.deb = 0; ficha('qu'); }
  function sit(c) {
    var x = cx(c), h = hoy(), pr = c.programado && c.programado.fecha >= h ? c.programado.fecha : '', px = x.px || c.proxima || '';
    if (x.av) return x.av.k === 'pago' ? { k: 'dec', av: 'pago', n: 90, t: 'Ya pagó', s: 'suspendido por falta de pago' } : { k: 'dec', av: 'volvio', n: 80, t: '¿Ya volvió?', s: 'en pausa' + (x.pausa && x.pausa.de ? ' desde el ' + co(x.pausa.de) : ' sin fecha') };
    if (x.sit === 'cierre' || x.sit === 'retiro' || x.sit === 'fuera') return { k: 'baja', t: x.sit === 'fuera' ? 'Fuera de servicio' : 'De baja', s: (x.mot || (x.sit === 'fuera' ? 'sin motivo anotado' : 'se retiró')) + (x.fb ? ' · ' + co(x.fb) : '') };
    if (x.sit === 'mora') return { k: 'mora', t: 'Suspendido por pago', s: x.deu ? 'debe ' + plata(x.deu.m) : 'hasta que pague' };
    if (x.pausa) return { k: 'pausa', t: 'En pausa', s: (x.pausa.h ? 'vuelve el ' + co(x.pausa.h) : 'sin fecha de regreso') + ' · ' + x.pausa.m.toLowerCase() };
    if (x.esp) return x.hecho ? { k: 'esp', hecho: 1, t: 'Servicio hecho', s: co(ulti(x)) + ' · una sola vez' } : { k: 'esp', t: pr ? 'Programado · ' + co(pr) : 'Una sola vez', falta: !pr && (!px || px < h) ? 1 : 0, s: pr ? 'una sola vez' : px && px >= h ? 'para el ' + co(px) : x.era ? 'estaba para el ' + co(x.era) : 'sin fecha', px: pr || px };
    if (!ulti(x)) { if (pr) return { k: 'prog', t: 'Programado · ' + co(pr), s: 'primera visita', px: pr }; return px && px >= h ? { k: 'arr', t: 'Arranca el ' + co(px), s: 'todavía sin visitas' } : { k: 'arr', falta: 1, t: 'Arranque por confirmar', s: x.era ? 'estaba para el ' + co(x.era) : 'sin fecha' }; }
    var u = ulti(x), nr = pend(x), dA = px ? dd(h, px) : null;
    if (c.servicio && c.servicio.k === 'sincontacto' && !x.hab) return { k: 'dec', sc: 1, n: c.servicio.intentos || 1, t: 'No contesta', s: nn(c.servicio.intentos || 1, 'intento', 'intentos') + ' de contacto', px: px };
    if (nr.length && (!pr && dA !== null && dA < 0 || nr.length >= 3)) return { k: 'dec', n: nr.length, t: nn(nr.length, 'viaje', 'viajes') + ' sin recoger', s: moti(nr[nr.length - 1][1]) + ' · ' + co(nr[nr.length - 1][0]), px: px };
    // Una visita prevista fuera de los próximos siete días no resuelve el atraso de Inicio.
    if (pr && dA !== null && dA < 0 && dd(h, pr) > 7) {
      return { k: 'atr', n: -dA, t: 'Atrasado ' + nn(-dA, 'día', 'días'),
        s: (c.programado.borrador ? 'Borrador' : 'Ruta publicada') + ' · ' + co(pr), px: px, prevista: pr };
    }
    if (pr && (dA === null || dA <= 7)) return { k: 'prog', t: (c.programado.borrador ? 'Borrador' : 'Programado') + ' · ' + co(pr), s: px ? (px < h ? 'le tocaba el ' : 'le toca el ') + co(px) : '', px: px };
    if (dA !== null && dA < 0) return { k: 'atr', n: -dA, t: 'Atrasado ' + nn(-dA, 'día', 'días'), s: 'le tocaba el ' + co(px), px: px };
    if (px && dA > 0) { px = habil(px); dA = dd(h, px); }
    return { k: 'dia', pronto: dA !== null && dA <= 7, t: dA === 0 ? 'Le toca hoy' : dA !== null && dA <= 7 ? 'Le toca el ' + la(px) : px ? la(px) : 'Sin fecha', s: u ? 'última ' + co(u) : '', px: px };
  }
  function moti(m) { return !m ? 'sin motivo anotado' : ({ 'Estaba cerrado': 'estaba cerrado', 'No me atendieron': 'no atendieron', 'No tenían desecho': 'no tenían desecho', 'No autorizaron el retiro': 'no autorizaron' })[m] || esc(m.charAt(0).toLowerCase() + m.slice(1)); }
  var FRS = ['DIARIA', '2X SEMANA', 'SEMANAL', 'QUINCENAL', 'MENSUAL', 'BIMESTRAL', 'TRIMESTRAL', 'SEMESTRAL', 'ANUAL', 'SERVICIO ESPECIAL'];
  var ORD = { dec: 0, atr: 1, prog: 2, dia: 3, arr: 4, esp: 5, pausa: 6, mora: 7, baja: 8 };
  var GR = [['todos', 'Todos'], ['atr', 'Atrasados'], ['dec', 'Por decidir'], ['prog', 'Programados'], ['sem', 'Esta semana'], ['pau', 'En pausa'], ['arr', 'Sin arrancar'], ['esp', 'Una sola vez'], ['baja', 'De baja']];
  function pasa(c, g) { var S = sit(c), k = S.k; if (g === 'sem') return (k === 'dia' || k === 'prog' || k === 'arr' || k === 'esp' && !S.hecho) && !!S.px && S.px >= hoy() && dd(hoy(), S.px) <= 7; return g === 'todos' ? k !== 'baja' : g === 'pau' ? k === 'pausa' || k === 'mora' : k === g; }
  function busca(c) { var q = String(C2_Q || '').toLowerCase().trim(); return !q || [c.nombre, c.empresa, c.zona, c.contacto, c.ruc, c.direccion, c.telefono].join(' ').toLowerCase().indexOf(q) >= 0; }
  function lista() { return C2.clientes.filter(function (c) { return pasa(c, E.g) && busca(c) && (!C2_Z || c.zona === C2_Z); }).map(function (c) { return { c: c, s: sit(c) }; }).sort(function (a, b) { return ORD[a.s.k] - ORD[b.s.k] || (b.s.n || 0) - (a.s.n || 0) || String(a.s.px || '9').localeCompare(String(b.s.px || '9')) || a.c.nombre.localeCompare(b.c.nombre); }); }
  function cuenta(g) { return C2.clientes.filter(function (c) { return pasa(c, g); }).length; }

  /* ═══ lo que falta completar ═══ */
  function faltas() {
    var L = [];
    C2.clientes.forEach(function (c) { var x = cx(c), k = sit(c).k; if (k === 'baja') return; (c.problemas || []).forEach(function (p) { if (p.tipo === 'nombre') L.push({ t: 'nom', c: c, p: p }); else if (p.tipo === 'fecha') L.push({ t: 'fec', c: c }); }); if (k === 'esp' && x.hecho) return;
      if (!c.lat) L.push({ t: 'pin', c: c }); if (!String(c.contacto || '').trim()) L.push({ t: 'con', c: c });
      if (x.gap) L.push({ t: 'fre', c: c }); if (x.cob === false && x.cand.length && C2.puede.cobros) L.push({ t: 'cob', c: c }); });
    (C2.huerfanos || []).forEach(function (h) { if (!h.candidato) L.push({ t: 'hue', h: h }); }); (C2.parecidos || []).forEach(function (p) { L.push({ t: 'par', p: p }); });
    return L;
  }

  /* ═══ el ritmo: una línea de tiempo común a toda la lista ═══ */
  function ritmo(x, s, nada) {
    var h = hoy(), pos = function (f) { return 'left:calc(' + dd(h, f) + '*var(--p)*1px)'; }, o = '', G = [], v = x.v;
    v.forEach(function (f) { var g = G[G.length - 1]; if (g && dd(g[1], f) <= 3) { g[1] = f; g[2]++; } else G.push([f, f, 1]); });
    if (x.pausa) { var fin = x.pausa.h || mas(h, 60); o += '<s class="cpa" style="' + pos(x.pausa.de || h) + ';width:calc(' + dd(x.pausa.de || h, fin) + '*var(--p)*1px)"></s>'; }
    else if (x.sit) o += '<s class="cpa" style="' + pos(x.fb || h) + ';width:calc(' + dd(x.fb || h, mas(h, 70)) + '*var(--p)*1px)"></s>';
    else if (!nada && s && (s.k === 'atr' || s.k === 'dec') && s.px && s.px < h) o += '<s class="' + (s.k === 'atr' ? 'at' : 'de') + '" style="' + pos(s.px) + ';width:calc(' + dd(s.px, h) + '*var(--p)*1px)"></s>';
    G.forEach(function (g) { o += '<i' + (g[2] > 1 ? ' class="b"' : '') + ' style="' + pos(g[0]) + (g[2] > 1 ? ';width:calc(' + dd(g[0], g[1]) + '*var(--p)*1px + 9px)' : '') + '" data-h="' + (g[2] > 1 ? g[2] + ' visitas, del ' + co(g[0]) + ' al ' + co(g[1]) : 'Visita del ' + la(g[0])) + '"></i>'; });
    x.nr.forEach(function (q) { o += '<i class="n" style="' + pos(q[0]) + '" data-h="' + la(q[0]) + ': ' + moti(q[1]) + '"></i>'; });
    if (s && !nada) { var f = s.k === 'prog' || s.k === 'dia' || s.k === 'arr' && !s.falta || s.k === 'esp' && !s.hecho ? (s.k === 'prog' && s.t.indexOf('·') > 0 ? x._pr || s.px : s.px || x.px) : s.k === 'pausa' ? x.pausa.h : ''; if (f && f >= h) o += '<i class="f' + (s.k === 'pausa' ? ' v' : '') + '" style="' + pos(f) + '" data-h="' + (s.k === 'pausa' ? 'Vuelve el ' : s.k === 'prog' ? 'Programado para el ' : 'Próxima: ') + la(f) + '"></i>'; }
    return '<span class="rt"><span class="ci">' + o + '</span></span>';
  }
  function eje() {
    var h = hoy(), o = '', f = mas(h, -365).slice(0, 8) + '01';
    for (var k = 0; k < 16; k++) { o += '<b data-d="' + dd(h, f) + '" style="left:calc(' + dd(h, f) + '*var(--p)*1px)">' + MES[Number(f.slice(5, 7)) - 1] + '</b>'; f = new Date(Date.UTC(+f.slice(0, 4), +f.slice(5, 7), 1)).toISOString().slice(0, 10); }
    return '<span class="rt ej" tabindex="0" role="slider" aria-label="Mover la línea de visitas" aria-valuetext="' + co(h) + '"><span class="ci">' + o + '<u style="left:0"><em>hoy</em></u></span></span>';
  }
  function medir() {
    var r = id$('cl4'), t = r && r.querySelector('.ej, .fi .rt'); if (!t) return; var w = t.clientWidth; if (!w) return;
    var z = ZO[E.z]; E.p = w / (z[0] + z[1]); E.w = w; if (E.x === null) E.o = 0; lim(); aplica();
  }
  function base() { return E.p * ZO[E.z][0]; }
  function lim() { var mi = base() - 368 * E.p, ma = base() + 10 * E.p; E.o = Math.max(-(70 * E.p - (E.w - base())), Math.min(-mi + 0, E.o || 0)); if (E.o > 368 * E.p - base()) E.o = 368 * E.p - base(); void ma; }
  function aplica() { var r = id$('cl4'); if (!r) return; r.style.setProperty('--p', E.p.toFixed(4)); r.style.setProperty('--x', (base() + (E.o || 0)).toFixed(1) + 'px'); $$('.ej b', r).forEach(function (b) { var x = b.dataset.d * E.p; b.style.opacity = x > -40 && x < 18 ? 0 : 1; }); r.classList.toggle('lejos', Math.abs(E.o || 0) > 12); }
  function arrastra(raiz) {
    var a = null, ine = 0; function dF(t, d) { var r = t.closest('.rp'); if (!r) return 0; if (d !== undefined) { r._.o = d; mueveF(r); } return r; }
    raiz.addEventListener('pointerdown', function (e) { var t = e.target.closest('.rt'); if (!t || e.button) return; cancelAnimationFrame(ine); var rf = dF(t); a = { rf: rf, x: e.clientX, o: rf ? rf._.o : E.o || 0, m: 0, v: 0, t: e.timeStamp, ux: e.clientX, id: e.pointerId }; });
    addEventListener('pointermove', function (e) { if (!a || e.pointerId !== a.id) return; var d = e.clientX - a.x; if (!a.m && Math.abs(d) < 6) return; if (!a.m) { a.m = 1; raiz.classList.add('ar'); }
      var dt = e.timeStamp - a.t || 16; a.v = .6 * a.v + .4 * (e.clientX - a.ux) / dt; a.t = e.timeStamp; a.ux = e.clientX; if (a.rf) { a.rf._.o = a.o + d; mueveF(a.rf); return; } E.o = a.o + d; lim(); aplica(); });
    function fin(e) { if (!a || e.pointerId !== a.id) return; var q = a; a = null; if (!q.m) return; E.mov = Date.now(); raiz.classList.remove('ar'); if (E.deb) setTimeout(refresca, 900); if (sinMov() || Math.abs(q.v) < .12) return; var v = q.v * 16; (function pa() { v *= .93; if (q.rf) { q.rf._.o += v; mueveF(q.rf); } else { E.o += v; lim(); aplica(); } if (Math.abs(v) > .4) ine = requestAnimationFrame(pa); })(); }
    raiz.addEventListener('focusout', function () { if (E.deb) setTimeout(refresca, 400); }); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    raiz.addEventListener('wheel', function (e) { if (!e.target.closest('.rt') || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); var rf = dF(e.target); if (rf) { rf._.o -= e.deltaX; mueveF(rf); return; } E.o = (E.o || 0) - e.deltaX; lim(); aplica(); }, { passive: false });
    raiz.addEventListener('keydown', function (e) { if (!e.target.closest('.ej')) return; var k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!k) return; e.preventDefault(); suave((E.o || 0) + k * E.p * 14); });
    raiz.addEventListener('pointerover', function (e) { var i = e.target.closest('[data-h]'), g = id$('cl4-g'); if (!g) return; if (!i || raiz.classList.contains('ar')) { g.classList.remove('ya'); return; } var b = i.getBoundingClientRect(); g.textContent = i.dataset.h; g.style.left = Math.max(80, Math.min(innerWidth - 80, b.left + b.width / 2)) + 'px'; g.style.top = b.top + 'px'; g.classList.add('ya'); });
    raiz.addEventListener('pointerleave', function () { var g = id$('cl4-g'); if (g) g.classList.remove('ya'); });
  }
  function suave(o) { var r = id$('cl4'); r.classList.add('su'); E.o = o; lim(); aplica(); clearTimeout(E.su); E.su = setTimeout(function () { r.classList.remove('su'); }, 520); }

  /* ═══ la lista ═══ */
  function quien(s) { return s.k === 'esp' && s.hecho || s.k === 'arr' && !s.falta ? 'dia' : s.k; }
  function accion(c, s, hija) {
    if (!C2.puede.decide) return '';
    if (s.k === 'dec') return bot('pn-b chico' + (hija ? '' : ' pri'), 'event.stopPropagation();ClientesLog.decide(' + c.id + ')', 'Decidir'); if (s.k === 'atr') return bot('pn-b chico', 'event.stopPropagation();ClientesLog.decide(' + c.id + ',\'pro\')', 'Programar');
    if (s.falta) return bot('pn-b chico', 'event.stopPropagation();ClientesLog.decide(' + c.id + ',\'pro\')', 'Poner fecha'); if (s.k === 'mora' || s.k === 'pausa') return bot('pn-b chico', 'event.stopPropagation();ClientesLog.decide(' + c.id + ')', 'Cambiar'); return '';
  }
  function fila(o, hija, k) {
    var c = o.c, s = o.s, x = cx(c); x._pr = c.programado ? c.programado.fecha : ''; var on = E.ab === c.id;
    return '<div class="fi k-' + s.k + (s.pronto ? ' pr' : '') + (s.falta ? ' fa' : '') + (hija ? ' hi' : '') + (on ? ' on' : '') + (C2_SEL[c.id] ? ' mk' : '') + '" data-id="' + c.id + '" style="--n:' + Math.min(k, 16) + '">' +
      '<input type="checkbox" aria-label="Marcar ' + esc(c.nombre) + '"' + (C2_SEL[c.id] ? ' checked' : '') + ' onclick="event.stopPropagation();ClientesLog.marca(' + c.id + ',this.checked)">' +
      '<button type="button" class="no" onclick="ClientesLog.abre(' + c.id + ')"><b>' + esc(c.nombre) + '</b><small>' + fr(c) + ' · ' + zo(c) + '</small></button>' + ritmo(x, s) +
      '<span class="es"><b>' + s.t + '</b><small>' + esc(s.s) + '</small></span><span class="ac">' + accion(c, s, hija) + '</span></div>';
  }
  function igual(g) { var m = {}; g.forEach(function (y) { if (y.s.k === 'dec') m[y.s.t] = 1; }); m = Object.keys(m); return m.length === 1 ? m[0].charAt(0).toLowerCase() + m[0].slice(1) : 'por motivos distintos'; }
  function filas() {
    var L = lista(), por = {}, o = '', k = 0;
    if (!L.length) return '<p class="va">' + (C2_Q ? 'Nadie coincide con «' + esc(C2_Q) + '».' : E.g === 'atr' ? 'Nadie está atrasado.' : E.g === 'dec' ? 'No queda nada por decidir.' : 'No hay clientes aquí.') + '</p>';
    if (C44.vista === 'todas') { E.ord = L.map(function (q) { return q.c.id; }); return L.map(function (q) { return fila(q, 0, k++); }).join(''); }
    L.forEach(function (q) { (por[q.c.empKey] = por[q.c.empKey] || []).push(q); }); E.ord = [];
    L.forEach(function (q) { var g = por[q.c.empKey]; if (g[0] !== q) return; if (g.length < 2) { E.ord.push(q.c.id); o += fila(q, 0, k++); return; }
      var ab = C2_Q || E.col[q.c.empKey], n = {}; g.forEach(function (y) { E.ord.push(y.c.id); n[y.s.k] = (n[y.s.k] || 0) + 1; }); var ju = {}; g.forEach(function (y) { cx(y.c).v.forEach(function (f) { ju[f] = 1; }); });
      var tx = n.dec ? nn(n.dec, 'por decidir', 'por decidir') : n.atr ? nn(n.atr, 'atrasada', 'atrasadas') : n.pausa ? nn(n.pausa, 'en pausa', 'en pausa') : 'Al día', ids = g.filter(function (y) { return y.s.k === 'dec'; }).map(function (y) { return y.c.id; });
      o += '<div class="gr' + (ab ? ' ab' : '') + '" data-emp="' + esc(q.c.empKey) + '"><div class="fi em' + (E.emp === q.c.empKey ? ' on' : '') + ' k-' + (n.dec ? 'dec' : n.atr ? 'atr' : 'dia') + '" style="--n:' + Math.min(k++, 16) + '"><button type="button" class="fl" aria-expanded="' + !!ab + '" aria-label="Ver las sucursales de ' + esc(q.c.empresa) + '" onclick="ClientesLog.grupo(\'' + esc(q.c.empKey) + '\',this)">' + ic('sig', 16) + '</button>' +
        '<button type="button" class="no" onclick="ClientesLog.empresa(\'' + esc(q.c.empKey) + '\')"><b>' + esc(q.c.empresa) + '</b><small>' + g.length + ' sucursales</small></button>' + ritmo({ v: Object.keys(ju).sort(), nr: n.dec ? cx(g.filter(function (y) { return y.s.k === 'dec'; })[0].c).nr : [] }, null, 1) +
        '<span class="es"><b>' + tx + '</b><small>' + (n.dec ? igual(g) : Object.keys(ju).length ? 'última ' + co(Object.keys(ju).sort().pop()) : 'sin visitas todavía') + '</small></span><span class="ac">' + (ids.length > 1 ? bot('pn-b chico pri', 'ClientesLog.decide([' + ids + '])', 'Decidir') : '') + '</span></div><div class="su"><div>' + g.map(function (y) { return fila(y, 1, 0); }).join('') + '</div></div></div>'; });
    return o;
  }
  function resumen() { var a = cuenta('atr'), d = cuenta('dec'), t = cuenta('todos'); return nn(t, 'cliente', 'clientes') + ' · ' + (a ? '<b>' + nn(a, 'atrasado', 'atrasados') + '</b>' : 'nadie atrasado') + (d ? ' · <b>' + d + ' por decidir</b>' : '') + ' · ' + cuenta('prog') + ' programados'; }
  function lote() { var L = Object.keys(C2_SEL).filter(function (k) { return C2_SEL[k]; }); return L.length ? '<b>' + nn(L.length, 'marcado', 'marcados') + '</b><span>' + (C2.puede.decide ? bot('pn-b chico pri', 'ClientesLog.decide([' + L + '])', 'Decidir juntos') + bot('pn-b chico', 'ClientesLog.decide([' + L + '],\'pro\')', 'A una ruta') : '') + bot('pn-b chico', 'dlgRecC2_(c2Ids_())', 'Hacer recurrentes') + bot('pn-b chico', 'dlgWaC2_(c2Ids_())', 'Avisar por WhatsApp') + bot('pn-b chico', 'exportarC2_(c2Ids_())', 'Exportar') + bot('pn-b chico', 'ClientesLog.marca(0)', 'Quitar') + '</span>' : ''; }
  /* una copia vieja del equipo no tapa lo que ya se vio más nuevo */
  function toma() {
    if (E.c2 === C2) return 0; if (E.c2 && C2.t < E.c2.t) { C2 = E.c2; return 0; }
    var t = C2.t; C2.t = 0; var j = JSON.stringify(C2); C2.t = t; E.c2 = C2; if (j === E.j && !COLA.length && !E.toca) return -1; E.j = j; E.toca = 0; lee(); COLA.forEach(function (q) { pon(q); }); return 1;
  }
  function pinta() {
    if (!C2) return; var nu = toma(); if (nu < 0 && id$('cl4')) { lee(); return; } var cu = id$('c2-cuerpo'), pan = id$('pantalla-cli2'); if (!cu) return;
    if (!id$('cl4')) {
      pan.classList.add('cl4'); var zonas = []; C2.clientes.forEach(function (c) { if (c.zona && zonas.indexOf(c.zona) < 0) zonas.push(c.zona); }); zonas.sort();
      cu.innerHTML = '<div id="cl4" class="pn"><div class="z"><section class="li"><div class="to"><label class="bu">' + ic('bus') + '<input type="search" placeholder="Buscar cliente, zona o RUC" aria-label="Buscar cliente, zona o RUC" oninput="C2_Q=this.value;ClientesLog.lista()"></label>' +
        '<select aria-label="Zona" onchange="C2_Z=this.value;ClientesLog.lista()"><option value="">Todas las zonas</option>' + zonas.map(function (z) { return '<option value="' + esc(z) + '">' + zo({ zona: z }) + '</option>'; }).join('') + '</select>' + U.seg('cl4-v', [['emp', 'Por empresa'], ['todas', 'Por sede']], C44.vista === 'todas' ? 'todas' : 'emp', 'ClientesLog.vista', 'Agrupar') + '</div>' +
        '<div class="gs"></div><div class="clo" id="cl4-lo"></div><div class="ca"><span></span><span class="zs">' + U.seg('cl4-z', [['3', '3 meses'], ['6', '6 meses'], ['12', '1 año']], E.z, 'ClientesLog.zoom', 'Cuánto tiempo se ve') + '</span>' + eje() + '<span class="es"></span><span class="ac">' + bot('pn-b chico ho', 'ClientesLog.hoy()', 'Ir a hoy') + '</span></div><div class="fs" id="cl4-fs"></div></section><aside id="cl4-f" aria-label="Ficha del cliente"></aside></div><div id="cl4-g" role="status"></div></div>';
      E.ab = E.ab || 0; arrastra(id$('cl4')); U.pastilla(id$('cl4-v')); U.pastilla(id$('cl4-z'));
      id$('cl4').addEventListener('click', function (e) { if (Date.now() - (E.mov || 0) < 250) { e.stopPropagation(); e.preventDefault(); return; } var q = innerWidth < 700 && e.target.closest('.fi .es'), qb = q && q.parentNode.querySelector('.ac button'); if (qb) { e.stopPropagation(); qb.click(); return; } var f = e.target.closest('.fi[data-id]'); if (f && !e.target.closest('button,input,a')) API.abre(+f.dataset.id); }, true);
      new ResizeObserver(function () { var w = id$('cl4').clientWidth; if (w !== E.an) { E.an = w; medir(); U.pastilla(id$('cl4-gs')); } }).observe(id$('cl4'));
      if (!E.oye) { E.oye = 1; document.addEventListener('click', function (e) { if (!E.ab && !E.emp || id$('cl4-d') || e.target.closest('.li,#cl4-f>div,#menu-lat,nav,header,.pn-toast,#toast,.c44-velo,.ini-velo,[role=dialog],.leaflet-container,#eco,[id^=eco],.cl4-to') || INI_TAB !== 'cli2' || !e.target.closest('#pantalla-cli2,main') || e.target.closest('.pantalla:not(#pantalla-cli2)')) return; API.cierra(); });
      document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || document.querySelector('.c44-velo,.ini-velo')) return; if (id$('cl4-d')) cierraD(); else if ((E.ab || E.emp) && INI_TAB === 'cli2') API.cierra(); }); }
    }
    var z = id$('cl4-fs'); cabeza(); z.classList.toggle('qu', !!z.firstChild); z.innerHTML = filas(); id$('cl4-lo').innerHTML = lote(); medir(); deuda();
    if (E.emp && !E.ab) { if (!C2.clientes.some(function (c) { return c.empKey === E.emp; })) { var e = E.eid && c2Cli_(E.eid); E.emp = e ? e.empKey : ''; if (!e) { E.emp = 'x'; API.cierra(); } } if (E.emp) fichaE('qu'); }
    else if (E.ab) { if (!c2Cli_(E.ab)) API.cierra(); else if (nu) refresca(); }
    if (E.pide) { var p = E.pide; E.pide = 0; if (c2Cli_(p)) API.abre(p, 1); }
  }
  function cabeza() {
    var s = id$('c2-sub'); if (s) s.innerHTML = resumen(); var f = faltas().length, tt = document.querySelector('#pantalla-cli2 .c2-tt'), b = id$('cl4-co');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'cl4-co'; b.className = 'pn-b'; b.onclick = function () { completa(0); }; tt.insertBefore(b, tt.querySelector('.c2-btn')); } b.hidden = !f; b.innerHTML = ic('lis') + 'Revisar datos <em>' + f + '</em>';
    var gs = document.querySelector('#cl4 .gs'), L = GR.filter(function (g) { return g[0] === 'todos' || g[0] === E.g || cuenta(g[0]); }), k = L.map(function (g) { return g[0]; }).join();
    if (gs.dataset.k !== k) { gs.dataset.k = k; gs.innerHTML = U.seg('cl4-gs', L.map(function (g) { return [g[0], g[1] + ' <em></em>']; }), E.g, 'ClientesLog.filtra', 'Situación'); }
    $$('#cl4-gs button').forEach(function (q) { var e = q.querySelector('em'), n = String(cuenta(q.dataset.v)); if (e.textContent !== n) { e.textContent = n; e.className = ''; void e.offsetWidth; e.className = 'ca2'; } }); U.pastilla(id$('cl4-gs'), E.g);
    if (!gs.querySelector('.rs')) gs.insertAdjacentHTML('beforeend', '<span class="rs"></span>'); gs.querySelector('.rs').innerHTML = E.g === 'dec' && cuenta('dec') > 1 ? bot('pn-b pri', 'ClientesLog.unoAuno()', 'Resolver uno por uno') : '';
  }
  function relista(q) { cabeza(); var z = id$('cl4-fs'); z.classList.toggle('qu', !!q); z.innerHTML = filas(); id$('cl4-lo').innerHTML = lote(); if (E.ab && E.ord.indexOf(E.ab) < 0 && !E.quieta) E.quieta = 1; }

  /* ═══ la ficha, al lado: todo lo de siempre, con su situación primero ═══ */
  var TB = [['res', 'Resumen'], ['vida', 'Línea de vida'], ['loc', 'El local'], ['ser', 'Su servicio'], ['doc', 'Documentos']], SEC = { res: ['resumen', 'peso'], vida: ['vida'], loc: ['fotos', 'sede'], ser: ['serv'], doc: ['docs'] };
  function cel() { return innerWidth < 700; }
  function viva() { return C2_FI && C2_FI.cliente.id === E.ab ? C2_FI : null; }
  /* la ficha de siempre, entera: de aquí salen sus secciones, etiquetas, avisos y botones */
  function original() { var t = document.createElement('div'), a = C2_ID; C2_ID = E.ab; t.innerHTML = c44HtmlSede_(); C2_ID = a || E.ab; return t; }
  function sede$(c, F) { var S = F && F.empresa ? F.empresa.sedes : null, k = S ? S.map(function (s) { return s.id; }).indexOf(c.id) : -1; return S ? ' · sucursal ' + (k + 1) + ' de ' + S.length : F ? ' · una sola sede' : ''; }
  function tarj(c) {
    var s = sit(c), x = cx(c), u = ulti(x), F = viva(), fr0 = String(c.frecuencia || '').toLowerCase(), px$ = c.proxima && x.px || '', expl = { dec: s.av === 'pago' ? 'Cobros ya no le registra deuda. ¿Vuelve al servicio?' : s.av ? 'Está en pausa sin fecha de regreso. ¿Ya se le puede atender?' : s.sc ? (c.servicio.txt ? esc(c.servicio.txt) : 'Se le ha llamado y no responde') + '. Sigue llamando o decide qué hacer.' : 'El camión fue y no se pudo recolectar. Falta decidir qué hacer.', atr: s.prevista ? s.s + '. Sin ruta en los próximos 7 días.' : 'Falta realizar la visita.', prog: c.programado && c.programado.borrador ? 'La ruta aún está en borrador.' : 'Ya está en una ruta.', dia: 'Recibe el servicio normal.', arr: s.falta ? 'No cuenta como atrasado: falta la fecha de la primera visita.' : 'No cuenta como atrasado hasta su primera visita.', esp: s.falta ? 'No cuenta como atrasado: falta la fecha del servicio.' : s.hecho ? 'No vuelve a salir como pendiente. Si pide otro, se programa.' : 'Una sola visita. No se calculan otras fechas.', pausa: 'No sale atrasado ni en Planificar mientras dure.', mora: 'No sale atrasado ni en Planificar hasta que se reactive.', baja: 'Ya no recibe el servicio. Su historia se conserva.' }[s.k];
    var nr = s.av ? [] : pend(x), des = s.k === 'atr' || s.k === 'dec' && s.px && s.px < hoy();
    var px = s.k === 'prog' ? c.programado.fecha : s.k === 'pausa' ? x.pausa.h && sigPausa(c, x.pausa.h) : s.k === 'dia' || s.k === 'dec' ? s.px : (s.k === 'arr' || s.k === 'esp' && !s.hecho) && !s.falta ? s.px || x.px || c.proxima : '', nd = px && !des ? dd(hoy(), px) : 0, P = F && F.plan || {};
    void px$;
    return '<div class="si k-' + s.k + '"><div><h3>' + ({ dia: s.pronto ? s.t : 'Al día' }[s.k] || s.t) + '</h3><p>' + expl + (s.k === 'pausa' || s.k === 'mora' || s.k === 'baja' ? ' ' + s.s.replace(/^./, function (a) { return a.toUpperCase(); }) + '.' : '') + '</p></div>' + (C2.puede.decide ? bot('pn-b' + (s.k === 'dec' || s.k === 'atr' ? ' pri' : ''), 'ClientesLog.decide(' + c.id + ')', s.k === 'dec' ? 'Decidir' : 'Cambiar situación') : '') +
      (nr.length ? '<ul>' + nr.map(function (q) { return '<li><b>' + la(q[0]) + '</b>' + moti(q[1]) + '</li>'; }).join('') + '</ul>' : '') + '<div class="svb"></div></div>' +
      '<dl class="da"><div><dt>Última visita</dt><dd>' + (u ? co(u) : 'Ninguna') + '</dd><small>' + (u ? 'hace ' + nn(dd(u, hoy()), 'día', 'días') : 'todavía sin visitas') + '</small></div><div><dt>' + (des ? 'Le tocaba' : 'Próxima') + '</dt><dd>' + (des ? co(s.px) : px ? co(px) : 'Sin fecha') + '</dd><small>' + (des ? nn(dd(s.px, hoy()), 'día tarde', 'días tarde') : px ? nd ? 'en ' + nn(nd, 'día', 'días') : 'hoy' : '') + '</small></div>' +
      '<div><dt>Frecuencia</dt><dd>' + (x.esp ? 'Una sola vez' : fr(c)) + '</dd><small>' + (x.esp ? 'servicio especial' : esc([C44_FREC[fr0], P.recTxt].filter(Boolean).join(' · '))) + '</small></div>' +
      '<div class="' + (x.deu ? 'am' : '') + '"><dt>En Cobros</dt><dd>' + (x.cob === undefined ? '…' : !x.cob ? 'Sin cuenta' : x.deu ? plata(x.deu.m) : 'Al día') + '</dd><small>' + (x.cob === undefined ? 'consultando' : !x.cob ? x.cand.length && C2.puede.cobros ? bot('en', 'ClientesLog.completa(' + c.id + ',\'cob\')', 'Conectar su cuenta') : 'Cobros no lo tiene' : (x.deu ? 'vencido hace ' + nn(x.deu.d, 'día', 'días') + ' · ' : '') + alD()) + '</small></div></dl>';
  }
  /* su ritmo, en la misma ficha: visitas, viajes sin recoger y las fechas que siguen */
  function siguientes(c) { var F = viva(), s = sit(c), k = s.k; if (!F || k === 'mora' || k === 'baja' || k === 'pausa' && !cx(c).pausa.h || cx(c).esp) return []; var de = k === 'pausa' ? sigPausa(c, cx(c).pausa.h) : k === 'dia' && s.px ? s.px : ''; if (k === 'prog' || s.prevista) return [c.programado.fecha].concat((F.proximas || []).filter(function (f) { return f > c.programado.fecha; })); return (F.proximas || []).filter(function (f) { return f >= hoy() && (!de || f >= de); }); }
  function franja(c) {
    var x = cx(c), s = sit(c), P = siguientes(c), h = ritmo(x, s), m = eje().replace(/^.*?<span class="ci">|<\/span><\/span>$/g, '');
    P.forEach(function (f) { if (h.indexOf('data-h="Próxima: ' + la(f)) < 0) h = h.replace(/<\/span><\/span>$/, '<i class="f p" style="left:calc(' + dd(hoy(), f) + '*var(--p)*1px)" data-h="Seguiría el ' + la(f) + '"></i></span></span>'); });
    return '<div class="rp"><p><b>Su ritmo</b><span>' + (P.length ? 'Siguen: ' + P.slice(0, 4).map(co).join(' · ') : 'Sin próximas fechas') + '</span></p>' + h.replace('<span class="ci">', '<span class="ci">' + m) + '</div>';
  }
  function medirF() { var r = document.querySelector('#cl4-f .rp'); if (!r) return; var w = r.clientWidth, a = cel() ? 150 : 260, d = cel() ? 45 : 100; r._ = { p: w / (a + d), b: w * a / (a + d), o: r._ ? r._.o : E.fo || 0, w: w }; mueveF(r); }
  function mueveF(r) { var q = r._; E.fo = q.o; q.o = Math.max(-(180 * q.p - (q.w - q.b)), Math.min(Math.max(0, 368 * q.p - q.b), q.o)); r.style.setProperty('--p', q.p.toFixed(4)); r.style.setProperty('--x', (q.b + q.o).toFixed(1) + 'px'); $$('.ci>b', r).forEach(function (b) { var x = b.dataset.d * q.p; b.style.opacity = x > -40 && x < 20 ? 0 : 1; }); }
  function navF(k, n) { var ic$ = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (E.gra ? '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>' : '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') + '</svg>'; return '<nav>' + (n ? bot('pn-ic', 'ClientesLog.pasa(-1)', ic('ant', 18), ' aria-label="Anterior"' + (k ? '' : ' disabled')) + '<span class="cn">' + (k + 1) + ' de ' + n + '</span>' + bot('pn-ic', 'ClientesLog.pasa(1)', ic('sig', 18), ' aria-label="Siguiente"' + (k < n - 1 ? '' : ' disabled')) : '') + bot('pn-ic gd', 'ClientesLog.grande()', ic$, ' aria-label="' + (E.gra ? 'Volver a ver la lista' : 'Ver la ficha en grande') + '" title="' + (E.gra ? 'Volver a ver la lista' : 'Ver la ficha en grande') + '"') + bot('pn-ic', 'ClientesLog.cierra()', ic('x', 18), ' aria-label="Cerrar la ficha"') + '</nav>'; }
  function ficha(como) {
    var a = id$('cl4-f'), c = c2Cli_(E.ab), F = viva(); if (!a || !c) return; if (E.emp && !E.ab) return fichaE(como); if (como !== 'qu') E.fo = 0;
    var k = (E.ord || []).indexOf(E.ab), t = F ? original() : null, y = a.firstChild ? a.firstChild.scrollTop : 0;
    a.innerHTML = '<div class="' + (como || '') + '"><header><div>' + (c2EmpN(c) > 1 ? bot('mg', 'ClientesLog.empresa(\'' + esc(c.empKey) + '\')', esc(c.empresa) + ic('sig', 13), ' title="Ver la empresa y sus sucursales"') : '') + '<h2>' + esc(c.nombre) + '</h2><p>' + zo(c) + (c.direccion ? ' · ' + esc(c.direccion) : '') + sede$(c, F) + '</p></div>' + navF(k, k >= 0 ? E.ord.length : 0) + '</header><div class="al"></div>' + tarj(c) + franja(c) + '<div class="et"></div>' +
      '<div class="ax"></div><div class="ctb">' + U.seg('cl4-t', TB, E.t, 'ClientesLog.pestana', 'Partes de la ficha') + '</div><div class="cu" id="cl4-cu"></div></div>';
    var d = a.firstChild; if (t) {
      $$('.c44-cab .c44-alias', t).forEach(function (q) { if (!(c.lat && /Ubicarlo/.test(q.textContent))) d.querySelector('.al').appendChild(q); });
      var ch = t.querySelector('.c44-chs'); if (ch) { $$('.c44-ch', ch).forEach(function (q) { if (/Sin ubicación/.test(q.textContent) && c.lat) { q.className = 'c44-ch g'; q.lastChild.textContent = ' Con ubicación'; } }); d.querySelector('.et').appendChild(ch); }
      var sv = t.querySelector('.c44-svb'); if (sv && sit(c).sc) d.querySelector('.svb').appendChild(sv);
      var ax = t.querySelector('.c44-acc'), z = d.querySelector('.ax'); if (ax) $$('.c44-btn', ax).forEach(function (q) { q.className = 'pn-b'; if (/A una ruta/.test(q.textContent)) q.setAttribute('onclick', 'ClientesLog.decide(' + c.id + ',\'pro\')'); z.appendChild(q); });
    }
    U.pastilla(id$('cl4-t')); if (E.ob) E.ob.disconnect(); E.ob = new ResizeObserver(function () { U.pastilla(id$('cl4-t')); medirF(); }); E.ob.observe(id$('cl4-t')); medirF(); cuerpo(0, t); if (como === 'qu') d.scrollTop = y;
    E.pin = 0; ['wheel', 'touchmove', 'keydown'].forEach(function (n) { d.addEventListener(n, function () { E.pin = 0; }, { passive: true }); }); d.addEventListener('pointerdown', function (e) { if (e.target === d) E.pin = 0; });
    d.addEventListener('scroll', function () { if (cel() || E.pin) return; var T = d.getBoundingClientRect().top + 130, q = 'res'; $$('#cl4-cu>[data-g]').forEach(function (g) { if (g.getBoundingClientRect().top <= T) q = g.dataset.g; }); if (d.scrollTop + d.clientHeight >= d.scrollHeight - 4 && d.scrollTop > 40) q = E.gra ? E.t : 'doc'; if (E.gra) return; if (q !== E.t) { E.t = q; U.pastilla(id$('cl4-t'), q); } }, { passive: true });
  }
  function c2EmpN(c) { return C2.clientes.filter(function (y) { return y.empKey === c.empKey; }).length; }
  /* computadora: todo en una página y el selector acompaña; celular: una sección a la vez */
  function cuerpo(dir, t) {
    var z = id$('cl4-cu'), F = viva(); if (!z) return; if (!F) { z.innerHTML = '<div class="es2"><i></i><i></i><i></i></div>'; return; } t = t || original();
    var caja = document.createElement('div'); caja.className = cel() ? 'pg' + (dir ? dir > 0 ? ' der' : ' izq' : '') : 'todo'; var c = c2Cli_(E.ab), pa = document.createElement('div'), pb = document.createElement('div');
    TB.forEach(function (T) { var g = T[0]; if (cel() && g !== E.t) return; var d = document.createElement('div'); d.dataset.g = g; SEC[g].forEach(function (k) { var s = t.querySelector('#c44-' + k); if (s) d.appendChild(s); }); if (g === 'ser') d.insertAdjacentHTML('afterbegin', frec(c)); verdad(d, g, c); if (cel()) caja.appendChild(d); else (g === 'res' || g === 'vida' ? pa : pb).appendChild(d); });
    var alto = z.offsetHeight; if (!cel()) { caja = document.createDocumentFragment(); if (E.gra) { pa.className = 'co1'; pb.className = 'co2'; caja.appendChild(pa); caja.appendChild(pb); } else [pa, pb].forEach(function (p) { while (p.firstChild) caja.appendChild(p.firstChild); }); }
    if (alto) z.style.minHeight = alto + 'px'; z.innerHTML = ''; z.appendChild(caja); C44.modo = 'sede'; var a = C2_ID; C2_ID = E.ab; c44Mapas_(); C2_ID = a; C44.modo = 'lista'; requestAnimationFrame(function () { z.style.minHeight = ''; });
  }
  /* lo de Cobros, igual en toda la ficha */
  function verdad(d, g, c) { var y = cx(c); $$('b,span,small', d).forEach(function (q) { if (q.children.length) return; var w = q.textContent.trim();
    if (g === 'res' && w === 'pagos') { var k = q.parentNode, a = k.firstElementChild, u = k.lastElementChild; if (y.cob === false) { a.textContent = 'Sin dato'; a.style.color = 'var(--g)'; u.textContent = 'Cobros no tiene una cuenta a su nombre'; } else if (y.cob === undefined) return; else if (y.deu) { a.textContent = 'Debe'; a.style.color = '#8a5a00'; u.textContent = plata(y.deu.m) + ' vencidos, ' + alD(); } else u.textContent = 'sin facturas vencidas, ' + alD(); }
    if (g === 'ser' && w === 'Cobros') { var n = q.nextElementSibling; if (n && y.cob !== undefined) n.textContent = y.cob === false ? 'sin cuenta' : y.deu ? 'debe ' + plata(y.deu.m) : 'Al día'; } }); }

  /* ═══ la empresa: su resumen, sus sucursales y sus recibos ═══ */
  function fichaE(como) {
    var a = id$('cl4-f'), S = C2.clientes.filter(function (c) { return c.empKey === E.emp; }); if (!a || !S.length) return; var ant = C44.emp; C44.emp = E.emp; var t = document.createElement('div'); t.innerHTML = c44HtmlEmpresa_(); void ant;
    var T = S.map(function (c) { return { c: c, s: sit(c) }; }).sort(function (p, q) { return ORD[p.s.k] - ORD[q.s.k] || p.c.nombre.localeCompare(q.c.nombre); }), dec = T.filter(function (q) { return q.s.k === 'dec'; }), atr = T.filter(function (q) { return q.s.k === 'atr'; }), at = dec.concat(atr), sub = t.querySelector('.c44-sub'), F = C44.empF && C44.empF.empresa && C44.empF.empresa.clave === E.emp ? C44.empF.empresa : null, por = {}; if (F) F.sedes.forEach(function (s) { por[s.id] = s; });
    var K = $$('.ce44-resumen .c44-k>div', t); if (K[1]) { K[1].className = ''; K[1].children[0].textContent = at.length; K[1].children[2].textContent = at.length ? at.map(function (q) { return c44Nom_(q.c); }).join(', ') : 'ninguna'; }
    a.innerHTML = '<div class="' + (como || '') + '"><header><div><small class="mg0">Empresa</small><h2>' + esc(S[0].empresa) + '</h2><p>' + (sub && /RUC/.test(sub.textContent) ? 'RUC ' + esc(S.map(function (c) { return c.ruc; }).filter(Boolean)[0] || '') + ' · ' : '') + S.map(zo).filter(function (z, i, L) { return z && L.indexOf(z) === i; }).join(', ') + '</p></div>' + navF(0, 0) + '</header>' +
      '<div class="si k-' + (dec.length ? 'dec' : atr.length ? 'atr' : 'dia') + '"><div><h3>' + (dec.length ? nn(dec.length, 'sucursal por decidir', 'sucursales por decidir') : atr.length ? nn(atr.length, 'sucursal atrasada', 'sucursales atrasadas') : 'Todas al día') + '</h3><p>' + (dec.length ? dec.map(function (q) { return esc(c44Nom_(q.c)); }).join(', ') : 'Sus ' + S.length + ' sucursales se atienden por separado.') + '</p></div>' + (dec.length ? bot('pn-b pri', 'ClientesLog.decide([' + dec.map(function (q) { return q.c.id; }) + '])', dec.length > 1 ? 'Decidir juntas' : 'Decidir') : '') + '</div>' +
      '<div class="kk"></div><div class="ax">' + bot('pn-b', 'ClientesLog.decide([' + S.filter(function (c) { return sit(c).k !== 'baja'; }).map(function (c) { return c.id; }) + '],\'pro\')', ic('cal') + 'Varias sedes a una ruta') + bot('pn-b', 'c44RenEmp_()', ic('edit') + 'Cambiar el nombre') + bot('pn-b', 'c44SumarSede_()', ic('uni') + 'Unir otra sede') + '<button type="button" class="pn-b" data-ce44-descarga aria-haspopup="dialog">' + ic('baja') + 'Recibos de la empresa</button></div>' +
      '<div class="tw"><table><thead><tr><th>Sucursal</th><th>Situación</th><th>Frecuencia</th><th>Última</th><th>Próxima</th><th class="r">Kg por visita</th><th class="r">Kg este mes</th></tr></thead><tbody>' + T.map(function (q) { var c = q.c, s = q.s, x = cx(c), e = por[c.id], u = ulti(x), px = s.k === 'prog' ? c.programado.fecha : s.k === 'pausa' && x.pausa ? x.pausa.h : s.av ? '' : s.px || '';
        return '<tr class="k-' + s.k + '" onclick="ClientesLog.abre(' + c.id + ')"><td><button type="button" class="no"><b>' + esc(c44Nom_(c)) + '</b><small>' + zo(c) + '</small></button></td><td data-t="Situación"><span class="es"><b>' + s.t + '</b><small>' + esc(s.s) + '</small></span></td><td data-t="Frecuencia">' + fr(c) + '</td><td data-t="Última">' + (u ? co(u) : '—') + '</td><td data-t="Próxima">' + (px ? co(px) : '—') + '</td><td class="r" data-t="Kg por visita">' + (c.kgVisita ? nIni_(c.kgVisita, 1) : '—') + '</td><td class="r" data-t="Kg este mes">' + (e ? nIni_(e.kgMes, 1) + (e.planKg ? '<small' + (e.kgMes > e.planKg ? ' class="ro"' : '') + '>de ' + nIni_(e.planKg, 0) + '</small>' : '') : '…') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    var k = t.querySelector('.ce44-resumen .c44-k'); if (k) a.querySelector('.kk').appendChild(k);
  }
  /* ¿la frecuencia pactada es la que de verdad se cumple? */
  function frec(c) { var x = cx(c), v = x.v; if (x.esp || v.length < 3) return ''; var g = []; for (var i = Math.max(1, v.length - 8); i < v.length; i++) g.push(dd(v[i - 1], v[i])); g.sort(function (a, b) { return a - b; }); var m = g[g.length >> 1], mal = !!x.gap; return '<section class="fc' + (mal ? ' mal' : '') + '"><div><small>Pactado</small><b>' + fr(c) + '</b></div><div><small>Lo que se cumple</small><b>' + (x.dias < 7 ? nn(Math.round(5 / Math.max(1, m)) || 1, 'visita', 'visitas') + ' por semana' : 'cada ' + m + ' días') + '</b></div>' + (mal && C2.puede.decide ? bot('pn-b chico', 'ClientesLog.completa(' + c.id + ',\'fre\')', 'Revisar') : '<span>' + (mal ? '' : ic('ok') + 'Coinciden') + '</span>') + '</section>'; }
  function traeF(id) { google.script.run.withSuccessHandler(function (r) { if (E.ab !== Number(id)) return; if (!r || !r.ok) return avisa((r && r.error) || 'No se pudo abrir la ficha'); C2_FI = r; refresca(); }).withFailureHandler(function () { avisa('Sin señal: no se pudo abrir la ficha'); }).api_fichaCliente(PIN, id); }

  /* ═══ decidir: programar, pausar, saltar, suspender o dar de baja ═══ */
  var D = null, OPS = [['pro', 'Programar', 'cal'], ['pau', 'Pausar', 'pau'], ['sal', 'Saltar esta vez', 'sal'], ['mor', 'Falta de pago', 'pes'], ['baj', 'Dar de baja', 'baj']];
  var MOT = ['Vacaciones', 'Cierre temporal', 'Lo pidió el cliente', 'Remodelación'];
  function cada(c) { return D && sinFr(c) ? C44_DIAS$[D.fq] || 0 : cx(c).dias; }
  function sigPausa(c, f) { var x = cx(c); if (!f) return ''; if (x.rec) { var D2 = x.rec.split(',').map(Number); while (D2.indexOf(new Date(ms(f)).getUTCDay()) < 0) f = mas(f, 1); return f; } var n = cada(c), p = n && ulti(x) ? mas(ulti(x), Math.round(n)) : ''; return habil(p > f ? p : f); }
  function sigSalto(c) { var x = cx(c), h = hoy(); if (x.rec) return sigPausa(c, mas(h, 1)); return habil(mas(h, Math.round(cada(c)) || 30)); }
  function abreD(ids, op, seq) {
    ids = ids.filter(function (i) { return c2Cli_(i); }); if (!ids.length || !C2.puede.decide) return;
    var c = c2Cli_(ids[0]), s = sit(c), nr = s.av ? [] : pend(cx(c)), m = nr.length ? nr[nr.length - 1][1] : '';
    var act = !!s.av || s.k === 'pausa' || s.k === 'mora' || s.k === 'baja';
    D = { ids: ids, op: op || (act ? 'rea' : s.k === 'dec' ? (m === 'No tenían desecho' ? 'sal' : m === 'No autorizaron el retiro' && cx(c).deu && !viejaD() ? 'mor' : s.n >= 3 ? 'pau' : 'pro') : 'pro'), act: act, m: m === 'Estaba cerrado' ? 'Cierre temporal' : MOT[0], n: 14, f: '', r: '', fq: 'MENSUAL', seq: seq, sug: !op && s.k === 'dec' };
    var R0 = dias(), r0 = R0.filter(function (q) { return q.r && q.f > hoy(); })[0] || R0[0]; D.f = r0.f; D.k = r0.k; D.co = (C2.operadores || [])[0] || ''; D.ve = (C2.vehiculos || [])[0] || ''; velo(); D.nueva = 1; pintaD();
  }
  function velo() { var v = id$('cl4-d'); if (v) return v; quitaT(); v = document.createElement('div'); v.id = 'cl4-d'; v.innerHTML = '<div class="pn" role="dialog" aria-modal="true" tabindex="-1"></div>'; v.addEventListener('pointerdown', function (e) { if (e.target === v) cierraD(); }); document.body.appendChild(v); void v.offsetWidth; v.classList.add('ya'); v.firstChild.focus({ preventScroll: true }); return v; }
  function cierraD() { var v = id$('cl4-d'); if (!v) return; D = null; v.id = 'cl4-dx'; v.classList.remove('ya'); setTimeout(function () { v.remove(); }, sinMov() ? 0 : 280); }
  function dias() { var L = [], h = hoy(), f = h, R = C2.rutas || [], z = {}; while (L.length < 14) { var r = R.filter(function (q) { return q.fecha === f; }); if (r.length) r.forEach(function (q) { L.push({ f: f, r: q, k: q.rutaId }); }); else if (f > h && new Date(ms(f)).getUTCDay()) L.push({ f: f, k: f }); z[f] = 1; f = mas(f, 1); } R.forEach(function (q) { if (!z[q.fecha] && q.fecha > h) L.push({ f: q.fecha, r: q, k: q.rutaId }); }); return L; }
  function elegido() { var L = dias(), q = L.filter(function (y) { return y.k === D.k; })[0]; if (q) return q; var r = (C2.rutas || []).filter(function (y) { return y.fecha === D.f; })[0]; return { f: D.f, r: r, otro: 1 }; }
  function facts() {
    if (D.ids.length > 1) { var L = D.ids.map(c2Cli_); return L.map(function (c) { return esc(c.nombre); }).join(', '); }
    var c = c2Cli_(D.ids[0]), x = cx(c), s = sit(c), nr = s.av ? [] : pend(x);
    if (s.sc) return esc(c.servicio.txt || 'No contesta') + ' · ' + s.s + '.';
    return s.k === 'dec' && nr.length ? (nr.length > 1 ? 'El camión fue ' + nr.length + ' veces desde el ' + co(nr[0][0]) + '. La última vez, ' : 'El camión fue el ' + co(nr[0][0]) + ': ') + moti(nr[nr.length - 1][1]) + '. ' + (ulti(x) ? 'Última visita: ' + co(ulti(x)) + '.' : 'Todavía sin visitas.') : s.t + (s.s ? ' · ' + esc(s.s) : '');
  }
  function pieRuta() {
    var q = elegido(), h = hoy(), op = function (L, v) { return (L || []).map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); };
    return (D.k === 'otro' ? '<div class="cm un"><label>Día<input type="date" min="' + h + '" value="' + D.f + '" onchange="ClientesLog.dia(this.value,\'otro\')"></label></div>' : '') + (!q.f ? sigue('Elige el día.') : q.r ? sigue('Va en la ruta de ' + esc(q.r.conductor) + ' del <b>' + la(q.f) + '</b>, en el ' + esc(q.r.vehiculo) + '. Lleva ' + nn(q.r.paradas, 'parada', 'paradas') + (q.r.caben ? ' y caben ' + q.r.caben + ' más' : '') + '. Queda al final; el orden se ajusta en Planificar.') :
      '<div class="cm"><label>Conductor<select onchange="ClientesLog.quien(\'co\',this.value)">' + op(C2.operadores, D.co) + '</select></label><label>Camión<select onchange="ClientesLog.quien(\'ve\',this.value)">' + op(C2.vehiculos, D.ve) + '</select></label></div>' + sigue('El <b>' + la(q.f) + '</b> no hay ruta todavía: se crea un borrador en Planificar.'));
  }
  function sigue(t) { return '<p class="re">' + t + '</p>'; }
  function cuerpoD() { return pideFr() + cuerpo1() + rutaSale(); }
  /* quien quedó sin frecuencia necesita una para volver */
  function pideFr() { if (['rea', 'pro', 'sal', 'pau'].indexOf(D.op) < 0 || !D.ids.some(function (i) { return sinFr(c2Cli_(i)); })) return ''; return '<h4>¿Cada cuánto se le recoge?</h4><div class="cm un"><label>Frecuencia<select onchange="ClientesLog.quien(\'fq\',this.value)">' + FRS.map(function (f) { return '<option value="' + f + '"' + (f === D.fq ? ' selected' : '') + '>' + fr({ frecuencia: f }) + '</option>'; }).join('') + '</select></label></div>'; }
  /* si ya estaba en una ruta, se dice qué pasa con ella */
  function rutaSale() { if (D.op === 'rea') return ''; var R = D.ids.map(c2Cli_).filter(function (c) { return c.programado && c.programado.fecha >= hoy() && (D.op !== 'pro' || !cx(c).rec && c.programado.fecha !== D.f); }); if (!R.length) return ''; var p = R[0].programado; return sigue(R.length > 1 ? R.length + ' ya estaban en una ruta: ' + (D.op === 'pro' ? 'se cambian de día.' : 'también salen de ella.') : D.op === 'pro' ? 'Estaba para el ' + la(p.fecha) + ': se cambia de día.' : 'También sale de la ruta del ' + la(p.fecha) + ', de ' + esc(p.conductor) + '.'); }
  function cuerpo1() {
    var c = c2Cli_(D.ids[0]), x = cx(c), v = D.ids.length > 1, h = hoy();
    if (D.op === 'rea') return '<h4>Vuelve al servicio</h4>' + sigue(x.esp || !ulti(x) ? (v ? 'Vuelven' : 'Vuelve') + ' al servicio. Falta ponerle fecha a su visita: prográmala después.' : (v ? 'Vuelven' : 'Vuelve') + ' a Planificar desde hoy. ' + (v ? 'Cada uno toma su próxima fecha; la de ' + esc(c.nombre) + ' es el' : 'Próxima visita:') + ' <b>' + la(sigPausa(c, mas(h, 1))) + '</b>.' + (x.sit === 'mora' && x.deu ? ' En Cobros todavía debe ' + plata(x.deu.m) + ' (' + alD() + ').' : ''));
    if (D.op === 'pro') return '<h4>¿Qué día se va?</h4><div class="cdi">' + dias().map(function (q) { return '<button type="button" data-k="' + esc(q.k) + '" aria-pressed="' + (q.k === D.k) + '" onclick="ClientesLog.dia(\'' + q.f + '\',\'' + esc(q.k) + '\')"><small>' + (q.f === h ? 'hoy' : DS[new Date(ms(q.f)).getUTCDay()]) + '</small><b>' + Number(q.f.slice(8)) + '</b><small>' + (q.r ? esc(q.r.conductor.split(' ')[0]) : 'sin ruta') + '</small></button>'; }).join('') + '<button type="button" data-k="otro" aria-pressed="' + (D.k === 'otro') + '" onclick="ClientesLog.dia(\'\',\'otro\')"><small>otro</small><b>' + ic('cal', 19) + '</b><small>día</small></button></div><div class="cy">' + pieRuta() + '</div>';
    if (D.op === 'pau') { var f = D.n ? mas(h, D.n) : ''; return '<h4>¿Por qué se pausa?</h4><div class="mo">' + MOT.map(function (m) { return '<button type="button" aria-pressed="' + (m === D.m) + '" onclick="ClientesLog.motivo(this)">' + m + '</button>'; }).join('') + '</div><h4>¿Cuándo vuelve?</h4><div class="vu' + (D.n ? '' : ' sf') + '"><div class="pi" id="cl4-pi" role="slider" tabindex="0" aria-label="Fecha de regreso" aria-valuemin="1" aria-valuemax="91" aria-valuenow="' + D.n + '" style="--v:' + (D.n || 91) / 91 * 100 + '%"><u></u>' + marcas() + '<span><b></b></span></div></div><div class="cra">' + [[7, '1 semana'], [14, '2 semanas'], [30, '1 mes'], [0, 'No sé cuándo']].map(function (q) { return '<button type="button" data-n="' + q[0] + '" aria-pressed="' + (q[0] === D.n) + '" onclick="ClientesLog.tanto(' + q[0] + ')">' + q[1] + '</button>'; }).join('') + '</div><p class="re" id="cl4-re"></p>'; }
    if (D.op === 'sal') return '<h4>Esta visita no cuenta</h4>' + sigue('Para cuando no hacía falta ir o no había desecho. ' + (v ? 'Dejan' : 'Deja') + ' de salir pendiente' + (v ? 's' : '') + ' y ' + (v ? 'cada uno pasa a la fecha que le sigue' : 'su próxima visita queda para el <b>' + la(sigSalto(c)) + '</b>') + '. ' + (v ? 'Siguen' : 'Sigue') + ' en servicio con la misma frecuencia.');
    if (D.op === 'mor') return '<h4>' + (v ? 'Suspender a ' + D.ids.length + ' clientes por falta de pago' : x.cob === undefined ? 'Consultando Cobros…' : !x.cob ? 'Cobros no tiene una cuenta a su nombre' : x.deu ? 'Debe ' + plata(x.deu.m) : 'Cobros no le registra deuda vencida') + '</h4>' + sigue((DE && DE.al ? viejaD() ? 'Cobros solo tiene datos hasta el <b>' + co(DE.al) + '</b>: confirma si ya pagó antes de suspender. ' : 'Datos de Cobros al ' + co(DE.al) + '. ' : '') + (v || x.cob === undefined ? '' : !x.cob ? 'No se sabe si debe. ' : x.deu ? 'Vencido hace ' + nn(x.deu.d, 'día', 'días') + '. ' : 'Revísalo con Cobros antes de suspender. ') + (v ? 'Quedan suspendidos' : 'Queda suspendido') + ' hasta que alguien lo reactive. Cuando Cobros registre el pago, sale en «Por decidir» para volver a atenderlo.');
    return '<h4>¿Por qué se va?</h4><div class="mo">' + ['Cerró el local', 'Cambió de proveedor', 'No renovó'].map(function (m, i) { return '<button type="button" aria-pressed="' + (D.r ? m === D.r : !i) + '" onclick="ClientesLog.motivo(this,1)">' + m + '</button>'; }).join('') + '</div>' + sigue((v ? 'Salen' : 'Sale') + ' de la lista y de Planificar. Sus recibos, actas y facturas se conservan.');
  }
  function marcas() { var o = '', h = hoy(); for (var i = 1; i <= 91; i++) { var f = mas(h, i); if (f.slice(8) === '01') o += '<em style="left:' + i / 91 * 100 + '%">' + MES[+f.slice(5, 7) - 1] + '</em>'; } return o; }
  function boton() { var v = D.ids.length; return { rea: 'Reactivar', pro: 'Programar para el ' + co(D.f), pau: D.n ? 'Pausar hasta el ' + co(mas(hoy(), D.n)) : 'Pausar sin fecha', sal: 'Saltar esta visita', mor: 'Suspender por falta de pago', baj: 'Dar de baja' }[D.op] + (v > 1 ? ' · ' + v : ''); }
  function pintaD() {
    var v = velo(), z = v.firstChild, c = c2Cli_(D.ids[0]), ops = (D.act ? [['rea', 'Reactivar', 'vol']] : []).concat(OPS.filter(function (o) { return D.act ? o[0] === 'pau' || o[0] === 'mor' || o[0] === 'baj' : !(o[0] === 'sal' && (!ulti(cx(c)) || cx(c).esp)); })).filter(function (o) { return !(D.act && (cx(c).sit === 'mora' && o[0] === 'mor' || cx(c).sit && cx(c).sit !== 'mora' && o[0] === 'baj')); });
    if (D.nueva) { D.nueva = 0; z.innerHTML = '<header><div>' + (D.seq ? '<small class="pr2">' + D.seq.i + ' de ' + D.seq.t + '</small>' : '') + '<h2>' + (D.ids.length > 1 ? (c2Cli_(D.ids[0]).empKey === c2Cli_(D.ids[1]).empKey ? esc(c.empresa) : nn(D.ids.length, 'cliente', 'clientes')) : esc(c.nombre)) + '</h2><p>' + facts() + '</p></div>' + bot('pn-ic', 'ClientesLog.cierraD()', ic('x', 18), ' aria-label="Cerrar"') + '</header><div class="op" role="group" aria-label="Qué se hace">' + ops.map(function (o) { return '<button type="button" data-v="' + o[0] + '" onclick="ClientesLog.op(\'' + o[0] + '\')">' + ic(o[2], 20) + '<span>' + o[1] + '</span></button>'; }).join('') + '</div><div class="cd"></div><footer>' + (D.seq ? bot('pn-b', 'ClientesLog.luego()', 'Ahora no') : bot('pn-b', 'ClientesLog.cierraD()', 'Cancelar')) + bot('pn-b pri', 'ClientesLog.hecho()', '', ' id="cl4-ok"') + '</footer>'; z.classList.remove('en'); void z.offsetWidth; z.classList.add('en'); }
    $$('.op button', z).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === D.op)); });
    var cd = z.querySelector('.cd'), a = cd.offsetHeight; cd.innerHTML = '<div>' + cuerpoD() + '</div>'; var b = cd.firstChild.offsetHeight; if (a && !sinMov()) { cd.style.height = a + 'px'; void cd.offsetWidth; cd.style.height = b + 'px'; clearTimeout(E.cd); E.cd = setTimeout(function () { cd.style.height = ''; }, 340); }
    id$('cl4-ok').textContent = boton(); if (D.op === 'pau') { vuelve(); tira(); } var on = z.querySelector('.cdi [aria-pressed=true]'); if (on) on.parentNode.scrollLeft = Math.max(0, on.offsetLeft - 40);
  }
  function vuelve() {
    var p = id$('cl4-pi'), c = c2Cli_(D.ids[0]), f = D.n ? mas(hoy(), D.n) : '', s = sigPausa(c, f), n = D.n || 91; p.style.setProperty('--v', n / 91 * 100 + '%'); p.setAttribute('aria-valuenow', D.n); p.setAttribute('aria-valuetext', f ? la(f) : 'sin fecha'); p.parentNode.classList.toggle('sf', !D.n); p.querySelector('span b').textContent = f ? la(f) : 'sin fecha'; p.style.setProperty('--t', Math.max(10, Math.min(90, n / 91 * 100)));
    id$('cl4-re').innerHTML = f ? 'Hasta ese día no sale atrasado ni en Planificar. ' + (D.ids.length > 1 ? 'Después cada uno sigue con su frecuencia.' : 'Su próxima visita queda para el <b>' + la(s) + '</b>.') : 'No sale atrasado ni en Planificar. Cada 15 días te preguntamos si ya volvió.';
    $$('#cl4-d .cra button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.n === D.n)); }); id$('cl4-ok').textContent = boton();
  }
  function tira() {
    var p = id$('cl4-pi'), va = 0; function pon(e) { var b = p.getBoundingClientRect(); D.n = Math.max(1, Math.min(91, Math.round((e.clientX - b.left) / b.width * 91))); vuelve(); }
    p.onpointerdown = function (e) { va = 1; p.classList.add('ar'); p.setPointerCapture(e.pointerId); pon(e); }; p.onpointermove = function (e) { if (va) pon(e); }; p.onpointerup = p.onpointercancel = function () { va = 0; p.classList.remove('ar'); };
    p.onkeydown = function (e) { var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]; if (!k) return; e.preventDefault(); D.n = Math.max(1, Math.min(91, (D.n || 14) + k)); vuelve(); };
  }
  var COLA = [], FILA = Promise.resolve();
  function foto(ids) { return ids.map(function (i) { var c = c2Cli_(i); return [i, JSON.stringify(cx(c)), JSON.stringify([c.programado || null, c.frecuencia])]; }); }
  function vuelveA(L) { L.forEach(function (q) { var c = c2Cli_(q[0]); if (!c) return; var z = JSON.parse(q[2]); X[q[0]] = JSON.parse(q[1]); c.programado = z[0]; c.frecuencia = z[1]; }); ponDeuda(); E.toca = 1; }
  function atras() { var q = COLA[COLA.length - 1]; if (!q || q.e) return quitaT(); clearTimeout(q.t); COLA.pop(); vuelveA(q.an); if (q.rt) q.rt.paradas -= q.ids.length; quitaT(); trasCambio(q.ids); }
  function manda() {
    COLA.forEach(function (q) { if (q.e) return; q.e = 1; clearTimeout(q.t); var b = document.querySelector('.cl4-to button'); if (b) b.remove();
      FILA = FILA.then(function () { return PUENTE.guardar('api_clienteSituacion', PIN, q.ids, q.a, q.d); }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'el servidor no lo aceptó'); q.e = 2; if (r.avisos && r.avisos.length) avisa(r.avisos.join('. ') + '.', 0, 1); },
        function (e) { throw new Error((e && e.message) || 'sin conexión'); }).catch(function (e) { q.e = 3; COLA = COLA.filter(function (y) { return y !== q; }); if (c2Cli_(q.ids[0])) { vuelveA(q.an); COLA.forEach(function (y) { pon(y); }); if (id$('cl4')) trasCambio(q.ids); } avisa('No se guardó: ' + String(e.message).replace(/\.$/, '') + '. Quedó como estaba.', 0, 1); }).then(recarga); });
  }
  /* lo guardado sigue a la vista hasta que el servidor lo devuelve ya puesto */
  function recarga() {
    if (COLA.some(function (q) { return q.e === 1; })) return; var van = COLA.filter(function (q) { return q.e === 2; });
    return PUENTE.llamar('api_clientesLogistica', PIN).then(function (r) { if (!r || !r.ok) throw 0; COLA = COLA.filter(function (q) { return van.indexOf(q) < 0; }); E.toca = 1; C2 = r; if (id$('cl4')) pinta(); if (E.ab) traeF(E.ab); }).catch(function () { /* se queda lo que se ve; la próxima lectura lo confirma */ });
  }
  function encola(q) { manda(); q.an = foto(q.ids); q.t = setTimeout(manda, 8000); COLA.push(q); pon(q); }
  function quitaT() { var t = document.querySelector('.cl4-to'); if (t) t.remove(); }
  function avisa(t, des, mal) { quitaT(); var e = document.createElement('div'); e.className = 'cl4-to pn'; e.setAttribute('role', 'status'); e.innerHTML = '<span>' + (mal ? '' : ic('ok')) + esc(t) + '</span>' + (des ? bot('', 'ClientesLog.atras()', 'Deshacer') : ''); document.body.appendChild(e); clearTimeout(E.to); E.to = setTimeout(quitaT, mal ? 12000 : 7600); }
  function trasCambio(ids) { relista(1); ids.forEach(function (i) { $$('#cl4-fs .fi[data-id="' + i + '"]').forEach(function (f) { f.classList.add('ne'); }); }); if (E.ab && ids.indexOf(E.ab) >= 0) ficha('qu'); else if (E.emp && !E.ab) fichaE('qu'); }
  /* cómo se ve ya lo decidido, antes de que el servidor lo confirme */
  function pon(q) {
    var o = q.o, h = q.h; q.ids.forEach(function (i) { var c = c2Cli_(i); if (!c) return; var x = cx(c), nx, px, vuelve = o.op === 'pro' || o.op === 'rea' || o.op === 'sal' || o.op === 'pau' && o.n;
      x.nr.forEach(function (y) { y[2] = 0; }); x.av = null; x.hab = true; x.pausa = null; x.sit = ''; if (vuelve && sinFr(c)) { c.frecuencia = o.fq; x.dias = C44_DIAS$[o.fq] || x.dias; } nx = sigSalto(c); px = sigPausa(c, mas(h, 1));
      if (o.op === 'pro') { c.programado = { fecha: o.f, conductor: o.con, rutaId: o.rid, txt: '', borrador: !o.rid }; x.era = ''; if (x.esp) x.hecho = false; if (x.esp || !ulti(x)) x.px = o.f; }
      if (o.op === 'pau') { x.pausa = { h: o.n ? mas(h, o.n) : '', m: o.m, de: h }; c.programado = null; }
      if (o.op === 'sal') { x.px = nx; c.programado = null; }
      if (o.op === 'rea' && !x.esp && ulti(x)) x.px = px;
      if (o.op === 'mor') { x.sit = 'mora'; x.fb = h; c.programado = null; }
      if (o.op === 'baj') { x.sit = 'retiro'; x.mot = o.r; x.fb = h; c.programado = null; } });
  }
  var C44_DIAS$ = { DIARIA: 1, SEMANAL: 7, '2X SEMANA': 3, QUINCENAL: 15, MENSUAL: 30, BIMESTRAL: 60, TRIMESTRAL: 90, SEMESTRAL: 180, ANUAL: 365 };
  function hecho() {
    var o = D, ids = D.ids, h = hoy(), y = o.op === 'pro' ? elegido() : {}, rt = y.r; if (o.op === 'pro' && !o.f) return; o.r = o.r || 'Cerró el local';
    if (o.op === 'pro' && !rt && (!o.co || !o.ve)) return avisa('Elige conductor y camión', 0, 1);
    var fq = ids.some(function (i) { return sinFr(c2Cli_(i)); }) ? { frecuencia: o.fq } : {}, d = { pro: rt ? { fecha: o.f, rutaId: rt.rutaId } : { fecha: o.f, conductor: o.co, vehiculo: o.ve }, pau: { motivo: o.m, vuelve: o.n ? mas(h, o.n) : '' }, sal: {}, rea: {}, mor: { motivo: 'Falta de pago' }, baj: { motivo: o.r, cierre: o.r === 'Cerró el local' } }[o.op];
    if (rt) rt.paradas += ids.length;
    encola({ ids: ids, h: h, a: { pro: 'programar', pau: 'pausar', sal: 'saltar', rea: 'reactivar', mor: 'mora', baj: 'baja' }[o.op], d: Object.assign(d, fq), rt: rt, o: { op: o.op, f: o.f, n: o.n, m: o.m, r: o.r, fq: o.fq, con: rt ? rt.conductor : o.co, rid: rt ? rt.rutaId : '' } });
    var q = ids.length > 1 ? nn(ids.length, 'cliente', 'clientes') : c2Cli_(ids[0]).nombre, t = { pro: 'programado para el ' + co(o.f), pau: o.n ? 'en pausa hasta el ' + co(mas(h, o.n)) : 'en pausa sin fecha', sal: 'saltada esta visita', mor: 'suspendido por falta de pago', baj: 'de baja', rea: 'de vuelta en servicio' }[o.op]; if (ids.length > 1) t = t.replace('programado', 'programados').replace('suspendido', 'suspendidos'); C2_SEL = {};
    trasCambio(ids); avisa(q + ': ' + t, 1); if (o.seq) sigueSeq(o.seq); else cierraD();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) manda(); }); addEventListener('pagehide', manda);
  function porDecidir() { var vis = {}, L = []; lista().forEach(function (q) { if (q.s.k !== 'dec' || vis[q.c.id]) return; var g = C2.clientes.filter(function (y) { return c2EmpN(q.c) > 1 && y.empKey === q.c.empKey && sit(y).k === 'dec' && sit(y).t === q.s.t; }); if (g.length < 2) g = [q.c]; g.forEach(function (y) { vis[y.id] = 1; }); L.push(g.map(function (y) { return y.id; })); }); return L; }
  function sigueSeq(s) { s.i++; if (s.i > s.t) { cierraD(); return; } abreD(s.L[s.i - 1], '', s); }

  /* ═══ completar datos, uno por uno ═══ */
  var K = null;
  function completa(id, t) { var L = faltas(); if (id) L = L.filter(function (f) { return f.c && f.c.id === id && (!t || f.t === t); }); if (!L.length) return; K = { L: L, i: 0, n: 0 }; velo(); pintaK(); }
  function opc(L) { return '<div class="el">' + L.map(function (o, i) { return '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + !i + '" onclick="ClientesLog.elige(this)"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>'; }).join('') + '</div>'; }
  function pintaK() {
    var z = velo().firstChild, f = K.L[K.i]; if (!f) { cierraD(); if (K.n) avisa(nn(K.n, 'dato revisado', 'datos revisados')); K = null; return; } var c = f.c, x = c ? cx(c) : {}, b = '', ok = 'Guardar', ti = c ? esc(c.nombre) : '', su = c ? fr(c) + ' · ' + zo(c) : '';
    if (f.t === 'con') b = '<h4>¿Con quién se habla en el local?</h4><div class="cm"><label>Nombre<input id="cl4-c1" autocomplete="off" placeholder="Nombre y cargo"></label><label>Teléfono<input id="cl4-c2" inputmode="tel" value="' + esc(c.telefono || '') + '"></label></div>';
    if (f.t === 'pin') { b = '<h4>¿Dónde queda la entrada?</h4><p class="re">' + esc(c.direccion || 'Sin dirección escrita') + '. Toca el mapa para poner el punto, o pega un enlace de Google Maps.</p><div class="cm un"><label>Enlace o coordenadas<input id="cl4-c3" autocomplete="off" placeholder="8.97, -79.52" oninput="ClientesLog.enlace(this.value)"></label></div><div class="ma" id="cl4-ma"></div>'; ok = 'Guardar el punto'; }
    if (f.t === 'fre') b = '<h4>Se pactó ' + fr(c).toLowerCase() + ', pero se recoge cada ' + x.gap.cada + ' días</h4><div class="mu">' + ritmo({ v: x.v, nr: [] }, null, 1) + '</div>' + opc([[x.gap.sug, 'Cambiar a ' + fr({ frecuencia: x.gap.sug }).toLowerCase(), 'Es lo que se cumple en sus últimas visitas'], ['', 'Dejar ' + fr(c).toLowerCase(), 'Lo pactado está bien; ajustar las visitas']]);
    if (f.t === 'cob') { b = '<h4>¿Cuál es su cuenta en Cobros?</h4><p class="re">Con la cuenta conectada se ve aquí si debe, y al pagar sale en «Por decidir».</p>' + opc(x.cand.map(function (o) { return [o.k, o.n, (o.r && o.r !== o.n ? o.r + ' · ' : '') + (o.v > 0 ? 'vencido ' + plata(o.v) : 'sin facturas vencidas')]; })); ok = 'Conectar'; }
    if (f.t === 'nom') { b = '<h4>Hay ' + nn(f.p.recibos, 'recibo', 'recibos') + ' a nombre de «' + esc(f.p.nombre) + '»</h4><p class="re">¿Es este mismo cliente? Al unirlos, esas visitas cuentan para su última recolección y su próxima fecha' + (f.p.ultima ? '. El último es del ' + co(f.p.ultima) : '') + '.</p>'; ok = 'Sí, unirlos'; }
    if (f.t === 'fec') { b = '<h4>No se puede calcular su próxima visita</h4><p class="re">Su frecuencia dice «' + esc(c.frecuencia || 'nada') + '». ¿Cada cuánto se le recoge?</p><div class="cm un"><label>Frecuencia<select id="cl4-c4">' + FRS.map(function (q) { return '<option value="' + q + '"' + (q === 'MENSUAL' ? ' selected' : '') + '>' + fr({ frecuencia: q }) + '</option>'; }).join('') + '</select></label></div>'; }
    if (f.t === 'hue') { ti = '«' + esc(f.h.nombre) + '»'; su = 'Recibos sin cliente'; b = '<h4>¿De qué cliente ' + (f.h.recibos === 1 ? 'es este recibo' : 'son estos ' + f.h.recibos + ' recibos') + '?</h4><p class="re">El último es del ' + co(f.h.ultima) + '. Mientras no se sepa, esas visitas no cuentan para nadie.</p><div class="cm un"><label>Cliente<select id="cl4-c5" onchange="document.getElementById(\'cl4-ok\').disabled=!this.value"><option value="">Elegir…</option>' + C2.clientes.slice().sort(function (p, q) { return p.nombre.localeCompare(q.nombre); }).map(function (q) { return '<option value="' + q.id + '">' + esc(q.nombre) + '</option>'; }).join('') + '</select></label></div>'; ok = 'Unir'; }
    if (f.t === 'par') { var A = C2.clientes.filter(function (q) { return q.empKey === f.p.a || q.empKey === f.p.b; }); ti = 'Dos empresas parecidas'; su = nn(A.length, 'sede', 'sedes') + ' en total'; b = '<h4>¿Son la misma? ¿Con qué nombre quedan?</h4>' + opc([[f.p.an, f.p.an, C2.clientes.filter(function (q) { return q.empKey === f.p.a; }).map(function (q) { return q.nombre; }).join(', ')], [f.p.bn, f.p.bn, C2.clientes.filter(function (q) { return q.empKey === f.p.b; }).map(function (q) { return q.nombre; }).join(', ')]]); ok = 'Unirlas'; }
    z.innerHTML = '<header><div>' + (K.L.length > 1 ? '<small class="pr2">' + (K.i + 1) + ' de ' + K.L.length + '</small>' : '') + '<h2>' + ti + '</h2><p>' + su + '</p></div>' + bot('pn-ic', 'ClientesLog.cierraD()', ic('x', 18), ' aria-label="Cerrar"') + '</header><div class="cd"><div>' + b + '</div></div><footer>' + bot('pn-b', 'ClientesLog.kLuego()', 'Ahora no') + bot('pn-b pri', 'ClientesLog.kOk()', ok, ' id="cl4-ok"') + '</footer>'; z.classList.remove('en'); void z.offsetWidth; z.classList.add('en');
    if (f.t === 'hue') id$('cl4-ok').disabled = true;
    if (f.t === 'pin') { K.ll = null; id$('cl4-ok').disabled = true; var P = C2.clientes.filter(function (q) { return q.lat && q.zona === c.zona; }), ce = P.length ? [P.reduce(function (n, q) { return n + q.lat; }, 0) / P.length, P.reduce(function (n, q) { return n + q.lng; }, 0) / P.length] : [8.99, -79.52]; if (typeof L !== 'undefined') { var m = m36Mapa_('cl4-ma', { zoomControl: true, attributionControl: false }); m.setView(ce, 13); K.m = m; m.on('click', function (e) { punto([e.latlng.lat, e.latlng.lng]); }); setTimeout(function () { m.invalidateSize(); }, 320); } }
    if (f.t === 'fre') { var mu = z.querySelector('.mu'), w = mu.clientWidth, an = Math.max(120, Math.min(395, x.gap.cada * 7)); mu.style.setProperty('--p', (w / (an + 8)).toFixed(4)); mu.style.setProperty('--x', (w * an / (an + 8)).toFixed(1) + 'px'); }
    if (f.t === 'con') setTimeout(function () { var i = id$('cl4-c1'); if (i && innerWidth > 700) i.focus(); }, 300);
  }
  function punto(ll, ve) { K.ll = ll; if (K.pu && K.pu._map === K.m) K.pu.setLatLng(ll); else K.pu = L.circleMarker(ll, { radius: 10, color: '#fff', weight: 3, fillColor: '#2f9e44', fillOpacity: 1 }).addTo(K.m); if (ve) K.m.setView(ll, 16); id$('cl4-ok').disabled = false; }
  function kOk() {
    var f = K.L[K.i], c = f.c, x = c && cx(c), a, el = document.querySelector('#cl4-d .el [aria-pressed=true]'), ed = function (d) { var q = typeof cli === 'function' && cli(c.id), an = {}; Object.keys(d).forEach(function (k) { an[k] = c[k]; c[k] = d[k]; if (q) q[k] = d[k]; if (C2_FI && C2_FI.cliente.id === c.id) C2_FI.cliente[k] = d[k]; }); if (q) guardarLocal(K_CLI, CLIENTES); return [['api_guardarOperativoCliente', PIN, c.id, d], function () { Object.keys(an).forEach(function (k) { c[k] = an[k]; if (q) q[k] = an[k]; }); }]; };
    if (f.t === 'con') { var n = id$('cl4-c1').value.trim(); if (!n) { id$('cl4-c1').focus(); id$('cl4-c1').classList.add('mal'); return; } a = ed({ contacto: n, telefono: id$('cl4-c2').value.trim() }); }
    if (f.t === 'pin') a = ed({ lat: K.ll[0], lng: K.ll[1] });
    if (f.t === 'fre' || f.t === 'fec') { var an = c.frecuencia, g = x.gap, P0 = c.problemas, nv = f.t === 'fre' ? el.dataset.v : id$('cl4-c4').value; if (nv) c.frecuencia = nv; x.gap = null; c.problemas = P0.filter(function (p) { return p.tipo !== 'fecha'; }); a = [['api_clienteSituacion', PIN, [c.id], 'frecuencia', { frecuencia: nv }], function () { c.frecuencia = an; x.gap = g; c.problemas = P0; }]; }
    if (f.t === 'cob') { x.cob = true; a = [['api_cobAsignarCuenta', PIN, el.dataset.v, c.id], function () { x.cob = false; }, 1]; }
    if (f.t === 'nom') { var Q = c.problemas; c.problemas = Q.filter(function (p) { return p !== f.p; }); a = [['api_unirNombreCliente', PIN, c.id, f.p.nombre], function () { c.problemas = Q; }]; }
    if (f.t === 'hue') { var H = C2.huerfanos; C2.huerfanos = H.filter(function (p) { return p !== f.h; }); a = [['api_unirNombreCliente', PIN, Number(id$('cl4-c5').value), f.h.nombre], function () { C2.huerfanos = H; }]; }
    if (f.t === 'par') { var R = C2.parecidos; C2.parecidos = R.filter(function (p) { return p !== f.p; }); a = [['api_guardarEmpresa', PIN, C2.clientes.filter(function (q) { return q.empKey === f.p.a || q.empKey === f.p.b; }).map(function (q) { return q.id; }), el.dataset.v], function () { C2.parecidos = R; }]; }
    guardaK(a); K.n++; K.i++; relista(1); if (c && E.ab === c.id) ficha('qu'); pintaK();
  }
  function guardaK(a) {
    manda(); E.gk = (E.gk || 0) + 1; E.toca = 1; FILA = FILA.then(function () { return PUENTE.guardar.apply(null, a[0]); }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'el servidor no lo aceptó'); if (a[2]) deuda(1); })
      .catch(function (e) { a[1](); if (id$('cl4')) relista(1); avisa('No se guardó: ' + String((e && e.message) || 'sin conexión').replace(/\.$/, '') + '. Quedó como estaba.', 0, 1); }).then(function () { E.gk--; if (!E.gk) return recarga(); });
  }

  function marcaOn() { $$('#cl4-fs .fi').forEach(function (f) { var g = f.closest('.gr'); f.classList.toggle('on', E.ab ? +f.dataset.id === E.ab : !!E.emp && f.classList.contains('em') && g.dataset.emp === E.emp); }); }
  function abrePanel() { id$('cl4').classList.add('co'); document.documentElement.classList.add('cl4-ab'); setTimeout(function () { var f = document.querySelector('#cl4-fs .fi.on'); if (f && innerWidth > 1179) f.scrollIntoView({ block: 'nearest', behavior: sinMov() ? 'auto' : 'smooth' }); }, 420); }

  var API = {
    pinta: pinta, lista: function () { relista(0); }, sit: sit, caso: cx, decide: function (i, op) { abreD([].concat(i), op); }, cierraD: cierraD, hecho: hecho, atras: atras, completa: completa, kOk: kOk, kLuego: function () { K.i++; pintaK(); },
    elige: function (b) { $$('button', b.parentNode).forEach(function (q) { q.setAttribute('aria-pressed', String(q === b)); }); }, unoAuno: function () { var L = porDecidir(); if (L.length) abreD(L[0], '', { L: L, i: 1, t: L.length }); }, luego: function () { sigueSeq(D.seq); }, enlace: function (t) { var m = String(t).match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || String(t).match(/[?&](?:q|query|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || String(t).match(/^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/); if (m && K && K.m) punto([Number(m[1]), Number(m[2])], 1); },
    op: function (v) { D.op = v; pintaD(); }, quien: function (k, v) { D[k] = v; if (k === 'fq') pintaD(); }, dia: function (f, k) { if (f) D.f = f; D.k = k; $$('#cl4-d .cdi button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); var y = document.querySelector('#cl4-d .cy'), cd = document.querySelector('#cl4-d .cd'), a = cd.offsetHeight; y.innerHTML = pieRuta(); var b = cd.firstChild.offsetHeight; if (a !== b && !sinMov()) { cd.style.height = a + 'px'; void cd.offsetWidth; cd.style.height = b + 'px'; clearTimeout(E.cd); E.cd = setTimeout(function () { cd.style.height = ''; }, 340); } id$('cl4-ok').textContent = boton(); id$('cl4-ok').disabled = !D.f; var rs = cd.querySelector(':scope>div>.re:last-child'), n = rutaSale(); if (rs && rs.parentNode === cd.firstChild) rs.remove(); if (n) cd.firstChild.insertAdjacentHTML('beforeend', n); },
    motivo: function (b, r) { $$('button', b.parentNode).forEach(function (q) { q.setAttribute('aria-pressed', String(q === b)); }); if (r) D.r = b.textContent; else D.m = b.textContent; }, tanto: function (n) { D.n = n; vuelve(); },
    filtra: function (g) { var a = GR.map(function (q) { return q[0]; }); E.dir = a.indexOf(g) > a.indexOf(E.g) ? 1 : -1; E.g = g; var z = id$('cl4-fs'); z.style.setProperty('--d', E.dir * 26 + 'px'); relista(0); z.classList.remove('pasa'); void z.offsetWidth; z.classList.add('pasa'); var b = document.querySelector('#cl4-gs [aria-pressed=true]'), s = document.querySelector('#cl4 .gs'); if (b) s.scrollTo({ left: b.offsetLeft - 60, behavior: sinMov() ? 'auto' : 'smooth' }); },
    vista: function (v) { C44.vista = v; U.pastilla(id$('cl4-v'), v); relista(0); }, zoom: function (v) { var r = id$('cl4'); E.z = v; U.pastilla(id$('cl4-z'), v); r.classList.add('zu', 'su'); E.o = 0; medir(); clearTimeout(E.zt); E.zt = setTimeout(function () { r.classList.remove('zu', 'su'); }, 560); }, hoy: function () { suave(0); },
    grupo: function (k, b) { E.col[k] = !E.col[k]; var g = b.closest('.gr'); g.classList.toggle('ab', E.col[k]); g.querySelector('.fl').setAttribute('aria-expanded', String(!!E.col[k])); }, marca: function (i, si) { if (!i) C2_SEL = {}; else C2_SEL[i] = si; id$('cl4-lo').innerHTML = lote(); if (!i) $$('#cl4-fs input').forEach(function (q) { q.checked = false; }); $$('#cl4-fs .fi[data-id]').forEach(function (f) { f.classList.toggle('mk', !!C2_SEL[f.dataset.id]); }); },
    abre: function (i, deja) {
      i = Number(i); if (!c2Cli_(i)) return; var ya = E.ab, em = E.emp; if (ya === i) { if (deja) return traeF(i); return API.cierra(); } E.ab = i; E.emp = ''; C2_ID = i; C44.modo = 'lista'; C44.vf = 'todo'; C44.vidaN = 25; if (cel()) E.t = E.t || 'res'; else E.t = 'res'; if (C2_FI && C2_FI.cliente.id !== i) C2_FI = null;
      marcaOn(); abrePanel(); ficha(em ? 'der' : ya ? (E.dir > 0 ? 'der' : 'izq') : 'en'); traeF(i);
      var g = document.querySelector('#cl4-fs .fi.on'); g = g && g.closest('.gr'); if (g && !g.classList.contains('ab')) API.grupo(c2Cli_(i).empKey, g.querySelector('.fl'));
    },
    empresa: function (k) { if (E.emp === k && !E.ab) return API.cierra(); var ya = E.ab || E.emp; E.dir = ya ? -1 : 1; E.ab = 0; E.emp = k; C44.emp = k; E.eid = (c44EmpTodas_(k)[0] || {}).id; C44.modo = 'lista'; marcaOn(); abrePanel(); fichaE(ya ? 'izq' : 'en'); var t = c44EmpTodas_(k)[0]; if (t && !(C44.empF && C44.empF.empresa && C44.empF.empresa.clave === k)) google.script.run.withSuccessHandler(function (r) { if (r && r.ok) { C44.empF = r; if (E.emp === k && !E.ab) fichaE('qu'); } }).withFailureHandler(function () { }).api_fichaCliente(PIN, t.id); var g = document.querySelector('#cl4-fs .gr[data-emp="' + k + '"]'); if (g && !g.classList.contains('ab')) API.grupo(k, g.querySelector('.fl')); },
    grande: function () { E.gra = !E.gra; id$('cl4').classList.toggle('gra', E.gra); if (E.ab) ficha('qu'); else fichaE('qu'); },
    cierra: function () { if (!E.ab && !E.emp) return; E.ab = 0; E.emp = ''; E.gra = false; E.quieta = 0; C44.mapas.forEach(function (m) { try { m.remove(); } catch (e) { /* ya no está */ } }); C44.mapas = []; id$('cl4').classList.remove('co', 'gra'); document.documentElement.classList.remove('cl4-ab'); marcaOn(); setTimeout(function () { if (!E.ab && !E.emp) id$('cl4-f').innerHTML = ''; medir(); }, 430); },
    pasa: function (d) { var k = E.ord.indexOf(E.ab), n = E.ord[k + d]; if (!n) return; E.dir = d; API.abre(n); }, pestana: function (v) {
      var a = TB.map(function (q) { return q[0]; }), d = a.indexOf(v) - a.indexOf(E.t); if (!d && cel()) return; E.t = v; U.pastilla(id$('cl4-t'), v); var b = document.querySelector('#cl4-t [data-v="' + v + '"]'); if (b) b.closest('.ctb').scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' });
      if (cel()) return cuerpo(d); var g = document.querySelector('#cl4-cu [data-g="' + v + '"]'), p = id$('cl4-f').firstChild; if (!g) return; E.pin = 1; p.scrollTo({ top: v === 'res' && !E.gra ? 0 : p.scrollTop + g.getBoundingClientRect().top - p.getBoundingClientRect().top - 62, behavior: sinMov() ? 'auto' : 'smooth' }); g.classList.remove('lu'); void g.offsetWidth; g.classList.add('lu');
    },
    repinta: function () { if (E.ab) { var p = id$('cl4-f').firstChild, y = p.scrollTop; cuerpo(0); p.scrollTop = y; } }, pide: function (i) { E.pide = i; }, manda: manda, cola: function () { return COLA; }, llega: refresca, estado: E
  };
  return API;
})();
/* la pantalla: lo que ya llamaba a la anterior ahora llega aquí. Si el servidor todavía no manda la situación (C2.puede), queda la de siempre. */
(function () {
  function si() { return c44On_() && (!C2 || !!C2.puede); }
  pintarC2_ = (function (o) { return function () { if (!si()) { var p = $('pantalla-cli2'); if (p) p.classList.remove('cl4'); return o.apply(this, arguments); } ClientesLog.pinta(); if (C44.ed) c44PintarEd_(); }; })(pintarC2_);
  c44Repintar_ = (function (o) { return function () { if (!si()) return o.apply(this, arguments); ClientesLog.repinta(); }; })(c44Repintar_);
  c44Sede_ = (function (o) { return function (id) { if (!si()) return o.apply(this, arguments); if (!C2) return ClientesLog.pide(Number(id)); ClientesLog.pinta(); ClientesLog.abre(id, 1); }; })(c44Sede_);
  c44Empresa_ = (function (o) { return function (k) { if (!si() || !C2) return o.apply(this, arguments); ClientesLog.pinta(); if (ClientesLog.estado.emp !== k || ClientesLog.estado.ab) ClientesLog.empresa(k); }; })(c44Empresa_);
  pintarFichaC2_ = (function (o) { return function () { if (!si()) return o.apply(this, arguments); ClientesLog.llega(); if (C44.ed) c44PintarEd_(); }; })(pintarFichaC2_);
  if (typeof s49Repintar_ === 'function') s49Repintar_ = (function (o) { return function () { if (si() && ClientesLog.estado.ab && !C44.ed) return ClientesLog.repinta(); return o.apply(this, arguments); }; })(s49Repintar_);
})();
