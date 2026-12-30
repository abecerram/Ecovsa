/* Cobros 3.184 · el orden de la casa: menú corto, Cobros al Estado dentro de Cartera, y Ajustes con tres pestañas (Cómo cobramos, Asistente y Datos). Prefijo or-. */
(function () {
  'use strict';
  var h = Cob2.h, $ = h.$, $$ = h.$$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, pl = h.pl, may = h.may, S = { aj: 'como', rg: 0, pag: 0, ct: 0 };
  function b() { return MK.base || {}; }

  /* ═══ CARTERA › AL ESTADO ═══
     Las mismas gestiones y las mismas hojas de siempre (E77, en Cobros.html): aquí solo cambia cómo se ven. */
  var PASO = { presentar: 0, tesoreria: 1, refrendo: 1, pagar: 2, pagada: 3 }, SIG = { presentar: 'Marcar presentada', tesoreria: 'Pasó a refrendo', refrendo: 'Marcar refrendada', pagar: 'Registrar pago' };
  function E0() { return b().estado77 || { contratos: [] }; }
  function fx(s) { return String(s || '').replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, function (t) { return fl(t); }); }
  function mes(p) { return MK.mesNombre(p); }
  function gestiones() { var L = []; E0().contratos.forEach(function (c) { (c.gestiones || []).forEach(function (g) { L.push({ c: c, g: g, e: g.estado || {} }); }); }); return L; }
  function abiertas() { return gestiones().filter(function (x) { return x.e.paso !== 'pagada'; }); }
  function filaE(x) {
    var c = x.c, g = x.g, e = x.e, n = PASO[e.paso] == null ? 0 : PASO[e.paso], NOM = { factura: 'factura', orden: 'contrato u orden de compra', acta: 'acta de recibido', informe: 'informe del servicio' }, F = e.paso === 'pagada' ? [] : (e.faltan || []).filter(function (k) { return !(e.paso === 'presentar' && k === 'factura' && !g.fac); }), k = esc(c.cod) + '|' + esc(g.p);
    return '<div class="or-e"><button class="or-no" data-e77="' + k + '"><b>' + esc(c.entidad) + '</b><small>Cuenta de ' + esc(mes(g.p)) + (g.fac ? ', factura ' + esc(String(g.fac).replace(/^0+(?=\d)/, '')) : ', factura por emitir') + '</small></button>' +
      '<div class="or-pa"><div>' + ['Presentada', 'Refrendo', 'Pago por ACH'].map(function (t, i) { return '<span class="' + (i < n ? 'si' : i === n ? 'hoy' : '') + '"><i></i>' + t + '</span>'; }).join('') + '</div><small class="' + (e.aten === 'bad' ? 'ro' : e.aten ? 'am' : '') + '">' + esc(may(fx(e.txt))) + '</small>' + (F.length ? '<small class="am">Falta: ' + esc(F.map(function (q) { return NOM[q] || q; }).join(', ')) + '</small>' : '') + (g.nota ? '<small>' + esc(g.nota) + '</small>' : '') + '</div>' +
      '<b class="num">' + D(g.pagado || g.monto) + '</b>' + (E0().puede && SIG[e.paso] ? '<button class="cb-b' + (e.paso === 'presentar' ? ' pri' : '') + '" data-e77="' + k + '">' + SIG[e.paso] + '</button>' : '<button class="cb-b" data-e77="' + k + '">Ver</button>') + '</div>';
  }
  /* los meses que se pueden abrir: desde la orden de proceder hasta el mes que corre */
  function porAbrir(c) { if (!c.proceder) return []; var ya = {}, L = [], m = c.proceder.slice(0, 7) + '-01', fin = h.hoy().slice(0, 7); (c.gestiones || []).forEach(function (g) { ya[g.p] = 1; }); for (var i = 0; i < 60 && m.slice(0, 7) <= fin; i++) { if (!ya[m.slice(0, 7)]) L.push(m.slice(0, 7)); m = MK.masMeses(m, 1); } return L.reverse(); }
  function contratos() {
    var K = E0().contratos, pu = E0().puede;
    return '<section class="e2-cd e2-li or-ct"><header><h2>Los contratos</h2></header>' + K.map(function (c) {
      var N = pu ? porAbrir(c) : [], d = [c.documento, c.ruc ? 'RUC ' + c.ruc : '', c.mensual ? D(c.mensual) + ' al mes' : '', c.proceder ? 'del ' + fl(c.proceder, 1) + ' al ' + fl(c.hasta, 1) : '', 'convenio ACH ' + String(c.ach || '').toLowerCase(), 'pagan en ' + c.plazo + ' días hábiles'].filter(Boolean).join(', ');
      return '<div class="or-c"><div><b>' + esc(c.entidad) + '</b><small>' + esc(d) + '</small>' + (!c.proceder ? '<small class="ro">Falta la orden de proceder. Mercadeo la carga en la ficha de la licitación' + (c.refrendo ? ' (refrendo del ' + fl(c.refrendo, 1) + ')' : '') + ', y ahí se puede abrir el primer periodo.</small>' : '') + '</div><div class="or-cb">' + (N.length ? '<select data-e77s="' + esc(c.cod) + '" aria-label="Periodo de ' + esc(c.entidad) + '">' + N.map(function (p) { return '<option value="' + p + '">' + may(mes(p)) + '</option>'; }).join('') + '</select><button class="cb-b" data-e77n="' + esc(c.cod) + '">Abrir el periodo</button>' : '') + (pu ? '<button class="cb-lk" data-e77c="' + esc(c.cod) + '">Datos del cobro</button>' : '') + '</div></div>';
    }).join('') + '</section>';
  }
  function estado() {
    var K = E0().contratos, A = abiertas(), P = gestiones().filter(function (x) { return x.e.paso === 'pagada'; }).sort(function (a, z) { return a.g.pago < z.g.pago ? 1 : -1; }), ord = { bad: 0, warn: 1 }, t = h.r2(A.reduce(function (s, x) { return s + (Number(x.g.monto) || 0); }, 0));
    A.sort(function (a, z) { var p = ord[a.e.aten] == null ? 2 : ord[a.e.aten], q = ord[z.e.aten] == null ? 2 : ord[z.e.aten]; return p - q || (a.g.p < z.g.p ? -1 : 1); });
    var sub = K.length ? pl(K.length, 'contrato con una entidad', 'contratos con entidades') + ' del Estado' + (t ? ', ' + D(t) + ' por cobrar' : '') + '. No suman en la cartera.' : 'Contratos ganados por licitación';
    return '<div class="cb c-pg">' + Car.cab(sub) + (K.length ? (A.length ? '<section class="li or-es">' + A.map(filaE).join('') + '</section>' : '<section class="li or-es"><p class="va">No hay cuentas abiertas con el Estado.</p></section>') + contratos() +
      (P.length ? '<section class="e2-cd e2-li or-es or-pg"><header class="e2-cf"><h2>Ya pagadas<em>' + P.length + '</em></h2><button class="cb-lk" onclick="Ord.pagadas()">' + (S.pag ? 'Ocultar' : 'Ver') + '</button></header>' + (S.pag ? P.map(filaE).join('') : '') + '</section>' : '') + '<p class="or-nt">Los plazos se cuentan en días hábiles, sin descontar feriados.</p>'
      : '<section class="li or-es"><p class="va">Todavía no hay contratos con el Estado. Aparecen aquí cuando Mercadeo pasa a cartera una licitación ganada.</p></section>') + '</div>';
  }

  /* ═══ AJUSTES ═══ */
  function ajustes() {
    var ad = b().esAdmin, H = '<div class="cb c-pg or-aj"><header class="cb-h o-h"><div><h1>Ajustes de Cobros</h1><p>Cómo cobra el sistema, qué escribe la asistente y los datos.</p></div><div class="o-hd">' + Cob3.h.chip() + h.seg('oraj', [['como', 'Cómo cobramos'], ['asi', 'Asistente'], ['dat', 'Datos']], S.aj, 'Ord.aj') + '</div></header>';
    if (S.aj === 'dat') return H + Cag.datos() + '</div>';
    if (S.aj === 'asi') { if (!IA.aj) { cargarIA(); return H + '<section class="e2-cd"><p>Cargando…</p></section></div>'; } return H + (ad ? '<div class="or-as">' + vIAAjustes() + '</div>' : '<section class="e2-cd"><h2>' + esc(IA.aj.nombre || 'La asistente') + '</h2><p>' + (IA.aj.conectada && IA.aj.encendida ? 'Está encendida: redacta los mensajes, y siempre los revisas y los envías tú.' : 'Está apagada.') + ' Los ajustes los cambia el administrador.</p></section>') + '</div>'; }
    var C = b().cfg || {}, L = (b().escalera || []).map(function (e) { return { id: e.id, c: e.c, n: e.n, d: may(String(e.d).replace(/^−?(\d+) a −1 días$/, '$1 días antes').replace(/^-(\d+) a [−-]1 días$/, '$1 días antes')), q: (e.que || []).join('; '), w: e.quien, k: e.cuentas }; });
    return H + '<section class="li or-ec">' + L.map(function (e) { return '<div class="or-l" style="--c:' + e.c + '"><i></i><b>' + esc(e.n) + '</b><span class="or-d">' + esc(e.d) + '</span><span class="or-q">' + esc(may(e.q)) + '</span><span class="or-w"><em>' + esc(e.w) + '</em></span>' + (e.k ? '<button class="cb-lk" onclick="FDEU=\'esc:' + e.id + '\';MK.ir(\'deudores\')">' + pl(e.k, 'cuenta', 'cuentas') + '</button>' : '<span class="or-0">' + (e.id ? 'Ninguna hoy' : '') + '</span>') + (ad ? '<a class="cb-b" href="Configuracion.html#cob">Cambiar</a>' : '') + '</div>'; }).join('') + '</section>' + (ad ? '' : '<p class="or-nt">Los cambia el administrador.</p>') +
      '<details class="e2-cd or-rg"' + (S.rg ? ' open' : '') + ' ontoggle="Ord.S.rg=this.open"><summary>Qué cambia el orden</summary><ul class="e2-pu l">' + ['Las cuentas grandes, desde ' + D(C.cuentaGrande || 1000) + ', se llaman en vez de escribirles cuando toca ofrecer un arreglo.', 'Una promesa detiene los avisos hasta su fecha. Si pasa sin pago, la cuenta sale en el Inicio.', 'Con un acuerdo al día se cobra la cuota y no la deuda. Si una cuota se atrasa ' + (C.diasPlanRoto || 10) + ' días, vuelve a cobrarse todo.', 'Un reclamo detiene el cobro hasta que se anote que quedó resuelto.', 'El último aviso es una carta con ' + (C.plazoAviso || 10) + ' días de plazo. Si vence sin pago ni acuerdo, se pide la suspensión.', 'La suspensión la decide Mercadeo, y reactivar también.'].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></details></div>';
  }

  /* ═══ MENÚ CORTO ═══
     Lo que sale del menú sigue existiendo: es una pestaña o se abre desde la ficha del cliente, y sus direcciones viejas llevan ahí. */
  var PA = { pagadores: 'cartera', asis: '' };
  MK.op.paginas.forEach(function (p) { if (/^(estado|pagadores|planes)$/.test(p.id)) p.oculto = true; if (p.id === 'lote') p.n = 'Cargar'; if (p.id === 'esc') { p.n = 'Ajustes'; p.i = 'ajustes'; } });
  MK.op.paginas = MK.op.paginas.filter(function (p) { return !/^(estado|planes)$/.test(p.id); });
  /* 3.206: Por facturar tiene su lugar en el menú, la primera de Documentos */
  (function () { var L = MK.op.paginas, i = L.map(function (p) { return p.id; }).indexOf('pfac'), x = L.splice(i, 1)[0]; x.i = 'documento'; L.splice(L.map(function (p) { return p.id; }).indexOf('facturas'), 0, x); })();
  function menu() { var a = PA[MK.seccion]; if (a == null) return; ['#mnav', '#mtabs'].forEach(function (s) { var z = $(s); if (!z) return; var x = z.querySelector('a[href="#' + MK.seccion + '"]'), y = a && z.querySelector('a[href="#' + a + '"]'); if (x) x.remove(); if (y) y.classList.add('on'); }); }
  var ir0 = MK.ir; MK.ir = function (id, s) {
    if (id === 'estado') { Car.S.tab = 'est'; id = 'cartera'; }
    if (id === 'asis' && window.IA && IA.pest === 'ajustes') { S.aj = 'asi'; IA.pest = 'chat'; id = 'esc'; }
    var r = ir0.call(this, id, s); menu(); return r;
  };
  var pm = MK.pintarMenu; MK.pintarMenu = function () { pm(); menu(); };
  var pi = MK.op.pintar; MK.op.pintar = function (id) {
    if (id !== 'esc') { pi(id); menu(); return; } if (!MK.base) return; document.body.classList.remove('cb-tapa', 'c-con'); var m = $('#main'); m.innerHTML = ajustes(); h.segs(m);
  };
  /* las direcciones viejas #estado, #planes y #pagos abren su pestaña */
  var h0 = location.hash.slice(1); if (/^(estado|planes|pagos)$/.test(h0)) { var al = MK.op.alCargar; MK.op.alCargar = function () { al.apply(this, arguments); if (!h0) return; if (h0 === 'pagos') { Fac.S.fil = 'lpag'; MK.seccion = 'facturas'; } else { Car.S.tab = h0 === 'planes' ? 'pla' : 'est'; MK.seccion = 'cartera'; } h0 = ''; }; }

  window.Ord = { S: S, estado: estado, abiertas: function () { return abiertas().length; }, aj: function (t) { S.aj = t; MK.repintar(); }, pagadas: function () { S.pag = !S.pag; var y = scrollY; MK.repintar(); scrollTo(0, y); } };
  if (MK.base) { MK.pintarMenu(); MK.repintar(); }
})();
