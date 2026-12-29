/* 3.159 · Inicio de Logística, el Tablero. Maqueta aprobada por Álvaro el 26 dic 2026.
   Ocho áreas; cada una se abre con su propia herramienta y se resuelve ahí mismo.
   Datos: los de siempre (api_inicioLogistica y api_mapaDia, cada 60 s) y, solo al abrir cada área, lo que le falte.
   Lo que se decide queda en OPS encima de esos datos: se ve al instante, se puede deshacer 8 segundos y recién ahí se guarda.
   Usa las piezas de Planificar (Planificar2.ui) y las calles de G47: va después de planificar-2.js. */
window.Tablero = (function () {
  'use strict';
  var U = Planificar2.ui, I = U.I, H = U.H, h12 = U.h12, sinMov = U.sinMov, bot = U.bot;
  var IC = function (t) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>'; };
  var K = {
    hoy: IC('<circle cx="6" cy="18" r="2.400"/><circle cx="18" cy="6" r="2.400"/><path d="M8.400 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.600"/>'), flota: IC('<path d="M14.500 6.500a4 4 0 0 0-5.300 5.200L4 17l3 3 5.300-5.200a4 4 0 0 0 5.200-5.300L15 12l-3-3z"/>'),
    cli: IC('<circle cx="9" cy="8.500" r="3.200"/><path d="M3.500 19c.6-3.200 2.700-5 5.500-5s4.900 1.800 5.500 5M15.500 5.800a3 3 0 0 1 0 5.400M17 14.300c2 .6 3.200 2.200 3.500 4.700"/>'), bod: IC('<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>'),
    pla: IC('<path d="M4 20V10l5 3v-3l5 3V5h4l2 15z"/>'), ban: IC('<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'), sem: IC('<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M9 3v4M15 3v4"/>'), cue: IC('<path d="M5 19V11M12 19V5M19 19v-6"/>'),
    asa: IC('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'), ancho: IC('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/>'), estrecho: IC('<path d="M4 8l4 4-4 4M20 8l-4 4 4 4M12 5v14"/>'), oculta: IC('<path d="M3 3l18 18M10.500 6.200A9 9 0 0 1 21 12a14 14 0 0 1-2.300 3M6.500 7.500A14 14 0 0 0 3 12c2 4 5.300 6 9 6a9 9 0 0 0 3.600-.8"/>'),
    mueve: IC('<rect x="4" y="4" width="7" height="9" rx="1.500"/><rect x="4" y="16" width="7" height="4" rx="1.500"/><rect x="14" y="4" width="6" height="4" rx="1.500"/><rect x="14" y="11" width="6" height="9" rx="1.500"/>'), crece: IC('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>'), chico: IC('<path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6"/>'),
    mas: IC('<path d="M12 5v14M5 12h14"/>'), menos: IC('<path d="M5 12h14"/>'), llave: IC('<path d="M14.500 6.500a4 4 0 0 0-5.300 5.200L4 17l3 3 5.300-5.200a4 4 0 0 0 5.200-5.300L15 12l-3-3z"/>'), tel: IC('<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>')
  };
  var NOM = { hoy: 'Rutas de hoy', flota: 'Flota', sem: 'Lo que viene', cli: 'Clientes', bod: 'Bodega', pla: 'Planta', ban: 'Buzón', cue: 'Las cuentas' }, ORD0 = ['hoy', 'flota', 'sem', 'cli', 'bod', 'pla', 'ban', 'cue'], PRIO = ['flota', 'hoy', 'cli', 'sem', 'bod', 'pla', 'ban'];
  var IR = { hoy: ['mapadia', 'al Mapa del día'], flota: ['flota', 'a Flota'], sem: ['plan', 'a Planificar'], cli: ['cli2', 'a Clientes'], bod: ['inv', 'a Inventario'], pla: ['dfin', 'a Disposición final'], ban: ['solicitudes', 'al Buzón'], cue: ['cierre', 'a Cierre y análisis'] };
  var LEE = ['hoy', 'sem', 'cli', 'cue'];   /* lo que ve quien solo consulta */
  var E = { foc: '', fil: 'todo', edit: 0, per: 'semana', med: 'kg', grupo: 'cuando', punto: null, par: null, prueba: null, chip: null, msj: '', razon: '', ord: ORD0.slice(), ancho: {}, ocu: {}, arr: 0, gran: 0, hov: '', q: 0, todos: 0, pide: {} };

  /* ── ayudas ── */
  var $i = function (id) { return document.getElementById(id); }, ax = function (s) { return 'Tablero.' + s; }, cop = function (x) { return x ? JSON.parse(JSON.stringify(x)) : x; };
  var pt = function (t) { return t.replace(/([ap]\.\sm\.)\./g, '$1'); };   /* «9:21 a. m.» ya trae su punto */
  var n = function (c, u, v) { return c + ' ' + (c === 1 ? u : v); }, pila = function (s) { return String(s || '').trim().split(/\s+/)[0]; }, may = function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  var att = function (s) { return esc(String(s === undefined || s === null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")); };   /* un texto dentro de un onclick */
  var num = function (x, d) { return Number(x || 0).toLocaleString('en-US', { maximumFractionDigits: d || 0 }); }, mm = function (h) { return h ? I40.min(h) : null; }, ahora = function () { return I40.ahora(); }, vh = function (v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  function aviso(t) { U.avisoToast(t); }
  function SC() { return document.querySelector('#cuerpo>main') || document.scrollingElement; }
  function hoy() { return (INI && INI.hoy) || hoyISO(); }
  function iso(f, d) { var x = new Date(f + 'T12:00:00'); x.setDate(x.getDate() + d); return plIso_(x); }
  function lunes(f) { return iso(f, -((new Date(f + 'T12:00:00').getDay() + 6) % 7)); }
  function dif(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function diaT(f, l) { return new Date(f + 'T12:00:00').toLocaleDateString('es-PA', l ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short' }).replace('.', ''); }
  function nomD(f) { return diaT(f, 1).split(/[ ,]/)[0]; }
  function diaL(f) { return f === hoy() ? 'hoy' : f === iso(hoy(), 1) ? 'mañana' : 'el ' + nomD(f) + (dif(hoy(), f) > 6 ? ' ' + Number(f.slice(8)) : ''); }
  function hace(f) { var d = dif(f, hoy()); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días'; }
  function puede() { return esSupervisor(); }
  function llave() { return 'eco_tablero:' + String((USUARIO && USUARIO.nombre) || '').toLowerCase(); }
  function lee() { try { var g = JSON.parse(localStorage.getItem(llave()) || 'null'); if (g && g.ord && ORD0.every(function (x) { return g.ord.indexOf(x) >= 0; })) { E.ord = g.ord.filter(function (x) { return ORD0.indexOf(x) >= 0; }); E.ancho = g.ancho || {}; E.ocu = g.ocu || {}; E.gran = g.gran || 0; } } catch (e) { /* sin memoria */ } }
  function guarda() { try { localStorage.setItem(llave(), JSON.stringify({ ord: E.ord, ancho: E.ancho, ocu: E.ocu, gran: E.gran })); } catch (e) { /* sin memoria */ } }
  /* «Dejarlo así» y «Recordármelo mañana»: valen por hoy y en este equipo */
  function vistos() { try { return JSON.parse(localStorage.getItem('eco_tablero_visto') || '{}'); } catch (e) { return {}; } }
  function visto(k) { return vistos()[k] === hoy(); }

  /* ── lo que se pide al servidor además del Inicio ── */
  var X = { fl: null, plan: {}, req: null, rec: null, ind: {}, an: null, t: {}, v: {}, mal: {} };
  function trae(k, fn, args, bien, fuerza) {
    if (X.v[k] && !fuerza) return X.v[k]; var p = X.v[k] = llamar37_.apply(null, [fn, PIN].concat(args || [])).then(function (r) { if (X.v[k] === p) delete X.v[k]; if (!r || !r.ok) throw new Error((r && r.error) || 'Sin respuesta'); X.t[k] = Date.now(); delete X.mal[k]; bien(r); return r; }); p.catch(function () { if (X.v[k] === p) delete X.v[k]; X.mal[k] = Date.now(); }); return p;
  }
  function viejo(k, min) { return !X.v[k] && !(X.mal[k] && Date.now() - X.mal[k] < 20000) && (!X.t[k] || Date.now() - X.t[k] > min * 60000); }
  function md() { var a = window.I40 && I40.md, b = window.MI38 && MI38.md, r = esEscritorio_() ? a || b : b || a; return r && r.rutas && (!r.fecha || r.fecha === hoy()) ? r : null; }
  var PIDO = {
    ini: function (f) { return trae('ini', 'api_inicioLogistica', [INI_PER], function (r) { INI = r; }, f); },
    mapa: function (f) { return trae('mapa', 'api_mapaDia', [], function (r) { if (window.I40) I40.md = r; if (window.MI38) { MI38.md = r; MI38.t = Date.now(); } }, f); },
    fl: function (f) { return trae('fl', 'api_fallasFlota', [], function (r) { X.fl = r; }, f); },
    plan: function (f) { var L = {}; ((INI && INI.semana) || []).forEach(function (d) { L[lunes(d.fecha)] = 1; }); return Object.keys(L).sort().reduce(function (p, l) { return p.then(function () { return trae('plan' + l, 'api_planSemana', [l], function (r) { X.plan[l] = r; X.t.plan = Date.now(); }, f); }); }, Promise.resolve()); },
    req: function (f) { return trae('req', 'api_reqLista', ['logistica'], function (r) { X.req = r.lista || []; }, f); },
    rec: function (f) { return trae('rec', 'api_entregaDetalle', [''], function (r) { X.rec = r.recibos || []; }, f); },
    ind: function (p, f) { return trae('ind' + p, 'api_inicioLogistica', [p], function (r) { X.ind[p] = { periodo: r.periodo, indicadores: r.indicadores }; }, f); },
    ban: function () { var a = BQ.inc, t0 = Date.now(); cargarSolicitudes(true); return new Promise(function (ok) { (function mira() { if (BQ.inc !== a || Date.now() - t0 > 12000) { X.t.ban = Date.now(); ok(); } else setTimeout(mira, 250); })(); }); }
  };
  function luego(p) { p.then(function () { llega(); }, function () { llega(); }); }

  /* ── OPS: lo decidido que todavía no está en los datos del servidor ── */
  var OPS = [], COLA = Promise.resolve(), NOP = 0;
  function G() { var a = [].slice.call(arguments), f = window.PUENTE && PUENTE.guardar ? PUENTE.guardar.apply(null, a) : llamar37_.apply(null, a); return f.then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || 'El servidor no lo aceptó.'); return r; }); }
  /* o: txt (lo que dice la barra), pon(D) (cómo se ve ya), manda() (cómo se guarda), lee (qué se vuelve a leer después) */
  function haz(o) {
    enviaYa(); o.id = ++NOP; o.e = 'espera'; OPS.push(o); E.prueba = null; E.par = o.par || null; E.razon = ''; E.chip = null; cambia(pinta); barraD(o.txt); clearTimeout(haz.t); haz.t = setTimeout(enviaYa, 8000);
  }
  function enviaYa() { clearTimeout(haz.t); var e = $i('tb-des'); if (e) e.classList.remove('v'); OPS.filter(function (o) { return o.e === 'espera'; }).forEach(envia); }
  function envia(o) {
    o.e = 'envia';
    COLA = COLA.then(function () { return o.manda(); }).then(function (r) {
      o.e = 'ok'; if (r && r.aviso) aviso(r.aviso); if (typeof P42 !== 'undefined' && !(window.INI_TAB === 'plan')) P42.d = null;
      return Promise.all((o.lee || []).map(function (k) { return PIDO[k](1).catch(function () { return PIDO[k](1); }).catch(function () { /* queda para la próxima lectura */ }); })).then(function () { quita(o); });
    }, function (e) { quita(o); aviso('No se guardó: ' + String((e && e.message) || 'sin conexión').replace(/\.$/, '') + '. Quedó como estaba.'); });
  }
  function quita(o) { OPS = OPS.filter(function (x) { return x !== o; }); llega(); }
  function barraD(txt) { var e = $i('tb-des'); if (!e) { e = document.createElement('div'); e.id = 'tb-des'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.innerHTML = '<span>' + esc(txt) + '</span><button type="button" onclick="' + ax('atras()') + '">Deshacer</button>'; e.classList.add('v'); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) enviaYa(); }); addEventListener('pagehide', enviaYa);

  /* ── D: los datos de este momento, con OPS encima ── */
  var D = null;
  function arma() {
    var m = md(), A = cop(INI.atencion || []), V = {}, de = function (t) { return A.filter(function (a) { return a.tipo === t && a.datos; }); }; (INI.vivo || []).forEach(function (v) { V[v.rutaId] = v; });
    D = { md: m, V: V, base: m && m.base, cams: (m && m.camiones) || [], ped: {}, fuera: {}, dia: {} };
    /* mientras llega el mapa del día, las rutas salen del Inicio */
    D.R = m ? cop(m.rutas) : (INI.vivo || []).map(function (v) { return { rutaId: v.rutaId, conductor: v.conductor, vehiculo: v.vehiculo, horaSalida: INI.salidaHabitual, kg: v.kg, paradas: v.paradas.map(function (p) { return { clienteId: p.clienteId, nombre: p.cliente, hecha: p.hecha, horaHecha: p.hf || p.hi, kg: p.kg, hTipo: p.horario, hDesde: p.desde, hHasta: p.hasta, horaPlan: '' }; }) }; });
    var EST = {}; if (X.fl) (X.fl.fallas || []).forEach(function (f) { EST[f.fallaId] = f.estado; });
    D.F = de('bloqueo').map(function (a) { var f = a.datos.falla || {}; return Object.assign({}, f, { vehiculo: a.datos.vehiculo, conductor: f.conductor || a.datos.conductor, bloquea: 1, estado: EST[f.fallaId] || 'abierta', fecha: f.fecha || (String(a.texto).match(/\d{4}-\d{2}-\d{2}/) || [hoy()])[0] }); }); de('fallas').forEach(function (a) { D.F = D.F.concat(a.datos.fallas || []); });
    D.libres = (INI.libres || []).slice(); D.hor = de('horario').map(function (a) { return a.datos; }).filter(function (d) { return d.fecha > hoy() && d.riesgo && d.riesgo.length; }); D.term = de('terminada').map(function (a) { return a.datos; }).filter(function (d) { return d.paradas && d.paradas.length; }); D.venc = de('vencidos').reduce(function (l, a) { return l.concat(a.datos.clientes || []); }, []);
    D.ins = de('inventario').reduce(function (l, a) { return l.concat(a.datos.insumos || []); }, []); D.pla = de('planta').reduce(function (l, a) { return l.concat(a.datos.operadores || []); }, []);
    var ya = {}; D.venc.forEach(function (c) { ya[c.clienteId] = 1; }); D.term.forEach(function (t) { t.paradas.forEach(function (p) { ya[p.clienteId] = 1; }); });
    D.S = (INI.semana || []).map(function (d) {
      var S = X.plan[lunes(d.fecha)], x = S && (S.dias || []).filter(function (z) { return z.fecha === d.fecha; })[0], L = null;
      if (S) L = (S.toca || []).filter(function (t) { return t.sug === d.fecha && !ya[t.id] && /^(fijo|vence|nuevo|atrasado)$/.test(t.g); }).map(function (t) { return { id: Number(t.id), n: ((S.clientes || {})[t.id] || {}).nombre || 'Cliente ' + t.id, f: d.fecha }; });
      return { f: d.fecha, fer: x && x.feriado ? (typeof x.feriado === 'string' ? x.feriado : 'Feriado') : '', R: (d.rutas || []).map(function (r) { return { id: r.rutaId, c: r.conductor, v: r.vehiculo, b: r.borrador, tope: r.tope || 14, p: r.paradas, x: 0, k: d.fecha + '|' + r.rutaId }; }), L: L, faltan: L ? L.length : d.sinProgramar || 0 };
    });
    (X.req || []).filter(function (r) { return ['noprocede', 'rechazada', 'recibida'].indexOf(r.fase) < 0; }).forEach(function (r) { (r.renglones || []).forEach(function (g) { var k = String(g.desc || '').trim().toLowerCase(); if (k && !D.ped[k]) D.ped[k] = { cant: Number(g.cant) || 0, f: r.fecha, id: r.reqId }; }); });
    OPS.forEach(function (o) { try { o.pon(D); } catch (e) { console.error(e); } });
    D.X = calcula(); eje(); return D;
  }
  function dat() { return D || arma(); }
  /* un cliente que pasa a una ruta: sale de donde estaba pendiente y ocupa un lugar */
  function ubica(D, id, f, rid) {
    var q = function (c) { return Number(c.clienteId || c.id) !== id; }; D.venc = D.venc.filter(q); D.term.forEach(function (t) { t.paradas = t.paradas.filter(q); }); D.term = D.term.filter(function (t) { return t.paradas.length; }); D.dia[id] = f;
    D.S.forEach(function (d) { if (d.L) { d.L = d.L.filter(q); d.faltan = d.L.length; } if (d.f !== f) return; var r = d.R.filter(function (z) { return z.id === rid; })[0] || (rid ? null : d.R.filter(function (z) { return z.b; })[0]); if (!r) { r = { id: '', c: '', v: '', b: 1, tope: 14, p: 0, x: 0, k: f + '|n', nu: 1 }; d.R.push(r); } r.p++; r.x++; });
  }

  /* ── las rutas de hoy, con la hora estimada de cada parada ── */
  function blq(v) { return D.F.filter(function (f) { return f.bloquea && vh(f.vehiculo) === vh(v); }); }
  function calcula() {
    var y = ahora(), gap = Number(INI.minParada) || 25;
    return D.R.map(function (r) {
      var v = D.V[r.rutaId] || {}, c = D.cams.filter(function (x) { return x.rutaId === r.rutaId; })[0], J = r.jor || {}, cerr = r.no || (J.salida && !J.abierta) || /^(completa|terminada|cerrada)$/.test(v.estado) || /CERRADA|TERMINADA/.test(String(r.estadoRuta || '')), P = r.paradas || [], he = P.filter(function (p) { return p.hecha; }).sort(function (a, b) { return (mm(a.horaHecha) || 0) - (mm(b.horaHecha) || 0); }), pe = P.filter(function (p) { return !p.hecha; });
      var ini = mm(J.salida) || mm(v.salida) || (c && mm(c.inicio)) || (he[0] && mm(he[0].horaHecha)) || null, sale = !!(ini !== null || he.length), b = !sale && !cerr && blq(r.vehiculo).length, hs = mm(r.horaSalida) || mm(INI.salidaHabitual) || 450, sal = sale ? ini || hs : cerr ? hs : Math.max(hs, y + (b ? 15 : 5) > hs + 10 ? y + (b ? 15 : 5) : hs), p0 = pe[0] && mm(pe[0].horaPlan);
      var t = cerr ? (p0 || (he.length ? mm(he[he.length - 1].horaHecha) || y : sal) + gap) : sale ? Math.max(y + 6, he.length || p0 === null ? Math.min(p0 || y + 6, y + 90) : p0) : sal + (p0 !== null && p0 !== undefined && p0 > hs ? p0 - hs : 24);
      var sl = pe.map(function (p, i) { if (i) { var a = mm(pe[i - 1].horaPlan), z = mm(p.horaPlan); t += a !== null && z !== null && z > a ? Math.max(10, Math.min(120, z - a)) : gap; } return t; });
      var o = (E.prueba && E.prueba.r === r.rutaId ? E.prueba.o : r.orden) || pe.map(function (p) { return p.clienteId; }); o = o.filter(function (id) { return pe.some(function (p) { return p.clienteId === id; }); }); pe.forEach(function (p) { if (o.indexOf(p.clienteId) < 0) o.push(p.clienteId); });
      var Pe = o.map(function (id, i) { var p = pe.filter(function (q) { return q.clienteId === id; })[0], q = { p: p, m: sl[i], i: i }, a = mm(p.hDesde), z = mm(p.hHasta); if (p.hTipo === 'estricto' && z !== null) { q.v = [a === null ? 360 : a, z]; q.tarde = !cerr && q.m > z; q.nuevo = !visto('tarde|' + r.rutaId + '|' + id); } return q; });
      var hf = he.length ? mm(he[he.length - 1].horaHecha) : null, seg = c && c.hace ? Math.max(1, Math.round(c.hace / 60)) : 0;
      var est = r.no ? ['gr', 'No sale hoy'] : v.estado === 'terminada' ? ['am', 'Terminó antes'] : v.estado === 'completa' || (!pe.length && he.length) ? ['ve', 'Terminó'] : cerr ? ['gr', 'Cerró la jornada'] : b ? ['ro', 'No puede salir'] : !sale ? (y > hs + 10 ? ['am', 'Debía salir a las ' + h12(hs)] : ['gr', 'Sale a las ' + h12(hs)]) : c && c.sinSenal ? ['am', 'Sin señal hace ' + (seg > 90 ? Math.round(seg / 60) + ' h' : seg + ' min')] : ['ve', c && !c.cerrada ? 'En marcha' : 'En ruta'];
      return { r: r, id: r.rutaId, c: colorDe(r), cam: c && !c.cerrada && !cerr ? c : null, km: Number(J.km) || 0, jo: J.jornadas || [], ab: !!J.abierta, pl: P.length ? '' : r.tipo === 'planta' ? 'Viaje a planta' : r.sinCrear ? 'Recorrido sin ruta' : '', veh: r.no ? '' : J.vehiculo || r.vehiculo, he: he, pe: Pe, n: P.length, sal: sal, fin: cerr ? Math.max(hf || sal, mm(J.llegada) || mm(v.llegada) || 0) : (sl.length ? sl[sl.length - 1] : hf || y) + 38, est: est, b: b ? 1 : 0, no: !!r.no, cerr: !!cerr, sale: sale, tel: String(v.telefono || '').replace(/\D/g, ''), rev: v.revision, kg: he.reduce(function (s, p) { return s + (Number(p.kg) || 0); }, 0) };
    });
  }
  function colorDe(r) { return Planificar2.colorR({ fecha: hoy(), rutas: D.R }, r); }
  function rutas() { dat(); if (E.prueba) return calcula(); return D.X; }
  function tarde(R) { var L = []; R.forEach(function (x) { x.pe.forEach(function (q) { if (q.tarde && q.nuevo) L.push([x, q]); }); }); return L; }
  function tot(R) { var t = { n: 0, he: 0, kg: 0, km: 0, ab: 0 }, ya = {}; R.forEach(function (x) { if (!x.no) t.n += x.n; t.he += x.he.length; t.kg += x.kg; if (x.ab) t.ab = 1; if (!x.jo.some(function (j) { return ya[j]; })) t.km += x.km; /* dos rutas en la misma jornada: sus kilómetros van una vez */ x.jo.forEach(function (j) { ya[j] = 1; }); }); return t; }
  /* los kilómetros son los del odómetro: salen al cerrar la jornada */
  function kmT(t) { return t.km ? num(t.km, 1) + ' km' + (t.ab ? ' en lo ya cerrado' : '') : t.ab ? 'kilómetros al cerrar la jornada' : ''; }
  function hechos(R) { var L = []; R.forEach(function (x) { x.he.forEach(function (p) { var m = mm(p.horaHecha); if (m !== null) L.push([m, p.nombre, pila(x.r.conductor) + ' recogió ' + num(p.kg, 1) + ' kg', x.c]); }); }); return L.sort(function (a, b) { return b[0] - a[0]; }); }
  var A0 = 420, A1 = 780;
  function eje() { var a = 1440, z = 0; D.X.forEach(function (x) { a = Math.min(a, x.sal); z = Math.max(z, x.fin); }); if (z <= a) { a = 420; z = 780; } A0 = Math.max(0, Math.floor((a - 10) / 60) * 60); A1 = Math.min(1440, Math.max(A0 + 240, Math.ceil((z + 5) / 60) * 60)); }

  /* ── qué falta decidir ── */
  function bloq() { return D.X.filter(function (x) { return x.b; }); }
  function abiertas() { return D.F.filter(function (f) { return !f.bloquea && f.estado !== 'en taller' && !visto('falla|' + f.fallaId); }); }
  function porPedir() { return D.ins.filter(function (x) { return !D.ped[String(x.descripcion).trim().toLowerCase()]; }); }
  function term() { return D.term.filter(function (t) { return !visto('term|' + t.rutaId); }); }
  function banda() { if (typeof BQ === 'undefined' || (!BQ.inc && !SQ)) return null; var g = {}, j = {}; try { EcovsaBuzonUno.todos().forEach(function (a) { if (a.con && a.son) { j[a.id] = a.t; a.son.forEach(function (k) { if (k !== a.id) g[k] = 1; }); } }); } catch (e) { } /* 3.168: varias sedes del mismo lugar cerrado, un solo aviso */ return bq38Items_().map(function (x) { return j[x.k] ? Object.assign({}, x, { t: j[x.k] }) : x; }).filter(function (x) { return !g[x.k] && x.k.indexOf('at:') && !(window.EcovsaBuzonUno && EcovsaBuzonUno.oculto(x.k)) && !D.fuera[x.k] && !(x.ptl && x.ptl.programada); }).sort(function (a, b) { return (bn48Urg_(b) ? 1 : 0) - (bn48Urg_(a) ? 1 : 0); }); }
  function cuantos() { var L = banda(); if (L) return L.length; var b = INI.bandeja48; return b ? b.total : 0; }
  function sinRuta() { return D.S.reduce(function (s, d) { return s + d.faltan; }, 0); }
  function semV() { return visto('sem'); }
  function horas() { return D.hor.filter(function (h) { return !visto('hora|' + h.rutaId); }); }
  function pend(id) {
    if (!puede()) return 0; dat();
    return id === 'hoy' ? tarde(D.X).length + term().length : id === 'flota' ? bloq().length + (abiertas().length ? 1 : 0) : id === 'cli' ? (D.venc.length || (puede() && (INI.avisosClientes || []).length) ? 1 : 0) : id === 'sem' ? (sinRuta() && !semV() ? 1 : 0) + horas().length : id === 'bod' ? (porPedir().length ? 1 : 0) : id === 'pla' ? (D.pla.some(function (o) { return o.dias > 7; }) && !visto('pla') ? 1 : 0) : id === 'ban' ? (cuantos() ? 1 : 0) : 0;
  }
  function urg(id) { if (!pend(id)) return false; return id === 'flota' ? !!bloq().length : id === 'hoy' ? !!(tarde(D.X).length || term().length) : id === 'bod' ? porPedir().some(function (x) { return x.stock < x.minimo; }) : id === 'ban' ? (banda() || []).some(function (x) { return x.g === 'urg'; }) || !!(INI.bandeja48 && !BQ.inc && INI.bandeja48.urgentes) : false; }
  function areas() { return E.ord.filter(function (id) { return puede() || LEE.indexOf(id) >= 0; }); }
  function faltan() { return PRIO.filter(function (id) { return pend(id); }); }

  /* ── clientes: cada punto es uno ── */
  var GRU = ['Vencidos', 'Esta semana', 'La semana que viene', 'Más adelante', 'Nuevos', 'Sin fecha'];
  function clientes() {
    var m = D.md; if (!m || !m.clientes) return []; if (D.C) return D.C; var h = hoy(), dom = iso(lunes(h), 6), Q = {}; D.venc.forEach(function (c) { Q[c.clienteId] = c; });
    D.C = m.clientes.concat(m.sinUbicacion || []).map(function (c) { var e = D.dia[c.id], p = e || c.proxima, g = e ? (e <= dom ? 1 : e <= iso(dom, 7) ? 2 : 3) : c.estado === 'nuevo' ? 4 : !p || c.estado === 'fuera' ? 5 : p < h || c.estado === 'atrasado' ? 0 : p <= dom ? 1 : p <= iso(dom, 7) ? 2 : 3; return { id: c.id, n: c.nombre, z: may(String(c.zona || 'Sin zona').toLowerCase().replace(/(^|\s)\S/g, function (s) { return s.toUpperCase(); })), g: g, f: String(c.frec || '').toLowerCase(), pr: p, ul: c.ultima, va: e, v: Q[c.id] }; });
    var Z = {}; D.C.forEach(function (c) { Z[c.z] = (Z[c.z] || 0) + 1; }); D.Z = Object.keys(Z).sort(function (a, b) { return Z[b] - Z[a]; }); if (D.Z.length > 9) { var ot = D.Z.slice(8); D.Z = D.Z.slice(0, 8).concat('Otras zonas'); D.C.forEach(function (c) { if (ot.indexOf(c.z) >= 0) { c.zr = c.z; c.z = 'Otras zonas'; } }); }
    return D.C;
  }

  /* ── piezas ── */
  function vacio(t, b) { return '<div class="t-va"><i>' + I.ok + '</i><p>' + t + '</p>' + (b || '') + '</div>'; }
  function espera(t, k) { return '<p class="t-ay t-esp">' + (X.mal[k] ? 'No se pudo consultar. ' + bot('pn-b chico', ax("otra('" + k + "')"), 'Reintentar') : '<i></i>' + t) + '</p>'; }
  function lista(L) { return L.length ? '<ol class="t-ev">' + L.map(function (e) { return '<li style="--c:' + e[3] + '"><time>' + h12(e[0]) + '</time><i></i><span><b>' + esc(e[1]) + '</b><small>' + esc(e[2]) + '</small></span></li>'; }).join('') + '</ol>' : '<p class="t-ay">Todavía no hay paradas hechas.</p>'; }
  function px(m) { return ((Math.max(A0, Math.min(A1, m)) - A0) / (A1 - A0) * 100).toFixed(2) + '%'; }
  function carriles(R, viva) {
    var y = ahora(), h = '', paso = (A1 - A0) / 60 > (viva ? 12 : 8) ? 120 : 60; for (var m = A0; m <= A1; m += paso) h += '<small style="left:' + px(m) + '">' + h12(m).split(':')[0] + '</small>'; var mv = viva && puede();
    return '<div class="t-ca' + (viva ? ' gr' : '') + '">' + R.map(function (x) {
      var sel = E.par && E.par[0] === x.id ? E.par[1] : 0, L = [x.sal, x.no ? x.sal : x.fin], ay = x.cerr ? L[1] : x.sale ? Math.min(y, L[1]) : L[0];
      return '<div class="fi' + (x.no ? ' no' : '') + '" style="--c:' + x.c + '" data-r="' + esc(x.id) + '"><div class="nb"><b>' + esc(pila(x.r.conductor) || 'Sin conductor') + '</b><small>' + esc(x.veh) + (x.pl ? ' · ' + x.pl.toLowerCase() : '') + '</small><em class="' + x.est[0] + '">' + x.est[1] + '</em></div><div class="pi"><u style="left:' + px(L[0]) + ';right:calc(100% - ' + px(L[1]) + ')"></u><u class="a" style="left:' + px(L[0]) + ';right:calc(100% - ' + px(ay) + ')"></u>' +
        x.pe.map(function (q) { return q.v && viva && !x.cerr ? '<s class="' + (q.tarde ? 'bad' : '') + '" style="left:' + px(q.v[0]) + ';right:calc(100% - ' + px(q.v[1]) + ')"></s>' : ''; }).join('') +
        x.he.map(function (p) { var hm = mm(p.horaHecha), q = hm === null ? x.sal : hm, t = p.nombre + (hm === null ? ', hecha' : ', hecha a las ' + H(hm)); return viva ? '<button type="button" class="p he' + (sel === p.clienteId ? ' on' : '') + '" data-q="' + p.clienteId + '" style="left:' + px(q) + '" onclick="' + ax("parada('" + att(x.id) + "'," + p.clienteId + ')') + '" aria-label="' + esc(t) + '" title="' + esc(t) + '"></button>' : '<i class="p he" style="left:' + px(q) + '"></i>'; }).join('') +
        x.pe.map(function (q) { var t = q.p.nombre + (x.cerr ? ', sin hacer' : ', cerca de las ' + H(q.m)); return viva ? '<button type="button" class="p' + (q.tarde ? ' bad' : '') + (x.cerr ? ' sh' : '') + (sel === q.p.clienteId ? ' on' : '') + '" data-q="' + q.p.clienteId + '"' + (mv && !x.cerr ? ' data-pt="' + q.p.clienteId + '"' : '') + ' style="left:' + px(q.m) + '" onclick="' + ax("parada('" + att(x.id) + "'," + q.p.clienteId + ')') + '" aria-label="' + esc(t) + '" title="' + esc(t) + '"></button>' : '<i class="p' + (q.tarde && q.nuevo ? ' bad' : '') + (x.cerr ? ' sh' : '') + '" style="left:' + px(q.m) + '"></i>'; }).join('') + '</div></div>';
    }).join('') + '<div class="ej"><div>' + h + (y >= A0 && y <= A1 ? '<b style="left:' + px(y) + '"><span>' + h12(y) + '</span></b>' : '') + '</div></div></div>';
  }
  /* los días que vienen, para ponerle fecha a un cliente con un toque */
  function dias(fn) { return '<div class="t-di" role="group" aria-label="Pasar a buscarlo el">' + D.S.map(function (d) { var l = d.R.reduce(function (s, r) { return s + Math.max(0, r.tope - r.p); }, 0), no = d.fer || (d.R.length && !l); return '<button type="button"' + (no ? ' disabled' : '') + ' onclick="' + ax(fn(d.f)) + '"><b>' + may(diaT(d.f)) + ' ' + Number(d.f.slice(8)) + '</b><small>' + (d.fer ? 'feriado' : !d.R.length ? 'abre ruta' : l ? (l === 1 ? 'cabe 1' : 'caben ' + l) : 'llena') + '</small></button>'; }).join('') + '</div>'; }

  /* ── las ocho áreas: qué dice cerrada (tx, s, v) y qué herramienta trae abierta (p) ── */
  var AR = {
    hoy: function (R) {
      var t = tot(R), T = tarde(R), Q = term(), fin = R.length && R.every(function (x) { return x.cerr; });
      if (!R.length) return { tx: 'Hoy no hay rutas', s: D.S[0] && D.S[0].R.length ? 'La próxima sale ' + diaL(D.S[0].f) : 'Nada publicado para hoy', v: mapaH(), p: function () { return (Q.length ? quedaron(Q) : '') + vacio('Hoy no hay rutas publicadas.', puede() ? bot('pn-b', ax("ir('sem')"), 'Abrir Planificar') : ''); } };
      return { tx: t.n ? t.he + ' de ' + t.n + ' paradas hechas' : R[0].pl || 'Sin paradas hoy', s: puede() && T.length ? (T.length === 1 ? 'Un cliente quedaría' : T.length + ' clientes quedarían') + ' fuera de su horario' : puede() && Q.length ? 'Quedaron paradas sin hacer' : (fin && INI.terminoA ? 'Terminó a las ' + H(mm(INI.terminoA)) + '. ' : '') + num(t.kg, 1) + ' kg recogidos' + (kmT(t) ? ' · ' + kmT(t) : ''), v: mapaH() + carriles(R), p: function () {
        if (!E.par || !R.some(function (x) { return x.id === E.par[0]; })) { var a = T[0] || null, x = a ? a[0] : R.filter(function (z) { return z.pe.length && !z.cerr; })[0] || R.filter(function (z) { return z.n; })[0]; E.par = x ? [x.id, a ? a[1].p.clienteId : x.pe[0] && !x.cerr ? x.pe[0].p.clienteId : x.he.length ? x.he[x.he.length - 1].clienteId : x.pe[0].p.clienteId] : null; }
        return (Q.length ? quedaron(Q) : '') + '<p class="t-ay">' + (puede() && !fin ? 'Toca una parada para verla, o arrástrala sobre su línea para cambiarle el turno.' : 'Toca una parada para verla.') + '</p><div class="t-ho' + (E.gran ? ' gran' : '') + '">' + mapaH(1) + carriles(R, 1) + '<div id="t-ficha">' + ficha(R) + '</div><div class="t-ap"><h4>Acaba de pasar</h4>' + lista(hechos(R).slice(0, 3)) + '</div></div>'; } };
    },
    flota: function () {
      var B = bloq(), f = abiertas(), F = camiones(), z = D.F.filter(function (x) { return x.bloquea; })[0], b = B[0], hr = D.X.filter(function (x) { return !x.no; }).length;
      return { tx: B.length > 1 ? B.length + ' camiones no pueden salir' : b ? b.r.vehiculo + ' no puede salir' : f.length ? (f.length === 1 ? 'Una falla leve abierta' : f.length + ' fallas leves abiertas') : z ? z.vehiculo + (z.estado === 'en taller' ? ' en taller' : ' por reparar') : 'Los camiones están listos', s: b ? 'La ruta de ' + pila(b.r.conductor) + ' sale a las ' + H(mm(b.r.horaSalida) || b.sal) : f.length ? (f.length === 1 ? f[0].vehiculo + ' puede salir' : 'Ninguna impide salir') : hr ? 'Todas las rutas de hoy tienen camión' : 'Hoy no hay rutas',
        v: '<div class="v-fl">' + F.slice(0, 6).map(function (c) { return '<span class="' + c.k + '"><i></i>' + esc(c.v) + '<small>' + (c.x.length ? esc(pila(c.x[0].r.conductor)) : c.e) + '</small></span>'; }).join('') + '</div>', p: function () {
          var lib = F.some(function (c) { return c.libre; });
          return (b ? '<p class="t-ay">' + (lib ? 'Arrastra la ruta de ' + esc(pila(b.r.conductor)) + ' al camión que esté libre, o elige qué hacer abajo.' : 'No hay otro camión libre. Elige qué hacer abajo.') + '</p>' : '') + '<div class="t-fl">' + F.map(function (c) {
            return '<section class="' + c.k + (c.libre && b ? ' de' : '') + '"' + (c.libre ? ' data-de="' + esc(c.v) + '"' : ' data-ocu="' + esc(c.v) + '"') + '><header><b>' + esc(c.v) + '</b><em class="' + c.k + '">' + c.e + '</em></header><div class="hu">' + (c.x.length ? c.x.map(function (x) { var mu = x.b && lib; return (mu ? '<button type="button" class="ru mu" data-arr="r:' + esc(x.id) + '" style="--c:' + x.c + '" onclick="' + ax("otro('" + att(x.id) + "')") + '">' + K.asa : '<div class="ru" style="--c:' + x.c + '">') + '<span><b>Ruta de ' + esc(pila(x.r.conductor)) + '</b><small>' + (x.he.length ? x.he.length + ' de ' + x.n + ' paradas' : n(x.n, 'parada', 'paradas') + (x.cerr ? '' : ', sale ' + h12(x.sal))) + '</small></span>' + (mu ? '</button>' : '</div>'); }).join('') : '<span class="va">' + (c.libre && b ? 'Suelta aquí la ruta' : 'Sin ruta hoy') + '</span>') + '</div><small class="rv">' + c.rv + '</small></section>'; }).join('') + '</div>' + (X.fl || !X.mal.fl ? '' : espera('', 'fl')) + fallas(); } };
    },
    sem: function () {
      var S = D.S, q = sinRuta(), m = S[0], mp = m ? m.R.reduce(function (s, r) { return s + r.p; }, 0) : 0, mx = Math.max.apply(0, S.map(function (d) { return d.faltan + d.R.reduce(function (s, r) { return s + r.p; }, 0); }).concat(12)), listo = S.every(function (d) { return d.L; });
      return { tx: m ? may(diaL(m.f).replace(/^el /, '')) + ', ' + (mp ? n(mp, 'parada', 'paradas') : 'sin ruta') : 'Sin días por delante', s: q ? n(q, 'cliente sin ruta', 'clientes sin ruta') + ' en estos días' : 'Todos tienen ruta en estos días', v: '<div class="v-se">' + S.map(function (d) { return '<span><i>' + (d.faltan ? '<u class="w" style="height:' + d.faltan / mx * 100 + '%"></u>' : '') + d.R.map(function (r) { return '<u style="height:' + r.p / mx * 100 + '%;--c:' + colS(d, r) + '"></u>'; }).join('') + '</i>' + diaT(d.f) + '</span>'; }).join('') + '</div>', p: function () {
        var pu = puede(), re = pu && listo && q;
        return (pu ? manana1() : '') + (pu ? '<p class="t-ay">' + (!listo ? '' : q ? 'Arrastra cada cliente a una ruta, o tócalo y luego toca la ruta.' : 'No queda nadie sin ruta en estos días.') + (re ? bot('pn-b chico', ax('reparte()'), I.chispa + 'Repartirlos con Eco') + (semV() ? '' : bot('pn-b chico', ax("manana('sem')"), 'Recordármelo mañana')) : '') + '</p>' + (listo ? '' : espera('Buscando quién falta…', 'plan')) : '') + '<div class="t-se' + (E.chip ? ' el' : '') + '" style="--d:' + S.length + '">' + S.map(function (d) {
          var p = d.R.reduce(function (s, r) { return s + r.p; }, 0), L = (d.L || []).slice(0, E.todos ? 99 : 7), ot = (d.L || []).length - L.length;
          return '<section><header><b>' + may(diaT(d.f)) + ' ' + Number(d.f.slice(8)) + '</b><small>' + (d.fer ? esc(d.fer) : p ? n(p, 'parada', 'paradas') : 'Sin rutas') + '</small></header>' + d.R.map(function (r) { var ll = r.p >= r.tope, c = Math.min(28, Math.max(r.tope, r.p)); return '<div class="ru' + (r.b ? ' bo' : '') + (ll ? ' ll' : '') + '" style="--c:' + colS(d, r) + '" data-de="' + esc(r.k) + '"' + (pu ? ' role="button" tabindex="0" onclick="' + ax("suelta('" + att(r.k) + "')") + '"' : '') + '><b>' + (esc(pila(r.c)) || 'Ruta nueva') + '<small>' + esc(r.v) + (r.b ? (r.v ? ', ' : '') + 'borrador' : '') + '</small></b><span class="ce">' + Array.from({ length: c }, function (_, i) { return '<i class="' + (i < r.p ? 'l' : '') + (i >= r.p - r.x && i < r.p ? ' cae' : '') + '"></i>'; }).join('') + '</span><small>' + (ll ? r.p + ', está llena' : r.p + ', ' + (r.tope - r.p === 1 ? 'cabe 1 más' : 'caben ' + (r.tope - r.p) + ' más')) + '</small></div>'; }).join('') +
            (pu && !d.R.length && d.L && !d.fer ? '<div class="ru bo t-nv" data-de="' + d.f + '|n" role="button" tabindex="0" onclick="' + ax("suelta('" + d.f + "|n')") + '">' + K.mas + '<span>Ruta nueva<small>Suelta aquí al primero</small></span></div>' : '') +
            (d.faltan ? '<div class="si"><small>Sin ruta' + (d.L ? '' : ': ' + d.faltan) + '</small>' + L.map(function (s) { return '<button type="button" class="ch' + (E.chip === s.id ? ' on' : '') + '" data-arr="c:' + s.id + '" aria-pressed="' + (E.chip === s.id) + '" onclick="' + ax('chip(' + s.id + ')') + '">' + K.asa + '<span>' + esc(s.n) + '</span></button>'; }).join('') + (ot > 0 ? bot('pn-b chico', ax('masL()'), 'Ver ' + ot + ' más') : '') + '</div>' : '') + '</section>'; }).join('') + '</div>'; } };
    },
    cli: function () {
      var q = D.venc, C = clientes(), pu = puede(), av = pu ? INI.avisosClientes || [] : [], ir = function (id, t) { return bot('pn-b chico', ax('fichaC(' + id + ')'), t); };
      return { tx: q.length && pu ? n(q.length, 'vencido sin ruta', 'vencidos sin ruta') : av.length ? n(av.length, 'cliente por decidir', 'clientes por decidir') : pu ? 'Todos tienen fecha' : C.length + ' clientes activos', s: C.length ? C.length + ' activos' : 'Consultando…', v: '<div class="v-cl" aria-hidden="true">' + C.slice(0, 160).map(function (c) { return '<i class="' + (c.v ? 'bad' : c.g <= 1 ? 'to' : '') + '"></i>'; }).join('') + '</div>', p: function () {
        var L = E.todos ? q : q.slice(0, 5);
        return (av.length ? '<div class="t-qu"><h4>¿Vuelven al servicio?</h4><div class="t-ve">' + av.map(function (c) { return '<section><div><b>' + esc(c.cliente) + '</b><small>' + (c.que === 'pago' ? 'Estaba suspendido por falta de pago y Cobros ya no le registra deuda' : 'Está en pausa sin fecha de regreso' + (c.desde ? ' desde el ' + Number(c.desde.slice(8)) + '/' + Number(c.desde.slice(5, 7)) : '')) + '</small></div>' + ir(c.clienteId, 'Decidir') + '</section>'; }).join('') + '</div></div>' : '') +
          (q.length && pu ? '<div class="t-ve">' + L.map(function (c) { return '<section><div><b>' + esc(c.cliente) + '</b><small>' + (c.frecuencia ? may(c.frecuencia.toLowerCase()) + '. ' : '') + (c.sinRecoger ? 'El camión fue ' + n(c.sinRecoger, 'vez', 'veces') + ' y no se pudo recoger' : 'Debió ser hace ' + n(c.dias, 'día', 'días')) + '</small>' + (c.sinRecoger ? ' ' + bot('t-dec', ax('fichaC(' + c.clienteId + ')'), 'Decidir en Clientes') : '') + '</div>' + dias(function (f) { return 'ponV(' + c.clienteId + ",'" + f + "')"; }) + '</section>'; }).join('') + (q.length > L.length ? bot('pn-b chico', ax('masL()'), 'Ver los ' + q.length) : '') + '</div>' : '') +
          (C.length ? '<div class="t-cb"><h4>Los ' + C.length + ' clientes</h4>' + U.seg('t-ag', [['cuando', 'Por cuándo les toca'], ['zona', 'Por zona']], E.grupo, ax('grupo'), 'Agrupar') + '</div><div class="t-pu" id="t-pu">' + puntos() + '</div><div id="t-cl">' + puntoF() + '</div>' : espera('Consultando los clientes…', 'mapa')); } };
    },
    bod: function () {
      var N = porPedir(), f = N.length, peor = N.slice().sort(function (a, b) { return a.stock / (a.minimo || 1) - b.stock / (b.minimo || 1); })[0], Y = D.ins;
      return { tx: f ? n(f, 'insumo en el mínimo', 'insumos en el mínimo') : Y.length ? 'Pedido en camino' : 'Nada en el mínimo', s: f ? 'Lo más corto es ' + may(String(peor.descripcion).toLowerCase()) : Y.length ? n(Y.length, 'producto pedido', 'productos pedidos') : 'La bodega tiene lo que necesita', v: Y.length ? '<div class="v-bo">' + Y.slice(0, 4).map(function (x) { var t = Math.max(x.minimo * 2.2, x.stock, 1), p = pedido(x); return '<span><small>' + esc(may(String(x.descripcion).toLowerCase())) + '</small><i><u class="' + (x.stock < x.minimo ? 'bad' : 'warn') + '" style="width:' + x.stock / t * 100 + '%"></u>' + (p ? '<u class="pe" style="width:' + Math.min(100 - x.stock / t * 100, p.cant / t * 100) + '%"></u>' : '') + '<s style="left:' + x.minimo / t * 100 + '%"></s></i></span>'; }).join('') + '</div>' : '<div class="v-ok">' + I.ok + '</div>', p: function () {
        if (!Y.length) return vacio('Ningún insumo está en el mínimo.');
        return '<p class="t-ay">' + (f ? 'La raya marca el mínimo. Ajusta cuánto pedir y mira hasta dónde llega.' : 'La requisición quedó hecha. Lo rayado es lo que viene en camino.') + '</p><ul class="t-bo">' + Y.map(function (x, i) { var p = pedido(x); return '<li data-i="' + i + '"><div><b>' + esc(x.descripcion) + '</b><small>Hay ' + num(x.stock, 1) + ', el mínimo es ' + num(x.minimo, 1) + (p && p.f ? '. Pedido ' + hace(p.f) : '') + '</small></div><div class="ba">' + barra(x, p ? p.cant : cant(x)) + '</div><div class="t-ps">' + (p ? '' : bot('pn-ic', ax('pide(' + i + ',-1)'), K.menos, ' aria-label="Pedir menos ' + esc(x.descripcion) + '"')) + '<output>' + num(p ? p.cant : cant(x)) + '</output>' + (p ? '' : bot('pn-ic', ax('pide(' + i + ',1)'), K.mas, ' aria-label="Pedir más ' + esc(x.descripcion) + '"')) + '<small>' + esc(String(x.unidad || (p ? 'pedidos' : 'unidades')).toLowerCase()) + '</small></div></li>'; }).join('') + '</ul>' + (f ? '<div class="t-ac">' + bot('pn-b pri', ax('pedir()'), pedirT(), ' id="t-pedir"' + (/^Nada/.test(pedirT()) ? ' disabled' : '')) + '</div>' : ''); } };
    },
    pla: function () {
      var O = D.pla, kt = O.reduce(function (s, o) { return s + o.kg; }, 0), nr = O.reduce(function (s, o) { return s + o.recibos; }, 0), des = O.map(function (o) { return o.desde; }).filter(Boolean).sort()[0];
      return { tx: kt ? num(kt, 1) + ' kg por entregar' : 'Todo entregado', s: kt ? 'Lo más viejo es ' + (dif(des, hoy()) < 7 ? (dif(des, hoy()) ? 'del ' + nomD(des) : 'de hoy') : 'de ' + hace(des)) : 'No hay nada sin acta', v: O.length ? '<div class="v-pl">' + O.slice(0, 4).map(function (o, i) { return '<i style="flex:' + Math.max(o.kg, kt * .14) + '" class="' + (i ? 'b' : '') + '">' + esc(pila(o.operador)) + '</i>'; }).join('') + '</div>' : '<div class="v-ok">' + I.ok + '</div>', p: function () {
        if (!kt) return vacio('Todo lo recogido ya tiene su acta.'); var L = X.rec, g = {}; (L || []).forEach(function (r) { var k = r.conductor || 'Sin conductor'; (g[k] = g[k] || []).push(r); });
        return '<div class="t-pl"><div class="to"><strong>' + num(kt, 1) + '</strong><span>kg sin acta de entrega<small>' + n(nr, 'recibo', 'recibos') + ' de ' + n(O.length, 'conductor', 'conductores') + '</small></span></div><p class="t-ay">Cada bloque es un recibo y su tamaño son los kilos. El acta la hace el conductor al entregar, con la firma de quien recibe.</p>' + (L ? Object.keys(g).map(function (k) { return '<h4>' + esc(k) + '</h4><div class="bl">' + g[k].slice(0, 40).map(function (r) { return '<button type="button" style="flex:' + Math.max(1, r.kg) + ' 1 ' + Math.min(260, 74 + r.kg * 3) + 'px"' + (r.recibo ? ' onclick="' + ax("recibo('" + att(r.recibo) + "')") + '"' : ' disabled') + '><b>' + num(r.kg, 1) + ' kg</b><small>' + esc(r.cliente) + '</small></button>'; }).join('') + '</div>'; }).join('') : espera('Buscando los recibos…', 'rec')) + '<div class="t-ac">' + bot('pn-b pri', ax("ir('sem')"), 'Programar la entrega') + (pend('pla') ? bot('pn-b', ax("manana('pla')"), 'Recordármelo mañana') : '') + '</div></div>'; } };
    },
    ban: function () {
      var B = banda(), c = B ? B.length : cuantos(), b = INI.bandeja48 || {}, z = B && (B.filter(function (x) { return x.k === E.msj; })[0] || B[0]), u = B ? B.filter(bn48Urg_).length : (b.urgentes || 0) + (b.vencidas || 0), Z = window.EcovsaBuzonUno; if (Z && Z.listo()) { c = Z.contar(); u = Z.urgentes(); }
      var pt = [[b.visitas, 'Visitas por programar'], [b.fumigacion, 'Fumigaciones'], [(b.conductores || 0) + (b.urgentes || 0), 'De los conductores'], [b.mensajes, 'Mensajes']].filter(function (x) { return x[0]; });
      return { tx: c ? n(c, 'cosa espera', 'cosas esperan') : 'Buzón al día', s: c ? (u ? n(u, 'urgente o fuera de plazo', 'urgentes o fuera de plazo') : 'Ninguna es urgente') : 'Nada por atender', v: '<div class="v-ba">' + (c && B ? B.slice(0, 3).map(function (x) { return '<span>' + esc(may(x.t)) + '</span>'; }).join('') : c ? pt.slice(0, 3).map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('') : '<span>Sin pendientes</span>') + '</div>', p: function () {
        if (!B) return espera('Abriendo el Buzón…', 'ban'); if (!B.length) return vacio('No queda nada por atender.');
        var L = E.todos ? B : B.slice(0, 7); if (L.indexOf(z) < 0) L = L.concat(z);
        return '<div class="t-ba"><div class="li" role="tablist" aria-label="Lo que espera">' + L.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === z) + '"' + (bn48Urg_(x) ? ' class="ur"' : '') + ' onclick="' + ax("msj('" + att(x.k) + "')") + '"><b><span>' + esc(may(x.t)) + '</span></b><span>' + esc(x.o || '') + '</span></button>'; }).join('') + (B.length > L.length ? bot('pn-b chico', ax('masL()'), 'Ver las ' + B.length) : '') + '</div><article><small>' + esc(z.o || '') + '</small><h4>' + esc(may(z.t)) + '</h4><p>' + esc(z.s || '') + '</p>' + plazo(z) + '<div class="t-ac">' + banB(z) + '</div></article></div>'; } };
    },
    cue: function () {
      var m = X.ind.mes, a = (m || INI).indicadores.actual, L = (a.kgDia || []).slice(-26), mx = Math.max.apply(0, L.map(function (d) { return d.kg; }).concat(1)), et = m || INI_PER === 'mes' ? 'este mes' : INI_PER === 'anio' ? 'este año' : 'esta semana';
      return { tx: num(a.kg) + ' kg ' + et, s: num(a.km) + ' km y B/. ' + num(a.monto) + ' de combustible', v: '<div class="v-cu" aria-hidden="true">' + L.map(function (d) { return '<i class="' + (d.fecha === hoy() ? 'u' : '') + '" style="height:' + d.kg / mx * 100 + '%"></i>'; }).join('') + '</div>', p: function () { return '<div class="t-cb"><h4>' + perT() + '</h4>' + U.seg('t-pe', [['semana', 'Semana'], ['mes', 'Mes'], ['anio', 'Año']], E.per, ax('periodo'), 'Período') + '</div><div id="t-cu">' + cuentas() + '</div>'; } };
    }
  };
  /* un cliente con horario fijo que mañana quedaría tarde: se arregla en el Día de Planificar */
  function manana1() { var L = horas(); return L.length ? '<div class="t-fa t-hm">' + L.map(function (h) { var x = h.riesgo[0], id = att(h.rutaId); return '<section class="am">' + I.reloj + '<div><b>' + (h.riesgo.length > 1 ? h.riesgo.length + ' clientes llegarían' : esc(x.cliente) + ' llegaría') + ' fuera de horario ' + diaL(h.fecha) + '</b><small>' + (h.riesgo.length > 1 ? h.riesgo.map(function (z) { return esc(z.cliente); }).join(', ') : 'Recibe solo hasta las ' + H(mm(x.hasta)) + ' y va de ' + x.puesto + '.º con ' + esc(pila(h.conductor))) + '.</small></div><span>' + bot('pn-b chico', ax("ajusta('" + id + "')"), 'Ajustar el orden') + bot('pn-b chico', ax("manana('hora|" + id + "','Se queda en ese orden')"), 'Dejarlo así') + '</span></section>'; }).join('') + '</div>' : ''; }
  function colS(d, r) { return r.nu ? '#5b7aa6' : Planificar2.colorR({ fecha: d.f, rutas: d.R.filter(function (x) { return x.id; }).map(function (x) { return { rutaId: x.id }; }) }, { rutaId: r.id }); }

  /* ── hoy: lo que quedó sin hacer y la ficha de una parada ── */
  function quedaron(Q) {
    return '<div class="t-qu">' + Q.map(function (t) { var P = t.paradas, ids = P.map(function (p) { return p.clienteId; }).join('.'); return '<h4>' + n(P.length, 'parada quedó', 'paradas quedaron') + ' sin hacer <small>Ruta de ' + esc(pila(t.conductor)) + ', ' + (t.fecha === hoy() ? 'hoy' : hace(t.fecha) + ', el ' + nomD(t.fecha)) + (t.motivo ? '. ' + esc(t.motivo) : '') + '</small></h4><div class="t-ve">' + P.slice(0, E.todos ? 99 : 4).map(function (p) { return '<section><div><b>' + esc(p.cliente) + '</b></div>' + dias(function (f) { return 'ponV(' + p.clienteId + ",'" + f + "')"; }) + '</section>'; }).join('') + '</div><div class="t-ac">' + (P.length > 4 && !E.todos ? bot('pn-b chico', ax('masL()'), 'Ver las ' + P.length) : '') + (P.length > 1 && D.S[0] ? bot('pn-b chico', ax("todas('" + ids + "')"), 'Ponerlas todas ' + diaL(D.S[0].f)) : '') + bot('pn-b chico', ax("manana('term|" + att(t.rutaId) + "')"), 'Recordármelo mañana') + '</div>'; }).join('') + '</div>';
  }
  function llama(x) { return x.tel ? '<a class="pn-b" href="tel:' + x.tel + '">' + K.tel + 'Llamar a ' + esc(pila(x.r.conductor)) + '</a>' : ''; }
  function ficha(R) {
    if (!E.par) return '<p class="t-ay">Esta ruta no tiene paradas.</p>'; var x = R.filter(function (r) { return r.id === E.par[0]; })[0]; if (!x) return '';
    var id = E.par[1], q = x.pe.filter(function (z) { return z.p.clienteId === id; })[0], p = q ? q.p : x.he.filter(function (z) { return z.clienteId === id; })[0]; if (!p) return '';
    var pr = E.prueba && E.prueba.r === x.id, pu = puede(), c = '<div class="t-pf" style="--c:' + x.c + '"><small><i></i>' + esc(pila(x.r.conductor)) + ', parada ' + (q ? x.he.length + q.i + 1 : x.he.indexOf(p) + 1) + ' de ' + x.n + '</small><h4>' + esc(p.nombre) + '</h4>';
    if (!q) return c + '<p>' + (mm(p.horaHecha) === null ? 'Hecha hoy' : 'Hecha a las ' + H(mm(p.horaHecha))) + '. Se recogieron ' + num(p.kg, 1) + ' kg.</p><div class="t-ac">' + (p.recibo && p.recibo !== true ? bot('pn-b', ax("recibo('" + att(p.recibo) + "')"), 'Ver el recibo') : '') + llama(x) + '</div></div>';
    if (x.cerr) return c + '<p>' + (x.no ? 'Hoy no sale esta ruta.' : 'Quedó sin hacer.') + '</p><div class="t-ac">' + llama(x) + '</div></div>';
    c += '<p>' + (q.v ? (q.tarde ? '<b class="bad">Llegaría a las ' + H(q.m) + '</b> y recibe solo hasta las ' + H(q.v[1]) + '.' : '<b class="ok">Llegaría a las ' + H(q.m) + '</b>, dentro de su horario, que cierra a las ' + H(q.v[1]) + '.') : 'Llegaría cerca de las ' + H(q.m) + '.') + (pr ? ' A ' + esc(pila(x.r.conductor)) + ' le cambia el orden en su teléfono.' : '') + '</p>'; if (!pu) return c + '</div>';
    return c + '<div class="t-ac">' + bot('pn-b' + (q.tarde && q.i && !pr ? ' pri' : ''), ax('corre(-1)'), I.izq + 'Una antes', q.i ? '' : ' disabled') + bot('pn-b', ax('corre(1)'), 'Una después' + I.der, q.i < x.pe.length - 1 ? '' : ' disabled') + (pr ? bot('pn-b pri', ax('guardaOrden()'), 'Guardar el nuevo orden') + bot('pn-b', ax('sinPrueba()'), 'Dejarlo como estaba') : (q.tarde && q.nuevo ? bot('pn-b', ax('asi()'), 'Dejarlo así') : '') + llama(x)) + '</div></div>';
  }

  /* ── flota ── */
  function camiones() {
    var V = {}, L = [], ag = function (v, rev) { var k = vh(v); if (!k) return; if (!V[k]) { V[k] = { v: v }; L.push(V[k]); } if (rev) V[k].rev = rev; };
    ((X.fl && X.fl.flota) || []).forEach(function (c) { ag(c.vehiculo, c.revision); }); D.X.forEach(function (x) { ag(x.r.vehiculo, x.rev); }); D.F.forEach(function (f) { ag(f.vehiculo); }); D.libres.forEach(function (v) { ag(v); });
    return L.map(function (c) {
      var k = vh(c.v), x = D.X.filter(function (r) { return !r.no && vh(r.r.vehiculo) === k; }), f = D.F.filter(function (z) { return vh(z.vehiculo) === k; }), b = f.filter(function (z) { return z.bloquea; }), ta = f.some(function (z) { return z.estado === 'en taller'; }), a = x.filter(function (r) { return !r.cerr; })[0];
      c.x = x; c.libre = !a && !b.length && !ta; c.k = a && a.sale ? 've' : b.length && b[0].estado !== 'en taller' ? 'ro' : ta ? 'am' : a ? 've' : 'gr'; c.e = a && a.sale ? 'En ruta' : ta ? 'En taller' : b.length ? 'Bloqueado' : a ? 'Listo' : x.length ? 'Terminó' : 'Libre';
      c.rv = c.rev ? 'Revisado hoy a las ' + H(mm(c.rev.hora) || 0) + (c.rev.fallas ? ', ' + n(c.rev.fallas, 'falla', 'fallas') : '') : 'Sin revisión hoy'; return c;
    }).sort(function (a, b) { return (b.x.length ? 1 : 0) - (a.x.length ? 1 : 0); });
  }
  function fallas() {
    var L = D.F.slice().sort(function (a, b) { return (b.bloquea ? 2 : 0) - (a.bloquea ? 2 : 0) + (a.estado === 'en taller' ? 1 : 0) - (b.estado === 'en taller' ? 1 : 0); });
    return L.length ? '<h4 class="mt">Fallas abiertas</h4><div class="t-fa">' + L.map(function (f) {
      var id = att(f.fallaId), x = D.X.filter(function (r) { return r.b && vh(r.r.vehiculo) === vh(f.vehiculo); })[0], ta = f.estado === 'en taller', q = [f.que, f.nota].filter(Boolean).join('. ').replace(/\.+$/, '');
      return '<section class="' + (f.bloquea ? 'ro' : 'am') + '">' + K.llave + '<div><b>' + esc(f.vehiculo) + ', ' + esc(String(f.punto || 'falla').toLowerCase()) + '</b><small>' + (q ? esc(q) + '. ' : '') + (ta ? 'Está en taller.' : (f.autorizada ? 'Sale autorizado, falta repararla. ' : f.bloquea ? 'No puede salir así. ' : '') + 'La reportó ' + esc(pila(f.conductor) || 'el conductor') + ' ' + (f.fecha ? hace(f.fecha) : 'hoy') + (f.hora && f.fecha === hoy() ? ' a las ' + H(mm(f.hora)) : '') + '.') + '</small>' + (E.razon === f.fallaId ? '<form onsubmit="' + ax("autoriza(this,'" + id + "')") + ';return false"><input name="r" required minlength="4" maxlength="200" placeholder="¿Por qué puede salir así?" aria-label="Por qué puede salir así"><button class="pn-b pri">Autorizar</button></form>' : '') + '</div><span>' +
        (ta || !f.bloquea ? bot('pn-b chico', ax("falla('" + id + "','resuelta')"), ta ? 'Ya está reparado' : 'Ya está resuelta') : '') + (ta ? '' : bot('pn-b chico', ax("falla('" + id + "','taller')"), 'Mandar a taller')) + (f.bloquea && !ta ? bot('pn-b chico', ax("razon('" + id + "')"), 'Autorizar así') : '') + (x ? bot('pn-b chico', ax("nosale('" + att(x.id) + "','" + id + "')"), 'No sale hoy') : '') + (!f.bloquea && !ta && !visto('falla|' + f.fallaId) ? bot('pn-b chico', ax("manana('falla|" + id + "')"), 'Mañana') : '') + '</span></section>'; }).join('') + '</div>' : '<p class="t-ay mt">No hay fallas abiertas.</p>';
  }

  /* ── clientes, bodega y bandeja ── */
  function puntos() {
    var C = clientes(), z = E.grupo === 'zona', N = z ? D.Z : GRU;
    return N.map(function (x, i) { var g = C.filter(function (c) { return z ? c.z === x : c.g === i; }); return g.length ? '<section style="flex-grow:' + Math.max(1, Math.min(4, g.length / 12)) + '"><h5>' + esc(x) + ' <small>' + g.length + '</small></h5><div>' + g.map(function (c) { return '<button type="button" data-c="' + c.id + '" class="k' + c.g + (E.punto === c.id ? ' on' : '') + '" aria-label="' + esc(c.n) + '" title="' + esc(c.n) + '" onclick="' + ax('punto(' + c.id + ')') + '"></button>'; }).join('') + '</div></section>' : ''; }).join('');
  }
  function puntoF() { var c = E.punto === null ? null : clientes().filter(function (x) { return x.id === E.punto; })[0], fe = function (f) { return diaT(f, 1).replace(',', ''); }; return c ? '<div class="t-pf ho"><div><h4>' + esc(c.n) + '</h4><p>' + [(c.f ? may(c.f) + ' en ' : '') + esc(c.zr || c.z), c.ul ? 'Última visita, ' + fe(c.ul).replace(/^\S+ /, '') : 'Todavía sin visitas', c.va ? 'Va ' + diaL(c.va) : c.pr ? (c.g ? 'Le toca ' : 'Le tocaba ') + fe(c.pr) : 'No tiene próxima fecha'].join('. ') + '.</p></div>' + bot('pn-b', ax('fichaC(' + c.id + ')'), 'Abrir la ficha') + '</div>' : '<p class="t-ay">Toca un punto para ver qué cliente es y cuándo le toca.</p>'; }
  function pedido(x) { return D.ped[String(x.descripcion).trim().toLowerCase()]; }
  function cant(x) { var k = x.descripcion; if (E.pide[k] === undefined) E.pide[k] = Math.max(1, Math.ceil(x.minimo * 2 - x.stock)); return E.pide[k]; }
  function barra(x, c) { var t = Math.max(x.minimo * 3.2, x.stock * 1.2, 1); return '<i class="' + (x.stock < x.minimo ? 'bad' : 'warn') + '" style="width:' + x.stock / t * 100 + '%"></i><i class="pe" style="left:' + x.stock / t * 100 + '%;width:' + Math.min(100 - x.stock / t * 100, c / t * 100) + '%"></i><s style="left:' + x.minimo / t * 100 + '%"></s>'; }
  function pedirT() { var c = porPedir().filter(function (x) { return cant(x) > 0; }).length; return c ? 'Pedir ' + n(c, 'producto', 'productos') : 'Nada por pedir'; }
  function plazo(x) { var p = bn48Plazo_(x); return p ? '<p class="pz ' + p[0] + '">' + esc(p[1]) + '</p>' : ''; }
  function banB(x) {
    var p = x.ptl, k = att(x.k), v = p && p.esVisita ? (p.libres || []).slice(0, 2) : [];
    return v.map(function (d, i) { return bot('pn-b' + (i ? '' : ' pri'), ax("visita('" + k + "'," + i + ')'), 'Ponerla ' + diaL(d.fecha) + (d.ruta ? ' con ' + esc(pila(d.ruta.conductor)) : '')); }).join('') + bot('pn-b' + (v.length ? '' : ' pri'), ax("enBandeja('" + k + "')"), v.length ? 'Ver o responder' : esc(String(x.b || 'Ver').split(' · ')[0])) + (p && !p.esVisita && !p.esFum ? bot('pn-b', ax("atendido('" + k + "')"), 'Marcar atendido') : '');
  }

  /* ── las cuentas ── */
  var MED = [['kg', 'Recogido', 'kg'], ['hechas', 'Paradas', ''], ['km', 'Recorrido', 'km'], ['monto', 'Combustible', 'B/.']], DL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  function mesN(f, l) { return new Date(f + 'T12:00:00').toLocaleDateString('es-PA', { month: l ? 'long' : 'short' }).replace('.', ''); }
  function perT() { return { semana: 'Esta semana', mes: may(mesN(hoy(), 1)), anio: hoy().slice(0, 4) }[E.per]; }
  /* kilos y combustible por día vienen en el Inicio; paradas y kilómetros por día, en el análisis de rutas (solo si se tocan) */
  function porDia(m) {
    var o = {}; if (m === 'kg' || m === 'monto') { [INI].concat(Object.keys(X.ind).map(function (k) { return X.ind[k]; })).forEach(function (r) { var a = r.indicadores.actual, w = {}; (m === 'kg' ? a.kgDia : a.cargasLista || []).forEach(function (d) { w[d.fecha] = (w[d.fecha] || 0) + (Number(m === 'kg' ? d.kg : d.monto) || 0); }); Object.assign(o, w); }); return o; }
    if (!X.an) return null; X.an.R.forEach(function (r) { o[r.fecha] = (o[r.fecha] || 0) + (Number(m === 'km' ? r.km : r.hechas) || 0); }); return o;
  }
  function desdeQ() { var h = hoy(); return E.per === 'semana' ? iso(lunes(h), -7) : E.per === 'mes' ? h.slice(0, 8) + '01' : h.slice(0, 5) + '01-01'; }
  function faltaC() { if (!X.ind[E.per]) return ['ind' + E.per, function () { return PIDO.ind(E.per); }]; var d = desdeQ(); if (E.med === 'kg' || E.med === 'monto') { var p = d >= hoy().slice(0, 8) + '01' ? 'mes' : 'anio'; return E.per === 'anio' || X.ind[p] || X.ind.anio ? null : ['ind' + p, function () { return PIDO.ind(p); }]; } return X.an && X.an.d <= d ? null : ['an', function () { return trae('an', 'api_cierreAnalisis', [d, hoy()], function (r) { X.an = { d: d, R: ((r.cierre && r.cierre.rutas) || []).map(function (x) { return { fecha: x.fecha, km: x.km, hechas: x.hechas }; }) }; }); }]; }
  function serie() {
    var r = X.ind[E.per], a = r.indicadores.actual, b = r.indicadores.anterior, q = porDia(E.med) || {}, h = hoy(), V, P = null, N, F, i;
    if (E.per === 'semana') { F = [0, 1, 2, 3, 4, 5, 6].map(function (j) { return iso(lunes(h), j); }); if (!q[F[6]] && !q[iso(F[6], -7)]) F.pop(); V = F.map(function (f) { return q[f] || 0; }); P = F.map(function (f) { return q[iso(f, -7)] || 0; }); N = F.map(function (f) { return may(diaT(f)); }); }
    else if (E.per === 'mes') { F = []; for (i = 1; i <= Number(h.slice(8)); i++) F.push(h.slice(0, 8) + ('0' + i).slice(-2)); V = F.map(function (f) { return q[f] || 0; }); N = F.map(function (f) { return String(Number(f.slice(8))); }); }
    else { F = []; for (i = 1; i <= 12; i++) F.push(h.slice(0, 5) + ('0' + i).slice(-2) + '-15'); V = F.map(function (f) { return Object.keys(q).reduce(function (s, k) { return k.slice(0, 7) === f.slice(0, 7) ? s + q[k] : s; }, 0); }); N = F.map(function (f) { return may(mesN(f)); }); }
    return { V: V, P: P, N: N, F: F, a: a, b: b };
  }
  function val(m, x) { return m === 'monto' ? '<small>B/.</small> ' + num(x) : num(x) + (m === 'hechas' ? '' : ' <small>' + (m === 'kg' ? 'kg' : 'km') + '</small>'); }
  function medidas(S) { return '<div class="t-me" role="tablist" aria-label="Qué medir">' + MED.map(function (m) { var a = S.a[m[0]], b = S.b && S.b[m[0]], d = b ? Math.round((a - b) / b * 100) : 0; return '<button type="button" role="tab" aria-selected="' + (E.med === m[0]) + '" onclick="' + ax("medida('" + m[0] + "')") + '"><span>' + m[1] + '</span><b>' + val(m[0], a) + '</b><small>' + (m[0] === 'hechas' && S.a.programadas ? S.a.pct + '% de lo planeado' : b ? (d ? (d > 0 ? '+' : '−') + Math.abs(d) + '%' : 'Igual') + ' que ' + { semana: 'la semana anterior', mes: 'el mes anterior', anio: 'el año anterior' }[E.per] : 'Sin dato anterior') + '</small></button>'; }).join('') + '</div>'; }
  function cuentas() {
    if (!X.ind[E.per]) return espera('Sumando…', 'ind' + E.per); var S = serie(), f = faltaC(), mx = Math.max.apply(0, S.V.concat(S.P || [], 1)) * 1.04; if (f) return medidas(S) + '<div class="t-ba2 vac"></div>' + espera('Buscando el detalle por día…', f[0]);
    return medidas(S) + '<div class="t-ba2" onpointerleave="' + ax('barra(-1)') + '">' + S.V.map(function (v, i) { return '<div tabindex="0" onpointerenter="' + ax('barra(' + i + ')') + '" onfocus="' + ax('barra(' + i + ')') + '" aria-label="' + S.N[i] + ', ' + num(v) + '"><span>' + (S.P ? '<i class="an" style="height:' + S.P[i] / mx * 100 + '%"></i>' : '') + '<i style="height:' + v / mx * 100 + '%"></i></span><small>' + (E.per === 'mes' && i % 4 ? '' : S.N[i]) + '</small></div>'; }).join('') + '</div><p class="t-ay" id="t-le" aria-live="polite">' + leyenda() + '</p>';
  }
  function leyenda() { return E.per === 'semana' ? '<span class="lg"><i></i>Esta semana</span><span class="lg an"><i></i>La semana anterior</span>' : 'Pasa por una barra para ver su dato.'; }

  /* ── acomodo sin huecos: cada área toma su lugar y crece si sobra espacio ── */
  function cols() { var w = $i('tb') ? $i('tb').clientWidth : innerWidth; return w < 640 ? 1 : w < 740 ? 2 : w < 1030 ? 3 : 4; }
  function empaca(ids, C, mas) {
    var G = [], R = [], libre = function (r, c, h, w) { for (var i = r; i < r + h; i++) for (var j = c; j < c + w; j++) if (j >= C || (G[i] || [])[j] !== undefined) return false; return true; };
    ids.forEach(function (id, k) { var gr = id === 'hoy' || id === 'cue', w = Math.min(C, (gr ? E.ancho[id] !== 0 : E.ancho[id] || mas.indexOf(id) >= 0) ? 2 : 1), h = id === 'hoy' && C > 2 ? 2 : 1; for (var r = 0; !R[k]; r++) for (var c = 0; c < C && !R[k]; c++) if (libre(r, c, h, w)) { R[k] = { id: id, r: r, c: c, w: w, h: h }; for (var i = r; i < r + h; i++) { G[i] = G[i] || []; for (var j = c; j < c + w; j++) G[i][j] = k; } } });
    var v = 0; for (var i = 0; i < G.length; i++) for (var j = 0; j < C; j++) if ((G[i] || [])[j] === undefined) v++; return { R: R, G: G, v: v, libre: libre };
  }
  /* primero prueba ensanchando las tarjetas que hagan falta; si no alcanza, estira las vecinas */
  function acomoda(ids, C) {
    var P = empaca(ids, C, []); if (!P.v) return P.R; var U1 = ['ban', 'sem', 'bod', 'cli', 'flota', 'pla'].filter(function (id) { return ids.indexOf(id) >= 0 && !E.ancho[id]; }), bien = null;
    (function sube(d, L, k) { if (bien) return; if (!k) { var z = empaca(ids, C, L); if (!z.v) bien = z; return; } for (var i = d; i < U1.length && !bien; i++) sube(i + 1, L.concat(U1[i]), k - 1); })(0, [], P.v); if (bien) return bien.R;
    var G = P.G, R = P.R, N = G.length, cambio = 1; while (cambio) { cambio = 0; for (var r = 0; r < N && !cambio; r++) for (var c = 0; c < C && !cambio; c++) if ((G[r] || [])[c] === undefined) R.some(function (q, k) { var o = [[q.r, q.c + q.w, q.h, 1, 'w', 0], [q.r, q.c - 1, q.h, 1, 'w', 1], [q.r + q.h, q.c, 1, q.w, 'h', 0]].filter(function (o) { return o[1] >= 0 && o[0] + o[2] <= N && r >= o[0] && r < o[0] + o[2] && c >= o[1] && c < o[1] + o[3] && P.libre(o[0], o[1], o[2], o[3]); })[0]; if (!o) return false; q[o[4]]++; if (o[5]) q.c--; for (var i = q.r; i < q.r + q.h; i++) { G[i] = G[i] || []; for (var j = q.c; j < q.c + q.w; j++) G[i][j] = k; } cambio = 1; return true; }); }
    return R;
  }
  function visibles() { return areas().filter(function (id) { return E.fil === 'todo' ? !E.ocu[id] || urg(id) : pend(id); }); }

  /* ── pintar ── */
  function pinta() {
    if (typeof INI === 'undefined' || !INI || !vistaLogistica_()) return; var c = $i('ini-sup'); if (!c) return; D = null; arma(); var t = $i('tb'), y = SC().scrollTop; c.classList.remove('mi38'); if (!t || t.parentNode !== c) { c.innerHTML = '<div id="tb" class="pn"></div>'; t = $i('tb'); eventos(t); }
    var R = rutas(), F = faltan(), q = F.reduce(function (s, id) { return s + pend(id); }, 0), L = {}; if (E.fil === 'necesita' && !F.length) E.fil = 'todo'; if (E.foc && areas().indexOf(E.foc) < 0) E.foc = '';
    areas().forEach(function (id) { L[id] = AR[id](R); }); var fc = document.activeElement, fk = fc && t.contains(fc) ? [fc.className, fc.getAttribute('onclick'), fc.dataset.id] : null;
    var fin = INI.fase === 'cierre' ? 'la operación de hoy terminó' + (INI.terminoA ? ' a las ' + H(mm(INI.terminoA)) : '') : '', cab = '<div class="t-cab"><div class="tx"><div><h1>' + saludoIni_() + '</h1><p>' + may(diaT(hoy(), 1)) + ' · ' + (q ? '<b>' + n(q, 'cosa por decidir', 'cosas por decidir') + '</b> en ' + n(F.length, 'área', 'áreas') : fin || (puede() ? 'todo al día' : n(R.length, 'ruta hoy', 'rutas hoy'))) + '</p></div></div><div class="he">' + (E.edit ? bot('pn-b', ax('orig()'), 'Como venía') + bot('pn-b pri', ax('edita()'), 'Listo') : E.foc ? '' : (F.length ? U.seg('t-fi', [['todo', 'Todo'], ['necesita', 'Te necesitan']], E.fil, ax('filtro'), 'Qué ver') : '') + bot('pn-b', ax('edita()'), K.mueve + 'Acomodar') + (F.length ? bot('pn-b pri', ax('una()'), 'Resolver una por una') : '')) + '</div></div>';
    t.className = 'pn' + (E.foc ? ' foco' : '') + (E.edit ? ' edita' : ''); t.innerHTML = pt(cab + (E.foc ? foco(L, F) : tabla(L) + equipo())); if (Math.abs(SC().scrollTop - y) > 1) SC().scrollTop = y; ['t-fi', 't-ag', 't-pe'].forEach(function (x) { if ($i(x)) U.pastilla($i(x)); });
    if (fk) [].some.call(t.querySelectorAll('button,[tabindex]'), function (e) { if (e.className === fk[0] && e.getAttribute('onclick') === fk[1] && e.dataset.id === fk[2]) { e.focus({ preventScroll: true }); return true; } return false; });
    var r = document.querySelector('.t-ri .on'); if (r && innerWidth < 1000) r.parentNode.scrollLeft = r.offsetLeft - 60; mapa(R); completa();
  }
  /* lo que el área abierta (o su tarjeta) todavía necesita */
  function completa() {
    if (window.I40) I40.tMes = 9e15; var pu = puede(), f = E.foc, T = [];
    if (pu && viejo('fl', f === 'flota' ? 2 : 10)) T.push(PIDO.fl()); if (viejo('indmes', 15)) T.push(PIDO.ind('mes')); if (pu && D.ins.length && viejo('req', 10)) T.push(PIDO.req());
    if (pu && f === 'sem' && !(X.mal.plan && Date.now() - X.mal.plan < 20000) && !completa.p && (!D.S.every(function (d) { return d.L; }) || viejo('plan', 5))) { completa.p = 1; T.push(PIDO.plan().then(function () { completa.p = 0; delete X.mal.plan; }, function (e) { completa.p = 0; X.mal.plan = Date.now(); throw e; })); }
    if (pu && f === 'pla' && D.pla.length && viejo('rec', 5)) T.push(PIDO.rec()); if (pu && !completa.b && (f === 'ban' ? viejo('ban', 2) : cuantos() && !BQ.inc && viejo('ban', 5))) { completa.b = 1; X.t.ban = Date.now(); T.push(PIDO.ban().then(function () { completa.b = 0; })); }
    if (f === 'cue') { var c = faltaC(); if (c && viejo(c[0], 0) && !X.v[c[0]]) T.push(c[1]()); } T.forEach(luego);
  }
  function insignia(id) { var k = pend(id); return k ? '<em class="in' + (urg(id) ? ' ro' : '') + '" aria-label="' + n(k, 'cosa por decidir', 'cosas por decidir') + '">' + k + '</em>' : ''; }
  function tabla(L) {
    var V = visibles(), C = cols(), A = acomoda(V, C), oc = areas().filter(function (id) { return E.ocu[id]; });
    return '<div class="t-gr" style="--k:' + C + '">' + A.map(function (q) { var id = q.id, d = L[id]; return '<section class="ti pn-tj' + (urg(id) ? ' ur' : '') + (q.w > 1 ? ' w2' : '') + (q.h > 1 ? ' h2' : '') + '" data-id="' + id + '" style="--n:tb-' + id + ';grid-area:' + (q.r + 1) + '/' + (q.c + 1) + '/span ' + q.h + '/span ' + q.w + '"><div class="nm">' + K[id] + '<button type="button" class="ab" onclick="' + ax("abre('" + id + "')") + '">' + NOM[id] + '</button>' + (E.edit ? '<span class="as">' + K.asa + '</span>' : insignia(id)) + '</div><strong>' + esc(d.tx) + '</strong><small class="su">' + esc(d.s) + '</small>' + d.v + (E.edit ? '<div class="ed">' + bot('pn-ic', ax("mueve('" + id + "',-1)"), I.izq, ' aria-label="Mover antes"') + bot('pn-ic', ax("mueve('" + id + "',1)"), I.der, ' aria-label="Mover después"') + (C > 1 ? bot('pn-ic', ax("tam('" + id + "'," + (q.w > 1 ? 0 : 1) + ')'), q.w > 1 ? K.estrecho : K.ancho, ' aria-label="' + (q.w > 1 ? 'Hacer más angosta' : 'Hacer más ancha') + '"') : '') + bot('pn-ic', ax("oculta('" + id + "')"), K.oculta, ' aria-label="Ocultar"') + '</div>' : '') + '</section>'; }).join('') + '</div>' + (E.edit ? '<p class="t-oc">' + (oc.length ? 'Ocultas: ' + oc.map(function (id) { return bot('pn-b chico', ax("oculta('" + id + "')"), K.mas + NOM[id]); }).join('') + ' Si alguna tiene algo urgente, vuelve sola.' : 'Arrastra las tarjetas para ponerlas en tu orden. Queda guardado para ti en este equipo.') + '</p>' : '');
  }
  function foco(L, F) {
    var id = E.foc, d = L[id], P = pend(id), sig = F.filter(function (x) { return x !== id; })[0];
    return '<div class="t-fo"><section class="ti t-pa pn-tj' + (urg(id) ? ' ur' : '') + '" data-id="' + id + '" style="--n:tb-' + id + '"><div class="nm">' + K[id] + '<span>' + NOM[id] + '</span>' + insignia(id) + '<span class="pn-sp"></span>' + (puede() || SECCIONES_CONSULTA_LOGISTICA.has(IR[id][0]) ? bot('pn-b chico', ax("ir('" + id + "')"), 'Ir ' + IR[id][1]) : '') + bot('pn-ic', ax("abre('')"), I.x, ' aria-label="Volver al tablero"') + '</div><h2>' + esc(d.tx) + '</h2><p class="su">' + esc(d.s) + '</p>' + (E.vista === id || P ? '' : sig ? '<div class="t-ok">' + I.ok + '<b>' + NOM[id] + ' al día</b><span class="pn-sp"></span>' + bot('pn-b pri', ax("abre('" + sig + "')"), 'Seguir con ' + NOM[sig] + I.der) + '</div>' : '<div class="t-ok">' + I.ok + '<b>Era lo último. No queda nada por decidir</b><span class="pn-sp"></span>' + bot('pn-b pri', ax("abre('')"), 'Volver al tablero') + '</div>') + '<div class="t-cu">' + d.p() + '</div></section><nav class="t-ri" aria-label="Las otras áreas">' + areas().map(function (x) { var on = x === id; return '<button type="button" class="ti pn-tj' + (on ? ' on' : '') + '"' + (on ? ' aria-current="true"' : ' style="--n:tb-' + x + '"') + ' data-id="' + x + '" onclick="' + ax("abre('" + (on ? '' : x) + "')") + '">' + K[x] + '<span><b>' + NOM[x] + '</b><small>' + esc(L[x].tx) + '</small></span>' + insignia(x) + '</button>'; }).join('') + '</nav></div>';
  }
  /* 3.119a · las actividades que le mandan desde la Agenda */
  function equipo() { var L = Array.isArray(INI.actividadesEquipo) ? INI.actividadesEquipo : []; return L.length && !E.edit ? '<section class="t-eq pn-tj" id="ag119-logistica"><h4>Actividades recibidas</h4>' + L.map(function (a) { return '<a href="Agenda.html#me-' + encodeURIComponent(a.id) + '"><span>' + esc(a.titulo) + '</span><small>' + (a.fecha ? esc(diaL(String(a.fecha).slice(0, 10)).replace(/^el /, '')) : '') + '</small></a>'; }).join('') + '</section>' : ''; }

  /* ── el mapa en miniatura: es uno solo y viaja del recuadro a la herramienta ── */
  var M = { m: null, X: {}, cl: '', mov: 0 };
  function mapaH(ab) { return '<div class="t-mh" data-mapa="' + (ab ? 1 : 0) + '">' + (ab ? '<span class="mb">' + bot('pn-ic', ax('acerca(1)'), K.mas, ' aria-label="Acercar"') + bot('pn-ic', ax('acerca(-1)'), K.menos, ' aria-label="Alejar"') + bot('pn-ic', ax('gran()'), E.gran ? K.chico : K.crece, ' aria-label="' + (E.gran ? 'Volver al mapa pequeño' : 'Agrandar el mapa') + '" title="' + (E.gran ? 'Volver al mapa pequeño' : 'Agrandar el mapa') + '"') + '</span>' : '') + '</div>'; }
  function ll(p) { return p && m36LL_(p.lat, p.lng) ? [Number(p.lat), Number(p.lng)] : null; }
  function marca(q, h, z) { return L.marker(q, { keyboard: false, zIndexOffset: z || 0, icon: L.divIcon({ className: 't-mi', iconSize: [0, 0], html: h }) }).addTo(M.capa); }
  function mapa(R) {
    var h = document.querySelector('#tb [data-mapa]'); if (!h || !window.L) return; var ab = h.dataset.mapa === '1', b = ll(D.base), nuevo = !M.m;
    if (!M.el) { M.el = document.createElement('div'); M.el.className = 't-map'; } h.insertBefore(M.el, h.firstChild); M.el.inert = !ab;
    if (nuevo) {
      M.m = m36Mapa_(M.el, { zoomControl: false, keyboard: false, scrollWheelZoom: false, zoomSnap: .5, zoomAnimation: true, markerZoomAnimation: true }); M.m.setView(b || [8.99, -79.52], 11); if (M.m.attributionControl) M.m.attributionControl.setPrefix(false); M.m.createPane('t-casa').style.zIndex = 395; M.capa = L.layerGroup().addTo(M.m);
      ['pointerdown', 'wheel'].forEach(function (k) { M.el.addEventListener(k, function () { if (E.foc) M.mov = 1; }, { passive: true }); }); M.m.on('moveend', lados); if (window.ResizeObserver) new ResizeObserver(function () { if (M.el.isConnected) encaja(); }).observe(M.el);
    }
    M.el.offsetWidth; var tac = matchMedia('(pointer:coarse)').matches; M.m.dragging[ab && (!tac || E.gran) ? 'enable' : 'disable'](); M.m.scrollWheelZoom[ab && E.gran ? 'enable' : 'disable'](); M.ab = ab; if (String(M.b) !== String(b) && M.casa) { M.casa.remove(); M.casa = null; } M.b = b;
    if (b && !M.casa) M.casa = marca(b, '<i class="t-mb">' + I.casa + '</i>');
    var ve = {}; R.forEach(function (x, i) { if (x.no) return; ve[x.id] = 1; ruta(x, i - (R.length - 1) / 2); }); Object.keys(M.X).forEach(function (k) { if (!ve[k]) { borra(M.X[k]); delete M.X[k]; } }); encaja(); aspecto();
  }
  function borra(o) { [o.g].concat(o.li || [], o.cam || []).forEach(function (l) { if (l) l.remove(); }); Object.keys(o.pin).forEach(function (k) { o.pin[k].remove(); }); }
  function ruta(x, car) {
    var o = M.X[x.id] || (M.X[x.id] = { pin: {}, id: x.id }), S = x.he.map(function (p) { return { p: p, he: 1, m: mm(p.horaHecha) }; }).concat(x.pe.map(function (q) { return { p: q.p, m: x.cerr ? null : q.m, bad: q.tarde && q.nuevo }; })).filter(function (q) { return ll(q.p); });
    o.car = car; o.c = x.c; o.S = S; o.nh = S.filter(function (q) { return q.he; }).length; o.pos = x.cam && ll(x.cam); o.sale = x.sale;
    var P = (M.b ? [M.b] : []).concat(S.map(function (q) { return ll(q.p); }), M.b ? [M.b] : []), k = P.join(';'); o.P = P;
    /* con el orden en prueba no se pide el trazo a Google: se pide al guardarlo */
    if (k !== o.k && P.length > 1 && window.G47 && !(o.k && E.prueba && E.prueba.r === x.id)) { o.k = k; if (o.g) o.g.remove(); o.g = G47.linea(M.capa, P, [], { listo: function (g) { if (o.k !== k || !M.X[x.id]) return; var l = G47.trazoGuardado(P); o.lg = l && l.length === P.length - 1 ? l.map(G47.dec) : null; o.geo = g; traza(o, 1); encaja(1); } }); } else if (o.geo) traza(o);
    var ya = {}; S.forEach(function (q, i) {
      var id = q.p.clienteId, m = o.pin[id], cl = 't-mp' + (q.he ? ' he' : q.bad ? ' bad' : ''); ya[id] = 1; if (!m) { m = o.pin[id] = marca(ll(q.p), '<i class="' + cl + '" style="--c:' + x.c + '"></i>', i); m.on('click', function () { API.parada(x.id, id); }).on('mouseover', function () { mira(x.id, id); }).on('mouseout', function () { mira('', 0); }); }
      m.setLatLng(ll(q.p)); var e = m._icon.firstChild, era = m._he; m._he = !!q.he; e.className = cl; e.innerHTML = '<b>' + (i + 1) + '</b><span>' + esc(q.p.nombre) + (q.m === null ? '' : '<small>' + h12(q.m) + '</small>') + '</span>'; if (era !== undefined && q.he && !era) { e.classList.add('ya'); setTimeout(function () { e.classList.remove('ya'); }, 2600); }
    }); Object.keys(o.pin).forEach(function (z) { if (!ya[z]) { o.pin[z].remove(); delete o.pin[z]; } });
    if (o.pos) { if (!o.cam) { o.cam = marca(o.pos, '', 3000); o.cam.on('click', function () { var q = rutas().filter(function (r) { return r.id === x.id; })[0]; if (q && q.pe[0]) API.parada(x.id, q.pe[0].p.clienteId); }).on('mouseover', function () { mira(x.id, 0); }).on('mouseout', function () { mira('', 0); }); } o.cam._icon.innerHTML = '<i class="t-mc' + (x.cam.sinSenal ? ' am' : '') + '" style="--c:' + x.c + '"><span>' + esc(pila(x.r.conductor)) + (x.pe[0] ? '<small>' + (x.cam.sinSenal ? 'sin señal' : 'va a ' + esc(x.pe[0].p.nombre)) + '</small>' : '') + '</span></i>'; o.cam._icon.classList.add('vuela'); o.cam.setLatLng(o.pos); } else if (o.cam) { o.cam.remove(); o.cam = null; }
  }
  /* lo recorrido: los tramos hasta la última parada hecha y, del que sigue, hasta donde va el camión */
  function traza(o, nueva) {
    var h = []; if (o.lg && o.sale) { h = [].concat.apply([], o.lg.slice(0, o.nh)); var t = o.lg[o.nh]; if (o.pos && t) { var j = 0; t.forEach(function (q, i) { if (Math.hypot(q[0] - o.pos[0], q[1] - o.pos[1]) < Math.hypot(t[j][0] - o.pos[0], t[j][1] - o.pos[1])) j = i; }); h = h.concat(t.slice(0, j + 1)); } }
    if (!o.li) { var op = { lineCap: 'round', lineJoin: 'round', bubblingMouseEvents: false }, f = function (e) { return L.polyline([], Object.assign({}, op, e)).addTo(M.capa); }; o.li = [f({ pane: 't-casa', color: '#fff', className: 't-ml' }), f({ color: o.c, className: 't-ml' }), f({ color: o.c, className: 't-ml' }), f({ color: '#fff', weight: 2.2, opacity: 0, interactive: false, className: 'pn-fl' })]; o.li.slice(0, 3).forEach(function (l) { l.on('mouseover', function () { mira(o.id, 0); }).on('mouseout', function () { mira('', 0); }).on('click', function () { var q = rutas().filter(function (r) { return r.id === o.id; })[0], p = q && (q.pe[0] ? q.pe[0].p : q.he[0]); if (p) API.parada(o.id, p.clienteId); }); }); }
    o.li[0].setLatLngs(o.geo); o.li[1].setLatLngs(o.geo); o.li[2].setLatLngs(h); o.li[3].setLatLngs(o.lg ? [].concat.apply([], o.lg.slice(o.nh)) : o.geo);
    if (nueva && !sinMov()) o.li.slice(0, 3).forEach(function (l) { var e = l._path; if (e) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' }); }); aspecto();
  }
  function aspecto() {
    var sel = M.ab ? E.hov || (E.par && E.par[0]) : ''; M.el.classList.toggle('ab', !!M.ab); M.el.classList.toggle('gr', !!(M.ab && E.gran));
    Object.keys(M.X).forEach(function (k) {
      var o = M.X[k], on = !sel || sel === k, solo = sel === k, g = M.ab ? 4.2 : 3.4, d = solo ? 0 : o.car * 2.6;
      if (o.li) { o.li[0].setStyle({ weight: g + (solo ? 5 : 3), opacity: on ? .95 : .5 }); o.li[1].setStyle({ weight: g, opacity: on ? .46 : .2, dashArray: o.sale ? null : '7 8' }); o.li[2].setStyle({ weight: g + (solo ? 1.4 : .6), opacity: on ? 1 : .34 }); o.li[3].setStyle({ opacity: solo && !sinMov() ? .9 : 0 }); o.li.forEach(function (l) { if (l._path) l._path.style.transform = d ? 'translate(' + d + 'px,' + d + 'px)' : 'none'; if (solo) l.bringToFront(); }); }
      Object.keys(o.pin).forEach(function (id) { var e = o.pin[id]._icon, p = M.ab && ((E.par && E.par[0] === k && String(E.par[1]) === id && !E.q) || String(E.q) === id); e.classList.toggle('apaga', !on); e.classList.toggle('sel', !!p); o.pin[id].setZIndexOffset(p ? 5000 : solo ? 1500 : 0); }); if (o.cam) o.cam._icon.classList.toggle('apaga', !on);
    }); lados();
  }
  function mira(r, id) { if (E.arr || (E.hov === r && E.q === id)) return; E.hov = r; E.q = id; if (M.m && M.ab) aspecto(); document.querySelectorAll('#tb .t-ca.gr [data-q]').forEach(function (e) { e.classList.toggle('mi', !!id && e.dataset.q === String(id)); }); }
  /* los letreros se abren hacia donde haya lugar */
  function lados() { if (!M.m) return; var z = M.m.getSize(); M.el.querySelectorAll('.t-mi').forEach(function (e) { var p = e._leaflet_pos; if (!p) return; p = M.m.layerPointToContainerPoint(p); e.classList.toggle('iz', p.x > z.x - 120); e.classList.toggle('de', p.x < 120); e.classList.toggle('ba', p.y < 64); }); }
  function encaja(ya) {
    var w = M.el.clientWidth, h = M.el.clientHeight, cl = [M.ab, E.gran, w, h].join(); if (w < 40 || h < 40) return; if (cl === M.cl && !ya) return; if (cl !== M.cl) { M.cl = cl; M.mov = 0; M.m.invalidateSize({ animate: false, pan: false }); } if (M.mov) return;
    var B = M.b ? [M.b] : []; Object.keys(M.X).forEach(function (k) { var o = M.X[k]; B = B.concat(o.P.slice(), o.pos ? [o.pos] : [], (o.geo || []).filter(function (_, i) { return i % 5 === 0; })); }); if (B.length > 1) M.m.fitBounds(B, { animate: false, paddingTopLeft: [16, 34], paddingBottomRight: [16, 18] }); else if (B.length) M.m.setView(B[0], 12, { animate: false });
  }
  var VT = 0;
  function cambia(f) { if (sinMov() || !document.startViewTransition || document.hidden) { f(); return; } var h = document.documentElement; VT++; h.classList.add('tb-vt'); var t = document.startViewTransition(f), z = function () { if (!--VT) h.classList.remove('tb-vt'); }; t.finished.then(z, z); if (t.ready) t.ready.catch(function () { /* se saltó */ }); }

  /* ── arrastrar: paradas sobre su línea, fichas a su destino y tarjetas al acomodar ── */
  function eventos(t) {
    t.addEventListener('click', function (e) { if (E.mov && Date.now() - E.mov < 350) { e.preventDefault(); e.stopPropagation(); return; } if (E.foc && (e.target === t || e.target.classList.contains('t-fo') || e.target.classList.contains('t-ri') || e.target.classList.contains('t-cab'))) API.abre(''); }, true);
    t.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); } });
    t.addEventListener('mouseover', function (e) { if (E.foc !== 'hoy' || !matchMedia('(hover:hover)').matches || e.target.closest('.t-mh')) return; var f = e.target.closest('.t-ca.gr .fi'), q = e.target.closest('.t-ca.gr [data-q]'); mira(f ? f.dataset.r : '', q ? Number(q.dataset.q) : 0); });
    t.addEventListener('pointerdown', function (e) { if (e.button) return; var a = e.target.closest('[data-pt]'), b = e.target.closest('[data-arr]'), c = E.edit && !e.target.closest('.ed') && e.target.closest('.t-gr>.ti'); if (a) punta(e, a); else if (b) ficho(e, b); else if (c && (e.pointerType === 'mouse' || e.target.closest('.as'))) tarjeta(e, c); });
  }
  function sigue(e, el, mov, fin) {
    var x0 = e.clientX, y0 = e.clientY, on = 0, id = e.pointerId, m = function (v) { if (v.pointerId !== id) return; var dx = v.clientX - x0, dy = v.clientY - y0; if (!on) { if (Math.hypot(dx, dy) < 6) return; on = 1; E.arr = 1; document.documentElement.classList.add('tb-ar'); } v.preventDefault(); mov(dx, dy, v); }, f = function (v) { if (v.pointerId !== id) return; removeEventListener('pointermove', m); removeEventListener('pointerup', f); removeEventListener('pointercancel', f); document.documentElement.classList.remove('tb-ar'); E.arr = 0; if (on) { E.mov = Date.now(); fin(v, v.type === 'pointercancel'); } };
    addEventListener('pointermove', m, { passive: false }); addEventListener('pointerup', f); addEventListener('pointercancel', f);
  }
  function punta(e, el) {
    var fi = el.closest('.fi'), rid = fi.dataset.r, id = Number(el.dataset.pt), pi = fi.querySelector('.pi').getBoundingClientRect(), x = rutas().filter(function (r) { return r.id === rid; })[0], S = x.pe.map(function (q) { return q.m; }), ant = E.prueba, i0 = -1;
    sigue(e, el, function (dx, dy, v) {
      el.classList.add('ag'); var m = A0 + (v.clientX - pi.left) / pi.width * (A1 - A0); m = Math.max(S[0] - 8, Math.min(S[S.length - 1] + 8, m)); el.style.left = px(m); var i = 0; S.forEach(function (s, k) { if (Math.abs(s - m) < Math.abs(S[i] - m)) i = k; }); if (i === i0) return; i0 = i;
      var o = x.pe.map(function (q) { return q.p.clienteId; }).filter(function (z) { return z !== id; }); o.splice(i, 0, id); E.prueba = { r: rid, o: o }; E.par = [rid, id]; o.forEach(function (z, k) { if (z !== id) { var b = fi.querySelector('[data-pt="' + z + '"]'); if (b) b.style.left = px(S[k]); } }); var R = rutas(), q = R.filter(function (r) { return r.id === rid; })[0].pe[i]; el.classList.toggle('bad', !!q.tarde); var sv = fi.querySelector('.pi s'); if (sv && q.v) sv.classList.toggle('bad', !!q.tarde); $i('t-ficha').innerHTML = pt(ficha(R));
    }, function (v, no) { if (no) E.prueba = ant; el.classList.remove('ag'); if (E.prueba) el.style.left = px(S[i0]); igual(rid); setTimeout(pinta, 320); });
  }
  function igual(rid) { if (!E.prueba) return; var x = D.R.filter(function (r) { return r.rutaId === rid; })[0], b = x.orden || x.paradas.filter(function (p) { return !p.hecha; }).map(function (p) { return p.clienteId; }); if (String(b) === String(E.prueba.o)) E.prueba = null; }
  function ficho(e, el) {
    var g, de = null, r = el.getBoundingClientRect(), k = el.dataset.arr;
    sigue(e, el, function (dx, dy, v) {
      if (!g) { g = el.cloneNode(true); g.className += ' t-gh'; g.removeAttribute('onclick'); g.style.cssText += ';left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; var z = document.createElement('div'); z.className = 'pn t-gz'; z.appendChild(g); document.body.appendChild(z); el.classList.add('sa'); $i('tb').classList.add('lleva'); }
      g.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(1.500deg)'; var d = document.elementsFromPoint(v.clientX, v.clientY).map(function (q) { return q.closest && q.closest('#tb [data-de]'); }).filter(Boolean)[0] || null; if (d !== de) { if (de) de.classList.remove('so'); if (d) d.classList.add('so'); de = d; }
      if (v.clientY > innerHeight - 70) SC().scrollTop += 9; else if (v.clientY < 130) SC().scrollTop -= 9;
    }, function (v, no) {
      $i('tb').classList.remove('lleva'); if (de) de.classList.remove('so'); var z = g.parentNode; if (de && !no && !de.classList.contains('ll')) { z.remove(); el.classList.remove('sa'); if (k.indexOf('r:') === 0) API.camion(k.slice(2), de.dataset.de); else { E.chip = Number(k.slice(2)); API.suelta(de.dataset.de); } return; }
      var oc = document.elementsFromPoint(v.clientX, v.clientY).map(function (q) { return q.closest && q.closest('#tb [data-ocu]'); }).filter(Boolean)[0]; if (oc && k.indexOf('r:') === 0 && !oc.contains(el)) aviso(oc.dataset.ocu + ' no está libre.'); if (de && de.classList.contains('ll')) aviso('Esa ruta ya está llena.');
      g.style.transition = 'transform .3s cubic-bezier(.22,1,.36,1)'; g.style.transform = 'none'; setTimeout(function () { z.remove(); el.classList.remove('sa'); }, sinMov() ? 0 : 290);
    });
  }
  function tarjeta(e, el) {
    var ox = 0, oy = 0, id = el.dataset.id, u = 0;
    sigue(e, el, function (dx, dy, v) {
      el.classList.add('ag'); el.style.transform = 'translate(' + (dx - ox) + 'px,' + (dy - oy) + 'px) scale(1.02)'; var d = document.elementsFromPoint(v.clientX, v.clientY).map(function (q) { return q.closest && q.closest('.t-gr>.ti'); }).filter(function (q) { return q && q !== el; })[0]; if (!d || Date.now() - u < 260) return; u = Date.now();
      var a = E.ord.indexOf(id), b = E.ord.indexOf(d.dataset.id); E.ord.splice(a, 1); E.ord.splice(b, 0, id); var L = [].slice.call(document.querySelectorAll('.t-gr>.ti')), an = L.map(function (q) { return q.getBoundingClientRect(); }); el.style.transform = 'none'; var r0 = el.getBoundingClientRect();
      acomoda(visibles(), cols()).forEach(function (q) { var s = document.querySelector('.t-gr>[data-id=' + q.id + ']'); s.style.gridArea = (q.r + 1) + '/' + (q.c + 1) + '/span ' + q.h + '/span ' + q.w; s.classList.toggle('w2', q.w > 1); s.classList.toggle('h2', q.h > 1); }); var r1 = el.getBoundingClientRect(); ox += r1.left - r0.left; oy += r1.top - r0.top; el.style.transform = 'translate(' + (dx - ox) + 'px,' + (dy - oy) + 'px) scale(1.02)';
      if (!sinMov()) L.forEach(function (q, i) { if (q === el) return; var r = q.getBoundingClientRect(), x = an[i].left - r.left, y = an[i].top - r.top; if (Math.abs(x) + Math.abs(y) > 2) q.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, {}], { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    }, function () { var tr = el.style.transform; el.style.transform = ''; el.classList.remove('ag'); if (!sinMov()) el.animate([{ transform: tr }, {}], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }); guarda(); setTimeout(pinta, 340); });
  }

  /* ── guardar ── */
  /* si la ruta ya está publicada, el conductor lo ve en su teléfono: se avisa antes */
  function seguro(L, fn) { var P = L.filter(function (r) { return r && !r.b; }).map(function (r) { return pila(r.c); }).filter(function (c, i, a) { return a.indexOf(c) === i; }); if (!P.length) return fn(); preguntar({ titulo: P.length > 1 ? 'Esas rutas ya están publicadas' : 'Esa ruta ya está publicada', icono: '!', boton: 'Agregar', texto: 'A <b>' + esc(P.join(' y ')) + '</b> le aparece la parada en su teléfono.', alAceptar: fn }); }
  function rutaK(k) { var a = k.split('|'), d = D.S.filter(function (x) { return x.f === a[0]; })[0]; return { d: d, r: d && d.R.filter(function (r) { return r.k === k; })[0] }; }
  function mejor(f) { var d = D.S.filter(function (x) { return x.f === f; })[0], R = d ? d.R.filter(function (r) { return r.p < r.tope; }) : []; R.sort(function (a, b) { return (b.b ? 1 : 0) - (a.b ? 1 : 0) || a.p - b.p; }); return R[0] || null; }
  function nombre(id) { var q = null; D.S.forEach(function (d) { (d.L || []).forEach(function (c) { if (c.id === id) q = c.n; }); }); D.venc.forEach(function (c) { if (c.clienteId === id) q = c.cliente; }); D.term.forEach(function (t) { t.paradas.forEach(function (c) { if (c.clienteId === id) q = c.cliente; }); }); return q || 'El cliente'; }
  /* L: [[clienteId, fecha, ruta o null]] */
  function mueve(L, txt) {
    seguro(L.map(function (x) { return x[2]; }), function () {
      var J = L.map(function (x) { return { id: x[0], f: x[1], r: x[2] ? x[2].id : '', n: nombre(x[0]) }; });
      haz({ txt: txt, lee: ['ini', 'plan'], pon: function (D) { J.forEach(function (j) { ubica(D, j.id, j.f, j.r); }); }, manda: function () { return J.reduce(function (p, j) { return p.then(function () { return G('api_moverParada', PIN, '', j.id, j.f, j.r).then(null, function (e) { throw new Error(j.n + ', ' + e.message); }); }); }, Promise.resolve()).catch(function (e) { PIDO.plan(1).then(llega, llega); PIDO.ini(1).then(llega, llega); throw e; }); } });
    });
  }
  /* el orden nuevo se guarda igual que en Planificar: se lee la ruta como está, se reordena lo pendiente y se recalculan las horas */
  function mandaOrden(rid, o) {
    return llamar37_('api_planSemana', PIN, hoy()).then(function (S) {
      var r = null; if (!S || !S.ok) throw new Error((S && S.error) || 'sin respuesta'); S.dias.forEach(function (d) { if (d.fecha === hoy()) d.rutas.forEach(function (x) { if (x.rutaId === rid) r = x; }); }); if (!r) throw new Error('no encontré la ruta');
      var he = r.paradas.filter(function (p) { return p.hecha; }), pe = r.paradas.filter(function (p) { return !p.hecha; }), lug = function (p) { var i = o.indexOf(Number(p.clienteId)); return i < 0 ? 999 : i; }; pe.sort(function (a, b) { return lug(a) - lug(b); }); var P = he.concat(pe), C = p42Calc_({ horaSalida: r.horaSalida, paradas: P }, S);
      return G('api_guardarPlan', PIN, { rutaId: rid, fecha: hoy(), conductor: r.conductor, vehiculo: r.vehiculo, horaSalida: r.horaSalida || '', estadoPlan: r.estadoPlan, tipo: r.tipo || 'recoleccion', camionOcupadoOk: true, regresoMin: Math.round(C.regreso), paradas: P.map(function (p, i) { return { clienteId: p.clienteId, origen: p.origen || '', horaPlan: p.hecha && p.horaPlan ? p.horaPlan : plHH_(C.p[i].lleg) }; }) });
    });
  }
  function falla1(id) { return D.F.filter(function (f) { return String(f.fallaId) === String(id); })[0]; }

  /* ── lo que se puede tocar ── */
  var API = {
    estado: E, datos: function () { return dat(); }, ops: function () { return OPS; }, extra: X, pinta: pinta, enviaYa: enviaYa,
    ir: function (id) { mostrarTab(IR[id][0]); }, recibo: function (f) { verReciboEnPantalla(f); }, fichaC: function (id) { mostrarTab('cli2'); abrirFichaC2_(id); }, enBandeja: function (k) { bq38Ir_(k); },
    otra: function (k) { delete X.mal[k]; if (k === 'mapa') luego(PIDO.mapa()); pinta(); }, masL: function () { E.todos = 1; cambia(pinta); },
    abre: function (id) { var y = E.y0 || 0; if (id && !E.foc) E.y0 = SC().scrollTop; E.vista = id && pend(id) ? '' : id; E.foc = id; E.hov = ''; E.q = 0; E.prueba = null; E.par = null; E.chip = null; E.razon = ''; E.todos = 0; cambia(function () { pinta(); SC().scrollTop = id ? 0 : y; }); },
    una: function () { var f = faltan()[0]; if (f) API.abre(f); }, filtro: function (f) { E.fil = f; U.pastilla($i('t-fi'), f); setTimeout(function () { cambia(pinta); }, 170); },
    edita: function () { E.edit = !E.edit; E.fil = 'todo'; cambia(pinta); }, orig: function () { E.ord = ORD0.slice(); E.ancho = {}; E.ocu = {}; guarda(); cambia(pinta); },
    mueve: function (id, d) { var V = areas(), v = V[V.indexOf(id) + d]; if (!v) return; var a = E.ord.indexOf(id), b = E.ord.indexOf(v); E.ord.splice(a, 1); E.ord.splice(b, 0, id); guarda(); cambia(pinta); }, tam: function (id, v) { E.ancho[id] = v; guarda(); cambia(pinta); }, oculta: function (id) { if (E.ocu[id]) delete E.ocu[id]; else E.ocu[id] = 1; guarda(); cambia(pinta); },
    atras: function () { clearTimeout(haz.t); $i('tb-des').classList.remove('v'); var o = OPS.filter(function (x) { return x.e === 'espera'; }).pop(); if (!o) return; if (o.vuelve) o.vuelve(); OPS = OPS.filter(function (x) { return x !== o; }); E.vista = ''; cambia(pinta); },
    /* «Recordármelo mañana» y «Dejarlo así»: no guardan nada en el servidor */
    manana: function (k, txt) { var pon = function (si) { var v = vistos(), h = hoy(); Object.keys(v).forEach(function (x) { if (v[x] !== h) delete v[x]; }); if (si) v[k] = h; else delete v[k]; try { localStorage.setItem('eco_tablero_visto', JSON.stringify(v)); } catch (e) { /* sin memoria */ } }; pon(1); haz({ txt: txt || 'Te lo recuerdo mañana', pon: function () { /* ya quedó anotado */ }, manda: function () { return Promise.resolve(); }, vuelve: function () { pon(0); } }); },
    parada: function (r, id) { E.par = [r, id]; E.hov = ''; E.q = 0; if (E.prueba && E.prueba.r !== r) E.prueba = null; pinta(); var o = M.X[r]; if (o && o.pin[id] && M.ab) M.m.panInside(o.pin[id].getLatLng(), { padding: [50, 50] }); }, sinPrueba: function () { E.prueba = null; mueveP(); },
    acerca: function (d) { M.mov = 1; M.m.setZoom(M.m.getZoom() + d); }, gran: function () { E.gran = E.gran ? 0 : 1; guarda(); cambia(pinta); },
    corre: function (d) { var x = rutas().filter(function (r) { return r.id === E.par[0]; })[0], o = x.pe.map(function (q) { return q.p.clienteId; }), i = o.indexOf(E.par[1]); if (i < 0 || i + d < 0 || i + d >= o.length) return; o.splice(i, 1); o.splice(i + d, 0, E.par[1]); E.prueba = { r: x.id, o: o }; igual(x.id); mueveP(); },
    guardaOrden: function () { var p = E.prueba, x = p && D.X.filter(function (r) { return r.id === p.r; })[0]; if (!x) return; haz({ txt: 'Nuevo orden en la ruta de ' + pila(x.r.conductor), par: E.par, lee: ['mapa', 'ini'], pon: function (D) { D.R.forEach(function (r) { if (r.rutaId === p.r) r.orden = p.o; }); }, manda: function () { return mandaOrden(p.r, p.o); } }); },
    asi: function () { API.manana('tarde|' + E.par[0] + '|' + E.par[1], 'Se queda en su turno'); },
    otro: function (rid) { var l = camiones().filter(function (c) { return c.libre; })[0]; if (l) API.camion(rid, l.v); },
    camion: function (rid, v) { var x = D.X.filter(function (r) { return r.id === rid; })[0]; if (!x) return; haz({ txt: 'La ruta de ' + pila(x.r.conductor) + ' sale en ' + v, lee: ['mapa', 'ini'], pon: function (D) { cambiaC(D, rid, v); }, manda: function () { return G('api_cambiarCamionRuta', PIN, rid, v, ''); } }); },
    nosale: function (rid, fid) { var x = D.X.filter(function (r) { return r.id === rid; })[0], f = falla1(fid); if (!x) return; haz({ txt: 'La ruta de ' + pila(x.r.conductor) + ' no sale hoy', lee: ['mapa', 'ini'], pon: function (D) { D.R.forEach(function (r) { if (r.rutaId === rid) r.no = 1; }); }, manda: function () { return G('api_cerrarRuta', PIN, rid, 'No salió: ' + x.r.vehiculo + ' con falla', (f && f.punto) || ''); } }); },
    razon: function (id) { E.razon = id; pinta(); var i = document.querySelector('.t-fa input'); if (i) i.focus(); },
    autoriza: function (fo, id) { var t = String(fo.r.value || '').trim(), f = falla1(id); if (!f || t.length < 4) return; haz({ txt: f.vehiculo + ' sale autorizado', lee: ['ini', 'fl'], pon: function (D) { D.F.forEach(function (z) { if (z.fallaId === id) { z.bloquea = 0; z.autorizada = 1; } }); }, manda: function () { return G('api_decidirFalla', PIN, id, 'autorizar', t); } }); },
    falla: function (id, acc) {
      var f = falla1(id), x = D.X.filter(function (r) { return r.b && vh(r.r.vehiculo) === vh(f.vehiculo); })[0], l = acc === 'taller' && x ? camiones().filter(function (c) { return c.libre; })[0] : null; if (!f) return;
      haz({ txt: acc === 'resuelta' ? 'Falla de ' + f.vehiculo + ' resuelta' : f.vehiculo + ' va a taller' + (l ? ' y la ruta de ' + pila(x.r.conductor) + ' sale en ' + l.v : ''), lee: ['ini', 'fl'].concat(l ? ['mapa'] : []), pon: function (D) { if (acc === 'resuelta') D.F = D.F.filter(function (z) { return z.fallaId !== id; }); else D.F.forEach(function (z) { if (z.fallaId === id) z.estado = 'en taller'; }); if (l) cambiaC(D, x.id, l.v); }, manda: function () { return G('api_decidirFalla', PIN, id, acc, '').then(function (r) { return l ? G('api_cambiarCamionRuta', PIN, x.id, l.v, '') : r; }); } });
    },
    ajusta: function (rid) { var h = D.hor.filter(function (x) { return x.rutaId === rid; })[0]; if (!h) return; editarRutaProgramada(h.rutaId, h.fecha, h.conductor, h.vehiculo); mostrarTab('ruta'); },
    chip: function (id) { E.chip = E.chip === id ? null : id; pinta(); },
    suelta: function (k) { var id = E.chip, q = rutaK(k), r = q.r; if (!id || !q.d) return; if (r && r.p >= r.tope) return aviso('Esa ruta ya está llena.'); mueve([[id, q.d.f, r || null]], nombre(id) + ' va ' + diaL(q.d.f) + (r && r.c ? ' con ' + pila(r.c) : ' en una ruta nueva')); },
    reparte: function () { var L = [], ca = {}; D.S.forEach(function (d) { (d.L || []).forEach(function (c) { var R = d.R.filter(function (r) { return r.p + (ca[r.k] || 0) < r.tope; }).sort(function (a, b) { return (b.b ? 1 : 0) - (a.b ? 1 : 0) || a.p + (ca[a.k] || 0) - b.p - (ca[b.k] || 0); }), r = R[0]; if (!r && d.R.length) return; if (r) ca[r.k] = (ca[r.k] || 0) + 1; L.push([c.id, d.f, r || null]); }); }); if (!L.length) return aviso('Las rutas de esos días ya están llenas.'); mueve(L, 'Eco acomodó ' + n(L.length, 'cliente', 'clientes')); },
    ponV: function (c, f) { var r = mejor(f); mueve([[c, f, r]], nombre(c) + ' va ' + diaL(f) + (r && r.c ? ' con ' + pila(r.c) : ' en una ruta nueva')); },
    todas: function (ids) { var f = D.S[0].f, r = mejor(f), L = ids.split('.').map(Number); if (r && r.tope - r.p < L.length) return aviso('Solo ' + (r.tope - r.p === 1 ? 'cabe 1' : 'caben ' + (r.tope - r.p)) + ' ' + diaL(f) + '. Reparte las demás en otro día.'); mueve(L.map(function (i) { return [i, f, r]; }), n(L.length, 'parada va', 'paradas van') + ' ' + diaL(f)); },
    grupo: function (g) { E.grupo = g; U.pastilla($i('t-ag'), g); var a = {}, c = $i('t-pu'); c.querySelectorAll('[data-c]').forEach(function (e) { a[e.dataset.c] = e.getBoundingClientRect(); }); c.innerHTML = puntos(); if (sinMov()) return; c.querySelectorAll('[data-c]').forEach(function (e, i) { var r = e.getBoundingClientRect(), o = a[e.dataset.c]; if (o) e.animate([{ transform: 'translate(' + (o.left - r.left) + 'px,' + (o.top - r.top) + 'px)' }, {}], { duration: 620, delay: i % 13 * 9, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }); }); },
    punto: function (i) { E.punto = E.punto === i ? null : i; $i('t-pu').querySelectorAll('[data-c]').forEach(function (e) { e.classList.toggle('on', Number(e.dataset.c) === E.punto); }); $i('t-cl').innerHTML = puntoF(); },
    pide: function (i, d) { var x = D.ins[i], c = E.pide[x.descripcion] = Math.max(0, cant(x) + d * (x.minimo > 20 ? 5 : 1)), li = document.querySelector('.t-bo [data-i="' + i + '"]'), t = Math.max(x.minimo * 3.2, x.stock * 1.2, 1); li.querySelector('.pe').style.width = Math.min(100 - x.stock / t * 100, c / t * 100) + '%'; li.querySelector('output').textContent = num(c); $i('t-pedir').textContent = pedirT(); $i('t-pedir').disabled = /^Nada/.test(pedirT()); },
    pedir: function () { var L = porPedir().filter(function (x) { return cant(x) > 0; }).map(function (x) { return { desc: x.descripcion, cant: cant(x), unidad: x.unidad || '', insumoId: x.insumoId || '' }; }); if (!L.length) return; haz({ txt: 'Requisición de ' + n(L.length, 'producto', 'productos'), lee: ['req'], pon: function (D) { L.forEach(function (g) { D.ped[g.desc.trim().toLowerCase()] = { cant: g.cant, f: hoy() }; }); }, manda: function () { return G('api_reqGuardar', PIN, { modulo: 'logistica', tipo: 'Insumo', paraTipo: 'bodega', para: 'Bodega de logística', renglones: L, porque: 'Está en el mínimo o por debajo', urgencia: 'Normal', origen: 'Inicio de Logística' }).then(function (r) { aviso('Requisición ' + (r.reqId || '') + ' enviada a Compras'); return { ok: true }; }); } }); },
    msj: function (k) { E.msj = k; pinta(); var a = innerWidth < 700 && document.querySelector('.t-ba article'); if (a) a.scrollIntoView({ block: 'center', behavior: sinMov() ? 'auto' : 'smooth' }); },
    atendido: function (k) { haz({ txt: 'Marcado como atendido', lee: ['ban', 'ini'], pon: function (D) { D.fuera[k] = 1; }, manda: function () { return G('api_cerrarPendiente', PIN, k.slice(4), 'resuelto', 'Atendido desde el Inicio de Logística', 0); } }); },
    visita: function (k, i) { var x = (banda() || []).filter(function (z) { return z.k === k; })[0], d = x && x.ptl.libres[i]; if (!d) return; var id = Number(x.ptl.clienteId) || 0; haz({ txt: 'La visita va ' + diaL(d.fecha) + (d.ruta ? ' con ' + pila(d.ruta.conductor) : ' en una ruta nueva'), lee: ['ban', 'ini'], pon: function (D) { D.fuera[k] = 1; ubica(D, id, d.fecha, d.ruta ? d.ruta.rutaId : ''); }, manda: function () { return G('api_planPonerPedida', PIN, x.ptl.pendienteId, d.fecha, d.ruta ? d.ruta.rutaId : ''); } }); },
    medida: function (m) { E.med = m; var a = $i('t-cu'), z = {}; a.querySelectorAll('.t-ba2>div').forEach(function (b, i) { z[i] = [].map.call(b.querySelectorAll('i'), function (e) { return e.offsetHeight; }); }); a.innerHTML = cuentas(); if (!sinMov()) a.querySelectorAll('.t-ba2>div').forEach(function (b, i) { b.querySelectorAll('i').forEach(function (e, j) { if (z[i] && z[i][j] !== undefined) e.animate([{ height: z[i][j] + 'px' }, {}], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); }); }); completa(); },
    periodo: function (p) { E.per = p; U.pastilla($i('t-pe'), p); $i('t-cu').innerHTML = cuentas(); $i('t-cu').parentNode.querySelector('.t-cb h4').textContent = perT(); if (!sinMov()) document.querySelectorAll('.t-ba2 span').forEach(function (e, i) { e.animate([{ transform: 'scaleY(.05)' }, {}], { duration: 460, delay: i * 14, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }); }); completa(); },
    barra: function (i) { var S = serie(), l = $i('t-le'); if (!l) return; document.querySelectorAll('.t-ba2>div').forEach(function (e, k) { e.classList.toggle('on', k === i); }); l.innerHTML = i < 0 ? leyenda() : '<span><b>' + (E.per === 'mes' ? Number(S.F[i].slice(8)) + ' de ' + mesN(S.F[i], 1) : E.per === 'semana' ? DL[i] : may(mesN(S.F[i], 1))) + ':</b> ' + (S.V[i] ? val(E.med, S.V[i]) : (E.per === 'anio' ? S.F[i].slice(0, 7) > hoy().slice(0, 7) : S.F[i] > hoy()) ? 'todavía no llega' : E.med === 'monto' ? 'sin cargas' : 'sin rutas') + (S.P ? ', la semana anterior ' + val(E.med, S.P[i]) : '') + '</span>'; }
  };
  function cambiaC(D, rid, v) { D.R.forEach(function (r) { if (r.rutaId === rid) r.vehiculo = v; }); }
  function mueveP() { var a = {}, q = '#tb [data-pt]'; document.querySelectorAll(q).forEach(function (e) { a[e.dataset.pt] = e.getBoundingClientRect().left; }); pinta(); if (!sinMov()) document.querySelectorAll(q).forEach(function (e) { var d = a[e.dataset.pt] - e.getBoundingClientRect().left; if (Math.abs(d) > 1) e.animate([{ translate: d + 'px 0' }, { translate: '0 0' }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' }); }); }

  /* ── al día: el Inicio se vuelve a leer cada minuto; aquí se pinta y se marca lo que cambió ── */
  var PRE = 0, ANT = null, TM = 0; addEventListener('pointerdown', function () { PRE = 1; }, true); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { setTimeout(function () { PRE = 0; }, 60); }, true); });   /* no repinta con el dedo puesto: se perdería el toque */
  function llega() {
    clearTimeout(TM); if (typeof INI_TAB === 'undefined' || INI_TAB !== 'hub' || !INI) return; if ($i('tb') && (PRE || VT || E.arr || E.prueba || E.edit || E.razon || E.chip || document.querySelector('#tb input:focus'))) { TM = setTimeout(llega, 500); return; }
    pinta(); var R = D.X, t = tot(R).he, u = hechos(R)[0], a = ANT; ANT = { h: hoy(), t: t, u: u && u[1], m: !!D.md }; if (!a || a.h !== ANT.h || a.m !== ANT.m || t <= a.t || !u) return;
    var s = document.querySelector('#tb .ti[data-id=hoy]'); if (s) { s.classList.add('nv'); setTimeout(function () { s.classList.remove('nv'); }, 2600); } if (u[1] !== a.u) aviso(u[2].split(' ')[0] + ' terminó en ' + u[1] + '.');
  }
  lee();
  var antes = pintarInicio_, QUIEN = '', VI = null, VQ = null, VS = null;
  pintarInicio_ = function () { if (!vistaLogistica_()) return antes.apply(this, arguments); if (!INI) return; if (QUIEN !== llave()) { QUIEN = llave(); E.ord = ORD0.slice(); E.ancho = {}; E.ocu = {}; lee(); } VI = INI; llega(); };
  /* la Bandeja se carga por su cuenta: cuando cambia, cambia su tarjeta */
  setInterval(function () { if (typeof BQ === 'undefined' || INI_TAB !== 'hub' || document.hidden || !$i('tb')) return; if (BQ.inc !== VQ || SQ !== VS) { VQ = BQ.inc; VS = SQ; llega(); } }, 900);
  /* quien pida abrir un asunto del Inicio cae en su área */
  var DONDE = { bloqueo: 'flota', fallas: 'flota', terminada: 'hoy', horario: 'hoy', vencidos: 'cli', diaSinRuta: 'sem', planta: 'pla', inventario: 'bod', bandeja48: 'ban', solicitudes: 'ban' }, toca0 = tocarAtencionIni_;
  tocarAtencionIni_ = function (i) { var a = INI && INI.atencion[i], d = a && DONDE[a.tipo]; if (!d || !$i('tb')) return toca0.apply(this, arguments); cerrarHojaIni_(); if (INI_TAB !== 'hub') mostrarTab('hub'); API.abre(d); };
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || INI_TAB !== 'hub' || E.arr || !$i('tb') || document.querySelector('.ini-velo')) return; var d = $i('dlg'); if (d && d.offsetParent) return; if (E.edit) API.edita(); else if (E.foc) API.abre(''); });
  var w = innerWidth; addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; if ($i('tb') && INI_TAB === 'hub') pinta(); } });
  if (typeof INI !== 'undefined' && INI && INI_TAB === 'hub') pintarInicio_();
  return API;
})();
