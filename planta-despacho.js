/* ═══ Planta · despacho ═══ prefijo dp-. No se vuelve a pesar: se eligen ciclos ya pesados y etiquetados, sale el manifiesto para el relleno
   y el despacho se cierra cuando se anota el recibo que dieron allá. */
(function () {
  var S = PN.S, F = PN.F, ic = MK.ic, esc = MK.esc, num = PN.num, kg = PN.kg, pl = PN.pl, h12 = PN.h12, HOY = PLD.HOY, b = PN.Z.b, su = function (L, g) { return L.reduce(function (a, x) { return a + (g(x) || 0); }, 0); };
  var ver = function (id) { return S.viajes.filter(function (v) { return v.id === id; })[0]; }, bolsas = function (v) { return su(v.ci.map(PN.ciclo), function (c) { return (c.bb || []).length; }); }, co = function (id) { return id.replace(/^SAL-\d+-/, ''); };
  /* por qué un ciclo no puede salir */
  var porque = function (c) { return c.st === 'vial' ? 'Espera la prueba biológica' : c.st === 'retenido' ? c.motivo ? c.motivo.replace('No puede salir: ', '').replace(/^./, function (x) { return x.toUpperCase(); }) : 'La cinta no cambió' : c.st === 'revision' ? c.det ? 'Lo detuvo el supervisor' : 'En revisión' : c.kgA == null && c.kgS == null ? 'Falta pesarlo al salir' : !c.tri ? 'Falta triturarlo' : 'Falta cerrar el peso de sus Big Bag'; };
  var fuera = function (d) { return d.cua.filter(function (c) { return !c.esp && d.listos.indexOf(c) < 0; }); };

  F.despacho = function () {
    var d = PN.D(), L = d.listos, su_ = function (o) { return su(L.filter(function (c) { return (o.ci || []).indexOf(c.n) >= 0; }), function (c) { return c.kgS; }); };
    return { t: 'Despacho ' + S.sigSalida, n: 'Preparar un despacho', i: 'camion', ok: 'Guardar y ver el manifiesto', no: L.length ? '' : 'No hay ciclos listos para salir.', campos: [
      { k: 'ci', c: 'Ciclos que salen', t: '¿Qué ciclos salen?', tipo: 'lotes', de: L, no: fuera(d).map(function (c) { return [c.n, porque(c)]; }), bb: 1, def: function () { return L.map(function (c) { return c.n; }); }, pie: function (o) { var n = su(L.filter(function (c) { return (o.ci || []).indexOf(c.n) >= 0; }), function (c) { return (c.bb || []).length; }); return '<b>' + kg(su_(o)) + '</b> en ' + pl(n, 'Big Bag', 'Big Bag') + ', según sus etiquetas'; } },
      { k: 've', c: 'Vehículo', t: '¿En qué camión sale?', tipo: 'op', def: function () { return S.camiones.length === 1 ? S.camiones[0] : ''; }, ops: S.camiones.map(function (c) { return [c, c, '', 'camion']; }) },
      { k: 'co', c: 'Conductor', t: '¿Quién lo lleva?', tipo: 'op', ops: S.conductores.map(function (c) { return [c, c, '', 'persona']; }) },
      { k: 'ob', c: 'Observaciones', t: '¿Algo que anotar en el manifiesto?', tipo: 'txt', opc: true, ej: 'Sale en el manifiesto' }, PN.horaC('¿A qué hora sale?')],
      guarda: function (o) {
        var id = 'SAL-2026-00' + S.sigSal++, k = su_(o); o.ci.forEach(function (n) { var c = PN.ciclo(n); c.st = 'salio'; c.sal = id; }); S.viajes.push({ id: id, f: HOY, h: h12(o.h), veh: o.ve, con: o.co, ci: o.ci.slice().sort(), kg: k, bas: k, rec: '', kr: null, obs: o.ob || '' });
        PN.hecho(id + ' salió con ' + kg(k), 'camion', o.h); setTimeout(function () { if (ver(id) && !document.getElementById('pl-panel')) PN.salida(id); }, 700); return id + ' con ' + kg(k) + '. Imprime el manifiesto para el relleno'; } };
  };
  F.recibo = function (id) {
    var v = ver(id); return { t: 'Recibo del relleno, ' + id, n: 'Anotar un recibo del relleno', i: 'documento', ok: 'Guardar y cerrar el despacho', campos: [
      { k: 'r', c: 'Número de recibo', t: '¿Qué número tiene el recibo?', tipo: 'txt', ej: 'R-20512' },
      { k: 'kg', c: 'Kilos que pesó el relleno', t: '¿Cuántos kilos pesó el relleno?', tipo: 'num', u: 'kg', dec: 1, opc: true, ay: 'De la planta salieron ' + kg(v.kg) + '.', av: function (x) { if (!x) return null; var p = (x - v.kg) / v.kg * 100; return Math.abs(p) > 5 ? ['warn', 'Difiere ' + num(Math.abs(p), 1) + ' % de lo que salió. Revisa el número.'] : ['ok', 'Diferencia de ' + num(Math.abs(p), 1) + ' %.']; } },
      { k: 'fo', c: 'Foto del recibo', t: 'Toma una foto del recibo', tipo: 'foto', opc: true }],
      guarda: function (o) { v.rec = o.r; v.kr = +o.kg || null; v.fo = o.fo || ''; v.fr = HOY; PN.hecho('Recibo ' + o.r + ', cierra ' + id, 'documento'); return id + ' cerrado con el recibo ' + o.r; } };
  };

  /* ── el manifiesto, y a la impresora ── */
  PN.salida = function (id) {
    var v = ver(id); PN.panel('pv-lib ac dp-m', '<header class="pl-ch"><div><b>Manifiesto ' + id + '</b><small>' + PN.fe(v.f) + ', ' + kg(v.kg) + ' en ' + pl(bolsas(v), 'Big Bag', 'Big Bag') + '</small></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu"><div class="ac-ho"></div></div><footer class="pl-pf">' + (v.rec ? '<button type="button" class="pv-b" onclick="PN.cerrar()">Cerrar</button>' : '<button type="button" class="pv-b" onclick="PN.cerrar();PN.abrir(\'recibo\',\'' + id + '\')">Anotar el recibo</button>') + '<button type="button" class="pv-b pri" onclick="PN.imprime(\'' + id + '\')">' + ic('imprimir', 18) + 'Imprimir</button></footer>');
    PN.hojaSalida(document.querySelector('.dp-m .ac-ho'), v);
  };
  PN.imprime = function (id) {
    var v = ver(id), ya = 0, si = function () { ya = 1; if (v) v.imp = 1; }; window.addEventListener('beforeprint', si, { once: true }); try { window.print(); } catch (e) {}
    setTimeout(function () { window.removeEventListener('beforeprint', si); if (!ya) MK.aviso('Aquí no se abre la impresora. Ábrelo en otra pestaña para imprimirlo.'); }, 700);
  };

  /* ── la ficha del viaje ── */
  PN.viaje = function (id) {
    var v = ver(id), li = function (ok, a, z) { return '<li class="' + (ok ? 'ya' : '') + '"><b>' + a + '</b><span>' + z + '</span></li>'; };
    PN.panel('pl-lado', '<header class="pl-ch"><div><b>' + id + '</b><small>' + PN.fe(v.f) + ', ' + v.h + '</small></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu"><div class="pl-lk1"><strong>' + num(v.kg) + '<small>kg</small></strong>' + (v.rec ? PN.tag('Cerrado', 'ok', 'check') : PN.tag('Falta el recibo', 'warn', 'documento')) + '</div><ol class="pl-hi">' + li(1, 'Salió de la planta', 'Ciclos ' + v.ci.join(', ') + ', ' + pl(bolsas(v), 'Big Bag', 'Big Bag') + '. ' + v.veh + ', ' + esc(v.con)) + li(1, 'Manifiesto', '<button type="button" class="po-lk" onclick="PN.salida(\'' + id + '\')">Ver e imprimir</button>') + li(!!v.rec, 'Recibo del relleno', v.rec ? esc(v.rec) + (v.kr ? '. Pesó ' + kg(v.kr) + ', ' + num(Math.abs(v.kr - v.kg)) + ' kg de diferencia' : '') : 'Se anota al volver') + '</ol>' + (v.fo ? '<h4>Foto del recibo</h4><img class="ac-f" src="' + v.fo + '" alt="Foto del recibo">' : '') + '</div>' + (v.rec ? '' : '<footer class="pl-pf"><button type="button" class="pl-b pri" onclick="PN.abrir(\'recibo\',\'' + id + '\')">Anotar el recibo</button></footer>'));
  };

  /* ── la página ── */
  PN.H.cua = function (d) {
    var L = d.listos, N = fuera(d), V = S.viajes.slice().reverse(), P = V.filter(function (v) { return !v.rec; }), k = su(L, function (c) { return c.kgS; }), ac = { vial: ["PN.ir('bio')", 'Ver la prueba'], retenido: ["PN.abrir('retenido',#)", 'Decidir'], revision: ["PN.abrir('revisar',#)", 'Revisar'] }, tile = PN.tile, xk = V.filter(function (v) { return v.kr; }), dif = su(xk, function (v) { return v.kg - v.kr; });
    return ['Despacho', '<div class="dc dos"><section class="dq"><h3>En la pista de salida</h3><strong>' + (L.length ? kg(k) : 'Nada') + '</strong><p>' + (L.length ? 'Con su etiqueta puesta, esperando el despacho.' : 'Cuando un ciclo quede liberado aparece aquí.') + '</p>' + L.map(function (c) { return '<button type="button" class="dl" onclick="PN.lote(' + c.n + ')"><b>' + c.n + '</b><span>' + pl((c.bb || []).length, 'Big Bag', 'Big Bag') + ', tratado ' + PN.fe(c.f).toLowerCase() + '</span><em>' + kg(c.kgS) + '</em></button>'; }).join('') + (L.length ? b(ic('camion', 18) + 'Preparar despacho', "PN.abrir('despacho')", 1) : '') + '</section>' +
      '<section class="dq"><h3>Todavía no pueden salir</h3><strong>' + (N.length ? kg(su(N, PN.kgDe)) : 'Nada') + '</strong><p>' + (N.length ? 'Se bloquean solos hasta resolverse.' : 'Ningún ciclo detenido.') + '</p>' + N.map(function (c) { var a = ac[c.st] || (!c.tri ? [c.kgA == null ? "PN.abrir('sale',#)" : "PN.ir('tri')", c.kgA == null ? 'Pesar' : 'Ver'] : ["PN.ir('tri')", 'Ver']); return '<div class="dl2 ' + (c.st === 'retenido' ? 'bad' : '') + '"><button type="button" onclick="PN.lote(' + c.n + ')"><b>' + c.n + '</b><span>' + esc(porque(c)) + '</span></button>' + b(a[1], a[0].replace('#', c.n)) + '</div>'; }).join('') + '</section></div>' +
      (P.length ? '<section class="dp-p"><h3>Falta el recibo del relleno</h3>' + P.map(function (v) { return '<div><button type="button" onclick="PN.viaje(\'' + v.id + '\')"><b>' + v.id + '</b><span>' + PN.fe(v.f) + ', ' + kg(v.kg) + ' en ' + pl(bolsas(v), 'Big Bag', 'Big Bag') + '</span></button><ol><li class="ya">' + ic('check', 14) + 'Salió</li><li class="ya">' + ic('check', 14) + 'Manifiesto</li><li class="aq">Recibo</li></ol><p>' + b(ic('imprimir', 17) + 'Manifiesto', "PN.salida('" + v.id + "')") + b('Anotar el recibo', "PN.abrir('recibo','" + v.id + "')", 1) + '</p></div>'; }).join('') + '</section>' : '') +
      '<div class="rc-ks">' + tile('Despachado en ' + PLD.mes() + '', num(d.desp), 'kg', 'En ' + pl(V.length, 'viaje', 'viajes')) + tile('Hoy', num(PN.delDia(HOY).des), 'kg', PN.delDia(HOY).des ? 'Ya salió' : 'Nada ha salido todavía') + tile('Merma', num(d.merma / Math.max(1, su(PN.delMes(), function (c) { return c.kgS == null ? 0 : c.kgE; })) * 100, 1), '%', 'Entre lo que entra y lo que sale') + tile('En la planta', num(d.kgCua), 'kg', 'Tratados que no han salido') + tile('Planta contra relleno', (dif < 0 ? '+' : '−') + num(Math.abs(dif)), 'kg', 'En ' + pl(xk.length, 'viaje pesado', 'viajes pesados') + ' allá') + '</div>' +
      '<div class="pg-g"><section class="pg-12 rc-tb"><h3>Despachos</h3><div class="pv-lib"><table class="dp-t"><thead><tr><th>Salida</th><th>Fecha</th><th>Ciclos</th><th>Planta<small>kg</small></th><th>Relleno<small>kg</small></th><th>Recibo</th><th>Manifiesto</th></tr></thead><tbody>' + V.map(function (v) { return '<tr onclick="PN.viaje(\'' + v.id + '\')"><td><button type="button">' + co(v.id) + '</button></td><td>' + PN.fe(v.f) + '</td><td>' + v.ci.join(', ') + '</td><td>' + num(v.kg) + '</td><td>' + (v.kr ? num(v.kr) : '—') + '</td><td>' + (v.rec ? esc(v.rec) : PN.tag('Falta', 'warn', 'reloj')) + '</td><td><button type="button" class="po-lk" onclick="event.stopPropagation();PN.salida(\'' + v.id + '\')">Ver</button></td></tr>'; }).join('') + '</tbody></table></div></section></div>', '', '', 1];
  };
})();
