/* 3.150 · Eco, el asistente operativo de Logística. Encargo de Álvaro del 25 dic 2026.
   Un solo dibujo (la gota-hoja con lentes) para toda la pantalla, cuatro estados y el panel «Eco · Logística»:
   lo que pide atención, lo que se está preparando y lo que ya se resolvió. Sin conversación de burbujas.
   Servidor: api_ecoConsulta (respuesta al momento o análisis en segundo plano), api_ecoTareas y api_ecoProgramar (api 3.150).
   Los datos de siempre (alertas, propuestas, lo que hizo) los trae eco3133.js, que se carga después de este archivo. */
window.EcoUI = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(c, uno, varios) { return c + ' ' + (c === 1 ? uno : varios); }

  /* ════════ el dibujo ════════
     Los lentes no cambian nunca: armazón #0f2a57 de 3.6 y cristales sin relleno. El estado solo mueve ojos, cejas y boca. */
  var DIBUJO =
    '<path fill="url(#eco-hoja) #35b33d" stroke="none" d="M69 3C63 22 17 41 17 75c0 23.500 19 41 43 41s43-17.500 43-41C103 48 81 32 69 3z"/>' +
    '<path fill="#147a32" fill-opacity=".2" stroke="none" d="M69 3c4 26 21 42 21 70 0 25-15 40-39 42.300 3 .5 6 .7 9 .7 24 0 43-17.500 43-41C103 48 81 32 69 3z"/>' +
    '<path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3.400" stroke-linecap="round" d="M27 62c3-9 9-16 17-22"/>' +
    '<path fill="none" stroke="#147a32" stroke-opacity=".5" stroke-width="2.200" stroke-linecap="round" d="M67.500 17c0 10-2.500 18-7.500 25"/>' +
    '<g class="ec-cejas" fill="none" stroke="#0f2a57" stroke-width="3.400" stroke-linecap="round"><path class="ec-c-pensando" d="M37 50q7-4.500 13-1.500M69 43.500q7-3.500 13 1"/><path class="ec-c-alerta" d="M36.500 48.500 50.500 53M83.500 48.500 69.500 53"/></g>' +
    '<g class="ec-ojos" fill="#0f2a57" stroke="none"><circle class="ec-ojo" cx="44" cy="70" r="4.300"/><circle class="ec-ojo" cx="76" cy="70" r="4.300"/></g>' +
    '<g class="ec-lentes" fill="none" stroke="#0f2a57" stroke-width="3.6" stroke-linecap="round"><circle cx="44" cy="70" r="13"/><circle cx="76" cy="70" r="13"/><path d="M57 68q3-3 6 0M31 67l-6-2M89 67l6-2"/></g>' +
    '<g class="ec-boca" fill="none" stroke="#0f2a57" stroke-width="3.400" stroke-linecap="round"><path class="ec-b-reposo" d="M51 92.500q9 5.500 18 0"/><path class="ec-b-pensando" d="M54 94h13"/><path class="ec-b-listo" d="M48.500 91q11.500 9.500 23 0"/><path class="ec-b-alerta" d="M51 94h18"/></g>' +
    '<path class="ec-destello" fill="#fff" stroke="none" d="M85 52l2.200 5.800 5.800 2.200-5.800 2.200L85 68l-2.200-5.800L77 60l5.800-2.200z"/>';
  var ESTADOS = ['reposo', 'pensando', 'listo', 'alerta'];
  function svg(estado, clase) { return '<svg class="eco-svg' + (clase ? ' ' + clase : '') + '" data-estado="' + (ESTADOS.indexOf(estado) < 0 ? 'reposo' : estado) + '" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + DIBUJO + '</svg>'; }
  /* el degradado va una vez: así todas las copias pintan igual aunque alguna esté oculta */
  function degradado() {
    if ($('eco-hoja') || !document.body) return;
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="eco-hoja" x1=".35" y1="0" x2=".65" y2="1"><stop offset="0" stop-color="#9ee048"/><stop offset=".58" stop-color="#35b33d"/><stop offset="1" stop-color="#147a32"/></linearGradient></defs></svg>');
  }
  if (document.body) degradado(); else document.addEventListener('DOMContentLoaded', degradado);

  /* ════════ sonido: dos tonos cortos hechos aquí, sin archivos ════════ */
  var audio = null;
  function conSonido() { try { return localStorage.getItem('eco_sonido') !== 'no'; } catch (e) { return true; } }
  function sonar(cual) {
    if (!conSonido()) return;
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      audio = audio || new A(); if (audio.state === 'suspended') audio.resume();
      var t = audio.currentTime + .02;
      (cual === 'alerta' ? [440, 349] : [523, 659]).forEach(function (f, i) {
        var o = audio.createOscillator(), g = audio.createGain(), a = t + i * .14;
        o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.05, a + .025); g.gain.exponentialRampToValueAtTime(.0001, a + .3);
        o.connect(g); g.connect(audio.destination); o.start(a); o.stop(a + .32);
      });
    } catch (e) { /* el navegador no deja sonar todavía */ }
  }
  function sonido() { try { localStorage.setItem('eco_sonido', conSonido() ? 'no' : 'si'); } catch (e) { /* sin memoria local */ } if (conSonido()) sonar('listo'); cabecera(); }

  /* ════════ estado ════════
     fijo: lo que dicen los datos (reposo o alerta). paso: lo que dura un momento (pensando, listo). */
  var U = { fijo: 'reposo', paso: '', mensaje: '', cuenta: 0, tareas: {}, externas: {}, resp: [], abierto: false, ocupado: 0, hist: false, armados: {}, prog: {}, base: {}, sabe: [], olvidadas: {}, k: 0 }, tPaso, tPoll, tReloj, volver = null;
  function estado() { return U.ocupado ? 'pensando' : U.paso || U.fijo; }
  function setEstado(e, o) {
    o = o || {}; if (ESTADOS.indexOf(e) < 0) e = 'reposo'; clearTimeout(tPaso);
    if (e === 'pensando' || e === 'listo') { U.paso = e; U.mensaje = o.mensaje || ''; tPaso = setTimeout(function () { U.paso = ''; U.mensaje = ''; pintarEstado(); }, o.dura || (e === 'listo' ? 8000 : 4000)); }
    else { if (e === 'alerta' && U.fijo !== 'alerta' && o.suena) sonar('alerta'); U.fijo = e; U.paso = ''; U.mensaje = o.mensaje || ''; }
    if (o.contador !== undefined) U.cuenta = Math.max(0, Number(o.contador) || 0);
    pintarEstado();
  }
  function preparando() { return tareas().filter(function (t) { return t.estado === 'preparando'; }); }
  function tareas() { return Object.keys(U.tareas).map(function (k) { return U.tareas[k]; }).sort(function (a, b) { return String(b.creada || '').localeCompare(String(a.creada || '')) || String(b.id).localeCompare(String(a.id)); }); }
  function porVer() { return tareas().filter(function (t) { return (t.estado === 'listo' || t.estado === 'error') && !t.vista; }).length; }
  function datos() { return (window.Eco3133 && Eco3133.b) || null; }
  function pintarEstado() {
    var m = $('eco-masc'), e = estado(), b = datos(), k = preparando().length, c = U.cuenta + porVer(), z = b && (b.pausado || b.estado === 'apagado');
    if (m) {
      if (!m.querySelector('.eco-svg')) m.innerHTML = '<i class="ec-aro"></i>' + svg(e) + '<span class="ec-n" hidden></span><span class="ec-ind" hidden></span>';
      m.dataset.estado = e; m.classList.toggle('quieto', !!z && e === 'reposo'); m.querySelector('.eco-svg').dataset.estado = e;
      var s = m.querySelector('.ec-n'); s.hidden = !c; s.textContent = c > 99 ? '99+' : c;
      s = m.querySelector('.ec-ind'); s.hidden = !k || U.abierto; s.textContent = n(k, 'análisis en preparación', 'análisis en preparación');
      m.setAttribute('aria-label', 'Eco, asistente de Logística. ' + linea() + (c ? '. ' + n(c, 'aviso', 'avisos') : '')); m.setAttribute('aria-expanded', String(U.abierto)); m.title = 'Eco · ' + linea();
    }
    if (U.abierto) cabecera();
  }
  function linea() {
    var b = datos(), k = preparando().length;
    if (U.ocupado) return 'Revisando la operación…';
    if (U.mensaje) return U.mensaje;
    if (b && b.estado === 'apagado') return 'Apagado: no arma ni publica rutas';
    if (b && b.pausado) return 'En pausa: no toca ninguna ruta';
    if (b && b.cuenta.ale) return n(b.cuenta.ale, 'alerta abierta', 'alertas abiertas') + (b.cuenta.pide ? ' y ' + n(b.cuenta.pide, 'propuesta', 'propuestas') : '');
    if (k) return n(k, 'análisis en preparación', 'análisis en preparación');
    if (b && b.cuenta.pide) return n(b.cuenta.pide, 'propuesta espera tu sí', 'propuestas esperan tu sí');
    return 'Todo al día';
  }

  /* ════════ hablar con el servidor ════════ */
  function pide(fn, a, bien, mal, guarda) {
    var P = window.PUENTE, malo = function (e) { mal(!e || e.reintentable || !e.message ? 'Sin conexión. Vuelve a intentar.' : e.message); };
    a = [PIN].concat(a);
    if (P && P.activo) P[guarda && P.guardar ? 'guardar' : 'llamar'].apply(P, [fn].concat(a)).then(bien).catch(malo);
    else { var q = google.script.run.withSuccessHandler(bien).withFailureHandler(malo); q[fn].apply(q, a); }
  }
  function avisa(t) { try { toast(t); } catch (e) { /* sin barra de avisos */ } }
  function lee(t) { var a = $('eco-vivo'); if (!a) { a = document.createElement('div'); a.id = 'eco-vivo'; a.setAttribute('aria-live', 'polite'); a.setAttribute('role', 'status'); document.body.appendChild(a); } a.textContent = ''; setTimeout(function () { a.textContent = t; }, 60); }
  function refrescarBuzon() { try { if (window.EcovsaAgendaBarra) EcovsaAgendaBarra.actualizar(); } catch (e) { /* sin Buzón en esta pantalla */ } }

  /* ════════ análisis en segundo plano ════════ */
  function avisadas(id) {
    var L = []; try { L = JSON.parse(localStorage.getItem('eco_avisadas') || '[]'); } catch (e) { /* sin memoria local */ }
    if (L.indexOf(id) >= 0) return true; L.push(id); try { localStorage.setItem('eco_avisadas', JSON.stringify(L.slice(-40))); } catch (e) { /* sin memoria local */ } return false;
  }
  /* lo que dice el servidor manda; lo recién pedido se conserva hasta que él lo devuelva */
  function recibir(L, sabe) {
    if (sabe) U.sabe = sabe;
    if (!Array.isArray(L)) return; var nuevas = {}, llegaron = [];
    L.forEach(function (t) { var a = U.tareas[t.id]; nuevas[t.id] = t; t.local = Date.now() - (Number(t.seg) || 0) * 1000; if (t.estado !== 'preparando' && !t.vista && !avisadas(t.id + '|' + t.fin) && (!a || a.estado !== t.estado)) llegaron.push(t); });
    Object.keys(U.tareas).forEach(function (k) { var t = U.tareas[k]; if (!nuevas[k] && (t.fuera || Date.now() - (t.pedida || 0) < 9000)) nuevas[k] = t; });
    U.tareas = nuevas; llegaron.forEach(anunciar); if (llegaron.length) refrescarBuzon();
    pintarEstado(); cuerpo(); vigilar();
  }
  function anunciar(t) {
    var ok = t.estado === 'listo', m = ok ? 'Eco terminó el análisis: ' + t.titulo : 'Eco no pudo terminar: ' + t.titulo;
    avisa(m); lee(m); if (ok) { sonar('listo'); setEstado('listo', { mensaje: 'Análisis listo: ' + t.titulo }); }
  }
  /* cada 6 segundos y solo mientras haya algo preparándose y la pestaña se esté viendo */
  function vigilar(ya) {
    clearTimeout(tPoll); if (!preparando().some(function (t) { return !t.fuera; }) || document.hidden) return;
    tPoll = setTimeout(function () { pide('api_ecoTareas', [{ accion: 'estado' }], function (r) { if (r && r.ok) recibir(r.tareas, r.recetas); else vigilar(); }, function () { vigilar(); }); }, ya ? 300 : 6000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) vigilar(true); });
  function registrar(t) {
    U.tareas[t.id] = { id: t.id, titulo: t.titulo || t.pregunta, pregunta: t.pregunta, estado: t.estado || 'preparando', progreso: t.progreso, resultado: t.resultado || null, error: t.error || '', creada: t.creada || new Date(Date.now() - 18e6).toISOString().slice(0, 16).replace('T', ' '), local: Date.now(), pedida: Date.now(), fuera: t.fuera !== false };
    setEstado('pensando', { mensaje: 'Preparando: ' + U.tareas[t.id].titulo }); cuerpo(); vigilar();
  }
  function notificar(o) {
    var t = U.tareas[o.id]; if (t) delete U.tareas[o.id];
    U.resp.unshift({ id: 'x' + (++U.k), ext: o.id, hora: ahora(), tipo: o.tipo || 'analisis', titulo: o.titulo, resumen: o.resumen || '', razon: o.razon || '', metricas: o.metricas || [], acciones: o.acciones || [], tono: o.tono });
    var m = 'Eco terminó el análisis: ' + o.titulo; avisa(m); lee(m); sonar('listo'); setEstado('listo', { mensaje: 'Análisis listo: ' + o.titulo }); cuerpo();
  }

  /* ════════ preguntar ════════ */
  function ahora() { return new Date(Date.now() - 18e6).toISOString().slice(11, 16); }
  function h12(t) { var m = String(t || '').match(/(\d{1,2}):(\d{2})/); if (!m) return ''; var h = Number(m[1]); return ((h % 12) || 12) + ':' + m[2] + (h < 12 ? ' a.\u00a0m.' : ' p.\u00a0m.'); }
  function preguntarle(texto, pensar) {
    texto = String(texto || '').trim(); if (!texto || U.ocupado) return; abrir();
    U.ocupado = 1; U.espera = texto; pintarEstado(); cuerpo(); pie(); var c = $('eco-cuerpo'); if (c) c.scrollTop = 0;
    var fin = function () { U.ocupado = 0; U.espera = ''; };
    pide('api_ecoConsulta', [pensar ? { texto: texto, pensar: true } : { texto: texto }], async function (r) {
      if (r && r.propuesta) {
        var p = r.propuesta;
        if (await Eco3133.revisarPropuesta(p)) {
          var c = await new Promise(function(resolve){ pide('api_ecoResponder', ['', {confirmarEco:p.id}],resolve,function(e){resolve({ok:false,error:e});}); });
          r = c && c.ok ? { ok:true,estado:c.estado,tarjetas:[{tipo:'consulta',titulo:c.hecho?'Cambio confirmado':'Sin cambios',resumen:c.respuesta}] } : c;
        } else r = {ok:true,estado:'info',tarjetas:[{tipo:'consulta',titulo:'Sin cambios',resumen:'Propuesta cancelada.'}]};
      }
      fin();
      if (!r || !r.ok) { respuesta(texto, [{ tipo: 'consulta', titulo: 'No pude responder', resumen: (r && r.error) || 'Vuelve a intentar.', acciones: [{ que: 'decir', t: 'Reintentar', texto: texto }] }]); }
      else if (r.via === 'diferida') { U.lote = ++U.k; registrar(Object.assign({ fuera: false }, r.tarea)); lee(r.tarea.mensaje); avisa(r.tarea.mensaje); }
      else { respuesta(texto, r.tarjetas || []); if (r.estado === 'hecha' || (r.tarjetas || []).some(function (t) { return t.tipo === 'optimizacion'; })) tras(); }
      var i = $('eco-texto'); if (i) i.value = ''; pintarEstado(); pie(true);
    }, function (e) { fin(); respuesta(texto, [{ tipo: 'consulta', titulo: 'No pude responder', resumen: e, acciones: [{ que: 'decir', t: 'Reintentar', texto: texto }] }]); pintarEstado(); pie(true); });
  }
  function respuesta(q, L) {
    var lote = ++U.k; L.slice().reverse().forEach(function (t) { U.resp.unshift(Object.assign({ id: 'r' + (++U.k), lote: lote, q: q, hora: ahora(), acciones: [], metricas: [] }, t)); });
    U.resp = U.resp.slice(0, 14); U.lote = lote; cuerpo(); if (L[0]) lee(L[0].titulo + '. ' + (L[0].resumen || ''));
  }
  /* algo cambió en las rutas: que lo vea la pantalla de atrás */
  function tras() {
    try { if (window.Eco3133) Eco3133.cargar(); if (typeof asEstado_ === 'function') asEstado_(); } catch (e) { /* sigue */ }
    try { var p = $('pantalla-plan'); if (p && p.classList.contains('activa')) { if (P42.vista === 'semana') p42Cargar_(P42.ref || PL_F, true); else if (P42.vista === 'mes') p43MesCargar_(P43.mesRef, true); else if (PL_F) plCargar_(PL_F, true, true); } } catch (e) { /* se verá al volver a entrar */ }
  }

  /* ════════ tarjetas ════════ */
  var TIPO = { consulta: 'Consulta', contingencia: 'Contingencia', simulacion: '¿Y si…?', analisis: 'Análisis', optimizacion: 'Optimización', auditoria: 'Auditoría', propuesta: 'Propuesta', hecho: 'Lo hizo Eco', error: 'No terminó' };
  var TONO = { contingencia: 'bad', simulacion: 'info', analisis: 'info', optimizacion: 'ok', propuesta: 'ok', auditoria: 'warn', error: 'bad' };
  /* botones: principal azul marino (p), los demás blancos */
  function boton(id, i, a) { return '<button type="button" class="' + (a.p ? 'p' : '') + '" data-id="' + esc(id) + '" data-i="' + i + '"' + (a.off ? ' disabled' : '') + '>' + esc(a.t) + '</button>'; }
  function tarjeta(t, o) {
    o = o || {}; var A = t.acciones || [];
    return '<article class="ec-t" data-tono="' + esc(t.tono === 'bad' || t.tono === 'warn' ? t.tono : TONO[t.tipo] || t.tono || '') + '" data-tipo="' + esc(t.tipo) + '" data-k="' + esc(t.id) + '"' + (o.nueva ? ' data-nueva="1"' : '') + ' tabindex="-1">' +
      '<div class="ec-hd"><b>' + esc(t.rotulo || TIPO[t.tipo] || 'Eco') + '</b><time>' + esc(t.cuando || h12(t.hora)) + '</time></div>' +
      (t.q ? '<p class="ec-q">' + esc(t.q) + '</p>' : '') + '<h3>' + esc(t.titulo) + '</h3>' + (t.resumen ? '<p>' + esc(t.resumen) + '</p>' : '') +
      ((t.metricas || []).length ? '<dl>' + t.metricas.map(function (m) { return '<div><dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      ((t.puntos || []).length ? '<ul>' + t.puntos.map(function (p) { return '<li>' + esc(junta(p)) + '</li>'; }).join('') + '</ul>' : '') + (t.razon ? '<p class="ec-r">' + esc(t.razon) + '</p>' : '') + (t.extra || '') +
      (A.length ? '<div class="ec-ft">' + A.map(function (a, i) { return boton(t.id, i, a); }).join('') + '</div>' : '') + '</article>';
  }
  function deEco(x) {
    var h = String(x.enTxt || '').match(/·\s*(.+)$/), ale = x.carpeta === 'ale', pi = x.carpeta === 'pide', f = x.hacia || x.fecha, ver = f ? [{ que: 'dia', t: 'Ver en tablero', fecha: f }] : [];
    return { id: 'e:' + x.id, tipo: ale || (pi && x.regla === 'camion') ? 'contingencia' : pi ? 'propuesta' : 'hecho', cuando: String(ale || pi ? x.enTxt : h ? h[1] : x.enTxt || '').replace(/^.*·\s*(?=\d)/, function (z) { return x.en && String(x.en).slice(0, 10) === ahoraDia() ? '' : z; }).replace(/\d{1,2}:\d{2}(?!\s*[ap]\.)/, h12), titulo: x.texto + (x.deshecho ? ' (deshecho)' : ''), razon: x.porque,
      acciones: pi ? [{ que: 'eco', t: 'Aprobar', p: 1, ac: 'aprobar', eco: x.id }, { que: 'eco', t: 'Rechazar', ac: 'rechazar', eco: x.id }].concat(ver) : ale ? ver.map(function (a) { return Object.assign({ p: 1 }, a); }).concat([{ que: 'eco', t: 'Ya lo atendí', ac: 'descartar', eco: x.id }]) : (x.deshacible ? [{ que: 'deshacer', t: 'Deshacer', eco: x.id }] : []).concat(ver) };
  }
  function deTarea(t) {
    var r = t.resultado || {}, P = r.propuesta, A = [], x = '', id = 't:' + t.id, c = t.fin || t.creada, hoy = ahoraDia() === String(c).slice(0, 10);
    var base = { id: id, tipo: r.tipo || 'analisis', cuando: (hoy ? '' : diaCorto(c) + ' · ') + h12(String(c).slice(11)), titulo: t.titulo, rotulo: r.conIA ? 'Eco lo pensó' : '' };
    if (t.estado === 'error') return Object.assign(base, { tipo: 'error', resumen: t.error || 'El análisis se interrumpió.', acciones: [{ que: 'tarea', ac: 'reintentar', t: 'Reintentar', p: 1, id: t.id }, { que: 'tarea', ac: 'descartar', t: 'Descartar', id: t.id }] });
    if (t.aplicada) A = P && P.fecha ? [{ que: 'dia', t: 'Ver en tablero', fecha: P.fecha }] : [];
    else {
      if (P && P.que === 'semana') A = [{ que: 'armado', t: 'Ver propuesta completa', p: 1, tarea: t.id }, { que: 'aplicar', t: 'Aplicar ajuste', tarea: t.id }];
      else if (P) A = [{ que: 'programar', t: P.que === 'ruta' ? 'Programar ruta' : 'Ponerlo ese día', p: r.conviene ? 1 : 0, id: t.id, off: U.prog[t.id] }, { que: 'detalle', t: U.det === t.id ? 'Ocultar propuesta' : 'Ver propuesta completa', id: t.id }];
      if (r.receta && !conoce(r.receta.id) && !U.olvidadas[r.receta.id]) A.push({ que: 'aprender', t: 'Aprender esta pregunta', receta: r.receta.id });
      A.push({ que: 'tarea', ac: 'descartar', t: 'Descartar', id: t.id });
    }
    if ((r.puntos || []).length) x += '<ul>' + r.puntos.map(function (p) { return '<li>' + esc(junta(p)) + '</li>'; }).join('') + '</ul>';
    if ((r.pasos || []).length) x += '<details class="ec-base"' + (U.base[t.id] ? ' open' : '') + ' data-base="' + esc(t.id) + '"><summary>En qué me basé' + ic('ab') + '</summary><ul>' + r.pasos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></details>';
    if (r.receta && conoce(r.receta.id)) x += '<p class="ec-ok">Ya la aprendí: la próxima vez la contesto sin la IA.</p>';
    if (P && P.paradas && U.det === t.id) x += '<div class="ec-pr"><b>' + esc(P.placa + ' · ' + P.conductor) + (P.salida ? '<small>Sale ' + h12(P.salida) + '</small>' : '') + '</b><ol>' + P.paradas.map(function (p) { return '<li><span>' + esc(p.nombre) + '<small>' + esc(p.motivo) + '</small></span><time>' + esc(p.llega) + '</time></li>'; }).join('') + '</ol></div>';
    if (libre(t)) Object.assign(base, { q: t.pregunta, titulo: junta(r.conclusion) });   /* lo que se lee primero es la respuesta */
    return Object.assign(base, { resumen: libre(t) ? '' : junta(r.conclusion), razon: junta(r.razon), metricas: r.metricas || [], tono: r.tono, extra: x + (t.aplicada ? '<p class="ec-ok">Aplicado: quedó en borrador.</p>' : ''), acciones: A });
  }
  /* «11:00 a. m.» no se parte entre dos líneas */
  function junta(v) { return String(v || '').replace(/(\d) ([ap])\. ?m\./g, '$1\u00a0$2.\u00a0m.'); }
  function conoce(id) { return U.sabe.some(function (z) { return z.id === id; }); }
  /* pregunta libre: su título es la misma pregunta */
  function libre(t) { var z = function (v) { return String(v || '').toLowerCase().slice(0, 40); }; return !!t.pregunta && z(t.titulo) === z(t.pregunta); }
  function ahoraDia() { return new Date(Date.now() - 18e6).toISOString().slice(0, 10); }
  function diaCorto(f) { try { return p42Dia_(String(f).slice(0, 10)); } catch (e) { return String(f).slice(0, 10); } }
  var VISTAS = {};
  function lasTarjetas() {
    var b = datos(), I = (b && b.items) || [], act = [], hist = [], T = tareas(), res = U.resp;
    res.filter(function (r) { return r.lote === U.lote || r.ext; }).forEach(function (r) { act.push(r); });
    T.filter(function (t) { return t.estado === 'error' || (t.estado === 'listo' && !t.aplicada); }).forEach(function (t) { act.push(deTarea(t)); });
    I.filter(function (x) { return x.carpeta === 'ale' && !x.leida; }).concat(I.filter(function (x) { return x.carpeta === 'pide'; })).forEach(function (x) { act.push(deEco(x)); });
    res.filter(function (r) { return r.lote !== U.lote && !r.ext; }).forEach(function (r) { hist.push(r); });
    T.filter(function (t) { return t.aplicada; }).forEach(function (t) { hist.push(deTarea(t)); });
    I.filter(function (x) { return x.carpeta === 'hizo'; }).forEach(function (x) { hist.push(deEco(x)); });
    return { act: act, prep: T.filter(function (t) { return t.estado === 'preparando'; }), hist: hist };
  }
  function lapso(t) { var s = Math.max(0, Math.round((Date.now() - t.local) / 1000)); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + (s % 60 ? s % 60 + ' s' : ''); }

  /* ════════ el panel ════════ */
  var AUTO = { publica: 'Publica automático', arma: 'Arma borradores', sugiere: 'Solo sugiere' };
  var IC = { x: '<path d="M6 6l12 12M18 6 6 18"/>', son: '<path d="M5 9.500v5h3.500L13 18V6L8.500 9.500zM16.500 9a4 4 0 0 1 0 6M18.800 6.700a7.500 7.500 0 0 1 0 10.600"/>', mudo: '<path d="M5 9.500v5h3.500L13 18V6L8.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/>',
    eng: '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2.100 2.100M15.900 15.900 18 18M18 6l-2.100 2.100M8.100 15.900 6 18"/>', ir: '<path d="M12 19V5M6 11l6-6 6 6"/>', ab: '<path d="m6 9.500 6 6 6-6"/>' };
  function ic(k) { return '<svg class="ec-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + IC[k] + '</svg>'; }
  function crear() {
    var p = $('eco-ui'); if (p) return p;
    p = document.createElement('aside'); p.id = 'eco-ui'; p.className = 'ec-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'eco-ui-t'); p.hidden = true;
    p.innerHTML = '<div id="eco-cab" class="ec-cab"></div><div id="eco-cuerpo" class="ec-cu"></div>' +
      '<form id="eco-pie" class="ec-pie"><div id="eco-chips" class="ec-chips" role="group" aria-label="Consultas rápidas"></div><div class="ec-in"><input id="eco-texto" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="Preguntar a Eco sobre la operación…" aria-label="Preguntar a Eco sobre la operación"><button type="submit" aria-label="Preguntar">' + ic('ir') + '</button></div></form>';
    document.body.appendChild(p);
    p.addEventListener('submit', function (e) { e.preventDefault(); preguntarle($('eco-texto').value); });
    p.addEventListener('click', alTocar); p.addEventListener('toggle', function (e) { if (e.target.id === 'eco-hist') U.hist = e.target.open; else if (e.target.id === 'eco-sabe') U.verSabe = e.target.open; else if (e.target.dataset.base) U.base[e.target.dataset.base] = e.target.open; }, true);
    return p;
  }
  function cabecera() {
    var c = $('eco-cab'), b = datos(); if (!c) return; var e = estado(), au = b && b.estado === 'apagado' ? 'Apagado' : b && b.pausado ? 'En pausa' : AUTO[(b && b.autonomia) || ''] || '', q = c.querySelector('.eco-svg');
    if (!q) c.innerHTML = '<span class="ec-av"><i class="ec-aro"></i>' + svg(e) + '</span><div class="ec-tt"><h2 id="eco-ui-t">Eco · Logística</h2><p></p></div><button type="button" class="ec-bt" data-h="sonido"></button><button type="button" class="ec-bt" data-h="cerrar" aria-label="Cerrar" title="Cerrar">' + ic('x') + '</button><div class="ec-f2"><span class="ec-au"></span><button type="button" class="ec-reg" data-h="reglas">' + ic('eng') + 'Reglas</button></div>';
    c.querySelector('.ec-av').dataset.estado = e; c.querySelector('.eco-svg').dataset.estado = e; c.querySelector('.ec-tt p').textContent = linea();
    var a = c.querySelector('.ec-au'); a.hidden = !au; a.textContent = au; a.title = 'Hasta dónde llega Eco por su cuenta. Se cambia en Reglas.'; a.dataset.off = b && (b.pausado || b.estado === 'apagado') ? '1' : '';
    var s = c.querySelector('[data-h=sonido]'), on = conSonido(), k = on ? 'son' : 'mudo'; if (s.dataset.k !== k) { s.dataset.k = k; s.innerHTML = ic(k); } s.setAttribute('aria-pressed', String(on)); s.setAttribute('aria-label', 'Sonido de Eco'); s.title = on ? 'Silenciar a Eco' : 'Activar el sonido de Eco';
  }
  function cuerpo() {
    var c = $('eco-cuerpo'); if (!c || !U.abierto) return; var L = lasTarjetas(), b = datos(), y = c.scrollTop, h = '', antes = VISTAS; VISTAS = {};
    var pinta = function (t) { VISTAS[t.id] = t; return tarjeta(t, { nueva: !antes[t.id] }); };
    if (U.espera) h += '<article class="ec-t ec-espera" data-tono="info"><div class="ec-hd"><b>Revisando</b></div><h3>' + esc(U.espera) + '</h3><i class="ec-barra"></i></article>';
    h += L.act.map(pinta).join('');
    if (!h) h = '<div class="ec-va">' + svg('reposo') + '<b>' + (b ? 'Nada pide tu atención' : 'Leyendo la operación…') + '</b>' + (b ? '<p>Pregunta por una ruta, un camión o un cliente, prueba un «¿y si…?»' + (b.razona ? ' o pídeme un consejo' : '') + '.</p>' : '') + '</div>';
    if (L.prep.length) h += '<h4>En preparación<small>' + L.prep.length + '</small></h4>' + L.prep.map(function (t) {
      var p = Number(t.progreso); return '<article class="ec-t ec-prep" data-tono="info" data-k="t:' + esc(t.id) + '" tabindex="-1"><div class="ec-hd"><b>' + (libre(t) ? 'Pensando' : 'Análisis') + '</b><time data-desde="' + t.local + '">' + lapso(t) + '</time></div><h3>' + esc(t.titulo) + '</h3>' + (p > 0 ? '<i class="ec-barra fija" role="progressbar" aria-valuenow="' + Math.min(100, p) + '" aria-valuemin="0" aria-valuemax="100"><em style="width:' + Math.min(100, p) + '%"></em></i>' : '<i class="ec-barra"></i>') + '<p class="ec-r">Puedes cerrar el panel y seguir. Te aviso cuando esté.</p></article>';
    }).join('');
    if (L.hist.length) h += '<details id="eco-hist"' + (U.hist ? ' open' : '') + '><summary>Resueltas<small>' + L.hist.length + '</small>' + ic('ab') + '</summary>' + L.hist.slice(0, 25).map(pinta).join('') + '</details>';
    if (U.sabe.length) h += '<details id="eco-sabe"' + (U.verSabe ? ' open' : '') + '><summary>Lo que contesto sin la IA<small>' + U.sabe.length + '</small>' + ic('ab') + '</summary><ul class="ec-sabe">' + U.sabe.map(function (z) { return '<li><span>' + esc(z.tema) + '<small>' + (z.sola ? 'La he contestado ' + n(z.sola, 'vez', 'veces') : 'Aprendida, sin usar todavía') + '</small></span><button type="button" data-olvida="' + esc(z.id) + '" aria-label="Olvidar: ' + esc(z.tema) + '">Olvidar</button></li>'; }).join('') + '</ul></details>';
    if (b) h += '<div class="ec-mas">' + (b.estado === 'apagado' || b.pausado ? '<button type="button" data-h="reanudar">' + (b.pausado ? 'Reanudar a Eco' : 'Encender a Eco') + '</button>' : '<button type="button" data-h="pausar">Pausar 1 hora</button>') + '<button type="button" data-h="bandeja">Abrir lo de Eco en el Buzón</button></div>';
    var f = document.activeElement, fk = f && c.contains(f) ? [f.dataset.id, f.dataset.i] : null;
    c.innerHTML = h; c.scrollTop = y;
    if (fk && fk[0]) { f = c.querySelector('[data-id="' + CSS.escape(fk[0]) + '"][data-i="' + fk[1] + '"]'); if (f) f.focus({ preventScroll: true }); }
    clearInterval(tReloj); if (L.prep.length) tReloj = setInterval(function () { [].forEach.call(document.querySelectorAll('#eco-cuerpo [data-desde]'), function (e) { e.textContent = lapso({ local: Number(e.dataset.desde) }); }); }, 1000);
  }
  /* tres consultas según la pantalla */
  var CH = { carga: ['Estado de carga', 'estado de carga de hoy'], conf: ['Conflictos de hoy', 'conflictos de hoy'], sab: ['Evaluar sábado', 'Analiza si conviene abrir ruta el sábado'], faltan: ['Paradas que faltan', 'cuántas paradas faltan hoy'], sem: ['Mejorar la semana', 'Analiza cómo mejorar la semana'], hizo: ['Qué hizo hoy', 'qué hiciste hoy'], sin: ['¿Y si salimos antes?', '¿Y si salimos a las 6:30?'], man: ['Ruta de mañana', 'quién cubre la ruta de mañana'], que: ['¿Qué harías hoy?', '¿Qué me recomiendas atender primero hoy y por qué?'] };
  var POR = { plan: ['sab', 'conf', 'sem'], mapadia: ['carga', 'faltan', 'conf'], avisos: ['man', 'conf', 'faltan'], solicitudes: ['hizo', 'conf', 'sab'], asis: ['hizo', 'sem', 'sin'] };
  function chips() { var t = typeof INI_TAB === 'undefined' ? '' : INI_TAB; var L = POR[t] || ['carga', 'conf', 'sab'], b = datos(); return b && b.razona ? ['que'].concat(L) : L; }
  function pie(enfoca) {
    var c = $('eco-chips'); if (!c) return; var k = chips(), f = k.join() + U.ocupado; if (c.dataset.k !== f) { c.dataset.k = f; c.innerHTML = k.map(function (x) { return '<button type="button" data-ch="' + x + '"' + (U.ocupado ? ' disabled' : '') + '>' + esc(CH[x][0]) + '</button>'; }).join(''); }
    var i = $('eco-texto'), b = $('eco-pie').querySelector('[type=submit]'); i.readOnly = !!U.ocupado; b.disabled = !!U.ocupado; if (enfoca && U.abierto && matchMedia('(hover:hover)').matches) i.focus({ preventScroll: true });
  }
  function abrir(o) {
    o = o || {}; var p = crear(), ya = U.abierto; if (!ya) { volver = document.activeElement; U.abierto = true; p.hidden = false; void p.offsetWidth; p.classList.add('ver'); document.body.classList.add('eco-abierto'); [].forEach.call(document.querySelectorAll('.ag119b-aviso[data-eco]'), function (e) { e.remove(); }); }
    if (o.historial) U.hist = true; if (!U.lote && !ya) U.lote = 0;
    cabecera(); cuerpo(); pie(); pintarEstado(); if (!ya && window.Eco3133 && !datos()) Eco3133.cargar();
    var d = o.ver && $('eco-cuerpo').querySelector('[data-k="' + CSS.escape(o.ver) + '"]') || (o.historial && $('eco-hist'));
    if (d) { d.scrollIntoView({ block: 'nearest' }); (d.querySelector('summary') || d).focus({ preventScroll: true }); if (d.classList.contains('ec-t')) d.classList.add('ec-luz'); }
    else if (!ya) { if (matchMedia('(hover:hover)').matches) $('eco-texto').focus({ preventScroll: true }); else p.querySelector('[data-h=cerrar]').focus({ preventScroll: true }); }
    /* ver el panel es ver sus resultados */
    tareas().forEach(function (t) { if (!t.vista && !t.fuera && t.estado !== 'preparando') { t.vista = true; pide('api_ecoTareas', [{ accion: 'vista', id: t.id }], function () { }, function () { }); } }); pintarEstado();
  }
  function cerrar() {
    if (!U.abierto) return; var p = $('eco-ui'), dentro = p.contains(document.activeElement); U.abierto = false; p.classList.remove('ver'); document.body.classList.remove('eco-abierto'); clearInterval(tReloj);
    setTimeout(function () { if (!U.abierto) p.hidden = true; }, 320); pintarEstado();
    if (dentro) { var m = $('eco-masc'); (volver && volver !== document.body && volver.isConnected ? volver : m && !m.classList.contains('fuera') ? m : document.body).focus({ preventScroll: true }); }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && U.abierto && $('eco-ui').contains(document.activeElement)) { e.stopPropagation(); cerrar(); } }, true);

  /* ════════ lo que hacen los botones ════════ */
  function alTocar(ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.olvida) return receta('olvidar', b.dataset.olvida, b);
    if (b.dataset.ch) return preguntarle(CH[b.dataset.ch][1]);
    if (b.dataset.h) return ({ cerrar: cerrar, sonido: sonido, reglas: function () { quitaSiTapa(true); mostrarTab('asis'); }, bandeja: function () { cerrar(); Eco3133.bandeja(); }, pausar: function () { Eco3133.interruptor('pausa', new Date(Date.now() - 18e6 + 36e5).toISOString().slice(0, 16)); }, reanudar: function () { Eco3133.interruptor('encendido'); } })[b.dataset.h]();
    var t = VISTAS[b.dataset.id], a = t && t.acciones[Number(b.dataset.i)]; if (a) accion(a, t, b);
  }
  function quitaSiTapa(siempre) { if (siempre || innerWidth < 1200) cerrar(); }
  function accion(a, t, b) {
    if (typeof a.fn === 'function') return a.fn(t);
    if (a.que === 'dia') { quitaSiTapa(); if (INI_TAB === 'plan') p42AbrirDia_(a.fecha); else { P42.vista = 'dia'; asVerDia_(a.fecha); } }
    else if (a.que === 'mapa') { quitaSiTapa(); mostrarTab('mapadia'); }
    else if (a.que === 'ysi' || a.que === 'decir') preguntarle(a.texto);
    else if (a.que === 'eco') { b.disabled = true; Eco3133.resolver(a.eco, a.ac); }
    else if (a.que === 'deshacer') Eco3133.deshacer(a.eco);
    else if (a.que === 'ysiNuevo') { cerrar(); enSemana('', function () { f48Ysi_('nuevo'); }); }
    else if (a.que === 'detalle') { U.det = U.det === a.id ? '' : a.id; cuerpo(); }
    else if (a.que === 'pensar') preguntarle(a.texto, true);
    else if (a.que === 'aprender' || a.que === 'olvidar') receta(a.que, a.receta, b, t);
    else if (a.que === 'tarea') tarea(a, b);
    else if (a.que === 'programar') programar(a.id);
    else if (a.que === 'armado') { var r = armado(a, t); if (r) { cerrar(); U.enTablero = r; enSemana(r.lunes, function () { if (r.escenario) f48YsiResultado_(r.escenario, r); else f48Propuesta_(r, null); }); } }
    else if (a.que === 'aplicar') aplicar(a, t);
  }
  /* lo aprendido: qué preguntas contesta Eco sin la IA */
  function receta(ac, id, b, t) {
    b.disabled = true; pide('api_ecoTareas', [{ accion: ac, id: id }], function (r) {
      if (!r || !r.ok) { b.disabled = false; avisa((r && r.error) || 'No se pudo'); return; }
      if (ac === 'olvidar') { U.olvidadas[id] = 1; if (t) t.acciones = t.acciones.filter(function (a) { return a.que !== 'olvidar'; }); }
      recibir(r.tareas, r.recetas); cuerpo(); avisa(ac === 'aprender' ? 'Aprendida. La próxima vez la contesto sin la IA.' : 'Olvidada. La próxima vez la vuelvo a pensar.');
    }, function (e) { b.disabled = false; avisa(e); });
  }
  function tarea(a, b) {
    b.disabled = true; pide('api_ecoTareas', [{ accion: a.ac, id: a.id }], function (r) {
      if (!r || !r.ok) { b.disabled = false; avisa((r && r.error) || 'No se pudo'); return; }
      delete U.tareas[a.id]; recibir(r.tareas, r.recetas); if (a.ac === 'reintentar') setEstado('pensando', { mensaje: 'Preparando el análisis otra vez' }); refrescarBuzon();
    }, function (e) { b.disabled = false; avisa(e); });
  }
  function armado(a, t) { return a.tarea ? ((U.tareas[a.tarea] || {}).resultado || {}).armado : t.armado; }
  /* lleva a la semana y espera a que esté en pantalla */
  function enSemana(lunes, fn) {
    var ref = lunes || P42.ref || PL_F, k = 0;
    if (typeof bn48Planificar_ === 'function' && !(INI_TAB === 'plan' && P42.vista === 'semana' && P42.d && (!lunes || P42.d.lunes === lunes))) { P42.d = null; bn48Planificar_(ref); }
    (function espera() {
      if (INI_TAB === 'plan' && P42.vista === 'semana' && P42.d && (!lunes || P42.d.lunes === lunes) && $('p43-sem')) { try { fn(); } catch (e) { console.warn('[eco]', e); avisa('No pude abrir la semana.'); } return; }
      if (++k > 100) { avisa('La semana tarda en abrir. Vuelve a intentar.'); return; } setTimeout(espera, 150);
    })();
  }
  function aplicar(a, t) {
    var r = armado(a, t); if (!r || !r.res) return; var R = r.res.rutas.map(function (x) { return Object.assign({}, x, { orden: x.orden.filter(function (i) { return i > 0; }) }); }).filter(function (x) { return x.orden.length; });
    preguntar({ titulo: 'Aplicar en la semana', icono: '!', boton: 'Aplicar', texto: 'Se ' + (R.length === 1 ? 'guarda <b>1 ruta' : 'guardan <b>' + R.length + ' rutas') + ' en borrador</b> y reemplazan los borradores de esos días. Lo publicado no se toca.', alAceptar: function () {
      U.ocupado = 1; pintarEstado(); pie(); var fin = function (m, ok) { U.ocupado = 0; avisa(m); lee(m); if (ok) setEstado('listo', { mensaje: 'Ajuste aplicado en borrador' }); pintarEstado(); pie(); cuerpo(); };
      pide('api_planAplicarArmado', [r.lunes, { fuente: r.res.fuente, rutas: R, escenario: r.escenario || null }, false], function (z) {
        if (!z || !z.ok) return fin((z && z.error) || 'No se pudo aplicar.'); var k = (z.rutas || []).length, er = z.errores || [];
        t.acciones = [{ que: 'dia', t: 'Ver en tablero', fecha: R[0] && R[0].fecha }]; t.extra = '<p class="ec-ok">Aplicado: ' + n(k, 'ruta quedó', 'rutas quedaron') + ' en borrador.</p>';
        if (a.tarea) { U.tareas[a.tarea].aplicada = true; pide('api_ecoTareas', [{ accion: 'aplicada', id: a.tarea }], function () { }, function () { }); }
        fin(n(k, 'ruta quedó', 'rutas quedaron') + ' en borrador' + (er.length ? '. ' + er.length + ' con problema: ' + er[0] : '. Revisa y publica.'), true);
        /* si esa misma prueba estaba abierta en el tablero, se cierra: ya quedó guardada */
        try { if (U.enTablero === r && window.Planificar2) Planificar2.prSale(); } catch (e) { /* sigue */ } U.enTablero = null; tras();
      }, function (e) { fin(e); }, true);
    } });
  }
  async function programar(id) {
    var t = U.tareas[id], P = t && t.resultado && t.resultado.propuesta; if (!P) return;
    if (U.prog[id]) return;
    var aviso170 = (P.que === 'poner' ? 'Añadir a la ruta '+(P.estadoPlan || '') : 'Preparar un borrador')+' del '+P.fecha+' · '+P.placa+' · '+P.conductor+'. '+(P.paradas||[]).map(function(p){return p.nombre;}).join(', ')+'.';
    if (!await Eco3133.revisarPropuesta({resumen:aviso170})) return;
    U.prog[id] = 1; cuerpo(); pide('api_ecoProgramar', [Object.assign({}, P,{ id:id, confirmada170:true })], function (r) {
      delete U.prog[id]; if (!r || !r.ok) { cuerpo(); avisa((r && r.error) || 'No se pudo programar.'); return; }
      t.aplicada = true; U.hist = true; var m = r.mensaje || (P.que === 'ruta' ? 'Ruta programada en borrador. Revisa y publica.' : 'Listo: quedó en esa ruta.'); avisa(m); lee(m); setEstado('listo', { mensaje: P.que === 'poner' ? 'Parada programada' : 'Programado en borrador' }); cuerpo(); refrescarBuzon(); tras();
    }, function (e) { delete U.prog[id]; cuerpo(); avisa(e); }, true);
  }

  /* ════════ Buzón y Bandeja ════════
     Un análisis terminado entra como un aviso más de Eco; al abrirlo se ve su tarjeta en el panel. */
  function paraBuzon() {
    return tareas().filter(function (t) { return !t.fuera && !t.aplicada && (t.estado === 'listo' || t.estado === 'error'); }).map(function (t) {
      var r = t.resultado || {}, ok = t.estado === 'listo', f = String(t.fin || t.creada);
      return { k: 'eco:T' + t.id, car: 'eco', sub: 'ana', cat: 'eco', ic: 'eco', c: ok ? 'c38-v' : 'c38-r', f: f.slice(0, 10), h: f.slice(11, 16), d: 0, g: 'hoy', hr: 0, esp: ok, o: ok ? 'Eco · análisis listo · ' + h12(f.slice(11)) : 'Eco · análisis sin terminar', t: ok ? 'Análisis listo: ' + t.titulo : 'No terminó: ' + t.titulo,
        s: ok ? [r.conclusion, (r.metricas || []).map(function (m) { return m[0] + ': ' + m[1]; }).join(' · '), r.razon].filter(Boolean).join('\n') : t.error, b: 'Ver análisis' };
    });
  }
  function abrirBuzon(k) { var m = String(k || '').match(/^eco:T(.+)$/); if (!m) return false; if (!U.tareas[m[1]]) avisa('Ese análisis ya se atendió.'); abrir({ ver: 't:' + m[1] }); return true; }

  /* lo llama eco3133.js cada vez que lee la Bandeja de Eco */
  function alDia(b, llegaron) {
    var ale = b.cuenta.ale; U.cuenta = ale + b.cuenta.pide;
    if (b.tareas) recibir(b.tareas, b.recetas);
    if (ale !== 0 && U.fijo !== 'alerta') { U.fijo = 'alerta'; if (llegaron) sonar('alerta'); } else if (ale && llegaron) sonar('alerta'); else if (!ale) U.fijo = 'reposo';
    pintarEstado(); cuerpo();
  }
  return { svg: svg, setEstado: setEstado, registrarTareaDiferida: registrar, notificarResultado: notificar, abrir: abrir, cerrar: cerrar, alternar: function () { if (U.abierto) cerrar(); else abrir(); }, preguntar: preguntarle, sonido: sonido, pintarEstado: pintarEstado, alDia: alDia, paraBuzon: paraBuzon, abrirBuzon: abrirBuzon, tab: function () { if (U.abierto) pie(); }, tarjeta: tarjeta, get abierto() { return U.abierto; } };
})();
