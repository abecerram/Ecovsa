/* ═══ Dirección · indicadores fáciles de leer ═══ api 3.189
   Nueve preguntas en vez de áreas. Cada una responde con palabras y después da el número.
   Las cifras llegan del servidor (direccion-datos.js) y los textos de direccion-textos.js. Finanzas vive en su módulo (finanzas-modulo.js). */
var DT = (function () {
  var D0 = window.DATOS, T = window.CLARO, E = { op: 'A', per: 'mes', mes: null, entra: true, comp: false, sel: 'gan', paso: 0 };
  var I = {}, A = {}; D0.IND.forEach(function (x) { I[x.id] = x; }); D0.AREAS.forEach(function (x) { A[x.id] = x; });
  var ES = { ok: ['Bien', 'check'], warn: ['Atención', 'alerta'], bad: ['Grave', 'x'], nd: ['Sin dato', 'reloj'], sr: ['Sin comparación', 'reloj'] };
  var esc = function (s) { return MK.esc(s); }, ic = function (n, s) { return MK.ic(n, s || 16); };
  var MESN = function (i) { return MK.mesNombre(D0.MESES[i]).split(' ')[0]; };
  /* ── CÁLCULO ── */
  function mensual(x, i) { if (i < 0) return null; if (x.num) { var a = x.num[i], b = x.den[i]; return a == null || !b ? null : a / b * (x.pct || 100); } var v = x.s && x.s[i]; return v == null ? null : v; }
  function ult(x) { for (var i = E.mes == null ? 23 : E.mes; i >= 0; i--) if (mensual(x, i) != null) return i; return null; }
  function cortoHoy() { return Number(D0.hoy.slice(8, 10)); }
  /* un dato contra su referencia: la regla del sistema o el promedio de los meses anteriores de la empresa */
  function calc(id) {
    var x = I[id], e0 = E.mes == null ? 23 : E.mes, e = ult(x), dec = x.dec || 0, hoy = e0 === 23; if (e == null) return { x: x, e: e0, nd: true, est: 'nd', hoy: hoy };
    var parc = x.t === 'sum' && e === 23, k = parc ? D0.AVANCE : 1, red = function (v) { var m = Math.pow(10, dec); return Math.round(v * m) / m; }, v = red(mensual(x, e)), p = mensual(x, e - 1), a = p == null ? null : red(p * k);
    var est = x.ok == null ? 'sr' : x.b > 0 ? (v >= red(x.ok * k) ? 'ok' : v >= red(x.ojo * k) ? 'warn' : 'bad') : (v <= red(x.ok * k) ? 'ok' : v <= red(x.ojo * k) ? 'warn' : 'bad'); if (id === 'uti' && v < 0) est = 'bad';
    var d = a == null ? 0 : v - a, meta = x.ref == null ? null : x.ref * k; if (meta != null && Math.abs(x.ref) >= 20) meta = red(meta);
    return { x: x, e: e, v: v, a: a, meta: meta, est: est, d: d, igual: Math.abs(d) < (x.u === '%' ? .05 : dec ? .005 : .5), bien: d * x.b > 0, hoy: hoy, parc: parc };
  }
  function fmt(x, v, llano) { var n = MK.num(v, x.dec || 0).replace('-', '−'); if (x.u === 'B/.') return llano ? 'B/. ' + n : '<small>B/.</small> ' + n; return n + (x.u ? (llano ? ' ' + x.u : ' <small>' + x.u + '</small>') : ''); }
  /* ── EN PALABRAS ── */
  function est(c, solo) { var n = ES[c.est]; return '<span class="dt-e ' + c.est + (solo ? ' solo" title="' + n[0] + '" aria-label="' + n[0] : '') + '">' + ic(n[1], 13) + (solo ? '' : n[0]) + '</span>'; }
  function unid(c, v) { var t = T.I[c.x.id]; return t.un ? MK.num(v, c.x.dec || 0) + ' ' + t.un : c.x.u === 'kg' ? MK.num(v, 0) + ' kilos' : fmt(c.x, v, true).replace(' %', '&nbsp;%').replace('B/. ', 'B/.&nbsp;'); }
  function llena(c, t) { var x = c.x, uno = Math.abs(c.v) === 1, nu = function (v) { return MK.num(v, x.dec || 0).replace(/\.0$/, ''); };
    return t.replace(/\{([^{}|]*)\|([^{}]*)\}/g, function (q, a, b) { return uno ? a : b; }).replace('{fecha}', x.t === 'sum' && c.e === 23 ? ' para el día ' + cortoHoy() : '').replace('{mes}', MESN(c.e)).replace('{mn}', nu(c.meta)).replace('{n}', '<b>' + nu(c.v) + '</b>').replace('{m}', unid(c, c.meta)).replace('{v}', '<b>' + unid(c, c.v) + '</b>').replace(/B\/\. /g, 'B/.&nbsp;'); }
  function dice(c) { var t = T.I[c.x.id]; return c.nd ? (c.x.cerr ? 'Este dato lo ven administración y gerencia.' : c.x.falta ? 'Falta cargar en Finanzas: ' + une(c.x.falta.map(function (f) { return f.t; })) + '. Sin eso la cifra no sería la real.' : c.x.hay && !c.hoy ? 'De ese mes no quedó registro de este dato.' : 'El sistema todavía no tiene registros para este dato.') : llena(c, c.v === 0 && t.z ? t.z : t.f); }
  function espera(c) { if (c.nd || c.meta == null) return ''; var x = c.x; if (x.refN === 'cero') return 'Lo normal es que no haya ninguno.'; if (x.refN === 'promedio') return 'El promedio de los ' + x.nRef + ' meses anteriores fue ' + (T.I[x.id].cien != null ? (T.I[x.id].cien ? 'B/. ' : '') + MK.num(x.ref, x.ref % 1 ? 1 : 0) + ' de cada 100' : unid({ x: x.dec == null && x.ref % 1 && x.ref < 20 ? Object.assign({}, x, { dec: 1 }) : x }, x.ref)) + '.' + (c.parc ? ' Este mes va por el día ' + cortoHoy() + '.' : ''); return llena(c, T.I[x.id].e); }
  /* el número grande: los porcentajes se dicen «de cada 100» */
  function grande(c) { if (c.nd) return '—'; var x = c.x, t = T.I[x.id], n = '<span class="nu">' + MK.num(c.v, x.dec || 0) + '</span>'; if (t.cien != null) return (t.cien ? '<small>' + t.cien + '</small> ' : '') + n + ' <small>de cada 100</small>'; if (t.un) return n + ' <small>' + t.un + '</small>'; return x.u === 'B/.' ? '<small>B/.</small> ' + n : n + (x.u ? ' <small>' + (x.u === 'kg' ? 'kilos' : x.u) + '</small>' : ''); }
  function contra(c, largo) { if (c.nd || c.a == null) return ''; var m = MESN(c.e - 1) + (c.e === 23 && c.x.t === 'sum' ? ' a esta fecha' : ''), d = Math.abs(c.d), t = T.I[c.x.id], q = t.cien != null ? (t.cien ? 'B/. ' : '') + MK.num(d, 1).replace(/\.0$/, '') : c.x.u === 'de 5' ? MK.num(d, 1) : unid(c, d);
    return '<span class="dt-d ' + (c.igual ? 'nd' : c.bien ? 'ok' : 'bad') + '">' + (c.igual ? 'Igual que en ' + m : (c.d > 0 ? '▲ ' : '▼ ') + (largo ? q + (c.d > 0 ? ' más' : ' menos') + ' que en ' + m : (c.bien ? 'Mejor' : 'Peor') + ' que en ' + m)) + '</span>'; }
  /* qué parte movió más el resultado */
  function causa(c) { var x = c.x; if (!c.hoy || x.dn || x.din || c.igual || c.a == null) return ''; var l = x.d.filter(function (q) { return q[2] != null; }).map(function (q) { return [q[0], q[1] - q[2]]; }).filter(function (q) { return q[1] * c.d > 0; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); });
    if (!l.length) return ''; var d = Math.abs(l[0][1]), t = T.I[x.id]; return 'Lo que más influyó: <b>' + esc(l[0][0]) + '</b>, ' + (t.cien != null ? (t.cien ? 'B/. ' : '') + MK.num(d, d % 1 ? 1 : 0) : unid(d % 1 && !x.dec ? { x: Object.assign({}, x, { dec: 1 }) } : c, d)) + (l[0][1] > 0 ? ' más' : ' menos') + '.'; }

  /* la respuesta de una pregunta: manda su primera cifra; si otra está grave, queda «con un pendiente» */
  var PESO = { bad: 0, nd: 1, warn: 2, ok: 3 };
  function resp(p) { var l = p.ind.map(calc), c = l[0], g = l.slice(1).filter(function (k) { return k.est === 'bad'; }), e = c.est, t = c.nd ? (c.x.cerr ? 'Lo ve gerencia' : c.x.falta ? 'Todavía no se puede decir' : 'Sin dato todavía') : e === 'sr' ? 'Todavía no hay con qué comparar' : p.id === 'gan' && c.v < 0 ? 'No, hubo pérdida' : p.r[e]; if (e === 'ok' && g.length) { e = 'warn'; t = 'Sí, con un pendiente'; }
    var r = { p: p, c: c, l: l, est: e, t: t, g: g }; return p.id === 'plt' && window.DP ? DP.responde(r) : r; }
  function todas() { return T.PREG.map(resp); }
  /* lo que hay que atender: los indicadores que están mal, con su cifra, y lo que el asistente dejó abierto en cada área */
  function asuntos() { if (!D0.listo) return []; var l = [], m = E.mes; E.mes = null; T.PREG.forEach(function (p) { p.ind.forEach(function (id) { var c = calc(id); if (c.nd || c.est !== 'bad') return; var x = I[id], por = dice(c) + (x.mayor && x.mayor.p >= 25 ? ' ' + esc(x.mayor.n) + ' debe ' + unid({ x: x }, x.mayor.v) + ', ' + x.mayor.p + ' de cada B/. 100.' : ' ' + espera(c)); l.push({ id: id, ind: id, u: 1, imp: grande(c), t: id === 'uti' && c.v < 0 ? 'El mes dejó pérdida' : T.I[id].al, por: por }); }); }); E.mes = m;
    D0.PEND.forEach(function (q, n) { l.push({ id: 'p' + n, zona: q.zona, u: 0, t: q.titulo, por: q.detalle, fecha: q.fecha, area: q.area }); }); if (window.DP) l = l.concat(DP.asuntos()); return l; }
  function tono(p) { return T.GRUPOS.filter(function (g) { return g.id === p.g; })[0].c; }
  function sug() { return ''; }
  function une(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]; }
  function may(t) { return t.replace(/^./, function (k) { return k.toUpperCase(); }); }


  /* ── MOVIMIENTO ── una sola curva y tres tiempos para todo el módulo */
  var QUIETO = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function suave(k) { return 1 - Math.pow(1 - k, 4); }
  function corre(el, ms, f, fin) { cancelAnimationFrame(el._r || 0); if (QUIETO || document.hidden) { f(1); if (fin) fin(); return; } var t0 = performance.now(); (function p(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)); f(suave(k)); if (k < 1) el._r = requestAnimationFrame(p); else if (fin) fin(); })(t0); }
  var VN = {};                                              /* último valor visto de cada cifra */
  function cuenta(raiz, c) { var el = raiz && raiz.querySelector('.nu'); if (!el || c.nd) return; var a = VN[c.x.id], d = c.x.dec || 0, m = Math.pow(10, d); if (a == null) a = c.v * .6; VN[c.x.id] = c.v; if (a === c.v) return; corre(el, 620, function (k) { el.textContent = MK.num(Math.round((a + (c.v - a) * k) * m) / m, d); }); }
  function cambia(el, h) { if (!el || el._h === h) return; el._h = h; el.innerHTML = h; if (!QUIETO && el.animate) el.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); }

  /* ── EL GRÁFICO ── un mismo dibujo que se transforma: las barras se vuelven línea y al revés */
  var GEO = null;                                           /* última forma dibujada: la siguiente sale de ahí */
  function pasoLindo(r) { var m = Math.pow(10, Math.floor(Math.log(r) / Math.LN10)), u = r / m; return (u <= 1 ? 1 : u <= 2 ? 2 : u <= 2.5 ? 2.5 : u <= 5 ? 5 : 10) * m; }
  function forma(id) { var x = I[id], c = calc(id), V = [], P = [], i, sum = x.t === 'sum'; for (i = 12; i < 24; i++) { V.push(mensual(x, i)); P.push(mensual(x, i - 12)); } 
    var T0 = V.filter(function (v) { return v != null; }).concat(E.comp ? P.filter(function (v) { return v != null; }) : [], [x.ref == null ? 0 : x.ref]), mx = Math.max.apply(null, T0), mn = sum || x.ref == null || x.ref < 12 && !x.dec && x.u !== '%' ? Math.min(0, Math.min.apply(null, T0)) : Math.min.apply(null, T0), st = pasoLindo((mx - mn || 1) / 3.2);
    if (!x.dec && x.u !== '%') st = Math.max(1, st); var lo = mn === 0 ? 0 : mn < 0 ? Math.floor(mn / st) * st : Math.max(0, Math.floor((mn - st * .3) / st) * st), hi = Math.ceil((mx + st * .15) / st) * st, r = function (v) { return v == null ? 0 : (v - lo) / (hi - lo); };
    return { x: x, c: c, V: V, P: P, lo: lo, hi: hi, st: st, s: { b: sum ? 1 : 0, y: V.map(r), a: V.map(function (v) { return v == null ? 0 : 1; }), p: P.map(r), cp: E.comp ? 1 : 0, m: r(x.ref), k: Math.max(0, c.e - 12) } }; }
  function lienzo(el, id) {
    var F = forma(id), x = F.x, W = el.clientWidth, H = +el.dataset.h, ml = 52, mr = 8, mt = 30, mb = 38, aw = (W - ml - mr) / 12, h = H - mt - mb, i, nuevo = !el._ok || el._w !== W; if (!W) return;
    var X = function (k) { return ml + aw * (k + .5); }, Yr = function (r) { return mt + h * (1 - r); }, fe = function (v) { return v === 0 ? '0' : F.hi >= 10000 ? MK.num(v / 1000, v / 1000 % 1 ? 1 : 0) + ' mil' : MK.num(v, F.st < 0.1 ? 2 : F.st % 1 ? 1 : 0); };
    if (nuevo) { var g = ''; for (i = 0; i < 12; i++) g += '<rect class="b"/>';
      el.innerHTML = '<svg height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img"><g class="ej"></g><rect class="se" y="' + mt + '" width="' + (aw - 2) + '" height="' + (h + mb - 6) + '" rx="8"/><path class="ar"/><path class="an"/><g>' + g + '</g><path class="ln"/><g class="me"><line x1="' + ml + '" x2="' + (W - mr) + '"/><text x="' + ml + '"></text></g><g class="ms"></g><text class="va">Un año antes</text><text class="vl" text-anchor="middle"></text><g>' + Array.apply(null, Array(12)).map(function (q, k) { return '<rect class="zo" data-k="' + k + '" x="' + (ml + aw * k) + '" y="0" width="' + aw + '" height="' + H + '"/>'; }).join('') + '</g></svg><div class="dx-tt" hidden></div>'; el._ok = 1; el._w = W; }
    var q = function (s) { return el.querySelector(s); }, B = el.querySelectorAll('.b'), ej = '', de = GEO || { b: F.s.b, y: F.s.y.map(function () { return 0; }), a: F.s.a, p: F.s.p, cp: 0, m: F.s.m, k: F.s.k }, a = F.s;
    for (var v = F.lo; v <= F.hi + F.st / 9; v += F.st) ej += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Yr((v - F.lo) / (F.hi - F.lo)) + '" y2="' + Yr((v - F.lo) / (F.hi - F.lo)) + '"/><text x="' + (ml - 9) + '" y="' + (Yr((v - F.lo) / (F.hi - F.lo)) + 4) + '" text-anchor="end">' + fe(v) + '</text>';
    cambia(q('.ej'), ej); q('.me text').textContent = { reserva: 'Reserva', promedio: 'Promedio', regla: 'Mínimo' }[x.refN] || ''; q('.me').style.display = x.ref == null || x.refN === 'cero' ? 'none' : '';
    q('.ms').innerHTML = a.a.map(function (al, k) { return aw < 34 && k % 2 !== a.k % 2 ? '' : '<text x="' + X(k) + '" y="' + (H - 13) + '" text-anchor="middle" class="' + (k === a.k ? 'on' : al ? '' : 'no') + '">' + MESN(12 + k).slice(0, 3) + '</text>'; }).join('');
    q('svg').setAttribute('aria-label', T.I[id].n + ', los últimos doce meses'); el.style.setProperty('--tono', tono(T.P[T.I[id].pre]));
    var L = function (p, q, k) { return p + (q - p) * k; }, bw = Math.min(40, aw * .62), me = Math.round(a.m * h) < 14 ? 1 : 0;
    [].forEach.call(B, function (b, k) { b.classList.toggle('on', k === a.k); }); q('.vl').textContent = '';
    corre(el, GEO ? 560 : 800, function (t) {
      var b = L(de.b, a.b, t), pts = [], s = { b: b, y: [], a: [], p: [], cp: L(de.cp, a.cp, t), m: L(de.m, a.m, t), k: L(de.k, a.k, t) }, w = L(k10(aw), bw, b), k;
      for (k = 0; k < 12; k++) { var y = L(de.y[k], a.y[k], t), al = L(de.a[k], a.a[k], t), top = Yr(y), hh = L(w, Math.max(y > 0 ? 2 : 0, h * y), b); s.y.push(y); s.a.push(al); s.p.push(L(de.p[k], a.p[k], t));
        var r = B[k], gr = k === a.k && b < .5 ? 1.45 : 1; r.setAttribute('x', X(k) - w * gr / 2); r.setAttribute('width', w * gr); r.setAttribute('y', L(top - w * gr / 2, top, b)); r.setAttribute('height', b < .5 && gr > 1 ? L(w * gr, hh, b) : hh); r.setAttribute('rx', L(w * gr / 2, 4, b)); r.style.opacity = al; if (a.a[k]) pts.push([X(k), top]); }
      var ln = pts.length ? 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') : ''; q('.ln').setAttribute('d', ln); q('.ln').style.opacity = 1 - b; q('.ar').setAttribute('d', ln ? ln + 'L' + pts[pts.length - 1][0] + ' ' + (mt + h) + 'L' + pts[0][0] + ' ' + (mt + h) + 'Z' : ''); q('.ar').style.opacity = 1 - b;
      q('.an').setAttribute('d', (function () { var u = s.p.map(function (y, k) { return F.P[k] == null ? '' : X(k).toFixed(1) + ' ' + Yr(y).toFixed(1); }).filter(Boolean); return u.length > 1 ? 'M' + u.join('L') : ''; })()); q('.an').style.opacity = q('.va').style.opacity = s.cp; q('.va').setAttribute('x', X(0) - 4); q('.va').setAttribute('y', Yr(s.p[0]) + (Yr(s.p[0]) > mt + h - 22 ? -9 : 18));
      var ym = Yr(s.m); q('.me line').setAttribute('y1', ym); q('.me line').setAttribute('y2', ym); q('.me text').setAttribute('y', ym - 7); q('.se').setAttribute('x', ml + aw * s.k + 1);
      var vl = q('.vl'), yk = Yr(s.y[a.k]) + (b > .5 ? -9 : a.k && a.y[a.k - 1] > a.y[a.k] && h * a.y[a.k] > 34 ? 26 : -15); vl.setAttribute('x', Math.min(W - 34, Math.max(ml + 30, X(a.k)))); vl.setAttribute('y', yk > ym - 5 && yk < ym + 14 ? ym - 9 : yk); vl.style.opacity = t; GEO = s;
    });
    q('.vl').textContent = a.a[a.k] ? fmt(x, F.V[a.k], true) : '';
    /* «Lo esperado» se escribe donde no tapa nada */
    var mj = [0, -1]; for (i = 0; i < 10; i++) { var li = Yr(a.m) - 11, ds = Math.min.apply(null, [0, 1, 2].filter(function (j) { return a.a[i + j]; }).map(function (j) { var y = Yr(a.y[i + j]); return i + j === a.k ? -1 : a.b ? y - li : Math.abs(y - li); }).concat([90])); if (ds > mj[1] + 4) mj = [i, ds]; } q('.me text').setAttribute('x', ml + aw * mj[0] + 5);
    el.onpointermove = function (ev) { var z = ev.target.closest('.zo'), tt = el.lastChild; if (!z || ev.pointerType === 'touch') { tt.hidden = true; return; } var k = +z.dataset.k; if (F.V[k] == null) { tt.hidden = true; return; }
      tt.innerHTML = '<b>' + may(MK.mesNombre(D0.MESES[12 + k])) + (k === 11 && a.b ? ', al día ' + cortoHoy() : '') + '</b>' + fmt(x, F.V[k], true) + (E.comp && F.P[k] != null ? '<br>Un año antes: ' + fmt(x, F.P[k], true) : ''); tt.hidden = false; tt.style.transform = 'translateX(' + Math.max(0, Math.min(W - tt.offsetWidth, X(k) - tt.offsetWidth / 2)) + 'px)'; };
    el.onpointerleave = function () { el.lastChild.hidden = true; }; el.onclick = function (ev) { var z = ev.target.closest('.zo'); if (z && F.V[+z.dataset.k] != null) DT.irMes(12 + +z.dataset.k); };
  }
  function k10(aw) { return Math.min(9, aw * .4); }
  function dibuja(fuerza) { [].forEach.call(document.querySelectorAll('.dx-gr[data-g]'), function (el) { if (fuerza || el._w !== el.clientWidth) lienzo(el, el.dataset.g); }); }
  function hueco(id, h) { return '<div class="dx-gr" data-g="' + id + '" data-h="' + h + '" style="height:' + h + 'px"></div>'; }

  /* ── FIGURAS ── cada dato con la forma que mejor lo explica */
  function figura(c) {
    if (c.nd) return ''; var x = c.x, t = c.meta == null && !/^(uni|nota|avance)$/.test(T.FIG[x.id]) ? 'mini' : T.FIG[x.id] || 'mini', e = c.est === 'ok' ? '' : ' ' + c.est, i, h = '', n;
    if (t === 'cien') { var sube = x.b > 0, m = Math.round(c.meta); n = sube ? Math.round(c.v) : Math.ceil(c.v - .001); for (i = 0; i < 100; i++) h += '<i class="' + (i < n ? (!sube && i >= m ? 'ex' : 'si') : sube && i < m ? 'fa' : '') + '" style="--n:' + i + '"></i>'; return '<div class="fg cien' + e + '" aria-hidden="true">' + h + '</div>'; }
    if (t === 'uni') { n = Math.min(10, c.v); if (!n) return '<div class="fg uni cero" aria-hidden="true">' + ic('check', 18) + '<span>Ninguno</span></div>'; for (i = 0; i < n; i++) h += '<i style="--n:' + i + '"' + (x.b < 0 && i >= c.meta ? ' class="ex"' : '') + '>' + ic(T.ICO[x.id], 17) + '</i>'; for (; x.b > 0 && i < Math.min(10, c.meta || 0); i++) h += '<i class="fa"></i>'; return '<div class="fg uni' + e + '" aria-hidden="true">' + h + '</div>'; }
    if (t === 'nota') { for (i = 0; i < 5; i++) h += '<i><u style="--w:' + Math.max(0, Math.min(1, c.v - i)) * 100 + '%;--n:' + i + '"></u></i>'; return '<div class="fg estr' + e + '" aria-hidden="true">' + h + '</div>'; }
    if (t === 'mini') { var l = [], mx; for (i = c.e - 5; i <= c.e; i++) l.push(Math.max(0, mensual(x, i) || 0)); mx = Math.max.apply(null, l.concat([c.x.ref || 0])) || 1; return '<div class="fg mini' + e + '" aria-hidden="true">' + l.map(function (v, k) { return '<i style="--h:' + v / mx * 100 + '%;--n:' + k + '"' + (k === 5 ? ' class="u"' : '') + '></i>'; }).join('') + (c.x.ref > 0 ? '<s style="bottom:' + c.x.ref / mx * 100 + '%"></s>' : '') + '</div>'; }
    if (t === 'avance') return '<div class="fg regla avance" aria-hidden="true"><div class="r"><i style="--w:' + Math.max(0, Math.min(100, c.v)) + '%"></i></div></div>'; var top = Math.max(c.v, c.meta) * 1.25 || 1, lo = t === 'regla' && x.b > 0 ? Math.min(c.v, c.meta) * .75 : 0, p = function (v) { return Math.max(0, Math.min(100, (v - lo) / (top - lo) * 100)); };
    return '<div class="fg regla ' + t + e + '" aria-hidden="true"><div class="r"><b style="' + (x.b > 0 ? 'left:' + p(c.meta) + '%;right:0' : 'left:0;width:' + p(c.meta) + '%') + '"></b><i style="--w:' + p(c.v) + '%"></i></div><span style="left:' + p(c.meta) + '%">' + (t === 'reserva' ? 'Reserva' : 'Promedio') + '</span></div>';
  }

  /* ── PIEZAS ── */
  function etq() { return may(MK.mesNombre(D0.MESES[E.mes == null ? 23 : E.mes])); }
  function nav(ver) { var e = E.mes == null ? 23 : E.mes; return '<div class="dx-mes" role="group" aria-label="Mes"><button aria-label="Mes anterior" id="dx-a" onclick="DT.mes(-1)"' + (e <= 12 ? ' disabled' : '') + '>' + ic('atras', 15) + '</button><b id="dx-m">' + etq() + '</b><button aria-label="Mes siguiente" id="dx-s" onclick="DT.mes(1)"' + (e >= 23 ? ' disabled' : '') + '>' + ic('flecha', 15) + '</button>' + (ver ? '<button class="an" id="dx-p" aria-pressed="false" onclick="DT.anio()">' + PLAY + '<span>Ver el año</span></button>' : '') + '</div>'; }
  var PLAY = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>';
  function ayuda(id) { return '<button class="dx-q" aria-label="Qué es" onclick="DT.ayuda(this,\'' + id + '\')">?</button>'; }
  function falla() { return D0.fallas && D0.fallas.length ? '<div class="aviso am" style="margin-bottom:14px"><b>Una parte no se pudo calcular.</b> Lo demás está completo. <a href="#" onclick="DT.otra();return false">Volver a intentar</a>' + reintento() + '</div>' : ''; }
  function vacio(t, d) { return '<div class="dt-va"><span class="dt-ic ok">' + ic('check', 18) + '</span><span><b>' + t + '</b><span>' + d + '</span></span></div>'; }
  function hayAntes(x) { for (var i = 0; i < 12; i++) if (mensual(x, i) != null) return true; return false; }
  function interr(x) { return x && !hayAntes(x) ? '' : '<button class="dx-sw" role="switch" aria-checked="' + E.comp + '" onclick="DT.comp(this)"><i></i>Comparar con un año antes</button>'; }
  function barras(x) { if (!x.d.length) return ''; var l = x.d, m = Math.max.apply(null, l.map(function (q) { return Math.abs(q[1]); })) || 1, t = T.I[x.id];
    var f = function (v) { return x.din ? 'B/.&nbsp;' + MK.num(v, 0) : x.dn ? v + (v === 1 ? ' día' : ' días') : t.cien != null || x.u === '%' ? MK.num(v, v % 1 ? 1 : 0) : unid({ x: x.dec == null && v % 1 ? Object.assign({}, x, { dec: 1 }) : x }, v); };
    return '<div class="dx-ba">' + l.map(function (q, n) { return '<div style="--n:' + n + '"><span>' + esc(q[0]) + '</span><b>' + f(q[1]) + '</b><i style="--w:' + Math.max(1, Math.abs(q[1]) / m * 100) + '%"></i></div>'; }).join('') + '</div>'; }
  var TB = { ven: 'Quién debe', cob: 'De dónde entró', v90: 'De cada B/. 100 atrasados', uti: 'Qué servicio la dejó', ing: 'Qué servicio facturó', mar: 'Lo que queda de cada B/. 100, por servicio', mas: 'En qué se van los B/. 100 de Sólidos', efe: 'Cómo se reparte', dso: 'Cuánto tarda cada tipo de cliente', cli: 'Dónde están', fir: 'Quiénes firmaron y por cuánto', tas: 'Qué pasó con cada 100 propuestas', sat: 'Nota por tema', nps: 'De cada 100 clientes', cbt: 'De cada 100, por región', kgs: 'Qué se recogió', ton: 'En qué camión', ckg: 'En qué se gasta', kml: 'Cada camión', kkm: 'Cada zona', tra: 'Cómo se trató', mer: 'Cada semana', cic: 'Los tratamientos del mes', act: 'Cuánto llevan esperando', iso: 'Avance de cada parte', acc: 'Lo que pasó en el mes', mto: 'Días de atraso', atr: 'Días que llevan esperando', xve: 'Días que faltan' };
  var PAG = { cob: 'Cobros.html', mer: 'Mercadeo.html', log: 'Logistica.html', pla: 'Planta.html', cal: 'Calidad.html', seg: 'Seguridad.html', cobros: 'Cobros.html', mercadeo: 'Mercadeo.html', logistica: 'Logistica.html', planta: 'Planta.html' }, ZI = { cobros: 'moneda', mercadeo: 'maletin', logistica: 'camion', planta: 'planta' }, ZS = { cobros: 'cob', mercadeo: 'mer', logistica: 'log', planta: 'pla' };
  function abrir(x) { var m = x.m.split(' ›')[0], ir = { ing: 'fut', uti: 'fut', mar: 'fut', mas: 'fut', ckg: 'fcos', efe: 'fcaj' }[x.id]; if (x.a === 'fin') return (MK.usuario || {})._finErp ? '<button class="btn" onclick="irModulo(\'fin\',\'' + ir + '\')">Abrir en Finanzas</button>' : ''; return '<a class="btn" href="' + PAG[x.id === 'acc' ? 'seg' : x.id === 'sat' || x.id === 'nps' ? 'mer' : x.a] + '">Abrir en ' + esc(m) + '</a>'; }
  function preg(t, h) { return '<div class="dx-pg"><b>Una buena pregunta para ' + t + '</b><p>' + esc(h) + '</p></div>'; }
  function filas(l) { return '<div class="dx-fl">' + l.map(function (a) { if (a.ind) { var p = T.P[T.I[a.ind].pre]; return '<button onclick="DT.ficha(\'' + a.ind + '\')" style="--tono:' + tono(p) + '"><span class="ico">' + ic(p.i, 18) + '</span><span><b>' + esc(a.t) + '</b><span>' + a.por.replace(/<\/?b>/g, '') + '</span></span>' + ic('flecha', 15) + '</button>'; }
    return '<button onclick="' + (a.pre ? 'DT.ir(\'' + a.pre + '\')' : 'location.href=\'' + PAG[a.zona] + '\'') + '"><span class="ico">' + ic(ZI[a.zona], 18) + '</span><span><b>' + esc(a.t) + '</b><span>' + (a.por ? esc(String(a.por).replace(/\.?\s*$/, '. ')) : '') + esc(a.area) + (a.fecha ? ', desde el ' + MK.fechaCorta(a.fecha) : '') + '</span></span>' + ic('flecha', 15) + '</button>'; }).join('') + '</div>'; }
  function urge(l) { return '<div class="dx-ur">' + l.map(function (a) { return '<button onclick="DT.ficha(\'' + a.ind + '\')"><span class="im"><b>' + a.imp + '</b></span><strong>' + esc(a.t) + '</strong><span>' + a.por + '</span></button>'; }).join('') + '</div>'; }
  function avisos() { var l = (MK.base && MK.base.avisos) || []; return l.length ? '<section class="dx-av"><h3>Para enterarse</h3>' + l.map(function (a) { return '<p><b>' + esc(a.titulo) + '.</b> ' + esc(a.detalle) + ', ' + MK.fecha(a.fecha) + '</p>'; }).join('') + '</section>' : ''; }

  /* ── EL ANILLO ── el del emblema, en nueve tramos: uno por pregunta, con el ícono del menú. El color dice una sola cosa: cómo está. */
  function anillo(R) { var a = -90, h = '', C = 120, R0 = 82, pt = function (g, r) { var k = g * Math.PI / 180; return (C + r * Math.cos(k)).toFixed(2) + ' ' + (C + r * Math.sin(k)).toFixed(2); };
    R.forEach(function (r, n) { if (n % 3 === 0) a += 5; var b = a + 34, m = pt(a + 17, R0).split(' '); h += '<g data-id="' + r.p.id + '" class="sg ' + r.est + '" style="--n:' + n + '" onclick="DT.sel(\'' + r.p.id + '\')"><path pathLength="1" d="M' + pt(a, R0) + 'A' + R0 + ' ' + R0 + ' 0 0 1 ' + pt(b, R0) + '"/><g class="ii" transform="translate(' + (m[0] - 8.5) + ' ' + (m[1] - 8.5) + ') scale(.71)">' + ic(r.p.i, 17).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g></g>'; a = b + (n % 3 === 2 ? 5 : 4); });
    var arco = function (id, g0, g1, r, sw) { return '<path id="dx-c' + id + '" d="M' + pt(g0, r) + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + pt(g1, r) + '"/>'; }, let_ = function (id, t) { return '<text><textPath href="#dx-c' + id + '" startOffset="50%" text-anchor="middle">' + t.toUpperCase() + '</textPath></text>'; };
    return '<div class="dx-an"><svg viewBox="0 0 240 240" aria-hidden="true"><defs>' + arco(0, -90, 30, 104, 1) + arco(1, 150, 30, 112, 0) + arco(2, 150, 270, 104, 1) + '</defs>' + h + T.GRUPOS.map(function (g, n) { return let_(n, g.n); }).join('') + '</svg><img src="ecovsa-emblema.png" alt=""></div>'; }
  /* al pasar por un tramo se dice qué es; y se marca su fila, y al revés */
  function globo(id, g) { [].forEach.call(document.querySelectorAll('.dx-gi'), function (x) { x.remove(); }); [].forEach.call(document.querySelectorAll('.dx .hv'), function (x) { x.classList.remove('hv'); }); if (!id) return;
    [].forEach.call(document.querySelectorAll('.dx-an [data-id="' + id + '"],#dx-li [data-id="' + id + '"]'), function (x) { x.classList.add('hv'); }); if (!g) return; var r = resp(T.P[id]); burbuja(g, '<b>' + r.p.q + '</b><span class="' + r.est + '">' + r.t + '</span><strong>' + grande(r.c) + '</strong>'); }
  function burbuja(g, html) { [].forEach.call(document.querySelectorAll('.dx-gi'), function (x) { x.remove(); }); if (!g) return; var q = g.querySelector('.ii').getBoundingClientRect(), c = g.closest('.dx-an').getBoundingClientRect(), d = document.createElement('div'), izq = q.left + q.width / 2 < c.left + c.width / 2;
    d.className = 'dx-gi'; d.innerHTML = html; document.body.appendChild(d); d.style.left = Math.max(8, izq ? q.left - 14 : q.right + 14) + 'px'; if (izq && q.left - d.offsetWidth > 8) d.style.left = q.left - d.offsetWidth - 14 + 'px'; else if (izq) d.style.left = q.right + 14 + 'px'; d.style.top = q.top + scrollY + q.height / 2 - d.offsetHeight / 2 + 'px'; }
  document.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch' || !e.target.closest) return; var g = e.target.closest('.dx-an [data-id]'), f = !g && e.target.closest('#dx-li [data-id]'), id = (g || f || { dataset: {} }).dataset.id || null; if (id === E.hv && !!g === E.hg) return; E.hv = id; E.hg = !!g; globo(id, g); });

  function titular(R) { var by = function (id) { return R.filter(function (r) { return r.p.id === id; })[0]; }, G = by('gan'), Q = by('ban'), g = G.est, b = Q.est, bad = R.filter(function (r) { return r.est === 'bad'; }), w = R.filter(function (r) { return r.est === 'warn'; }), per = !G.c.nd && G.c.v < 0;
    var a = G.c.nd && G.c.x.falta ? 'Todavía no se puede decir cuánto gana la empresa.' : G.c.nd && Q.c.nd ? 'Así va la empresa' : G.c.nd ? (Q.c.est === 'bad' ? 'El dinero en bancos está muy justo.' : 'Hay con qué pagar.') : (per ? 'La empresa perdió dinero en ' + MESN(G.c.e) : G.c.est === 'bad' ? 'La empresa está ganando muy poco' : 'La empresa está ganando dinero') + (Q.c.nd ? '.' : Q.c.est === 'bad' ? (G.c.est === 'bad' ? ' y' : ', pero') + ' el banco está muy justo.' : (G.c.est === 'bad' ? ', pero' : ' y') + ' tiene con qué pagar.');
    var q = bad.filter(function (r) { return r.p.id !== 'gan' && r.p.id !== 'ban'; }).map(function (r) { return r.p.preo; }), nd = R.filter(function (r) { return r.est === 'nd'; }), d = q.length ? 'Lo que preocupa: ' + une(q) + '.' : bad.length ? '' : w.length ? 'No hay nada grave. ' + (w.length === 1 ? 'Una cosa pide' : MK.num(w.length, 0) + ' cosas piden') + ' atención.' : nd.length < 9 ? 'No hay nada grave.' : '';
    if (G.c.nd && G.c.x.falta) d = 'Falta cargar en Finanzas: ' + une(G.c.x.falta.map(function (f) { return f.t; })) + '.' + (d ? ' ' + d : '');
    if (nd.length) d += (d ? ' ' : '') + (nd.length === 1 ? 'Una pregunta todavía no tiene' : nd.length + ' preguntas todavía no tienen') + ' datos.';
    return { a: a, d: d, est: bad.length > 2 ? 'bad' : g === 'bad' || b === 'bad' ? 'warn' : 'ok', ir: (bad[0] || w[0] || {}).p }; }

  /* ── RESUMEN ── se dibuja una vez y después solo cambia lo que cambió */
  function fechaLarga(f) { var d = new Date(f + 'T12:00:00'); return ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][d.getDay()] + ' ' + d.getDate() + ' de ' + MK.mesNombre(f.slice(0, 7)).replace(' ', ' de '); }
  function vA() {
    var R = todas(), as = asuntos(), ur = as.filter(function (a) { return a.u; }), ot = as.filter(function (a) { return !a.u; }), n = 0;
    var h = MK.cabeza('Cómo va la empresa', 'Hoy es ' + fechaLarga(D0.hoy) + '.', '<div class="dt-cab"><button class="btn" onclick="DT.informe()">' + ic('imprimir', 15) + 'Informe</button></div>') + falla();
    h += '<section class="dx-h" id="dx-h">' + anillo(R) + '<div class="tx"><h2 id="dx-t"></h2><p id="dx-d"></p><div id="dx-b"></div></div><div class="la">' + nav(1) + '<div><p class="ex">Cada tramo del anillo es una de las 9 preguntas</p><div class="dx-le" id="dx-l"></div></div></div></section>';
    h += '<section class="dx-w"><div class="li" id="dx-li"><i class="mk"></i>' + T.GRUPOS.map(function (g) { return '<h3 style="--p:' + g.p + '">' + g.n + '</h3>' + R.filter(function (r) { return r.p.g === g.id; }).map(function (r) { n++; return '<button data-id="' + r.p.id + '" style="--n:' + n + '" onclick="DT.sel(\'' + r.p.id + '\')"><span class="es"></span><span class="q">' + r.p.q + '<em></em></span><span class="v"></span></button>'; }).join(''); }).join('') + '</div>' +
      '<div class="es-c" id="dx-e"><div class="ar"><div><h2 class="vt-t"></h2><p class="di"></p></div><button class="btn pri" onclick="DT.ir(DT.E.sel)">Ver a fondo</button></div><div class="nm"><div class="vt-n"></div><div class="te"></div>' + '<span id="dx-i">' + interr() + '</span></div><div class="vt-g">' + hueco(T.P[E.sel].ind[0], 326) + '</div></div></section>';
    h += '<section class="dx-s"><h3>Qué atender primero</h3>' + (as.length ? (ur.length ? urge(ur) : '') + (ot.length ? '<h4>También, con menos prisa</h4>' + filas(ot) : '') : vacio('Nada pendiente', 'Ningún indicador está mal y no hay pendientes abiertos.')) + '</section>';
    return h + avisos();
  }
  function pon() {
    var $ = function (s) { return document.querySelector(s); }; if (!$('#dx-h')) return; var R = todas(), t = titular(R), e = E.mes == null ? 23 : E.mes, cu = function (k) { return R.filter(function (r) { return r.est === k; }).length; };
    $('#dx-h').className = 'dx-h ' + t.est; cambia($('#dx-t'), t.a); cambia($('#dx-d'), t.d); cambia($('#dx-b'), (t.ir ? '<button class="btn pri" onclick="DT.ir(\'' + t.ir.id + '\')">Ver qué pasa</button>' : '') + (e < 23 ? '<button class="btn" onclick="DT.mes(0)">Volver a hoy</button>' : ''));
    $('#dx-l').innerHTML = [['ok', 'Bien'], ['warn', 'Atención'], ['bad', 'Grave'], ['nd', 'Sin dato'], ['sr', 'Sin comparar']].map(function (k) { return cu(k[0]) || k[0] !== 'nd' && k[0] !== 'sr' ? '<span class="' + k[0] + '"><b>' + cu(k[0]) + '</b>' + k[1] + '</span>' : ''; }).join('');
    cambia($('#dx-m'), etq()); $('#dx-a').disabled = e <= 12; $('#dx-s').disabled = e >= 23;
    R.forEach(function (r) { var f = $('#dx-li [data-id="' + r.p.id + '"]'), a = $('.dx-an [data-id="' + r.p.id + '"]'), on = r.p.id === E.sel; f.className = r.est + (on ? ' on' : ''); f.setAttribute('aria-pressed', on); a.setAttribute('class', 'sg ' + r.est + (on ? ' on' : ''));
      f.querySelector('.es').innerHTML = r.est === 'ok' ? ic('check', 13) : ic(r.est === 'bad' ? 'x' : r.est === 'nd' || r.est === 'sr' ? 'reloj' : 'alerta', 13); f.querySelector('.es').title = ES[r.est][0]; cambia(f.querySelector('em'), r.t); var v = f.querySelector('.v'), g = grande(r.c); if (v._g !== g) { v._g = g; v.innerHTML = g.replace(' <small>de cada 100</small>', '<small> de 100</small>'); if (!on) { cuenta(v, r.c); } } });
    var f = $('#dx-li .on'), m = $('#dx-li .mk'); m.style.transform = 'translateY(' + f.offsetTop + 'px)'; m.style.height = f.offsetHeight + 'px';
    var r = resp(T.P[E.sel]), c = r.c, es = $('#dx-e'); es.style.setProperty('--tono', tono(r.p)); cambia(es.querySelector('.vt-t'), r.t + est({ est: r.est })); cambia(es.querySelector('.di'), dice(c) + ' ' + espera(c) + (r.g.length || r.nota ? ' <span class="pe">' + (r.nota || r.g.map(dice).join(' ')) + '</span>' : ''));
    var nu = es.querySelector('.vt-n'), g = grande(c); if (nu._g !== g) { nu._g = g; nu.innerHTML = g; cuenta(nu, c); } cambia(es.querySelector('.te'), '<span>' + esc(c.x.n) + ayuda(c.x.id) + '</span>' + contra(c, 1));
    var it = $('#dx-i'); if (it) it.hidden = !hayAntes(c.x); es.querySelector('.vt-g').style.display = c.nd ? 'none' : '';
    var gr = es.querySelector('.dx-gr'); gr.dataset.g = c.x.id; if (c.nd) return; if (gr.clientWidth) lienzo(gr, c.x.id);
  }

  /* ── UNA PREGUNTA ── */
  function vPreg(id) {
    var p = T.P[id], r = resp(p), c = r.c, x = c.x, t = T.I[x.id], as = asuntos().filter(function (a) { return p.ind.indexOf(a.ind) >= 0 || p.zona && a.zona === p.zona; }), hoy = E.mes == null || E.mes === 23, n = T.PREG.indexOf(p), sg = T.PREG[(n + 1) % 9], an = T.PREG[(n + 8) % 9];
    var h = '<button class="dx-vu" onclick="DT.ir(\'res\')">' + ic('atras', 14) + 'Cómo va la empresa</button>' + MK.cabeza(p.q, '', '<div class="dt-cab">' + nav() + '</div>') + falla() + '<div class="dx-p" style="--tono:' + tono(p) + '">';
    h += '<section class="dx-r ' + r.est + '"><div class="tx"><h2 class="vt-t">' + r.t + est({ est: r.est }) + '</h2><p>' + dice(c) + ' ' + espera(c) + '</p>' + (r.g.length || r.nota ? '<p class="pe">' + ic('alerta', 16) + '<span>' + (r.nota || r.g.map(dice).join(' ')) + '</span></p>' : '') + (hoy ? '' : '<button class="btn" onclick="DT.mes(0)">Volver a hoy</button>') + (c.nd && x.falta && (MK.usuario || {})._finErp ? '<button class="btn pri" onclick="irModulo(\'fin\',\'' + x.falta[0].ir + '\')">Cargarlo en Finanzas</button>' : '') + '</div>' + (c.nd ? '' : '<div class="nm"><div class="vt-n">' + grande(c) + '</div><div class="te"><span>' + esc(x.n) + ayuda(x.id) + '</span>' + contra(c, 1) + '</div>' + figura(c) + '</div>') + '</section>';
    var dq = id === 'plt' && window.DP ? DP.pinta(D0.MESES[E.mes == null ? 23 : E.mes], hoy) : ''; h += dq;
    if (!c.nd) h += '<section class="dx-w pr"><div class="es-c"><div class="ar"><h3>Mes a mes</h3>' + interr(x) + '</div><div class="vt-g">' + hueco(x.id, 300) + '</div></div><div class="de">' + (x.d.length ? '<h3>' + TB[x.id] + '</h3>' + (hoy ? (causa(c) ? '<p class="cau">' + causa(c) + '</p>' : '') + barras(x) : '<p class="cau">El reparto se muestra solo para el mes más reciente.</p>') : '') + preg(t.r, t.h) + '</div></section>';
    if (r.l.length > 1) h += '<section class="dx-k n' + (r.l.length - 1) + '"><h3>Lo que ayuda a entenderlo</h3><div>' + r.l.slice(1).map(function (k) { return '<button onclick="DT.ficha(\'' + k.x.id + '\')"><span class="n">' + esc(T.I[k.x.id].n) + (k.est === 'ok' ? '' : est(k)) + '</span><span class="v">' + grande(k) + '</span>' + figura(k) + '<span class="f">' + dice(k) + '</span></button>'; }).join('') + '</div></section>';
    if (as.length && hoy && !dq) h += '<section class="dx-s"><h3>Qué atender aquí</h3>' + filas(as) + '</section>';
    if (p.zona) h += '<section class="dx-s"><h3>Las listas completas</h3><div class="dx-fl"><button onclick="DT.ir(\'' + ZS[p.zona] + '\')"><span class="ico">' + ic(ZI[p.zona], 18) + '</span><span><b>El detalle del área</b><span>Todas las cifras, gráficas y listas, por el período que elijas.</span></span>' + ic('flecha', 15) + '</button></div></section>';
    return h + '<nav class="dx-sg" aria-label="Otras preguntas"><button onclick="DT.ir(\'' + an.id + '\')">' + ic('atras', 15) + '<span>' + an.q + '</span></button><button onclick="DT.ir(\'' + sg.id + '\')"><span>' + sg.q + '</span>' + ic('flecha', 15) + '</button></nav></div>';
  }

  /* ── FICHA ── primero qué es, al final lo técnico */
  function ficha(id) {
    var c = calc(id), x = c.x, t = T.I[id], f = '', dt = c.hoy && x.det && x.det.filas.length && x.det, i, Y = D0.MESES[c.e].slice(0, 4); DT.cierraAyuda(); if (c.nd) { MK.aviso(x.cerr ? 'Este dato lo ven administración y gerencia.' : 'Este dato todavía no tiene registros.'); return; }
    for (i = c.e; i > c.e - 12 && i >= 0; i--) f += '<tr><td>' + may(MK.mesNombre(D0.MESES[i])) + (i === 23 && x.t === 'sum' ? ' (al día ' + cortoHoy() + ')' : '') + '</td><td><b>' + (mensual(x, i) == null ? 'Sin dato' : fmt(x, mensual(x, i), true)) + '</b></td><td>' + (mensual(x, i - 12) != null ? fmt(x, mensual(x, i - 12), true) : '') + '</td></tr>';
    var an = ''; if (x.t === 'sum') { var y = 0, y1 = 0, ok1 = true; for (i = c.e; i >= 0 && D0.MESES[i].slice(0, 4) === Y; i--) { y += mensual(x, i) || 0; if (mensual(x, i - 12) == null) ok1 = false; else y1 += mensual(x, i - 12) * (i === 23 ? D0.AVANCE : 1); } an = '<div class="dx-aa"><span>En lo que va de ' + Y + '<b>' + unid(c, x.dec || x.u === 't' ? Math.round(y * 10) / 10 : Math.round(y)) + '</b></span>' + (ok1 ? '<span>En ' + (Y - 1) + ', a la misma fecha<b>' + unid(c, Math.round(y1)) + '</b></span>' : '') + '</div>'; }
    MK.lado('<div class="dt dt-in dx-f" style="padding:0;--tono:' + tono(T.P[t.pre]) + '"><h2>' + esc(t.n) + '</h2><p class="te">' + esc(x.n) + '</p><div class="nm"><div class="vt-n">' + grande(c) + '</div>' + est(c) + contra(c, 1) + '</div><p class="fr">' + dice(c) + ' ' + espera(c) + '</p>' + figura(c) +
      '<dl class="qu"><dt>Qué es</dt><dd>' + esc(t.q) + '</dd><dt>Por qué importa</dt><dd>' + esc(t.p) + '</dd></dl>' + preg(t.r, t.h) +
      '<h3>Mes a mes</h3>' + hueco(id, 214) + an + (c.hoy && x.d.length ? '<h3>' + TB[id] + '</h3>' + (causa(c) ? '<p class="cau">' + causa(c) + '</p>' : '') + barras(x) : '') + (dt ? '<h3>' + dt.t + '</h3><div class="dt-sc">' + tablaZ(dt, 0) + '</div>' : '') +
      '<details class="dt-tr"><summary>Para quien quiera más detalle</summary><dl class="qu"><dt>Cálculo</dt><dd>' + esc(x.c) + '</dd><dt>Sale de</dt><dd>' + esc(x.m) + '</dd></dl>' + (x.ref != null ? '<dl class="qu"><dt>Con qué se compara</dt><dd>' + (x.refN === 'promedio' ? 'El promedio de los ' + x.nRef + ' meses completos anteriores.' : x.refN === 'reserva' ? 'La reserva definida en Finanzas › Tasas y reglas.' : x.refN === 'regla' ? 'El margen mínimo definido en Finanzas › Tasas y reglas.' : 'Cero: lo normal es que no haya ninguno.') + '</dd></dl>' : '') + '<h3>Todos los meses</h3><table class="dt-mt"><tr><th>Mes</th><th>Resultado</th><th>Un año antes</th></tr>' + f + '</table><div class="dt-pi">' + abrir(x) + '</div></details></div>', { ancho: true });
    var L = document.getElementById('mk-lado'); VN[id] = null; cuenta(L, c); dibuja();
  }
  /* ── CONOCER EL NEGOCIO ── un recorrido: se avanza paso a paso */
  function vCon() {
    return MK.cabeza('Conocer el negocio', 'Qué hace ECOVSA, en cinco pasos. ' + sug(), '') +
      '<section class="dx-rec" id="dx-rec"><div class="vi"><i></i>' + T.PASOS.map(function (s, n) { return '<button aria-pressed="false" onclick="DT.paso(' + n + ')"><span>' + ic(s.i, 22) + '</span>' + s.t + '</button>'; }).join('') + '</div><div class="pa"></div></section>' +
      '<section class="dx-s"><h3>Palabras que vas a oír</h3><dl class="dx-gl">' + T.PALABRAS.map(function (w) { return '<div><dt>' + w[0] + '</dt><dd>' + w[1] + '</dd></div>'; }).join('') + '</dl></section>';
  }
  function ponPaso() { var r = document.getElementById('dx-rec'); if (!r) return; var n = E.paso, s = T.PASOS[n], c = calc(s.ind), t = T.I[s.ind]; [].forEach.call(r.querySelectorAll('.vi button'), function (b, k) { b.className = k < n ? 'ya' : k === n ? 'on' : ''; b.setAttribute('aria-pressed', k === n); }); r.style.setProperty('--k', n / 4);
    cambia(r.querySelector('.pa'), '<div><h2>' + s.t + '</h2><p>' + s.d + '</p><p class="re">Lo lleva ' + s.a + '.</p></div><div class="nm"><div class="vt-n">' + grande(c) + '</div><div class="te"><span>' + esc(t.n) + ayuda(s.ind) + '</span></div></div><button class="btn pri" onclick="DT.paso(' + (n + 1) % 5 + ')">' + (n < 4 ? 'Siguiente paso' : 'Volver a empezar') + '</button>'); cuenta(r.querySelector('.pa'), c); }

  /* ── INFORME ── */
  function informe() {
    var R = todas(), t = titular(R);
    MK.hoja('<div class="dt dt-inf" style="padding:0"><div class="mb"><img src="logo-ecovsa.png" alt="ECOVSA"><div><b>Cómo va la empresa</b><small>' + etq() + ', al ' + MK.fecha(D0.hoy) + '</small></div></div><p class="tx"><b>' + t.a + '</b> ' + t.d + '</p><div class="tbw" style="border:0"><table><tr><th>Indicador</th><th>Resultado</th><th class="c3">Con qué se compara</th><th>Estado</th></tr>' + R.map(function (r) { return '<tr class="g"><td colspan="4">' + r.p.q + ' ' + r.t + '.</td></tr>' + r.l.map(function (c) { return '<tr><td>' + esc(T.I[c.x.id].n) + '</td><td><b>' + (c.nd ? '—' : fmt(c.x, c.v, true)) + '</b></td><td class="c3">' + (c.nd || c.x.ref == null ? '' : { promedio: 'Promedio ', reserva: 'Reserva ', regla: 'Mínimo ', cero: '' }[c.x.refN] + fmt(c.x, c.x.ref, true)) + '</td><td>' + est(c) + '</td></tr>'; }).join(''); }).join('') + '</table></div></div><div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cerrar</button><button class="btn pri" onclick="DT.imprime()">Imprimir</button></div>', { ancha: true });
  }

  /* ── ACCIONES ── */
  var RELOJ = null;
  /* 3.225 · los indicadores se vuelven a pedir solos; el aviso no se quita mientras tanto */
  function reintento() { var R = window.EcoReintento; if (!R || !D0.solo) return ''; setTimeout(function () { R.vigila({ directo: D0.trae }); }, 0); return ' <small data-eco-reint aria-live="off" style="display:block;margin-top:4px"></small>'; }
  function para() { clearInterval(RELOJ); RELOJ = null; var b = document.getElementById('dx-p'); if (b) { b.setAttribute('aria-pressed', false); b.innerHTML = PLAY + '<span>Ver el año</span>'; } }
  function pinta(entra) { E.entra = !!entra; MK.repintar(); }
  function alMes(e) { E.mes = e >= 23 ? null : e; if (document.getElementById('dx-h')) pon(); else pinta(false); }
  function linea() { if (QUIETO) return; var l = document.createElement('i'); l.className = 'dx-linea'; document.body.appendChild(l); setTimeout(function () { l.remove(); }, 620); }
  window.addEventListener('resize', function () { dibuja(); if (document.getElementById('dx-h')) pon(); });
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.dx-gb,.dx-q')) DT.cierraAyuda(); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') DT.cierraAyuda(); });
  return { E: E, dibuja: dibuja, u: { est: est, ic: ic, esc: esc, vacio: vacio, fmt: fmt, sug: sug, asuntos: asuntos, pasoLindo: pasoLindo, corre: corre, cambia: cambia, burbuja: burbuja, may: may, quieto: QUIETO },
    vista: function (id) {
      para(); globo(null); E.hv = null; DT.cierraAyuda(); if (!T.P[id] && id !== 'res' && id !== 'neg') return ''; if (!D0.listo) { if (!D0.error) D0.trae(); return MK.cabeza('Cómo va la empresa') + (D0.error ? '<div class="aviso rj">' + esc(D0.error) + ' <a href="#" onclick="DT.otra();return false">Volver a intentar</a>' + reintento() + '</div>' : '<div class="cargando">Reuniendo los indicadores…</div>'); }
      if (window.DP) DP.trae();
      var h = id === 'res' ? vA() : id === 'neg' ? vCon() : T.P[id] ? vPreg(id) : '', en = E.entra; if (!h) return ''; if (T.P[id]) E.sel = id;
      setTimeout(function () { if (id === 'res') pon(); else if (id === 'neg') ponPaso(); else { cuenta(document.querySelector('.dx-r .nm'), calc(T.P[id].ind[0])); dibuja(); } }, 0);
      E.entra = true; return '<div class="dt dx' + (en ? ' dt-in' : '') + '">' + h + '</div>';
    },
    /* cambiar de pantalla: el menú y la barra quedan quietos; la cifra, la respuesta y el gráfico viajan */
    ir: function (id) { if (id === MK.seccion && document.querySelector('#main .dx')) return; linea(); if (QUIETO || !document.startViewTransition || document.hidden) { DT.va(id); return; } document.documentElement.classList.add('dx-vt'); var v = document.startViewTransition(function () { DT.va(id); return new Promise(function (s) { setTimeout(s, 0); }); }); v.finished.then(function () { document.documentElement.classList.remove('dx-vt'); }, function () {}); v.ready.catch(function () {}); },
    va: function (id) { MK.ir(id); },
    sel: function (id) { if (innerWidth < 1000) { DT.ir(id); return; } if (id === E.sel) return; E.sel = id; pon(); },
    mes: function (d) { para(); var e = E.mes == null ? 23 : E.mes; alMes(d ? Math.max(12, Math.min(23, e + d)) : 23); }, irMes: function (e) { para(); alMes(e); },
    anio: function () { if (RELOJ) { para(); return; } var b = document.getElementById('dx-p'); alMes(12); b.setAttribute('aria-pressed', true); b.innerHTML = ic('pausa', 13) + '<span>Pausa</span>'; RELOJ = setInterval(function () { var e = (E.mes == null ? 23 : E.mes) + 1; alMes(e); if (e >= 23) para(); }, 1100); },
    paso: function (n) { E.paso = n; ponPaso(); },
    comp: function (b) { E.comp = !E.comp; [].forEach.call(document.querySelectorAll('.dx-sw'), function (k) { k.setAttribute('aria-checked', E.comp); }); dibuja(true); },
    ayuda: function (b, id) { var t = T.I[id]; DT.abreAyuda(b, '<b>' + esc(I[id].n) + '</b><p>' + esc(t.q) + '</p><p>' + esc(t.p) + '</p><button onclick="DT.ficha(\'' + id + '\')">Ver la ficha completa</button>'); },
    abreAyuda: function (b, html) { var ya = b._g; DT.cierraAyuda(); if (ya) return; var g = document.createElement('div'), r = b.getBoundingClientRect(); g.className = 'dx-gb'; g.innerHTML = html; document.body.appendChild(g); b._g = g; g._b = b; var w = g.offsetWidth; g.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; g.style.top = (r.bottom + 9 + g.offsetHeight > innerHeight ? r.top - g.offsetHeight - 9 : r.bottom + 9) + scrollY + 'px'; g.classList.add('si'); },
    cierraAyuda: function () { [].forEach.call(document.querySelectorAll('.dx-gb'), function (g) { if (g._b) g._b._g = null; g.remove(); }); },
    ficha: ficha, informe: informe, calc: calc, resp: resp,
    otra: function () { D0.listo = false; D0.error = ''; MK.repintar(); },
    imprime: function () { var h = document.querySelector('#hoja .dt-inf'), w = window.open('', '_blank'); if (!h || !w) { MK.aviso('El navegador no dejó abrir la ventana para imprimir.'); return; } w.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Cómo va la empresa</title><base href="' + location.href.replace(/[^/]*$/, '') + '"><link rel="stylesheet" href="tema.css"><style>body{font:14px/1.45 var(--tm-letra,Archivo,sans-serif);margin:32px;color:#0f2140}img{height:44px;width:auto}table{width:100%;border-collapse:collapse;margin-top:14px}td,th{padding:6px 8px;border-bottom:1px solid #dfe5ee;text-align:left}.g td{font-weight:700;padding-top:14px}svg{display:none}small{color:#667489}</style></head><body>' + h.innerHTML + '</body></html>'); w.document.close(); setTimeout(function () { w.focus(); w.print(); }, 500); }
  };
})();
