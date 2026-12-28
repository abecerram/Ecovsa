/* 3.164 · Recibos, el recorrido. Los recibos salen solos por correo al terminar la jornada (o cada viernes) y aquí se ve
   cada uno como una hoja: recogido, firmado, enviado y en planta. Lee api_recEnvios y guarda con api_recEnviosHacer.
   Usa las piezas de planificar-2.js. El conductor sigue con su lista de siempre. Maqueta aprobada por Álvaro el 26 dic. */
window.Rec3 = (function () {
  'use strict';
  var U = Planificar2.ui, I = U.I, bot = U.bot, sinMov = U.sinMov;
  var IC = function (t) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>'; };
  var K = {
    der: I.der, izq: I.izq, x: I.x, ok: I.ok, ale: I.ojo, bus: I.lupa, pla: I.planta, rel: I.reloj,
    ojo: IC('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'), baja: IC('<path d="M12 4v11m-5-5 5 5 5-5M4 20h16"/>'),
    cor: IC('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m3.500 7.500 8.500 6 8.500-6"/>'), wa: IC('<path d="M20.500 11.700a8.300 8.300 0 0 1-12.300 7.200L3.500 20.500l1.600-4.600a8.300 8.300 0 1 1 15.400-4.200z"/>'), cam: IC('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    fir: IC('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), gr: IC('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>'), pap: IC('<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>')
  };
  var $i = function (x) { return document.getElementById(x); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], ML = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var mas = function (f, d) { return new Date(Date.parse(f + 'T12:00:00Z') + d * 864e5).toISOString().slice(0, 10); }, dow = function (f) { return new Date(f + 'T12:00:00Z').getUTCDay(); }, dif = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); };
  var co = function (f) { return Number(f.slice(8, 10)) + ' ' + MS[Number(f.slice(5, 7)) - 1]; }, la = function (f) { return f === H0 ? 'Hoy' : f === mas(H0, -1) ? 'Ayer' : DS[dow(f)] + ' ' + co(f); };
  var nn = function (c, u, v) { return c + ' ' + (c === 1 ? u : v); }, kg = function (x) { return Number(x || 0).toLocaleString('en-US', { maximumFractionDigits: 1 }); }, pila = function (s) { return String(s || '').split(' ')[0]; }, corto = function (k) { return String(k).replace(/^E?CV-\d{4}-/, ''); }, lim = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, sumk = function (Q) { return Q.reduce(function (s, r) { return s + r.totalKg; }, 0); };
  var TW = null; function anima(ms, fn, fin) { if (TW) cancelAnimationFrame(TW); TW = null; if (sinMov() || ms < 20) { fn(1); if (fin) fin(); return; } var t0 = performance.now(), paso = function (t) { var x = lim((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - x, 3.2); TW = x < 1 ? requestAnimationFrame(paso) : null; fn(e); if (x >= 1 && fin) fin(); }; TW = requestAnimationFrame(paso); }
  function segs() { $$('#rc3 .pn-seg').forEach(function (e) { U.pastilla(e); }); }

  /* ── los datos: siempre del servidor, nunca una copia vieja ── */
  var D = null, L = [], P = {}, R = {}, H0 = '', D1 = '', F0 = '', E = { d1: '', d2: '', pi: 'env', pe: 'atr', gr: 'cli', ab: {}, desde: '', t: 0 };
  function toma(r) {
    var hoy0 = H0; D = r; R = r.cfg; H0 = r.hoy; F0 = r.desde; D1 = H0.slice(0, 8) + '01'; if (D1 < F0) D1 = F0;
    L = r.recibos.sort(function (a, b) { return (a.fecha + a.horaFinal + a.recibo).localeCompare(b.fecha + b.horaFinal + b.recibo); }); P = {};
    /* dos recibos con el mismo número: cada uno conserva su hoja */
    L.forEach(function (x, i) { x.n = x.recibo; if (P[x.recibo]) x.recibo = x.recibo + '·' + i; P[x.recibo] = x; });
    if (!E.d1 || (hoy0 && hoy0 !== H0 && E.d2 === hoy0)) { E.d2 = H0; E.d1 = mas(H0, -9) < D1 ? mas(H0, -29) : D1; }
    if (E.d1 < F0) E.d1 = F0; E.t = Date.now(); PEND.forEach(function (q) { q.F.forEach(function (k) { if (P[k]) P[k]._ya = q.como; }); });
  }
  function PU() { return !!(D && D.puede.enviar); }
  function cta(r) { return D.cuentas[r.cta] || { nombre: r.cliente, regla: 'jor', des: [] }; }
  function destino(r) { return cta(r).des.filter(function (d) { return d.ids.indexOf(r.sede) >= 0; })[0]; }
  function corr(r) { var d = destino(r); return d ? d.para : []; }
  function des(r) { return corr(r).join(', '); }
  function correosDe(Q) { var o = {}; Q.forEach(function (r) { var k = r.cta + '|' + des(r) + (E.gr === 'cli' ? '' : '|' + r.fecha); o[k] = (o[k] || 0) + 1; }); return Object.keys(o).reduce(function (s, k) { return s + Math.ceil(o[k] / 15); }, 0); }

  /* ── el envío solo: cuándo sale y qué lo detiene ── */
  var RN = [['jor', 'Al terminar la jornada'], ['sem', 'Cada semana'], ['no', 'A mano']];
  var MO = { correo: 'Sin correo en su ficha', correoMal: 'Su correo está mal escrito', interno: 'El correo es de ECOVSA', aviso: 'Tiene un aviso de error', firma: 'Quedó sin firma', cero: 'Está en 0 kg', repetido: 'Su número está repetido', cliente: 'Su cliente no está en el sistema' };
  function regla(r) { return cta(r).regla; }
  function motivo(r) { return MO[r.mo] || (r.err ? r.err : ''); }
  function st(r) { return r.enviado || r.va || r._ya ? 'env' : regla(r) === 'no' && !r.mo ? 'man' : r.mo || r.err ? 'det' : R.on && r.fecha >= R.desde ? 'pro' : 'atr'; }
  function sale(r) { return regla(r) === 'sem' ? 'el viernes' : 'al terminar la jornada'; }
  function GRP() { return { env: 'Enviados', atr: R.on ? 'Atrasados' : 'Sin enviar', det: 'Detenidos', pro: 'Salen solos', man: 'A mano' }; }
  function NOM(s) { return { env: 'Enviado', det: 'Detenido', pro: 'Sale solo', atr: 'Sin enviar', man: 'A mano' }[s]; }
  /* cada envío, dicho en claro: cuándo, por dónde, a quién y quién lo mandó */
  function h12(h) { var p = String(h || '').split(':'), a = Number(p[0]); return h ? (a % 12 || 12) + ':' + p[1] + (a < 12 ? ' a. m.' : ' p. m.') : ''; }
  function envD(r) {
    if (r._ya || r.va) return { f: H0, h: '', en: 1, k: r._ya === 'papel' ? 'papel' : 'correo', a: r._ya === 'papel' ? '' : des(r), q: '' };
    var t = String(r.enviado || ''), m = /(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?/.exec(t) || [], A = [], w = /whatsapp → ([\d+-]+)/i.exec(t), q = t.split(' · ').pop();
    (t.match(/[^\s,;<>]+@[^\s,;<>]+/g) || []).forEach(function (x) { if (A.indexOf(x) < 0) A.push(x); });
    return { f: m[1] || r.fecha, h: m[2] || '', en: 0, k: A.length ? w ? 'ambos' : 'correo' : /whatsapp/i.test(t) ? 'wa' : /papel|manual/i.test(t) ? 'papel' : 'otro', a: A.join(', '), w: w ? w[1] : '', q: /Envío automático/.test(t) ? 'auto' : q && !/@|\d/.test(q) ? pila(q) : '' };
  }
  function envios(Q) {
    var m = {}, o = []; Q.forEach(function (r) { var e = envD(r), k = [e.f, r.cta, e.k, e.a, e.w, e.q, e.en].join('|'), g = m[k]; if (!g) o.push(g = m[k] = { k: k, e: e, h: '', t: cta(r).nombre, L: [], C: {} }); g.L.push(r); if (e.h > g.h) g.h = e.h; if (r.pv) g.C[r.pv] = 1; });
    return o.sort(function (a, b) { return (b.e.f + b.e.en + b.h).localeCompare(a.e.f + a.e.en + a.h) || a.t.localeCompare(b.t); });
  }
  function de(Q, s) { return Q.filter(function (r) { return st(r) === s; }); }
  /* lo que sale al cerrar cada jornada de hoy: un correo por cliente, con todas sus sedes */
  function jornadas() {
    var o = D.jornadas.map(function (j) { return { id: j.id, n: j.n, fin: j.fin, L: [], C: {}, det: 0, ya: 0, yc: {} }; });
    L.forEach(function (r) {
      if (r.fecha !== H0) return; var g = o.filter(function (j) { return j.id && j.id === r.jor; })[0]; if (!g && !r.jor) g = o.filter(function (j) { return j.n === r.responsable; })[0]; if (!g) return;
      var s = st(r), k = r.cta + '|' + des(r); if (s === 'det') g.det++; else if (s === 'env' && (r.va || /Envío automático/.test(r.enviado))) { g.ya++; g.yc[k] = 1; } else if (s === 'pro' && regla(r) === 'jor') { g.L.push(r); (g.C[k] = g.C[k] || []).push(r); }
    }); return o;
  }
  function porSalir() { return R.on ? jornadas().reduce(function (s, g) { return s + Object.keys(g.C).length; }, 0) : 0; }
  var V = { g: 'jor', ab: '' };
  function reglas(k) {
    var v = $i('r3-re'); if (k && D.cuentas[k]) { V.g = D.cuentas[k].regla; V.ab = k; }
    if (!v) { v = document.createElement('div'); v.id = 'r3-re'; v.className = 'pn'; v.addEventListener('pointerdown', function (e) { if (e.target === v) cierraR(); }); document.body.appendChild(v); }
    var chk = function (q, t) { return '<button type="button" class="sw" role="switch" aria-checked="' + !!R[q] + '" onclick="Rec3.pon(\'' + q + '\')"><span>' + t + '</span><i></i></button>'; }, y = v.firstChild ? v.firstChild.scrollTop : 0, C = Object.keys(D.cuentas);
    v.innerHTML = '<div class="hoj" role="dialog" aria-modal="true" aria-label="Envío automático"><header><div><h2>Envío automático</h2><p>Al terminar la jornada, los recibos salen todos juntos a los correos de cada cliente.</p></div>' + bot('pn-ic', 'Rec3.cierraR()', K.x, ' aria-label="Cerrar"') + '</header>' + chk('on', '<b>' + (R.on ? 'Encendido' : 'Apagado') + '</b>') + (R.correo ? '' : '<p class="ex wa">El correo está apagado en Configuración, así que nada puede salir.</p>') + '<h3>La jornada de hoy</h3><div id="r3-jo"></div><h3>Quién lo recibe y a qué correos</h3>' + U.seg('r3-cu', RN.map(function (x) { return [x[0], x[1] + ' <em>' + C.filter(function (q) { return D.cuentas[q].regla === x[0]; }).length + '</em>']; }), V.g, 'Rec3.verG', 'Cuándo le llega') + '<div id="r3-li"></div><h3>Se detiene y te espera si</h3>' + chk('firma', 'Quedó sin firma') + chk('aviso', 'El conductor avisó un error') + chk('cero', 'Está en 0 kg') + '<p class="ex">También se detiene si falta el correo del cliente, si ese correo es de ECOVSA o si el número del recibo está repetido.</p></div>';
    jo(); lis(); v.firstChild.scrollTop = y; requestAnimationFrame(function () { U.pastilla($i('r3-cu')); v.classList.add('si'); if (k) { var x = $i('r3-li').querySelector('.ab'); if (x) x.scrollIntoView({ block: 'center' }); } });
  }
  function jo() {
    var J = jornadas(); $i('r3-jo').innerHTML = !R.on ? '<p class="ex">Apagado: nada sale solo, los recibos se quedan esperando. Al encenderlo salen solos los de hoy en adelante; los de antes quedan en «Atrasados».</p>' : (J.length ? J.map(function (g) {
      var c = Object.keys(g.C).length, z = !!g.fin, yc = Object.keys(g.yc).length;
      return '<div class="jo' + (z ? ' ce' : '') + '"><div class="t"><i>' + (z ? K.ok : K.cam) + '</i><div><b>' + esc(pila(g.n)) + (z ? ' cerró su jornada' : ' está en ruta') + '</b><small>' + (z ? (g.L.length ? nn(g.L.length, 'recibo por salir', 'recibos por salir') : g.ya ? nn(g.ya, 'recibo enviado', 'recibos enviados') + ' en ' + nn(yc, 'correo', 'correos') : 'No había nada por enviar') : g.L.length ? 'Al cerrar salen ' + nn(g.L.length, 'recibo', 'recibos') + ' en ' + nn(c, 'correo', 'correos') : 'Nada por salir al cerrar') + (g.det ? ' · <b class="wa">' + nn(g.det, 'detenido', 'detenidos') + '</b>' : '') + '</small></div></div>' + (!c ? '' : '<ul>' + Object.keys(g.C).map(function (k) { var Q = g.C[k], n = corr(Q[0]).length; return '<li><i>' + K.ok + '</i><span>' + esc(cta(Q[0]).nombre) + '</span><small>' + nn(Q.length, 'recibo', 'recibos') + (n > 1 ? ' a ' + n + ' direcciones' : '') + '</small></li>'; }).join('') + '</ul>') + '</div>';
    }).join('') : '<p class="ex">Hoy todavía no ha salido nadie a ruta.</p>') + '<p class="ex">Sale cuando el conductor cierra su jornada en la tableta. Si se le olvida, sale a las 8:00 p. m.</p>';
  }
  function lis() {
    var C = D.cuentas, hay = function (k) { return C[k].des.every(function (d) { return d.para.length && !d.mo; }); };
    var G = Object.keys(C).filter(function (k) { return C[k].regla === V.g; }).sort(function (a, b) { return hay(a) - hay(b) || C[a].nombre.localeCompare(C[b].nombre); });
    $i('r3-li').innerHTML = G.length ? G.map(function (k) {
      var c = C[k], ab = V.ab === k, T = []; c.des.forEach(function (d) { d.para.forEach(function (x) { if (T.indexOf(x) < 0) T.push(x); }); }); var mal = c.des.filter(function (d) { return d.mo; })[0];
      return '<div class="cl' + (ab ? ' ab' : '') + '" data-k="' + esc(k) + '"><button type="button" class="ct" aria-expanded="' + ab + '" onclick="Rec3.abreC(this.parentNode.dataset.k)"><span><b>' + esc(c.nombre) + '</b><small class="' + (mal ? 'wa' : '') + '">' + (mal ? { correo: 'Falta el correo', correoMal: 'El correo está mal escrito', interno: 'El correo es de ECOVSA' }[mal.mo] + (c.des.length > 1 ? ' en ' + nn(mal.sedes.length, 'sede', 'sedes') : '') : esc(T[0]) + (T.length > 1 ? ' y ' + (T.length - 1) + ' más' : '')) + '</small></span>' + K.der + '</button>' +
        (ab ? '<div class="de2">' + c.des.map(function (d, j) { return (c.des.length > 1 ? '<h4>' + esc(d.sedes.slice(0, 3).join(', ')) + (d.sedes.length > 3 ? ' y ' + (d.sedes.length - 3) + ' más' : '') + '</h4>' : '') + d.para.map(function (x, i) { return '<p><span>' + esc(x) + '</span>' + (PU() ? bot('', 'Rec3.quitaM(this,' + j + ',' + i + ')', K.x, ' aria-label="Quitar ' + esc(x) + '"') : '') + '</p>'; }).join('') + (PU() ? '<form onsubmit="event.preventDefault();Rec3.ponM(this,' + j + ',this.m.value)"><input name="m" type="email" autocomplete="off" placeholder="' + (d.para.length ? 'Agregar otro correo' : 'Escribe su correo') + '" aria-label="Correo para agregar"><button type="submit" class="pn-b chico">Agregar</button></form>' : ''); }).join('') + (PU() ? '<div class="mv">' + RN.filter(function (x) { return x[0] !== V.g; }).map(function (x) { return bot('pn-lk', "Rec3.mueveC(this,'" + x[0] + "')", 'Pasar a «' + x[1] + '»'); }).join('') + '</div>' : '') + '</div>' : '') + '</div>';
    }).join('') : '<p class="ex">Ningún cliente aquí.</p>';
  }
  function cierraR() { var v = $i('r3-re'); if (v) { v.classList.remove('si'); setTimeout(function () { v.remove(); }, sinMov() ? 0 : 260); } }
  function cambio(accion, d, dice) { /* un ajuste: se ve al instante y, si el servidor no lo acepta, vuelve */
    FILA = FILA.then(function () { return PUENTE.guardar('api_recEnviosHacer', PIN, accion, d); }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'el servidor no lo aceptó'); if (dice) avisa(dice); return trae(); }).catch(function (e) { avisa('No se guardó: ' + noSale(e), 0, 1); return trae(); });
  }
  function repinta() { pinta(); if ($i('r3-re')) reglas(); }
  function pon(k) { if (!PU()) return avisa('Solo Logística o el administrador puede cambiarlo', 0, 1); if (k === 'on' && !R.on && !D.puede.encender) return avisa('Solo el administrador puede encenderlo', 0, 1); var v = !R[k]; R[k] = v; if (k === 'on' && v) R.desde = H0; repinta(); cambio('cfg', { k: k, v: v }, k === 'on' ? (v ? 'Encendido: desde hoy salen solos' : 'Apagado: nada sale solo') : ''); }
  function ctaDe(el) { return el.closest('.cl').dataset.k; }
  function lista(k, j, para) { var c = D.cuentas[k], d = c.des[j], ids = d.ids.slice(); d.para = para; d.mo = para.length ? para.every(function (x) { return /@ecovsa(app)?\.com$/i.test(x); }) ? 'interno' : '' : 'correo'; L.forEach(function (r) { if (r.cta === k && ids.indexOf(r.sede) >= 0 && /^(|correo|correoMal|interno)$/.test(r.mo)) r.mo = d.mo; }); repinta(); cambio('correos', { ids: ids, para: para, nombre: c.nombre }, 'Correos guardados'); }
  function quitaM(el, j, i) { var k = ctaDe(el), p = D.cuentas[k].des[j].para.slice(); p.splice(i, 1); lista(k, j, p); }
  function ponM(el, j, m) { var k = ctaDe(el), p = D.cuentas[k].des[j].para.slice(); m = m.trim(); if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(m)) return avisa('Revisa el correo', 0, 1); if (p.length >= 10) return avisa('Son diez correos como máximo', 0, 1); if (p.some(function (x) { return x.toLowerCase() === m.toLowerCase(); })) return avisa('Ese correo ya está', 0, 1); p.push(m); lista(k, j, p); }
  function mueveC(el, g) { var k = ctaDe(el), c = D.cuentas[k], ids = []; c.des.forEach(function (d) { ids = ids.concat(d.ids); }); c.regla = g; V.ab = ''; repinta(); cambio('regla', { ids: ids, regla: g, nombre: c.nombre }, c.nombre + ' pasó a «' + RN.filter(function (x) { return x[0] === g; })[0][1] + '»'); }

  /* ── enviar: espera 8 segundos por si fue sin querer; luego lo arma y lo manda el servidor ── */
  var PEND = [], FILA = Promise.resolve(), POLL = null;
  function noSale(e) { var m = String((e && e.message) || e || ''); return /fetch|network|conexi|señal|abort|tiempo/i.test(m) || !m ? 'sin conexión' : m; }
  function quitaT() { $$('.r3-to').forEach(function (t) { t.remove(); }); }
  function avisa(t, des, mal) { quitaT(); var e = document.createElement('div'); e.className = 'r3-to pn'; e.setAttribute('role', 'status'); e.innerHTML = '<span>' + (mal ? '' : K.ok) + esc(t) + '</span>' + (des ? bot('', 'Rec3.deshace()', 'Deshacer') : ''); document.body.appendChild(e); clearTimeout(E.to); E.to = setTimeout(quitaT, mal ? 9000 : des ? 7600 : 3600); }
  function encola(F, como, dice, igual) {
    suelta(); var q = { F: F.map(function (r) { return r.recibo; }), N: F.map(function (r) { return r.n; }), K: F.map(function (r) { return r.n + '|' + r.fecha; }), como: como, porDia: E.gr === 'dia', igual: !!igual }; F.forEach(function (r) { r._ya = como; });
    q.t = setTimeout(suelta, 8000); PEND.push(q); avisa(dice, 1);
  }
  function suelta() { /* se acabó el tiempo de deshacer: ahora sí */
    PEND.filter(function (q) { return !q.va; }).forEach(function (q) {
      q.va = 1; clearTimeout(q.t);
      var acaba = function () { PEND = PEND.filter(function (x) { return x !== q; }); return trae(); };
      FILA = FILA.then(function () {
        if (q.como === 'papel') return PUENTE.guardar('api_recEnviosHacer', PIN, 'papel', { recibos: q.K }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'el servidor no lo aceptó'); });
        return PUENTE.guardar('api_recEnviosHacer', PIN, 'enviar', { folios: q.N, porDia: q.porDia, igual: q.igual }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'el servidor no lo aceptó'); if (r.fuera && r.fuera.length) avisa(nn(r.fuera.length, 'recibo se detuvo', 'recibos se detuvieron') + '. Quedó en «Detenidos»', 0, 1); });
      }).then(acaba).catch(function (e) { avisa((q.como === 'papel' ? 'No se anotó: ' : 'No se envió: ') + noSale(e), 0, 1); return acaba(); });
    });
  }
  function deshace() { var q = PEND.filter(function (x) { return !x.va; }).pop(); quitaT(); if (!q) return; clearTimeout(q.t); PEND = PEND.filter(function (x) { return x !== q; }); q.F.forEach(function (k) { if (P[k]) delete P[k]._ya; }); tira(); tablero(1); pilaB(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) suelta(); }); addEventListener('pagehide', suelta);
  function envTx(r) {
    if (r._ya) return r._ya === 'papel' ? 'En papel' : 'Saliendo por correo'; if (r.va) return 'Saliendo por correo'; var t = String(r.enviado || ''); if (!t) return '';
    var c = /papel|manual/i.test(t) ? 'En papel' : /whatsapp/i.test(t) ? (/correo/i.test(t) ? 'Correo y WhatsApp' : 'Por WhatsApp') : 'Por correo', f = /\d{4}-\d\d-\d\d/.exec(t), q = t.split(' · ').pop();
    if (f && f[0] === H0 && envD(r).h) return (innerWidth < 700 ? 'Hoy, ' : c + ' hoy, ') + h12(envD(r).h); return c + (f ? ' el ' + co(f[0]) : '') + (/Envío automático/.test(t) ? ', solo' : q && !/@|\d{4}-/.test(q) ? ', ' + pila(q) : '');
  }
  function ver(k) { var r = P[k]; if (r && r.n !== k || /·\d+$/.test(k)) avisa('Este número está repetido: Logística debe corregirlo', 0, 1); verReciboEnPantalla(r ? r.n : k); }
  function resumen(Q) { var a = de(Q, 'atr').length, d = de(Q, 'det').length, p = de(Q, 'pro'), m = de(Q, 'man').length, o = []; if (p.length) { var w = p.filter(function (r) { return regla(r) === 'sem'; }).length, x = p.length - w; if (x) o.push(nn(x, 'sale', 'salen') + ' al terminar la jornada'); if (w) o.push(nn(w, 'sale', 'salen') + ' el viernes'); } if (a) o.push('<b>' + (R.on ? nn(a, 'atrasado', 'atrasados') : a + ' sin enviar') + '</b>'); if (d) o.push('<b>' + nn(d, 'detenido', 'detenidos') + '</b>'); if (m && !o.length) o.push(m + ' a mano'); return nn(Q.length, 'recibo', 'recibos') + (!Q.length ? '' : o.length ? ' · ' + o.join(' · ') : ' · todos enviados'); }
  function cab(res) { return '<div class="cab"><div><h1>Recibos</h1><p id="r3-rs">' + res + '</p></div><div class="de">' + (PU() ? bot('pn-b au' + (R.on ? ' on' : ''), 'Rec3.reglas()', '<i></i><span>Envío automático' + (porSalir() ? '<em>' + nn(porSalir(), 'correo', 'correos') + '</em>' : '') + '</span>') : '') + '<div class="bu">' + K.bus + '<input id="r3-q" type="search" placeholder="N.º o cliente" aria-label="Buscar un recibo" autocomplete="off" oninput="Rec3.busca(this.value)"><div id="r3-qr" hidden></div></div>' + (esSupervisor() ? '<div class="exw">' + bot('pn-b exp', 'Rec3.exp()', K.baja + '<span>Exportar</span>', ' aria-label="Exportar u otras fechas" aria-expanded="false"') + '<div id="r3-ex" hidden></div></div>' : '') + '</div></div>'; }
  var pla = function (s) { return String(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function fila(r, s) { return bot('', 'Rec3.ver(this.dataset.r)', '<b>' + esc(r.cliente) + '</b><small>' + esc(corto(r.n || r.recibo)) + ' · ' + (r.fecha ? la(r.fecha) + (r.fecha.slice(0, 4) !== H0.slice(0, 4) ? ' ' + r.fecha.slice(0, 4) : '') : 'sin fecha') + ' · ' + (r.visita ? 'visita sin desecho' : kg(r.totalKg) + ' kg') + '</small><em class="s-' + s + '">' + NOM(s) + '</em>', ' data-r="' + esc(r.recibo) + '"'); }
  function busca(q0) {
    var c = $i('r3-qr'), q = pla(q0.trim()); clearTimeout(E.bt); E.bn = (E.bn || 0) + 1; var n = E.bn; if (!q) { c.hidden = true; return; }
    var F = L.filter(function (r) { return pla(r.recibo).indexOf(q) >= 0 || pla(r.cliente).indexOf(q) >= 0; }).reverse(), pone = function (V, pie) { c.innerHTML = (V.length ? '<p>' + nn(F.length + V.length - Math.min(F.length, 30), 'recibo', 'recibos') + '</p>' + V.join('') : '<p>' + (pie ? 'Buscando…' : 'Ningún recibo coincide.') + '</p>') + (pie && V.length ? '<p class="mas">Buscando más atrás…</p>' : ''); };
    var X = F.slice(0, 30).map(function (r) { return fila(r, st(r)); }); c.hidden = false; pone(X, q.length > 2); if (q.length < 3) return;
    /* lo de antes de estas semanas también se busca */
    E.bt = setTimeout(function () { PUENTE.llamar('api_buscarRecibos', PIN, { q: q0.trim(), hasta: mas(F0, -1), limite: 40 }).then(function (r) { if (n !== E.bn) return; pone(X.concat(((r && r.recibos) || []).map(function (y) { return fila(y, y.enviado ? 'env' : 'atr'); })), 0); }).catch(function () { if (n === E.bn) pone(X, 0); }); }, 350);
  }
  document.addEventListener('pointerdown', function (e) { var c = $i('r3-qr'); if (c && !c.hidden && !e.target.closest('.bu')) c.hidden = true; var x = $i('r3-ex'); if (x && !x.hidden && !e.target.closest('.exw')) exp(1); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if ($i('r3-re')) cierraR(); else if ($i('r3-ex') && !$i('r3-ex').hidden) exp(1); });
  function exp(cie) { var c = $i('r3-ex'); if (!c) return; c.hidden = cie === 1 || !c.hidden; c.previousElementSibling.setAttribute('aria-expanded', String(!c.hidden)); if (!c.hidden) c.innerHTML = '<label><span>Desde</span><input type="date" id="r3-x1" value="' + E.d1 + '" max="' + H0 + '"></label><label><span>Hasta</span><input type="date" id="r3-x2" value="' + E.d2 + '" max="' + H0 + '"></label>' + bot('pn-b pri', 'Rec3.baja()', K.baja + 'Descargar para Excel') + bot('pn-b', 'Rec3.fechas()', 'Ver esos días aquí'); }
  function dos() { var a = $i('r3-x1').value, b = $i('r3-x2').value; if (!a || !b) { avisa('Elige las dos fechas', 0, 1); return null; } if (b > H0) b = H0; return a <= b ? [a, b] : [b, a]; }
  function fechas() { var x = dos(); if (!x) return; exp(1); var va = function () { B.ant = null; E.d1 = x[0]; E.d2 = x[1]; pinta(); }; if (x[0] >= F0) return va(); E.desde = mas(x[0], -((dow(x[0]) + 6) % 7)); avisa('Trayendo esos días'); trae().then(function (ok) { if (ok) { quitaT(); va(); } }); }
  function baja() {
    var x = dos(); if (!x) return; exp(1); var hace = function (F) {
      if (!F.length) return avisa('No hay recibos en esos días', 0, 1); var q = function (v) { v = String(v == null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      var csv = 'Recibo,Fecha,Hora,Cliente,Kg,Conductor,Firmó,Pide PDF,Enviado,Acta\n' + F.map(function (r) { return [r.n || r.recibo, r.fecha, r.horaInicio, r.cliente, r.totalKg, r.responsable, r.firmado ? (r.firmante || 'sí') : 'sin firma', r.pide || 'no', r.enviado, r.acta].map(q).join(','); }).join('\n');
      var u = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'recibos_' + x.join('_') + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); avisa(nn(F.length, 'recibo descargado', 'recibos descargados'));
    };
    if (x[0] >= F0) return hace(L.filter(function (r) { return r.fecha >= x[0] && r.fecha <= x[1]; }).reverse());
    PUENTE.llamar('api_recEnvios', PIN, { desde: x[0] }).then(function (r) { if (!r || !r.ok) throw new Error(r && r.error); hace(r.recibos.filter(function (y) { return y.fecha >= x[0] && y.fecha <= x[1]; }).sort(function (a, b) { return (b.fecha + b.horaFinal).localeCompare(a.fecha + a.horaFinal); })); }).catch(function (e) { avisa('No se pudo descargar: ' + noSale(e), 0, 1); });
  }

  /* ═════════ B · el recorrido ═════════ */
  var B = { v: null }, EST = [['rec', 'Recogidos', K.cam], ['fir', 'Firmados', K.fir], ['env', 'Enviados', K.cor], ['act', 'En planta', K.pla]];
  function enB() { return L.filter(function (r) { return r.fecha >= E.d1 && r.fecha <= E.d2; }); }
  function falta(r, k) { return k === 'rec' ? !!r.avisoError : k === 'fir' ? !r.firmado : k === 'env' ? st(r) !== 'env' : !r.acta; }
  function cuentaB() { var Q = enB(), o = { n: Q.length }; EST.forEach(function (e) { o[e[0]] = Q.filter(function (r) { return falta(r, e[0]); }).length; }); return o; }
  function pintaB() {
    $i('rc3').innerHTML = cab('') +
      '<section class="b-tu pn-tj">' + U.seg('b-es', EST.map(function (e) { return [e[0], '<span class="ani"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="a" cx="20" cy="20" r="17"/><circle class="b" cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="0 100"/></svg>' + e[2] + '</span><span class="tx"><b>' + e[1] + '</b><small></small></span>']; }), E.pi, 'Rec3.pila', 'Etapa') +
      '<div class="b-cb"><div><h2 id="b-fr"></h2><p class="le" id="b-le"></p></div>' + bot('pn-b chico', 'Rec3.volver()', K.izq + '<span></span>', ' id="b-vo" hidden') + '</div>' +
      '<div class="b-bo" id="b-bo"><div class="ban"></div><div class="hbs"></div><div class="dl"></div><div class="eti" role="status"></div></div>' +
      '<div class="b-na">' + U.seg('b-pe', [['hoy', 'Hoy'], ['sem', 'Semana'], ['mes', 'Mes'], ['tod', dif(F0, H0) > 77 ? 'Todo' : '10 semanas']], '', 'Rec3.rapido', 'Periodo') + '<b id="b-ra"></b><div class="ti" id="b-ti"></div></div></section><section class="b-pi" id="b-pi"></section>';
    B.v = null; tira(); segs(); tablero(); pilaB(); armaB(); armaBo(); marcaPer();
  }
  function DIAS() { var o = []; for (var f = F0; f <= H0; f = mas(f, 1)) o.push(f); return o; }
  function tira() { var D = DIAS(), T = {}; L.forEach(function (r) { var t = T[r.fecha] = T[r.fecha] || [0, 0]; t[0]++; if (st(r) === 'env') t[1]++; }); var mx = Math.max.apply(0, D.map(function (f) { return (T[f] || [0])[0]; }).concat(1)); $i('b-ti').innerHTML = '<div class="ba">' + D.map(function (f) { var t = T[f] || [0, 0]; return '<i title="' + la(f) + ': ' + nn(t[0], 'recibo', 'recibos') + ', ' + t[1] + ' enviados"><u style="height:' + t[0] / mx * 100 + '%"><s style="height:' + (t[0] ? t[1] / t[0] * 100 : 0) + '%"></s></u></i>'; }).join('') + '</div><div class="me">' + D.map(function (f, i) { return (f.slice(8) === '01' || !i && !D.slice(1, Math.ceil(D.length * .13)).some(function (x) { return x.slice(8) === '01'; })) ? '<span style="left:' + i / D.length * 100 + '%">' + ML[+f.slice(5, 7) - 1] + '</span>' : ''; }).join('') + '</div><div class="vn" id="b-vn"><span class="a" data-m="1" tabindex="0" role="slider" aria-label="Desde"></span><span class="b" data-m="2" tabindex="0" role="slider" aria-label="Hasta"></span></div>'; vent(); }
  function vent() { var n = DIAS().length, a = dif(F0, E.d1), b = dif(F0, E.d2) + 1, v = $i('b-vn'); v.style.left = a / n * 100 + '%'; v.style.width = (b - a) / n * 100 + '%'; $i('b-ra').textContent = E.d1 === E.d2 ? la(E.d1) : co(E.d1) + ' a ' + (E.d2 === H0 ? 'hoy' : co(E.d2)); $$('#b-ti .ba i').forEach(function (e, i) { e.classList.toggle('fu', i < a || i >= b); }); }
  function marcaPer() { var p = E.d2 !== H0 ? '' : E.d1 === H0 ? 'hoy' : E.d1 === mas(H0, -6) ? 'sem' : E.d1 === D1 ? 'mes' : E.d1 === F0 ? 'tod' : ''; var s = $i('b-pe'); U.pastilla(s, p); s.classList.toggle('nin', !p); }
  /* cada recibo es una hoja: abajo las que ya cumplieron la etapa, arriba las que faltan */
  function cl(r, k) { if (k === 'rec') return r.avisoError ? 'ma' : 'ok'; if (k === 'fir') return r.firmado ? 'ok' : 'ma'; if (k === 'act') return r.acta || r.visita ? 'ok' : 'pr'; return { env: 'ok', pro: 'pr', atr: 'at', det: 'ma', man: 'gr' }[st(r)]; }
  var RG = { ok: 0, gr: 1, pr: 2, at: 3, ma: 4 }, LE = { rec: { ok: 'Recogido', ma: 'Con aviso de error' }, fir: { ok: 'Firmado', ma: 'Sin firma' }, env: { ok: 'Enviado', pr: 'Sale solo', at: 'Sin enviar', ma: 'Detenido', gr: 'A mano' }, act: { ok: 'Entregado a planta', pr: 'Espera el viaje' } };
  function frase(Q) {
    var k = E.pi, F = Q.filter(function (r) { return falta(r, k); }), n = F.length; if (!Q.length) return 'No hubo recolecciones en esos días.';
    if (k === 'rec') return kg(sumk(Q)) + ' kg en ' + nn(Q.length, 'visita', 'visitas') + (n ? ', ' + n + ' con aviso de error' : '') + '.';
    if (k === 'fir') return n ? (n === 1 ? 'Uno quedó sin firma.' : n + ' quedaron sin firma.') : 'Todos tienen la firma del cliente.';
    if (k === 'act') return n ? nn(n, 'espera', 'esperan') + ' el viaje a planta, ' + kg(sumk(F)) + ' kg.' : 'Todo llegó a la planta.';
    if (!n) return 'Todos están enviados.'; if (F.every(function (r) { return st(r) === 'pro'; })) return n === 1 ? 'El que falta sale solo.' : 'Los ' + n + ' que faltan salen solos.';
    var u = Q.reduce(function (m, r) { return st(r) === 'env' && r.fecha > m ? r.fecha : m; }, ''), D = {}; Q.forEach(function (r) { if (r.fecha > u) D[r.fecha] = 1; }); D = Object.keys(D).sort();
    if (!u) return n === 1 ? 'Falta uno por enviar.' : 'Ninguno se ha enviado.'; return D.length > 2 ? 'Desde el ' + la(D[0]).toLowerCase() + ' no ha salido ninguno.' : 'Faltan ' + n + ' de ' + Q.length + ' por enviar.';
  }
  function etapas(c) { var a = B.v || { n: 0, rec: 0, fir: 0, env: 0, act: 0 }, d = {}; Object.keys(c).forEach(function (k) { d[k] = a[k]; }); anima(700, function (t) { var v = {}; Object.keys(c).forEach(function (k) { v[k] = d[k] + (c[k] - d[k]) * t; }); B.v = v; EST.forEach(function (e) { var b = $i('b-es') && $i('b-es').querySelector('[data-v="' + e[0] + '"]'); if (!b) return; var h = v.n - v[e[0]]; b.querySelector('.ani .b').setAttribute('stroke-dasharray', (v.n ? Math.max(h / v.n * 100, .01) : 0).toFixed(1) + ' 100'); b.querySelector('small').textContent = e[0] === 'rec' ? nn(Math.round(v.n), 'recibo', 'recibos') : Math.round(h) + ' de ' + Math.round(v.n); }); }); EST.forEach(function (e) { var b = $i('b-es').querySelector('[data-v="' + e[0] + '"]'); b.classList.toggle('com', !c[e[0]] && !!c.n); }); }
  function tablero(ola) {
    var bo = $i('b-bo'); if (!bo) return; var Q = enB(), k = E.pi, w = bo.clientWidth, cel = innerWidth < 700, H = cel ? 156 : 172, D = [], C = {}; if (!w) return;
    Q.forEach(function (r) { if (!C[r.fecha]) { C[r.fecha] = []; D.push(r.fecha); } C[r.fecha].push(r); }); var n = D.length || 1, cw = w / n, g = cw > 60 ? 12 : cw > 30 ? 8 : cw > 14 ? 4 : 2, q = n === 1 ? Math.max(1, Math.min(Q.length, Math.floor((w - g) / (cel ? 150 : 200)))) : cw >= 170 ? Math.max(1, Math.floor((cw - g) / 100)) : 1, mx = 1;
    if (cel && n > 1 && n < 7) H = 198;
    D.forEach(function (f) { mx = Math.max(mx, Math.ceil(C[f].length / q)); }); var v = n === 1 ? 6 : H / mx > 9 ? 3 : 2, th = lim(Math.floor(H / mx) - v, n === 1 ? 74 : 3, n === 1 ? 92 : 46), tw = (cw - g - (q - 1) * (n === 1 ? 6 : 5)) / q, lv = n === 1 ? 3 : th >= 17 && tw >= 60 ? 2 : 0; if (n === 1) H = mx * (th + v); B.D = D; B.cw = cw; B.lv = lv; B.C = C;
    var G = {}; D.forEach(function (f, i) { C[f].slice().sort(function (a, b) { return RG[cl(a, k)] - RG[cl(b, k)] || a.horaFinal.localeCompare(b.horaFinal); }).forEach(function (r, j) { G[r.recibo] = [i * cw + g / 2 + (j % q) * (tw + (n === 1 ? 6 : 5)), H - (Math.floor(j / q) + 1) * (th + v), i, j]; }); });
    var nue = !bo.querySelector('.hb'), hs = nue ? '' : null; if (nue) { L.forEach(function (r) { if (1) hs += '<div class="hb" data-r="' + esc(r.recibo) + '"><b></b><small></small></div>'; }); bo.querySelector('.hbs').innerHTML = hs; }
    bo.style.height = H + (cw >= 30 && cw < 78 ? 40 : 26) + 'px'; bo.style.setProperty('--H', H - 1 + 'px'); bo.dataset.lv = lv; var prim = nue && !B.vis; if (nue && B.vis) $$('.hb', bo).forEach(function (h) { var a = B.vis[h.dataset.r]; if (a) { h.style.cssText = a[0]; h.className = a[1]; } });
    if (prim) $$('.hb', bo).forEach(function (h) { var p = G[h.dataset.r]; h.style.cssText = 'transition:none;opacity:0;width:' + tw + 'px;height:' + th + 'px;transform:translate(' + (p ? p[0] : 0) + 'px,-26px)'; }); if (nue) void bo.offsetWidth; B.vis = {};
    $$('.hb', bo).forEach(function (h) {
      var r = P[h.dataset.r], p = G[r.recibo], c = cl(r, k), an = h.dataset.c; if (p) { h.style.cssText = 'width:' + tw.toFixed(1) + 'px;height:' + th + 'px;transform:translate(' + p[0].toFixed(1) + 'px,' + p[1] + 'px);--d:' + (ola || prim ? p[2] * Math.min(26, 520 / n) + p[3] * 9 : 0).toFixed(0) + 'ms' + (prim ? ';--e:' + (p[2] * Math.min(26, 520 / n) + p[3] * 12).toFixed(0) + 'ms' : ''); }
      else h.style.cssText = 'opacity:0;pointer-events:none;width:' + tw.toFixed(1) + 'px;height:' + th + 'px;transform:translate(' + (r.fecha < E.d1 ? -tw - 30 : w + 30) + 'px,' + (H - th) + 'px)';
      h.className = 'hb ' + c + (an && an !== c && p && !sinMov() ? ' cam' : ''); h.dataset.c = c; if (p && lv) { h.children[0].textContent = lv === 3 ? r.cliente : r.cliente.replace(cel ? /^(Centro Médico |Laboratorio |Policlínica |Hospital |Clínica |Veterinaria |Farmacia )/i : /^$/, ''); h.children[1].innerHTML = lv === 3 ? (r.visita ? 'sin desecho · ' : kg(r.totalKg) + ' kg · ') + (r.firmado ? (r.firmante ? 'firmó ' + esc(pila(r.firmante)) : 'firmado') : 'sin firma') + '<em>' + (k === 'env' ? (st(r) === 'det' ? motivo(r) : st(r) === 'env' ? esc(envTx(r)) : st(r) === 'pro' ? 'Sale ' + sale(r) : NOM(st(r))) : k === 'act' ? (r.acta ? 'En el acta ' + esc(r.acta) : r.visita ? 'No lleva acta' : 'Espera el viaje') : k === 'fir' ? (r.firmado ? 'Firmado en la visita' : 'Nadie firmó') : r.avisoError ? 'Aviso de error' : esc(pila(r.responsable)) + (r.horaFinal ? ', ' + r.horaFinal : '')) + '</em>' : ''; } B.vis[r.recibo] = [h.style.cssText, 'hb ' + c];
    });
    var ul = ''; bo.querySelector('.dl').innerHTML = D.map(function (f, i) { var m = cw >= 78 ? la(f) : cw >= 30 ? '<span>' + (f === H0 ? 'hoy' : DS[dow(f)]) + '</span>' + Number(f.slice(8)) : cw >= 17 ? Number(f.slice(8)) : f.slice(0, 7) !== ul && (D.length - i) * cw > 60 && !D.slice(i, i + Math.ceil(66 / cw)).some(function (x) { return x.slice(0, 7) !== f.slice(0, 7); }) ? ML[+f.slice(5, 7) - 1] : ''; ul = f.slice(0, 7); return m === '' ? '' : '<button type="button" data-f="' + f + '" class="' + (f === H0 ? 'ho' : '') + '" style="left:' + (i * cw).toFixed(1) + 'px;' + (cw >= 17 ? 'width:' + cw.toFixed(1) + 'px' : 'text-align:left') + '" onclick="Rec3.dia(this.dataset.f)" aria-label="Acercar ' + la(f) + '">' + m + '</button>'; }).join('');
    $i('b-fr').textContent = frase(Q); var hay = {}; Q.forEach(function (r) { hay[cl(r, k)] = (hay[cl(r, k)] || 0) + 1; }); $i('b-le').innerHTML = Object.keys(LE[k]).filter(function (x) { return hay[x]; }).map(function (x) { return '<span><i class="' + x + '"></i>' + LE[k][x] + ' <b>' + hay[x] + '</b></span>'; }).join('');
    $i('b-vo').hidden = !B.ant; if (B.ant) $i('b-vo').lastChild.textContent = 'Volver' + (B.ant[1] !== H0 ? '' : B.ant[0] === D1 ? ' al mes' : B.ant[0] === F0 ? dif(F0, H0) > 77 ? ' a todo' : ' a las 10 semanas' : B.ant[0] === mas(H0, -6) ? ' a la semana' : ''); etapas(cuentaB()); $i('r3-rs').innerHTML = resumen(Q); banda();
  }
  function rangoB(a, b, vol) { if (!vol && !(a === E.d1 && b === E.d2) && !B.ant) B.ant = [E.d1, E.d2]; if (vol) B.ant = null; E.d1 = a; E.d2 = b; vent(); marcaPer(); tablero(); pilaB(); }
  function volver() { if (B.ant) rangoB(B.ant[0], B.ant[1], 1); }
  function banda(a, b, h) { /* franja del día señalado y su etiqueta */
    var bo = $i('b-bo'), z = bo.querySelector('.ban'), t = bo.querySelector('.eti'); if (a === undefined || !B.D.length || (B.D.length === 1 && !h)) { z.classList.remove('si'); t.classList.remove('si'); return; }
    var x = Math.min(a, b), y = Math.max(a, b), Q = []; for (var i = x; i <= y; i++) Q = Q.concat(B.C[B.D[i]]); var n = Q.filter(function (r) { return falta(r, E.pi); }).length;
    if (B.D.length > 1) { z.classList.add('si'); z.style.left = x * B.cw + 'px'; z.style.width = (y - x + 1) * B.cw + 'px'; } t.classList.add('si');
    t.innerHTML = '<b>' + (x === y ? la(B.D[x]) : co(B.D[x]) + ' a ' + co(B.D[y])) + '</b> ' + nn(Q.length, 'recibo', 'recibos') + (n ? ', ' + n + ' ' + { rec: 'con aviso', fir: 'sin firma', env: 'sin enviar', act: 'sin entregar' }[E.pi] : '') + (h && x === y ? '<br>' + esc(h.cliente) + ', ' + (h.visita ? 'sin desecho' : kg(h.totalKg) + ' kg') : '');
    var tw = t.offsetWidth, m = (x + y + 1) / 2 * B.cw; t.style.left = lim(m - tw / 2, 0, bo.clientWidth - tw) + 'px';
  }
  function armaBo() {
    var bo = $i('b-bo'), ix = function (e) { var b = bo.getBoundingClientRect(); return lim(Math.floor((e.clientX - b.left) / B.cw), 0, B.D.length - 1); }, hr = function (e) { var h = e.target.closest && e.target.closest('.hb'); return h ? P[h.dataset.r] : null; }, ap = null;
    bo.addEventListener('pointermove', function (e) { if (!B.D.length) return; if (!ap) { if (e.pointerType === 'mouse' && !e.target.closest('.dl')) banda(ix(e), ix(e), hr(e)); else if (e.pointerType === 'mouse') banda(); return; } if (!ap.m) { var dx = Math.abs(e.clientX - ap.x); if (dx < 7) return; if (Math.abs(e.clientY - ap.y) > dx * 1.4) { ap = null; return; } ap.m = 1; try { bo.setPointerCapture(e.pointerId); } catch (_) { } } banda(ap.i, ix(e)); });
    bo.addEventListener('pointerdown', function (e) { if (e.button || !B.D.length || e.target.closest('.dl')) return; ap = { x: e.clientX, y: e.clientY, i: ix(e), r: hr(e) }; });
    bo.addEventListener('pointerup', function (e) { var a = ap; ap = null; if (!a) return; var j = ix(e); banda(); if (a.m) { if (B.D.length > 1) rangoB(B.D[Math.min(a.i, j)], B.D[Math.max(a.i, j)]); } else if (a.r && B.lv >= 2) ver(a.r.recibo); else if (B.D.length > 1) dia(B.D[j]); else volver(); });
    bo.addEventListener('pointercancel', function () { ap = null; banda(); }); bo.addEventListener('pointerleave', function () { if (!ap) banda(); });
  }
  function dia(f) { if (E.d1 === f && E.d2 === f) volver(); else rangoB(f, f); }
  function enPila() { var Q = enB().filter(function (r) { return falta(r, E.pi); }); if (E.pi !== 'env') return Q; Q = enB(); if (!E.el && Q.some(function (r) { return st(r) === 'env' && envD(r).f === H0; })) E.pe = 'env'; else if (!E.el && E.pe === 'env' || !de(Q, E.pe).length) E.pe = ['atr', 'det', 'pro', 'man', 'env'].filter(function (s) { return de(Q, s).length; })[0] || 'atr'; return de(Q, E.pe); }
  function clave(r) { return E.gr === 'cli' ? r.cta : r.fecha; }
  function grupos(Q) { var m = {}, o = []; Q.forEach(function (r) { var k = clave(r); if (!m[k]) o.push(m[k] = { k: k, t: E.gr === 'cli' ? cta(r).nombre : la(r.fecha), L: [] }); m[k].L.push(r); }); return E.gr === 'cli' ? o.sort(function (a, b) { return b.L.length - a.L.length || a.t.localeCompare(b.t); }) : o.reverse(); }
  function pilaB() {
    /* sin salto: al abrir un cliente la lista se queda quieta; la entrada en cascada es solo cuando la lista cambia de verdad */
    var qu = !!E.quieta; E.quieta = 0; $i('b-pi').classList.toggle('ya', qu);
    var k = E.pi, T0 = k === 'env' ? enB() : enB().filter(function (r) { return falta(r, k); }), Q = enPila(), c = $i('b-pi'), ya = k === 'env' && E.pe === 'env', G = ya ? [] : grupos(Q), cu = correosDe(Q);
    var li = function (r, sd, cli) { return '<li><button type="button" data-r="' + esc(r.recibo) + '" onclick="Rec3.ver(this.dataset.r)"><b>' + esc(corto(r.recibo)) + '</b><span>' + (cli ? la(r.fecha) + (sd > 1 ? ' · ' + esc(r.cliente) : '') : esc(r.cliente)) + '</span><span class="q">' + (r.visita ? 'Sin desecho' : kg(r.totalKg) + ' kg') + '</span><span class="q2">' + (k === 'env' && !ya && motivo(r) ? esc(motivo(r)) : r.firmado ? 'Firmó ' + esc(r.firmante) : 'Sin firma') + '</span>' + K.ojo + '</button>' + (k === 'env' && E.pe === 'det' && asiQ([r]) ? bot('pn-b chico', 'Rec3.asi(0,this.dataset.r)', K.cor + (r.mo ? 'Enviar así' : 'Reintentar'), ' data-r="' + esc(r.recibo) + '"') : '') + '</li>'; };
    var cua = function () { return k === 'env' ? U.seg('b-pp', Object.keys(GRP()).filter(function (x) { return !/man|env/.test(x) || de(T0, x).length; }).map(function (x) { return [x, GRP()[x] + ' <em>' + de(T0, x).length + '</em>']; }), E.pe, 'Rec3.parte', 'Cuáles') : ''; };
    if (!Q.length) { c.innerHTML = '<div class="va pn-tj"><i>' + K.ok + '</i><b>' + ({ rec: 'Nadie avisó un error', fir: 'Todos tienen firma', env: 'No hay recibos', act: 'Todo está en un acta' })[k] + '</b><span>En los días que elegiste.</span></div>'; return; }
    if (ya) { c.innerHTML = '<div class="hd"><div><h2>Enviados</h2><p>' + suEnv(Q) + '</p></div><div class="de">' + cua() + '</div></div>' + listaEnv(Q, li); segs(); return; }
    var su = { rec: 'El conductor avisó que algo está mal en el recibo.', fir: 'Se detienen antes de salir, para que decidas.', act: 'Entran en la próxima acta de entrega.', atr: R.on ? 'Son de antes del envío automático. Se envían una sola vez.' : 'El envío automático está apagado. Se envían a mano, una sola vez.', man: 'Estos clientes están fuera del envío automático.', det: 'El envío automático los dejó aquí para que decidas.', pro: 'Salen al terminar la jornada, o el viernes si el cliente los pide por semana.' }[k === 'env' ? E.pe : k];
    c.innerHTML = '<div class="hd"><div><h2>' + (k === 'env' ? GRP()[E.pe] : { rec: 'Con aviso de error', fir: 'Sin firma', act: 'Esperan su entrega a planta' }[k]) + '</h2><p>' + su + '</p></div><div class="de">' + cua() + U.seg('b-gr', [['cli', 'Por cliente'], ['dia', 'Por día']], E.gr, 'Rec3.agrupa', 'Agrupar') + (k === 'env' && E.pe === 'atr' && PU() ? bot('pn-b pri', "Rec3.todos()", K.cor + 'Ponerse al día: ' + nn(cu, 'correo', 'correos')) : k === 'act' && esSupervisor() ? bot('pn-b', "mostrarTab('disposicion')", K.pla + 'Programar la entrega') : '') + '</div></div>' +
      '<div class="gs pn-tj">' + G.map(function (g, i) {
        var ab = E.ab[g.k], a = E.gr === 'cli' ? des(g.L[0]) : '', sinC = g.L.every(function (r) { return /^(correo|correoMal|interno)$/.test(r.mo); }), sd = {}; g.L.forEach(function (r) { sd[r.cliente] = 1; }); sd = Object.keys(sd).length; var mo = {}; g.L.forEach(function (r) { mo[motivo(r)] = 1; }); mo = Object.keys(mo).filter(Boolean);
        return '<div class="g' + (ab ? ' ab' : '') + '" style="--n:' + Math.min(i, 14) + '" data-k="' + esc(g.k) + '"><div class="fi" onclick="Rec3.abre(this.parentNode.dataset.k)"><button type="button" class="fl" aria-label="Ver sus recibos" aria-expanded="' + !!ab + '">' + K.der + '</button><div class="r3no"><b>' + esc(g.t) + '</b><small' + (E.pe === 'det' && k === 'env' ? ' class="wa"' : '') + '>' + (k === 'env' && E.pe === 'det' ? mo.map(function (x) { return x.replace(/^(Tiene un |Quedó |Está en |Su |El )/, ''); }).join(', ').replace(/^./, function (x) { return x.toUpperCase(); }) : E.gr === 'cli' ? (sd > 1 ? sd + ' sedes · ' : '') + (k === 'env' ? esc(a) : kg(sumk(g.L)) + ' kg') : nn(sd, 'cliente', 'clientes') + ' · ' + kg(sumk(g.L)) + ' kg') + '</small></div><div class="fx">' + g.L.slice(0, 12).map(function (r) { return '<i title="' + esc(r.cliente) + ', ' + co(r.fecha) + '">' + (E.gr === 'cli' ? '<b>' + Number(r.fecha.slice(8)) + '</b>' + MS[+r.fecha.slice(5, 7) - 1] : (r.visita ? '<b>0</b>visita' : '<b>' + Math.round(r.totalKg) + '</b>kg')) + '</i>'; }).join('') + (g.L.length > 12 ? '<em>+' + (g.L.length - 12) + '</em>' : '') + '</div><span class="r3cu">' + nn(g.L.length, 'recibo', 'recibos') + '</span>' + (k === 'env' ? (E.pe === 'det' ? (sinC && PU() && E.gr === 'cli' ? bot('pn-b chico', "event.stopPropagation();Rec3.reglas(this.closest('.g').dataset.k)", K.cor + 'Correo') : asiQ(g.L) ? bot('pn-b chico', "event.stopPropagation();Rec3.asi(this.closest('.g').dataset.k)", K.cor + (g.L[0].mo ? 'Enviar así' : 'Reintentar')) : bot('pn-b chico', "event.stopPropagation();Rec3.ver(this.dataset.r)", K.ojo + 'Revisar', ' data-r="' + esc(g.L[0].recibo) + '"')) : PU() ? bot('pn-b chico', "event.stopPropagation();Rec3.manda(this.closest('.g').dataset.k)", K.cor + (E.pe === 'pro' ? 'Enviar ya' : 'Enviar')) : '<span></span>') : k === 'act' ? '<span></span>' : bot('pn-b chico', "event.stopPropagation();Rec3.ver(this.dataset.r)", K.ojo + 'Ver', ' data-r="' + esc(g.L[0].recibo) + '"')) + '</div>' +
          (ab ? '<ul>' + g.L.map(function (r) { return li(r, sd, E.gr === 'cli'); }).join('') + (k === 'env' && PU() && E.pe !== 'pro' ? '<li class="pap">' + bot('pn-lk', "Rec3.papel(this.closest('.g').dataset.k)", K.pap + (g.L.length > 1 ? 'Anotar que los recibió en papel' : 'Anotar que lo recibió en papel')) + '</li>' : '') + '</ul>' : '') + '</div>';
      }).join('') + '</div>'; segs();
  }
  /* sin firma, o el correo no salió: Logística lo ve y decide enviarlo. Un recibo en 0 kg, repetido o con aviso de error hay que corregirlo antes */
  function asiQ(Q) { return PU() && Q.every(function (r) { return r.mo === 'firma' || (!r.mo && r.err); }); }
  function asi(k, uno) { var Q = enPila().filter(function (r) { return uno ? r.recibo === uno : clave(r) === k; }); if (!Q.length || !asiQ(Q)) return; E.el = 1; encola(Q, 'correo', nn(Q.length, 'recibo', 'recibos') + (E.gr === 'cli' ? ' para ' + cta(Q[0]).nombre : ''), 1); if (!uno) seVan($$('#b-pi .g').filter(function (g) { return g.dataset.k === k; })); setTimeout(ola, uno || sinMov() ? 0 : 340); }
  function suEnv(Q) {
    var h = Q.filter(function (r) { return envD(r).f === H0; }), n = h.length, G = envios(h).filter(function (g) { return !g.e.en; }), va = Q.filter(function (r) { return envD(r).en; }).length;
    return va ? nn(va, 'recibo va', 'recibos van') + ' saliendo ahora.' : n ? 'Hoy ' + (n === 1 ? 'salió 1 recibo' : 'salieron ' + n + ' recibos') + (G[0] && G[0].h ? (n === 1 ? ' a las ' : ', el último a las ') + h12(G[0].h) : '.') : 'Cada fila dice a quién le llegó, a qué correos y a qué hora.';
  }
  function listaEnv(Q, li) {
    var G = envios(Q), tope = E.tod ? 1e9 : 40, dia = '', A = enB(), nu = function (x) { return x === 'auto' ? 'Salió solo' : x ? 'Envió ' + esc(x) : ''; };
    return '<div class="gs pn-tj env">' + G.slice(0, tope).map(function (g, i) {
      var e = g.e, ab = E.ab[g.k], S = {}, F = {}, nc = Object.keys(g.C).length; g.L.forEach(function (r) { S[r.cliente] = 1; F[r.fecha] = 1; }); S = Object.keys(S).length; var un = Object.keys(F).length === 1, cab = e.f !== dia ? '<div class="r3di">' + la(e.f) + '</div>' : ''; dia = e.f;
      /* lo de esa misma visita que no salió se dice aquí, para que nadie crea que se envió todo */
      var no = A.filter(function (r) { return st(r) === 'det' && r.cta === g.L[0].cta && F[r.fecha]; }), dest = { correo: 'a ' + esc(e.a), ambos: 'a ' + esc(e.a) + ' y por WhatsApp' + (e.w ? ' al ' + esc(e.w) : ''), wa: 'por WhatsApp' + (e.w ? ' al ' + esc(e.w) : ''), papel: 'en papel', otro: 'compartido desde el recibo' }[e.k];
      return cab + '<div class="g' + (ab ? ' ab' : '') + '" style="--n:' + Math.min(i, 14) + '" data-k="' + esc(g.k) + '"><div class="fi" onclick="Rec3.abre(this.parentNode.dataset.k)"><button type="button" class="fl" aria-label="Ver qué recibos llevaba" aria-expanded="' + !!ab + '">' + K.der + '</button><div class="r3no"><b>' + esc(g.t) + '</b><small>' + dest + '</small>' + (no.length ? '<button type="button" class="nos" onclick="event.stopPropagation();Rec3.parte(\'det\')">' + (no.length === 1 ? 'Falta ' + esc(no[0].cliente) + ': ' + (motivo(no[0]) || 'se detuvo').toLowerCase() : 'Faltan ' + no.length + ' que se detuvieron') + '</button>' : '') + '</div><div class="fx">' + g.L.slice(0, 12).map(function (r) { return '<i title="' + esc(r.cliente) + ', ' + co(r.fecha) + '">' + (un ? (r.visita ? '<b>0</b>visita' : '<b>' + Math.round(r.totalKg) + '</b>kg') : '<b>' + Number(r.fecha.slice(8)) + '</b>' + MS[+r.fecha.slice(5, 7) - 1]) + '</i>'; }).join('') + (g.L.length > 12 ? '<em>+' + (g.L.length - 12) + '</em>' : '') + '</div><span class="r3cu">' + nn(g.L.length, 'recibo', 'recibos') + (nc > 1 ? '<small>en ' + nc + ' correos</small>' : '') + '</span><span class="hr"><b>' + (e.en ? 'Saliendo' : h12(g.h)) + '</b><small>' + nu(e.q) + '</small></span></div>' +
        (ab ? '<ul>' + g.L.map(function (r) { return li(r, S, 1); }).join('') + '</ul>' : '') + '</div>';
    }).join('') + (G.length > tope ? '<div class="mase">' + bot('pn-lk', 'Rec3.mase()', 'Ver los ' + (G.length - tope) + ' envíos anteriores') + '</div>' : '') + '</div>';
  }
  function armaB() {
    var t = $i('b-ti'), n = DIAS().length, pone = function (a, b) { a = lim(a, 0, n - 1); b = lim(b, a, n - 1); var x = mas(F0, a), y = mas(F0, b); if (x === E.d1 && y === E.d2) return; E.d1 = x; E.d2 = y; B.ant = null; vent(); marcaPer(); tablero(); clearTimeout(B.t); B.t = setTimeout(pilaB, 90); };
    t.addEventListener('pointerdown', function (e) { var b = t.getBoundingClientRect(), dia = function (x) { return Math.floor((x - b.left) / b.width * n); }, m = (e.target.dataset || {}).m, den = e.target.closest('.vn'), a0 = dif(F0, E.d1), b0 = dif(F0, E.d2), d0 = dia(e.clientX), mv; e.preventDefault(); try { t.setPointerCapture(e.pointerId); } catch (_) { }
      if (!den) { d0 = lim(d0, 0, n - 1); pone(d0, d0); mv = function (v) { var d = lim(dia(v.clientX), 0, n - 1); pone(Math.min(d0, d), Math.max(d0, d)); }; }
      else if (m) mv = function (v) { var d = dia(v.clientX); if (m === '1') pone(Math.min(d, b0), b0); else pone(a0, Math.max(d, a0)); };
      else mv = function (v) { var d = lim(dia(v.clientX) - d0, -a0, n - 1 - b0); pone(a0 + d, b0 + d); };
      var up = function () { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up); t.classList.remove('arr'); }; t.classList.add('arr'); t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up); });
    t.addEventListener('keydown', function (e) { var m = (e.target.dataset || {}).m, d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!m || !d) return; e.preventDefault(); var a = dif(F0, E.d1), b = dif(F0, E.d2); if (m === '1') pone(Math.min(a + d, b), b); else pone(a, Math.max(b + d, a)); });
  }
  function seVan(L0) { L0.forEach(function (g) { g.style.height = g.offsetHeight + 'px'; void g.offsetWidth; g.classList.add('va-'); }); }
  function manda(k) { var Q = enPila().filter(function (r) { return clave(r) === k; }); if (!Q.length) return; E.el = 1; var n = correosDe(Q); encola(Q, 'correo', nn(Q.length, 'recibo', 'recibos') + (E.gr === 'cli' ? ' para ' + cta(Q[0]).nombre : ' en ' + nn(n, 'correo', 'correos'))); seVan($$('#b-pi .g').filter(function (g) { return g.dataset.k === k; })); setTimeout(ola, sinMov() ? 0 : 340); }
  function todos() { var Q = enPila(); if (!Q.length) return; E.el = 1; var n = correosDe(Q); encola(Q, 'correo', nn(Q.length, 'recibo', 'recibos') + ' en ' + nn(n, 'correo', 'correos')); seVan($$('#b-pi .g')); E.pe = 'env'; setTimeout(ola, sinMov() ? 0 : 460); }
  function papel(k) { var Q = enPila().filter(function (r) { return clave(r) === k; }); if (!Q.length) return; E.el = 1; encola(Q, 'papel', 'Anotado: ' + (Q.length === 1 ? 'lo recibió en papel' : 'recibió ' + Q.length + ' en papel')); seVan($$('#b-pi .g').filter(function (g) { return g.dataset.k === k; })); setTimeout(ola, sinMov() ? 0 : 340); }
  function ola() { if (!$i('b-bo')) return; tira(); tablero(1); pilaB(); }

  /* ── montar ── */
  function pinta() { var c = $i('rc3'); if (!c || !D) return; if (TW) { cancelAnimationFrame(TW); TW = null; } var q = $i('r3-q'), v = q && q.value, foco = q && document.activeElement === q; c.className = 'pn r3-b'; pintaB(); if (v) { $i('r3-q').value = v; if (foco) { $i('r3-q').focus(); busca(v); } } }
  function visible() { var c = $i('rc3'); return !!(c && c.offsetWidth); }
  function huella() { return JSON.stringify([D.hoy, R, D.cuentas, D.jornadas, L.map(function (r) { return [r.recibo, r.enviado, r.va, r.err, r.mo, r.acta, r.totalKg, r.firmado, r.avisoError]; })]); }
  function trae() {
    var n = E.tn = (E.tn || 0) + 1;
    return PUENTE.llamar('api_recEnvios', PIN, E.desde ? { desde: E.desde } : {}).then(function (r) {
      if (n !== E.tn) return false; if (r && r.ok === false && r.conductor) { E.no = 1; clasica(); return false; } if (!r || !r.ok) throw new Error((r && r.error) || '');
      var antes = D ? huella() : '', y = D ? st : null, viejo = {}; if (y) L.forEach(function (x) { viejo[x.recibo] = y(x); });
      toma(r); E.err = ''; if (antes === huella()) { seguir(); return true; }
      var solo = antes && $i('b-bo') && L.length === Object.keys(viejo).length && L.every(function (x) { return x.recibo in viejo; });
      if (!visible()) { E.pin = 1; seguir(); return true; }
      if (solo) { var q = $i('rc3').querySelector('.au'); if (q) { var h = document.createElement('div'); h.innerHTML = cab(''); q.replaceWith(h.querySelector('.au')); } ola(); } else pinta();
      if ($i('r3-re') && !/INPUT/.test((document.activeElement || {}).tagName)) reglas(); seguir(); return true;
    }).catch(function (e) {
      if (n !== E.tn) return false; if (/no permitida/i.test(String(e && e.message))) { E.no = 1; clasica(); return false; }   // el servidor todavía no la tiene: queda la de siempre
      if (!D) { var c = $i('rc3'); if (c) c.innerHTML = '<div class="cab"><div><h1>Recibos</h1></div></div><div class="va pn-tj"><b>No se pudieron traer los recibos</b><span>' + esc(noSale(e)).replace(/^./, function (x) { return x.toUpperCase(); }) + '.</span>' + bot('pn-b', 'verHistorialRecibos()', 'Intentar de nuevo') + '</div>'; } else avisa('No se pudo actualizar: ' + noSale(e), 0, 1); return false;
    });
  }
  /* mientras un correo va saliendo, se mira cada pocos segundos hasta que quede dicho */
  function seguir() { clearTimeout(POLL); if (!D.saliendo) { E.v = 0; if (R.on && (E.w = (E.w || 0) + 1) < 15 && jornadas().some(function (g) { return g.fin && g.L.length; })) POLL = setTimeout(function () { if (visible() && !document.hidden) trae(); }, 45000); return; } E.w = 0; E.v = (E.v || 0) + 1; if (E.v > 40) return; POLL = setTimeout(function () { if (visible() && !document.hidden) trae(); }, E.v < 6 ? 4000 : 10000); }
  var clas = verHistorialRecibos;
  function clasica() { var s = $i('pantalla-recibos'), c = $i('rc3'); if (c) { c.remove(); $$('[data-r3]', s).forEach(function (h) { h.style.display = h.dataset.r3; h.removeAttribute('data-r3'); }); } return clas.call(window); }
  verHistorialRecibos = function () {
    if (E.no || !vistaLogistica_()) return clasica();
    var s = $i('pantalla-recibos'), c = $i('rc3');
    if (!c) { [].forEach.call(s.children, function (h) { h.dataset.r3 = h.style.display; h.style.setProperty('display', 'none', 'important'); }); c = document.createElement('div'); c.id = 'rc3'; c.className = 'pn r3-b'; s.appendChild(c); }
    if (E.pin_ && E.pin_ !== PIN) { D = null; E.d1 = ''; E.desde = ''; } E.pin_ = PIN;
    if (!D) c.innerHTML = '<div class="cab"><div><h1>Recibos</h1><p>Trayendo los recibos</p></div></div><div class="esp pn-tj"><i></i><i></i><i></i></div>'; else pinta();
    return trae();
  };
  /* al volver del recibo original, lo que se haya enviado, corregido o anotado ya se ve */
  var cie = cerrarVistaRecibo; cerrarVistaRecibo = function () { cie.apply(this, arguments); if (visible() && D) trae(); };
  addEventListener('ecovsa:recibos-actualizados', function () { if (visible() && D) trae(); });
  var an; addEventListener('resize', function () { clearTimeout(an); an = setTimeout(function () { if (visible() && B.v) { tablero(); segs(); } }, 120); });
  var luego = function (f, t) { setTimeout(f, sinMov() ? 0 : t); };
  return { E: E, pinta: pinta, ver: ver, busca: busca, deshace: deshace, suelta: suelta, st: st, motivo: motivo, get lista() { return L; }, get datos() { return D; }, trae: trae, exp: exp, baja: baja, fechas: fechas,
    reglas: reglas, cierraR: cierraR, pon: pon, jornadas: jornadas, verG: function (g) { V.g = g; V.ab = ''; U.pastilla($i('r3-cu'), g); lis(); }, abreC: function (k) { V.ab = V.ab === k ? '' : k; lis(); }, quitaM: quitaM, ponM: ponM, mueveC: mueveC,
    rapido: function (p) { E.d2 = H0; E.d1 = p === 'hoy' ? H0 : p === 'sem' ? mas(H0, -6) : p === 'mes' ? D1 : F0; B.ant = null; vent(); marcaPer(); tablero(); pilaB(); }, dia: dia, volver: volver, pila: function (k) { E.pi = k; U.pastilla($i('b-es'), k); tablero(1); pilaB(); }, asi: asi, mase: function () { E.tod = 1; pilaB(); }, parte: function (p) { E.el = 1; E.pe = p; U.pastilla($i('b-pp'), p); luego(pilaB, 220); }, agrupa: function (g) { E.gr = g; E.ab = {}; U.pastilla($i('b-gr'), g); luego(pilaB, 220); }, abre: function (k) { E.ab[k] = !E.ab[k]; E.quieta = 1; pilaB(); var g = $$('#b-pi .g').filter(function (x) { return x.dataset.k === k; })[0]; if (g) g.classList.add('nu'); }, manda: manda, todos: todos, papel: papel, cuentaB: cuentaB };
})();
