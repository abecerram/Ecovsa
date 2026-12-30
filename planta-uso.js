/* ═══ Planta · horas y consumo ═══ prefijo us-. Cada máquina tiene su encendido, sus horas y lo que gasta.
   El ciclo enciende y apaga solo lo que le toca; lo demás se marca con un toque. */
(function () {
  var S = PN.S, F = PN.F, ic = MK.ic, esc = MK.esc, num = PN.num, h12 = PN.h12, dur = PN.dur, E = PN.eq, FOTO = 'fotos-planta/';
  Object.assign(MK.ICONOS, { encender: '<path d="M12 3v9"/><path d="M6.300 6.800a8 8 0 1 0 11.400 0"/>', ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>' });
  var MAQ = PN.MAQ = ['ele', 'cal', 'aut', 'com', 'tri', 'mon'], b = PN.Z.b;
  var n1 = function (v) { return num(v, v % 1 ? 1 : 0); };
  /* mientras la trituradora marcha, su ciclo dice «Triturando» */
  PN.EST.triturando = ['Triturando', 'info', 'ajustes']; var es0 = PN.estado; PN.estado = function (c) { return S.on.tri != null && c.st === 'listo' && !c.tri && c === PN.D().porTri[0] ? PN.EST.triturando : es0(c); };
  /* ── horas ── */
  PN.on = function (id) { return S.on[id] != null; };
  PN.minHoy = function (id) { return S.us.filter(function (u) { return u.id === id && u.f === PLD.HOY; }).reduce(function (a, u) { return a + u.b - u.a; }, 0) + (PN.on(id) ? Math.max(0, S.now - S.on[id]) : 0); };
  PN.minMes = function (id) { return S.us.filter(function (u) { return u.id === id; }).reduce(function (a, u) { return a + u.b - u.a; }, 0) + (PN.on(id) ? Math.max(0, S.now - S.on[id]) : 0) + (S.ext[id] || 0) * 60; };
  PN.horo = function (id) { return (id === 'ele' ? S.horoEle : S.hor[id]) + (PN.on(id) ? Math.max(0, S.now - S.on[id]) / 60 : 0); };
  PN.foto = PN.foto || 0; PN.fotoE = function (id, m) { var f = (E(id).fo || [])[0]; return f ? FOTO + f[0] + (m ? '-m' : '') + '.webp' : ''; };
  var prende = PN.prende = function (id, h) { if (S.dia && S.dia.a == null) S.dia.a = h == null ? S.now : h; if (!PN.on(id)) S.on[id] = h == null ? S.now : h; };
  var apaga = PN.apaga = function (id, h, r) { if (!PN.on(id)) return 0; h = h == null ? S.now : h; var a = Math.min(S.on[id], h), m = h - a; if (m > 0) S.us.push({ id: id, f: PLD.HOY, a: a, b: h, r: r || 'Marcado a mano' }); delete S.on[id]; if (id === 'ele') S.horoEle = +(S.horoEle + m / 60).toFixed(1); else S.hor[id] = +(S.hor[id] + m / 60).toFixed(1); return m; };
  var cambia = function (fn) { var fo = JSON.stringify(S), m = fn(); PN.antes = fo; PN.antesEst = PN.est; PN.cuenta(); MK.repintar(); PN.luego(m); };
  /* un toque: enciende o apaga. No maneja la máquina, anota lo que hizo la persona */
  PN.alterna = function (id) {
    var e = E(id), p = PN.D().proc;
    if (PN.on(id)) {
      if (id === 'aut') { PN.abrir('terminar', p.n); return; }
      if (p && /^(ele|cal|com)$/.test(id)) { PN.abrir('apagar', id); return; }
      if (id === 'ele') { var o = MAQ.filter(function (x) { return x !== 'ele' && x !== 'mon' && PN.on(x); }); if (o.length) { MK.aviso('Apaga primero: ' + o.map(function (x) { return E(x).n.toLowerCase(); }).join(', ') + '.'); return; } }
      cambia(function () { var m = apaga(id); PN.hecho(e.n + ' apagada, ' + dur(m), 'encender'); return e.n + ': trabajó ' + dur(m); }); return;
    }
    if (PN.fuera(id)) { MK.aviso(e.n + ' está fuera de servicio. Cierra la falla primero.'); return; }
    if (id === 'aut') { PN.focoPon('carga'); PN.ir('tra'); return; }
    cambia(function () { var ex = id !== 'ele' && id !== 'mon' && !PN.on('ele'); if (ex) prende('ele'); prende(id); PN.hecho(e.n + ' en marcha', 'encender'); return e.n + ' en marcha desde las ' + h12(S.now) + (ex ? ' También la planta eléctrica' : ''); });
  };
  /* apagar algo con un ciclo adentro no es normal: queda el motivo */
  F.apagar = function (id) { var e = E(id), p = PN.D().proc; return { t: 'Apagar: ' + e.n.toLowerCase(), n: 'Apagar una máquina', i: 'encender', ok: 'Anotar el apagado', av: p ? 'El ciclo ' + p.n + ' está en marcha. Si se corta el vapor o la luz, puede no cumplir la receta.' : '', campos: [{ k: 'm', c: 'Motivo', t: '¿Por qué se apaga?', tipo: 'op', ops: [['Se fue la luz', 'Se fue la luz', '', 'rayo'], ['Falló', 'Falló', 'Queda reportada como falla', 'alerta', 'bad'], ['Se marcó mal', 'Se marcó mal', 'No estaba encendida', 'lapiz']] }, PN.horaC('¿A qué hora se apagó?')],
    guarda: function (o) { if (o.m === 'Se marcó mal') { delete S.on[id]; return e.n + ': se quitó el encendido'; } var m = apaga(id, o.h, o.m); if (o.m === 'Falló') S.fallas.unshift({ id: 'FAL-2026-0' + S.sigFal++, eq: id, f: PLD.HOY, h: o.h, que: 'Se apagó durante el ciclo ' + (p ? p.n : ''), uso: 'cu', o: '', por: 'Supervisor Demo', cierre: null }); PN.hecho(e.n + ' apagada. ' + o.m, 'encender', o.h); return e.n + ' apagada. Trabajó ' + dur(m); } }; };

  /* ── los registros del ciclo mueven los encendidos ── */
  var ant = function (k, fn) { var f0 = F[k]; F[k] = function (a) { var G = f0(a); fn(G, a); return G; }; }, trasG = function (G, fn) { var g = G.guarda; G.guarda = function (o) { var m = g(o); fn(o); return m; }; };
  ant('iniciar', function (G) { trasG(G, function (o) { ['ele', 'cal', 'com'].forEach(function (x) { prende(x, o.h); }); if (PN.on('mon')) apaga('mon', o.h, 'Carga del ' + o.n); S.on.aut = o.h; }); });
  ant('terminar', function (G, n) { trasG(G, function (o) { ['aut', 'cal', 'com'].forEach(function (x) { apaga(x, o.h, 'Ciclo ' + n); }); }); });
  /* ── lo que gasta cada máquina ── */
  PN.gasto = function (id) {
    var G = PN.ins('Gas LP'), X = PN.die(), M = PN.ins('Cilindro del montacargas'), d = PN.D(), h = PN.minMes(id) / 60;
    return id === 'cal' ? [['Gas LP', num(G.g, 1), '% del tanque', 'medido en el tanque'], ['Agua', num(S.aguaMes, 1), 'm³', 'medida en el medidor']] : id === 'ele' ? [['Diésel', num(X.g), 'galones', num(X.g / Math.max(1, h), 1) + ' por hora']] : id === 'tri' ? [['Electricidad', num(h * 26.4), 'kWh', 'como máximo, por los 26.4 kW de la placa'], ['Triturado', num(PN.delMes().filter(function (c) { return c.tri; }).reduce(function (a, c) { return a + (c.kgS || c.kgE); }, 0)), 'kg', '']] : id === 'com' ? [['Electricidad', num(h * 2.8), 'kWh', 'calculada con el motor de 3.7 HP']] : id === 'mon' ? [['Gas LP', num(M.g), M.g === 1 ? 'cilindro' : 'cilindros', 'uno cada ' + num(h / Math.max(1, M.g), 1) + ' h']] : id === 'inc' ? [['Pruebas', num(S.bio.P.length), '', 'en ' + PLD.A]] : id === 'aut' ? [['Tratado', num(d.tratado), 'kg', 'en ' + PLD.mes() + '']] : id === 'bas' ? [['Pesadas', num(PN.delMes().reduce(function (a, c) { return a + (c.pes || []).length + (c.pss || []).length + (c.bb || c.bp || []).length; }, 0)), '', 'carros y Big Bag']] : [];
  };

  /* ── interruptor ── */
  PN.inter = function (id) { var on = PN.on(id), fu = PN.fuera(id); return '<button type="button" class="us-in" role="switch" aria-checked="' + on + '" aria-label="' + E(id).n + '" onclick="PN.alterna(\'' + id + '\')"' + (fu ? ' data-fu="1"' : '') + '><i></i></button>'; };
  PN.encE = function (id) { return PN.on(id) ? '<span class="us-on"><i></i>Encendid' + (/^(aut|com|mon|tri)$/.test(id) ? 'o' : 'a') + '<span> hace <b data-us="' + id + '">' + dur(S.now - S.on[id]) + '</b></span></span>' : PN.fuera(id) ? '<span class="us-of mal">Fuera de servicio</span>' : '<span class="us-of">Apagad' + (/^(aut|com|mon|tri)$/.test(id) ? 'o' : 'a') + '</span>'; };
  var A0 = 360, A1 = 1080, X = function (m) { return Math.max(0, Math.min(100, (m - A0) / (A1 - A0) * 100)); };
  function linea() {
    return '<div class="us-li"><div class="us-ej"><span></span><div>' + [6, 8, 10, 12, 14, 16, 18].map(function (h) { return '<i style="left:' + X(h * 60) + '%">' + (h % 12 || 12) + (h < 12 ? ' a. m.' : ' p. m.') + '</i>'; }).join('') + '</div><span>Hoy</span><span></span></div>' + MAQ.map(function (id) {
      var L = S.us.filter(function (u) { return u.id === id && u.f === PLD.HOY; }), on = PN.on(id), fo = PN.fotoE(id, 1), ti = function (a, z, r) { return h12(a) + ' a ' + (z ? h12(z) : 'ahora') + ', ' + r; };
      return '<div class="us-fi' + (on ? ' on' : '') + '"><button type="button" class="us-eq" onclick="PN.eqD(\'' + id + '\')">' + (fo ? '<img src="' + fo + '" alt="">' : '<span>' + ic(E(id).i, 20) + '</span>') + '<span><b>' + E(id).n + '</b>' + PN.encE(id) + '</span></button><div class="us-tr">' + L.map(function (u) { return '<i tabindex="0" style="left:' + X(u.a) + '%;width:' + (X(u.b) - X(u.a)) + '%" data-t="' + esc(ti(u.a, u.b, u.r)) + '"></i>'; }).join('') + (on ? '<i class="vi" tabindex="0" data-vi="' + id + '" style="left:' + X(S.on[id]) + '%;width:' + Math.max(.6, X(S.now) - X(S.on[id])) + '%" data-t="' + esc(ti(S.on[id], 0, 'sigue encendida')) + '"></i>' : '') + '<u style="left:' + X(S.now) + '%"></u></div><b class="us-to" data-uh="' + id + '">' + (PN.minHoy(id) ? dur(PN.minHoy(id)) : '—') + '</b>' + PN.inter(id) + '</div>'; }).join('') + '</div>';
  }
  PN.linea = linea; PN.cambia = cambia; PN.X12 = X;
  /* el reloj avanza sin volver a pintar la página */
  PN.usoVivo = function () { document.querySelectorAll('#pv [data-us]').forEach(function (e) { if (PN.on(e.dataset.us)) e.textContent = dur(S.now - S.on[e.dataset.us]); }); document.querySelectorAll('#pv [data-uh]').forEach(function (e) { var m = PN.minHoy(e.dataset.uh); e.textContent = m ? dur(m) : '—'; }); document.querySelectorAll('#pv [data-vi]').forEach(function (e) { e.style.width = Math.max(.6, X(S.now) - X(S.on[e.dataset.vi])) + '%'; }); document.querySelectorAll('.us-tr>u').forEach(function (e) { e.style.left = X(S.now) + '%'; }); };
})();
