/* Cobros 3.169 · Planes de pago (prefijo pz-), dentro de Cartera. Los acuerdos son los del servidor (api_cobBase);
   crear, aceptar y anular se guardan con api_cobCrearPlan y api_cobEstadoPlan por la cola de cobros-fuente.js. */
(function () {
  'use strict';
  var h = Cob2.h, E = Cob2.E, K = Cob3.h, I = Ini.h, $ = h.$, $$ = h.$$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, pl = h.pl, may = h.may, hoy = h.hoy, r2 = h.r2, cta = h.cta, suma = I.suma;
  var S = window.PZS = { fil: '', mes: '', q: '', ab: '', d: null, cu: 0 }, SUA = I.SUA, TN = ['#88be47', '#00792f', '#0b5394', '#14306b', '#f5b301'];
  var EST = { ATRASADO: ['Atrasado', 'at'], ROTO: ['Roto', 'ro'], PROPUESTO: ['Falta que acepte', 'po'], ACTIVO: ['Al día', 'ok'], CUMPLIDO: ['Cumplido', 'cu'], ANULADO: ['Anulado', 'an'], BORRADOR: ['Nuevo', 'bo'] }, ORD = Object.keys(EST);
  var TI = { viejaMes: 'Una factura por mes', iguales: 'Cuotas iguales', abono: 'Abono y cuotas', medida: 'A su medida' };
  var XX = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', OK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';
  function ch(iz) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (iz ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6') + '"/></svg>'; }
  function nu(f) { return String(f).replace(/^0+/, ''); }
  function co(f, a) { var d = new Date(f + 'T12:00:00'); return d.getDate() + ' ' + MK.MESES[d.getMonth()] + (a ? ' ' + d.getFullYear() : ''); }
  function lim(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); }
  function q1(s) { return "('" + s + "')"; }

  /* ── los acuerdos del servidor. El avance se cuenta como en el servidor (api 3.172): lo que ya no se debe de SUS facturas;
     la factura del mes no lo hace avanzar ── */
  function base() { var B = COB.base; if (!B.planes) B.planes = []; return B.planes; }
  function debeF(f) { return Math.max(0, f.estado === 'INCOBRABLE' ? +f.saldoReal || 0 : f.saldo); }
  function pagado(p) {
    var B = COB.base, L = p.facturas || [], F = B.facturas.filter(function (f) { return L.indexOf(f.factura) >= 0; }), de = p.aceptadoEn || p.creadoEn;
    var v = L.length && F.length === L.length ? p.total - suma(F, debeF) : suma(B.pagos.filter(function (x) { return !x.anulado && L.indexOf(x.factura) >= 0 && x.fecha >= de; }), function (x) { return x.monto; });
    return r2(Math.max(0, Math.min(p.total, v)));
  }
  /* lo que se hizo con cada acuerdo queda guardado como gestión, con el número del acuerdo */
  function gest(p) { return (MK.base.gestiones || []).filter(function (g) { return g.planId && g.planId === p.planId; }); }
  function deGest(g) { return g.resultado === 'PLAN MAS DIAS' ? g.notas : g.tipo === 'enviado' ? g.canal === 'llamada' ? 'Se le llamó' : 'Se le escribió' + (g.canal ? ' por ' + (g.canal === 'whatsapp' ? 'WhatsApp' : g.canal) : '') : ''; }
  function calc() {
    var B = COB.base, d = B.cfg.diasPlanRoto || 10; B.cuentas.forEach(function (c) { c.plan = null; });
    B.planes.forEach(function (p) {
      var g = p.estadoGuardado, r = g === 'ACTIVO' || g === 'CUMPLIDO' ? pagado(p) : 0; p.facturas = p.facturas || []; p.cuotas = p.cuotas || []; p.cuotas.forEach(function (q) { q.facturas = q.facturas || []; }); p.pagado = r2(Math.min(r, p.total)); p.atraso = 0; p.proxima = null;
      if (!p.av) { var u = gest(p).filter(function (x) { return x.fecha === hoy() && deGest(x); })[0]; if (u) p.av = { f: hoy(), t: u.resultado === 'PLAN MAS DIAS' ? 'Le diste más días hoy' : u.canal === 'llamada' ? 'Llamado hoy' : 'Escrito hoy' }; }
      p.cuotas.forEach(function (q, i) { q.n = i + 1; q.pagado = r2(Math.max(0, Math.min(q.monto, r))); r = r - q.monto; q.estado = q.pagado >= q.monto - .009 ? 'pagada' : q.fecha < hoy() ? 'vencida' : 'porVencer'; if (q.estado === 'vencida') p.atraso = Math.max(p.atraso, MK.dias(q.fecha, hoy())); if (!p.proxima && q.estado !== 'pagada') p.proxima = q; });
      p.cuotasPagadas = p.cuotas.filter(function (q) { return q.estado === 'pagada'; }).length; p.estado = g !== 'ACTIVO' ? g : p.cuotas.length && p.cuotasPagadas === p.cuotas.length ? 'CUMPLIDO' : p.atraso > d ? 'ROTO' : p.atraso ? 'ATRASADO' : 'ACTIVO';
      var c = B.cuentas.filter(function (x) { return x.clave === p.clave; })[0]; if (c && /PROPUESTO|ACTIVO|ATRASADO|ROTO/.test(p.estado) && (!c.plan || p.planId > c.plan.planId)) c.plan = { planId: p.planId, estado: p.estado, proxima: p.proxima, atraso: p.atraso };
    });
  }
  function planes() { return base().slice().sort(function (a, b) { return ORD.indexOf(a.estado) - ORD.indexOf(b.estado) || (a.proxima && b.proxima && a.proxima.fecha !== b.proxima.fecha ? (a.proxima.fecha < b.proxima.fecha ? -1 : 1) : a.planId < b.planId ? 1 : -1); }); }
  function plan(id) { return base().filter(function (p) { return p.planId === id; })[0]; }
  function vivo(p) { return /ACTIVO|ATRASADO/.test(p.estado); }
  function falta(p) { return r2(p.total - p.pagado); }
  function regla(k, v) { return +(MK.base.cfg[k]) || v; }
  function rompe(p) { return MK.masDias(p.proxima.fecha, regla('diasPlanRoto', 10) + 1); }
  function resta(q) { return r2(q.monto - q.pagado); }
  function cerca(p) { return p.estado === 'ACTIVO' && MK.dias(hoy(), p.proxima.fecha) <= RECO; }
  function dice(p) {
    var x = p.proxima; return { ATRASADO: function () { return pl(p.atraso, 'día', 'días') + ' tarde. Si no paga, se rompe el ' + co(rompe(p)); }, ROTO: function () { return 'La cuota del ' + co(x.fecha) + ' lleva ' + pl(p.atraso, 'día', 'días') + ' sin pago'; }, PROPUESTO: function () { var n = MK.dias(p.creadoEn, hoy()); return n ? 'Propuesto hace ' + pl(n, 'día', 'días') + ', sin respuesta' : 'Propuesto hoy'; }, ACTIVO: function () { return 'Sigue ' + D(resta(x)) + ' el ' + co(x.fecha); }, CUMPLIDO: function () { return 'Pagó las ' + p.cuotas.length + ' cuotas'; }, ANULADO: function () { return p.motivo; } }[p.estado]();
  }
  function hecho(p) { return p.av && p.av.f === hoy(); }
  /* lo que toca hoy: cobrar lo atrasado, recordar lo que viene, insistir en lo propuesto y rehacer lo roto */
  var RECO = 8, TOCA = { ATRASADO: ['Cobrar', 'telefono'], ROTO: ['Hacer otro', 'recargar'], PROPUESTO: ['Insistir', 'whatsapp'], ACTIVO: ['Recordar', 'whatsapp'] };
  function toca(p) { return p.estado === 'ATRASADO' || p.estado === 'ROTO' || cerca(p) || (p.estado === 'PROPUESTO' && MK.dias(p.creadoEn, hoy()) >= 3); }
  function cola() { return planes().filter(function (p) { return toca(p) && !hecho(p); }); }

  function abiertas(k) { return h.facs(k).filter(function (f) { return f.saldo > .009; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; }); }
  function libre(c) { return c.saldo > .009 && (!c.plan || c.plan.estado === 'ROTO'); }
  function sug(c) { return c.moraMax > 90 || (c.saldo >= regla('cuentaGrande', 1000) && c.moraMax > 0); }
  function cand() { return MK.base.cuentas.filter(libre).sort(function (a, b) { return sug(b) - sug(a) || b.moraMax - a.moraMax || b.saldo - a.saldo; }); }
  function faltos() { return cand().filter(function (c) { return c.vencido > .009 && !c.plan; }); }

  /* ── el acuerdo que se está armando: cuotas iguales, con abono si da algo hoy (lo que ya sabe hacer el servidor) ── */
  function paso(T) { return T > 3000 ? 50 : T > 800 ? 10 : 5; }
  function elegidas() { return abiertas(S.d.k).filter(function (f) { return S.d.no.indexOf(f.factura) < 0; }); }
  function debe() { return r2(suma(elegidas(), function (f) { return f.saldo; })); }
  function costumbre(k) { var d = MK.masMeses(hoy(), -6), t = suma(MK.base.pagos.filter(function (x) { return x.clave === k && !x.anulado && x.fecha >= d; }), function (x) { return x.monto; }); return t; }
  function delMes(k) { var F = h.facs(k).slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).slice(0, 3); return F.length ? suma(F, function (f) { return f.total; }) / F.length : 0; }
  function abre0(k) { S.d = { k: k, no: [], ab: 0, mm: 0, cada: 0, f: MK.masMeses(hoy().slice(0, 8) + '15', 1) }; var T = debe(), p = paso(T); S.d.mm = Math.max(p, Math.ceil(T / 4 / p) * p); }
  function borr() {
    var d0 = S.d; if (d0.man) { var c0 = cta(d0.k); return { planId: 'nuevo', clave: d0.k, cliente: c0.cliente, ruc: c0.ruc, tipo: 'medida', facturas: elegidas().map(function (f) { return f.factura; }), total: debe(), cuotas: d0.man.map(function (q) { return { fecha: q.fecha, monto: r2(+q.monto || 0), facturas: [] }; }) }; }
    var d = S.d, c = cta(d.k), T = debe(), ab = Math.min(d.ab, r2(T * .8)), re = r2(T - ab), n = Math.max(1, Math.ceil(re / d.mm - .0001)), b = Math.floor(re / n * 100) / 100, Q = [], i; if (ab > 0) Q.push({ fecha: hoy(), monto: ab, facturas: [] });
    var f0 = ab > 0 && d.f <= hoy() ? MK.masDias(hoy(), 1) : d.f; for (i = 0; i < n; i++) Q.push({ fecha: d.cada ? MK.masDias(f0, i * d.cada) : MK.masMeses(f0, i), monto: i === n - 1 ? r2(re - b * (n - 1)) : b, facturas: [] });
    return { planId: 'nuevo', clave: d.k, cliente: c.cliente, ruc: c.ruc, tipo: ab > 0 ? 'abono' : 'iguales', facturas: elegidas().map(function (f) { return f.factura; }), total: T, cuotas: Q };
  }
  function anota(p, t) { (p.his = p.his || []).push([hoy(), t]); }
  var PEND = {};
  function crea(ok) {
    var p = borr(); if (!p.facturas.length) return; h.guarda(); var B = COB.base, an = hoy().slice(0, 4), id = 'PP-' + an + '-' + ('000' + (B.planes.filter(function (x) { return x.planId.indexOf('PP-' + an) === 0; }).length + 1)).slice(-3);
    B.planes.forEach(function (x) { if (x.clave === p.clave && x.estado === 'ROTO' && x.estadoGuardado === 'ACTIVO') { x.estadoGuardado = 'ANULADO'; x.motivo = 'Se cambió por el ' + id; CobF.encola('api_cobEstadoPlan', [x.planId, 'ANULADO', x.motivo], 'anular acuerdo'); } });
    p.planId = id; p.estadoGuardado = ok ? 'ACTIVO' : 'PROPUESTO'; p.creadoPor = (MK.usuario && MK.usuario.nombre) || ''; p.creadoEn = hoy(); p.aceptadoEn = ok ? hoy() : ''; p.motivo = ''; p._nuevo = 1; B.planes.push(p);
    /* se manda la lista tal como se ve (api 3.172) */
    var d = S.d, A = { clave: p.clave, facturas: p.facturas, tipo: p.tipo, primera: p.cuotas[0].fecha, lista: p.cuotas.map(function (q) { return { fecha: q.fecha, monto: q.monto }; }), cuotas: p.cuotas.length - (p.tipo === 'abono' ? 1 : 0), abono: p.tipo === 'abono' ? p.cuotas[0].monto : 0, cadaDias: d.cada || 0, aceptado: !!ok, notas: '' };
    PEND[id] = { q: CobF.encola('api_cobCrearPlan', [A], 'crear acuerdo'), a: A };
    calc(); S.d = null; S.ab = id; S.fil = ok ? 'mar' : 'pro'; S.mes = ''; S.q = ''; cierra(1); Car.S.tab = 'pla'; h.pon(); if (MK.seccion !== 'cartera') MK.ir('cartera');
    if (!ok) { mensaje(id); Cob2.di('Propuesta guardada', 1); return; } Cob2.di('Acuerdo guardado con ' + p.cliente, 1); al(id);
  }
  function al(id) { setTimeout(function () { var e = $('.pz-fl[data-f="' + id + '"]'); if (!e) return; var r = e.getBoundingClientRect(), t = Car.techo() + 12; if (r.top < t || r.top > innerHeight - 260) scrollBy({ top: r.top - t - 60, behavior: h.quieto ? 'auto' : 'smooth' }); if (!h.quieto) e.animate([{ boxShadow: 'inset 0 0 0 2px #7cb342' }, { boxShadow: 'inset 0 0 0 2px rgba(124,179,66,0)' }], { duration: 1600 }); }, 380); }
  function acepta(id) { h.guarda(); var p = plan(id), x = PEND[id]; if (x && CobF.enCola(x.q)) x.a.aceptado = true; else CobF.encola('api_cobEstadoPlan', [id, 'ACTIVO', ''], 'aceptar acuerdo'); p.estadoGuardado = 'ACTIVO'; p.aceptadoEn = hoy(); calc(); S.ab = id; if (S.fil === 'pro' || S.fil === 'toca') S.fil = 'mar'; cierra(1); h.pon(); Cob2.di(p.cliente + ' aceptó el acuerdo', 1); al(id); }
  function anula(id, m) { h.guarda(); var p = plan(id), x = PEND[id]; if (x && CobF.enCola(x.q)) { CobF.quita(x.q); B0().planes.splice(B0().planes.indexOf(p), 1); calc(); h.pon(); Cob2.di('El acuerdo nuevo no se guardó', 1); return; } CobF.encola('api_cobEstadoPlan', [id, 'ANULADO', m], 'anular acuerdo'); p.estadoGuardado = 'ANULADO'; p.motivo = m; calc(); h.pon(); Cob2.di('Acuerdo anulado. Queda guardado con su motivo', 1); }
  function B0() { return COB.base; }
  /* «Dar más días»: se guarda con api_cobMoverCuota (api 3.169) */
  function mueve(id, n, dias, todas) { h.guarda(); var p = plan(id), q = p.cuotas[n - 1]; CobF.encola('api_cobMoverCuota', [id, n, MK.masDias(q.fecha, dias), !!todas], 'dar más días'); anota(p, 'Cuota ' + n + ' del ' + co(q.fecha) + ' pasó al ' + co(MK.masDias(q.fecha, dias))); p.cuotas.forEach(function (x, i) { if (i === n - 1 || (todas && i >= n)) x.fecha = MK.masDias(x.fecha, dias); }); p.av = { f: hoy(), t: 'Le diste más días hoy' }; calc(); cierra(1); h.pon(); Cob2.di('La cuota ' + n + ' de ' + p.cliente + ' pasa al ' + fl(p.cuotas[n - 1].fecha), 1); }

  /* ── la hoja del acuerdo, igual en las tres ── */
  function filas(p) {
    return p.cuotas.map(function (q) { var v = q.estado === 'vencida', t = q.estado === 'pagada'; return '<div class="pz-ct ' + (t ? 'ok' : v ? 'at' : '') + '"><i>' + (t ? OK : q.n) + '</i><span><b>' + fl(q.fecha, 1) + '</b><small>' + (v ? pl(MK.dias(q.fecha, hoy()), 'día', 'días') + ' sin pago' : q.facturas.length ? 'Factura ' + q.facturas.map(nu).join(', ') : p.tipo === 'abono' && q.n === 1 ? 'Abono inicial' : 'Cuota ' + q.n) + (q.pagado > .009 && !t ? ', abonó ' + D(q.pagado) : '') + '</small></span><b class="num">' + D(q.monto) + '</b></div>'; }).join('');
  }
  function hoja(p) {
    var X = MK.base.empresa, c = cta(p.clave) || {}, bo = p.estado === 'BORRADOR', s = { PROPUESTO: ['Propuesta', co(p.creadoEn, 1)], ACTIVO: ['Aceptado', co(p.aceptadoEn || hoy(), 1)], ATRASADO: ['Aceptado', co(p.aceptadoEn || hoy(), 1)], ROTO: ['Sin efecto', p.proxima && co(rompe(p), 1)], CUMPLIDO: ['Cumplido', ''], ANULADO: ['Anulado', ''] }[p.estado];
    return '<div class="pz-ho"><header><img src="ecovsa-letras-azul.png" width="640" height="91" alt="ECOVSA"><div><small>' + (bo ? 'Borrador' : esc(p.planId)) + '</small><h2>Acuerdo de pago</h2></div></header><p>Entre <b>' + esc(X.razonSocial) + '</b> y <b>' + esc(c.razon || p.cliente) + '</b>' + (p.ruc ? ', RUC ' + esc(p.ruc) : '') + '. Se acuerda pagar <b class="num pz-t">' + D(p.total) + '</b> ' + (p.cuotas.length === 1 ? 'en un pago' : 'en <b class="pz-n">' + p.cuotas.length + '</b> pagos') + '.</p><div class="pz-tb">' + filas(p) + '</div><p class="pz-cc">El servicio sigue normal mientras se cumpla. Si un pago se atrasa más de ' + (MK.base.cfg.diasPlanRoto || 10) + ' días, el acuerdo queda sin efecto.</p><div class="pz-fi"><span>Por ECOVSA</span><span>Por ' + esc(p.cliente) + '</span></div>' + (s ? '<div class="pz-se s-' + EST[p.estado][1] + (S.sello && p.planId === S.id ? ' ya' : '') + '"><b>' + s[0] + '</b>' + (s[1] ? '<span>' + s[1] + '</span>' : '') + '</div>' : '') + '</div>';
  }
  /* ═══ LA PESTAÑA ═══ */
  var CV = '<svg class="pz-cv" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function cl(q) { return q.estado === 'pagada' ? 'ok' : q.estado === 'vencida' ? 'at' : ''; }
  function mesN(m, c) { var t = may(MK.mesNombre(m).split(' ')[0]); return c ? t.slice(0, 3) : t; }
  function cuentan() { return base().filter(function (p) { return p.estado !== 'ANULADO' && p.estado !== 'ROTO'; }); }
  function salud() {
    var B = base(), V = B.filter(vivo), A = B.filter(function (p) { return p.aceptadoEn; }), J = A.filter(function (p) { return p.estado !== 'ANULADO'; }), en = suma(J, function (p) { return p.pagado; }), to = suma(A.filter(function (p) { return p.estado !== 'ANULADO'; }), function (p) { return p.total; }), at = 0, nq = 0, fa = suma(V, falta), bi = J.filter(function (p) { return p.estado === 'ACTIVO' || p.estado === 'CUMPLIDO'; }).length;
    V.forEach(function (p) { p.cuotas.forEach(function (q) { if (q.estado === 'vencida') { at += resta(q); nq++; } }); });
    return '<div class="c-nu">' + [['Por recuperar', D(fa), 'en ' + pl(V.length, 'acuerdo', 'acuerdos')], ['Ya recuperado', D(en), to ? Math.round(en / to * 100) + ' % de lo acordado' : ''], ['Atrasado', D(at), nq ? pl(nq, 'cuota', 'cuotas') : 'Nadie está atrasado'], ['Cumplen', bi + ' de ' + J.length, J.length ? pl(J.length - bi, 'acuerdo falla', 'acuerdos fallan') : '']].map(function (x, i) { return '<div class="' + (i === 2 && nq ? 'pz-al' : '') + '"><span>' + x[0] + '</span><b class="num">' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('') + '</div>';
  }
  /* los meses: lo que entró, lo atrasado, lo que falta y lo propuesto */
  function meses() {
    var P = cuentan(), a = hoy().slice(0, 7), z = a, M = [], f; P.forEach(function (p) { p.cuotas.forEach(function (q) { var m = q.fecha.slice(0, 7); if (m < a) a = m; if (m > z) z = m; }); }); f = MK.masMeses(hoy().slice(0, 8) + '01', -3).slice(0, 7); if (a < f) a = f;
    for (f = a; f <= z || M.length < 7; f = MK.masMeses(f + '-01', 1).slice(0, 7)) { if (M.length > 13) break; M.push({ m: f, ok: 0, at: 0, po: 0, pr: 0, n: 0 }); }
    P.forEach(function (p) { p.cuotas.forEach(function (q) { var x = M.filter(function (y) { return y.m === q.fecha.slice(0, 7); })[0]; if (!x) return; x.n++; if (p.estado === 'PROPUESTO') { x.pr += q.monto; return; } x.ok += q.pagado; x[q.estado === 'vencida' ? 'at' : 'po'] += resta(q); }); }); return M;
  }
  function grafica() {
    var M = S.M = meses(), z = $('#pz-gm'), mx = Math.max.apply(null, M.map(function (x) { return x.ok + x.at + x.po + x.pr; }).concat([1])); if (!z) return; if (z.children.length !== M.length) z.innerHTML = M.map(function (x, i) { return '<button data-m="' + x.m + '" style="--n:' + i + '"><em class="num"></em><i><s class="xp"></s><s class="po"></s><s class="at"></s><s class="ok"></s></i><small></small></button>'; }).join('');
    M.forEach(function (x, i) { var e = z.children[i], t = x.ok + x.at + x.po + x.pr, on = S.mes === x.m; e.dataset.m = x.m; e.className = (on ? 'on' : S.mes ? 'no' : '') + (x.m === hoy().slice(0, 7) ? ' hy' : ''); e.setAttribute('aria-pressed', on); e.setAttribute('aria-label', mesN(x.m) + ', ' + D(t)); $('em', e).textContent = t > .009 ? MK.num(t, 0) : ''; $('small', e).textContent = mesN(x.m, 1); $('i', e).style.height = t / mx * 100 + '%'; [['xp', 'pr'], ['po', 'po'], ['at', 'at'], ['ok', 'ok']].forEach(function (k) { $('.' + k[0], e).style.height = (t ? x[k[1]] / t * 100 : 0) + '%'; }); });
    var x = M.filter(function (y) { return y.m === S.mes; })[0], tt = x ? x.ok + x.at + x.po + x.pr : suma(planes().filter(vivo), function (p) { return suma(p.cuotas.filter(function (q) { return q.fecha >= hoy() && q.fecha <= MK.masDias(hoy(), 30); }), resta); }); $('#pz-r1').textContent = x ? mesN(x.m) + ' ' + x.m.slice(0, 4) + ', ' + pl(x.n, 'cuota', 'cuotas') : 'Entra en los próximos 30 días'; Car.rueda($('#pz-r2'), D(tt)); $('#pz-r3').classList.toggle('c-no2', !x);
  }
  var FI = [['toca', 'Por atender'], ['mar', 'En marcha'], ['pro', 'Propuestos'], ['nec', 'Sin acuerdo'], ['fin', 'Terminados']];
  function deFil(f) { return f === 'toca' ? planes().filter(toca).sort(function (a, b) { return !!hecho(a) - !!hecho(b); }) : f === 'mar' ? planes().filter(vivo) : f === 'pro' ? planes().filter(function (p) { return p.estado === 'PROPUESTO'; }) : f === 'fin' ? planes().filter(function (p) { return /CUMPLIDO|ANULADO|ROTO/.test(p.estado); }) : []; }
  function casa(t) { return !S.q || lim(t).indexOf(lim(S.q)) >= 0; }
  function lista() {
    if (S.mes) return cuentan().map(function (p) { return { p: p, q: p.cuotas.filter(function (q) { return q.fecha.slice(0, 7) === S.mes; }) }; }).filter(function (x) { return x.q.length && casa(x.p.cliente); }).sort(function (a, b) { return a.q[0].fecha < b.q[0].fecha ? -1 : 1; });
    if (S.fil === 'nec') return faltos().filter(function (c) { return casa(c.cliente + ' ' + c.razon + ' ' + c.ruc); }).map(function (c) { return { c: c }; }); return deFil(S.fil).filter(function (p) { return casa(p.cliente + ' ' + p.planId + ' ' + p.ruc); }).map(function (p) { return { p: p }; });
  }
  function segm(p) { return '<i class="pz-pg">' + p.cuotas.map(function (q) { return '<s class="' + cl(q) + '" style="flex:' + q.monto + '"></s>'; }).join('') + '</i>'; }
  function accion(p) { var t = TOCA[p.estado]; if (hecho(p) && p.estado !== 'ROTO') return '<span class="pz-he">' + OK.replace('#fff', 'currentColor') + esc(p.av.t) + '</span>'; if (!t || !toca(p)) return p.estado === 'PROPUESTO' ? '<button class="cb-b" onclick="Pla.acepta' + q1(p.planId) + '">Ya lo aceptó</button>' : ''; return '<button class="cb-b' + (p.estado === 'ATRASADO' ? ' pri' : '') + '" onclick="' + (p.estado === 'ROTO' ? 'Pla.nuevo' + q1(p.clave) : 'Pla.mensaje' + q1(p.planId)) + '">' + t[0] + '</button>'; }
  function fila(x) {
    if (x.c) { var c = x.c, m = costumbre(c.clave); return '<div class="pz-fl pz-fc" data-f="' + c.clave + '"><div class="pz-fr"><button class="pz-fn" onclick="Pla.nuevo' + q1(c.clave) + '"><b>' + esc(c.cliente) + '</b><small>' + pl(c.abiertas, 'factura', 'facturas') + ', la más vieja con ' + pl(c.moraMax, 'día', 'días') + ' de atraso</small></button><span class="pz-me"><small>' + (m > 1 ? 'Pagó ' + D(m) + ' en seis meses' : 'No ha pagado en seis meses') + '</small></span><span class="pz-mt"><b class="num">' + D(c.saldo) + '</b><small>debe</small></span><span class="pz-cx">' + (sug(c) ? '<em class="pz-ch s-at">Conviene</em>' : '') + '</span><span class="pz-ac"><button class="cb-b" onclick="Pla.nuevo' + q1(c.clave) + '">Partir la deuda</button></span><span></span></div></div>'; }
    var p = x.p, a = p.planId === S.ab, q = x.q, i = q1(p.planId); return '<div class="pz-fl s-' + EST[p.estado][1] + (a ? ' ab' : '') + '" data-f="' + p.planId + '"><div class="pz-fr"><button class="pz-fn" aria-expanded="' + a + '" onclick="Pla.abre' + i + '"><b>' + esc(p.cliente) + '</b><small>' + esc(q ? 'Cuota ' + q.map(function (y) { return y.n; }).join(' y ') + ' de ' + p.cuotas.length + ', el ' + co(q[0].fecha) : dice(p)) + '</small></button><span class="pz-me">' + segm(p) + '<small>' + p.cuotasPagadas + ' de ' + pl(p.cuotas.length, 'cuota', 'cuotas') + '</small></span><span class="pz-mt"><b class="num">' + D(q ? suma(q, function (y) { return y.monto; }) : p.estado === 'CUMPLIDO' ? p.total : falta(p)) + '</b><small>' + (q ? (q[0].estado === 'pagada' ? 'ya entró' : q[0].estado === 'vencida' ? 'sin pago' : p.estado === 'PROPUESTO' ? 'si acepta' : 'por entrar') : p.estado === 'CUMPLIDO' ? 'pagado' : 'falta') + '</small></span><span class="pz-cx"><em class="pz-ch">' + EST[p.estado][0] + '</em></span><span class="pz-ac">' + accion(p) + '</span>' + CV + '</div><div class="pz-ab"><div>' + (a ? dentro(p) : '') + '</div></div></div>';
  }
  function historia(p) { var H = [[p.creadoEn, 'Se propuso' + (p.creadoPor ? ', ' + p.creadoPor : '')]]; if (p.estadoGuardado === 'ANULADO' && p.cerradoEn) H.push([p.cerradoEn, 'Se anuló' + (p.cerradoPor ? ', ' + p.cerradoPor : '')]); if (p.aceptadoEn) H.push([p.aceptadoEn, 'Lo aceptó']); MK.base.pagos.forEach(function (x) { if (p.facturas.indexOf(x.factura) >= 0 && !x.anulado && x.fecha >= p.creadoEn) H.push([x.fecha, 'Pagó ' + D(x.monto) + (x.referencia ? ', ' + x.referencia : '')]); }); gest(p).slice().reverse().forEach(function (g) { var t = deGest(g); if (t) H.push([g.fecha, t]); }); (p.his || []).forEach(function (x) { H.push(x); }); return H.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return a[0][0] === b[0][0] ? b[1] - a[1] : a[0][0] < b[0][0] ? 1 : -1; }).map(function (x) { return x[0]; }); }
  function dentro(p) {
    var c = cta(p.clave) || {}, k = q1(p.clave), i = q1(p.planId), H = historia(p), e = p.estado, sq = p.cuotas.filter(function (q) { return q.n === S.cu && q.estado !== 'pagada'; })[0] || (vivo(p) || e === 'ROTO' ? p.proxima : null);
    return '<div class="pz-dn"><div class="pz-cs">' + p.cuotas.map(function (q, j) { var v = vivo(p) || e === 'ROTO', t = q.estado === 'pagada'; return '<button class="' + cl(q) + (sq === q ? ' on' : '') + '" style="--n:' + j + '"' + (t || !v ? ' disabled' : '') + ' onclick="Pla.cuota(' + q.n + ')" aria-pressed="' + (sq === q) + '"><small>' + co(q.fecha) + '</small><b class="num">' + D(q.monto) + '</b><small class="pz-e2">' + (t ? 'Pagada' : q.estado === 'vencida' ? pl(MK.dias(q.fecha, hoy()), 'día', 'días') + ' tarde' : q.pagado > .009 ? 'abonó ' + D(q.pagado) : 'Cuota ' + q.n) + '</small></button>'; }).join('') + '</div><div class="pz-d2"><div class="pz-d3">' +
      (sq ? '<p class="pz-q0">Cuota ' + sq.n + ', ' + D(resta(sq)) + (sq.pagado > .009 ? ' por pagar' : '') + ', ' + fl(sq.fecha) + '</p><div class="pz-bt"><button class="cb-b pri" onclick="Pla.paga(\'' + p.planId + '\',' + sq.n + ')">' + ic('billete', 16) + 'Ya la pagó</button>' + (vivo(p) ? '<button class="cb-b" onclick="Pla.dias(\'' + p.planId + '\',' + sq.n + ')">' + ic('calendario', 16) + 'Dar más días</button><button class="cb-b" onclick="Pla.mensaje' + i + '">' + ic('whatsapp', 16) + 'Escribirle</button>' : '<button class="cb-b" onclick="Pla.nuevo' + k + '">Hacer otro acuerdo</button>') + '</div>' : e === 'PROPUESTO' ? '<p class="pz-q0">Falta que lo acepte</p><div class="pz-bt"><button class="cb-b pri" onclick="Pla.acepta' + i + '">' + ic('check', 16) + 'Ya lo aceptó</button><button class="cb-b" onclick="Pla.mensaje' + i + '">' + ic('whatsapp', 16) + 'Volver a escribirle</button></div>' : '<p class="pz-q0">' + (e === 'CUMPLIDO' ? 'Terminó de pagar. Entraron ' + D(p.total) + '.' : 'Se anuló: ' + esc(p.motivo) + '.') + '</p>') +
      '<div class="pz-lk"><button class="cb-lk" onclick="Pla.ver' + i + '">Hoja para firmar</button><button class="cb-lk" onclick="Pla.todo' + k + '">Toda la cuenta</button>' + (/PROPUESTO|ACTIVO|ATRASADO|ROTO/.test(e) ? '<button class="cb-lk ma" onclick="Pla.pideAnular' + i + '">Anular</button>' : '') + '</div></div><dl><div><dt>Facturas</dt><dd>' + p.facturas.map(nu).join(', ') + '</dd></div><div><dt>Contacto</dt><dd>' + esc([c.contacto, c.telefono, c.correo].filter(Boolean).join(', ') || 'Sin teléfono ni correo') + '</dd></div><div><dt>Historia</dt><dd>' + H.slice(0, 5).map(function (x) { return '<span><small>' + co(x[0]) + '</small>' + esc(x[1]) + '</span>'; }).join('') + '</dd></div></dl></div></div>';
  }
  function vacia() { return S.q ? 'Nada con «' + esc(S.q) + '».' : S.mes ? 'Ninguna cuota en ese mes.' : { toca: 'Ya atendiste todo lo de hoy.', mar: 'No hay acuerdos en marcha.', pro: 'No hay propuestas esperando respuesta.', nec: 'Ninguna cuenta vencida está sin acuerdo.', fin: 'Todavía no termina ninguno.' }[S.fil]; }
  function pinta(ya) {
    var z = $('#pz-ls'); if (!z) return; var A = {}, viv = !h.quieto && !ya, L = lista(); $$('.pz-fl', z).forEach(function (e) { A[e.dataset.f] = e.offsetTop; }); z.innerHTML = L.map(fila).join('') || '<p class="va">' + vacia() + '</p>';
    if (viv) $$('.pz-fl', z).forEach(function (e, i) { var a = A[e.dataset.f], b = e.offsetTop, dl = Math.min(i, 10) * 22; if (a == null) e.animate([{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(16px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 440, delay: dl, easing: SUA, fill: 'backwards' }); else if (a !== b) e.animate([{ transform: 'translateY(' + (a - b) + 'px)' }, { transform: 'none' }], { duration: 520, delay: dl, easing: SUA, fill: 'backwards' }); });
    $$('[data-seg=pzfi] button').forEach(function (b, i) { b.setAttribute('aria-pressed', !S.mes && FI[i][0] === S.fil); $('em', b).textContent = FI[i][0] === 'toca' ? cola().length : FI[i][0] === 'nec' ? faltos().length : deFil(FI[i][0]).length; }); var s = $('[data-seg=pzfi]'); if (s) { s.classList.toggle('pz-nd', !!S.mes); h.segs(s.parentNode); }
  }
  function vC() {
    var n = base().length, V = base().filter(vivo); if (!S.fil) S.fil = cola().length ? 'toca' : n ? 'mar' : 'nec'; if (!n) S.fil = 'nec'; var u = cola().length;
    return '<div class="cb pz c-pg' + ($('#pz-c') ? '' : ' c-en') + '" id="pz-c">' + Car.cab(n ? (u ? pl(u, 'acuerdo', 'acuerdos') + ' por atender hoy' : 'Todo atendido por hoy') : 'Todavía no hay acuerdos') +
      (n ? salud() + '<section class="li c-hi"><div class="c-ht"><div><span id="pz-r1"></span><b class="num c-r2" id="pz-r2"></b></div><div class="c-ha"><button class="cb-lk c-r3" id="pz-r3" onclick="Pla.mes(\'\')">Todos los meses</button>' + (u ? '<button class="cb-b pri c-r4" onclick="Pla.una()">' + ic('telefono', 16) + (u > 1 ? 'Atender los ' + u : 'Atender') + '</button>' : '') + '</div></div><div class="pz-gm" id="pz-gm"></div><p class="pz-ly"><span class="ok">Ya entró</span><span class="at">Atrasado</span><span class="po">Por entrar</span><span class="xp">Propuesto</span></p></section>' : '<section class="li pz-va"><b>Empieza por una de estas cuentas</b><p>Dices cuánto puede pagar al mes y salen las cuotas.</p></section>') +
      '<div class="c-fb"><div class="c-bu">' + ic('buscar', 17) + '<input id="pz-q" type="search" placeholder="Buscar cliente o RUC" value="' + esc(S.q) + '" oninput="Pla.busca(this.value)" aria-label="Buscar en los acuerdos"></div>' + (n ? h.seg('pzfi', FI.map(function (f) { return [f[0], f[1], 0]; }), S.fil, 'Pla.fil') : '') + '<button class="cb-b pz-nu" onclick="Pla.elige()">' + ic('mas', 15) + 'Nuevo acuerdo</button></div><section class="li pz-ls" id="pz-ls"></section>' + (n ? '<p class="pz-rg">Una cuota se recuerda una semana antes. Con más de ' + regla('diasPlanRoto', 10) + ' días sin pago, el acuerdo se rompe.</p>' : '') + '</div>';
  }
  function trasC() {
    pinta(1); if (!$('#pz-gm')) return; grafica(); var z = $('#pz-gm'), g = null, bajo = function (x) { var r = z.getBoundingClientRect(), i = Math.max(0, Math.min(S.M.length - 1, Math.floor((x - r.left) / r.width * S.M.length))); return S.M[i].m; };
    z.onpointerdown = function (e) { if (!e.button) g = { x: e.clientX, m: S.mes }; }; z.onpointermove = function (e) { if (!g) return; if (!g.d) { if (Math.abs(e.clientX - g.x) < 8) return; g.d = 1; z.setPointerCapture(e.pointerId); z.classList.add('ar'); } var m = bajo(e.clientX); if (m !== S.mes) { S.mes = m; grafica(); clearTimeout(g.t); g.t = setTimeout(pinta, 90); } }; z.onpointerup = function (e) { if (!g) return; var q = g; g = null; z.classList.remove('ar'); if (q.d) return; ponMes(bajo(e.clientX)); }; z.onpointercancel = function () { g = null; z.classList.remove('ar'); };
    z.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ponMes(e.target.dataset.m); } };
  }
  function ponMes(m) { S.mes = S.mes === m ? '' : m; S.ab = ''; grafica(); pinta(); }

  /* ── partir la deuda ── */
  function mide() {
    var d = S.d, F = elegidas(), z = $('#pz-12'), p, P, u, v; $('#pz-mv').textContent = D(d.mm); $('#pz-av').textContent = d.ab > 0 ? D(d.ab) : 'Nada'; $$('.pz-cp .pz-bt .cb-b').forEach(function (b) { b.disabled = !F.length; }); if (!F.length) { $('#pz-rs').textContent = 'Elige al menos una factura.'; $('#pz-ql').innerHTML = ''; return; }
    var am = $('#pz-am'); if (am) am.hidden = !!d.man; if ($('#pz-am2')) $('#pz-am2').hidden = !!d.man; if (d.man) return medida(F); p = borr(); P = p.cuotas.slice(d.ab > 0 ? 1 : 0); u = P[P.length - 1]; v = delMes(d.k); $('#pz-dt').textContent = 'Debe ' + D(p.total) + ' en ' + pl(F.length, 'factura', 'facturas') + '.';
    $('#pz-rs').innerHTML = '<b>' + (d.ab > 0 ? D(d.ab) + ' hoy y ' : '') + pl(P.length, 'pago', 'pagos') + ' de ' + D(P[0].monto) + '</b><span>Termina el ' + fl(u.fecha, 1) + '.' + (v > 1 && !d.cada ? ' Con su factura del mes pagaría cerca de ' + D(Math.round(v + P[0].monto)) + '.' : '') + '</span>';
    var n = p.cuotas.length, vi = z.children.length; $('#pz-ql').innerHTML = p.cuotas.map(function (q, i) { return '<li' + (i >= (S.nq || 0) ? ' class="nv" style="--n:' + (i - (S.nq || 0)) + '"' : '') + '><span>' + (q.fecha === hoy() ? 'Hoy' : fl(q.fecha, q.fecha.slice(0, 4) !== p.cuotas[0].fecha.slice(0, 4))) + '</span><b class="num">' + D(q.monto) + '</b></li>'; }).join(''); S.nq = n;
    if (vi !== 12) z.innerHTML = Array(13).join('<div><i></i><small></small></div>'); var G = {}, mxx = 0, a = d.f.slice(0, 7), M = [], i; if (d.ab > 0 && hoy().slice(0, 7) < a) a = hoy().slice(0, 7); p.cuotas.forEach(function (q) { var m = q.fecha.slice(0, 7); G[m] = (G[m] || 0) + q.monto; mxx = Math.max(mxx, G[m]); }); for (i = 0; i < 12; i++) M.push(MK.masMeses(a + '-01', i).slice(0, 7));
    M.forEach(function (m, j) { var e = z.children[j], t = G[m]; e.className = t ? 'on' : ''; e.firstChild.style.height = (t ? Math.max(9, t / mxx * 100) : 4) + '%'; e.lastChild.textContent = mesN(m, 1); });
  }
  /* ── a su medida: cada cuota con su fecha y su monto (api 3.169). Se parte de lo que se armó arriba ── */
  function aMano() { var d = S.d, p = borr(); d.man = p.cuotas.map(function (q) { return { fecha: q.fecha, monto: q.monto.toFixed(2) }; }); S.nq = 0; mide(); }
  function porFac() { var d = S.d; d.man = elegidas().slice(0, 36).map(function (f, i) { return { fecha: MK.masMeses(d.f, i), monto: f.saldo.toFixed(2) }; }); S.nq = 0; mide(); }
  function cuadra() { var d = S.d, T = debe(), t = r2(suma(d.man, function (q) { return +q.monto || 0; })), mal = d.man.some(function (q, i) { return !q.fecha || q.fecha < hoy() || !(+q.monto > 0) || (i && q.fecha <= d.man[i - 1].fecha); }); return { T: T, t: t, r: r2(T - t), mal: mal }; }
  function resumenM() {
    var x = cuadra(), d = S.d, ok = !x.mal && Math.abs(x.r) < .01 && d.man.length <= 36;
    $('#pz-rs').innerHTML = '<b>' + pl(d.man.length, 'pago', 'pagos') + ' a su medida</b><span class="' + (ok ? '' : 'pz-fx') + '">' + (x.mal ? 'Revisa las fechas: van en orden, de hoy en adelante, y cada pago con su monto.' : Math.abs(x.r) < .01 ? 'Suman ' + D(x.T) + '. Termina el ' + fl(d.man[d.man.length - 1].fecha, 1) + '.' : x.r > 0 ? 'Faltan ' + D(x.r) + ' por repartir.' : 'Sobran ' + D(-x.r) + '.') + '</span>';
    $$('.pz-cp .pz-c2 .pz-bt .cb-b').forEach(function (b) { b.disabled = !ok; });
  }
  function medida(F) {
    var d = S.d; $('#pz-dt').textContent = 'Debe ' + D(debe()) + ' en ' + pl(F.length, 'factura', 'facturas') + '.'; $('#pz-12').innerHTML = '';
    $('#pz-ql').innerHTML = d.man.map(function (q, i) { return '<li class="pz-mn"><input class="pz-fe" type="date" min="' + hoy() + '" value="' + q.fecha + '" aria-label="Fecha del pago ' + (i + 1) + '" onchange="Pla.mq(' + i + ',\'fecha\',this.value)"><input class="pz-fe num" inputmode="decimal" value="' + q.monto + '" aria-label="Monto del pago ' + (i + 1) + '" oninput="Pla.mq(' + i + ',\'monto\',this.value)">' + (d.man.length > 1 ? '<button class="pz-mx" aria-label="Quitar el pago ' + (i + 1) + '" onclick="Pla.mq(' + i + ',\'quita\')">' + XX + '</button>' : '<i></i>') + '</li>'; }).join('') +
      '<li class="pz-ma">' + (d.man.length < 36 ? '<button class="cb-lk" onclick="Pla.mq(-1,\'mas\')">' + ic('mas', 15) + 'Agregar un pago</button>' : '') + '<button class="cb-lk" onclick="Pla.mq(-1,\'auto\')">Volver a cuotas iguales</button></li>';
    resumenM();
  }
  function ventC(k) {
    abre0(k); S.nq = 0; var d = S.d, c = cta(k), T = c.saldo, p = paso(T), F = abiertas(k), m = costumbre(k); venta('<div class="pz-cp"><div class="pz-c1"><h2>' + esc(c.cliente) + '</h2><p id="pz-dt"></p>' + (F.length > 1 ? '<div class="pz-fa">' + F.map(function (f) { return '<button aria-pressed="true" onclick="Pla.fac(\'' + f.factura + '\',this)" aria-label="Factura ' + nu(f.factura) + ', ' + D(f.saldo) + '" style="--c:' + TN[f.mora > 0 ? Math.min(4, Math.ceil(f.mora / 30)) : 0] + '"><i><u></u><u></u><u></u></i><small>' + mesN(f.periodo, 1) + '</small></button>'; }).join('') + '</div>' : '') +
      '<label for="pz-mm">¿Hasta cuánto puede pagar' + '<span id="pz-ca"> al mes</span>?</label><b class="num pz-gr2" id="pz-mv"></b><input class="pz-ra" id="pz-mm" type="range" min="' + Math.max(p, Math.ceil(T / 12 / p) * p) + '" max="' + Math.ceil(T / p) * p + '" step="' + p + '" value="' + d.mm + '" oninput="Pla.mm(this.value)">' + '<p class="pz-cb">' + (m > 1 ? 'En los últimos seis meses pagó ' + D(m) + ' en total.' : 'No ha pagado nada en los últimos seis meses.') + '</p>' +
      '<div class="pz-ct2"><label for="pz-aa">Da algo hoy<b class="num" id="pz-av"></b></label><input class="pz-ra" id="pz-aa" type="range" min="0" max="' + Math.floor(T * .6 / p) * p + '" step="' + p + '" value="0" oninput="Pla.aa(this.value)"></div><div class="pz-c3"><div><label>Cada cuánto</label>' + h.seg('pzca', [['0', 'Un mes'], ['15', '15 días']], '0', 'Pla.cada') + '</div><div><label for="pz-fe">Primer pago</label><input class="pz-fe" id="pz-fe" type="date" min="' + hoy() + '" value="' + d.f + '" onchange="Pla.fecha(this.value)"></div></div></div>' +
      '<div class="pz-c2"><small>Así queda</small><p class="pz-rs" id="pz-rs"></p><div class="pz-12" id="pz-12"></div><ol id="pz-ql"></ol><button class="cb-lk pz-am" id="pz-am" onclick="Pla.aMano()">Ajustar las fechas y los montos a mano</button>' + (F.length > 1 ? '<button class="cb-lk pz-am" id="pz-am2" onclick="Pla.porFac()">Pagar una factura por mes</button>' : '') + '<div class="pz-bt"><button class="cb-b pri" onclick="Pla.crea(1)">' + ic('check', 16) + 'Ya lo aceptó</button><button class="cb-b" onclick="Pla.crea(0)">' + ic('whatsapp', 16) + 'Enviar propuesta</button></div></div></div>', 'pz-an2'); h.segs($('#pz-gl')); mide();
  }

  /* ── escribirle: el mensaje cambia según lo que toca, uno solo o uno tras otro ── */
  function texto(p) {
    var c = cta(p.clave) || {}, X = MK.base.empresa, q = p.proxima, n = c.contacto ? ', ' + c.contacto.split(' ')[0] : '', a = 'Buenos días' + n + '. Le saludamos de ' + X.comercial + '.\n\n';
    if (p.estado === 'PROPUESTO') return a + 'Le proponemos ponerse al día con ' + D(p.total) + ' en ' + pl(p.cuotas.length, 'pago', 'pagos') + ':\n\n' + p.cuotas.map(function (q) { return fl(q.fecha) + ': ' + D(q.monto) + (q.facturas.length ? ' (factura ' + q.facturas.map(nu).join(', ') + ')' : ''); }).join('\n') + '\n\nMientras se cumpla, el servicio sigue normal. ¿Nos confirma si le parece bien?';
    if (p.estado === 'ACTIVO') return a + 'Le recordamos la cuota ' + q.n + ' de su acuerdo: ' + D(resta(q)) + ', para el ' + fl(q.fecha) + '.\n\nSi ya la pagó, por favor envíenos el comprobante. Gracias por cumplir.';
    return a + 'La cuota ' + q.n + ' de su acuerdo, por ' + D(resta(q)) + ', tocaba el ' + fl(q.fecha) + ' y aún no la vemos.\n\n' + (p.estado === 'ATRASADO' ? 'Para que el acuerdo siga vigente necesitamos recibirla antes del ' + fl(rompe(p)) + '. ' : '') + '¿Qué día la puede pagar?';
  }
  function mensaje(id, Q) {
    var p = plan(id), c = cta(p.clave) || {}, v = q1(id), i = Q ? Q.indexOf(id) : 0, sin = !c.telefono && !c.correo; S.Q = Q || null;
    venta('<div class="pz-en">' + (Q && Q.length > 1 ? '<div class="pz-av2">' + Q.map(function (x, j) { return '<i class="' + (j < i ? 'ok' : j === i ? 'on' : '') + '"></i>'; }).join('') + '<small>' + (i + 1) + ' de ' + Q.length + '</small></div>' : '') + '<div class="pz-eb"><h2>' + esc(p.cliente) + '</h2><p class="s-' + EST[p.estado][1] + '"><em class="pz-ch">' + EST[p.estado][0] + '</em>' + esc(dice(p)) + '</p>' + (p.estado === 'ROTO' ? '<p class="pz-ro">Lleva pagado ' + D(p.pagado) + ' de ' + D(p.total) + '. Lo mejor es hacer otro acuerdo que sí pueda cumplir.</p><div class="pz-bt"><button class="cb-b pri" onclick="Pla.nuevo' + q1(p.clave) + '">Hacer otro acuerdo</button></div>' : '<textarea aria-label="Mensaje" id="pz-tx">' + esc(texto(p)) + '</textarea>' + (sin ? '<p class="pz-ro">Esta cuenta no tiene teléfono ni correo. <button class="cb-lk" onclick="Pla.todo' + q1(p.clave) + '">Ponerlos en la cuenta</button></p>' : '') + '<div class="pz-bt"><button class="cb-b pri" onclick="Pla.sale(\'' + id + '\',\'WhatsApp\')"' + (c.telefono ? '' : ' disabled') + '>' + ic('whatsapp', 16) + 'WhatsApp</button><button class="cb-b" onclick="Pla.sale(\'' + id + '\',\'correo\')"' + (c.correo ? '' : ' disabled') + '>' + ic('correo', 16) + 'Correo</button><button class="cb-b" onclick="Pla.sale(\'' + id + '\',\'teléfono\')"' + (c.telefono ? '' : ' disabled') + '>' + ic('telefono', 16) + 'Llamé</button></div>') +
      '<div class="pz-lk">' + (vivo(p) ? '<button class="cb-lk" onclick="Pla.paga(\'' + id + '\',' + p.proxima.n + ')">Ya pagó</button><button class="cb-lk" onclick="Pla.dias(\'' + id + '\',' + p.proxima.n + ')">Dar más días</button>' : p.estado === 'PROPUESTO' ? '<button class="cb-lk" onclick="Pla.acepta' + v + '">Ya lo aceptó</button><button class="cb-lk" onclick="Pla.ver' + v + '">Hoja para firmar</button>' : '') + (Q && i < Q.length - 1 ? '<button class="cb-lk" onclick="Pla.salta()">Saltar este</button>' : '') + '</div></div></div>', 'an'); S.Qi = i; var b = $('.pz-eb'); if (Q && i && !h.quieto) b.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SUA });
  }
  function sigue() { var Q = S.Q, n = Q ? Q[S.Qi + 1] : null; if (n) { mensaje(n, Q); return 1; } S.Q = null; cierra(); return 0; }
  function vDias(id, n) {
    var p = plan(id), q = p.cuotas[n - 1], b = q.fecha < hoy() ? hoy() : q.fecha, s = p.cuotas[n]; S.md = { id: id, n: n, f: MK.masDias(b, 7), t: 0 }; var O = [[7, 'Una semana'], [15, '15 días'], [30, '30 días']]; S.md.b = b;
    venta('<div class="pz-en"><h2>Dar más días</h2><p>' + esc(p.cliente) + ', cuota ' + n + ' de ' + D(resta(q)) + '. Tocaba el ' + fl(q.fecha) + '.</p>' + h.seg('pzmd', O, 7, 'Pla.md') + '<label for="pz-mf" class="pz-l2">Nueva fecha</label><input class="pz-fe" id="pz-mf" type="date" min="' + hoy() + '" value="' + S.md.f + '" onchange="Pla.mf(this.value)">' + (s ? '<label class="pz-tg"><input type="checkbox" onchange="Pla.mt(this.checked)"><span></span>Correr también las cuotas que siguen</label>' : '') + '<p class="pz-ro" id="pz-mw"></p><div class="pz-bt"><button class="cb-b pri" onclick="Pla.mok()">Cambiar la fecha</button></div></div>', 'an'); h.segs($('#pz-gl')); avisaD();
  }
  function avisaD() { var m = S.md, p = plan(m.id), s = p.cuotas[m.n], x = s && !m.t && MK.masDias(m.f, 4) > s.fecha; $('#pz-mw').textContent = x ? 'Quedaría encima de la cuota ' + (m.n + 1) + ', del ' + fl(s.fecha) + '. Corre también las que siguen.' : 'Pasa al ' + fl(m.f, 1) + '.'; $('#pz-gl .pri').disabled = !!x || m.f <= p.cuotas[m.n - 1].fecha; }

  /* ── ventanas ── */
  function venta(html, cl) { cierra(1); var o = document.createElement('div'); o.id = 'pz-gl'; o.className = 'cb pz'; o.onpointerdown = function (e) { if (e.target === o) cierra(); }; o.innerHTML = '<div class="fp-ve ' + (cl || '') + '" role="dialog" aria-modal="true" tabindex="-1"><button class="fp-xx" aria-label="Cerrar" onclick="Pla.cierra()">' + XX + '</button>' + html + '</div>'; document.body.appendChild(o); $('.fp-ve', o).focus({ preventScroll: true }); }
  function cierra(ya) { var o = $('#pz-gl'); if (!o) return 0; o.id = 'pz-gz'; if (ya === 1) o.remove(); else { o.classList.add('fp-sz'); setTimeout(function () { o.remove(); }, 200); } return 1; }
  function ver(id) { venta(hoja(plan(id)) + '<div class="pz-bt pz-im"><button class="cb-b pri" onclick="Pla.imp()">' + ic('imprimir', 16) + 'Imprimir o PDF</button></div>', 'pz-vh'); }
  function pideAnular(id) { venta('<div class="pz-en"><h2>Anular el acuerdo</h2><p>' + esc(plan(id).cliente) + ' vuelve al cobro normal. El acuerdo no se borra, queda con el motivo.</p><input class="pz-fe" id="pz-mo" placeholder="¿Por qué se anula?" aria-label="Motivo" oninput="document.getElementById(\'pz-an\').disabled=!this.value.trim()"><div class="pz-bt"><button class="cb-b ro" id="pz-an" disabled onclick="Pla.anula(\'' + id + '\',document.getElementById(\'pz-mo\').value.trim())">Anular</button><button class="cb-b" onclick="Pla.cierra()">Dejarlo como está</button></div></div>', 'an'); $('#pz-mo').focus(); }
  function filaE(c, i) { return '<button style="--n:' + i + '" onclick="Pla.nuevo' + q1(c.clave) + '"><span><b>' + esc(c.cliente) + '</b><small>' + pl(c.abiertas, 'factura', 'facturas') + (c.moraMax > 0 ? ', ' + pl(c.moraMax, 'día', 'días') + ' de atraso' : ', al día') + (c.plan ? '. Su acuerdo se rompió' : '') + '</small></span><b class="num">' + D(c.saldo) + '</b></button>'; }
  function listaE() { var L = cand(); if (S.qe) L = L.filter(function (c) { return lim(c.cliente + ' ' + c.razon + ' ' + c.ruc).indexOf(lim(S.qe)) >= 0; }); return L.slice(0, 7).map(filaE).join('') || '<p>Ninguna cuenta con deuda y sin acuerdo se llama así.</p>'; }
  function elige() { S.qe = ''; venta('<div class="pz-el"><h2>¿Con quién es el acuerdo?</h2><p>Primero salen las que más lo necesitan.</p><div class="c-bu">' + ic('buscar', 17) + '<input type="search" placeholder="Nombre, razón social o RUC" aria-label="Buscar cuenta" oninput="Pla.buscaE(this.value)"></div><div class="pz-cl">' + listaE() + '</div></div>', 'an'); }
  function nuevo(k) { if (!k) return elige(); var c = cta(k); if (!c || !(c.saldo > .009)) return Cob2.di('Esa cuenta no debe nada'); if (!libre(c)) { Pla.ve(c.plan.planId); return; } ventC(k); }

  /* ── enlace con la pantalla real: «Planes de pago» sale del menú y vive en Cartera ── */
  MK.op.paginas = MK.op.paginas.filter(function (x) { return x.id !== 'planes'; });
  var ori = MK.op.pintar; MK.op.pintar = function (id) { if (!MK.base) return ori(id); base(); if (MK.base !== COB.base) MK.base = COB.base; calc(); return ori(id); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#pz-gl') && !$('#o-gr,.lado.si,.hoja.si,#mr-gl')) { cierra(); e.stopImmediatePropagation(); } }, true);
  var ir1 = MK.ir; MK.ir = function (id) { cierra(); if (id === 'planes') { Car.S.tab = 'pla'; return ir1.call(this, 'cartera'); } return ir1.apply(this, arguments); };
  var pp0 = Ini.pp; Ini.pp = function (k) { var c = cta(k); if (c && libre(c)) { MK.ir('planes'); return ventC(k); } return c && c.plan ? Pla.ve(c.plan.planId) : pp0.apply(this, arguments); };
  window.nuevoPlan = nuevo; window.acuerdoPDF = ver;
  window.Pla = {
    S: S, vC: vC, trasC: trasC, elige: elige, nuevo: nuevo, cierra: function () { S.Q = null; cierra(); }, crea: crea, acepta: acepta, pideAnular: pideAnular, ver: ver, mensaje: function (id) { mensaje(id); }, dias: vDias,
    tabs: function () { return [['pla', 'Planes', base().filter(vivo).length]]; }, boton: function (c) { return libre(c) ? '<button class="cb-b" onclick="Pla.nuevo' + q1(c.clave) + '">Partir la deuda</button>' : c.plan ? '<button class="cb-b" onclick="Pla.ve' + q1(c.plan.planId) + '">Ver su acuerdo</button>' : ''; },
    ve: function (id) { cierra(1); var p = plan(id); S.mes = ''; S.q = ''; S.ab = id; S.cu = 0; S.fil = vivo(p) ? 'mar' : p.estado === 'PROPUESTO' ? 'pro' : 'fin'; Car.S.tab = 'pla'; if (MK.seccion !== 'cartera') MK.ir('cartera'); else MK.repintar(); al(id); },
    fil: function (f) { S.fil = f; S.mes = ''; S.ab = ''; grafica(); pinta(); }, mes: function (m) { S.mes = m; grafica(); pinta(); }, busca: function (v) { S.q = v; clearTimeout(S.tq); S.tq = setTimeout(pinta, 140); }, buscaE: function (v) { S.qe = v; $('.pz-cl').innerHTML = listaE(); },
    abre: function (id) { var a = S.ab; S.ab = a === id ? '' : id; S.cu = 0; $$('.pz-fl').forEach(function (f) { var i = f.dataset.f; if (i !== a && i !== id) return; var on = i === S.ab; if (on) $('.pz-ab>div', f).innerHTML = dentro(plan(i)); f.offsetWidth; f.classList.toggle('ab', on); $('.pz-fn', f).setAttribute('aria-expanded', on); }); },
    cuota: function (n) { S.cu = n; var f = $('.pz-fl.ab .pz-ab>div'); f.innerHTML = dentro(plan(S.ab)); $('.pz-dn', f).classList.add('pz-ya'); var b = $('.pz-cs .on', f); if (b) b.focus({ preventScroll: true }); },
    una: function () { var Q = cola().map(function (p) { return p.planId; }); if (Q.length) mensaje(Q[0], Q); }, salta: sigue,
    sale: function (id, via) {
      var p = plan(id), c = cta(p.clave) || {}, tel = via === 'teléfono', t = $('#pz-tx'), tx = t ? t.value : texto(p);
      if (!tel) CobF.abreMsj(c, via === 'correo' ? 'correo' : 'whatsapp', tx);
      Cob2.anota({ clave: p.clave, tipo: 'enviado', canal: tel ? 'llamada' : via === 'correo' ? 'correo' : 'whatsapp', mensaje: tel ? '' : tx, notas: (tel ? 'Llamada' : 'Mensaje') + ' por el acuerdo ' + p.planId, planId: p.planId });
      p.av = { f: hoy(), t: tel ? 'Llamado hoy' : 'Escrito hoy' }; S.sq = S.Q; var Q = S.Q, i = S.Qi; h.pon(); S.Q = Q; S.Qi = i; var mas = sigue(); Cob2.di((tel ? 'Llamada anotada con ' : 'Anotado: se le escribió a ') + p.cliente, 1);
    },
    paga: function (id, n) { cierra(1); var p = plan(id), q = p.cuotas[n - 1]; registrarPago(p.clave); if (window.RP && RP.k === p.clave) { var F = RP.F, f = p.facturas; RP.F = F.slice().sort(function (a, b) { return (f.indexOf(b.factura) >= 0) - (f.indexOf(a.factura) >= 0); }); RP.monto = resta(q); repartir(); pintarPago(); } },
    md: function (v) { var m = S.md; m.f = MK.masDias(m.b, +v); $('#pz-mf').value = m.f; $$('[data-seg=pzmd] button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('onclick').indexOf("'" + v + "'") > 0); }); h.segs($('#pz-gl')); avisaD(); }, mf: function (v) { if (v) { S.md.f = v; avisaD(); } }, mt: function (v) { S.md.t = v; avisaD(); }, mok: function () { var m = S.md; mueve(m.id, m.n, MK.dias(plan(m.id).cuotas[m.n - 1].fecha, m.f), m.t); },
    mm: function (v) { S.d.mm = +v; S.d.man = null; mide(); }, aa: function (v) { S.d.ab = +v; S.d.man = null; mide(); }, cada: function (v) { S.d.cada = +v; $$('[data-seg=pzca] button').forEach(function (b, i) { b.setAttribute('aria-pressed', (i ? '15' : '0') === String(v)); }); h.segs($('#pz-gl')); $('#pz-ca').textContent = +v ? ' cada 15 días' : ' al mes'; mide(); }, fecha: function (f) { if (f && f >= hoy()) { S.d.f = f; mide(); } },
    aMano: aMano, porFac: porFac,
    mq: function (i, k, v) {
      var d = S.d, M = d.man; if (k === 'auto') { d.man = null; S.nq = 0; return mide(); }
      if (k === 'mas') { var u = M[M.length - 1], x = cuadra(); M.push({ fecha: d.cada ? MK.masDias(u.fecha, d.cada) : MK.masMeses(u.fecha, 1), monto: (x.r > 0 ? x.r : 0).toFixed(2) }); return mide(); }
      if (k === 'quita') { M.splice(i, 1); return mide(); }
      M[i][k] = k === 'monto' ? String(v).replace(/[^\d.]/g, '') : v; resumenM();
    },
    fac: function (n, b) { var L = S.d.no, i = L.indexOf(n); if (i >= 0) L.splice(i, 1); else L.push(n); b.setAttribute('aria-pressed', i >= 0); S.d.man = null; mide(); },
    anula: function (i, m) { cierra(); anula(i, m); }, imp: function () { document.body.classList.add('pz-imprime'); setTimeout(function () { print(); document.body.classList.remove('pz-imprime'); }, 60); }, todo: function (k) { cierra(); Cob2.todo(k); }
  };
  /* al abrir Cobros sin sección escrita, la primera pantalla es el Inicio nuevo (la de siempre arrancaba en «Mi día») */
  if (!MK.op.paginas.some(function (p) { return p.id === MK.seccion; })) { MK.seccion = MK.op.inicio; if (MK.base) MK.repintar(); }
  MK.pintarMenu();
})();
