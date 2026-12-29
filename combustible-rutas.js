/* 3.155 · Combustible en «Cierre y análisis de rutas», alrededor de cada ruta. Maqueta aprobada por Álvaro el 25 dic 2026.
   Los números son los de api_cierreAnalisis (servidor sin cambios): cada fila es un recorrido, con su consumo estimado por
   kilómetros entre cargas o el medido si se registró. Aquí se recorren por día, semana, mes o rango y se comparan con otra fecha.
   También trae la franja de arriba con las ocho partes de la pantalla. */
(function () {
  'use strict';
  var E = { per: 'mes', a: '', b: '', ca: '', cm: 'ant', met: 'gasto', cam: '', ord: 'fecha', sel: '', otra: '' }, DB = null, HOY = '', INI = '', LM = null, CAPA = null, PIDE = 0, FALLA = false;
  var DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function fe(f) { return new Date(f + 'T12:00:00Z'); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function mas(f, n) { return iso(new Date(fe(f).getTime() + n * 864e5)); }
  function dif(a, b) { return Math.round((fe(b) - fe(a)) / 864e5); }
  function lunes(f) { return mas(f, -((fe(f).getUTCDay() + 6) % 7)); }
  function mes1(f) { return f.slice(0, 8) + '01'; }
  function mesF(f) { var d = fe(mes1(f)); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return iso(d); }
  function mesM(f, n) { var d = fe(mes1(f)); d.setUTCMonth(d.getUTCMonth() + n); return iso(d); }
  function may(t) { return t.replace(/^./, function (c) { return c.toUpperCase(); }); }
  function larga(f) { var d = fe(f); return may(DIA[d.getUTCDay()]) + ' ' + d.getUTCDate() + ' de ' + MES[d.getUTCMonth()]; }
  function corta(f) { return caDia_(f).replace(/^\S+ /, ''); }
  function B(v, d) { return 'B/. ' + caF_(v, d == null ? 2 : d); }
  function S(L, k) { return L.reduce(function (s, x) { return s + (Number(typeof k === 'function' ? k(x) : x[k]) || 0); }, 0); }
  function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function pila(n) { return String(n || '').split(' ')[0]; }
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function cel() { return innerWidth <= 900; }

  /* ── períodos ── */
  function tramo(per, f, n) { return per === 'dia' ? [f, f] : per === 'semana' ? [lunes(f), mas(lunes(f), 6)] : per === 'mes' ? [mes1(f), mesF(f)] : [f, mas(f, (n || 1) - 1)]; }
  function nom(a, b, per, co) {
    per = per || E.per; if (per === 'dia' || a === b) return co ? caDia_(a) : DIA[fe(a).getUTCDay()] + ' ' + corta(a); if (per === 'mes') return MES[fe(a).getUTCMonth()] + (co ? '' : ' ' + a.slice(0, 4));
    return a.slice(0, 7) === b.slice(0, 7) ? fe(a).getUTCDate() + ' al ' + corta(b) : corta(a) + ' al ' + corta(b);
  }
  function corre(per, a, b, n) { return per === 'dia' ? tramo('dia', mas(a, n)) : per === 'semana' ? tramo('semana', mas(a, 7 * n)) : per === 'mes' ? tramo('mes', mesM(a, n)) : [mas(a, (dif(a, b) + 1) * n), mas(b, (dif(a, b) + 1) * n)]; }
  /* contra qué se compara: el anterior, uno más atrás, o la fecha que se elija */
  function comp() {
    if (E.cm === 'no' ) return null; var n = dif(E.a, E.b) + 1, r;
    if (E.cm === 'fecha') r = tramo(E.per, E.ca, n);
    else if (E.per === 'dia') { if (E.cm === 'ant') { var A = DB.R.filter(function (x) { return x.f < E.a && x.ok && (!E.cam || x.placa === E.cam); }).pop(); r = A ? [A.f, A.f] : [mas(E.a, -1), mas(E.a, -1)]; } else r = tramo('dia', mas(E.a, -7)); }
    else if (E.cm === 'ant') r = corre(E.per, E.a, E.b, -1);
    else r = E.per === 'semana' ? tramo('semana', mas(E.a, -28)) : corre(E.per, E.a, E.b, -2);
    /* un mes o una semana que aún no termina se compara con los mismos días del otro */
    var tope = E.b > HOY && E.a <= HOY ? mas(r[0], dif(E.a, HOY)) : r[1]; if (tope > r[1]) tope = r[1]; return { a: r[0], b: r[1], tope: tope };
  }

  /* ── los datos, una fila por recorrido ── */
  function porque0(x) {                                         /* por qué una salida no tiene cuenta, en palabras de la operación */
    var t = x.motivos.join(' '), ab = x.jornadas.some(function (j) { return !j.cerrada; });
    if (ab) return x.fecha === HOY ? ['En curso', 'Falta cerrar la jornada', 'La ruta sigue en curso. Su gasto sale solo cuando el conductor cierre la jornada con su kilometraje.'] : ['Sin cerrar', 'La jornada quedó abierta', 'La jornada de ese día quedó abierta. Al cerrarla con su kilometraje sale el gasto.'];
    if (!x.jornadas.length) return x.fecha === HOY ? ['Sin salir', 'Todavía no abre la jornada', 'Todavía no se ha abierto la jornada de esta ruta.'] : ['Sin jornada', 'No se abrió la jornada', 'Ese día no se registró la jornada, así que no hay kilómetros para calcular el gasto.'];
    if (/solapado/i.test(t)) return ['Sin cuenta', 'Odómetro cruzado', 'El odómetro de esta salida se cruza con el de otra del mismo camión. Al corregir los kilómetros de la jornada sale el gasto.'];
    if (!(x.km > 0) || /odómetro válido/i.test(t)) return ['Sin cuenta', 'Falta el kilometraje', 'Falta el kilometraje de salida o de llegada. Al corregir la jornada sale el gasto.'];
    if (/Sin ciclo válido/i.test(t)) return ['Sin cuenta', 'Falta una carga', 'Para calcular el gasto hacen falta dos cargas de este camión, una antes y otra después de la ruta. Puede faltar una por registrar.'];
    return ['Sin cuenta', 'Datos incompletos', 'Una parte del recorrido no está cubierta por las cargas registradas, y el gasto no se puede calcular completo.'];
  }
  function fila(x, P, por, med) {
    var t = x.rutas[0] || {}, j = x.jornadas[0] || {}, es = x.rutas.length === 1 && x.origen === 'medido', c0 = t.costoEstimado || {}, lit = x.litros || 0, costo = x.costoEstimado, km = x.km || 0;
    if (es) costo = c0.precioLitro ? lit * c0.precioLitro : costo !== null && t.estimacion && t.estimacion.litros ? costo / t.estimacion.litros * lit : null;   /* con litros medidos, el gasto sale de esos litros */
    var ok = costo !== null && costo > 0 && lit > 0 && km > 0, hs = x.jornadas.map(function (q) { return q.salida; }).filter(Boolean).sort(), hl = x.jornadas.map(function (q) { return q.llegada; }).filter(Boolean).sort();
    var tr = x.rutas.map(function (z) { var d = P[z.rutaId] || {}, L = d.paradas || [], H = L.filter(function (p) { return p.hecha; }); L = H.length ? H.sort(function (a, b) { return String(a.hi || '99').localeCompare(String(b.hi || '99')); }) : L; return { id: z.rutaId, real: d.real, kg: Number(d.kg) || 0, n: L.length, par: L.filter(function (p) { return m36LL_(p.lat, p.lng); }), col: color(x.fecha, d, por[x.fecha] || []) }; });
    var ci = []; x.jornadas.forEach(function (q) { ((q.estimacion || {}).ciclos || []).forEach(function (c) { ci.push(c); }); });
    return { id: x.id, f: x.fecha, placa: x.placa || x.vehiculo, veh: x.vehiculo, con: x.conductor, km: km, lit: ok ? lit : 0, costo: ok ? costo : 0, pr: ok ? costo / lit : 0, rend: ok ? km / lit : 0, ok: ok, med: es, no: ok ? null : porque0(x), tr: tr, n: S(tr, 'n'), kg: S(tr, 'kg'), vj: x.viaje || null, sal: hs[0] || t.salida || '', lle: hl.length === x.jornadas.length && hl.length ? hl[hl.length - 1] : '', sd: x.jornadas.length, rid: t.rutaId || '', ci: ci, col: tr.length ? tr[0].col : '#64748b', m: med[t.rutaId], mr: x.rutas.length === 1 && x.jornadas.length < 2 && med[t.rutaId] && med[t.rutaId].km !== null };
  }
  /* lo que llega reemplaza lo que había en esas mismas fechas: sirve para el arranque, para ir más atrás y para refrescar un día */
  function carga(r) {
    var c = r.combustibleDetalle, P = {}, por = {}, med = {}, ya = {}, V = DB || { R: [], compras: [], ciclos: [], desde: r.desde }; HOY = hoyISO();
    r.cierre.rutas.forEach(function (x) { P[x.rutaId] = x; (por[x.fecha] = por[x.fecha] || []).push(x); }); (c.rutas || []).forEach(function (x) { med[x.rutaId] = x; });
    function fuera(k) { return function (x) { return x[k] < r.desde || x[k] > r.hasta; }; }
    DB = { base: r.cierre.base || V.base, medir: c.puedeMedir, desde: r.desde < V.desde ? r.desde : V.desde, cam: {}, t: Date.now(),
      R: V.R.filter(fuera('f')).concat(c.recorridos.map(function (x) { return fila(x, P, por, med); })).sort(function (a, b) { return a.f + a.sal + a.id < b.f + b.sal + b.id ? -1 : 1; }),
      compras: V.compras.filter(fuera('fecha')).concat(c.compras).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; }),
      ciclos: c.ciclos.concat(V.ciclos).filter(function (x) { return ya[x.id] ? false : (ya[x.id] = true); }) };
    DB.R.forEach(function (x) { DB.cam[x.placa] = x.veh; }); if (E.cam && !DB.cam[E.cam]) E.cam = '';
    /* si lo más viejo que llegó viene vacío más de un mes, ahí empezó el registro: no hay nada más atrás */
    var p0 = DB.R.length ? DB.R[0].f : HOY; DB.todo = !DB.R.length || dif(DB.desde, p0) > 31; INI = DB.todo ? p0 : mesM(DB.desde, -3);
  }
  function llama(a, b, si) { google.script.run.withSuccessHandler(function (r) { si(r && r.ok && r.combustibleDetalle && r.combustibleDetalle.recorridos ? r : null, r && r.error); }).withFailureHandler(function () { si(null); }).api_cierreAnalisis(PIN, a, b); }
  /* de entrada, tres meses atrás y el actual; más viejo, solo si se pide */
  function trae(a, b) {
    var n = ++PIDE; FALLA = false; llama(a, b, function (r, t) { if (n !== PIDE) return; PIDE = 0; if (!r) { FALLA = t || 'Sin conexión.'; if (DB && q('#cx-g')) pinta(0); else monta(); return; } var nu = !DB || !q('#cx-g'), K = DB && Object.keys(DB.cam).length; carga(r); if (nu || Object.keys(DB.cam).length !== K) return monta(); K0 = ''; q('#cx-ec')._k = q('#cx-pq')._k = ''; pinta(0); if (q('#cx-cal') && Q) calPinta(0); });
  }
  function falta(f) { return !DB.todo && f < DB.desde; }
  function asegura(f) { if (falta(f) && !PIDE && !FALLA) trae(mesM(f < mesM(DB.desde, -3) ? f : DB.desde, f < mesM(DB.desde, -3) ? 0 : -3), mas(DB.desde, -1)); }
  /* el mismo color que la ruta tiene en Planificar */
  function color(f, r, L) { try { return Planificar2.colorR({ fecha: f, rutas: L }, r); } catch (e) { return '#14306b'; } }
  function rutas(a, b) { return DB.R.filter(function (x) { return x.f >= a && x.f <= b && (!E.cam || x.placa === E.cam); }); }
  function ruta(id) { return DB.R.filter(function (x) { return x.id === id; })[0]; }
  /* el gasto, los litros y el rendimiento salen de las rutas con cuenta; los kilómetros, de todas */
  function suma(L) { var K = L.filter(function (x) { return x.km > 0; }); L = L.filter(function (x) { return x.ok; }); var o = { n: L.length, nk: K.length, kmc: S(L, 'km'), km: S(K, 'km'), litros: S(L, 'lit'), gasto: S(L, 'costo') }; o.rend = o.litros ? o.kmc / o.litros : 0; o.pr = o.litros ? o.gasto / o.litros : 0; o.largo = o.n ? o.kmc / o.n : 0; o.largok = o.nk ? o.km / o.nk : 0; return o; }
  function modelo() { var c = comp(), A = rutas(E.a, E.b), R = c ? rutas(c.a, c.b) : []; return { c: c, espera: falta(E.a) ? 2 : c && falta(c.a) ? 1 : 0, A: A, B: R, Bv: c ? R.filter(function (x) { return x.f <= c.tope; }) : [], sa: suma(A), sb: suma(c ? R.filter(function (x) { return x.f <= c.tope; }) : []) }; }
  function normal(placa, antes) { var L = DB.ciclos.filter(function (c) { return c.placa === placa && c.estado === 'medible' && c.hasta < antes; }); return L.length > 1 ? S(L, 'km') / S(L, 'litros') : 0; }

  function vale(r, m) { return m === 'km' ? r.km > 0 : r.ok; }     /* los kilómetros se saben aunque falte la cuenta */
  function vv(r) { return vale(r, E.met) ? r[MET[E.met].k] : 0; }
  function cu(s, m) { return m === 'km' ? s.nk : s.n; }
  var MET = {
    gasto: { t: 'Gasto en rutas', k: 'costo', f: function (v) { return '≈ ' + B(v); }, c: function (v) { return B(v); }, m: function (v) { return caF_(v); } },
    litros: { t: 'Litros consumidos', k: 'lit', f: function (v) { return '≈ ' + caF_(v, 1) + ' L'; }, c: function (v) { return caF_(v, 1) + ' L'; }, m: function (v) { return caF_(v); } },
    km: { t: 'Kilómetros', k: 'km', f: function (v) { return caF_(v) + ' km'; }, c: function (v) { return caF_(v) + ' km'; }, m: function (v) { return caF_(v); } },
    rend: { t: 'Rendimiento', k: 'rend', f: function (v) { return '≈ ' + caF_(v, 1) + ' <small>km por litro</small>'; }, c: function (v) { return caF_(v, 1) + ' km/L'; }, m: function (v) { return caF_(v, 1); } }
  }, OM = ['gasto', 'litros', 'km', 'rend'];
  function pc(a, b) { return b ? (a / b - 1) * 100 : 0; }
  function contra(a, b, n) { if (!b) return a ? 'Sin rutas en ' + n : ''; var d = pc(a, b); return Math.abs(d) < 1 ? 'Igual que ' + n : '<b>' + caF_(Math.abs(d)) + ' % ' + (d > 0 ? 'más' : 'menos') + '</b> que ' + n; }

  /* por qué cambió: reparte la diferencia entre lo que la causa, y las partes suman exacto */
  function reparte(L, a, b) { var W = Math.abs(a - b) < 1e-9 ? a : (a - b) / Math.log(a / b); return L.map(function (x) { return W * Math.log(x[0] / x[1]); }); }
  function porque(A, R, met) {
    if (met === 'km') { A = Object.assign({}, A, { n: A.nk, largo: A.largok }); R = Object.assign({}, R, { n: R.nk, largo: R.largok }); }
    if (!A.n || !R.n) return []; var L = [], n = met === 'km' ? 2 : met === 'litros' ? 3 : 4, F = [[A.n, R.n], [A.largo, R.largo]].concat(n > 2 ? [[1 / A.rend, 1 / R.rend], [A.pr, R.pr]] : []), V = reparte(F.slice(0, n), A[met], R[met]);
    var dn = A.n - R.n, dl = A.largo - R.largo, dr = A.rend - R.rend, dp = A.pr - R.pr;
    var una = A.n === 1 && R.n === 1, p3 = Math.abs(dp) < .01 ? 3 : 2;
    L.push([pl(Math.abs(dn), 'ruta', 'rutas') + (dn > 0 ? ' más' : ' menos'), A.n + ' ahora, ' + R.n + ' antes', V[0]]);
    L.push([(una ? 'Recorrido más ' : 'Rutas más ') + (dl > 0 ? (una ? 'largo' : 'largas') : una ? 'corto' : 'cortas'), caF_(A.largo) + ' km' + (una ? '' : ' cada una') + ', antes ' + caF_(R.largo), V[1]]);
    if (n > 2) L.push([(una ? 'Rindió ' : 'Rinden ') + (dr > 0 ? 'más' : 'menos'), caF_(A.rend, 1) + ' km por litro, antes ' + caF_(R.rend, 1), V[2]]);
    if (n > 3) L.push(['Litro más ' + (dp > 0 ? 'caro' : 'barato'), B(A.pr, p3) + ', antes ' + B(R.pr, p3), V[3]]);
    return L.filter(function (x) { return Math.abs(x[2]) >= .05; });
  }

  /* ── piezas ── */
  function seg(id, L, on, x) { return '<div class="cx-seg' + (x || '') + '" id="' + id + '" role="group"><i></i>' + L.map(function (x) { return '<button type="button" data-v="' + esc(x[0]) + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function pastilla(s, ya) {
    var i = s && s.querySelector('i'), b = s && s.querySelector('[aria-pressed=true]'); if (!i || !b || !b.offsetWidth) return;
    if (ya) s.classList.remove('mueve'); else s.classList.add('mueve'); i.style.width = b.offsetWidth + 'px'; i.style.transform = 'translate(' + b.offsetLeft + 'px,' + (s.id === 'cx-tl' ? b.offsetTop : 0) + 'px)'; if (s.id === 'cx-tl') i.style.height = b.offsetHeight + 'px';
  }
  function elige(s, v) { if (!s) return; qa('button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); pastilla(s); }
  var tw = {};
  function num(id, v, fmt) {                                   /* la cifra corre hasta su nuevo valor */
    var e = q('#' + id); if (!e) return; var de = e._v; e._v = v; cancelAnimationFrame(tw[id]);
    if (quieto || de == null || de === v || !isFinite(de)) { e.innerHTML = fmt(v); return; }
    var t0 = performance.now(); (function paso(t) { var k = Math.min(1, Math.max(0, (t - t0) / 520)), s = 1 - Math.pow(1 - k, 3); e.innerHTML = fmt(de + (v - de) * s); if (k < 1) tw[id] = requestAnimationFrame(paso); })(t0);
  }
  function entra(e, dx, dy, ms) { if (e && !quieto) e.animate([{ opacity: 0, transform: 'translate(' + (dx || 0) + 'px,' + (dy || 0) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: ms || 340, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  var IC = { gota: '<path d="M12 3.5c3.6 4.3 5.8 7.4 5.8 10.4a5.8 5.8 0 0 1-11.6 0c0-3 2.2-6.1 5.8-10.4z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', fle: '<path d="m9.5 6 6 6-6 6"/>', tab: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M10 10v9"/>', der: '<path d="m9.5 6 6 6-6 6"/>', izq: '<path d="m14.5 6-6 6 6 6"/>', aba: '<path d="m7 10 5 5 5-5"/>', cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', comp: '<path d="M8 4v16M8 4 4.5 7.5M8 4l3.5 3.5M16 20V4M16 20l-3.500-3.500M16 20l3.500-3.500"/>', casa: '<path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10 19v-5h4v5"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.1"/>' };
  function ic(n) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
  function dato(a, b) { return '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>'; }
  function lista(c, html) {
    var an = {}; qa('[data-k]', c).forEach(function (e) { an[e.dataset.k] = e.getBoundingClientRect().top; }); c.innerHTML = html; if (quieto) return;
    qa('[data-k]', c).forEach(function (e, i) { var y = e.getBoundingClientRect().top, o = an[e.dataset.k]; if (o == null) e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: Math.min(i, 9) * 26, easing: 'ease-out', fill: 'backwards' }); else if (Math.abs(o - y) > 1) e.animate([{ transform: 'translateY(' + (o - y) + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  }

  /* ═══ el armazón se monta una vez; al navegar solo se mueven las cosas ═══ */
  function render() { setTimeout(monta, 0); return '<section id="cx"></section>'; }
  function monta() { K0 = '';
    var c = q('#cx'); if (!c) return; if (!DB) {
      c.innerHTML = '<div class="cx-t"><div><h2>Combustible</h2><p>' + (FALLA ? 'No se pudieron traer las rutas. ' + esc(FALLA) + ' <button type="button" class="cx-bt" data-rein>Reintentar</button>' : 'Juntando las rutas, sus kilómetros y las cargas de cada camión…') + '</p></div></div>' + (FALLA ? '' : '<div class="cx-p cx-es a"></div><div class="cx-p cx-es b"></div>');
      if (!PIDE && !FALLA) { HOY = hoyISO(); entraPag(); trae(mesM(E.a < HOY ? E.a : HOY, -3), HOY); } return;
    } cierra(); calCierra(); if (LM) { try { LM.remove(); } catch (e) { } LM = null; }
    entraPag(); if (Date.now() - DB.t > 12e4 && !PIDE) { DB.t = Date.now(); trae(mesM(HOY, -1), HOY); }
    var K = Object.keys(DB.cam).sort();
    c.innerHTML = '<div class="cx-t"><div><h2>Combustible</h2><p id="cx-fr"></p></div>' + (K.length > 1 ? seg('cx-cam', [['', 'Todos']].concat(K.map(function (p) { return [p, esc(DB.cam[p])]; })), E.cam) : '') + '</div>' +
      '<div class="cx-ctl">' + seg('cx-per', [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['rango', 'Rango']], E.per) + fechero('a') + '<div class="cx-cc"><em>comparado con</em>' + fechero('b') + '</div></div>' +
      '<section class="cx-p cx-res"><div id="cx-tl"><i></i>' + OM.map(function (m) { return '<button type="button" data-v="' + m + '" data-met aria-pressed="' + (m === E.met) + '"><small>' + MET[m].t + '</small><b id="cx-v-' + m + '"></b><span id="cx-d-' + m + '"></span></button>'; }).join('') + '</div>' +
      '<div class="cx-gx"><div class="cx-gz"><div class="cx-ley"><span id="cx-la"></span><span id="cx-lb"></span></div><div id="cx-g" tabindex="0" role="group" aria-label="Rutas del período, una barra por ruta. Flechas para pasar de una a otra."></div></div><div id="cx-pq"></div></div><div id="cx-co"></div></section>' +
      '<section class="cx-p cx-rt"><div class="cx-li"><div class="cx-lh"><h3>Rutas <small id="cx-n"></small></h3>' + seg('cx-ord', [['fecha', 'Por fecha'], ['mayor', 'De mayor a menor']], E.ord) + '</div><div id="cx-l"></div></div>' +
      '<div class="cx-de"><div class="cx-dh"><button type="button" class="cx-fl" data-ru="-1" aria-label="Ruta anterior">' + ic('izq') + '</button><div id="cx-dt"></div><button type="button" class="cx-fl" data-ru="1" aria-label="Ruta siguiente">' + ic('der') + '</button></div><div class="cx-mw"><div id="cx-m"></div><p id="cx-nm" hidden></p></div><div id="cx-ec"></div></div></section>' +
      '<p class="cx-pie">Las cifras con ≈ son estimadas: kilómetros del odómetro entre el rendimiento de carga a carga. <button type="button" data-tabla>' + ic('tab') + 'Ver todo en tabla</button></p><div id="cx-tb" hidden></div>';
    mapa(); pinta(0, true); vigila(); qa('.cx-seg,#cx-tl', c).forEach(function (s) { pastilla(s, true); });
    if (!quieto) qa(':scope>*', c).forEach(function (e, i) { e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 440, delay: i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
  }
  function fechero(k) { return '<div class="cx-pf ' + k + '"><button type="button" data-mv="-1" data-w="' + k + '" aria-label="' + (k === 'a' ? 'Anterior' : 'Comparar con uno anterior') + '">' + ic('izq') + '</button><button type="button" class="n" data-cal="' + k + '" aria-haspopup="dialog"><i></i><span id="cx-p' + k + '"></span>' + ic('aba') + '</button><button type="button" data-mv="1" data-w="' + k + '" aria-label="' + (k === 'a' ? 'Siguiente' : 'Comparar con uno más reciente') + '">' + ic('der') + '</button></div>'; }
  function cambia(e, t, d) { if (!e || e._t === t) return; e._t = t; e.innerHTML = t; entra(e, (d || 0) * 16, 0, 260); }

  function pinta(dir, ya) {
    var M = modelo(), c = M.c; q('#cx').classList.toggle('pide', !!M.espera && !FALLA); if (M.espera) asegura(M.espera > 1 && (!c || E.a < c.a) ? E.a : c.a); sincro(); qa('#cx-cam button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === E.cam)); });
    if (!M.A.some(function (x) { return x.id === E.sel; })) { var U = M.A.filter(function (x) { return x.ok; }); E.sel = (U[U.length - 1] || M.A[M.A.length - 1] || {}).id || ''; E.otra = ''; }
    if (E.otra === E.sel) E.otra = '';
    cambia(q('#cx-pa'), nom(E.a, E.b), dir); cambia(q('#cx-pb'), c ? nom(c.a, c.b) : 'Nada', dir); q('.cx-pf.b').classList.toggle('no', !c);
    q('[data-w=a][data-mv="1"]').disabled = E.b >= HOY; q('[data-w=a][data-mv="-1"]').disabled = E.a <= INI; q('[data-w=b][data-mv="1"]').disabled = !c || c.b >= HOY; q('[data-w=b][data-mv="-1"]').disabled = !c || c.a <= INI;
    var nb = c ? (E.per === 'dia' ? 'el ' + nom(c.a, c.b) : E.per === 'mes' ? nom(c.a, c.b, 'mes', 1) + (c.tope < c.b ? ', al día ' + (+c.tope.slice(8)) : '') : 'del ' + nom(c.a, c.b)) : '';
    OM.forEach(function (m) { num('cx-v-' + m, M.sa[m], function (v) { return v ? MET[m].f(v) : '—'; }); var mal = m === 'rend' && M.sb.rend && pc(M.sa.rend, M.sb.rend) <= -8; q('#cx-d-' + m).innerHTML = c && cu(M.sa, m) ? M.espera ? (FALLA ? '' : 'Cargando…') : contra(M.sa[m], M.sb[m], nb) : ''; q('#cx-d-' + m).className = mal ? 'm' : ''; });
    frase(M); causas(M); compras(M); grafica(M, dir, ya); listaR(M); detalle(ya, dir);
  }
  function frase(M) {
    var e = q('#cx-fr'), t, n = M.sa.n, en = M.A.length - n, P = Object.keys(DB.cam).map(function (p) { var s = suma(M.A.filter(function (x) { return x.placa === p; })), no = normal(p, E.a); return { v: DB.cam[p], r: s.rend, no: no, d: no && s.rend ? pc(s.rend, no) : 0, x: no && s.rend ? (s.litros - s.kmc / no) * s.pr : 0 }; }).filter(function (x) { return x.d <= -8; }).sort(function (a, b) { return a.d - b.d; })[0];
    var av = en && M.A.filter(function (x) { return !x.ok; }), hoy = en && av.filter(function (x) { return x.f === HOY; }).length, sin = en - hoy, u = en && av[av.length - 1];
    if (M.espera && FALLA) t = 'No se pudieron traer las rutas de ' + (M.espera > 1 ? 'estas fechas' : 'la fecha con que se compara') + '. <button type="button" class="cx-lk" data-rein>Reintentar</button>';
    else if (M.espera > 1) t = 'Trayendo las rutas de estas fechas…';
    else if (!M.A.length) t = 'No hubo rutas en este período' + (E.cam ? ' con ' + esc(DB.cam[E.cam]) : '') + '.';
    else if (!n) t = en === 1 ? u.no[2] : (sin ? pl(en, 'ruta', 'rutas') + ' sin cuenta todavía. Toca cada una para ver qué le falta.' : 'Las ' + en + ' rutas de hoy siguen en curso. Su gasto sale solo cuando cada conductor cierre su jornada.');
    else t = (n === 1 ? 'Una ruta gastó' : n + ' rutas gastaron') + ' ≈ <b>' + B(M.sa.gasto) + '</b>' + (n > 1 ? ', unos ' + B(M.sa.gasto / n) + ' cada una' : '') + '.' + (P ? ' <b>' + esc(P.v) + '</b> rinde ' + caF_(P.r, 1) + ' km por litro y lo normal en ese camión es ' + caF_(P.no, 1) + ': unos <b>' + B(P.x) + '</b> de más.' : '') + (hoy ? ' ' + (hoy === 1 ? 'La de hoy' : 'Las ' + hoy + ' de hoy') + ' todavía no ' + (hoy === 1 ? 'tiene' : 'tienen') + ' cuenta.' : '') + (sin ? ' ' + (sin === 1 ? 'Una ruta quedó' : sin + ' rutas quedaron') + ' sin cuenta: ' + (function () { var N = {}; av.forEach(function (x) { if (x.f !== HOY) N[x.no[1]] = (N[x.no[1]] || 0) + 1; }); return Object.keys(N).sort(function (a, b) { return N[b] - N[a]; }).slice(0, 2).map(function (k) { return k.charAt(0).toLowerCase() + k.slice(1); }).join(' o '); })() + '.' : '');
    cambia(e, t, 0);
  }

  /* ═══ la gráfica en espejo: arriba lo que se mira, abajo con qué se compara. Una barra por ruta, misma medida ═══ */
  function columnas(M) {
    var C = [], c = M.c, i, n, f, L;
    if (E.per === 'dia') {                                      /* un día se ve entre sus vecinos: cuatro semanas para recorrer */
      var fin = mas(lunes(E.a), 13); if (fin > mas(lunes(HOY), 6)) fin = mas(lunes(HOY), 6); var ini = mas(fin, -27);
      for (f = ini; f <= fin; f = mas(f, 1)) C.push({ f: f, t: +f.slice(8), up: rutas(f, f), dn: [], fin: fe(f).getUTCDay() % 6 === 0, si: f === E.a, co: c && f === c.a });
      if (c && (c.a < ini || c.a > fin)) C[c.a < ini ? 'unshift' : 'push']({ f: c.a, t: corta(c.a), up: rutas(c.a, c.a), dn: [], co: true, lejos: true, ancho: 2.4 }); return C;
    }
    n = E.per === 'mes' ? Math.max(+mesF(E.a).slice(8), c ? +c.b.slice(8) : 0) : dif(E.a, E.b) + 1; L = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    for (i = 0; i < n; i++) { f = mas(E.a, i); var g = c ? mas(c.a, i) : ''; C.push({ f: f <= E.b ? f : '', g: c && g <= c.b ? g : '', t: E.per === 'semana' ? L[i] : +f.slice(8), up: f <= E.b ? rutas(f, f) : [], dn: c && g <= c.b ? rutas(g, g) : [], fin: E.per !== 'mes' && fe(f).getUTCDay() % 6 === 0, tarde: c && g > c.tope }); }
    return C;
  }
  var GX = null;
  function grafica(M, dir, ya) {
    var g = q('#cx-g'), C = columnas(M), k = MET[E.met].k, dia = E.per === 'dia', W = g.clientWidth, H = g.clientHeight, EJ = 28, AR = 22, T = S(C, function (c) { return c.ancho || 1; }), u = W / T, x = 0;
    var mu = Math.max.apply(null, [].concat.apply([1e-6], C.map(function (c) { return c.up.map(vv); }))), md = Math.max.apply(null, [].concat.apply([0], C.map(function (c) { return c.dn.map(vv); }))), hay = !dia && !!M.c, esc1 = (H - EJ - AR - (hay ? AR : 0)) / (mu + (hay ? Math.max(md, mu * .25) : 0)), y0 = AR + mu * esc1;
    if (!g.firstChild) g.innerHTML = '<div class="fo"></div><div class="ba"></div><div class="ej"></div><div class="pr"><s></s><s></s></div><div class="cx-tip" hidden></div>';
    var fo = '', ej = '', V = {}; C.forEach(function (c, i) { c.x = x; c.w = u * (c.ancho || 1); x += c.w; if (c.fin) fo += '<i style="left:' + c.x + 'px;width:' + c.w + 'px"></i>'; var salto = c.w < 21 && !c.lejos && E.per !== 'semana' ? (c.w < 9 ? 7 : W < 480 ? 5 : 2) : 1;
      var ve = salto === 1 || (salto === 2 ? i % 2 === 0 : (typeof c.t === 'number' && (c.t === 1 || c.t % salto === 0) && !(salto === 5 && c.t === 30 && C.length === 31 && false))); if (E.per === 'rango' && salto === 7) ve = i % 7 === 0; var on = c.up.some(function (r) { return r.id === E.sel; }); if (on || c.si) ve = true; else if (salto > 1 && ve) { var sx = -1; C.forEach(function (z, j) { if (z.si || z.up.some(function (r) { return r.id === E.sel; })) sx = j; }); if (sx >= 0 && Math.abs(sx - i) * u < 20) ve = false; }
      ej += '<span class="' + (on || c.si ? 'on ' : '') + (c.co ? 'co ' : '') + (c.tarde ? 'ta' : '') + '" style="left:' + c.x + 'px;width:' + c.w + 'px">' + (ve ? '<b>' + c.t + '</b>' : '') + '</span>'; });
    q('.fo', g).innerHTML = fo; q('.fo', g).style.bottom = (H - y0) + 'px'; q('.ej', g).style.top = y0 + 'px'; cambia(q('.ej', g), ej, dir);
    var ba = q('.ba', g), ap = [];
    C.forEach(function (c) {
      [['up', 1], ['dn', -1]].forEach(function (z) { var L = c[z[0]], n = L.length; if (!n) return; var w = Math.min(E.per === 'semana' ? 46 : 30, (c.w * .78 - (n - 1) * 2) / n), x0 = c.x + (c.w - w * n - 2 * (n - 1)) / 2; L.forEach(function (r, i) { ap.push({ k: (z[1] > 0 ? 'u' : 'd') + r.id, r: r, s: z[1], c: c, x: x0 + i * (w + 2), w: w, h: vale(r, E.met) ? Math.max(3, vv(r) * esc1) : 0 }); }); });
    });
    var nz = Math.min.apply(null, C.map(function (c) { return c.w; })), ti = ap.length < 26;
    ap.forEach(function (a, i) {
      V[a.k] = 1; var e = q('[data-b="' + CSS.escape(a.k) + '"]', ba), nu = !e; if (nu) { e = document.createElement('i'); e.dataset.b = a.k; e.innerHTML = '<b></b>'; e.style.height = '0px'; e.style.left = a.x + 'px'; ba.appendChild(e); }
      e.className = (a.s > 0 ? 'u' : 'd') + (a.r.id === (a.s > 0 && !(dia && a.c.co) ? E.sel : E.otra) ? ' on' : '') + (a.c.tarde && a.s < 0 ? ' ta' : '') + (dia && !a.c.si && !a.c.co ? ' le' : '') + (dia && a.c.co && !a.c.si ? ' co' : '') + (vale(a.r, E.met) ? '' : ' cu');
      e.style.setProperty('--c', a.r.col); e.style.top = a.s > 0 ? '' : (y0 + EJ) + 'px'; e.style.bottom = a.s > 0 ? (H - y0) + 'px' : ''; e.style.transitionDelay = nu && !ya ? Math.min(i, 14) * 14 + 'ms' : ya ? Math.min(i, 20) * 22 + 'ms' : '0ms';
      var va = vale(a.r, E.met), tx = va ? MET[E.met].m(vv(a.r)) : ''; e.firstChild.textContent = (ti && tx.length * 6.6 < Math.max(a.w + 4, a.c[a.s > 0 ? 'up' : 'dn'].length > 1 ? a.w + 2 : nz * (dia ? 1.6 : 2)) || a.r.id === E.sel && a.s > 0) ? tx : ''; if (nu) void e.offsetHeight; e.style.left = a.x + 'px'; e.style.width = a.w + 'px'; e.style.height = (va ? a.h : 10) + 'px';
    });
    qa('[data-b]', ba).forEach(function (e) { if (V[e.dataset.b]) return; e.dataset.b = ''; e.style.transitionDelay = '0ms'; e.style.height = '0px'; e.style.opacity = 0; setTimeout(function () { e.remove(); }, 420); });
    /* el promedio por ruta de cada lado */
    var s = qa('.pr s', g), na = cu(M.sa, E.met), nb = cu(M.sb, E.met), pa = na && !dia ? (E.met === 'rend' ? M.sa.rend : M.sa[E.met] / na) : 0, pb = nb && hay ? (E.met === 'rend' ? M.sb.rend : M.sb[E.met] / nb) : 0;
    s[0].style.top = (pa ? y0 - pa * esc1 : y0) + 'px'; s[0].style.opacity = pa && na > 1 ? 1 : 0; s[1].style.top = (y0 + EJ + pb * esc1) + 'px'; s[1].style.opacity = pb && nb > 1 ? 1 : 0;
    cambia(q('#cx-la'), '<i class="a"></i><b>' + may(nom(E.a, E.b, E.per, 1)) + '</b>' + (dia ? ' entre las rutas de esas semanas' : pa ? ' · promedio ' + MET[E.met].c(pa) + (E.met === 'rend' ? '' : ' por ruta') : ''), 0); cambia(q('#cx-lb'), M.c ? '<i class="b"></i><b>' + may(nom(M.c.a, M.c.b, E.per, 1)) + '</b>' + (M.espera ? FALLA ? ' · sin traer' : ' · cargando…' : dia ? '' : nb ? ' · promedio ' + MET[E.met].c(pb) : ' · sin rutas') : '', 0);
    GX = { C: C, ap: ap, y0: y0, H: H, W: W };
  }
  function cual(ev, soloMouse) {                                /* la ruta más cercana al dedo o al puntero */
    var R = q('#cx-g').getBoundingClientRect(), x = ev.clientX - R.left, y = ev.clientY - R.top, ab = y > GX.y0 + 14 && E.per !== 'dia', L = GX.ap.filter(function (a) { return (a.s < 0) === ab; }), m = null, d = soloMouse ? Math.max(26, GX.C[0].w) : 1e9;
    L.forEach(function (a) { var z = Math.abs(a.x + a.w / 2 - x); if (z < d) { d = z; m = a; } }); return m;
  }
  function globo(a) {
    var t = q('.cx-tip'); if (!t) return; if (!a) { t.hidden = true; return; } var r = a.r; t.innerHTML = '<b>' + larga(r.f) + '</b><small>' + esc(r.veh + ' · ' + pila(r.con)) + '</small>' + (r.ok ? '<span>≈ ' + B(r.costo) + '</span><span>' + caF_(r.km) + ' km</span><span>' + caF_(r.lit, 1) + ' L</span><span>' + caF_(r.rend, 1) + ' km/L</span>' : '<span>' + r.no[0] + '</span><span>' + (r.km ? caF_(r.km) + ' km' : '') + '</span>'); t.hidden = false;
    var w = t.offsetWidth, x = Math.max(0, Math.min(GX.W - w, a.x + a.w / 2 - w / 2)), y = a.s > 0 ? GX.y0 - a.h - t.offsetHeight - 26 : GX.y0 + 34 + a.h + 20; t.style.transform = 'translate(' + x + 'px,' + Math.max(-60, y) + 'px)';
  }

  /* ── qué cambió ── */
  function causas(M) {
    var h, L, mx, m = E.met, k = E.per + E.a + E.b + m + E.cam + (M.c ? M.c.a : '') + M.espera + !!FALLA, si = cu(M.sa, m) && cu(M.sb, m);
    if (M.espera && !FALLA) h = '<h3>Qué cambió</h3><p class="cx-va">Trayendo las rutas de ' + (M.espera > 1 ? 'estas fechas' : nom(M.c.a, M.c.b)) + '…</p>';
    else if (m === 'rend' || !M.c || !si) {
      var K = Object.keys(DB.cam).sort().filter(function (p) { return !E.cam || p === E.cam; }).map(function (p) { var f = function (x) { return x.placa === p; }; return { v: DB.cam[p], a: suma(M.A.filter(f)), b: suma(M.Bv.filter(f)), n: normal(p, E.a) }; }).filter(function (x) { return x.a.n || x.b.n || x.a.nk || x.b.nk; }); mx = Math.max.apply(null, K.map(function (x) { return Math.max(x.a[m], x.b[m]); }).concat([1e-6]));
      h = '<h3>Por camión</h3>' + (K.map(function (x) { return '<div class="ka"><p><b>' + esc(x.v) + '</b><em>' + (cu(x.a, m) ? MET[m].c(x.a[m]) : x.a.nk ? 'Sin cuenta' : 'Sin rutas') + '</em></p>' + (cu(x.a, m) ? '<u><i style="width:' + x.a[m] / mx * 100 + '%"></i></u>' : '') + (M.c ? (cu(x.b, m) ? '<u' + (cu(x.a, m) ? ' class="b"' : ' class="b s"') + '><i style="width:' + x.b[m] / mx * 100 + '%"></i></u>' : '') + '<small>' + (cu(x.b, m) ? 'Antes ' + MET[m].c(x.b[m]) : x.b.nk ? 'Sin cuenta antes' : 'Sin rutas antes') + '</small>' : '') + (m === 'rend' && x.n ? '<small class="' + (x.a.rend && pc(x.a.rend, x.n) <= -8 ? 'm' : '') + '">Lo normal en ese camión: ' + caF_(x.n, 1) + '</small>' : '') + '</div>'; }).join('') || '<p class="cx-va">Sin rutas para comparar.</p>');
    } else {
      L = porque(M.sa, M.sb, m); mx = Math.max.apply(null, L.map(function (x) { return Math.abs(x[2]); }).concat([1e-6])); var d = M.sa[m] - M.sb[m];
      h = '<h3>Qué cambió</h3><p class="to"><b>' + (Math.abs(d) < .005 ? 'Lo mismo' : MET[m].c(Math.abs(d)) + (d > 0 ? ' más' : ' menos')) + '</b><span>que ' + (E.per === 'mes' ? MES[fe(M.c.a).getUTCMonth()] : E.per === 'dia' ? 'el ' + nom(M.c.a, M.c.b) : 'del ' + nom(M.c.a, M.c.b)) + (M.c.tope < M.c.b && E.per !== 'dia' ? ', a esta misma altura' : '') + '</span></p>' + L.map(function (x) { var w = Math.abs(x[2]) / mx * 50; return '<div class="ca"><p><b>' + x[0] + '</b><em>' + (Math.abs(x[2]) < .005 ? '' : (x[2] > 0 ? '+' : '−') + MET[m].c(Math.abs(x[2]))) + '</em></p><u><i style="width:' + w + '%;left:' + (x[2] < 0 ? 50 - w : 50) + '%" class="' + (x[2] < 0 ? 'r' : '') + '"></i></u><small>' + x[1] + '</small></div>'; }).join('');
    }
    var e = q('#cx-pq'); if (e._k === k) return; e._k = k; e.innerHTML = h; if (!quieto) { entra(e, 0, 8, 300); qa('u i', e).forEach(function (i, n) { i.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 520, delay: 60 + n * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }); }
  }
  function cargas(a, b) { return DB.compras.filter(function (x) { return x.fecha >= a && x.fecha <= b && (!E.cam || x.placa === E.cam); }); }
  function compras(M) { var C = cargas(E.a, E.b); q('#cx-co').innerHTML = ic('gota') + '<span>' + (C.length ? 'En estaciones se pagó <b>' + B(S(C, 'monto')) + '</b> por ' + caF_(S(C, 'litros'), 1) + ' litros en ' + pl(C.length, 'carga', 'cargas') + '.' : 'Sin cargas de combustible en estas fechas.') + '</span>' + (C.length ? '<button type="button" data-cargas>Ver cargas</button>' : ''); }

  /* ── la lista de rutas ── */
  /* un día puede traer dos rutas o dos salidas del mismo camión y conductor: es una sola cuenta */
  function varias(r) { return r.tr.length > 1 ? r.tr.length + ' rutas' : r.sd > 1 ? r.sd + ' salidas' : r.tr.length ? '' : r.vj && r.vj.clase === 'planta' ? 'viaje a planta' : 'sin ruta'; }
  function listaR(M) {
    var L = M.A.slice(), mx = Math.max.apply(null, L.map(vv).concat([1e-6])); L.sort(function (a, b) { return E.ord === 'mayor' ? vv(b) - vv(a) || (a.f < b.f ? 1 : -1) : a.f + a.sal + a.id < b.f + b.sal + b.id ? 1 : -1; });
    q('#cx-n').textContent = L.length; lista(q('#cx-l'), L.map(function (r) {
      var o = [['gasto', '≈ ' + B(r.costo)], ['km', caF_(r.km) + ' km'], ['litros', caF_(r.lit, 1) + ' L'], ['rend', caF_(r.rend, 1) + ' km/L']], p = o.filter(function (x) { return x[0] === E.met; })[0];
      return '<button type="button" class="cx-r' + (r.id === E.sel ? ' on' : '') + (r.id === E.otra ? ' ot' : '') + '" data-k="' + esc(r.id) + '" data-r="' + esc(r.id) + '" aria-pressed="' + (r.id === E.sel) + '" style="--c:' + r.col + '"><span class="iz"><b>' + may(caDia_(r.f)) + (varias(r) ? '<em>' + varias(r) + '</em>' : '') + '</b><small>' + esc([r.veh, pila(r.con)].filter(Boolean).join(' · ')) + '</small></span><span class="de"><b' + (r.ok ? '' : ' class="nc"') + '>' + (r.ok ? p[1] : E.met === 'km' && r.km ? caF_(r.km) + ' km' : r.no[0]) + '</b><small>' + (r.ok ? o.filter(function (x) { return x !== p; }).map(function (x) { return x[1].replace('≈ ', ''); }).join(' · ') : (r.km && E.met !== 'km' ? caF_(r.km) + ' km · ' : '') + r.no[1]) + '</small></span><u><i style="width:' + vv(r) / mx * 100 + '%"></i></u></button>';
    }).join('') + otras(M) || '<p class="cx-va">Sin rutas en estas fechas.</p>'); aVista();
  }
  /* con pocas rutas en el período, la lista sigue con otras fechas para compararlas de un toque */
  function otras(M) {
    if (!M.A.length || M.A.length > 4) return ''; var ids = M.A.map(function (r) { return r.id; }), r = ruta(E.sel), L = DB.R.filter(function (x) { return x.ok && ids.indexOf(x.id) < 0 && (!E.cam || x.placa === E.cam); });
    L.sort(function (a, b) { return Math.abs(dif(a.f, r.f)) - Math.abs(dif(b.f, r.f)); }); L = L.slice(0, cel() ? 4 : 9 - M.A.length).sort(function (a, b) { return a.f < b.f ? 1 : -1; }); if (!L.length) return '';
    return '<div class="cx-ot" data-k="ot"><b>Compárala con otra</b></div>' + L.map(function (x) { return '<button type="button" class="cx-r ch' + (x.id === E.otra ? ' ot' : '') + '" data-k="o' + esc(x.id) + '" data-r="' + esc(x.id) + '" data-con style="--c:' + x.col + '"><span class="iz"><b>' + may(caDia_(x.f)) + '</b><small>' + esc(x.veh + ' · ' + pila(x.con)) + '</small></span><span class="de"><b>≈ ' + B(x.costo) + '</b><small>' + caF_(x.km) + ' km · ' + caF_(x.rend, 1) + ' km/L</small></span></button>'; }).join('');
  }
  function aVista() { var c = q('#cx-l'), e = q('.cx-r.on', c); if (!e || c.scrollHeight <= c.clientHeight + 2) return; var t = e.offsetTop - c.offsetTop, h = e.offsetHeight; if (t < c.scrollTop + 8 || t + h > c.scrollTop + c.clientHeight - 8) c.scrollTo({ top: t - c.clientHeight / 2 + h / 2, behavior: quieto ? 'auto' : 'smooth' }); }

  /* ═══ la ruta: su camino en el mapa y su cuenta ═══ */
  function mapa() {
    var e = q('#cx-m'); if (!window.L || !e) return; LM = m36Mapa_('cx-m', { scrollWheelZoom: false, zoomControl: !cel(), zoomSnap: .25, dragging: true }); LM.attributionControl.setPrefix(false); LM.setView(DB.base ? [DB.base.lat, DB.base.lng] : [9, -79.5], 11); CAPA = L.layerGroup().addTo(LM); var W = 0;
    if (window.ResizeObserver) new ResizeObserver(function () { if (LM && e.clientWidth !== W) { W = e.clientWidth; LM.invalidateSize(); encuadra(false); } }).observe(e);
  }
  /* si la gráfica cambia de tamaño (otra ventana, otra columna al lado), se vuelve a medir */
  function vigila() { var g = q('#cx-g'); if (window.ResizeObserver) new ResizeObserver(function () { if (GX && g.isConnected && (Math.abs(g.clientHeight - GX.H) > 1 || Math.abs(g.clientWidth - GX.W) > 1)) grafica(modelo(), 0); }).observe(g); }
  var PTS = [];
  function encuadra(vuela) { if (!LM || !PTS.length) return; var b = L.latLngBounds(PTS), o = { paddingTopLeft: [cel() ? 26 : 54, 40], paddingBottomRight: [cel() ? 26 : 54, 34], maxZoom: 14 }; if (vuela && !quieto) LM.flyToBounds(b, Object.assign({ duration: .75, easeLinearity: .3 }, o)); else LM.fitBounds(b, Object.assign({ animate: false }, o)); }
  function dibuja(r, otra, n0, quieta) {
    var bs = DB.base ? [[DB.base.lat, DB.base.lng]] : [], c0 = 0, T = S(r.tr, function (t) { return t.par.length; });
    r.tr.forEach(function (t) {
      if (!t.par.length) return; var P = bs.concat(t.par.map(function (p) { return [p.lat, p.lng]; }), bs); PTS = PTS.concat(P);
      if (P.length > 1) G47.linea(CAPA, P, [{ color: '#fff', weight: otra ? 8 : 10, opacity: .95, interactive: false }, Object.assign({ color: t.col, weight: otra ? 4.5 : 5.5, opacity: 1, interactive: false }, otra ? { dashArray: '1 9' } : {})], { listo: function (g, gr) {
        if (n0 !== NP) return; gr.getLayers().forEach(function (l, i) { var e = l.getElement && l.getElement(); if (!e || quieto || quieta) return; if (otra && i) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 }); return; } var t = e.getTotalLength(); e.animate([{ strokeDasharray: t, strokeDashoffset: t }, { strokeDasharray: t, strokeDashoffset: 0 }], { duration: 1500, easing: 'cubic-bezier(.4,.1,.3,1)' }); }); } });
      t.par.forEach(function (p, i) { var m = L.marker([p.lat, p.lng], { zIndexOffset: otra ? 0 : 400, keyboard: false, icon: L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 13], html: '<span class="cx-pt' + (otra ? ' ot' : '') + '" style="--c:' + t.col + ';animation-delay:' + (quieta ? 0 : 160 + c0++ * 1150 / T) + 'ms">' + (otra ? '' : i + 1) + '</span>' }) }).addTo(CAPA); m.bindTooltip('<b>' + esc(p.cliente) + '</b><br>' + [p.hi, p.kg ? caF_(p.kg) + ' kg' : ''].filter(Boolean).join(' · '), { direction: 'top', offset: [0, -12], className: 'cx-tt' }); });
    });
  }
  var NP = 0;
  function detalle(ya, dir) {
    var r = ruta(E.sel), o = E.otra && ruta(E.otra), t = q('#cx-dt'), ec = q('#cx-ec'), V = orden(), i = V.indexOf(E.sel); q('.cx-rt').classList.toggle('va', !r); q('[data-ru="-1"]').disabled = i <= 0; q('[data-ru="1"]').disabled = i < 0 || i >= V.length - 1;
    if (!r) { t._t = ''; t.innerHTML = '<b>Sin rutas para mostrar</b><small>Elige otra fecha o compárala con una que tenga rutas.</small>'; ec.innerHTML = ''; ec._k = ''; if (CAPA) { NP++; CAPA.clearLayers(); PTS = []; } K0 = ''; globo(); q('#cx-nm').hidden = true; return; }
    cambia(t, o ? '<b class="dos"><span>' + pin(r) + may(caDia_(r.f)) + '</span><em>contra</em><span>' + pin(o, 1) + may(caDia_(o.f)) + '</span></b><small>' + esc(r.veh === o.veh ? r.veh + ' las dos veces' : r.veh + ' y ' + o.veh) + '</small>' : '<b>' + pin(r) + larga(r.f) + '</b><small>' + esc(r.veh + ' · ' + r.con) + (varias(r) && r.tr.length ? ' · ' + varias(r) : '') + (r.n ? ' · ' + pl(r.n, 'parada', 'paradas') : '') + (r.sal ? ' · ' + r.sal + (r.lle ? ' a ' + r.lle : '') : '') + '</small>', dir);
    var k = E.sel + '|' + E.otra; if (k !== K0) { K0 = k; NP++; if (CAPA) { CAPA.clearLayers(); PTS = []; if (DB.base) L.marker([DB.base.lat, DB.base.lng], { zIndexOffset: 200, keyboard: false, icon: L.divIcon({ className: '', iconSize: [28, 28], iconAnchor: [14, 14], html: '<span class="cx-bs">' + ic('casa') + '</span>' }) }).addTo(CAPA).bindTooltip('De aquí sale y aquí regresa', { direction: 'top', offset: [0, -12], className: 'cx-tt' }); if (o) dibuja(o, true, NP); dibuja(r, false, NP); encuadra(!ya); } var sp = !S(r.tr, function (x) { return x.par.length; }), nm = q('#cx-nm'); nm.hidden = !sp; nm.textContent = r.tr.length ? 'Las paradas de esta ruta no tienen ubicación guardada.' : 'Esta jornada no tiene una ruta publicada, así que no hay paradas que dibujar.'; }
    if (ec._k === k) return; ec._k = k; ec.innerHTML = o ? dosRutas(r, o) : unaRuta(r); entra(ec, (dir || 0) * 18, 8, 320); if (o && !quieto) qa('u i', ec).forEach(function (e, n) { e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 520, delay: n * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
  }
  var K0 = '';
  function pin(r, ot) { return '<i class="cx-c' + (ot ? ' ot' : '') + '" style="--c:' + r.col + '"></i>'; }
  function orden() { return rutas(E.a, E.b).map(function (r) { return r.id; }); }
  function botones(r, o) { return '<div class="cx-bo">' + (o ? '<button type="button" class="cx-bt" data-solo>' + ic('x') + 'Dejar de comparar</button><button type="button" class="cx-bt" data-cal="r">' + ic('cal') + 'Otra fecha</button>' : '<button type="button" class="cx-bt p" data-cal="r">' + ic('comp') + 'Comparar con otra fecha</button>' + (DB.medir && r.mr ? '<button type="button" class="cx-bt" data-ficha="' + esc(r.id) + '">' + (r.med ? 'Ver medición' : 'Registrar medición') + '</button>' : '')) + '</div>'; }
  function unaRuta(r) {
    if (!r.ok) return '<p class="cx-cu2"><b>' + r.no[0] + (r.km ? ' · ' + caF_(r.km) + ' km recorridos' : '') + '</b>' + r.no[2] + '</p>' + botones(r);
    var no = normal(r.placa, r.f), d = no ? pc(r.rend, no) : 0;
    return '<div class="cx-cu"><div><b>' + caF_(r.km) + '</b><small>km recorridos</small></div><i>÷</i><div class="' + (d <= -8 ? 'm' : '') + '"><b>' + caF_(r.rend, 1) + '</b><small>km por litro</small></div><i>=</i><div><b>' + caF_(r.lit, 1) + '</b><small>litros</small></div><i>×</i><div><b>' + caF_(r.pr, 2) + '</b><small>B/. el litro</small></div><i>=</i><div class="to"><b>≈ ' + B(r.costo) + '</b><small>' + (r.tr.length > 1 ? 'las ' + r.tr.length + ' rutas' : r.sd > 1 ? 'las ' + r.sd + ' salidas' : r.tr.length ? 'gastó la ruta' : 'gastó la salida') + '</small></div></div>' +
      '<div class="cx-pi"><p>' + B(r.costo / r.km) + ' por kilómetro' + (r.n ? ' · ' + B(r.costo / r.n) + ' por parada' : '') + (r.kg ? ' · ' + caF_(r.kg) + ' kg recogidos' : '') + (no ? '<br><span class="' + (d <= -8 ? 'm' : '') + '">' + (Math.abs(d) < 4 ? 'Rindió como siempre' : 'Rindió ' + caF_(Math.abs(d)) + ' % ' + (d < 0 ? 'menos' : 'más') + ' que lo normal en ' + esc(r.veh) + ' (' + caF_(no, 1) + ')') + '</span>' : '') + (r.med ? '<br>Con los litros medidos: ' + esc(r.m.medicion.referencia) : r.ci.some(function (c) { return c.tipo === 'referencia'; }) ? '<br>Usa la última carga del camión; se ajusta cuando vuelva a cargar.' : '') + '</p>' + botones(r) + '</div>';
  }
  function dosRutas(r, o) {
    if (!r.ok || !o.ok) return '<p class="cx-cu2"><b>No se pueden comparar todavía</b>' + (r.ok ? o : r).no[2] + '</p>' + botones(r, o);
    var L = [['Gasto', 'costo', 'gasto'], ['Litros', 'lit', 'litros'], ['Kilómetros', 'km', 'km'], ['Rendimiento', 'rend', 'rend']], d = r.costo - o.costo, P = reparte([[r.km, o.km], [1 / r.rend, 1 / o.rend], [r.pr, o.pr]], r.costo, o.costo), T = [[P[0], P[0] > 0 ? 'por recorrer ' + caF_(Math.abs(r.km - o.km)) + ' km más' : 'por recorrer ' + caF_(Math.abs(r.km - o.km)) + ' km menos'], [P[1], P[1] > 0 ? 'porque rindió menos' : 'porque rindió más'], [P[2], P[2] > 0 ? 'por el litro más caro' : 'por el litro más barato']].filter(function (x) { return Math.abs(x[0]) >= .05; }).sort(function (a, b) { return Math.abs(b[0]) - Math.abs(a[0]); });
    return '<p class="cx-fd"><b>' + (Math.abs(d) < .05 ? 'Gastaron lo mismo' : 'Gastó ' + B(Math.abs(d)) + (d > 0 ? ' más' : ' menos') + ' que el ' + nom(o.f, o.f, 'dia')) + '</b><span>' + T.map(function (x) { return (x[0] > 0 ? '+' : '−') + B(Math.abs(x[0])) + ' ' + x[1]; }).join(' · ') + '</span></p><div class="cx-2">' + L.map(function (x) { var m = Math.max(r[x[1]], o[x[1]]), M = MET[x[2]]; return '<div><small>' + x[0] + '</small><p><u><i style="width:' + r[x[1]] / m * 100 + '%;background:' + r.col + '"></i></u><b>' + M.c(r[x[1]]) + '</b></p><p class="o"><u><i style="width:' + o[x[1]] / m * 100 + '%;--c:' + o.col + '"></i></u><b>' + M.c(o[x[1]]) + '</b></p></div>'; }).join('') + '</div>' + botones(r, o);
  }
  function elegir(id, dir) { if (!id) return; var antes = E.sel; E.sel = id; if (E.otra === id) E.otra = ''; if (dir == null) dir = Math.sign(orden().indexOf(id) - orden().indexOf(antes)); marca(); detalle(false, dir); }
  function marca() { var M = modelo(); grafica(M, 0); qa('.cx-r').forEach(function (e) { e.classList.toggle('on', e.dataset.r === E.sel); e.classList.toggle('ot', e.dataset.r === E.otra); e.setAttribute('aria-pressed', String(e.dataset.r === E.sel)); }); aVista(); }
  function contraR(id) { if (!id || id === E.sel) return; E.otra = id; marca(); detalle(false, 1); }

  /* ═══ el calendario: el mismo para mirar, comparar y elegir otra ruta ═══ */
  var Q = null;
  function calAbre(k, b) {
    var c = comp(), per = k === 'r' ? 'dia' : E.per; Q = { k: k, per: per, m: mes1(k === 'a' ? (E.b > HOY ? HOY : E.b) : k === 'b' ? (c ? c.a : mas(E.a, -1)) : (E.otra ? ruta(E.otra).f : ruta(E.sel).f)), t: '' };
    calCierra(true); var d = document.createElement('div'); d.id = 'cx-cal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Elegir fecha'); d.innerHTML = '<div class="v"></div><div class="c"></div>'; document.body.appendChild(d); calPinta(0); b.setAttribute('aria-expanded', 'true');
    if (!cel()) { var r = b.getBoundingClientRect(), w = d.lastChild.offsetWidth, h = d.lastChild.offsetHeight, y = r.bottom + 8; if (y + h > innerHeight - 10) y = Math.max(66, r.top - h - 8); d.lastChild.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left)) + 'px'; d.lastChild.style.top = Math.max(66, Math.min(y, innerHeight - h - 10)) + 'px'; } void d.offsetWidth; d.classList.add('ve');
  }
  function calCierra(ya) { var d = q('#cx-cal'); qa('[data-cal][aria-expanded]').forEach(function (b) { b.removeAttribute('aria-expanded'); }); if (!d) return; if (ya) return d.remove(); d.classList.remove('ve'); d.id = ''; d.className = 'cx-calx'; setTimeout(function () { d.remove(); }, 260); }
  function rapidas() {
    if (Q.k !== 'b') return ''; var g = E.cm, L = [['ant', E.per === 'dia' ? 'La ruta anterior' : E.per === 'semana' ? 'Semana anterior' : E.per === 'mes' ? 'Mes anterior' : 'Los días de antes'], ['lejos', E.per === 'dia' ? 'Una semana antes' : E.per === 'semana' ? 'Cuatro semanas antes' : E.per === 'mes' ? 'Dos meses antes' : 'Dos períodos antes']];
    return '<div class="ra">' + L.map(function (x) { E.cm = x[0]; var c = comp(); return '<button type="button" data-cm="' + x[0] + '" aria-pressed="' + (g === x[0]) + '"' + (c.b < INI ? ' disabled' : '') + '><span>' + x[1] + '</span><small>' + nom(c.a, c.b, E.per) + '</small></button>'; }).join('') + '<button type="button" data-cm="no" aria-pressed="' + (g === 'no') + '"><span>Sin comparar</span></button></div>' + (E.cm = g, '');
  }
  function calPinta(dir) {
    if (Q.per !== 'mes') asegura(Q.m); else asegura(Q.m.slice(0, 4) + '-01-01' < INI ? INI : Q.m.slice(0, 4) + '-01-01');
    var c = q('#cx-cal .c'), h, co = comp(), a = Q.k === 'a' ? E.a : Q.k === 'b' ? (co ? co.a : '') : E.otra ? ruta(E.otra).f : '', b = Q.k === 'a' ? E.b : Q.k === 'b' ? (co ? co.b : '') : a; if (Q.t) { a = Q.t; b = Q.t2 || Q.t; }
    var y = Q.m.slice(0, 4), pie = Q.k === 'r' ? 'Elige el día de la otra ruta.' : Q.per === 'semana' ? 'Toca cualquier día para elegir su semana.' : Q.per === 'rango' ? (Q.k === 'b' ? 'Toca el día en que empieza; dura lo mismo.' : Q.t ? 'Ahora el último día.' : 'Toca el primer día.') : '';
    if (Q.per === 'mes') {
      var mx = 0, V = MES.map(function (n, i) { var f = y + '-' + ('0' + (i + 1)).slice(-2) + '-01', g = suma(rutas(f, mesF(f))); mx = Math.max(mx, g.gasto); return { f: f, n: n, g: g }; }).filter(function (x) { return x.f >= mes1(INI) && x.f <= HOY; });
      h = '<div class="ms">' + V.map(function (x) { return '<button type="button" data-f="' + x.f + '"' + (x.g.n || x.g.nk || falta(x.f) ? '' : ' disabled') + ' class="' + (x.f === a ? 'on' : '') + (x.f === (Q.k === 'b' ? E.a : co && co.a) ? ' ot' : '') + '"><b>' + may(x.n) + '</b><small>' + (x.g.n ? '≈ ' + B(x.g.gasto, 0) : falta(x.f) && !FALLA ? 'Cargando…' : x.g.nk ? 'Sin cuenta' : '') + '</small><u><i style="width:' + (mx ? x.g.gasto / mx * 100 : 0) + '%"></i></u></button>'; }).join('') + '</div>';
    } else {
      var f0 = lunes(Q.m), n = Math.ceil((dif(f0, mesF(Q.m)) + 1) / 7) * 7; h = '<div class="ds">' + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(function (x) { return '<span>' + x + '</span>'; }).join('');
      for (var i = 0; i < n; i++) { var f = mas(f0, i), R = DB.R.filter(function (r) { return r.f === f && (Q.k === 'r' ? r.ok && r.id !== E.sel : !E.cam || r.placa === E.cam); }), en = a && f >= a && f <= b; h += '<button type="button" data-f="' + f + '"' + (f > HOY || f < INI || (Q.k === 'r' && !R.length) ? ' disabled' : '') + ' class="' + (f.slice(0, 7) !== Q.m.slice(0, 7) ? 'fu ' : '') + (en ? 'en ' : '') + (f === a ? 'ia ' : '') + (f === b ? 'ib ' : '') + (f === HOY ? 'ho' : '') + '" aria-label="' + larga(f) + '"><b>' + (+f.slice(8)) + '</b><em>' + R.map(function (r) { return '<i style="background:' + r.col + '"></i>'; }).join('') + '</em></button>'; } h += '</div>';
      if (Q.dos) h += '<div class="dr">' + Q.dos.map(function (id) { var r = ruta(id); return '<button type="button" data-otra="' + esc(id) + '">' + pin(r) + '<span>' + esc(r.veh + ' · ' + pila(r.con)) + '</span><small>≈ ' + B(r.costo) + '</small></button>'; }).join('') + '</div>';
    }
    var ant = Q.per === 'mes' ? y > INI.slice(0, 4) : Q.m > mes1(INI), sig = Q.per === 'mes' ? y < HOY.slice(0, 4) : Q.m < mes1(HOY);
    c.innerHTML = rapidas() + '<div class="hd"><button type="button" data-cq="-1" aria-label="Antes"' + (ant ? '' : ' disabled') + '>' + ic('izq') + '</button><b>' + (Q.per === 'mes' ? y : may(MES[+Q.m.slice(5, 7) - 1]) + ' ' + y) + '</b><button type="button" data-cq="1" aria-label="Después"' + (sig ? '' : ' disabled') + '>' + ic('der') + '</button></div>' + h + (pie ? '<p>' + pie + '</p>' : ''); if (dir) entra(q('.ds,.ms', c), dir * 26, 0, 260);
  }
  function calToca(f) {
    if (Q.k === 'r') { var L = DB.R.filter(function (r) { return r.f === f && r.ok && r.id !== E.sel; }); if (L.length > 1) { Q.dos = L.map(function (r) { return r.id; }); Q.t = f; return calPinta(0); } calCierra(); return contraR(L[0].id); }
    if (Q.per === 'rango' && Q.k === 'a') { if (!Q.t) { Q.t = f; return calPinta(0); } var a = Q.t < f ? Q.t : f, b = Q.t < f ? f : Q.t; calCierra(); return ir(a, b); }
    calCierra(); if (Q.k === 'a') { var r = tramo(Q.per, f); return ir(r[0], r[1]); } var d = comp(), an = d ? d.a : E.a; E.cm = 'fecha'; E.ca = tramo(E.per, f, 1)[0]; pinta(Math.sign(dif(an, E.ca)));
  }
  function ir(a, b) { var d = a > E.a ? 1 : a < E.a ? -1 : 0; E.a = a; E.b = b; if (E.cm === 'fecha' && tramo(E.per, E.ca, dif(a, b) + 1)[0] === a) E.cm = 'ant'; pinta(d); }
  function periodo(p) {                                         /* al cambiar de mes a semana o a día, se entra donde está la ruta elegida */
    var r = ruta(E.sel), f = r ? r.f : E.b > HOY ? HOY : E.b, t = p === 'rango' ? [mas(f, -13) < INI ? INI : mas(f, -13), f] : tramo(p, f); E.per = p; E.cm = E.cm === 'no' ? 'no' : 'ant'; E.a = t[0]; E.b = t[1]; pinta(0);
  }

  /* ── ficha al lado: medición y cargas ── */
  function hoja(h, k) { var f = q('#cx-fi'), nu = !f; if (nu) { f = document.createElement('aside'); f.id = 'cx-fi'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Detalle de combustible'); document.body.appendChild(f); } f.innerHTML = '<div>' + h + '</div>'; if (!nu) entra(f.firstChild, 14, 0, 220); void f.offsetWidth; f.classList.add('v'); }
  function cierra() { var f = q('#cx-fi'); if (f) { f.classList.remove('v'); setTimeout(function () { if (!f.classList.contains('v')) f.remove(); }, 320); } }
  function ficha(id) {
    var r = ruta(id), m = (r.m && r.m.medicion) || {}, es = r.m && r.m.estimacion, le = es && es.litros, C = r.ci.filter(function (c, i) { return r.ci.findIndex(function (z) { return z.id === c.id; }) === i; });
    hoja('<header><span>' + '<b>' + (m.litros ? 'Medición de la ruta' : 'Registrar medición') + '</b><small>' + larga(r.f) + ' · ' + esc(r.veh) + '</small></span><button type="button" class="cx-x" data-cierra aria-label="Cerrar">' + ic('x') + '</button></header><p class="cx-ay">Si tienes los litros exactos de esta ruta, ' + (le ? 'reemplazan al estimado de ' + caF_(le, 1) + ' litros.' : 'se usan para su cuenta.') + '</p><dl>' + dato('Kilómetros', caF_(r.m.km) + ' km') + C.map(function (c) { return dato(c.tipo === 'referencia' ? 'Carga anterior usada' : 'Sale de las cargas', 'Del ' + corta(c.desde) + ' al ' + corta(c.hasta) + ' · ' + caF_(c.rendimiento, 1) + ' km/L'); }).join('') + (m.por ? dato('La registró', esc(m.por)) : '') + '</dl>' +
      '<form data-id="' + esc(id) + '"><label>Litros medidos<input name="litros" type="number" min=".01" max="10000" step=".01" inputmode="decimal" required value="' + esc(m.litros == null ? '' : m.litros) + '"></label><label>De dónde sale<input name="referencia" minlength="3" maxlength="140" required placeholder="Medidor o reporte" value="' + esc(m.referencia || '') + '"></label><label>Meta de esta ruta, en km por litro (opcional)<input name="meta" type="number" min=".01" max="100" step=".01" inputmode="decimal" value="' + esc(m.meta == null ? '' : m.meta) + '"></label><button type="submit" class="cx-bt p">Guardar medición</button><p class="cx-ay av" role="status"></p></form>');
  }
  function guarda(f) {
    var r = ruta(f.dataset.id), bt = q('[type=submit]', f), av = q('.av', f), D = new FormData(f); if (!r || bt.disabled) return; bt.disabled = true; av.textContent = 'Guardando…';
    function mal(t) { if (f.isConnected) { bt.disabled = false; av.textContent = t; } }
    google.script.run.withSuccessHandler(function (x) {
      if (!x || !x.ok) return mal((x && x.error) || 'No se pudo guardar la medición.');
      toast('Medición guardada'); if (f.isConnected) cierra(); llama(r.f, r.f, function (y) { if (!y) return; carga(y); if (!q('#cx-g')) return; K0 = ''; q('#cx-ec')._k = q('#cx-pq')._k = ''; pinta(0); });
    }).withFailureHandler(function () { mal('Sin conexión. Puedes reintentar.'); }).api_combustibleMedirRuta(PIN, { rutaId: r.rid, fecha: r.f, litros: D.get('litros'), meta: D.get('meta'), referencia: D.get('referencia'), revision: (r.m.medicion && r.m.medicion.revision) || 0 });
  }
  function verCargas() {
    var C = cargas(E.a, E.b).slice().reverse(), lt = S(C, 'litros'); hoja('<header><span><b>Cargas de combustible</b><small>' + may(nom(E.a, E.b)) + '</small></span><button type="button" class="cx-x" data-cierra aria-label="Cerrar">' + ic('x') + '</button></header><p class="cx-gr"><b>' + B(S(C, 'monto')) + '</b><small>' + caF_(lt, 1) + ' litros' + (lt ? ' a ' + B(S(C, 'monto') / lt) : '') + '</small></p><div class="cx-cg">' + C.map(function (x) { return '<div><span><b>' + may(caDia_(x.fecha)) + '</b><small>' + esc(x.vehiculo + ' · ' + (x.estacion || 'Sin estación')) + '</small></span><span><b>' + B(x.monto) + '</b><small>' + caF_(x.litros, 1) + ' L' + (x.litros ? ' a ' + B(x.monto / x.litros) : '') + '</small></span>' + (function () { var z = DB.ciclos.filter(function (c) { return c.motivo && c.placa === x.placa && c.hasta === x.fecha && c.kmFinal === x.km; })[0]; return z ? '<em>Revisar: ' + esc(z.motivo.charAt(0).toLowerCase() + z.motivo.slice(1)) + '</em>' : ''; })() + '</div>'; }).join('') + '</div><p class="cx-ay">Lo pagado en estaciones no es igual al gasto de las rutas: un tanque sirve para varias.</p>');
  }
  function tabla() {
    var t = q('#cx-tb'), M = modelo(); if (!t.hidden) { t.hidden = true; return; }
    t.innerHTML = '<div class="cx-p cx-tw"><table><thead><tr>' + ['Fecha', 'Camión', 'Conductor', 'Paradas', 'Kilómetros', 'Litros', 'Km por litro', 'Gasto'].map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + M.A.map(function (r) { return '<tr data-r="' + esc(r.id) + '"><td>' + esc(caDia_(r.f)) + '</td><td>' + esc(r.veh) + '</td><td>' + esc(r.con || '') + '</td><td>' + (r.n || '—') + '</td>' + (r.ok ? '<td>' + caF_(r.km) + '</td><td>≈ ' + caF_(r.lit, 1) + '</td><td>' + caF_(r.rend, 1) + '</td><td>≈ ' + B(r.costo) + '</td>' : '<td>' + (r.km ? caF_(r.km) : '—') + '</td><td colspan="3" class="cu">' + r.no[1] + '</td>') + '</tr>'; }).join('') + (M.sa.nk ? '<tr class="to"><td>Total</td><td></td><td></td><td></td><td>' + caF_(M.sa.km) + '</td><td>≈ ' + caF_(M.sa.litros, 1) + '</td><td>' + caF_(M.sa.rend, 1) + '</td><td>≈ ' + B(M.sa.gasto) + '</td></tr>' : '') + '</tbody></table></div>';
    t.hidden = false; t.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
  }

  /* ── lo que se toca ── */
  document.addEventListener('click', function (e) {
    var t = e.target, b = t.closest('#cx button, #cx tr[data-r], #cx-fi button, #cx-cal button'), D = b && b.dataset;
    if (t.closest('#cx-cal .v')) return calCierra(); if (q('#cx-cal') && !t.closest('#cx-cal') && !(b && D.cal)) calCierra(); if (!b) { if (q('#cx-fi.v') && !t.closest('#cx-fi')) cierra(); return; }
    if (b.closest('#cx-cal')) { if (D.cq) { Q.m = Q.per === 'mes' ? (+Q.m.slice(0, 4) + +D.cq) + Q.m.slice(4) : mesM(Q.m, +D.cq); Q.dos = null; return calPinta(+D.cq); } if (D.cm) { var o = comp(); E.cm = D.cm; var o2 = comp(); calCierra(); return pinta(o && o2 ? Math.sign(dif(o.a, o2.a)) : 0); } if (D.otra) { calCierra(); return contraR(D.otra); } if (D.f) return calToca(D.f); return; }
    var s = b.closest('.cx-seg'); if (s) { elige(s, D.v); if (s.id === 'cx-per') periodo(D.v); else if (s.id === 'cx-cam') { E.cam = D.v; pinta(0); } else { E.ord = D.v; listaR(modelo()); } return; }
    if ('met' in D) { E.met = D.v; elige(q('#cx-tl'), D.v); var M = modelo(); causas(M); grafica(M, 0); return listaR(M); }
    if ('rein' in D) { FALLA = false; if (DB && q('#cx-g')) return pinta(0); return monta(); }
    if (D.cal) { if (q('#cx-cal') && Q && Q.k === D.cal) return calCierra(); return calAbre(D.cal, b); }
    if (D.mv) { var n = +D.mv, r; if (D.w === 'a') { r = E.per === 'dia' ? sig(E.a, n) : corre(E.per, E.a, E.b, n); if (r) ir(r[0], r[1]); } else { var c = comp(); r = E.per === 'dia' ? sig(c.a, n) : corre(E.per, c.a, c.b, n); if (r) { E.cm = 'fecha'; E.ca = r[0]; pinta(n); } } return; }
    if (D.ru) { var V = orden(); return elegir(V[V.indexOf(E.sel) + +D.ru], +D.ru); }
    if ('con' in D) { if (D.r === E.otra) { E.otra = ''; marca(); return detalle(false, -1); } contraR(D.r); if (cel()) q('.cx-de').scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); return; }
    if (D.r) { elegir(D.r); if (cel() || b.tagName === 'TR') q('.cx-de').scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); return; }
    if ('solo' in D) { E.otra = ''; marca(); return detalle(false, -1); } if (D.ficha) return ficha(D.ficha); if ('cargas' in D) return verCargas(); if ('cierra' in D) return cierra(); if ('tabla' in D) return tabla();
  });
  function sig(f, n) { var L = DB.R.filter(function (x) { return (!E.cam || x.placa === E.cam) && (n > 0 ? x.f > f : x.f < f); }), x = n > 0 ? L[0] : L[L.length - 1]; return x && [x.f, x.f]; }   /* en Día, las flechas saltan de ruta en ruta */
  document.addEventListener('submit', function (e) { if (!e.target.closest('#cx-fi')) return; e.preventDefault(); guarda(e.target); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { calCierra(); cierra(); } var m = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (m && e.target.id === 'cx-g') { e.preventDefault(); if (E.per === 'dia') { var r = sig(E.a, m); if (r) ir(r[0], r[1]); } else { var V = orden(); elegir(V[V.indexOf(E.sel) + m], m); } } });
  /* deslizar el dedo o el puntero por la gráfica pasa de ruta en ruta; abajo, elige contra cuál comparar */
  document.addEventListener('pointerdown', function (e) {
    var g = e.target.closest('#cx-g'); if (!g || e.button || !GX) return; var x0 = e.clientX, y0 = e.clientY, va = false, ult = null, toque = e.pointerType === 'touch';
    function mira(ev) { var a = cual(ev); if (!a || (ult && ult.k === a.k)) return; ult = a; globo(a); if (E.per === 'dia') { if (a.r.f !== E.a) ir(a.r.f, a.r.f); if (a.r.id !== E.sel) elegir(a.r.id); } else if (a.s > 0) { if (a.r.id !== E.sel) elegir(a.r.id); } else if (a.r.id !== E.otra) contraR(a.r.id); }
    function mv(ev) { if (!va && Math.abs(ev.clientX - x0) < 6) return; va = true; g.classList.add('tira'); mira(ev); } function up(ev) { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', no); if (!va && Math.abs(ev.clientY - y0) < 10) mira(ev); g.classList.remove('tira'); if (toque) setTimeout(function () { globo(); }, 1600); } function no() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', no); g.classList.remove('tira'); globo(); }
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', no);
  });
  document.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch' || !GX) return; var g = e.target.closest && e.target.closest('#cx-g'); if (!g) { var t = q('.cx-tip'); if (t && !t.hidden) globo(); return; } globo(cual(e, true)); });
  var rz, W0 = innerWidth; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (!q('#cx') || !DB) return; qa('.cx-seg,#cx-tl').forEach(function (s) { pastilla(s, true); }); navega(true); if (innerWidth !== W0) { W0 = innerWidth; grafica(modelo(), 0); calCierra(true); } }, 120); });

  /* ── la franja de arriba: mismas ocho partes, parejas y con pastilla que se desliza ── */
  function navega(ya) { var s = q('#cx-nav'); if (!s) return; var i = s.querySelector('i'), b = s.querySelector('[aria-pressed=true]'); if (ya) s.classList.remove('mueve'); else s.classList.add('mueve'); i.style.width = b.offsetWidth + 'px'; i.style.height = b.offsetHeight + 'px'; i.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)'; if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - 20; }
  function partes() {
    var K = CA.d.kpi, g = DB && q('#cx-g') && CA.parte === 'fuel' ? modelo().sa.gasto : S((CA.d.combustibleDetalle || {}).recorridos || [], 'costoEstimado'), F = K.combustible, sin = K.cli.planeados - K.cli.atendidos;
    return [['res', 'Resumen', 'De un vistazo'], ['fuel', 'Combustible', g ? '≈ ' + B(g) : F ? F.cargas + ' cargas' : 'Sin cuenta'], ['rec', 'Recogido', caF_(K.rec.periodoKg) + ' kg'], ['cli', 'Clientes', K.cli.atendidos + ' de ' + K.cli.planeados], ['tie', 'Tiempos', caF_(K.tie.kgh || 0, 1) + ' kg/h'], ['gps', 'GPS', caF_(K.gps.km) + ' km'], ['com', 'Conductores', caF_(K.com.puntualidad || 0) + ' % a tiempo'], ['car', 'Carga de trabajo', K.car.alto ? 'Riesgo alto' : K.car.medio ? 'Riesgo medio' : 'Riesgo bajo']];
  }
  var deP = null;
  caFranja_ = function () {
    var a = deP || CA.parte; setTimeout(function () { var s = q('#cx-nav'), p = q('#pantalla-cierre'); if (!s) return; if (CA.parte !== 'fuel') { cierra(); calCierra(); if (deP === 'fuel' && !mismo()) pide(); } p.classList.toggle('en-fuel', CA.parte === 'fuel'); navega(true); if (a !== CA.parte) { qa('button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === CA.parte)); }); requestAnimationFrame(function () { requestAnimationFrame(function () { navega(); }); }); } deP = CA.parte; }, 0);
    return '<nav id="cx-nav" aria-label="Partes del análisis"><i></i>' + partes().map(function (x) { return '<button type="button" data-p="' + x[0] + '" aria-pressed="' + (x[0] === a) + '" onclick="caIr_(\'' + x[0] + '\')"><small>' + x[1] + '</small><b>' + x[2] + '</b></button>'; }).join('') + '</nav>';
  };
  /* las otras siete partes siguen el mismo período: se pide una vez que la persona deja de moverse, y sin salir de aquí */
  var tS = 0, enV = '';
  function rango() { return [E.a, E.b > HOY ? HOY : E.b]; }
  function mismo() { var r = rango(); return CA.d && CA.d.desde === r[0] && CA.d.hasta === r[1]; }
  function titulo() { var s = $('cr-sub'); if (s && CA.parte === 'fuel') s.textContent = 'Combustible · ' + nom(E.a, E.b); }
  function franja() { if (CA.d) partes().forEach(function (x) { cambia(q('#cx-nav [data-p=' + x[0] + '] b'), x[2], 0); }); }
  function sincro() {
    if (E.a > HOY) return; var r = rango(); if (E.per !== 'rango' && tramo(E.per, HOY)[0] === E.a) CR_P = E.per === 'dia' ? 'hoy' : E.per; else { CR_P = 'rango'; CR_D = r[0]; CR_H = r[1]; } try { crPintarCab_(); } catch (e) { } titulo(); franja(); clearTimeout(tS); if (!mismo()) tS = setTimeout(pide, 700);
  }
  function pide() {
    clearTimeout(tS); var r = rango(), n; if (enV === r.join()) return; enV = r.join(); n = CA.solicitud = (CA.solicitud || 0) + 1;
    llama(r[0], r[1], function (x) { if (enV === r.join()) enV = ''; if (n !== CA.solicitud) return; if (!x) { if (CA.parte !== 'fuel') toast('No se pudo traer ese período. Toca de nuevo el período para reintentar.'); return; } CA.d = x; CR = caCR_(); if (CA.parte === 'fuel' && q('#cx')) franja(); else { crPintarCab_(); caPintar_(); caSub_(); } });
  }
  /* al entrar a Combustible se parte del período que tenga la página */
  function entraPag() {
    if (!CA.d || (E.a && mismo())) return; var a = CA.d.desde, b = CA.d.hasta, p = CR_P === 'hoy' ? 'dia' : CR_P === 'rango' ? ['mes', 'semana', 'dia'].filter(function (z) { var t = tramo(z, a); return t[0] === a && (t[1] > HOY ? HOY : t[1]) === b; })[0] || 'rango' : CR_P, t = p === 'rango' ? [a, b] : tramo(p, a);
    if (E.a !== t[0] || E.b !== t[1]) { E.cm = E.cm === 'no' ? 'no' : 'ant'; E.otra = ''; } E.per = p; E.a = t[0]; E.b = t[1];
  }
  window.CombustibleRutas = { render: render, E: E, modelo: modelo };
})();
