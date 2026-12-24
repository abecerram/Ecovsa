/* ═══════════════════════════════════════════════════════════════
   3.133 · ECO, EL AGENTE DE LOGÍSTICA (fase 1 · base)
   Maqueta v2 aprobada por Álvaro el 16 dic y «ejecuta» del mismo día.
   Eco reemplaza al asistente de rutas (no es otro agente):
   · ⚙ Reglas del planificador pasa a ser el panel de Eco: interruptor
     (encendido / en pausa / apagado), «Qué hace Eco», límites, reporte
     y alertas, mascota. Abajo, «Cómo arma las rutas» con las reglas que
     ya existían, sin duplicarse.
   · Una carpeta «Eco · agente» en la Bandeja (alertas, espera tu sí, lo
     que hizo hoy) y sus alertas y propuestas en el Buzón de la barra.
   · La mascota (gotita verde con gafas) reemplaza la pastilla «Piloto».
   Servidor: api 3.133 (api_ecoBandeja, api_ecoResolver, api_ecoReporte y
   los campos «eco» de api_asisConfig / api_asisGuardar / api_asisEstado).
   Si el servidor todavía es 3.132, esta capa no se enciende.
   3.135 · carpeta «Aprendido» (lo que Eco aprende del GPS: orden que
   prefiere el conductor, atrasos, tiempos reales) con Usar / No usar /
   Ya lo vi y Deshacer; fila «Aprender de la calle» en el panel.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.Eco3133 || typeof window.mostrarTab !== 'function') return;
  var esc = window.esc, $ = function (id) { return document.getElementById(id); };
  var aviso = function (m) { try { toast(m); } catch (e) { } };
  var E = window.Eco3133 = { b: null, vuelo: false, listo: false };
  var NOMBRE = 'Eco';

  /* ── servidor ── */
  function llamar(fn, args, ok, mal) {
    var r = google.script.run.withSuccessHandler(function (x) { ok && ok(x); }).withFailureHandler(function (e) { (mal || function () { aviso('Sin conexión'); })(e); });
    r[fn].apply(r, [PIN].concat(args || []));
  }
  function supervisor() { return typeof esSupervisor === 'function' && esSupervisor() && !!PIN; }
  function cargar(despues) {
    if (!supervisor() || E.vuelo) return;
    E.vuelo = true;
    llamar('api_ecoBandeja', [], function (r) {
      E.vuelo = false;
      if (!r || !r.ok || !Array.isArray(r.items)) return;
      var antes = E.b ? E.b.cuenta.ale + E.b.cuenta.pide : -1, firma = E.b ? E.b.estado + E.b.pausado : '';
      E.b = r; E.listo = true; document.body.classList.add('eco3133');
      NOMBRE = r.nombre || 'Eco';
      pintarMasc(); decidir(antes >= 0 && r.cuenta.ale + r.cuenta.pide > antes ? 'llega' : (antes < 0 ? 'inicio' : 'quieto'));
      try { if (window.INI_TAB === 'solicitudes') renderSolicitudes(); if (window.INI_TAB === 'hub' && window.INI && firma !== r.estado + r.pausado) pintarInicio_(); } catch (e) { }
      if (despues) despues();
    }, function () { E.vuelo = false; });
  }
  E.cargar = cargar;
  function estadoVis() { var b = E.b; if (!b) return 'trab'; if (b.estado === 'apagado' || b.pausado) return 'pausa'; return b.cuenta.ale ? 'alerta' : 'trab'; }
  function ahoraPanama(min) { return new Date(Date.now() - 5 * 36e5 + (min || 0) * 6e4).toISOString().slice(0, 16); }
  function h12(t) { var m = String(t || '').match(/(\d{1,2}):(\d{2})/); if (!m) return String(t || ''); var h = +m[1]; return ((h % 12) || 12) + ':' + m[2] + (h < 12 ? ' a. m.' : ' p. m.'); }
  function cuandoTxt(iso) { if (!iso) return 'que lo enciendas'; var f = iso.slice(0, 10), h = h12(iso.slice(11)); return (f === hoyISO() ? 'hoy' : (typeof nombreDia_ === 'function' ? nombreDia_(f) : f)) + ' a las ' + h; }

  /* el interruptor: solo cambia con este pedido explícito */
  E.interruptor = function (estado, hasta) {
    var hacer = function () {
      llamar('api_asisGuardar', [{ eco: { interruptor: true, estado: estado, pausaHasta: hasta || '' } }], function (r) {
        if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo'); return; }
        aviso(estado === 'pausa' ? 'Eco en pausa' + (hasta ? ' hasta ' + cuandoTxt(hasta) : '') + ': no arma ni publica.' : estado === 'apagado' ? 'Eco apagado: no toca nada. Lo que ya hizo se queda.' : 'Eco encendido.');
        cerrarPop(); cargar(); try { if (window.INI_TAB === 'asis') asCargar_(); asEstado_(); } catch (e) { }
      });
    };
    if (estado === 'apagado') preguntar({ titulo: 'Apagar a Eco', icono: '⏻', texto: 'Deja de armar, mover y publicar rutas hasta que lo enciendas. Lo que ya hizo se queda como está.', boton: 'Apagar', alAceptar: hacer });
    else hacer();
  };
  E.pausar = function () {
    var def = ahoraPanama(120);
    preguntar({ titulo: 'Pausar a Eco', icono: '⏸', texto: '¿Hasta cuándo? Al terminar la pausa vuelve a trabajar solo.<br><input type="datetime-local" id="eco-hasta" class="as-in" style="margin-top:10px;width:100%" value="' + def + '" min="' + ahoraPanama(5) + '">',
      boton: 'Pausar', alAceptar: function () { var v = ($('eco-hasta') || {}).value || def; E.interruptor('pausa', v.slice(0, 16)); } });
  };

  /* ── la mascota ── */
  var nG = 0;
  function cara(e, clase) {
    var g = 'eco3133g' + (++nG), c1 = e === 'pausa' ? '#c3d3bd' : '#9ee07a', c2 = e === 'pausa' ? '#7f9878' : '#2e9a46';
    var ojos = e === 'pausa' ? '<path d="M21.5 39h7M36.5 39h7" stroke="#17324d" stroke-width="2.4" stroke-linecap="round"/>'
      : e === 'alerta' ? '<circle cx="25" cy="39" r="2.6" fill="#17324d"/><circle cx="40" cy="39" r="2.6" fill="#17324d"/><path d="M20 31.5l8 2M45 31.5l-8 2" stroke="#17324d" stroke-width="2.2" stroke-linecap="round"/>'
      : '<circle class="eco-ojo" cx="25.6" cy="39" r="2.6" fill="#17324d"/><circle class="eco-ojo" cx="40.6" cy="39" r="2.6" fill="#17324d"/>';
    var boca = e === 'alerta' ? '<path d="M27 52.5q5.5-4 11 0" stroke="#17324d" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      : e === 'pausa' ? '<path d="M28.5 51h8" stroke="#17324d" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M26.5 49.5q6 5 12 0" stroke="#17324d" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    var extra = e === 'alerta' ? '<g class="eco-excl"><circle cx="53" cy="13" r="9" fill="#C0392B"/><path d="M53 8v6" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="53" cy="18" r="1.6" fill="#fff"/></g>'
      : e === 'pausa' ? '<g class="eco-z" fill="#7f9878" font-family="Arial,sans-serif" font-weight="800"><text x="46" y="17" font-size="10">z</text><text x="52" y="9" font-size="7">z</text></g>'
      : '<g class="eco-brillo"><path d="M52 10v6M49 13h6" stroke="#f5c542" stroke-width="2" stroke-linecap="round"/></g>';
    return '<svg viewBox="0 0 64 64" aria-hidden="true"' + (clase ? ' class="' + clase + '"' : '') + '><defs><linearGradient id="' + g + '" x1=".3" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<path d="M32 3C29 9 11 28 11 41.5 11 53 20.4 61 32 61s21-8 21-19.5C53 28 35 9 32 3z" fill="url(#' + g + ')" stroke="#1f7a37" stroke-width="1.4"/>' +
      '<path d="M20 27q-4 6-4 12" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="25.5" cy="39" r="6.8" fill="#fff" fill-opacity=".92" stroke="#17324d" stroke-width="2.3"/><circle cx="40.5" cy="39" r="6.8" fill="#fff" fill-opacity=".92" stroke="#17324d" stroke-width="2.3"/>' +
      '<path d="M32.3 38.2q.7-1.4 1.4 0" stroke="#17324d" stroke-width="2.3" fill="none"/><path d="M18.8 37.6l-5-2.4M47.2 37.6l5-2.4" stroke="#17324d" stroke-width="2.3" stroke-linecap="round"/>' + ojos + boca + extra + '</svg>';
  }
  E.cara = cara;
  var ESTX = { trab: 'Trabajando', alerta: 'Alerta', pausa: 'En pausa' };
  /* preferencias de este equipo; el modo inicial viene del panel */
  var P = { modo: '', fija: false, pos: null };
  try { var g0 = JSON.parse(localStorage.getItem('eco3133_pref') || 'null'); if (g0) P = Object.assign(P, g0); } catch (e) { }
  function guardarP() { try { localStorage.setItem('eco3133_pref', JSON.stringify(P)); } catch (e) { } }
  function modo() { return P.modo || (E.b && E.b.mascota && E.b.mascota.modo) || 'sola'; }
  function masc() { return $('eco-masc'); }
  function crear() {
    if (masc()) return;
    var m = document.createElement('button'); m.id = 'eco-masc'; m.type = 'button'; m.setAttribute('aria-label', 'Eco, el agente de Logística'); document.body.appendChild(m);
    var p = document.createElement('div'); p.id = 'eco-pop'; p.setAttribute('role', 'dialog'); document.body.appendChild(p);
    var g = document.createElement('div'); g.id = 'eco-globo'; document.body.appendChild(g);
    var a = document.createElement('button'); a.id = 'eco-asoma'; a.type = 'button'; a.title = 'Eco está escondido · tócalo para llamarlo'; document.body.appendChild(a);
    a.onclick = function () { mostrar(true, 'Aquí estoy.', hayAlgo() ? 'Tócame para ver lo pendiente.' : 'Hoy no hay nada que te necesite.'); };
    aplicarPos();
  }
  function hayAlgo() { return !!(E.b && (E.b.cuenta.ale + E.b.cuenta.pide)); }
  function pintarMasc() {
    if (!E.b) return; crear();
    var m = masc(), e = estadoVis(), c = E.b.cuenta;
    m.className = e + (visible ? '' : ' fuera' + (lado() === 'izq' ? ' izq' : ''));
    m.innerHTML = cara(e) + (c.ale ? '<span class="n">' + c.ale + '</span>' : c.pide ? '<span class="n a">' + c.pide + '</span>' : '');
    m.title = NOMBRE + ' · ' + (E.b.estado === 'apagado' ? 'Apagado' : ESTX[e]);
    if ($('eco-pop').classList.contains('ver')) pintarPop();
  }
  function pintarPop() {
    var p = $('eco-pop'), b = E.b, e = estadoVis(), c = b.cuenta;
    var est = b.estado === 'apagado' ? 'Apagado' : ESTX[e];
    var al = b.items.filter(function (x) { return x.carpeta === 'ale'; })[0];
    p.innerHTML = '<div class="t">' + cara(e).replace('<svg', '<svg style="width:40px;height:40px"') + '<div style="flex:1"><b>' + esc(NOMBRE) + ' · agente de Logística</b><br><span class="e-' + e + '">' + esc(est) + '</span></div><button class="x" aria-label="Cerrar" onclick="Eco3133.cerrarPop()">×</button></div>' +
      (b.pausado ? '<div class="l"><span>En pausa hasta</span><b>' + esc(cuandoTxt(b.pausaHasta)) + '</b></div>' : '') +
      '<div class="l"><span>Lo que hizo hoy</span><b>' + c.hizo + '</b></div>' +
      '<div class="l"><span>Esperan tu sí</span><b style="color:#8a6100">' + c.pide + '</b></div>' +
      '<div class="l"><span>Alertas abiertas</span><b style="color:#C0392B">' + c.ale + '</b></div>' +
      (al ? '<div class="al">' + esc(al.texto) + '</div>' : '') +
      '<div class="b"><button class="v" onclick="Eco3133.bandeja()">Abrir en la Bandeja</button><button onclick="Eco3133.cerrarPop();Eco3133.hablar()">Hablar con ' + esc(NOMBRE) + '</button>' + ($('ag119b-boton') ? '<button onclick="Eco3133.buzon()">Buzón</button>' : '') +
      (b.estado === 'apagado' ? '<button onclick="Eco3133.interruptor(\'encendido\')">Encender</button>' : b.pausado ? '<button onclick="Eco3133.interruptor(\'encendido\')">Reanudar</button>' : '<button onclick="Eco3133.interruptor(\'pausa\',\'' + ahoraPanama(60) + '\')">Pausar 1 hora</button>') +
      '<button onclick="Eco3133.cerrarPop();mostrarTab(\'asis\')">⚙ Panel</button></div>' +
      '<div class="pie">' + (P.fija ? 'Fijo en su lugar' : 'Arrástrame para moverme') + ' · <a href="#" onclick="Eco3133.mascota(\'fija\',' + !P.fija + ');return false">' + (P.fija ? 'Soltar' : 'Fijar') + '</a> · <a href="#" onclick="Eco3133.mascota(\'modo\',\'oculta\');return false">Ocultar</a></div>';
  }
  E.cerrarPop = cerrarPop;
  /* 3.139: el «Responder» del correo abre ese mensaje en la Bandeja, con la caja para escribirle */
  E.abrir = function (id) {
    var ir = function () {
      var x = porId(id); E.bandeja();
      setTimeout(function () {
        try {
          if (x) { BN48.sub = x.carpeta === 'charla' ? '' : x.carpeta; BQ.sel = (x.carpeta === 'apr' ? 'ecoa:' : x.carpeta === 'hizo' ? 'ecoh:' : 'eco:') + id; if (typeof bn48Sel_ === 'function') bn48Sel_(BQ.sel); else renderSolicitudes(); }
          else aviso('Ese mensaje de Eco ya se atendió.');
          var i = document.querySelector('.eco-resp input'); if (i) i.focus();
        } catch (e) { }
      }, 150);
    };
    if (E.b) ir(); else cargar(ir);
  };
  function cerrarPop() { var p = $('eco-pop'); if (p) p.classList.remove('ver'); }
  E.bandeja = function () { cerrarPop(); BN48.car = 'eco'; BN48.sub = ''; BQ.sel = ''; BN48.det = false; mostrarTab('solicitudes'); setTimeout(function () { try { renderSolicitudes(); } catch (e) { } }, 60); };
  E.buzon = function () { cerrarPop(); var b = $('ag119b-boton'); if (b) b.click(); };
  function aplicarPos() {
    var m = masc(); if (!m) return;
    if (P.pos) { var x = Math.max(4, Math.min(innerWidth - 76, P.pos.x * innerWidth)), y = Math.max(60, Math.min(innerHeight - 76, P.pos.y * innerHeight)); m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.right = 'auto'; m.style.bottom = 'auto'; }
    else m.style.left = m.style.top = m.style.right = m.style.bottom = '';
  }
  function lado() { var m = masc(); if (!m) return 'der'; var r = m.getBoundingClientRect(); return r.left + 36 < innerWidth / 2 ? 'izq' : 'der'; }
  function cerca(el, w, h) {
    var m = masc(); if (!m || !el) return; var r = m.getBoundingClientRect();
    var x = lado() === 'izq' ? r.right + 8 : r.left - w - 8, y = r.top + r.height / 2 - h / 2;
    if (x < 8 || x + w > innerWidth - 8) { x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)); y = r.top - h - 10; if (y < 60) y = r.bottom + 10; }
    el.style.left = x + 'px'; el.style.top = Math.max(60, Math.min(innerHeight - h - 8, y)) + 'px';
  }
  var tGlobo, tEsconde, visible = true;
  function decir(t, s) {
    var g = $('eco-globo'); if (!g) return; clearTimeout(tGlobo);
    g.innerHTML = esc(t) + (s ? '<small>' + esc(s) + '</small>' : ''); g.classList.add('ver');
    cerca(g, Math.min(240, g.offsetWidth || 220), g.offsetHeight || 56);
    tGlobo = setTimeout(function () { g.classList.remove('ver'); }, 6500);
  }
  function mostrar(conGlobo, t, s) {
    var m = masc(); if (!m) return; clearTimeout(tEsconde);
    var era = !visible; visible = true; m.classList.remove('fuera', 'izq'); $('eco-asoma').classList.remove('ver');
    if (era) { m.classList.remove('entra'); void m.offsetWidth; m.classList.add('entra'); }
    if (conGlobo) setTimeout(function () { decir(t, s); }, era ? 500 : 0);
  }
  function esconder() {
    var m = masc(); if (!m) return; if ($('eco-pop').classList.contains('ver')) return;
    visible = false; $('eco-globo').classList.remove('ver'); m.classList.add('fuera'); if (lado() === 'izq') m.classList.add('izq');
    var a = $('eco-asoma'); a.classList.toggle('ver', modo() === 'sola'); a.classList.toggle('izq', lado() === 'izq');
  }
  function decidir(motivo) {
    if (!masc()) return;
    if (modo() === 'oculta') { esconder(); $('eco-asoma').classList.remove('ver'); return; }
    if (modo() === 'siempre') { mostrar(motivo === 'llega', 'Llegó algo nuevo para ti.'); return; }
    if (hayAlgo()) {
      var n = E.b.cuenta.pide, a = E.b.cuenta.ale;
      mostrar(motivo === 'llega' || motivo === 'inicio', a ? 'Necesito tu ayuda con algo.' : 'Tengo ' + (n + a) + ((n + a) === 1 ? ' cosa' : ' cosas') + ' para ti.',
        [a ? a + (a === 1 ? ' alerta' : ' alertas') : '', n ? n + ' esperan tu sí' : ''].filter(Boolean).join(' · ') + ' · tócame');
    } else {
      if (visible && motivo === 'quieto') decir(E.b.pausado || E.b.estado === 'apagado' ? 'Estoy en pausa. Me escondo.' : 'Todo al día. Me escondo hasta que haya algo.', 'Sigo trabajando por detrás.');
      clearTimeout(tEsconde); tEsconde = setTimeout(esconder, motivo === 'inicio' ? 300 : 4200);
    }
  }
  E.decidir = decidir;
  E.mascota = function (k, v) {
    if (k === 'modo') P.modo = v; else if (k === 'fija') P.fija = v; else if (k === 'lugar') P.pos = null;
    guardarP(); aplicarPos(); cerrarPop(); decidir('pref'); try { if (window.INI_TAB === 'asis') pintarMascotaPanel(); } catch (e) { }
    aviso(k === 'modo' ? (v === 'sola' ? 'Eco aparece solo cuando tiene algo para ti.' : v === 'siempre' ? 'Eco queda siempre a la vista.' : 'Eco queda oculto. Sus avisos siguen llegando a la Bandeja y al Buzón.')
      : k === 'fija' ? (v ? 'Eco queda fijo en su lugar.' : 'Ya puedes arrastrar a Eco.') : 'Eco volvió a su lugar.');
  };
  /* arrastrar: se mueve y recuerda dónde quedó (en este equipo) */
  var arr = null, recienMovida = false;
  document.addEventListener('pointerdown', function (ev) {
    var m = masc(); if (!m || !m.contains(ev.target) || P.fija) return;
    var r = m.getBoundingClientRect(); arr = { x0: ev.clientX, y0: ev.clientY, dx: ev.clientX - r.left, dy: ev.clientY - r.top, mov: false };
  }, true);
  document.addEventListener('pointermove', function (ev) {
    if (!arr) return; var m = masc();
    if (!arr.mov && Math.abs(ev.clientX - arr.x0) + Math.abs(ev.clientY - arr.y0) < 7) return;
    arr.mov = true; m.classList.add('mover'); $('eco-globo').classList.remove('ver'); cerrarPop();
    m.style.left = Math.max(4, Math.min(innerWidth - 76, ev.clientX - arr.dx)) + 'px'; m.style.top = Math.max(60, Math.min(innerHeight - 76, ev.clientY - arr.dy)) + 'px'; m.style.right = 'auto'; m.style.bottom = 'auto';
  }, true);
  document.addEventListener('pointerup', function () {
    if (!arr) return; var m = masc();
    if (arr.mov) { m.classList.remove('mover'); var r = m.getBoundingClientRect(); P.pos = { x: r.left / innerWidth, y: r.top / innerHeight }; guardarP(); recienMovida = true; setTimeout(function () { recienMovida = false; }, 60); aviso('Eco se queda aquí. Lo recuerda la próxima vez.'); }
    arr = null;
  }, true);
  document.addEventListener('click', function (ev) {
    var m = masc(); if (!m || !m.contains(ev.target)) { var p = $('eco-pop'); if (p && p.classList.contains('ver') && !p.contains(ev.target) && !(ev.target.closest && ev.target.closest('#dlg, .dlg'))) cerrarPop(); return; }
    if (recienMovida) { ev.stopPropagation(); ev.preventDefault(); return; }
    var pop = $('eco-pop'); $('eco-globo').classList.remove('ver');
    if (pop.classList.contains('ver')) { cerrarPop(); return; }
    pintarPop(); pop.classList.add('ver'); cerca(pop, Math.min(330, innerWidth - 36), pop.offsetHeight || 330);
  }, true);
  window.addEventListener('resize', aplicarPos);

  /* ── la carpeta Eco en la Bandeja ── */
  var REGLA = { armar: 'Armar y acomodar las rutas', mover: 'Mover paradas de un día a otro', nuevos: 'Meter clientes nuevos y visitas únicas', publicar: 'Publicar la ruta de mañana',
    horarios: 'Horarios en riesgo', camion: 'Camión que no puede salir', recogido: 'Sacar lo ya recogido', seguimiento: 'Seguimiento de recolecciones', reprogramar: 'Reprogramar lo no recolectado', google: 'Optimizar con Google', vencidos: 'Vencidos y días sin ruta', aprendido: 'Aprender de la calle',
    interruptor: 'Interruptor', deshacer: 'Deshacer', alerta: 'Alerta' };
  var MODO = { solo: 'Hizo solo', aprobado: 'Aprobaste', pide: 'Me pide', aviso: 'Te avisó', rechazo: 'Rechazaste', aprende: 'Aprendió' };
  var CLASE = { orden: 'orden del conductor', atraso: 'atraso de un cliente', zona: 'atraso de una zona', tiempo: 'tiempo real' };
  if (window.SVG38) SVG38.eco = '<path d="M12 3C10 7 5 12 5 15.5A7 7 0 0 0 19 15.5C19 12 14 7 12 3z"/><circle cx="9.5" cy="15" r="1.8"/><circle cx="14.5" cy="15" r="1.8"/>';
  if (typeof BN48_CAR !== 'undefined' && !BN48_CAR.some(function (c) { return c[0] === 'eco'; }))
    BN48_CAR.push(['eco', 'Eco · agente', 'eco', [['ale', 'Alertas'], ['pide', 'Espera tu sí'], ['hizo', 'Lo que hizo hoy'], ['apr', 'Aprendido']]]);
  function porId(id) { return E.b ? E.b.items.filter(function (x) { return x.id === id; })[0] : null; }
  function hora(x) { var m = String(x.enTxt || '').match(/·\s*(.+)$/); return m ? m[1] : ''; }
  if (typeof bq38Items_ === 'function') bq38Items_ = (function (o) { return function () {
    var L = o.apply(this, arguments);
    if (!E.b) return L;
    var verHizo = typeof BN48 !== 'undefined' && BN48.car === 'eco';
    E.b.items.forEach(function (x) {
      if ((x.carpeta === 'hizo' || x.carpeta === 'apr') && !verHizo) return;
      if (x.carpeta === 'apr') {   /* 3.135: lo aprendido del GPS */
        L.push({ k: 'ecoa:' + x.id, car: 'eco', sub: 'apr', cat: 'eco', ic: 'eco', c: x.enUso ? 'c38-v' : 'c38-am', f: x.en, h: '', d: 0, g: 'hoy', hr: 0, esp: false,
          o: NOMBRE + ' · aprendió · ' + (CLASE[x.clase] || '') + (x.enUso ? ' · en uso' : '') + ' · ' + (x.enTxt || ''), t: x.texto, s: x.porque, b: 'Ver', eco: x });
        return;
      }
      var k = (x.carpeta === 'hizo' ? 'ecoh:' : 'eco:') + x.id, hr = typeof bn48Horas_ === 'function' ? bn48Horas_(x.en, hora(x).replace(/\s*[ap]\. m\./, '')) : 0;
      L.push({ k: k, car: 'eco', sub: x.carpeta, cat: 'eco', ic: 'eco', c: x.carpeta === 'ale' ? 'c38-r' : x.carpeta === 'pide' ? 'c38-am' : 'c38-v', f: x.en, h: '', d: 0,
        g: x.carpeta === 'ale' ? 'urg' : 'hoy', hr: hr, esp: x.carpeta === 'pide',
        o: NOMBRE + ' · ' + (x.carpeta === 'ale' ? 'alerta' : x.carpeta === 'pide' ? 'espera tu sí' : (MODO[x.modo] || 'Hizo solo').toLowerCase()) + ' · ' + (x.enTxt || '') + (REGLA[x.regla] && x.carpeta !== 'ale' ? ' · ' + REGLA[x.regla] : ''),
        t: x.texto + (x.deshecho && x.carpeta === 'hizo' ? ' (deshecho)' : ''), s: x.porque, b: x.carpeta === 'pide' ? 'Aprobar' : 'Ver', eco: x });
    });
    return L;
  }; })(bq38Items_);
  function cab(bo, h2) { return '<div class="dh"><i class="bic big bn-ic k-eco eco-ic" style="width:44px;height:44px;border-radius:12px">' + cara(estadoVis()) + '</i><div><div class="bo">' + esc(bo) + '</div><h2>' + esc(h2) + '</h2></div></div>'; }
  function regla(x) { return x.regla && REGLA[x.regla] && x.regla !== 'alerta' ? '<div class="eco-regla">⚙ ' + esc(REGLA[x.regla]) + ' · ' + esc(MODO[x.modo] || '') + (x.aprobadoPor ? ' · ' + esc(x.aprobadoPor) : '') + ' <a href="#" onclick="mostrarTab(\'asis\');return false">cambiar</a></div>' : ''; }
  function verDia(x) { var f = x.hacia || x.fecha; return f ? '<button onclick="asVerDia_(\'' + esc(f) + '\')">Ver ese día en Planificar</button>' : ''; }
  if (typeof bn48Det_ === 'function') bn48Det_ = (function (o) { return function () {
    var k = String((window.BQ && BQ.sel) || ''); if (!/^eco[ha]?:/.test(k)) return o.apply(this, arguments);
    var x = porId(k.replace(/^eco[ha]?:/, ''));
    if (!x) return '<div class="bn-vacio"><b>Ya se atendió</b><span>Eco lo sacó de la lista.</span></div>';
    var cuerpo = '<div class="rel" style="font-style:normal;font-size:13px">' + (x.porque ? '<b>Por qué:</b> ' + esc(x.porque) : '') + '</div>';
    if (x.carpeta === 'pide') return cab(NOMBRE + ' · propuesta · ' + x.enTxt + ' · espera tu sí', x.texto) + cuerpo + regla(x) +
      '<div class="eco-tl"><b>Si dices que sí:</b> Eco lo hace al momento y lo anota en «Lo que hizo hoy» con tu nombre. <b>Si dices que no:</b> queda como está.</div>' +
      '<div class="bb eco-pie"><button class="p" onclick="Eco3133.resolver(\'' + esc(x.id) + '\',\'aprobar\')">Aprobar</button><button onclick="Eco3133.resolver(\'' + esc(x.id) + '\',\'rechazar\')">Rechazar</button>' + verDia(x) + '</div>';
    if (x.carpeta === 'apr') {
      var pie = x.enUso ? '<button onclick="Eco3133.dejar(\'' + esc(x.id) + '\')">Deshacer (dejar de usarlo)</button>'
        : x.clase === 'orden' ? '<button class="p" onclick="Eco3133.resolver(\'' + esc(x.id) + '\',\'aprobar\')">Usar</button><button onclick="Eco3133.resolver(\'' + esc(x.id) + '\',\'rechazar\')">No usar</button>'
        : '<button class="p" onclick="Eco3133.resolver(\'' + esc(x.id) + '\',\'descartar\')">Ya lo vi</button>';
      var nota = x.enUso ? '<b>En uso' + (x.aprobadoPor ? ' desde que lo aprobó ' + esc(x.aprobadoPor) : '') + '.</b> Cuando los dos clientes van en una ruta de mañana que armó Eco, los pone en ese orden si nadie queda fuera de su horario, y lo anota en «Lo que hizo hoy» con su propio Deshacer.'
        : x.clase === 'orden' ? '<b>Si dices «Usar»:</b> Eco lo aplica en las rutas de mañana que arma él, sin dejar a nadie fuera de su horario. <b>Si dices «No usar»:</b> no cambia nada y no lo vuelve a proponer.'
        : x.clase === 'tiempo' ? 'Eco ya usa este tiempo medido para calcular las horas de llegada. Es para que lo sepas.'
        : 'Es para que lo sepas: Eco no cambia nada por esto.';
      return cab(NOMBRE + ' · aprendió del GPS · ' + x.enTxt, x.texto) + cuerpo + '<div class="eco-tl">' + nota + '</div>' + '<div class="bb eco-pie">' + pie + '</div>';
    }
    if (x.carpeta === 'ale') return cab(NOMBRE + ' · alerta · ' + x.enTxt + (x.leida ? ' · leída (no cuenta)' : ' · no lo pudo resolver solo'), x.texto) + cuerpo +
      '<div class="bb eco-pie">' + verDia(x).replace('<button', '<button class="p"') + '<button onclick="Eco3133.resolver(\'' + esc(x.id) + '\',\'descartar\')">Ya lo atendí</button></div>';
    return cab((MODO[x.modo] || 'Hizo solo') + ' · ' + x.enTxt, x.texto) + cuerpo + regla(x) +
      (x.deshecho ? '<div class="eco-tl"><b>Deshecho' + (x.deshechoPor ? ' por ' + esc(x.deshechoPor) : '') + '.</b> Ese día queda tuyo: Eco ya no lo toca.</div>' : '') +
      '<div class="bb eco-pie">' + (x.deshacible ? '<button onclick="Eco3133.deshacer(\'' + esc(x.id) + '\')">Deshacer</button>' : '') + verDia(x) + '</div>';
  }; })(bn48Det_);
  /* 3.139 · responderle a Eco: cada mensaje lleva su conversación y una caja para escribirle */
  /* 3.142: cada respuesta dice cómo quedó */
  var CHIP = { hecha: ['ok', '✓ Hecho'], noentendi: ['no', 'No entendí'], leida: ['le', 'Marcada leída'], info: ['in', 'Respuesta'] };
  function chip(e) { var c = CHIP[e]; return c ? ' <span class="eco-chip ' + c[0] + '">' + c[1] + '</span>' : ''; }
  function charla(id, L, ayuda) {
    return '<div class="eco-ch">' + (L || []).map(function (m) {
      return '<div class="eco-m ' + (m.eco ? 'e' : 't') + '"><div class="q">' + esc(m.eco ? NOMBRE : m.quien) + ' <small>' + esc(String(m.enTxt || '').replace(/^.*·\s*/, '')) + '</small>' + (m.eco ? chip(m.estado) : '') + '</div><div class="x">' + esc(m.texto) + '</div></div>';
    }).join('') +
      '<form class="eco-resp" onsubmit="Eco3133.responder(\'' + esc(id) + '\',this);return false"><input name="t" maxlength="600" autocomplete="off" placeholder="' + esc(ayuda) + '"><button class="p" type="submit">Enviar</button></form></div>';
  }
  function pista(x) {
    if (x.carpeta === 'pide' && x.regla === 'camion') return 'Respóndele: «sí», «no» o «usa el AX-2051»';
    if (x.carpeta === 'pide') return 'Respóndele: «sí» o «no»';
    if (x.carpeta === 'ale') return 'Respóndele: «ponlo el lunes 28», «en espera», «es por solicitud», «ya lo atendí»';
    if (x.carpeta === 'apr') return 'Respóndele: «sí», «no» o «ya lo vi»';
    return x.deshacible ? 'Respóndele: «deshazlo» o escríbele una nota' : 'Escríbele una nota o pregúntale «por qué»';
  }
  if (typeof bn48Det_ === 'function') bn48Det_ = (function (o) { return function () {
    var h = o.apply(this, arguments), k = String((window.BQ && BQ.sel) || '');
    if (!/^eco[ha]?:/.test(k)) return h;
    var x = porId(k.replace(/^eco[ha]?:/, '')); if (!x) return h;
    return h + charla(x.id, x.charla, pista(x));
  }; })(bn48Det_);
  E.responder = function (id, f) {
    var t = (f.t.value || '').trim(); if (!t) return;
    var b = f.querySelector('button'); b.disabled = true; f.t.disabled = true;
    var ch = f.parentNode, yo = document.createElement('div'), pi = document.createElement('div');
    yo.className = 'eco-m t'; yo.innerHTML = '<div class="q">Tú</div><div class="x">' + esc(t) + '</div>';
    pi.className = 'eco-m e eco-pensando'; pi.innerHTML = '<div class="q">' + esc(NOMBRE) + '</div><div class="x">' + esc(NOMBRE) + ' está pensando<span>.</span><span>.</span><span>.</span></div>';
    try { ch.insertBefore(yo, f); ch.insertBefore(pi, f); ch.scrollTop = ch.scrollHeight; } catch (e) { }
    var quita = function () { try { yo.remove(); pi.remove(); } catch (e) { } };
    llamar('api_ecoResponder', [id, t], function (r) {
      quita();
      if (!r || !r.ok) { b.disabled = false; f.t.disabled = false; aviso((r && r.error) || 'No se pudo'); return; }
      aviso(r.estado === 'hecha' || r.hecho ? NOMBRE + ': ✓ hecho' : r.estado === 'noentendi' ? NOMBRE + ' no te entendió: mira su respuesta' : NOMBRE + ' te respondió');
      var sel = window.BQ ? BQ.sel : '';
      cargar(function () {
        var x = id && porId(id);
        if (window.BQ && id) BQ.sel = x ? (x.carpeta === 'apr' ? 'ecoa:' : x.carpeta === 'hizo' ? 'ecoh:' : 'eco:') + id : sel;
        try { renderSolicitudes(); if (!id) E.hablar(); } catch (e) { }
        if (r.hecho) try { if (typeof asEstado_ === 'function') asEstado_(); if (window.EcovsaAgendaBarra) EcovsaAgendaBarra.actualizar(); } catch (e) { }
      });
    }, function () { quita(); b.disabled = false; f.t.disabled = false; aviso('No se pudo enviar.'); });
  };
  /* Hablar con Eco en general: «qué hiciste hoy», «qué espera mi sí», «cómo va mañana» */
  E.hablar = function () {
    var d = document.getElementById('eco-hablar');
    if (!d) { d = document.createElement('div'); d.id = 'eco-hablar'; d.className = 'eco-hablar'; document.body.appendChild(d); }
    d.innerHTML = '<div class="eco-hab-c"><b>Hablar con ' + esc(NOMBRE) + '</b><button type="button" class="x" onclick="document.getElementById(\'eco-hablar\').remove()">×</button></div>' +
      charla('', (E.b && E.b.charla) || [], 'Dile: «ruta del sábado», «pasa la ruta de hoy al sábado», «qué hiciste hoy»');
    var i = d.querySelector('input'); if (i) i.focus();
    var c = d.querySelector('.eco-ch'); if (c) c.scrollTop = c.scrollHeight;
  };
  if (typeof renderSolicitudes === 'function') renderSolicitudes = (function (o) { return function () {
    var r = o.apply(this, arguments);
    try {
      [].forEach.call(document.querySelectorAll('.bn-car.k-eco i, .bn-ic.k-eco:not(.eco-ic)'), function (i) { if (!i.dataset.eco) { i.dataset.eco = 1; i.innerHTML = cara(estadoVis()).replace('<svg', '<svg style="width:86%;height:86%;display:block;margin:auto"'); } });
      var c = document.querySelector('.bn-car.k-eco small');
      if (c && E.b) { var a = E.b.cuenta.ale, p = E.b.cuenta.pide, ap = (E.b.aprendido || {}).nuevos || 0; c.innerHTML = (p ? p + ' esperan tu sí' : 'Nada espera tu sí') + (a ? ' · <em>' + a + (a === 1 ? ' alerta' : ' alertas') + '</em>' : '') + (ap ? ' · ' + ap + ' aprendido' + (ap === 1 ? '' : 's') : '') + ' · <a href="#" onclick="event.stopPropagation();Eco3133.hablar();return false">Hablar con ' + esc(NOMBRE) + '</a>'; }
      else if (c && !E.b) c.textContent = 'Cargando…';
    } catch (e) { }
    return r;
  }; })(renderSolicitudes);
  function despues(msg) { return function (r) { if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo'); cargar(); return; } aviso(msg); if (window.BQ) BQ.sel = ''; cargar(function () { try { if (typeof asEstado_ === 'function') asEstado_(); if (window.EcovsaAgendaBarra) EcovsaAgendaBarra.actualizar(); } catch (e) { } }); }; }
  E.resolver = function (id, accion) {
    llamar('api_ecoResolver', [id, accion], despues(accion === 'aprobar' ? 'Aprobado: Eco lo hizo y quedó anotado con tu nombre.' : accion === 'rechazar' ? 'Rechazado: no cambió nada.' : 'Alerta marcada como atendida.'));
  };
  E.dejar = function (id) {
    preguntar({ titulo: 'Dejar de usar lo aprendido', icono: '↩', texto: 'Eco ya no lo aplica en las rutas nuevas. Las rutas que ya acomodó se deshacen desde «Lo que hizo».', boton: 'Dejar de usarlo',
      alAceptar: function () { llamar('api_asisDeshacer', [id], despues('Listo: Eco ya no lo usa.')); } });
  };
  E.aprender = function () {
    aviso('Eco está revisando el GPS…');
    llamar('api_ecoAprender', [], function (r) {
      if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo'); return; }
      var n = r.nuevos || {}, t = (n.orden || 0) + (n.atraso || 0) + (n.zona || 0) + (n.tiempo || 0), s = r.resumen || {};
      aviso('Revisó ' + (s.rutas || 0) + ' rutas con GPS. ' + (t ? t + ' cosa' + (t === 1 ? '' : 's') + ' nueva' + (t === 1 ? '' : 's') + ' en «Aprendido».' : 'Nada nuevo por ahora.'));
      cargar();
    });
  };
  E.deshacer = function (id) {
    preguntar({ titulo: 'Deshacer lo que hizo Eco', icono: '↩', texto: 'Vuelve como estaba y ese día queda tuyo: Eco ya no lo toca.', boton: 'Deshacer',
      alAceptar: function () { llamar('api_asisDeshacer', [id], despues('Deshecho. Ese día queda tuyo.')); } });
  };

  /* ── el Buzón de la barra: Eco escribe como un integrante más ── */
  E.esBuzon = function (k) { return /^eco:/.test(String(k || '')); };
  E.iconoBuzon = function () { return cara('trab').replace('<svg', '<svg style="width:26px;height:26px"'); };
  E.accionesBuzon = function (item, pie) {
    var x = porId(String(item.bandeja || '').replace(/^eco:/, '')); if (!x || !pie) return;
    var mk = function (t, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'eco-buz ' + cls; b.textContent = t; b.onclick = fn; return b; };
    if (x.carpeta === 'pide') { pie.prepend(mk('Rechazar', 'r', function () { E.resolver(x.id, 'rechazar'); })); pie.prepend(mk('Aprobar', 'v', function () { E.resolver(x.id, 'aprobar'); })); }
    else if (x.carpeta === 'ale') pie.prepend(mk('Ya lo atendí', '', function () { E.resolver(x.id, 'descartar'); }));
  };

  /* ── ⚙ el panel de Eco: lo nuevo arriba, «Cómo arma las rutas» abajo ── */
  var FILAS = [
    ['armar', 'Armar y acomodar las rutas', 'Los días adelante y la hora están en «Cómo arma las rutas › General». Ahora corre con su reloj aunque nadie abra Logística.', 'Rutas', 'p'],
    ['mover', 'Mover paradas de un día a otro', 'Siguiendo «Mi semana» y «Lo que nunca mueve».', 'Rutas', 'p'],
    ['nuevos', 'Meter clientes nuevos y visitas únicas en la ruta', 'En el día que les toca, según su zona. En «Me pide» te deja la propuesta con Aprobar.', 'Rutas', 'p'],
    ['publicar', 'Publicar la ruta de mañana al conductor', 'A la hora de «Congelar la ruta de mañana». En «Me pide» te deja la propuesta con Aprobar.', 'Rutas', 'p'],
    ['pedidas', 'Lo que piden los clientes en el Portal', 'Era «Qué hace el asistente» en «Lo que piden los clientes». Los días ofrecidos y el cupo siguen abajo.', 'Solicitudes', 'ped'],
    ['horarios', 'Horarios en riesgo', 'Antes de publicar, reordena para que nadie llegue fuera de su horario.', 'Rutas', 'e'],
    ['google', 'Optimizar con Google antes de publicar', 'Horas de regreso reales, respetando el cupo diario de Google.', 'Rutas', 'e'],
    ['vencidos', 'Vencidos y días sin ruta', 'Solo clientes activos con contrato vigente, dentro de los días de atraso de abajo.', 'Rutas', 'e'],
    ['reprogramar', 'Reprogramar paradas no hechas', 'Al cerrar una ruta con pendientes, las pasa al próximo día hábil que pase por su zona y tenga cupo.', 'Imprevistos', 'e'],
    ['recogido', 'Sacar de la ruta al que ya se recogió', 'Cada hora, antes de optimizar y de publicar: si un cliente de una ruta que viene ya se recogió antes (por ejemplo, lo metiste a mano en otra ruta) y no le vuelve a tocar, lo saca y te dice por qué, con el recibo. Se puede deshacer. No toca extras, pedidos ni frecuencias de menos de una semana.', 'Rutas', 'e'],
    ['camion', 'Camión que no puede salir', 'Si una falla bloquea un camión (o está en taller), propone pasar su ruta de hoy o del próximo día a otro camión libre que aguante las paradas. El conductor no cambia. Una ruta publicada siempre te la pide. Si no hay camión libre, alerta urgente.', 'Imprevistos', 'e', 1],
    ['extras', 'Extras e inspecciones', 'Solo si una ruta ya pasa por su zona y tiene cupo. Si no, te avisa.', 'Solicitudes', 'e'],
    ['mantenimiento', 'Mantenimiento, documentos e inspecciones del mes', 'Agenda lo que vence y, del 1 al 5 de cada mes, prepara las inspecciones para el correo de abajo.', 'Flota', 'e'],
    ['insumos', 'Insumos bajo el mínimo', 'Solo te avisa: la requisición la envías tú por el flujo de siempre.', 'Flota', 'e'],
    ['aprendido', 'Aprender de la calle', 'Con el GPS de la tablet y las llegadas: tiempos reales entre clientes, clientes y zonas que se atrasan, y el orden que prefiere el conductor. Lo deja en «Aprendido»; el orden solo se usa si dices «Usar». Revisa solo cada noche.', 'Aprendizaje', 'e']
  ];
  function seg(k, val, ops, dis) { return '<div class="eco-seg" data-k="' + k + '">' + ops.map(function (o) { return '<button type="button" data-v="' + o[0] + '" class="' + (val === o[0] ? 'on ' + o[0] : '') + '"' + (dis ? ' disabled' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'; }
  var NIV = [['solo', 'Hace solo'], ['pide', 'Me pide'], ['no', 'No']];
  function panelHtml() {
    var C = AS_EDIT || {}, e = C.eco || {}, T = (AS && AS.eco && AS.eco.tareas) || {}, est = e.estado || (C.on ? 'encendido' : 'apagado');
    var pend = (e.porConfirmar || []);
    var marca = function (k) { return pend.indexOf(k) >= 0 ? ' <span class="eco-tag am">Por llenar</span>' : ''; };
    var pausado = est === 'pausa' && e.pausaHasta && e.pausaHasta > ahoraPanama();
    var txt = est === 'apagado' ? 'Apagado: no arma, no mueve ni publica. Lo que ya hizo se queda.' : est === 'pausa' ? (pausado || !e.pausaHasta ? 'En pausa hasta ' + esc(cuandoTxt(e.pausaHasta)) + ': no toca ninguna ruta. Lo que ya hizo queda igual.' : 'La pausa terminó: ya trabaja solo.')
      : 'Encendido. Corre con su reloj: ' + esc(h12(C.hora || '06:00')) + ' arma, ' + esc(h12(C.congelar || '16:00')) + ' publica y te manda el reporte a las ' + esc(h12((e.reporte || {}).hora || '06:00'));
    var h = '<div class="eco-card" id="eco-panel"><div class="eco-h"><div class="eco-mini">' + cara(est === 'encendido' ? 'trab' : 'pausa') + '</div><div><h2>' + esc(NOMBRE) + ' · Agente de Logística</h2><p class="s">Decide dentro de estos límites, deja escrito por qué y te reporta. Reemplaza al asistente de rutas: sus reglas siguen abajo, en «Cómo arma las rutas». Lo que hace llega a la <a href="#" onclick="Eco3133.bandeja();return false">Bandeja › Eco</a> y al Buzón.</p></div></div>' +
      '<div class="eco-f"><div><b>Interruptor general</b><small>' + txt + (e.estadoPor ? ' <span class="eco-gris">· ' + esc(e.estadoPor) + (e.estadoEn ? ', ' + esc(e.estadoEn) : '') + '</span>' : '') + '</small></div>' +
      '<div class="eco-seg eco-int"><button type="button" class="' + (est === 'encendido' || (est === 'pausa' && !pausado && e.pausaHasta) ? 'on solo' : '') + '" onclick="Eco3133.interruptor(\'encendido\')">Encendido</button><button type="button" class="' + (est === 'pausa' && (pausado || !e.pausaHasta) ? 'on pide' : '') + '" onclick="Eco3133.pausar()">En pausa</button><button type="button" class="' + (est === 'apagado' ? 'on no' : '') + '" onclick="Eco3133.interruptor(\'apagado\')">Apagado</button></div></div>' +
      '<div class="eco-f"><div><b>Lo que nunca hace</b><small>Cambiar una ruta que ya salió · tocar días que tomaste a mano, recurrentes, días fijos u horarios estrictos · escribir a un cliente sin una regla aprobada · enviar una requisición · cobros, facturas y propuestas. Lo que nunca mueve de día sigue en «Cómo arma las rutas».</small></div></div></div>';
    h += '<div class="eco-card"><h2>Qué hace ' + esc(NOMBRE) + '</h2><p class="s">Cada tarea en «Hace solo», «Me pide» (te deja la propuesta en la Bandeja y el Buzón con Aprobar y Rechazar) o «No». Las de las fases siguientes guardan su modo y empiezan a trabajar cuando se instale su fase.</p>' +
      FILAS.map(function (x) {
        var k = x[0], v, ops = NIV, tag;
        if (x[4] === 'p') v = (C.permisos || {})[k];
        else if (x[4] === 'ped') { v = C.pedidas === 'solo' ? 'solo' : 'pide'; ops = NIV.slice(0, 2); }
        else { v = (e.modos || {})[k]; if (k === 'insumos') ops = [['pide', 'Me avisa'], ['no', 'No']]; if (k === 'aprendido') ops = [['pide', 'Me propone'], ['no', 'No']]; }
        /* 3.134: las tareas que ya trabajan dicen «Activa»; las demás, la fase en que llegan */
        tag = x[4] === 'e' && (T[k] || {}).activa ? '<span class="eco-tag v">Activa</span>' : x[4] !== 'e' || x[5] ? '<span class="eco-tag v">Ya existía</span>' : (T[k] || {}).activa ? '<span class="eco-tag v">Activa</span>' : '<span class="eco-tag am">Llega en la fase ' + ((T[k] || {}).fase || 2) + '</span>';
        return '<div class="eco-f"><div><b>' + esc(x[1]) + '<span class="eco-tag">' + x[3] + '</span>' + tag + '</b><small>' + esc(x[2]) + (k === 'aprendido' && (T[k] || {}).activa ? ' <a href="#" onclick="Eco3133.aprender();return false">Revisar ahora</a>' : '') + '</small></div>' + seg((x[4] === 'p' ? 'perm.' : x[4] === 'ped' ? 'ped.' : 'modo.') + k, v, ops) + '</div>';
      }).join('') +
      '<div class="eco-f eco-off"><div><b>Avisar a los clientes de su recolección<span class="eco-tag">Pendiente</span><span class="eco-tag v">Ya existía</span></b><small>Mandar algo a un cliente siempre pide tu sí. El WhatsApp automático está en estudio.</small></div>' + seg('x', 'no', NIV, true) + '</div></div>';
    var li = e.limites || {}, ve = e.vencidos || {}, re = e.reporte || {}, al = e.alertas || {}, ins = e.inspecciones || {};
    var num = function (id, v, mn, mx, st) { return '<input class="eco-in" type="number" id="' + id + '" value="' + esc(v) + '" min="' + mn + '" max="' + mx + '"' + (st ? ' step="' + st + '"' : '') + '>'; };
    h += '<div class="eco-card"><h2>Límites</h2><p class="s">Hasta dónde puede llegar solo.</p>' +
      '<div class="eco-f"><div><b>Paradas que puede mover por día</b><small>Si necesita mover más, te lo pide.</small></div><div>' + num('eco-mov', li.moverDia, 0, 30) + ' paradas</div></div>' +
      '<div class="eco-f"><div><b>Distancia para meter una extra o inspección</b><small>Desde el recorrido de una ruta que ya pasa por su zona (fase 4).</small></div><div>' + num('eco-km', li.kmExtra, 0, 30, '0.5') + ' km</div></div>' +
      '<div class="eco-f"><div><b>Alertas repetidas</b><small>Del mismo asunto, como máximo una cada:</small></div><div>' + num('eco-alh', li.alertaHoras, 1, 24) + ' horas</div></div>' +
      '<div class="eco-f"><div><b>Vencidos que mete en ruta</b><small>Solo clientes activos con contrato vigente (lo decidiste el 16 dic). Desde estos días de atraso y hasta el máximo' + ((T.vencidos || {}).activa ? '' : ' (fase 2)') + '.</small></div><div>de ' + num('eco-vmin', ve.minDias, 1, 120) + ' a ' + num('eco-vmax', ve.maxDias, 1, 365) + ' días</div></div></div>';
    h += '<div class="eco-card"><h2>Reporte y alertas por correo</h2><p class="s">Desde noreply@ecovsaapp.com, la misma línea de los recibos. Sin correo escrito, no se envía nada.</p>' +
      '<div class="eco-f"><div><b>Reporte diario</b><small>La ruta de hoy: camión, salida y regreso, lo que decidió, lo que debes revisar y cada parada con su motivo. Al final, lo que espera tu sí.</small></div><div class="eco-c"><label class="eco-ck"><input type="checkbox" id="eco-rep-on"' + (re.activo !== false ? ' checked' : '') + '> Enviar a las</label> <input class="eco-in t" type="time" id="eco-rep-h" value="' + esc(re.hora || '06:00') + '"></div></div>' +
      '<div class="eco-f"><div><b>A quién le llega el reporte' + marca('reporte.para') + '</b><small>Uno o varios correos, separados por coma.</small></div><input class="eco-in w" id="eco-rep-para" placeholder="tu correo" value="' + esc((re.para || []).join(', ')) + '"></div>' +
      '<div class="eco-f"><div><b>A quién le llegan las alertas urgentes' + marca('alertas.para') + '</b><small>Cuando no pueda resolver algo solo: un camión bloqueado sin reemplazo, la ruta de mañana que pasa del tope o que a las 5:00 p. m. sigue en borrador. Un solo correo y como máximo uno cada 2 horas por asunto. Si lo dejas vacío, solo salen en la Bandeja y el Buzón.</small></div><input class="eco-in w" id="eco-al-para" placeholder="correo para alertas" value="' + esc((al.para || []).join(', ')) + '"></div>' +
      '<div class="eco-f"><div><b>Correo para las inspecciones del mes' + marca('inspecciones.correo') + '</b><small>Del 1 al 5 de cada mes Eco prepara las inspecciones para este correo (fase 5).</small></div><input class="eco-in w" id="eco-insp" placeholder="correo de inspecciones" value="' + esc(ins.correo || '') + '"></div>' +
      '<div class="eco-f"><div><b>Diseño del correo</b><small>Cómo se ve el reporte (y las alertas). Toca uno para verlo con lo de hoy; se guarda con «Guardar».</small></div><div class="eco-c">' +
        [['ruta', 'Ruta del día'], ['lista', 'Lista'], ['corto', 'Corto'], ['tabla', 'Tabla']].map(function (o) { return '<label class="eco-ck"><input type="radio" name="eco-rep-est" value="' + o[0] + '"' + ((re.estilo || 'ruta') === o[0] ? ' checked' : '') + ' onchange="Eco3133.reporte(false,\'' + o[0] + '\')"> ' + o[1] + '</label>'; }).join(' ') + '</div></div>' +
      '<div class="eco-f"><div><b>Ver el reporte</b><small>Así se vería hoy. ' + (AS && AS.esAdmin ? 'También puedes mandarte una prueba.' : '') + '</small></div><div class="eco-c"><button type="button" class="pl-btn" onclick="Eco3133.reporte()">Ver el reporte de hoy</button>' + (AS && AS.esAdmin ? '<button type="button" class="pl-btn" onclick="Eco3133.reporte(true)">Enviar prueba</button>' : '') + '</div></div></div>';
    h += '<div class="eco-card" id="eco-mascota"></div>';
    h += '<div class="eco-sep"><b>Cómo arma las rutas</b><span>Las reglas que ya tenía el asistente de rutas, conservadas tal cual y ahora de ' + esc(NOMBRE) + '. Se guardan con el botón «Guardar» de siempre.</span></div>';
    return h;
  }
  function pintarMascotaPanel() {
    var d = $('eco-mascota'); if (!d) return;
    var m = modo();
    d.innerHTML = '<div class="eco-h"><div class="eco-mini">' + cara('trab') + '</div><div><h2>La mascota</h2><p class="s">' + esc(NOMBRE) + ', la gotita: trabajando, alerta y en pausa. Aparece cuando tiene algo para ti y se esconde sola.</p></div></div>' +
      '<div class="eco-f"><div><b>Cuándo aparece</b><small>«Sola» = sale cuando hay una alerta o algo que espera tu sí, y se esconde cuando no queda nada (deja una pestañita verde en el borde para llamarla). Vale para este equipo.</small></div>' +
      '<div class="eco-seg" id="eco-masc-modo">' + [['sola', 'Sola'], ['siempre', 'Siempre'], ['oculta', 'Oculta']].map(function (o) { return '<button type="button" class="' + (m === o[0] ? 'on solo' : '') + '" onclick="Eco3133.mascota(\'modo\',\'' + o[0] + '\')">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="eco-f"><div><b>Dónde se queda</b><small>Arrástrala a donde no estorbe; recuerda el lugar en este equipo.</small></div><div class="eco-c"><div class="eco-seg"><button type="button" class="' + (!P.fija ? 'on solo' : '') + '" onclick="Eco3133.mascota(\'fija\',false)">Se puede mover</button><button type="button" class="' + (P.fija ? 'on solo' : '') + '" onclick="Eco3133.mascota(\'fija\',true)">Fija</button></div><button type="button" class="pl-btn" onclick="Eco3133.mascota(\'lugar\')">Volver a su lugar</button></div></div>';
  }
  var RENOMBRAR = [[/Asistente de rutas/g, 'Cómo arma las rutas'], [/Más tareas para el asistente/g, 'Más tareas'], [/\b[Ee]l asistente\b/g, NOMBRE], [/\bdel asistente\b/g, 'de ' + NOMBRE], [/\bal asistente\b/g, 'a ' + NOMBRE],
    [/en el globito de abajo a la derecha/gi, 'en el Buzón y el reporte diario'], [/Me lo deja en el globito/g, 'Me lo deja en el Buzón'], [/en el globito/g, 'en el Buzón'], [/Reglas del planificador/g, NOMBRE + ' · Agente de Logística']];
  function renombrar(raiz) {
    if (!raiz) return; var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n, L = [];
    while ((n = w.nextNode())) if (/asistente|globito|Reglas del planificador/i.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('.eco-card,.eco-sep'))) L.push(n);
    L.forEach(function (n) { var v = n.nodeValue; RENOMBRAR.forEach(function (t) { v = v.replace(t[0], t[1]); }); if (v !== n.nodeValue) n.nodeValue = v; });
  }
  if (typeof asPintar_ === 'function') asPintar_ = (function (o) { return function () {
    var r = o.apply(this, arguments);
    try {
      var c = $('as-cuerpo'); if (!c || !AS || !AS.eco || !AS_EDIT || !AS_EDIT.eco) return r;   /* servidor 3.132: sin cambios */
      var v = c.querySelector('.p42-volver'), h = panelHtml();
      if (v) v.insertAdjacentHTML('afterend', h); else c.insertAdjacentHTML('afterbegin', h);
      pintarMascotaPanel();
      [].forEach.call(c.querySelectorAll('#eco-panel ~ .eco-card .eco-seg[data-k], .eco-card .eco-seg[data-k]'), function (s) {
        [].forEach.call(s.querySelectorAll('button'), function (b) { b.onclick = function () { if (b.disabled) return; [].forEach.call(s.querySelectorAll('button'), function (x) { x.className = ''; }); b.className = 'on ' + b.getAttribute('data-v'); }; });
      });
      /* lo que ya no va abajo: el piloto, los permisos, «Lo que hizo» y «Más tareas» */
      var top = c.querySelector('.as-top'); if (top) { var pil = top.querySelector('.as-pil'); if (pil) pil.style.display = 'none'; var p = top.querySelector('p'); if (p) p.textContent = 'Las mismas reglas del asistente de rutas, conservadas tal cual. El encendido y los permisos pasaron arriba; lo que hizo pasó a la Bandeja › Eco, con su Deshacer.'; }
      [].forEach.call(c.querySelectorAll('#as-nav button'), function (b) { if (/^(p|h|m)$/.test(b.getAttribute('data-as'))) b.style.display = 'none'; });
      ['as-p', 'as-h', 'as-m'].forEach(function (id) { var s = $(id); if (s) s.style.display = 'none'; });
      var g = $('as-g'); if (g) [].forEach.call(g.querySelectorAll('.as-f'), function (f) {
        var t = (f.querySelector('b') || {}).textContent || '';
        if (/^Piloto/.test(t)) f.style.display = 'none';
        if (/^Cómo te cuenta/.test(t)) { var cc = f.querySelector('.c'); if (cc) cc.innerHTML = '<span class="eco-gris">Por el Buzón y el reporte diario (arriba)</span>'; }
        if (/^Cuándo trabaja/.test(t)) { var sm = f.querySelector('small'); if (sm) sm.textContent = 'Cada mañana revisa los próximos días y, además, cada vez que entra un cliente o una visita. Ahora con reloj propio: corre aunque nadie abra Logística.'; }
      });
      var ped = $('p44-ped'); if (ped) { var fp = ped.closest('.p44-rf'); if (fp) fp.style.display = 'none'; }
      var am = c.querySelector('.as-av.am'); if (am) renombrar(am);
      renombrar(c);
    } catch (e) { console.warn('[eco3133]', e); }
    return r;
  }; })(asPintar_);
  if (typeof asLeer_ === 'function') asLeer_ = (function (o) { return function () {
    var C = o.apply(this, arguments);
    try {
      if (!C || !C.eco || !$('eco-panel')) return C;
      var e = C.eco, val = function (id) { var x = $(id); return x ? x.value : ''; };
      e.modos = e.modos || {}; e.limites = e.limites || {}; e.vencidos = e.vencidos || {}; e.reporte = e.reporte || {}; e.alertas = e.alertas || {}; e.inspecciones = e.inspecciones || {};
      [].forEach.call(document.querySelectorAll('.eco-card .eco-seg[data-k] button.on'), function (b) {
        var k = b.parentNode.getAttribute('data-k').split('.'), v = b.getAttribute('data-v');
        if (k[0] === 'perm') C.permisos[k[1]] = v; else if (k[0] === 'modo') e.modos[k[1]] = v; else if (k[0] === 'ped') { C.pedidas = v; var s = $('p44-ped'); if (s) s.value = v; }
      });
      e.limites.moverDia = Number(val('eco-mov')); e.limites.kmExtra = Number(val('eco-km')); e.limites.alertaHoras = Number(val('eco-alh'));
      e.vencidos.minDias = Number(val('eco-vmin')); e.vencidos.maxDias = Number(val('eco-vmax'));
      e.reporte.activo = !!($('eco-rep-on') || {}).checked; e.reporte.hora = val('eco-rep-h') || e.reporte.hora;
      e.reporte.para = val('eco-rep-para'); var est = document.querySelector('input[name=eco-rep-est]:checked'); if (est) e.reporte.estilo = est.value; e.alertas.para = val('eco-al-para'); e.inspecciones.correo = val('eco-insp');
      delete e.estado; delete e.pausaHasta; delete e.interruptor;
    } catch (er) { console.warn('[eco3133]', er); }
    return C;
  }; })(asLeer_);
  /* el p44 lee su select después de nosotros: que quede igual al «Qué hace Eco» */
  E.reporte = function (enviar, estilo) {
    if (!estilo && !enviar) { var r0 = document.querySelector('input[name=eco-rep-est]:checked'); if (r0) estilo = r0.value; }
    var ver = function () {
      llamar('api_ecoReporte', [enviar ? { enviar: true } : estilo ? { estilo: estilo } : {}], function (r) {
        if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo'); return; }
        if (enviar) { aviso(r.correo && r.correo.ok ? 'Prueba enviada a ' + (r.para || []).join(', ') + '.' : ((r.correo && r.correo.error) || 'No se pudo confirmar el envío.')); return; }
        var d = $('eco-correo'); if (!d) { d = document.createElement('div'); d.id = 'eco-correo'; document.body.appendChild(d); d.onclick = function (ev) { if (ev.target === d) d.classList.remove('ver'); }; }
        /* «Para»: lo que está escrito en el panel, aunque todavía no se haya guardado */
        var guardado = (r.para || []).join(', '), escrito = String(($('eco-rep-para') || {}).value || '').split(/[;,\s]+/).filter(Boolean).join(', ');
        var para = escrito || guardado;
        var nota = escrito && escrito !== guardado ? ' <span style="color:#8a6100">(escrito en el panel: se guarda con «Guardar»)</span>' : '';
        d.innerHTML = '<div class="m"><div class="cab">De: ECOVSA · Eco &lt;noreply@ecovsaapp.com&gt;<br>Para: ' + esc(para || '(sin correo todavía: escríbelo en el panel)') + nota + '<br>Asunto: ' + esc(r.asunto) + '<button class="x" aria-label="Cerrar" onclick="this.closest(\'#eco-correo\').classList.remove(\'ver\')">×</button></div><iframe sandbox="allow-same-origin" title="Vista previa del reporte"></iframe></div>';
        /* 3.133b: los enlaces del correo no navegan dentro de la vista previa (antes «Abrir la Bandeja» cargaba Logística adentro).
           Sin scripts en el marco; la página de arriba atiende el clic. */
        var fr = d.querySelector('iframe');
        fr.onload = function () {
          try {
            fr.contentDocument.addEventListener('click', function (ev) {
              var a = ev.target.closest && ev.target.closest('a'); if (!a) return;
              ev.preventDefault();
              var href = a.getAttribute('href') || '';
              if (/#bandeja-eco/.test(href)) { d.classList.remove('ver'); E.bandeja(); }
              else if (/#eco=/.test(href)) { d.classList.remove('ver'); E.abrir(decodeURIComponent(href.split('#eco=')[1])); }
              else if (/^https:\/\//.test(href)) window.open(href, '_blank', 'noopener');
            });
          } catch (e) { }
        };
        fr.srcdoc = r.html || ''; d.classList.add('ver');
      });
    };
    if (!enviar) return ver();
    asGuardar_(function () { asCargar_(); ver(); });
  };

  /* ── el Inicio: «Piloto» → Eco ── */
  if (window.I40 && typeof I40.semana === 'function') I40.semana = (function (o) { return function () {
    var h = o.apply(this, arguments);
    if (!E.b) return h;
    var st = E.b.estado === 'apagado' ? 'Eco apagado · las rutas se arman a mano' : E.b.pausado ? 'Eco en pausa hasta ' + cuandoTxt(E.b.pausaHasta) : 'Eco encendido · arma y acomoda las rutas solo' + (window.AS_EST && AS_EST.congelar ? ' · publica la de mañana a las ' + h12(AS_EST.congelar) : '');
    return h.replace(/(<div class="i40-asis[^"]*"><i><\/i>)[^<]*/, '$1' + esc(st));
  }; })(I40.semana);
  /* el globito viejo de la pastilla: lo reemplaza la mascota */
  if (typeof asGlobito_ === 'function') asGlobito_ = (function (o) { return function () { if (E.listo) return; return o.apply(this, arguments); }; })(asGlobito_);

  /* ── cuándo se actualiza ── */
  if (typeof cargarSolicitudes === 'function') cargarSolicitudes = (function (o) { return function () { var r = o.apply(this, arguments); cargar(); return r; }; })(cargarSolicitudes);
  var mt = mostrarTab;
  mostrarTab = function (t) { var r = mt.apply(this, arguments); if (t === 'solicitudes' || t === 'hub') cargar(); return r; };
  setInterval(function () { if (!document.hidden) cargar(); }, 120000);
  var intentos = 0, arranque = setInterval(function () {
    if (supervisor()) { clearInterval(arranque); cargar(function () { if (/#bandeja-eco/.test(location.hash)) E.bandeja(); else if (/#eco=/.test(location.hash)) E.abrir(decodeURIComponent(location.hash.split('#eco=')[1])); }); }
    else if (++intentos > 600) clearInterval(arranque);
  }, 1000);
})();
