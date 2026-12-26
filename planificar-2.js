/* 3.148 · Planificar 2.0 · Estudio de planificación (maqueta aprobada por Álvaro el 25 dic 2026).
   Vuelve a pintar Semana, Día y Mes con los mismos datos (P42.d, PL/ED, P43.mes), los mismos IDs y las mismas
   llamadas al servidor. Lo que no se repinta aquí (reglas, base, recurrentes, ubicar, datos por completar) sigue
   siendo el código de siempre. Se carga después de logistica-diseno.js y avisos-clientes.js. */
window.Planificar2 = (function () {
  'use strict';
  var N = { dens: 'det', orden: 'urg', lado: false, sel: {}, conf: false, cajon: '', sim: null, arma: null, ops: [], rs: {}, cer: { prog: 1, dia: 1 }, mesTab: 'dia', mesA: 'cal', mesL: true, mm: 'dia', mc: 0, kp: 1, mesAb: false, cel: '', foco: -1, soloSin: false, tabDia: 'ruta', cerca: 0 };
  try { var gu = JSON.parse(localStorage.getItem('eco_plan2') || '{}'); N.dens = gu.dens === 'com' ? 'com' : 'det'; N.orden = gu.orden === 'zona' ? 'zona' : 'urg'; N.lado = !!gu.lado; N.mesL = gu.mesL !== false; } catch (e) { /* sin memoria local */ }
  function recordar() { try { localStorage.setItem('eco_plan2', JSON.stringify({ dens: N.dens, orden: N.orden, lado: N.lado, mesL: N.mesL })); } catch (e) { /* sin memoria local */ } }

  /* ── íconos de línea ── */
  function s(t) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>'; }
  var I = {
    izq: s('<path d="m14.5 6-6 6 6 6"/>'), der: s('<path d="m9.5 6 6 6-6 6"/>'), abajo: s('<path d="m6 9.5 6 6 6-6"/>'), x: s('<path d="M6 6l12 12M18 6 6 18"/>'),
    ok: s('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), ojo: s('<path d="M12 4 3 19.500h18z"/><path d="M12 10v4.500M12 17v.1"/>'), reloj: s('<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>'),
    chispa: window.EcoUI ? EcoUI.svg('reposo') : '', lista: s('<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1"/>'),
    persona: s('<circle cx="12" cy="8.500" r="3.500"/><path d="M5 20a7 7 0 0 1 14 0"/>'), no: s('<circle cx="12" cy="12" r="8"/><path d="m6.500 6.500 11 11"/>'), mapa: s('<path d="M4 6.500 9 4l6 2.500L20 4v13.500L15 20l-6-2.500L4 20zM9 4v13.500M15 6.500V20"/>'),
    lupa: s('<circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4.500 4.500"/>'), planta: s('<path d="M4 20V10l5 3v-3l5 3V5h6v15z"/>'), eng: s('<circle cx="12" cy="12" r="3"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>'),
    prueba: s('<path d="M9.500 3.500h5M10.500 3.500V9L5 18.500A1.500 1.500 0 0 0 6.500 20.500h11a1.500 1.500 0 0 0 1.500-2L13.500 9V3.500M8 14.500h8"/>'), msj: s('<path d="M4 5h16v11H9.500L5 20v-4H4z"/><path d="M8.500 9.500h7M8.500 12.500h4.500"/>'),
    orden: s('<path d="M7 5v14M4 16l3 3 3-3M14 6h6M14 12h5M14 18h3"/>'), mas: s('<path d="M12 5v14M5 12h14"/>'), puntos: s('<path d="M6 12h.1M12 12h.1M18 12h.1"/>'), asa: s('<path d="M9 7h.1M15 7h.1M9 12h.1M15 12h.1M9 17h.1M15 17h.1"/>'),
    cal: s('<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>'), rec: s('<path d="M20 11a8 8 0 0 0-14-4.500L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4.500l2-2.500M20 20v-5h-5"/>'), casa: s('<path d="M4 11.500 12 5l8 6.500V20h-5v-5H9v5H4z"/>'),
    pin: s('<path d="M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>'), lado: s('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M14 5v14"/>'), adel: s('<path d="m15 7 4.500 4.500L15 16M19 11.500h-9a5 5 0 0 0 0 10h2"/>'), hoja: s('<path d="M6 4h8l4 4v12H6z"/><path d="M14 4v4h4"/>'), atras: s('<path d="M9 7 4.500 11.500 9 16M5 11.500h9a5 5 0 0 1 0 10h-2"/>'),
    sube: s('<path d="M12 19V5M6 11l6-6 6 6"/>'), baja: s('<path d="M12 5v14M6 13l6 6 6-6"/>'), play: s('<path d="M8 5.5v13l10.500-6.500z"/>'), pausa: s('<path d="M9 6v12M15 6v12"/>'), tel: s('<path d="M6 4h3l1.500 4.500L8.500 10a11 11 0 0 0 5.500 5.500l1.500-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>'), foco: s('<circle cx="12" cy="12" r="3"/><path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4"/>')
  };
  /* ── textos: siempre 12 horas con a. m. / p. m. ── */
  function h12(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; var h = Math.floor(m / 60); return ((h % 12) || 12) + ':' + ('0' + m % 60).slice(-2); }
  function ap(m) { return (((Math.round(m) % 1440) + 1440) % 1440) < 720 ? 'a.\u00a0m.' : 'p.\u00a0m.'; }
  function H(m) { return h12(m) + '\u00a0' + ap(m); }
  function HT(t) { var m = plMin_(t); return m === null || m === undefined ? String(t || '') : H(m); }
  function rango(a, b) { return h12(a) + (ap(a) === ap(b) ? '' : ' ' + ap(a)) + '–' + H(b); }
  function rangoT(a, b) { var x = plMin_(a), y = plMin_(b); return x === null || y === null ? '' : rango(x, y); }
  function n(c, uno, varios) { return c + ' ' + (c === 1 ? uno : varios); }
  function miles(x) { return Math.round(x).toLocaleString('en-US'); }
  function pila(c) { return String(c || 'Sin conductor').split(' ')[0]; }
  function dur(m) { m = Math.round(Math.abs(m)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); }
  function km(a, b) { return plKm_(a, b); }
  var ACENTOS = ['#64748b', '#4a7ba7', '#7d82b8', '#5d8a99', '#8792a6'];
  function acento(placa) { var S = P42.d || P43.mes || PL, V = (S && S.vehiculos) || [], k = V.findIndex(function (v) { return v.placa === placa; }); return ACENTOS[(k < 0 ? 0 : k) % ACENTOS.length]; }
  /* ── 3.151: cada ruta con su color ──
     El color sale del día (lunes rosado, martes azul…); si ese día salen dos camiones, el segundo toma otro, y de una semana a la
     siguiente cambia el tono, para no confundir el jueves 3 con el jueves 10. Es el mismo en el mapa, el calendario, la tira y las
     listas: el calendario sirve de leyenda. */
  var CDIA = ['#d6246e', '#1f5fe0', '#cf4307', '#5a189a', '#007a6e', '#1f2a3d', '#8a6200'], CEXT = ['#3d7d1c', '#5b3a29', '#0a6ea8', '#a3123a'], CEX0 = [0, 1, 2, 3, 1, 0, 2], CTONO = [-.4, .08, -.2, 0, -.3];
  function colorR(d, r) {
    if (r.tipo === 'planta') return '#64748b'; var w = (new Date(d.fecha + 'T12:00:00').getDay() + 6) % 7, id = String(r.rutaId || 'z'), k = (d.rutas || []).filter(function (x) { return x.tipo !== 'planta' && String(x.rutaId) < id; }).length;
    var c = k ? CEXT[(CEX0[w] + k - 1) % CEXT.length] : CDIA[w], t = CTONO[Math.floor((Number(d.fecha.slice(8)) - 1) / 7)];
    return '#' + [1, 3, 5].map(function (i) { var v = parseInt(c.slice(i, i + 2), 16); return ('0' + Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t).toString(16)).slice(-2); }).join('');
  }
  /* el tamaño lo decide el espacio del centro: con la barra lateral suelta cabe más */
  function escr() { var p = $('pantalla-plan'), w = p ? p.offsetWidth : 0; return !esEscritorio_() ? 'cel' : (w ? w >= 1030 : window.innerWidth >= 1320) ? 'esc' : 'port'; }
  function att(x) { return esc(String(x)).replace(/'/g, '&#39;'); }
  function bot(cls, onclick, dentro, extra) { return '<button type="button" class="' + cls + '" onclick="' + onclick + '"' + (extra || '') + '>' + dentro + '</button>'; }

  /* ── selector con pastilla que se desliza ── */
  function seg(id, ops, val, fn, rot) {
    return '<div class="pn-seg" id="' + id + '" role="group" aria-label="' + rot + '"><i></i>' + ops.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === val) + '" onclick="' + fn + '(\'' + o[0] + '\')"' + (o[2] ? ' aria-label="' + o[1] + '" title="' + o[1] + '"' : '') + '>' + (o[2] ? o[2] + '<span>' + o[1] + '</span>' : o[1]) + '</button>'; }).join('') + '</div>';
  }
  function pastilla(el, val) {
    if (!el) return;
    if (val !== undefined) [].forEach.call(el.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === val)); });
    var b = el.querySelector('button[aria-pressed=true]'), i = el.querySelector('i'); if (!b || !i) return;
    i.style.width = b.offsetWidth + 'px'; i.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    if (!el._lista) requestAnimationFrame(function () { el._lista = 1; el.classList.add('mueve'); });
  }
  function pastillas() { [].forEach.call(document.querySelectorAll('#pantalla-plan .pn-seg'), function (e) { pastilla(e); }); }

  /* ════════ encabezado: el mismo para las tres vistas ════════ */
  var cab0 = p42Cab_;
  p42Cab_ = function () {
    var r = cab0.apply(this, arguments), p = $('pantalla-plan'); if (!p || !esSupervisor()) return r;
    p.classList.add('pn'); p.classList.remove('p3100', 'p399-ampliada');
    var c = $('pn-cab');
    if (!c) {
      c = document.createElement('header'); c.id = 'pn-cab';
      c.innerHTML = '<div class="pn-tit"><h1>Planificar</h1></div>' + seg('pn-vista', [['semana', 'Semana'], ['dia', 'Día'], ['mes', 'Mes']], P42.vista, 'p42Vista_', 'Vista') +
        '<div class="pn-nav"><button type="button" class="pn-ic" aria-label="Anterior" onclick="p42Flecha_(-1)">' + I.izq + '</button><label class="pn-fe"><span id="pn-per"></span></label><button type="button" class="pn-ic" aria-label="Siguiente" onclick="p42Flecha_(1)">' + I.der + '</button></div><span class="pn-sp"></span><div id="pn-her"></div>';
      p.insertBefore(c, p.firstChild);
      var sub = $('pl-sub'), fe = $('pl-fecha'); if (sub) c.querySelector('.pn-tit').appendChild(sub);
      if (fe) { c.querySelector('.pn-fe').appendChild(fe); fe.setAttribute('aria-label', 'Elegir fecha'); fe.className = ''; fe.addEventListener('click', function () { try { fe.showPicker(); } catch (e) { /* el navegador abre el suyo */ } }); }
      fe.setAttribute('onchange', "if(this.value){ if(P42.vista==='semana') p42Cargar_(this.value); else if(P42.vista==='mes') p43MesCargar_(this.value.slice(0,7)); else plCargar_(this.value); }");
    }
    p.setAttribute('data-vista', P42.vista);
    herramientas(); pastilla($('pn-vista'), P42.vista);
    return r;
  };
  function periodo(t) { var e = $('pn-per'); if (e && e.textContent !== t) e.textContent = t; }
  function areaSem() { return P399.semana === 'mapa' ? 'mapa' : N.lin ? 'linea' : 'plan'; }
  function herramientas() {
    var c = $('pn-her'); if (!c) return;
    var v = P42.vista, eng = bot('pn-ic', 'p42Reglas_()', I.eng, ' aria-label="Reglas de Eco y de la ruta" title="Reglas de Eco y de la ruta"'), h = '';
    if (v === 'semana') h = seg('pn-area', [['plan', 'Tablero'], ['linea', 'Línea'], ['mapa', 'Mapa']], areaSem(), 'Planificar2.area', 'Área de trabajo') + seg('pn-dens', [['det', 'Detallada', I.lista], ['com', 'Compacta', s('<path d="M4 7h16M4 12h16M4 17h16"/>')]], N.dens, 'Planificar2.densidad', 'Densidad') +
      bot('pn-b pn-lado', 'Planificar2.lado()', I.lado + '<span>Mapa al lado</span>', ' id="pn-lado"') + eng;
    else if (v === 'dia') h = seg('pn-area', [['plan', 'Ruta'], ['mapa', 'Mapa']], P399.dia, 'Planificar2.area', 'Área de trabajo') + bot('pn-b pn-avi', "avzAbrirDia_()", I.msj + '<span>Avisos</span><em id="pn-avn"></em>', ' id="pn-avi" aria-label="Avisos a clientes de este día"') +
      bot('pn-b pn-rec', 'plRecurrentes_()', I.rec + '<span>Recurrentes</span><em id="pn-rn"></em>', ' title="Clientes recurrentes"') + bot('pn-b pn-bas', 'plConfig_()', I.casa + '<span>Base</span>', ' title="La base y la hora de salida"') + eng;
    else h = seg('pn-area', [['cal', 'Calendario'], ['mapa', 'Mapa']], areaMes(), 'Planificar2.area', 'Área de trabajo') + bot('pn-b pn-lado', 'Planificar2.lado()', I.lado + '<span>Mapa al lado</span>', ' id="pn-lado"') + eng;
    if (c._v !== v) { c._v = v; c.innerHTML = h; }
    pastilla($('pn-area'), v === 'dia' ? P399.dia : v === 'mes' ? areaMes() : areaSem()); pastilla($('pn-dens'), N.dens);
    var l = $('pn-lado'); if (l) { l.setAttribute('aria-pressed', String(v === 'mes' ? N.mesL : N.lado)); l.hidden = v === 'mes' ? areaMes() === 'mapa' || escr() !== 'esc' : P399.semana === 'mapa'; if ($('pn-dens')) $('pn-dens').hidden = areaSem() !== 'plan'; }
    var rn = $('pn-rn'); if (rn) rn.textContent = ($('pl-rec-n') || {}).textContent || '';
  }

  /* ════════ lo que se está guardando: se ve en su destino desde el primer momento ════════ */
  function conCambios(datos, mes) {
    if (!datos || !datos.dias) return;
    p399Proyectar_(datos, mes);
    N.ops = N.ops.filter(function (o) { return !(o.e === 'ok' && (o.visto || Date.now() - o.t > 45000)); });
    N.ops.forEach(function (o) {
      var dd = datos.dias.filter(function (d) { return d.fecha === o.f; })[0], llave = mes ? 'ids' : 'paradas';
      var esta = function (r) { return r[llave].some(function (p) { return Number(mes ? p : p.clienteId) === o.id; }); };
      if (o.e === 'ok' && dd && dd.rutas.some(esta) && !(o.rutaId && datos.dias.some(function (d) { return d.rutas.some(function (r) { return r.rutaId === o.rutaId && esta(r); }); }))) { o.visto = 1; dd.rutas.forEach(function (r) { r[llave].forEach(function (p) { if (!mes && Number(p.clienteId) === o.id && Date.now() - o.t < 1600) p._ok = 1; }); }); return; }
      if (o.rutaId) datos.dias.forEach(function (d) { d.rutas.forEach(function (r) { if (r.rutaId === o.rutaId) { r[llave] = r[llave].filter(function (p) { return Number(mes ? p : p.clienteId) !== o.id; }); r.tramos = r.geo = r.km = null; } }); });
      if (!dd || dd.rutas.some(esta)) return;
      var r = dd.rutas.filter(function (x) { return x.rutaId === o.dest; })[0] || dd.rutas.filter(function (x) { return x.estadoPlan === 'borrador'; })[0];
      if (!r) { var de = o.ruta || {}; r = { rutaId: 'nueva-' + o.f, conductor: de.conductor || (datos.conductores || [])[0] || '', vehiculo: de.vehiculo || (datos.vehiculos[0] || {}).placa || '', estadoPlan: 'borrador', tipo: 'recoleccion', horaSalida: '', kg: 0, paradas: [], ids: [] }; dd.rutas.push(r); }
      r.tramos = r.geo = r.km = null;
      var lu = o.pos === undefined || o.pos === null ? 999 : o.pos; if (mes) { r.ids.splice(lu, 0, o.id); r._g = o.e; } else r.paradas.splice(Math.max(hechas(r), lu), 0, { clienteId: o.id, horaPlan: '', origen: '', hecha: false, _g: o.e === 'ok' ? 0 : 1, _ok: o.e === 'ok' ? 1 : 0 });
    });
    ordenados(datos);
    if (!mes) datos.dias.forEach(function (d) { d.rutas.forEach(function (r) { var x = N.rs[r.rutaId]; if (!x) return; if (x === 'ok') { if (r.estadoPlan === 'publicada') delete N.rs[r.rutaId]; r.estadoPlan = 'publicada'; r._pub = 'ok'; } else r._pub = x; }); });
  }
  /* pedir directo al servidor. Lo que guarda va con etiqueta, para que un reintento no lo repita, y sin la cola de «sin señal»:
     la pantalla ya dijo que ese cambio no se guardó, y no debe aparecer solo más tarde. */
  function pide(fn, a, bien, mal) {
    var P = window.PUENTE, k = /Guardar|guardar|borrar|mover|Mover|Poner|Deshacer/.test(fn) ? 'guardar' : 'llamar';
    var malo = function (e) { mal(!e || e.reintentable || !e.message ? 'Sin conexión' : e.message.replace(/\.$/, '')); };
    if (P && P.activo && P[k]) P[k].apply(P, [fn].concat(a)).then(bien, malo);
    else { var q = google.script.run.withSuccessHandler(bien).withFailureHandler(malo); q[fn].apply(q, a); }
  }
  function repintar() { if (!$('pantalla-plan') || !$('pantalla-plan').classList.contains('activa')) return; if (P42.vista === 'semana') p42Pintar_(false); else if (P42.vista === 'mes') p43Mes_(false); else if (PL && ED) p43Dia_(); }
  /* volver a leer lo que quedó en el servidor, sin borrar lo que se ve */
  function refrescar() {
    var c, f; if (P42.vista === 'dia') { if (PL_F) plCargar_(PL_F, true, true); return; }
    c = {}; if (P42.vista === 'semana') { P42.vuelo = c; pide('api_planSemana', [PIN, P42.ref || PL_F], function (r) { if (P42.vuelo !== c) return; P42.vuelo = false; if (!r || !r.ok) return; P42.d = r; P42.ref = r.lunes; p42Pintar_(false); }, function () { if (P42.vuelo === c) P42.vuelo = false; }); return; }
    f = P43.mesRef; P43.vuelo.mes = c; pide('api_planMes', [PIN, f], function (r) { if (P43.vuelo.mes !== c) return; P43.vuelo.mes = false; if (!r || !r.ok) return; P43.mes = r; p43Mes_(false); }, function () { if (P43.vuelo.mes === c) P43.vuelo.mes = false; });
  }
  function falla(o, txt) { o.e = 'mal'; N.ops = N.ops.filter(function (x) { return x !== o; }); N.vuelve = o.id; repintar(); N.vuelve = 0; avisoToast(txt || 'No se guardó. ' + o.nombre + ' volvió a donde estaba.'); }
  function avisoToast(t) { var e = $('toast'); toast(t); if (e) e.setAttribute('role', 'status'); var a = $('p43-av'); if (a) a.classList.remove('on'); }
  var cola = [];
  function siguiente() {
    if (P43.moviendoDia) return; var o = cola.shift(); if (!o) return;
    P43.moviendoDia = o.rutaId || true;
    if (o.orden) { reponer(o.rutaId, o.f, o.orden, 0, function (ok, e) { P43.moviendoDia = null; o.listo(ok, e); if (cola.length) siguiente(); else refrescar(); }, o.como, o.estricto); return; }
    var fin = function (r) {
      P43.moviendoDia = null;
      var d = r && (r.destino || {});
      if (!r || !r.ok) falla(o, (r && r.error) || '');
      else if (!o.pedida && (r.sinCambio || !d.fecha || d.fecha !== o.f || !d.rutaId || d.rutaId === o.rutaId || r.agregada === false)) falla(o, 'El servidor no confirmó el cambio de ' + o.nombre + '. Se muestra como está guardado.');
      else {
        o.e = 'ok'; o.t = Date.now(); o.dest = d.rutaId || o.dest; p43QuitarOrigenTraslado_(o.rutaId, o.id); if (o.alMover) o.alMover();
        var atras = vuelve1(o), sola = !cola.length; if (o.pos !== undefined && o.pos !== null) cola.unshift({ orden: { id: o.id, i: o.pos }, rutaId: o.dest, f: o.f, estricto: 1, listo: function (ok) { if (!ok) avisoToast(o.nombre + ' pasó, pero quedó al final de la ruta.'); } });
        if (o.vuelta) { p43Aviso_('Deshecho: ' + o.nombre + ' volvió al ' + p42Dia_(o.f) + (o.como && o.como.pub ? ' · la ruta quedó en borrador' : '')); cola.unshift({ orden: o.vord, rutaId: o.dest, f: o.f, como: o.como, listo: function (ok) { if (!ok) avisoToast(o.nombre + ' volvió, pero quedó al final de su ruta.'); } }); repintar(); }
        else if (atras && sola) ofrece(o.nombre + ' pasó al ' + p42Dia_(o.f) + (d.nueva ? ' · ruta nueva en borrador' : ''), atras);
        else if (sola) p43Aviso_(o.lote > 1 ? n(o.lote, 'cliente asignado', 'clientes asignados') + ' al ' + p42Dia_(o.f) : o.nombre + ' pasó al ' + p42Dia_(o.f) + (d.nueva ? ' · ruta nueva en borrador' : ''));
        if (P42.vista === 'dia' && ED && ED.rutaId === o.rutaId) { PL_KMG = null; plPintar_(); } else repintar();
        setTimeout(repintar, 1700);
      }
      if (cola.length) siguiente(); else refrescar();
    };
    var mal = function (e) { P43.moviendoDia = null; falla(o, e + ': ' + o.nombre + ' volvió a donde estaba.'); if (cola.length) siguiente(); else refrescar(); };
    if (o.pedida) pide('api_planPonerPedida', [PIN, o.pedida, o.f, o.dest || ''], fin, mal); else pide('api_moverParada', [PIN, o.rutaId || '', o.id, o.f, o.dest || ''], fin, mal);
  }
  function enviar(o) { o.e = 'g'; o.t = Date.now(); o.id = Number(o.id); memoria(o); N.ops.push(o); cola.push(o); }
  /* el Mes y el Día siguen llamando a esta función de siempre */
  p43EnviarTraslado_ = function (rutaId, id, f, dest, nombre, alMover, pos) { enviar({ pos: pos, rutaId: rutaId, id: id, f: f, dest: dest || '', nombre: nombre, alMover: alMover, ruta: rutaDe(rutaId) }); repintar(); siguiente(); };
  function rutaDe(rutaId) { var r = null, D = P42.vista === 'mes' ? P43.mes : P42.d; ((D && D.dias) || []).forEach(function (d) { d.rutas.forEach(function (x) { if (x.rutaId === rutaId) r = x; }); }); return r; }
  /* poner o mover uno o varios clientes, con una sola pregunta si hace falta */
  function mover(L, f, dest, pos) {
    var S = P42.d, d = S && S.dias.filter(function (x) { return x.fecha === f; })[0]; if (!d || !L.length) return;
    if (N.pr) { N.sel = {}; N.cajon = escr() === 'cel' ? '' : N.cajon; P42.dSel = f; cambia(function (T) { var k = 0; L.forEach(function (x) { if (pone(T, x.id, f, dest === 'nueva!' && k ? N.pr.ur : dest, pos, x.rutaId)) k++; }); vacias(T); return k ? undefined : false; }); return; }
    var pend = L.some(function (x) { return x.rutaId && p399Pendiente_(null, x.rutaId); });
    if (pend) { avisoToast('Guarda o descarta primero los cambios del Día antes de modificar esta ruta.'); return; }
    var r = recibe(S, d, dest, L[0].id, L[0].rutaId);
    var hacer = function () {
      L.forEach(function (x) {
        var t = !x.rutaId && S.toca.filter(function (y) { return Number(y.id) === Number(x.id) && y.g === 'pedida'; })[0];
        enviar({ pos: L.length === 1 && r && r.rutaId === dest ? pos : null, rutaId: x.rutaId || '', id: x.id, f: f, dest: r && String(r.rutaId).indexOf('nueva') ? r.rutaId : '', nombre: p42Corto_((S.clientes[x.id] || {}).nombre), lote: L.length, ruta: rutaDe(x.rutaId), pedida: t ? t.pendienteId : 0 });
      });
      N.sel = {}; N.cajon = escr() === 'cel' ? '' : N.cajon; P42.dSel = f; repintar(); siguiente();
    };
    unaPregunta(S, L.map(function (x) { return x.id; }), L[0].rutaId, f, publicadas(L.map(function (x) { return x.rutaId && rutaDe(x.rutaId); }).concat(r)), L.length === 1 ? (S.clientes[L[0].id] || {}).nombre : L.length + ' clientes', 0, hacer);
  }
  p42Mover_ = function (rutaId, id, f, dest) { mover([{ rutaId: rutaId, id: Number(id) }], f, dest); };

  /* ════════ problemas de la semana (lo que resalta el modo de conflictos) ════════ */
  function bloqueo(placa) { var v = [P42.d, PL].map(function (D) { return D && (D.vehiculos || []).filter(function (x) { return x.placa === placa && x.bloqueo; })[0]; }).filter(Boolean)[0]; return v ? v.bloqueo : ''; }
  function abierta(d) { return !d.pasado && !d.feriado; }
  function libre(S, d) { var v = S.vehiculos.filter(function (x) { return !bloqueo(x.placa); }), u = d.rutas.map(function (r) { return r.vehiculo; }); return v.filter(function (x) { return u.indexOf(x.placa) < 0; })[0]; }
  /* dónde queda bien un cliente: al final de cada ruta, sin salirse de horario, de carga ni de la hora tope */
  function lugares(S, id, rutaId) {
    var c = S.clientes[id] || {}, tope = plMin_(S.config.tope) || 960, L = [];
    S.dias.forEach(function (d) {
      if (!abierta(d) || d.tipo === 'descanso') return;
      d.rutas.forEach(function (r) {
        if (r.rutaId === rutaId || r.tipo === 'planta' || r.paradas.some(function (p) { return Number(p.clienteId) === Number(id); })) return;
        var A = p42Calc_(r, S), B = p42Calc_({ horaSalida: r.horaSalida, paradas: r.paradas.concat([{ clienteId: id }]) }, S), z = B.p[B.p.length - 1], cap = f48Cap_(r.vehiculo);
        var mal = z.ok === false ? 'llega fuera de su horario' : bloqueo(r.vehiculo) ? r.vehiculo + ' no puede salir' : cap && B.kg > cap ? 'pasa la carga del camión' : B.regreso > tope ? 'regresa después de la hora tope' : '';
        L.push({ d: d, r: r, mal: mal, km: Math.max(0, B.km - A.km), lleg: z.lleg, lejos: c.lat ? r.paradas.reduce(function (m, p) { var q = S.clientes[p.clienteId] || {}; return q.lat ? Math.min(m, km([c.lat, c.lng], [q.lat, q.lng])) : m; }, 99) : 99 });
      });
    });
    return L.sort(function (a, b) { return (a.mal ? 1 : 0) - (b.mal ? 1 : 0) || a.km - b.km; });
  }
  function problemas(S) {
    var L = []; N.malos = {};
    S.dias.forEach(function (d) {
      if (!abierta(d)) return;
      d.rutas.forEach(function (r) {
        if (r.tipo === 'planta') return;
        var K = p42Calc_(r, S), b = bloqueo(r.vehiculo);
        if (b && r.paradas.length && !r.paradas.every(function (p) { return p.hecha; })) { var l = libre(S, d); L.push({ t: 'camion', f: d.fecha, rutaId: r.rutaId, txt: r.vehiculo + ' no puede salir: ' + b, arr: l ? { txt: 'Cambiar a ' + l.placa, fn: "Planificar2.camion('" + att(r.rutaId) + "','" + att(l.placa) + "')" } : { txt: 'Abrir el día', fn: "p42AbrirDia_('" + d.fecha + "')" } }); }
        r.paradas.forEach(function (p, i) {
          if (p.hecha || p._g) return; var c = S.clientes[p.clienteId] || {};
          if (p.suspendido) { L.push({ t: 'suspendido', f: d.fecha, rutaId: r.rutaId, id: p.clienteId, txt: 'Suspendido', arr: { txt: 'Sacar', fn: "f48Sacar_('" + att(r.rutaId) + "'," + p.clienteId + ')' } }); return; }
          if (K.p[i].ok !== false) return;
          var ord = r.paradas.length > 1 && p44Fuera_(r, p44OptLocal_(p44Req_(d, r)).orden).fuera === 0, lu = ord ? null : lugares(S, p.clienteId, r.rutaId).filter(function (x) { return !x.mal; })[0];
          L.push({ t: 'horario', f: d.fecha, rutaId: r.rutaId, id: p.clienteId, txt: 'Llega ' + H(K.p[i].lleg) + '; atiende ' + rangoT(c.hDesde, c.hHasta), arr: ord ? { txt: 'Reordenar la ruta', fn: "Planificar2.reordenar('" + att(r.rutaId) + "')" } : lu ? { txt: 'Pasar al ' + p42Dia_(lu.d.fecha), fn: "Planificar2.poner(" + p.clienteId + ",'" + lu.d.fecha + "','" + att(lu.r.rutaId) + "','" + att(r.rutaId) + "')" } : { txt: 'Elegir otro día', fn: "p42Elegir_('" + att(r.rutaId) + "'," + p.clienteId + ')' } });
        });
      });
    });
    sinDia(S).forEach(function (t) {
      var fr = p398Cliente_(t.id, S); if (!(t.g === 'atrasado' || (fr && fr.estado === 'vencido'))) return;
      var lu = lugares(S, t.id).filter(function (x) { return !x.mal; })[0], f = lu ? lu.d.fecha : t.sug;
      N.malos[t.id] = 1; L.push({ t: 'vencido', id: t.id, txt: 'Vencido hace ' + n(t.dias || Math.abs((fr || {}).dias || 0), 'día', 'días') + ' y sin día', arr: f ? { txt: 'Poner el ' + p42Dia_(f), fn: 'Planificar2.poner(' + t.id + ",'" + f + "','" + (lu ? att(lu.r.rutaId) : '') + "','')" } : { txt: 'Elegir día', fn: "p42Elegir_(''," + t.id + ')' } });
    });
    return L;
  }

  /* ════════ clientes de la Semana ════════ */
  function sinDia(S) { var ya = {}; N.ops.forEach(function (o) { if (o.e !== 'mal') ya[o.id] = 1; }); return (S.toca || []).filter(function (t) { return S.clientes[t.id] && !ya[Number(t.id)]; }); }
  function todos(S) {
    var L = sinDia(S).slice(), v = {}, en = {}; L.forEach(function (t) { v[Number(t.id)] = 1; });
    S.dias.forEach(function (d) { d.rutas.forEach(function (r) { r.paradas.forEach(function (p) { if (!d.pasado) (en[Number(p.clienteId)] = en[Number(p.clienteId)] || []).push(d.fecha); }); }); });
    (S.programados || []).forEach(function (t) { if (!v[Number(t.id)] && S.clientes[t.id]) { v[Number(t.id)] = 1; L.push(Object.assign({}, t, { g: 'prog' })); } });
    (S.frecuencias398 || []).forEach(function (c) {
      var id = Number(c.clienteId), cl = S.clientes[id]; if (v[id] || !cl) return; v[id] = 1;
      /* «Nuevos» son solo los que nunca han tenido una visita; los demás van a su grupo */
      L.push({ id: id, g: en[id] || (c.programaciones || []).length ? 'prog' : cl.ultima || c.ultima ? (c.estado === 'vencido' ? 'atrasado' : 'dia') : 'nuevo', dias: c.estado === 'vencido' ? Math.abs(Number(c.dias)) : 0 });
    });
    L.forEach(function (t) { t.en = en[Number(t.id)] || []; if (t.g === 'nuevo' && (S.clientes[t.id].ultima || t.en.length)) t.g = t.en.length ? 'prog' : 'vence'; });
    return L;
  }
  var GR = [['pedida', 'Pedidas por el cliente'], ['atrasado', 'Atrasados'], ['fijo', 'Fijos y recurrentes'], ['vence', 'Les toca esta semana'], ['extra', 'Recolección extra'], ['nuevo', 'Nuevos, sin visitas'], ['prog', 'Ya tienen día'], ['dia', 'No les toca esta semana']];
  var FI = [['todos', 'Todos', 'Todos'], ['vencido', 'Vencid.', 'Vencidos'], ['hoy', 'Hoy', 'Vencen hoy'], ['proximo', 'Próx.', 'Próximos a vencer'], ['tarde', 'Tarde', 'Programados tarde'], ['adelanto', 'Antes', 'Adelantados']];
  function filtros(vista, datos, ids) {
    var F = (datos.frecuencias398 || []).filter(function (c) { return !ids || ids.indexOf(Number(c.clienteId)) >= 0; }), k = p398Contar_(F); k.todos = ids ? ids.length : F.length;
    return '<div class="pn-fi" role="group" aria-label="Filtrar por vencimiento">' + FI.map(function (x) { return '<button type="button" aria-pressed="' + (PV26[vista] === x[0]) + '" aria-label="' + x[2] + ': ' + (k[x[0]] || 0) + '" title="' + x[2] + '" onclick="pv26Filtrar_(\'' + vista + '\',\'' + x[0] + '\')"><b>' + (k[x[0]] || 0) + '</b>' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function estado(c) {
    if (!c) return ''; if (c.recurrente || c.estado === 'recurrente') return 'Recurrente';
    var d = Math.abs(Number(c.dias) || 0);
    return c.estado === 'vencido' ? '<em class="bad">Vencido hace ' + n(d, 'día', 'días') + '</em>' : c.estado === 'hoy' ? '<em class="warn">Vence hoy</em>' : c.estado === 'proximo' ? 'Vence en ' + n(d, 'día', 'días') : c.estado === 'sinfecha' ? '<em class="warn">Sin fecha de vencimiento</em>' : 'Al día';
  }
  function fila(t, S) {
    var c = S.clientes[t.id], fr = p398Cliente_(t.id, S), sel = !!N.sel[t.id], libreS = t.g !== 'prog', sug = t.sug && libreS;
    var alerta = fr && (fr.programaciones || []).filter(function (p) { return p.alerta === 'tarde'; })[0];
    var det = t.en.length ? 'Va el ' + t.en.map(p42Dia_).join(' y el ') + (alerta ? ' · <em class="warn">' + n(Math.abs(alerta.desfaseDias), 'día', 'días') + ' tarde</em>' : '') : t.g === 'extra' || t.g === 'pedida' ? (t.folio ? esc(t.folio) + ' · ' : '') + esc(t.cuando || t.porque || 'La pidió el cliente') : estado(fr);
    return '<div class="pn-cl' + (sel ? ' sel' : '') + ((N.malos || {})[t.id] ? ' prob' : '') + '" data-id="' + t.id + '"' + mv('', t.id, '') + ' onmouseenter="Planificar2.cerca(' + t.id + ')" onmouseleave="Planificar2.cerca(0)">' +
      '<label class="pn-ck"><input type="checkbox"' + (sel ? ' checked' : '') + ' onchange="Planificar2.marcar(' + t.id + ',this.checked)" aria-label="Elegir ' + att(c.nombre) + '"><i>' + I.ok + '</i></label>' +
      '<button type="button" class="tx" onclick="p42Elegir_(\'\',' + t.id + ')"><b>' + marca(c.nombre) + '</b><small>' + marca(titulo(c.zona) || 'Sin zona') + (c.kg ? ' · ' + Math.round(c.kg) + ' kg' : '') + (c.lat ? '' : ' · <em class="bad">Sin ubicación</em>') + '</small><small>' + det + '</small></button>' +
      (sug ? bot('pn-sg', "event.stopPropagation();Planificar2.poner(" + t.id + ",'" + t.sug + "','','')", I.chispa + 'Eco · ' + p42Dia_(t.sug), ' title="El día que sugiere Eco" aria-label="Poner a ' + att(c.nombre) + ' el ' + p42Dia_(t.sug) + ', el día que sugiere Eco"') : '') +
      bot('pn-as', "p42Elegir_(''," + t.id + ')', libreS ? 'Asignar' : 'Otro día') + '</div>';
  }
  function titulo(z) { return String(z || '').toLowerCase().replace(/(^|\s)\S/g, function (x) { return x.toUpperCase(); }); }
  function buscado() { return (P42.vista === 'mes' ? PV26.mesQ : P42.vista === 'dia' ? P43.dq : P42.bus) || ''; }
  function marca(t) { t = String(t || ''); var q = buscado().trim(), k = q ? t.toLowerCase().indexOf(q.toLowerCase()) : -1; return k < 0 ? esc(t) : esc(t.slice(0, k)) + '<mark>' + esc(t.slice(k, k + q.length)) + '</mark>' + esc(t.slice(k + q.length)); }
  p43ClientesSemana_ = function (S, q) {
    q = (q || '').toLowerCase();
    var L = todos(S).filter(function (t) { var c = S.clientes[t.id]; return (!q || (c.nombre + ' ' + c.zona).toLowerCase().indexOf(q) >= 0) && pv26Coincide_(p398Cliente_(t.id, S), PV26.semana) && (!N.soloSin || ['prog', 'dia'].indexOf(t.g) < 0); });
    var abierto = q || PV26.semana !== 'todos', h = '', grupo = function (k, tit, G) {
      if (!G.length) return ''; var cer = !abierto && N.cer[k], ids = G.map(function (t) { return t.id; }).join(','), todosSel = G.every(function (t) { return N.sel[t.id]; });
      return '<section class="pn-gr' + (cer ? ' cer' : '') + '" data-g="' + att(k) + '"><h3><button type="button" aria-expanded="' + !cer + '" onclick="Planificar2.grupo(this)">' + I.abajo + '<span>' + esc(tit) + '</span><b>' + G.length + '</b></button>' + (N.orden === 'zona' ? '<button type="button" class="pn-lk" onclick="Planificar2.zona([' + ids + '],' + !todosSel + ')">' + (todosSel ? 'Quitar' : 'Elegir todos') + '</button>' : '') + '</h3><div class="pn-pl"><div>' + G.map(function (t) { return fila(t, S); }).join('') + '</div></div></section>';
    };
    if (N.orden === 'zona') { var Z = {}; L.forEach(function (t) { var z = S.clientes[t.id].zona || 'Sin zona'; (Z[z] = Z[z] || []).push(t); }); Object.keys(Z).sort().forEach(function (z) { h += grupo('z' + z, titulo(z), Z[z].sort(function (a, b) { return GR.findIndex(function (g) { return g[0] === a.g; }) - GR.findIndex(function (g) { return g[0] === b.g; }); })); }); }
    else GR.forEach(function (g) { h += grupo(g[0], g[1], L.filter(function (t) { return t.g === g[0]; })); });
    return h || '<p class="pn-va">' + (q ? 'Nadie con «' + esc(P42.bus) + '».' : N.soloSin ? 'Todos tienen día esta semana.' : 'Nadie con este filtro.') + '</p>';
  };
  function panelClientes(S) {
    var T = todos(S), sd = sinDia(S).length;
    return '<div class="pn-ph"><h2>Clientes</h2><span>' + (sd ? n(sd, 'sin día', 'sin día') : 'Todos con día') + '</span>' + bot('pn-ic pn-cz', 'Planificar2.cajon()', I.x, ' aria-label="Cerrar clientes"') + '</div>' +
      '<div class="pn-bu">' + I.lupa + '<input class="p42-bus" type="search" placeholder="Buscar cliente o zona" aria-label="Buscar cliente o zona" value="' + esc(P42.bus) + '" oninput="P42.bus=this.value;clearTimeout(P42.bt);P42.bt=setTimeout(p43FiltrarSemana_,200)"></div>' +
      '<div id="pn-fis">' + filtros('semana', S, T.map(function (t) { return Number(t.id); })) + '</div>' +
      '<div class="pn-ord">' + seg('pn-orden', [['urg', 'Urgencia'], ['zona', 'Zona']], N.orden, 'Planificar2.orden', 'Agrupar clientes') + '<label class="pn-sw"><input type="checkbox"' + (N.soloSin ? ' checked' : '') + ' onchange="Planificar2.soloSin(this.checked)"><i></i>Solo sin día</label></div>' +
      '<div id="p43-s-resultados" class="pn-res"></div><div id="pn-mult"></div>';
  }
  p43FiltrarSemana_ = function () {
    var r = $('p43-s-resultados'), S = P42.d; if (!r || P42.vista !== 'semana' || !S) return;
    p43Poner_(r, p43ClientesSemana_(S, P42.bus.trim()), false); multi();
  };
  pv26ActualizarFiltros_ = function (v) {
    var S = P42.d, e = $('pn-fis'); if (!e) return;
    p43Poner_(e, v === 'semana' && S ? filtros('semana', S, todos(S).map(function (t) { return Number(t.id); })) : v === 'dia' && PL ? filtros('dia', PL, poolDia().map(function (x) { return Number(x.id); })) : P43.mes ? filtros('mes', P43.mes) : '', false);
  };
  function multi() {
    var e = $('pn-mult'), S = P42.d; if (!e || !S) return;
    var ids = Object.keys(N.sel).map(Number), kg = ids.reduce(function (a, id) { return a + (Number((S.clientes[id] || {}).kg) || 0); }, 0);
    e.classList.toggle('ver', ids.length > 0);
    if (ids.length) p43Poner_(e, '<div><b>' + n(ids.length, 'cliente', 'clientes') + '</b><small>≈ ' + miles(kg) + ' kg</small></div>' + bot('pn-ic', 'Planificar2.ninguno()', I.x, ' aria-label="Quitar la selección"') + bot('pn-b', 'Planificar2.elegirVarios()', I.cal + 'Asignar'), false);
  }

  /* ════════ elegir día (sin arrastrar) ════════ */
  p42Elegir_ = function (rutaId, id) { elegir([{ rutaId: rutaId || '', id: Number(id) }]); };
  function elegir(L) {
    var S = P42.d, uno = L.length === 1 && L[0], c = uno ? S.clientes[uno.id] || {} : null, t = uno && S.toca.filter(function (x) { return Number(x.id) === uno.id; })[0], kg = L.reduce(function (a, x) { return a + (Number((S.clientes[x.id] || {}).kg) || 0); }, 0);
    N.eleg = L;
    var lu = uno ? lugares(S, uno.id, uno.rutaId) : [], h = '<div class="pn-hoja"><header><div><h2>' + (uno ? esc(c.nombre) : n(L.length, 'cliente', 'clientes')) + '</h2><p>' + (uno ? esc(titulo(c.zona)) + (c.frec ? ' · ' + esc(c.frec.toLowerCase()) : '') + (c.hTipo ? ' · atiende ' + rangoT(c.hDesde, c.hHasta) : '') : 'Quedan en la misma ruta, al final') + (kg ? ' · ≈ ' + miles(kg) + ' kg' : '') + '</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header>' + (uno && uno.rutaId ? lugaresR(S, uno.rutaId, uno.id) : '') + '<div class="pn-dias">';
    S.dias.forEach(function (d) {
      if (!abierta(d)) return;
      var ps = d.rutas.reduce(function (a, r) { return a + r.paradas.length; }, 0), sug = t && t.sug === d.fecha;
      h += '<section' + (sug ? ' class="sug"' : '') + '><h3><b>' + p42Dia_(d.fecha) + '</b>' + (d.hoy ? '<span class="hoy">Hoy</span>' : d.tipo !== 'normal' ? '<span>' + P42_TIPO[d.tipo] + '</span>' : '') + (sug ? '<span class="su">' + I.chispa + 'Lo sugiere Eco</span>' : '') + '<small>' + n(ps, 'parada', 'paradas') + '</small></h3>';
      var R = d.rutas.filter(function (r) { return r.tipo !== 'planta'; });
      h += R.map(function (r) {
        var esta = uno && r.paradas.some(function (p) { return Number(p.clienteId) === uno.id; }), v = S.vehiculos.filter(function (x) { return x.placa === r.vehiculo; })[0] || {}, cap = f48Cap_(r.vehiculo), K = p42Calc_(r, S), q = lu.filter(function (x) { return x.r === r; })[0], cu = (v.tope || 14) - r.paradas.length, ckg = cap ? cap - K.kg : null;
        var malo = q ? q.mal : cap && kg > ckg ? 'pasa la carga del camión' : '';
        return bot('pn-op', "cerrarHojaIni_();Planificar2.ponerVarios('" + d.fecha + "','" + att(r.rutaId) + "')", '<i style="background:' + acento(r.vehiculo) + '"></i><span><b>' + esc(r.vehiculo) + ' · ' + esc(pila(r.conductor)) + '</b><small>' + (esta ? 'Ya está aquí' : n(Math.max(0, cu), 'parada libre', 'paradas libres') + (ckg !== null ? ' · ' + miles(Math.max(0, ckg)) + ' kg libres' : '')) + '</small></span><span class="de">' + (esta ? '' : malo ? '<em class="warn">' + malo.charAt(0).toUpperCase() + malo.slice(1) + '</em>' : q ? 'Llega ' + H(q.lleg) + (q.km ? '<small>+' + Math.round(q.km) + ' km</small>' : '') : '') + '</span>', esta ? ' disabled' : '');
      }).join('') || bot('pn-op', "cerrarHojaIni_();Planificar2.ponerVarios('" + d.fecha + "','')", '<i></i><span><b>Crear una ruta</b><small>Queda en borrador</small></span><span class="de"></span>');
      if (N.pr && R.length && libre(S, d)) h += bot('pn-op', "cerrarHojaIni_();Planificar2.ponerVarios('" + d.fecha + "','nueva!')", '<i></i><span><b>Abrir otra ruta</b><small>Con ' + esc(libre(S, d).placa) + ', que está libre</small></span><span class="de"></span>');
      h += '</section>';
    });
    abrirHojaIni_(h + '</div></div>'); var v = document.querySelector('.ini-velo'); if (v) { v.classList.add('pn-velo'); var b = v.querySelector('.pn-op:not([disabled])'); if (b) b.focus({ preventScroll: true }); }
  }

  /* ════════ barra de pulso ════════ */
  function chip(cls, ico, txt, fn, extra) { return bot('pn-chip ' + cls, fn, ico + '<span>' + txt + '</span>', extra); }
  function pulso(S, P) {
    if (N.pr) return pruebaBarra(S);
    var a = S.asis || {}, hizo = (a.hoy || []).filter(function (x) { return x.texto; }).length, k = (S.faltan && S.faltan.cuenta) || {}, falt = Object.keys(k).reduce(function (x, y) { return x + (Number(k[y]) || 0); }, 0), sd = sinDia(S).length;
    var bor = 0, pub = 0, su = 0; S.dias.forEach(function (d) { if (abierta(d)) d.rutas.forEach(function (r) { if (r.tipo === 'planta' || !r.paradas.length) return; if (r.estadoPlan === 'borrador') bor++; else pub++; r.paradas.forEach(function (p) { if (p.suspendido) su++; }); }); });
    return '<div class="pn-pu" role="toolbar" aria-label="Pulso de la semana"><div class="pn-chs">' +
      (su ? chip('bad', I.no, (su > 1 ? su + ' suspendidos' : 'Suspendido') + ' en ruta', 'Planificar2.conflictos(true)') : '') +
      (P.length || N.conf ? chip(N.conf ? 'on' : P.length ? 'warn' : '', I.foco, 'Conflictos (' + P.length + ')', 'Planificar2.conflictos()', ' aria-pressed="' + N.conf + '"') : '') +
      chip('', I.chispa, a.on === false ? 'Eco está apagado' : hizo ? 'Eco · ' + n(hizo, 'cambio', 'cambios') : 'Eco · sin cambios hoy', 'Planificar2.eco()') +
      chip(N.soloSin ? 'on' : '', I.persona, sd ? sd + ' sin día' : 'Todos con día', 'Planificar2.sinDia()', ' aria-pressed="' + N.soloSin + '"') +
      (falt ? chip('', I.lista, falt + ' por completar', 'p42Datos_()') : '') +
      '</div><div class="pn-acs">' + (S.dias.some(abierta) ? bot('pn-b', 'Planificar2.probar()', I.prueba + 'Probar la semana', ' title="Arma, mueve y deshaz sin guardar nada"') + bot('pn-b', 'f48Armar_()', I.chispa + 'Armar con Eco') : '') +
      (bor ? bot('pn-b pri', 'p44Semana_()', 'Publicar semana (' + bor + ')') : pub ? '<span class="pn-pub">' + I.ok + 'Semana publicada</span>' : '') + '</div></div>';
  }

  /* ════════ el tablero: siempre seis días, de lunes a sábado ════════ */
  function medida(rot, val, pc, mal, cls) { return '<div class="pn-me' + (mal ? ' mal' : '') + (cls ? ' ' + cls : '') + '"><p><span>' + rot + '</span><b>' + val + '</b></p><i><u style="width:' + Math.max(pc ? 3 : 0, Math.min(100, pc || 0)) + '%"></u></i></div>'; }
  function columna(S, d, P, k) {
    var ps = d.rutas.reduce(function (a, r) { return a + r.paradas.length; }, 0), ab = abierta(d), cls = d.feriado ? 'feriado' : d.tipo, pk = S.capacidad ? Number(S.capacidad.plantaKg) || 0 : 0;
    var kg = 0; d.rutas.forEach(function (r) { if (r.tipo !== 'planta') kg += p42Calc_(r, S).kg || 0; });
    var et = d.hoy ? '' : d.pasado ? 'Ya pasó' : d.feriado ? 'Feriado' : d.tipo === 'normal' ? '' : P42_TIPO[d.tipo] || d.tipo;
    var h = '<button type="button" class="pn-dh" onclick="p42AbrirDia_(\'' + d.fecha + '\')" title="Abrir el día"' + (d.hoy ? ' aria-current="date"' : '') + '><b>' + p42Dia_(d.fecha) + '</b>' + (et ? '<span>' + (d.tipo === 'viaje' && ab ? I.planta : '') + et + '</span>' : '') + (d.hoy ? '<span class="hoy">Hoy</span>' : '') + '<small>' + (ps ? n(ps, 'parada', 'paradas') : '') + '</small></button>';
    if (pk && ab && d.tipo !== 'descanso') h += medida('Planta', miles(kg) + ' de ' + miles(pk) + ' kg', kg / pk * 100, kg > pk, 'pl');
    h += d.rutas.map(function (r) { return ruta(S, d, r, P.filter(function (x) { return x.rutaId === r.rutaId; })); }).join('');
    if (!d.rutas.length) h += '<div class="pn-vd">' + (d.feriado ? esc(d.feriado) : d.pasado ? 'Sin ruta' : d.tipo === 'colchon' ? 'Espacio para extras' : d.tipo === 'descanso' ? 'No se sale' : 'Sin ruta todavía') + (ab && d.tipo !== 'descanso' ? '<small>Suelta aquí un cliente para crearla</small>' : '') + '</div>';
    return h;
  }
  /* encuadre fino: Leaflet solo salta de zoom entero en entero y deja los puntos chicos */
  function encuadra(m, B, a) { var z = m.options.zoomSnap; m.options.zoomSnap = 0.25; m.fitBounds(B, { padding: [a, a], maxZoom: 14 }); m.options.zoomSnap = z; }
  function etRuta(d, r) {
    if (r.tipo === 'planta') return '<span class="pn-et">' + I.planta + 'A planta · ' + esc(pila(r.conductor)) + '</span>';
    if (N.pr && r._n) return '<span class="pn-et prev">Nueva · ' + esc(pila(r.conductor)) + '</span>';
    if (r.sinGuardar399) return '<span class="pn-et bo">Sin guardar · ' + esc(pila(r.conductor)) + '</span>';
    if (r._pub === 'g') return '<span class="pn-et"><i class="pn-gi"></i>Publicando…</span>';
    if (d.pasado) { var k = r.paradas.filter(function (p) { return p.hecha; }).length; return '<span class="pn-et ' + (k >= r.paradas.length ? 'pu' : 'bo') + '">' + k + ' de ' + r.paradas.length + ' hechas</span>'; }
    return r.estadoPlan === 'borrador' ? '<span class="pn-et bo">Borrador · ' + esc(pila(r.conductor)) + '</span>' : '<span class="pn-et pu">' + I.ok + 'Publicada · ' + esc(pila(r.conductor)) + '</span>';
  }
  function ruta(S, d, r, P) {
    var K = p42Calc_(r, S), v = S.vehiculos.filter(function (x) { return x.placa === r.vehiculo; })[0] || {}, vt = v.tope || 14, cap = f48Cap_(r.vehiculo), tope = plMin_(S.config.tope) || 960, ab = abierta(d), rid = att(r.rutaId), planta = r.tipo === 'planta', bl = P.filter(function (x) { return x.t === 'camion'; })[0], pub = r.estadoPlan === 'publicada';
    var h = '<article class="pn-ru ' + (N.pr && r._n ? 'prev ' : '') + (d.pasado ? 'pas' : pub ? 'pub' : 'bor') + (P.length ? ' prob' : '') + (r._pub === 'ok' ? ' recien' : '') + '" data-r="' + rid + '" aria-label="Ruta de ' + att(r.conductor) + ', ' + att(r.vehiculo) + '">' +
      '<header><i style="background:' + colorR(d, r) + '"></i><div><b>' + esc(r.vehiculo || 'Sin camión') + '</b></div>' + (ab && !planta && r.paradas.length ? bot('pn-ic', "event.stopPropagation();Planificar2.menuRuta('" + rid + "')", I.puntos, ' aria-label="Más acciones de esta ruta"') : '') + '</header>' + etRuta(d, r);
    if (bl) h += problema(bl);
    if (!d.pasado && r.paradas.length && !planta) h += '<div class="pn-pl pn-ms"><div>' + medida('Regresa', H(K.regreso), (K.regreso - K.salida) / Math.max(1, tope - K.salida) * 100, K.regreso > tope) + medida('Paradas', r.paradas.length + ' de ' + vt, r.paradas.length / vt * 100, r.paradas.length > vt) + (cap ? medida('Camión', miles(K.kg) + '/' + miles(cap) + ' kg', K.kg / cap * 100, K.kg > cap) : '') + '<p class="pn-km">' + (K.carretera ? '' : '≈ ') + K.km + ' km' + (cap ? '' : ' · ≈ ' + K.kg + ' kg') + '</p></div></div><p class="pn-re"><span>' + n(r.paradas.length, 'parada', 'paradas') + ' · ' + K.kg + ' kg</span><span>Regresa ' + H(K.regreso) + '</span></p>';
    h += '<ol>' + r.paradas.map(function (p, i) {
      var c = S.clientes[p.clienteId] || { nombre: 'Cliente ' + p.clienteId }, e = K.p[i], x = P.filter(function (y) { return Number(y.id) === Number(p.clienteId); })[0], puede = ab && !p.hecha && !p._g, de = p._de, cam = !N.pr || d.pasado ? '' : !de ? 'Nuevo en la semana' : de.f !== d.fecha ? 'Venía del ' + p42Dia_(de.f) : de.r !== r.rutaId && !r._n ? 'Venía de ' + esc(de.v) : '';
      var hr = p._g ? 'Guardando…' : p.hecha ? 'Hecha' + (p.kg ? ' · ' + Math.round(p.kg) + ' kg' : '') : d.pasado ? '<em class="warn">Sin recibo</em>' : rango(e.lleg - e.r, e.lleg + e.r);
      return '<li class="pn-pa' + (p._g ? ' g' : '') + (p._ok ? ' ok' : '') + (p.hecha ? ' he' : '') + (x ? ' mal' : '') + (cam ? ' cam' : '') + (N.pr && N.pr.ult === Number(p.clienteId) ? ' llego' : '') + (N.vuelve === Number(p.clienteId) ? ' vuelve' : '') + '" data-cli="' + p.clienteId + '"' + (puede ? mv(r.rutaId, p.clienteId, d.fecha) : '') + '>' +
        bot('pa', puede ? "p42Elegir_('" + rid + "'," + p.clienteId + ')' : '', '<span class="nu">' + (p._g ? '<i class="pn-gi"></i>' : p.hecha ? I.ok : i + 1) + '</span><span class="tx"><b>' + esc(p42Corto_(c.nombre)) + '</b><small>' + hr + (/^extra:/.test(p.origen) ? ' · Extra' : '') + '</small>' + (cam ? '<small class="q">' + cam + '</small>' : '') + '</span>', puede ? ' title="Arrástralo para cambiar su lugar o su día, o tócalo para elegir"' : ' disabled') + (x ? problema(x) : '') + '</li>';
    }).join('') + '</ol>';
    if (d.pasado && r.paradas.length) h += bot('pn-lk pn-pvr', "e41Abrir_('" + rid + "')", 'Planeado contra real');
    else if (ab && !planta && !pub && r.paradas.length && String(r.rutaId).indexOf('nueva') && !r.sinGuardar399 && !N.pr) h += botonPub(r);
    return h + '</article>';
  }
  /* quién va antes o después de su fecha, dicho en corto */
  function desfase(a) { var m = /: ?(\d+) días? (tarde|antes)/.exec(a.texto) || []; return m[1] ? n(+m[1], 'día', 'días') + ' ' + m[2] : 'sin fecha para comprobar'; }
  function avisoFechas(r) {
    var x = p44Ruta_(r.rutaId), L = x ? p398Avisos_(r.paradas.map(function (p) { return p.clienteId; }), x.d.fecha, r.rutaId, P42.d).filter(function (a) { return a.tipo !== 'info'; }) : [];
    return L.length ? '<p class="pn-fz"><b>Fuera de su fecha</b>' + L.slice(0, 3).map(function (a) { return '<span>' + esc(p42Corto_(a.nombre)) + ': ' + desfase(a) + '</span>'; }).join('') + (L.length > 3 ? '<span>y ' + (L.length - 3) + ' más</span>' : '') + '</p>' : '';
  }
  function fechas(L, t, sub) {
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>' + t + '</h2><p>' + sub + '</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><ul class="pn-ul">' + L.map(function (a) { return '<li><b>' + esc(a.nombre) + '</b><small>' + esc(a.texto.charAt(0).toUpperCase() + a.texto.slice(1)) + '</small></li>'; }).join('') + '</ul></div>');
    var v = document.querySelector('.ini-velo'); if (v) v.classList.add('pn-velo');
  }
  function fechasSim(S, r) {
    var C = JSON.parse(JSON.stringify(S.frecuencias398 || [])), V = {};
    C.forEach(function (c) { c.programaciones = (c.programaciones || []).filter(function (p) { return !(p.estadoPlan === 'borrador' && p.fecha >= S.lunes && p.fecha <= S.sabado); }); });
    (r.res.rutas || []).forEach(function (x) { x.orden.forEach(function (id) { if (Number(id) > 0) V[id] = { clienteId: Number(id) }; }); });
    return p398AvisosPropuesta_({ frecuencias398: C, visitas: V, res: r.res }).filter(function (a) { return a.tipo !== 'info'; });
  }
  function botonPub(r) {
    var ar = N.arma && N.arma.id === r.rutaId, q = r._pub === 'g';
    return bot('pn-pb' + (ar ? ' arm' : ''), "event.stopPropagation();Planificar2.publicar('" + att(r.rutaId) + "')", '<span>' + (q ? 'Publicando…' : ar ? '¿Confirmar envío a ' + esc(pila(r.conductor)) + '?' : 'Publicar a ' + esc(pila(r.conductor))) + '</span>' + (ar ? '<i style="animation-delay:-' + Math.min(3900, Date.now() - N.arma.t) + 'ms"></i>' : ''), (q ? ' disabled' : '') + ' aria-live="polite"') + (ar ? avisoFechas(r) : '');
  }
  function problema(x) { return '<div class="pn-po t-' + x.t + '"><span>' + esc(x.txt) + '</span>' + bot('pn-ar', 'event.stopPropagation();' + x.arr.fn, esc(x.arr.txt)) + '</div>'; }
  /* ════════ pintar la Semana ════════ */
  p42Pintar_ = function (nueva) {
    var c = $('pl42'), S = P42.d; if (!c || !S || P42.vista !== 'semana') return;
    try { p399Capturar_(); } catch (e) { /* no hay ruta abierta */ }
    /* con una prueba abierta, lo que llegue del servidor se guarda aparte y en pantalla sigue la prueba */
    if (N.pr && S !== N.pr.S) { if (S.lunes === N.pr.lunes) { N.pr.nuevo = S; S = P42.d = N.pr.S; } else N.pr = null; }
    p42Cab_(); if (!N.pr) conCambios(S, false); P42.dias = S.dias; N.ultS = S;
    var entra = !$('p43-sem') || nueva === true, m = escr();
    if (!$('p43-sem')) { c.innerHTML = '<div id="p43-sem"><div id="p43-s-top"></div><div id="p43-s-ti"></div><div id="p43-s-g"><aside id="p43-s-cl" class="pn-tj" aria-label="Clientes"></aside><div id="p43-s-tb">' + S.dias.map(function (d, k) { return '<section class="pn-co" style="--i:' + k + '"></section>'; }).join('') + '</div><section id="p43-s-li" class="pn-tj" aria-label="Línea de la semana"></section><div id="p43-s-mc" class="pn-tj"><div class="pn-mh"></div><div id="p42-mapa"></div><p id="pn-cer" role="status"></p></div></div><div id="p43-s-fl"></div></div>'; P42.map = null; }
    var P = problemas(S), sem = $('p43-sem'); N.nConf = P.length; if (!P.length) N.conf = false;
    sem.className = m + (P399.semana === 'mapa' ? ' mapa' : '') + (N.lado ? ' lado' : '') + (N.dens === 'com' ? ' com' : '') + (N.conf ? ' conf' : '') + (N.pr ? ' prueba' : '') + (areaSem() === 'linea' ? ' lin' : '') + (N.cajon === 'cl' ? ' cajon' : '');
    var tot = 0, cam = {}; S.dias.forEach(function (d) { d.rutas.forEach(function (r) { tot += r.paradas.length; if (r.paradas.length) cam[r.vehiculo] = 1; }); });
    $('pl-sub').textContent = n(tot, 'parada', 'paradas') + ' · ' + n(Object.keys(cam).length, 'camión', 'camiones'); periodo(p42Dia_(S.lunes) + ' – ' + p42Dia_(S.sabado)); var fe = $('pl-fecha'); if (fe) fe.value = S.lunes;
    var pend = Object.keys(P399.pendientes);
    p43Poner_($('p43-s-top'), pulso(S, P) + (pend.length ? '<p class="pn-pe">' + I.ojo + '<span><b>Cambios sin guardar</b> en ' + pend.map(function (k) { var e = P399.pendientes[k].editor; return bot('pn-lk', "PL_RSEL='" + att(e.rutaId || '') + "';p42AbrirDia_('" + e.fecha + "')", p42Dia_(e.fecha) + ' · ' + esc(e.vehiculo || 'ruta nueva')); }).join(', ') + '. Aquí se ve como quedaría.</span></p>' : ''), false);
    if (!P42.dSel || !S.dias.some(function (d) { return d.fecha === P42.dSel; })) P42.dSel = (S.dias.filter(function (d) { return d.hoy; })[0] || S.dias.filter(function (d) { return !d.pasado; })[0] || S.dias[0]).fecha;
    p43Poner_($('p43-s-ti'), m !== 'cel' ? '' : S.dias.map(function (d) { var k = d.rutas.reduce(function (a, r) { return a + r.paradas.length; }, 0), bo = d.rutas.some(function (r) { return r.estadoPlan === 'borrador' && r.paradas.length; }), pr = P.some(function (x) { return x.f === d.fecha; }), q = p42Dia_(d.fecha).split(' '); return bot((d.hoy ? 'hoy' : '') + (abierta(d) && d.tipo !== 'descanso' ? '' : ' ap'), "Planificar2.dia('" + d.fecha + "')", '<small>' + q[0] + '</small><b>' + q[1] + '</b><span>' + (k || '—') + '</span>' + (pr ? '<i class="bad"></i>' : bo ? '<i class="warn"></i>' : ''), ' aria-pressed="' + (d.fecha === P42.dSel) + '" aria-label="' + p42Dia_(d.fecha) + ', ' + n(k, 'parada', 'paradas') + (pr ? ', con conflictos' : bo ? ', con borrador' : '') + '"'); }).join(''), false);
    [].forEach.call($('p43-s-tb').children, function (el, k) {
      var d = S.dias[k]; if (!d) return; el.dataset.f = d.fecha;
      el.className = 'pn-co t-' + (d.feriado ? 'feriado' : d.tipo) + (d.pasado ? ' pas' : '') + (d.hoy ? ' hoy' : '') + (d.fecha === P42.dSel ? ' vis' : '') + (entra || nueva === 'prueba' ? ' entra' : '');
      p43Poner_(el, columna(S, d, P.filter(function (x) { return x.f === d.fecha; }), k), false);
    });
    var cl = $('p43-s-cl'); if (!cl._p) { cl.innerHTML = panelClientes(S); cl._p = 1; } else { pv26ActualizarFiltros_('semana'); cl.querySelector('.pn-ph span').textContent = sinDia(S).length ? n(sinDia(S).length, 'sin día', 'sin día') : 'Todos con día'; }
    p43FiltrarSemana_();
    p43Poner_($('p43-s-fl'), (N.cajon === 'cl' ? '<div class="pn-fo" onclick="Planificar2.cajon()"></div>' : '') + bot('pn-flo', 'Planificar2.cajon(\'cl\')', I.persona + (m === 'cel' ? 'Asignar clientes' : 'Clientes') + ' (' + sinDia(S).length + ')'), false);
    lineaSem(S); p42Mapa_(); pastillas(); if (N.pr) N.pr.ult = 0; if (P43.llega) P43.llega = null;
    if (N.conf && nueva === 'conf') { var e1 = document.querySelector('#p43-s-tb .prob'); if (e1) e1.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  };

  /* ── mapa de la semana: completo o al lado ── */
  function marcador(ll, html, z, t) { return L.marker(ll, { zIndexOffset: z || 0, icon: L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 13], html: html }), title: t || '' }); }
  /* 3.148: la línea va por las calles, como en las demás pantallas (G47: pide el camino a Google una vez y lo recuerda unos días).
     Con el trazo guardado de la ruta se dibuja al momento; si no, aparece cuando llega. Nunca en línea recta. */
  function camino(capa, base, pts, geo, estilos, listo) {
    if (!pts.length) return;
    if (geo && geo.length > 1) { var g0 = L.layerGroup().addTo(capa), ls = estilos.map(function (e) { return L.polyline(geo, e).addTo(g0); }); listo(geo, ls); return; }
    var P = (base ? [base] : []).concat(pts, base ? [base] : []); if (P.length < 2 || !window.G47) return;
    G47.linea(capa, P, estilos, { listo: function (g, grupo) { listo(g, grupo.getLayers()); } });
  }
  /* 3.151: el dibujo de las rutas, igual en Semana, Día y Mes. Cada una lleva un borde blanco debajo y, si comparten calle,
     van una al lado de la otra en vez de taparse. R: [{ id, pts, geo, c, car, et }] · op: { g grosor, sep, anima, toca, et } */
  function trazar(m, capa, base, R, op) {
    var E = { m: m, capa: capa, R: R, op: op, sel: null, base: base, ets: [] }, t0 = performance.now(), mov = op.anima && !sinMov(), paso = R.length > 1 ? Math.min(230, 2400 / R.length) : 0;
    if (!m.getPane('pn-casa')) m.createPane('pn-casa').style.zIndex = 395;
    var faltan = R.filter(function (r) { return r.pts.length; }).length; m._pnU = 0;
    R.forEach(function (r, i) {
      var toca = !!op.toca;
      camino(capa, base, r.pts, r.geo, [{ pane: 'pn-casa', color: '#fff', weight: op.g + 3.5, opacity: .92, interactive: toca, className: 'pn-ca', bubblingMouseEvents: false }, { color: r.c, weight: op.g, opacity: .96, interactive: toca, className: 'pn-lr2', bubblingMouseEvents: false }], function (g, ls) {
        r.g = g; r.casa = ls[0]; r.li = ls[1]; if (toca) ls.forEach(function (l) { l.on('mouseover', function () { op.toca(r.id, 1); }).on('mouseout', function () { op.toca('', 1); }).on('click', function () { op.toca(r.id); }); });
        if (r.et && op.et) etiqueta(E, r); aspecto(E, r); if (mov) dibuja(r, Math.max(0, t0 + i * paso - performance.now()), R.length > 9 ? 700 : 1100, R.length <= 9); if (!--faltan) cabe(E);
      });
    });
    avance(m); return E;
  }
  /* las calles a veces dan una vuelta más allá de las paradas: si la línea se sale, el mapa se abre un poco (salvo que ya lo estén moviendo) */
  function cabe(E) { if (!E.op.aj || E.m._pnU) return; var g = [].concat.apply([], E.R.map(function (r) { return r.g || []; })), c = E.op.caja; if (g.length < 2 || !c) return; g = L.latLngBounds(g); if (!c.pad(.04).contains(g)) { g.extend(c); E.op.caja = g; E.op.aj(g); } }
  /* cómo se ve cada ruta según lo elegido: la elegida se engrosa y corre; las demás quedan de fondo */
  function aspecto(E, r) {
    var s = E.sel, on = !s || s[r.id], solo = !!s && on, uno = solo && Object.keys(s).length === 1, x = uno ? 0 : (r.car || 0) * E.op.sep * .71, t = x ? 'translate(' + x.toFixed(1) + 'px,' + x.toFixed(1) + 'px)' : 'none';
    if (r.li) {
      r.casa.setStyle({ opacity: on ? .92 : 0, weight: E.op.g + (solo ? 6 : 3.5) }); r.li.setStyle({ opacity: on ? .96 : .16, weight: E.op.g + (solo ? 1.8 : 0) }); [r.casa, r.li].forEach(function (l) { if (l._path) l._path.style.transform = t; }); if (solo) { r.casa.bringToFront(); r.li.bringToFront(); }
      if (solo && Object.keys(s).length < 4 && !r.fl && !sinMov()) r.fl = L.polyline(r.g, { color: '#fff', weight: 2.2, opacity: .95, interactive: false, className: 'pn-fl' }).addTo(E.capa); else if (!solo && r.fl) { r.fl.remove(); r.fl = null; } if (r.fl) { if (r.fl._path) r.fl._path.style.transform = t; r.fl.bringToFront(); }
    }
    if (r.lb && r.lb._icon) { r.lb._icon.classList.toggle('apaga', !on); r.lb._icon.classList.toggle('ver', solo); }
    (r.pines || []).forEach(function (p) { if (p._icon) p._icon.classList.toggle('apaga', !on); });
  }
  function realza(E, ids) { if (!E) return; if (JSON.stringify(ids || null) === JSON.stringify(E.sel)) return; E.sel = ids || null; E.R.forEach(function (r) { aspecto(E, r); }); }
  /* el nombre de la ruta, en su punto más lejano de la base que no tape a otro */
  function etiqueta(E, r) {
    var b = E.base || r.g[0], bb = E.op.caja || L.latLngBounds(r.g), W = (bb.getEast() - bb.getWest()) || .1, A = (bb.getNorth() - bb.getSouth()) || .1, k = Math.max(1, Math.floor(r.g.length / 60)), P = r.g.filter(function (_, i) { return i % k === 0; }).sort(function (p, q) { return Math.hypot(q[0] - b[0], q[1] - b[1]) - Math.hypot(p[0] - b[0], p[1] - b[1]); });
    var p = P.filter(function (z) { return E.ets.every(function (e) { return Math.abs(e[1] - z[1]) > W * .17 || Math.abs(e[0] - z[0]) > A * .12; }); })[0] || P[0]; E.ets.push(p);
    r.lb = L.marker(p, { zIndexOffset: 1500, icon: L.divIcon({ className: 'pn-lb' + (E.op.et === 'solo' ? ' solo' : ''), iconSize: [0, 0], html: '<span style="--c:' + r.c + '">' + esc(r.et) + '</span>' }) }).addTo(E.capa); if (E.op.toca) r.lb.on('click', function () { E.op.toca(r.id); }).on('mouseover', function () { E.op.toca(r.id, 1); }).on('mouseout', function () { E.op.toca('', 1); });
  }
  /* la línea se dibuja desde la base, con un punto que va adelante */
  function dibuja(r, espera, dura, punta) {
    var P = [r.casa._path, r.li._path], t0 = performance.now() + espera, c = null; if (!P[0] || !P[1]) return;
    P.forEach(function (p) { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = '1'; p.style.visibility = 'hidden'; });
    var paso = function (t) {
      if (!P[1].isConnected) { if (c) c.remove(); return; } var u = Math.max(0, Math.min(1, (t - t0) / dura)), e = 1 - Math.pow(1 - u, 2.4);
      if (u > 0) P.forEach(function (p) { p.style.visibility = ''; p.style.strokeDashoffset = String(1 - e); });
      if (u > 0 && punta) { if (!c) { c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', '7'); c.setAttribute('class', 'pn-pt'); c.style.stroke = r.c; P[1].parentNode.appendChild(c); } try { var q = P[1].getPointAtLength(P[1].getTotalLength() * e); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); c.style.transform = P[1].style.transform; } catch (x) { /* fuera de la vista */ } }
      if (u < 1) return requestAnimationFrame(paso); if (c) c.remove(); P.forEach(function (p) { p.removeAttribute('pathLength'); p.style.strokeDasharray = p.style.strokeDashoffset = ''; });
    }; requestAnimationFrame(paso);
  }
  /* mientras Google contesta por dónde va cada ruta, una barra delgada dice cuántas faltan */
  function avance(m) {
    var el = m.getContainer(), n0 = m._g47n || 0; if (!n0) return; var b = el.querySelector('.pn-av2') || el.appendChild(document.createElement('div')); b.className = 'pn-av2'; b.setAttribute('role', 'status'); clearInterval(m._pnA);
    var ve = function () { var f = m._g47n || 0; b.innerHTML = '<i style="transform:scaleX(' + (n0 - f) / n0 + ')"></i><span>' + (n0 > 1 ? 'Trazando rutas por las calles · ' + (n0 - f) + ' de ' + n0 : 'Trazando la ruta por las calles') + '</span>'; if (f && el.isConnected) return; clearInterval(m._pnA); b.classList.add('fin'); setTimeout(function () { if (b.classList.contains('fin')) b.remove(); }, 450); }; ve(); m._pnA = setInterval(ve, 220);
  }
  /* lo que había se desvanece mientras entra lo nuevo */
  function otraCapa(m, vieja) {
    if (vieja) { var f = function (l) { if (l.eachLayer) l.eachLayer(f); var e = l._path || l._icon; if (e) e.classList.add('pn-va2'); }; if (sinMov()) vieja.remove(); else { f(vieja); setTimeout(function () { try { vieja.remove(); } catch (e) { /* el mapa ya no estaba */ } }, 260); } }
    return L.layerGroup().addTo(m);
  }
  function mapaPn(id) { var m = m36Mapa_(id, { scrollWheelZoom: false, zoomAnimation: true, fadeAnimation: true, markerZoomAnimation: true }); ['pointerdown', 'wheel'].forEach(function (k) { m.getContainer().addEventListener(k, function () { m._pnU = 1; }, { passive: true }); }); return m; }
  function rueda(m, si) { m.scrollWheelZoom[si ? 'enable' : 'disable'](); }
  p42Mapa_ = function () {
    if (!window.L) return;
    var S = P42.d, el = $('p42-mapa'); if (!S || !el) return; var ver = el.offsetWidth > 40; if (!ver) return;
    if (P42.map && P42.map.getContainer() !== el) { try { P42.map.stop(); P42.map.remove(); } catch (e) { /* ya no estaba */ } P42.map = null; }
    var nuevo = !P42.map; if (nuevo) { P42.map = mapaPn('p42-mapa'); P43.capa = L.layerGroup().addTo(P42.map); N.fS = ''; }
    var m = P42.map, B = [], cf = S.config, base = cf.baseLat && cf.baseLng ? [cf.baseLat, cf.baseLng] : null, D = S.dias.filter(function (d) { return !P42.filtro || P42.filtro === d.fecha; }), R = [], clave = (P42.filtro || '') + S.lunes + el.offsetWidth, otra = nuevo || P43.encuadre !== clave; rueda(m, P399.semana === 'mapa');
    D.forEach(function (d) { d.rutas.forEach(function (r) {
      var o = { id: r.rutaId, c: colorR(d, r), et: p42Dia_(d.fecha), d: d, r: r, pts: [], P: [], pines: [], geo: null };
      r.paradas.forEach(function (p, k) { var c = S.clientes[p.clienteId]; if (!c || !c.lat) return; var ll = [c.lat, c.lng]; o.pts.push(ll); o.P.push([k, p.clienteId, c.nombre, abierta(d) && !p.hecha && !p._g]); B.push(ll); }); if (!r.paradas.length) return;
      try { if (r.geo && r.geo.length) o.geo = r.geo.map(function (x) { return m36Dec_(x); }).reduce(function (a, b) { return a.concat(b); }, []); } catch (e) { o.geo = null; } R.push(o);
    }); });
    p43Poner_(document.querySelector('#p43-s-mc .pn-mh'), '<label><span>Ver</span><select aria-label="Qué ver en el mapa" onchange="P42.filtro=this.value;p42Mapa_()">' + [['', 'Toda la semana']].concat(S.dias.filter(function (d) { return d.rutas.length; }).map(function (d) { return [d.fecha, p42Dia_(d.fecha)]; }), [['toca', 'Solo sin día']]).map(function (o) { return '<option value="' + o[0] + '"' + (P42.filtro === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label><div class="pn-rks">' + R.map(function (o) { return bot('pn-rk', "Planificar2.sRuta('" + att(o.id) + "')", '<i style="background:' + o.c + '"></i>' + o.et + ' · ' + esc(o.r.vehiculo) + '<small>' + o.r.paradas.length + '</small>', ' data-r="' + att(o.id) + '" aria-pressed="false" title="Ver solo esta ruta" onmouseenter="Planificar2.sRuta(\'' + att(o.id) + '\',1)" onmouseleave="Planificar2.sRuta(\'\',1)"'); }).join('') + (!P42.filtro || P42.filtro === 'toca' ? '<span><i class="sd"></i>Sin día</span>' : '') + '</div>', false);
    var toca = !P42.filtro || P42.filtro === 'toca' ? sinDia(S).filter(function (t) { return S.clientes[t.id].lat; }) : [], firma = JSON.stringify([clave, base, R.map(function (o) { return [o.id, o.c, o.pts, !!o.geo, o.P.map(function (q) { return [q[1], q[3]]; })]; }), toca.map(function (t) { return t.id; })]);
    m.invalidateSize({ pan: false }); toca.forEach(function (t) { B.push([S.clientes[t.id].lat, S.clientes[t.id].lng]); }); if (base) B.push(base);
    if (otra) { P43.encuadre = clave; N.rs2 = ''; if (B.length > 1) encuadra(m, B, 34); else m.setView(B[0] || [8.99, -79.52], 12); }
    if (N.fS !== firma || !N.eS) {
      N.fS = firma; var capa = P43.capa = otraCapa(m, nuevo ? null : P43.capa); N.pines = {};
      if (base) marcador(base, '<div class="pn-pm ba">' + I.casa + '</div>', 0, cf.baseNombre || 'Base').addTo(capa);
      R.forEach(function (o, i) { o.car = i - (R.length - 1) / 2; o.P.forEach(function (q, j) { o.pines.push(marcador(o.pts[j], '<div class="pn-pm lle' + (otra ? ' cae' : '') + '" style="--c:' + o.c + ';--n:' + (i * 2 + j) + '"' + (q[3] ? mv(o.id, q[1], o.d.fecha) : '') + '>' + (q[0] + 1) + '</div>', 0, q[2] + ' · ' + o.et + (q[3] ? ' · arrástralo sobre otro número o a otro día' : '')).addTo(capa).on('click', function () { if (abierta(o.d)) p42Elegir_(o.id, q[1]); })); }); });
      toca.forEach(function (t) { var c = S.clientes[t.id]; N.pines[t.id] = marcador([c.lat, c.lng], '<div class="pn-pm sd"' + mv('', t.id, '') + '></div>', 600, c.nombre + ' · sin día · arrástralo a un día').addTo(capa).on('click', function () { p42Elegir_('', t.id); }); });
      N.eS = trazar(m, capa, base, R, { aj: otra ? function (b) { encuadra(m, b, 40); } : null, g: P399.semana === 'mapa' ? 5 : 4, sep: P399.semana === 'mapa' ? 4 : 2.5, anima: otra, et: R.length > 1, toca: sRuta, caja: B.length > 1 ? L.latLngBounds(B) : null });
    }
    if (N.rs2 && !R.some(function (o) { return o.id === N.rs2; })) N.rs2 = ''; sRuta('', 1);
  };
  /* elegir una ruta de la semana en el mapa (o pasar por ella): se levanta y las demás quedan de fondo */
  function sRuta(id, pasa) { if (!pasa) N.rs2 = N.rs2 === id ? '' : id; var v = pasa ? id || N.rs2 : N.rs2, o = {}; o[v] = 1; realza(N.eS, v ? o : null); [].forEach.call(document.querySelectorAll('#p43-s-mc .pn-rk'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === N.rs2)); b.classList.toggle('hov', b.dataset.r === v); }); }
  /* pasar por un cliente sin día muestra la ruta más cercana (línea recta; por carretera lo calcula el servidor) */
  function cerca(id) {
    var S = P42.d, e = $('pn-cer'); [].forEach.call(document.querySelectorAll(':is(.pn-ru,.lr).cerca'), function (x) { x.classList.remove('cerca'); });
    Object.keys(N.pines || {}).forEach(function (k) { var d = N.pines[k]._icon; if (d) d.classList.toggle('late', Number(k) === id); });
    sRuta('', 1);
    if (e) e.classList.remove('ver'); if (!id || !S || N.drag) return;
    var c = S.clientes[id] || {}; if (!c.lat) return;
    var L0 = lugares(S, id).sort(function (a, b) { return a.lejos - b.lejos; })[0]; if (!L0 || L0.lejos > 90) return;
    [].forEach.call(document.querySelectorAll('#p43-sem :is(.pn-ru,.lr)[data-r="' + L0.r.rutaId + '"]'), function (a) { a.classList.add('cerca'); });
    sRuta(L0.r.rutaId, 1);
    if (e) { e.innerHTML = 'La ruta más cercana es la del <b>' + p42Dia_(L0.d.fecha) + '</b> · ' + esc(L0.r.vehiculo) + ', a ' + (L0.lejos < 1 ? Math.round(L0.lejos * 1000) + ' m' : L0.lejos.toFixed(1) + ' km') + ' en línea recta'; e.classList.add('ver'); }
    if (P42.map && N.pines[id] && !P42.map.getBounds().contains([c.lat, c.lng])) P42.map.panTo([c.lat, c.lng]);
  }

  /* ════════ LA SEMANA: la mesa de prueba ════════
     Una copia de la semana en la que se arma, se mueve y se deshace sin guardar nada. «Aplicar» compara la copia con
     lo guardado y graba solo las rutas que cambiaron, con las mismas llamadas de siempre. */
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function foto(S) { return JSON.stringify({ d: S.dias, t: S.toca, n: S.clientes['-1'] || null }); }
  function firmaSem(S) { return JSON.stringify(S.dias.map(function (d) { return d.rutas.map(function (r) { return [r.rutaId, r.conductor, r.vehiculo, r.estadoPlan, r.horaSalida, r.paradas.map(function (p) { return p.clienteId; })]; }); })); }
  /* un cliente puede ir dos veces en la semana: cada parada recuerda de qué ruta y de qué día salió */
  function tiene(r, id) { return r.paradas.some(function (p) { return Number(p.clienteId) === Number(id); }); }
  function rutaS(S, id) { var x = null; S.dias.forEach(function (d) { d.rutas.forEach(function (r) { if (r.rutaId === id) x = { d: d, r: r }; }); }); return x; }
  function origen(d, r) { return { f: d.fecha, r: r.rutaId, v: r.vehiculo }; }
  function origenes(S, r0) { /* contra lo que hay guardado (r0) */
    S.dias.forEach(function (d) { if (d.pasado) return; d.rutas.forEach(function (r) { r.paradas.forEach(function (p) { var id = p.clienteId, x = rutaS(r0, r.rutaId), y = p._de && rutaS(r0, p._de.r), z = null; if (x && tiene(x.r, id)) { p._de = origen(x.d, x.r); return; } if (y && tiene(y.r, id)) return; r0.dias.forEach(function (D) { if (!D.pasado) D.rutas.forEach(function (q) { var c = rutaS(S, q.rutaId); if (!z && tiene(q, id) && !(c && tiene(c.r, id))) z = origen(D, q); }); }); if (z) p._de = z; else delete p._de; }); }); });
  }
  function entraPrueba(callado) {
    var S = P42.d; if (!S || N.pr) return !!N.pr; if (N.ops.some(function (o) { return o.e === 'g'; }) || Object.keys(N.rs).length) { avisoToast('Espera a que termine de guardarse el último cambio.'); return false; }
    if (Object.keys(P399.pendientes || {}).length) { avisoToast('Guarda o descarta primero los cambios del Día.'); return false; }
    var T = copia(S); N.pr = { S: T, real: S, lunes: S.lunes, f0: firmaSem(S), m0: medir(S), toca0: {}, ur: '', at: [], ad: [], nota: null }; S.toca.forEach(function (t) { N.pr.toca0[Number(t.id)] = t; });
    N.ops = []; origenes(T, S); P42.d = T; N.conf = false; N.sel = {}; N.arma = null; herramientas(); if (!callado) p42Pintar_('prueba'); return true;
  }
  function salePrueba() { var p = N.pr; if (!p) return; N.pr = null; P42.d = p.nuevo || p.real; F48.prop = null; paraSem(); herramientas(); p42Pintar_('prueba'); }
  /* todo cambio pasa por aquí: guarda una foto para «Deshacer» y repinta */
  function cambia(fn) { if (!N.pr && !entraPrueba(true)) return false; if (N.pr.gua || N.pr.carga) { avisoToast('Espera un momento: todavía está trabajando.'); return false; } var S = P42.d, a = foto(S); if (fn(S) === false) return false; N.pr.at.push(a); if (N.pr.at.length > 40) N.pr.at.shift(); N.pr.ad = []; p42Pintar_(false); return true; }
  function salta(de, a) { var p = N.pr; if (!p || !p[de].length) return; p[a].push(foto(P42.d)); var x = JSON.parse(p[de].pop()); P42.d.dias = x.d; P42.d.toca = x.t; if (x.n) P42.d.clientes['-1'] = x.n; p42Pintar_(false); }
  function limpiaR(r) { r.tramos = r.geo = r.km = null; }
  function hechas(r) { return r.paradas.filter(function (p) { return p.hecha; }).length; }
  function quita(S, id, de) { var q = null, x = de && rutaS(S, de); if (x) { x.r.paradas = x.r.paradas.filter(function (p) { if (Number(p.clienteId) !== Number(id)) return true; q = p; return false; }); limpiaR(x.r); } S.toca = S.toca.filter(function (t) { return Number(t.id) !== Number(id); }); return q; }
  function aToca(S, id) { if (Number(id) > 0 && !S.toca.some(function (t) { return Number(t.id) === Number(id); }) && !S.dias.some(function (d) { return !d.pasado && d.rutas.some(function (r) { return tiene(r, id); }); })) S.toca.push(N.pr.toca0[id] || { id: Number(id), g: 'vence', dias: 0, sug: '' }); }
  function malos(r, S) { return p42Calc_(r, S).p.filter(function (e) { return e.ok === false; }).length; }
  /* el lugar de la ruta donde menos estorba: nadie fuera de horario y el regreso más temprano */
  function mejorPos(r, id, S) {
    var b = null; for (var i = hechas(r); i <= r.paradas.length; i++) { var P = r.paradas.slice(); P.splice(i, 0, { clienteId: id }); var K = p42Calc_({ horaSalida: r.horaSalida, paradas: P }, S), v = K.p.filter(function (e) { return e.ok === false; }).length * 1e4 + K.regreso; if (!b || v < b.v) b = { i: i, v: v, K: K, mal: K.p.filter(function (e) { return e.ok === false; }).length }; } return b;
  }
  function rutaNueva(S, d) {
    var v = libre(S, d), us = d.rutas.map(function (r) { return r.conductor; }), C = {}; S.dias.forEach(function (x) { x.rutas.forEach(function (r) { if (r.vehiculo === (v || {}).placa) C[r.conductor] = 2; else C[r.conductor] = C[r.conductor] || 1; }); }); (S.conductores || []).forEach(function (c) { C[c] = C[c] || 0; });
    var c = Object.keys(C).filter(function (x) { return us.indexOf(x) < 0; }).sort(function (a, b) { return C[b] - C[a]; })[0]; if (!v || !c) return null;
    var r = { rutaId: 'prueba-' + N.kp++, conductor: c, vehiculo: v.placa, estadoPlan: 'borrador', tipo: 'recoleccion', horaSalida: '', paradas: [], _n: 1 }; d.rutas.push(r); return r;
  }
  function pone(S, id, f, dest, i, de) {
    var d = S.dias.filter(function (x) { return x.fecha === f; })[0]; if (!d || !abierta(d)) return false; var r = dest === 'nueva!' ? null : d.rutas.filter(function (x) { return x.rutaId === dest; })[0] || d.rutas.filter(function (x) { return x.tipo !== 'planta' && !bloqueo(x.vehiculo) && (!dest || x.estadoPlan === 'borrador'); })[0], nueva = !r;
    if (r && r.estadoPlan === 'publicada' && (N.pr.toca0[id] || {}).g === 'pedida') { avisoToast('Lo que pide el cliente solo entra en una ruta en borrador.'); return false; }
    if (r && r.rutaId !== de && tiene(r, id)) { avisoToast(p42Corto_((S.clientes[id] || {}).nombre) + ' ya está en esa ruta.'); return false; }
    if (!r) r = rutaNueva(S, d); if (!r) { avisoToast('Ese día no queda camión ni conductor libre.'); return false; }
    var p = quita(S, id, de) || { clienteId: Number(id), origen: '', horaPlan: '', hecha: false }; if (i === undefined || i === null) i = mejorPos(r, id, S).i; r.paradas.splice(Math.max(hechas(r), i), 0, p); limpiaR(r); N.pr.ult = Number(id); N.pr.ur = r.rutaId; return nueva ? 2 : 1;
  }
  function saca(S, id, de) { quita(S, id, de); aToca(S, id); }
  function vacias(S) { S.dias.forEach(function (d) { d.rutas = d.rutas.filter(function (r) { return r.paradas.length || !r._n; }); }); }
  /* ponerles día a todos los que faltan, empezando por los atrasados */
  function acomodaSem() {
    var no = 0, si = 0; cambia(function (S) {
      var or = { pedida: 0, atrasado: 1, extra: 2, fijo: 3, vence: 4 }; sinDia(S).slice().sort(function (a, b) { return (or[a.g] === undefined ? 5 : or[a.g]) - (or[b.g] === undefined ? 5 : or[b.g]); }).forEach(function (t) {
        var b = null; S.dias.forEach(function (d, k) { if (!abierta(d) || d.tipo === 'descanso' || d.tipo === 'colchon') return; d.rutas.forEach(function (r) { if (r.tipo === 'planta' || bloqueo(r.vehiculo) || (t.g === 'pedida' && r.estadoPlan === 'publicada')) return; var a = malos(r, S), m = mejorPos(r, t.id, S), cap = f48Cap_(r.vehiculo); if (m.mal > a || (cap && m.K.kg > cap) || m.K.regreso > (plMin_(S.config.tope) || 960)) return; var c = m.K.regreso - p42Calc_(r, S).regreso + (t.g === 'atrasado' || t.g === 'pedida' ? k * 45 : t.sug === d.fecha ? -40 : 0) + (r.estadoPlan === 'publicada' ? 25 : 0); if (!b || c < b.c) b = { c: c, d: d, r: r, i: m.i }; }); });
        if (b) { pone(S, t.id, b.d.fecha, b.r.rutaId, b.i); si++; } else { var d = S.dias.filter(function (x) { return abierta(x) && x.tipo === 'normal' && !x.rutas.length; })[0]; if (d && pone(S, t.id, d.fecha, '')) si++; else no++; }
      }); return si ? undefined : false;
    }); p43Aviso_(si ? n(si, 'cliente ya tiene', 'clientes ya tienen') + ' día en la prueba' + (no ? ' · ' + no + ' no caben' : '') : no ? 'No caben sin pasarse de horario o de carga' : 'Todos tienen día', si || !no);
  }
  function enBlanco() { cambia(function (S) { var h = 0, fuera = []; S.dias.forEach(function (d) { if (!abierta(d)) return; d.rutas = d.rutas.filter(function (r) { if (r.estadoPlan === 'publicada' || r.tipo === 'planta' || hechas(r)) return true; h++; fuera.push.apply(fuera, r.paradas); return false; }); }); if (!h) { avisoToast('No hay borradores: todo lo de esta semana ya está publicado.'); return false; } fuera.forEach(function (p) { aToca(S, p.clienteId); }); N.pr.nota = null; }); }
  /* lo que arma el servidor (Eco o «¿Y si…?») cae en la mesa y desde ahí se sigue tocando */
  function volcar(r, e) {
    f48Cerrar_(); F48.prop = r; F48.yesc = e || null; if (!e) F48.base = r;
    cambia(function (S) {
      var toc = {}, suel = {}; (r.dias || []).forEach(function (x) { toc[x.fecha] = 1; }); if (e && e.tipo === 'nuevo') S.clientes['-1'] = { id: -1, nombre: e.nombre, kg: e.kg, lat: e.lat, lng: e.lng, zona: 'De prueba' };
      S.dias.forEach(function (d) { if (toc[d.fecha]) d.rutas = d.rutas.filter(function (x) { if (x.estadoPlan === 'publicada' || x.tipo === 'planta') return true; x.paradas.forEach(function (p) { (suel[Number(p.clienteId)] = suel[Number(p.clienteId)] || []).push(p); }); return false; }); });
      /* a quien ya se movió a mano a una ruta publicada no se le pone otra visita */
      var ya = {}; S.dias.forEach(function (d) { d.rutas.forEach(function (x) { x.paradas.forEach(function (p) { if (!d.pasado && (!p._de || p._de.r !== x.rutaId)) ya[Number(p.clienteId)] = 1; }); }); });
      (r.res.rutas || []).forEach(function (x) { var d = S.dias.filter(function (y) { return y.fecha === x.fecha; })[0], ids = d ? x.orden.map(Number).filter(function (i) { return !ya[i] && S.clientes[i] && !d.rutas.some(function (q) { return tiene(q, i); }); }) : []; if (!ids.length) return; var R = { rutaId: 'prueba-' + N.kp++, conductor: x.conductor, vehiculo: x.placa, estadoPlan: 'borrador', tipo: 'recoleccion', horaSalida: x.salida || '', paradas: [], _n: 1 }; ids.forEach(function (i) { var L = suel[i] || [], k = L.findIndex(function (p) { return p._de && p._de.f === d.fecha; }); R.paradas.push(L.splice(Math.max(0, k), 1)[0] || { clienteId: i, origen: 'asis', horaPlan: '', hecha: false }); S.toca = S.toca.filter(function (t) { return Number(t.id) !== i; }); }); d.rutas.push(R); });
      Object.keys(suel).forEach(function (i) { if (suel[i].length) aToca(S, Number(i)); });
      N.pr.nota = { t: e ? '¿Y si…? ' + f48YsiTxt_(e) : 'Así la arma Eco. Mueve lo que quieras.', nc: r.res.noCaben || [], su: r.sinUbicacion || [], nom: r.nombres || {}, fe: fechasSim(N.pr.real, r) };
    }); N.pr.carga = ''; p42Pintar_('prueba');
  }
  f48Propuesta_ = function (r, e) { volcar(r, e); }; f48YsiResultado_ = function (e, r) { volcar(r, e); };
  f48Volver_ = function () { f48Cerrar_(); if (N.pr) Object.keys(P42.d.clientes).forEach(function (i) { var a = N.pr.real.clientes[i], b = P42.d.clientes[i]; if (a && !a.lat && b.lat) { a.lat = b.lat; a.lng = b.lng; } }); if (N.pr && N.pr.nota) N.pr.nota.su = N.pr.nota.su.filter(function (x) { return !(P42.d.clientes[x.id] || {}).lat; }); p42Pintar_(false); };
  f48Armar_ = function () {
    if (!entraPrueba(true) || N.pr.gua || N.pr.carga) return; var turno = N.pr, fin = function (t) { if (N.pr !== turno) return false; turno.carga = ''; if (t) { p42Pintar_(false); avisoToast(t); } return true; }; turno.carga = 'Eco está armando la semana…'; p42Pintar_(false);
    pide('api_planArmar', [PIN, P42.d.lunes, null], function (r) { if (!r || !r.ok || !r.res) fin((r && (r.error || r.googleError)) || 'No se pudo armar. Intenta de nuevo.'); else if (fin()) volcar(r, null); }, function (e) { fin(e + ': no se armó la semana.'); });
  };
  var sac0 = f48Sacar_; f48Sacar_ = function (rutaId, id) { if (!N.pr) return sac0.apply(this, arguments); cambia(function (S) { saca(S, id, rutaId); vacias(S); }); };
  function rutaPr(id, fn) { cambia(function (S) { var x = p44Ruta_(id); if (!x) return false; var z = fn(x.r, x.d, S); limpiaR(x.r); vacias(S); return z; }); }
  function ordenaPr(id) { rutaPr(id, function (r, d) { var o = p44OptLocal_(p44Req_(d, r)).orden.map(String); r.paradas.sort(function (a, b) { var i = o.indexOf(String(a.clienteId)), j = o.indexOf(String(b.clienteId)); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); }); }
  function menuPrueba(id) {
    var x = p44Ruta_(id), S = P42.d; if (!x) return; var K = p42Calc_(x.r, S), C = {}, o = function (ic, t, sub, fn, z) { return bot('pn-mn' + (z || ''), "cerrarHojaIni_();" + fn, ic + '<span><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>'); }; S.dias.forEach(function (d) { d.rutas.forEach(function (r) { C[r.conductor] = 1; }); }); (S.conductores || []).forEach(function (c) { C[c] = 1; });
    var se = function (rot, k, L, v) { return '<label><span>' + rot + '</span><select onchange="Planificar2.prRuta(\'' + att(id) + "','" + k + '\',this.value)">' + L.map(function (q) { return '<option value="' + att(q[0]) + '"' + (q[0] === v ? ' selected' : '') + '>' + esc(q[1]) + '</option>'; }).join('') + '</select></label>'; };
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>' + esc(x.r.vehiculo) + ' · ' + esc(pila(x.r.conductor)) + '</h2><p>' + p42Dia_(x.d.fecha) + ' · ' + n(x.r.paradas.length, 'parada', 'paradas') + '. Solo en la prueba</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><div class="pn-cf">' + se('Conductor', 'conductor', Object.keys(C).map(function (c) { return [c, c]; }), x.r.conductor) + se('Camión', 'vehiculo', S.vehiculos.map(function (v) { return [v.placa, v.placa + (bloqueo(v.placa) ? ' · no puede salir' : '')]; }), x.r.vehiculo) + '<label><span>Salida</span><input type="time" value="' + plHH_(K.salida) + '" onchange="Planificar2.prRuta(\'' + att(id) + '\',\'horaSalida\',this.value)"></label></div><div class="pn-mnu">' +
      (x.r.paradas.length > 1 ? o(I.orden, 'Poner en el mejor orden', 'Respeta los horarios de cada cliente', "Planificar2.reordenar('" + att(id) + "')") : '') + (hechas(x.r) ? '' : o(I.x, 'Vaciar esta ruta', 'Sus clientes quedan sin día', "Planificar2.prVacia('" + att(id) + "')", ' bad')) + '</div></div>'); document.querySelector('.ini-velo').classList.add('pn-velo');
  }
  /* ── las cifras: cómo queda contra lo guardado ── */
  function medir(S) {
    var m = { rutas: 0, paradas: 0, sin: (S.toca || []).filter(function (t) { return S.clientes[t.id]; }).length, fuera: 0, km: 0, kg: 0, tarde: 0 }; S.dias.forEach(function (d) { if (d.pasado) return; d.rutas.forEach(function (r) { if (r.tipo === 'planta' || !r.paradas.length) return; var K = p42Calc_({ horaSalida: r.horaSalida, paradas: r.paradas }, S); m.rutas++; m.paradas += r.paradas.length; m.km += K.km; m.kg += K.kg; m.fuera += K.p.filter(function (e, i) { return e.ok === false && !r.paradas[i].hecha; }).length; if (K.regreso > m.tarde) m.tarde = K.regreso; }); }); return m;
  }
  function cambios() {
    var A = N.pr.real, B = P42.d, R = {}, rut = {}, c = 0, tot = 0, q = function (x) { return x.paradas.map(function (p) { return p.clienteId; }).join(); }, L = []; A.dias.forEach(function (d) { if (!d.pasado) d.rutas.forEach(function (r) { R[r.rutaId] = { r: r, d: d }; tot += r.paradas.length; }); });
    B.dias.forEach(function (d) { if (d.pasado) return; d.rutas.forEach(function (r) { r.paradas.forEach(function (p) { if (p._de) tot--; if (Number(p.clienteId) > 0 && (!p._de || p._de.r !== r.rutaId)) c++; }); rut[r.rutaId] = 1; var o = R[r.rutaId]; if (!o) { if (r.paradas.length) L.push({ d: d, r: r, o: null }); return; } if (q(o.r) !== q(r) || o.r.vehiculo !== r.vehiculo || o.r.conductor !== r.conductor || (o.r.horaSalida || '') !== (r.horaSalida || '')) L.push({ d: d, r: r, o: o.r }); }); });
    Object.keys(R).forEach(function (k) { if (!rut[k] && R[k].r.paradas.length) L.push({ d: R[k].d, r: null, o: R[k].r }); }); return { n: c + Math.max(0, tot), L: L, pub: L.filter(function (x) { return x.o && x.o.estadoPlan === 'publicada'; }) };
  }
  function pruebaBarra(S) {
    var p = N.pr, A = p.m0, B = medir(S), c = cambios(), nt = p.nota, sd = B.sin, q = c.n || c.L.length;
    var dif = function (a, b, u, menos) { var x = Math.round(b - a); return '<small class="' + (!x || menos === undefined ? '' : (x < 0) === !!menos ? 'ok' : 'warn') + '">' + (x ? (x > 0 ? '+' : '−') + (u === 'h' ? dur(x) : miles(Math.abs(x)) + (u || '')) : '') + '</small>'; }, ci = function (t, v, d, cl) { return '<div><dt>' + t + '</dt><dd' + (cl ? ' class="' + cl + '"' : '') + '>' + v + d + '</dd></div>'; };
    if (p.carga) return '<div class="pn-pu sim"><i class="pn-gi"></i><div class="pn-st"><b>' + p.carga + '</b><small>Reparte entre los camiones y los días que quedan, con horarios, kilos y planta. No guarda nada.</small></div>' + bot('pn-b', 'Planificar2.prSale()', 'Cancelar') + '</div>';
    return '<div class="pn-pu sim pr" role="toolbar" aria-label="Prueba de la semana"><div class="f1"><div class="pn-st"><b>Estás probando la semana</b><small>' + (nt ? esc(nt.t) : 'Nada se guarda hasta que toques «Aplicar».') + '</small></div><div class="pn-ph2">' + bot('pn-b', 'f48Armar_()', I.chispa + 'Que la arme Eco') + bot('pn-b', 'Planificar2.acomoda()', I.persona + (sd ? 'Dar día a los ' + sd + ' que faltan' : 'Todos con día'), sd ? '' : ' disabled') + bot('pn-b', 'f48Ysi_()', I.prueba + '¿Y si…?') + bot('pn-b', 'Planificar2.blanco()', I.hoja + 'Empezar de cero') + '</div><span class="pn-sp"></span>' +
      bot('pn-ic', 'Planificar2.prAtras()', I.atras, ' title="Deshacer" aria-label="Deshacer"' + (p.at.length ? '' : ' disabled')) + bot('pn-ic', 'Planificar2.prAdelante()', I.adel, ' title="Rehacer" aria-label="Rehacer"' + (p.ad.length ? '' : ' disabled')) + '</div><div class="f2"><dl>' +
      ci('Rutas', B.rutas, dif(A.rutas, B.rutas)) + ci('Paradas', B.paradas, dif(A.paradas, B.paradas, '', 0)) + ci('Sin día', sd, dif(A.sin, sd, '', 1), sd ? 'warn' : '') + ci('Fuera de horario', B.fuera, dif(A.fuera, B.fuera, '', 1) + (N.nConf || N.conf ? bot('pn-lk', 'Planificar2.conflictos()', N.conf ? 'Ver todo' : 'Ver') : ''), B.fuera ? 'bad' : '') + ci('Recorrido', '≈ ' + miles(B.km) + ' km', dif(A.km, B.km, '', 1)) + ci('El último regresa', B.tarde ? H(B.tarde) : '—', dif(A.tarde, B.tarde, 'h', 1)) +
      (nt && nt.nc.length ? ci('No caben', nt.nc.length, bot('pn-lk', 'Planificar2.noCaben()', 'Ver'), 'bad') : '') + (nt && nt.su.length ? ci('Sin ubicación', nt.su.length, bot('pn-lk', 'f48Ubicar_(' + nt.su[0].id + ')', 'Ubicar'), 'warn') : '') + (nt && nt.fe.length ? ci('Fuera de su fecha', nt.fe.length, bot('pn-lk', 'Planificar2.simFechas()', 'Ver'), 'warn') : '') + '</dl><div class="pn-acs">' + bot('pn-b', 'Planificar2.prDescarta()', q ? 'Descartar' : 'Salir') + bot('pn-b pri', 'Planificar2.prAplica()', q ? 'Aplicar ' + n(q, 'cambio', 'cambios') : 'Aplicar', q ? '' : ' disabled') + '</div></div></div>';
  }
  /* cambiar de semana, de vista o de pestaña con una prueba abierta pide decidir */
  function hayPrueba() { return N.pr ? cambios().L.length : N.pm ? cambiosM().L.length : 0; }
  function cierraPrueba() { salePrueba(); saleM(); }
  function conPrueba(fn) { if (!N.pr && !N.pm) return fn(); if ((N.pr || N.pm).gua) { avisoToast('Espera a que termine de guardar.'); return; } if (!hayPrueba()) { cierraPrueba(); return fn(); } preguntar({ titulo: 'Tienes una prueba sin aplicar', icono: '!', boton: 'Descartar y seguir', texto: 'Lo que moviste es solo una prueba. Si sigues, se pierde.', alAceptar: function () { cierraPrueba(); fn(); } }); }
  p42Flecha_ = (function (o) { return function () { var a = arguments; conPrueba(function () { o.apply(null, a); }); }; })(p42Flecha_); p42Vista_ = (function (o) { return function (v) { var a = arguments; if (v === P42.vista) return; conPrueba(function () { o.apply(null, a); }); }; })(p42Vista_);
  p42AbrirDia_ = (function (o) { return function () { var a = arguments; conPrueba(function () { o.apply(null, a); }); }; })(p42AbrirDia_); p42Cargar_ = (function (o) { return function (f) { var a = arguments; if (N.pr && f && lunes(f) !== N.pr.lunes) return conPrueba(function () { o.apply(null, a); }); return o.apply(null, a); }; })(p42Cargar_);
  mostrarTab = (function (o) { return function (t) { var a = arguments, y = this; if (t !== 'plan' && (N.pr || N.pm)) return conPrueba(function () { o.apply(y, a); }); return o.apply(y, a); }; })(mostrarTab);
  window.addEventListener('beforeunload', function (e) { if (hayPrueba()) { e.preventDefault(); e.returnValue = ''; } });

  /* ── aplicar: ruta por ruta; primero las que pierden clientes, después las que los reciben ── */
  function aplica() {
    var p = N.pr; if (!p || p.gua) return; var c = cambios(), quien = {}; c.pub.forEach(function (x) { quien[pila(x.o.conductor)] = 1; }); quien = Object.keys(quien);
    var hacer = function () {
      p.gua = 1; p.carga = 'Revisando la semana…'; p42Pintar_(false);
      pide('api_planSemana', [PIN, p.lunes], function (r) {
        if (N.pr !== p) return; p.gua = 0; p.carga = ''; if (!r || !r.ok) { p42Pintar_(false); avisoToast((r && r.error) || 'No se pudo revisar la semana. Tu prueba sigue aquí.'); return; }
        if (firmaSem(r) === p.f0) { graba(c); return; }
        /* lo que cambió es lo que esta misma prueba alcanzó a guardar */
        if (p.medias) { p.medias = 0; casa(P42.d.dias, r); rebasa(r); graba(cambios()); return; } p42Pintar_(false);
        preguntar({ titulo: 'La semana cambió mientras probabas', icono: '!', boton: 'Aplicar de todos modos', texto: 'Alguien más o Eco guardó cambios en estos días. Si sigues, en las rutas que tocaste queda lo tuyo.', alAceptar: function () { rebasa(r); graba(cambios()); } });
      }, function (e) { p.gua = 0; p.carga = ''; if (N.pr === p) p42Pintar_(false); avisoToast(e + ': tu prueba sigue aquí.'); });
    };
    var pf = !p.nota || !p.nota.fe.length ? '' : '<b>' + n(p.nota.fe.length, 'cliente queda', 'clientes quedan') + '</b> antes o después de su fecha.';
    if (!quien.length) return hacer(); preguntar({ titulo: 'Hay rutas ya publicadas', icono: '!', boton: 'Sí, aplicar', texto: 'A <b>' + quien.map(esc).join('</b> y <b>') + '</b> le cambia su ruta y la ve en su teléfono. Lo demás queda en borrador hasta que lo publiques.' + (pf ? '<br><br>' + pf : ''), alAceptar: hacer });
  }
  /* las rutas que no se tocaron toman lo que haya en el servidor; en las tocadas queda la prueba */
  function rebasa(r) {
    var p = N.pr, S = P42.d, T = {}, mios = {}; cambios().L.forEach(function (x) { T[(x.r || x.o).rutaId] = 1; }); S.dias.forEach(function (d) { d.rutas.forEach(function (q) { if (T[q.rutaId]) q.paradas.forEach(function (z) { var y = z._de && rutaS(r, z._de.r); if (!y || !tiene(y.r, z.clienteId)) mios[Number(z.clienteId)] = 1; }); }); });
    r.dias.forEach(function (D, k) { var d = S.dias[k], de = {}, otras = copia(D.rutas).filter(function (q) { de[q.rutaId] = q; return !T[q.rutaId]; }); otras.forEach(function (q) { var l = q.paradas.length, o = rutaS(p.real, q.rutaId); q.paradas = q.paradas.filter(function (z) { return z.hecha || !mios[Number(z.clienteId)] || (o && tiene(o.r, z.clienteId)); }); if (l !== q.paradas.length) limpiaR(q); }); d.rutas = d.rutas.filter(function (q) { if (!T[q.rutaId]) return false; if (de[q.rutaId]) q.estadoPlan = de[q.rutaId].estadoPlan; return true; }).concat(otras); });
    base(r); S.toca = copia(r.toca).filter(function (t) { return !S.dias.some(function (d) { return !d.pasado && d.rutas.some(function (q) { return tiene(q, t.id); }); }); }).concat(S.toca.filter(function (t) { return !r.toca.some(function (u) { return Number(u.id) === Number(t.id); }); }));
  }
  function base(r) { var p = N.pr; p.real = r; p.nuevo = null; p.f0 = firmaSem(r); p.m0 = medir(r); origenes(P42.d, r); }
  /* lista de guardados: primero las rutas que pierden clientes, después las que los reciben */
  function colaRutas(L, ped) {
    var Q = [], real = function (P) { return P.filter(function (x) { return Number(x.clienteId) > 0; }); }, llama = function (nom, hacer, bien) { return function (ok, mal) { hacer(function (fn, a) { pide(fn, a, function (z) { if (!z || !z.ok) return mal(((z && z.error) || nom).replace(/\.$/, '')); if (bien) bien(z); ok(); }, mal); }); }; };
    var guarda = function (x, P, antes) { return llama('No se guardó una ruta', function (g) { var b = antes ? x.o : x.r, K = p42Calc_({ horaSalida: b.horaSalida, paradas: P }, x.S); g('api_guardarPlan', [PIN, { rutaId: x.id || '', fecha: x.d.fecha, conductor: b.conductor, vehiculo: b.vehiculo, horaSalida: b.horaSalida || '', estadoPlan: b.estadoPlan, tipo: b.tipo || 'recoleccion', regresoMin: Math.round(K.regreso), paradas: P.map(function (q, i) { return { clienteId: q.clienteId, origen: q.origen || '', horaPlan: plHH_(K.p[i].lleg) }; }) }]); }, function (z) { if (!x.id) x.id = z.rutaId; }); };
    var borra = function (x) { return llama('No se vació una ruta', function (g) { g('api_borrarPlan', [PIN, x.o.rutaId]); }); };
    L.forEach(function (x) { if (x.o) x.id = x.o.rutaId; if (x.mu) Q.push([x, llama('No se movió una ruta', function (g) { g('api_planMoverRuta', [PIN, x.o.rutaId, x.d.fecha]); })]); var queda = x.o ? x.o.paradas.filter(function (q) { return x.r && tiene(x.r, q.clienteId); }) : []; if (!x.o || queda.length === x.o.paradas.length) return; if (queda.length) Q.push([x, guarda(x, queda, 1)]); else { Q.push([x, borra(x)]); if (x.r && real(x.r.paradas).length) x.id = ''; else x.fin = 1; } });
    L.forEach(function (x) { if (x.fin || !x.r) return; var P = real(x.r.paradas); if (P.length && !(x.mu && firmaP(P) === firmaP(x.o.paradas))) Q.push([x, guarda(x, P)]); P.forEach(function (q) { var id = Number(q.clienteId); if (ped[id] && !(q._de && q._de.r === x.id)) Q.push([x, llama('No se puso un pedido', function (g) { g('api_planPonerPedida', [PIN, ped[id], x.d.fecha, x.id || '']); })]); }); });
    return Q;
  }
  function firmaP(P) { return P.map(function (q) { return q.clienteId; }).join(); }
  function corre(Q, paso, fin) { var tot = Q.length, h = 0; (function sig() { var q = Q.shift(); if (!q) return fin('', h); paso(h + 1, tot, q[0]); q[1](function () { h++; sig(); }, function (e) { fin(e, h); }); })(); }
  /* tras un guardado a medias, las rutas nuevas de la prueba toman el número que ya les dio el servidor, aunque su respuesta se haya perdido */
  function casa(dias, r, L) {
    (L || []).forEach(function (x) { if (x.r && x.r._n && x.id) { x.r.rutaId = x.id; delete x.r._n; } });
    dias.forEach(function (d) { var D = r && r.dias.filter(function (x) { return x.fecha === d.fecha; })[0]; d.rutas.forEach(function (q) { if (!q._n) return; var z = D && D.rutas.filter(function (y) { return y.vehiculo === q.vehiculo && y.conductor === q.conductor && y.estadoPlan === 'borrador' && !d.rutas.some(function (w) { return w.rutaId === y.rutaId; }); })[0]; if (z) { q.rutaId = z.rutaId; delete q._n; } }); });
  }
  function graba(c) {
    var p = N.pr, S = P42.d, ped = {}, err = '', hechos = 0, el = null; p.real.toca.forEach(function (t) { if (t.g === 'pedida' && t.pendienteId) ped[Number(t.id)] = t.pendienteId; }); c.L.forEach(function (x) { x.S = S; }); p.gua = 1;
    corre(colaRutas(c.L, ped), function (h, t, x) { if (el) { el.classList.remove('gua'); el.classList.add('recien'); } p.carga = 'Guardando ' + h + ' de ' + t + '…'; p43Poner_($('p43-s-top'), pruebaBarra(S), false); el = x.r && document.querySelector('#p43-sem [data-r="' + x.r.rutaId + '"]'); if (el) el.classList.add('gua'); }, function (e, h) { err = e; hechos = h; if (N.pr === p) fin(); });
    function fin() {
      p.gua = 0; p.carga = ''; pide('api_planSemana', [PIN, p.lunes], function (r) {
        if (N.pr !== p) return; if (r && r.ok && err) { casa(P42.d.dias, r, c.L); base(r); } else if (r && r.ok) p.nuevo = r;
        if (err) { p42Pintar_(false); avisoToast((hechos ? 'Se guardó una parte. ' : '') + err + '. Tu prueba sigue aquí: toca «Aplicar» para terminar.'); return; }
        var b = r && r.ok ? r.dias.reduce(function (a, d) { return a + (abierta(d) ? d.rutas.filter(function (x) { return x.estadoPlan === 'borrador' && x.paradas.length; }).length : 0); }, 0) : 0; salePrueba(); p43Aviso_('Semana guardada' + (b ? ' · ' + n(b, 'ruta en borrador', 'rutas en borrador') + ', lista para publicar' : ''));
      }, function () { if (N.pr !== p) return; if (err) { casa(P42.d.dias, null, c.L); p.medias = 1; p42Pintar_(false); avisoToast(err + '. Tu prueba sigue aquí.'); } else { salePrueba(); refrescar(); } });
    }
  }

  /* ════════ LA SEMANA: la línea ════════
     Los seis días sobre las mismas horas. Se recorre, y las paradas se arrastran de un día a otro (en la prueba). */
  function calcR(r, S) {
    var A = S.aprendido, cf = S.config, base = cf.baseLat && cf.baseLng ? [cf.baseLat, cf.baseLng] : null, t = plMin_(r.horaSalida || cf.salida) || 450, o = { sal: t, p: [], kg: 0 }, prev = base, TZ = r.tramos && r.tramos.length === r.paradas.length + 1 ? r.tramos : null;
    r.paradas.forEach(function (p, i) { var c = S.clientes[p.clienteId] || {}, ll = c.lat && c.lng ? [c.lat, c.lng] : null, x = p42Tramo_(A, prev, ll, t, TZ && TZ[i]), l = t + x.min, h = plMin_(c.hDesde), hh = plMin_(c.hHasta), e = 0; if (c.hTipo === 'estricto' && h !== null && l < h) { e = h - l; l = h; } var s = c.min || cf.minSitio || 15; o.p.push({ l: l, tray: x.min, esp: e, s: s, ok: c.hTipo && h !== null && hh !== null ? l >= h && l <= hh : null, id: Number(p.clienteId), kg: Number(c.kg) || 0, ll: ll, nom: c.nombre || 'Cliente ' + p.clienteId, he: !!p.hecha }); t = l + s; if (ll) prev = ll; o.kg += Number(c.kg) || 0; });
    var v = p42Tramo_(A, prev, base, t, TZ && TZ[r.paradas.length]); o.vu = r.paradas.length && prev !== base ? v.min : 0; o.reg = t + o.vu; o.base = base; return o;
  }
  function momR(K, m) { /* qué hace esta ruta a esa hora */
    var kg = 0, a = K.base, i, e; if (m <= K.sal) return { tx: 'en la base', kg: 0, h: 0, ll: a, k: -1 };
    for (i = 0; i < K.p.length; i++) { e = K.p[i]; if (m < e.l - e.esp) { var u = 1 - (e.l - e.esp - m) / (e.tray || 1), b = e.ll || a; return { tx: 'va hacia <b>' + esc(p42Corto_(e.nom)) + '</b>', kg: kg, h: i, k: -1, ll: a && b ? [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] : b }; } if (m < e.l) return { tx: 'espera en <b>' + esc(p42Corto_(e.nom)) + '</b>', kg: kg, h: i, k: i, ll: e.ll || a }; kg += e.kg; a = e.ll || a; if (m <= e.l + e.s) return { tx: 'con <b>' + esc(p42Corto_(e.nom)) + '</b>', kg: kg, h: i, k: i, ll: a }; }
    var w = K.vu ? Math.min(1, 1 - (K.reg - m) / K.vu) : 1; return { tx: m < K.reg ? 'de regreso' : 'ya en la base', kg: kg, h: K.p.length, k: -1, ll: a && K.base ? [a[0] + (K.base[0] - a[0]) * w, a[1] + (K.base[1] - a[1]) * w] : a };
  }
  function sX(m) { var r = N.sr; return ((m - r[0]) / (r[1] - r[0]) * 100) + '%'; }
  function lineaSem(S) {
    var c = $('p43-s-li'); if (!c) return; if (!N.lin) { if (c.firstChild) { paraSem(); c.innerHTML = ''; } return; }
    if (!c.firstChild) { c.innerHTML = '<header><h2>La línea de la semana</h2><p id="pn-lse"></p>' + bot('pn-b chico', 'Planificar2.recorreSem()', '', ' id="pn-rse"') + '</header><div class="lw"><div class="lo"><div class="hs"></div><b class="tope"><span></span></b><div class="cur"><span></span></div></div><div class="lb"></div></div>'; semEventos(c.querySelector('.lw')); N.ls = null; }
    var tope = plMin_(S.config.tope) || 960, a = 1e4, b = tope; N.sk = {};
    S.dias.forEach(function (d) { d.rutas.forEach(function (r) { if (r.tipo === 'planta') return; var K = N.sk[r.rutaId] = calcR(r, S); K.r = r; K.d = d; if (r.paradas.length) { a = Math.min(a, K.sal); b = Math.max(b, K.reg); } }); }); if (a > 1e3) a = 420; if (!N.srf) N.sr = [Math.floor((a - 12) / 15) * 15, Math.ceil((b + 14) / 15) * 15];
    var hs = '', ah = (c.querySelector('.hs').offsetWidth || 700) / ((N.sr[1] - N.sr[0]) / 60), cada = ah < 24 ? 3 : ah < 44 ? 2 : 1; for (var h = Math.ceil(N.sr[0] / 60); h * 60 <= N.sr[1]; h++) hs += '<i style="left:' + sX(h * 60) + '"><span' + (h % cada || h * 60 > tope - 34 / ah * 60 - (cada > 1 ? 75 : 0) ? ' hidden' : '') + '>' + ((h % 12) || 12) + (ah > 44 && (h === 12 || h * 60 - N.sr[0] < 60) ? (h < 12 ? ' a. m.' : ' p. m.') : '') + '</span></i>'; p43Poner_(c.querySelector('.hs'), hs, false);
    var to = c.querySelector('.tope'); to.style.left = sX(tope); to.firstChild.textContent = 'Tope ' + H(tope); var lb = c.querySelector('.lb');
    S.dias.forEach(function (d, k) {
      var f = lb.children[k]; if (!f) { f = document.createElement('section'); f.innerHTML = '<button type="button" class="ld"></button><div class="ln"></div>'; lb.appendChild(f); } f.dataset.f = d.fecha; f.className = 't-' + (d.feriado ? 'feriado' : d.tipo) + (d.pasado ? ' pas' : '') + (d.hoy ? ' hoy' : ''); f.firstChild.setAttribute('onclick', "p42AbrirDia_('" + d.fecha + "')"); f.firstChild.title = 'Abrir el día';
      var ps = d.rutas.reduce(function (x, r) { return x + r.paradas.length; }, 0); p43Poner_(f.firstChild, '<b>' + p42Dia_(d.fecha) + '</b>' + (d.hoy ? '<em>Hoy</em>' : '') + '<small>' + (ps ? n(ps, 'parada', 'paradas') : d.feriado ? 'Feriado' : d.tipo !== 'normal' ? P42_TIPO[d.tipo] : 'Libre') + '</small>', false);
      var ln = f.lastChild, ya = {}, ant = null; d.rutas.forEach(function (r) {
        var id = r.rutaId, x = ln.querySelector('[data-r="' + id + '"]'); ya[id] = 1; if (!x) { x = document.createElement('div'); x.className = 'lr'; x.dataset.r = id; x.innerHTML = '<div class="lq"></div><div class="lt"><i class="tr"></i><i class="av"></i><div class="pz"></div></div><div class="lf"></div>'; } if (x.previousSibling !== ant || x.parentNode !== ln) ln.insertBefore(x, ant ? ant.nextSibling : ln.firstChild); ant = x; pistaR(x, r, d, S, N.sk[id]);
      });
      [].slice.call(ln.children).forEach(function (x) { if (x.dataset.r !== undefined && !ya[x.dataset.r]) x.remove(); }); var v = ln.querySelector('.lv'), abre = abierta(d) && d.tipo !== 'descanso'; if (!d.rutas.length || abre) { if (!v) { v = document.createElement('div'); v.className = 'lv'; } ln.appendChild(v); v.classList.toggle('mas', d.rutas.length > 0); v.textContent = !abre ? (d.feriado || (d.pasado ? 'Sin ruta' : 'No se sale')) : d.rutas.length ? 'Soltar aquí abre otra ruta' : 'Suelta aquí un cliente para abrir una ruta'; v.dataset.v = abre ? 1 : ''; } else if (v) v.remove();
    });
    if (!N.play2) p43Poner_($('pn-rse'), I.play + '<span>Recorrer la semana</span>', false); if (!N.ls) lecSem(null);
  }
  function pistaR(x, r, d, S, K) {
    var q = x.children[0], lt = x.children[1], lf = x.children[2], cap = f48Cap_(r.vehiculo), tope = plMin_(S.config.tope) || 960, nueva = N.pr && r._n, pub = r.estadoPlan === 'publicada'; x.classList.toggle('nueva', !!nueva);
    p43Poner_(q, '<i style="background:' + colorR(d, r) + '"></i><div><b>' + esc(r.vehiculo || 'Sin camión') + '</b><small class="' + (nueva ? 'nu' : pub ? 'ok' : 'warn') + '">' + (r.tipo === 'planta' ? 'A planta' : nueva ? 'Nueva' : pub ? 'Publicada' : 'Borrador') + ' · ' + esc(pila(r.conductor)) + '</small></div>', false);
    if (!K) { lt.innerHTML = ''; lf.innerHTML = ''; return; }
    var an = lt.offsetWidth || 700, W = N.sr[1] - N.sr[0], tr = lt.children[0], pz = lt.children[2], ya = {}; tr.style.left = sX(K.sal); tr.style.width = Math.max(0, (K.reg - K.sal) / W * 100) + '%'; tr.hidden = !K.p.length;
    K.p.forEach(function (e, k) {
      var id = String(e.id), b = pz.querySelector('[data-id="' + id + '"]'), de = (r.paradas[k] || {})._de, cam = N.pr && !d.pasado && (!de || de.f !== d.fecha); ya[id] = 1; if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'bk'; b.dataset.id = id; b.style.setProperty('--n', k); b.innerHTML = '<i class="es"></i><span></span><small></small>'; pz.appendChild(b); }
      if (!b.classList.contains('vuela')) b.style.left = sX(e.l); b.style.width = e.s / W * 100 + '%'; b.className = 'bk' + (e.ok === false ? ' mal' : '') + (e.he ? ' he' : '') + (cam ? ' cam' : '') + (b.classList.contains('vuela') ? ' vuela' : ''); b.children[0].style.width = e.esp > 1 ? e.esp / W * an + 'px' : 0; b.children[1].innerHTML = e.he ? I.ok : k + 1; b.dataset.k = k;
      var hu = ((k < K.p.length - 1 ? K.p[k + 1].l : e.l + 95) - e.l) / W * an; b.children[2].textContent = p42Corto_(e.nom); b.children[2].style.maxWidth = Math.max(0, hu - 8) + 'px'; b.children[2].hidden = hu < 52; b.setAttribute('aria-label', 'Parada ' + (k + 1) + ' de ' + pila(r.conductor) + ' el ' + p42Dia_(d.fecha) + ': ' + e.nom + ', llega ' + H(e.l) + (e.ok === false ? ', fuera de horario' : '') + '. Enter para pasarla a otro día'); b.title = '';
    });
    [].slice.call(pz.children).forEach(function (b) { if (!ya[b.dataset.id] && !b.classList.contains('vuela')) b.remove(); });
    p43Poner_(lf, K.p.length ? '<b class="' + (K.reg > tope ? 'bad' : '') + '">' + H(K.reg) + '</b><i title="Carga del camión"><u class="' + (cap && K.kg > cap ? 'mal' : '') + '" style="width:' + (cap ? Math.min(100, K.kg / cap * 100) : 0) + '%"></u></i><small>' + miles(K.kg) + (cap ? '/' + miles(cap) : '') + ' kg</small>' : '<small>Sin paradas</small>', false);
  }
  function lecSem(o, html) {
    var p = $('pn-lse'), c = $('p43-s-li'), g = c && c.querySelector('.lw'); if (!p || !g) return; N.ls = o; var cu = g.querySelector('.cur'); g.classList.toggle('lee', !!o); g.classList.toggle('rec', !!N.play2);
    if (!o) { if (!html) { var t = 0, es = 0, cl = 0; Object.keys(N.sk || {}).forEach(function (k) { var K = N.sk[k]; if (K.d.pasado) return; K.p.forEach(function (e) { t += e.tray; es += e.esp; cl += e.s; }); t += K.vu; }); html = '<b>' + dur(t) + '</b> manejando · <b>' + dur(cl) + '</b> con clientes' + (es > 1 ? ' · <em class="warn">' + dur(es) + ' de espera</em>' : ''); } p.innerHTML = html; [].forEach.call(g.querySelectorAll('.act'), function (x) { x.classList.remove('act'); }); movSem(null); return; }
    var f = g.querySelector('section[data-f="' + o.f + '"]'); if (!f) return; [].forEach.call(g.querySelectorAll('section'), function (x) { x.classList.toggle('act', x === f); }); cu.style.left = sX(o.m); cu.style.top = f.offsetTop + 'px'; cu.style.height = f.offsetHeight + 'px'; cu.firstChild.textContent = H(o.m); var L = [], W = N.sr[1] - N.sr[0], mo = [];
    [].forEach.call(f.querySelectorAll('.lr'), function (x) { var K = N.sk[x.dataset.r]; if (!K || !K.p.length) return; var q = momR(K, o.m), a = x.querySelector('.av'); a.style.left = sX(K.sal); a.style.width = Math.max(0, (Math.min(o.m, K.reg) - K.sal) / W * 100) + '%'; [].forEach.call(x.querySelectorAll('.bk'), function (b) { var e = K.p[b.dataset.k]; b.classList.toggle('falta', !!e && e.l > o.m); b.classList.toggle('hov', Number(b.dataset.k) === q.k); }); if (!o.r || o.r === x.dataset.r) L.push('<b>' + esc(pila(K.r.conductor)) + '</b> ' + q.tx + ' <span class="k">' + Math.round(q.kg) + ' kg</span>'); mo.push([x.dataset.r, q.ll, colorR(K.d, K.r)]); });
    p.innerHTML = '<strong>' + p42Dia_(o.f) + '</strong>' + (L.length ? L.slice(0, 3).join(' · ') : 'Sin ruta'); movSem(mo);
  }
  function movSem(L) { var m = P42.map, el = $('p42-mapa'), M = N.mw || (N.mw = {}), v = {}; if (m && el && el.offsetWidth > 40) (L || []).forEach(function (x) { if (!x[1]) return; v[x[0]] = 1; if (!M[x[0]] || M[x[0]]._map !== m) M[x[0]] = marcador(x[1], '<div class="pn-mo" style="background:' + x[2] + '"></div>', 2000, '').addTo(m); else M[x[0]].setLatLng(x[1]); }); Object.keys(M).forEach(function (k) { if (!v[k]) { M[k].remove(); delete M[k]; } }); }
  function paraSem() { cancelAnimationFrame(N.play2); clearTimeout(N.pt2); N.play2 = 0; var b = $('pn-rse'); if (b) p43Poner_(b, I.play + '<span>Recorrer la semana</span>', false); }
  function recorreSem() {
    if (!N.lin) { API.area('linea'); setTimeout(recorreSem, 350); return; } if (N.play2) { paraSem(); return; } var D = P42.d.dias.filter(function (d) { return !d.pasado && d.rutas.some(function (r) { return (N.sk[r.rutaId] || { p: [] }).p.length; }); }).map(function (d) { var K = d.rutas.map(function (r) { return N.sk[r.rutaId]; }).filter(function (k) { return k && k.p.length; }); return { f: d.fecha, a: Math.min.apply(0, K.map(function (k) { return k.sal; })), b: Math.max.apply(0, K.map(function (k) { return k.reg; })) }; }); if (!D.length) return;
    var i = 0, t0 = 0; if (N.ls0) { i = Math.max(0, D.findIndex(function (x) { return x.f === N.ls0.f; })); } var m0 = N.ls0 && D[i].f === N.ls0.f ? Math.min(N.ls0.m, D[i].b) : D[i].a; N.ls0 = null; p43Poner_($('pn-rse'), I.pausa + '<span>Pausa</span>', false);
    var paso = function (t) { var c = $('p43-s-li'); if (!c || !c.firstChild || !N.play2) { paraSem(); return; } t0 = t0 || t; var x = D[i], m = m0 + (t - t0) / 1000 * 95; if (sinMov()) m = Math.floor(m / 20) * 20; if (m >= x.b) { m = x.b; if (++i >= D.length) { lecSem({ f: x.f, m: m }); paraSem(); N.pt2 = setTimeout(function () { if (!N.play2) lecSem(null); }, 1500); return; } m0 = D[i].a; t0 = 0; } lecSem({ f: x.f, m: m }); N.play2 = requestAnimationFrame(paso); }; N.play2 = requestAnimationFrame(paso);
  }
  function semEventos(g) {
    var d = null, pt = function (e) { var r = g.querySelector('.lo').getBoundingClientRect(); return Math.max(N.sr[0], Math.min(N.sr[1], N.sr[0] + (e.clientX - r.left) / r.width * (N.sr[1] - N.sr[0]))); };
    var lee = function (e) { var f = e.target.closest('section'), r = e.target.closest('.lr'); if (!f || !e.target.closest('.lt,.lv')) { if (N.ls) lecSem(null); return; } lecSem({ f: f.dataset.f, m: pt(e), r: r && r.dataset.r }); };
    g.addEventListener('pointerdown', function (e) { if (e.button) return; if (N.play2) { N.ls0 = N.ls; paraSem(); } var b = e.target.closest('.bk'); if (!b) { if (e.pointerType !== 'mouse') lee(e); return; } var x = b.closest('.lr'), K = N.sk[x.dataset.r]; d = { x: e.clientX, y: e.clientY, el: b, id: Number(b.dataset.id), r: x.dataset.r, f: K.d.fecha, no: !abierta(K.d) || K.p[b.dataset.k].he || (N.pr && N.pr.carga) }; try { g.setPointerCapture(e.pointerId); } catch (z) { /* puntero ya suelto */ } });
    g.addEventListener('pointermove', function (e) {
      if (!d) { if (e.pointerType === 'mouse' && !N.play2) lee(e); return; }
      if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6 || d.no) return; if (!N.pr && !entraPrueba(true)) { d = null; return; } if (!d.pr) { d.pr = 1; p42Pintar_(false); } d.on = 1; N.srf = 1; N.sa = { id: String(d.id) }; lecSem(null, 'Suéltala en otro día o en otro lugar de la ruta'); d.el = g.querySelector('[data-r="' + d.r + '"] .bk[data-id="' + d.id + '"]'); if (!d.el) { N.sa = null; N.srf = 0; d = null; return; } d.el.classList.add('vuela'); g.classList.add('mano'); var r0 = d.el.getBoundingClientRect(); d.ox = r0.left + r0.width / 2; d.oy = r0.top + r0.height / 2; d.m0 = {}; }
      d.el.style.transform = 'translate(' + (e.clientX - d.ox) + 'px,' + (e.clientY - d.oy) + 'px) scale(1.18)'; var u = document.elementFromPoint(e.clientX, e.clientY), s = u && u.closest('#p43-s-li section'), x = u && u.closest('.lr'), v = u && u.closest('.lv'), S = P42.d, D = s && S.dias.filter(function (q) { return q.fecha === s.dataset.f; })[0]; if (!D || !abierta(D) || (!x && !(v && v.dataset.v)) || (x && (!N.sk[x.dataset.r] || (x.dataset.r !== d.r && tiene(p44Ruta_(x.dataset.r).r, d.id))))) { d.de = null; marca2(null); lecSem(null, x && N.sk[x.dataset.r] && D && abierta(D) ? 'Ese cliente ya está en esa ruta' : 'Aquí no se puede soltar'); return; }
      var i = 0, R = x && p44Ruta_(x.dataset.r).r; if (R) { var sin = { horaSalida: R.horaSalida, paradas: R.paradas.filter(function (p) { return R.rutaId !== d.r || Number(p.clienteId) !== d.id; }) }, K0 = calcR(sin, S), t = pt(e); i = Math.max(hechas(R), K0.p.filter(function (q) { return q.l + q.s / 2 < t; }).length); }
      var cl = (R ? R.rutaId : 'v' + D.fecha) + i; if (d.de && d.de.cl === cl) return; d.de = { cl: cl, f: D.fecha, r: R ? R.rutaId : '', i: i }; marca2(x || v);
      /* las dos rutas se acomodan mientras se arrastra */
      [].forEach.call(g.querySelectorAll('.lr'), function (y) { var o = p44Ruta_(y.dataset.r); if (!o || !N.sk[y.dataset.r]) return; var P = o.r.paradas.filter(function (p) { return y.dataset.r !== d.r || Number(p.clienteId) !== d.id; }); if (R && o.r === R) P.splice(i, 0, { clienteId: d.id, _de: { f: d.f } }); else if (y.dataset.r !== d.r) { pistaR(y, o.r, o.d, S, N.sk[y.dataset.r]); return; } pistaR(y, Object.assign({}, o.r, { paradas: P }), o.d, S, calcR({ horaSalida: o.r.horaSalida, paradas: P }, S)); if (y.dataset.r === d.r && R !== o.r) { var h = d.el; if (!h.isConnected) y.querySelector('.pz').appendChild(h); } });
      var c = S.clientes[d.id] || {}, tx = '<strong>' + p42Dia_(D.fecha) + '</strong>'; if (R) { var K = calcR({ horaSalida: R.horaSalida, paradas: sin.paradas.slice(0, i).concat([{ clienteId: d.id }], sin.paradas.slice(i)) }, S), dm = K.reg - calcR({ horaSalida: R.horaSalida, paradas: R.paradas }, S).reg, z = K.p[i]; tx += '<b>' + esc(p42Corto_(c.nombre)) + '</b> a las <b>' + H(z.l) + '</b>' + (z.ok === false ? ' <em class="bad">fuera de su horario</em>' : '') + ' · ' + esc(pila(R.conductor)) + ' regresa <b>' + H(K.reg) + '</b>' + (Math.round(dm) ? ' <em class="' + (dm > 0 ? 'warn' : 'bien') + '">' + (dm > 0 ? '+' : '−') + dur(dm) + '</em>' : ''); } else tx += 'Abre una ruta nueva con <b>' + esc(p42Corto_(c.nombre)) + '</b>'; lecSem(null, tx);
    });
    function marca2(x) { [].forEach.call(g.querySelectorAll('.sob'), function (y) { if (y !== x) y.classList.remove('sob'); }); if (x) x.classList.add('sob'); }
    function fin(no) { if (!d) return; var q = d; d = null; if (!q.on) { if (!no && !q.no) N.toq = q; return; } marca2(null); g.classList.remove('mano'); N.sa = null; N.srf = 0; q.el.classList.remove('vuela'); q.el.style.transform = ''; N.tg = Date.now(); var D = q.de; if (no || !D) { q.el.remove(); p42Pintar_(false); lecSem(null); return; } if (!(D.r === q.r)) q.el.remove(); var R0 = D.r === q.r && p44Ruta_(q.r); if (!R0 || R0.r.paradas.findIndex(function (z) { return Number(z.clienteId) === q.id; }) !== D.i) cambia(function (S) { if (!pone(S, q.id, D.f, D.r || 'nueva!', D.i, q.r)) return false; vacias(S); }); lineaSem(P42.d); lecSem(null); }
    /* se abre en el clic: si se abriera al levantar el dedo, el mismo toque cerraría la hoja */
    g.addEventListener('click', function () { var q = N.toq; N.toq = null; if (q) p42Elegir_(q.r, q.id); });
    g.addEventListener('pointerup', function () { fin(); }); g.addEventListener('pointercancel', function () { fin(1); }); g.addEventListener('pointerleave', function () { if (!d && !N.play2 && N.ls) lecSem(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d && d.on && g.isConnected) { e.stopPropagation(); fin(1); } }, true);
    g.addEventListener('keydown', function (e) { var b = e.target.closest('.bk'), x = b && b.closest('.lr'); if (!b || !abierta(N.sk[x.dataset.r].d)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p42Elegir_(x.dataset.r, Number(b.dataset.id)); return; } var i = e.altKey && { ArrowLeft: -1, ArrowRight: 1 }[e.key], k = Number(b.dataset.k); if (!i || !N.sk[x.dataset.r].p[k + i]) return; e.preventDefault(); var id = b.dataset.id, r = x.dataset.r; rutaPr(r, function (R) { var p = R.paradas.splice(k, 1)[0]; R.paradas.splice(k + i, 0, p); }); var o = g.querySelector('[data-r="' + r + '"] [data-id="' + id + '"]'); if (o) o.focus(); });
    g.addEventListener('focusin', function (e) { var b = e.target.closest('.bk'); if (!b || d || N.play2) return; var x = b.closest('.lr'), K = N.sk[x.dataset.r]; lecSem({ f: K.d.fecha, m: K.p[b.dataset.k].l, r: x.dataset.r }); });
  }

  /* ════════ EL MES: mapa grande, recorrido por los días y mesa de prueba ════════ */
  function areaMes() { return N.mesA === 'mapa' ? 'mapa' : 'cal'; }
  function diaM(M, f) { return M.dias.filter(function (d) { return d.fecha === f; })[0]; }
  function paradasM(d) { return d.rutas.reduce(function (a, r) { return a + (r.tipo === 'planta' ? 0 : r.ids.length); }, 0); }
  function kgM(d) { return d.rutas.reduce(function (a, r) { return a + (r.tipo === 'planta' ? 0 : Number(r.kg) || 0); }, 0); }
  function kgCliM(id) { var c = (P43.mes.clientes[id] || {}).kg || ((P42.d && P42.d.clientes[id]) || {}).kg; return Number(c) || 15; }
  function va(r, id) { return r.ids.some(function (x) { return Number(x) === Number(id); }); }
  function fechasM(M, id) { return M.dias.filter(function (d) { return d.rutas.some(function (r) { return va(r, id); }); }).map(function (d) { return d.fecha; }); }
  function difD(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  /* visitas que tocan este mes y no tienen día, y las que van después de su fecha; siempre con las rutas que se ven */
  function cuentaM(M) {
    var E = M.dias.filter(function (d) { return d.mes; }), fin = E[E.length - 1].fecha, hoy = M.hoy, F = [], T = []; if (fin < hoy) return { faltan: F, tarde: T };
    var ini = E[0].fecha > hoy ? E[0].fecha : hoy, V = {}; M.dias.forEach(function (d) { if (d.fecha >= hoy) d.rutas.forEach(function (r) { r.ids.forEach(function (id) { (V[Number(id)] = V[Number(id)] || []).push(d.fecha); }); }); });
    (M.frecuencias398 || []).forEach(function (c) {
      var id = Number(c.clienteId), k = Number(c.intervaloDias) || 0, v = c.vence, nom = c.nombre || (M.clientes[id] || {}).nombre; if (!v || !k || c.pausada || !M.clientes[id]) return;
      (V[id] || []).forEach(function (f) { if (v >= hoy && f > v && f >= ini && f <= fin) T.push({ id: id, f: f, v: v, nombre: nom, texto: 'le tocaba el ' + p42Dia_(v) + ' y va el ' + p42Dia_(f) }); v = mas(f, k); });
      for (var q = 0; v <= fin && q < 8; q++) { var f = v < ini ? ini : v; F.push({ id: id, f: f, nombre: nom, atras: v < hoy, texto: v < hoy ? 'vencida desde el ' + p42Dia_(v) : 'le toca el ' + p42Dia_(v) }); v = mas(f, k); }
    }); return { faltan: F, tarde: T };
  }
  /* ── la prueba del mes ── */
  function origM(M, R) { M.dias.forEach(function (d) { d.rutas.forEach(function (r) { var a = r._o || {}, b = {}, x = rutaM(R, r.rutaId); r.ids.forEach(function (id) { if (x && va(x.r, id)) b[id] = { f: x.d.fecha, r: x.r.rutaId }; else if (a[id]) { var y = rutaM(R, a[id].r); if (y && va(y.r, id)) b[id] = a[id]; } }); r._o = b; }); }); }
  function rutaM(M, id) { var x = null; M.dias.forEach(function (d) { d.rutas.forEach(function (r) { if (r.rutaId === id) x = { d: d, r: r }; }); }); return x; }
  function entraM(callado) {
    var M = P43.mes; if (!M || N.pm) return !!N.pm; if (N.ops.some(function (o) { return o.e === 'g'; })) { avisoToast('Espera a que termine de guardarse el último cambio.'); return false; }
    if (Object.keys(P399.pendientes || {}).length) { avisoToast('Guarda o descarta primero los cambios del Día.'); return false; }
    if (!M.dias.some(function (d) { return d.mes && abierta(d); })) { avisoToast('Este mes ya pasó: no hay días para probar.'); return false; }
    paraMes(); var T = copia(M); origM(T, M); N.ops = []; N.pm = { M: T, real: M, m0: medirM(M), at: [], ad: [], nota: null }; P43.mes = T; if (!callado) p43Mes_(false); return true;
  }
  function saleM() { var p = N.pm; if (!p) return; N.pm = null; P43.mes = p.nuevo || p.real; paraMes(); p43Mes_(false); }
  function cambiaM(fn) { if (!N.pm && !entraM(true)) return false; var p = N.pm; if (p.gua || p.carga) { avisoToast('Espera un momento: todavía está trabajando.'); return false; } var M = P43.mes, a = JSON.stringify(M.dias); if (fn(M) === false) return false; M.dias.forEach(function (d) { d.rutas = d.rutas.filter(function (r) { return r.ids.length || !r._n; }); }); p.at.push(a); if (p.at.length > 40) p.at.shift(); p.ad = []; p43Mes_(false); return true; }
  function saltaM(de, a) { var p = N.pm; if (!p || p.gua || p.carga || !p[de].length) return; p[a].push(JSON.stringify(P43.mes.dias)); P43.mes.dias = JSON.parse(p[de].pop()); p43Mes_(false); }
  function poneM(M, id, f, de, dest) {
    var d = diaM(M, f), x = de && rutaM(M, de), nom = p42Corto_((M.clientes[id] || {}).nombre); if (!d || !d.mes || !abierta(d)) return false; if (d.rutas.some(function (r) { return va(r, id); })) { avisoToast(nom + ' ya va ese día.'); return false; }
    var R = d.rutas.filter(function (r) { return r.tipo !== 'planta' && !bloqueo(r.vehiculo); }), r = R.filter(function (q) { return q.rutaId === dest; })[0] || R.filter(function (q) { return q.estadoPlan === 'borrador'; })[0] || R[0];
    if (!r) { r = rutaNueva(M, d); if (!r) { avisoToast('Ese día no queda camión ni conductor libre.'); return false; } r.ids = []; r.kg = 0; r._o = {}; }
    var o = null; if (x) { o = (x.r._o || {})[id]; x.r.ids = x.r.ids.filter(function (y) { return Number(y) !== Number(id); }); x.r.kg = Math.max(0, x.r.kg - kgCliM(id)); if (x.r._o) delete x.r._o[id]; }
    r.ids.push(Number(id)); r.kg = (Number(r.kg) || 0) + kgCliM(id); r._o = r._o || {}; if (o) r._o[id] = o; N.pm.ult = f; return true;
  }
  /* la visita va al día donde ya pasa un camión cerca, sin salirse de su fecha y sin recargar un solo día */
  function acomodaM() {
    var si = 0, no = 0; cambiaM(function (M) {
      for (var vu = 0; vu < 3; vu++) { var F = cuentaM(M).faltan, puso = 0; if (!F.length) break; F.sort(function (a, b) { return a.f < b.f ? -1 : 1; }).forEach(function (t) {
        var c = M.clientes[t.id] || {}, b = null; if (F.some(function (y) { return y.id === t.id && y.f < t.f; })) return;
        M.dias.forEach(function (d) { if (!d.mes || !abierta(d) || d.dow > 5 || d.tipo === 'descanso' || d.tipo === 'colchon' || d.rutas.some(function (r) { return va(r, t.id); })) return; var q = difD(t.f, d.fecha); if (q < -6) return; var ce = 60, k = 0; d.rutas.forEach(function (r) { if (r.tipo === 'planta') return; k += r.ids.length; r.ids.forEach(function (i) { var z = M.clientes[i] || {}; if (c.lat && z.lat) ce = Math.min(ce, km([c.lat, c.lng], [z.lat, z.lng])); }); }); if (!k && !libre(M, d)) return; if (k > 14) return; var v = (k ? ce : 26) + k * 1.5 + (q > 0 ? q * (t.atras ? 6 : 22) : -q * 2) + kgM(d) / 60; if (!b || v < b.v) b = { v: v, f: d.fecha }; });
        if (b && poneM(M, t.id, b.f, '')) { si++; puso++; }
      }); if (!puso) break; }
      no = cuentaM(M).faltan.length; return si ? undefined : false;
    }); p43Aviso_(si ? n(si, 'visita ya tiene', 'visitas ya tienen') + ' día en la prueba' + (no ? ' · ' + no + ' no caben' : '') : no ? 'No quedan días con espacio' : 'Todas tienen día', !!si || !no);
  }
  function blancoM() { cambiaM(function (M) { var h = 0; M.dias.forEach(function (d) { if (d.mes && abierta(d)) d.rutas = d.rutas.filter(function (r) { var q = r.estadoPlan !== 'borrador' || r.tipo === 'planta'; if (!q) h++; return q; }); }); if (!h) { avisoToast('No hay borradores: todo lo de este mes ya está publicado.'); return false; } N.pm.nota = null; }); }
  p43ArmarMes_ = function () {
    if (!entraM(true) || N.pm.gua || N.pm.carga) return; var p = N.pm, fin = function (t) { if (N.pm !== p) return false; p.carga = ''; if (t) { p43Mes_(false); avisoToast(t); } return true; }; p.carga = 'Eco está repartiendo el mes…'; p43Mes_(false);
    pide('api_planMes', [PIN, P43.mes.mes, 'armar'], function (r) {
      if (!r || !r.ok || !r.res) return fin((r && (r.error || r.googleError)) || 'No se pudo repartir el mes.'); if (!fin()) return; var k = 0;
      cambiaM(function (M) {
        (r.res.rutas || []).forEach(function (x) { var d = diaM(M, x.fecha); if (!d || !abierta(d)) return; var ids = x.orden.map(Number).filter(function (id) { return id > 0 && M.clientes[id] && !fechasM(M, id).some(function (f) { return f >= M.hoy && Math.abs(difD(f, x.fecha)) < 4; }); }); if (!ids.length) return; k += ids.length; d.rutas.push({ rutaId: 'prueba-' + N.kp++, conductor: x.conductor, vehiculo: x.placa, estadoPlan: 'borrador', tipo: 'recoleccion', horaSalida: x.salida || '', ids: ids, kg: ids.reduce(function (a, i) { return a + kgCliM(i); }, 0), hechas: null, _n: 1, _o: {}, _ord: 1 }); });
        N.pm.nota = { t: k ? 'Así lo reparte Eco: ' + n(k, 'visita', 'visitas') + ' más. Mueve lo que quieras.' : 'Eco no encontró más visitas que poner.', nc: r.res.noCaben || [], nom: r.nombres || {} };
      });
    }, function (e) { fin(e + ': no se repartió el mes.'); });
  };
  p43MMover_ = (function (o) { return function (id, rutaId, de, a) { if (!N.pm) return o.apply(this, arguments); cambiaM(function (M) { return poneM(M, id, a, rutaId); }); }; })(p43MMover_);
  p43MMoverRuta_ = (function (o) { return function (rutaId, de, a) { if (!N.pm) return o.apply(this, arguments); cambiaM(function (M) {
    var x = rutaM(M, rutaId), d = diaM(M, a); if (!x || !d || !d.mes || !abierta(d)) return false; var q = d.rutas.filter(function (r) { return r.vehiculo === x.r.vehiculo || r.conductor === x.r.conductor; })[0], k = 0;
    /* si ese camión ya sale ese día, las dos rutas se juntan */
    if (q) { if (q.tipo === 'planta') { avisoToast('Ese día ' + q.vehiculo + ' va a planta.'); return false; } x.r.ids.slice().forEach(function (i) { if (!d.rutas.some(function (r) { return va(r, i); }) && poneM(M, i, a, rutaId, q.rutaId)) k++; }); if (k) p43Aviso_(n(k, 'parada se sumó', 'paradas se sumaron') + ' a la ruta de ' + pila(q.conductor) + ' del ' + p42Dia_(a)); return k ? undefined : false; }
    if (d.rutas.some(function (r) { return x.r.ids.some(function (i) { return va(r, i); }); })) { avisoToast('Uno de sus clientes ya va ese día.'); return false; } x.d.rutas = x.d.rutas.filter(function (r) { return r !== x.r; }); d.rutas.push(x.r); N.pm.ult = a; }); }; })(p43MMoverRuta_);
  pv26MesAbrir_ = (function (o) { return function (id, f) { if (!N.pm) return o.apply(this, arguments); cambiaM(function (M) { return poneM(M, id, f, ''); }); }; })(pv26MesAbrir_);
  p43MesCargar_ = (function (o) { return function (m) { var a = arguments; if (N.pm && m && m !== N.pm.M.mes) return conPrueba(function () { o.apply(null, a); }); return o.apply(null, a); }; })(p43MesCargar_);
  function medirM(M) {
    var E = M.dias.filter(function (d) { return d.mes; }), c = cuentaM(M), m = { paradas: 0, dias: 0, kg: 0, sin: c.faltan.length, tarde: c.tarde.length, max: 0, maxF: '' }; E.forEach(function (d) { var k = paradasM(d), g = kgM(d); m.paradas += k; m.kg += g; if (k) m.dias++; if (!d.pasado && k > m.max) { m.max = k; m.maxF = d.fecha; } }); return m;
  }
  function cambiosM() {
    var A = N.pm.real, B = P43.mes, R = {}, L = [], ya = {}, c = 0, tot = 0; A.dias.forEach(function (d) { d.rutas.forEach(function (r) { R[r.rutaId] = { r: r, d: d }; tot += r.ids.length; }); });
    B.dias.forEach(function (d) { d.rutas.forEach(function (r) { ya[r.rutaId] = 1; var o = R[r.rutaId], mu = o && o.d.fecha !== d.fecha; r.ids.forEach(function (id) { var q = (r._o || {})[id]; if (q) tot--; if (!q || q.r !== r.rutaId) c++; }); if (mu) c++; if (!o) { if (r.ids.length) L.push({ d: d, r: r, o: null }); } else if (mu || o.r.ids.join() !== r.ids.join()) L.push({ d: d, r: r, o: o.r, od: o.d, mu: mu }); }); });
    Object.keys(R).forEach(function (k) { if (!ya[k] && R[k].r.ids.length) L.push({ d: R[k].d, r: null, o: R[k].r, od: R[k].d }); }); return { n: c + Math.max(0, tot), L: L, pub: L.filter(function (x) { return x.o && x.o.estadoPlan === 'publicada'; }) };
  }
  function cifra(t, v, d, cl) { return '<div><dt>' + t + '</dt><dd' + (cl ? ' class="' + cl + '"' : '') + '>' + v + d + '</dd></div>'; }
  function difer(a, b, menos) { var x = Math.round(b - a); return x ? '<small class="' + (menos === undefined ? '' : (x < 0) === !!menos ? 'ok' : 'warn') + '">' + (x > 0 ? '+' : '−') + miles(Math.abs(x)) + '</small>' : ''; }
  function barraM(M) {
    var B = medirM(M), p = N.pm; if (p && p.carga) return '<div class="pn-pu sim"><i class="pn-gi"></i><div class="pn-st"><b>' + p.carga + '</b><small>Un solo reparto para todo el mes, con horarios, días libres y carga pareja. No guarda nada.</small></div>' + (p.gua ? '' : bot('pn-b', 'Planificar2.mSale()', 'Cancelar')) + '</div>';
    var A = p ? p.m0 : B, ab = M.dias.some(function (d) { return d.mes && abierta(d); }), dl = '<dl>' + cifra('Paradas en el mes', miles(B.paradas), difer(A.paradas, B.paradas, 0)) + cifra('Días con ruta', B.dias, difer(A.dias, B.dias)) + cifra('Visitas sin día', B.sin, difer(A.sin, B.sin, 1) + (B.sin ? bot('pn-lk', "Planificar2.mLista('faltan')", 'Ver') : ''), B.sin ? 'warn' : '') + cifra('Después de su fecha', B.tarde, difer(A.tarde, B.tarde, 1) + (B.tarde ? bot('pn-lk', "Planificar2.mLista('tarde')", 'Ver') : ''), B.tarde ? 'warn' : '') + (B.max ? cifra('Día más lleno', n(B.max, 'parada', 'paradas'), '<small>' + p42Dia_(B.maxF) + '</small>') : '') + cifra('Kg estimados', miles(B.kg), difer(A.kg, B.kg)) + (p && p.nota && p.nota.nc.length ? cifra('No caben', p.nota.nc.length, bot('pn-lk', "Planificar2.mLista('nc')", 'Ver'), 'bad') : '') + '</dl>';
    if (!p) return '<div class="pn-pu">' + dl + '<div class="pn-acs">' + (ab ? bot('pn-b', 'Planificar2.mProbar()', I.prueba + 'Probar el mes', ' title="Reparte, mueve y deshaz sin guardar nada"') + bot('pn-b pri', 'p43ArmarMes_()', I.chispa + 'Repartir con Eco') : '') + '</div></div>';
    var q = cambiosM(); q = q.n || q.L.length;
    return '<div class="pn-pu sim pr" role="toolbar" aria-label="Prueba del mes"><div class="f1"><div class="pn-st"><b>Estás probando el mes</b><small>' + (p.nota ? esc(p.nota.t) : 'Nada se guarda hasta que toques «Aplicar».') + '</small></div><div class="pn-ph2">' + bot('pn-b', 'p43ArmarMes_()', I.chispa + 'Que lo reparta Eco') + bot('pn-b', 'Planificar2.mAcomoda()', I.persona + (B.sin ? 'Dar día a las ' + B.sin + ' que faltan' : 'Todas con día'), B.sin ? '' : ' disabled') + bot('pn-b', 'Planificar2.mBlanco()', I.hoja + 'Empezar de cero') + '</div><span class="pn-sp"></span>' +
      bot('pn-ic', 'Planificar2.mAtras()', I.atras, ' title="Deshacer" aria-label="Deshacer"' + (p.at.length ? '' : ' disabled')) + bot('pn-ic', 'Planificar2.mAdelante()', I.adel, ' title="Rehacer" aria-label="Rehacer"' + (p.ad.length ? '' : ' disabled')) + '</div><div class="f2">' + dl + '<div class="pn-acs">' + bot('pn-b', 'Planificar2.mDescarta()', q ? 'Descartar' : 'Salir') + bot('pn-b pri', 'Planificar2.mAplica()', q ? 'Aplicar ' + n(q, 'cambio', 'cambios') : 'Aplicar', q ? '' : ' disabled') + '</div></div></div>';
  }
  function listaM(k) { var c = cuentaM(P43.mes), nt = N.pm && N.pm.nota; if (k === 'nc') fechas(nt.nc.map(function (x) { return { nombre: nt.nom[x.id] || (P43.mes.clientes[x.id] || {}).nombre || String(x.id), texto: x.motivo || 'sin espacio' }; }), 'No caben este mes', 'Quedan sin día.'); else fechas(c[k], k === 'faltan' ? 'Visitas sin día' : 'Después de su fecha', k === 'faltan' ? 'Les toca este mes según su frecuencia y no están en ninguna ruta.' : 'La ruta pasa después del día que les toca.'); }
  /* aplicar: se leen las semanas tocadas para conservar salida, horas y origen de cada parada, y se graba solo lo que cambió */
  function aplicaM() {
    var p = N.pm; if (!p || p.gua) return; var c = cambiosM(), quien = {}; c.pub.forEach(function (x) { quien[pila(x.o.conductor)] = 1; }); quien = Object.keys(quien);
    var hacer = function () {
      if (p.medias) { p.gua = 1; p.carga = 'Revisando lo que alcanzó a guardarse…'; p43Mes_(false); pide('api_planMes', [PIN, p.M.mes], function (r) { if (N.pm !== p) return; p.gua = 0; p.carga = ''; if (r && r.ok) { p.medias = 0; tomaM(r); c = cambiosM(); if (!c.L.length) { p.nuevo = r; P42.d = null; saleM(); p43Aviso_('Mes guardado.'); return; } hacer(); } else p43Mes_(false); }, function (e) { p.gua = 0; p.carga = ''; if (N.pm === p) p43Mes_(false); avisoToast(e + ': tu prueba sigue aquí.'); }); return; }
      p.gua = 1; p.carga = 'Revisando las semanas…'; p43Mes_(false); var W = {}, falta = 0, mal = ''; c.L.forEach(function (x) { W[lunes(x.d.fecha)] = 0; if (x.od) W[lunes(x.od.fecha)] = 0; });
      var listo = function () { if (--falta) return; if (N.pm !== p) return; if (mal) { p.gua = 0; p.carga = ''; p43Mes_(false); avisoToast(mal + ' Tu prueba sigue aquí.'); return; }
        var otra = c.L.some(function (x) { var y = x.o && rutaS(W[lunes(x.od.fecha)], x.o.rutaId); return x.o && (!y || y.r.paradas.map(function (z) { return Number(z.clienteId); }).sort().join() !== x.o.ids.map(Number).sort().join()); });
        if (!otra) return grabaM(c, W); p.gua = 0; p.carga = ''; p43Mes_(false); preguntar({ titulo: 'El mes cambió mientras probabas', icono: '!', boton: 'Aplicar de todos modos', texto: 'Alguien más o Eco guardó cambios en una ruta que tocaste. Si sigues, en esa ruta queda lo tuyo.', alAceptar: function () { p.gua = 1; grabaM(c, W); } }); };
      falta = Object.keys(W).length; Object.keys(W).forEach(function (l) { pide('api_planSemana', [PIN, l], function (r) { if (r && r.ok) W[l] = r; else mal = (r && r.error) || 'No se pudo revisar una semana.'; listo(); }, function (e) { mal = e + '.'; listo(); }); });
    };
    if (!quien.length) return hacer(); preguntar({ titulo: 'Hay rutas ya publicadas', icono: '!', boton: 'Sí, aplicar', texto: 'A <b>' + quien.map(esc).join('</b> y <b>') + '</b> le cambia su ruta y la ve en su teléfono. Lo demás queda en borrador.', alAceptar: hacer });
  }
  function tomaM(r) { var p = N.pm; casa(P43.mes.dias, r); p.real = r; p.nuevo = null; p.m0 = medirM(r); origM(P43.mes, r); }
  function grabaM(c, W) {
    var p = N.pm, pool = {}, ped = {}, cl = {}; Object.keys(W).forEach(function (l) { Object.assign(cl, W[l].clientes); W[l].toca.forEach(function (t) { if (t.g === 'pedida' && t.pendienteId) ped[Number(t.id)] = t.pendienteId; }); });
    c.L.forEach(function (x) { var y = x.o && rutaS(W[lunes(x.od.fecha)], x.o.rutaId); x.w = y && y.r; if (x.w) x.w.paradas.forEach(function (q) { pool[q.clienteId + '|' + x.o.rutaId] = q; }); });
    var L = c.L.map(function (x) {
      var S = W[lunes(x.d.fecha)], o = x.w || null, r = null; S.clientes = Object.assign({}, cl, S.clientes); if (x.r) { r = { rutaId: x.r.rutaId, conductor: x.r.conductor, vehiculo: x.r.vehiculo, estadoPlan: o ? o.estadoPlan : x.r.estadoPlan, tipo: x.r.tipo, horaSalida: o ? o.horaSalida : x.r.horaSalida || '', paradas: o ? o.paradas.filter(function (q) { return va(x.r, q.clienteId); }) : [] };
        x.r.ids.forEach(function (id) { if (tiene(r, id)) return; var z = (x.r._o || {})[id], q = Object.assign({ clienteId: Number(id), origen: '', horaPlan: '', hecha: false }, z ? pool[id + '|' + z.r] : null); q._de = z; r.paradas.splice(x.r._ord && !o ? r.paradas.length : mejorPos(r, id, S).i, 0, q); }); if (x.r._fijo) enOrden(r, x.r.ids.map(Number)); }
      return { d: x.d, r: r, o: o, S: S, mu: x.mu, src: x.r };
    });
    corre(colaRutas(L, ped), function (h, t) { p.carga = 'Guardando ' + h + ' de ' + t + '…'; p43Poner_($('p43-m-k'), barraM(P43.mes), false); }, function (err, hechos) {
      L.forEach(function (x) { if (x.src && x.src._n && x.id) { x.src.rutaId = x.id; delete x.src._n; } }); var m = p.M.mes;
      pide('api_planMes', [PIN, m], function (r) { if (N.pm !== p) return; p.gua = 0; p.carga = ''; if (r && r.ok) { if (err) tomaM(r); else p.nuevo = r; } if (err) { p43Mes_(false); avisoToast((hechos ? 'Se guardó una parte. ' : '') + err + '. Tu prueba sigue aquí: toca «Aplicar» para terminar.'); return; } P42.d = null; saleM(); p43Aviso_('Mes guardado. Lo nuevo quedó en borrador: revísalo y publícalo por semana.'); }, function () { if (N.pm !== p) return; p.gua = 0; p.carga = ''; if (err) { p.medias = 1; p43Mes_(false); avisoToast(err + '. Tu prueba sigue aquí.'); } else { P42.d = null; saleM(); refrescar(); } });
    });
  }

  /* ── el mapa del mes: un día, su semana o el mes entero; se recorre día por día ── */
  /* 3.151: en «Mapa» el mapa ocupa toda la pantalla y el calendario se encoge encima; en «Calendario» es al revés */
  function grande() { return areaMes() === 'mapa' && escr() !== 'cel'; }
  function aireM() { return grande() ? { paddingTopLeft: [N.mesP ? 60 : 372, 84], paddingBottomRight: [60, 150], maxZoom: 14 } : { padding: [30, 30], maxZoom: 14 }; }
  function encuadraM(B, vuela) { var m = PV26.mapaMes, o = aireM(), z = m.options.zoomSnap; m.options.zoomSnap = .25; if (vuela && !sinMov()) m.flyToBounds(B, Object.assign({ duration: .75, easeLinearity: .22 }, o)); else m.fitBounds(B, Object.assign({ animate: false }, o)); m.options.zoomSnap = z; }
  /* las rutas que se ven, en orden, con su día y su color */
  function rutasM(M, D) { var R = []; D.forEach(function (d) { d.rutas.forEach(function (r) { if (r.ids.length) R.push({ id: r.rutaId, d: d, r: r, c: colorR(d, r), et: p42Dia_(d.fecha), pts: [], P: [], pines: [], sin: 0 }); }); }); R.forEach(function (o) { o.r.ids.forEach(function (id, i) { var c = M.clientes[id]; if (!c || !c.lat) { o.sin++; return; } o.pts.push([+c.lat, +c.lng]); o.P.push([i, id, c.nombre]); }); }); return R; }
  function diasVistos(M, modo, f) { var lu = lunes(f); return modo === 'mes' ? M.dias.filter(function (d) { return d.mes; }) : modo === 'semana' ? M.dias.filter(function (d) { return lunes(d.fecha) === lu; }) : M.dias.filter(function (d) { return d.fecha === f; }); }
  pv26MesMapa_ = function (mover) {
    if (!window.L) return; /* sin la librería del mapa, lo demás sigue sirviendo */
    var M = P43.mes, el = $('pv26-m-mapa'); if (!el || !M || el.offsetWidth < 40) return;
    if (PV26.mapaMes && PV26.mapaMes.getContainer() !== el) { try { PV26.mapaMes.stop(); PV26.mapaMes.remove(); } catch (e) { /* ya no estaba */ } PV26.mapaMes = null; }
    var nuevo = !PV26.mapaMes; if (nuevo) { PV26.mapaMes = mapaPn('pv26-m-mapa'); PV26.mapaMes.setView([8.99, -79.52], 11); PV26.capaMes = null; N.fM = ''; }
    var m = PV26.mapaMes, f = N.mh || P43.mesSel, modo = N.playM || N.mh ? 'dia' : N.mm, sel = diaM(M, f), lu = lunes(f), cel = escr() === 'cel' && areaMes() === 'mapa', G = grande(), R = rutasM(M, diasVistos(M, modo, f)), B = [], sin = 0, k = 0, cf = (P42.d && P42.d.config) || (PL && PL.config) || {}, base = cf.baseLat && cf.baseLng ? [cf.baseLat, cf.baseLng] : N.base; N.base = base;
    m.invalidateSize({ pan: false }); rueda(m, G); R.forEach(function (o) { B = B.concat(o.pts); sin += o.sin; k += o.pts.length; });
    var fa = {}; if (modo === 'mes') cuentaM(M).faltan.forEach(function (t) { fa[t.id] = 1; }); Object.keys(fa).forEach(function (id) { var c = M.clientes[id]; if (c && c.lat) B.push([+c.lat, +c.lng]); });
    var cl = modo + (modo === 'mes' ? M.mes : modo === 'semana' ? lu : f) + el.offsetWidth + 'x' + el.offsetHeight + (N.mesP ? 'p' : ''), otra = nuevo || N.enc !== cl; if (base && B.length) B.push(base);
    if (otra && !(N.playM && !nuevo)) { N.enc = cl; if (B.length > 1 && !N.mh) encuadraM(B, !nuevo && N.enc0 === el.offsetWidth); } N.enc0 = el.offsetWidth;
    var firma = JSON.stringify([modo, base, G, R.map(function (o) { return [o.id, o.c, o.pts, o.et]; }), Object.keys(fa)]), anima = mover || otra;
    if (N.playM || mover || nuevo || firma !== N.fM) {
      N.fM = firma; N.mp = {}; var capa = PV26.capaMes = otraCapa(m, PV26.capaMes);
      if (base) marcador(base, '<div class="pn-pm ba">' + I.casa + '</div>', 0, cf.baseNombre || 'Base').addTo(capa);
      if (N.playM) { (N.hu || []).forEach(function (h) { if (h.g) L.polyline(h.g, { color: h.c, weight: 3, opacity: .34, interactive: false }).addTo(capa); }); N.hu = (N.hu || []).concat(R); }
      if (modo === 'mes') {
        var V = {}; R.forEach(function (o) { o.P.forEach(function (q, j) { var x = V[q[1]] = V[q[1]] || { n: 0, ll: o.pts[j], R: [] }; x.n++; x.R.push(o); }); });
        Object.keys(V).forEach(function (id, i) { var x = V[id], ab = x.R.filter(function (o) { return abierta(o.d); }), q = pinM(capa, id, x.ll, '<div' + (ab.length === 1 ? mv(ab[0].id, id, ab[0].d.fecha) : '') + ' class="pn-pm vi' + (fa[id] ? ' fa' : '') + (anima ? ' cae' : '') + '" style="--c:#14306b;--n:' + (i % 24) + ';--t:' + (G ? 21 : 18) + 'px">' + x.n + '</div>', 0, M.clientes[id].nombre + ' · ' + n(x.n, 'visita', 'visitas')); x.R.forEach(function (o) { (o.vis = o.vis || []).push(q); }); });
        Object.keys(fa).forEach(function (id) { var c = M.clientes[id]; if (!V[id] && c && c.lat) pinM(capa, id, [+c.lat, +c.lng], '<div class="pn-pm sd"' + mv('', id, '') + '></div>', 500, c.nombre + ' · sin día · arrástralo a un día'); });
      } else R.forEach(function (o, i) { numeros(o, capa, anima, R.length > 2 ? i * 2 : 0); });
      R.forEach(function (o, i) { o.car = modo === 'mes' ? (new Date(o.d.fecha + 'T12:00:00').getDay() + 6) % 7 - 2.5 + (Math.floor((Number(o.d.fecha.slice(8)) - 1) / 7) - 2) * .3 : i - (R.length - 1) / 2; });
      if (N.playM && R.length) N.pB = N.pB || L.latLngBounds(B); else N.pB = null;
      N.eM = trazar(m, capa, base, R, { aj: N.playM || otra || mover ? function (b) { if (N.rf || N.mh) return; if (N.playM) { if (N.pB.pad(.04).contains(b)) return; b = N.pB.extend(b); } encuadraM(b, !nuevo); } : null, g: (modo === 'mes' ? 3.4 : modo === 'semana' ? 4.6 : 5.6) * (G ? 1 : cel ? .9 : .8), sep: G ? 4 : cel ? 3.6 : 2.4, anima: anima, toca: modo === 'dia' ? null : mRuta, et: modo === 'dia' ? 0 : modo === 'mes' ? 'solo' : R.length > 1 && (G || cel) ? 1 : 'solo', caja: B.length > 1 ? L.latLngBounds(B) : null });
    }
    p43Poner_($('pn-mrk'), cel && modo !== 'dia' ? R.map(chipR).join('') : '', false);
    if (N.rf && !R.some(function (o) { return o.id === N.rf; })) N.rf = ''; mRuta('', 1);
    var dd = sel || {}, tx = modo === 'mes' ? '<b>Todo el mes</b> · ' + n(R.length, 'ruta', 'rutas') + ' y ' + n(k + sin, 'parada', 'paradas') + '. El número dice cuántas veces se pasa' : modo === 'semana' ? '<b>Semana del ' + p42Dia_(lu) + '</b> · ' + n(R.length, 'ruta', 'rutas') + ' y ' + n(k + sin, 'parada', 'paradas') : '<b>' + p42Dia_(f) + '</b> · ' + (R.length ? n(k + sin, 'parada', 'paradas') + ' · ≈ ' + miles(kgM(dd)) + ' kg' : dd.feriado ? 'feriado' : 'sin rutas'); if (N.mc) tx = notaCli(); $('pv26-m-nota').innerHTML = tx + (sin && !N.mc ? ' · ' + sin + ' sin ubicación' : '');
    Object.keys(N.mp).forEach(function (id) { if (N.mp[id]._icon) N.mp[id]._icon.classList.toggle('late', !!N.mc && Number(id) === N.mc); });
  };
  function chipR(o) { return bot('pn-rk', "Planificar2.mRuta('" + att(o.id) + "')", '<i style="background:' + o.c + '"></i>' + o.et + '<small>' + o.r.ids.length + '</small>', ' data-r="' + att(o.id) + '" aria-pressed="false"'); }
  function pinM(capa, id, ll, html, z, t, o) { return N.mp[id] = marcador(ll, html, z, t).addTo(capa).on('click', function () { if (o && abierta(o.d)) p43MElegir_(Number(id), o.id, o.d.fecha); else clienteM(id); }); }
  function numeros(o, capa, anima, des) { var M = P43.mes; o.P.forEach(function (q, j) { o.pines.push(pinM(capa, q[1], o.pts[j], '<div class="pn-pm lle' + (anima ? ' cae' : '') + '" style="--c:' + o.c + ';--n:' + (des + j) + '"' + (abierta(o.d) ? mv(o.id, q[1], o.d.fecha) : '') + '>' + (q[0] + 1) + '</div>', 0, q[2] + ' · ' + o.et + ' · ' + o.r.vehiculo + (abierta(o.d) ? ' · arrástralo sobre otro número o a otro día' : ''), o)); }); }
  /* elegir una ruta en el mapa o en la lista (o pasar por ella): se levanta, corre por su camino y las demás quedan de fondo */
  function mRuta(id, pasa) {
    var E = N.eM; if (!E) return; if (!pasa) { N.rf = N.rf === id ? '' : id; var o = E.R.filter(function (x) { return x.id === N.rf; })[0]; if (o) { P43.mesSel = o.d.fecha; marcaM(); if (o.pts.length) encuadraM(o.pts.concat(o.g || [], N.base ? [N.base] : []), true); } else { var B = [].concat.apply([], E.R.map(function (x) { return x.pts.concat(x.g || []); })); if (B.length > 1) encuadraM(B, true); } mesPanel(); }
    var v = pasa ? id || N.rf : N.rf, s = {}; if (typeof v === 'object') s = v; else if (v) s[v] = 1; var hay = Object.keys(s).length; realza(E, hay ? s : null);
    if (N.capaR) { N.capaR.remove(); N.capaR = null; } var K = hay ? E.R.filter(function (x) { return s[x.id]; }) : [], ve = {}; if (E.R[0] && E.R[0].vis) { K.forEach(function (x) { x.vis.forEach(function (q) { ve[q._leaflet_id] = 1; }); }); E.R.forEach(function (x) { x.vis.forEach(function (q) { if (q._icon) q._icon.classList.toggle('apaga', !!hay); }); }); if (hay && K.length < 4) { var L0 = N.capaR = L.layerGroup().addTo(E.m); K.forEach(function (x) { x.P.forEach(function (q, j) { marcador(x.pts[j], '<div class="pn-pm lle" style="--c:' + x.c + '"' + (abierta(x.d) ? mv(x.id, q[1], x.d.fecha) : '') + '>' + (q[0] + 1) + '</div>', 700, q[2] + ' · ' + x.et).addTo(L0).on('click', function () { if (abierta(x.d)) p43MElegir_(Number(q[1]), x.id, x.d.fecha); else clienteM(q[1]); }); }); }); } }
    [].forEach.call(document.querySelectorAll('#p43-m-pd .pn-rr'), function (b) { b.classList.toggle('hov', !!s[b.dataset.r]); }); [].forEach.call(document.querySelectorAll('#pn-mrk .pn-rk'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === N.rf)); });
  }
  /* la lista de rutas del panel cuando se ve la semana o el mes entero en el mapa: es la leyenda */
  function listaRutas(M) {
    var R = rutasM(M, diasVistos(M, N.mm, P43.mesSel)), ant = '', o = R.filter(function (x) { return x.id === N.rf; })[0]; if (o) return bot('pn-b chico pn-to', "Planificar2.mRuta('" + att(o.id) + "')", I.izq + (N.mm === 'mes' ? 'Todas las rutas del mes' : 'Todas las rutas de la semana'));
    return (R.length ? '<p class="pn-ay">Toca una ruta para verla sola</p>' : '') + (R.map(function (x) { var l = lunes(x.d.fecha), h = N.mm === 'mes' && l !== ant ? '<h4>Semana del ' + p42Dia_(l) + '</h4>' : ''; ant = l; var b = x.r.estadoPlan === 'borrador' && !x.d.pasado;
      return h + bot('pn-rr', "Planificar2.mRuta('" + att(x.id) + "')", '<i style="background:' + x.c + '"></i><span><b>' + x.et + '</b><small>' + esc(x.r.vehiculo) + ' · ' + esc(pila(x.r.conductor)) + '</small></span><span class="k">' + (x.d.pasado && x.r.hechas != null ? x.r.hechas + ' de ' + x.r.ids.length : n(x.r.ids.length, 'parada', 'paradas')) + '<small' + (b ? ' class="warn"' : '') + '>' + (b ? 'Borrador' : x.d.pasado ? 'hechas' : miles(Number(x.r.kg) || 0) + ' kg') + '</small></span>', ' data-r="' + att(x.id) + '" onmouseenter="Planificar2.mRuta(\'' + att(x.id) + '\',1)" onmouseleave="Planificar2.mRuta(\'\',1)" onfocus="Planificar2.mRuta(\'' + att(x.id) + '\',1)" onblur="Planificar2.mRuta(\'\',1)"'); }).join('') || '<div class="pn-vd gr">Sin rutas</div>');
  }
  /* el cambio entre calendario y mapa: el calendario se encoge hasta su esquina y el mapa se abre desde donde estaba en pequeño (y al revés) */
  function cajas() { var r = function (id) { var e = $(id); return e && e.offsetWidth ? e.getBoundingClientRect() : null; }; return { c: r('p43-m-cal'), m: r('p43-m-mp'), p: r('p43-m-pd') }; }
  function muda(A) {
    if (sinMov()) return; var Z = cajas(), op = { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' }, va = function (id, a, z) { if (a && z) $(id).animate([{ transformOrigin: '0 0', transform: 'translate(' + (a.left - z.left) + 'px,' + (a.top - z.top) + 'px) scale(' + a.width / z.width + ',' + a.height / z.height + ')' }, { transformOrigin: '0 0', transform: 'none' }], op); };
    va('p43-m-cal', A.c, Z.c); if (!Z.m) return; if (grande()) { var a = A.m || { left: Z.m.right - 40, top: Z.m.top, right: Z.m.right, bottom: Z.m.bottom }; $('p43-m-mp').animate([{ clipPath: 'inset(' + Math.max(0, a.top - Z.m.top) + 'px ' + Math.max(0, Z.m.right - a.right) + 'px ' + Math.max(0, Z.m.bottom - a.bottom) + 'px ' + Math.max(0, a.left - Z.m.left) + 'px round 16px)' }, { clipPath: 'inset(0px 0px 0px 0px round 16px)' }], op); if (Z.p) $('p43-m-pd').animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], Object.assign({ delay: 160, fill: 'backwards' }, op)); }
    else if (A.m) va('p43-m-mp', { left: Z.m.left, top: Z.m.top, width: Z.m.width, height: Z.m.height }, Z.m);
  }
  function notaCli() { var M = P43.mes, id = N.mc, c = M.clientes[id] || {}, fr = (M.frecuencias398 || []).filter(function (x) { return Number(x.clienteId) === id; })[0] || {}, F = fechasM(M, id); return '<b>' + esc(c.nombre) + '</b> · ' + (F.length ? 'va el ' + F.map(p42Dia_).join(', ') : 'sin día este mes') + (fr.intervaloDias ? ' · cada ' + n(fr.intervaloDias, 'día', 'días') : '') + ' ' + bot('pn-lk', 'Planificar2.mCliente(0)', 'Quitar'); }
  function clienteM(id) { N.mc = N.mc === Number(id) ? 0 : Number(id); marcaM(); pv26MesMapa_(); }
  /* marca en el calendario y en la tira los días del cliente elegido y el día que se mira, sin volver a pintar */
  function marcaM() { var M = P43.mes, F = N.mc ? fechasM(M, N.mc) : []; [].forEach.call(document.querySelectorAll('#p43-m-cal .di,#p43-m-ti .bd'), function (e) { e.classList.toggle('con', F.indexOf(e.dataset.f) >= 0); e.classList.toggle('sel', e.dataset.f === P43.mesSel); e.classList.toggle('sem', areaMes() === 'mapa' && N.mm === 'semana' && lunes(e.dataset.f) === lunes(P43.mesSel)); if (e.hasAttribute('aria-pressed')) e.setAttribute('aria-pressed', String(e.dataset.f === P43.mesSel)); }); }
  function miraM(f, sinAbrir) { if (!f || !diaM(P43.mes, f)) return; var cambio = P43.mesSel !== f; P43.mesSel = f; N.mh = N.rf = ''; if (N.mm === 'mes' && !N.playM) N.mm = 'dia'; marcaM(); mesPanel(); selM(); pv26MesMapa_(cambio && N.mm === 'dia'); }
  function selM() { var s = $('pn-mm'); if (s) s.value = N.mm; pastilla($('pn-mms'), N.mm); }
  function tiraM(M) {
    var c = $('p43-m-ti'); if (!c) return; if (areaMes() !== 'mapa') { if (c.firstChild) c.innerHTML = ''; return; } var E = M.dias.filter(function (d) { return d.mes; }), mx = Math.max.apply(0, [6].concat(E.map(paradasM)));
    if (!c.firstChild) { c.innerHTML = '<div class="bs"></div>'; var g = c.firstChild, ag = 0, en = function (e) { var u = document.elementFromPoint(e.clientX, g.getBoundingClientRect().top + 30), b = u && u.closest('.bd'); if (b && b.dataset.f !== P43.mesSel) miraM(b.dataset.f); }; g.addEventListener('pointerdown', function (e) { if (e.button) return; paraMes(); ag = 1; try { g.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya suelto */ } en(e); }); g.addEventListener('pointermove', function (e) { if (ag) en(e); }); ['pointerup', 'pointercancel'].forEach(function (k) { g.addEventListener(k, function () { ag = 0; }); }); g.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('.bd'), q = b && (d < 0 ? b.previousSibling : b.nextSibling); if (!d) { if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); miraM(b.dataset.f); } return; } e.preventDefault(); if (q) { q.focus(); miraM(q.dataset.f); } }); }
    var L0 = 'LMMJVSD'; E.forEach(function (d, i) { var g = c.firstChild, b = g.children[i], k = paradasM(d); if (!b) { b = document.createElement('div'); b.setAttribute('role', 'button'); b.innerHTML = '<i class="ba"></i><b></b><small></small>'; g.appendChild(b); } b.dataset.f = d.fecha; b.tabIndex = P43.mesSel === d.fecha ? 0 : -1; b.className = 'bd' + (d.pasado ? ' pas' : '') + (d.hoy ? ' hoy' : '') + (d.dow > 5 || d.feriado ? ' fin' : ''); b.setAttribute('aria-label', fechaLargaIni_(d.fecha) + ', ' + n(k, 'parada', 'paradas')); b.setAttribute('aria-pressed', 'false'); p43Poner_(b.children[0], '<em>' + (k || '') + '</em>' + d.rutas.filter(function (r) { return r.tipo !== 'planta' && r.ids.length; }).map(function (r) { return '<u style="height:' + r.ids.length / mx * 46 + 'px;background:' + colorR(d, r) + '"' + (r.estadoPlan === 'borrador' && !d.pasado ? ' class="bo"' : '') + '></u>'; }).join(''), false); b.children[1].textContent = Number(d.fecha.slice(8)); b.children[2].textContent = L0[d.dow - 1]; }); while (c.firstChild.children.length > E.length) c.firstChild.lastChild.remove();
  }
  function botonM() { var b = $('pn-rm'); if (b) p43Poner_(b, (N.playM ? I.pausa + '<span>Pausa</span>' : I.play + '<span>Recorrer el mes</span>'), false); }
  function paraMes() { if (!N.playM) return; clearTimeout(N.playM); N.playM = 0; N.hu = null; N.enc = ''; botonM(); if (P42.vista === 'mes' && $('pv26-m-mapa')) pv26MesMapa_(); }
  function recorreM() {
    if (N.playM) { N.pa = P43.mesSel; paraMes(); return; } var M = P43.mes, D = M.dias.filter(function (d) { return d.mes && paradasM(d); }); if (!D.length) { avisoToast('Este mes no tiene rutas todavía.'); return; } if (escr() !== 'esc' && areaMes() !== 'mapa') { API.area('mapa'); setTimeout(recorreM, 400); return; }
    var i = D.findIndex(function (d) { return d.fecha > P43.mesSel; }), B = [], ac = 0; if (i < 0 || N.pa !== P43.mesSel) i = 0; N.pa = ''; N.mc = 0; /* desde el primer día; tras una pausa sigue donde quedó */ N.rf = ''; N.hu = []; D.forEach(function (d) { d.rutas.forEach(function (r) { r.ids.forEach(function (id) { var c = M.clientes[id]; if (c && c.lat) B.push([+c.lat, +c.lng]); }); }); }); if (B.length > 1 && PV26.mapaMes) encuadraM(B, true);
    D.slice(0, i).forEach(function (d) { ac += paradasM(d); });
    var paso = function () { if (!N.playM || P42.vista !== 'mes' || !$('pv26-m-mapa')) { N.playM = 0; return; } var d = D[i]; if (!d) { N.playM = 0; N.hu = null; N.enc = ''; N.mm = 'mes'; selM(); botonM(); pv26MesMapa_(); return; } ac += paradasM(d); P43.mesSel = d.fecha; marcaM(); mesPanel(); pv26MesMapa_(true); $('pv26-m-nota').innerHTML = '<b>' + p42Dia_(d.fecha) + '</b> · ' + n(paradasM(d), 'parada', 'paradas') + ' · ' + d.rutas.map(function (r) { return esc(pila(r.conductor)); }).join(' y ') + ' · llevas ' + ac + ' del mes'; i++; N.playM = setTimeout(paso, Math.max(850, Math.min(1500, 24000 / D.length))); };
    N.playM = setTimeout(paso, 0); botonM();
  }
  /* pasar por un día del calendario lo muestra en el mapa de al lado */
  function previaM(f) { clearTimeout(N.mt); if (N.playM || P43.drag || escr() === 'cel') return; if (N.mm !== 'dia' && N.eM && !N.mh) { var x = f && diaM(P43.mes, f), s = {}; if (!f || (x && N.eM.R.some(function (o) { return o.d.fecha === f; }))) { N.mt = setTimeout(function () { if (x) x.rutas.forEach(function (r) { s[r.rutaId] = 1; }); mRuta(x ? s : '', 1); }, f ? 90 : 60); return; } } if (N.rf) return; N.mt = setTimeout(function () { if (P42.vista !== 'mes' || N.playM || N.mc) return; var x = f && f !== P43.mesSel && diaM(P43.mes, f); f = x && paradasM(x) ? f : ''; if ((N.mh || '') === f) return; N.mh = f; pv26MesMapa_(!!f); }, f ? 160 : 60); }

  /* ════════ EL DÍA ════════ */
  var GD = [['pedidas', 'Pedidas por el cliente'], ['extra', 'Recolección extra'], ['recurrentes', 'Recurrentes'], ['arrastre', 'Vienen de otro día'], ['tocan', 'Les toca este día'], ['atrasados', 'Atrasados'], ['pendientes', 'Quitados de una ruta'], ['nuevos', 'Nuevos, sin visitas'], ['programados', 'Ya tienen otro día'], ['otros', 'No les toca este día']];
  function poolDia() {
    var L = plCandidatos_().filter(function (x) { return !plEnED_(x.id); }), v = {};
    L = L.map(function (x) { v[x.id] = 1; return x.g === 'nuevos' && (plC_(x.id) || {}).ultima ? Object.assign({}, x, { g: 'otros' }) : x; });
    (PL.frecuencias398 || []).forEach(function (c) { var id = Number(c.clienteId), cl = PL.clientes.filter(function (y) { return Number(y.id) === id; })[0]; if (v[id] || !cl || plEnED_(id)) return; v[id] = 1; L.push({ id: id, g: (c.programaciones || []).length ? 'programados' : cl.ultima || c.ultima ? (c.estado === 'vencido' ? 'atrasados' : 'otros') : 'nuevos', x: {} }); });
    return L;
  }
  pv26PoolDia_ = poolDia;
  p43ClientesDia_ = function (_, q) {
    q = (q || '').trim().toLowerCase(); var L = poolDia().filter(function (x) { var c = plC_(x.id); return (!q || (c.nombre + ' ' + c.zona).toLowerCase().indexOf(q) >= 0) && pv26Coincide_(p398Cliente_(x.id, PL), PV26.dia); }), ab = q || PV26.dia !== 'todos';
    return GD.map(function (g) {
      var G = L.filter(function (x) { return x.g === g[0]; }), k = { programados: 'prog', otros: 'dia' }[g[0]] || 'd' + g[0], cer = !ab && N.cer[k]; if (!G.length) return '';
      return '<section class="pn-gr' + (cer ? ' cer' : '') + '" data-g="' + k + '"><h3><button type="button" aria-expanded="' + !cer + '" onclick="Planificar2.grupo(this)">' + I.abajo + '<span>' + g[1] + '</span><b>' + G.length + '</b></button></h3><div class="pn-pl"><div>' + G.map(function (x) {
        var c = plC_(x.id), fr = p398Cliente_(x.id, PL), er = x.x && x.x.enRuta;
        return '<div class="pn-cl" data-id="' + x.id + '" draggable="true" ondragstart="p43TomarCand_(event,' + x.id + ')" ondragend="p43Fin_()"><div class="tx"><b>' + marca(c.nombre) + '</b><small>' + marca(titulo(c.zona) || 'Sin zona') + (c.kg ? ' · ' + Math.round(c.kg) + ' kg' : '') + (c.lat ? '' : ' · <em class="bad">Sin ubicación</em>') + '</small><small>' + (er && er.fecha ? 'Va el ' + p42Dia_(er.fecha) : g[0] === 'extra' || g[0] === 'pedidas' ? esc((x.x.folio && (x.x.motivo || '').indexOf(x.x.folio) < 0 ? x.x.folio + ' · ' : '') + (x.x.motivo || '')) : estado(fr)) + '</small></div>' + bot('pn-as', 'p43Agregar_(' + x.id + ')', 'Agregar', ' aria-label="Agregar a ' + att(c.nombre) + '"') + '</div>';
      }).join('') + '</div></div></section>';
    }).join('') || '<p class="pn-va">Nadie pendiente con este filtro.</p>';
  };
  p43FiltrarDia_ = function () { var r = $('p43-d-resultados'); if (r && P42.vista === 'dia' && PL && ED) { p43Poner_(r, p43ClientesDia_(null, P43.dq || ''), false); pv26ActualizarFiltros_('dia'); } };
  /* si el camión llega antes de que abran, cuánto más tarde puede salir sin perder a nadie */
  function sinEspera(C) {
    var i = C.paradas.findIndex(function (e, k) { return e.espera >= 5 && !C.paradas.slice(0, k).some(function (z) { return z.estricto && z.ok === null; }); }); if (i < 0 || PL.pasado) return null;
    var antes = ED.horaSalida, mal = function (X) { return X.paradas.filter(function (e) { return e.ok === false; }).length; }, q = Math.floor(C.paradas[i].espera / 5) * 5, r = null, km0 = typeof PL_KMG === 'undefined' ? null : PL_KMG;
    for (; q >= 5 && !r; q -= 5) { ED.horaSalida = plHH_(C.salidaMin + q); var X = plCalc_(); if (mal(X) <= mal(C) && X.regresoMin <= Math.max(C.regresoMin, plMin_(PL.config.tope) || 960)) r = { i: i, sal: ED.horaSalida, quita: Math.round(C.paradas[i].espera - (X.paradas[i].espera || 0)) }; }
    ED.horaSalida = antes; if (km0 !== null) PL_KMG = km0; return r;
  }
  p43Dia_ = function () {
    var c = $('pl42'); if (!c || !PL || !ED || P42.vista !== 'dia') return;
    try { p399Capturar_(); } catch (e) { /* ruta nueva */ } p42Cab_(); p43Cargando_(false);
    var viejo = $('pl-cuerpo'); if (viejo && viejo.innerHTML) viejo.innerHTML = '';
    var entra = !$('p43-dia'), m = escr();
    if (entra) { c.innerHTML = '<div id="p43-dia"><div id="pn-tira"></div><div id="p43-d-top"></div><div id="p43-d-k"></div><div id="p43-d-linea"></div><div id="pn-dt"></div><div class="pn-dg"><section id="p43-d-lista" class="pn-tj" aria-label="La ruta"></section><section class="pn-tj p43-dm"><div id="p43-d-mapa" class="p43-mapa"></div></section><section id="p43-d-toca" class="pn-tj" aria-label="Clientes"></section></div><div id="p44-hist" class="pn-tj"></div><div id="p43-d-pie"></div></div>'; P43.dmap = null; }
    var C = plCalc_(), v = PL.vehiculos.filter(function (x) { return x.placa === ED.vehiculo; })[0] || { tope: 14 }, vt = v.tope || 14, np = ED.paradas.filter(function (p) { return p.clienteId !== 'P'; }).length, tope = plMin_(PL.config.tope), cap = f48Cap_(ED.vehiculo), nom = pila(ED.conductor);
    var root = $('p43-dia'); root.className = 'p399-trabajo ' + m + (P399.dia === 'mapa' ? ' mapa' : '') + ' t-' + N.tabDia + (entra ? ' entra' : '');
    var est = !ED.rutaId ? 'sin guardar' : ED.estadoPlan === 'borrador' ? 'borrador' : 'publicada';
    $('pl-sub').textContent = fechaLargaIni_(PL.fecha) + (PL.pasado ? ' · ya pasó' : ''); periodo(p42Dia_(PL.fecha)); var fe = $('pl-fecha'); if (fe) fe.value = PL.fecha;
    var antes = N.dp0; N.dp0 = PL.fecha;
    var otros = Object.keys(P399.pendientes).map(function (k) { return P399.pendientes[k].editor; }).filter(function (e) { return !(e.fecha === PL.fecha && (e.rutaId || '') === (ED.rutaId || '')); });
    var tabs = '<div class="pn-rt">' + PL.rutas.map(function (r) { return '<button type="button" aria-pressed="' + (r.rutaId === ED.rutaId) + '" onclick="plCambiarRuta_(\'' + att(r.rutaId) + '\')"><i style="background:' + colorR(PL, r) + '"></i>' + esc(r.vehiculo) + ' · ' + esc(pila(r.conductor)) + '<small>' + r.paradas.length + '</small></button>'; }).join('') + (ED.rutaId === '' && PL.rutas.length ? '<button type="button" aria-pressed="true">Ruta nueva</button>' : '') + (PL.rutas.length && !PL.pasado && ED.rutaId !== '' ? bot('mas', 'plNuevaRuta_()', I.mas + 'Otra ruta este día') : '') + '</div>';
    p43Poner_($('p43-d-top'), (PL.pasado ? '<p class="pn-pe g">' + I.reloj + '<span>Este día ya pasó. Lo que cambies queda solo como registro.</span></p><div id="p43-pvr"></div>' : '') + (otros.length ? '<p class="pn-pe">' + I.ojo + '<span><b>Cambios sin guardar</b> en ' + otros.map(function (e) { return bot('pn-lk', "PL_RSEL='" + att(e.rutaId || '') + "';p42AbrirDia_('" + e.fecha + "')", p42Dia_(e.fecha) + ' · ' + esc(e.vehiculo || 'ruta nueva')); }).join(', ') + '</span></p>' : '') + tabs, false);
    if (PL.pasado && ED.rutaId) p43Pvr_(ED.rutaId);
    var tarde = tope && np && C.regresoMin > tope;
    tira(); cifras(C); if (antes !== PL.fecha || N.lru !== ED.rutaId) { para(); N.lm = null; } N.lru = ED.rutaId; linea(C);
    p43Poner_($('pn-dt'), m === 'cel' ? seg('pn-tab', [['ruta', 'Ruta'], ['toca', 'Clientes'], ['mapa', 'Mapa']], N.tabDia, 'Planificar2.tab', 'Qué ver') : '', false);
    /* la ruta */
    var LJ = plLejanas_(C), lej = {}, av = ''; LJ.forEach(function (x) { lej[x.i] = x; });
    var aviso = function (cl, t) { return '<p class="pn-av ' + cl + '">' + I.ojo + '<span>' + t + '</span></p>'; };
    if (v.bloqueo) av += aviso('bad', '<b>' + esc(ED.vehiculo) + '</b> no puede salir: ' + esc(v.bloqueo) + '. Cambia el camión.');
    if (tarde) av += aviso('warn', 'Con este orden regresa a las <b>' + H(C.regresoMin) + '</b>, después de la hora tope (' + H(tope) + '). Pasa alguna parada a otro día.');
    LJ.slice(0, 2).forEach(function (x) { var cl = plC_(ED.paradas[x.i].clienteId); av += aviso('warn', '<b>' + esc(cl.nombre) + '</b> queda a ≈ ' + x.km + ' km de ' + (x.de === 'base' ? 'la base' : 'la parada anterior') + '. Puede que su punto esté mal. ' + bot('pn-lk', 'plUbicar_(' + Number(ED.paradas[x.i].clienteId) + ')', 'Corregir la ubicación')); });
    var ops = (PL.operadores || []).concat(ED.conductor && (PL.operadores || []).indexOf(ED.conductor) < 0 ? [ED.conductor] : []), otra = Object.keys(PL.rutas.reduce(function (a, r) { if (ops.indexOf(r.conductor) < 0) a[r.conductor] = 1; return a; }, {})); ops = ops.concat(otra);
    var cfg = '<div class="pn-cf"><label><span>Conductor</span><select onchange="ED.conductor=this.value;plProponerSalida_();plSucio_()">' + ops.map(function (o) { return '<option' + (o === ED.conductor ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></label><label' + (v.bloqueo ? ' class="mal"' : '') + '><span>Camión</span><select onchange="ED.vehiculo=this.value;plSucio_()">' + PL.vehiculos.map(function (x) { return '<option value="' + esc(x.placa) + '"' + (x.placa === ED.vehiculo ? ' selected' : '') + '>' + esc(x.placa) + (x.bloqueo ? ' · no puede salir' : '') + '</option>'; }).join('') + '</select></label><label><span>Salida</span><input type="time" value="' + esc(ED.horaSalida || PL.config.salida) + '" onchange="ED.horaSalida=this.value;plSucio_()"></label><label><span>Tipo</span><select onchange="plCambiarTipo_(this.value)"><option value="">Recolección</option>' + (PL.destinos || []).map(function (d) { return '<option value="' + esc(d.id) + '"' + (ED.tipo === 'planta' && ED.destinoId === d.id ? ' selected' : '') + '>Viaje a planta · ' + esc(d.nombre) + '</option>'; }).join('') + '</select></label></div>';
    var filas = ED.paradas.map(function (p, k) {
      var e = C.paradas[k], cl = plC_(p.clienteId), pl = p.clienteId === 'P', de = [], sale = N.ops.some(function (o) { return o.e === 'g' && o.rutaId === ED.rutaId && o.id === Number(p.clienteId); });
      if (pl) de.push('Entrega en planta');
      else {
        de.push(cl.hTipo ? (e.ok === false ? '<em class="bad">No llega a su horario: ' + rangoT(cl.hDesde, cl.hHasta) + '</em>' : (cl.hTipo === 'estricto' ? 'Solo ' : 'Prefiere ') + rangoT(cl.hDesde, cl.hHasta)) : 'Sin horario');
        de.push(e.sitio + ' min en el cliente' + (cl.minFijo ? ' (fijo)' : cl.minN >= 3 ? ' (real, ' + cl.minN + ' visitas)' : ''));
        if (e.espera > 1) de.push('<em class="warn">Espera ' + Math.round(e.espera) + ' min a que abra</em>');
        if (p.origen === 'recurrente') de.push('Recurrente'); if (/^arrastre/.test(p.origen)) de.push('Viene del ' + esc(nombreDia_(p.origen.split(':')[1]))); if (/^extra:/.test(p.origen)) de.push('Extra ' + esc(p.origen.slice(6)));
        if (lej[k]) de.push('<em class="bad">A ≈ ' + lej[k].km + ' km</em>'); if (!cl.lat) de.push('<em class="bad">Sin ubicación</em>');
      }
      return '<li class="pn-fp' + ((e.ok === false && e.estricto) || lej[k] ? ' mal' : '') + (sale ? ' g' : '') + (N.foco === k ? ' foco' : '') + '" data-i="' + k + '" data-cli="' + p.clienteId + '" draggable="true" ondragstart="p43Tomar_(event,' + k + ')" ondragover="p43Sobre_(event,this)" ondragleave="this.classList.remove(\'sob\')" ondrop="p43Soltar_(event,' + k + ')" ondragend="p43Fin_()" onmouseenter="Planificar2.resalta(' + k + ')" onmouseleave="Planificar2.resalta(-1)">' +
        '<span class="asa" aria-hidden="true">' + I.asa + '</span><button type="button" class="nu" onclick="Planificar2.enfoca(' + k + ')" onkeydown="Planificar2.tecla(event,' + k + ')" title="Alt + flechas cambia el orden" aria-label="Parada ' + (k + 1) + ' de ' + ED.paradas.length + ', ' + att(cl.nombre || 'Planta') + '. Alt y flechas para cambiar el orden">' + (sale ? '<i class="pn-gi"></i>' : pl ? 'P' : k + 1) + '</button>' +
        '<div class="tx"><b>' + esc(cl.nombre || 'Planta') + '</b><small>' + (pl ? '' : esc(titulo(cl.zona) || 'Sin zona') + (cl.frec ? ' · ' + esc(cl.frec.toLowerCase()) : '') + (Math.round(cl.kg) > 0 ? ' · ≈ ' + Math.round(cl.kg) + ' kg' : '')) + '</small><small>' + de.join(' · ') + '</small></div><div class="et"><small>' + (pl ? 'Llega' : 'Llega entre') + '</small><b>' + (pl ? H(e.llegada) : rango(e.llegada - e.rango, e.llegada + e.rango)) + '</b></div>' + bot('pn-ic', 'plMenu_(' + k + ')', I.puntos, ' aria-label="Más acciones de ' + att(cl.nombre || 'Planta') + '"') + '</li>';
    }).join('');
    var pub = ED.estadoPlan === 'publicada' && ED.rutaId;
    acomoda($('p43-d-lista'), function () { p43Poner_($('p43-d-lista'), '<header class="pn-ph"><h2>La ruta</h2><span class="pn-et ' + (pub ? 'pu">' + I.ok + 'Publicada · ' + esc(nom) : 'bo">' + (ED.rutaId ? 'Borrador' : 'Nueva, sin guardar')) + '</span>' + (ED.sucio ? '<span class="pn-et bo">Cambios sin guardar</span>' : '') + '<span class="pn-sp"></span>' + bot('pn-b chico', 'plOptimizar_()', I.orden + 'Optimizar', (ED.paradas.length < 2 ? ' disabled' : '') + ' title="El mejor orden, respetando los horarios"') + bot('pn-b chico', 'plCercania_()', I.pin + 'Por cercanía', ED.paradas.length < 2 ? ' disabled' : '') + '</header>' + cfg + av + (ED.tipo === 'planta' ? plAcopioHtml_() : '') +
      (ED.paradas.length ? '<ol class="p43-lista" ondragover="p43SobreLista_(event)" ondrop="p43SoltarLista_(event)">' + filas + '</ol><p class="pn-fin">' + I.casa + 'Regreso a la base ≈ ' + H(C.regresoMin) + '</p>' : '<div class="pn-vd gr" ondragover="p43SobreLista_(event)" ondrop="p43SoltarLista_(event)">Sin paradas todavía<small>Agrega clientes de la lista o arrástralos aquí</small></div>'), false); });
    var tc = $('p43-d-toca'), nt = poolDia().filter(function (x) { return ['programados', 'otros'].indexOf(x.g) < 0; }).length;
    if (!tc._p) { tc._p = 1; tc.innerHTML = '<div class="pn-ph"><h2>Clientes</h2><span></span></div><div class="pn-bu">' + I.lupa + '<input class="p42-bus" type="search" placeholder="Buscar cliente o zona" aria-label="Buscar cliente o zona" value="' + esc(P43.dq || '') + '" oninput="P43.dq=this.value;clearTimeout(P43.dqt);P43.dqt=setTimeout(p43FiltrarDia_,200)"></div><div id="pn-fis"></div><div id="p43-d-resultados" class="pn-res"></div>'; }
    tc.querySelector('.pn-ph span').textContent = nt ? nt + ' para este día' : ''; p43FiltrarDia_();
    var hi = (PL.registro && PL.registro[ED.rutaId]) || [], he = $('p44-hist'); he.style.display = hi.length ? '' : 'none';
    p43Poner_(he, hi.length ? '<h2>Historial de esta ruta</h2><ul>' + hi.slice().reverse().slice(0, 12).map(function (x) { return '<li><small>' + esc(x.en) + ' · ' + esc(x.por) + '</small> <b>' + esc(x.que.charAt(0).toUpperCase() + x.que.slice(1)) + (x.cliente ? ' ' + esc(x.cliente) : '') + '</b> ' + esc(x.detalle || '') + '</li>'; }).join('') + '</ul>' : '', false);
    var hay = ED.paradas.length, no = hay ? '' : ' disabled';
    p43Poner_($('p43-d-pie'), (ED.rutaId ? bot('pn-b av', "abrirAvisos('" + PL.fecha + "')", I.msj + '<span>Avisar a clientes</span>') : '') + (ED.rutaId ? bot('pn-b bad', 'plBorrar_()', 'Borrar ruta') : '') + '<span class="pn-sp"></span>' + (ED.sucio ? bot('pn-b', 'plDescartar_()', 'Descartar') : '') + (pub ? '' : bot('pn-b', "plGuardar_('borrador')", 'Guardar borrador', no)) + (pub ? bot('pn-b pri', "plGuardar_('publicada')", 'Actualizar la ruta de ' + esc(nom), ED.sucio ? '' : ' disabled') : bot('pn-b pri', "plGuardar_('publicada')", 'Publicar a ' + esc(nom), no)), false);
    var an = $('pn-avn'), nn = ED.rutaId && typeof avzPend_ === 'function' ? avzPend_() : null; if (an) { an.textContent = nn ? nn : ''; } if ($('pn-avi')) $('pn-avi').disabled = !ED.rutaId;
    p43MapaDia_(C); pastillas(); if (antes && antes !== PL.fecha && !entra) llega(PL.fecha > antes ? 1 : -1); else vuelve();
  };
  p43MapaDia_ = function (C) {
    if (!window.L) return;
    var el = $('p43-d-mapa'); if (!el || el.offsetWidth < 40) return;
    if (P43.dmap && P43.dmap.getContainer() !== el) { try { P43.dmap.stop(); P43.dmap.remove(); } catch (e) { /* ya no estaba */ } P43.dmap = null; }
    var nuevo = !P43.dmap; if (nuevo) { P43.dmap = mapaPn('p43-d-mapa'); P43.dcapa = null; }
    var m = P43.dmap, capa = P43.dcapa = otraCapa(P43.dmap, P43.dcapa), cf = PL.config, base = cf.baseLat && cf.baseLng ? [cf.baseLat, cf.baseLng] : null, B = [], pts = [], col = colorR(PL, ED), clave = PL.fecha + ED.rutaId + ED.paradas.length + el.offsetWidth, otra = nuevo || P43.dclave !== clave; N.dp = []; m.invalidateSize({ pan: false });
    if (base) { B.push(base); marcador(base, '<div class="pn-pm ba">' + I.casa + '</div>', 0, cf.baseNombre || 'Base').addTo(capa); }
    ED.paradas.forEach(function (p, k) { var c = plC_(p.clienteId), e = C.paradas[k]; if (!c.lat) return; var ll = [c.lat, c.lng]; B.push(ll); pts.push(ll); N.dp[k] = marcador(ll, '<div class="pn-pm gr lle' + (e.ok === false ? ' mal' : '') + (otra ? ' cae' : '') + '" style="--c:' + col + ';--n:' + k + '">' + (p.clienteId === 'P' ? 'P' : k + 1) + '<em>' + H(e.llegada) + '</em></div>', 500, c.nombre).addTo(capa).on('click', function () { enfoca(k); }); });
    var tz = plTrazoVigente_(), g = null; try { if (tz && tz.legs) g = tz.legs.map(function (x) { return m36Dec_(x); }).reduce(function (a, b) { return a.concat(b); }, []); } catch (e) { g = null; }
    if (otra) { P43.dclave = clave; if (B.length > 1) encuadra(m, B, 40); else m.setView(B[0] || [8.99, -79.52], 12); }
    trazar(m, capa, base, [{ id: ED.rutaId, pts: pts, geo: g, c: col }], { g: 5.6, sep: 0, anima: otra, caja: B.length > 1 ? L.latLngBounds(B) : null, aj: otra ? function (b) { encuadra(m, b, 40); } : null });
  };
  function resalta(k) { [].forEach.call(document.querySelectorAll('#p43-dia .pn-fp,#p43-dia .pn-gl .cl'), function (x) { x.classList.toggle('hov', Number(x.dataset.i || x.dataset.k) === k); }); (N.dp || []).forEach(function (p, i) { if (p && p._icon) p._icon.classList.toggle('late', i === k); }); }
  function enfoca(k) {
    N.foco = N.foco === k ? -1 : k; [].forEach.call(document.querySelectorAll('#p43-dia .pn-fp,#p43-dia .pn-gl .cl'), function (x) { x.classList.toggle('foco', Number(x.dataset.i || x.dataset.k) === N.foco); });
    if (N.foco < 0) return; if (escr() === 'cel' && N.tabDia === 'toca') tab('ruta');
    var f = document.querySelector('#p43-dia .pn-fp[data-i="' + k + '"]'); if (f && f.offsetWidth) f.scrollIntoView({ block: 'center', behavior: suave() });
    if (P43.dmap && N.dp && N.dp[k]) P43.dmap.panTo(N.dp[k].getLatLng());
  }
  function suave() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
  function tab(t) { N.tabDia = t; pastilla($('pn-tab'), t); var r = $('p43-dia'); r.className = r.className.replace(/ t-\w+/, ' t-' + t); if (t === 'mapa') p43MapaDia_(plCalc_()); }
  /* el menú de una parada: las mismas acciones, con íconos de línea */
  plMenu_ = function (i) {
    var p = ED.paradas[i], c = plC_(p.clienteId), tel = String(c.tel || '').replace(/[^0-9]/g, ''), auto = p.origen === 'recurrente' || /^arrastre/.test(p.origen || ''), pl = p.clienteId === 'P'; if (tel.length === 8) tel = '507' + tel;
    var o = function (ic, t, sub, fn, x) { return bot('pn-mn', fn, ic + '<span><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>', x); };
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>' + esc(c.nombre || 'Planta') + '</h2><p>' + esc(titulo(c.zona)) + (c.recTxt ? ' · ' + esc(c.recTxt) : '') + '</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><div class="pn-mnu">' +
      (pl ? '' : o(I.cal, 'Mover a otro día', plProximos_(3).map(nombreDia_).join(' · '), 'plMenuMover_(' + i + ')')) + o(I.sube, 'Subir', '', 'cerrarHojaIni_();plMoverA_(' + i + ',' + Math.max(0, i - 1) + ')', i ? '' : ' disabled') + o(I.baja, 'Bajar', '', 'cerrarHojaIni_();plMoverA_(' + i + ',' + Math.min(ED.paradas.length - 1, i + 1) + ')', i < ED.paradas.length - 1 ? '' : ' disabled') +
      (pl ? '' : o(I.reloj, 'Tiempo de parada', c.min ? c.min + ' min' + (c.minFijo ? ', fijado a mano' : ', según su historial') : 'Sin historial: ' + PL.config.minSitio + ' min', 'plTiempo_(' + p.clienteId + ')') + o(I.reloj, 'Horario de atención', c.hTipo ? rangoT(c.hDesde, c.hHasta) : 'Sin horario', 'cerrarHojaIni_();abrirHorario(' + p.clienteId + ')') + (c.rec ? o(I.pausa, 'Pausar su recurrencia', 'Por vacaciones o cierre temporal', 'plPausar_(' + p.clienteId + ',' + i + ')') : '') + o(I.rec, c.rec ? 'Editar su recurrencia' : 'Hacer recurrente', '', 'plRecEditor_([' + p.clienteId + '])') + o(I.persona, 'Ver ficha del cliente', '', 'cerrarHojaIni_();plFicha_(' + p.clienteId + ')') + (tel ? '<a class="pn-mn" href="tel:' + tel + '">' + I.tel + '<span><b>Llamar</b></span></a><a class="pn-mn" target="_blank" rel="noopener" href="https://wa.me/' + tel + '">' + I.msj + '<span><b>WhatsApp</b></span></a>' : '')) +
      o(I.x, auto ? 'Quitar solo esta vez' : 'Quitar de esta ruta', auto && p.origen === 'recurrente' ? 'Su recurrencia sigue' : '', 'plQuitar_(' + i + ')').replace('pn-mn', 'pn-mn bad') + '</div></div>'); document.querySelector('.ini-velo').classList.add('pn-velo');
  };
  plMenuMover_ = function (i) {
    var p = ED.paradas[i], c = plC_(p.clienteId);
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>Mover a otro día</h2><p>' + esc(c.nombre) + ' sale de esta ruta al confirmar</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><div class="pn-mnu">' + plProximos_(5).map(function (d) { var z = (PL.semana.filter(function (s) { return s.fecha === d; })[0] || {}).paradas || 0; return bot('pn-mn', 'plMover_(' + i + ",'" + d + "')", I.cal + '<span><b>' + esc(fechaLargaIni_(d)) + '</b><small>' + (z ? n(z, 'parada', 'paradas') + ' ese día' : 'Sin ruta todavía') + '</small></span>'); }).join('') + '<label class="pn-ofe">Otra fecha<input type="date" id="pl-mv-f" min="' + hoyISO() + '" onchange="if(this.value)plMover_(' + i + ',this.value)"></label></div></div>'); document.querySelector('.ini-velo').classList.add('pn-velo');
  };

  /* ════════ EL DÍA: la tira de días ════════
     Una sola tira de varias semanas: se arrastra, se desliza y el marco viaja hasta el día elegido. */
  function sinMov() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function mas(f, d) { var x = new Date(f + 'T12:00:00'); x.setDate(x.getDate() + d); return plIso_(x); }
  function lunes(f) { return mas(f, -((new Date(f + 'T12:00:00').getDay() + 6) % 7)); }
  function entre(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function diaInfo(d) {
    var de = function (r) { return { v: r.vehiculo, c: pila(r.conductor), k: (r.paradas || r.ids || []).length, pub: r.estadoPlan !== 'borrador', kg: r.kg }; }, viva = P42.d && P42.d.lunes === lunes(d);
    var x = (viva ? P42.d.dias : N.ultS && N.ultS.lunes === lunes(d) ? N.ultS.dias : []).filter(function (y) { return y.fecha === d; })[0], m = (N.mesD || {})[d], z = (PL.semana || []).filter(function (y) { return y.fecha === d; })[0];
    var tipo = (x || m || {}).tipo, fer = (x || m || {}).feriado, R;
    if (d === PL.fecha) { R = PL.rutas.map(function (r) { return r.rutaId === ED.rutaId ? { v: ED.vehiculo, c: pila(ED.conductor), k: ED.paradas.length, pub: ED.estadoPlan !== 'borrador' } : de(r); }); if (!ED.rutaId && ED.paradas.length) R.push({ v: ED.vehiculo, c: pila(ED.conductor), k: ED.paradas.length, pub: false }); }
    else R = z ? null : (x || m || { rutas: null }).rutas;
    if (R && d !== PL.fecha) R = R.map(de);
    if (!R && z) { R = ((x || m || {}).rutas || []).map(de); if (R.reduce(function (a, r) { return a + r.k; }, 0) !== z.paradas) R = z.paradas ? [{ v: '', c: '', k: z.paradas, pub: !z.borrador }] : []; }
    R = (R || []).filter(function (r) { return r.k; });
    return { R: R, k: R.reduce(function (a, r) { return a + r.k; }, 0), tipo: tipo || 'normal', fer: fer, sabe: !!(x || m || z) || d === PL.fecha };
  }
  function semNombre(l) { var k = entre(lunes(PL.hoy || hoyISO()), l) / 7, a = new Date(l + 'T12:00:00'), b = new Date(mas(l, 5) + 'T12:00:00'), me = function (x) { return x.toLocaleDateString('es', { month: 'short' }).replace('.', ''); }; return { '-1': 'Semana pasada', 0: 'Esta semana', 1: 'Próxima semana' }[k] || a.getDate() + (a.getMonth() === b.getMonth() ? '' : ' ' + me(a)) + ' – ' + b.getDate() + ' ' + me(b); }
  function tira() {
    var c = $('pn-tira'); if (!c) return; var T = N.tr || (N.tr = {}), l = lunes(PL.fecha), nace = !c.firstChild, lim = function (f, i) { var r = N.rango; return !r ? f : i ? (f > r[1] ? lunes(r[1]) : f) : f < r[0] ? lunes(r[0]) : f; };
    if (nace) {
      c.innerHTML = bot('pn-ic', 'Planificar2.desliza(-1)', I.izq, ' aria-label="Semanas anteriores"') + '<div class="rl" role="group" aria-label="Días. Arrastra o usa las flechas para moverte"><div class="pi"><i class="marco"></i></div></div>' + bot('pn-ic', 'Planificar2.desliza(1)', I.der, ' aria-label="Semanas siguientes"') + bot('pn-b chico hy', 'Planificar2.hoy()', I.cal + 'Hoy') + '<div class="pv" aria-hidden="true"></div>';
      T.a = T.b = ''; tiraEventos(c);
    }
    var rl = c.querySelector('.rl'), pi = c.querySelector('.pi'), pre = 0;
    if (!T.a || l < mas(T.a, -56) || l > mas(T.b, 56)) { T.a = lim(mas(l, -21), 0); T.b = lim(mas(l, 35), 1); [].forEach.call(pi.querySelectorAll('section'), function (s) { s.remove(); }); T.salta = 1; }
    while (l < mas(T.a, 14) && lim(mas(T.a, -7), 0) < T.a) T.a = mas(T.a, -7);
    while (l > mas(T.b, -14) && lim(mas(T.b, 7), 1) > T.b) T.b = mas(T.b, 7);
    var w = c.offsetWidth - (escr() === 'cel' ? 0 : 170); T.w = escr() === 'cel' ? Math.round((w - 14) / 5.6) : Math.max(66, Math.min(164, Math.floor((w - 26) / 7.3))); c.style.setProperty('--w', T.w + 'px'); c.classList.toggle('est', T.w < 124);
    for (var s = T.a, ant = null; s <= T.b; s = mas(s, 7)) {
      var e = pi.querySelector('[data-l="' + s + '"]');
      if (!e) { e = document.createElement('section'); e.dataset.l = s; e.innerHTML = '<h4><span></span></h4><div></div>'; var r1 = pi.querySelector('section'); if (r1 && s < r1.dataset.l) pre++; pi.insertBefore(e, ant ? ant.nextSibling : r1); }
      ant = e; e.querySelector('h4 span').textContent = semNombre(s); e.classList.toggle('act', s === l);
      for (var i = 0; i < 6; i++) diaPinta(e.lastChild, mas(s, i), i);
    }
    if (pre && !T.salta) rl.scrollLeft += pre * (pi.querySelector('section').offsetWidth + 10);
    marco(PL.fecha, nace || T.salta); T.salta = 0; pideMeses();
  }
  function diaPinta(caja, d, i) {
    var b = caja.children[i], hoy = PL.hoy || hoyISO(), x = diaInfo(d), f = new Date(d + 'T12:00:00'), bo = d >= hoy && x.R.some(function (r) { return !r.pub; });
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.f = d; caja.appendChild(b); }
    var tx = x.fer ? 'Feriado' : x.k ? '<strong>' + x.k + '</strong><s>' + (x.k === 1 ? ' parada' : ' paradas') + '</s>' : x.tipo !== 'normal' ? P42_TIPO[x.tipo] : x.sabe ? 'Sin ruta' : '';
    var h = '<span class="fe"><small>' + p42Dia_(d).split(' ')[0] + '</small><b>' + f.getDate() + '</b></span><span class="de">' + (d === hoy ? '<em>Hoy</em>' : '') + '<small>' + tx + '</small><span class="ba" style="width:' + Math.min(100, x.k / 14 * 100) + '%">' + x.R.map(function (r) { return '<i class="' + (r.pub ? 'pu' : 'bo') + '" style="flex:' + r.k + '"></i>'; }).join('') + '</span></span>';
    if (b._h !== h) { var cambia = b._h && b._k !== x.k; b._h = h; b._k = x.k; b.innerHTML = h; if (cambia && !sinMov()) b.animate([{ transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    b.className = 't-' + (x.fer ? 'feriado' : x.tipo) + (d < hoy ? ' pas' : '') + (d === hoy ? ' hoy' : ''); b.tabIndex = d === PL.fecha ? 0 : -1;
    b.setAttribute('aria-label', fechaLargaIni_(d) + (d === hoy ? ', hoy' : '') + ', ' + (x.fer ? 'feriado' : x.k ? n(x.k, 'parada', 'paradas') + (bo ? ', con borrador' : ', publicada') : 'sin ruta'));
  }
  /* el marco viaja al día elegido y la tira lo deja al centro */
  function marco(f, ya) {
    var c = $('pn-tira'), b = c && c.querySelector('[data-f="' + f + '"]'), m = c && c.querySelector('.marco'); if (!b) return; var rl = c.querySelector('.rl'), s = b.parentNode.parentNode, x = b.offsetLeft;
    [].forEach.call(c.querySelectorAll('[aria-current]'), function (o) { if (o !== b) o.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'date');
    if (ya) m.style.transition = 'none'; m.style.width = b.offsetWidth + 'px'; m.style.transform = 'translateX(' + x + 'px)'; if (ya) { void m.offsetWidth; m.style.transition = ''; }
    var a = s.offsetLeft - (rl.clientWidth - s.offsetWidth) / 2, z = x - (rl.clientWidth - b.offsetWidth) / 2, ir = s.offsetWidth <= rl.clientWidth ? a : z;
    if (N.tr.f !== f || ya) rl.scrollTo({ left: ir, behavior: ya ? 'instant' : suave() }); N.tr.f = f;
    c.classList.toggle('lejos', f !== (PL.hoy || hoyISO()));
  }
  function tiraEventos(c) {
    var rl = c.querySelector('.rl'), g = null, pv = c.querySelector('.pv'), tp = 0, fuera = function () { clearTimeout(tp); pv.classList.remove('ver'); };
    var frena = function () { cancelAnimationFrame(N.tr.raf); };
    rl.addEventListener('pointerdown', function (e) { frena(); fuera(); if (e.pointerType === 'mouse' && !e.button) g = { x: e.clientX, s: rl.scrollLeft, v: 0, u: e.clientX, t: e.timeStamp }; });
    window.addEventListener('pointermove', function (e) {
      if (!g || !rl.isConnected) return; if (!g.m && Math.abs(e.clientX - g.x) < 6) return; g.m = 1; rl.classList.add('arras'); rl.scrollLeft = g.s - (e.clientX - g.x);
      var dt = e.timeStamp - g.t; if (dt > 0) { g.v = g.v * .6 + (g.u - e.clientX) / dt * .4; g.u = e.clientX; g.t = e.timeStamp; }
    });
    window.addEventListener('pointerup', function (e) {
      if (!g) return; var q = g; g = null; if (!q.m) return; N.tr.fin = Date.now(); rl.classList.remove('arras'); var v = e.timeStamp - q.t > 80 || sinMov() ? 0 : q.v * 16;
      (function sigue() { if (Math.abs(v) < .4 || !rl.isConnected) return; rl.scrollLeft += v; v *= .94; N.tr.raf = requestAnimationFrame(sigue); })();
    });
    rl.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b || Date.now() - (N.tr.fin || 0) < 80) return; fuera(); p43IrDia_(b.dataset.f); });
    rl.addEventListener('keydown', function (e) {
      var b = e.target.closest('[data-f]'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!b || !d) return; e.preventDefault(); var f = mas(b.dataset.f, d); if (new Date(f + 'T12:00:00').getDay() === 0) f = mas(f, d > 0 ? 1 : -1);
      var o = rl.querySelector('[data-f="' + f + '"]'); if (o) { o.focus({ preventScroll: true }); o.scrollIntoView({ inline: 'center', block: 'nearest', behavior: suave() }); }
    });
    /* soltar aquí una parada de la lista la pasa a ese día; cerca del borde, la tira avanza sola */
    rl.addEventListener('dragover', function (e) { var b = e.target.closest('[data-f]'), r = rl.getBoundingClientRect(); if (P43.drag && P43.drag.t === 'st') { if (e.clientX < r.left + 50) rl.scrollLeft -= 9; if (e.clientX > r.right - 50) rl.scrollLeft += 9; } [].forEach.call(rl.querySelectorAll('.sob'), function (o) { if (o !== b) o.classList.remove('sob'); }); if (b) p43SobreDia_(e, b); });
    rl.addEventListener('dragleave', function (e) { var b = e.target.closest('[data-f]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('sob'); });
    rl.addEventListener('drop', function (e) { var b = e.target.closest('[data-f]'); if (b) p43SoltarDia_(e, b.dataset.f); });
    rl.addEventListener('scroll', function () { fuera(); clearTimeout(N.tr.ts); N.tr.ts = setTimeout(function () { if (!rl.isConnected || !PL) return; var T = N.tr, r = N.rango, L = T.w * 6; if (rl.scrollLeft < L && !(r && mas(T.a, -7) < lunes(r[0]))) { T.a = mas(T.a, -28); if (r && T.a < r[0]) T.a = lunes(r[0]); T.f = PL.fecha; tira(); } else if (rl.scrollWidth - rl.clientWidth - rl.scrollLeft < L && !(r && mas(T.b, 7) > r[1])) { T.b = mas(T.b, 28); if (r && T.b > r[1]) T.b = lunes(r[1]); T.f = PL.fecha; tira(); } else pideMeses(); }, 160); }, { passive: true });
    /* al pasar el ratón: qué hay ese día, sin abrirlo */
    rl.addEventListener('pointerover', function (e) {
      var b = e.target.closest('[data-f]'); if (e.pointerType !== 'mouse' || !b || g) return; clearTimeout(tp);
      tp = setTimeout(function () {
        if (!PL || !b.isConnected) return; var x = diaInfo(b.dataset.f), r = b.getBoundingClientRect(), o = c.getBoundingClientRect(); if (b.dataset.f === PL.fecha || !x.sabe) { fuera(); return; }
        pv.innerHTML = '<b>' + esc(fechaLargaIni_(b.dataset.f)) + '</b>' + (x.fer ? '<p>Feriado: ' + esc(x.fer) + '</p>' : '') + (x.R.length ? x.R.map(function (q) { return '<p><i class="' + (q.pub ? 'pu' : 'bo') + '"></i><span>' + (q.v ? esc(q.v) + ' · ' + esc(q.c) : 'Rutas') + '</span><strong>' + n(q.k, 'parada', 'paradas') + '</strong></p>'; }).join('') : x.fer ? '' : '<p>' + (x.tipo !== 'normal' ? P42_TIPO[x.tipo] + ', sin ruta' : 'Sin ruta todavía') + '</p>');
        pv.style.left = Math.max(4, Math.min(o.width - 254, r.left - o.left + r.width / 2 - 125)) + 'px'; pv.classList.add('ver');
      }, pv.classList.contains('ver') ? 60 : 320);
    });
    rl.addEventListener('pointerleave', fuera);
    var d = $('p43-dia'); d.addEventListener('dragstart', function (e) { if (e.target.closest('.pn-fp')) setTimeout(function () { d.classList.add('lleva'); }, 0); }); ['dragend', 'drop'].forEach(function (k) { d.addEventListener(k, function () { d.classList.remove('lleva'); }); });
  }
  /* lo que hay en otras semanas sale del mes, que ya existe en el servidor: un mes por llamada y sin repetir en 5 minutos */
  function pideMeses() {
    clearTimeout(N.tr.tm); N.tr.tm = setTimeout(function () {
      var c = $('pn-tira'), rl = c && c.querySelector('.rl'); if (!rl || !PL) return; var ini = Math.max(0, Math.floor(rl.scrollLeft / (T6() / 7))), q = {}, P = N.mesP || (N.mesP = {});
      function T6() { return (N.tr.w * 6 + 30) || 1; }
      [mas(N.tr.a, ini), mas(N.tr.a, ini + 8)].forEach(function (f) { q[f.slice(0, 7)] = 1; });
      Object.keys(q).forEach(function (m) {
        if (Date.now() - (P[m] || 0) < 3e5) return; P[m] = Date.now();
        google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok) return; N.mesD = N.mesD || {}; r.dias.forEach(function (d) { if (d.fecha.slice(0, 7) === m || !N.mesD[d.fecha]) N.mesD[d.fecha] = d; }); if ($('pn-tira') && P42.vista === 'dia' && PL) tira(); }).withFailureHandler(function () { P[m] = 0; }).api_planMes(PIN, m);
      });
    }, 350);
  }
  /* cambiar de día: el marco sale ya, el contenido se va para un lado y el nuevo entra por el otro */
  function partes() { return [].filter.call($('p43-dia').children, function (e) { return e.id !== 'pn-tira' && e.id !== 'p43-d-pie' && e.offsetHeight; }); }
  function sale(dir) { vuelve(); if (sinMov()) return; N.sale = partes().map(function (e) { return e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + -36 * dir + 'px)', opacity: .25 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }); }); }
  function vuelve() { (N.sale || []).forEach(function (a) { a.cancel(); }); N.sale = null; }
  function llega(dir) { vuelve(); if (sinMov()) return; partes().forEach(function (e, i) { e.animate([{ transform: 'translateX(' + 64 * dir + 'px)', opacity: .12 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: i * 30, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }); }
  p43IrDia_ = function (f) {
    if (!PL || (f === PL.fecha && !PL_VUELO)) return; if (ED && ED.sucio) { plCargar_(f); return; }
    var de = PL.fecha, dir = f > (N.tr.f || de) ? 1 : -1; PL_VUELO = false; marco(f); if (!N.sale) sale(dir); p43Cargando_(true); plCargar_(f); clearInterval(N.tr.vi);
    N.tr.vi = setInterval(function () { if (PL_VUELO) return; clearInterval(N.tr.vi); if (PL && PL.fecha === de && f !== de) { var q = $('pl-cuerpo'), t = q ? q.textContent.replace(/Reintentar\s*$/, '').trim() : ''; if (q) q.innerHTML = ''; PL_F = de; p43Cargando_(false); vuelve(); marco(de); toast(t || 'Sin conexión: sigues en el ' + p42Dia_(de) + '.'); } }, 120);
  };

  /* ════════ EL DÍA: la línea ════════
     Se recorre con el ratón o el dedo, la salida se arrastra y las paradas se cambian de lugar ahí mismo. */
  function gX(m) { var r = N.lr; return ((m - r[0]) / (r[1] - r[0]) * 100) + '%'; }
  function kgDe(p) { return Number(plC_(p.clienteId).kg) || 0; }
  function curva(C, L) { /* kilos a bordo a lo largo del día */
    var P = [[C.salidaMin, 0]], a = 0; C.paradas.forEach(function (e, k) { P.push([e.llegada, a]); a = L[k].clienteId === 'P' ? 0 : a + kgDe(L[k]); P.push([e.llegada + e.sitio, a]); }); P.push([C.regresoMin, a]); return P;
  }
  function linea(C, orden) {
    var caja = $('p43-d-linea'), L = orden || ED.paradas, np = L.length; if (!caja) return; N.lc = C; N.lo = L;
    if (!np) { caja.innerHTML = ''; para(); return; }
    if (!caja.firstChild) { caja.innerHTML = '<section class="pn-tj pn-li"><header><h2>La línea del día</h2><p id="pn-lec" aria-live="off"></p><span id="pn-fxs"></span>' + bot('pn-b chico', 'Planificar2.recorre()', '', ' id="pn-rec"') + '</header><div class="pn-gl"><div class="hs"></div><i class="ven"><em></em></i><div class="car"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path class="a"/><path class="l"/></svg><i class="cap"></i><span class="ck"></span><span class="kf"></span></div><i class="pis"></i><i class="av"></i><div class="ps"></div><i class="mv vu"></i><b class="tope"><span></span></b><b class="aho"><span>Ahora</span></b><i class="fin">' + I.casa + '</i><button type="button" class="sal" role="slider" aria-label="Hora de salida. Flechas para cambiarla de 5 en 5 minutos">' + I.casa + '</button><div class="cur"><span></span></div></div></section>'; lineaEventos(caja.querySelector('.pn-gl')); N.cv = null; }
    var g = caja.querySelector('.pn-gl'), q = function (s) { return g.querySelector(s); }, tope = plMin_(PL.config.tope), cel = escr() === 'cel';
    if (!N.lrf) { var a = Math.floor((C.salidaMin - (cel ? 25 : 14)) / 15) * 15, b = Math.ceil((Math.max(tope || 0, C.regresoMin) + 16) / 15) * 15; N.lr = [a, b]; }
    var t0 = N.lr[0], t1 = N.lr[1], W = t1 - t0, an = g.offsetWidth || 900, pc = function (m) { return Math.max(0, m / W * 100) + '%'; };
    /* horas */
    var hs = ''; for (var h = Math.ceil(t0 / 60); h * 60 <= t1; h++) hs += '<i style="left:' + gX(h * 60) + '"><span>' + ((h % 12) || 12) + (h === 12 || h * 60 - t0 < 60 ? (cel ? '' : '<small>' + (h % 24 < 12 ? ' a. m.' : ' p. m.') + '</small>') : '') + '</span></i>'; p43Poner_(q('.hs'), hs, false);
    /* paradas, cada una con su tramo, su espera y su nombre */
    var ps = q('.ps'), ya = {}, cen = C.paradas.map(function (e) { return (e.llegada + e.sitio / 2 - t0) / W * an; });
    C.paradas.forEach(function (e, k) {
      var p = L[k], id = String(p.clienteId), c = plC_(p.clienteId), pl = id === 'P', x = ps.querySelector('[data-id="' + id + '"]'), nom = pl ? 'Planta' : c.nombre || ''; ya[id] = 1;
      if (!x) { x = document.createElement('div'); x.className = 'pp'; x.dataset.id = id; x.innerHTML = '<i class="mv"></i><i class="es"></i><span class="nb"><b></b><small></small></span><button type="button" class="cl"></button>'; x.style.setProperty('--n', k); ps.appendChild(x); }
      var mv = x.children[0], es = x.children[1], nb = x.children[2], b = x.children[3], hu = Math.min(cen[k] - (k ? cen[k - 1] : 14), (k < np - 1 ? cen[k + 1] : an) - cen[k], cen[k] * 2 - 20);
      mv.style.left = gX(e.llegada - e.espera - e.tray); mv.style.width = pc(e.tray); es.style.left = gX(e.llegada - e.espera); es.style.width = pc(e.espera); es.hidden = e.espera <= 1;
      if (!(N.arr && N.arr.id === id)) b.style.left = gX(e.llegada); b.style.width = pc(e.sitio); nb.style.left = gX(e.llegada + e.sitio / 2); nb.style.maxWidth = Math.max(0, hu - 6) + 'px'; nb.classList.toggle('no', hu < 50);
      nb.firstChild.textContent = pl ? nom : p42Corto_(nom); nb.lastChild.textContent = h12(e.llegada); nb.classList.toggle('mal', e.ok === false);
      b.textContent = pl ? 'P' : k + 1; b.dataset.k = k; b.classList.toggle('mal', e.ok === false); b.classList.toggle('foco', N.foco === k); b.setAttribute('aria-label', 'Parada ' + (k + 1) + ': ' + nom + ', llega ' + H(e.llegada) + '. Arrastra, o Alt y flechas, para cambiar el orden');
    });
    [].slice.call(ps.children).forEach(function (x) { if (!ya[x.dataset.id]) x.remove(); });
    var vu = q('.vu'); vu.style.left = gX(C.regresoMin - C.vuelta); vu.style.width = pc(C.vuelta); q('.fin').style.left = gX(C.regresoMin); q('.pis').style.left = gX(C.salidaMin); q('.pis').style.width = pc(C.regresoMin - C.salidaMin);
    var sa = q('.sal'); sa.style.left = gX(C.salidaMin); sa.disabled = !!PL.pasado; sa.setAttribute('aria-valuenow', C.salidaMin); sa.setAttribute('aria-valuemin', 240); sa.setAttribute('aria-valuemax', 1080); sa.setAttribute('aria-valuetext', H(C.salidaMin));
    var to = q('.tope'); to.hidden = !tope; if (tope) { to.style.left = gX(tope); to.classList.toggle('mal', C.regresoMin > tope); to.firstChild.textContent = 'Tope ' + H(tope); }
    var ah = new Date(), am = ah.getHours() * 60 + ah.getMinutes(), ho = q('.aho'); ho.hidden = !(PL.fecha === (PL.hoy || hoyISO()) && am > t0 + 10 && am < t1 - 10); if (!ho.hidden) ho.style.left = gX(am);
    /* carga a bordo */
    var cap = f48Cap_(ED.vehiculo), ca = q('.car'), max = Math.max(cap || 0, C.kg, 1) * 1.12; ca.hidden = ED.tipo === 'planta' || !C.kg; g.classList.toggle('sc', ca.hidden);
    if (!ca.hidden) {
      q('.cap').hidden = !cap; q('.cap').style.bottom = (cap || 0) / max * 100 + '%'; ca.classList.toggle('mal', !!cap && C.kg > cap); q('.ck').textContent = cap ? 'Capacidad del camión, ' + miles(cap) + ' kg' : 'Carga a bordo'; q('.ck').style.bottom = cap ? cap / max * 100 + '%' : ''; var kf = q('.kf'); kf.textContent = miles(C.kg) + ' kg'; kf.style.left = gX(C.regresoMin); kf.style.bottom = C.kg / max * 100 + '%';
      onda(ca, curva(C, L).map(function (p) { return [(p[0] - t0) / W * 1000, 100 - p[1] / max * 100]; }));
    }
    var fx = orden || N.arr || N.lrf ? null : sinEspera(C); if (!N.lrf && !N.arr) p43Poner_($('pn-fxs'), fx ? bot('pn-b chico', "Planificar2.salir('" + fx.sal + "')", I.reloj + 'Salir a las ' + HT(fx.sal) + ' quita ' + fx.quita + ' min de espera') : '', false);
    if (!N.play) p43Poner_($('pn-rec'), I.play + '<span>Recorrer el día</span>', false); if (N.lm === undefined || N.lm === null) lectura(null);
  }
  function onda(ca, P) {
    var d = function (Q) { return 'M' + Q.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }, pon = function (Q) { var l = d(Q); ca.querySelector('.l').setAttribute('d', l); ca.querySelector('.a').setAttribute('d', l + 'L' + Q[Q.length - 1][0].toFixed(1) + ' 100L' + Q[0][0].toFixed(1) + ' 100Z'); };
    var de = N.cv, t = performance.now(); cancelAnimationFrame(N.cr); if (!de || de.length !== P.length) de = P.map(function (p) { return [p[0], 100]; }); if (sinMov()) { N.cv = P; pon(P); return; }
    (function paso(z) { var u = Math.min(1, Math.max(0, (z - t) / 460)), e = 1 - Math.pow(1 - u, 3); N.cv = P.map(function (p, i) { return [de[i][0] + (p[0] - de[i][0]) * e, de[i][1] + (p[1] - de[i][1]) * e]; }); pon(N.cv); if (u < 1) N.cr = requestAnimationFrame(paso); })(t);
  }
  /* qué pasa a una hora: dónde va el camión, con quién está y cuánto lleva */
  function momento(m) {
    var C = N.lc, L = N.lo, kg = 0, h = 0, r = { k: -1, tx: '', kg: 0, h: 0, de: -1, a: -1, u: 0 }, no = function (k) { return L[k].clienteId === 'P' ? 'la planta' : esc(plC_(L[k].clienteId).nombre || ''); };
    if (m <= C.salidaMin) { r.tx = 'En la base. Sale a las <b>' + H(C.salidaMin) + '</b>'; return r; }
    for (var k = 0; k < C.paradas.length; k++) {
      var e = C.paradas[k], s = e.llegada - e.espera, w = kgDe(L[k]), P = L[k].clienteId === 'P';
      if (m < s) { r.tx = 'Manejando hacia <b>' + no(k) + '</b>, llega ' + H(s); r.kg = kg; r.h = h; r.de = k - 1; r.a = k; r.u = 1 - (s - m) / (e.tray || 1); return r; }
      if (m < e.llegada) { r.tx = '<em class="warn">Esperando</em> a que abra <b>' + no(k) + '</b> a las ' + H(e.llegada); r.kg = kg; r.h = h; r.k = r.de = r.a = k; return r; }
      if (m <= e.llegada + e.sitio) { r.tx = 'Con <b>' + no(k) + '</b> hasta las ' + H(e.llegada + e.sitio); r.kg = P ? 0 : kg + w * (m - e.llegada) / (e.sitio || 1); r.h = h; r.k = r.de = r.a = k; return r; }
      kg = P ? 0 : kg + w; h++;
    }
    r.kg = kg; r.h = h; r.de = k - 1; r.a = -1; r.u = C.vuelta ? 1 - (C.regresoMin - m) / C.vuelta : 1; r.tx = m < C.regresoMin ? 'De vuelta a la base, llega ' + H(C.regresoMin) : 'En la base desde las <b>' + H(C.regresoMin) + '</b>'; if (r.u > 1) r.u = 1; return r;
  }
  function lectura(m, html) {
    var p = $('pn-lec'), C = N.lc, g = document.querySelector('#p43-d-linea .pn-gl'); if (!p || !g) return; N.lm = m;
    g.classList.toggle('lee', m !== null);
    if (m === null) {
      if (!html) { var s = function (f) { return C.paradas.reduce(function (a, e) { return a + f(e); }, 0); }, es = s(function (e) { return e.espera; }); html = '<b>' + dur(s(function (e) { return e.tray; }) + C.vuelta) + '</b> manejando · <b>' + dur(s(function (e) { return e.sitio; })) + '</b> con clientes' + (es > 1 ? ' · <em class="warn">' + dur(es) + ' de espera</em>' : ''); }
      p.innerHTML = html; movil(null); if (N.lk !== undefined && N.lk !== -1) { N.lk = -1; resalta(-1); } return;
    }
    var r = momento(m), c = g.querySelector('.cur'); c.style.left = gX(m); c.firstChild.textContent = H(m); g.querySelector('.av').style.cssText = 'left:' + gX(C.salidaMin) + ';width:' + Math.max(0, (Math.min(m, C.regresoMin) - C.salidaMin) / (N.lr[1] - N.lr[0]) * 100) + '%';
    [].forEach.call(g.querySelectorAll('.cl'), function (b) { b.classList.toggle('falta', C.paradas[b.dataset.k] && C.paradas[b.dataset.k].llegada > m); });
    p.innerHTML = '<span>' + r.tx + '</span><span class="k">' + r.h + ' de ' + C.paradas.length + (ED.tipo === 'planta' ? '' : ' · <b>' + Math.round(r.kg) + ' kg</b> a bordo') + '</span>'; movil(r); if (N.lk !== r.k) { N.lk = r.k; resalta(r.k); }
  }
  /* el camino que ya se dibujó en el mapa del día, tramo por tramo */
  function recordado() { var P = plPuntos_(), l = window.G47 && P.length > 2 && G47.trazoGuardado(P); return l && l.length === P.length - 1 ? { legs: l } : null; }
  /* el punto que avanza en el mapa, cuando el mapa está a la vista */
  function movil(r) {
    var m = P43.dmap, el = $('p43-d-mapa'); if (!m || !el || el.offsetWidth < 40) return; if (!r) { if (N.mo) { N.mo.remove(); N.mo = null; } return; }
    var cf = PL.config, ll = function (k) { if (k < 0) return cf.baseLat ? [cf.baseLat, cf.baseLng] : null; var c = plC_(N.lo[k].clienteId); return c.lat ? [c.lat, c.lng] : null; }, a = ll(r.de), b = ll(r.a), p; if (!a || !b) return;
    p = [a[0] + (b[0] - a[0]) * r.u, a[1] + (b[1] - a[1]) * r.u]; var tz = N.lo === ED.paradas && (plTrazoVigente_() || recordado()); if (tz && tz.legs && r.de !== r.a) try { var g = m36Dec_(tz.legs[r.de + 1]); if (g && g.length) p = g[Math.round(r.u * (g.length - 1))]; } catch (e) { /* sin trazo: en línea recta */ }
    if (!N.mo || N.mo._map !== m) N.mo = marcador(p, '<div class="pn-mo"></div>', 2000, '').addTo(m); else N.mo.setLatLng(p);
  }
  function para() { cancelAnimationFrame(N.play); clearTimeout(N.pt); N.play = 0; var b = $('pn-rec'); if (b) p43Poner_(b, I.play + '<span>Recorrer el día</span>', false); }
  function recorre() {
    if (N.play) { para(); return; } var C = N.lc, a = C.salidaMin, b = C.regresoMin, m0 = N.lm && N.lm > a && N.lm < b - 1 ? N.lm : a, t0 = 0, du = 11000 * (b - m0) / (b - a); p43Poner_($('pn-rec'), I.pausa + '<span>Pausa</span>', false);
    var paso = function (t) { if (!document.querySelector('#p43-d-linea .pn-gl') || !N.play) { para(); return; } t0 = t0 || t; var u = Math.min(1, (t - t0) / du), m = m0 + (b - m0) * u; if (sinMov()) m = Math.floor(m / 15) * 15; lectura(m); if (u < 1) N.play = requestAnimationFrame(paso); else { para(); N.pt = setTimeout(function () { if (!N.play) lectura(null); }, 1600); } }; N.play = requestAnimationFrame(paso);
  }
  function compara(C, B) { var d = C.regresoMin - B.regresoMin, k = C.km - B.km, mal = C.paradas.filter(function (e) { return e.ok === false; }).length; return 'Regresa <b>' + H(C.regresoMin) + '</b>' + (d ? ' <em class="' + (d > 0 ? 'warn' : 'bien') + '">' + (d > 0 ? '+' : '−') + dur(d) + '</em>' : '') + (N.arr ? ' · <b>' + C.km + ' km</b>' + (k ? ' <em class="' + (k > 0 ? 'warn' : 'bien') + '">' + (k > 0 ? '+' : '−') + Math.abs(k) + '</em>' : '') : '') + (mal ? ' · <em class="bad">' + n(mal, 'fuera de horario', 'fuera de horario') + '</em>' : ''); }
  function lineaEventos(g) {
    var hora = function (e) { var r = g.getBoundingClientRect(); return N.lr[0] + (e.clientX - r.left) / r.width * (N.lr[1] - N.lr[0]); }, d = null, ven = g.querySelector('.ven'), lib = function () { d = null; g.classList.remove('mano'); N.arr = null; N.lrf = 0; };
    var ventana = function (k) { var c = k >= 0 && N.lo[k] ? plC_(N.lo[k].clienteId) : {}, a = plMin_(c.hDesde), b = plMin_(c.hHasta), si = c.hTipo && a !== null && b !== null && b > N.lr[0]; ven.classList.toggle('ver', !!si); if (si) { a = Math.max(a, N.lr[0]); b = Math.min(b, N.lr[1]); ven.style.left = gX(a); ven.style.width = (b - a) / (N.lr[1] - N.lr[0]) * 100 + '%'; ven.firstChild.textContent = 'Atiende ' + rangoT(c.hDesde, c.hHasta); } };
    g.addEventListener('pointerdown', function (e) {
      if (e.button) return; para(); var b = e.target.closest('.cl'), s = e.target.closest('.sal'); if (e.target.closest('.sal') && s.disabled) return;
      if (s) { d = { t: 's', x: e.clientX, h: ED.horaSalida, m: N.lc.salidaMin, b: plCalc_() }; } else if (b) d = { t: 'p', x: e.clientX, k: Number(b.dataset.k), el: b, dx: e.clientX - b.getBoundingClientRect().left }; else { if (e.pointerType !== 'mouse') d = { t: 'l' }; lectura(Math.max(N.lr[0], Math.min(N.lr[1], hora(e)))); }
      if (d) try { g.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya suelto */ }
    });
    g.addEventListener('pointermove', function (e) {
      if (!d) { if (e.pointerType !== 'mouse' || N.play) return; var b = e.target.closest('.cl'), k = b ? Number(b.dataset.k) : -1; if (N.vk !== k) { N.vk = k; ventana(k); } lectura(Math.max(N.lr[0], Math.min(N.lr[1], hora(e)))); return; }
      if (d.t === 'l') { lectura(Math.max(N.lr[0], Math.min(N.lr[1], hora(e)))); return; }
      if (!d.on) { if (Math.abs(e.clientX - d.x) < 6) return; d.on = 1; N.lrf = 1; g.classList.add('mano'); lectura(null); }
      if (d.t === 's') {
        var m = Math.round((d.m + (e.clientX - d.x) / g.offsetWidth * (N.lr[1] - N.lr[0])) / 5) * 5; m = Math.max(240, Math.min(1080, m)); if (d.u === m) return; d.u = m; ED.horaSalida = plHH_(m); var C = plCalc_(); linea(C); cifras(C); lectura(null, 'Sale <b>' + H(m) + '</b> · ' + compara(C, d.b)); return;
      }
      if (!N.arr) { var sin = ED.paradas.filter(function (_, i) { return i !== d.k; }); d.sin = sin; d.S = plCalc_(sin); d.b = plCalc_(ED.paradas); d.j = -1; N.arr = { id: String(ED.paradas[d.k].clienteId) }; ventana(d.k); }
      var r = g.getBoundingClientRect(); d.el.style.left = Math.max(0, Math.min(r.width - 24, e.clientX - r.left - d.dx)) / r.width * 100 + '%';
      var t = hora(e), j = d.S.paradas.filter(function (x) { return x.llegada + x.sitio / 2 < t; }).length; if (j === d.j) return; d.j = j; var o = d.sin.slice(); o.splice(j, 0, ED.paradas[d.k]); var Cc = plCalc_(o); linea(Cc, o); lectura(null, compara(Cc, d.b));
    });
    var fin = function (e, no) {
      if (!d) return; var q = d; lib(); ventana(-1); N.vk = -1; N.lm = null;
      if (q.t === 'l') { if (!no) N.pt = setTimeout(function () { if (!N.play) lectura(null); }, 2600); return; }
      if (!q.on) { if (no) return; if (q.t === 'p') enfoca(q.k); return; } N.tg = Date.now();
      if (q.t === 's') { if (no) { ED.horaSalida = q.h; var C = plCalc_(); linea(C); cifras(C); } else plSucio_(); return; }
      if (no || q.j === q.k || q.j < 0) linea(plCalc_()); else { N.foco = -1; plMoverA_(q.k, q.j); }
    };
    g.addEventListener('pointerup', function (e) { fin(e); }); g.addEventListener('pointercancel', function (e) { fin(e, 1); }); g.addEventListener('pointerleave', function () { if (!d && !N.play) { lectura(null); ventana(-1); N.vk = -1; } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d && d.on && g.isConnected) { e.stopPropagation(); fin(e, 1); } }, true);
    g.addEventListener('focusin', function (e) { var b = e.target.closest('.cl'); if (b) { ventana(Number(b.dataset.k)); lectura(N.lc.paradas[b.dataset.k].llegada); } }); g.addEventListener('focusout', function () { if (!d && !N.play) { ventana(-1); lectura(null); } });
    g.addEventListener('keydown', function (e) {
      var i = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('.cl'); if (e.target.closest('.sal') && (i || e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); i = i || (e.key === 'ArrowUp' ? 1 : -1); ED.horaSalida = plHH_(Math.max(240, Math.min(1080, N.lc.salidaMin + 5 * i))); plSucio_(); return; }
      if (!b) return; var k = Number(b.dataset.k); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enfoca(k); return; } if (!i) return; e.preventDefault(); var j = k + i; if (j < 0 || j >= ED.paradas.length) return; if (e.altKey) plMoverA_(k, j); var o = g.querySelector('.cl[data-k="' + j + '"]'); if (o) o.focus();
    });
  }
  /* cinco cifras en una fila */
  function cifras(C) {
    var np = ED.paradas.filter(function (p) { return p.clienteId !== 'P'; }).length, vt = (PL.vehiculos.filter(function (x) { return x.placa === ED.vehiculo; })[0] || {}).tope || 14, cap = f48Cap_(ED.vehiculo), tope = plMin_(PL.config.tope), jor = np ? C.regresoMin - C.salidaMin : 0, tarde = tope && np && C.regresoMin > tope;
    p43Poner_($('p43-d-k'), '<dl class="pn-ci pn-tj">' + [['Paradas', np + ' de ' + vt, np > vt, np / vt * 100], ['Salida y regreso', H(C.salidaMin) + (np ? ' → ' + H(C.regresoMin) : ''), tarde], ['Recorrido', (C.carretera ? '' : '≈ ') + C.km + ' km'], ['Carga', '≈ ' + miles(C.kg) + (cap ? ' de ' + miles(cap) : '') + ' kg', cap && C.kg > cap, cap ? C.kg / cap * 100 : 0], ['Jornada', np ? dur(jor) : '—']].map(function (x) { return '<div' + (x[2] ? ' class="mal"' : '') + '><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>' + (x[3] ? '<i><u style="width:' + Math.min(100, x[3]) + '%"></u></i>' : '') + '</div>'; }).join('') + '</dl>', false);
  }
  /* las filas de la ruta se acomodan a su nuevo lugar */
  function acomoda(lista, pinta) {
    var A = {}, f = function () { return lista.querySelectorAll('.pn-fp'); }; [].forEach.call(f(), function (x) { A[x.dataset.cli] = x.getBoundingClientRect().top; }); pinta(); if (sinMov()) return;
    [].forEach.call(f(), function (x) { var a = A[x.dataset.cli], b = x.getBoundingClientRect().top; if (a !== undefined && Math.abs(a - b) > 2 && Math.abs(a - b) < 900) x.animate([{ transform: 'translateY(' + (a - b) + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); });
  }

  /* ════════ EL MES ════════ */
  function conPuntos(M) { /* hoy el servidor manda el Mes sin coordenadas: se completan con las que ya trajeron Semana y Día */
    Object.keys(M.clientes).forEach(function (id) { var c = M.clientes[id]; if (c.lat) return; var x = (P42.d && P42.d.clientes[id]) || (PL && PL.clientes.filter(function (y) { return Number(y.id) === Number(id); })[0]); if (x && x.lat) { c.lat = x.lat; c.lng = x.lng; } });
  }
  p43Mes_ = function (nuevo) {
    var c = $('pl42'), M = P43.mes; if (!c || !M || P42.vista !== 'mes') return;
    if (N.pm && M !== N.pm.M) { if (M.mes === N.pm.M.mes) { N.pm.nuevo = M; M = P43.mes = N.pm.M; } else N.pm = null; }
    if (nuevo === true) { paraMes(); N.mc = 0; N.rf = ''; } N.mh = '';
    p42Cab_(); if (!N.pm) conCambios(M, true); conPuntos(M);
    var entra = !$('p43-mes'), m = escr(), cel = m === 'cel', nom = P43_MESES[Number(M.mes.slice(5)) - 1] + ' ' + M.mes.slice(0, 4), am = areaMes();
    if (entra) { c.innerHTML = '<div id="p43-mes"><div id="p43-m-k"></div><div class="pn-mg"><section class="pn-tj" id="p43-m-cal" aria-label="Calendario"></section><section class="pn-tj" id="p43-m-mp" aria-label="Mapa del mes"><div class="pn-mh"><label><span>Ver</span><select id="pn-mm" aria-label="Qué ver en el mapa" onchange="Planificar2.mModo(this.value)"><option value="dia">Día elegido</option><option value="semana">Su semana</option><option value="mes">Todo el mes</option></select></label>' + bot('pn-ic pn-pl2', 'Planificar2.mPanel()', I.lado, ' id="pn-mpa" title="Ocultar o mostrar el calendario" aria-label="Ocultar o mostrar el calendario"') + seg('pn-mms', [['dia', 'Un día'], ['semana', 'Una semana'], ['mes', 'Todo el mes']], N.mm, 'Planificar2.mModo', 'Qué ver en el mapa') + bot('pn-b chico', 'Planificar2.mRecorre()', '', ' id="pn-rm"') + '</div><div id="pn-mrk" class="pn-rks"></div><div id="pv26-m-mapa"></div><p id="pv26-m-nota" role="status"></p><div id="p43-m-ti" aria-label="Días del mes"></div></section><aside class="pn-tj" id="p43-m-pd" aria-label="Día seleccionado"></aside></div><div id="pn-m-fo"></div></div>'; PV26.mapaMes = null; N.enc = ''; $('p43-m-cal').addEventListener('mouseover', function (e) { var d = e.target.closest('.di'); previaM(d ? d.dataset.f : ''); }); $('p43-m-cal').addEventListener('mouseleave', function () { previaM(''); }); }
    var root = $('p43-mes'); root.className = m + (am === 'mapa' ? ' amapa' + (m === 'cel' ? '' : ' gran') + (N.mesP ? ' solo' : '') : N.mesL && m === 'esc' ? ' conm' : '') + (N.pm ? ' prueba' : '') + (N.mesAb && m !== 'esc' ? ' cajon' : '') + (entra || nuevo === true ? ' entra' : '');
    var E = M.dias.filter(function (d) { return d.mes; }), sum = function (L, f) { return L.reduce(function (a, d) { return a + d.rutas.reduce(function (b, r) { return b + f(r); }, 0); }, 0); }, tot = E.reduce(function (a, d) { return a + paradasM(d); }, 0), conR = E.filter(paradasM).length, fal = {}; cuentaM(M).faltan.forEach(function (t) { var l = lunes(t.f); fal[l] = (fal[l] || 0) + 1; });
    $('pl-sub').textContent = n(tot, 'parada', 'paradas') + ' en ' + n(conR, 'día', 'días'); periodo(nom); var fe = $('pl-fecha'); if (fe) fe.value = P43.mesSel || M.mes + '-01';
    p43Poner_($('p43-m-k'), barraM(M), false);
    var h = '<div class="gh">' + ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(function (x, i) { return '<span' + (i > 4 ? ' class="fin"' : '') + '>' + x + '</span>'; }).join('') + (cel ? '' : '<span>Semana</span>') + '</div><div class="gb">';
    M.dias.forEach(function (d, i) {
      var k = d.rutas.reduce(function (a, r) { return a + r.ids.length; }, 0), kd = d.rutas.reduce(function (a, r) { return a + (Number(r.kg) || 0); }, 0), ab = abierta(d);
      h += '<div class="di' + (d.mes ? '' : ' otro') + (d.dow > 5 ? ' fin' : '') + (d.pasado ? ' pas' : '') + (d.hoy ? ' hoy' : '') + ' t-' + (d.feriado ? 'feriado' : d.tipo) + (P43.mesSel === d.fecha ? ' sel' : '') + '" role="button" tabindex="0" data-f="' + d.fecha + '" aria-pressed="' + (P43.mesSel === d.fecha) + '" aria-label="' + att(fechaLargaIni_(d.fecha)) + ', ' + n(k, 'parada', 'paradas') + '" onclick="Planificar2.mesDia(\'' + d.fecha + '\')" ondblclick="p42AbrirDia_(\'' + d.fecha + '\')" onkeydown="Planificar2.mesTecla(event,\'' + d.fecha + '\')"><p><b>' + Number(d.fecha.slice(8)) + '</b>' + (kd && !cel ? '<small>' + miles(kd) + ' kg</small>' : '') + '</p>';
      if (cel) h += k ? '<span class="ct' + (d.rutas.some(function (r) { return r.estadoPlan === 'borrador'; }) && !d.pasado ? ' bor' : '') + '">' + k + '</span>' : d.feriado ? '<span class="fe">Feriado</span>' : '';
      else {
        if (d.feriado) h += '<span class="fe">' + esc(d.feriado) + '</span>';
        h += d.rutas.slice(0, 3).map(function (r) { return '<div class="mr ' + (r._n ? 'prev ' : '') + (N.pm && r.ids.some(function (id) { var q = (r._o || {})[id]; return !q || q.f !== d.fecha; }) ? 'cam ' : '') + (d.pasado ? 'pas' : r.estadoPlan === 'borrador' ? 'bor' : 'pub') + (r._g === 'g' ? ' g' : r._g === 'ok' ? ' ok' : '') + '"' + (ab && r.tipo !== 'planta' && r.ids.length && !grande() ? mv(r.rutaId, '', d.fecha) + ' data-r="' + att(r.rutaId) + '" onclick="event.stopPropagation();Planificar2.mAbre(\'' + att(r.rutaId) + '\',this)"' : '') + ' title="' + (ab && !grande() ? 'Tócala para ver sus clientes o arrástrala completa · ' : '') + att(r.conductor) + ' · ' + (d.pasado ? 'ya pasó' : r._n ? 'nueva en la prueba' : r.estadoPlan) + '" style="--c:' + colorR(d, r) + '"><b><i></i>' + esc(r.vehiculo) + '</b><small>' + (d.pasado && r.hechas !== null && r.hechas !== undefined ? r.hechas + ' de ' + r.ids.length + '<span> hechas</span>' : n(r.ids.length, 'parada', 'paradas')) + '</small></div>'; }).join('');
        if (!d.rutas.length && d.mes && ab && d.tipo !== 'normal' && d.dow < 6) h += '<span class="ti">' + P42_TIPO[d.tipo] + '</span>';
      }
      h += '</div>';
      if (!cel && d.dow === 7) { var w = M.semanas[Math.floor(i / 7)] || {}, W = M.dias.slice(i - 6, i + 1), wp = sum(W, function (r) { return r.ids.length; }), wk = sum(W, function (r) { return Number(r.kg) || 0; }); h += bot('se', "Planificar2.semana('" + w.desde + "')", '<b>' + n(wp, 'parada', 'paradas') + '</b><small>' + miles(wk) + ' kg</small>' + (fal[w.desde] ? '<small class="warn">' + fal[w.desde] + ' sin día</small>' : '') + '<u>Abrir</u>', ' aria-label="Abrir la semana del ' + p42Dia_(w.desde) + '"'); }
    });
    p43Poner_($('p43-m-cal'), h + '</div>', false);
    var pd = $('p43-m-pd'); if (!pd._p) { pd._p = 1; pd.innerHTML = '<header class="pn-ph"><h2 id="pn-m-t"></h2>' + bot('pn-ic pn-cz', 'Planificar2.mesCerrar()', I.x, ' aria-label="Cerrar"') + '</header>' + seg('pn-mt', [['dia', 'Rutas del día'], ['clientes', 'Clientes']], N.mesTab, 'Planificar2.mesTab', 'Detalle del día') + '<div class="mp" data-t="dia"></div><div class="mp" data-t="clientes" id="pv26-m-clientes"><div class="pn-bu">' + I.lupa + '<input class="p42-bus" type="search" aria-label="Buscar cliente o zona" placeholder="Buscar cliente o zona" value="' + esc(PV26.mesQ) + '" oninput="PV26.mesQ=this.value;clearTimeout(PV26.mt);PV26.mt=setTimeout(pv26MesResultados_,200)"></div><div id="pn-fis"></div><div id="pv26-m-resultados" class="pn-res"></div></div>'; }
    botonM(); selM(); tiraM(M); marcaM(); mesPanel(); N.enc = N.pm && N.pm.ult ? '' : N.enc; if (N.pm) N.pm.ult = ''; pv26MesMapa_(entra); $('pn-m-fo').innerHTML = N.mesAb && m !== 'esc' ? '<div class="pn-fo" onclick="Planificar2.mesCerrar()"></div>' : ''; pastillas();
  };
  function mesPanel() {
    var M = P43.mes, D = M.dias.filter(function (x) { return x.fecha === P43.mesSel; })[0]; if (!D || !$('p43-m-pd')) return;
    var ab = abierta(D), k = D.rutas.reduce(function (a, r) { return a + r.ids.length; }, 0); var todas = grande() && N.mm !== 'dia' && !N.playM; $('pn-m-t').textContent = todas && !N.rf ? (N.mm === 'mes' ? 'Rutas del mes' : 'Semana del ' + p42Dia_(lunes(D.fecha))) : fechaLargaIni_(D.fecha).replace(/^./, function (x) { return x.toUpperCase(); }); var t1 = document.querySelector('#pn-mt button'); if (t1) { p43Poner_(t1, todas ? 'Rutas' : 'Rutas del día', false); pastilla($('pn-mt')); } if (todas && !N.rf) { [].forEach.call(document.querySelectorAll('#p43-m-pd .mp'), function (x) { x.hidden = x.dataset.t !== N.mesTab; }); p43Poner_(document.querySelector('#p43-m-pd .mp[data-t=dia]'), listaRutas(M), false); if (N.mesTab === 'clientes') { pv26ActualizarFiltros_('mes'); pv26MesResultados_(); } return; }
    [].forEach.call(document.querySelectorAll('#p43-m-pd .mp'), function (x) { x.hidden = x.dataset.t !== N.mesTab; });
    p43Poner_(document.querySelector('#p43-m-pd .mp[data-t=dia]'), (todas ? listaRutas(M) : '') + '<p class="pn-ay">' + (D.feriado ? 'Feriado: ' + esc(D.feriado) : D.pasado ? 'Ya pasó' : D.tipo === 'normal' ? 'Día normal' : P42_TIPO[D.tipo] || D.tipo) + ' · ' + n(k, 'parada', 'paradas') + (k && ab ? '. Arrastra un cliente para cambiar su lugar o pasarlo a otro día' + (escr() === 'esc' ? '' : ' (mantenlo presionado)') : '') + '</p>' + (D.rutas.filter(function (r) { return !todas || !N.rf || r.rutaId === N.rf; }).map(function (r) {
      return '<article data-r="' + att(r.rutaId) + '" class="pn-ru ' + (D.pasado ? 'pas' : r.estadoPlan === 'borrador' ? 'bor' : 'pub') + '"><header><i style="background:' + colorR(D, r) + '"></i><div><b>' + esc(r.vehiculo) + '</b><small>' + esc(pila(r.conductor)) + '</small></div><span class="pn-et ' + (D.pasado ? '' : r.estadoPlan === 'borrador' ? 'bo">Borrador' : 'pu">' + I.ok + 'Publicada') + (D.pasado ? '">' + (r.hechas || 0) + ' de ' + r.ids.length + ' hechas' : '') + '</span></header><ol>' + r.ids.map(function (id, i) { var cl = M.clientes[id] || { nombre: 'Cliente ' + id }, g = N.ops.filter(function (o) { return o.id === Number(id) && o.f === D.fecha; })[0]; return '<li class="pn-pa' + (g && g.e === 'g' ? ' g' : g && g.e === 'ok' && Date.now() - g.t < 1600 ? ' ok' : '') + '" data-cli="' + id + '"' + (ab && !(g && g.e === 'g') ? mv(r.rutaId, id, D.fecha) : '') + '><div class="pa">' + (g && g.e === 'g' ? '<span class="nu"><i class="pn-gi"></i></span>' : ab ? bot('nu', "p43MElegir_(" + id + ",'" + att(r.rutaId) + "','" + D.fecha + "')", i + 1, ' title="Cambiar su lugar" aria-label="Va ' + (i + 1) + '.º: cambiar su lugar"') : '<span class="nu">' + (i + 1) + '</span>') + '<span class="tx"><b>' + esc(cl.nombre) + '</b><small>' + esc(titulo(cl.zona)) + '</small>' + (N.pm && !D.pasado ? (function (q) { return !q ? '<small class="q">Nuevo en el mes</small>' : q.f !== D.fecha ? '<small class="q">Venía del ' + p42Dia_(q.f) + '</small>' : ''; })((r._o || {})[id]) : '') + '</span>' + (ab ? bot('pn-as', "p43MElegir_(" + id + ",'" + att(r.rutaId) + "','" + D.fecha + "')", 'Mover', ' aria-label="Mover a ' + att(cl.nombre) + ' a otro día"') : '') + '</div></li>'; }).join('') + '</ol></article>';
    }).join('') || '<div class="pn-vd gr">Sin rutas este día</div>') + '<div class="pn-pi">' + bot('pn-b', "Planificar2.semana('" + D.fecha + "')", 'Abrir la semana') + bot('pn-b', "p42AbrirDia_('" + D.fecha + "')", 'Abrir el día') + '</div>', false);
    if (N.mesTab === 'clientes') { pv26ActualizarFiltros_('mes'); pv26MesResultados_(); }
  }
  pv26MesResultados_ = function () {
    var M = P43.mes, e = $('pv26-m-resultados'); if (!M || !e) return; var q = PV26.mesQ.trim().toLowerCase(), D = M.dias.filter(function (d) { return d.fecha === P43.mesSel; })[0];
    p43Poner_(e, (M.frecuencias398 || []).filter(function (c) { var cl = M.clientes[c.clienteId] || {}; return pv26Coincide_(c, PV26.mes) && (!q || ((c.nombre || cl.nombre) + ' ' + (cl.zona || '')).toLowerCase().indexOf(q) >= 0); }).map(function (c) {
      var id = Number(c.clienteId), cl = M.clientes[id] || {}, en = D && D.rutas.some(function (r) { return r.ids.some(function (x) { return Number(x) === id; }); }), pr = fechasM(M, id).filter(function (f) { return f >= M.hoy; }).map(p42Dia_);
      return '<div class="pn-cl"' + (en ? '' : mv('', id, '')) + '><button type="button" class="tx" onclick="Planificar2.mCliente(' + id + ')" title="Ver sus días en el calendario y en el mapa"><b>' + marca(c.nombre || cl.nombre) + '</b><small>' + marca(titulo(cl.zona || ((P42.d && P42.d.clientes[id]) || {}).zona) || 'Sin zona') + ' · ' + estado(c) + '</small><small>' + (pr.length ? 'Va el ' + pr.slice(0, 3).join(', ') : 'Sin día') + '</small></button>' + bot('pn-as', 'pv26MesAbrir_(' + id + ",'" + (D || {}).fecha + "')", en ? 'Ya está' : 'Agregar', en || !D || !abierta(D) ? ' disabled' : ' title="' + (N.pm ? 'Lo pone en este día, solo en la prueba' : 'Abre el día con este cliente ya puesto, para revisar y guardar') + '"') + '</div>';
    }).join('') || '<p class="pn-va">Nadie con este filtro.</p>', false);
  };
  p43MElegir_ = function (id, rutaId, f) {
    var M = P43.mes, O = M.dias.filter(function (d) { return (d.mes || !N.pm) && abierta(d) && d.dow <= 6 && d.fecha !== f; }), g = { rutaId: rutaId, ids: [Number(id)], f: f };
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>' + esc((M.clientes[id] || {}).nombre) + '</h2><p>' + p42Dia_(f) + ' · cambia su lugar o pásalo a otro día</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header>' + lugaresR(M, rutaId, id) + '<h3 class="pn-h3">Pasar a otro día</h3><div class="pn-cua">' + O.map(function (d) { var J = juicio(M, g, d, ''), k = J.no ? 0 : d.rutas.length ? J.k : 0; return bot('', "cerrarHojaIni_();p43MMover_(" + id + ",'" + att(rutaId) + "','" + f + "','" + d.fecha + "')", '<b>' + p42Dia_(d.fecha) + '</b><small>' + (J.no || (k ? n(k, 'parada', 'paradas') : P42_TIPO[d.tipo] === 'Normal' ? 'Sin ruta' : P42_TIPO[d.tipo])) + '</small>' + (J.mal ? '<small class="warn">' + J.mal + '</small>' : ''), J.no ? ' disabled' : ''); }).join('') + '</div></div>'); document.querySelector('.ini-velo').classList.add('pn-velo');
  };

  /* ════════ 3.152: mover clientes arrastrando, igual en Semana y Mes, con ratón o con el dedo ════════
     Se toma de donde se vea: una lista, la tarjeta del camión o el punto en el mapa. data-mv = ruta|cliente|día; sin cliente es la
     ruta completa. Mientras se lleva, cada día dice con cuántas paradas quedaría y si llega a tiempo. Al soltar, a lo sumo una pregunta. */
  function mv(rutaId, id, f) { return ' data-mv="' + att((rutaId || '') + '|' + (id || '') + '|' + (f || '')) + '"'; }
  function datosV() { return P42.vista === 'mes' ? P43.mes : P42.vista === 'semana' ? P42.d : null; }
  function idsDe(r) { return (r.ids || r.paradas.map(function (p) { return p.clienteId; })).map(Number); }
  function buscaR(T, rutaId) { var o = null; T.dias.forEach(function (d) { d.rutas.forEach(function (r) { if (r.rutaId === rutaId) o = { d: d, r: r }; }); }); return o; }
  function topeR(T, placa) { return Number(((T.vehiculos || []).filter(function (v) { return v.placa === placa; })[0] || {}).tope) || 14; }
  /* la ruta que lo recibiría si se suelta en ese día */
  function recibe(T, d, dest, id, de) {
    var R = d.rutas.filter(function (r) { return r.tipo !== 'planta'; }), q = dest && R.filter(function (r) { return r.rutaId === dest; })[0]; if (q) return q;
    return R.filter(function (r) { return r.estadoPlan === 'borrador'; })[0] || (P42.vista === 'semana' && id ? (lugares(T, id, de || '').filter(function (x) { return x.d === d; })[0] || {}).r : null) || R[0] || null;
  }
  /* cómo quedaría: k paradas ese día · no: por qué no se puede · mal: aviso · bien: lo que está en orden */
  function juicio(T, g, d, dest, pos) {
    var k = d.rutas.reduce(function (a, r) { return a + idsDe(r).length; }, 0), J = { k: k, no: '', mal: '', bien: '' }, L = g.ids, x = g.rutaId && buscaR(T, g.rutaId), nuevos = x && x.d === d ? 0 : L.length;
    if (d.pasado) { J.no = 'ya pasó'; return J; } if (d.feriado) { J.no = 'es feriado'; return J; } if (N.pm && !d.mes) { J.no = 'es de otro mes'; return J; }
    if (x && x.d === d && dest === g.rutaId && pos !== null && pos !== undefined && idsDe(x.r).indexOf(L[0]) !== pos) return comoQueda(T, x, L[0], pos, J);
    if (x && x.d === d && (g.toda || !dest || dest === g.rutaId)) { J.no = 'está aquí'; J.igual = 1; return J; }
    var pr = N.pr || N.pm, ot = g.toda && x && d.rutas.filter(function (r) { return r.conductor === x.r.conductor; })[0]; if (ot && !pr) { J.no = pila(ot.conductor) + ' ya tiene ruta ese día'; return J; }
    if (!(ot && pr) && d.rutas.some(function (r) { return r.rutaId !== g.rutaId && idsDe(r).some(function (i) { return L.indexOf(i) >= 0; }); })) { J.no = L.length > 1 ? 'uno de ellos ya va ese día' : 'ya va ese día'; return J; }
    var r = g.toda ? null : recibe(T, d, dest, L.length === 1 ? L[0] : 0, g.rutaId); J.k = k + nuevos; J.r = r;
    if (r && !pr && idsDe(r).length + L.length > topeR(T, r.vehiculo)) { J.no = r.vehiculo + ' ya va lleno'; return J; }
    var ta = 0, an = 0, mx = 0; L.forEach(function (id) { var c = p398Cliente_(id, T); if (!c || c.recurrente || c.estado === 'recurrente') return; var v = p398VencePara_(c, d.fecha, g.rutaId), dl = v ? p398Dias_(v, d.fecha) : 0; if (dl > 0) { ta++; mx = Math.max(mx, dl); } else if (dl < 0) { an++; mx = Math.max(mx, -dl); } });
    if (ta) J.mal = L.length > 1 ? n(ta, 'queda tarde', 'quedan tarde') : n(mx, 'día', 'días') + ' tarde'; else if (L.length === 1) J.bien = an ? n(mx, 'día', 'días') + ' antes de su fecha' : p398Cliente_(L[0], T) ? 'a tiempo' : '';
    if (r && L.length === 1 && P42.vista === 'semana') { var q = lugares(T, L[0], g.rutaId).filter(function (y) { return y.r === r; })[0]; if (q && q.mal) J.mal = (J.mal ? J.mal + ' · ' : '') + q.mal; }
    J.ti = P42.vista === 'mes' && !g.rutaId && !pr ? 'se abre el día para revisarlo y guardarlo' : r ? (r.vehiculo + ' · ' + pila(r.conductor)) : g.toda ? '' : 'abre una ruta nueva'; return J;
  }
  var A = null; /* lo que se está llevando */
  function sinDestinos() { var m = escr(); return P42.vista === 'semana' ? m === 'cel' || areaSem() === 'mapa' : m === 'cel' || (N.mesAb && m !== 'esc' && !grande()); }
  function toma(el, e) {
    var T = datosV(), v = el.dataset.mv.split('|'), id = Number(v[1]) || 0; if (!T) return null; var x = v[0] && buscaR(T, v[0]); if (v[0] && !x) return null;
    var g = { rutaId: v[0], ids: id ? [id] : x ? idsDe(x.r) : [], toda: !id, f: x ? x.d.fecha : '', el: el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, p: e.pointerId, dedo: e.pointerType !== 'mouse' };
    if (!g.ids.length || (x && !abierta(x.d))) return null; if (!g.rutaId && id && N.sel[id] && P42.vista === 'semana') g.ids = Object.keys(N.sel).map(Number);
    var c = T.clientes[id] || {}; g.nom = g.toda ? 'Toda la ruta de ' + x.r.vehiculo : g.ids.length > 1 ? n(g.ids.length, 'cliente', 'clientes') : c.nombre || 'Cliente ' + id; g.sub = g.toda ? n(g.ids.length, 'parada', 'paradas') + ' del ' + p42Dia_(g.f) : g.f ? 'Sale del ' + p42Dia_(g.f) : 'Sin día';
    g.c = x ? colorR(x.d, x.r) : '#14306b'; return g;
  }
  function empieza() {
    var g = A, T = datosV(), p = $('pantalla-plan'), x = !g.toda && g.rutaId && g.ids.length === 1 && buscaR(T, g.rutaId); g.on = 1; clearTimeout(g.t); if (P42.vista === 'mes') { previaM(''); paraMes(); } else cerca(0); N.drag = g; P43.drag = { t: 'pn' };
    g.el.classList.add('pn-sale'); p.classList.add('lleva'); document.documentElement.classList.add('pn-mano'); try { getSelection().removeAllRanges(); } catch (x) { /* sin selección */ } try { p.setPointerCapture(g.p); } catch (x) { /* puntero ya suelto */ }
    if (g.dedo && navigator.vibrate) try { navigator.vibrate(12); } catch (x) { /* no vibra */ }
    var f = g.fan = document.createElement('div'); f.id = 'pn-fan'; f.setAttribute('role', 'status'); f.style.setProperty('--c', g.c); f.innerHTML = '<i></i><div><b>' + esc(g.nom) + '</b><small>' + esc(g.sub) + '</small></div>'; p.appendChild(f);
    if (sinDestinos()) {
      var D = T.dias.filter(function (d) { return P42.vista === 'semana' || d.mes || !N.pm; }), b = g.ban = document.createElement('div'); if (P42.vista === 'mes') D = D.filter(function (d) { return d.fecha >= lunes(T.hoy); }); b.id = 'pn-ban'; b.className = P42.vista === 'mes' ? 'm' : ''; b.setAttribute('aria-label', 'Días');
      b.innerHTML = '<p>Suéltalo en un día</p><div class="g">' + D.map(function (d, i) { var q = p42Dia_(d.fecha).split(' '); return '<div class="bdd" data-f="' + d.fecha + '"' + (i || P42.vista !== 'mes' ? '' : ' style="grid-column:' + d.dow + '"') + '><small>' + q[0] + '</small><b>' + q[1] + '</b></div>'; }).join('') + '</div>'; p.appendChild(b);
      p.classList.add('conban');
    }
    if (g.ban && x) g.ban.insertAdjacentHTML('afterbegin', '<p>Su lugar en la ruta</p><div class="ps">' + idsDe(x.r).map(function (q, i) { return '<div class="bdp' + (q === g.ids[0] ? ' ya' : '') + (i < listas(x.r) ? ' no' : '') + '" data-pos="' + i + '">' + (i + 1) + '</div>'; }).join('') + '</div>');
    marcaD(); lleva(g); borde();
  }
  /* cada día, con lo que pasaría si se suelta ahí */
  function marcaD() {
    var g = A, T = datosV(); if (!g || !T) return; g.J = {}; T.dias.forEach(function (d) { g.J[d.fecha] = juicio(T, g, d, ''); });
    [].forEach.call(document.querySelectorAll('#p43-s-tb>.pn-co,#p43-s-li section,#p43-m-cal .di,#p43-m-ti .bd,#pn-ban .bdd'), function (e) { var J = g.J[e.dataset.f]; if (!J) return; e.dataset.ar = J.igual ? 'igual' : J.no ? 'no' : J.mal ? 'mal' : 'si'; e.dataset.k = J.no && !J.igual ? '' : J.k; e.dataset.kt = J.igual ? 'Está aquí' : J.no ? '' : n(J.k, 'parada', 'paradas'); });
  }
  function blanco(g) {
    var u = document.elementFromPoint(g.x, g.y), T = datosV(), uno = u && T && !g.toda && g.ids.length === 1, q = uno && u.closest('#pn-ban .bdp'); if (q) return q.classList.contains('no') ? null : { e: q, f: g.f, r: g.rutaId, pos: Number(q.dataset.pos) };
    /* encima de otro número del mapa: toma su lugar */
    q = uno && u.closest('.pn-pm.lle[data-mv]'); if (q) { var v = q.dataset.mv.split('|'), y = buscaR(T, v[0]); return !y || Number(v[1]) === g.ids[0] ? null : { e: q, f: v[2], r: v[0], pos: Math.max(listas(y.r), idsDe(y.r).indexOf(Number(v[1]))) }; }
    /* entre las paradas de una lista: la raya dice dónde queda */
    q = uno && u.closest('#pantalla-plan .pn-ru[data-r],#pn-cr'); if (q) {
      var z = buscaR(T, q.dataset.r), ol = q.querySelector('ol'), P = ol ? [].slice.call(ol.querySelectorAll('.pn-pa')) : []; if (z && abierta(z.d) && P.length && (g.rutaId || P42.vista === 'semana') && z.r.tipo !== 'planta' && g.y >= ol.getBoundingClientRect().top - 6) {
        var F = P.filter(function (o) { return Number(o.dataset.cli) !== g.ids[0] || z.r.rutaId !== g.rutaId; }), i = F.filter(function (o) { var b = o.getBoundingClientRect(); return b.top + b.height / 2 < g.y; }).length; i = Math.max(listas(z.r), i);
        return { e: q, dia: q.closest('.pn-co'), f: z.d.fecha, r: z.r.rutaId, pos: i, raya: F.length ? { b: (F[i] || F[F.length - 1]).getBoundingClientRect(), fin: !F[i] } : null };
      }
    }
    var e = u && u.closest('#pn-ban .bdd,#p43-s-tb>.pn-co,#p43-m-cal .di,#p43-m-ti .bd,#p43-s-li :is(.lr,.lv)'); if (!e) return null; if (g.ban && !e.closest('#pn-ban')) return null;
    if (e.matches('.lr,.lv')) { var s = e.closest('section'); if (e.matches('.lv') && !e.dataset.v) return null; return { e: e, f: s.dataset.f, r: e.dataset.r || '', lin: 1 }; }
    var r = e.matches('.pn-co') && u.closest('.pn-ru'); return { e: r || e, dia: e, f: e.dataset.f, r: r ? r.dataset.r : '' };
  }
  function lleva(g) {
    if (!g.on) return; var cr = $('pn-cr'); if (cr && !cr.classList.contains('ido')) { var rc = cr.getBoundingClientRect(); /* ordenar es subir o bajar; si se va hacia un lado, la tarjeta se quita y deja ver los días */ if ((Math.abs(g.x - g.x0) > 90 && Math.abs(g.x - g.x0) > 2 * Math.abs(g.y - g.y0)) || g.x < rc.left - 4 || g.x > rc.right + 4 || g.y < rc.top - 4 || g.y > rc.bottom + 4) cr.classList.add('ido'); }
    var B = blanco(g), T = datosV(), a = g.fan; if (B && B.dia && !B.dia.dataset.ar) marcaD();
    raya(g, B && B.raya); var cl = B ? B.f + '|' + B.r + '|' + B.pos + (B.raya ? 'l' : '') : ''; if (cl === g.cl) { pon(g); return; } g.cl = cl; g.B = B; [].forEach.call(document.querySelectorAll('#pantalla-plan .pn-aqui'), function (x) { x.classList.remove('pn-aqui'); });
    var s = a.querySelector('small'); if (!B || !T) { a.className = ''; s.textContent = g.sub; pon(g); return; }
    var d = T.dias.filter(function (y) { return y.fecha === B.f; })[0], J = g.Jb = d ? juicio(T, g, d, B.r, B.pos) : { no: 'no se puede' }; if (!J.no && !(J.orden && B.raya)) B.e.classList.add('pn-aqui'); if (g.ray) g.ray.hidden = !!J.no; a.className = J.igual ? '' : J.no ? 'no' : J.mal ? 'mal' : 'si';
    if (J.orden) { s.innerHTML = '<strong>Queda ' + J.lug + '</strong>' + (J.hora ? ' · llega ' + J.hora : '') + (J.mal || J.bien ? '<span><em>' + (J.mal || J.bien) + '</em></span>' : J.neu ? '<span>' + J.neu + '</span>' : '') + (J.r.estadoPlan === 'publicada' && !N.pr && !N.pm ? '<span>' + esc(J.r.vehiculo) + ' · ya publicada</span>' : ''); pon(g); return; }
    s.innerHTML = '<strong>' + p42Dia_(B.f) + '</strong> · ' + (J.no ? J.no : 'quedaría con ' + n(J.k, 'parada', 'paradas') + (B.pos >= 0 && g.ids.length === 1 ? ', aquí de ' + (B.pos + 1) + '.º' : '') + (J.mal || J.bien ? ' · <em>' + (J.mal || J.bien) + '</em>' : '')) + (J.ti && !J.no ? '<span>' + esc(J.ti) + (J.r && J.r.estadoPlan === 'publicada' && !N.pr && !N.pm ? ' · ya publicada' : '') + '</span>' : ''); pon(g);
  }
  /* la raya entre dos paradas */
  function raya(g, q) {
    if (!q) { if (g.ray) { g.ray.remove(); g.ray = null; } return; } var b = q.b, e = g.ray; if (!e) { e = g.ray = document.createElement('div'); e.id = 'pn-raya'; e.style.setProperty('--c', g.c); $('pantalla-plan').appendChild(e); e.hidden = !!(g.Jb && g.Jb.no); }
    e.style.left = b.left + 'px'; e.style.width = b.width + 'px'; e.style.top = (q.fin ? b.bottom : b.top) - 1.5 + 'px';
  }
  /* las paradas ya hechas no cambian de lugar */
  function listas(r) { return r.paradas ? hechas(r) : 0; }
  function conLugar(ids, id, i) { var L = ids.filter(function (x) { return x !== id; }); L.splice(i, 0, id); return L; }
  function enOrden(r, ord) { var p = function (x) { var i = ord.indexOf(Number(x.clienteId === undefined ? x : x.clienteId)); return i < 0 ? 999 : i; }, k = r.ids ? 'ids' : 'paradas'; r[k] = r[k].map(function (x, i) { return [x, p(x), i]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (x) { return x[0]; }); return r; }
  /* cómo queda la ruta con ese cliente en otro lugar: a qué hora llega y cuándo regresa el camión */
  function comoQueda(T, x, id, i, J) {
    var r = x.r, ids = idsDe(r); J.orden = 1; J.r = r; J.lug = (i + 1) + '.º de ' + ids.length; if (!r.paradas) return J;
    var a = p42Calc_({ horaSalida: r.horaSalida, paradas: r.paradas }, T), b = p42Calc_({ horaSalida: r.horaSalida, paradas: enOrden({ paradas: r.paradas }, conLugar(ids, id, i)).paradas }, T), f = function (K) { return K.p.filter(function (z) { return z.ok === false; }).length; }, dm = Math.round(b.regreso - a.regreso);
    J.hora = H(b.p[i].lleg); if (b.p[i].ok === false) J.mal = 'fuera de su horario'; else if (f(b) > f(a)) J.mal = 'otra parada queda fuera de su horario'; if (J.mal && dm > 0) J.mal += ' · regresa ' + dur(dm) + ' más tarde';
    J[dm > 0 ? 'neu' : 'bien'] = dm ? 'regresa ' + dur(Math.abs(dm)) + (dm < 0 ? ' más temprano' : ' más tarde') : 'regresa igual'; return J;
  }
  /* ── cambiar el lugar de una parada en su ruta ── */
  function ordenados(D) { Object.keys(N.lug || {}).forEach(function (k) { var o = N.lug[k], x = buscaR(D, k); if (!x) return; if (idsDe(x.r).join() === o.ord.join()) { if (o.ok) delete N.lug[k]; return; } if (o.ok && Date.now() - o.ok > 15000) { delete N.lug[k]; return; } enOrden(x.r, o.ord); x.r.tramos = x.r.geo = x.r.km = null; }); }
  function ordenar(rutaId, id, i) {
    var T = datosV(), x = T && buscaR(T, rutaId); id = Number(id); if (!x || !abierta(x.d)) return; var ant = idsDe(x.r), ord = conLugar(ant, id, i), nom = p42Corto_((T.clientes[id] || {}).nombre || 'Cliente ' + id), f = x.d.fecha; if (ord.join() === ant.join()) return;
    if (N.pr) { cambia(function (S) { return pone(S, id, f, rutaId, i, rutaId) ? undefined : false; }); return; }
    if (N.pm) { cambiaM(function (M) { var y = buscaR(M, rutaId); y.r.ids = ord; y.r._fijo = 1; }); return; }
    if (!libreD(rutaId)) return; var h = function () { guardaLugar(rutaId, f, ord, ant, nom, (i + 1) + '.º'); };
    if (x.r.estadoPlan === 'publicada') preguntar({ titulo: 'La ruta ya está publicada', icono: '!', boton: 'Sí, cambiar', texto: '<b>' + esc(nom) + '</b> queda <b>' + (i + 1) + '.º de ' + ord.length + '</b> el <b>' + p42Dia_(f) + '</b>. A <b>' + esc(x.r.conductor) + '</b> le cambia el orden en su teléfono.', alAceptar: h }); else h();
  }
  function guardaLugar(rutaId, f, ord, ant, nom, lu) {
    N.lug = N.lug || {}; var mio = N.lug[rutaId] = { ord: ord }; repintar(); if ($('pn-cr')) { cierraR(); abreR(rutaId, null, 1); } p43Aviso_('Guardando el orden…', 'g');
    cola.push({ orden: ord, rutaId: rutaId, f: f, estricto: 1, listo: function (ok, e) {
      var ult = N.lug[rutaId] === mio; if (!ok) { if (ult) N.lug[rutaId] = { ord: ant, ok: Date.now() }; repintar(); if ($('pn-cr')) cierraR(); avisoToast((e || 'No se guardó').replace(/\.$/, '') + ': la ruta queda como estaba.'); return; }
      mio.ok = Date.now(); P42.vista === 'mes' ? P42.d = null : 0; if (!ult) return; if (lu) ofrece(nom + ' quedó ' + lu, function () { guardaLugar(rutaId, f, ant, ord, nom, ''); }); else p43Aviso_('Deshecho: la ruta volvió a su orden');
    } }); siguiente();
  }
  /* los números para tocar, en la hoja del cliente; en la Semana cada uno dice a qué hora llegaría */
  function lugaresR(T, rutaId, id) {
    var x = buscaR(T, rutaId); id = Number(id); if (!x || !abierta(x.d)) return ''; var ids = idsDe(x.r), ya = ids.indexOf(id), P = x.r.paradas, he = listas(x.r); if (ids.length < 2 || ya < 0) return '';
    return '<section class="pn-lug"><h3 class="pn-h3">Su lugar en la ruta <small>va ' + (ya + 1) + '.º de ' + ids.length + '</small></h3><div class="ps">' + ids.map(function (q, i) { var z = P && i >= he ? p42Calc_({ horaSalida: x.r.horaSalida, paradas: enOrden({ paradas: P }, conLugar(ids, id, i)).paradas }, T).p[i] : null; return bot('bdp' + (i === ya ? ' ya' : ''), "cerrarHojaIni_();Planificar2.lugar('" + att(rutaId) + "'," + id + ',' + i + ')', '<b>' + (i + 1) + '</b>' + (z ? '<small' + (z.ok === false ? ' class="warn"' : '') + '>' + H(z.lleg).replace(/\s*[ap]\.\s*m\./, '') + '</small>' : ''), (i < he || i === ya ? ' disabled' : '') + ' aria-label="Ponerlo ' + (i + 1) + '.º' + (z ? ', llega ' + H(z.lleg) + (z.ok === false ? ', fuera de su horario' : '') : '') + '"'); }).join('') + '</div></section>';
  }
  /* la ficha sigue al puntero sin tapar el día donde se va a soltar */
  function pon(g) {
    var a = g.fan, w = a.offsetWidth, h = a.offsetHeight, x = g.x + (g.dedo ? -w / 2 : 14), y = g.y + (g.dedo ? -h - 26 : 16), t = g.ban && g.ban.offsetTop; if (t && y + h > t - 8) y = t - h - 8;
    a.style.transform = 'translate(' + Math.max(6, Math.min(innerWidth - w - 6, x)) + 'px,' + Math.max(6, Math.min(innerHeight - h - 6, y)) + 'px)';
  }
  /* cerca de un borde, la página (o el tablero) corre sola */
  function borde() {
    var g = A; if (!g || !g.on) return; var v = 0; if (!g.ban) { if (g.y < 90) v = -(90 - g.y) / 6; else if (g.y > innerHeight - 60) v = (g.y - innerHeight + 60) / 5; if (v) { window.scrollBy(0, v); lleva(g); } }
    var t = $('p43-s-tb'); if (!g.ban && t && P42.vista === 'semana' && t.scrollWidth > t.clientWidth + 4) { var r = t.getBoundingClientRect(), h = g.x > r.right - 50 ? 9 : g.x < r.left + 40 && g.x > r.left - 30 ? -9 : 0; if (h) { t.scrollLeft += h; lleva(g); } }
    requestAnimationFrame(borde);
  }
  function suelta(no) {
    var g = A; A = null; if (!g) return; clearTimeout(g.t); if (g.mapa) g.mapa.dragging.enable(); if (!g.on) return; raya(g); N.tv = Date.now(); N.drag = null; P43.drag = null;
    var B = no ? null : g.B, J = B && g.Jb, si = B && J && !J.no, a = g.fan, p = $('pantalla-plan'); p.classList.remove('lleva', 'conban'); document.documentElement.classList.remove('pn-mano'); g.el.classList.remove('pn-sale');
    [].forEach.call(document.querySelectorAll('#pantalla-plan [data-ar]'), function (e) { e.removeAttribute('data-ar'); }); [].forEach.call(document.querySelectorAll('#pantalla-plan .pn-aqui'), function (e) { e.classList.remove('pn-aqui'); });
    /* la ficha entra en el día, o vuelve a su lugar */
    var z = (si ? B.e : g.el).getBoundingClientRect(), x = si ? z.left + z.width / 2 - a.offsetWidth / 2 : z.width ? z.left : g.x0, y = si ? z.top + Math.min(z.height / 2, 60) - a.offsetHeight / 2 : z.width ? z.top : g.y0;
    if (sinMov()) a.remove(); else { a.style.transition = 'transform .28s cubic-bezier(.22,1,.36,1),opacity .28s'; a.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (si ? .35 : .9) + ')'; a.style.opacity = '0'; setTimeout(function () { a.remove(); }, 300); }
    if (g.ban) { g.ban.classList.add('fin'); setTimeout(function () { g.ban.remove(); }, sinMov() ? 0 : 220); }
    if (!si && $('pn-cr')) $('pn-cr').classList.remove('ido'); if (si) { if (J.orden) { var c0 = $('pn-cr'); if (c0) c0.classList.remove('ido'); } else cierraR(); if (!sinMov() && !J.orden) B.e.animate([{ boxShadow: '0 0 0 0 rgba(11,83,148,.5)' }, { boxShadow: '0 0 0 14px rgba(11,83,148,0)' }], { duration: 520 }); if (J.orden) ordenar(g.rutaId, g.ids[0], B.pos); else hazlo(g, B); } else if (B && J.no && !J.igual) avisoToast((g.toda ? 'La ruta' : g.ids.length > 1 ? 'Esos clientes' : p42Corto_(g.nom)) + ' no se movió: ' + (J.no === 'ya pasó' || J.no.indexOf('es ') === 0 ? 'ese día ' : '') + J.no + '.');
  }
  function hazlo(g, B) {
    if (B.lin) { N.sel = {}; cambia(function (S) { var k = 0; g.ids.forEach(function (id) { if (pone(S, id, B.f, B.r || (k ? N.pr.ur : 'nueva!'), null, g.rutaId)) k++; }); return k ? undefined : false; }); return; }
    if (g.toda) return p43MMoverRuta_(g.rutaId, g.f, B.f);
    if (P42.vista === 'semana') return mover(g.ids.map(function (id) { return { rutaId: g.rutaId, id: id }; }), B.f, B.r, B.pos);
    if (g.rutaId) p43MMover_(g.ids[0], g.rutaId, g.f, B.f, B.r, B.pos); else pv26MesAbrir_(g.ids[0], B.f);
  }
  (function () {
    var raiz = $('pantalla-plan'); if (!raiz) return;
    document.addEventListener('pointerdown', function (e) {
      if (A && e.pointerId !== A.p) { suelta(1); return; } if (e.button || !e.target.closest) return; var cr = $('pn-cr'); if (cr && !e.target.closest('#pn-cr')) { if (!e.target.closest('.mr')) cierraR(); }
      var el = e.target.closest('#pantalla-plan [data-mv]'); if (!el || e.target.closest('input,label,.pn-as,.pn-sg,.pn-ar')) return; var g = toma(el, e); if (!g) return; A = g;
      /* si se toma un punto del mapa, el mapa se queda quieto */
      var m = el.closest('.leaflet-container') && (P42.vista === 'mes' ? PV26.mapaMes : P42.map); if (m && m.dragging.enabled()) { g.mapa = m; m.dragging.disable(); m._pnU = 1; }
      if (g.dedo) g.t = setTimeout(function () { if (A === g) empieza(); }, 330);
    }, true);
    document.addEventListener('pointermove', function (e) { var g = A; if (!g || e.pointerId !== g.p) return; g.x = e.clientX; g.y = e.clientY; if (!g.on) { var d = Math.hypot(g.x - g.x0, g.y - g.y0); if (g.dedo) { if (d > 9) suelta(1); return; } if (d < 6) return; empieza(); } lleva(g); });
    document.addEventListener('pointerup', function (e) { if (A && e.pointerId === A.p) { A.x = e.clientX; A.y = e.clientY; if (A.on) lleva(A); suelta(); } }, true);
    document.addEventListener('pointercancel', function (e) { if (A && e.pointerId === A.p) suelta(1); }, true);
    /* con el dedo: mientras se lleva algo, la página no se desliza */
    document.addEventListener('touchmove', function (e) { if (A && A.on) e.preventDefault(); }, { passive: false });
    document.addEventListener('contextmenu', function (e) { if (A && A.dedo) e.preventDefault(); });
    document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('#pantalla-plan [data-mv]')) e.preventDefault(); }, true);
    document.addEventListener('click', function (e) { if (N.tv && Date.now() - N.tv < 350 && e.target.closest('#pantalla-plan')) { e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (A && A.on) { e.stopPropagation(); suelta(1); } else if ($('pn-cr')) { e.stopPropagation(); cierraR(); } }, true);
    window.addEventListener('blur', function () { if (A) suelta(1); }); window.addEventListener('scroll', function () { if (!A) cierraR(); }, { passive: true });
  })();
  /* ── la tarjeta del camión en el Mes se abre ahí mismo, con sus clientes ── */
  function cierraR() { var c = $('pn-cr'); if (c) c.remove(); [].forEach.call(document.querySelectorAll('.mr.abre'), function (x) { x.classList.remove('abre'); }); }
  function abreR(rutaId, el, quieta) {
    var ya = $('pn-cr') && $('pn-cr').dataset.r === rutaId, x = buscaR(P43.mes, rutaId), M = P43.mes; cierraR(); if (ya || !x) return; if (P43.mesSel !== x.d.fecha) { paraMes(); miraM(x.d.fecha); }
    el = document.querySelector('#p43-m-cal .di[data-f="' + x.d.fecha + '"] .mr[data-r="' + rutaId + '"]') || el; el.classList.add('abre'); var c = document.createElement('div'), r = el.getBoundingClientRect(); c.id = 'pn-cr'; c.dataset.r = rutaId; if (quieta) c.style.animation = 'none'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Clientes de ' + x.r.vehiculo);
    c.innerHTML = '<header><i style="background:' + colorR(x.d, x.r) + '"></i><div><b>' + esc(x.r.vehiculo) + ' · ' + esc(pila(x.r.conductor)) + '</b><small>' + p42Dia_(x.d.fecha) + ' · arrastra para ordenar o pasar a otro día</small></div>' + bot('pn-ic', 'Planificar2.mCierra()', I.x, ' aria-label="Cerrar"') + '</header><ol>' + idsDe(x.r).map(function (id, i) { var k = M.clientes[id] || { nombre: 'Cliente ' + id }; return '<li class="pn-pa" data-cli="' + id + '"' + mv(rutaId, id, x.d.fecha) + '>' + bot('pa', 'Planificar2.mCierra();p43MElegir_(' + id + ",'" + att(rutaId) + "','" + x.d.fecha + "')", '<span class="nu">' + (i + 1) + '</span><span class="tx"><b>' + esc(k.nombre) + '</b><small>' + esc(titulo(k.zona)) + '</small></span><span class="asa">' + ASA + '</span>', ' title="Arrástralo para cambiar su lugar o su día, o tócalo para elegir"') + '</li>'; }).join('') + '</ol><footer>' + bot('pn-b', "Planificar2.mCierra();Planificar2.mRutaDia('" + att(rutaId) + "')", 'Mover toda la ruta') + '</footer>';
    $('pantalla-plan').appendChild(c); var w = c.offsetWidth, h = c.offsetHeight, l = r.right + 8 + w < innerWidth - 8 ? r.right + 8 : r.left - 8 - w > 8 ? r.left - 8 - w : Math.max(8, innerWidth - w - 8); c.style.left = l + 'px'; c.style.top = Math.max(66, Math.min(innerHeight - h - 10, r.top - 10)) + 'px'; c.style.transformOrigin = (l > r.left ? '0' : '100%') + ' 30px';
  }
  var ASA = s_('<path d="M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1"/>');
  function s_(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">' + d + '</svg>'; }
  function rutaDia(rutaId) {
    var M = P43.mes, x = buscaR(M, rutaId); if (!x) return; var g = { rutaId: rutaId, ids: idsDe(x.r), toda: 1 };
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>Mover toda la ruta</h2><p>' + esc(x.r.vehiculo) + ' · ' + esc(pila(x.r.conductor)) + ' · ' + n(g.ids.length, 'parada', 'paradas') + ' del ' + p42Dia_(x.d.fecha) + '</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><div class="pn-cua">' + M.dias.filter(function (d) { return (d.mes || !N.pm) && abierta(d) && d.dow <= 6 && d !== x.d; }).map(function (d) { var J = juicio(M, g, d, ''); return bot('', "cerrarHojaIni_();p43MMoverRuta_('" + att(rutaId) + "','" + x.d.fecha + "','" + d.fecha + "')", '<b>' + p42Dia_(d.fecha) + '</b><small>' + (J.no || n(J.k, 'parada', 'paradas')) + '</small>', J.no ? ' disabled' : ''); }).join('') + '</div></div>'); var v = document.querySelector('.ini-velo'); if (v) v.classList.add('pn-velo');
  }
  /* ── una sola pregunta al mover: junta lo de la fecha y lo de la ruta publicada; si todo está en orden, no pregunta ── */
  function unaPregunta(T, L, de, f, pubs, nom, toda, hacer) {
    var hoy = T.hoy || f48Hoy_(), av = p398Avisos_(L, f, de, T).filter(function (a) { if (a.tipo === 'info') return false; if (a.tipo !== 'tarde') return true; var c = p398Cliente_(a.clienteId, T), v = c && p398VencePara_(c, f, de); return !(v && v < hoy); }); /* a quien ya venció no se le puede poner fecha a tiempo: preguntar no ayuda */
    if (!pubs.length && !av.length) return hacer();
    preguntar({ titulo: pubs.length ? 'La ruta ya está publicada' : 'Revisar la fecha', icono: '!', boton: !pubs.length ? 'Poner de todos modos' : de ? 'Sí, mover' : 'Sí, agregar',
      texto: '<b>' + esc(nom) + '</b> ' + (de ? (toda ? 'pasa completa al' : 'pasa al') : L.length > 1 ? 'quedan el' : 'queda el') + ' <b>' + p42Dia_(f) + '</b>.' + (pubs.length ? ' A <b>' + pubs.map(esc).join('</b> y a <b>') + '</b> le cambia la ruta en su teléfono.' : '') + (av.length ? '<br><br>' + av.slice(0, 5).map(function (a) { return '<b>' + esc(a.nombre) + '</b>: ' + esc(a.texto); }).join('.<br>') + (av.length > 5 ? '.<br>y ' + (av.length - 5) + ' más' : '') + '.' : ''), alAceptar: hacer });
  }
  function publicadas(L) { var P = L.filter(function (q) { return q && q.estadoPlan === 'publicada'; }).map(function (q) { return q.conductor; }); return P.filter(function (c, i) { return P.indexOf(c) === i; }); }
  function libreD(rutaId) { if (rutaId && p399Pendiente_(null, rutaId)) { avisoToast('Guarda o descarta primero los cambios del Día antes de modificar esta ruta.'); return false; } return true; }
  function movM(id, rutaId, de, a, dest, pos) {
    var M = P43.mes, x = M && buscaR(M, rutaId), d = M && diaM(M, a); if (!x || !d || !libreD(rutaId)) return; var r = recibe(M, d, dest, id, rutaId); if (r && !libreD(r.rutaId)) return;
    unaPregunta(M, [id], rutaId, a, publicadas([x.r, r]), (M.clientes[id] || {}).nombre || 'Cliente ' + id, 0, function () { p43EnviarTraslado_(rutaId, id, a, r && String(r.rutaId).indexOf('nueva') ? r.rutaId : '', p42Corto_((M.clientes[id] || {}).nombre || ''), function () { if (P42.vista === 'mes') P43.mesSel = a; }, r && r.rutaId === dest ? pos : null); });
  }
  function movR(rutaId, de, a, vuelta) {
    var M = P43.mes, x = M && buscaR(M, rutaId), d = M && diaM(M, a); if (!x || !d) { if (vuelta) avisoToast('Abre ese mes para poder deshacer.'); return; } if (!libreD(rutaId)) return; var r = x.r, hacer = function () {
      x.d.rutas = x.d.rutas.filter(function (q) { return q !== r; }); d.rutas.push(r); r._g = 'g'; P43.mesSel = a; p43Mes_(false); p43Aviso_('Guardando la ruta de ' + pila(r.conductor) + '…', 'g');
      var mal = function (t) { r._g = 0; avisoToast(t); refrescar(); };
      pide('api_planMoverRuta', [PIN, rutaId, a], function (z) { if (!z || !z.ok) return mal((z && z.error) || 'No se pudo mover la ruta.'); r._g = 'ok'; P42.d = null; if (vuelta) p43Aviso_('Deshecho: la ruta volvió al ' + p42Dia_(a)); else ofrece('La ruta de ' + pila(r.conductor) + ' pasó al ' + p42Dia_(a), function () { movR(rutaId, a, de, 1); }); refrescar(); }, function (e) { mal(e + ': la ruta no se movió.'); });
    }; if (vuelta) return hacer(); unaPregunta(M, idsDe(r), rutaId, a, publicadas([r]), 'La ruta de ' + pila(r.conductor), 1, hacer);
  }
  p43MMover_ = function (id, rutaId, de, a, dest, pos) { if (N.pm) { cambiaM(function (M) { if (poneM(M, id, a, rutaId, dest) === false) return false; var y = dest && pos >= 0 && buscaR(M, dest); if (y) { y.r.ids = conLugar(idsDe(y.r), Number(id), pos); y.r._fijo = 1; } }); return; } movM(Number(id), rutaId, de, a, dest, pos); };
  p43MMoverRuta_ = (function (o) { return function (rutaId, de, a) { if (N.pm) return o.apply(this, arguments); movR(rutaId, de, a); }; })(p43MMoverRuta_);
  /* ── «Deshacer»: unos segundos después de mover ── */
  function ofrece(t, fn) {
    var e = $('pn-dz'), a = $('p43-av'); if (a) a.classList.remove('on'); if (e) e.remove(); e = document.createElement('div'); e.id = 'pn-dz'; e.setAttribute('role', 'status'); e.innerHTML = '<span>' + I.ok + esc(t) + '</span><button type="button">Deshacer</button><i></i>'; (P42.vista && $('pantalla-plan') || document.body).appendChild(e);
    var q = function () { clearTimeout(e._t); e.classList.add('fin'); setTimeout(function () { e.remove(); }, 260); }; e.lastChild.previousSibling.onclick = function () { q(); fn(); }; var arma = function () { e._t = setTimeout(q, 9000); }; arma(); e.addEventListener('pointerenter', function () { clearTimeout(e._t); e.classList.add('quieto'); }); e.addEventListener('pointerleave', function () { e.classList.remove('quieto'); clearTimeout(e._t); arma(); });
  }
  /* de dónde salió, para poder volver: la ruta, su día y el orden que tenía */
  function memoria(o) { var T = datosV(), x = T && o.rutaId && buscaR(T, o.rutaId); if (!x) return; o.de = x.d.fecha; o.ord = idsDe(x.r); o.otras = x.d.rutas.length > 1; o.era = { conductor: x.r.conductor, vehiculo: x.r.vehiculo, horaSalida: x.r.horaSalida, pub: x.r.estadoPlan === 'publicada' }; }
  function vuelve1(o) {
    if (o.lote > 1 || o.pedida || o.vuelta) return null; var solo = o.ord && o.ord.length < 2; if (o.rutaId && (!o.de || (solo && o.otras))) return null;
    return function () {
      N.ops = N.ops.filter(function (x) { return x !== o; }); if (o.de) { if (P42.vista === 'mes') P43.mesSel = o.de; else P42.dSel = o.de; }
      if (!o.rutaId) { p43Aviso_('Deshaciendo…', 'g'); reponer(o.dest, o.f, null, o.id, function (ok, e) { if (ok) p43Aviso_('Deshecho: ' + o.nombre + ' quedó sin día'); else avisoToast(e || 'No se pudo deshacer.'); refrescar(); }); return; }
      enviar({ rutaId: o.dest, id: o.id, f: o.de, dest: solo ? '' : o.rutaId, nombre: o.nombre, ruta: o.ruta, vuelta: 1, vord: o.ord, como: solo ? o.era : null }); repintar(); siguiente();
    };
  }
  /* deja una ruta con el orden dado (ord) o sin un cliente (fuera), leyendo antes cómo está guardada */
  function reponer(rutaId, f, ord, fuera, listo, como, estricto) {
    var mal = function (e) { listo(false, e); }; pide('api_planSemana', [PIN, f], function (S) {
      var x = S && S.ok && buscaR(S, rutaId); if (!x) return mal('No encontré la ruta.'); var P = x.r.paradas.slice(), ids = P.map(function (p) { return Number(p.clienteId); }); if (ord && ord.id) ord = conLugar(ids, ord.id, Math.max(hechas(x.r), ord.i)); if (P.some(function (p) { return p.hecha; }) && !(ord && estricto)) return ord ? listo(true) : mal('Esa ruta ya empezó.');
      if (fuera) { P = P.filter(function (p) { return Number(p.clienteId) !== Number(fuera); }); if (P.length === ids.length) return listo(true); if (!P.length) { pide('api_borrarPlan', [PIN, rutaId], function (z) { listo(!!(z && z.ok), z && z.error); }, mal); return; } }
      else { if (estricto && ids.slice().sort().join() !== ord.slice().sort().join()) return mal('Esa ruta cambió mientras la ordenabas'); if (ids.length !== ord.length || ids.some(function (i) { return ord.indexOf(i) < 0; }) || (ids.join() === ord.join() && !(como && (como.conductor !== x.r.conductor || como.vehiculo !== x.r.vehiculo)))) return listo(true); P.sort(function (a, b) { return ord.indexOf(Number(a.clienteId)) - ord.indexOf(Number(b.clienteId)); }); }
      var r = como ? Object.assign({}, x.r, { conductor: como.conductor, vehiculo: como.vehiculo, horaSalida: como.horaSalida || x.r.horaSalida }) : x.r, K = p42Calc_({ horaSalida: r.horaSalida, paradas: P }, S); pide('api_guardarPlan', [PIN, { rutaId: rutaId, fecha: f, conductor: r.conductor, vehiculo: r.vehiculo, horaSalida: r.horaSalida || '', estadoPlan: r.estadoPlan, tipo: r.tipo || 'recoleccion', camionOcupadoOk: !!ord, regresoMin: Math.round(K.regreso), paradas: P.map(function (p, i) { return { clienteId: p.clienteId, origen: p.origen || '', horaPlan: plHH_(K.p[i].lleg) }; }) }], function (z) { listo(!!(z && z.ok), z && z.error); }, mal);
    }, mal);
  }

  /* ════════ acciones ════════ */
  p399Barra_ = function () { /* los selectores viven en el encabezado */ }; p399Banner_ = function () { /* el aviso va bajo la barra de pulso */ }; p399Alto_ = function () { /* el alto lo da la hoja de estilo */ };
  p44Hacer_ = function (rutaId, publicar) {
    var x = p44Ruta_(rutaId); cerrarHojaIni_(); if (!x) return; if (publicar) { N.rs[rutaId] = 'g'; repintar(); } else p43Aviso_('Guardando el orden…', 'g');
    p44Aplicar_(rutaId, publicar, function (ok, err) {
      if (!ok) { delete N.rs[rutaId]; repintar(); avisoToast(err || 'No se guardó'); return; }
      if (publicar) N.rs[rutaId] = 'ok'; p43Aviso_((publicar ? 'Publicada a ' + pila(x.r.conductor) : 'Orden guardado') + ' · ' + p42Dia_(x.d.fecha)); repintar(); p42Cargar_(P42.d.lunes, true);
    });
  };
  var no0 = dlgNo; dlgNo = function () { var r = no0.apply(this, arguments); Object.keys(N.rs).forEach(function (k) { if (N.rs[k] === 'g') delete N.rs[k]; }); repintar(); return r; };
  /* las fechas fuera de plazo ya se ven al lado del botón: el segundo toque las acepta */
  function sinPreguntar(fn) { var f = p398Confirmar_; p398Confirmar_ = function (a, h) { h(); }; try { fn(); } finally { p398Confirmar_ = f; } }
  function publicar(id) {
    if (N.arma && N.arma.id === id) { clearTimeout(N.arma.tm); N.arma = null; sinPreguntar(function () { p44Publicar_(id); }); return; }
    if (N.arma) clearTimeout(N.arma.tm); N.arma = { id: id, t: Date.now(), tm: setTimeout(function () { N.arma = null; repintar(); }, 4000) }; repintar();
    var b = document.querySelector('.pn-ru[data-r="' + id + '"] .pn-pb'); if (b) b.focus({ preventScroll: true });
  }
  /* publicar varias: una sola pregunta por las fechas, y cada ruta cambia de color al quedar publicada */
  p44HacerSemana_ = function () {
    var ids = [].slice.call(document.querySelectorAll('.p44-t input[data-r]:checked')).map(function (x) { return x.getAttribute('data-r'); }), solo = ($('p44-solo') || {}).checked; cerrarHojaIni_(); if (!ids.length) return;
    var fz = 0, i = 0, bien = 0, mal = [];
    ids.forEach(function (id) { var x = p44Ruta_(id); if (x && x.r.estadoPlan !== 'publicada') fz += p398Avisos_(x.r.paradas.map(function (p) { return p.clienteId; }), x.d.fecha, id, P42.d).filter(function (a) { return a.tipo !== 'info'; }).length; });
    var sig = function () {
      if (i >= ids.length) { if (mal.length) avisoToast(n(mal.length, 'ruta', 'rutas') + ' sin guardar: ' + mal[0]); else p43Aviso_(n(bien, 'ruta', 'rutas') + (solo ? (bien === 1 ? ' ordenada' : ' ordenadas') : (bien === 1 ? ' publicada' : ' publicadas'))); refrescar(); return; }
      var id = ids[i++], x = p44Ruta_(id); if (!solo) N.rs[id] = 'g'; p43Aviso_((solo ? 'Ordenando ' : 'Publicando ') + i + ' de ' + ids.length + '…', 'g'); repintar();
      sinPreguntar(function () { p44Aplicar_(id, !solo, function (ok, err) { if (ok) { bien++; if (!solo) N.rs[id] = 'ok'; } else { delete N.rs[id]; mal.push((x ? p42Dia_(x.d.fecha) + ', ' : '') + (err || 'sin conexión')); } repintar(); sig(); }); });
    };
    if (fz && !solo) preguntar({ titulo: 'Hay paradas fuera de su fecha', icono: '!', boton: 'Publicar de todos modos', texto: '<b>' + n(fz, 'parada va', 'paradas van') + '</b> antes o después del día que le toca al cliente.', alAceptar: sig }); else sig();
  };
  /* una ruta de la Semana con otro orden o con otro camión, sin publicarla de nuevo */
  function guardarRuta(id, camb, txt) {
    var x = p44Ruta_(id); if (!x) return; if (p399Pendiente_(x.d.fecha, id)) { avisoToast('Guarda o descarta primero los cambios del Día.'); return; }
    var r = Object.assign({}, x.r, camb), K = p42Calc_({ horaSalida: r.horaSalida, paradas: r.paradas }, P42.d); p43Aviso_('Guardando…', 'g');
    var mal = function (t) { avisoToast(t); refrescar(); };
    pide('api_guardarPlan', [PIN, { rutaId: id, fecha: x.d.fecha, conductor: r.conductor, vehiculo: r.vehiculo, horaSalida: r.horaSalida || '', estadoPlan: r.estadoPlan, tipo: r.tipo || 'recoleccion', regresoMin: Math.round(K.regreso), paradas: r.paradas.map(function (p, i) { return { clienteId: p.clienteId, origen: p.origen || '', horaPlan: plHH_(K.p[i].lleg) }; }) }],
      function (z) { if (!z || !z.ok) return mal((z && z.error) || 'No se guardó'); p43Aviso_(txt); refrescar(); }, function (e) { mal(e + ': no se guardó'); });
  }
  function reordenar(id) { if (N.pr) return ordenaPr(id); var x = p44Ruta_(id); if (!x) return; var o = p44OptLocal_(p44Req_(x.d, x.r)).orden.map(String), P = x.r.paradas.slice().sort(function (a, b) { var i = o.indexOf(String(a.clienteId)), j = o.indexOf(String(b.clienteId)); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }), h = function () { guardarRuta(id, { paradas: P }, 'Ruta reordenada: todos quedan en su horario'); };
    if (x.r.estadoPlan === 'publicada') preguntar({ titulo: 'La ruta ya está publicada', icono: '!', boton: 'Sí, reordenar', texto: 'A <b>' + esc(x.r.conductor) + '</b> le cambia el orden de su ruta del <b>' + p42Dia_(x.d.fecha) + '</b>.', alAceptar: h }); else h(); }
  function menuRuta(id) {
    if (N.pr) return menuPrueba(id); var x = p44Ruta_(id); if (!x) return; var o = function (ic, t, sub, fn) { return bot('pn-mn', fn, ic + '<span><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>'); };
    abrirHojaIni_('<div class="pn-hoja"><header><div><h2>' + esc(x.r.vehiculo) + ' · ' + esc(pila(x.r.conductor)) + '</h2><p>' + p42Dia_(x.d.fecha) + ' · ' + n(x.r.paradas.length, 'parada', 'paradas') + '</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><div class="pn-mnu">' + o(I.cal, 'Abrir el día', 'Conductor, camión, salida y orden', "cerrarHojaIni_();PL_RSEL='" + att(id) + "';p42AbrirDia_('" + x.d.fecha + "')") + (x.r.paradas.length > 1 ? o(I.orden, 'Optimizar el orden', 'Compara antes y después', "p44Optimizar_('" + att(id) + "')") : '') + o(I.msj, 'Avisar a los clientes', '', "cerrarHojaIni_();avzSemanaIr_('" + x.d.fecha + "','" + att(id) + "')") + '</div></div>'); document.querySelector('.ini-velo').classList.add('pn-velo');
  }
  /* cajón de Eco: qué hizo hoy y Deshacer */
  function eco() {
    if (window.EcoUI && window.Eco3133 && Eco3133.b) return EcoUI.abrir({ historial: true });   /* 3.150: todo lo de Eco en un solo panel */
    var S = P42.d, a = S.asis || {}, L = (a.hoy || []).filter(function (x) { return x.texto; }), v = document.createElement('div'); ecoCierra(); v.id = 'pn-eco'; N.vuelta = document.activeElement;
    v.innerHTML = '<div class="pn-fo" onclick="Planificar2.ecoCierra()"></div><aside role="dialog" aria-modal="true" aria-label="Lo que hizo Eco hoy"><header class="pn-ph"><h2>Eco</h2><span>' + (a.on === false ? 'Apagado' : L.length ? n(L.length, 'cambio', 'cambios') + ' hoy' : 'Sin cambios hoy') + '</span>' + bot('pn-ic', 'Planificar2.ecoCierra()', I.x, ' aria-label="Cerrar"') + '</header><div class="cu">' +
      (L.map(function (x) { return '<article><small>' + esc(String(x.en || '').replace(/(\d{1,2}:\d{2})/, function (z) { return HT(z); })) + '</small><b>' + esc(x.texto) + '</b>' + (x.porque ? '<p>' + esc(x.porque) + '</p>' : '') + (x.deshacible ? bot('pn-b chico', "Planificar2.deshacer('" + att(x.id) + "')", I.atras + 'Deshacer') : '') + '</article>'; }).join('') || '<p class="pn-va">Hoy no ha tocado ninguna ruta.</p>') +
      '<p class="pn-ay">Arma cada mañana a las ' + HT(a.hora || '06:00') + ' y publica la ruta del día siguiente a las ' + HT(a.congelar || '16:00') + ' Lo que tú tocas a mano, no lo vuelve a tocar.</p></div><footer>' + bot('pn-b', 'Planificar2.ecoCierra();p42Reglas_()', I.eng + 'Reglas de Eco') + '</footer></aside>';
    document.body.appendChild(v); v.querySelector('.pn-ic').focus();
  }
  function ecoCierra() { var e = $('pn-eco'); if (e) { e.remove(); if (N.vuelta && N.vuelta.isConnected) N.vuelta.focus(); } }
  function deshacer(id) {
    preguntar({ titulo: 'Deshacer lo que hizo Eco', icono: '!', boton: 'Deshacer', texto: 'Vuelve como estaba y ese día queda en tus manos: Eco ya no lo toca.', alAceptar: function () {
      ecoCierra(); p43Aviso_('Deshaciendo…', 'g'); pide('api_asisDeshacer', [PIN, id], function (r) { if (!r || !r.ok) { avisoToast((r && r.error) || 'No se pudo deshacer'); return; } p43Aviso_('Deshecho. Quedó como estaba.'); refrescar(); }, function (e) { avisoToast(e + ': no se deshizo'); });
    } });
  }
  /* salir de Planificar con cambios sin guardar pide confirmar */
  var mt0 = mostrarTab; mostrarTab = function (t) {
    var p = $('pantalla-plan'), yo = this, ar = arguments, k = Object.keys(P399.pendientes || {}).length;
    if (t !== 'plan' && k && p && p.classList.contains('activa') && !N.sale && esSupervisor()) { preguntar({ titulo: 'Tienes cambios sin guardar', icono: '!', boton: 'Salir sin guardar', texto: 'Quedan en esta pantalla mientras no cierres la página, pero el conductor no los ve hasta que guardes o publiques.', alAceptar: function () { N.sale = 1; try { mt0.apply(yo, ar); } finally { N.sale = 0; } } }); return; }
    return mt0.apply(this, arguments);
  };
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || document.querySelector('.ini-velo,#dlg.ver,.f48-velo')) { if (e.key === 'Escape' && document.querySelector('.pn-velo')) cerrarHojaIni_(); return; }
    if ($('pn-eco')) ecoCierra(); else if (N.cajon) API.cajon(); else if (N.mesAb) API.mesCerrar(); else if (N.conf) API.conflictos();
  });
  /* cambia el tamaño de la ventana, o se fija o se suelta la barra lateral: todo se acomoda al espacio nuevo */
  var ta = '', an = 0; function ajusta() { clearTimeout(N.rz); N.rz = setTimeout(function () { var p = $('pantalla-plan'); if (!p || !p.offsetWidth || !p.classList.contains('pn')) return; if (p.offsetWidth === an) return; an = p.offsetWidth; var a = escr(); pastillas(); if (a !== ta) { ta = a; N.cajon = ''; repintar(); } else if (P42.vista === 'semana') { if (P42.d) lineaSem(P42.d); p42Mapa_(); } else if (P42.vista === 'mes') pv26MesMapa_(); else if (PL && ED && $('pn-tira')) { N.tr.f = ''; tira(); linea(plCalc_()); if (P43.dmap) P43.dmap.invalidateSize({ pan: false }); } }, 160); }
  window.addEventListener('resize', ajusta); if (window.ResizeObserver && $('pantalla-plan')) new ResizeObserver(ajusta).observe($('pantalla-plan'));

  /* tras tocar «Soltar barra» el foco se quedaba dentro y la barra no se recogía: al salir el cursor, se suelta */
  document.addEventListener('pointerout', function (e) { var m = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.pg-riel'), a = document.activeElement; if (m && !m.contains(e.relatedTarget) && m.contains(a) && !a.matches('input,select,:focus-visible')) a.blur(); });
  var y0 = f48Ysi_; f48Ysi_ = function () { var r = y0.apply(this, arguments), s = document.querySelector('.f48-pie span'); var b = document.querySelector('.f48-hc b'); if (b && /^Pruebe/.test(b.textContent)) b.textContent = 'Prueba un cambio sin tocar las rutas'; if (s && /Usar esta/.test(s.textContent)) s.textContent = 'Cae en la prueba. Nada cambia hasta que toques «Aplicar».'; return r; };
  var API = {
    colorR: colorR,
    ui: { I: I, seg: seg, pastilla: pastilla, bot: bot, H: H, h12: h12, ap: ap, rangoT: rangoT, att: att, marcador: marcador, avance: avance, sinMov: sinMov, avisoToast: avisoToast },   /* las piezas que usa Mapa del día */
    estado: N, cerca: cerca, publicar: publicar, reordenar: reordenar, menuRuta: menuRuta, eco: eco, ecoCierra: ecoCierra, deshacer: deshacer, recorre: recorre, desliza: function (d) { var r = document.querySelector('#pn-tira .rl'); r.scrollBy({ left: d * (N.tr.w * 6 + 30), behavior: suave() }); }, hoy: function () { var h = PL.hoy || hoyISO(); if (h === PL.fecha) { N.tr.f = ''; marco(h); } else p43IrDia_(h); }, resalta: resalta, enfoca: enfoca, tab: tab,
    area: function (v) { if (P42.vista === 'mes') { paraMes(); var ca = cajas(); N.mesA = v; N.mesAb = false; N.rf = ''; N.mh = ''; if (v === 'mapa' && N.mm === 'dia' && !paradasM(diaM(P43.mes, P43.mesSel) || { rutas: [] })) N.mm = 'semana'; herramientas(); p43Mes_(false); muda(ca); return; } if (P42.vista === 'dia') P399.dia = v; else { P399.semana = v === 'mapa' ? 'mapa' : 'plan'; N.lin = v === 'linea'; if (!N.lin) paraSem(); N.cajon = ''; } herramientas(); if (P42.vista === 'dia') p43Dia_(); else p42Pintar_(false); },
    densidad: function (v) { N.dens = v; recordar(); pastilla($('pn-dens'), v); var e = $('p43-sem'); if (e) e.classList.toggle('com', v === 'com'); },
    lado: function () { if (P42.vista === 'mes') { N.mesL = !N.mesL; recordar(); herramientas(); p43Mes_(false); return; } N.lado = !N.lado; recordar(); herramientas(); p42Pintar_(false); setTimeout(p42Mapa_, 320); },
    camion: function (id, placa) { if (N.pr) { rutaPr(id, function (r) { r.vehiculo = placa; }); return; } var x = p44Ruta_(id), h = function () { guardarRuta(id, { vehiculo: placa }, 'Ruta pasada a ' + placa); }; if (x && x.r.estadoPlan === 'publicada') preguntar({ titulo: 'La ruta ya está publicada', icono: '!', boton: 'Sí, cambiar', texto: 'A <b>' + esc(x.r.conductor) + '</b> le cambia el camión a <b>' + esc(placa) + '</b>.', alAceptar: h }); else h(); },
    poner: function (id, f, dest, rutaId) { mover([{ rutaId: rutaId || '', id: id }], f, dest); }, ponerVarios: function (f, dest) { mover(N.eleg, f, dest); },
    marcar: function (id, si) { if (si) N.sel[id] = 1; else delete N.sel[id]; var e = document.querySelector('#p43-s-resultados .pn-cl[data-id="' + id + '"]'); if (e) e.classList.toggle('sel', si); $('p43-s-resultados')._p43 = ''; multi(); },
    zona: function (L, si) { L.forEach(function (id) { if (si) N.sel[id] = 1; else delete N.sel[id]; }); p43FiltrarSemana_(); }, ninguno: function () { N.sel = {}; p43FiltrarSemana_(); }, elegirVarios: function () { elegir(Object.keys(N.sel).map(function (id) { return { rutaId: '', id: Number(id) }; })); },
    grupo: function (b) { var x = b.closest('.pn-gr'), c = x.classList.toggle('cer'), k = x.dataset.g; N.cer[k] = c ? 1 : 0; b.setAttribute('aria-expanded', String(!c)); },
    orden: function (v) { N.orden = v; recordar(); pastilla($('pn-orden'), v); p43FiltrarSemana_(); }, soloSin: function (v) { N.soloSin = v; p42Pintar_(false); },
    sinDia: function () { N.soloSin = !N.soloSin; var c = document.querySelector('#p43-s-cl .pn-sw input'); if (c) c.checked = N.soloSin; if (N.soloSin && escr() !== 'esc') N.cajon = 'cl'; p42Pintar_(false); }, cajon: function (v) { N.cajon = v || ''; p42Pintar_(false); if (v) setTimeout(function () { var i = document.querySelector('#p43-s-cl .pn-cz'); if (i) i.focus({ preventScroll: true }); }, 60); },
    conflictos: function (si) { N.conf = si === true || !N.conf; if (N.conf && escr() === 'cel') { var p = problemas(P42.d).filter(function (x) { return x.f; })[0]; if (p) P42.dSel = p.f; } p42Pintar_('conf'); },
    dia: function (f) { P42.dSel = f; p42Pintar_(false); }, semana: function (f) { if (N.pr || N.pm) return conPrueba(function () { API.semana(f); }); P42.vista = 'semana'; try { localStorage.setItem('eco_pl42_v', 'semana'); } catch (e) { /* sin memoria local */ } $('pl42').innerHTML = ''; P42.d = null; PL_F = f; p42Cab_(); p42Cargar_(f); },
    probar: function () { entraPrueba(); }, prSale: function () { salePrueba(); }, prAtras: function () { salta('at', 'ad'); }, prAdelante: function () { salta('ad', 'at'); }, prAplica: aplica, acomoda: acomodaSem, blanco: enBlanco, recorreSem: recorreSem,
    prDescarta: function () { if (!cambios().L.length) return salePrueba(); preguntar({ titulo: 'Descartar la prueba', icono: '!', boton: 'Descartar', texto: 'La semana vuelve a como está guardada.', alAceptar: function () { salePrueba(); p43Aviso_('Prueba descartada. No se guardó nada.'); } }); },
    prRuta: function (id, k, v) { rutaPr(id, function (r) { r[k] = v; }); }, prVacia: function (id) { rutaPr(id, function (r, d, S) { r.paradas.slice().forEach(function (p) { saca(S, p.clienteId, id); }); d.rutas = d.rutas.filter(function (x) { return x !== r; }); }); },
    simFechas: function () { fechas(N.pr.nota.fe, 'Fuera de su fecha', 'La propuesta los pone antes o después del día que les toca.'); }, noCaben: function () { var r = N.pr.nota; abrirHojaIni_('<div class="pn-hoja"><header><div><h2>No caben esta semana</h2><p>Quedan sin día, en Clientes</p></div>' + bot('pn-ic', 'cerrarHojaIni_()', I.x, ' aria-label="Cerrar"') + '</header><ul class="pn-ul">' + r.nc.map(function (x) { return '<li><b>' + esc(r.nom[x.id] || (P42.d.clientes[x.id] || {}).nombre || x.id) + '</b><small>' + esc(x.motivo || '') + '</small></li>'; }).join('') + '</ul></div>'); document.querySelector('.ini-velo').classList.add('pn-velo'); },
    lugar: ordenar, mAbre: abreR, mCierra: cierraR, mRutaDia: rutaDia,
    salir: function (h) { ED.horaSalida = h; plSucio_(); }, tecla: function (e, k) { if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); var j = k + (e.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= ED.paradas.length) return; plMoverA_(k, j); var b = document.querySelector('#p43-dia .pn-fp[data-i="' + j + '"] .nu'); if (b) b.focus(); },
    mProbar: function () { entraM(); }, mSale: saleM, mAtras: function () { saltaM('at', 'ad'); }, mAdelante: function () { saltaM('ad', 'at'); }, mAcomoda: acomodaM, mBlanco: blancoM, mAplica: aplicaM, mLista: listaM, mRecorre: recorreM, mCliente: function (id) { clienteM(id || N.mc); }, mModo: function (v) { paraMes(); N.mm = v; N.mh = N.rf = ''; N.mc = 0; selM(); marcaM(); mesPanel(); pv26MesMapa_(true); }, mRuta: mRuta, sRuta: sRuta, mPanel: function () { N.mesP = !N.mesP; $('p43-mes').classList.toggle('solo', N.mesP); $('pn-mpa').setAttribute('aria-pressed', String(!N.mesP)); pv26MesMapa_(); },
    mDescarta: function () { if (!cambiosM().L.length) return saleM(); preguntar({ titulo: 'Descartar la prueba', icono: '!', boton: 'Descartar', texto: 'El mes vuelve a como está guardado.', alAceptar: function () { saleM(); p43Aviso_('Prueba descartada. No se guardó nada.'); } }); },
    mesDia: function (f) { paraMes(); miraM(f); if (escr() !== 'esc' && !grande()) { N.mesAb = true; p43Mes_(false); } }, mesCerrar: function () { N.mesAb = false; p43Mes_(false); }, mesTab: function (t) { N.mesTab = t; pastilla($('pn-mt'), t); mesPanel(); }, mesTecla: function (e, f) { if (e.target !== e.currentTarget) return; var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); API.mesDia(f); } else if (d) { e.preventDefault(); var M = P43.mes, x = M.dias[M.dias.findIndex(function (y) { return y.fecha === f; }) + d], el = x && document.querySelector('#p43-m-cal [data-f="' + x.fecha + '"]'); if (el) el.focus(); } }
  };
  return API;
})();
