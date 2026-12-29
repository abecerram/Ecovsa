/* 3.165 · GPS de la ruta: lo que de verdad se recorrió. Álvaro, 26 dic 2026.
   El conductor cambia el orden según el tráfico, así que las cifras, los números y el mapa salen de lo que hizo; el plan queda al lado para comparar.
   Vuelve a pintar «Estudiar la ruta» (E41, de api_rutaEstudio) con «real» de la api 3.165. Con una api anterior queda la pantalla de antes. */
window.GpsRuta = (function () {
  'use strict';
  var U = Planificar2.ui, I = U.I, seg = U.seg, pastilla = U.pastilla, H = U.H, att = U.att, marcador = U.marcador, sinMov = U.sinMov;
  /* modo: qué se mira · sel: cliente elegido · t: hora que se mira (null = el día entero) */
  var E = { modo: 'real', sel: -1, t: null, vx: 300, jug: 0, firma: '' }, map = null, C = null, V = [], P = [], R = null, D = null;
  var antes = { pintar: e41Pintar_, cargar: e41Cargar_, excel: e41Excel_, gps: CA_PARTES.gps, tie: CA_PARTES.tie };
  function cel() { return !esEscritorio_(); }
  function n(c, uno, varios) { return c + ' ' + (c === 1 ? uno : varios); }
  function num(x, d) { return Number(x).toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 1 : d }); }
  function dur(m) { m = Math.round(Math.abs(m)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); }
  function h12(m) { return H(m).split('\u00a0')[0]; }
  function rango(a, b) { return U.rangoT(a, b).replace(/ (?=[ap]\.)/g, '\u00a0'); }
  function min(s) { return s ? plMin_(s) : null; }
  function dia(f) { return ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date(f + 'T12:00:00Z').getUTCDay()] + ' ' + e41Dia_(f).replace(/^\S+ /, ''); }
  function mDe(s) { var d = new Date(s * 1000 - 5 * 36e5); return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60; }
  function ll(p) { return m36LL_(p.lat, p.lng) ? [Number(p.lat), Number(p.lng)] : null; }
  function acc(f) { return 'GpsRuta.' + f; }
  function esHoy() { return D.ruta.fecha === hoyISO(); }
  function sinCli(r) { return r.tipo === 'planta' ? 'viaje a planta' : r.tipo === 'otro' ? 'recorrido sin ruta' : ''; }
  function abierta() { return !!(D && $('gx') && $('e41-cuerpo') && $('e41-cuerpo').contains($('gx'))); }

  /* ════════ cargar: la ruta anterior se queda a la vista hasta que llega la nueva ════════ */
  function cargar() {
    var c = $('e41-cuerpo'); if (!c) return; para();
    if (!$('gx') || !c.contains($('gx'))) return antes.cargar();
    c.classList.add('gx-va'); var pedida = E41.id, fin = function () { c.classList.remove('gx-va'); };
    google.script.run.withSuccessHandler(function (r) {
      if (pedida !== E41.id && E41.id) return; fin();
      if (!r || !r.ok) { toast((r && r.error) || 'No se pudo abrir.'); return; }
      E41.d = r; if (r.ruta) E41.id = r.ruta.rutaId; e41Pintar_();
    }).withFailureHandler(function () { fin(); toast('Sin conexión. Intente de nuevo.'); }).api_rutaEstudio(PIN, E41.id);
  }

  /* ════════ pintar ════════ */
  function pintar() {
    var c = $('e41-cuerpo'), d = E41.d; if (!c || !d) return;
    if (d.vacio) { D = null; c.innerHTML = '<div id="gx" class="pn"><div class="pn-tj gx-nada">' + esc(d.error || 'Elija una ruta.') + '</div></div>'; return; }
    if (!d.real) { D = null; return antes.pintar.apply(this, arguments); }
    var f = JSON.stringify(d); if (abierta() && f === E.firma) { ajusta(); return; }
    var otra = !D || D.ruta.rutaId !== d.ruta.rutaId; E.firma = f; para(); D = d; R = d.real; P = d.paradas; c.classList.remove('gx-va', 'e41-cel');
    V = P.map(function (p, i) { return { p: p, i: i, m: min(p.llego), ll: ll(p) }; }).filter(function (x) { return x.m !== null; }).sort(function (a, b) { return a.p.nr - b.p.nr; });
    if (otra) { E.sel = -1; E.t = null; } if (!V.length) E.modo = 'plan'; else if (otra && E.modo === 'plan') E.modo = 'real';
    c.innerHTML = '<div id="gx" class="pn ' + (cel() ? 'cel' : 'esc') + '">' + cabeza() + cifras() +
      '<section class="pn-tj gx-dia"><div id="gx-mz"><div id="e41-mapa"></div>' + (V.length ? seg('gx-mo', [['real', 'Como fue'], ['plan', 'El plan'], ['dos', 'Los dos']], E.modo, 'GpsRuta.modo', 'Qué recorrido ver') : '') + '<div id="gx-fi" class="pn-tj" hidden aria-live="polite"></div><div id="gx-ley"></div></div>' +
      '<div class="gx-lc">' + (V.length ? '<button type="button" class="pn-b pri" id="gx-play" onclick="' + acc('play()') + '"></button>' + seg('gx-vx', [['60', '×60'], ['300', '×300'], ['900', '×900']], String(E.vx), 'GpsRuta.vx', 'Velocidad') : '') + '<span id="gx-ay"></span><button type="button" class="pn-b chico" id="gx-todo" hidden onclick="' + acc('todo()') + '">' + (cel() ? 'Todo' : 'Ver el día entero') + '</button></div><div id="gx-z" tabindex="0" role="slider" aria-label="Hora de la ruta"></div></section>' +
      '<section class="pn-tj gx-rv"><header><h2>Para revisar</h2></header>' + revisar() + '</section><section class="pn-tj gx-tb"><header><h2>Cliente por cliente</h2><span id="gx-to"></span></header><div class="gx-tw"><table><thead><tr><th>Fue</th><th>Plan</th><th>Cliente</th><th class="e">Planeada</th><th>Llegó</th><th class="e">Estuvo</th><th class="e">Su horario</th><th class="d">kg</th></tr></thead><tbody id="gx-tr">' + P.map(fila).join('') + '</tbody></table></div></section></div>';
    ordena(0); mapa(); linea(); pone(); pastillas(); if (window.ResizeObserver) { if (E.ro) E.ro.disconnect(); E.w = 0; E.ro = new ResizeObserver(ajusta); E.ro.observe($('gx-z')); }
  }
  function ajusta() { if (!abierta()) { if (E.ro) E.ro.disconnect(); return; } var w = $('gx-z').clientWidth; if (!w || w === E.w) return; linea(); pone(); pastillas(); if (map) map.invalidateSize({ pan: false }); }
  function pastillas() { pastilla($('gx-mo'), E.modo); pastilla($('gx-vx'), String(E.vx)); }

  function may1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function cabeza() {
    var L = (D.recientes || []).slice(), id = D.ruta.rutaId, k = L.findIndex(function (x) { return x.rutaId === id; }); if (k < 0) { L.unshift(D.ruta); k = 0; }
    var ir = function (q, t, ic) { return '<button type="button" class="pn-ic" ' + (L[q] ? 'onclick="' + acc("ruta('" + att(L[q].rutaId) + "')") + '"' : 'disabled') + ' aria-label="' + t + '" title="' + t + '">' + ic + '</button>'; }, u = min(R.ultimo), up = min(R.ultimoPlan);
    var A = R.actas || [], t = sinCli(D.ruta) ? may1(sinCli(D.ruta)) + (A.length ? '. Entregó <b>' + num(A.reduce(function (s, x) { return s + x.kg; }, 0)) + ' kg</b>' + (A[0].hora ? ' a las ' + H(min(A[0].hora)) : '') + ', acta ' + esc(A[0].acta) + '.' : '.') : !V.length ? 'Todavía no hay visitas marcadas.' : !R.cambio ? (V.length === 1 ? 'Una visita.' : 'Siguió el orden del plan.') : 'Visitó <b>' + R.cambio + ' de ' + n(R.visitas, 'cliente', 'clientes') + '</b> en otro orden.';
    if (u !== null && up !== null && V.length && V.length === P.length) t += ' Llegó al último ' + (Math.abs(u - up) < 6 ? 'a la hora del plan' : dur(u - up) + (u < up ? ' antes' : ' después') + ' de lo planeado') + '.';
    return '<header class="gx-cab"><div><h1>' + dia(D.ruta.fecha) + ' · ' + esc(D.ruta.conductor) + '</h1><p>' + t + '</p></div><div class="gx-nv">' + ir(k + 1, 'Ruta anterior', I.izq) +
      '<select aria-label="Elegir la ruta" onchange="' + acc('ruta(this.value)') + '">' + L.map(function (x) { return '<option value="' + att(x.rutaId) + '"' + (x.rutaId === id ? ' selected' : '') + '>' + esc(e41Dia_(x.fecha) + ' · ' + String(x.conductor).split(' ')[0] + ' · ' + x.vehiculo + (sinCli(x) ? ' · ' + sinCli(x) : '')) + '</option>'; }).join('') + '</select>' + ir(k - 1, 'Ruta siguiente', I.der) +
      '<button type="button" class="pn-b" onclick="e41Excel_()">Excel</button></div></header>';
  }
  function cifras() {
    var no = function (t) { return '<em>' + t + '</em>'; }, K = [
      ['Kilómetros', R.km ? num(R.km) + ' <i>km</i>' : no(!R.abierta ? 'Sin dato' : esHoy() ? 'En curso' : 'Sin cerrar'), (R.km ? 'del odómetro' + (R.compartida ? ', con otro viaje' : '') : R.abierta ? 'salen al cerrar la jornada' : 'falta el odómetro') + (R.kmPlan ? ' · plan ' + num(R.kmPlan, 0) : '')],
      ['En ruta', R.min === null ? no(R.abierta && esHoy() ? 'En curso' : 'Sin dato') : dur(R.min), R.salio ? (R.cerro && !R.abierta ? rango(R.salio, R.cerro) : 'desde las ' + H(min(R.salio)) + (R.abierta ? ', sin cerrar' : '')) : ''],
      ['<i style="background:var(--cli)"></i>En los clientes', R.nClientes ? dur(R.enClientes) : no('Sin dato'), R.nClientes ? R.porCliente + ' min en cada uno' : 'sin horas de recibo'],
      ['<i style="background:var(--cam)"></i>En camino', R.camino === null ? no('Sin dato') : dur(R.camino), R.fuera ? 'y ' + dur(R.fuera) + ' detenido' + (R.nivel === 'aprox' ? ', aprox.' : '') : R.camino === null ? 'sin hora de salida' : 'el resto de la jornada'],
      ['<i style="background:var(--otro)"></i>Orden cambiado', V.length ? R.cambio + ' <i>de ' + R.visitas + '</i>' : no('Sin dato'), V.length ? (R.cambio ? 'clientes fuera de turno' : 'igual que el plan') : 'sin visitas'],
      ['En su horario', R.horCon ? R.horOk + ' <i>de ' + R.horCon + '</i>' : no('Sin horario'), !V.length ? 'sin visitas' : R.horSin ? n(R.horSin, 'cliente', 'clientes') + ' sin horario puesto' : 'todos tienen horario', R.horOk < R.horCon ? 'ma' : ''],
      ['Velocidad', R.vel ? R.vel.media + ' <i>km/h</i>' : no('Sin medir'), R.vel ? 'máxima ' + (R.vel.max > D.velMax ? '<span class="bad">' + R.vel.max + ' km/h</span>' : R.vel.max + ' km/h') : 'el GPS no la mandó'],
      ['Rendimiento', R.kgKm !== null ? num(R.kgKm, 2) + ' <i>kg/km</i>' : no(R.abierta ? (esHoy() ? 'En curso' : 'Sin cerrar') : V.length ? 'Falta el odómetro' : 'Sin dato'), num(D.stats.kg) + ' kg en ' + n(D.stats.hechas, 'recibo', 'recibos')]], A = R.actas || [];
    if (sinCli(D.ruta)) K = K.slice(0, 2).concat([K[6], ['Entregado', A.length ? num(A.reduce(function (s, x) { return s + x.kg; }, 0)) + ' <i>kg</i>' : no('Sin acta'), A.length ? 'acta ' + esc(A[0].acta) : '']]);
    return '<dl class="pn-tj gx-ci">' + K.map(function (k) { return '<div class="' + (k[3] || '') + '"><dt>' + k[0] + '</dt><dd>' + k[1] + '</dd><small>' + k[2] + '</small></div>'; }).join('') + '</dl>';
  }
  function horario(p) { var h = p.horario; if (p.llego && !h) return '<span class="g">Sin horario</span>'; if (!h) return '<span class="g">—</span>'; return rango(h.desde, h.hasta) + (h.dif ? '<small class="bad">' + dur(h.dif) + (h.dif > 0 ? ' tarde' : ' antes') + '</small>' : '<small class="ok">a tiempo</small>'); }
  function fila(p, i) {
    var v = !!p.nr, sub = [p.recibo ? 'Recibo ' + esc(p.recibo) : v ? 'Llegó, sin recibo' : R.abierta || !V.length ? 'Pendiente' : 'No hay visita']; 
    return '<tr data-i="' + i + '" tabindex="0" onclick="' + acc('elige(' + i + ')') + '" onkeydown="if(event.key===\'Enter\')' + acc('elige(' + i + ')') + '"><td><i class="gx-n' + (v ? '' : ' no') + '">' + (v ? p.nr : '–') + '</i></td><td><i class="gx-n pl' + (p.cambio ? ' ca' : '') + '">' + p.n + '</i></td><td class="c"><b>' + esc(p.nombre) + '</b><small>' + sub.join(' · ') + '</small></td><td class="e">' + (p.horaPlan ? H(min(p.horaPlan)) : '—') + '</td><td>' + (v ? '<b>' + H(min(p.llego)) + '</b>' : '—') + '</td><td class="e">' + (p.estuvo !== null && p.estuvo !== undefined ? p.estuvo + ' min' : '<span class="g">' + (v ? 'Sin dato' : '—') + '</span>') + '</td><td class="e">' + horario(p) + '</td><td class="d">' + (p.hecha ? num(p.kg) : '—') + '</td></tr>';
  }
  /* las filas van en el orden que se mira; al cambiarlo, cada una se desliza a su lugar */
  function ordena(ms) {
    var b = $('gx-tr'), F = [].slice.call(b.children), y = {}; if (ms) F.forEach(function (f) { y[f.dataset.i] = f.getBoundingClientRect().top; });
    F.sort(function (a, z) { var p = P[a.dataset.i], q = P[z.dataset.i]; return E.modo === 'plan' ? p.n - q.n : (p.nr || 900 + p.n) - (q.nr || 900 + q.n); }).forEach(function (f) { b.appendChild(f); });
    $('gx-to').textContent = !V.length ? '' : E.modo === 'plan' ? 'En el orden del plan' : 'En el orden en que fue'; if (!ms || sinMov()) return;
    F.forEach(function (f) { var d = y[f.dataset.i] - f.getBoundingClientRect().top; if (d) f.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  }
  function revisar() {
    var L = [], nom = function (F) { return F.slice(0, 3).map(function (p) { return p.nombre.replace(/ \(.*/, ''); }).join(', ') + (F.length > 3 ? ' y ' + (F.length - 3) + ' más' : ''); }, a = function (k, t, s, f) { L.push('<li class="' + k + '"><button type="button"' + (f ? ' onclick="' + acc(f) + '"' : ' disabled') + '><b>' + t + '</b><small>' + esc(s) + '</small></button></li>'); };
    P.forEach(function (p, i) { if (p.horario && p.horario.dif) a('r', 'Llegó ' + dur(p.horario.dif) + (p.horario.dif > 0 ? ' después' : ' antes') + ' de su horario', p.nombre + ' recibe de ' + rango(p.horario.desde, p.horario.hasta), 'elige(' + i + ')'); });
    if (R.vel) D.excesos.forEach(function (x) { a('r', x.max + ' km/h', H(mDe(x.t)) + ', ' + x.min + ' min por encima de ' + D.velMax, 'hora(' + mDe(x.t) + ')'); });
    if (R.nivel) dentro(D.detenidos).forEach(function (x) { a('a', 'Detenido ' + dur(x.min) + ' fuera de un cliente', 'Desde las ' + H(mDe(x.t)) + (R.nivel === 'aprox' ? ', aproximado' : ''), 'hora(' + (mDe(x.t) + .5) + ')'); });
    var no = P.filter(function (p) { return !p.nr; }), sr = P.filter(function (p) { return p.nr && !p.hecha; }), de = P.filter(function (p) { return p.despues; });
    if (no.length && V.length) a(R.abierta ? 'g' : 'a', R.abierta ? 'Le faltan ' + n(no.length, 'cliente', 'clientes') : n(no.length, 'cliente sin visita', 'clientes sin visita'), nom(no), 'elige(' + P.indexOf(no[0]) + ')'); if (sr.length) a('g', 'Llegó y no hay recibo: ' + n(sr.length, 'cliente', 'clientes'), nom(sr), 'elige(' + P.indexOf(sr[0]) + ')');
    de.forEach(function (p) { a('g', 'Recibo hecho más tarde', p.nombre + ': llegó a las ' + H(min(p.llego)) + ' y lo abrió después de visitar a otros', 'elige(' + P.indexOf(p) + ')'); });
    if (R.sinPuntos && V.length) a('g', 'Sin señal del GPS', 'Las horas salen de los recibos y de la jornada'); (R.huecos || []).filter(function (h) { return h[1] - h[0] >= 15; }).forEach(function (h) { a('g', dur(h[1] - h[0]) + ' sin señal del GPS', 'Desde las ' + H(h[0]) + ' hasta las ' + H(h[1]), 'hora(' + h[0] + ')'); });
    return L.length ? '<ul>' + L.join('') + '</ul>' : '<p class="gx-bien">' + (V.length ? 'Nada para revisar en esta ruta.' : 'La ruta todavía no empieza.') + '</p>';
  }
  function dentro(L) { var a = min(R.salio), z = min(R.cerro); return (L || []).filter(function (x) { var m = mDe(x.t); return (a === null || m >= a) && (z === null || m <= z + 1); }); }

  /* ════════ el mapa ════════ */
  function mapa() {
    if (map) { try { map.remove(); } catch (e) { /* ya no estaba */ } map = E41.map = null; } if (!window.L) return;
    map = E41.map = m36Mapa_('e41-mapa', { zoomSnap: .25, zoomControl: !cel(), zoomAnimation: true, fadeAnimation: true, markerZoomAnimation: true }); var B = P.map(ll).filter(Boolean), b = D.base ? [Number(D.base.lat), Number(D.base.lng)] : null; if (b) B.push(b);
    if (!B.length) { map.setView([8.99, -79.52], 11); } else map.fitBounds(B, { paddingTopLeft: [40, 70], paddingBottomRight: [40, 60], maxZoom: 15, animate: false });
    C = { real: L.layerGroup().addTo(map), plan: L.layerGroup().addTo(map), pines: [], g: null, L: null, fin: null }; map.createPane('gx-casa').style.zIndex = 395; map.createPane('gx-pl').style.zIndex = 402;
    if (b) marcador(b, '<div class="pn-pm ba">' + I.casa + '</div>', 0, D.base.nombre || 'Base').addTo(map);
    P.forEach(function (p, i) { var q = ll(p); if (!q) return; C.pines[i] = marcador(q, '<div class="gx-p' + (p.nr ? '' : ' no') + '" style="--k:' + (p.nr || p.n) + '"><span><b>' + (p.nr || '–') + '</b><u>' + p.n + '</u></span><s>' + p.n + '</s><em>' + (p.llego ? h12(min(p.llego)) : '') + '</em></div>', p.nr ? 500 - p.nr : 0, p.nombre).addTo(map).on('click', function () { elige(i); }); });
    if (R.nivel) dentro(D.detenidos).forEach(function (x) { marcador([x.lat, x.lng], '<div class="gx-det" title="Detenido ' + dur(x.min) + '">' + I.reloj + '</div>', 300).addTo(C.real).on('click', function () { hora(mDe(x.t) + .5); }); });
    C.cam = L.marker(b || B[0] || [9, -79.5], { zIndexOffset: 5000, icon: M40.cam('ve'), interactive: false, opacity: 0 }).addTo(map);
    map.on('click', function () { clearTimeout(E.fo); E.fo = setTimeout(function () { if (E.sel >= 0) elige(-1); else if (E.t !== null) todo(); }, 230); }); E.mov = false; map.on('dragstart', function () { E.mov = true; }); map.on('dblclick zoomstart movestart', function () { clearTimeout(E.fo); }); map.on('zoomend', cerca); cerca();
    trazaReal(b); trazaPlan(b); vista();
  }
  function cerca() { if (map) map.getContainer().classList.toggle('gx-cer', map.getZoom() >= 13.2); }
  function opc(o) { return Object.assign({ interactive: false, lineCap: 'round', lineJoin: 'round' }, o); }
  /* las calles de una lista de puntos: un tramo por cada par; lo ya pedido sale de la copia local */
  function calles(Q, cb) {
    var T = [], res = [], falta, i; for (i = 0; i < Q.length - 1; i += 25) T.push(Q.slice(i, i + 26)); falta = T.length; if (!falta) return cb(null);
    T.forEach(function (t, k) { G47.pedir(t, function (l) { res[k] = l && l.length === t.length - 1 ? l : null; if (!--falta) cb(res.every(Boolean) ? [].concat.apply([], res).map(G47.dec) : null); }); });
  }
  function trazaReal(b) {
    var c = C, W = V.filter(function (x) { return x.ll; }), listo = function (g, an) { if (c !== C || !map || g.length < 2) return; c.g = g; c.an = an; c.L = [0]; for (var i = 1; i < g.length; i++) c.L.push(c.L[i - 1] + Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]));
      c.casa = L.polyline(g, opc({ pane: 'gx-casa', color: '#fff', weight: 9, opacity: .92 })).addTo(c.real); c.pen = L.polyline(g, opc({ color: '#00792f', weight: 5, opacity: .28 })).addTo(c.real); c.hec = L.polyline(g, opc({ color: '#00792f', weight: 5, opacity: 1 })).addTo(c.real);
      if (R.vel) { var s = []; g.forEach(function (p, i) { if (p[2] > D.velMax) s.push(p); else { if (s.length) L.polyline((i > s.length ? [g[i - s.length - 1]] : []).concat(s, [p]), opc({ color: '#d64045', weight: 5 })).addTo(c.real); s = []; } }); }
      var F = L.latLngBounds(g); if (!E.mov && E.sel < 0 && E.t === null && !map.getBounds().contains(F)) map.fitBounds(F, { paddingTopLeft: [40, 70], paddingBottomRight: [40, 60], maxZoom: 15, animate: !sinMov() }); dibuja(c.hec); pone(); };
    if (!V.length) return; var T = (D.traza || []).filter(function (p) { var m = mDe(p[0]); return m >= (min(R.salio) || 0) - 1 && m <= (min(R.cerro) || 1440) + 1; });
    if (R.nivel === 'medido') { listo(T.map(function (p) { return [p[1], p[2], p[3]]; }), T.map(function (p, i) { return [mDe(p[0]), i]; })); return; }
    /* sin medida buena: el camino por las calles entre cliente y cliente, en el orden en que fue, y los puntos donde el GPS sí lo ubicó bien */
    var ya = {}; T.forEach(function (p) { var k = Math.round(p[1] * 2500) + ',' + Math.round(p[2] * 2500); if (p[4] > 50 || ya[k]) return; ya[k] = 1; L.circleMarker([p[1], p[2]], { radius: 3.2, color: '#fff', weight: 1.2, fillColor: '#14306b', fillOpacity: .95, interactive: false, className: 'gx-pt' }).addTo(c.real); }); c.puntos = Object.keys(ya).length;
    var Q = (b ? [b] : []).concat(W.map(function (x) { return x.ll; }), b && !R.abierta ? [b] : []);
    if (Q.length > 1) calles(Q, function (G) { if (c !== C) return; if (!G) { c.sin = 1; leyenda(); return; } var g = [], an = [[min(R.salio), 0]], k = b ? 0 : -1; if (!b) g.push(W[0].ll);
      G.forEach(function (t, j) { t.forEach(function (p, i) { if (i || !g.length) g.push(p); }); var x = W[j - k]; if (x) an.push([x.m, g.length - 1], [x.m + (x.p.estuvo || 2), g.length - 1]); }); if (!R.abierta && b) an.push([min(R.cerro), g.length - 1]); listo(g, an); });
  }
  function trazaPlan(b) {
    var c = C, pon = function (G) { if (c !== C || !G) return; var g = [].concat.apply([], G); c.pc = L.polyline(g, opc({ pane: 'gx-pl', color: '#fff', weight: 7, opacity: .85 })).addTo(c.plan); c.pp = L.polyline(g, opc({ pane: 'gx-pl', color: '#0b5394', weight: 4, opacity: 1, dashArray: '1 8' })).addTo(c.plan); vista(); };
    if (D.trazoPlan) return pon(D.trazoPlan.map(G47.dec)); c.pideP = function () { c.pideP = null; calles((b ? [b] : []).concat(P.map(ll).filter(Boolean), b ? [b] : []), pon); }; if (E.modo !== 'real') c.pideP();
  }
  /* la línea se dibuja sola de principio a fin */
  function dibuja(l) { var e = l && l._path; if (!e || sinMov() || E.t !== null || !e.getTotalLength) return; var t = e.getTotalLength(), a = e.animate([{ strokeDasharray: t + ' ' + t, strokeDashoffset: t }, { strokeDasharray: t + ' ' + t, strokeDashoffset: 0 }], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' }); if (map) map.once('zoomstart', function () { a.cancel(); }); }
  function vista() {
    if (!map) return; var c = map.getContainer(), op = function (g, si) { g.eachLayer(function (l) { var e = l._path || l._icon; if (e) e.style.display = si ? '' : 'none'; }); };
    ['real', 'plan', 'dos'].forEach(function (m) { c.classList.toggle('gx-' + m, E.modo === m); }); op(C.real, E.modo !== 'plan'); op(C.plan, E.modo !== 'real'); leyenda();
  }
  function leyenda() {
    var e = $('gx-ley'); if (!e) return; var L = [];
    if (E.modo !== 'plan') { if (C && C.sin) L.push('No se pudo trazar por las calles'); else L.push('<i class="re"></i>' + (R.nivel === 'medido' ? 'Lo que midió el GPS' : cel() ? 'Camino aproximado' : 'Camino aproximado entre un cliente y otro')); if (C && C.puntos && R.nivel !== 'medido') L.push('<i class="pt"></i>Donde sí lo ubicó el GPS'); if (R.vel && R.vel.max > D.velMax) L.push('<i class="ro"></i>Más de ' + D.velMax + ' km/h'); }
    if (E.modo !== 'real') L.push('<i class="pl"></i>El plan'); e.innerHTML = L.map(function (x) { return '<span>' + x + '</span>'; }).join('');
  }
  function indice(m) { var A = C.an; if (!A || !A.length) return 0; if (m <= A[0][0]) return A[0][1]; for (var i = 1; i < A.length; i++) if (m <= A[i][0]) { var a = A[i - 1], b = A[i], u = (m - a[0]) / ((b[0] - a[0]) || 1); if (R.nivel === 'medido') return a[1] + u * (b[1] - a[1]); var s = C.L[a[1]] + (C.L[b[1]] - C.L[a[1]]) * u, x = a[1]; while (x < b[1] && C.L[x + 1] < s) x++; return x >= b[1] ? b[1] : x + (s - C.L[x]) / ((C.L[x + 1] - C.L[x]) || 1); } return A[A.length - 1][1]; }

  /* ════════ el día: arriba el plan, abajo lo que fue ════════ */
  function separa(L, d, a, z) { L = L.slice().sort(function (p, q) { return p.x - q.x; }); d = Math.min(d, (z - a) / Math.max(1, L.length - 1)); L.forEach(function (o, i) { o.v = Math.max(o.x, i ? L[i - 1].v + d : a); }); for (var i = L.length - 1; i >= 0; i--) L[i].v = Math.min(L[i].v, i < L.length - 1 ? L[i + 1].v - d : z); }
  function linea() {
    var z = $('gx-z'), W = E.w = z.clientWidth; if (!W) return; var c = cel(), gu = c ? 14 : 62, der = c ? 14 : 20, pl = P.map(function (p, i) { return { i: i, m: min(p.horaPlan) }; }).filter(function (x) { return x.m !== null; });
    var M = pl.map(function (x) { return x.m; }).concat(V.map(function (x) { return x.m + (x.p.estuvo || 0); }), [min(R.salio), min(R.cerro)]).filter(function (m) { return m !== null; }); if (!M.length) { z.hidden = true; return; }
    var a = Math.min.apply(null, M), b = Math.max.apply(null, M), x = E.x = function (m) { return gu + (m - a) / ((b - a) || 1) * (W - gu - der); }; E.a = a; E.b = b; E.inv = function (px) { return Math.max(a, Math.min(b, a + (px - gu) / (W - gu - der) * (b - a))); };
    pl.forEach(function (o) { o.x = x(o.m); }); V.forEach(function (o) { o.x = x(o.m); }); var d = c ? 21 : 27; separa(pl, d, gu, W - der); separa(V, d, gu, W - der); var y1 = 30, y2 = !V.length ? 14 : c ? 104 : 112, yb = y2 + 24, vel = R.nivel === 'medido', yv = yb + 22, hv = vel ? 46 : 0, ye = yb + 20 + (vel ? hv + 14 : 0), alto = ye + 22, cur = '';
    V.forEach(function (o) { var q = pl.filter(function (r) { return r.i === o.i; })[0]; if (!q) return; var h = y2 - y1; cur += '<path data-i="' + o.i + '" class="' + (o.p.cambio ? 'ca' : '') + '" d="M' + q.v + ',' + (y1 + 13) + ' C' + q.v + ',' + (y1 + h * .5) + ' ' + o.v + ',' + (y2 - h * .5) + ' ' + o.v + ',' + (y2 - 13) + '"/>'; });
    if (vel) { var T = dentro(D.traza.map(function (p) { return { t: p[0], v: p[3] }; })), y = function (v) { return yv + hv - Math.min(v, 100) / 100 * hv; }; if (T.length > 1) cur += '<path class="ve" d="M' + x(mDe(T[0].t)) + ',' + (yv + hv) + T.map(function (p) { return ' L' + x(mDe(p.t)).toFixed(1) + ',' + y(p.v).toFixed(1); }).join('') + ' L' + x(mDe(T[T.length - 1].t)) + ',' + (yv + hv) + 'Z"/><path class="li" d="M' + gu + ',' + y(D.velMax) + 'H' + (W - der) + '"/>'; }
    var paso = (b - a) / 60 > (c ? 5 : 11) ? 120 : 60, hs = ''; for (var m = Math.ceil(a / 60) * 60; m <= b; m += paso) hs += '<s style="left:' + x(m) + 'px"><b>' + H(m).replace(':00', '') + '</b></s>';
    var nodo = function (o, t) { var p = P[o.i]; return '<button type="button" tabindex="-1" class="gx-o ' + t + (t === 'pl' ? (p.nr ? '' : ' nv') : '') + '" data-i="' + o.i + '" style="left:' + o.v + 'px;top:' + (t === 'pl' ? y1 : y2) + 'px" title="' + att(p.nombre + (t === 'pl' ? ' · planeada ' : ' · llegó ') + H(o.m)) + '">' + (t === 'pl' ? p.n : p.nr) + '</button>'; };
    z.style.height = alto + 'px'; z.innerHTML = '<svg width="' + W + '" height="' + alto + '" aria-hidden="true">' + cur + '</svg>' + '<div class="gx-hs" style="bottom:0;top:8px">' + hs + '</div>' + (pl.length ? '<label style="top:' + y1 + 'px">Plan</label>' : '') + (V.length ? '<label style="top:' + y2 + 'px">Fue</label>' : '') + (vel ? '<label style="top:' + (yv + hv / 2) + 'px">Velocidad</label>' : '') +
      (V.length ? '<div class="gx-jo" style="top:' + yb + 'px;left:' + x(min(R.salio) === null ? a : min(R.salio)) + 'px;width:' + Math.max(0, x(min(R.cerro) === null ? b : min(R.cerro)) - x(min(R.salio) === null ? a : min(R.salio))) + 'px"></div>' : '') + (R.huecos || []).map(function (h) { return '<i class="gx-hu" title="Sin señal, ' + dur(h[1] - h[0]) + '" style="top:' + yb + 'px;left:' + x(h[0]) + 'px;width:' + (x(h[1]) - x(h[0])) + 'px"></i>'; }).join('') +
      V.map(function (o) { return '<i class="gx-es" data-i="' + o.i + '" style="top:' + yb + 'px;left:' + x(o.m) + 'px;width:' + Math.max(3, x(o.m + (o.p.estuvo || 0)) - x(o.m)) + 'px"></i>'; }).join('') + (R.nivel ? dentro(D.detenidos).map(function (q) { var k = mDe(q.t); return '<i class="gx-de" title="Detenido ' + dur(q.min) + '" style="top:' + yb + 'px;left:' + x(k) + 'px;width:' + Math.max(3, x(Math.min(b, k + q.min)) - x(k)) + 'px"></i>'; }).join('') : '') +
      pl.map(function (o) { return nodo(o, 'pl'); }).join('') + V.map(function (o) { return nodo(o, 're'); }).join('') + '<div id="gx-cu" hidden><b></b></div>';
    $('gx-ay').textContent = !V.length ? 'Cada número está a su hora planeada.' : c ? 'Arrastre para ver dónde iba' : 'Arrastre para ver dónde iba a cada hora. La barra marca el tiempo en cada cliente' + ((R.huecos || []).length ? '; lo rayado, sin señal' : '') + '.'; tacto(z);
  }
  function tacto(z) {
    if (z._gx) return; z._gx = 1; var ini = null, va = false, px = function (e) { return e.clientX - z.getBoundingClientRect().left; };
    z.addEventListener('pointerdown', function (e) { if (!V.length || e.button) return; ini = e.clientX; va = false; });
    z.addEventListener('pointermove', function (e) { if (ini === null) return; if (!va && Math.abs(e.clientX - ini) > 4) { va = true; para(); z.classList.add('va'); try { z.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } } if (va) hora(E.inv(px(e)), 1); });
    z.addEventListener('pointerup', function (e) { if (ini === null) return; ini = null; z.classList.remove('va'); if (va) { va = false; return; } var o = e.target.closest('[data-i]'); if (o) elige(+o.dataset.i); else hora(E.inv(px(e))); });
    z.addEventListener('pointercancel', function () { ini = null; va = false; z.classList.remove('va'); });
    z.addEventListener('pointerover', function (e) { var o = e.target.closest('.gx-o,path[data-i]'); marca(o ? +o.dataset.i : E.sel); }); z.addEventListener('pointerleave', function () { marca(E.sel); });
    z.addEventListener('keydown', function (e) { var k = { ArrowRight: 5, ArrowLeft: -5, PageUp: 30, PageDown: -30 }[e.key]; if (!k || !V.length) return; e.preventDefault(); hora((E.t === null ? (k > 0 ? E.a : E.b) : E.t) + k); });
  }
  function marca(i) { if (!abierta()) return; var z = $('gx-z'); z.classList.toggle('sel', i >= 0); [].forEach.call(z.querySelectorAll('[data-i]'), function (e) { e.classList.toggle('on', +e.dataset.i === i); }); }

  /* ════════ el momento que se mira ════════ */
  function donde(t) {
    var fin = min(R.cerro), v = V.filter(function (x) { return x.m <= t; }).pop(), s = V.filter(function (x) { return x.m > t; })[0], h = (R.huecos || []).some(function (q) { return t > q[0] && t < q[1]; }), det = R.nivel ? dentro(D.detenidos).filter(function (q) { var k = mDe(q.t); return t >= k && t <= k + q.min; })[0] : null, x;
    if (det) x = 'Detenido ' + dur(det.min); else if (v && t <= v.m + (v.p.estuvo || 2)) x = 'En ' + v.p.nombre; else if (s) x = (v ? 'En camino a ' : 'Hacia el primero: ') + s.p.nombre; else x = fin !== null && t >= fin && !R.abierta ? 'Ruta cerrada' : 'Terminadas las visitas';
    return { x: x, h: h || R.sinPuntos, v: R.vel && C && C.g ? Math.round((C.g[Math.floor(indice(t))] || [])[2] || 0) : null };
  }
  function pone() {
    if (!abierta()) return; var z = $('gx-z'), cu = $('gx-cu'), fi = $('gx-fi'), p = P[E.sel]; if (cu) cu.hidden = E.t === null;
    if (cu && E.t !== null) { cu.style.transform = 'translateX(' + E.x(E.t) + 'px)'; cu.firstChild.textContent = H(E.t); cu.classList.toggle('iz', E.x(E.t) > E.w - 70); z.setAttribute('aria-valuenow', Math.round(E.t)); z.setAttribute('aria-valuetext', H(E.t)); }
    z.setAttribute('aria-valuemin', Math.round(E.a || 0)); z.setAttribute('aria-valuemax', Math.round(E.b || 0)); marca(E.sel);
    if (map && C) { P.forEach(function (_, i) { var m = C.pines[i], e = m && m._icon && m._icon.firstChild, q = P[i]; if (!e) return; e.classList.toggle('on', i === E.sel); e.classList.toggle('ot', E.sel >= 0 && i !== E.sel); e.classList.toggle('fa', E.t !== null && !(min(q.llego) !== null && min(q.llego) <= E.t)); });
      if (C.g) { var k = E.t === null ? C.g.length - 1 : indice(E.t), f = Math.floor(k), u = k - f, g = C.g[f], s = C.g[Math.min(f + 1, C.g.length - 1)], y = [g[0] + (s[0] - g[0]) * u, g[1] + (s[1] - g[1]) * u]; C.hec.setLatLngs(E.t === null ? C.g : C.g.slice(0, f + 1).concat([y])); C.cam.setLatLng(y).setOpacity(E.t === null || E.modo === 'plan' ? 0 : 1); if (E.jug && !map.getBounds().pad(-.12).contains(y)) map.panTo(y); } }
    var h = '';
    if (p) h = '<button type="button" class="gx-x" onclick="' + acc('elige(-1)') + '" aria-label="Cerrar">' + I.x + '</button><b>' + esc(p.nombre) + '</b><p>' + (!p.nr ? 'El plan lo ponía de ' + p.n + '.º. ' + (R.abierta || !V.length ? 'Todavía no va.' : 'No hay visita.') : p.cambio ? 'Fue el <strong>' + p.nr + '.º</strong>; el plan lo ponía de ' + p.n + '.º.' : 'Fue el <strong>' + p.nr + '.º</strong>, como en el plan.') + '</p><dl>' + [['Llegó', p.llego && H(min(p.llego))], ['Planeada', p.horaPlan && H(min(p.horaPlan))], ['Estuvo', p.estuvo != null && p.estuvo + ' min'], ['Kilos', p.hecha && num(p.kg)]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' + (p.horario ? '<p>Recibe de ' + rango(p.horario.desde, p.horario.hasta) + (p.horario.dif ? ' · <span class="bad">' + dur(p.horario.dif) + (p.horario.dif > 0 ? ' tarde' : ' antes') + '</span>' : ' · <span class="ok">a tiempo</span>') + '</p>' : '') + (p.recibo ? '<button type="button" class="pn-b chico" onclick="verReciboEnPantalla(\'' + att(p.recibo) + '\')">Ver el recibo</button>' : '');
    else if (E.t !== null) { var o = donde(E.t); h = '<b class="ho">' + H(E.t) + '</b><p>' + esc(o.x) + '</p>' + (o.v !== null ? '<small>' + o.v + ' km/h</small>' : '<small>' + (o.h ? 'Sin señal: posición calculada' : 'Posición aproximada') + '</small>'); }
    fi.hidden = !h; $('gx-ley').classList.toggle('ta', !!h && cel()); fi.classList.toggle('mo', !p); if (h && fi._h !== h) { fi.innerHTML = h; fi._h = h; }
    [].forEach.call($('gx-tr').children, function (f) { f.classList.toggle('on', +f.dataset.i === E.sel); }); $('gx-todo').hidden = E.t === null; boton();
  }
  function boton() { var b = $('gx-play'), h = E.jug ? I.pausa + 'Pausa' : I.play + 'Recorrer'; if (b && b._h !== h) { b.innerHTML = h; b._h = h; } }
  function hora(t, arr) { if (!V.length) return; if (E.modo === 'plan') modo('real'); if (!arr) para(); E.t = Math.max(E.a, Math.min(E.b, t)); E.sel = -1; pone(); if (!arr) aLaVista(); }
  function todo() { para(); E.t = null; pone(); }
  function aLaVista() { var m = $('gx-mz'); if (!m) return; var r = m.getBoundingClientRect(); if (r.bottom < 160 || r.top > innerHeight - 160) m.scrollIntoView({ behavior: sinMov() ? 'auto' : 'smooth', block: 'center' }); }
  function elige(i) {
    if (i === E.sel) i = -1; para(); E.sel = i; if (i >= 0) E.t = null; pone(); var q = i >= 0 && P[i] && ll(P[i]); if (!q || !map) return; aLaVista();
    var z = Math.max(map.getZoom(), 13), c = cel() ? map.unproject(map.project(q, z).add([0, 95]), z) : q; if (sinMov()) map.setView(c, z, { animate: false }); else map.flyTo(c, z, { duration: .7 });
  }
  function modo(m) { if (m === E.modo) return; E.modo = m; if (m === 'plan') { para(); E.t = null; } if (m !== 'real' && C && C.pideP) C.pideP(); pastilla($('gx-mo'), m); vista(); if (m !== 'plan' && C) dibuja(C.hec); ordena(520); pone(); }
  function para() { if (E.jug) { cancelAnimationFrame(E.jug); E.jug = 0; if (abierta()) boton(); } }
  function play() {
    if (E.jug) return para(); if (!V.length) return; if (E.modo === 'plan') modo('real'); E.sel = -1; if (E.t === null || E.t >= E.b) { E.t = E.a; var B = C && C.g; if (B && map) map.fitBounds(L.latLngBounds(B), { padding: [50, 50], maxZoom: 14 }); }
    var u = performance.now(), f = function (y) { if (!abierta() || !$('gx-z').offsetParent) { E.jug = 0; return; } E.t = Math.min(E.b, E.t + (y - u) / 6e4 * E.vx); u = y; if (E.t >= E.b) E.jug = 0; else E.jug = requestAnimationFrame(f); pone(); }; E.jug = requestAnimationFrame(f); pone(); aLaVista();
  }

  /* ════════ Excel, con lo real ════════ */
  function excel() {
    if (!D || !D.real || D !== E41.d) return antes.excel.apply(this, arguments); var x = function (v) { return v === null || v === undefined ? 'sin medir' : v; };
    var f = [['Ruta', D.ruta.rutaId], ['Fecha', D.ruta.fecha], ['Conductor', D.ruta.conductor], ['Vehículo', D.ruta.vehiculo], ['Salió', R.salio], ['Cerró', R.cerro], ['Km', R.km || (R.abierta ? 'jornada sin cerrar' : 'sin dato'), R.km ? 'odómetro' : ''], ['Km que alcanzó a ver el GPS', R.kmGps || ''], ['Km planeados', R.kmPlan || ''],
      ['Minutos en ruta', R.min], ['Minutos en los clientes', R.enClientes], ['Minutos en camino', R.camino], ['Minutos detenido fuera de un cliente', x(R.fuera), R.nivel === 'aprox' ? 'aproximado' : ''], ['Velocidad media (km/h)', R.vel ? R.vel.media : 'sin medir'], ['Velocidad máxima (km/h)', R.vel ? R.vel.max : 'sin medir'],
      ['Clientes fuera de su turno del plan', R.cambio + ' de ' + R.visitas], ['En su horario', R.horOk + ' de ' + R.horCon], ['Clientes sin horario', R.horSin], ['Kg recogidos', D.stats.kg], ['Kg por km', R.kgKm || ''], [],
      ['Orden real', 'Orden del plan', 'Cliente', 'Planeada', 'Llegó', 'Salió', 'En el cliente (min)', 'Horario del cliente', 'Fuera de horario (min)', 'Kg', 'Recibo']];
    P.slice().sort(function (a, b) { return (a.nr || 900 + a.n) - (b.nr || 900 + b.n); }).forEach(function (p) { f.push([p.nr || '', p.n, p.nombre, p.horaPlan, p.llego, p.despues ? '' : p.salio, p.estuvo, p.horario ? p.horario.desde + ' a ' + p.horario.hasta : '', p.horario ? p.horario.dif : '', p.hecha ? p.kg : '', p.recibo]); });
    if (R.nivel) { f.push([], ['Detenido fuera de un cliente', 'Desde', 'Hasta', 'Minutos', 'Lat', 'Lng']); dentro(D.detenidos).forEach(function (q) { f.push(['', q.hora, q.fin, q.min, q.lat, q.lng]); }); }
    f.push([], ['Puntos del GPS', 'Hora', 'Lat', 'Lng', 'Km/h', 'Precisión (m)']); D.traza.forEach(function (p) { f.push(['', e41H_(p[0]), p[1], p[2], R.vel ? p[3] : 'sin medir', p[4]]); });
    e41Csv_('Ruta ' + D.ruta.fecha + ' ' + String(D.ruta.conductor).split(' ')[0], f);
  }

  /* ════════ el período: la ruta primero y debajo el resumen, sin ceros que no se midieron ════════ */
  function periodo() {
    var G = CA.d.gps, r = G.real; if (!r) return antes.gps.apply(this, arguments);
    var L = G.semanas.map(function (s, i) { return { x: caDia_(s.semana).replace(/^\w+ /, ''), v: s.km, on: i === G.semanas.length - 1, lab: caF_(s.km), tip: 'semana del ' + caDia_(s.semana) + ' · odómetro ' + caF_(s.km) + ' km · GPS ' + caF_(s.kmGps) + ' km' }; }), li = function (v, t, s) { return '<div><b>' + v + '</b><span>' + t + '<small>' + s + '</small></span></div>'; };
    return '<div class="ca-slot" id="ca-slot-gps"></div><div class="ca-g ca-g2 gx-per"><div class="ca-c"><div class="ca-et">' + caIc_('ruta') + 'Kilómetros por semana<span class="r">odómetro de la jornada' + (CA.d.cierre.numeros.kmViajes ? ' · ' + caF_(CA.d.cierre.numeros.kmViajes) + ' km son de viajes sin clientes' : '') + '</span></div><div style="margin-top:12px">' + caBarras_(820, 330, L) + '</div></div><div class="ca-c"><div class="ca-et">' + caIc_('bar') + 'Las rutas del período</div><div class="gx-pr">' +
      li(r.rutasCambio + ' <i>de ' + r.rutas + '</i>', 'rutas cambiaron el orden', caF_(r.cambio) + ' de ' + caF_(r.visitas) + ' visitas fuera de su turno') +
      li(r.horCon ? Math.round(r.horOk / r.horCon * 100) + ' <i>%</i>' : '—', 'en el horario del cliente', r.horCon ? r.horOk + ' de ' + r.horCon + '; otras ' + r.horSin + ' visitas sin horario' : 'ningún cliente visitado tiene horario') +
      (r.conVel ? li(G.excesos, 'excesos de más de 80 km/h', 'medido en ' + r.conVel + ' de ' + n(r.rutas, 'ruta', 'rutas')) : li('—', 'velocidad sin medir', 'el GPS no la mandó en ninguna ruta')) +
      (r.conFuera ? li(caH_(r.fueraMin / 60), 'detenidos fuera de un cliente', 'medido en ' + r.conFuera + ' de ' + n(r.rutas, 'ruta', 'rutas')) : li('—', 'paradas sin medir', 'la señal no alcanzó para saberlo')) +
      li(G.sinGps.length, G.sinGps.length === 1 ? 'ruta sin GPS' : 'rutas sin GPS', G.sinGps.length ? G.sinGps.slice(0, 2).map(function (q) { return caDia_(q.fecha) + ' · ' + esc(q.vehiculo); }).join(' · ') : 'todas mandaron su ubicación') + '</div></div></div>';
  }
  function tiempos() {
    var G = CA.d.gps, r = G && G.real; if (!r || !r.min) return antes.tie.apply(this, arguments);
    try { CA.d.gps = Object.assign({}, G, { enRuta: r.min, manejando: r.camino, enClientes: r.enClientes, fueraMin: r.fueraMin }); return antes.tie.apply(this, arguments).replace(/Manejando/g, 'En camino').replace('<span class="r">GPS</span>', '<span class="r">jornada y recibos</span>').replace(/Detenido fuera de cliente/g, r.conFuera ? 'Detenido fuera, medido en ' + r.conFuera + ' de ' + r.rutas + ' rutas' : 'Detenido fuera, sin medir'); } finally { CA.d.gps = G; }
  }
  /* Comparar rutas: las mismas cifras reales; null es «sin medir» */
  function comparar(d) {
    (d && d.rutas || []).forEach(function (r) { var x = r.real; if (!x) return; r.km = x.km || 0; r.enRuta = x.min || 0; r.enClientes = x.enClientes; r.manejando = x.camino; r.fuera = x.fuera; r.vmax = x.vel ? x.vel.max : null; r.vmedia = x.vel ? x.vel.media : null; r.excesos = x.vel ? x.vel.excesos : null; r.aTiempo = x.horOk; r.conHora = x.horCon; r.minPorCliente = x.porCliente; r.kgKm = x.kgKm; r.salio = x.salio; r.cerro = x.cerro; r.conGps = !!x.km; });
    return d;
  }
  e41Pintar_ = pintar; e41Cargar_ = cargar; e41Excel_ = excel; e41Parar_ = (function (o) { return function () { para(); return o.apply(this, arguments); }; })(e41Parar_); CA_PARTES.gps = periodo; CA_PARTES.tie = tiempos;
  return { E: E, modo: modo, elige: elige, hora: hora, todo: todo, play: play, comparar: comparar, vx: function (v) { E.vx = +v; pastilla($('gx-vx'), v); }, ruta: function (id) { E41.id = id; cargar(); }, mapa: function () { return map; }, capas: function () { return C; } };
})();
