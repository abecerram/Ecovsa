/* ═══ Dirección · la planta ═══ api 3.219 · prefijo dq-
   Lo que gerencia necesita saber de la planta, en palabras. Llega ya resumido de api_dirPlanta; aquí no se guarda nada.
   Si el servidor no responde, la página queda como antes, con los indicadores de siempre. */
var DP = (function () {
  var D = null, pide = false, visto = 0, esc = function (s) { return MK.esc(s); }, ic = function (n, s) { return MK.ic(n, s || 16); };
  var num = function (v, d) { return MK.num(v || 0, d || 0); }, ki = function (v) { return num(Math.round(v || 0)); }, pl = function (n, a, b) { return num(n) + ' ' + (n === 1 ? a : b); }, une = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]; };
  var mesN = function (m) { return MK.mesNombre(m).split(' ')[0].toLowerCase(); }, may = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  function hora(t) { if (!t) return ''; var h = +t.slice(0, 2); return (h % 12 || 12) + ':' + t.slice(3) + (h < 12 ? '\u00a0a.\u00a0m.' : '\u00a0p.\u00a0m.'); }
  function trae() {
    if (pide || Date.now() - visto < 6e4) return; pide = true;
    MK.api('api_dirPlanta', MK.pinUso()).then(function (r) { pide = false; visto = Date.now(); if (r && r.ok) { D = r; MK.repintar(); if (window.cuentaModulo) cuentaModulo(); } }, function () { pide = false; visto = Date.now(); });
  }

  /* ── ahora mismo ── */
  function ahora() {
    var a = D.ahora, z = a.zona, cic = z > 0 ? Math.max(1, Math.ceil(z / D.cap)) : 0, aut = a.aut, L = [['Autoclave', aut.kg, aut.n ? 'Tratando el ciclo ' + aut.n + '. Termina a las ' + hora(aut.fin) : aut.cargado ? 'Cargado, por empezar' : 'Libre'], ['Por triturar', a.tri.kg, a.tri.n.length ? pl(a.tri.n.length, 'ciclo ya tratado', 'ciclos ya tratados') : 'Nada en espera'], ['En revisión', a.cua.kg, a.cua.n.length ? 'No sale hasta tener el visto bueno' : 'Nada detenido'], ['Listo para salir', a.pis.kg, a.pis.n.length ? pl(a.pis.n.length, 'ciclo espera', 'ciclos esperan') + ' el viaje al relleno' : 'Nada por despachar']];
    var tot = a.t || 0, b = [z || 0].concat(L.map(function (x) { return x[1]; }));
    return '<section class="dq-a"><img src="fotos-planta/e-aut' + (aut.n || aut.cargado ? '-ab' : '-vac') + '.webp" alt="El autoclave, el equipo que mata los gérmenes con vapor" width="1600" height="750"><div class="iz"><h3>Ahora mismo <em>' + (a.abierta ? 'planta abierta' : 'planta cerrada') + '</em></h3><div class="gr">' + (z == null ? '<strong class="tx">Sin contar</strong><p>La planta todavía no ha pesado lo que hay en el contenedor.</p>' : '<strong>' + ki(z) + ' <small>kilos</small></strong><p>' + (z > 0 ? 'esperan tratamiento. Alcanza para ' + pl(cic, 'ciclo', 'ciclos') + ' del autoclave.' + (a.sinContar ? ' Falta contar lo que ya había.' : '') : 'No queda nada por tratar.') + '</p>') + '</div></div>' +
      '<div class="ab"><div class="ba" aria-hidden="true">' + (tot ? b.map(function (v, i) { return v ? '<i class="c' + i + '" style="flex:' + v + '"></i>' : ''; }).join('') : '') + '</div><dl>' + L.map(function (x, i) { return '<div class="c' + (i + 1) + '"><dt>' + x[0] + '</dt><dd>' + (x[1] ? ki(x[1]) + ' <small>kilos</small>' : '—') + '</dd><span>' + x[2] + '</span></div>'; }).join('') + '</dl></div></section>';
  }

  /* ── el mes, contra el mismo tramo del anterior ── */
  function delMes(m) {
    var i = -1; D.meses.forEach(function (x, k) { if (x.m === m) i = k; }); var hoy = m === D.hoy.slice(0, 7), o = D.meses[i], p = hoy ? D.igual : D.meses[i - 1]; if (!o) return '<section class="dx-s"><h3>' + may(MK.mesNombre(m)) + '</h3><p class="dq-no">De ese mes no hay registros de la planta.</p></section>';
    var ult = D.meses.slice(Math.max(0, i - 5), i + 1), f = function (k) { return function (x) { return x[k]; }; };
    var K = [['a', 'Llegó a la planta', o.rec, 'kilos', pl(o.act, 'entrega', 'entregas') + ' de los camiones', f('rec')], ['n', 'Ciclos hechos', o.cic, '', 'Cada ciclo es una tanda en el autoclave', f('cic')], ['b', 'Se trató', o.tra, 'kilos', o.cic ? 'Unos ' + ki(o.tra / o.cic) + ' kilos por ciclo' : 'Sin ciclos', f('tra')], ['c', 'Salió al relleno', o.des, 'kilos', pl(o.via, 'viaje', 'viajes'), f('des')]];
    var queda = Math.max(0, o.rec - o.tra), cien = o.rec ? Math.min(100, Math.round(o.tra / o.rec * 100)) : 0;
    return '<section class="dx-s dq-m"><h3>' + may(MK.mesNombre(m)) + (hoy ? ', hasta hoy' : '') + '</h3><div class="dq-k">' + K.map(function (k) { var v0 = p ? k[5](p) : null, d = v0 ? (k[2] - v0) / v0 * 100 : null, mx = Math.max.apply(null, [1].concat(ult.map(k[5])));
      return '<article class="' + k[0] + '"><h4>' + k[1] + '</h4><strong>' + ki(k[2]) + (k[3] ? ' <small>' + k[3] + '</small>' : '') + '</strong><p>' + k[4] + '</p><span class="vs">' + (d == null ? 'Sin mes anterior para comparar' : Math.abs(d) < .5 ? 'Igual que en ' + mesN(p.m) : '<b>' + num(Math.abs(d)) + ' % ' + (d > 0 ? 'más' : 'menos') + '</b> que en ' + mesN(p.m)) + (d != null && hoy && D.dia < 28 ? ' a esta fecha' : '') + '</span><div class="mi" aria-hidden="true">' + ult.map(function (x, n) { return '<i' + (n === ult.length - 1 ? ' class="on"' : '') + ' style="height:' + Math.max(k[5](x) ? 6 : 0, k[5](x) / mx * 100) + '%"></i>'; }).join('') + '</div></article>'; }).join('') + '</div>' +
      (o.rec ? '<p class="dq-f"><span class="r" aria-hidden="true"><i style="width:' + cien + '%"></i></span><span>' + (o.tra > o.rec * 1.005 ? 'Se trató <b>más de lo que llegó</b>: la planta bajó lo que tenía acumulado.' : queda < o.rec * .02 ? 'Se trató <b>todo lo que llegó</b> en el mes.' : 'De cada 100 kilos que llegaron se trataron <b>' + cien + '</b>. ' + (hoy ? 'Faltan' : 'Quedaron') + ' <b>' + ki(queda) + ' kilos</b> por tratar.') + '</span></p>' : '') + '</section>';
  }

  /* ── con qué se trabaja y cuánto se gasta ── */
  var PAL = { ok: 'Bien', warn: 'Queda poco', bad: 'Hay que pedir', nd: 'Sin medir' };
  function insumos(m) {
    var S = D.sumi, I = D.ins, nd = I.filter(function (x) { return x.est === 'nd'; }), ma = I.filter(function (x) { return x.est === 'bad' || x.est === 'warn'; }), ok = I.filter(function (x) { return x.est === 'ok'; }), G = D.gasto, k = -1; G.forEach(function (g, i) { if (g.m === m) k = i; });
    var g = G[k] || { s: 0, i: 0 }, t = g.s + g.i, U = G.slice(Math.max(0, k - 5), k + 1), mx = Math.max.apply(null, [1].concat(U.map(function (x) { return x.s + x.i; }))), hay = G.some(function (x) { return x.s + x.i > 0; });
    var c = function (x) { return x.q == null ? 'Sin medir' : x.pct != null ? num(x.pct) + ' % del tanque' : pl(x.q, x.u.replace(/s$/, ''), x.u); };
    return '<section class="dq-2"><div class="dq-c"><h3>¿Hay con qué trabajar?</h3><ul class="su">' + S.map(function (x) { return '<li class="' + x.est + '"><b>' + esc(x.n) + '</b><span>' + c(x) + '</span><u aria-hidden="true"><i style="width:' + (x.pct != null ? Math.max(2, Math.min(100, x.pct)) : x.q == null ? 0 : 100) + '%"></i></u>' + (x.est === 'warn' || x.est === 'bad' ? '<em>' + (x.ped ? 'Ya está pedido' : PAL[x.est]) + '</em>' : '') + '</li>'; }).join('') + '</ul>' +
      '<p class="ins">' + (I.length && nd.length === I.length ? 'Los insumos, como guantes y bolsas, todavía no se han contado.' : ma.length ? '<b>Insumos:</b> queda poco de ' + esc(une(ma.map(function (x) { return x.n.toLowerCase(); }))) + '.' + (ma.every(function (x) { return x.ped; }) ? ' Ya están pedidos a Compras.' : '') : '<b>Insumos:</b> ' + (ok.length === 1 ? 'el que se lleva está' : 'los ' + ok.length + ' que se llevan están') + ' en orden.' + (nd.length ? ' Falta contar ' + nd.length + '.' : '')) + '</p></div>' +
      '<div class="dq-c"><h3>Lo que se gastó en operar</h3>' + (hay ? '<strong class="gn"><small>B/.</small> ' + num(t, 2) + '</strong><p class="gt">en ' + mesN(m) + '. Gas, diésel y agua: B/. ' + num(g.s, 2) + '. Insumos: B/. ' + num(g.i, 2) + '.</p><div class="gb" aria-hidden="true">' + U.map(function (x, i) { return '<span' + (i === U.length - 1 ? ' class="on"' : '') + '><i style="height:' + (x.s + x.i) / mx * 100 + '%"></i><small>' + mesN(x.m).slice(0, 3) + '</small></span>'; }).join('') + '</div>' + (D.sinPrecio.length ? '<p class="nt">No incluye ' + pl(D.sinPrecio.length, 'cosa que todavía no tiene', 'cosas que todavía no tienen') + ' precio anotado.</p>' : '') : '<strong class="gn tx">Todavía no se puede decir</strong><p class="gt">' + (D.sinPrecio.length === S.length + I.length ? 'En Planta falta anotar cuánto cuesta cada suministro e insumo.' : 'Aparece cuando la planta registre lo que consume.') + '</p>') + '</div></section>';
  }

  /* ── lo que pide atención ── */
  function atender() {
    return '<section class="dx-s dq-at"><h3>Qué necesita atención</h3>' + (D.atender.length ? '<ul>' + D.atender.map(function (x) { return '<li class="' + x.e + '"><span class="ico">' + ic(x.i, 18) + '</span><span><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></span></li>'; }).join('') + '</ul>' : '<div class="dt-va"><span class="dt-ic ok">' + ic('check', 18) + '</span><span><b>Nada pendiente</b><span>Los equipos, los papeles y las pruebas están al día.</span></span></div>') +
      (D.sinMedir.length ? '<p class="nt">La planta todavía está llenando su inventario. Falta ' + esc(une(D.sinMedir)) + '.</p>' : '') + '</section>';
  }

  return {
    trae: trae, listo: function () { return !!D; },
    /* m: el mes que se está mirando; hoy: si es el mes en curso */
    pinta: function (m, hoy) { trae(); return D ? (hoy ? ahora() : '') + delMes(m) + (hoy ? atender() : '') + insumos(m) : ''; },
    /* la respuesta de «¿La planta trabaja bien?»: trata y no hay nada grave */
    responde: function (r) {
      if (!D || r.c.nd || !(r.c.v > 0) || !r.c.hoy) return r; var g = D.atender.filter(function (x) { return x.e === 'bad'; }), pa = g.filter(function (x) { return x.para; });
      if (pa.length) { r.est = 'bad'; r.t = 'No, hay un equipo parado'; } else if (r.est === 'sr' || r.est === 'ok') { r.est = g.length ? 'warn' : 'ok'; r.t = g.length ? 'Sí, con ' + (g.length === 1 ? 'un pendiente' : g.length + ' pendientes') : 'Sí'; }
      if (D.igual && D.igual.tra) { r.c.a = Math.round(D.igual.tra); r.c.d = r.c.v - r.c.a; r.c.igual = Math.abs(r.c.d) < r.c.a * .005; r.c.bien = r.c.d > 0; }   // el mismo tramo del mes anterior, como en las tarjetas
      r.g = []; r.nota = g.map(function (x) { return esc(x.t) + '.'; }).join(' '); return r;
    },
    asuntos: function () { return D ? D.atender.filter(function (x) { return x.e === 'bad'; }).map(function (x, n) { return { id: 'q' + n, zona: 'planta', pre: 'plt', u: 0, t: x.t, por: x.d, area: 'Planta' }; }) : []; }
  };
})();
