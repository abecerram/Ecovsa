/* Cobros 3.182 · Las herramientas de la pantalla de antes que se habían quedado sin entrada con el diseño nuevo (3.169).
   Son las mismas de siempre, puestas donde ahora se trabaja: promociones que terminan, anular una promesa, historial de
   gestiones y resultados, pegar de Excel, lotes cargados, y las direcciones viejas que abren su sitio (prefijo hr-). */
(function () {
  'use strict';
  var h = Cob2.h, $ = h.$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, pl = h.pl, may = h.may, S = { v: 'pen', n: 40 };
  function b() { return MK.base || {}; }

  /* ── promociones que terminan: igual que en «Mi día» ── */
  function promos() {
    var L = (b().promosQueTerminan || []).filter(function (x) { return !FP_OK[fpId(x)]; }); if (!L.length) return '';
    return '<section class="li hr-pr"><h2>' + ic('reloj', 17) + (L.length === 1 ? 'Una promoción está por terminar' : L.length + ' promociones están por terminar') + '</h2>' + L.map(function (x) {
      var id = fpId(x), k = fpClave(x), fin = String(x.fin || x.termina || '').slice(0, 10), d = Number(x.dias), plan = x.planNormal || x.plan || '', ca = Array.isArray(x.cambia) ? x.cambia.filter(Boolean) : [];
      return '<div class="hr-f"><span><b>' + esc(x.cliente) + '</b><small>«' + esc(x.promo || '') + '» termina el ' + esc(fpDiaMes(fin)) + (d === 0 ? ', hoy' : d === 1 ? ', mañana' : isFinite(d) ? ', en ' + d + ' días' : '') + '. Después se cobra su plan normal' + (plan ? ', «' + esc(plan) + '»' : '') + '. ' + (ca.length ? 'En la factura: ' + esc(ca.join('; ')) + '.' : 'En la factura ya no sale lo gratis de la promoción.') + ' El cambio lo hace el sistema solo.</small></span><div class="bs">' + (k ? '<button class="cb-b" onclick="Ini.cuenta(\'' + k + '\',this)">Ver la cuenta</button>' : '') + '<button class="cb-b escribe" onclick="fpEnterado(\'' + id + '\',this)">' + ic('check', 15) + 'Enterado</button></div></div>';
    }).join('') + '</section>';
  }

  /* ── «Seguimientos» de antes: el historial y si está dando resultado ── */
  function pes() { return '<div class="n-ba1">' + h.seg('hrv', [['pen', 'Pendiente'], ['his', 'Historial', (b().gestiones || []).length], ['res', 'Resultados']], S.v, 'Her.v') + '</div>'; }
  function quita(x) { var p = x.c.promesa; return p && p.id ? [['Anular la promesa', "anularPromesa('" + p.id + "')", 'escribe']] : []; }
  function historial() {
    var G = b().gestiones || [], R = b().resultados || {}, L = G.slice(0, S.n);
    return '<div class="n-cu2">' + (L.length ? L.map(function (g) { return '<button class="n-fl" onclick="Ini.cuenta(\'' + g.clave + '\',this)"><i class="' + (g.tipo === 'reclamo' ? 'am' : g.tipo === 'promete' ? 'na' : 'az') + '"></i><span><b>' + esc(g.cliente) + '</b><small>' + esc((R[g.tipo] || {}).n || g.resultado || 'Gestión') + (g.canal ? ', por ' + esc(g.canal) : '') + (g.notas ? '. ' + esc(String(g.notas).slice(0, 120)) : '') + '</small></span><span class="hr-q"><b>' + fl(g.fecha) + '</b><small>' + esc(g.hechoPor || '') + '</small></span>' + ic('flecha', 16) + '</button>'; }).join('') : '<p class="va">Todavía no hay gestiones anotadas.</p>') + (G.length > L.length ? '<button class="cb-lk hr-m" onclick="Her.mas()">Ver más</button>' : '') + '</div>';
  }
  function resultados() {
    var m = b().metricas || {}, A = b().aTiempo || {}, P = m.promesasVencidas, C = (m.canales || []).slice().sort(function (a, z) { return z.gestiones - a.gestiones; }), t = (m.cuentasConGestion || 0) + (m.cuentasSinGestion || 0), pp = (b().planes || []).filter(function (p) { return p.estado === 'PROPUESTO'; }).length;
    var F = [['Gestiones de esta semana', m.gestionesSemana || 0, (m.cuentasConGestion || 0) + ' de ' + pl(t, 'cuenta tiene', 'cuentas tienen') + ' alguna gestión'], ['Promesas cumplidas', P ? Math.round(m.promesasCumplidas / P * 100) + ' %' : 'Sin medir', P ? m.promesasCumplidas + ' de ' + P + ', últimos 90 días' : 'Empieza a medirse con las promesas que se anoten'], ['Facturas pagadas a tiempo', A.pagadas ? A.pct + ' %' : 'Sin medir', A.pagadas ? A.pagadas - A.tarde + ' de ' + A.pagadas + ', último año' : 'Sin pagos en el último año'], ['Entró este mes', D(m.cobradoMes || 0), pl(m.pagosMes || 0, 'pago', 'pagos')], ['De lo que tenía más de 90 días', D(m.mas90 || 0), m.mas90N ? pl(m.mas90N, 'pago', 'pagos') + ' este mes' : 'Nada de la cartera vieja este mes'], ['Por acuerdos de pago', D(m.porPlanes || 0), m.enPlanCuentas ? pl(m.enPlanCuentas, 'cuenta', 'cuentas') + ' con acuerdo, ' + D(m.enPlanSaldo || 0) : pp ? pl(pp, 'acuerdo propuesto', 'acuerdos propuestos') : 'Sin acuerdos activos']];
    return '<div class="n-cu2"><dl class="hr-re">' + F.map(function (x) { return '<div><dt>' + x[0] + '<small>' + x[2] + '</small></dt><dd class="num">' + x[1] + '</dd></div>'; }).join('') + '</dl><h3 class="n-h3">Qué forma de contacto trae el pago<span>90 días</span></h3>' + (C.length ? C.map(function (c) { var q = c.gestiones ? Math.round(c.conPago / c.gestiones * 100) : 0; return '<div class="hr-ca"><b>' + esc(may(c.canal)) + '</b><i><s style="width:' + Math.max(1.5, q) + '%"></s></i><b class="num">' + q + ' %</b><small>' + pl(c.gestiones, 'gestión', 'gestiones') + ', ' + c.conPago + ' con pago en los 15 días siguientes</small></div>'; }).join('') : '<p class="va">Sin gestiones en los últimos 90 días.</p>') + '</div>';
  }

  /* ── Cargar Sage: pegar lo copiado, el formato de las fechas y los lotes ── */
  function pega() {
    var f = Cob2.E.fmt || 'auto'; return '<div class="hr-pe escribe"><button class="cb-lk" aria-expanded="' + !!S.pg + '" onclick="Her.abreP()">Pegar lo copiado de Excel</button><label>Fechas del archivo<select onchange="Cob2.E.fmt=this.value">' + [['auto', 'Detectar solas'], ['dmy', 'Día, mes, año'], ['mdy', 'Mes, día, año']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === f ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
      (S.pg ? '<div class="hr-px escribe"><textarea id="hr-tx" aria-label="Lo copiado de Excel" placeholder="Pega aquí, con la fila de títulos. Reconoce Tipo, Fecha, Factura, Cliente, RUC, Monto y Referencia."></textarea><button class="cb-b pri" onclick="Her.leeP()">Leer lo pegado</button></div>' : '');
  }
  function lotes() {
    var L = b().lotes || []; if (!L.length) return ''; return '<section class="li hr-lo"><h2>Lotes cargados</h2>' + L.slice(0, S.lt ? 999 : 6).map(function (l) { var a = l.estado === 'ANULADO'; return '<div class="hr-f' + (a ? ' no' : '') + '"><span><b>' + esc(l.loteId) + '</b><small>' + esc([l.fecha && fl(String(l.fecha).slice(0, 10), 1), l.quien, l.archivo].filter(Boolean).join(', ')) + (a ? '. Anulado' + (l.motivo ? ': ' + esc(l.motivo) : '') : '') + '</small></span><span class="hr-n"><b>' + pl(l.facturas || 0, 'factura', 'facturas') + '</b><small class="num">' + D(l.totalFacturas || 0) + '</small></span><span class="hr-n"><b>' + pl(l.pagos || 0, 'cobro', 'cobros') + '</b><small class="num">' + D(l.totalPagos || 0) + '</small></span><span class="hr-b">' + (a ? '' : '<button class="cb-lk escribe" onclick="anularLote(\'' + esc(l.loteId) + '\')">Anular</button>') + '</span></div>'; }).join('') + (L.length > 6 && !S.lt ? '<button class="cb-lk hr-m" onclick="Her.todosL()">Ver los ' + L.length + '</button>' : '') + '</section>';
  }

  /* ── las direcciones de antes abren su sitio, no solo la pantalla ── */
  var ir = MK.ir;
  function lleva(id) {
    var C = Car.S; if (id === 'inco') { C.tab = 'inc'; return 'cartera'; }
    if (id === 'deudores') { var e = /^esc:/.test(window.FDEU || '') ? FDEU.slice(4) : ''; FDEU = 'deben'; C.tab = 'cta'; C.fil = 'deben'; C.esc = e; C.q = ''; C.a = 0; C.z = 7; C.ab = ''; return 'cartera'; }
    if (id === 'conc') { setTimeout(function () { if (MK.seccion === 'facturas' && $('.fp-am')) Fac.rev(); }, 400); return 'facturas'; }
    if (id === 'seg') { setTimeout(function () { if (MK.seccion === 'inicio' && !$('#n-gz')) Ini.abre('pro'); }, 400); return 'inicio'; }
    return id;
  }
  MK.ir = function (id, s) { return ir.call(this, lleva(id), s); };
  var h0 = location.hash.slice(1); if (/^(inco|deudores|conc|seg)$/.test(h0)) { var al = MK.op.alCargar; MK.op.alCargar = function (x) { al.apply(this, arguments); if (!h0) return; var q = h0; h0 = ''; var id = lleva(q); MK.seccion = id; }; }

  /* ── quien solo mira no ve botones que el servidor le va a negar ── */
  var pi = MK.op.pintar; MK.op.pintar = function (id) { pi(id); var m = $('#main .cb-h'); if (MK.soloVer && m && !$('#main .hr-ve')) m.insertAdjacentHTML('afterend', '<p class="hr-ve">Tu usuario solo mira Cobros: puedes ver todo, pero no registrar.</p>'); };

  window.Her = { S: S, promos: promos, pes: pes, quita: quita, historial: historial, resultados: resultados, pega: pega, lotes: lotes, v: function (v) { S.v = v; S.n = 40; Ini.pinta(); }, mas: function () { S.n += 80; Ini.pinta(); },
    abreP: function () { S.pg = !S.pg; MK.repintar(); var t = $('#hr-tx'); if (t) t.focus(); }, leeP: function () { var t = $('#hr-tx').value; if (!t.trim()) { MK.aviso('Pega primero lo que copiaste de Excel.'); return; } S.pg = 0; Cob2.lee([new File([t], 'pegado ' + h.hoy() + '.txt', { type: 'text/plain' })]); }, todosL: function () { S.lt = 1; MK.repintar(); } };
  if (MK.base) { if (h0) { var q0 = h0; h0 = ''; MK.ir(q0, true); } else MK.repintar(); }
})();
