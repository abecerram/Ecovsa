/* ECOVSA 3.120 · Calendario de Logística: la ficha de cada ruta, los permisos y la sesión.
   Desde 3.185 el mes, la semana y el día los dibuja calendario-mes.js con lo que aquí se comparte en CL3120. */
(function () {
  'use strict';
  if (typeof CAL38 === 'undefined' || typeof cal38Cargar_ !== 'function') return;
  var originalLoad = cal38Cargar_;
  var state = { session: '', detailSeq: 0, days: Object.create(null), pending: Object.create(null), modal: null, selected: null, routes: [], filter: 'all', stop: null, telemetry: null, telemetryAt: 0, opener: null, timer: null };
  function text(v) { return String(v == null ? '' : v); }
  function escape(v) { return text(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function array(v) { return Array.isArray(v) ? v : []; }
  function finite(v) { return v !== null && v !== '' && Number.isFinite(Number(v)); }
  function num(v) { return Number(v) || 0; }
  function allowed() { return typeof PIN !== 'undefined' && !!PIN && typeof vistaLogistica_ === 'function' && vistaLogistica_(); }
  function session() { return text(typeof PIN === 'undefined' ? '' : PIN) + '|' + text((window.USUARIO || {}).nombre) + '|' + text((window.USUARIO || {}).rol); }
  function guard() {
    var sig = session();
    if (sig !== state.session) { state.detailSeq++; state.days = Object.create(null); state.pending = Object.create(null); state.telemetry = null; state.telemetryAt = 0; state.session = sig; CAL38.r = null; clean(); close(); }
    if (!allowed()) { state.days = Object.create(null); state.pending = Object.create(null); state.telemetry = null; state.stops = null; CAL38.r = null; clean(); close(); var old = document.querySelector('#cal38.cal3120'); if (old) old.replaceChildren(); return false; }
    return true;
  }
  function clean() { if (window.CALM) CALM.limpia(); }
  function today() { return text(CAL38.r && CAL38.r.hoy) || hoyISO(); }
  function date(v) { return new Date(text(v) + 'T12:00:00'); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function longDate(v) { var d = date(v); return isNaN(d) ? text(v) : d.toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function clock(t) { return new Date(t).toLocaleTimeString('es-PA', { timeZone: 'America/Panama', hour: '2-digit', minute: '2-digit', hour12: false }); }
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function icon(name) { return typeof mkSvg_ === 'function' ? mkSvg_(name) : ''; }
  function same(a, b) { return text(a.fecha) === text(b.fecha) && text(a.rutaId) === text(b.rutaId) && text(a.conductor) === text(b.conductor) && (!a.vehiculo || !b.vehiculo || text(a.vehiculo) === text(b.vehiculo)); }
  function active() { var e = document.getElementById('pantalla-agenda'); return !!(e && e.classList.contains('activa') && allowed()); }
  function markActive() { document.body.classList.toggle('cl3120-active', active()); }
  function call(name, args) {
    return new Promise(function (resolve, reject) {
      var complete = false, timer = setTimeout(function () { finish(new Error('La consulta tardó demasiado. Vuelve a intentar.')); }, 20000);
      function finish(error, value) { if (complete) return; complete = true; clearTimeout(timer); if (error) reject(error); else resolve(value); }
      try { var run = google.script.run.withSuccessHandler(function (r) { finish(null, r); }).withFailureHandler(function () { finish(new Error('No se pudo consultar. Comprueba la conexión y vuelve a intentar.')); }); run[name].apply(run, args); } catch (e) { finish(new Error('No se pudo iniciar la consulta. Vuelve a intentar.')); }
    });
  }
  function checkResponse(r) {
    if (!r || r.ok !== true) { var e = new Error(text(r && r.error) || 'No se pudo cargar la información.'); e.login = !!(r && r.requiereLogin); e.denied = !!(r && r.ok === false); throw e; }
    return r;
  }
  function authorizedError(e) { if (!e.login && !e.denied) return; state.days = Object.create(null); state.pending = Object.create(null); state.telemetry = null; CAL38.r = null; close(); if (allowed() && window.CALM) CALM.error(e.message); }
  function button(action, label, extra, cls) { return '<button type="button" class="cl3120-button ' + (cls || '') + '" data-cl3120="' + action + '" ' + (extra || '') + '>' + label + '</button>'; }
  function routeLabel(r) { return text(r.vehiculo) || text(r.conductor) || 'Ruta sin vehículo'; }
  function routeStatus(r) { if (r.borrador) return ['pending', 'Borrador']; if (num(r.total) > 0 && num(r.completadas) >= num(r.total)) return ['done', 'Completada']; if (r.fecha > today()) return ['pending', 'Programada']; if (/cerr|termin/i.test(text(r.estadoRuta))) return ['pending', 'Cerrada']; return r.fecha === today() ? ['active', 'En curso'] : ['pending', 'Pendiente']; }
  function animate(el, source) {
    if (!el || reduced() || !el.animate) return;
    var rect = el.getBoundingClientRect(), dx = source ? (source.left + source.width / 2 - (rect.left + rect.width / 2)) * .18 : 0, dy = source ? (source.top + source.height / 2 - (rect.top + rect.height / 2)) * .18 : 16;
    el.animate([{ opacity: .2, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.95)' }, { opacity: 1, transform: 'translate(0,0) scale(1)' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function getDay(f, force) {
    if (!force && state.days[f] && Date.now() - state.days[f].at < 30000) return Promise.resolve(state.days[f].r);
    if (state.pending[f]) return state.pending[f];
    var sig = state.session;
    var p = call('api_agenda', [PIN, null, f, f]).then(checkResponse).then(function (r) { if (session() !== sig || !allowed()) throw new Error('La sesión cambió. Vuelve a abrir la ruta.'); state.days[f] = { at: Date.now(), r: r }; return r; }).finally(function () { if (state.pending[f] === p) delete state.pending[f]; });
    state.pending[f] = p; return p;
  }
  function telemetry(f, force) {
    if (f !== today() || !/^(admin|supervisor|gerente)$/.test(text((window.USUARIO || {}).rol))) return Promise.resolve(null);
    if (!force && state.telemetry && Date.now() - state.telemetryAt < 20000) return Promise.resolve(state.telemetry);
    var sig = state.session;
    return call('api_ubiMapa', [PIN]).then(function (r) {
      if (session() !== sig || !allowed() || !r || !r.ok || r.hoy !== f) return null;
      /* Keep only status evidence; coordinates and traces are not retained. */
      var result = array(r.camiones).map(function (c) { return { rutaId: text(c.rutaId), cerrada: !!c.cerrada, sinSenal: !!c.sinSenal, hace: c.hace, destino: text(c.destino), llegadas: array(c.llegadas).filter(function (e) { return finite(e.hace) && Number(e.hace) >= 0; }).map(function (e) { return { cliente: text(e.cliente), hace: Number(e.hace) }; }) }; });
      state.telemetry = result; state.telemetryAt = Date.now(); return result;
    }).catch(function () { return null; });
  }
  function normalizeStops(r, trucks) {
    var truck = array(trucks).find(function (c) { return c.rutaId && c.rutaId === text(r.rutaId) && !c.cerrada && !c.sinSenal && finite(c.hace) && Number(c.hace) >= 0 && Number(c.hace) <= 600; });
    var arrival = truck && truck.llegadas.slice().sort(function (a, b) { return a.hace - b.hace; })[0];
    return array(r.paradas).map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return num(a.p.orden) - num(b.p.orden) || a.i - b.i; }).map(function (entry, i) {
      var p = entry.p, done = p.hecha === true, hi = text(p.horaInicio), hf = text(p.horaFinal), closed = /cerr|termin/i.test(text(r.estadoRuta)), status = done ? 'done' : r.fecha === today() && !closed && hi && !hf ? 'active' : 'pending', source = '';
      if (!done && !closed && r.fecha === today() && arrival && arrival.cliente === text(p.clienteId) && truck.destino === arrival.cliente && arrival.hace <= 14400 && !hf) { status = 'active'; if (!hi) hi = clock(state.telemetryAt - arrival.hace * 1000); source = 'Llegada registrada por el conductor'; }
      return { n: i + 1, name: text(p.nombre || p.cliente) || 'Cliente ' + text(p.clienteId), status: status, arrival: hi, end: hf, kg: done && finite(p.totalKg) ? Number(p.totalKg) : null, receipt: text(p.recibo), source: source, extra: !!p.fueraDeRuta };
    });
  }
  function modal() {
    if (state.modal && state.modal.isConnected) return state.modal;
    var d = document.createElement('dialog'); d.className = 'cl3120-dialog'; d.id = 'cl3120-dialog'; d.setAttribute('aria-labelledby', 'cl3120-modal-title');
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    d.addEventListener('click', function (e) { if (e.target === d) { var box = d.getBoundingClientRect(); if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close(); } else clickModal(e); });
    d.addEventListener('close', function () { if (!d.open) cleanupModal(); }); document.body.appendChild(d); state.modal = d; return d;
  }
  function cleanupModal() { clearTimeout(state.timer); state.timer = null; state.selected = null; state.detailSeq++; if (state.opener && state.opener.isConnected) state.opener.focus({ preventScroll: true }); }
  function close() { if (state.modal && state.modal.open) state.modal.close(); cleanupModal(); }
  function showLoading(title) {
    var d = modal(); d.innerHTML = '<div class="cl3120-sheet"><div class="cl3120-modal-simple"><h2 id="cl3120-modal-title">' + escape(title) + '</h2>' + button('close', icon('x'), 'aria-label="Cerrar ficha"') + '</div><div class="cl3120-empty" role="status">Cargando paradas…</div></div>';
    if (!d.open) d.showModal();
  }
  function openRoute(summary, opener, force) {
    if (!guard()) return;
    if (opener) state.opener = opener;
    var source = opener && opener.getBoundingClientRect(), changed = !state.selected || !same(state.selected, summary), sig = state.session;
    state.selected = summary; CAL38.sel = summary.fecha; if (changed) { state.filter = 'all'; state.stop = null; }
    var seq = ++state.detailSeq; clearTimeout(state.timer);
    if (changed || !state.modal || !state.modal.open) showLoading(routeLabel(summary));
    else { var refresh = state.modal.querySelector('[data-cl3120="detail-refresh"]'); if (refresh) refresh.disabled = true; }
    Promise.all([getDay(summary.fecha, force), telemetry(summary.fecha, force)]).then(function (results) {
      if (session() !== sig || !allowed()) { guard(); close(); return; } if (seq !== state.detailSeq || !state.modal.open) return;
      state.routes = array(results[0].dias); var matches = state.routes.filter(function (r) { return same(r, summary); });
      if (matches.length !== 1) throw new Error(matches.length ? 'La ruta no se puede identificar de forma única. Actualiza el calendario.' : 'La ruta cambió o ya no está disponible. Actualiza el calendario.');
      state.selected = matches[0]; state.stops = normalizeStops(state.selected, results[1]); state.detailUpdated = Date.now(); state.detailError = ''; paintDetail();
      if (changed) { animate(state.modal.querySelector('.cl3120-sheet'), source); state.modal.querySelector('[data-cl3120="close"]')?.focus({ preventScroll: true }); }
    }).catch(function (e) { if (session() !== sig || seq !== state.detailSeq || !state.modal || !state.modal.open) return; authorizedError(e); if (e.login || e.denied) return; state.detailError = e.message; state.stops = null; paintDetail(); }).finally(function () {
      if (session() === sig && seq === state.detailSeq && state.modal && state.modal.open && summary.fecha === today()) state.timer = setTimeout(function () { if (active() && !document.hidden && state.selected) openRoute(state.selected, null, true); }, 30000);
    });
  }
  function paintDetail() {
    if (!state.modal || !state.modal.open || !state.selected || !allowed()) return;
    var r = state.selected, stops = array(state.stops), done = stops.filter(function (p) { return p.status === 'done'; }).length, running = stops.filter(function (p) { return p.status === 'active'; }), pending = stops.length - done - running.length;
    var peers = state.routes.filter(function (x) { return x.fecha === r.fecha; }), idx = peers.indexOf(r), scroll = state.modal.querySelector('.cl3120-detail-scroll'), scrollTop = scroll ? scroll.scrollTop : 0;
    var h = '<div class="cl3120-sheet"><div class="cl3120-modal-head"><div class="cl3120-modal-top"><span>' + escape(longDate(r.fecha)) + '</span><div>' + button('detail-refresh', icon('renovar') + ' Actualizar') + button('close', icon('x'), 'aria-label="Cerrar ficha de ruta"') + '</div></div><div class="cl3120-modal-title"><h2 id="cl3120-modal-title">' + escape(routeLabel(r)) + '</h2><span class="cl3120-badge">' + escape(routeStatus(r)[1]) + '</span></div><div class="cl3120-modal-sub">' + escape(r.conductor || 'Sin conductor') + (r.vehiculo ? ' · ' + escape(r.vehiculo) : '') + '</div>';
    if (peers.length > 1) h += '<div class="cl3120-peers">' + button('peer', icon('atras'), 'data-step="-1" aria-label="Ruta anterior del día"') + '<span>' + (idx + 1) + ' de ' + peers.length + ' rutas</span>' + button('peer', icon('flecha'), 'data-step="1" aria-label="Ruta siguiente del día"') + '</div>';
    h += '<div class="cl3120-counts"><span><b>' + done + '</b> realizadas</span><span><b>' + running.length + '</b> en atención</span><span><b>' + pending + '</b> pendientes</span></div>';
    h += '<div class="cl3120-progress" aria-label="Estado de las paradas">' + stops.map(function (p) { return button('jump', '', 'data-stop="' + p.n + '" aria-label="Ver parada ' + p.n + ', ' + escape(p.name) + ', ' + escape(statusName(p.status)) + '"', p.status); }).join('') + '</div></div><div class="cl3120-detail-scroll">';
    if (state.detailError) h += '<div class="cl3120-error" role="alert">' + escape(state.detailError) + button('detail-refresh', 'Reintentar') + '</div>';
    else {
      running.forEach(function (p) { h += button('jump', '<span>' + icon('visita') + '</span><span><small>En atención · parada ' + p.n + ' de ' + stops.length + '</small><b>' + escape(p.name) + '</b><small>Llegada registrada · ' + escape(p.arrival) + '</small></span><span>↓</span>', 'data-stop="' + p.n + '"', 'cl3120-current'); });
      h += '<div class="cl3120-filters" aria-label="Filtrar paradas">';
      [['all', 'Todas', stops.length], ['active', 'En atención', running.length], ['pending', 'Pendientes', pending], ['done', 'Realizadas', done]].forEach(function (s) { h += button('filter', escape(s[1]) + '<small>' + s[2] + '</small>', 'data-filter="' + s[0] + '" aria-pressed="' + (state.filter === s[0]) + '"'); });
      h += '</div><div class="cl3120-stops">'; var shown = stops.filter(function (p) { return state.filter === 'all' || state.filter === p.status; });
      shown.forEach(function (p) {
        var open = state.stop === p.n, meta = p.status === 'done' ? [p.arrival, p.end].filter(Boolean).join('–') + (p.kg !== null ? ' · ' + p.kg.toLocaleString('es-PA') + ' kg' : '') : p.arrival ? 'Llegada ' + p.arrival : 'Sin llegada registrada en el servidor';
        h += '<article class="cl3120-stop ' + p.status + '" id="cl3120-stop-' + p.n + '">' + button('stop', '<span class="cl3120-stop-number">' + (p.status === 'done' ? icon('check') : p.n) + '</span><span class="cl3120-stop-copy"><b>' + escape(p.name) + '</b><small>' + escape(meta) + '</small></span><span class="cl3120-stop-state ' + p.status + '">' + escape(statusName(p.status)) + '</span><span aria-hidden="true">' + (open ? '⌃' : '⌄') + '</span>', 'data-stop="' + p.n + '" aria-expanded="' + open + '" aria-controls="cl3120-stop-info-' + p.n + '"', 'cl3120-stop-toggle');
        h += '<div id="cl3120-stop-info-' + p.n + '" class="cl3120-stop-info"' + (open ? '' : ' hidden') + '>' + field('Llegada', p.arrival || 'Sin registrar') + field('Salida', p.end || 'Sin registrar') + field('Recolectado', p.kg === null ? 'Sin registrar' : p.kg.toLocaleString('es-PA') + ' kg') + field('Recibo', p.receipt || 'Sin registrar') + (p.source ? field('Origen de llegada', p.source) : '') + (p.extra ? field('Parada', 'Recolectada fuera de la ruta programada') : '') + '</div></article>';
      });
      if (!shown.length) h += '<p class="cl3120-empty">No hay paradas en este estado.</p>';
      h += '</div>';
    }
    h += '<footer class="cl3120-modal-foot">Consultado a las ' + escape(clock(state.detailUpdated || Date.now())) + ' · solo lectura ' + button('help', '?', 'aria-label="Cómo se determinan los estados"') + '<p id="cl3120-state-help" hidden>Realizada: recolección registrada. En atención: llegada registrada, sin recolección finalizada; la ubicación reciente debe seguir señalando esa parada. Las llegadas aún sin sincronizar no se muestran. Esta ficha no modifica la ruta.</p></footer></div></div>';
    state.modal.innerHTML = h;
    if (scrollTop) state.modal.querySelector('.cl3120-detail-scroll').scrollTop = scrollTop;
  }
  function statusName(s) { return { done: 'Realizada', active: 'En atención', pending: 'Pendiente' }[s]; }
  function field(label, value) { return '<div><span>' + escape(label) + '</span><b>' + escape(value) + '</b></div>'; }
  function clickModal(e) {
    var b = e.target.closest('button[data-cl3120]'); if (!b || !guard()) return;
    var act = b.dataset.cl3120;
    if (act === 'close') close();
    else if (act === 'detail-refresh' && state.selected) openRoute(state.selected, null, true);
    else if (act === 'filter') { state.filter = b.dataset.filter; state.stop = null; paintDetail(); state.modal.querySelector('[data-filter="' + state.filter + '"]')?.focus(); }
    else if (act === 'stop' || act === 'jump') { var n = Number(b.dataset.stop); state.stop = act === 'jump' || state.stop !== n ? n : null; if (act === 'jump') state.filter = 'all'; paintDetail(); var node = document.getElementById('cl3120-stop-' + n); node?.querySelector('button')?.focus({ preventScroll: true }); if (act === 'jump') node?.scrollIntoView({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' }); }
    else if (act === 'peer') { var peers = state.routes.filter(function (r) { return r.fecha === state.selected.fecha; }), index = peers.indexOf(state.selected); if (peers.length) openRoute(peers[(index + Number(b.dataset.step) + peers.length) % peers.length], null, false); }
    else if (act === 'help') { var help = document.getElementById('cl3120-state-help'); if (help) help.hidden = !help.hidden; }
  }
  function eventGo(index) {
    var e = array(CAL38.r && CAL38.r.eventos)[index]; if (!e) return;
    close();
    if (e.incId && typeof bq38Ir_ === 'function') bq38Ir_('inc:' + text(e.incId));
    else if (e.tipo === 'mto' || e.tipo === 'doc') mostrarTab('mto');
    else if (e.tipo === 'fum') mostrarTab('fumigacion');
    else if (e.tipo === 'ins') { if (typeof BQ !== 'undefined') BQ.f = 'mer'; mostrarTab('solicitudes'); }
  }
  var originalTab = mostrarTab;
  mostrarTab = function () { var result = originalTab.apply(this, arguments); markActive(); if (!active()) close(); return result; };
  document.addEventListener('keydown', function (e) { if (state.modal && state.modal.open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && active() && state.modal && state.modal.open && state.selected && state.selected.fecha === today()) openRoute(state.selected, null, true); });
  document.addEventListener('DOMContentLoaded', function () { state.session = session(); markActive(); });
  var watcher = new MutationObserver(function () { markActive(); if (!allowed()) { guard(); close(); } else if (!active() && state.modal && state.modal.open) close(); });
  watcher.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  var agenda = document.getElementById('pantalla-agenda'); if (agenda) watcher.observe(agenda, { attributes: true, attributeFilter: ['class'] });
  state.session = session();
  window.CL3120 = { allowed: allowed, session: session, guard: guard, active: active, call: call, checkResponse: checkResponse, authorizedError: authorizedError, clock: clock, openRoute: openRoute, eventGo: eventGo, antes: originalLoad, olvida: function () { state.days = Object.create(null); } };
})();
