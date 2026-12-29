/* 3.157, corregida en la 3.158 · Mapa del día: el mismo mapa grande de Planificar, para el día que está corriendo. Maqueta aprobada por Álvaro el 25 dic 2026.
   Vuelve a pintar la pantalla con los mismos datos (MD, de api_mapaDia y api_ubiMapa) y las mismas llamadas de siempre.
   Reemplaza el dibujo de mdPintar_ y lo que hacían mapa-visitas.js y mapa-clientes.js. Se carga después de planificar-2.js. */
window.MapaDia = (function () {
  'use strict';
  var U = Planificar2.ui, I = U.I, seg = U.seg, pastilla = U.pastilla, bot = U.bot, H = U.H, att = U.att, marcador = U.marcador, sinMov = U.sinMov, avisoToast = U.avisoToast;
  var IC = function (t) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>'; };
  var CAM = IC('<path d="M2.500 6.500h11v9.500h-11z"/><path d="M13.500 9.500h4.500l3.500 3.500v3h-8z"/><circle cx="6.500" cy="17.500" r="1.700"/><circle cx="17" cy="17.500" r="1.700"/>');
  var CAMA = IC('<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13" r="3.500"/>');
  /* r: ruta elegida · p: parada elegida · t: hora que se mira (null = ahora) · f: filtro de estado · dia: día elegido en la tira de clientes */
  var E = { r: '', p: -1, t: null, play: 0, sigue: false, gps: true, solo: false, ab: false, f: '', dia: '', q: '', cli: 0, tab: 'lista', ub: null, X: [], pines: {}, enc: '', pic: 74, pide: 0, meter: false, lugar: false, vzNo: '', de: '' };
  var map = null, capa = null, capaU = null;

  /* ── lo básico ── */
  function hoy() { return MD.fecha === MD.hoy; }
  function pasado() { return MD.fecha < MD.hoy; }
  function cel() { return !esEscritorio_(); }
  function cli() { return MD_V === 'cli'; }
  function pila(c) { return String(c || 'Sin conductor').split(' ')[0]; }
  function n(c, uno, varios) { return c + ' ' + (c === 1 ? uno : varios); }
  function kg(x) { return (Math.round(Number(x) * 10) / 10).toLocaleString('en-US') + ' kg'; }
  function dur(m) { m = Math.round(Math.abs(m)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); }
  function dia(f) { return p42Dia_(f); }
  function zona(z) { return String(z || '').toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function poner(e, h) { if (e && e._h !== h) { e.innerHTML = h; e._h = h; return true; } return false; }
  function acc(f) { return "MapaDia." + f; }
  function X(id) { return E.X.filter(function (x) { return x.r.rutaId === id; })[0] || null; }
  function cliente(id) { return MD.clientes.concat(MD.sinUbicacion).filter(function (c) { return String(c.id) === String(id); })[0] || null; }

  /* ── las horas de cada ruta: lo hecho sale de los recibos; lo que falta, del plan corrido por el retraso que ya trae ── */
  function modelo(r, k) {
    var cam = hoy() ? (MD.camiones || []).filter(function (c) { return c.rutaId === r.rutaId; })[0] || null : null, ret = hoy() ? mdRetraso_(r) : 0, pe = hoy() && r.paradas.filter(function (p) { return !p.hecha && p.horaPlan; })[0], va = pe ? ahoraMin_() - plMin_(pe.horaPlan) : 0, mas = Math.max(0, ret = va > 20 ? Math.max(ret, va) : ret), ya = ahoraMin_();
    var J = r.jor || {}, sal = J.salida ? plMin_(J.salida) : cam && cam.inicio ? plMin_(cam.inicio) : null; if (sal === null) sal = plMin_(r.horaSalida); if (sal === null) sal = 450;
    var S = mdSecuencia_(r).map(function (q, i) { var p = q.p || {}, plan = q.tipo === 'planta' ? null : plMin_(p.horaPlan), h = p.hecha ? plMin_(p.horaHecha) : null; return { i: i, tipo: q.tipo, p: q.p || null, d: q.d || null, n: q.i, ll: mdLL_(q), plan: plan, hecha: !!p.hecha, t: h !== null ? h : p.hecha ? plan : null, s: null }; });
    var ult = sal; S.forEach(function (q) { if (q.hecha && q.t !== null) ult = Math.max(ult, q.t); });
    S.forEach(function (q) { if (q.hecha && q.t !== null) return; var t = q.plan !== null ? q.plan + (q.hecha ? 0 : mas) : ult + 35; if (!q.hecha) { t = Math.max(t, ult + 8); if (hoy()) t = Math.max(t, ya + 6); } q.t = t; ult = Math.max(ult, t); });
    var reg = plMin_(r.regresoMin); if (typeof r.regresoMin === 'number') reg = r.regresoMin; reg = J.llegada ? Math.max(plMin_(J.llegada), sal) : Math.max(reg === null ? 0 : reg + mas, ult + 20, J.abierta && hoy() ? ya + 6 : 0);
    return { r: r, k: k, c: Planificar2.colorR(MD, r), S: S, sal: sal, reg: reg, ret: ret, cam: cam, g: null, L: null, pines: [] };
  }
  function atrasada(q) { return E.t === null && !!q.p && mdAtrasada_(q.p); }
  function sigue(x) { return x.S.filter(function (q) { return q.p && !hechaA(q, E.t); })[0] || null; }
  function van(x) { return x.S.filter(function (q) { return q.p && hechaA(q, E.t); }).length; }
  function tiempos(x) { return !x.S.some(function (q) { return q.p && !q.hecha; }); }
  function hechaA(q, t) { return t === null ? q.hecha : q.t <= t; }

  /* ── dónde va por su camino a una hora ── */
  function medir(x, g) {
    var L = [0], i; for (i = 1; i < g.length; i++) L.push(L[i - 1] + Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1])); x.g = g; x.L = L;
    var j = 0; x.S.forEach(function (q) { if (!q.ll) return; var m = -1, d = 1e9; for (i = j; i < g.length; i++) { var e = Math.hypot(g[i][0] - q.ll[0], g[i][1] - q.ll[1]); if (e < d) { d = e; m = i; } if (d < .0004 && e > d * 4 + .002) break; } j = m; q.s = L[m]; });
  }
  function enS(x, s) { var L = x.L, g = x.g, a = 0, b = L.length - 1; if (s <= 0) return { p: g[0], i: 0 }; if (s >= L[b]) return { p: g[b], i: b }; while (b - a > 1) { var m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } var u = (s - L[a]) / ((L[b] - L[a]) || 1); return { p: [g[a][0] + (g[b][0] - g[a][0]) * u, g[a][1] + (g[b][1] - g[a][1]) * u], i: a }; }
  function sA(x, t) {
    if (t <= x.sal) return 0; var A = [[x.sal, 0]]; x.S.filter(function (q) { return q.s !== null; }).sort(function (a, b) { return a.t - b.t; }).forEach(function (q) { var v = A[A.length - 1], ll = q.t - Math.min(12, (q.t - v[0]) * .45); A.push([ll, q.s], [q.t, q.s]); }); A.push([Math.max(x.reg, A[A.length - 1][0] + 5), x.L[x.L.length - 1]]);
    for (var i = 1; i < A.length; i++) if (t <= A[i][0]) return A[i - 1][1] + (A[i][1] - A[i - 1][1]) * ((t - A[i - 1][0]) / ((A[i][0] - A[i - 1][0]) || 1)); return A[A.length - 1][1];
  }
  function sHecho(x) { return x.S.reduce(function (a, q) { return q.hecha && q.s !== null ? Math.max(a, q.s) : a; }, 0); }
  function hasta(x, s) { var e = enS(x, s); return x.g.slice(0, e.i + 1).concat([e.p]); }

  /* ════════ la pantalla: se arma una vez y después solo cambia lo que cambió ════════ */
  function armar() {
    var c = $('md-cuerpo'); if ($('mx') && c.contains($('mx'))) return false;
    c.className = ''; c.innerHTML = '<div id="mx" class="pn"><header id="mx-cab"><div class="pn-tit"><h1>Mapa del día</h1><span id="mx-sub"></span></div>' + seg('mx-v', [['hoy', 'Rutas'], ['cli', 'Clientes']], MD_V, 'MapaDia.vista', 'Qué ver') +
      '<div class="pn-nav" id="mx-nav">' + bot('pn-ic', acc('dia(-1)'), I.izq, ' aria-label="Día anterior" title="Día anterior"') + '<label class="pn-fe"><span></span><input type="date" id="mx-f" aria-label="Elegir la fecha" onchange="if(this.value)MapaDia.fecha(this.value)"></label>' + bot('pn-ic', acc('dia(1)'), I.der, ' aria-label="Día siguiente" title="Día siguiente"') + bot('pn-b chico', acc("fecha('')"), 'Volver a hoy', ' id="mx-hoy"') + '</div><span class="pn-sp"></span>' + bot('mx-vivo', acc('refresca(1)'), '', ' id="mx-vivo" title="Actualizar ahora"') + '</header>' +
      '<div id="mx-z"><div id="md-mapa"></div><div id="mx-h">' + bot('pn-ic', acc('panel()'), I.lado, ' id="mx-pa" title="Ocultar o mostrar la lista" aria-label="Ocultar o mostrar la lista"') + '<div id="mx-ch"></div></div><aside class="pn-tj" id="mx-p" aria-live="polite"><button type="button" id="mx-asa" onclick="' + acc('abre()') + '" aria-label="Abrir o cerrar la lista"><i></i></button><div id="mx-pc"></div></aside><section class="pn-tj" id="mx-t"><div id="mx-no" role="status"></div><div id="mx-ti"></div></section><div id="mx-va"></div><div id="mx-ub"></div></div></div>';
    map = null; E.enc = ''; tira(); hoja(); if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!$('mx-z')) return ro.disconnect(); alto(); if (map) map.invalidateSize({ pan: false }); medidas(); }); ro.observe($('mx-cab')); ro.observe($('mx-z')); ro.observe($('mx-t')); } return true;
  }
  function alto() { var z = $('mx-z'); if (!z) return; if (cel()) { var y = z.getBoundingClientRect().top + scrollY; z.style.height = Math.max(420, innerHeight - y - 62) + 'px'; } else z.style.height = ''; }
  function mapa() {
    if (!window.L) return; if (map && map.getContainer() === $('md-mapa')) { map.invalidateSize({ pan: false }); return; }
    if (MD_MAP) { try { MD_MAP.remove(); } catch (e) { /* ya no estaba */ } }
    map = MD_MAP = m36Mapa_('md-mapa', { zoomAnimation: true, fadeAnimation: true, markerZoomAnimation: true }); map.setView(MD.base ? [MD.base.lat, MD.base.lng] : [8.99, -79.52], 11); map.createPane('mx-casa').style.zIndex = 395; map.createPane('mx-ra').style.zIndex = 412; map.createPane('mx-vz').style.zIndex = 690; VZ = null; capa = null;
    map.on('dragstart', function () { E.sigue = false; botones(); }); map.on('click', function (e) { if (E.ub && !E.ub.x) return ponUb([e.latlng.lat, e.latlng.lng]); clearTimeout(E.fo); E.fo = setTimeout(fondo, 230); }); map.on('dblclick zoomstart movestart', function () { clearTimeout(E.fo); });
  }
  /* tocar el fondo del mapa cierra la ficha abierta y deja el mapa donde está; se espera un instante por si es doble toque para acercar */
  function fondo() {
    if (!map || !MD) return; if (E.ub) { if (E.ub.x) API.ubFin(1); return; }
    if (cli()) { if (E.cli) API.cliente(0, 1); else if (E.ab) API.abre(false); return; }
    if (E.p >= 0) { var de = E.de; API.ruta(de, 1, 1); if (cel()) API.abre(false); } else if (E.ab) API.abre(false); else if (E.r) API.ruta('', 1, 1);
  }
  function aire() { return cel() ? { paddingTopLeft: [26, 70], paddingBottomRight: [26, E.ab ? $('mx-z').offsetHeight * .62 + 20 : (E.ub ? 0 : $('mx-t').offsetHeight) + E.pic + 24], maxZoom: 15 } : { paddingTopLeft: [E.solo ? 60 : 382, 76], paddingBottomRight: [70, $('mx-t').offsetHeight + 40], maxZoom: 15 }; }
  function encuadra(B, vuela) { B = B.filter(Boolean); if (!map || !B.length) return; if (B.length === 1) return centra(B[0]); var o = aire(), z = map.options.zoomSnap; map.options.zoomSnap = .25; map.stop(); if (vuela && !sinMov()) map.flyToBounds(B, Object.assign({ duration: .75, easeLinearity: .22 }, o)); else map.fitBounds(B, Object.assign({ animate: false }, o)); map.options.zoomSnap = z; }
  function centra(ll, z, foto) { if (!map || !ll) return; z = Math.max(map.getZoom(), z || 14); var a = aire(), d = [(a.paddingTopLeft[0] - a.paddingBottomRight[0]) / 2, (a.paddingTopLeft[1] - a.paddingBottomRight[1]) / 2 + (foto ? cel() ? 92 : 108 : 0)], c = map.unproject(map.project(ll, z).subtract(d), z); map.stop(); if (sinMov()) map.setView(c, z, { animate: false }); else map.flyTo(c, z, { duration: .7 }); }
  function otraCapa() { var v = capa; if (v) { if (sinMov()) v.remove(); else { v.eachLayer(function f(l) { if (l.eachLayer) return l.eachLayer(f); var e = l._path || l._icon; if (e) e.classList.add('pn-va2'); }); setTimeout(function () { try { v.remove(); } catch (e) { /* el mapa ya no estaba */ } }, 260); } } capa = L.layerGroup().addTo(map); }

  /* ── pintar ── */
  function pinta(cambio) {
    if (!MD) return; var nuevo = armar(); if (cambio === undefined) cambio = nuevo; $('mx').className = 'pn ' + (cel() ? 'cel' : 'esc') + ' ' + MD_V + (E.solo && !cel() ? ' solo' : '') + (E.ab ? ' ab' : '') + (hoy() ? ' hoy' : '');
    alto(); if (E.r && !MD.rutas.some(function (r) { return r.rutaId === E.r; })) { E.r = ''; E.p = -1; } MD_RSEL = E.r ? MD.rutas.findIndex(function (r) { return r.rutaId === E.r; }) : null;
    mapa(); cab(); if (cli()) dibujaCli(cambio); else dibujaRutas(cambio); pastilla($('mx-v'), MD_V); hoja();
  }
  function cab() {
    var R = MD.rutas, tot = 0, he = 0, at = 0, k = 0; R.forEach(function (r) { tot += r.paradas.length; he += r.hechas; k += r.kg; r.paradas.forEach(function (p) { if (mdAtrasada_(p)) at++; }); });
    var s = cli() ? n(MD.clientes.length, 'cliente', 'clientes') + ' en el mapa' + (MD.sinUbicacion.length ? ' · ' + MD.sinUbicacion.length + ' sin ubicar' : '') : !R.length ? 'Sin rutas publicadas' : MD.fecha > MD.hoy ? n(R.length, 'ruta', 'rutas') + ' y ' + n(tot, 'parada', 'paradas') + ' por hacer' : he + ' de ' + n(tot, 'parada hecha', 'paradas hechas') + (at ? ' · <em class="warn">' + n(at, 'atrasada', 'atrasadas') + '</em>' : '') + ' · ' + kg(k);
    poner($('mx-sub'), s); $('mx-nav').hidden = cli(); $('mx-hoy').hidden = hoy(); $('mx-hoy').textContent = cel() ? 'Hoy' : 'Volver a hoy'; $('mx-f').value = MD.fecha; poner(document.querySelector('#mx-nav .pn-fe span'), (hoy() ? 'Hoy, ' : '') + (hoy() ? dia(MD.fecha).toLowerCase() : fechaLargaIni_(MD.fecha))); vivo();
  }
  function vivo() { var b = $('mx-vivo'); if (!b) return; var s = Math.round((Date.now() - (E.hora || Date.now())) / 1000); b.classList.toggle('on', hoy() && !cli()); poner(b, E.cargando ? '<i class="pn-gi"></i><span>Actualizando</span>' : hoy() && !cli() ? '<i></i><span>En vivo' + (s >= 90 ? ' · hace ' + Math.round(s / 60) + ' min' : cel() ? '' : ' · al día') + '</span>' : I.rec + '<span>Actualizar</span>'); }

  /* ════════ RUTAS ════════ */
  function dibujaRutas(cambio) {
    var viejo = E.X, B = []; E.X = MD.rutas.map(modelo); var firma = JSON.stringify([MD.fecha, E.X.map(function (x) { return [x.r.rutaId, x.c, x.S.map(function (q) { return q.ll; })]; })]);
    if (!cambio && firma === E.firma && E.modo === 'hoy') { E.X.forEach(function (x, i) { var v = viejo[i]; ['casa', 'pen', 'hec', 'flu', 'tz'].forEach(function (k) { x[k] = v[k]; }); x.pines = v.pines; if (v.g) medir(x, v.g); if (v.mk) x.mk = v.mk; }); aplica(); panel(); lineas(); chips(); return; }
    if (firma !== E.firma || E.modo !== 'hoy') { para(); E.t = null; } E.firma = firma; E.modo = 'hoy'; if (!map) return; otraCapa(); var b = MD.base ? [MD.base.lat, MD.base.lng] : null; if (b) { B.push(b); marcador(b, '<div class="pn-pm ba">' + I.casa + '</div>', 0, MD.base.nombre || 'Base').addTo(capa); }
    var c0 = capa, faltan = E.X.length, k = 0;
    E.X.forEach(function (x, i) {
      x.car = i - (E.X.length - 1) / 2; var op = { interactive: true, bubblingMouseEvents: false, lineCap: 'round', lineJoin: 'round' };
      x.casa = L.polyline([], Object.assign({ pane: 'mx-casa', color: '#fff', weight: 9, opacity: .92 }, op)); x.pen = L.polyline([], Object.assign({ color: x.c, weight: 4.5, opacity: .5 }, op)); x.hec = L.polyline([], Object.assign({ color: x.c, weight: 6, opacity: 1 }, op)); x.flu = L.polyline([], { color: '#fff', weight: 2.2, opacity: .95, interactive: false, className: 'pn-fl' });
      [x.casa, x.pen, x.hec].forEach(function (l) { l.addTo(c0).on('click', function () { API.ruta(x.r.rutaId); }).on('mouseover', function () { resalta(x.r.rutaId); }).on('mouseout', function () { resalta(''); }); });
      x.S.forEach(function (q, j) { if (!q.ll) return; B.push(q.ll); var m = marcador(q.ll, q.tipo === 'planta' ? '<div class="mx-pl">' + I.planta + '<span>' + esc(q.d.nombre) + '</span></div>' : '<div class="pn-pm mx-n' + (sinMov() ? '' : ' cae') + '" style="--c:' + x.c + ';--n:' + (i * 2 + j) + '"></div>', 0, q.tipo === 'planta' ? q.d.nombre + ' · recibe ' + q.d.desde + '–' + q.d.hasta : '').addTo(c0); if (q.p) m.on('click', function () { API.parada(x.r.rutaId, q.i); }).on('mouseover', function () { API.mira(x.r.rutaId, q.i); }).on('mouseout', function () { API.mira('', -1); }); x.pines[q.i] = m; });
      var P = (b ? [b] : []).concat(x.S.map(function (q) { return q.ll; }).filter(Boolean), b ? [b] : []), listo = function (g) {
        if (capa !== c0) return; medir(X(x.r.rutaId) || x, g); if (X(x.r.rutaId) !== x) { x.g = g; x.L = X(x.r.rutaId).L; } g.forEach(function (p, z) { if (z % 6 === 0) B.push(p); });
        var y = X(x.r.rutaId) || x, t0 = performance.now(), D = sinMov() ? 0 : 1000; y.crece = D ? 0 : 1; if (D) requestAnimationFrame(function paso(t) { if (capa !== c0) return; var u = Math.min(1, Math.max(0, (t - t0) / D)); y.crece = 1 - Math.pow(1 - u, 2.4); aplicaX(y); if (u < 1) requestAnimationFrame(paso); });
        else aplicaX(y); if (!--faltan) { aplica(); if (!E.r && !E.toco) encuadra(B, true); }
      };
      if (P.length < 2) { faltan--; return; }
      if (b && m36TrazoOk_(x.r.trazo, P)) listo([].concat.apply([], x.r.trazo.legs.map(function (l) { return m36Dec_(l); }))); else if (window.G47) { G47.linea(c0, P, [], { listo: listo }); k++; }
    });
    E.X.forEach(function (x) { if (E.gps && rastro(x)) B = B.concat.apply(B, x.ra.S); }); if (k) U.avance(map); if (B.length > 1) { E.toco = false; encuadra(E.r && X(E.r) ? puntos(X(E.r)) : B, !!cambio && E.enc !== ''); } E.enc = MD.fecha; aplica(); panel(); lineas(); chips();
  }
  function puntos(x) { return (MD.base ? [[MD.base.lat, MD.base.lng]] : []).concat(x.S.map(function (q) { return q.ll; }).filter(Boolean), x.g ? x.g.filter(function (_, i) { return i % 6 === 0; }) : [], E.gps && rastro(x) ? [].concat.apply([], x.ra.S) : []); }
  /* cómo se ve cada ruta a la hora que se mira */
  function aplicaX(x) {
    var t = E.t, v = E.hov || E.r, on = !v || v === x.r.rutaId, solo = !!v && on, s = x.g ? (t === null ? (pasado() && tiempos(x) ? x.L[x.L.length - 1] : sHecho(x)) : sA(x, t)) : 0, d = solo ? 0 : x.car * 3.4, tr = d ? 'translate(' + d + 'px,' + d + 'px)' : 'none';
    if (x.g) {
      var tot = x.L[x.L.length - 1], u = x.crece === undefined ? 1 : x.crece, fin = tot * u, todo = u < 1 ? hasta(x, fin) : x.g; x.casa.setLatLngs(todo); x.pen.setLatLngs(todo); x.hec.setLatLngs(s > 0 ? hasta(x, Math.min(s, fin)) : []);
      x.casa.setStyle({ opacity: on ? .92 : 0, weight: solo ? 11 : 9 }); x.pen.setStyle({ opacity: on ? .5 : .1, weight: solo ? 5.5 : 4.5 }); x.hec.setStyle({ opacity: on ? 1 : .14, weight: solo ? 7 : 6 });
      if (solo && u === 1 && !sinMov() && s < tot * .995) { x.flu.setLatLngs(x.g.slice(enS(x, s).i)); if (!capa.hasLayer(x.flu)) x.flu.addTo(capa); } else if (capa.hasLayer(x.flu)) capa.removeLayer(x.flu);
      [x.casa, x.pen, x.hec, x.flu].forEach(function (l) { if (l._path) l._path.style.transform = tr; }); if (solo) [x.casa, x.pen, x.hec].forEach(function (l) { l.bringToFront(); }); if (solo && capa.hasLayer(x.flu)) x.flu.bringToFront();
    }
    x.S.forEach(function (q) { var m = x.pines[q.i], e = m && m._icon; if (!e) return; e.classList.toggle('apaga', !on); if (!q.p) return; var p = e.firstChild, h = hechaA(q, t), a = t === null && atrasada(q), c = (h ? 'h' : a ? 'a' : 'p') + (E.p === q.i && E.r === x.r.rutaId ? 'e' : ''); if (p._c !== c) { var antes = p._c; p._c = c; p.classList.toggle('he', h); p.classList.toggle('ta', a); p.classList.toggle('el', c.length > 1); p.innerHTML = h ? I.ok : q.n + 1; if (antes && antes.charAt(0) === 'p' && h && !sinMov()) p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); } m.setZIndexOffset(c.length > 1 ? 1400 : solo ? 700 : h ? 0 : 200); e.title = q.p.nombre + ' · ' + (h ? H(q.t) : (a ? 'atrasada, plan ' : 'cerca de las ') + H(a ? q.plan : q.t)); });
    camion(x, on);
  }
  function aplica() { if (!map || cli()) return; E.X.forEach(aplicaX); if (E.sigue && E.r) { var x = X(E.r); if (x && x.mk) { var p = map.latLngToContainerPoint(x.mk.getLatLng()), z = map.getSize(), a = aire(); if (p.x < a.paddingTopLeft[0] + 50 || p.x > z.x - 90 || p.y < 90 || p.y > z.y - a.paddingBottomRight[1] - 40) centra(x.mk.getLatLng(), map.getZoom()); } } }
  /* el camión: en vivo, donde dice su posición; al mover la hora, donde iba según los recibos */
  function camion(x, on) {
    var t = E.t, c = x.cam, ll = null, est = ''; if (t === null) { if (c && m36LL_(c.lat, c.lng)) { ll = [c.lat, c.lng]; est = c.cerrada ? 'gr' : c.sinSenal ? 'am' : 've'; } } else if (x.g && t > x.sal && t < x.reg) { ll = enS(x, sA(x, t)).p; est = 'es'; }
    if (!ll) { if (x.mk) { x.mk.remove(); x.mk = null; } } else {
      if (!x.mk || !capa.hasLayer(x.mk)) { x.mk = L.marker(ll, { zIndexOffset: 5000, icon: L.divIcon({ className: 'mx-cm', iconSize: [0, 0], html: '<div class="mx-cam" style="--c:' + x.c + '">' + CAM + '<span>' + esc(pila(x.r.conductor)) + '</span><i></i></div>' }) }).addTo(capa).on('click', function () { API.ruta(x.r.rutaId, 1); }); }
      x.mk.setLatLng(ll); var e = x.mk._icon; if (e) { e.classList.toggle('apaga', !on); e.classList.toggle('vuela', t === null); e.firstChild.dataset.e = est; }
    }
    pintaRastro(x, on);
  }
  /* ── el rastro: por dónde ha pasado el camión de verdad, siempre a la vista (Álvaro, 29 dic 2026) ──
     Solo une posiciones medidas. Si entre una y otra pasó un rato sin buena señal, ahí la línea se corta y se dice: no se inventa la calle. */
  var RAS = {}, R_HUECO = 180, R_LEJOS = 400, R_VEL = 45;
  function metros(a, b) { return Math.hypot((a[1] - b[1]) * 111320, (a[2] - b[2]) * 111320 * Math.cos(a[1] * Math.PI / 180)); }
  function limpia(T) {
    var S = [], H_ = [], cur = null, ult = null, duda = null, i, L = [], corta = function (p) { H_.push([ult[0], p[0]]); cur = [p]; S.push(cur); ult = p; };
    /* una posición suelta que salta y vuelve al mismo sitio en menos de tres minutos es un error de la antena */
    T.forEach(function (p) { p = [Number(p[0]), Number(p[1]), Number(p[2])]; if (L.length && p[0] <= L[L.length - 1][0]) return; L.push(p); });
    L = L.filter(function (p, k) { var a = L[k - 1], b = L[k + 1]; if (!a || !b || b[0] - a[0] > R_HUECO) return true; var m = Math.min(metros(a, p), metros(p, b)); return m < 150 || metros(a, b) > m * .35; });
    for (i = 0; i < L.length; i++) {
      var p = L[i]; if (!ult) { cur = [p]; S.push(cur); ult = p; continue; } var d = metros(ult, p), dt = Math.max(1, p[0] - ult[0]);
      if (d / dt > R_VEL) { if (duda && metros(duda, p) / Math.max(1, p[0] - duda[0]) <= R_VEL) { corta(duda); duda = null; i--; } else duda = p; continue; }
      duda = null; if (d < 12) { ult = [p[0], ult[1], ult[2]]; continue; } if (dt > R_HUECO && d > R_LEJOS) { corta(p); continue; } cur.push(p); ult = p;
    }
    return { S: S.filter(function (z) { return z.length > 1; }).map(function (z) { return z.map(function (q) { return [q[1], q[2]]; }); }), H: H_, de: L.length ? L[0][0] : null, a: ult ? ult[0] : null, u: ult };
  }
  /* hoy viene con el mapa; el de un día pasado se pide al tocar la ruta */
  function rastro(x) {
    var k = PIN + '|' + x.r.rutaId, c = x.cam, T = hoy() ? c && c.traza : RAS[k] && RAS[k].T; if (!T || !T.length) return null; var f = T.length + '|' + T[T.length - 1][0] + '|' + (c ? c.lat + ',' + c.lng : ''); if (x.ra && x.ra.f === f) return x.ra;
    var r = limpia(T); r.f = f; r.v = 0;
    if (hoy() && c && !c.cerrada && c.hace !== null && c.hace !== undefined) { var en = Math.round((E.hora || Date.now()) / 1000) - c.hace; if (r.u && en - r.a > R_HUECO) r.mal = r.a; }
    r.S.forEach(function (z) { r.v += z.length; }); return x.ra = r;
  }
  function pideRastro(x) {
    var k = PIN + '|' + x.r.rutaId, ses = PIN; if (!pasado() || RAS[k] || !E.gps || !vistaLogistica_()) return; var r = RAS[k] = { va: 1 }, fin = function (T, mal) { if (ses !== PIN) return; r.va = 0; r.T = T; if (mal) { r.mal = 1; setTimeout(function () { if (RAS[k] === r) delete RAS[k]; }, 20000); } if (!MD || cli() || E.r !== x.r.rutaId) return; aplica(); if (E.p < 0) panel(); };
    google.script.run.withSuccessHandler(function (v) { fin((v && v.ok && v.traza) || [], !v || !v.ok); }).withFailureHandler(function () { fin([], 1); }).api_rutaEstudio(ses, x.r.rutaId);
  }
  function hm(s) { var d = new Date(s * 1000 - 18000000); return H(d.getUTCHours() * 60 + d.getUTCMinutes()); }
  function corte(S, m) { var o = [], i, j; for (i = 0; i < S.length && m > 0; i++) { var l = [S[i][0]]; for (j = 1; j < S[i].length && m > 0; j++) { var a = S[i][j - 1], b = S[i][j], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = d ? Math.min(1, m / d) : 1; l.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); m -= d; } o.push(l); } return o; }
  function largo(S) { return S.reduce(function (t, z) { for (var j = 1; j < z.length; j++) t += Math.hypot(z[j][0] - z[j - 1][0], z[j][1] - z[j - 1][1]); return t; }, 0); }
  function pintaRastro(x, on) {
    if (E.r === x.r.rutaId) pideRastro(x); var r = E.gps && E.t === null && on ? rastro(x) : null, z = x.tz; if (z && !capa.hasLayer(z.a)) z = x.tz = null;
    if (!r || !r.S.length) { if (z) { cancelAnimationFrame(z.q); z.a.remove(); z.b.remove(); x.tz = null; } return; }
    var tot = largo(r.S), pon = function (S) { z.a.setLatLngs(S); z.b.setLatLngs(S); };
    if (!z) { var o = { pane: 'mx-ra', interactive: false, lineCap: 'round', lineJoin: 'round', smoothFactor: 1 }; z = x.tz = { a: L.polyline([], Object.assign({ color: '#fff', weight: 8, opacity: .95 }, o)).addTo(capa), b: L.polyline([], Object.assign({ color: '#0f2a57', weight: 4, opacity: 1, className: 'mx-ras' }, o)).addTo(capa), m: 0 }; }
    if (z.f === r.f) return; z.f = r.f; cancelAnimationFrame(z.q); var de = z.m > tot ? 0 : z.m, D = de ? 900 : 1300, t0 = performance.now(); if (sinMov() || document.visibilityState !== 'visible') { z.m = tot; return pon(r.S); }
    /* al abrir se dibuja de principio a fin; con cada posición nueva crece solo lo que avanzó */
    pon(corte(r.S, de)); z.q = requestAnimationFrame(function paso(t) { var u = Math.min(1, Math.max(0, (t - t0) / D)), m = de + (tot - de) * (1 - Math.pow(1 - u, 3)); z.m = m; if (u < 1) { pon(corte(r.S, m)); z.q = requestAnimationFrame(paso); } else { z.m = tot; pon(r.S); } });
  }
  /* lo que dice la línea, con palabras: desde cuándo hay rastro y dónde faltó */
  function dicho(x) {
    if (!E.gps || E.t !== null) return ''; var k = RAS[PIN + '|' + x.r.rutaId], r = rastro(x), g = function (t, c) { return '<p class="mx-ra ' + (c || '') + '">' + t + '</p>'; };
    if (pasado() && k && k.va) return g('<i class="pn-gi"></i><span>Buscando por dónde pasó</span>'); if (pasado() && k && k.mal) return g('<span>No se pudo traer el rastro. Toca «Por dónde pasó» para probar otra vez.</span>');
    if (!r) return pasado() && k ? g('<span>Esta ruta no tiene rastro guardado.</span>') : ''; var N = r.H.map(function (h) { return 'de ' + hm(h[0]) + ' a ' + hm(h[1]); }), t = '';
    if (N.length) t = 'Sin buena señal ' + (N.length > 2 ? n(N.length, 'vez', 'veces') + ', la más larga ' + N[r.H.reduce(function (a, h, i) { return h[1] - h[0] > r.H[a][1] - r.H[a][0] ? i : a; }, 0)] : N.join(' y ')) + ': ahí la línea se corta.';
    if (r.mal) t += (t ? ' ' : '') + 'Desde las ' + hm(r.mal) + ' la señal no alcanza para dibujar.';
    return (r.S.length ? g('<i></i><span>Por dónde pasó, desde las ' + hm(r.de) + '</span>') : '') + (t ? g('<span>' + t + '</span>', r.mal ? 'av' : '') : '');
  }
  function resalta(id) { if (E.hov === id) return; E.hov = id; aplica(); [].forEach.call(document.querySelectorAll('#mx-pc .mx-r,#mx-ti .ca'), function (e) { e.classList.toggle('hov', !!id && e.dataset.r === id); }); }

  /* chips de arriba: una ruta o todas */
  function chips() {
    if (cli()) { poner($('mx-ch'), ''); return; }
    poner($('mx-ch'), E.X.length > 1 ? '<div class="mx-sg">' + bot('', acc("ruta('')"), 'Todas', ' aria-pressed="' + !E.r + '"') + E.X.map(function (x) { return bot('', acc("ruta('" + att(x.r.rutaId) + "')"), '<i style="background:' + x.c + '"></i>' + esc(pila(x.r.conductor)), ' aria-pressed="' + (E.r === x.r.rutaId) + '"'); }).join('') + '</div>' : '');
  }
  function botones() { var b = $('mx-sig'); if (b) b.setAttribute('aria-pressed', String(E.sigue)); }

  /* ── la lista ── */
  /* sin GPS de satélite la posición sale de la antena: el camión se mueve pero nunca trae velocidad (el servidor la manda en 0) */
  function sinSatelite(c) { var T = c.traza || [], a = T[0]; return c.vel === null || c.vel === undefined || (!T.some(function (p) { return Number(p[3]) > 0; }) && T.some(function (p) { return Math.hypot(p[1] - a[1], p[2] - a[2]) > .003; })); }
  /* un viaje sin clientes: a planta, o una jornada abierta sin ruta */
  function sinCli(r) { return r.paradas.length ? '' : r.tipo === 'planta' ? 'Viaje a planta' : r.sinCrear ? 'Recorrido sin ruta' : ''; }
  /* los kilómetros son los del odómetro y salen al cerrar la jornada */
  function km(r) { var j = r.jor; return j && j.km ? Number(j.km).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' km' : ''; }
  function acta(r) { var A = (r.jor && r.jor.actas) || []; return A.length ? 'Entregó ' + kg(A.reduce(function (s, a) { return s + a.kg; }, 0)) + (A[0].hora ? ' a las ' + H(plMin_(A[0].hora)) : '') : ''; }
  function senal(x) {
    var c = x.cam, j = x.r.jor; if (!hoy() || E.t !== null) return ''; if (j && j.salida && !j.abierta) return '<p class="mx-se gr"><i></i>Jornada cerrada' + (km(x.r) ? ' · ' + km(x.r) : '') + '</p>'; if (!c) return '<p class="mx-se gr"><i></i>' + (ahoraMin_() < x.sal && !x.r.hechas ? 'Sale a las ' + H(x.sal) : 'Sin posición del camión') + '</p>';
    if (c.cerrada) return '<p class="mx-se gr"><i></i>Ruta cerrada' + (km(x.r) ? ' · ' + km(x.r) : '') + '</p>'; if (c.sinSenal) return '<p class="mx-se am"><i></i>Sin señal · última posición ' + MD37.hace(c) + '</p>';
    return '<p class="mx-se ve"><i></i>' + (c.regreso ? 'De regreso a la base · ' : '') + (sinSatelite(c) ? 'Posición aproximada' : c.vel > 2 ? 'En marcha a ' + c.vel + ' km/h' : 'Detenido') + ' · ' + MD37.hace(c) + '</p>';
  }
  function ritmo(x) { if (!hoy() || !x.r.hechas || E.t !== null) return ''; return tiempos(x) ? '<em class="ok">Terminada</em>' : x.ret >= 15 ? '<em class="warn">' + dur(x.ret) + ' tarde</em>' : x.ret <= -15 ? '<em class="ok">' + dur(x.ret) + ' antes</em>' : '<em class="ok">A tiempo</em>'; }
  function puntitos(x) { return '<span class="pu" aria-hidden="true">' + x.S.filter(function (q) { return q.p; }).map(function (q) { return '<i data-i="' + q.i + '" class="' + (hechaA(q, E.t) ? 'he' : atrasada(q) ? 'ta' : '') + '"></i>'; }).join('') + '</span>'; }
  function panel() {
    if (cli()) return panelCli(); var x = X(E.r), h;
    if (x && E.p >= 0 && x.S[E.p]) h = visita(x, x.S[E.p]); else if (x) h = detalle(x);
    else {
      var at = []; if (hoy()) E.X.forEach(function (y) { y.S.forEach(function (q) { if (atrasada(q)) at.push([y, q]); }); });
      h = '<div class="mx-ph"><h2>' + (E.X.length ? n(E.X.length, 'ruta', 'rutas') : 'Sin rutas') + '</h2><small>' + (at.length ? '<em class="warn">' + n(at.length, 'parada atrasada', 'paradas atrasadas') + '</em>' : E.X.length ? 'Toca una para verla sola' : '') + '</small></div><div class="mx-pb">' +
        (at.length ? '<div class="mx-at">' + at.slice(0, 4).map(function (a) { return bot('', acc("parada('" + att(a[0].r.rutaId) + "'," + a[1].i + ')'), I.reloj + '<span><b>' + esc(a[1].p.nombre) + '</b><small>Tocaba a las ' + H(a[1].plan) + ' · ' + esc(pila(a[0].r.conductor)) + '</small></span><em>' + dur(ahoraMin_() - a[1].plan) + '</em>'); }).join('') + '</div>' : '') +
        E.X.map(function (y) { var s = sigue(y), id = att(y.r.rutaId), np = y.r.paradas.length; return '<button type="button" class="mx-r" data-r="' + id + '" onclick="' + acc("ruta('" + id + "')") + '" onmouseenter="' + acc("hov('" + id + "')") + '" onmouseleave="' + acc("hov('')") + '" style="--c:' + y.c + '"><span class="l1"><b>' + esc(pila(y.r.conductor)) + '</b><small>' + esc(y.r.vehiculo) + '</small><strong>' + (!np ? '' : MD.fecha > MD.hoy ? n(np, 'parada', 'paradas') : van(y) + ' de ' + np) + '</strong></span>' + puntitos(y) + (s ? '<span class="l2">' + (van(y) || hoy() ? 'Sigue ' : 'Empieza en ') + '<b>' + esc(s.p.nombre) + '</b></span><span class="l3">' + (hoy() ? 'Llegaría a las ' : pasado() ? 'Llegó a las ' : 'A las ') + H(s.t) + (ritmo(y) ? ' · ' + ritmo(y) : '') + '</span>' : '<span class="l3">' + (sinCli(y.r) ? sinCli(y.r) + (acta(y.r) ? ' · ' + acta(y.r) : '') : kg(y.r.kg) + ' recogidos') + (km(y.r) ? ' · ' + km(y.r) : y.r.jor && y.r.jor.abierta && hoy() && !np ? ' · En curso' : '') + (ritmo(y) ? ' · ' + ritmo(y) : '') + '</span>') + (y.r.tipo === 'planta' && y.r.destino ? '<span class="l3">Entrega en ' + esc(y.r.destino.nombre) + '</span>' : '') + senal(y) + '</button>'; }).join('') +
        (E.X.length ? '' : '<div class="mx-vd">' + I.mapa + '<p>No hay rutas publicadas para este día.</p>' + (esSupervisor() ? bot('pn-b', acc('planificar()'), 'Abrir Planificar') : '') + '</div>') + '</div>';
    }
    cambiaPanel(h, 'r' + E.r + '|' + E.p);
  }
  /* el cambio entre lista, ruta y parada se desliza hacia donde va */
  function cambiaPanel(h, k) {
    setTimeout(vistazo, 0); var c = $('mx-pc'), antes = E.kp, hondo = function (z) { return z === undefined ? -1 : /\|-1$/.test(z) ? (z.length > 5 ? 1 : 0) : 2; }; E.kp = k; var y = c.querySelector('.mx-pb'), sc = y ? y.scrollTop : 0, cam = poner(c, h); if (cam) medidas(); if (!cam || antes === undefined) return; y = c.querySelector('.mx-pb'); if (antes === k) { if (y) y.scrollTop = sc; return; }
    desliza(c, hondo(k) >= hondo(antes) ? 26 : -26);
  }
  /* La lista nunca se vuelve transparente: si el navegador deja la animación a medias, el texto sigue a la vista. Y al terminar se suelta siempre. */
  function desliza(c, d) { if (c._an) c._an.cancel(); clearTimeout(c._at); if (sinMov()) return; c._an = c.animate([{ transform: 'translateX(' + d + 'px)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' }); c._at = setTimeout(function () { if (c._an) c._an.cancel(); c._an = null; }, 420); }
  function atras(txt, f) { return bot('mx-bk', f, I.izq + txt); }
  function detalle(x) {
    var r = x.r, tot = r.paradas.length, id = att(r.rutaId), s = sigue(x), nv = van(x), vi = hoy() && window.INI && INI.vivo ? INI.vivo.filter(function (v) { return v.rutaId === r.rutaId; })[0] : null, tel = vi && vi.telefono ? String(vi.telefono).replace(/[^\d+]/g, '') : '';
    return '<div class="mx-ph de" style="--c:' + x.c + '">' + atras('Todas las rutas', acc("ruta('')")) + '<h2>' + esc(r.conductor) + '</h2><small>' + esc(r.jor && r.jor.vehiculo || r.vehiculo) + ' · ' + (sinCli(r) ? sinCli(r) + (acta(r) ? ' · ' + acta(r) : '') : MD.fecha > MD.hoy && !nv ? n(tot, 'parada', 'paradas') : nv + ' de ' + n(tot, 'parada hecha', 'paradas hechas')) + (r.kg ? ' · ' + kg(r.kg) : '') + (km(r) && !hoy() ? ' · ' + km(r) : '') + '</small>' + senal(x) + dicho(x) + '</div><div class="mx-pb"><dl class="mx-d3"><div><dt>' + (r.jor && r.jor.salida || hoy() && x.cam && x.cam.inicio || pasado() ? 'Salió' : 'Sale') + '</dt><dd>' + (pasado() && !(r.jor && r.jor.salida) ? 'Sin dato' : H(x.sal)) + '</dd></div><div><dt>' + (pasado() || r.jor && r.jor.llegada ? 'Regresó' : r.sinCrear ? 'Regreso' : 'Regresaría') + '</dt><dd>' + (r.jor && r.jor.llegada || !pasado() && !(r.sinCrear && r.jor && r.jor.abierta) ? H(x.reg) : pasado() ? 'Sin dato' : 'En curso') + '</dd></div><div><dt>' + (sinCli(r) ? 'Kilómetros' : 'Ritmo') + '</dt><dd>' + (sinCli(r) ? km(r) || (r.jor && r.jor.abierta && hoy() ? 'En curso' : r.jor ? 'Sin dato' : 'Sin salir') : ritmo(x) || 'Según plan') + '</dd></div></dl>' +
      '<div class="mx-ac">' + (x.cam && !x.cam.cerrada ? bot('pn-b chico', acc('seguir()'), I.foco + 'Seguir', ' id="mx-sig" aria-pressed="' + E.sigue + '" title="El mapa acompaña al camión"') : '') + ((pasado() && vistaLogistica_()) || (x.cam && (x.cam.traza || []).length > 1) ? bot('pn-b chico', acc('gps()'), I.pin + 'Por dónde pasó', ' aria-pressed="' + E.gps + '"') : '') + (tel ? '<a class="pn-b chico" href="tel:' + att(tel) + '">' + I.tel + 'Llamar</a>' : '') + '</div>' +
      '<ol class="mx-l">' + x.S.map(function (q) { if (!q.p) return '<li class="pl"><span class="nu">' + I.planta + '</span><span class="tx"><b>' + esc(q.d.nombre) + '</b><small>' + (acta(r) || 'Entrega en planta · recibe ' + U.rangoT(q.d.desde, q.d.hasta)) + '</small></span></li>'; var p = q.p, a = atrasada(q), dif = q.hecha && q.plan !== null ? q.t - q.plan : 0, ya = hechaA(q, E.t);
        return '<li class="' + (ya ? 'he' : a ? 'ta' : s === q ? 'si' : '') + '"><button type="button" data-i="' + q.i + '" onclick="' + acc("parada('" + id + "'," + q.i + ')') + '" onmouseenter="' + acc("mira('" + id + "'," + q.i + ')') + '" onmouseleave="' + acc("mira('',-1)") + '"><span class="nu">' + (ya ? I.ok : q.n + 1) + '</span><span class="tx"><b>' + esc(p.nombre) + '</b><small>' + (ya && q.hecha ? kg(p.kg) + (Math.abs(dif) >= 15 ? ' · ' + dur(dif) + (dif > 0 ? ' tarde' : ' antes') : '') : a ? '<em class="warn">Tocaba a las ' + H(q.plan) + '</em>' : q.ll ? (q.plan !== null && q.t - q.plan >= 10 && hoy() ? 'Plan ' + H(q.plan) : zona(p.zona)) : '<em class="bad">Sin ubicación</em>') + '</small></span><span class="ho">' + (q.hecha ? '' : '≈ ') + H(q.t) + '</span></button></li>'; }).join('') + '</ol>' +
      (esSupervisor() ? '<div class="mx-pi">' + bot('pn-b', acc("estudiar('" + id + "')"), 'Estudiar la ruta') + (r.sinCrear ? '' : bot('pn-b', acc('planificar()'), 'Cambiarla en Planificar')) + '</div>' : '') + '</div>';
  }
  function visita(x, q) {
    var p = q.p, c = cliente(p.clienteId) || {}, a = atrasada(q), P = x.S.filter(function (z) { return z.p; }), k = P.indexOf(q), id = att(x.r.rutaId), dif = q.hecha && q.plan !== null ? q.t - q.plan : null, folio = String(p.recibo || '').trim();
    var h = '<div class="mx-ph de" style="--c:' + x.c + '"><div class="mx-fi">' + atras('Ruta de ' + esc(pila(x.r.conductor)), acc("ruta('" + id + "',1)")) + '<span class="pn-sp"></span>' + bot('pn-ic', acc("parada('" + id + "'," + (k ? P[k - 1].i : -1) + ')'), I.izq, ' aria-label="Parada anterior"' + (k ? '' : ' disabled')) + '<span class="co">' + (k + 1) + ' de ' + P.length + '</span>' + bot('pn-ic', acc("parada('" + id + "'," + (P[k + 1] ? P[k + 1].i : -1) + ')'), I.der, ' aria-label="Parada siguiente"' + (P[k + 1] ? '' : ' disabled')) + '</div><h2>' + esc(p.nombre) + '</h2><small>' + esc([c.direccion, zona(p.zona)].filter(Boolean).join(' · ')) + '</small></div><div class="mx-pb">' +
      '<div class="mx-es ' + (q.hecha ? 'ok' : a ? 'warn' : '') + '">' + (q.hecha ? I.ok + '<span><b>Visita hecha a las ' + H(q.t) + '</b><small>' + (dif === null ? '' : Math.abs(dif) < 5 ? 'A la hora planeada' : dur(dif) + (dif > 0 ? ' después' : ' antes') + ' de lo planeado') + '</small></span>' : a ? I.reloj + '<span><b>Va ' + dur(ahoraMin_() - q.plan) + ' atrasada</b><small>Tocaba a las ' + H(q.plan) + ' y no tiene recibo</small></span>' : I.reloj + '<span><b>Llegaría a las ' + H(q.t) + '</b><small>' + (q.plan === null ? 'Sin hora planeada' : 'Planeada para las ' + H(q.plan)) + '</small></span>') + '</div>' +
      (q.hecha ? '<div class="mx-kg"><strong>' + kg(p.kg) + '</strong>' + (folio ? '<span>Recibo ' + esc(folio) + '</span>' : '') + '<div id="mx-de" data-f="' + esc(folio) + '"></div></div>' : '') + (enPanel(q.ll) || (q.hecha && cel()) ? FIG : '') +
      (p.hTipo && p.hDesde ? '<p class="mx-li">' + I.reloj + (p.hTipo === 'estricto' ? 'Solo recibe de ' : 'Prefiere de ') + U.rangoT(p.hDesde, p.hHasta) + '</p>' : '') + (q.ll ? '' : '<p class="mx-li bad">' + I.pin + 'No tiene ubicación en el mapa</p>') + (!q.hecha && (c.ultima || c.frec) ? '<p class="mx-li">' + I.cal + (c.ultima ? 'Última visita, ' + dia(c.ultima).toLowerCase() : 'Primera visita') + (c.frec ? ' · ' + esc(zona(c.frec)) : '') + '</p>' : '') +
      '<div class="mx-pi">' + (q.hecha && folio ? bot('pn-b', acc("verRecibo('" + att(folio) + "')"), 'Ver el recibo') : '') + (q.hecha && !cel() && q.ll ? bot('pn-b', acc('lugar()'), 'Ver el lugar', ' id="mx-lu" aria-pressed="' + E.lugar + '"') : '') + (esSupervisor() ? bot('pn-b', acc('ficha(' + Number(p.clienteId) + ')'), 'Ver su ficha') : '') + (esSupervisor() && !q.ll ? bot('pn-b pri', acc('ubicar(' + Number(p.clienteId) + ')'), 'Ponerlo en el mapa') : '') + '</div></div>'; setTimeout(function () { desglose(); fotoPanel(Object.assign({}, c, { id: p.clienteId, nombre: p.nombre })); }, 0); return h;
  }
  function bultos(k, c) { return k === 'cantPunzo' ? n(c, 'envase', 'envases') : n(c, 'bolsa', 'bolsas'); }
  /* lo que dice el recibo de esa visita, además del peso */
  function servicio(d) {
    var a = plMin_(d.horaInicio), b = plMin_(d.horaFinal), m = a !== null && b !== null && b > a ? b - a : 0, L = [];
    if (m) L.push(['En el lugar', H(a) + ' a ' + H(b) + '<small>' + dur(m) + '</small>']); if (d.firmante) L.push(['Recibió', esc(d.firmante)]); if (d.responsable) L.push(['Lo atendió', esc(d.responsable) + (d.vehiculo ? '<small>' + esc(d.vehiculo) + '</small>' : '')]);
    if ((d.entregas || []).length) L.push(['Se le entregó', d.entregas.map(function (e) { return e.cantidad + ' ' + esc(e.nombre); }).join('<br>')]);
    return (L.length ? '<dl class="mx-sv">' + L.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' : '') + (d.obs ? '<p class="mx-ob">' + I.msj + '<span>' + esc(d.obs) + '</span></p>' : '');
  }
  var DES = {};
  function desglose() {
    var e = $('mx-de'); if (!e || e._f) return; e._f = 1; var f = e.dataset.f, ses = PIN, pon = function (d) { if (e.isConnected && ses === PIN) e.innerHTML = d; }, ver = function (d) {
      var T = [['Bioinfecciosos', 'kgBio', '#14306b', 'cantBio'], ['Punzocortantes', 'kgPunzo', '#5b8bd0', 'cantPunzo'], ['Anatomopatológicos', 'kgAnatomo', '#a9bfdd', 'cantAnatomo']].filter(function (t) { return Number(d[t[1]]) > 0; });
      pon((T.length ? '<div class="ba">' + T.map(function (t) { return '<i style="flex:' + Number(d[t[1]]) + ';background:' + t[2] + '"></i>'; }).join('') + '</div>' + T.map(function (t) { return '<p><i style="background:' + t[2] + '"></i>' + t[0] + (Number(d[t[3]]) > 0 ? '<small>' + bultos(t[3], Number(d[t[3]])) + '</small>' : '') + '<b>' + kg(d[t[1]]) + '</b></p>'; }).join('') : '<p>' + (d.constancia ? 'Se llegó y no había desecho para retirar.' : 'El recibo no trae el peso por tipo.') + '</p>') + servicio(d)); };
    if (DES[f]) return ver(DES[f]); pon('<p><i class="pn-gi"></i>Buscando el recibo</p>');
    var mal = function () { pon('<p>No se pudo abrir el recibo. ' + bot('pn-lk', acc('recibo()'), 'Probar otra vez') + '</p>'); };
    google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok || !r.datos || String(r.datos.recibo || '').trim() !== f) return mal(); DES[f] = r.datos; ver(r.datos); }).withFailureHandler(mal).api_obtenerDetalleRecibo(f, '', ses);
  }

  /* ════════ la tira de abajo ════════
     En Rutas es el reloj del día: cada ruta en su carril, con la hora de cada parada. En Clientes, a quién le toca cada día. */
  var W = null;
  function rangoH() { var a = 1440, b = 0; E.X.forEach(function (x) { a = Math.min(a, x.sal); b = Math.max(b, x.reg); }); if (hoy()) { var y = ahoraMin_(); if (y > a - 60 && y < b + 240) { a = Math.min(a, y); b = Math.max(b, y); } } return [Math.floor((a - 10) / 30) * 30, Math.ceil((b + 10) / 30) * 30]; }
  function lineas() {
    var c = $('mx-ti'), t = $('mx-t'); if (!E.X.length) { t.hidden = true; return; } t.hidden = false; W = rangoH(); var pc = function (m) { return ((m - W[0]) / (W[1] - W[0]) * 100).toFixed(3) + '%'; }, paso = (W[1] - W[0]) > 480 && cel() ? 120 : 60, h = '';
    for (var m = Math.ceil(W[0] / 60) * 60; m <= W[1]; m += 60) h += '<span class="hr' + ((m / 60) % (paso / 60) ? ' me' : '') + '" style="left:' + pc(m) + '"><i></i>' + ((m / 60) % (paso / 60) ? '' : '<small>' + U.h12(m).split(':')[0] + (m === Math.ceil(W[0] / 60) * 60 || m === 720 ? ' ' + U.ap(m) : '') + '</small>') + '</span>'; /* */
    poner(c, '<div class="ej" id="mx-ej" role="slider" tabindex="0" aria-label="Hora del día" aria-valuemin="' + W[0] + '" aria-valuemax="' + W[1] + '"><div class="es"><div class="hs">' + h + '</div>' + E.X.map(function (x) { return '<div class="ca" data-r="' + att(x.r.rutaId) + '" style="--c:' + x.c + '"><em>' + esc(pila(x.r.conductor)) + '</em><i class="ln" style="left:' + pc(x.sal) + ';width:' + ((x.reg - x.sal) / (W[1] - W[0]) * 100).toFixed(3) + '%"></i><i class="av" style="left:' + pc(x.sal) + '"></i>' + x.S.map(function (q) { return q.plan !== null && Math.abs(q.plan - q.t) >= 6 ? '<u style="left:' + pc(q.plan) + '"></u>' : ''; }).join('') + x.S.map(function (q) { return '<b data-i="' + q.i + '" data-r="' + att(x.r.rutaId) + '" class="' + (q.p ? '' : 'pl') + '" style="left:' + pc(q.t) + '" title="' + esc((q.p ? q.p.nombre : q.d.nombre) + ' · ' + H(q.t)) + '"></b>'; }).join('') + '</div>'; }).join('') + (hoy() ? '<span class="ah" style="left:' + pc(ahoraMin_()) + '"></span>' : '') + '<span class="cu"><b></b></span></div></div>');
    reloj();
  }
  function quieto() { return hoy() ? Math.min(W[1], Math.max(W[0], ahoraMin_())) : pasado() ? W[1] : W[0]; }
  function reloj() {
    if (!W || cli() || !$('mx-ej')) return; var t = E.t === null ? quieto() : E.t, pc = function (m) { return (m - W[0]) / (W[1] - W[0]) * 100; }, cu = document.querySelector('#mx-ej .cu'); cu.style.left = pc(t) + '%'; cu.classList.toggle('viva', E.t === null); poner(cu.firstChild, U.h12(t)); $('mx-ej').setAttribute('aria-valuenow', Math.round(t)); $('mx-ej').setAttribute('aria-valuetext', H(t));
    var he = 0, tot = 0, k = 0; E.X.forEach(function (x) { var fila = document.querySelector('#mx-ti .ca[data-r="' + att(x.r.rutaId) + '"]'); if (!fila) return; var hh = 0; x.S.forEach(function (q) { var h = hechaA(q, E.t), b = fila.querySelector('b[data-i="' + q.i + '"]'); b.classList.toggle('he', h); b.classList.toggle('ta', E.t === null && atrasada(q)); if (!q.p) return; tot++; if (h) { he++; hh++; if (q.hecha) k += Number(q.p.kg) || 0; } }); fila.classList.toggle('apa', !!E.r && E.r !== x.r.rutaId); fila.querySelector('.av').style.width = Math.max(0, Math.min(x.reg, t) - x.sal) / (W[1] - W[0]) * 100 + '%';
       });
    var fut = E.t !== null && (hoy() ? E.t > ahoraMin_() : !pasado()), tx = E.t === null ? (hoy() ? '<b>Ahora, ' + H(t) + '</b> <span>Arrastra la hora para ver cómo iba o cómo va a quedar el día</span>' : pasado() ? '<b>El día completo</b> <span>Arrastra la hora para ver cómo se hizo</span>' : '<b>Como está planeado</b> <span>Arrastra la hora para recorrerlo</span>') : '<b>' + H(t) + '</b> <span>' + (fut ? 'Irían ' : 'Iban ') + he + ' de ' + (cel() ? tot : n(tot, 'parada', 'paradas')) + (fut ? cel() ? '' : ' · estimado con el ritmo que traen' : k ? ' · ' + kg(k) : '') + '</span>';
    if (E.aviso) tx = E.aviso; $('mx').classList.toggle('mov', E.t !== null || !!E.aviso); var no = $('mx-no'); if (!no.firstChild || !no.querySelector('.tx')) { no.innerHTML = '<div class="tx"></div><div class="bo"></div>'; } poner(no.children[0], tx); poner(no.children[1], (E.t !== null && !E.play ? bot('pn-b chico', acc('ahora()'), hoy() ? (cel() ? 'Ahora' : 'Volver a ahora') : 'Ver todo') : '') + bot('pn-b chico', acc('recorre()'), E.play ? I.pausa + '<span>Pausa</span>' : I.play + '<span>Recorrer el día</span>', ' aria-label="' + (E.play ? 'Pausa' : 'Recorrer el día') + '"'));
  }
  var pideF = 0; function mueve(t) { E.t = t; E.aviso = ''; if (pideF) return; pideF = requestAnimationFrame(function () { pideF = 0; if (cli() || !MD) return; aplica(); reloj(); if (E.p < 0) panel(); }); }
  function para() { if (E.play) { cancelAnimationFrame(E.play); E.play = 0; } }
  function tira() {
    var c = $('mx-ti'), ag = 0, x0 = 0, movio = 0, en = function (e) {
      if (cli()) { var u = document.elementFromPoint(e.clientX, c.getBoundingClientRect().top + 30), b = u && u.closest('.bd'); if (b && b.dataset.f !== E.dia) API.eligeDia(b.dataset.f); return; }
      var r = c.querySelector('.es').getBoundingClientRect(), t = W[0] + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (W[1] - W[0]); if (Math.abs(t - quieto()) < (W[1] - W[0]) * .008) { mueve(null); return; } mueve(t); };
    c.addEventListener('pointerdown', function (e) { if (e.button || (!cli() && !c.querySelector('.es'))) return; para(); ag = 1; movio = 0; x0 = e.clientX; E.punto = !cli() && e.target.closest('.ca b'); try { c.setPointerCapture(e.pointerId); } catch (z) { /* puntero ya suelto */ } if (!E.punto) en(e); $('mx-t').classList.add('ag'); });
    c.addEventListener('pointermove', function (e) { if (!ag) return; if (Math.abs(e.clientX - x0) > 4) movio = 1; if (movio || !E.punto) en(e); });
    ['pointerup', 'pointercancel'].forEach(function (k) { c.addEventListener(k, function () { if (ag && !movio && E.punto) API.parada(E.punto.dataset.r, Number(E.punto.dataset.i)); ag = 0; $('mx-t').classList.remove('ag'); }); });
    c.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (cli()) { var b = e.target.closest('.bd'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); API.eligeDia(b.dataset.f); } else if (b && d) { e.preventDefault(); var q = d < 0 ? b.previousSibling : b.nextSibling; if (q) q.focus(); } return; } if (!d) return; e.preventDefault(); para(); mueve(Math.max(W[0], Math.min(W[1], (E.t === null ? quieto() : E.t) + d * (e.shiftKey ? 30 : 5)))); });
  }

  /* ════════ CLIENTES ════════ */
  function vistos() { var q = norm(E.q.trim()); return MD.clientes.filter(function (c) { return (!MD_Z || c.zona === MD_Z) && (!E.f || c.estado === E.f) && (!E.dia || diaDe(c) === E.dia) && (!q || norm([c.nombre, c.direccion, c.zona].join(' ')).indexOf(q) >= 0); }); }
  function diaDe(c) { return c.estado === 'atrasado' || (c.proxima && c.proxima < MD.hoy) ? 'atr' : c.proxima || ''; }
  function dibujaCli(cambio) {
    if (!map) return; E.t = null; para(); var firma = MD.clientes.map(function (c) { return c.id + c.estado + c.lat + c.lng; }).join();
    if (cambio || E.modo !== 'cli' || firma !== E.firma) {
      E.firma = firma; E.modo = 'cli'; otraCapa(); E.pines = {}; if (MD.base) marcador([MD.base.lat, MD.base.lng], '<div class="pn-pm ba">' + I.casa + '</div>', 0, MD.base.nombre || 'Base').addTo(capa);
      (MD.destinos || []).forEach(function (d) { marcador([d.lat, d.lng], '<div class="mx-pl">' + I.planta + '<span>' + esc(d.nombre) + '</span></div>', 0, d.nombre).addTo(capa); });
      MD.clientes.forEach(function (c, i) { E.pines[c.id] = marcador([c.lat, c.lng], '<div class="mx-c' + (sinMov() || i > 160 ? '' : ' cae') + '" style="--c:' + (MD_EC[c.estado] || ['#98a3b3'])[0] + ';--n:' + i % 24 + '"></div>', 0, c.nombre).addTo(capa).on('click', function () { API.cliente(c.id); }); }); encCli(true);
    }
    pinesCli(); panelCli(); dias(); chips();
  }
  function encCli(v) { var P = vistos().map(function (c) { return [c.lat, c.lng]; }), m = P.filter(function (q) { return q[1] > -79.95 && q[1] < -79.25; }); if (P.length) encuadra(!MD_Z && !E.f && !E.dia && m.length > 5 ? m : P, v); }
  function pinesCli() { var v = {}, hay = E.f || E.dia || E.q.trim() || MD_Z; vistos().forEach(function (c) { v[c.id] = 1; }); Object.keys(E.pines).forEach(function (id) { var m = E.pines[id], e = m._icon; if (!e) return; e.classList.toggle('apaga', !!hay && !v[id] && String(E.cli) !== id); e.firstChild.classList.toggle('el', String(E.cli) === id); m.setZIndexOffset(String(E.cli) === id ? 1400 : v[id] ? 200 : 0); }); }
  function panelCli() {
    var kl = 'cli' + E.cli + '|' + (E.ub ? E.ub.id : ''); if (E.kl !== kl) { E.kl = kl; API.late(0); }
    var c = E.cli && cliente(E.cli), pend = MD.propuestas.length + MD.sinUbicacion.length, h; $('mx').classList.toggle('enub', !!E.ub); if (E.ub) return cambiaPanel(panelUb(), 'ub|9'); if (c) return cambiaPanel(fichaCli(c), 'cli' + c.id + '|9');
    var z = []; MD.clientes.concat(MD.sinUbicacion).forEach(function (x) { if (x.zona && z.indexOf(x.zona) < 0) z.push(x.zona); }); z.sort(); var cu = {}; MD.clientes.forEach(function (x) { if (!MD_Z || x.zona === MD_Z) cu[x.estado] = (cu[x.estado] || 0) + 1; });
    h = '<div class="mx-ph"><div class="mx-bu">' + I.lupa + '<input type="search" id="mx-q" placeholder="Buscar un cliente" aria-label="Buscar un cliente" value="' + esc(E.q) + '" oninput="' + acc('busca(this.value)') + '"></div>' + seg('mx-tb', [['lista', 'Clientes'], ['ubi', 'Por ubicar' + (pend ? ' · ' + pend : '')]], E.tab, 'MapaDia.tab', 'Qué ver') + '</div><div class="mx-pb">';
    if (E.tab === 'ubi') h += (MD.propuestas.length ? '<h3>Las mandó el conductor</h3>' + MD.propuestas.map(function (p) { return bot('mx-u', acc("propuesta('" + att(p.ubId) + "')"), '<span><b>' + esc(p.cliente) + '</b><small>' + esc(pila(p.por)) + (p.antes && p.distancia ? ' · a ' + lejos(p.distancia) + ' de la guardada' : ' · no tenía ubicación') + '</small></span>' + (esSupervisor() ? '<em>Revisar</em>' : ''), esSupervisor() ? '' : ' disabled'); }).join('') : '') + (MD.sinUbicacion.length ? '<h3>No están en el mapa</h3>' + MD.sinUbicacion.map(function (x) { return bot('mx-u', acc('ubicar(' + Number(x.id) + ')'), '<span><b>' + esc(x.nombre) + '</b><small>' + (x.mal ? '<em class="bad">Su punto cae fuera de Panamá</em>' : zona(x.zona)) + '</small></span>' + (esSupervisor() ? '<em>Ubicar</em>' : ''), esSupervisor() ? '' : ' disabled'); }).join('') : '') + (pend ? '' : '<div class="mx-vd">' + I.ok + '<p>Todos los clientes están en el mapa.</p></div>');
    else { var V = vistos(), M = E.f || E.dia || E.q.trim() || MD_Z; h += '<div class="mx-ef">' + Object.keys(MD_EC).filter(function (k) { return cu[k]; }).map(function (k) { return bot('', acc("estado('" + k + "')"), '<i style="background:' + MD_EC[k][0] + '"></i>' + MD_EC[k][1] + '<b>' + cu[k] + '</b>', ' aria-pressed="' + (E.f === k) + '"'); }).join('') + '</div><label class="mx-zo"><span>Zona</span><select onchange="' + acc('zona(this.value)') + '"><option value="">Todas</option>' + z.map(function (y) { return '<option value="' + esc(y) + '"' + (MD_Z === y ? ' selected' : '') + '>' + esc(zona(y)) + '</option>'; }).join('') + '</select></label><h3>' + (M ? n(V.length, 'cliente', 'clientes') : 'Los próximos en tocar') + (M ? bot('pn-lk', acc('limpia()'), 'Quitar filtros') : '') + '</h3>' +
      (V.sort(function (a, b) { return (a.proxima || '9') < (b.proxima || '9') ? -1 : 1; }).slice(0, 40).map(function (x) { return '<button type="button" class="mx-u" onclick="' + acc('cliente(' + Number(x.id) + ')') + '" onmouseenter="' + acc('late(' + Number(x.id) + ')') + '" onmouseleave="' + acc('late(0)') + '"><i style="background:' + (MD_EC[x.estado] || [''])[0] + '"></i><span><b>' + esc(x.nombre) + '</b><small>' + zona(x.zona) + '</small></span><small>' + (x.proxima ? dia(x.proxima) : 'Sin fecha') + '</small></button>'; }).join('') || '<div class="mx-vd">' + I.lupa + '<p>Nadie con ese filtro.</p></div>'); }
    var act = document.activeElement && document.activeElement.id === 'mx-q'; cambiaPanel(h + '</div>', 'l' + E.tab + '|-1'); pastilla($('mx-tb')); if (act) { var i = $('mx-q'); if (i && document.activeElement !== i) { i.focus(); i.setSelectionRange(9999, 9999); } }
  }
  function lejos(m) { return m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.round(m) + ' m'; }
  function fichaCli(c) {
    var es = MD_EC[c.estado] || ['#98a3b3', ''], D = [], d = MD.hoy; for (var i = 0; i < 4; i++) { d = plHabilDespues_(d); D.push(d); }
    var enR = MD.rutas.filter(function (r) { return r.paradas.some(function (p) { return Number(p.clienteId) === Number(c.id); }); })[0]; setTimeout(function () { fotoPanel(c); }, 0);
    return '<div class="mx-ph de" style="--c:' + es[0] + '">' + atras('Clientes', acc('cliente(0)')) + '<h2>' + esc(c.nombre) + '</h2><small>' + esc([c.direccion, zona(c.zona)].filter(Boolean).join(' · ')) + '</small></div><div class="mx-pb">' + (enPanel(m36LL_(c.lat, c.lng)) ? FIG : '') + '<dl class="mx-d3"><div><dt>Última visita</dt><dd>' + (c.ultima ? dia(c.ultima) : 'Ninguna') + '</dd></div><div><dt>Próxima</dt><dd' + (c.estado === 'atrasado' ? ' class="bad"' : '') + '>' + (c.proxima ? dia(c.proxima) : 'Sin fecha') + '</dd></div><div><dt>Frecuencia</dt><dd>' + esc(zona(c.frec) || '—') + '</dd></div></dl>' + (enR && hoy() ? '<p class="mx-li">' + I.ok + 'Va hoy con ' + esc(pila(enR.conductor)) + '</p>' : '') +
      (esSupervisor() ? (E.meter ? '<div class="mx-me"><b>¿Qué día va?</b><div>' + D.map(function (f) { return bot('pn-b', acc('meter(' + Number(c.id) + ",'" + f + "')"), dia(f)); }).join('') + '</div><small>Se abre Planificar en ese día con el cliente ya puesto.</small></div>' : '<div class="mx-pi">' + bot('pn-b pri', acc('meter(' + Number(c.id) + ')'), 'Añadir a una ruta') + bot('pn-b', acc('ficha(' + Number(c.id) + ')'), 'Ver su ficha') + bot('pn-b', acc('ubicar(' + Number(c.id) + ')'), 'Corregir su punto') + '</div>') : '') + '</div>';
  }
  /* ── el vistazo del lugar: al tocar un punto, su foto sale sobre el mapa.
     Primero la foto propia; si no hay, la de Google; si tampoco, la vista desde la calle. ── */
  var FO = {}, VZ = null, FIG = '<figure class="mx-fo" id="mx-fo"></figure>';
  function enPanel(ll) { return !ll || (cel() && cli()); }
  function calle(c) { return c.lat && m36LL_(c.lat, c.lng) && window.G47 && G47.clave ? 'https://maps.googleapis.com/maps/api/streetview?size=640x400&location=' + c.lat + ',' + c.lng + '&fov=80&source=outdoor&return_error_code=true&key=' + encodeURIComponent(G47.clave) : ''; }
  function segura(u) { try { var x = new URL(u, location.href); return x.protocol === 'https:' || x.origin === location.origin ? x.href : ''; } catch (e) { return ''; } }
  function cuando(f) { var x = new Date(f + 'T12:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('es-PA', { month: 'long', year: 'numeric' }); }
  /* las fotos que se pueden enseñar, en orden; los enlaces vencen, por eso se recuerdan 8 minutos */
  function fotosDe(c, listo) {
    var v = FO[c.id], ses = PIN; if (v && Date.now() - v.en < 480000) return listo(v);
    google.script.run.withSuccessHandler(function (r) {
      if (ses !== PIN) return; if (!r || !r.ok) return listo(null); var L = [], g = r.google || {}, au = (g.autor || [])[0], u;
      if (r.url && (u = segura(r.url))) L.push({ u: u, t: 'La entrada', d: cuando(r.en) }); if (g.url && (u = segura(g.url))) L.push({ u: u, t: 'Foto de Google', d: au && au.nombre ? au.nombre : '' }); if ((u = calle(c))) L.push({ u: u, t: 'Desde la calle', d: 'Google', ref: 'origin' });
      FO[c.id] = { en: Date.now(), L: L, pedida: !!r.pedida }; listo(FO[c.id]);
    }).withFailureHandler(function () { if (ses === PIN) listo(null); }).api_fotoLocalVer(ses, c.id);
  }
  function grande(f, c) { var d = document.createElement('dialog'); d.className = 'mx-fg'; d.innerHTML = '<img alt=""><p><b>' + esc(c.nombre) + '</b>' + esc(f.t + (f.d ? ' · ' + f.d : '')) + '</p><button type="button" class="pn-ic" aria-label="Cerrar">' + I.x + '</button>'; var m = d.querySelector('img'); m.referrerPolicy = f.ref || 'no-referrer'; m.src = f.u; d.onclick = function () { d.close(); }; d.onclose = function () { d.remove(); }; document.body.appendChild(d); d.showModal(); }
  function ponFoto(e, c) {
    e.innerHTML = '<span class="ca0" role="status" aria-label="Buscando la foto"></span>';
    fotosDe(c, function (v) {
      if (!e.isConnected) return; var i = 0; (function va() {
        var f = v && v.L[i++]; if (!f) {
          e.innerHTML = '<div class="nf">' + CAMA + '<b>' + (v ? 'Todavía no tiene foto' : 'No se pudo abrir la foto') + '</b>' + (!v ? bot('pn-lk', '', 'Probar otra vez') : v.pedida ? '<small>Ya se le pidió al conductor</small>' : esSupervisor() ? bot('pn-lk', '', 'Pedírsela al conductor') : '') + '</div>'; var b = e.querySelector('button');
          if (b) b.onclick = function (z) { z.stopPropagation(); if (!v) return ponFoto(e, c); b.disabled = true; google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok) { b.disabled = false; return avisoToast((r && r.error) || 'No se pudo pedir.'); } v.pedida = true; avisoToast('El conductor la tomará en la próxima visita.'); va(); }).withFailureHandler(function () { b.disabled = false; avisoToast('Sin conexión.'); }).api_pedirFotoLocal(PIN, c.id, false); }; return;
        }
        var m = new Image(); m.alt = 'Así se ve ' + c.nombre; m.referrerPolicy = f.ref || 'no-referrer'; m.onerror = function () { if (e.isConnected) va(); };
        m.onload = function () { if (!e.isConnected) return; e.innerHTML = '<button type="button" aria-label="Ver la foto en grande"></button><small>' + esc(f.t + (f.d ? ' · ' + f.d : '')) + '</small>'; e.firstChild.appendChild(m); e.firstChild.onclick = function (z) { z.stopPropagation(); grande(f, c); }; if (!sinMov()) m.animate([{ opacity: 0, transform: 'scale(1.08)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' }); }; m.src = f.u;
      })();
    });
  }
  function fotoPanel(c) { var e = $('mx-fo'); if (!e || e._c === c.id) return; e._c = c.id; ponFoto(e, c); }
  function quitaVz() { if (!VZ) return; var v = VZ; VZ = null; var e = v.m._icon && v.m._icon.firstChild; if (!e || sinMov()) return v.m.remove(); e.classList.add('va'); setTimeout(function () { v.m.remove(); }, 200); }
  function vistazo() {
    if (!map || !MD) return; var c = null, ll = null, k = '', tx = '';
    if (cli()) { c = !E.ub && !cel() && E.cli ? cliente(E.cli) : null; if (c && m36LL_(c.lat, c.lng)) { ll = [c.lat, c.lng]; k = 'c' + c.id; tx = c.estado === 'atrasado' ? '<em class="bad">Le tocaba el ' + dia(c.proxima).toLowerCase() + '</em>' : c.proxima ? 'Le toca el ' + dia(c.proxima).toLowerCase() : 'Sin fecha de visita'; } }
    else { var x = X(E.r), q = x && E.p >= 0 ? x.S[E.p] : null; if (q && q.p && q.ll && (!q.hecha || (E.lugar && !cel()))) { c = Object.assign({}, cliente(q.p.clienteId), { id: q.p.clienteId, nombre: q.p.nombre, lat: q.ll[0], lng: q.ll[1] }); ll = q.ll; k = 'p' + E.r + '|' + c.id + (q.hecha ? 'h' : ''); tx = q.hecha ? 'Visita hecha a las ' + H(q.t) : atrasada(q) ? '<em class="warn">Tocaba a las ' + H(q.plan) + '</em>' : pasado() ? 'Sin visita ese día' : 'Llegaría a las ' + H(q.t); } }
    if (E.vzNo && E.vzNo !== k) E.vzNo = ''; if (!k || E.vzNo === k) return quitaVz();
    if (VZ && VZ.k === k) { VZ.m.setLatLng(ll); poner(VZ.m._icon.querySelector('.pi b'), tx); return; } quitaVz();
    var m = L.marker(ll, { pane: 'mx-vz', keyboard: false, icon: L.divIcon({ className: 'mx-vp', iconSize: [0, 0], html: '<div class="mx-vz"><figure class="mx-fo"></figure><div class="pi"><b>' + tx + '</b><button type="button" class="pn-ic" aria-label="Cerrar la foto">' + I.x + '</button></div></div>' }) }).addTo(map), e = m._icon.firstChild; VZ = { k: k, m: m };
    poner(e.querySelector('.pi b'), tx); L.DomEvent.disableClickPropagation(m._icon); e.querySelector('.pi button').onclick = function () { E.vzNo = k; E.lugar = false; var b = $('mx-lu'); if (b) b.setAttribute('aria-pressed', 'false'); quitaVz(); }; ponFoto(e.querySelector('.mx-fo'), c);
  }
  /* a quién le toca cada día: los atrasados y las próximas dos semanas */
  function dias() {
    var D = [], d = MD.hoy, i, k = {}, mx = 1; for (i = 0; i < 14; i++) { D.push(d); var z = new Date(d + 'T12:00:00'); z.setDate(z.getDate() + 1); d = plIso_(z); } MD.clientes.forEach(function (c) { if ((!MD_Z || c.zona === MD_Z) && (!E.f || c.estado === E.f)) { var f = diaDe(c); k[f] = (k[f] || 0) + 1; } }); ['atr'].concat(D).forEach(function (f) { mx = Math.max(mx, k[f] || 0); }); $('mx-t').hidden = false;
    var h = ['atr'].concat(D).map(function (f) { var x = f === 'atr' ? null : new Date(f + 'T12:00:00'), w = x ? x.getDay() : 1; return '<div class="bd' + (f === 'atr' ? ' at' : '') + (f === MD.hoy ? ' hoy' : '') + (w === 0 || w === 6 ? ' fin' : '') + '" role="button" tabindex="0" data-f="' + f + '" aria-pressed="' + (E.dia === f) + '" aria-label="' + (x ? dia(f) : 'Atrasados') + ', ' + n(k[f] || 0, 'cliente', 'clientes') + '"><i class="ba"><em>' + (k[f] || '') + '</em><u style="height:' + (k[f] || 0) / mx * 100 + '%"></u></i><b>' + (x ? x.getDate() : 'Atrás') + '</b><small>' + (x ? 'DLMMJVS'[w] : '') + '</small></div>'; }).join(''), c = $('mx-ti'); if (!c.querySelector('.bs')) { c._h = ''; } poner(c, '<div class="bs">' + h + '</div>');
    var no = $('mx-no'), nd = k[E.dia] || 0; if (!no.querySelector('.tx')) no.innerHTML = '<div class="tx"></div><div class="bo"></div>'; poner(no.children[0], E.dia ? '<b>' + (E.dia === 'atr' ? 'Atrasados' : dia(E.dia)) + '</b> <span>' + (E.dia === 'atr' ? n(nd, 'cliente pasó su fecha', 'clientes pasaron su fecha') : nd === 1 ? 'Le toca a 1 cliente' : 'Les toca a ' + nd + ' clientes') + '</span>' : '<b>A quién le toca</b> <span>Desliza por los días para verlos en el mapa</span>'); poner(no.children[1], E.dia ? bot('pn-b chico', acc("eligeDia('')"), 'Ver todos') : '');
  }

  /* ── ubicar a un cliente o revisar la ubicación que mandó el conductor, sobre el mapa grande ── */
  function panelUb() {
    var u = E.ub, x = u.x, c = x ? { nombre: x.cliente, direccion: '' } : cliente(u.id) || {};
    return '<div class="mx-ph de" style="--c:#0b5394">' + atras('Dejarlo como está', acc('ubFin()')) + '<h2>' + esc(c.nombre) + '</h2><small>' + (x ? 'La mandó ' + esc(x.por) + ' desde la puerta' + (x.precision ? ', con ±' + x.precision + ' m' : '') : esc([c.direccion, zona(c.zona)].filter(Boolean).join(' · '))) + '</small></div><div class="mx-pb">' +
      (x ? (x.nota ? '<p class="mx-li">' + I.msj + '«' + esc(x.nota) + '»</p>' : '') + '<div class="mx-le"><p><i style="background:#0b5394"></i>La del conductor</p>' + (x.antes ? '<p><i style="background:#8a96a8"></i>La guardada, a ' + lejos(x.distancia) + '</p>' : '<p>No tenía ubicación</p>') + '</div><div class="mx-pi">' + bot('pn-b pri', acc('revisa(true)'), 'Usar la del conductor') + bot('pn-b', acc('revisa(false)'), 'Descartarla') + '</div>'
        : '<div class="mx-es">' + I.pin + '<span><b>' + (u.ll ? 'Arrastra el punto para afinarlo' : 'Toca el mapa en la entrada') + '</b><small>' + (u.ll ? u.ll[0].toFixed(5) + ', ' + u.ll[1].toFixed(5) : 'También puedes pegar un enlace de Google Maps') + '</small></span></div><input class="mx-in" id="mx-en" placeholder="Pegar enlace o coordenadas" aria-label="Enlace o coordenadas" oninput="' + acc('enlace(this.value)') + '"><div class="mx-pi">' + bot('pn-b pri', acc('guardaUb()'), 'Guardar la ubicación', u.ll ? '' : ' disabled') + '</div>') + '</div>';
  }
  function limpiaUb() { if (capaU) { capaU.remove(); capaU = null; } $('mx').classList.remove('ubi'); }
  function pin(ll, c, arr) { return L.marker(ll, { draggable: !!arr, zIndexOffset: 6000, icon: L.divIcon({ className: '', iconSize: [34, 44], iconAnchor: [17, 42], html: '<div class="mx-pin" style="--c:' + c + '">' + IC('<path d="M12 22s7.500-7 7.500-12.500a7.500 7.500 0 0 0-15 0C4.500 15 12 22 12 22z"/><circle cx="12" cy="9.500" r="2.600"/>') + '</div>' }) }); }
  function ponUb(ll, va) { if (!m36LL_(ll[0], ll[1])) { avisoToast('Ese punto no está en Panamá.'); return; } E.ub.ll = ll; if (capaU) capaU.clearLayers(); else capaU = L.layerGroup().addTo(map); pin(ll, '#0b5394', 1).addTo(capaU).on('dragend', function (e) { var p = e.target.getLatLng(); ponUb([p.lat, p.lng]); }); if (va) centra(ll, 16); panelCli(); }

  /* ── hoja del celular ── */
  function medidas() { var m = $('mx'), t = $('mx-t'), ph = document.querySelector('#mx-pc .mx-ph'), al = t.hidden || (cel() && E.ub) ? 0 : t.offsetHeight; if (!m) return; m.style.setProperty('--baj', al + 20 + 'px'); if (cel()) { var pb = document.querySelector('#mx-pc .mx-pb'), pic = E.pic = E.ub && pb ? Math.min(330, ph.offsetHeight + pb.scrollHeight + 22) : Math.min(190, (ph ? ph.offsetHeight : 54) + 20); m.style.setProperty('--tir', al + 'px'); m.style.setProperty('--pic', pic + 'px'); document.body.style.setProperty('--mxe', (E.ab ? $('mx-z').offsetHeight * .64 + 76 : al + pic + 88) + 'px'); } }
  function hoja() { var m = $('mx'); if (!m) return; m.classList.toggle('ab', E.ab && cel()); $('mx-asa').setAttribute('aria-expanded', String(E.ab)); medidas(); if (!m._ho) { m._ho = 1; var y0 = null, a = $('mx-p'); a.addEventListener('touchstart', function (e) { y0 = e.target.closest('.mx-pb') && E.ab ? null : e.touches[0].clientY; }, { passive: true }); a.addEventListener('touchend', function (e) { if (y0 === null || !cel()) return; var d = e.changedTouches[0].clientY - y0; if (Math.abs(d) > 36) { E.ab = d < 0; hoja(); } }); } }

  /* ════════ lo que se toca ════════ */
  var API = {
    estado0: E, pinta: pinta,
    vista: function (v) { if (v === MD_V) return; para(); MD_V = v; E.kp = undefined; E.hov = ''; E.cli = 0; E.ub = null; E.ab = false; quitaVz(); if (capaU) limpiaUb(); $('mx-ti')._h = ''; $('mx-no').innerHTML = ''; pastilla($('mx-v'), v); pinta(true); },
    dia: function (d) { var x = new Date(MD_F + 'T12:00:00'); x.setDate(x.getDate() + d); API.fecha(plIso_(x), d); },
    fecha: function (f) { para(); f = f || hoyISO(); if (f === MD_F && MD && MD.fecha === f) return; E.r = ''; E.p = -1; E.sigue = false; E.toco = false; poner(document.querySelector('#mx-nav .pn-fe span'), fechaLargaIni_(f)); mdCargar_(f); },
    refresca: function (yo) { mdCargar_(MD_F, !yo); }, hov: resalta,
    ruta: function (id, sinSoltar, quieto) { para(); if (id && id === E.r && E.p < 0 && !sinSoltar) id = ''; E.r = id; E.p = -1; E.hov = ''; E.sigue = false; MD_RSEL = id ? MD.rutas.findIndex(function (r) { return r.rutaId === id; }) : null; aplica(); panel(); chips(); reloj(); var B = []; if (id) B = puntos(X(id)); else E.X.forEach(function (x) { B = B.concat(puntos(x)); }); E.toco = true; if (!quieto) encuadra(B, true); },
    parada: function (id, i) { var z = X(id), w = z && z.S[i]; if (!w || !w.p) return; para(); if (E.p < 0) E.de = E.r; else if (E.r !== id) E.de = ''; E.r = id; E.p = i; E.lugar = false; E.vzNo = ''; E.hov = ''; E.sigue = false; aplica(); panel(); chips(); reloj(); if (cel()) { E.ab = X(id).S[i].hecha; hoja(); } var q = X(id).S[i]; if (q.ll) centra(q.ll, 14, !q.hecha); },
    mira: function (id, i) { E.X.forEach(function (x) { x.S.forEach(function (q) { var m = x.pines[q.i]; if (m && m._icon) m._icon.classList.toggle('late', x.r.rutaId === id && q.i === i); }); }); [].forEach.call(document.querySelectorAll('#mx-pc .mx-l button'), function (b) { b.classList.toggle('hov', !!id && id === E.r && Number(b.dataset.i) === i); }); [].forEach.call(document.querySelectorAll('#mx-ti .ca b'), function (b) { b.classList.toggle('mi', !!id && b.dataset.r === id && Number(b.dataset.i) === i); }); },
    seguir: function () { E.sigue = !E.sigue; botones(); var x = X(E.r); if (E.sigue) { if (E.t !== null) mueve(null); if (x && x.mk) centra(x.mk.getLatLng(), 14); } }, gps: function () { var k = RAS[PIN + '|' + E.r]; if (k && k.mal) { delete RAS[PIN + '|' + E.r]; E.gps = true; } else E.gps = !E.gps; if (E.t !== null) mueve(null); aplica(); panel(); },
    ahora: function () { para(); mueve(null); },
    /* de la salida al regreso, siempre el día entero: lo hecho según los recibos y lo que falta estimado. Se queda un momento en el final y vuelve a ahora */
    recorre: function () {
      if (E.play) { para(); reloj(); return; } if (!E.X.length) return; var a = Math.min.apply(0, E.X.map(function (x) { return x.sal; })) - 4, b = Math.max.apply(0, E.X.map(function (x) { return x.reg; })), t = E.t !== null && E.t > a && E.t < b - 3 ? E.t : a, v = (b - a) / 13000, ant = performance.now(), fin = 0;
      E.play = requestAnimationFrame(function paso(z) { if (!E.play) return; if (cli()) { E.play = 0; return; } t = Math.min(b, t + Math.min(250, Math.max(0, z - ant)) * v); ant = z; if (t >= b) { fin = fin || z; if (z - fin > 2200) { E.play = 0; mueve(null); return; } } E.play = requestAnimationFrame(paso); if (E.t !== t) mueve(t); }); E.t = t; reloj();
    },
    panel: function () { E.solo = !E.solo; $('mx').classList.toggle('solo', E.solo); $('mx-pa').setAttribute('aria-pressed', String(!E.solo)); }, abre: function (v) { E.ab = v === undefined ? !E.ab : v; hoja(); },
    lugar: function () { E.lugar = !E.lugar; E.vzNo = ''; $('mx-lu').setAttribute('aria-pressed', String(E.lugar)); vistazo(); var x = X(E.r), q = x && x.S[E.p]; if (E.lugar && q) centra(q.ll, 14, true); }, verRecibo: function (f) { verReciboEnPantalla(f); },
    estudiar: function (id) { e41Abrir_(id); }, planificar: function () { PL_F = MD.fecha; mostrarTab('plan'); }, ficha: function (id) { mostrarTab('cli2'); if (INI_TAB === 'cli2') abrirFichaC2_(id); }, recibo: function () { $('mx-de')._f = 0; desglose(); },
    cliente: function (id, quieto) { E.cli = Number(id) || 0; E.vzNo = ''; if (cel()) API.abre(!!E.cli); E.meter = false; pinesCli(); panelCli(); var c = E.cli && cliente(E.cli); if (c && m36LL_(c.lat, c.lng)) centra([c.lat, c.lng], 14, !cel()); else if (!E.cli && !quieto) encCli(true); },
    late: function (id) { Object.keys(E.pines).forEach(function (k) { var e = E.pines[k]._icon; if (e) e.classList.toggle('late', Number(k) === id); }); },
    busca: function (v) { E.q = v; pinesCli(); panelCli(); }, tab: function (v) { E.tab = v; pastilla($('mx-tb'), v); panelCli(); }, estado: function (k) { E.f = E.f === k ? '' : k; pinesCli(); panelCli(); dias(); encCli(true); }, zona: function (z) { MD_Z = z; pinesCli(); panelCli(); dias(); encCli(true); }, limpia: function () { E.f = E.dia = E.q = MD_Z = ''; pinesCli(); panelCli(); dias(); encCli(true); },
    eligeDia: function (f) { E.dia = f; E.cli = 0; pinesCli(); panelCli(); dias(); clearTimeout(E.ed); E.ed = setTimeout(function () { encCli(true); }, 260); },
    meter: function (id, f) { if (!f) { E.meter = true; panelCli(); return; } PL_ADD = [id]; PL_F = f; mostrarTab('plan'); },
    ubicar: function (id) { if (!cli()) API.vista('cli'); var c = cliente(id); if (!c) return; E.ub = { id: id, ll: null }; E.cli = 0; if (cel()) API.abre(false); $('mx').classList.add('ubi'); if (c.lat && m36LL_(c.lat, c.lng)) ponUb([c.lat, c.lng], 1); else panelCli(); },
    propuesta: function (id) { var x = MD.propuestas.filter(function (p) { return p.ubId === id; })[0]; if (!x) return; E.ub = { id: x.clienteId, x: x }; if (cel()) API.abre(false); panelCli(); if (capaU) capaU.clearLayers(); else capaU = L.layerGroup().addTo(map); var B = [[x.lat, x.lng]]; if (x.antes) { B.push([x.antes.lat, x.antes.lng]); L.polyline(B, { color: '#0b5394', weight: 3, dashArray: '2 8', lineCap: 'round' }).addTo(capaU); pin(B[1], '#8a96a8').addTo(capaU); } pin(B[0], '#0b5394').addTo(capaU); if (B.length > 1) encuadra(B, true); else centra(B[0], 16); },
    enlace: function (t) { var m = String(t).match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || String(t).match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/); if (m) ponUb([Number(m[1]), Number(m[2])], 1); }, ubFin: function (quieto) { E.ub = null; limpiaUb(); panelCli(); if (!quieto) encCli(true); },
    guardaUb: function () { var u = E.ub, b = document.querySelector('#mx-pc .pri'); if (!u || !u.ll) return; b.disabled = true; b.textContent = 'Guardando…'; var mal = function (t) { avisoToast(t || 'No se pudo guardar. Revisa la conexión.'); panelCli(); var z = document.querySelector('#mx-pc .pri'); if (z) { z.disabled = false; z.textContent = 'Guardar la ubicación'; } }; google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok) return mal(r && r.error); E.ub = null; limpiaUb(); avisoToast('Ubicación guardada.'); mdCargar_(MD_F, true); }).withFailureHandler(function () { mal(); }).api_guardarOperativoCliente(PIN, u.id, { lat: u.ll[0], lng: u.ll[1] }); },
    revisa: function (ok) { var x = E.ub && E.ub.x; if (!x) return; [].forEach.call(document.querySelectorAll('#mx-pc .mx-pi button'), function (b) { b.disabled = true; }); var mal = function (t) { avisoToast(t || 'No se pudo. Revisa la conexión.'); [].forEach.call(document.querySelectorAll('#mx-pc .mx-pi button'), function (b) { b.disabled = false; }); }; google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok) return mal(r && r.error); E.ub = null; limpiaUb(); avisoToast(ok ? 'Ubicación cambiada.' : 'Descartada. Queda la guardada.'); mdCargar_(MD_F, true); }).withFailureHandler(function () { mal(); }).api_revisarUbicacion(PIN, x.ubId, !!ok); }
  };

  /* ════════ se cuelga de lo de siempre ════════ */
  mdCargar_ = function (f, callado) {
    MD_F = f || MD_F || hoyISO(); var yo = ++E.pide, va = MD && MD.fecha === MD_F, c = $('md-cuerpo'); E.cargando = true;
    if (!MD) c.innerHTML = '<div class="mx-es0"><i class="pn-gi"></i>Abriendo el mapa…</div>'; else { if (!$('mx')) pinta(true); if (!callado) $('mx').classList.add('car'); vivo(); }
    var fin = function () { E.cargando = false; if ($('mx')) $('mx').classList.remove('car'); }, mal = function (t) { if (yo !== E.pide) return; fin(); if (!MD) c.innerHTML = '<div class="mx-es0">' + esc(t) + ' ' + bot('pn-lk', 'mdCargar_()', 'Probar otra vez') + '</div>'; else { vivo(); if (!callado) { MD_F = MD.fecha; cab(); avisoToast(t); } } };
    google.script.run.withSuccessHandler(function (r) {
      if (yo !== E.pide) return; if (!r || !r.ok) return mal((r && r.error) || 'No se pudo abrir el mapa.'); fin(); var antes = va && MD ? MD : null, nue = []; if (antes) r.rutas.forEach(function (z) { var v = antes.rutas.filter(function (q) { return q.rutaId === z.rutaId; })[0]; if (v) z.paradas.forEach(function (p) { var w = v.paradas.filter(function (q) { return q.clienteId === p.clienteId; })[0]; if (w && !w.hecha && p.hecha) nue.push([z, p]); }); });
      MD = r; MD_F = r.fecha; E.hora = Date.now(); if (!$('pantalla-mapadia').classList.contains('activa')) return; if (nue.length) { var z = nue[nue.length - 1]; E.aviso = '<b class="nv">' + esc(pila(z[0].conductor)) + ' cerró ' + esc(z[1].nombre) + '</b> <span>' + kg(z[1].kg) + ' · ' + H(plMin_(z[1].horaHecha)) + '</span>'; clearTimeout(E.av); E.av = setTimeout(function () { E.aviso = ''; reloj(); }, 9000); } pinta(!va);
    }).withFailureHandler(function () { mal('Sin conexión.'); }).api_mapaDia(PIN, MD_F);
  };
  mdPintar_ = function () { pinta(); };
  MD37.pintar = function () { if (!MD || cli() || !$('mx')) return; E.X.forEach(function (x) { x.cam = hoy() ? (MD.camiones || []).filter(function (c) { return c.rutaId === x.r.rutaId; })[0] || null : null; }); E.hora = Date.now(); if (E.t === null) aplica(); if (E.p < 0) panel(); vivo(); };
  var viva = function () { return MD && $('mx') && $('pantalla-mapadia').classList.contains('activa') && document.visibilityState === 'visible'; };
  setInterval(function () { if (viva() && hoy() && !cli() && E.t === null && !E.cargando) mdCargar_(MD_F, true); }, 120000);
  setInterval(function () { if (!viva()) return; vivo(); if (hoy() && !cli() && E.t === null && !E.play && W && !$('mx-t').classList.contains('ag')) { var m = ahoraMin_(); if (m !== E.min) { E.min = m; E.X = E.X.map(function (x) { var y = modelo(x.r, x.k); ['g', 'L', 'pines', 'casa', 'pen', 'hec', 'flu', 'mk', 'tz', 'car'].forEach(function (k) { y[k] = x[k]; }); y.S.forEach(function (q, i) { q.s = x.S[i].s; }); return y; }); aplica(); if (E.p < 0) panel(); lineas(); } } }, 15000);
  var tab0 = mostrarTab; mostrarTab = function (t) { if (t !== 'mapadia') { para(); E.sigue = false; E.t = null; } return tab0.apply(this, arguments); };
  var rz = 0; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (viva()) { E.enc = ''; pinta(true); } }, 180); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !viva() || document.querySelector('dialog[open],.ini-velo')) return; if (E.ub) API.ubFin(); else if (cli() && E.cli) API.cliente(0); else if (!cli() && E.p >= 0) API.ruta(E.r, 1); else if (!cli() && E.r) API.ruta(''); });
  return API;
})();
