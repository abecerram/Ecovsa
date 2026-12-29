/* ECOVSA · Agenda del equipo (3.191). El calendario que une las actividades, peticiones y reuniones de todos los módulos.
   Una sola pantalla para Logística, Mercadeo, Planta, Cobros y Dirección, y para Agenda.html.
   Todo sale de api_agendaEquipo. Lo que se hace con un toque se ve al momento y se confirma con el servidor;
   si el servidor dice que no, la pantalla vuelve a como estaba y dice por qué. */
(function () {
  'use strict';
  if (window.EcovsaAgendaEquipo) return;
  var ML = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], DL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var TIPO = { tarea: 'Tarea', llamada: 'Llamada', visita: 'Visita', documento: 'Documento', reunion: 'Reunión' }, AREA = { mer: 'Mercadeo', cob: 'Cobros', pla: 'Planta', lps: 'Logística', lso: 'Sólidos', dir: 'Gerencia' };
  var PASO = { recibida: 'Ya la vio', en_curso: 'En curso' }, SUA = 'cubic-bezier(.2,.8,.2,1)', DESHACE = 7500;
  var IC = {
    campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>', personas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.500-5.500 6.500-5.500s5.500 2 6.500 5.500"/><circle cx="17" cy="7" r="2.800"/><path d="M16 12.800c2.700.2 4.600 2 5.500 5"/>',
    mas: '<path d="M12 5v14M5 12h14"/>', atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>', flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
    clip: '<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.500 3.500 0 0 1 5 5l-8.500 8.500a2 2 0 0 1-3-3L14 7"/>', buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', documento: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'
  };
  var B = null, D = { A: [], P: [], YO: '', H: '', AHORA: '' }, CRUDO = {}, SG = {}, CU = {}, OC = {}, URL_ = {}, AC = null, foco = null, F = null, firma = '', llave = '', turno = 0, reloj = 0, pidiendo = null, falla = '', arr = 0, vistas = null, audio;
  var S = { v: 'cal', per: 'sem', dia: '', alc: 'mio', quien: '', area: '', son: true, cer: false, hec: false, raiz: null, op: {} };
  try { S.son = localStorage.getItem('eco_agenda_sonido') !== '0'; } catch (e) { /* sin memoria */ }

  /* ── utilidades ── */
  function sesion() { try { var p = JSON.parse(localStorage.getItem('ecovsa_pin') || 'null'); return p ? String(p) : ''; } catch (e) { return ''; } }
  function YO() { return D.YO; } function jefe() { return !!B && B.usuario.rol === 'gerente'; }
  function es(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(s, r) { return (r || document).querySelector(s); } function qa(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function ic(n) { return '<svg class="mki" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  function chico() { return document.documentElement.classList.contains('a5-ch'); }
  function mide() { var a = innerWidth < 760 || (S.raiz && S.raiz.clientWidth > 0 && S.raiz.clientWidth < 740); document.documentElement.classList.toggle('a5-ch', !!a); return !!a; }
  function quieto() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); } function may(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function mas(f, n) { return new Date(Date.parse(f + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function dow(f) { return new Date(f + 'T12:00:00Z').getUTCDay(); } function dif(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function lun(f) { return mas(f, -((dow(f) + 6) % 7)); } function dn(f) { return +f.slice(8, 10); } function mn(f) { return ML[+f.slice(5, 7) - 1]; }
  function fc(f) { if (!/^\d{4}-/.test(f || '')) return ''; var n = dif(D.H, f); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : DS[dow(f)] + ' ' + dn(f) + ' ' + mn(f).slice(0, 3) + (f.slice(0, 4) !== D.H.slice(0, 4) && Math.abs(n) > 200 ? ' ' + f.slice(0, 4) : ''); }
  function fl(f) { var n = dif(D.H, f); return (n === 0 ? 'hoy, ' : n === 1 ? 'mañana, ' : '') + DL[dow(f)] + ' ' + dn(f) + ' de ' + mn(f); }
  function hm(h, m) { var t = +h.slice(0, 2) * 60 + +h.slice(3, 5) + (m || 0); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
  function h12(h) { var x = +h.slice(0, 2); return (x % 12 || 12) + ':' + h.slice(3, 5) + (x % 24 < 12 ? ' a. m.' : ' p. m.'); }
  function du(m) { return m < 60 ? m + ' min' : m === 60 ? '1 hora' : m % 60 ? Math.floor(m / 60) + ' h ' + m % 60 + ' min' : m / 60 + ' horas'; }
  function mm(h) { return +h.slice(0, 2) * 60 + +h.slice(3, 5); }
  function cuandoT(t) { return /^\d{4}-\d\d-\d\d/.test(t) ? may(fc(t.slice(0, 10))) + (t.length > 15 ? ', ' + h12(t.slice(11, 16)) : '') : t; }
  function ahora() { var d = new Date(Date.now() - 5 * 3600000).toISOString(); D.AHORA = d.slice(11, 16); return d.slice(0, 10); }

  /* ── personas ── */
  function PE(id) { return (B && B.personas[id]) || { id: id, n: 'Alguien del equipo', a: '' }; }
  function np(id) { return PE(id).n; }
  function nm(id) { if (id === YO()) return 'ti'; var p = np(id).split(' '), u = p[0], dos = D.P.some(function (x) { return x.id !== id && x.id !== YO() && x.n.split(' ')[0] === u; }); return dos && p[1] ? u + ' ' + p[1] : u; }
  function ar(id) { var a = PE(id).a; return AREA[a] || (B && B.areas[a]) || ''; }
  function av(id, extra) { if (!id) return '<i class="ae-av eq" aria-hidden="true">' + ic('personas') + '</i>'; var p = np(id).trim().split(/\s+/); return '<i class="ae-av m-' + es(PE(id).a) + (extra || '') + '" aria-hidden="true">' + es((p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase()) + '</i>'; }

  /* ── de lo que guarda el servidor a lo que se dibuja ── */
  var RE = { aceptada: 'si', no_asiste: 'no', otro_horario: 'otra' };
  function dicen(t) {
    return String(t).replace(' · recibió la actividad', ' la abrió').replace(' · recibida', ' la abrió').replace(' · en_curso', ' la empezó').replace(' · completó la actividad', ' la terminó').replace(' · cerró la actividad', ' la cerró').replace(' · tomó la actividad', ' la tomó').replace(' · volvió a delegar la actividad', ' la volvió a pedir').replace(' · reabrió', ' la volvió a abrir').replace('Nueva fecha propuesta: ', 'Pidió pasarla para ').replace('El creador cambió la fecha: ', 'Quien la pidió la pasó para ').replace('El creador quitó la fecha', 'Quien la pidió le quitó la fecha').replace(' · ', ' ')
      .replace(/\d{4}-\d\d-\d\d/g, function (f) { return fc(f); }).replace(/\b([01]\d|2[0-3]):[0-5]\d\b/g, function (h) { return h12(h); });
  }
  function charla(x) {
    var L = Array.isArray(x.cm) ? x.cm : [], usados = {};
    return L.map(function (c, i) {
      var w = c[0], t = String(c[1] || ''), k = '', ad = '', sig = L[i + 1]; if (w === '_sys') return { s: 1, t: dicen(t), c: c[2] || '' };
      if (t.indexOf('Devuelta al creador: ') === 0) { t = t.slice(21); k = 'la devolvió'; } else if (t.indexOf('Adjuntó evidencia: ') === 0) { var nom = t.slice(19), f = (x.adjuntos || []).filter(function (z) { return z.por === w && z.nombre === nom && !usados[z.id]; })[0]; if (f) { usados[f.id] = 1; ad = f.id; t = ''; } else t = 'Adjuntó ' + nom; } else if (sig && sig[0] === '_sys' && / · completó la actividad$/.test(sig[1])) k = 'al terminar';
      return { q: w, t: t, c: c[2] || '', k: k, ad: ad, i: i };
    });
  }
  function modelo(x) {
    var r = x.reunion, a = { id: x.id, v: x.v, t: x.t, d: x.d || '', de: x.de, para: x.para || '', f: x.f || '', h: x.h || '', dur: Number(x.dur) || 30, e: x.cerrada ? 'cerrada' : x.e || 'nueva', tipo: x.tipo || 'tarea', prio: x.prio === 'normal' ? '' : x.prio || '', ref: x.ref || '', cm: charla(x), adj: x.adjuntos || [], pub: !!x.publica && !x.para, can: !!x.anulada, cu: x.cuando || '', crm: x.crmId || '', cr: x.creada || '',
      prop: x.propuesta ? { f: x.propuesta.f, h: x.propuesta.h || '', de: x.propuesta.por, x: x.propuesta.nota || '' } : null };
    if (x.tipo === 'reunion' && (r || x.anulada)) { r = r || { invitados: [] }; a.inv = r.invitados.map(function (i) { var o = i.alternativa || {}; return { n: i.id, r: RE[i.respuesta] || '', alt: o.h || '', altf: o.f || '', nota: o.nota || '', ok: !!i.enterado }; }); a.mod = r.modalidad || 'presencial'; a.lug = r.lugar || ''; a.enl = r.enlace || ''; a.conv = r.convocatoria; }
    return a;
  }
  function act(id) { return D.A.filter(function (a) { return String(a.id) === String(id); })[0]; }
  function mi(a) { return a.inv && a.inv.filter(function (i) { return i.n === YO(); })[0]; }

  /* ── qué cuenta y dónde: cada cosa en un solo lugar ── */
  function fin(a) { return a.can || a.e === 'hecha' || a.e === 'cerrada'; }
  function pasada(a) { return !!a.f && (a.f < D.H || !!a.inv && a.f === D.H && !!a.h && hm(a.h, a.dur) <= D.AHORA); }
  function toca(a) { return !a.inv && a.para === YO() && !fin(a) && a.e !== 'devuelta'; }
  function invito(a) { var i = mi(a); return !a.can && !!i && !i.r && !pasada(a); }
  function libre(a) { return a.pub && a.de !== YO() && a.e === 'nueva' && !a.can; }
  function pideme(a) { return a.para === YO() && a.de !== YO() && !fin(a) && a.e !== 'devuelta' && !!a.prop && a.prop.de !== YO(); }
  function decide(a) { return !a.can && a.de === YO() && (a.inv ? !pasada(a) && a.inv.some(function (i) { return i.r === 'otra' || i.r === 'no' && !i.ok; }) : a.para !== YO() && (a.e === 'devuelta' || a.e === 'hecha' || !!(a.prop && a.prop.de !== YO() && !fin(a)))); }
  function late(a) { return !a.inv && !fin(a) && !!a.f && a.f < D.H; }
  function tuya(a) { return a.de === YO() || a.para === YO() || !!mi(a); }
  function todos() { return S.alc === 'eq' && jefe(); }
  function visible(a) { return todos() ? (!S.quien || a.de === S.quien && !!a.inv || a.para === S.quien || !!a.inv && a.inv.some(function (i) { return i.n === S.quien; })) && (!S.area || ar(a.para || a.de) === S.area) : tuya(a) || libre(a) || a.can; }
  function porAtender(L) { return L.filter(function (a) { return toca(a) && a.f && a.f <= D.H || invito(a) || decide(a) || pideme(a); }); }
  function cuenta() { var c = { atr: 0, hoy: 0, inv: 0, ped: 0, cal: 0 }; D.A.forEach(function (a) { var t = toca(a); if (t && late(a)) c.atr++; else if (t && a.f === D.H) c.hoy++; if (invito(a)) c.inv++; if (decide(a)) c.ped++; if (t && a.f && a.f <= D.H || invito(a) || pideme(a)) c.cal++; }); return c; }
  function orden(a, b) { return (a.f || '9').localeCompare(b.f || '9') || (a.h || (a.inv ? '00' : '99')).localeCompare(b.h || '99') || (b.prio === 'urgente') - (a.prio === 'urgente'); }

  /* ── hablar con el servidor ── */
  function llama(d) {
    var ses = sesion(); if (!ses) return Promise.reject(Error('Inicia sesión para abrir la agenda.'));
    return new Promise(function (ok, no) {
      var t = setTimeout(function () { no(Error('Sin conexión. Inténtalo otra vez.')); }, 25000), si = function (r) { clearTimeout(t); if (ses !== sesion()) return no(Error('SESION')); if (!r || !r.ok) { var e = Error(/^No puedes abrir esta conversaci/.test((r && r.error) || '') ? 'Esa actividad ya cambió o se canceló. Ya ves lo último.' : (r && r.error) || 'No se pudo guardar.'); e.dijo = !!r; return no(e); } ok(r); }, mal = function () { clearTimeout(t); no(Error('Sin conexión. Inténtalo otra vez.')); };
      try { if (window.PUENTE && window.PUENTE.llamar) window.PUENTE.llamar('api_agendaEquipo', ses, d).then(si, mal); else window.google.script.run.withSuccessHandler(si).withFailureHandler(mal).api_agendaEquipo(ses, d); } catch (e) { mal(); }
    });
  }
  function recibe(r) {
    var f = JSON.stringify([r.usuario, r.personas, r.actividades]), igual = f === firma, H0 = D.H; firma = f; B = r; D.YO = r.usuario.id; ahora(); D.H = r.hoy;
    D.P = Object.keys(r.personas).map(function (k) { return r.personas[k]; }).filter(function (p) { return p.activa !== false && p.cargo !== 'operador'; }).sort(function (a, b) { return (b.id === D.YO) - (a.id === D.YO) || a.n.localeCompare(b.n, 'es'); });
    CRUDO = {}; D.A = r.actividades.map(function (x) { CRUDO[x.id] = x; return modelo(x); }); if (!S.dia || (H0 && S.dia === H0)) S.dia = D.H; if (!H0 && jefe()) S.alc = 'eq';
    var van = {}; D.A.forEach(function (a) { van[a.id] = a.cm.filter(function (c) { return !c.s && c.q !== D.YO; }).length + '|' + a.e + '|' + (a.prop ? a.prop.de : ''); });
    var nuevas = []; if (vistas) D.A.forEach(function (a) { if (vistas[a.id] === van[a.id]) return; if (vistas[a.id] === undefined ? a.de !== D.YO && (toca(a) || invito(a) || libre(a)) : (tuya(a) && a._no !== 1 && !CU[a.id] && !(S.mio && S.mio[a.id] && Date.now() - S.mio[a.id] < 8000))) nuevas.push(a.id); }); vistas = van;
    return { igual: igual && H0 === D.H, nuevas: nuevas };
  }
  /* trae todo; si hay algo tuyo a medio guardar, espera a que termine */
  function recarga() {
    if (pidiendo) return pidiendo; var t = turno;
    return pidiendo = llama({ accion: 'base', completa: true }).then(function (r) {
      if (t !== turno) return; pidiendo = null; falla = ''; if (Object.keys(CU).length || arr === 2) { programa(2500); return; } var primera = !B, n = recibe(r);
      if (!S.raiz) return; if (primera) { pinta('e'); llegar(); } else if (!n.igual) { pinta(); if (F && q('.a5-fo') && !X.m) reabre(); if (n.nuevas.length) { sonido('mensaje'); n.nuevas.forEach(brilla); } } else menos();
    }, function (e) { if (t !== turno) return; pidiendo = null; if (e.message === 'SESION' || /Inicia sesión/.test(e.message)) { limpia(); return; } var antes = falla; falla = e.message; if (S.raiz && !B) pinta(); else if (S.raiz && !antes) pinta(); });
  }
  function menos() { var h = ahora(); if (h !== D.H) recarga(); var y = q('.ae-ya span', S.raiz); if (y) y.textContent = 'Ahora, ' + h12(D.AHORA); var n = q('.ae-sc', S.raiz); if (n) pinta(); }
  function programa(ms) { clearTimeout(reloj); reloj = setTimeout(function () { if (!S.raiz || !S.raiz.isConnected) return; if (!document.hidden && S.raiz.offsetParent) { var p = recarga(); if (p && p.then) p.then(function () { programa(); }); return; } programa(); }, ms || (F ? 15000 : 30000)); }
  function pone(r, id) { if (r.quitada) { delete CRUDO[id]; D.A = D.A.filter(function (a) { return a.id !== id; }); if (vistas) delete vistas[id]; return; } if (!r.actividad) return; var x = Object.assign({}, CRUDO[id] || {}, r.actividad), m = modelo(x), k = -1; CRUDO[id] = x; D.A.forEach(function (a, i) { if (a.id === id) k = i; }); if (k < 0) D.A.push(m); else D.A[k] = m; }
  /* una cola por actividad: lo segundo que se toca espera a lo primero y usa la versión nueva */
  function envia(id, d) {
    var c = CU[id] || (CU[id] = { n: 0, p: Promise.resolve() }), t = turno; c.n++; (S.mio = S.mio || {})[id] = Date.now();
    var p = c.p.then(function () { var x = CRUDO[id]; if (!x) throw Error('Esa actividad ya no está.'); return llama(Object.assign({ id: id, version: x.v }, d)); }).then(function (r) { if (t !== turno) throw Error('SESION'); if (r.version && CRUDO[id]) CRUDO[id].v = r.version; if (r.actividad) CRUDO[id] = Object.assign({}, CRUDO[id], r.actividad); return r; });
    c.p = p.catch(function () { /* ya se dijo */ }); var fin_ = function () { S.mio[id] = Date.now(); if (!--c.n && CU[id] === c) delete CU[id]; }; p.then(fin_, fin_); return p;
  }
  /* se ve al momento; si el servidor no acepta, vuelve a como estaba y dice por qué. «Deshacer» sale cuando ya quedó guardado */
  function hago(a, f, texto, d) {
    var id = a.id; f(a); pinta(); if (F && q('.a5-fo')) reabre(); brilla(id, 'esp'); var m = aviso(texto);
    return envia(id, d).then(function (r) { if (!CU[id]) { pone(r, id); pinta(); if (F === id && q('.a5-fo') && !X.m) reabre(); } if (r.deshacer) m.deshacer(function () { return deshaz(id); }); avisaMenu(); recargaLuego(); return r; }, function (e) { noQueda(e, m, id); throw e; });
  }
  function noQueda(e, m, id) { if (e.message === 'SESION') return; if (m) m.cierra(); if (CRUDO[id]) pone({ actividad: CRUDO[id] }, id); pinta(); if (F === id && q('.a5-fo') && !X.m) reabre(); aviso(e.message, 1); recarga(); }
  function deshaz(id) { return envia(id, { accion: 'deshacer' }).then(function (r) { if (r.quitada && F === id) cierra(); pone(r, id); pinta(); if (F === id && q('.a5-fo')) reabre(); aviso('Quedó como estaba.'); avisaMenu(); recargaLuego(); }, function (e) { noQueda(e, null, id); }); }
  var rl = 0; function recargaLuego() { clearTimeout(rl); rl = setTimeout(recarga, 1200); }
  function avisaMenu() { try { if (window.EcovsaAgendaBarra && window.EcovsaAgendaBarra.actualizar) { clearTimeout(avisaMenu.t); avisaMenu.t = setTimeout(function () { window.EcovsaAgendaBarra.actualizar(); }, 900); } if (S.op.alContar) S.op.alContar(porAtender(D.A).length); } catch (e) { /* la barra puede no estar */ } }

  /* ── avisos y sonido ── */
  function aviso(t, mal) {
    var e = q('.a5-tt'); if (!e) { e = document.createElement('div'); e.className = 'a5-tt'; e.setAttribute('role', 'status'); document.body.append(e); } clearTimeout(e._t); e.className = 'a5-tt' + (mal ? ' mal' : ''); e.textContent = t; void e.offsetWidth; e.classList.add('v'); var yo = e._n = (e._n || 0) + 1, va = function (ms) { clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('v'); }, ms); }; va(mal ? 5200 : 3400);
    return { cierra: function () { if (e._n === yo) e.classList.remove('v'); }, deshacer: function (f) { if (e._n !== yo) return; e.classList.add('v'); var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Deshacer'; b.onclick = function () { b.disabled = true; b.textContent = 'Deshaciendo'; f(); }; e.append(b); va(DESHACE); } };
  }
  function sonido(tipo) {
    if (!S.son || document.hidden) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { audio = audio || new A(); var toca_ = function () { var n = audio.createOscillator(), v = audio.createGain(), i = audio.currentTime, z = tipo === 'mensaje' ? [523, 660] : [392, 523]; n.frequency.setValueAtTime(z[0], i); n.frequency.exponentialRampToValueAtTime(z[1], i + .08); v.gain.setValueAtTime(.001, i); v.gain.linearRampToValueAtTime(.038, i + .02); v.gain.exponentialRampToValueAtTime(.001, i + .14); n.connect(v); v.connect(audio.destination); n.start(); n.stop(i + .15); }; if (audio.state === 'running') toca_(); else if (navigator.userActivation && navigator.userActivation.isActive) audio.resume().then(toca_).catch(function () { /* sin sonido */ }); } catch (e) { /* sin sonido */ }
  }
  function seg(k, v, L) { return '<div class="ei-seg" data-seg="' + k + '" role="group"><s></s>' + L.map(function (o) { return '<button type="button" data-k="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === v) + '">' + o[1] + (o[2] ? '<em>' + o[2] + '</em>' : '') + '</button>'; }).join('') + '</div>'; }

  /* ── cabecera ── */
  function cabeza() {
    var c = cuenta(), t = [], P = [['cal', 'Calendario', c.cal], ['ped', 'Lo que pedí', c.ped]];
    if (c.atr) t.push('<b class="mal">' + pl(c.atr, 'atrasada', 'atrasadas') + '</b>'); t.push('<b>' + (c.hoy ? c.hoy + ' para hoy' : c.atr ? 'Nada más para hoy' : 'Nada pendiente para hoy') + '</b>'); if (c.inv) t.push('<b class="avi">' + pl(c.inv, 'invitación sin contestar', 'invitaciones sin contestar') + '</b>'); if (S.op.buzon) P.push(['buz', 'Buzón', S.op.contarBuzon ? S.op.contarBuzon() : 0]);
    return '<div class="ei-cab"><div class="ae-hj" aria-hidden="true"><span>' + DS[dow(D.H)] + '</span><b>' + dn(D.H) + '</b></div><div><h1>Agenda del equipo</h1><p>' + t.join(' · ') + '</p></div><div class="ei-acc"><button type="button" class="ei-b ae-so" data-k="buscar" title="Buscar" aria-label="Buscar">' + ic('buscar') + '</button><button type="button" class="ei-b ae-so" data-k="son" aria-pressed="' + S.son + '" title="' + (S.son ? 'El sonido está activado' : 'El sonido está apagado') + '" aria-label="' + (S.son ? 'Apagar el sonido' : 'Activar el sonido') + '">' + ic('campana') + '</button><button type="button" class="ei-b" data-k="reun">' + ic('personas') + '<span><s>Nueva </s>reunión</span></button><button type="button" class="ei-b p" data-k="nueva">' + ic('mas') + '<span><s>Nueva </s>actividad</span></button></div></div>' +
      '<div class="ei-bar">' + seg('v', S.v, P) + (S.v === 'cal' && jefe() ? seg('alc', S.alc, [['mio', 'Lo mío'], ['eq', 'Todo el equipo']]) : S.op.enlace ? '<a class="ei-l" href="' + es(S.op.enlace[1]) + '">' + es(S.op.enlace[0]) + ic('flecha') + '</a>' : '') + '</div>' + (falla ? '<p class="ae-sc" role="status">No hay conexión. Ves lo último que se cargó. <button type="button" class="ei-l" data-k="otravez">Probar otra vez</button></p>' : '');
  }

  /* ═══ Calendario ═══ */
  function chapa(a) { /* una línea: con quién */
    if (a.can) return ''; if (todos() && !tuya(a)) return a.inv ? 'Convoca ' + nm(a.de) : a.de === a.para ? nm(a.para) : !a.para ? 'De ' + nm(a.de) + ', quien pueda' : 'De ' + nm(a.de) + ' a ' + nm(a.para);
    if (a.inv) return a.de === YO() ? pl(a.inv.length, 'invitado', 'invitados') : 'Convoca ' + nm(a.de);
    if (libre(a)) return 'Quien pueda'; if (a.para === YO()) return a.de === YO() ? 'Tuya' : 'De ' + nm(a.de); return a.para ? 'A ' + nm(a.para) : 'Quien pueda';
  }
  function cara(a) { if (a.can) return ''; if (a.inv) return a.de === YO() ? av('') : av(a.de); if (!a.para) return av(''); if (todos() && !tuya(a)) return av(a.para); return a.para === YO() ? a.de === YO() ? '' : av(a.de) : av(a.para); }
  function estado(a) { /* palabra y tono; vacío cuando no hay nada que decir */
    if (a.can) return ['Cancelada', '']; var i = mi(a); if (a.inv) return i && !i.r && !pasada(a) ? ['Sin contestar', 'avi'] : i && i.r === 'no' ? ['No vas', ''] : i && i.r === 'otra' ? ['Pediste otra hora', ''] : decide(a) ? ['Falta decidir', 'avi'] : ['', ''];
    if (a.e === 'cerrada' || a.e === 'hecha' && a.de !== YO()) return ['Hecha', '']; if (a.e === 'hecha') return a.para === YO() ? ['Hecha', ''] : ['Hecha, falta cerrar', 'avi']; if (a.e === 'devuelta') return ['Devuelta', a.de === YO() ? 'avi' : ''];
    if (a.prop) return a.prop.de === YO() ? ['Pediste ' + fc(a.prop.f), ''] : a.de === YO() || a.para === YO() ? ['Pide ' + fc(a.prop.f), 'avi'] : ['Fecha por acordar', '']; if (late(a)) return ['Atrasada', 'mal']; if (a.prio === 'urgente') return ['Urgente', 'mal']; if (a.e === 'en_curso') return ['En curso', '']; return a.prio === 'alta' ? ['Prioridad alta', ''] : ['', ''];
  }
  function puedeMover(a) { return !fin(a) && !libre(a) && (a.de === YO() || a.para === YO() && a.e !== 'devuelta') && !(a.inv && a.de !== YO()); }
  function marca(a) { return !a.can && !a.inv && a.para === YO() && a.e !== 'devuelta' && !(a.e === 'cerrada' && a.de !== YO()) ? '<button type="button" class="ae-ck" data-k="lista" data-i="' + a.id + '" aria-pressed="' + fin(a) + '" aria-label="' + (fin(a) ? 'Volver a abrir: ' : 'Marcar hecha: ') + es(a.t) + '">' + ic('check') + '</button>' : ''; }
  function apagada(a) { return a.can || fin(a) && !decide(a) || !!a.inv && pasada(a); }
  function ficho(a) {
    var e = estado(a), k = marca(a), c = chapa(a);
    return '<div class="ae-it' + (a.inv ? ' re' : '') + (a.can ? ' can' : apagada(a) ? ' fin' : '') + (invito(a) || libre(a) ? ' in' : '') + (k ? ' ck' : '') + '" data-fl="c' + a.id + '" data-i="' + a.id + '"' + (puedeMover(a) ? ' data-mv' : '') + '><button type="button" class="ei-fs" data-k="abre" data-i="' + a.id + '" aria-label="' + es(a.t) + '"></button>' + k + '<span>' + (a.h ? '<i>' + h12(a.h) + '</i>' : '') + '<b>' + es(a.t) + '</b><small>' + (c ? '<span class="ae-qn">' + cara(a) + es(c) + '</span>' : '') + (e[0] ? '<u class="' + e[1] + '">' + e[0] + '</u>' : '') + '</small></span></div>';
  }
  function deDia(f) { return D.A.filter(function (a) { return a.f === f && visible(a); }).sort(orden); }
  function columna(f) {
    var L = deDia(f), hoy = f === D.H, y = false, h = L.map(function (a) { var x = ''; if (hoy && !y && a.h && hm(a.h, a.dur || 0) > D.AHORA) { y = true; x = '<div class="ae-ya"><span>Ahora, ' + h12(D.AHORA) + '</span></div>'; } return x + ficho(a); }).join('');
    return '<div class="ae-d' + (hoy ? ' hoy' : f < D.H ? ' ido' : '') + '" data-dia="' + f + '"><div class="ae-dh"><span>' + may(DS[dow(f)]) + '</span><b>' + dn(f) + '</b>' + (f < D.H ? '' : '<button type="button" class="ei-ib" data-k="nueva" data-f="' + f + '" aria-label="Agregar en ' + fl(f) + '">' + ic('mas') + '</button>') + '</div>' + h + '</div>';
  }
  function titulo() { if (S.per === 'mes') return may(mn(S.dia)) + ' de ' + S.dia.slice(0, 4); var a = lun(S.dia), b = mas(a, 6); return dn(a) + (mn(a) === mn(b) ? '' : ' de ' + mn(a)) + ' al ' + dn(b) + ' de ' + mn(b); }
  function enEsta() { return S.per === 'mes' ? S.dia.slice(0, 7) === D.H.slice(0, 7) : lun(S.dia) === lun(D.H); }
  function vCal() {
    var c = '<div class="ei-c ae-cal"><div class="ei-fil"><h2>' + titulo() + '</h2><div class="ae-na">' + (enEsta() && S.dia === D.H ? '' : '<button type="button" class="ei-l" data-k="hoy">Volver a hoy</button>') + '<button type="button" class="ei-ib" data-k="mov" data-v="-1" aria-label="' + (S.per === 'mes' ? 'Mes anterior' : 'Semana anterior') + '">' + ic('atras') + '</button><button type="button" class="ei-ib" data-k="mov" data-v="1" aria-label="' + (S.per === 'mes' ? 'Mes siguiente' : 'Semana siguiente') + '">' + ic('flecha') + '</button>' + seg('per', S.per, [['sem', 'Semana'], ['mes', 'Mes']]) + '</div></div>' + (S.per === 'mes' ? vMes() : vSem()) + '</div>';
    return '<div class="ei-2 ae-2">' + c + '<aside class="ei-c ei-pn">' + (todos() ? equipo() : lado()) + '</aside></div>';
  }
  function vSem() {
    var a = lun(S.dia), L = [0, 1, 2, 3, 4, 5, 6].map(function (n) { return mas(a, n); });
    if (chico()) return '<div class="ae-dias">' + L.map(function (f) { var x = deDia(f).filter(function (a) { return !fin(a) && !(a.inv && pasada(a)); }); return '<button type="button" data-k="dia" data-f="' + f + '" aria-pressed="' + (f === S.dia) + '"' + (f === D.H ? ' class="hoy"' : '') + ' aria-label="' + fl(f) + ', ' + pl(x.length, 'pendiente', 'pendientes') + '"><span>' + DS[dow(f)] + '</span><b>' + dn(f) + '</b><i' + (x.length ? '' : ' hidden') + (x.some(late) ? ' class="m"' : '') + '>' + x.length + '</i></button>'; }).join('') + '</div>' + unDia(S.dia);
    if (!deDia(L[6]).length && L[6] !== D.H) L.pop(); return '<div class="ae-sem" style="--n:' + L.length + '">' + L.map(columna).join('') + '</div>';
  }
  function unDia(f) { var L = deDia(f); return '<div class="ae-un" data-dia="' + f + '"><h3>' + may(fl(f)) + '</h3>' + (L.length ? L.map(ficho).join('') : '<p class="ei-gris">Nada este día.</p>') + (f < D.H ? '' : '<button type="button" class="ei-l" data-k="nueva" data-f="' + f + '">' + ic('mas') + 'Agregar en este día</button>') + '</div>'; }
  function vMes() {
    var m = S.dia.slice(0, 7), a = lun(m + '-01'), h = '', n = 0, f = a; while (n < 42 && (n % 7 || f.slice(0, 7) <= m)) { h += celda(f, m); n++; f = mas(a, n); }
    return '<div class="ae-mes"><div class="ae-ms">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<span>' + may(DS[d]) + '</span>'; }).join('') + '</div><div class="ae-mc">' + h + '</div></div>' + (chico() ? unDia(S.dia) : '');
  }
  function celda(f, m) {
    var L = deDia(f), v = L.filter(function (a) { return !fin(a) && !(a.inv && pasada(a)); }), M = L.length > 3 ? 2 : 3;
    return '<div class="ae-ce' + (f.slice(0, 7) !== m ? ' ot' : '') + (f === D.H ? ' hoy' : '') + (chico() && f === S.dia ? ' sel' : '') + '" data-dia="' + f + '"><button type="button" class="ei-fs" data-k="' + (chico() ? 'dia' : 'verdia') + '" data-f="' + f + '" aria-label="' + fl(f) + ', ' + pl(L.length, 'cosa', 'cosas') + '"></button><b>' + dn(f) + '</b>' + (chico() ? (v.length ? '<i' + (v.some(late) ? ' class="m"' : '') + '>' + v.length + '</i>' : '') : L.slice(0, M).map(function (a) { var e = estado(a); return '<button type="button" class="ae-mi' + (a.inv ? ' re' : '') + (a.can ? ' can' : apagada(a) ? ' fin' : '') + ' ' + e[1] + '" data-k="abre" data-i="' + a.id + '" data-fl="c' + a.id + '">' + (a.h ? '<i>' + h12(a.h).replace(':00', '').replace(/ (.)\. m\./, ' $1m') + '</i> ' : '') + es(a.t) + '</button>'; }).join('') + (L.length > M ? '<em>' + (L.length - M) + ' más</em>' : '')) + '</div>';
  }

  /* ═══ Al lado: lo que te toca ═══ */
  function grupo(t, L, f) { return L.length ? '<section class="ei-g" data-fl="g' + t + '"><h3>' + t + '<span>' + L.length + '</span></h3>' + L.map(f).join('') + '</section>' : ''; }
  function fila(a) {
    var e = estado(a), d = a.f && a.f < D.H && !fin(a) ? '<u class="mal">Desde ' + fc(a.f) + '</u>' : a.f && a.f !== D.H ? '<u>' + may(fc(a.f)) + '</u>' : a.h ? '<u>' + h12(a.h) + '</u>' : '';
    return '<div class="ae-to" data-fl="t' + a.id + '" data-i="' + a.id + '"><button type="button" class="ei-fs" data-k="abre" data-i="' + a.id + '" aria-label="' + es(a.t) + '"></button>' + marca(a) + '<span><b>' + es(a.t) + '</b><small>' + (a.prio === 'urgente' ? '<u class="mal">Urgente</u>' : '') + '<u>' + (a.de === YO() ? 'Tuya' : 'De ' + es(nm(a.de)) + ', ' + ar(a.de)) + '</u>' + d + (e[0] === 'En curso' || a.prop && !fin(a) ? '<u' + (pideme(a) ? ' class="avi"' : '') + '>' + e[0] + '</u>' : '') + '</small></span>' + (a.de === YO() ? '' : av(a.de)) + '</div>';
  }
  function filaInv(a) { return '<div class="ae-iv" data-fl="t' + a.id + '"><button type="button" class="ae-ti" data-k="abre" data-i="' + a.id + '">' + av(a.de) + '<span><b>' + es(a.t) + '</b><small>' + (a.f ? may(fc(a.f)) + (a.h ? ' a las ' + h12(a.h) : '') : 'Sin fecha') + ', convoca ' + es(nm(a.de)) + '</small></span></button><div class="ae-re"><button type="button" class="ei-b c p" data-k="voy" data-i="' + a.id + '">Voy</button><button type="button" class="ei-b c" data-k="novoy" data-i="' + a.id + '">No puedo</button><button type="button" class="ei-l" data-k="otrah" data-i="' + a.id + '">Otra hora</button></div></div>'; }
  function filaLib(a) { return '<div class="ae-iv" data-fl="t' + a.id + '"><button type="button" class="ae-ti" data-k="abre" data-i="' + a.id + '">' + av(a.de) + '<span><b>' + es(a.t) + '</b><small>' + (a.f ? may(fc(a.f)) + (a.h ? ' a las ' + h12(a.h) : '') + ', la' : 'La') + ' pide ' + es(nm(a.de)) + '</small></span></button><div class="ae-re"><button type="button" class="ei-b c" data-k="tomar" data-i="' + a.id + '">La hago yo</button></div></div>'; }
  /* de lo de hoy y lo atrasado, cuánto va hecho: solo cuenta lo que ya se marcó hoy */
  function anillo(L) { var h = D.A.filter(function (a) { return !a.inv && !a.can && a.para === YO() && fin(a) && a.cu.slice(0, 10) === D.H; }).length, t = h + L.filter(function (a) { return a.f && a.f <= D.H; }).length; if (!t) return ''; var r = 12, c = 2 * Math.PI * r; return '<div class="ae-an" title="Hechas hoy"><span>' + h + ' de ' + t + ' hoy</span><svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="' + r + '"/><circle cx="15" cy="15" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - h / t)).toFixed(1) + '"' + (h ? '' : ' style="opacity:0"') + ' data-an="' + (c * (1 - h / t)).toFixed(1) + '"/></svg></div>'; }
  function lado() {
    var L = D.A.filter(toca).sort(orden), dom = mas(lun(D.H), 6), z = function (f) { return L.filter(f); }, hec = D.A.filter(function (a) { return !a.inv && !a.can && a.para === YO() && fin(a); }).sort(function (a, b) { return (b.cu || b.f || '').localeCompare(a.cu || a.f || ''); }).slice(0, 60);
    var h = grupo('Te invitaron', D.A.filter(invito).sort(orden), filaInv) + grupo('Atrasado', z(late), fila) + grupo('Hoy', z(function (a) { return a.f === D.H; }), fila) + grupo('Esta semana', z(function (a) { return a.f > D.H && a.f <= dom; }), fila) + grupo('Más adelante', z(function (a) { return a.f > dom; }), fila) + grupo('Sin fecha', z(function (a) { return !a.f; }), fila) + grupo('Para quien pueda', D.A.filter(libre).sort(orden), filaLib);
    return '<div class="ae-ph"><h2>Lo que te toca</h2>' + anillo(L) + '</div><div class="ae-px">' + (h || '<div class="ei-nada">' + ic('check') + '<b>No te falta nada</b><span>Lo que te pidan aparece aquí.</span></div>') + (hec.length ? '<button type="button" class="ei-l ae-hh" data-k="hec" aria-expanded="' + S.hec + '">' + (S.hec ? 'Ocultar lo que ya hiciste' : 'Ver lo que ya hiciste') + '</button>' + (S.hec ? hec.map(fila).join('') : '') : '') + '</div>';
  }
  function equipo() {
    var AR = [], G, ab = D.A.filter(function (a) { return !a.inv && !fin(a) && a.para; }); G = Object.keys(B.personas).map(function (k) { return B.personas[k]; }).filter(function (p) { return D.P.indexOf(p) >= 0 || ab.some(function (a) { return a.para === p.id; }); }).sort(function (a, b) { return a.n.localeCompare(b.n, 'es'); }); G.forEach(function (p) { var x = ar(p.id); if (x && AR.indexOf(x) < 0) AR.push(x); });
    var V = ab.filter(function (a) { return !S.area || ar(a.para) === S.area; }), at = V.filter(late).length, sf = V.filter(function (a) { return !a.f; }).length, l0 = lun(D.H), he = D.A.filter(function (a) { return !a.inv && !a.can && fin(a) && a.cu.slice(0, 10) >= l0 && (!S.area || ar(a.para) === S.area); }).length;
    return '<div class="ae-ph"><h2>Cómo va el equipo</h2></div><div class="ae-px"><p class="ae-nm"><span><b>' + V.length + '</b> ' + (V.length === 1 ? 'pendiente' : 'pendientes') + '</span>' + (at ? '<span class="mal"><b class="mal">' + at + '</b> ' + (at === 1 ? 'atrasada' : 'atrasadas') + '</span>' : '') + (sf ? '<span><b>' + sf + '</b> sin fecha</span>' : '') + '<span><b>' + he + '</b> ' + (he === 1 ? 'hecha' : 'hechas') + ' esta semana</span></p><label class="ei-ot ae-ar"><select data-c="area" aria-label="Área"><option value="">Todas las áreas</option>' + AR.sort().map(function (a) { return '<option' + (a === S.area ? ' selected' : '') + '>' + es(a) + '</option>'; }).join('') + '</select></label>' +
      G.filter(function (p) { return !S.area || ar(p.id) === S.area; }).map(function (p) { var L = ab.filter(function (a) { return a.para === p.id; }), t = L.filter(late).length; return '<button type="button" class="ae-pe" data-k="quien" data-v="' + es(p.id) + '" aria-pressed="' + (S.quien === p.id) + '">' + av(p.id) + '<span><b>' + es(p.n) + '</b><small>' + ar(p.id) + '</small></span><span><b>' + (L.length ? pl(L.length, 'pendiente', 'pendientes') : 'Al día') + '</b>' + (t ? '<small class="mal">' + pl(t, 'atrasada', 'atrasadas') + '</small>' : '') + '</span></button>'; }).join('') +
      '<p class="ei-nt">' + (S.quien ? 'El calendario muestra solo lo de ' + es(np(S.quien).split(' ')[0]) + '. Toca su nombre otra vez para ver a todos.' : 'Toca a una persona para ver solo lo suyo en el calendario.') + '</p></div>';
  }

  /* ═══ Lo que pedí ═══ */
  function falta(a) { return a.inv.filter(function (i) { return i.r === 'otra' || i.r === 'no' && !i.ok; })[0]; }
  function alaHora(a, o) { return (o.altf && o.altf !== a.f ? fc(o.altf) + ' a las ' : 'las ') + h12(o.alt); }
  function dijo(a, k) { var L = a.cm.filter(function (c) { return !c.s && c.q === a.para && (!k || c.k === k) && c.t; }); return L.length ? L[L.length - 1].t : ''; }
  function filaP(a) {
    var d = '', b = '', B_ = function (k, t, p) { return '<button type="button" class="ei-b c' + (p ? ' p' : '') + '" data-k="' + k + '" data-i="' + a.id + '">' + t + '</button>'; }, u;
    if (decide(a)) {
      if (a.inv) { var o = falta(a), n = may(nm(o.n)); d = o.r === 'otra' ? n + ' pide ' + (o.altf && o.altf !== a.f ? 'el ' + fc(o.altf) + ' a las ' + h12(o.alt) : 'a las ' + h12(o.alt)) + (o.nota ? ': ' + o.nota : '') : n + ' no puede ir'; b = o.r === 'otra' ? B_('mueveh', 'Pasarla a ' + alaHora(a, o), 1) + B_('dejah', 'Dejarla igual') : B_('dejah', 'Hacerla igual', 1) + B_('fcambia', 'Cambiarla'); }
      else if (a.e === 'devuelta') { u = dijo(a, 'la devolvió'); d = nm(a.para) + ' la devolvió' + (u ? ': ' + u : ''); b = B_('repide', 'Volver a pedir', 1) + B_('fpasar', 'Pasar a otro'); }
      else if (a.e === 'hecha') { u = dijo(a, 'al terminar'); d = nm(a.para) + ' la terminó' + (u ? ': ' + u : ''); b = B_('cierra5', 'Cerrar', 1) + B_('reabre', 'Le falta algo'); }
      else { d = nm(a.prop.de) + ' pide ' + fl(a.prop.f) + (a.prop.h ? ', ' + h12(a.prop.h) : '') + (a.prop.x ? ': ' + a.prop.x : ''); b = B_('fsi', 'Aceptar ' + fc(a.prop.f), 1) + B_('fno', a.f ? 'Dejar ' + fc(a.f) : 'Dejar sin fecha'); }
    } else if (a.can) d = 'Cancelada'; else if (a.inv) { var v = a.inv.filter(function (i) { return i.r === 'si'; }).length; d = pasada(a) ? '' : v + ' de ' + a.inv.length + ' van'; }
    else d = a.e === 'cerrada' ? 'Cerrada' : a.e === 'nueva' ? (a.para ? 'No la ha abierto' : 'Nadie la ha tomado') : a.prop && a.prop.de === YO() ? 'Le propusiste ' + fc(a.prop.f) : PASO[a.e] || '';
    var quienes_ = a.inv ? a.inv.slice(0, 3).map(function (i) { return nm(i.n); }).join(', ') + (a.inv.length > 3 ? ' y ' + (a.inv.length - 3) + ' más' : '') : a.para ? may(nm(a.para)) + ', ' + ar(a.para) : 'Quien pueda';
    return '<div class="ei-f ae-p' + (b ? ' de' : '') + '" data-fl="p' + a.id + '" data-i="' + a.id + '"><button type="button" class="ei-fs" data-k="abre" data-i="' + a.id + '" aria-label="' + es(a.t) + '"></button><span class="ei-no">' + (a.inv ? av('') : av(a.para)) + '<span><b>' + es(a.t) + '</b><small>' + es(quienes_) + '</small></span></span><span class="ae-cu' + (late(a) ? ' mal' : '') + '">' + (a.f ? may(fc(a.f)) + (a.h ? '<small>' + h12(a.h) + '</small>' : late(a) ? '<small>Atrasada</small>' : '') : 'Sin fecha') + '</span><span class="ae-qu">' + es(may(d)) + '</span>' + (b ? '<span class="ae-bt">' + b + '</span>' : '') + '</div>';
  }
  function vPed() {
    var L = D.A.filter(function (a) { return a.de === YO() && (a.inv || a.para !== YO()); }).sort(orden), dc = L.filter(decide), es2 = L.filter(function (a) { return !decide(a) && !fin(a) && !(a.inv && pasada(a)); }), ce = L.filter(function (a) { return !decide(a) && (a.e === 'cerrada' || a.can || a.inv && pasada(a)); }).reverse().slice(0, 80);
    var g = function (t, L, x) { return '<section class="ei-g" data-fl="h' + t + '"><h2>' + t + '<span>' + L.length + '</span>' + (x || '') + '</h2>' + L.map(filaP).join('') + '</section>'; };
    return '<div class="ei-c ae-pd">' + (dc.length ? g('Falta tu respuesta', dc) : '') + (es2.length ? g('Esperando', es2) : '') + (!dc.length && !es2.length ? '<div class="ei-nada">' + ic('check') + '<b>No esperas nada de nadie</b><span>Lo que pidas aparece aquí hasta que lo cierres.</span></div>' : '') + (ce.length ? (S.cer ? g('Cerradas', ce, '<button type="button" class="ei-l" data-k="cer">Ocultar</button>') : '<div class="ei-mas1"><button type="button" class="ei-l" data-k="cer">Ver ' + pl(ce.length, 'cerrada', 'cerradas') + '</button></div>') : '') + '</div>';
  }

  /* ═══ dibujar ═══ */
  function esqueleto() { return falla ? '<div class="ei-c"><div class="ei-nada">' + ic('campana') + '<b>No se pudo abrir la agenda</b><span>' + es(falla) + '</span><button type="button" class="ei-b p" data-k="otravez" style="margin-top:12px">Probar otra vez</button></div></div>' : '<div class="ei-c ae-esp" role="status" aria-label="Abriendo la agenda"><i class="t"></i><div>' + new Array(13).join('<i></i>') + '</div></div>'; }
  function segs(r) { qa('.ei-seg', r).forEach(function (g) { var b = q('[aria-pressed=true]', g), s = q('s', g), k = g.dataset.seg, a = SG[k]; if (!b || !b.offsetWidth) return; var n = [b.offsetLeft, b.offsetWidth]; s.style.width = n[1] + 'px'; s.style.transform = 'translateX(' + n[0] + 'px)'; if (a && a[0] !== n[0] && !quieto()) s.animate([{ transform: 'translateX(' + a[0] + 'px)', width: a[1] + 'px' }, { transform: 'translateX(' + n[0] + 'px)', width: n[1] + 'px' }], { duration: 420, easing: 'cubic-bezier(.34,1.4,.64,1)' }); SG[k] = n; }); }
  function entra(r, sel, dx) { if (quieto()) return; qa(sel, r).slice(0, 34).forEach(function (e, n) { e.animate([{ opacity: 0, transform: dx ? 'translateX(' + dx + 'px)' : 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: n * 32, easing: SUA, fill: 'backwards' }); }); }
  function rueda() { var e = S.raiz; while (e && e !== document.body) { var o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 1) return e; e = e.parentElement; } return document.scrollingElement || document.documentElement; }
  function tope() { if (!S.raiz) return; var r = rueda(), doc = r === document.scrollingElement || r === document.documentElement, t = 0; if (doc) qa('#sysbar,.pg-barra,.sysbar,#mtabs').forEach(function (e) { var p = getComputedStyle(e).position, b = e.getBoundingClientRect(); if ((p === 'sticky' || p === 'fixed') && b.height && b.top < 90 && b.width > innerWidth * .6) t = Math.max(t, Math.max(0, parseFloat(getComputedStyle(e).top) || 0) + b.height); }); S.raiz.style.setProperty('--tope', (doc ? t + 14 : 0) + 'px'); }
  function brilla(id, c) { qa('[data-fl$="' + id + '"]', S.raiz).forEach(function (e) { if (!/^[ctp]/.test(e.dataset.fl) || e.dataset.fl.slice(1) !== String(id)) return; if (c === 'esp') { if (CU[id]) e.classList.add('esp'); } else e.classList.add('ae-nu'); }); }
  /* como: 'e' entra, 'v' cambia de vista, número: cambia de semana hacia ese lado; vacío: solo se mueve lo que cambió */
  function pinta(como) {
    var r = S.raiz; if (!r) return; if (!B) { r.innerHTML = '<div class="ei-cab"><div><h1>Agenda del equipo</h1></div></div>' + esqueleto(); return; }
    var m = rueda(), y = m.scrollTop, a = {}, p0 = q('.ei-pn', r), y2 = p0 ? p0.scrollTop : 0, an = q('[data-an]', r), of = an ? an.dataset.an : null, fo = document.activeElement && r.contains(document.activeElement) ? document.activeElement.dataset : null; fo = fo && fo.k ? '[data-k="' + fo.k + '"]' + (fo.i ? '[data-i="' + fo.i + '"]' : fo.v !== undefined ? '[data-v="' + fo.v + '"]' : fo.f ? '[data-f="' + fo.f + '"]' : '') : '';
    if (!como) qa('[data-fl]', r).forEach(function (e) { var b = e.getBoundingClientRect(); a[e.dataset.fl] = [b.left, b.top]; });
    function pon() {
      if (!S.raiz) return; r.innerHTML = cabeza() + '<div class="ae-cuer">' + (S.v === 'ped' ? vPed() : vCal()) + '</div>'; m.scrollTop = como === 'v' || como === 'e' ? 0 : y; segs(r); tope(); var p = q('.ei-pn', r); if (p && typeof como !== 'string') p.scrollTop = y2; if (fo) { var f = q(fo, r); if (f) f.focus({ preventScroll: true }); }
      Object.keys(CU).forEach(function (id) { brilla(id, 'esp'); }); var n2 = q('[data-an]', r); if (n2 && !quieto() && of !== n2.dataset.an) { var ini = of === null ? '75.4' : of; n2.style.transition = 'none'; n2.style.strokeDashoffset = ini; void n2.getBoundingClientRect(); n2.style.transition = ''; n2.style.strokeDashoffset = n2.dataset.an; }
      if (como) { if (como === 'e') entra(r, '.ei-cab,.ei-bar'); if (typeof como === 'number') { entra(r, '.ae-d,.ae-mc,.ae-un', como * 26); return; } entra(r, '.ae-cal .ei-fil,.ae-d,.ae-mc,.ae-dias,.ae-un,.ae-pd .ei-g>h2,.ae-p'); if (p && !quieto()) p.animate([{ opacity: 0, transform: 'translateX(22px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120, easing: SUA, fill: 'backwards' }); return; }
      if (quieto()) return;
      qa('[data-fl]', r).forEach(function (e) { var k = e.dataset.fl, b = e.getBoundingClientRect(), o = a[k]; if (!o) { e.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SUA }); return; } var x = o[0] - b.left, z = o[1] - b.top; if (e.matches('.ei-g') || Math.abs(x) + Math.abs(z) < 2) return; e.animate([{ transform: 'translate(' + x + 'px,' + z + 'px)' }, { transform: 'none' }], { duration: 460, easing: SUA }); });
    }
    var c = como === 'v' ? q('.ae-cuer', r) : typeof como === 'number' ? q('.ae-sem,.ae-mc,.ae-un', r) : null;
    if (c && !quieto()) { var h = 0, ya = function () { if (!h) { h = 1; pon(); } }; c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: typeof como === 'number' ? 'translateX(' + -como * 18 + 'px)' : 'none' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).onfinish = ya; setTimeout(ya, 260); } else pon();
  }

  /* ═══ ventana: se cierra tocando fuera ═══ */
  function hoja(h, cls, igual) { var v = q('.a5-fo:not(.sale)'), nueva_ = !v; if (nueva_) { foco = document.activeElement; v = document.createElement('div'); v.className = 'a5 a5-fo'; document.body.append(v); } var y = q('.ei-hc', v); y = y && igual ? y.scrollTop : 0; v.innerHTML = '<div class="a5-h ' + (cls || '') + '" role="dialog" aria-modal="true" tabindex="-1">' + h + '</div>'; var x = q('.a5-h', v), t = q('h2', x); if (t) x.setAttribute('aria-label', t.textContent); if (!igual && !quieto()) x.animate(chico() ? [{ transform: 'translateY(60%)', opacity: .4 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateY(14px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: SUA }); segs(v); if (igual) q('.ei-hc', v).scrollTop = y; else x.focus({ preventScroll: true }); return x; }
  function cierra() { F = AC = null; X = vacio(); ocupa(false); var v = q('.a5-fo:not(.sale)'); if (!v) return; v.classList.add('sale'); setTimeout(function () { v.remove(); }, quieto() ? 0 : 170); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); programa(); }
  function cab(t, d, c) { return '<div class="ei-hh">' + (c || '') + '<div><h2>' + t + '</h2>' + (d ? '<p>' + d + '</p>' : '') + '</div><button type="button" class="ei-ib" data-k="cierra" aria-label="Cerrar">' + ic('x') + '</button></div>'; }
  var GUA = false; function ocupa(si) { GUA = !!si; }
  /* mientras guarda, el botón lo dice; si falla, lo escrito sigue ahí y el motivo se lee en la misma ventana */
  function guardando(b, t) { ocupa(true); if (b) { b.disabled = true; b.classList.add('gu'); b.textContent = t || 'Guardando'; } var e = q('.a5-h .ae-er'); if (e) e.remove(); }
  function noSe(e) { ocupa(false); if (e.message === 'SESION') return cierra(); var c = q('.a5-h .ae-fo2') || q('.a5-h .ei-hc'); if (!c) return aviso(e.message, 1); var p = document.createElement('p'); p.className = 'ae-er'; p.setAttribute('role', 'alert'); p.textContent = e.message; c.append(p); p.scrollIntoView({ block: 'nearest' }); }

  /* ═══ ficha de una actividad o reunión ═══ */
  function vacio() { return { m: '', v: '', h: '', t: '', msg: '', ad: null, sin: 0 }; } var X = vacio();
  function lee(a) { /* lo que se abre aquí deja de contar como nuevo en el Buzón */
    try { var k = 'eco_ag119b_leidas_' + YO(), L = JSON.parse(localStorage.getItem(k) || '{}') || {}; a.cm.forEach(function (c) { if (!c.s && c.q !== YO()) L[a.id + ':respuesta:' + c.i] = 1; }); if (!decide(a) && !invito(a)) L[a.id + ':' + a.v] = 1; if (a.inv && mi(a) && mi(a).r) L[a.id + ':invitacion:' + a.conv] = 1; localStorage.setItem(k, JSON.stringify(L)); } catch (e) { /* sin memoria */ }
  }
  function ficha(id, igual) {
    var a = act(id); if (!a) { if (F) cierra(); return; } if (AC) AC = null; F = a.id;
    if (!igual) { X = vacio(); lee(a); sonido('abrir'); programa(); if (!a.can && (a.para === YO() && a.e === 'nueva' || invito(a))) { var era = a.e; if (a.e === 'nueva' && !a.inv) a.e = 'recibida'; envia(a.id, { accion: 'abrir' }).then(function (r) { if (!CU[a.id]) { pone(r, a.id); pinta(); if (F === a.id && !X.m) reabre(); } avisaMenu(); }, function () { a.e = era; }); if (!a.inv) setTimeout(pinta, 0); } }
    var mia = a.para === YO(), pido = a.de === YO(), ajena = !tuya(a) && !libre(a), i = mi(a), Bt = function (k, t, p) { return '<button type="button" class="' + (p ? 'ei-b p' : p === 0 ? 'ei-b' : 'ei-l') + '" data-k="' + k + '" data-i="' + a.id + '">' + t + '</button>'; }, h = '', b = [];
    var sub = a.inv ? (pido ? 'La convocaste tú' : 'Convoca ' + es(np(a.de)) + ', de ' + ar(a.de)) : pido && mia ? 'La anotaste tú' : pido ? (a.para ? 'Se la pediste a ' + es(np(a.para)) + ', de ' + ar(a.para) : 'La dejaste para quien pueda') : mia ? 'Te la pidió ' + es(np(a.de)) + ', de ' + ar(a.de) : 'De ' + es(np(a.de)) + (a.para ? ' para ' + es(np(a.para)) : ', para quien pueda');
    h += '<dl class="ae-dl"><div><dt>Cuándo</dt><dd' + (late(a) ? ' class="mal"' : '') + '>' + (a.f ? may(fl(a.f)) + (a.h ? ', ' + h12(a.h) : '') + (a.inv ? ', ' + du(a.dur) : '') + (late(a) ? '. ' + (dif(a.f, D.H) === 1 ? 'Lleva 1 día atrasada' : 'Lleva ' + dif(a.f, D.H) + ' días atrasada') : '') : 'Sin fecha') + '</dd></div>' + (a.inv && !a.can ? '<div><dt>Dónde</dt><dd class="ae-en">' + (a.mod === 'virtual' ? 'Virtual' + (/^https:\/\//i.test(a.enl) ? '. <a class="ei-l" href="' + es(a.enl) + '" target="_blank" rel="noopener noreferrer">Entrar a la reunión</a>' : ', sin enlace todavía') : es(a.lug || 'Sin lugar')) + '</dd></div>' : '') + (a.ref ? '<div><dt>Cliente o lugar</dt><dd>' + es(a.ref) + '</dd></div>' : '') + (!a.inv && (a.tipo !== 'tarea' || a.prio) ? '<div><dt>Tipo</dt><dd>' + (TIPO[a.tipo] || 'Tarea') + (a.prio === 'urgente' ? ', <span class="mal">urgente</span>' : a.prio ? ', prioridad alta' : '') + '</dd></div>' : '') + '</dl>' + (a.d ? '<p class="ae-de">' + es(a.d).replace(/\n/g, '<br>') + '</p>' : '');
    if (a.can) h += '<p class="ei-nt">' + (a.tipo === 'reunion' ? 'Esta reunión se canceló.' : 'Quien la pidió la canceló: ya no hace falta.') + '</p>';
    if (a.prop && !fin(a)) h += '<div class="ei-pr"><p>' + (a.prop.de === YO() ? 'Pediste pasarla para ' : es(np(a.prop.de)) + ' pide pasarla para ') + fl(a.prop.f) + (a.prop.h ? ', ' + h12(a.prop.h) : '') + '</p>' + (a.prop.x ? '<small>' + es(a.prop.x) + '</small>' : '') + ((pido || mia) && a.prop.de !== YO() && !X.m ? '<div class="ae-re">' + Bt('fsi', 'Aceptar', 1) + Bt('fno', a.f ? 'Dejarla ' + fc(a.f) : 'Dejarla sin fecha', 0) + Bt('fotra', 'Proponer otra') + '</div>' : '') + '</div>';
    if (a.inv && a.inv.length) h += '<h3>Invitados</h3>' + a.inv.map(function (v) { return '<div class="ei-li">' + av(v.n) + '<span><b>' + (v.n === YO() ? 'Tú' : es(np(v.n))) + '</b><small>' + ar(v.n) + (v.nota ? '. ' + es(v.nota) : '') + '</small></span><strong class="' + (v.r === 'si' ? 'ok' : v.r ? 'avi' : 'ei-gris') + '">' + (v.r === 'si' ? 'Va' : v.r === 'no' ? 'No puede' : v.r === 'otra' ? v.alt ? 'Pide ' + (v.altf && v.altf !== a.f ? fc(v.altf) + ', ' : '') + h12(v.alt) : 'Pide otra hora' : 'Sin contestar') + '</strong></div>'; }).join('');
    else if (!a.inv && !a.can && !libre(a) && a.para && a.de !== a.para) { var O = a.e === 'devuelta' ? ['nueva', 'devuelta'] : ['nueva', 'recibida', 'en_curso', 'hecha', 'cerrada'], T = { nueva: 'Pedida', recibida: 'Vista', en_curso: 'En curso', hecha: 'Hecha', cerrada: 'Cerrada', devuelta: 'Devuelta' }, n = Math.max(0, O.indexOf(a.e)); h += '<div class="ei-vi g ae-vi" style="--p:' + n / (O.length - 1) + '"><s><s></s></s>' + O.map(function (o, k) { return '<i class="' + (k < n ? 'ok' : k === n ? 'ya' : '') + '"><em>' + T[o] + '</em></i>'; }).join('') + '</div>'; }
    /* lo que se pide aparece aquí mismo, sin otra ventana */
    if (X.m) h += forma(a);
    if (a.cm.length) h += '<h3>Conversación</h3><ul class="ae-cv">' + a.cm.map(function (c) { if (c.s) return '<li class="sis">' + es(c.t) + '<time>' + cuandoT(c.c) + '</time></li>'; return '<li>' + av(c.q) + '<b>' + (c.q === YO() ? 'Tú' : es(np(c.q))) + (c.k ? '<span>' + c.k + '</span>' : '') + '</b><time>' + cuandoT(c.c) + '</time>' + (c.t ? '<p>' + es(c.t).replace(/\n/g, '<br>') + '</p>' : '') + (c.ad ? pieza(a, c.ad) : '') + '</li>'; }).join('') + '</ul>';
    if (a.can) { /* nada que hacer */ } else if (a.e === 'cerrada') { if (pido) b.push(Bt('reabre', 'Volver a abrirla', 0)); }
    else if (ajena) h += '<p class="ei-nt">La ves porque eres Gerencia. Solo quienes participan pueden contestar.</p>';
    else if (!X.m && !libre(a)) h += '<div class="ae-es"><textarea rows="1" data-c="msg" maxlength="2000" aria-label="Escribir un mensaje" placeholder="' + (mia && !pido ? 'Escríbele a ' + es(nm(a.de)) : 'Escribe un mensaje') + '">' + es(X.msg) + '</textarea>' + (a.e === 'hecha' ? '' : '<label class="ei-ib" title="Adjuntar foto o PDF">' + ic('clip') + '<input type="file" data-c="file" accept="image/*,application/pdf" hidden aria-label="Adjuntar foto o PDF"></label>') + '<button type="button" class="ei-b" data-k="envia" data-i="' + a.id + '" ' + (X.msg.trim() || X.ad ? '' : 'disabled') + '>Enviar</button></div>' + (X.ad ? '<p class="ae-ad">' + ic('clip') + es(X.ad.name) + ' <button type="button" class="ei-l" data-k="quitaad">Quitar</button></p>' : '');
    if (!ajena && !a.can && a.e !== 'cerrada' && !X.m) {
      if (a.inv) { if (!pasada(a)) { if (i) { b.push(i.r === 'si' ? '<button type="button" class="ei-b" disabled>Ya dijiste que vas</button>' : Bt('voy', 'Voy', 1)); if (i.r !== 'no') b.push(Bt('novoy', 'No puedo', 0)); b.push(Bt('otrah', 'Otra hora')); } if (pido) { b.push(Bt('fcambia', 'Cambiar fecha u hora', 0)); b.push(Bt('anula', 'Cancelar la reunión')); } } }
      else if (libre(a)) b.push(Bt('tomar', 'La hago yo', 1));
      else if (mia && !fin(a) && a.e !== 'devuelta') { b.push(Bt('lista', X.msg.trim() || X.ad ? 'Enviar y marcar hecha' : 'Marcar hecha', 1)); if (a.e !== 'en_curso') b.push(Bt('empieza', 'Empezar', 0)); b.push(pido ? Bt('fcambia', 'Cambiar fecha') : Bt('fpide', 'Pedir otra fecha')); b.push(Bt('fpasar', 'Pasar a otro')); if (!pido) b.push(Bt('fdev', 'Devolver')); else b.push(Bt('anula', 'Ya no hace falta')); }
      else if (pido) { if (a.e === 'hecha') { b.push(Bt('cierra5', 'Cerrar', 1)); b.push(Bt('reabre', 'Le falta algo', 0)); } else { if (a.e === 'devuelta') b.push(Bt('repide', 'Volver a pedir', 1)); b.push(Bt('fcambia', 'Cambiar fecha', 0)); b.push(Bt('fpasar', a.para ? 'Pasar a otro' : 'Elegir a alguien')); b.push(Bt('anula', 'Ya no hace falta')); } }
      else if (mia && a.e === 'hecha') b.push(Bt('reabre', 'Todavía falta', 0));
    }
    hoja(cab(es(a.t), sub, a.inv && pido ? av('') : av(pido && a.para ? a.para : a.de)) + '<div class="ei-hc ae-fi">' + h + '</div>' + (b.length ? '<div class="ei-hf ae-hf">' + b.join('') + '</div>' : ''), 'ae-h', igual); if (X.m) listoX(); fotos(a);
  }
  /* vuelve a dibujar la ficha sin perder lo que se está escribiendo */
  function reabre() { var e = document.activeElement, k = e && e.dataset && e.dataset.c, s = k && e.selectionStart; if (GUA) return; ficha(F, 1); if (k && F) { var n = q('.a5-fo [data-c="' + k + '"]'); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(s, s); } catch (x) { /* no es texto */ } } } }
  /* ── fotos y archivos ── */
  function pieza(a, id) { var f = a.adj.filter(function (z) { return z.id === id; })[0]; if (!f) return ''; return /^image\//.test(f.mime) ? '<button type="button" class="ae-fo esp" data-k="foto" data-ad="' + es(id) + '" aria-label="Agrandar ' + es(f.nombre) + '"></button>' : '<p class="ae-ad"><button type="button" data-k="verad" data-ad="' + es(id) + '">' + ic('documento') + es(f.nombre) + '</button></p>'; }
  function enlace(a, id) { var u = URL_[id]; if (u && Date.now() - u.en < 75000) return Promise.resolve(u.url); return llama({ accion: 'evidenciaVer', id: a.id, version: (CRUDO[a.id] || a).v, adjunto: id }).then(function (r) { URL_[id] = { url: r.url, en: Date.now() }; return r.url; }); }
  function fotos(a) { qa('.a5-fo .ae-fo.esp').slice(0, 12).forEach(function (e) { var id = e.dataset.ad, c = URL_[id], pon = function (u) { if (!e.isConnected) return; var i = new Image(); i.alt = 'Foto adjunta'; i.onload = function () { e.classList.remove('esp'); e.replaceChildren(i); if (!c && !quieto()) i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); }; i.onerror = function () { e.classList.remove('esp'); e.textContent = 'No se pudo cargar'; }; i.src = u; }; if (c && c.b) return pon(c.b); enlace(a, id).then(pon, function () { if (e.isConnected) { e.classList.remove('esp'); e.textContent = 'Toca para verla'; } }); }); }
  /* la foto se achica antes de mandarla; el servidor acepta JPG, PNG y PDF de hasta 10 MB */
  function achica(f) { if (!/^image\//.test(f.type) || /^image\/(jpeg|png)$/.test(f.type) && f.size < 1500000) return Promise.resolve(f); return new Promise(function (ok, no) { var u = URL.createObjectURL(f), i = new Image(); i.onload = function () { var k = Math.min(1, 1800 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { if (!b) return no(Error('No se pudo leer esa foto.')); ok(new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', .86); }; i.onerror = function () { URL.revokeObjectURL(u); no(Error('Ese archivo no se puede adjuntar. Usa una foto o un PDF.')); }; i.src = u; }); }
  function sirve(f) { if (!/^image\//.test(f.type) && f.type !== 'application/pdf') return 'Solo se pueden adjuntar fotos y PDF.'; if (f.type === 'application/pdf' && f.size > 10485760) return 'El archivo pasa de 10 MB.'; return ''; }
  function sube(id, f) { var n = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'ad' + Date.now()); return achica(f).then(function (g) { if (g.size > 10485760) throw Error('El archivo pasa de 10 MB.'); return envia(id, { accion: 'adjuntoPreparar', archivo: { nombre: g.name, mime: g.type, tamano: g.size }, intento: n }).then(function (r) { return fetch(r.subida, { method: 'PUT', headers: { 'x-upsert': 'true', 'content-type': g.type }, body: g }).then(function (u) { if (!u.ok) throw Error('No se pudo subir el archivo. Inténtalo otra vez.'); return envia(id, { accion: 'adjuntoListo', adjunto: r.adjunto }); }, function () { throw Error('No se pudo subir el archivo. Inténtalo otra vez.'); }); }); }); }

  /* ═══ lo que se pide dentro de la ficha ═══ */
  function dias(sel, k, sin) { var L = [D.H, mas(D.H, 1), mas(D.H, 2), mas(D.H, 6)], o = sel && L.indexOf(sel) < 0; return '<div class="ei-op" data-g="f">' + L.map(function (f) { return '<button type="button" data-k="' + k + '" data-v="' + f + '" aria-pressed="' + (sel === f) + '">' + may(fc(f)) + '</button>'; }).join('') + '<label class="ae-fe' + (o ? ' on' : '') + '">' + (o ? may(fc(sel)) : 'Otro día') + '<input type="date" data-c="' + k + '" min="' + D.H + '" value="' + (sel || '') + '" aria-label="Otro día"></label>' + (sin === undefined ? '' : '<button type="button" data-k="' + (k === 'nf' ? 'nsin' : 'xsin') + '" aria-pressed="' + !!sin + '">Sin fecha</button>') + '</div>'; }
  function gente(sel, sin, k, extra) { return '<div class="ei-op ae-ge">' + D.P.filter(function (p) { return sin.indexOf(p.id) < 0; }).map(function (p) { return '<button type="button" data-k="' + k + '" data-v="' + es(p.id) + '" aria-pressed="' + (Array.isArray(sel) ? sel.indexOf(p.id) >= 0 : sel === p.id) + '">' + av(p.id) + '<span>' + (p.id === YO() ? 'Yo' : es(p.n)) + '<small>' + ar(p.id) + '</small></span></button>'; }).join('') + (extra || '') + '</div>'; }
  function horas(v, k, vacia) { var h = vacia === false ? '' : '<option value="">Sin hora</option>', L = []; for (var m = 360; m <= 1200; m += 30) L.push(hm('00:00', m)); if (v && L.indexOf(v) < 0) L.push(v); L.sort().forEach(function (x) { h += '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + h12(x) + '</option>'; }); return '<label class="ei-ot"><select data-c="' + k + '" aria-label="Hora">' + (vacia === false && !v ? '<option value="">Elige la hora</option>' : '') + h + '</select></label>'; }
  function forma(a) {
    var t = { fpide: 'Qué día puedes', fotra: 'Qué fecha propones', fcambia: 'Para cuándo', fpasar: a.para ? 'A quién se la pasas' : 'A quién se la das', fdev: 'Por qué la devuelves', reabre: a.e === 'cerrada' ? 'Por qué la abres otra vez' : 'Qué le falta', otrah: 'Cuándo puedes' }[X.m], conDia = { fpide: 1, fotra: 1, fcambia: 1, otrah: 1 }[X.m];
    return '<div class="ei-pr ae-fo2"><p>' + t + '</p>' + (conDia ? dias(X.v, 'xf', X.m === 'fcambia' && !a.inv ? X.sin : undefined) + (X.sin ? '' : horas(X.h, 'xh', X.m === 'otrah' || X.m === 'fcambia' && !!a.inv ? false : true)) : X.m === 'fpasar' ? gente(X.v, [a.para, a.de === YO() ? '' : a.de], 'xp') : '') + (X.m === 'fcambia' || X.m === 'fotra' ? '' : '<textarea rows="2" data-c="xt" maxlength="500" aria-label="Comentario" placeholder="' + (X.m === 'fdev' ? 'Por ejemplo, falta un dato para poder hacerla' : X.m === 'reabre' ? 'Escribe qué falta' : 'Un comentario, si hace falta') + '">' + es(X.t) + '</textarea>') + '<div class="ae-re"><button type="button" class="ei-b p" data-k="xok" data-i="' + a.id + '"></button><button type="button" class="ei-b" data-k="xno" data-i="' + a.id + '">Dejarlo así</button></div></div>';
  }
  function listoX() {
    var b = q('[data-k=xok]'), a = act(F); if (!b || !a || GUA) return; var t = X.t.trim(), otra = X.v !== a.f || (X.h || '') !== a.h, d = X.v ? fc(X.v) + (X.h ? ', ' + h12(X.h) : '') : '';
    var r = { fpide: function () { return [X.v && otra, X.v ? 'Es la misma fecha' : 'Elige el día', 'Pedir ' + d]; }, fotra: function () { return [X.v && otra, X.v ? 'Es la misma fecha' : 'Elige el día', 'Proponer ' + d]; }, fcambia: function () { return X.sin ? [!!a.f, 'Ya está sin fecha', 'Dejarla sin fecha'] : [X.v && (!a.inv || X.h) && otra, !X.v ? 'Elige el día' : a.inv && !X.h ? 'Elige la hora' : 'Es la misma fecha', 'Pasarla a ' + d]; }, fpasar: function () { return [X.v, 'Elige a quién', X.v === YO() ? 'Hacerla yo' : 'Pasársela a ' + es(nm(X.v || ''))]; }, fdev: function () { return [t.length > 2, 'Escribe por qué', 'Devolver a ' + nm(a.de)]; }, reabre: function () { return [t.length > 2, a.e === 'cerrada' ? 'Escribe por qué' : 'Escribe qué falta', 'Volver a abrirla']; }, otrah: function () { return [X.v && X.h && otra, !X.v ? 'Elige el día' : X.h ? 'Es la misma hora' : 'Elige la hora', 'Pedir ' + d]; } }[X.m]();
    b.disabled = !r[0]; b.textContent = r[0] ? r[2] : r[1];
  }
  function hazX(a) {
    var m = X.m, v = X.v, h = X.h || '', t = X.t.trim(), id = a.id, W = {
      fpide: [{ accion: 'proponer', fecha: v, hora: h, texto: t }, 'Se lo pediste a ' + nm(a.de) + '. La fecha cambia cuando acepte.'], fotra: [{ accion: 'responderFecha', respuesta: 'otra', fecha: v, hora: h }, 'Le propusiste ' + (v ? fc(v) : '') + '. La fecha cambia cuando acepte.'],
      fcambia: [{ accion: 'cambiarFecha', fecha: X.sin ? '' : v, hora: X.sin ? '' : h }, X.sin ? 'Quedó sin fecha.' : a.inv ? 'Reunión para ' + (v ? fc(v) : '') + '. Los invitados contestan otra vez.' : 'Quedó para ' + (v ? fc(v) : '') + '.'], fpasar: [{ accion: 'pasar', para: v, texto: t }, v === YO() ? 'Ahora la tienes tú.' : 'Ahora la tiene ' + nm(v) + '.'],
      fdev: [{ accion: 'devolver', texto: t }, 'Se la devolviste a ' + nm(a.de) + '.'], reabre: [{ accion: 'reabrir', texto: t }, 'Está abierta otra vez.'], otrah: [{ accion: 'reunion', respuesta: 'otro_horario', convocatoria: a.conv, fecha: v, hora: h, nota: t }, may(nm(a.de)) + ' verá que puedes ' + (v !== a.f && v ? fc(v) + ' ' : '') + 'a las ' + (h ? h12(h) : '') + '.']
    }[m];
    guardando(q('[data-k=xok]')); sola(id, W[0], W[1]).then(function () { X = Object.assign(vacio(), { msg: X.msg, ad: X.ad }); ocupa(false); if (F === id) { if (act(id) && (tuya(act(id)) || jefe())) ficha(id, 1); else cierra(); } if (m === 'fcambia' && v && !X.sin) { S.dia = v; } pinta(); brilla(id); }, function (e) { noSe(e); listoX(); });
  }
  /* guarda esperando la respuesta (formularios): solo cambia la pantalla cuando ya quedó */
  function sola(id, d, texto) { return envia(id, d).then(function (r) { pone(r, id); if (texto) { var m = aviso(texto); if (r.deshacer) m.deshacer(function () { return deshaz(id); }); } avisaMenu(); recargaLuego(); return r; }); }
  function pide(id, m, v) { var a = act(id), t = X.msg, ad = X.ad; if (F !== a.id || !q('.a5-fo')) { ficha(a.id); t = ''; ad = null; } X = Object.assign(vacio(), { m: m, v: v || (m === 'fcambia' || m === 'otrah' ? (a.f && a.f >= D.H ? a.f : '') : ''), h: m === 'fpide' || m === 'fotra' ? '' : a.h || '', msg: t, ad: ad }); ficha(a.id, 1); var p = q('.ae-fo2'); if (p) { p.scrollIntoView({ block: 'nearest' }); entra(p.parentNode, '.ae-fo2'); } }

  /* ═══ hacer, contestar, decidir ═══ */
  function pulso(id) { qa('.ae-ck[data-i="' + id + '"]').forEach(function (e) { e.classList.add('ya'); }); }
  function lista(id) {
    var a = act(id); if (!a) return; if (fin(a)) return hago(a, function () { a.e = 'en_curso'; }, 'Está abierta otra vez.', { accion: 'reabrir', texto: '' }).catch(nada);
    var t = F === a.id ? X.msg.trim() : '', ad = F === a.id ? X.ad : null, dice = a.de === YO() ? 'Hecha.' : 'Hecha. ' + may(nm(a.de)) + ' ya lo puede ver.';
    if (ad || t) { guardando(q('.ae-hf [data-k=lista]')); (ad ? sube(a.id, ad) : Promise.resolve()).then(function () { X.ad = null; return sola(a.id, { accion: 'completar', nota: t }, dice); }).then(function () { cierra(); pinta(); pulso(a.id); }, function (e) { ocupa(false); if (F === a.id) ficha(F, 1); noSe(e); }); return; }
    if (F === a.id) cierra(); hago(a, function () { a.e = a.de === YO() ? 'cerrada' : 'hecha'; a.cu = D.H + ' ' + D.AHORA; }, dice, { accion: 'completar' }).catch(nada); pulso(a.id); sonido('cerrar');
  }
  function nada() { /* el motivo ya se dijo */ }
  function hz(a, f, t, d) { hago(a, f, t, d).catch(nada); }
  var HAZ = {
    voy: function (a) { hz(a, function () { var i = mi(a); i.r = 'si'; i.alt = ''; }, may(nm(a.de)) + ' ya sabe que vas.', { accion: 'reunion', respuesta: 'aceptada', convocatoria: a.conv }); }, novoy: function (a) { hz(a, function () { mi(a).r = 'no'; }, may(nm(a.de)) + ' ya sabe que no puedes.', { accion: 'reunion', respuesta: 'no_asiste', convocatoria: a.conv }); }, otrah: function (a) { pide(a.id, 'otrah'); },
    tomar: function (a) { hz(a, function () { a.para = YO(); a.e = 'recibida'; a.pub = false; }, 'Es tuya. ' + may(nm(a.de)) + ' ya lo puede ver.', { accion: 'tomar' }); }, empieza: function (a) { if (a.e === 'nueva') envia(a.id, { accion: 'estado', estado: 'recibida' }).catch(nada); hz(a, function () { a.e = 'en_curso'; }, 'En curso.', { accion: 'estado', estado: 'en_curso' }); },
    repide: function (a) { hz(a, function () { a.e = 'nueva'; }, 'Se la pediste otra vez a ' + nm(a.para) + '.', { accion: 'redelegar' }); }, cierra5: function (a) { hz(a, function () { a.e = 'cerrada'; }, 'Cerrada.', { accion: 'cerrar' }); }, reabre: function (a) { if (a.para === YO()) lista(a.id); else pide(a.id, 'reabre'); },
    fsi: function (a) { var p = a.prop; hz(a, function () { a.f = p.f; a.h = p.h || a.h; a.prop = null; }, 'Quedó para ' + fc(p.f) + '.', { accion: 'responderFecha', respuesta: 'aceptar' }); }, fno: function (a) { hz(a, function () { a.prop = null; }, a.f ? 'Se queda para ' + fc(a.f) + '.' : 'Se queda sin fecha.', { accion: 'responderFecha', respuesta: 'mantener' }); }, fotra: function (a) { pide(a.id, 'fotra'); },
    mueveh: function (a) { var o = falta(a), h = o.alt, f = o.altf || a.f; hz(a, function () { a.f = f; a.h = h; a.inv.forEach(function (i) { i.r = i.r === 'otra' && i.alt === h && (i.altf || f) === f ? 'si' : ''; i.alt = ''; }); }, 'Ahora es ' + (f !== D.H ? fc(f) + ' ' : '') + 'a las ' + h12(h) + '.' + (a.inv.length > 1 ? ' Los demás contestan otra vez.' : ''), { accion: 'cambiarFecha', fecha: f, hora: h }); },
    dejah: function (a) { hz(a, function () { a.inv.forEach(function (i) { if (i.r === 'otra') { i.r = ''; i.alt = ''; } else if (i.r === 'no') i.ok = true; }); }, 'La reunión sigue ' + (a.h ? 'a las ' + h12(a.h) : 'igual') + '.', { accion: 'mantenerHora' }); },
    anula: function (a) { var re = !!a.inv; cierra(); hz(a, function () { a.can = true; }, re ? 'Reunión cancelada. Los invitados la ven tachada.' : a.para && a.para !== YO() ? 'Cancelada. ' + may(nm(a.para)) + ' la ve tachada.' : 'Cancelada.', { accion: 'anular' }); },
    fpide: function (a) { pide(a.id, 'fpide'); }, fcambia: function (a) { pide(a.id, 'fcambia'); }, fpasar: function (a) { pide(a.id, 'fpasar'); }, fdev: function (a) { pide(a.id, 'fdev'); },
    xok: hazX, xno: function (a) { X = Object.assign(vacio(), { msg: X.msg, ad: X.ad }); ficha(a.id, 1); },
    envia: function (a) { var t = X.msg.trim(), ad = X.ad, id = a.id; guardando(q('.a5-fo [data-k=envia]'), 'Enviando'); (t ? sola(id, { accion: 'comentar', texto: t }) : Promise.resolve()).then(function () { X.msg = ''; if (ad) return sube(id, ad).then(function (r) { pone(r, id); X.ad = null; }); }).then(function () { ocupa(false); if (F !== id) return; ficha(id, 1); pinta(); var c = q('.ae-fi'); if (c) { c.scrollTop = c.scrollHeight; entra(c, '.ae-cv li:last-child'); } }, function (e) { ocupa(false); if (F === id) ficha(id, 1); noSe(e); }); }
  };

  /* ═══ crear ═══ */
  function nueva(f, re, x) { F = null; AC = Object.assign({ re: !!re, t: '', d: '', ref: '', para: '', pub: 0, inv: [], f: f || (re ? mas(D.H, dow(D.H) === 5 ? 3 : dow(D.H) === 6 ? 2 : 1) : ''), sin: 0, h: re ? '10:00' : '', dur: 60, mod: 'presencial', lug: '', tipo: 'tarea', prio: '', mas: 0, ad: null, n: (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'n' + Date.now()) }, x || {}); sonido('abrir'); pintaN(); if (!chico()) { var i = q('#ae-t'); if (i) i.focus(); } }
  function pintaN(ig) {
    var A = AC, otros = D.P.length - 1, h = seg('nre', A.re ? '1' : '', [['', 'Una actividad'], ['1', 'Una reunión']]) + '<label class="ei-ca2">' + (A.re ? 'De qué es la reunión' : 'Qué hay que hacer') + '<input id="ae-t" data-c="nt" maxlength="200" autocomplete="off" value="' + es(A.t) + '" placeholder="' + (A.re ? 'Por ejemplo, repasar las rutas de enero' : 'Por ejemplo, llamar al cliente por el horario') + '"></label>';
    h += '<h3>' + (A.re ? 'A quién invitas' : 'Quién lo hace') + (A.re && otros ? '<button type="button" class="ei-l" data-k="todos">' + (A.inv.length === otros ? 'Quitar a todos' : 'Todo el equipo') + '</button>' : '') + '</h3>' + (A.re ? gente(A.inv, [YO()], 'ninv') : gente(A.pub ? '' : A.para, [], 'npa', '<button type="button" data-k="npub" aria-pressed="' + !!A.pub + '">' + av('') + '<span>Quien pueda<small>Lo ve todo el equipo</small></span></button>'));
    h += '<h3>Cuándo</h3>' + dias(A.sin ? '' : A.f, 'nf', A.re ? undefined : A.sin) + (A.re || !A.f || A.sin ? '' : horas(A.h, 'nh'));
    if (A.re) h += '<div id="ae-ca">' + carriles() + '</div><h3>Dónde</h3>' + seg('nmod', A.mod, [['presencial', 'En persona'], ['virtual', 'Virtual']]) + '<label class="ei-ca2" style="margin-top:8px"><input data-c="nlug" maxlength="' + (A.mod === 'virtual' ? 1000 : 250) + '" value="' + es(A.lug) + '" aria-label="' + (A.mod === 'virtual' ? 'Enlace' : 'Lugar') + '" placeholder="' + (A.mod === 'virtual' ? 'Pega aquí el enlace' : 'Por ejemplo, sala de reuniones') + '"></label>';
    h += '<button type="button" class="ei-l ae-mas" data-k="nmas" aria-expanded="' + !!A.mas + '">' + (A.mas ? 'Menos detalles' : 'Más detalles') + '</button>' + (A.mas ? '<div class="ae-mm">' + (A.re ? '<label class="ei-ca2">Cuánto dura<span class="ei-ot" style="display:block"><select data-c="ndurs">' + [15, 30, 45, 60, 90, 120, 180, 240, 480].concat([15, 30, 45, 60, 90, 120, 180, 240, 480].indexOf(A.dur) < 0 ? [A.dur] : []).sort(function (a, b) { return a - b; }).map(function (m) { return '<option value="' + m + '"' + (m === A.dur ? ' selected' : '') + '>' + du(m) + '</option>'; }).join('') + '</select></span></label>' : seg('ntipo', A.tipo, [['tarea', 'Tarea'], ['llamada', 'Llamada'], ['visita', 'Visita'], ['documento', 'Documento']])) + '<div class="ei-op"><button type="button" data-k="nurg" data-v="urgente" aria-pressed="' + (A.prio === 'urgente') + '">Es urgente</button><button type="button" data-k="nurg" data-v="alta" aria-pressed="' + (A.prio === 'alta') + '">Prioridad alta</button></div><label class="ei-ca2">Explicación<textarea class="ei-in" rows="2" data-c="nd" maxlength="5000" placeholder="Lo que la persona deba saber">' + es(A.d) + '</textarea></label><label class="ei-ca2">Cliente o lugar<input data-c="nref" maxlength="200" autocomplete="off" value="' + es(A.ref) + '" placeholder="Opcional"></label><label class="ei-l ae-adj">' + ic('clip') + (A.ad ? es(A.ad.name) : 'Adjuntar foto o PDF') + '<input type="file" data-c="nfile" accept="image/*,application/pdf" hidden></label></div>' : '');
    hoja(cab(A.re ? 'Reunión nueva' : 'Actividad nueva', A.nota || '') + '<div class="ei-hc">' + h + '</div><div class="ei-hf"><button type="button" class="ei-b p w" data-k="hazn"></button></div>', 'ae-n', ig); listoN(); if (A.re) ocupados();
  }
  function listoN() {
    var A = AC, b = q('[data-k=hazn]'); if (!A || !b || GUA) return; var mal = A.re && A.mod === 'virtual' && A.lug.trim() && !/^https:\/\/\S+\.\S+/i.test(A.lug.trim());
    var f = !A.t.trim() ? 'Escribe ' + (A.re ? 'de qué es' : 'qué hay que hacer') : A.re && !A.inv.length ? 'Elige a quién invitas' : !A.re && !A.para && !A.pub ? 'Elige quién lo hace' : !A.f && !A.sin ? 'Elige cuándo' : mal ? 'El enlace debe empezar con https' : '';
    b.disabled = !!f; b.textContent = f || (A.re ? 'Invitar a ' + (A.inv.length === 1 ? nm(A.inv[0]) : A.inv.length + ' personas') + ' para ' + fc(A.f) : (A.pub ? 'Que la haga quien pueda' + (A.sin ? '' : ',') : A.para === YO() ? 'Anotarla' : 'Pedírsela a ' + nm(A.para)) + (A.sin ? '' : ' para ' + fc(A.f)));
  }
  /* la reunión se desliza sobre lo que cada quien ya tiene a esa hora; el servidor solo dice la hora, nunca de qué */
  var H0 = 420, H1 = 1080, pc = function (m) { return (m - H0) / (H1 - H0) * 100; };
  function sabe(n) { return OC[AC.f] && OC[AC.f][n]; }
  function ocupados() { var A = AC, f = A.f, L = [YO()].concat(A.inv).filter(function (n) { return !sabe(n) || sabe(n) === 1; }); if (!f || !L.length) return; OC[f] = OC[f] || {}; var pedir = L.filter(function (n) { return !OC[f][n]; }); if (!pedir.length) return; pedir.forEach(function (n) { OC[f][n] = 1; }); llama({ accion: 'ocupado', fecha: f, personas: pedir }).then(function (r) { pedir.forEach(function (n) { OC[f][n] = r.ocupado[n] || []; }); if (AC && AC.f === f) carr(); }, function () { pedir.forEach(function (n) { delete OC[f][n]; }); if (AC && AC.f === f) { var d = q('.ae-ds'); if (d) d.innerHTML = '<span class="ei-gris">No se pudo ver quién está libre.</span>'; } }); }
  function ocupado(n) { var o = sabe(n); return Array.isArray(o) ? o : []; } function esperando() { return [YO()].concat(AC.inv).some(function (n) { return !Array.isArray(sabe(n)); }); }
  function choca(m) { return [YO()].concat(AC.inv).filter(function (n) { return ocupado(n).some(function (o) { return m < o[1] && m + AC.dur > o[0]; }); }); }
  function quienes(c) { if (c.length > 1 && c.length === AC.inv.length + 1) return 'Todos tienen'; if (c.length === 1) return c[0] === YO() ? 'Tú tienes' : es(nm(c[0])) + ' tiene'; var L = c.map(function (n) { return n === YO() ? 'Tú' : es(nm(n)); }), u = L.pop(); return L.join(', ') + ' y ' + u + ' tienen'; }
  function rango() { var a = h12(AC.h), b = h12(hm(AC.h, AC.dur)); return (a.slice(-5) === b.slice(-5) ? a.slice(0, -6) : a) + ' a ' + b; }
  function dicho() { if (!AC.inv.length) return '<span>Elige a quién invitas para ver si está libre.</span>'; if (esperando()) return '<span class="ei-gris">Viendo quién está libre</span>'; var c = choca(mm(AC.h)); return c.length ? '<span class="avi">' + quienes(c) + ' algo a esa hora.</span> <button type="button" class="ei-l" data-k="nlib">Primera hora libre</button>' : '<span>' + (AC.inv.length === 1 ? 'Los dos están libres' : 'Todos están libres') + ' a esa hora.</span>'; }
  function carriles() {
    var A = AC, G = [YO()].concat(A.inv), x = mm(A.h); if (!A.f) return '';
    return '<h3>A qué hora</h3><div class="ae-hr"><b>' + rango() + '</b>' + seg('ndur', String(A.dur), [['30', '30 min'], ['60', '1 hora'], ['120', '2 horas']]) + '</div><div class="ae-cr"><div class="ae-cn">' + G.map(function (n) { return '<span>' + (n === YO() ? 'Tú' : es(nm(n))) + '</span>'; }).join('') + '</div><div class="ae-cl' + (esperando() ? ' esp' : '') + '" data-lane>' + G.map(function (n) { return '<div>' + ocupado(n).map(function (o) { var a = Math.max(H0, o[0]), z = Math.min(H1, o[1]); return z > a ? '<i style="left:' + pc(a) + '%;width:' + (pc(z) - pc(a)) + '%"></i>' : ''; }).join('') + '</div>'; }).join('') + '<button type="button" class="ae-bl' + (choca(x).length ? ' no' : '') + '" style="left:' + pc(x) + '%;width:' + (pc(x + A.dur) - pc(x)) + '%" aria-label="Hora de la reunión, ' + h12(A.h) + '. Muévela con las flechas"></button></div></div><div class="ae-cj"><span>7 a. m.</span><span>9</span><span>11</span><span>1 p. m.</span><span>3</span><span>5</span></div><p class="ae-ds" aria-live="polite">' + dicho() + '</p>';
  }
  function ponHora(m) { m = Math.max(H0, Math.min(H1 - Math.min(AC.dur, H1 - H0), Math.round(m / 30) * 30)); if (hm('00:00', m) === AC.h) return; AC.h = hm('00:00', m); var b = q('.ae-bl'); b.style.left = pc(m) + '%'; b.classList.toggle('no', !!choca(m).length); b.setAttribute('aria-label', 'Hora de la reunión, ' + h12(AC.h) + '. Muévela con las flechas'); q('.ae-hr b').textContent = rango(); q('.ae-ds').innerHTML = dicho(); }
  function carr() { var c = q('#ae-ca'); if (c) { c.innerHTML = carriles(); segs(c); } }
  function crea() {
    var A = AC, d = { para: A.re || A.pub ? '' : A.para, publica: !A.re && !!A.pub, t: A.t.trim(), d: A.d.trim(), ref: A.ref.trim(), f: A.sin ? '' : A.f, h: A.sin || !A.f ? '' : A.h, prio: A.prio || 'normal', tipo: A.re ? 'reunion' : A.tipo }, ad = A.ad;
    if (A.re) d.reunion = { modalidad: A.mod, duracion: A.dur, lugar: A.mod === 'virtual' ? '' : A.lug.trim(), enlace: A.mod === 'virtual' ? A.lug.trim() : '', invitados: A.inv };
    guardando(q('[data-k=hazn]')); llama({ accion: 'crear', intento: A.n, datos: d }).then(function (r) {
      ocupa(false); var x = Object.assign({ id: r.id, de: YO(), e: 'nueva', cm: [], v: r.version || 1, adjuntos: [], dur: A.re ? A.dur : 30, creada: D.H + ' ' + D.AHORA }, d); if (A.re) x.reunion = { modalidad: A.mod, lugar: d.reunion.lugar, enlace: d.reunion.enlace, convocatoria: 1, invitados: A.inv.map(function (i) { return { id: i, respuesta: 'pendiente' }; }) };
      if (!CRUDO[r.id]) pone({ actividad: x }, r.id); if (vistas) vistas[r.id] = '0|nueva|'; OC = {}; cierra(); if (d.f) S.dia = d.f; if (S.v === 'cal' && S.alc === 'eq') { S.quien = ''; S.area = ''; } pinta(); brilla(r.id);
      var m = aviso(A.re ? 'Invitación enviada para ' + fc(d.f) + '.' : A.pub ? 'La ve todo el equipo.' : A.para === YO() ? 'Anotada.' : may(nm(A.para)) + ' ya la puede ver.'); if (r.deshacer && !ad) m.deshacer(function () { return deshaz(r.id); }); avisaMenu();
      if (ad) sube(r.id, ad).then(function (z) { pone(z, r.id); pinta(); }, function (e) { aviso('Quedó guardada, pero sin el archivo. ' + e.message, 1); }); recargaLuego();
    }, function (e) { noSe(e); listoN(); });
  }
  /* ── buscar ── */
  function busca() { hoja(cab('Buscar en la agenda') + '<div class="ei-hc"><label class="ae-bq">' + ic('buscar') + '<input data-c="bq" autocomplete="off" placeholder="Actividad, cliente o persona" aria-label="Actividad, cliente o persona"></label><div class="ae-br"><p class="ei-nt">Escribe al menos dos letras.</p></div></div>', 'ae-n'); q('[data-c=bq]').focus(); }
  function sinT(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function hallar(v) { var t = sinT(v).trim(), c = q('.ae-br'), L; if (!c) return; if (t.length < 2) { c.innerHTML = '<p class="ei-nt">Escribe al menos dos letras.</p>'; return; } L = D.A.filter(function (a) { return sinT([a.t, a.ref, a.d, np(a.de), a.para ? np(a.para) : ''].join(' ')).indexOf(t) >= 0; }).sort(function (a, b) { return fin(a) - fin(b) || (b.f || '').localeCompare(a.f || ''); }).slice(0, 40); c.innerHTML = L.length ? L.map(function (a) { var e = estado(a); return '<div class="ae-to"><button type="button" class="ei-fs" data-k="abre" data-i="' + a.id + '" aria-label="' + es(a.t) + '"></button>' + av(a.inv ? '' : a.para) + '<span><b>' + es(a.t) + '</b><small><u>' + (a.f ? may(fc(a.f)) : 'Sin fecha') + '</u><u>' + es(a.inv ? 'Reunión' : a.para ? np(a.para) : 'Quien pueda') + '</u>' + (e[0] ? '<u class="' + e[1] + '">' + e[0] + '</u>' : '') + '</small></span></div>'; }).join('') : '<p class="ei-nt">No hay nada con «' + es(v.trim()) + '».</p>'; }

  /* ═══ toques ═══ */
  document.addEventListener('click', function (ev) {
    if (arr === 1) { arr = 0; ev.preventDefault(); ev.stopPropagation(); return; }
    var f = ev.target.closest('.a5-fo'); if (f && ev.target === f) { if (!GUA) cierra(); return; }
    var b = ev.target.closest('.a5 [data-k]'); if (!b || b.disabled) return; var k = b.dataset.k, v = b.dataset.v, a = b.dataset.i && act(b.dataset.i); if (k === 'bz') return; if (GUA && k !== 'foto') return;
    if (k === 'otravez') { falla = ''; pinta(); recarga(); return; } if (!B) return;
    if (a && HAZ[k]) return HAZ[k](a); if (k === 'lista') return lista(b.dataset.i); if (k === 'abre') return ficha(b.dataset.i); if (k === 'cierra') return cierra();
    if (k === 'v') { if (v === 'buz') { if (S.op.buzon) S.op.buzon(); return; } if (v !== S.v) { S.v = v; pinta('v'); } }
    else if (k === 'per') { if (v !== S.per) { S.per = v; pinta('v'); } } else if (k === 'alc') { if (v !== S.alc) { S.alc = v; S.quien = S.area = ''; pinta('v'); } }
    else if (k === 'mov') { if (S.per === 'sem') { S.dia = mas(lun(S.dia), 7 * +v); if (lun(S.dia) === lun(D.H)) S.dia = D.H; } else { var m = new Date(S.dia.slice(0, 7) + '-15T12:00:00Z'); m.setUTCMonth(m.getUTCMonth() + +v); S.dia = m.toISOString().slice(0, 7) + '-01'; if (S.dia.slice(0, 7) === D.H.slice(0, 7)) S.dia = D.H; } pinta(+v); }
    else if (k === 'hoy') { var d = S.dia > D.H ? -1 : 1; S.dia = D.H; pinta(d); } else if (k === 'dia') { if (b.dataset.f !== S.dia) { var z = b.dataset.f > S.dia ? 1 : -1; S.dia = b.dataset.f; pinta(z); } }
    else if (k === 'verdia') hoja(cab(may(fl(b.dataset.f))) + '<div class="ei-hc ae-vd">' + unDia(b.dataset.f) + '</div>', 'ch');
    else if (k === 'nueva') { if (q('.a5-fo')) cierra(); nueva(b.dataset.f && b.dataset.f >= D.H ? b.dataset.f : ''); } else if (k === 'reun') nueva('', 1); else if (k === 'buscar') busca();
    else if (k === 'son') { S.son = !S.son; try { localStorage.setItem('eco_agenda_sonido', S.son ? '1' : '0'); } catch (e) { /* sin memoria */ } pinta(); aviso(S.son ? 'Sonido activado para lo nuevo.' : 'Sin sonido. Lo nuevo se ve igual aquí.'); sonido('mensaje'); } else if (k === 'cer') { S.cer = !S.cer; pinta(); } else if (k === 'hec') { S.hec = !S.hec; pinta(); } else if (k === 'quien') { S.quien = S.quien === v ? '' : v; pinta(); }
    else if (k === 'foto') b.classList.toggle('g'); else if (k === 'verad') { var w = window.open('', '_blank'); if (w) w.opener = null; enlace(act(F), b.dataset.ad).then(function (u) { if (w) w.location.replace(u); else location.assign(u); }, function (e) { if (w) w.close(); aviso(e.message, 1); }); } else if (k === 'quitaad') { X.ad = null; ficha(F, 1); }
    else if (k === 'xf' || k === 'xp') { X.v = X.v === v && k === 'xp' ? '' : v; X.sin = 0; ficha(F, 1); } else if (k === 'xsin') { X.sin = X.sin ? 0 : 1; if (X.sin) X.v = X.h = ''; ficha(F, 1); }
    else if (AC) {
      if (k === 'nre') { AC.re = !!v; if (AC.re) { AC.h = AC.h && mm(AC.h) >= H0 && mm(AC.h) < H1 ? AC.h : '10:00'; AC.sin = 0; AC.f = AC.f || mas(D.H, 1); if (AC.para && AC.para !== YO()) AC.inv = [AC.para]; } pintaN(1); } else if (k === 'npa') { AC.para = v; AC.pub = 0; pintaN(1); } else if (k === 'npub') { AC.pub = 1; AC.para = ''; pintaN(1); }
      else if (k === 'ninv') { var j = AC.inv.indexOf(v); if (j < 0) AC.inv.push(v); else AC.inv.splice(j, 1); pintaN(1); } else if (k === 'todos') { AC.inv = AC.inv.length === D.P.length - 1 ? [] : D.P.map(function (p) { return p.id; }).filter(function (n) { return n !== YO(); }); pintaN(1); }
      else if (k === 'nf') { AC.f = v; AC.sin = 0; pintaN(1); } else if (k === 'nsin') { AC.sin = 1; AC.f = ''; AC.h = ''; pintaN(1); } else if (k === 'ndur') { AC.dur = +v; if (mm(AC.h) + AC.dur > H1) AC.h = hm('00:00', H1 - AC.dur); carr(); } else if (k === 'nmod') { AC.mod = v; AC.lug = ''; pintaN(1); } else if (k === 'nmas') { AC.mas = !AC.mas; pintaN(1); if (AC.mas) { var c = q('.a5-h .ei-hc'); entra(c, '.ae-mm>*'); c.scrollTo({ top: 9999, behavior: quieto() ? 'auto' : 'smooth' }); } }
      else if (k === 'ntipo') { AC.tipo = v; pintaN(1); } else if (k === 'nurg') { AC.prio = AC.prio === v ? '' : v; pintaN(1); } else if (k === 'nlib') { for (var t = H0; t <= H1 - AC.dur; t += 30) if (!choca(t).length && !(AC.f === D.H && t < mm(D.AHORA))) { ponHora(t); return; } aviso('Ese día no hay una hora libre para todos.'); } else if (k === 'hazn') crea();
    }
  });
  document.addEventListener('input', function (ev) { var k = ev.target.dataset && ev.target.dataset.c; if (!k || !ev.target.closest('.a5')) return; var v = ev.target.value;
    if (k === 'msg') { X.msg = v; q('[data-k=envia]').disabled = !v.trim() && !X.ad; var b = q('.ae-hf [data-k=lista]'); if (b) b.textContent = v.trim() || X.ad ? 'Enviar y marcar hecha' : 'Marcar hecha'; ev.target.style.height = 'auto'; ev.target.style.height = Math.min(120, ev.target.scrollHeight + 2) + 'px'; } else if (k === 'xt') { X.t = v; listoX(); } else if (k === 'xh') { X.h = v; listoX(); } else if (k === 'bq') hallar(v);
    else if (AC && { nt: 1, nd: 1, nref: 1, nlug: 1, nh: 1 }[k]) { AC[{ nt: 't', nd: 'd', nref: 'ref', nlug: 'lug', nh: 'h' }[k]] = v; listoN(); } });
  document.addEventListener('change', function (ev) { var k = ev.target.dataset && ev.target.dataset.c, v = ev.target.value; if (!k || !ev.target.closest('.a5')) return;
    if (k === 'area') { S.area = v; S.quien = ''; pinta(); } else if (k === 'xf' && v) { X.v = v; X.sin = 0; ficha(F, 1); } else if (k === 'nf' && v) { AC.f = v; AC.sin = 0; pintaN(1); } else if (k === 'ndurs') { AC.dur = +v; if (mm(AC.h) + AC.dur > H1) AC.h = hm('00:00', Math.max(H0, H1 - AC.dur)); carr(); }
    else if (k === 'file' || k === 'nfile') { var f = ev.target.files[0], no; if (!f) return; no = sirve(f); if (no) { ev.target.value = ''; aviso(no, 1); return; } if (k === 'file') { X.ad = f; ficha(F, 1); } else { AC.ad = f; pintaN(1); } } });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && q('.a5-fo:not(.sale)')) { if (!GUA) { ev.stopPropagation(); if (X.m && F) HAZ.xno(act(F)); else cierra(); } return; } if (ev.key === 'Enter' && ev.target.id === 'ae-t') { var b = q('[data-k=hazn]'); if (!b.disabled) b.click(); }
    if (ev.target.classList && ev.target.classList.contains('ae-bl') && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); ponHora(mm(AC.h) + (ev.key === 'ArrowLeft' ? -30 : 30)); }
    if (ev.key === 'Tab') { var v = q('.a5-fo:not(.sale) .a5-h'); if (!v) return; var L = qa('a[href],button:not(:disabled),input:not([hidden]),select,textarea', v), p = L[0], u = L[L.length - 1]; if (ev.shiftKey && (document.activeElement === p || document.activeElement === v)) { ev.preventDefault(); u.focus(); } else if (!ev.shiftKey && document.activeElement === u) { ev.preventDefault(); p.focus(); } }
  }, true);
  /* deslizar la hora de la reunión, y arrastrar una actividad a otro día */
  document.addEventListener('pointerdown', function (ev) {
    var l = ev.target.closest && ev.target.closest('.a5 [data-lane]'); if (l && AC) { if (GUA) return; var r = l.getBoundingClientRect(), b = q('.ae-bl'), d = ev.target === b ? ev.clientX - b.getBoundingClientRect().left : b.offsetWidth / 2, mv = function (e) { ponHora(H0 + (e.clientX - d - r.left) / r.width * (H1 - H0)); }; ev.preventDefault(); b.classList.add('ag'); mv(ev); b.focus({ preventScroll: true }); var up = function () { b.classList.remove('ag'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return; }
    var e = ev.target.closest && ev.target.closest('.ae-sem [data-mv]'); if (!e || ev.button || ev.pointerType === 'touch' || ev.target.closest('.ae-ck')) return;
    var a = act(e.dataset.i), x = ev.clientX, y = ev.clientY, g = null, ds = null, c = e.getBoundingClientRect();
    function mueve(m) { if (!g) { if (Math.abs(m.clientX - x) + Math.abs(m.clientY - y) < 7) return; arr = 2; g = e.cloneNode(true); g.className += ' va'; g.style.width = c.width + 'px'; g.removeAttribute('data-fl'); var k = document.createElement('div'); k.className = 'a5 ae-gh'; k.append(g); document.body.append(k); e.classList.add('sale'); document.body.classList.add('ae-arr'); }
      g.parentNode.style.transform = 'translate(' + (c.left + m.clientX - x) + 'px,' + (c.top + m.clientY - y) + 'px)'; var o = document.elementFromPoint(m.clientX, m.clientY), n = o && o.closest('.ae-sem [data-dia]'); if (n && n.dataset.dia < D.H) n = null; if (n !== ds) { if (ds) ds.classList.remove('ca'); ds = n; if (ds) ds.classList.add('ca'); } }
    function suelta(m) { removeEventListener('pointermove', mueve); removeEventListener('pointerup', suelta); removeEventListener('pointercancel', suelta); if (!g) return; arr = 1; setTimeout(function () { arr = 0; }, 60); document.body.classList.remove('ae-arr'); var f = ds && ds.dataset.dia; if (ds) ds.classList.remove('ca'); g.parentNode.remove(); e.classList.remove('sale'); if (m.type === 'pointercancel' || !f || f === a.f || !act(a.id)) return; a = act(a.id);
      if (a.inv) setTimeout(function () { pide(a.id, 'fcambia', f); }, 70); else if (a.de === YO()) hz(a, function () { a.f = f; a.prop = null; }, 'Quedó para ' + fc(f) + '.', { accion: 'cambiarFecha', fecha: f, hora: a.h }); else hz(a, function () { a.prop = { f: f, h: a.h, de: YO(), x: '' }; }, 'Le pediste ' + fc(f) + ' a ' + nm(a.de) + '. Cambia cuando acepte.', { accion: 'proponer', fecha: f, hora: a.h, texto: '' }); }
    addEventListener('pointermove', mueve); addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  });
  document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.a5')) e.preventDefault(); });
  var tm, ro; function cabe() { clearTimeout(tm); tm = setTimeout(function () { if (!S.raiz) return; var a = chico(); if (mide() !== a) { pinta(); if (F && q('.a5-fo')) reabre(); } else { segs(S.raiz); segs(q('.a5-fo')); tope(); } }, 120); } addEventListener('resize', cabe);

  /* ═══ para las demás pantallas ═══ */
  function limpia() { turno++; clearTimeout(reloj); clearTimeout(rl); pidiendo = null; B = null; D = { A: [], P: [], YO: '', H: '', AHORA: '' }; CRUDO = {}; CU = {}; OC = {}; URL_ = {}; vistas = null; firma = falla = ''; llave = ''; F = AC = null; X = vacio(); GUA = false; qa('.a5-fo,.a5-tt,.ae-gh').forEach(function (e) { e.remove(); }); S.v = 'cal'; S.alc = 'mio'; S.quien = S.area = S.dia = ''; S.mio = {}; if (S.raiz) S.raiz.innerHTML = ''; }
  addEventListener('storage', function (e) { if (e.key === 'ecovsa_pin') limpia(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.raiz && B) programa(400); });
  var destino = '';
  function llegar() {
    var d = destino; destino = ''; if (!d || !B) return; if (d === '#cal') return; if (d === '#pedi') { if (S.v !== 'ped') { S.v = 'ped'; pinta('v'); } return; }
    if (d === '#nuevo') { var x = null, p; try { p = JSON.parse(sessionStorage.getItem('eco_ag_nueva') || 'null'); sessionStorage.removeItem('eco_ag_nueva'); if (p && Date.now() - p.h < 120000) x = { t: p.t || '', para: D.P.some(function (z) { return z.id === p.para; }) ? p.para : '' }; } catch (e) { /* sin memoria */ } nueva('', 0, x || {}); return; }
    var id = d.replace(/^#(?:me|yo|todos)-/, ''); if (act(id)) { ficha(id); return; } recarga(); var n = 0, t = setInterval(function () { if (act(id)) { clearInterval(t); ficha(id); } else if (++n > 24) { clearInterval(t); aviso('Esa actividad ya no está en tu agenda.', 1); } }, 250);
  }
  window.EcovsaAgendaEquipo = {
    /* pone la pantalla dentro de «donde»; op: buzon() abre el Buzón, contarBuzon(), enlace [texto, url], alContar(n) */
    monta: function (donde, op) {
      var s = sesion(); if (!s) return false; if (llave && llave !== s) limpia(); llave = s; S.op = op || {}; if (S.raiz && donde.contains(S.raiz)) { segs(S.raiz); return true; }
      if (ro) ro.disconnect(); S.raiz = document.createElement('div'); S.raiz.className = 'a5 ae-host'; donde.replaceChildren(S.raiz); mide(); if (window.ResizeObserver) { ro = new ResizeObserver(cabe); ro.observe(donde); } if (B) { S.v = S.v || 'cal'; pinta('e'); } else pinta(); recarga(); programa(); if (B) setTimeout(llegar, 0); return true;
    },
    abrir: function (d) { destino = d || '#cal'; if (destino === '#cal' && S.v !== 'cal' && S.raiz && B) { S.v = 'cal'; pinta('v'); } if (S.raiz && S.raiz.isConnected && B) { llegar(); recarga(); } },
    quita: function () { clearTimeout(reloj); cierra(); if (ro) ro.disconnect(); if (S.raiz) S.raiz.remove(); S.raiz = null; S.v = 'cal'; document.documentElement.classList.remove('a5-ch'); },
    limpia: limpia, montada: function () { return !!S.raiz && S.raiz.isConnected; },
    /* las actividades que piden algo de esta persona, con la base de la barra: sirve para el número del menú */
    pendientes: function (b) { if (!b || !b.usuario) return []; var g = [B, D, S.alc], h; ahora(); h = D.AHORA; D = { A: [], P: [], YO: b.usuario.id, H: b.hoy, AHORA: h }; B = b; try { return porAtender(b.actividades.map(modelo)).map(function (a) { return a.id; }); } finally { B = g[0]; D = g[1]; } },
    estado: S
  };
})();
