/* 3.175 · Conversación de Eco. Conserva los contratos de consulta, propuestas y tareas. */
window.EcoUI = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(c, uno, varios) { return c + ' ' + (c === 1 ? uno : varios); }

  var DIBUJO = "<g class=\"cabeza\">\n<use href=\"#cHead\"/>\n<use href=\"#cSprout\" class=\"brote\"/>\n<g class=\"ojos\"><g class=\"pupilas\"><use href=\"#cEyes\"/></g></g>\n<g fill=\"none\" stroke-linecap=\"round\">\n<g class=\"mejillas\" stroke=\"url(#cCheek)\" stroke-width=\"6\"><path d=\"M96 174h14m100 0h14\"/></g>\n<g stroke-width=\"6\" stroke=\"#79ffff\">\n<path class=\"exp reposo\" d=\"M144 175q16 18 32 0\"/>\n<path class=\"exp pensando\" d=\"M149 179q11-4 22-1\"/>\n<path class=\"exp alerta\" d=\"M146 182q14-12 28 0\" stroke=\"#ffcc89\"/>\n<path class=\"exp alerta\" d=\"M105 121q9 1 18-6m74 0q8 6 18 6\" stroke-width=\"4\" stroke=\"#b3ecff\"/>\n<path class=\"exp listo\" d=\"M108 151q11-21 24 0m56 0q12-21 24 0\" stroke-width=\"9\"/>\n<path class=\"exp listo\" d=\"M142 172q18 25 36 0Z\" fill=\"#64ecff\"/>\n</g></g></g>";
  var ESTADOS = ['reposo', 'pensando', 'listo', 'alerta'];
  function svg(estado, clase) { return '<svg class="eco-svg' + (clase ? ' ' + clase : '') + '" data-estado="' + (ESTADOS.indexOf(estado) < 0 ? 'reposo' : estado) + '" viewBox="6 -6 308 260" aria-hidden="true" focusable="false">' + DIBUJO + '</svg>'; }
  /* el degradado va una vez: así todas las copias pintan igual aunque alguna esté oculta */
  function degradado() {
    if (!$("eco-arte")) document.body.insertAdjacentHTML("beforeend","<svg id=\"eco-arte\" width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs>\n<linearGradient id=\"cLeaf\" x1=\"0\" y1=\"0\" x2=\".42\" y2=\"1\"><stop stop-color=\"#f0ff89\"/><stop offset=\".34\" stop-color=\"#b1eb36\"/><stop offset=\".68\" stop-color=\"#62c82d\"/><stop offset=\"1\" stop-color=\"#14944a\"/></linearGradient>\n<linearGradient id=\"cLeaf2\" x1=\".2\" y1=\".2\" x2=\".9\" y2=\".86\"><stop stop-color=\"#f3ff92\"/><stop offset=\".22\" stop-color=\"#a7eb35\"/><stop offset=\".72\" stop-color=\"#47c331\"/><stop offset=\"1\" stop-color=\"#04784a\"/></linearGradient>\n<linearGradient id=\"cVein\" x1=\"1\" y1=\"0\" x2=\".24\" y2=\"1\"><stop stop-color=\"#e9ff71\"/><stop offset=\"1\" stop-color=\"#008348\"/></linearGradient>\n<linearGradient id=\"cBlue\" x1=\".12\" y1=\"0\" x2=\".75\" y2=\"1\"><stop stop-color=\"#45b3ef\"/><stop offset=\".2\" stop-color=\"#0779c5\"/><stop offset=\".58\" stop-color=\"#07519b\"/><stop offset=\"1\" stop-color=\"#082548\"/></linearGradient>\n<radialGradient id=\"cBody\" cx=\".35\" cy=\".2\" r=\".78\"><stop stop-color=\"#fff\"/><stop offset=\".44\" stop-color=\"#f9ffff\"/><stop offset=\".72\" stop-color=\"#e5f5ff\"/><stop offset=\".88\" stop-color=\"#accde7\"/><stop offset=\".98\" stop-color=\"#6d9abe\"/><stop offset=\"1\" stop-color=\"#a0d6f1\"/></radialGradient>\n<radialGradient id=\"cGlove\" cx=\".3\" cy=\".25\" r=\".8\"><stop stop-color=\"#fff\"/><stop offset=\".47\" stop-color=\"#e6f7ff\"/><stop offset=\".8\" stop-color=\"#a0c4e2\"/><stop offset=\"1\" stop-color=\"#6093b8\"/></radialGradient>\n<linearGradient id=\"cHood\" x1=\"0\" y1=\".2\" x2=\".08\" y2=\"1\"><stop stop-color=\"#fff\"/><stop offset=\".56\" stop-color=\"#f0fcff\"/><stop offset=\".88\" stop-color=\"#aacfe8\"/><stop offset=\"1\" stop-color=\"#6997bd\"/></linearGradient>\n<linearGradient id=\"cMask\" x1=\".25\" y1=\"0\" x2=\".4\" y2=\"1\"><stop stop-color=\"#0b3361\"/><stop offset=\".42\" stop-color=\"#071933\"/><stop offset=\".73\" stop-color=\"#061b38\"/><stop offset=\"1\" stop-color=\"#104978\"/></linearGradient>\n<linearGradient id=\"cRim\" x1=\".1\" y1=\"0\" x2=\".42\" y2=\"1\"><stop stop-color=\"#5888ae\"/><stop offset=\".3\" stop-color=\"#183a61\"/><stop offset=\".65\" stop-color=\"#34547e\"/><stop offset=\"1\" stop-color=\"#fff\"/></linearGradient>\n<linearGradient id=\"cGlass\" x1=\"0\" y1=\"0\" x2=\".45\" y2=\"1\"><stop stop-color=\"#d5ffff\" stop-opacity=\".7\"/><stop offset=\".24\" stop-color=\"#6bc6ff\" stop-opacity=\".32\"/><stop offset=\"1\" stop-color=\"#72c2fa\" stop-opacity=\"0\"/></linearGradient>\n<linearGradient id=\"cLight\" x1=\".35\" y1=\"0\" x2=\".42\" y2=\"1\"><stop stop-color=\"#f2ffff\"/><stop offset=\".45\" stop-color=\"#7efffc\"/><stop offset=\"1\" stop-color=\"#05c8ff\"/></linearGradient>\n<linearGradient id=\"cCheek\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop stop-color=\"#77e6fb\" stop-opacity=\".35\"/><stop offset=\"1\" stop-color=\"#22b7fc\" stop-opacity=\".85\"/></linearGradient>\n<radialGradient id=\"cGlow\"><stop stop-color=\"#28dbff\" stop-opacity=\".5\"/><stop offset=\".99\" stop-color=\"#00c8ff\" stop-opacity=\"0\"/></radialGradient>\n<linearGradient id=\"cChest\" x1=\"0\" y1=\"0\" x2=\".07\" y2=\"1\"><stop stop-color=\"#628eb4\"/><stop offset=\".26\" stop-color=\"#e0f4fa\"/><stop offset=\".6\" stop-color=\"#fff\"/><stop offset=\".82\" stop-color=\"#e4f4fa\"/><stop offset=\"1\" stop-color=\"#88b0cd\"/></linearGradient>\n<linearGradient id=\"cSole\" x1=\"0\" y1=\"0\" x2=\".1\" y2=\"1\"><stop stop-color=\"#7cb3db\"/><stop offset=\".54\" stop-color=\"#215d98\"/><stop offset=\"1\" stop-color=\"#102e55\"/></linearGradient>\n<g id=\"cEar\">\n <path d=\"M65 119C36 118 26 129 26 153C26 182 40 191 65 186Z\" fill=\"url(#cBlue)\" stroke=\"#092b52\" stroke-width=\"3\"/>\n <path d=\"M54 123C36 123 30 134 30 153C30 171 36 182 54 182L56 163Z\" fill=\"url(#cLeaf)\"/>\n <path d=\"M49 128Q33 130 35 154\" fill=\"none\" stroke=\"#eaff9d\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n <path d=\"M55 121Q46 151 54 184\" fill=\"none\" stroke=\"#0a345e\" stroke-width=\"10\"/>\n</g>\n<g id=\"cBoot\">\n <path d=\"M113 291c-3 8-14 16-17 28-3 14 13 20 32 16 10-2 16-11 18-24l-2-15Z\" fill=\"url(#cBlue)\" stroke=\"#09274c\" stroke-width=\"3\"/>\n <path d=\"M102 326c1-20 10-23 24-24 14-1 18 7 15 15-4 13-13 16-24 16-8 0-14-2-15-7Z\" fill=\"url(#cBody)\"/>\n <path d=\"M103 327q15 6 33-5c-2 10-24 15-33 5Z\" fill=\"url(#cSole)\"/>\n <path d=\"M107 319q8-8 19-5\" stroke=\"#fff\" fill=\"none\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"cHand\">\n <path d=\"M101 241C78 228 60 251 54 273c-5 17 5 29 20 25 12-3 27-28 32-41Z\" fill=\"url(#cGlove)\" stroke=\"#0b325e\" stroke-width=\"3\"/>\n <path d=\"M97 260q-20-14-34-5 11-24 35-17l9 10-7 13Z\" fill=\"url(#cBlue)\"/>\n <path d=\"M61 257q15-7 34 8\" stroke=\"#83db40\" stroke-width=\"6\" fill=\"none\"/>\n <path d=\"M70 263q-8 5-8 16\" stroke=\"white\" stroke-linecap=\"round\" stroke-width=\"4.5\" fill=\"none\"/>\n</g>\n<g id=\"cBodyArt\">\n <use href=\"#cBoot\"/><use href=\"#cBoot\" transform=\"translate(320 0) scale(-1 1)\"/>\n <path d=\"M95 244q-4-19 21-31h86q25 7 22 33l-7 40c-5 26-22 31-57 31-41 0-54-8-58-28Z\" stroke=\"#092545\" stroke-width=\"3.5\" fill=\"url(#cBlue)\"/>\n <path d=\"M102 249c3 27 13 46 32 54 15 5 41 5 55 0 21-6 29-30 30-54q-57 36-117 0Z\" fill=\"url(#cLeaf)\" />\n <path d=\"M103 238q57 12 114 0c-7 26-12 59-31 68-12 6-40 6-53 0-20-10-22-39-30-68Z\" fill=\"url(#cChest)\" />\n <path d=\"M98 234Q160 265 222 234L219 220H99Z\" fill=\"#08315a\"/>\n <path d=\"M109 235q49 18 102 0\" stroke=\"#67d9ed\" stroke-linecap=\"round\" stroke-width=\"3\" fill=\"none\"/>\n <circle cx=\"160\" cy=\"275\" r=\"31\" fill=\"#abc9dd\"/>\n <circle cx=\"160\" cy=\"274\" r=\"29\" fill=\"white\"/>\n <image href=\"ecovsa-emblema.png\" x=\"131.5\" y=\"250\" width=\"57\" height=\"48\"/>\n</g>\n<g id=\"cHead\">\n <use href=\"#cEar\"/><use href=\"#cEar\" transform=\"translate(320 0) scale(-1 1)\"/>\n <path d=\"M160 62C90 62 47 80 47 148c0 61 41 85 114 85 71 0 112-24 112-85C273 81 230 62 160 62Z\" fill=\"url(#cBody)\" stroke=\"#0d3052\" stroke-width=\"3.8\"/>\n <path d=\"M51 137Q54 66 158 66c58 0 96 15 106 54-20-39-62-39-106-39-55 0-94 8-107 56Z\" fill=\"url(#cHood)\"/>\n <path d=\"M63 132c7-36 34-44 97-44s91 10 98 50c9 55-24 79-98 79S52 195 63 132Z\" fill=\"url(#cRim)\" stroke=\"#789fc1\" stroke-width=\"1.8\"/>\n <path d=\"M160 93c66 0 95 10 95 59 0 43-34 60-95 60s-95-17-95-60c0-49 29-59 95-59Z\" fill=\"url(#cMask)\" stroke=\"#08203b\" stroke-width=\"4\"/>\n <path d=\"M72 144q-1-47 84-47 49-1 71 11c-56 3-105 20-152 58Z\" fill=\"url(#cGlass)\"/>\n <path d=\"M82 125q13-20 51-21\" fill=\"none\" stroke=\"#d9ffff\" stroke-opacity=\".52\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n <path d=\"M80 184q19 25 80 25 62 0 80-25-21 20-80 20-58 0-80-20Z\" fill=\"#5dc0e0\" opacity=\".4\"/>\n <path d=\"M103 219q55 16 114 0\" stroke=\"#d4f9ff\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\"/>\n <path d=\"M143 72Q160 66 177 72L172 79Q160 83 148 79Z\" fill=\"#183c62\"/>\n <rect x=\"151\" y=\"72\" width=\"18\" height=\"5\" rx=\"2.5\" fill=\"#a5f657\"/>\n</g>\n<g id=\"cSprout\">\n <path d=\"M160 72Q153 48 132 43M161 73q5-15 22-24\" fill=\"none\" stroke=\"#08543c\" stroke-width=\"10\" stroke-linecap=\"round\"/>\n <path d=\"M159 69Q154 51 145 51M161 69l15-19\" fill=\"none\" stroke=\"#91dc39\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n <path d=\"M154 59C121 65 104 46 99 23Q147 21 154 59Z\" fill=\"url(#cLeaf)\" stroke=\"#12664a\" stroke-width=\"2.8\"/>\n <path d=\"M103 26C124 38 142 40 153 58Q125 66 103 26Z\" fill=\"#258f47\" opacity=\".75\"/>\n <path d=\"M107 26q26 1 37 16\" fill=\"none\" stroke=\"#edff9b\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>\n <path d=\"M164 60Q154 17 225 5C223 44 198 68 164 60Z\" fill=\"url(#cLeaf2)\" stroke=\"#126548\" stroke-width=\"3\"/>\n <path d=\"M165 59C172 42 206 32 222 10Q213 60 165 59Z\" fill=\"#0b8747\" opacity=\".55\"/>\n <path d=\"M165 59Q191 34 201 29\" stroke=\"url(#cVein)\" stroke-width=\"3.8\" fill=\"none\" stroke-linecap=\"round\"/>\n <path d=\"M171 40Q179 20 208 13\" stroke=\"#f1ffa5\" fill=\"none\" stroke-width=\"4.7\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"cEyes\">\n <ellipse cx=\"119\" cy=\"148\" rx=\"30\" ry=\"35\" fill=\"url(#cGlow)\"/><ellipse cx=\"201\" cy=\"148\" rx=\"30\" ry=\"35\" fill=\"url(#cGlow)\"/>\n <rect x=\"108\" y=\"129\" width=\"22\" height=\"38\" rx=\"11\" fill=\"url(#cLight)\"/><rect x=\"190\" y=\"129\" width=\"22\" height=\"38\" rx=\"11\" fill=\"url(#cLight)\"/>\n <path d=\"M114 144v-3q0-5 4-6m78 9v-3q0-5 4-6\" stroke=\"white\" stroke-linecap=\"round\" stroke-width=\"4\" fill=\"none\"/>\n</g>\n<g id=\"cStar\"><path d=\"M0-13Q2-2 11 0 2 2 0 13-2 2-11 0-2-2 0-13\" fill=\"#edffb0\"/></g>\n</defs>\n</svg>");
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
    if (e === 'pensando' || e === 'listo' || o.temporal) { U.paso = e; U.mensaje = o.mensaje || ''; tPaso = setTimeout(function () { U.paso = ''; U.mensaje = ''; pintarEstado(); }, o.dura || (e === 'listo' ? 8000 : 4000)); }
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
    return b ? 'Todo al día' : 'Consultando la operación…';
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
    U.tareas = nuevas; completarHilo(); llegaron.forEach(anunciar); if (llegaron.length) refrescarBuzon();
    pintarEstado(); cuerpo(); vigilar();
  }
  function anunciar(t) {
    if(U.abierto&&enHilo(t.id)&&!document.hidden){
      if(t.estado==='listo')sonar('listo');
      setEstado(t.estado==='listo'?'listo':'alerta',{temporal:true,dura:1500});
      return;
    }
    var ok = t.estado === 'listo', m = ok ? 'Eco terminó el análisis: ' + t.titulo : 'Eco no pudo terminar: ' + t.titulo;
    avisa(m); lee(m); if (ok) { sonar('listo'); setEstado('listo', { mensaje: 'Análisis listo: ' + t.titulo }); }
  }
  /* cada 6 segundos y solo mientras haya algo preparándose y la pestaña se esté viendo */
  function vigilar(ya) {
    clearTimeout(tPoll); if (!preparando().some(function (t) { return !t.fuera; }) || document.hidden) return;
    const enChat=U.abierto&&U.resp.some(r=>r.esperaIA&&Date.now()-r.instante<18000);
    tPoll = setTimeout(function () { pide('api_ecoTareas', [{ accion: 'estado' }], function (r) { if (r && r.ok) recibir(r.tareas, r.recetas); else vigilar(); }, function () { vigilar(); }); }, ya ? 300 : enChat ? 1200 : 6000);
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
  // Solo referencias, sin guardar la respuesta ni autorizaciones.
  var contexto176=null, sesionChat, hiloActual=0;
  function identificarChat(){
    const usuario=typeof USUARIO==='object'&&USUARIO?USUARIO:null;
    const clave=String(usuario?.usuario||usuario?.nombre||'')+'|'+String(usuario?.rol||'');
    if(sesionChat!==clave){
      if(sesionChat!==undefined){U.resp=[];U.tareas={};U.lote=0;U.espera='';U.ocupado=0;semana=null;turno++;}
      sesionChat=clave;contexto176=null;hiloActual++;
    }
    return clave;
  }
  function hiloChat(){
    const m=memoria176(),ahora=Date.now(),turnos=[];
    const lotes=new Set();
    for(const r of U.resp){
      if(r.hilo!==hiloActual||!r.q||r.omitir||r.canal!==datos()?.canalEco||!r.instante||ahora-r.instante>=1200000||r.tipo==='error'||r.esperaIA||lotes.has(r.lote))continue;
      const respuesta=[r.titulo,r.resumen,...(r.puntos||[]).slice(0,6)].filter(Boolean).join(' · ').slice(0,480);
      turnos.unshift({pregunta:r.q.slice(0,240),respuesta});
      lotes.add(r.lote);
      if(turnos.length===6)break;
    }
    const ultimo=U.resp.find(r=>r.hilo===hiloActual&&r.canal===datos()?.canalEco&&!r.esperaIA&&r.tipo!=='error'&&ahora-r.instante<1200000);
    return {version:1,canal:datos()?.canalEco,fecha:m?.ref?moverFecha176(m.ref,m.dia||0):'',turnos,cobertura:ultimo?.cobertura};
  }
  function enHilo(id){return U.resp.some(r=>r.encargo===id);}
  function limitarEspera32(id,sesion){
    setTimeout(function(){
      if(sesion!==identificarChat())return;
      const r=U.resp.find(r=>r.encargo===id&&r.esperaIA);
      if(!r)return;
      Object.assign(r,{esperaIA:false,tipo:'error',titulo:'No pude confirmar el resultado a tiempo',
        resumen:'Puedes consultar la cobertura del mes directamente o reintentar tu pregunta.',
        acciones:[{que:'decir',t:'Cobertura del mes',texto:'Cobertura del mes'},{que:'decir',t:'Reintentar',texto:r.q}]});
      cuerpo();pintarEstado();pie(true);
    },17000);
  }
  function completarHilo(){
    for(const r of U.resp){
      if(!r.esperaIA)continue;
      const t=U.tareas[r.encargo],v=t?.resultado;
      if(!t||t.estado==='preparando')continue;
      r.esperaIA=false;
      if(t.estado==='listo'&&v?.conclusion){
        r.cobertura=v.cobertura;
        Object.assign(r,{titulo:v.conclusion,resumen:v.razon||'',puntos:v.puntos||[],razon:v.pasos?.length?v.pasos.join(' · '):''});
        r.acciones=[['util','Me sirvió'],['parcial','En parte'],['incorrecta','No era eso']].map(([valor,titulo])=>({que:'valorar31',id:t.id,valor,t:titulo}));
        if(r.hilo===hiloActual&&r.lote===U.lote){focoNuevo=true;lee(v.conclusion);}
      }else{
        const acciones=[{que:'decir',t:'Reintentar',texto:r.q}];
        if(/interrump|tardó demasiado/i.test(t.error))acciones.push({que:'decir',t:'Cobertura del mes',texto:'Cobertura del mes'});
        if(/tardó demasiado/i.test(t.error))acciones.push({que:'decir',t:'Rutas de hoy',texto:'Rutas de hoy'},{que:'decir',t:'Ver semana',texto:'Rutas de esta semana'});
        Object.assign(r,{tipo:'error',titulo:'No pude terminar la consulta',resumen:t.error||'Repite la pregunta.',acciones});
      }
    }
  }
  function recordar176(tema,ref,dias,dia,sede) {
    contexto176={tema:tema,ref:ref,dias:dias,dia:dia,sede:sede,limite:Date.now()+1200000};
  }
  function memoria176(){
    if(contexto176 && Date.now()>=contexto176.limite) contexto176=null;
    return contexto176;
  }
  function moverFecha176(f,n){
    var d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);
    return d.toISOString().slice(0,10);
  }
  function planoChat(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,;:]/g,' ').replace(/\s+/g,' ').trim();
  }
  function mensajeChat(titulo,resumen){
    return {tema:'dialogo',titulo:titulo,resumen:resumen};
  }
  const diasChat=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
  // Solo intenciones completas de lectura. Las preguntas sobre una persona, una
  // recomendación o varias fechas conservan la interpretación conversacional.
  function directa31(t,hoy,lunes){
    const temas={
      auditoria:/^(?:ver |muestrame |dame )?(?:la |mi )?auditoria(?: de(?: eco)?)?$/,
      prioridades:/^(?:que (?:debo |hay que |tengo que )?revisar hoy|prioridades de hoy|que requiere atencion hoy)$/,
      cobertura:/^(?:cobertura del mes|que (?:sedes|clientes) (?:quedan|estan) sin ruta este mes)$/,
      anticipadas:/^(?:ver |muestrame )?(?:las )?(?:visitas|recolecciones) (?:anticipadas|adelantadas)$/,
      demoras:/^(?:ver )?(?:demoras|puntualidad)(?: por conductor)?(?: (?:de )?este mes)?$/,
      combustible:/^(?:ver )?(?:consumo de |rendimiento de |gasto de )?combustible(?: (?:de )?este mes)?$/,
      capacidad:/^(?:ver )?capacidad (?:de )?esta semana$/,
      ahorro:/^(?:ver )?ahorro (?:de )?(?:los )?borradores(?: de esta semana)?$/
    };
    for(const que of Object.keys(temas))if(temas[que].test(t))return {tema:'lectura31',que};
    const periodo=t.match(/ (?:para |de |del |en )?(?:el dia de |el dia |la )?(hoy|manana|ayer|esta semana|proxima semana|semana que viene)$/);
    if(!periodo)return;
    const parte=t.slice(0,periodo.index);
    const ruta=/^(?:(?:como (?:se )?(?:esta|estan|tenemos|tengo|quedaron|quedo|ven|ve|encuentran|encuentra|has|hemos|han|tienes|fueron|fue)(?: (?:programad|planificad|organizad|armad|previst|asignad|distribuid|estructurad|preparad)[ao]s?)?|cuales son|cuales|cuantas|que|muestrame|ver|dame|hay|tenemos) )?(?:(?:la )?(?:programacion|planificacion|organizacion|distribucion) de )?(?:todas )?(?:la |las |mis |nuestras )?rutas?(?: (?:que )?(?:hay|tengo|tenemos|estan|esta|se tienen|se encuentran|se han|tenemos que hacer))?(?: programadas?| previstas?| planificadas?| asignadas?| de recoleccion)?$/;
    const clientes=/^(?:(?:que|cuantos|cuantas|muestrame|cuales son) )?(?:los |las )?(?:clientes|paradas|sedes)(?: (?:que )?(?:hay|tenemos|tengo|estan|vamos a visitar))?(?: programad[oa]s| previst[oa]s)?$/;
    if(!ruta.test(parte)&&!clientes.test(parte))return;
    let ref=periodo[1]==='esta semana'?lunes:moverFecha176(lunes,7),dia;
    if(!periodo[1].includes('semana')){
      const fecha=moverFecha176(hoy,{hoy:0,manana:1,ayer:-1}[periodo[1]]);
      dia=(new Date(fecha+'T12:00:00Z').getUTCDay()+6)%7;
      if(dia===6)return mensajeChat('El domingo está fuera del plan semanal de lunes a sábado.','Indica otro día para consultar el plan.');
      ref=moverFecha176(fecha,-dia);
    }
    const detalle=clientes.test(parte);
    return {tema:detalle?'clientes':dia==null?'rutas':'dia',detalle,ref,dia};
  }
  function interpretar176(texto) {
    var t=planoChat(texto).replace(/^(?:(?:hola|buenas|buenos dias|buenas tardes|buenas noches|eco|por favor|oye|dime|me dices|me puedes decir|puedes decirme|quisiera saber|quiero saber)\s+)+/,'').replace(/ (?:por favor|porfa|eco)$/,'');
    var m=memoria176(),hoy=ahoraDia(),semanaActual=moverFecha176(hoy,-((new Date(hoy+'T12:00:00Z').getUTCDay()+6)%7));
    if(/^(?:hola|eco|buenas|buenos dias|buenas tardes|buenas noches|como estas|que tal|estas ahi|me escuchas)$/.test(t))return mensajeChat('¡Hola! Aquí estoy.',m&&m.ref?'¿Seguimos con la semana del '+corta(m.ref)+' o quieres revisar otra fecha?':'¿Qué quieres revisar de Logística?');
    if(/^(?:(?:ok|vale|muchas|mil) )*gracias(?: por (?:todo|la ayuda))?$/.test(t))return mensajeChat('¡Con gusto!');
    t=t.replace(/ gracias$/,'');
    if(/^(?:no (?:es eso|era eso|me entendiste|es lo que (?:te )?pregunte)|me respondiste otra cosa|eso no)$/.test(t))
      return mensajeChat('Entendí mal tu pregunta.',m&&m.ref?'¿Qué dato quieres revisar de '+(m.dia!=null?corta(moverFecha176(m.ref,m.dia)):'la semana del '+corta(m.ref))+'?':'¿Qué querías consultar exactamente?');
    if(/^(?:olvida (?:el )?contexto|cambiar de tema|empezar de nuevo)$/.test(t)) return {tema:'olvidar'};
    if(/^(?:si|ok|adelante|aprobado|apruebo|confirmo|hazlo|aplica|ejecuta|muevelas|publicalas|guardalo|guardala|dale)(?: asi)?$/.test(t))return {tema:'aclarar'};
    var plazo=t.match(/^(?:(?:proyecta|simula|preve|muestrame|revisa|como se ven|como quedarian|que tengo para|y)(?: la planificacion| las rutas)?(?: para)?(?: los)?(?: proximos)?|proyeccion de) (\d+) dias?$/);
    if(plazo)return {tema:'simular',dias:Number(plazo[1])};
    if(m && m.dias && /^(?:y )?(?:cuales|que sedes|que visitas|cuales son)(?: son| quedan| siguen)?(?: las)? (?:previstas|estimadas|proyectadas|pendientes|sin fecha)$/.test(t))return {tema:/pendientes|sin fecha/.test(t)?'faltas':'estimadas',dias:m.dias};
    if(/\b(?:mueve|quita|borra|pasa|publica|guarda|asigna|elimina|agrega|cambia|aprueba|programa|arma|reprograma|envia|cancela|traslada|optimiza|organiza)\b/.test(t))return null;
    const directa=directa31(t,hoy,semanaActual);
    if(directa)return directa;
    var proxima=/\b(?:proxima semana|semana proxima|semana que viene|siguiente semana|semana siguiente)\b/.test(t);
    var actual=/\b(?:esta semana|semana actual)\b/.test(t);
    var ref=actual?semanaActual:proxima?moverFecha176(semanaActual,7):m&&m.ref;
    if(m && m.ref && /^y (?:la )?siguiente(?: semana)?$/.test(t)) ref=moverFecha176(m.ref,7);
    // Después de una respuesta libre, la referencia puede estar en el texto del diálogo.
    const ultimo=U.resp.find(r=>r.hilo===hiloActual&&!r.ext&&r.tipo!=='error');
    if(!m&&!actual&&!proxima&&ultimo?.encargo&&Date.now()-ultimo.instante<1200000)return null;
    if(m?.ambiguo&&!actual&&!proxima){
      if(/^(?:y )?(?:cuales|cuales son|quienes|quienes son|muestramelas|dame el detalle)$/.test(t)){
        m.precisar=true;
        return mensajeChat('¿Las rutas con riesgo o las sedes sin día?');
      }
      if(m.precisar&&/^(?:las |los )?(?:sedes|clientes|pendientes)(?: sin dia)?$/.test(t))return {tema:'pendientes',ref:ref};
      if(m.precisar&&/^(?:las )?(?:rutas|de riesgo|que tienen riesgo)(?: con riesgo)?$/.test(t))return {tema:'riesgos',ref:ref,detalle:true};
    }
    var seguimiento=consultaEnContexto(t,m,ref,semanaActual,hoy,actual||proxima);
    if(seguimiento!==undefined)return seguimiento;
    if(!m && /^(?:cuales son esas rutas|y la siguiente|y cuales|muestrame como quedaria|cuales son las estimadas|cuales quedan pendientes)$/.test(t))return {tema:'sinContexto'};
    if(!ref || /\b(?:hoy|manana|ayer|mes|ano|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d+)\b/.test(t))return null;
    var tema;
    if(/^(?:y )?(?:como (?:va|viene|esta|tenemos|queda|se ve)|que (?:hay|tenemos)|resumen(?: de)?|muestrame)? ?(?:la )?(?:proxima semana|semana proxima|semana que viene|siguiente semana|semana siguiente|esta semana|semana actual|siguiente)$/.test(t))tema='resumen';
    else if(/^(?:y )?(?:que (?:clientes|sedes)|cuales|sedes|clientes)(?: estan| siguen| quedan)? (?:sin dia|sin fecha|pendientes)(?: (?:para )?(?:la )?(?:esta|proxima) semana)?$/.test(t))tema='pendientes';
    else if(/^(?:y )?(?:que |cuales |cuantas |las |los )?(?:visitas |rutas |sedes |paradas )?(?:estan |quedan |hay )?(?:fuera de horario|horarios|conflictos)(?: (?:de |para )?(?:la )?(?:esta|proxima) semana)?$/.test(t))tema='horarios';
    else if(/^(?:y )?(?:cuales son |cuales |que |muestrame )?(?:las |esas )?rutas(?: (?:hay |de |para )?(?:la )?(?:esta|proxima) semana)?$/.test(t))tema='rutas';
    else if(m && /^(?:y )?(?:cuales|cuales son|cuales son esas|muestramelas|dame el detalle)$/.test(t))tema=m.tema==='resumen'?'rutas':m.tema;
    else if(m && /^(?:y )?(?:que propones|que cambio propones|muestrame como quedaria|como quedaria|que sugieres|ver propuesta)$/.test(t))tema='alternativa';
    if(tema)return {tema:tema,ref:ref};
    return null;
  }
  // Resolvemos por separado la fecha, el dato pedido y las referencias al turno anterior.
  function consultaEnContexto(t,m,ref,lunes,hoy,semanaExplicita){
    var activos=m&&m.ref, dia, sede, tema, detalle=true;
    var anterior=activos&&!semanaExplicita;
    function periodo(){
      if(!tema)tema='rutas';
      var pedir=dia==null?mensajeChat('¿Qué período quieres consultar?', 'Por ejemplo, «el martes de la próxima semana» o «esta semana».')
        :mensajeChat('¿El '+diasChat[dia]+' de esta semana o de la próxima?');
      pedir.falta={tema:tema,dia:dia,detalle:detalle};
      return pedir;
    }
    if(m&&m.falta&&/^(?:de |para )?(?:la )?(?:proxima|que viene|esta|actual)$/.test(t)){
      ref=/proxima|que viene/.test(t)?moverFecha176(lunes,7):lunes;
      return Object.assign({ref:ref},m.falta);
    }
    if(/^(?:y )?(?:por ?que|como asi|a que te refieres|no entendi|explicame eso)$/.test(t)){
      if(!activos)return mensajeChat('¿Qué quieres que te explique?', 'Indícame la ruta o el dato que quieres revisar.');
      if(m.tema==='resumen'||m.tema==='rutas'||m.tema==='riesgos'||m.tema==='horarios')return {tema:'riesgos',ref:m.ref,dia:m.dia,detalle:true};
      return mensajeChat('¿Qué parte quieres que revise?', '¿El horario de una visita, quién conduce o las paradas previstas?');
    }
    var dias=t.match(/\b(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|hoy|manana|ayer)\b/g)||[];
    if(dias.length>1||/\b(?:mes|ano|quincena|anterior|pasada|proximo|cada|todos los dias)\b|\d/.test(t))return;
    if(dias.length){
      dia=diasChat.indexOf(dias[0]);
      if(dia<0){
        if(semanaExplicita)return;
        var fecha=moverFecha176(hoy,{ayer:-1,hoy:0,manana:1}[dias[0]]);
        dia=(new Date(fecha+'T12:00:00Z').getUTCDay()+6)%7;
        ref=moverFecha176(fecha,-dia);
      }
    }else if(anterior)dia=m.dia;
    var parte=t.replace(/^(?:no )?(?:me referia|quise decir|hablaba de|era|mejor) /,'')
      .replace(/\b(?:de |para )?(?:la )?(?:proxima semana|semana proxima|semana que viene|siguiente semana|semana siguiente|esta semana|semana actual)\b/,' ')
      .replace(/\b(?:para |a |al |de |del )?(?:el )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|hoy|manana|ayer)\b/,' ')
      .replace(/\s+/g,' ').trim().replace(/^(?:y|no|entonces)(?: |$)/,'');
    if(m&&m.falta&&!parte&&(dias.length||semanaExplicita)){
      tema=m.falta.tema;detalle=m.falta.detalle;
      if(dia==null)dia=m.falta.dia;
      if(!ref)return periodo();
      if(dia===6)return mensajeChat('El plan semanal solo muestra de lunes a sábado.', '¿Quieres que revise el sábado o el lunes siguiente?');
      if(tema==='rutas'&&dia!=null)tema='dia';
      return {ref:ref,tema:tema,dia:dia,detalle:detalle&&tema!=='rutas'&&tema!=='dia'};
    }
    var sujeto=parte.match(/^(?:y )?(?:la |el )?(primera|segunda|tercera|cuarta|quinta|ultima|primero|segundo|tercero|ultimo)(?: parada| sede| cliente)?$/);
    if(sujeto&&anterior&&m.tema==='clientes'){
      if(!Number.isInteger(dia))return mensajeChat('¿De qué día quieres ver esa parada?');
      return {tema:'ficha',ref:ref,dia:dia,detalle:true,ordinal:sujeto[1]};
    }
    if(dias.length && (!parte||/^(?:como va|que hay|que tenemos|que tenemos para|muestrame|como estamos|que toca|como queda|que rutas hay)$/.test(parte))){
      if(!parte&&anterior&&['clientes','conductor','horas','riesgos'].includes(m.tema))tema=m.tema;
      else {tema='dia';detalle=false;}
    }else if(/^(?:(?:que|cuales|cuantos|cuantas|cuales son|muestrame|dame|ver|lista de) )?(?:los |las |esas |esos )?(?:clientes|sedes|visitas|paradas)(?: (?:van|toca|tocan|vamos a visitar|visitamos|hay|hay que visitar|tenemos|vamos a atender|atendemos|estan programad[oa]s|quedaron|tiene|lleva|estan|incluye))?(?: (?:en esa ruta|en esa|ese dia|en la ruta|programad[oa]s|previstas|para ese dia))?$/.test(parte)||
        /^(?:a quienes? (?:vamos a visitar|visitamos|le toca|vamos a recoger|vamos a atender)|quienes van|dame los nombres)$/.test(parte)){
      tema='clientes';
    }else if(/^(?:quien(?:es)? (?:va|van|maneja|conduce|la lleva|la hace|va a manejar|va a conducir|cubre|hace|es el conductor|es el chofer|esta asignado|tiene asignada)(?: (?:esa |la )?ruta| el camion| ese dia)?|(?:que |el |cual es el )?(?:conductor|chofer)(?: va| esta asignado)?|quien)$/.test(parte)){
      tema='conductor';
    }else if(/^(?:a que hora(?: (?:llega|llegamos|es|pasa|pasamos|van|vamos|esta prevista|le toca))?|a que horas|(?:que |los |las |sus )?(?:horas|horarios)(?: tienen| tiene)?)$/.test(parte)){
      tema='horas';
    }else if(/^(?:(?:cuales|que|cuantas|muestrame)(?: son)? )?(?:las |esas )?(?:rutas |visitas |paradas )?(?:estan |tienen |hay )?(?:en riesgo|riesgos?|con riesgo|con problemas|fuera de horario)$/.test(parte)){
      tema='riesgos';
    }else if(/^(?:(?:que|cuantas|cuales|cuales son|muestrame|ver|dame)(?: todas)? )?(?:todas las |las |esas )?rutas(?: hay| tenemos| estan previstas| estan programadas)?$/.test(parte)){
      if(!ref){tema=dia==null?'rutas':'dia';detalle=false;return periodo();}
      if(dia==null)return {tema:'rutas',ref:ref};
      tema='dia';detalle=false;
    }else if(/^(?:cuales|cuales son|quienes|quienes son|dame el detalle|muestramelas|cuantas son)$/.test(parte)&&anterior&&dia!=null){
      tema='clientes';
    }else if(anterior&&m.sede&&/^(?:cuando (?:le toca|fue la ultima recoleccion)|con que frecuencia|su frecuencia|que frecuencia tiene|cuando fue la ultima vez)$/.test(parte)){
      tema='ficha';
    }else return;
    if(dia===6)return mensajeChat('El plan semanal solo muestra de lunes a sábado.', '¿Quieres que revise el sábado o el lunes siguiente?');
    if(!ref)return periodo();
    if(anterior&&!dias.length&&m.sede&&['conductor','ficha','horas'].includes(tema))sede=m.sede;
    return {tema:tema,ref:ref,dia:dia,sede:sede,detalle:detalle};
  }
  function detalleChat(S,q){
    var fecha=q.dia==null?null:moverFecha176(S.lunes,q.dia);
    var dias=S.dias.filter(d=>!fecha||d.fecha===fecha);
    if(!dias.length)throw Error('Día sin datos');
    var titulo=fecha?diaCorto(fecha)+' · '+rango(calcularSemana(S)):'Semana del '+rango(calcularSemana(S));
    var filas=[],rutas=[],avisos=[];
    dias.forEach(d=>d.rutas.forEach(r=>{
      if(r.tipo==='planta'||!r.paradas.length)return;
      var rotulo=(fecha?'':diaCorto(d.fecha)+' · ')+(r.vehiculo||'Sin vehículo');
      var conductor=r.conductor||'Conductor por asignar';
      var calc=q.tema==='riesgos'?p42Calc_(r,S):null;
      var cap=Number((S.capacidad&&S.capacidad.camiones||{})[f48Veh_(r.vehiculo)])||0;
      if(calc&&cap>0&&calc.kg>cap)avisos.push(rotulo+' · '+calc.kg+' kg previstos para '+cap+' kg de capacidad.');
      rutas.push({nombre:rotulo,conductor:conductor,cap:cap});
      r.paradas.forEach((p,i)=>{
        var c=S.clientes[p.clienteId]||{},nombre=c.nombre||p.nombre||'Sede '+p.clienteId;
        var hora=p.horaPlan?h12(p.horaPlan):'Sin hora asignada';
        filas.push({id:p.clienteId,nombre:nombre,c:c,hora:hora,ruta:rotulo,conductor:conductor,pos:i+1});
        if(calc&&!d.pasado&&!p.hecha&&!p.suspendido){
          var v=calc.p[i],fin=plMin_(c.hHasta);
          if(fin!=null&&v.lleg+Number(v.sitio)>fin)avisos.push(rotulo+' · '+nombre+' · El servicio podría terminar después del cierre de '+h12(c.hHasta)+'.');
          else if(v.ok===false)avisos.push(rotulo+' · '+nombre+' · Llegada prevista fuera del horario de atención.');
        }
      });
    }));
    var t={tipo:'consulta',titulo:titulo,acciones:[fecha?{que:'dia',fecha:fecha,t:'Abrir el día',p:1}:{que:'semanaEco',lunes:S.lunes,t:'Abrir semana',p:1}]};
    function aclarar(texto){return {tipo:'consulta',titulo:texto,recordar:false};}
    if(q.ordinal){
      if(rutas.length!==1)return aclarar('Necesito una sola ruta para identificar esa parada. ¿Qué sede buscas?');
      var pos=['primera','segunda','tercera','cuarta','quinta','ultima'].indexOf(q.ordinal.replace(/o$/,'a'));
      var x=filas[pos===5?filas.length-1:pos];
      if(!x)return aclarar('Esa posición no aparece en la ruta. ¿Qué sede buscas?');
      q.sede=x.id;
    }
    if(q.sede){
      var actual=filas.filter(x=>x.id===q.sede);
      if(actual.length!==1)return aclarar('Esa visita ya no se identifica con certeza. ¿Revisamos las paradas del día?');
      var a=actual[0],c=a.c;
      t.titulo=a.nombre+' · '+corta(fecha);
      t.sede=a.id;
      t.resumen=q.tema==='conductor'?a.conductor+' · '+a.ruta:'Parada '+a.pos+' · '+a.hora+' · '+a.conductor;
      if(q.tema==='ficha')t.puntos=[c.frec?'Frecuencia '+c.frec:'Sin frecuencia registrada',c.ultima?'Última recolección registrada el '+corta(c.ultima):'Sin última recolección registrada',c.proxima?'Próxima fecha por frecuencia, '+corta(c.proxima):'Sin próxima fecha por frecuencia'];
      return t;
    }
    if(!filas.length){t.resumen='No veo rutas de recolección en ese período.';return t;}
    if(q.tema==='conductor'){
      if(rutas.length===1)t.resumen=rutas[0].conductor+' · '+rutas[0].nombre;
      else t.puntos=rutas.map(r=>r.nombre+' · '+r.conductor);
    }else if(q.tema==='riesgos'){
      t.resumen=avisos.length?'Encontré '+n(avisos.length,'riesgo','riesgos')+' en el plan.':'No detecté riesgos con los datos disponibles.';
      t.puntos=avisos;
      if(rutas.some(r=>!r.cap))t.razon='Falta la capacidad de al menos un vehículo para evaluar toda la carga.';
    }else{
      t.resumen='Hay '+n(filas.length,'parada prevista','paradas previstas')+' en '+n(rutas.length,'ruta','rutas')+'.';
      t.puntos=filas.slice(0,40).map(x=>(rutas.length>1?x.ruta+' · ':'')+x.pos+'. '+x.nombre+' · '+x.hora);
      if(filas.length>40)t.razon='Te muestro las primeras 40. Puedes pedirme un día concreto.';
    }
    return t;
  }
  function riesgo176(S,ref,tema,dia) {
    var W=calcularSemana(S), filas=[], faltanCap=0;
    if(tema==='dia'){
      var f=moverFecha176(S.lunes,dia),d=S.dias.find(function(x){return x.fecha===f;});
      if(!d)throw Error('Fecha fuera de la semana');
      var rutas=d.rutas.filter(function(r){return r.tipo!=='planta'&&r.paradas.length;});
      return {tipo:'consulta',titulo:diaCorto(f)+' · '+rango(W),resumen:rutas.length?n(rutas.length,'ruta prevista','rutas previstas'):'Sin rutas de recolección para ese día.',
        puntos:rutas.map(function(r){return (r.vehiculo||'Sin vehículo')+' · '+(r.conductor||'Por asignar')+' · '+n(r.paradas.length,'parada','paradas')+' · '+(r.estadoPlan==='borrador'?'borrador':'publicada');}),
        acciones:[{que:'dia',fecha:f,t:'Abrir el día',p:1}]};
    }
    S.dias.forEach(function(d){ d.rutas.forEach(function(r){
      if(r.tipo==='planta' || !r.paradas.length)return;
      var calc=p42Calc_(r,S), cap=Number((S.capacidad&&S.capacidad.camiones||{})[f48Veh_(r.vehiculo)])||0;
      var riesgo=function(k,paradas){return paradas.filter(function(p,i){
        var c=S.clientes[p.clienteId]||{}, fin=plMin_(c.hHasta),v=k.p[i];
        return !p.hecha && !d.pasado && !p.suspendido && (v.ok===false || (fin!==null && v.lleg+Number(v.sitio)>fin));
      });};
      var fuera=riesgo(calc,r.paradas),sobre=cap>0 && calc.kg>cap;
      if(!cap)faltanCap++;
      var nombre=diaCorto(d.fecha)+' · '+(r.vehiculo||'Sin vehículo')+' · '+n(r.paradas.length,'parada','paradas');
      var detalles=[];
      if(sobre)detalles.push(calc.kg+' kg estimados para '+cap+' kg de capacidad');
      if(fuera.length)detalles.push(n(fuera.length,'horario en riesgo','horarios en riesgo'));
      var alternativa='';
      if(tema==='alternativa' && fuera.length && !sobre && !r.estadoRuta && !r.paradas.some(function(p){return p.hecha;}) && r.paradas.length<=40){
        var mejor=fuera.length;
        fuera.forEach(function(p){
          var antes=r.paradas.indexOf(p);
          for(var j=0;j<antes;j++){
            var paradas=r.paradas.slice();paradas.splice(antes,1);paradas.splice(j,0,p);
            var k=p42Calc_(Object.assign({},r,{paradas:paradas,tramos:null,km:null}),S), lista=riesgo(k,paradas);
            if(lista.length<mejor && !lista.some(function(x){return !fuera.includes(x);}) && k.regreso<=calc.regreso){
              mejor=lista.length;alternativa='Probar '+((S.clientes[p.clienteId]||{}).nombre||'la parada '+(antes+1))+' en la posición '+(j+1)+'. Riesgos de horario de '+fuera.length+' a '+mejor+'.';
            }
          }
        });
      }
      filas.push({nombre:nombre,detalle:detalles.join(' · '),propuesta:alternativa});
    }); });
    var riesgos=filas.filter(function(x){return x.detalle;}), t={tipo:'consulta',titulo:'Semana del '+rango(W),acciones:[{que:'semanaEco',lunes:W.lunes,conf:riesgos.length>0,t:riesgos.length?'Revisar en Planificar':'Abrir semana',p:1}]};
    if(tema==='resumen'&&riesgos.length&&W.sin.length)contexto176.ambiguo=true;
    t.resumen=n(filas.length,'ruta','rutas')+' con '+n(W.total,'parada','paradas')+'. '+n(riesgos.length,'ruta con riesgo','rutas con riesgo')+' por horario o carga. '+n(W.sin.length,'sede sin día','sedes sin día')+'.';
    if(tema==='rutas'||tema==='alternativa'){
      var L=tema==='alternativa'&&riesgos.length?riesgos:filas;
      t.puntos=L.map(function(x){return x.nombre+(x.detalle?' · '+x.detalle:'')+(tema==='alternativa'&&x.detalle?' · '+(x.propuesta||'Revisar en Planificar. No encontré un cambio de orden seguro.'):'');});
    }
    t.razon=tema==='alternativa'?'Simulación de orden con tiempos estimados. Ninguna ruta cambió.':'Incluye llegadas y servicios que terminarían después del cierre.';
    if(faltanCap)t.razon+=' Sin capacidad registrada para '+n(faltanCap,'ruta','rutas')+'.';
    if(riesgos.length)t.tono='warn';
    return t;
  }
  function proyeccion176(r,q) {
    var dias=r.dias||[],p=r.proyeccion||[],a=r.pendientes||[];
    if(dias.length!==q.dias || !Array.isArray(r.proyeccion))throw Error('plazo');
    var t={tipo:'consulta',titulo:'Simulación de '+q.dias+' días · '+corta(dias[0].fecha)+' – '+corta(dias.at(-1).fecha)};
    var total=dias.reduce(function(v,d){return v+d.paradas;},0);
    t.resumen=n(total,'parada en el plan','paradas en el plan')+' y '+n(p.length,'visita estimada','visitas estimadas')+' que dependen de futuras recolecciones. '+n(a.length,'aviso de revisión','avisos de revisión')+'.';
    var L=q.tema==='estimadas'?p:q.tema==='faltas'?a:[];
    t.puntos=L.slice(0,40).map(function(x){return diaCorto(x.fecha)+' · '+x.sede+(x.motivo?' · '+x.motivo:'');});
    t.razon=(L.length>40?'Se muestran las primeras 40. ':'')+'No se guardaron cambios. Usa Reglas para configurar el plazo.';
    return t;
  }
  function consulta176(texto,q) {
    function termina(t) {
      U.ocupado=0;U.espera='';
      if($('eco-texto').value.trim()===texto)$('eco-texto').value='';
      respuesta(texto,[t]);pintarEstado();pie(true);
    }
    function fallo(){contexto176=null;termina({tipo:'error',titulo:'No pude verificar el período',resumen:'Vuelve a consultar la semana o el número de días. No cambié rutas.'});}
    if(q.tema==='lectura31'){
      contexto176=null;
      const sesion=identificarChat(),auditoria=q.que==='auditoria';
      pide('api_ecoTareas',[{accion:auditoria?'auditoria':'operacion',tema:q.que}],function(r){
        if(sesion!==identificarChat())return;
        const d=r?.lectura;
        if(!r?.ok||!d)return termina({tipo:'error',titulo:'No pude verificar los datos',resumen:r?.error||'Intenta de nuevo.'});
        const puntos=(d.puntos||[]).slice(0,40);
        if(d.puntos?.length>40)puntos.push('Se muestran 40 de '+d.puntos.length+' resultados.');
        termina({tipo:'consulta',omitir:auditoria,cobertura:q.que==='cobertura'?{mes:ahoraDia().slice(0,7),zona:''}:undefined,titulo:d.titulo,resumen:d.resumen,puntos,metricas:d.metricas||[],
          razon:[d.nota,(d.fuentes||[]).join(' · ')].filter(Boolean).join(' · ')});
      },fallo);return;
    }
    if(q.tema==='dialogo'){
      if(q.falta)contexto176={falta:q.falta,limite:Date.now()+1200000};
      termina({tipo:'consulta',titulo:q.titulo,resumen:q.resumen});return;
    }
    if(q.tema==='olvidar') {contexto176=null;hiloActual++;termina({tipo:'consulta',omitir:true,titulo:'Contexto borrado',resumen:'La siguiente pregunta comienza otro tema.'});return;}
    if(q.tema==='sinContexto'){termina({tipo:'consulta',titulo:'¿Qué período quieres consultar?',resumen:'Indica una semana o prueba «Simula 45 días».'});return;}
    if(q.tema==='aclarar') {termina({tipo:'consulta',titulo:'No hice cambios',resumen:'Abre la propuesta concreta y confirma sus datos antes de aplicarla.'});return;}
    if(q.dias!==undefined && (!Number.isInteger(q.dias)||q.dias<1||q.dias>90)){termina({tipo:'error',titulo:'Elige de 1 a 90 días'});return;}
    if(q.dias) {
      pide('api_asisProbar',[{dias:q.dias}],function(r){
        if(!r||!r.ok)return fallo();
        try { var t=proyeccion176(r,q); }catch(e){return fallo();}
        recordar176(q.tema,null,q.dias);termina(t);
      },fallo); return;
    }
    semanaEco(q.ref,function(S){
      if(!S)return fallo();
      if(S.lunes!==q.ref)return fallo();
      if(q.detalle){
        try{var ficha=detalleChat(S,q);}catch(e){return fallo();}
        if(ficha.recordar!==false)recordar176(q.tema,S.lunes,null,q.dia,ficha.sede);
        termina(ficha);return;
      }
      recordar176(q.tema,S.lunes,null,q.dia);
      if(q.tema==='pendientes'||q.tema==='horarios'){
        U.ocupado=0;U.espera='';if($('eco-texto').value.trim()===texto)$('eco-texto').value='';
        responderSemana(q.tema,texto);pie(true);return;
      }
      try{var t=riesgo176(S,q.ref,q.tema,q.dia);}catch(e){return fallo();}
      termina(t);
    });
  }


  function preguntarle(texto, pensar) {
    texto = String(texto || '').trim(); if (!texto || U.ocupado) return; abrir();
    U.ocupado = 1; U.espera = texto; focoNuevo=true; pintarEstado(); cuerpo(); pie();
    var fin = function () { U.ocupado = 0; U.espera = ''; };
    var pregunta= !pensar && interpretar176(texto);
    if(pregunta) return consulta176(texto,pregunta);
    var previo=memoria176(),sesion=identificarChat(),hilo=hiloChat();
    contexto176=null;
    pide('api_ecoConsulta', [{texto:texto,pensar:!!pensar,hilo:hilo}], async function (r) {
      if(sesion!==identificarChat())return;
      if(r&&r.ok&&!r.propuesta&&r.tarjetas?.length===1&&/^Lo dejé anotado\./i.test(r.tarjetas[0].resumen||'')){
        contexto176=previo;
        r.tarjetas=[{tipo:'consulta',titulo:'No entendí bien la pregunta.',resumen:memoria176()?.ref?'¿Te refieres a las paradas, al conductor o a otro dato de la ruta?':'¿Me indicas el día, la sede o el vehículo que quieres revisar?'}];
      }
      if (r && r.propuesta) {
        var p = r.propuesta;
        if (await Eco3133.revisarPropuesta(p)) {
          var c = await new Promise(function(resolve){ pide('api_ecoResponder', ['', {confirmarEco:p.id}],resolve,function(e){resolve({ok:false,error:e});}); });
          r = c && c.ok ? { ok:true,estado:c.estado,tarjetas:[{tipo:'consulta',titulo:c.hecho?'Cambio confirmado':'Sin cambios',resumen:c.respuesta}] } : c;
        } else r = {ok:true,estado:'info',tarjetas:[{tipo:'consulta',titulo:'Sin cambios',resumen:'Propuesta cancelada.'}]};
      }
      fin();
      if (!r || !r.ok) { respuesta(texto, [{ tipo: 'consulta', titulo: 'No pude responder', resumen: (r && r.error) || 'Vuelve a intentar.', acciones: [{ que: 'decir', t: 'Reintentar', texto: texto }] }]); }
      else if (r.via === 'diferida'&&r.tarea.dialogo) {
        respuesta(texto,[{tipo:'consulta',titulo:r.tarea.mensaje,encargo:r.tarea.id,esperaIA:true,id:'t:'+r.tarea.id}]);
        registrar(Object.assign({fuera:false},r.tarea));vigilar(true);
        limitarEspera32(r.tarea.id,sesion);
      }
      else if (r.via === 'diferida') { U.lote = ++U.k; $('eco-cuerpo').scrollTop=0; registrar(Object.assign({ fuera: false }, r.tarea)); lee(r.tarea.mensaje); avisa(r.tarea.mensaje); }
      else { respuesta(texto, r.tarjetas || []); if (r.estado === 'hecha' || (r.tarjetas || []).some(function (t) { return t.tipo === 'optimizacion'; })) tras(); }
      var i = $('eco-texto'); if (i && i.value.trim()===texto) i.value = ''; pintarEstado(); pie(true);
    }, function (e) { fin(); respuesta(texto, [{ tipo: 'consulta', titulo: 'No pude responder', resumen: e, acciones: [{ que: 'decir', t: 'Reintentar', texto: texto }] }]); pintarEstado(); pie(true); });
  }
  function respuesta(q, L) {
    if (!L.length) L=[{tipo:'consulta',titulo:'Sin resultados',resumen:'Prueba con otra fecha o sede.'}];
    var lote = ++U.k; L.slice().reverse().forEach(function (t) { U.resp.unshift(Object.assign({ id: 'r' + (++U.k), lote: lote, q: q, hora: ahora(), acciones: [], metricas: [], instante:Date.now(), canal:datos()?.canalEco, hilo:t.omitir?null:hiloActual }, t)); });
    U.resp = U.resp.slice(0, Math.max(14,L.length)); U.lote = lote; focoNuevo=true;
    if(L[0]) setEstado(L[0].tono==='warn'||L[0].tipo==='error'||L[0].titulo==='No pude responder'?'alerta':'listo',{dura:2200,temporal:true});
    cuerpo(); if (L[0]) lee(L[0].titulo + '. ' + (L[0].resumen || ''));
  }
  /* algo cambió en las rutas: que lo vea la pantalla de atrás */
  function tras() {
    if(U.abierto) semanaEco();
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
      (t.lote && t.tipo==='consulta'?'':'<div class="ec-hd"><b>' + esc(t.rotulo || TIPO[t.tipo] || 'Eco') + '</b><time>' + esc(t.cuando || h12(t.hora)) + '</time></div>') +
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
    if (t.estado === 'error') return Object.assign(base, { tipo: 'error', resumen: t.error || 'El análisis se interrumpió.', acciones: [t.dialogo?{que:'decir',texto:t.pregunta,t:'Volver a preguntar',p:1}:{ que: 'tarea', ac: 'reintentar', t: 'Reintentar', p: 1, id: t.id }, { que: 'tarea', ac: 'descartar', t: 'Descartar', id: t.id }] });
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
    var b = datos(), I = (b && b.items) || [], act = [], hist = [], T = tareas().filter(t=>!enHilo(t.id)), res = U.resp;
    res.filter(function (r) { return r.lote === U.lote || r.ext; }).forEach(function (r) { act.push(r); });
    T.filter(function (t) { return t.estado === 'error' || (t.estado === 'listo' && !t.aplicada); }).forEach(function (t) { act.push(deTarea(t)); });
    I.filter(function (x) { return x.carpeta === 'ale' && !x.leida; }).concat(I.filter(function (x) { return x.carpeta === 'pide'; })).forEach(function (x) { act.push(deEco(x)); });
    // El historial de preguntas aparece en orden dentro de la conversación.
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
  /* Semana consultada en el planificador. Solo lectura, sin editar el plan en memoria. */
  var semana, turno = 0, saludo, focoNuevo = false;
  function saludar() {
    var m = $('eco-personaje');
    clearTimeout(saludo); m.classList.remove('hola'); void m.offsetWidth; m.classList.add('hola');
    saludo = setTimeout(function () { m.classList.remove('hola'); }, 1450);
  }
  function calcularSemana(S) {
    var W = { lunes:S.lunes, dias:[], total:0, fuera:[], sin:[], fin:S.dias[S.dias.length-1].fecha };
    S.dias.forEach(function (d) {
      var cantidad = 0;
      d.rutas.forEach(function (r) {
        if (r.tipo === 'planta') return;
        var K = p42Calc_(r, S);
        r.paradas.forEach(function(p,i) {
          var c = S.clientes[p.clienteId] || {}, k = K.p[i];
          cantidad++;
          if (d.pasado || d.feriado || p.hecha || p.suspendido || k.ok !== false) return;
          W.fuera.push({fecha:d.fecha, sede:c.nombre || p.nombre || 'Sede '+p.clienteId, vehiculo:r.vehiculo, pos:i+1, desde:c.hDesde, hasta:c.hHasta, llegada:k.lleg, tipo:c.hTipo});
        });
      });
      if (cantidad) W.dias.push({fecha:d.fecha, cantidad:cantidad});
      W.total += cantidad;
    });
    (S.toca || []).forEach(function(t) { var c=S.clientes[t.id]; if(c) W.sin.push(c.nombre || t.nombre || 'Sede '+t.id); });
    return W;
  }
  function corta(f) { return new Date(f+'T12:00:00').toLocaleDateString('es-PA',{day:'numeric',month:'short'}).replace(/\./g,''); }
  function rango(W) { return corta(W.lunes)+' – '+corta(W.fin); }
  function semanaEco(elegida,fin) {
    var token=++turno, ref=ahoraDia(), plan=typeof INI_TAB !== 'undefined' && INI_TAB === 'plan';
    if(plan && typeof P42 !== 'undefined') ref = P42.vista==='semana' ? P42.ref || PL_F : P42.vista==='dia' ? PL_F : (typeof P43 !== 'undefined' && P43.mesRef || ref);
    ref=elegida || ref;
    function mostrar(S) {
      if (!U.abierto || token!==turno) { if(fin && S!==undefined)fin(null);return; }
      semana=null;
      if (S && S.ok && S.dias && S.dias.length) {
        try { semana=calcularSemana(S); } catch(e) { console.warn('Eco · Semana incompleta'); }
      }
      var W=semana;
      $('eco-fechas').textContent = W ? rango(W) : (S===undefined?'Consultando…':'Reintentar');
      $('eco-fechas').disabled = S===undefined;
      $('eco-periodo').textContent = W && ahoraDia()>=W.lunes && ahoraDia()<=W.fin ? 'Esta semana' : 'Semana';
      ['previstas','horarios','pendientes'].forEach(function(k,i) {
        var v=$('eco-ui').querySelector('[data-semana="'+k+'"]');
        v.querySelector('b').textContent=W?[W.total,W.fuera.length,W.sin.length][i]:'—';
        v.disabled=!W;
      });
      if(fin && S!==undefined)fin(W?S:null);
    }
    mostrar();
    pide('api_planSemana',[ref],function(r){mostrar(r||null);},function(){mostrar(null);});
  }
  function responderSemana(k,texto) {
    var W=semana; if(!W || U.ocupado) return;
    var titulo={previstas:'¿Cómo va la semana?',horarios:'¿Qué visitas quedan fuera de horario?',pendientes:'¿Qué sedes siguen sin día?'}[k];
    var a={que:'semanaEco',lunes:W.lunes,conf:k==='horarios',t:k==='horarios' && W.fuera.length?'Revisar conflictos':'Abrir semana',p:1};
    var t={tipo:'consulta',titulo:rango(W),acciones:[a]};
    if(k==='previstas') {
      t.resumen=n(W.total,'parada prevista','paradas previstas')+' en '+n(W.dias.length,'día','días')+'.';
      t.puntos=W.dias.map(function(x){return diaCorto(x.fecha)+' · '+n(x.cantidad,'parada','paradas');});
    } else if (k==='pendientes') {
      t.resumen=W.sin.length?n(W.sin.length,'sede pendiente','sedes pendientes')+' de asignar.':'Todas las sedes de la semana tienen día.';
      t.puntos=W.sin;
    } else {
      t.resumen=W.fuera.length?n(W.fuera.length,'visita fuera de horario','visitas fuera de horario')+' según la llegada prevista.':'No hay llegadas pendientes fuera de horario en el plan.';
      t.tono=W.fuera.length?'warn':'ok';
      t.extra=W.fuera.map(function(x){
        var llegada=Math.round(x.llegada), dif=llegada-plMin_(x.hasta), tiempo=dif>0?dif:plMin_(x.desde)-llegada;
        var hora=h12(Math.floor(llegada/60)%24+':'+String(llegada%60).padStart(2,'0'));
        var lapso=(tiempo>=60?Math.floor(tiempo/60)+' h ':'')+(tiempo%60?tiempo%60+' min ':'')+(dif>0?'tarde':'antes');
        var inicio='<span>'+esc(h12(x.desde))+'<small>Abre</small></span>', fin='<span>'+esc(h12(x.hasta))+'<small>Cierra</small></span>';
        var eta='<span>'+esc(hora)+'<small>Llegada prevista</small></span>';
        return '<div class="ec-visita"><div><strong>'+esc(x.sede)+'</strong><b>'+esc(lapso)+'</b></div><small>'+esc(diaCorto(x.fecha)+' · '+x.vehiculo+' · Parada '+x.pos+(x.tipo==='estricto'?'':' · Horario preferido'))+'</small><div class="ec-franja'+(dif>0?'':' antes')+'"><i></i><i></i><i></i></div><div class="ec-horas">'+(dif>0?inicio+fin+eta:eta+inicio+fin)+'</div></div>';
      }).join('');
    }
    recordar176(k==='previstas'?'resumen':k,W.lunes);
    respuesta(texto||titulo+' · '+rango(W),[t]);pie();
  }
  function gesto(b) {
    var k=b.dataset.gesto;
    if(k==='saludo') { saludar(); sonar('listo'); }
    if(k==='ampliar') {
      var grande=$('eco-ui').classList.toggle('ec-grande');
      b.setAttribute('aria-pressed',String(grande)); b.title=grande?'Restaurar tamaño':'Ampliar'; b.setAttribute('aria-label',b.title); b.innerHTML=ic(grande?'small':'big');
    }
    if(k==='actualizar') { semanaEco(semana?.lunes); if(window.Eco3133) Eco3133.cargar(); }
  }
  function dialogo(c,L,pinta) {
    var q={}, lotes=[];
    U.resp.filter(function(t){return !t.ext;}).forEach(function(t) {
      if(!q[t.lote]) { q[t.lote]=[]; lotes.unshift(t.lote); }
      q[t.lote].push(t);
    });
    function usuario(texto){return '<div class="ec-usuario"><span>'+esc(texto)+'</span></div>'; }
    function autor(hora){return '<div class="ec-autor">'+svg('reposo')+'Eco <time>'+esc(h12(hora))+'</time></div>'; }
    var html=lotes.map(function(k){
      var T=q[k];
      return '<section class="ec-turno">'+usuario(T[0].q)+autor(T[0].hora)+T.map(function(t){
        if(k===U.lote) return pinta(Object.assign({},t,{q:''}));
        return tarjeta(Object.assign({},t,{q:'',acciones:[],extra:t.tipo==='consulta' && String(t.extra||'').startsWith('<div class="ec-visita">')?t.extra:''}));
      }).join('')+'</section>';
    }).join('');
    if(U.espera) html+='<section class="ec-turno">'+usuario(U.espera)+autor(ahora())+'<div class="ec-t ec-espera">Revisando…<i class="ec-barra"></i></div></section>';
    return html;
  }
  function teclas(e) {
    if(!U.abierto || e.key!=='Tab' || !$('eco-ui').contains(document.activeElement)) return;
    var f=Array.from($('eco-ui').querySelectorAll('button:enabled,input:enabled,summary')).filter(function(x){return x.getClientRects().length;});
    var i=f.indexOf(document.activeElement);
    if((e.shiftKey && i===0)||(!e.shiftKey && i===f.length-1)){
      e.preventDefault();f[e.shiftKey?f.length-1:0].focus();
    }
  }
  document.addEventListener('keydown',teclas);


  IC.big="<path d=\"M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6\"/>"; IC.small="<path d=\"M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4\"/>";
  function crear() {
    var p = $('eco-ui'); if (p) return p;
    p = document.createElement('aside'); p.id = 'eco-ui'; p.className = 'ec-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'eco-ui-t'); p.hidden = true; p.setAttribute('aria-modal','true');
    var fondo=document.createElement('div'); fondo.id='eco-velo'; fondo.onclick=cerrar; document.body.appendChild(fondo);
    p.innerHTML = "<div class=\"ec-paisaje\"><svg id=\"eco-fondo\" viewBox=\"0 0 350 470\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\">\n <defs><pattern id=\"eco-patron\" width=\"19\" height=\"19\" patternUnits=\"userSpaceOnUse\"><circle cx=\"3\" cy=\"3\" r=\".78\" fill=\"#b8f9f2\" opacity=\".23\"/></pattern></defs>\n <rect width=\"350\" height=\"470\" fill=\"url(#eco-patron)\"/>\n <g fill=\"none\" stroke=\"#83c9c6\" stroke-width=\"1\" stroke-opacity=\".19\">\n <path d=\"M-20 208l80-40L70 134 205 58 179-10M-20 185l67-30 10-29 122-75-20-60M-20 164l51-25 13-28L157 45 135-10M-20 141l40-15 14-29L134 43 114-10M144 490l-19-66 40-66 48-22 146-114M176 490l-31-61 29-54 44-20L377 237M204 490l-33-61 18-42 44-20 153-110M220 483l-28-54 16-35 44-20 146-96\"/>\n </g><path d=\"M-15 287C45 260 10 236 42 214S96 247 139 210 222 78 308 108Q332 115 373 58\" fill=\"none\" stroke=\"#a8eedd\" stroke-width=\"1.6\" stroke-dasharray=\"4 6\"/>\n <g fill=\"#ceffae\"><circle cx=\"42\" cy=\"214\" r=\"4\"/><circle cx=\"308\" cy=\"108\" r=\"4\"/></g><g stroke=\"#ceffae\" fill=\"none\"><circle cx=\"42\" cy=\"214\" r=\"8\"/><circle cx=\"308\" cy=\"108\" r=\"8\"/></g>\n</svg><div class=\"ec-identidad\"><span><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M2 5h12v12H8M4 17H2V5M14 8h4l4 5v4h-2m-4 0h-2m1-4h6M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0\"/></svg>LOGÍSTICA</span><small id=\"eco-modo\"></small></div><div class=\"ec-hero\"><div class=\"ec-portrait\"><button type=\"button\" id=\"eco-personaje\" data-gesto=\"saludo\" aria-label=\"Saludar a Eco\"><i class=\"ec-orb\"></i><svg class=\"flechas\" viewBox=\"0 0 200 200\" aria-hidden=\"true\"><g fill=\"none\" stroke-linecap=\"round\" stroke-width=\"3\"><path d=\"M11 82A91 91 0 0 1 190 94\" stroke=\"url(#cLeaf2)\"/><path d=\"M189 118A91 91 0 0 1 10 106\" stroke=\"url(#cLeaf2)\"/></g><path d=\"M180 89l10 17 8-18M20 111l-10-17-8 18\" fill=\"#afe863\"/></svg><svg class=\"eco-svg\" viewBox=\"0 0 320 348\" data-estado=\"reposo\" aria-hidden=\"true\"><g class=\"tronco\">\n<use class=\"mano izq\" href=\"#cHand\"/><g transform=\"translate(320 0) scale(-1 1)\"><use class=\"mano der\" href=\"#cHand\"/></g><use href=\"#cBodyArt\"/></g>\n<g class=\"cabeza\">\n<use href=\"#cHead\"/>\n<use href=\"#cSprout\" class=\"brote\"/>\n<g class=\"ojos\"><g class=\"pupilas\"><use href=\"#cEyes\"/></g></g>\n<g fill=\"none\" stroke-linecap=\"round\">\n<g class=\"mejillas\" stroke=\"url(#cCheek)\" stroke-width=\"6\"><path d=\"M96 174h14m100 0h14\"/></g>\n<g stroke-width=\"6\" stroke=\"#79ffff\">\n<path class=\"exp reposo\" d=\"M144 175q16 18 32 0\"/>\n<path class=\"exp pensando\" d=\"M149 179q11-4 22-1\"/>\n<path class=\"exp alerta\" d=\"M146 182q14-12 28 0\" stroke=\"#ffcc89\"/>\n<path class=\"exp alerta\" d=\"M105 121q9 1 18-6m74 0q8 6 18 6\" stroke-width=\"4\" stroke=\"#b3ecff\"/>\n<path class=\"exp listo\" d=\"M108 151q11-21 24 0m56 0q12-21 24 0\" stroke-width=\"9\"/>\n<path class=\"exp listo\" d=\"M142 172q18 25 36 0Z\" fill=\"#64ecff\"/>\n</g></g></g>\n<g class=\"efectos\"><g class=\"exp listo\"><use href=\"#cStar\" x=\"282\" y=\"78\"/><use href=\"#cStar\" x=\"62\" y=\"45\"/></g>\n<g class=\"exp pensando\" fill=\"#c3f794\"><circle cx=\"263\" cy=\"74\" r=\"5\"/><circle cx=\"279\" cy=\"56\" r=\"7\"/><circle cx=\"302\" cy=\"36\" r=\"9\"/></g>\n<g class=\"exp alerta\"><circle cx=\"269\" cy=\"71\" r=\"22\" fill=\"#ffb85c\" stroke=\"#fff9dd\" stroke-width=\"3\"/><path d=\"M269 60v11m0 9v.5\" stroke=\"#582f15\" stroke-linecap=\"round\" stroke-width=\"5.5\"/></g></g></svg></button></div><strong>Eco</strong><div id=\"eco-actividad\"></div></div><div class=\"ec-semana\"><div class=\"ec-semTitulo\"><span id=\"eco-periodo\">Semana</span><button type=\"button\" data-gesto=\"actualizar\" id=\"eco-fechas\" title=\"Actualizar semana\"></button></div><button type=\"button\" class=\"ec-stat\" data-semana=\"previstas\"><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m14 14a2 2 0 1 1-4 0 2 2 0 1 1 4 0\"/></svg>Paradas previstas<b>—</b><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button><button type=\"button\" class=\"ec-stat\" data-semana=\"horarios\"><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2\"/></svg>Fuera de horario<b>—</b><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button><button type=\"button\" class=\"ec-stat\" data-semana=\"pendientes\"><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4M7 14h3m4 0h2\"/></svg>Sedes sin día<b>—</b><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button><div class=\"ec-pause\" id=\"eco-estado\"></div></div></div>"+'<div class="ec-conversa"><div id="eco-cab" class="ec-cab"></div><div id="eco-cuerpo" class="ec-cu"></div>' +
      '<form id="eco-pie" class="ec-pie"><div id="eco-chips" class="ec-chips" role="group" aria-label="Consultas rápidas"></div><div class="ec-in"><input id="eco-texto" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="Pregúntale a Eco…" aria-label="Preguntar a Eco sobre la operación"><button type="submit" aria-label="Preguntar">' + ic('ir') + '</button></div></form></div>';
    document.body.appendChild(p);
    $('eco-cab').innerHTML="<h2 id=\"eco-ui-t\">Conversación con Eco</h2><button type=\"button\" class=\"ec-bt\" title=\"Reglas de Eco\" aria-label=\"Reglas de Eco\" data-h=\"reglas\"></button><button type=\"button\" class=\"ec-bt\" data-h=\"sonido\"></button><button type=\"button\" class=\"ec-bt\" title=\"Ampliar\" aria-label=\"Ampliar\" data-gesto=\"ampliar\"><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6\"/></svg></button><button type=\"button\" class=\"ec-bt\" title=\"Cerrar\" aria-label=\"Cerrar\" data-h=\"cerrar\"><svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 6l12 12M6 18 18 6\"/></svg></button>";
    p.querySelector('[data-h=reglas]').innerHTML=ic('eng');
    p.querySelector('[type=submit]').innerHTML="<svg class=\"ec-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M21 3 3 11l8 2 2 8zM11 13 21 3\"/></svg>";
    p.addEventListener('submit', function (e) { e.preventDefault(); preguntarle($('eco-texto').value); });
    p.addEventListener('click', alTocar); p.addEventListener('toggle', function (e) { if (e.target.id === 'eco-hist') U.hist = e.target.open; else if (e.target.id === 'eco-sabe') U.verSabe = e.target.open; else if (e.target.dataset.base) U.base[e.target.dataset.base] = e.target.open; }, true);
    return p;
  }
  function cabecera() {
    var c = $('eco-cab'), b = datos(); if (!c) return; var e = estado(), au = b && b.estado === 'apagado' ? 'Apagado' : b && b.pausado ? 'En pausa' : AUTO[(b && b.autonomia) || ''] || '';
    $('eco-personaje').querySelector('.eco-svg').dataset.estado=e;
    $('eco-actividad').textContent=U.ocupado?'Revisando tu consulta…':U.mensaje || 'Tu asistente de Logística';
    $('eco-modo').textContent=au || (b?'Eco':'Consultando…');
    $('eco-estado').textContent=b && b.pausado ? 'Planificación automática en pausa' : linea();
    var s = c.querySelector('[data-h=sonido]'), on = conSonido(), k = on ? 'son' : 'mudo'; if (s.dataset.k !== k) { s.dataset.k = k; s.innerHTML = ic(k); } s.setAttribute('aria-pressed', String(on)); s.setAttribute('aria-label', 'Sonido de Eco'); s.title = on ? 'Silenciar a Eco' : 'Activar el sonido de Eco';
  }
  function cuerpo() {
    var c = $('eco-cuerpo'); if (!c || !U.abierto) return; var L = lasTarjetas(), b = datos(), y = c.scrollTop, h = '', antes = VISTAS; VISTAS = {};
    var pinta = function (t) { VISTAS[t.id] = t; return tarjeta(t, { nueva: !antes[t.id] }); };
    var charla=dialogo(c,L,pinta);
    h=L.act.filter(function(t){ return !t.lote; }).map(pinta).join('');
    if (!h && !charla && !L.prep.length) h = '<div class="ec-va">' + svg('reposo') + '<b>' + (b ? 'Nada pide tu atención' : 'Leyendo la operación…') + '</b>' + (b ? '<p>Pregunta por una ruta, un camión o un cliente, prueba un «¿y si…?»' + (b.razona ? ' o pídeme un consejo' : '') + '.</p>' : '') + '</div>';
    if (L.prep.length) h += '<h4>En preparación<small>' + L.prep.length + '</small></h4>' + L.prep.map(function (t) {
      var p = Number(t.progreso); return '<article class="ec-t ec-prep" data-tono="info" data-k="t:' + esc(t.id) + '" tabindex="-1"><div class="ec-hd"><b>' + (libre(t) ? 'Pensando' : 'Análisis') + '</b><time data-desde="' + t.local + '">' + lapso(t) + '</time></div><h3>' + esc(t.titulo) + '</h3>' + (p > 0 ? '<i class="ec-barra fija" role="progressbar" aria-valuenow="' + Math.min(100, p) + '" aria-valuemin="0" aria-valuemax="100"><em style="width:' + Math.min(100, p) + '%"></em></i>' : '<i class="ec-barra"></i>') + '<p class="ec-r">Puedes cerrar el panel y seguir. Te aviso cuando esté.</p></article>';
    }).join('');
    if (L.hist.length) h += '<details id="eco-hist"' + (U.hist ? ' open' : '') + '><summary>Resueltas<small>' + L.hist.length + '</small>' + ic('ab') + '</summary>' + L.hist.slice(0, 25).map(pinta).join('') + '</details>';
    if (U.sabe.length) h += '<details id="eco-sabe"' + (U.verSabe ? ' open' : '') + '><summary>Lo que contesto sin la IA<small>' + U.sabe.length + '</small>' + ic('ab') + '</summary><ul class="ec-sabe">' + U.sabe.map(function (z) { return '<li><span>' + esc(z.tema) + '<small>' + (z.sola ? 'La he contestado ' + n(z.sola, 'vez', 'veces') : 'Aprendida, sin usar todavía') + '</small></span><button type="button" data-olvida="' + esc(z.id) + '" aria-label="Olvidar: ' + esc(z.tema) + '">Olvidar</button></li>'; }).join('') + '</ul></details>';
    if (b) h += '<div class="ec-mas">' + (b.estado === 'apagado' || b.pausado ? '<button type="button" data-h="reanudar">' + (b.pausado ? 'Reanudar a Eco' : 'Encender a Eco') + '</button>' : '<button type="button" data-h="pausar">Pausar 1 hora</button>') + '<button type="button" data-h="bandeja">Abrir lo de Eco en el Buzón</button></div>';
    var fecha=new Date(ahoraDia()+'T12:00:00').toLocaleDateString('es-PA',{weekday:'long',day:'numeric',month:'long'});
    h='<div class="ec-fecha">'+esc(fecha.charAt(0).toUpperCase()+fecha.slice(1))+'</div>'+h+charla;
    var f = document.activeElement, fk = f && c.contains(f) ? [f.dataset.id, f.dataset.i] : null;
    c.innerHTML = h; c.scrollTop = y;
    if(focoNuevo) {
      focoNuevo=false;
      var ultimo=c.querySelector('.ec-turno:last-child');
      if(ultimo) c.scrollTop+=ultimo.getBoundingClientRect().top-c.getBoundingClientRect().top-10;
    }
    if (fk && fk[0]) { f = c.querySelector('[data-id="' + CSS.escape(fk[0]) + '"][data-i="' + fk[1] + '"]'); if (f) f.focus({ preventScroll: true }); }
    clearInterval(tReloj); if (L.prep.length) tReloj = setInterval(function () { [].forEach.call(document.querySelectorAll('#eco-cuerpo [data-desde]'), function (e) { e.textContent = lapso({ local: Number(e.dataset.desde) }); }); }, 1000);
  }
  /* tres consultas según la pantalla */
  var CH = { carga: ['Estado de carga', 'estado de carga de hoy'], conf: ['Conflictos de hoy', 'conflictos de hoy'], sab: ['Evaluar sábado', 'Analiza si conviene abrir ruta el sábado'], faltan: ['Paradas que faltan', 'cuántas paradas faltan hoy'], sem: ['Mejorar la semana', 'Analiza cómo mejorar la semana'], hizo: ['Qué hizo hoy', 'qué hiciste hoy'], sin: ['¿Y si salimos antes?', '¿Y si salimos a las 6:30?'], man: ['Ruta de mañana', 'quién cubre la ruta de mañana'], que: ['¿Qué harías hoy?', '¿Qué me recomiendas atender primero hoy y por qué?'] };
  Object.assign(CH,{semana176:['Próxima semana','¿Cómo tenemos la próxima semana?'],ver176:['Ver rutas','¿Cuáles son esas rutas?'],proponer176:['Ver alternativa','Muéstrame cómo quedaría'],plazo176:['Simular 45 días','Simula 45 días'],prev176:['Estimadas','¿Cuáles son las estimadas?'],avis176:['Pendientes','¿Cuáles quedan pendientes?'],nuevo176:['Cambiar de tema','Cambiar de tema']});
  var POR = { plan: ['sab', 'conf', 'sem'], mapadia: ['carga', 'faltan', 'conf'], avisos: ['man', 'conf', 'faltan'], solicitudes: ['hizo', 'conf', 'sab'], asis: ['hizo', 'sem', 'sin'] };
  Object.assign(CH,{hoy31:['Revisar hoy','¿Qué debo revisar hoy?'],audit31:['Auditoría','Auditoría de Eco'],comb31:['Combustible','Combustible este mes']});
  function chips() { var t = typeof INI_TAB === 'undefined' ? '' : INI_TAB; var L = POR[t] || ['carga', 'conf', 'sab'], b = datos(); var m=memoria176(); var opciones=m?(m.ref?['ver176','proponer176','nuevo176']:['prev176','avis176','nuevo176']):['semana176','plazo176']; return opciones.concat(['hoy31','audit31','comb31'],b && b.razona ? ['que'].concat(L) : L); }
  function pie(enfoca) {
    var c = $('eco-chips'); if (!c) return; var k = chips(), f = k.join() + U.ocupado; if (c.dataset.k !== f) { c.dataset.k = f; c.innerHTML = k.map(function (x) { return '<button type="button" data-ch="' + x + '"' + (U.ocupado ? ' disabled' : '') + '>' + esc(CH[x][0]) + '</button>'; }).join(''); }
    var i = $('eco-texto'), b = $('eco-pie').querySelector('[type=submit]'); i.readOnly = !!U.ocupado; b.disabled = !!U.ocupado; if (enfoca && U.abierto && matchMedia('(hover:hover)').matches) i.focus({ preventScroll: true });
  }
  function abrir(o) {
    identificarChat();
    o = o || {}; var p = crear(), ya = U.abierto; if (!ya) { volver = document.activeElement; U.abierto = true; p.hidden = false; void p.offsetWidth; p.classList.add('ver'); document.body.classList.add('eco-abierto'); [].forEach.call(document.querySelectorAll('.ag119b-aviso[data-eco]'), function (e) { e.remove(); }); }
    if(!ya){ saludar(); semanaEco(memoria176()?.ref); focoNuevo=!!U.resp.length&&!o.ver&&!o.historial; }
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
    if (b.dataset.gesto) return gesto(b);
    if (b.dataset.semana) return responderSemana(b.dataset.semana);
    if (b.dataset.olvida) return receta('olvidar', b.dataset.olvida, b);
    if (b.dataset.ch) return preguntarle(CH[b.dataset.ch][1]);
    if (b.dataset.h) return ({ cerrar: cerrar, sonido: sonido, reglas: function () { quitaSiTapa(true); mostrarTab('asis'); }, bandeja: function () { cerrar(); Eco3133.bandeja(); }, pausar: function () { Eco3133.interruptor('pausa', new Date(Date.now() - 18e6 + 36e5).toISOString().slice(0, 16)); }, reanudar: function () { Eco3133.interruptor('encendido'); } })[b.dataset.h]();
    var t = VISTAS[b.dataset.id], a = t && t.acciones[Number(b.dataset.i)]; if (a) accion(a, t, b);
  }
  function quitaSiTapa(siempre) { cerrar(); }
  function accion(a, t, b) {
    if(a.que==='valorar31'){
      const turno=U.resp.find(r=>r.encargo===a.id);
      if(!turno||turno.valorando)return;
      turno.valorando=true;
      function error(){turno.valorando=false;avisa('No pude guardar la valoración. Intenta de nuevo.');}
      pide('api_ecoTareas',[{accion:'valorar',id:a.id,valor:a.valor}],function(r){
        if(!r?.ok)return error();
        turno.valorando=false;turno.acciones=[];
        turno.razon=[turno.razon,'Valoración guardada · '+a.t].filter(Boolean).join(' · ');cuerpo();
      },error);return;
    }
    if (a.que==='semanaEco') { cerrar(); enSemana(a.lunes,function(){ if(a.conf && window.Planificar2) Planificar2.conflictos(true); }); return; }
    if (typeof a.fn === 'function') { cerrar(); return a.fn(t); }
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
