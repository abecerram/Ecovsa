/* Inspección mensual (F-LOG-08) llenada con los reportes del conductor. Cada punto dice de qué reporte sale; lo que nadie ha visto
   queda por confirmar; lo que marca una persona se guarda al tocarlo. Las del mes se revisan, se firman juntas dibujando la firma
   (firma-dibujada.js) y salen por correo. Sale de la pestaña de 3.59 y usa su mismo estado (INM). */
(function () {
  'use strict';
  if (!window.INM || typeof flPintar_ !== 'function') return;
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], PAL = { b: ['ok', 'Bien'], m: ['bad', 'Mal'], x: ['', 'N/A'], p: ['warn', 'Sin revisar'] };
  var abiertos = {}, $ = function (x) { return document.getElementById(x); };
  /* Lo tocado vive en SU hoja (camión y mes), no en la pantalla: si la persona sale mientras se guarda, ni se pierde ni cae en otra.
     e: por enviar · va: lo que viaja · reloj: espera antes de guardar · ocupa: la persona espera · falla/aviso: lo que se le dice · luego: quien espera el guardado */
  var HOJAS = {}, vista = 0;
  function hojaDe(p, m) { var k = p + '|' + m; return HOJAS[k] || (HOJAS[k] = { p: p, m: m, e: { puntos: {} }, va: null, reloj: 0, ocupa: '', falla: '', aviso: '', luego: [], gen: 0, vio: '' }); }
  function act() { return INM.sel ? hojaDe(INM.sel, INM.hm) : null; }
  function visible() { var s = $('pantalla-flota'); return FL_TAB === 'inm' && !!s && s.offsetWidth > 0; }
  /* cada cambio de pantalla la numera: una respuesta que llega tarde sabe si la persona sigue donde la pidió */
  function marca() { var n = vista; return function () { return n === vista && visible(); }; }
  function mesL(m) { return MES[Number(m.slice(5, 7)) - 1]; }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function dia(f) { return f ? Number(f.slice(8, 10)) + ' de ' + mesL(f) : ''; }
  function corta(f) { return f ? f.slice(8, 10) + '/' + f.slice(5, 7) : ''; }
  function fch(f) { return f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : ''; }
  function hora(h) { var x = String(h || '').split(':'), n = Number(x[0]); return x.length > 1 ? (n % 12 || 12) + ':' + x[1] + (n < 12 ? ' a. m.' : ' p. m.') : ''; }
  function nn(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function mil(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function pila(c) { return String(c || '').split(' ')[0]; }
  function bot(t, f, c, x) { return '<button type="button" class="ir-b ' + (c || '') + '" onclick="' + f + '"' + (x || '') + '>' + t + '</button>'; }
  var ATRAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>', LAPIZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function llama(accion, d, bien, mal, mudo) {
    google.script.run.withSuccessHandler(function (r) {
      if (!r || !r.ok) { if (!mudo) toast((r && r.error) || 'No se pudo'); if (mal) mal(r || {}); return; }
      try { bien(r); } catch (e) { console.error('inspección mensual', e); INM.vuelo = ''; if (!INM.lista) INM.err = 'Algo no abrió bien.'; Object.keys(HOJAS).forEach(function (k) { if (HOJAS[k].ocupa) { HOJAS[k].ocupa = ''; HOJAS[k].falla = 'Algo no abrió bien. Toca otra vez.'; } }); try { repinta(); } catch (e2) { console.error(e2); } }
    }).withFailureHandler(function () { if (!mudo) toast('Sin señal. Inténtalo otra vez.'); if (mal) mal({ red: true }); }).api_inspeccionMensual(PIN, accion, d);
  }
  /* el dibujo técnico del vehículo; mientras llegan las líneas se dice, y si no llegan sale el de siempre */
  function dibujo(I, z) { var m = CAMION.modelo(I); if (m && !CAMION.listo()) { CAMION.lineas(function () { repinta(); }); if (!CAMION.listo()) return '<p>Abriendo el dibujo…</p>'; } return CAMION.costados(z, m, 1) + CAMION.resto(z, m, 1); }
  function pinta() { var m = document.querySelector('main'), y = m ? m.scrollTop : 0, w = window.pageYOffset; flPintar_(); if (m) m.scrollTop = y; window.scrollTo(0, w); }
  /* lo que llega solo no repinta debajo del dedo ni mientras se escribe: espera a que termine */
  var dedo = 0, debe = 0;
  function escribiendo() { var a = document.activeElement; return !!(a && a.closest && a.closest('.ir') && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox'); }
  function repinta() { if (!visible()) return; if (dedo || escribiendo()) { debe = 1; if (!dedo && INM.sel && INM.ins) pie(); return; } debe = 0; pinta(); }
  /* mientras se escribe solo cambia el pie: ahí está el botón y lo que pasó con el guardado */
  function pie() { var t = document.createElement('div'), a = document.querySelector('.ir .ir-fi'), b; t.innerHTML = revision(1); b = t.querySelector('.ir-fi'); if (a && b) a.replaceWith(b); }
  /* quien repinte la Flota desde afuera espera igual: no se cierra el teclado ni se mueve el botón bajo el dedo */
  window.inmRepinta_ = function (f) { if (dedo || escribiendo()) { debe = 1; return; } f(); };
  function suelta() { setTimeout(function () { dedo = 0; if (debe) repinta(); }, 90); }
  document.addEventListener('pointerdown', function () { dedo = 1; }, true); ['pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, suelta, true); });
  document.addEventListener('click', function () { setTimeout(function () { if (nvD && !$('ir-si')) sueltaD(); }, 0); });
  document.addEventListener('focusout', function () { if (debe) setTimeout(function () { if (debe) repinta(); }, 120); });
  function arriba() { var m = document.querySelector('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); }

  /* ── la lista del mes ── */
  function carga() {
    var m = INM.mes || ''; if (INM.vuelo === (m || 'hoy')) return; INM.vuelo = m || 'hoy'; INM.err = '';
    var n = ++pedidas; llama('lista', { mes: m }, function (r) { if (n !== pedidas) return; INM.vuelo = ''; if (INM.mes && INM.mes !== r.mes) return repinta(); llego(r); tras(); repinta(); }, function (r) { if (n !== pedidas) return; INM.vuelo = ''; INM.err = r.error || 'No se pudo consultar la inspección mensual. Revisa la señal.'; repinta(); }, 1);
  }
  var pedidas = 0;
  /* la lista que había ya no vale: se pide de nuevo y la que venía en camino se ignora */
  function sinLista() { INM.lista = null; INM.vuelo = ''; pedidas++; }
  function llego(r) { INM.lista = r; INM.mes = r.mes; INM.yo = r.yo; INM.cola = porHacer(r).map(function (v) { return v.placa; }); }
  /* al firmar todas, lo que sigue es enviarlas */
  function tras() { var m = INM.tras; INM.tras = ''; if (m && m === INM.mes && visible() && !INM.sel && !INM.correo && !INM.cola.length && paraCorreo(INM.lista).length) IR.correo(); }
  function deReportes(r, mes) {
    if (!r.revisiones) return 'Sin reportes en ' + mesL(mes) + (r.previo ? '. El último es del ' + dia(r.previo) : '') + '.';
    return nn(r.revisiones, 'reporte', 'reportes') + (r.desde && r.desde !== r.hasta ? ', del ' + Number(r.desde.slice(8)) + ' al ' + dia(r.hasta) : ', el último del ' + dia(r.hasta)) + '.';
  }
  var OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  function porHacer(L) { return L.vehiculos.filter(function (v) { return v.tipo !== 'falta' && v.estado !== 'firmada' && !v.revisada; }); }
  function paraFirma(L) { return L.vehiculos.filter(function (v) { return v.revisada && v.revisada.por === L.yo; }); }
  function paraCorreo(L) { return L.vehiculos.filter(function (v) { return v.estado === 'firmada' && v.coordinador && !v.cambio.length; }); }
  function lista() {
    if (INM.err && !INM.lista) return '<div class="ir"><div class="ir-c"><p>' + esc(INM.err) + '</p><div class="ir-bo">' + bot('Reintentar', "INM.err='';flPintar_()") + '</div></div></div>';
    if (!INM.lista) { carga(); return '<div class="ir"><div class="ir-c"><p>Consultando la inspección mensual…</p></div></div>'; }
    var L = INM.lista, V = L.vehiculos, ha = V.filter(function (v) { return v.tipo !== 'falta'; }), pr = porHacer(L), fm = paraFirma(L), co = paraCorreo(L), fr = ha.filter(function (v) { return v.estado === 'firmada'; }).length, en = ha.filter(function (v) { return v.envio; }).length, rv = ha.length - pr.length, sinE = co.filter(function (v) { return !v.envio; }), camb = ha.some(function (v) { return v.estado === 'firmada' && v.cambio.length; });
    var paso = pr.length || camb ? 0 : fr < ha.length ? 1 : en < ha.length ? 2 : 3, pa = function (k, t, n) { var ya = ha.length && n === ha.length; return '<li class="' + (ya ? 'ya' : k === paso ? 'va' : '') + '"><i>' + (ya ? OK : k + 1) + '</i><span>' + t + '<small>' + n + ' de ' + ha.length + '</small></span></li>'; };
    var pie = pr.length ? bot('Revisar ' + esc(pr[0].placa), "inmAbrir_('" + esc(pr[0].placa) + "')", 'pri an') + (fm.length ? bot('Firmar solo ' + (fm.length === 1 ? 'la que ya revisaste' : 'las ' + fm.length + ' que ya revisaste'), 'IR.firmar()', 'an') : '') : fm.length ? bot(fm.length === 1 ? 'Firmar la inspección' : 'Firmar las ' + fm.length + ' juntas', 'IR.firmar()', 'pri an') : sinE.length ? bot('Enviar por correo', 'IR.correo()', 'pri an') : '';
    return '<div class="ir"><div class="ir-me" role="group" aria-label="Mes">' + L.meses.map(function (m) { return '<button type="button" aria-pressed="' + (m === L.mes) + '" onclick="inmElegirMes_(\'' + m + '\')">' + may(mesL(m)) + '</button>'; }).join('') + '</div>' +
      (ha.length ? '<ol class="ir-pa">' + pa(0, 'Revisar', rv) + pa(1, 'Firmar', fr) + pa(2, 'Enviar', en) + '</ol>' : '') +
      (L.mesEnCurso && ha.length ? '<section class="ir-c ir-av"><p>El mes no ha terminado. Lo que firmes hoy queda con los reportes que hay hasta hoy.</p></section>' : '') +
      V.map(function (v) {
        var fi = v.estado === 'firmada', li = 36 - v.porMarcar, e = v.tipo === 'falta' ? ['', 'Sin reportes'] : v.tipo === 'parcial' ? ['warn', 'Parcial'] : ['ok', 'Completa'], F = function (si, a, b) { return '<span class="' + (si ? 'si' : '') + '">' + (si ? a : b) + '</span>'; };
        return '<button type="button" class="ir-c ir-v" onclick="inmAbrir_(\'' + esc(v.placa) + '\')"><span class="l1"><b>' + esc(v.placa) + '</b><span class="ir-e ' + e[0] + '">' + e[1] + '</span></span>' +
          (v.tipo === 'falta' ? '<p>' + deReportes(v, L.mes) + ' Nadie lo ha revisado.</p>' : '<span class="ir-ba" role="img" aria-label="' + li + ' de 36 puntos listos"><i style="width:' + (li - v.malos) / .36 + '%"></i><i class="m" style="width:' + v.malos / .36 + '%"></i></span>' +
          '<p>' + li + ' de 36 puntos' + (v.malos ? ', ' + v.malos + ' en Mal' : '') + '. ' + (v.km ? mil(v.km) + ' km. ' : '') + deReportes(v, L.mes) + '</p>' +
          (fi && v.cambio.length ? '<p class="ir-cm">Cambió después de tu firma. Hay que firmarla otra vez.</p>' : v.otra ? '<p class="ir-cm">Cambió desde que la revisaste.</p>' : '') +
          '<span class="ir-fs">' + (fi ? F(!v.cambio.length, 'Firmada el ' + corta(v.firmadaEn), 'Firma vencida') : F(v.revisada, 'Revisada', 'Por revisar')) + F(v.chofer, 'Firmó ' + esc(pila(v.chofer && v.chofer.nombre)), 'Falta la firma de ' + esc(pila(v.conductor) || 'su conductor')) + (v.envio ? F(1, 'Enviada el ' + corta(v.envio.f)) : '') + '</span>') + '</button>';
      }).join('') + envios(L) + (pie ? '<section class="ir-fi"><div class="ir-dos2">' + pie + '</div></section>' : '') + '</div>';
  }
  /* lo que ya salió, con la hora y a quién */
  function envios(L) {
    var E = (L.envios || []).filter(function (x) { return x.estado !== 'preparado'; }), hay = E.some(function (x) { return x.estado === 'aceptado'; }); if (!E.length) return '';
    return '<section class="ir-c"><h3>Correos de ' + mesL(L.mes) + '</h3>' + E.map(function (x) { var b = x.estado === 'aceptado'; return '<div class="ir-p"><div class="t"><div><b>' + (b ? may(dia(x.f)) + ', ' + hora(x.h) : 'No salió') + '</b><small>Para ' + esc(x.para) + (x.copia ? '. Copia a ' + esc(x.copia) : '') + '</small><small>' + x.hojas.map(function (h) { return esc(h.placa) + (h.pend ? ' parcial' : ''); }).join(', ') + '. Lo envió ' + esc(x.por) + '.</small>' + (b ? '' : '<small class="o">' + esc(x.error || 'Quedó sin confirmar.') + '</small>') + '</div></div></div>'; }).join('') + (hay && paraCorreo(L).length ? '<div class="ir-bo">' + bot('Enviar otra vez', 'IR.correo(1)') + '</div>' : '') + '</section>';
  }

  /* ── el correo: se escribe a quién le llega, se ve todo otra vez y solo entonces sale ── */
  var MAIL = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/, EQUIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function igualM(a, b) { return a.toLowerCase() === b.toLowerCase(); }
  function campo(k) { /* uno o varios correos: cada uno queda en su propia pieza, y el mal escrito se ve */
    var C = INM.correo, us = ((C.L.correo || {}).usados || []).filter(function (x) { return !C.para.concat(C.copia).some(function (y) { return igualM(x, y); }); });
    return C[k].map(function (x, i) { var ok = MAIL.test(x); return '<span class="ir-ma' + (ok ? '' : ' mal') + '"><button type="button" class="t" onclick="IR.edita(\'' + k + '\',' + i + ')" aria-label="Cambiar ' + esc(x) + '">' + esc(x) + (ok ? '' : '<small>Está mal escrito. Tócalo para arreglarlo</small>') + '</button><button type="button" class="x" onclick="IR.quita(\'' + k + '\',' + i + ')" aria-label="Quitar ' + esc(x) + '">' + EQUIS + '</button></span>'; }).join('') +
      '<input class="ir-in" type="text" inputmode="email" enterkeyhint="done" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" id="ir-' + k + '" aria-label="' + (k === 'para' ? 'Para' : 'Copia') + '" placeholder="' + (C[k].length ? 'Agregar otro correo' : k === 'para' ? 'Escribe el correo' : 'Opcional') + '" value="' + esc(C['t' + k]) + '" oninput="IR.teclea(\'' + k + '\',this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();IR.junta(\'' + k + '\',1)}">' +
      (k === 'para' && us.length ? '<span class="ir-us"><small>Usados antes</small>' + us.map(function (x) { return '<button type="button" onclick="IR.usa(\'' + esc(x).replace(/&#39;/g, "\\&#39;") + '\')">' + esc(x) + '</button>'; }).join('') + '</span>' : '');
  }
  function pCampo(k, foco) { var e = $('ir-c-' + k); if (!e) return; e.innerHTML = campo(k); if (k === 'copia' && $('ir-c-para')) { var t = document.activeElement && document.activeElement.id; if (t !== 'ir-para') $('ir-c-para').innerHTML = campo('para'); } if (foco) { var i = $('ir-' + k); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  function hojasC(V) { return V.map(function (v) { return '<div class="ir-p"><div class="t"><div><b>' + esc(v.placa) + '</b><small class="' + (v.porMarcar ? 'w' : '') + '">' + partes(v) + (v.chofer ? '' : '. Sin la firma de ' + esc(pila(v.conductor))) + '</small></div></div></div>'; }).join(''); }
  function correo() {
    var C = INM.correo, L = C.L, V = paraCorreo(L), va = V.filter(function (v) { return C.va[v.placa]; }), er = C.er ? '<p class="ir-er" role="alert">' + esc(C.er) + '</p>' : '', li = function (A) { return A.map(function (x) { return '<b>' + esc(x) + '</b>'; }).join(''); };
    if (C.paso) return '<div class="ir"><div class="ir-top">' + bot(ATRAS + 'Cambiar algo', 'IR.paso(0)', '', C.sale ? ' disabled' : '') + '</div><section class="ir-c"><h2>Revisa antes de enviar</h2><dl class="ir-ve"><dt>Le llega a</dt><dd>' + li(C.para) + '</dd>' + (C.copia.length ? '<dt>Con copia a</dt><dd>' + li(C.copia) + '</dd>' : '') + '<dt>Las dudas te las escriben a</dt><dd>' + li([C.responder.trim()]) + '</dd></dl></section>' +
      '<section class="ir-c"><h3>' + nn(va.length, 'hoja', 'hojas') + ' en PDF</h3>' + hojasC(va) + '</section>' + (C.nota.trim() ? '<section class="ir-c"><h3>Mensaje</h3><p>' + esc(C.nota.trim()).replace(/\n/g, '<br>') + '</p></section>' : '') +
      '<section class="ir-fi">' + er + bot(C.sale ? 'Enviando…' : 'Enviar ahora', 'IR.manda()', 'pri an', C.sale ? ' disabled' : '') + '</section></div>';
    return '<div class="ir"><div class="ir-top">' + bot(ATRAS + 'Volver', 'IR.sinCorreo()') + '</div><section class="ir-c"><h2>Enviar las de ' + mesL(L.mes) + '</h2><div class="ir-la">Para</div><div id="ir-c-para">' + campo('para') + '</div><div class="ir-la">Copia</div><div id="ir-c-copia">' + campo('copia') + '</div>' +
      '<label>Correo para dudas<input class="ir-in" type="text" inputmode="email" autocapitalize="off" autocomplete="off" spellcheck="false" id="ir-responder" value="' + esc(C.responder) + '" oninput="IR.c(\'responder\',this.value)"><small>El correo sale de noreply. Adentro dice que te escriban aquí.</small></label>' +
      '<label>Mensaje<textarea class="ir-in" id="ir-nota" oninput="IR.c(\'nota\',this.value)">' + esc(C.nota) + '</textarea></label></section>' +
      '<section class="ir-c"><h3>Hojas que van, en PDF</h3>' + V.map(function (v) { return '<label class="ir-ch"><input type="checkbox"' + (C.va[v.placa] ? ' checked' : '') + ' onchange="IR.va(\'' + esc(v.placa) + '\',this.checked)"><span><b>' + esc(v.placa) + '</b><small class="' + (v.porMarcar ? 'w' : '') + '">' + (v.porMarcar ? 'PARCIAL, ' + nn(v.porMarcar, 'punto', 'puntos') + ' sin revisar' : 'Completa') + (v.malos ? ', ' + v.malos + ' en mal estado' : '') + '</small><small>' + mil(v.km) + ' km' + (v.chofer ? '' : '. Sin la firma de ' + esc(pila(v.conductor))) + '</small></span></label>'; }).join('') + '<p>El correo lo dice igual: cuáles van completas y cuáles parciales.</p></section>' +
      '<section class="ir-fi">' + er + bot('Seguir', 'IR.paso(1)', 'pri an', va.length ? '' : ' disabled') + '</section></div>';
  }

  /* ── un punto ── */
  function ef(p) { var e = tocado().puntos[p.n] || {}, a = e.estado === 'auto' ? p.auto || p : p; return { estado: e.estado && e.estado !== 'auto' ? e.estado : a.estado, obs: e.obs !== undefined ? e.obs : a.obs || '' }; }
  function deDonde(p) {
    var s = p.src, r = p.ref, q = function (x) { return 'el ' + corta(x.f) + ', ' + esc(pila(x.c)); };
    if (tocado().puntos[p.n]) return act().falla ? 'Sin guardar.' : 'Guardando…';
    if (p.mano) return 'Lo marcó ' + esc(p.mano.por) + ' el ' + corta(p.mano.en) + '.' + (p.auto && p.auto.estado !== 'p' && p.auto.estado !== p.estado ? ' El reporte decía ' + PAL[p.auto.estado][1] + '.' : '');
    if (p.causa === 'sin') return r ? 'Este mes nadie lo miró. Antes: ' + PAL[r.estado][1] + ' ' + q(r) + '.' : 'Ningún reporte lo ha mirado.';
    if (p.causa === 'extintor' && s) return 'El ' + corta(s.f) + ' ' + esc(pila(s.c)) + ' marcó bien los vencimientos, sin escribir la fecha.';
    if (p.causa && p.causa !== 'viejo') return '';
    if (!s) return ''; if (s.doc) return esc(s.doc) + '.';
    return 'Reporte ' + (s.mom === 'del mes' ? 'del mes' : s.mom) + ' del ' + corta(s.f) + ', ' + hora(s.h) + ', ' + esc(pila(s.c)) + (s.veces > 1 ? '. ' + s.veces + ' veces en el mes' : '') + '.';
  }
  function punto(p, firmada, pend) {
    var e = ef(p), a = pend || abiertos[p.n], d = deDonde(p), b = function (v) { return '<button type="button" class="' + v + '" aria-pressed="' + (e.estado === v) + '" onclick="inmEstado_(' + p.n + ',\'' + v + '\')">' + PAL[v][1] + '</button>'; };
    return '<div class="ir-p" data-n="' + p.n + '"><div class="t"><div><b>' + p.n + '. ' + esc(p.texto) + (p.critico ? ' ★' : '') + '</b>' + (d ? '<small>' + d + '</small>' : '') + (e.obs && !(a && !pend) ? '<small class="o">' + esc(e.obs) + '</small>' : '') + '</div>' +
      (pend ? '' : '<button type="button" class="ir-e ' + PAL[e.estado][0] + '"' + (firmada ? ' disabled' : ' aria-expanded="' + !!a + '" aria-label="' + PAL[e.estado][1] + '. Cambiar"') + ' onclick="IR.abre(' + p.n + ')">' + PAL[e.estado][1] + LAPIZ + '</button>') + '</div>' +
      (a && !firmada ? (p.n === 17 ? '<label>Fecha que dice el extintor<input class="ir-in" type="month" onchange="IR.extintor(this.value)"></label>' : '') + '<div class="ir-s">' + b('b') + b('m') + b('x') + '</div>' + (!pend ? '<label>Observación<input class="ir-in" value="' + esc(e.obs || '') + '" oninput="inmObs_(' + p.n + ',this.value)"></label>' + (p.mano || (p.auto && p.auto.obs !== p.obs) ? '<div class="ir-bo">' + bot('Volver a lo del reporte', "inmEstado_(" + p.n + ",'auto')") + '</div>' : '') : '') : '') + '</div>';
  }

  /* ── la revisión de un camión ── */
  function revision(chico) {
    var I = INM.ins, H = act(); if (!chico && H) H.vio = I.datos.huella;
    var E = tocado(), d = I.datos, fi = I.estado === 'firmada', P = d.puntos, r = d.resumen || {}, cu = { b: 0, m: 0, x: 0, p: 0 }, h; P.forEach(function (p) { cu[ef(p).estado]++; });
    var pend = P.filter(function (p) { return ef(p).estado === 'p'; }), igual = pend.filter(function (p) { return p.causa === 'sin' && p.ref && p.ref.estado === 'b'; }), solo = pend.filter(function (p) { return igual.indexOf(p) < 0; }), muchos = igual.length > 5;
    h = '<div class="ir"><div class="ir-top">' + bot(ATRAS + 'Volver', 'inmVolver_()') + '<span class="ir-e ' + (fi || (I.revisada && I.revisada.huella === d.huella) ? 'ok' : 'warn') + '">' + (fi ? 'Firmada' : I.revisada && I.revisada.huella === d.huella ? 'Revisada' : 'Por revisar') + '</span></div>';
    h += '<section class="ir-c"><h2>' + esc(I.placa) + ', ' + mesL(I.mes) + '</h2><p>' + (fi ? 'La firmó ' + esc(I.firmadaPor) + ' el ' + dia(I.firmadaEn) + '. ' : '') + (d.v === 2 ? deReportes(r, I.mes) + (r.sinReporte && r.sinReporte.length ? ' Salió sin reporte el ' + r.sinReporte.map(corta).join(', ') + '.' : '') : '') + '</p>' +
      '<div class="ir-cu"><div><b>' + cu.b + '</b>Bien</div><div><b>' + cu.m + '</b>Mal</div><div><b>' + cu.p + '</b>Sin revisar</div>' + (cu.x ? '<div><b>' + cu.x + '</b>N/A</div>' : '') + '</div>' + kilom(d, fi) + '</section>';
    if (fi && (I.cambio || []).length) h += '<section class="ir-c ir-av"><h3>Cambió después de la firma</h3>' + I.cambio.slice(0, 8).map(function (x) { return '<p>' + esc(x) + '.</p>'; }).join('') + '<p>Para que la hoja diga esto, reábrela, revísala y firma otra vez.</p></section>';
    if (!fi && (r.quieto === null || r.quieto > 15) && muchos) h += '<section class="ir-c ir-av"><h3>' + (r.hasta ? 'Sin reportes desde el ' + dia(r.hasta) : 'Este mes no salió') + '</h3><p>' + 'En ' + mesL(I.mes) + ' nadie miró ' + nn(igual.length, 'punto', 'puntos') + ' que antes estaban en Bien. Si no se revisan, la hoja sale como parcial.</p><div class="ir-bo">' + bot('Lo vi y todo sigue igual', 'IR.igual()') + '</div></section>';
    if (!fi && pend.length) h += '<section class="ir-c"><h3>Sin revisar</h3>' + solo.map(function (p) { return punto(p, fi, 1); }).join('') + (muchos ? '<details' + (abiertos.igual ? ' open' : '') + ' ontoggle="IR.ve(\'igual\',this.open)"><summary>' + nn(igual.length, 'punto', 'puntos') + ' sin ver, uno por uno</summary><div>' + igual.map(function (p) { return punto(p, fi, 1); }).join('') + '</div></details>' : igual.map(function (p) { return punto(p, fi, 1); }).join('')) + '</section>';
    var gr = '', f = ''; P.filter(function (p) { return fi || ef(p).estado !== 'p'; }).forEach(function (p) { if (p.grupo !== gr) { gr = p.grupo; f += '<div class="ir-gr">' + esc(gr) + '</div>'; } f += punto(p, fi); });
    if (f) h += '<section class="ir-c">' + f + '</section>';
    if ((d.otras || []).length) h += '<section class="ir-c"><h3>Otras fallas abiertas</h3><p>No son parte de los 36 puntos. Salen en las observaciones de la hoja.</p>' + d.otras.map(function (o) { return '<div class="ir-p"><div class="t"><div><b>' + esc(o.nota || o.punto) + '</b><small>' + (o.nota && o.punto !== 'Otra falla' ? esc(o.punto) + '. ' : '') + 'Desde el ' + corta(o.f) + (o.estado === 'en taller' ? ', en el taller' : '') + '.</small></div></div></div>'; }).join('') + '</section>';
    h += '<section class="ir-c"><label style="margin-top:0">Observaciones generales' + (fi ? '</label><p>' + (esc(d.observaciones || '').replace(/\n/g, '<br>') || 'Ninguna.') + '</p>' : '<textarea class="ir-in" oninput="inmCampo_(\'observaciones\',this.value)">' + esc(E.observaciones !== undefined ? E.observaciones : d.observaciones || '') + '</textarea></label>') + '</section>';
    var z = E.zonas || d.zonas || [], pre = d.ultimoPreventivo, ace = d.ultimoAceite, D = [['Fecha de la hoja', fch(d.fecha)], ['Conductor del mes', d.conductor], ['Modelo', [d.modelo, d.anio].filter(Boolean).join(' ')], ['Vence la póliza', fch(d.polizaVence)], ['Último preventivo', pre ? fch(pre.fecha) + (pre.taller ? ', ' + pre.taller : '') : ''], ['Último cambio de aceite', ace ? [fch(ace.fecha), ace.km ? mil(ace.km) + ' km' : ''].filter(Boolean).join(', ') : '']], M = (I.mecanico || {}).pendientes || [];
    var det = function (k, t, c) { return '<details' + (abiertos[k] ? ' open' : '') + ' ontoggle="IR.ve(\'' + k + '\',this.open)"><summary>' + t + '</summary><div>' + c + '</div></details>'; };
    h += '<section class="ir-c">' + det('dat', 'Datos del vehículo', '<dl class="ir-da">' + D.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1] || 'Sin anotar') + '</dd>'; }).join('') + '</dl>') +
      det('dib', 'Golpes en el dibujo' + (z.length ? ' (' + z.length + ')' : ''), '<div class="ir-dib' + (fi ? ' fijo' : '') + '"><p>' + (fi ? '' : 'Toca la parte que tenga un golpe. ') + esc(CAMION.nombres(z)) + '</p>' + dibujo(I, z) + '</div>') +
      ((d.reportes || []).length ? det('rep', 'Los ' + d.reportes.length + ' reportes del mes', d.reportes.slice().reverse().map(function (x) { return '<div class="ir-p"><div class="t"><div><b>' + may(dia(x.f)) + ', ' + hora(x.h) + '</b><small>' + esc(x.tipo) + ', ' + esc(pila(x.c)) + '. ' + (x.km ? mil(x.km) + ' km. ' : '') + (x.mal ? x.mal + ' de ' + x.n + ' en falla' : x.n + ' puntos bien') + '.</small></div></div></div>'; }).join('')) : '') +
      '<div class="ir-bo">' + bot('Ver la hoja', "inmImprimir_('" + esc(I.placa) + "','ins')") + bot('De dónde sale cada punto', "inmImprimir_('" + esc(I.placa) + "','res')") + (M.length ? bot('Hoja del mecánico', "inmImprimir_('" + esc(I.placa) + "','mec')") : '') + bot('Descargar en Word', "inmWord_('ins')") + '</div></section>';
    var fs = I.firmas || {}, fir = function (t, x, q) { return '<div><b>' + t + '</b>' + (x ? (x.img ? '<img src="' + esc(x.img) + '" alt="Firma de ' + esc(x.nombre) + '">' : '') + '<span>' + esc(x.nombre) + ', ' + corta(x.f) + ', ' + hora(x.h) + '</span>' : '<span>' + q + '</span>') + '</div>'; };
    h += '<section class="ir-c"><h3>Firmas</h3><div class="ir-fr">' + fir('Conductor', fs.conductor, d.conductor ? 'Le falta firmar a ' + esc(d.conductor) + '. Le sale en su pantalla del camión al terminar el mes.' : 'Sin conductor en el mes.') + fir('Coordinador', fs.coordinador, 'Firmas al terminar de revisar el mes.') + '</div></section>';
    var lista1 = mia(I) && !hay(H), nadie = !r.revisiones && !P.some(function (p) { var t = E.puntos[p.n]; return p.mano || (t && t.estado && t.estado !== 'auto'); }) && !E.igual, otro = sigueCon(), km = E.km !== undefined ? Number(E.km) : d.km;
    h += '<section class="ir-fi">' + (fi ? bot(H.ocupa ? 'Abriendo…' : 'Reabrir', 'inmReabrir_()', 'an', H.ocupa ? ' disabled' : '') : (H.falla ? '<p class="ir-er" role="alert">' + esc(H.falla) + (hay(H) && !H.va ? ' <button type="button" class="ir-de" onclick="IR.descarta()">Descartar lo que no se guardó</button>' : '') + '</p>' : H.aviso ? '<p class="ir-er" role="alert">' + esc(H.aviso) + '</p>' : nadie ? '<p>Nadie ha revisado este camión en ' + mesL(I.mes) + '. Así no se puede firmar.</p>' : !km ? '<p>Falta el kilometraje. Tócalo arriba, en Cambiar.</p>' : cu.p ? '<p>' + nn(cu.p, 'punto queda', 'puntos quedan') + ' sin revisar. La hoja sale como PARCIAL.</p>' : '') + '<div class="ir-dos2">' +
      bot(H.ocupa ? esc(H.ocupa) : lista1 ? 'Firmar la inspección' : (cu.p ? 'Va como parcial, ' : 'Está bien, ') + (otro ? 'seguir con ' + esc(otro) : 'firmar'), lista1 ? "IR.firmar('" + esc(I.placa) + "')" : 'IR.revisada()', 'pri an', H.ocupa || nadie || !km ? ' disabled' : '') +
      (lista1 && otro && !H.ocupa ? bot('Seguir con ' + esc(otro), 'IR.sigue()', 'an') : '') + '</div>') + '</section>';
    return h + '</div>';
  }
  /* la vio esta misma persona y no ha cambiado: ya se puede firmar */
  function mia(I) { return !!I.revisada && I.revisada.huella === I.datos.huella && (!INM.yo || I.revisada.por === INM.yo); }
  /* la próxima sin revisar. Desde la ficha se entra por un solo camión: esa se firma y ya */
  function sigueCon() { return INM.ficha ? '' : (INM.cola || []).filter(function (p) { return p !== INM.sel; })[0] || ''; }
  function kilom(d, fi) {
    var k = d.kmDe, m = d.kmMalas || [], t = k ? (k.de === 'Escrito a mano' ? 'Lo escribió ' + esc(k.c) + ' el ' + corta(k.f) + '.' : esc(k.de) + ' del ' + corta(k.f) + (k.h ? ', ' + hora(k.h) : '') + (k.c ? ', ' + esc(k.de === 'Taller' ? k.c : pila(k.c)) : '') + '.' + (d.kmDelMes === false ? ' Este mes no hay lecturas.' : '')) : d.km ? '' : 'Sin lecturas.';
    return '<div class="ir-li"><div><b>' + (d.km ? mil(d.km) + ' km' : 'Sin kilometraje') + '</b><p>' + t + '</p>' + m.map(function (x) { return '<p class="ir-no">No se usó ' + mil(x.km) + ' del ' + corta(x.f) + ': ' + esc(x.porque) + '.</p>'; }).join('') +
      (abiertos.km && !fi ? '<input class="ir-km" inputmode="numeric" aria-label="Kilometraje" value="' + (tocado().km !== undefined ? tocado().km : d.km || '') + '" oninput="inmCampo_(\'km\',this.value.replace(/[^0-9]/g,\'\'))">' : '') + '</div>' + (fi ? '' : bot(abiertos.km ? 'Listo' : 'Cambiar', 'IR.km()')) + '</div>';
  }

  window.inmCuerpo_ = function () {
    var s = $('pantalla-flota'), C = INM.correo; if (C && C.mes !== INM.mes) C = INM.correo = null; s.classList.toggle('ir-on', !!(INM.sel || C));
    if (C) return correo(); if (!INM.sel) return lista(); if (INM.ins) return revision();
    return '<div class="ir"><div class="ir-top">' + bot(ATRAS + 'Volver', 'inmVolver_()') + '</div><div class="ir-c"><p>' + (INM.errH ? esc(INM.errH) + '</p><div class="ir-bo">' + bot('Reintentar', "inmAbrir_('" + esc(INM.sel) + "',1)") + '</div>' : 'Abriendo la inspección…</p>') + '</div></div>';
  };
  var fl0 = flPintar_, tab0 = ''; flPintar_ = function () { if (FL_TAB !== 'inm') $('pantalla-flota').classList.remove('ir-on'); var r = fl0.apply(this, arguments); if (FL_TAB === 'inm' && tab0 !== 'inm') { var t = document.querySelector('#pantalla-flota .cr-tabs [aria-selected=true],#pantalla-flota .cr-tabs .on'); if (t && t.parentNode.scrollWidth > t.parentNode.clientWidth) t.parentNode.scrollLeft = t.offsetLeft - 40; } tab0 = FL_TAB; return r; };

  /* ── lo que toca una persona se guarda solo ── */
  /* lo nuevo encima de lo viejo, punto por punto y campo por campo */
  function junta(a, b) {
    var r = Object.assign({}, a, b), n; r.puntos = Object.assign({}, a.puntos);
    for (n in b.puntos) r.puntos[n] = b.puntos[n].estado === 'auto' ? b.puntos[n] : Object.assign({}, r.puntos[n], b.puntos[n]); return r;
  }
  function tocado() { var h = act(); return !h ? { puntos: {} } : h.va ? junta(h.va, h.e) : h.e; }
  function hayEn(e) { return !!e && !!(e.km !== undefined || e.fecha || e.observaciones !== undefined || e.zonas || e.igual || Object.keys(e.puntos).length); }
  function hay(h) { return hayEn(h.e) || hayEn(h.va); }
  function aCambios(e) { var c = {}; ['km', 'fecha', 'observaciones', 'zonas', 'igual'].forEach(function (k) { if (e[k] !== undefined) c[k] = k === 'km' ? Number(e.km) || 0 : e[k]; }); c.puntos = Object.keys(e.puntos).map(function (n) { return Object.assign({ n: Number(n) }, e.puntos[n]); }); return c; }
  function esta(h) { return INM.sel === h.p && INM.hm === h.m; }
  /* un guardado a la vez por hoja. luego(ok, r): siempre se llama, salga bien o mal */
  function guarda(h, luego, rev) {
    clearTimeout(h.reloj); h.reloj = 0; if (luego) h.luego.push([luego, rev]);
    if (h.va) return; var L = h.luego, pide = L.some(function (x) { return x[1]; }); h.luego = [];
    var corre = function (ok, r) { L.forEach(function (x) { x[0](ok, r || {}); }); };
    if (!hayEn(h.e) && !pide) return corre(true);
    var e = h.e, c = aCambios(e); if (h.vio || h.ins) c.base = h.vio || h.ins.datos.huella; if (pide) c.revisada = 'vista'; h.e = { puntos: {} }; h.va = e;
    llama('guardar', { placa: h.p, mes: h.m, cambios: c }, function (r) {
      h.va = null; h.gen++; h.falla = r.pega || ''; h.aviso = r.movio ? 'Entró un dato nuevo mientras la revisabas. Míralo y toca otra vez.' : ''; h.ins = r.inspeccion; if (!r.movio) h.vio = h.ins.datos.huella; if (esta(h)) INM.ins = h.ins; if (INM.mes === h.m) sinLista();
      var M = []; if (r.movio) { M = h.luego; h.luego = []; } corre(!r.movio && !r.pega, r); M.forEach(function (x) { x[0](false, r); }); repinta(); if (hayEn(h.e) || h.luego.length) guarda(h);
    }, function (r) {
      h.va = null; h.e = junta(e, h.e);
      if (r.firmada) { h.e = { puntos: {} }; h.ins = null; if (INM.mes === h.m) sinLista(); corre(false, r); toast('La del ' + h.p + ' ya está firmada. Lo último no se guardó.'); if (esta(h)) inmAbrir_(h.p, 1); return; }
      h.falla = r.error || 'Sin señal: hay cambios sin guardar. Toca otra vez para guardarlos.'; if (!esta(h) || !visible()) toast('No se guardó lo último del ' + h.p + '. Abre su inspección para guardarlo.');
      var M = h.luego; h.luego = []; corre(false, r); M.forEach(function (x) { x[0](false, r); }); repinta();
    }, 1);
  }
  function pronto(h, ms) { clearTimeout(h.reloj); h.falla = ''; h.reloj = setTimeout(function () { guarda(h); }, ms || 700); }
  function toca(f, ms) { var h = act(); if (!h || !INM.ins || INM.ins.estado === 'firmada') return null; h.aviso = ''; f(h.e, h); pronto(h, ms); return h; }
  window.inmEstado_ = function (n, v) {
    toca(function (e) { var p = INM.ins.datos.puntos.filter(function (x) { return x.n === n; })[0]; if (v === 'auto') { e.puntos[n] = { estado: 'auto' }; delete abiertos[n]; return; } var era = ef(p).estado, t = e.puntos[n]; if (!t || t.estado === 'auto') t = e.puntos[n] = {}; t.estado = v; if (v === 'm' && era === 'm') abiertos[n] = 1; else if (p.estado !== 'p') delete abiertos[n]; }); pinta();
  };
  window.inmObs_ = function (n, v) { toca(function (e) { (e.puntos[n] || (e.puntos[n] = {})).obs = v; }, 1200); };
  window.inmCampo_ = function (k, v) { toca(function (e) { e[k] = v; }, k === 'observaciones' ? 1200 : k === 'km' ? 2500 : 700); if (k === 'km') debe = 1; };
  /* si la pantalla se apaga o se cierra, lo que esperaba sale ya; si algo no se guardó, se avisa antes de irse */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') Object.keys(HOJAS).forEach(function (k) { if (hayEn(HOJAS[k].e)) guarda(HOJAS[k]); }); });
  window.addEventListener('online', function () { Object.keys(HOJAS).forEach(function (k) { if (hayEn(HOJAS[k].e) && !HOJAS[k].va) guarda(HOJAS[k]); }); });
  window.addEventListener('beforeunload', function (ev) { if (Object.keys(HOJAS).some(function (k) { return hay(HOJAS[k]); })) { ev.preventDefault(); ev.returnValue = ''; } });

  /* ── moverse: todo cambio de pantalla pasa por aquí ── */
  var nvH = null, nvC = null;
  function nivel(n, f) { return window.FIRMA && FIRMA.nivel ? FIRMA.nivel(f) : function () {}; }
  function sueltaNv() { if (nvH) { nvH(); nvH = null; } }
  function cierraSel() { vista++; INM.sel = ''; INM.hm = ''; INM.ins = null; INM.errH = ''; INM.ficha = 0; INM.correo = null; INM.tras = ''; sueltaNv(); if (nvC) { nvC(); nvC = null; } $('pantalla-flota').classList.remove('ir-on'); }
  /* entrar a la pestaña desde otra parte: nada de la visita anterior queda puesto */
  window.inmEntra_ = function (m) { cierraSel(); INM.mes = m || INM.mes; INM.err = ''; INM.cola = []; sinLista(); };
  window.inmElegirMes_ = function (m) { inmEntra_(m); flPintar_(); };
  window.inmAbrir_ = function (p, otra) {
    var f = INM.ficha; if (!otra) { cierraSel(); INM.ficha = f; } else vista++; INM.sel = p; INM.hm = INM.hm || INM.mes; INM.ins = null; INM.errH = ''; abiertos = {}; var h = act(), g = h.gen; h.ocupa = ''; if (!hay(h)) h.falla = ''; h.aviso = ''; h.vio = '';
    if (!nvH) nvH = nivel('hoja', function () { nvH = null; if (!visible()) { var h = act(); if (h && hayEn(h.e)) guarda(h); cierraSel(); return 'ajeno'; } if (INM.sel) inmVolver_(); }); flPintar_(); arriba();
    llama('ver', { placa: p, mes: h.m }, function (r) { if (h.gen !== g) { if (!h.ins) { if (esta(h)) inmAbrir_(p, 1); return; } } else h.ins = r.inspeccion; if (!esta(h)) return; INM.ins = h.ins; h.vio = h.ins.datos.huella; if (h.ins.estado === 'firmada' && hayEn(h.e)) { h.e = { puntos: {} }; toast('La del ' + p + ' ya está firmada. Lo que marcaste no quedó: reábrela para cambiarla.'); } if (hayEn(h.e)) guarda(h); repinta(); }, function (r) { if (!esta(h)) return; INM.errH = r.error || 'No se pudo abrir la inspección. Revisa la señal.'; repinta(); }, 1);
  };
  window.inmGenerar_ = function (p) { inmAbrir_(p); };   // ya no hay nada que generar: se abre y está al día
  window.inmVolver_ = function () { var h = act(), f = INM.ficha; if (h && hayEn(h.e)) guarda(h); cierraSel(); if (!INM.lista || INM.lista.mes !== INM.mes) sinLista(); if (f && window.FL3 && FL3.regresa) return FL3.regresa(); flPintar_(); arriba(); };
  if (typeof hvInsp_ === 'function') { var hv0 = hvInsp_; window.hvInsp_ = function (m) { inmEntra_(m); INM.ficha = 1; hv0(m, false); }; }
  var nvD = null;
  function sueltaD() { if (nvD) { nvD(); nvD = null; } }
  function hoja(t, x, b, f) { sueltaD(); nvD = nivel('hoja', function () { nvD = null; cerrarHojaIni_(); }); abrirHojaIni_('<div class="ir-ho"><div class="ini-pt">' + t + '</div><div class="ini-ps">' + esc(INM.sel) + ', ' + mesL(INM.hm) + '</div>' + x + '<button class="ini-ok" id="ir-si" onclick="' + f + '">' + b + '</button><button class="ini-ok sec" style="margin-top:8px" onclick="cerrarHojaIni_()">Cancelar</button></div>'); }
  /* se cierra un momento después: el segundo toque de un doble toque no cae en la hoja de abajo */
  function cierraHoja() { var b = $('ir-si'); if (b) { b.disabled = true; b.textContent = 'Un momento…'; } setTimeout(function () { cerrarHojaIni_(); sueltaD(); }, 450); }
  window.inmReabrir_ = function () { hoja('Reabrir la inspección', '<p>Tu firma deja de valer para esta hoja. Se vuelve a llenar con los reportes y conserva lo que marcaste a mano. Después la revisas y firmas otra vez.</p>', 'Reabrir', 'inmReabrirYa_()'); };
  window.inmReabrirYa_ = function () {
    var h = act(); cierraHoja(); if (!h || h.ocupa) return; h.ocupa = 'Abriendo…'; pinta();
    llama('reabrir', { placa: h.p, mes: h.m }, function (r) { h.ocupa = ''; h.gen++; h.ins = r.inspeccion; h.vio = h.ins.datos.huella; if (INM.mes === h.m) sinLista(); if (esta(h)) INM.ins = h.ins; repinta(); }, function () { h.ocupa = ''; repinta(); });
  };
  function alDia(f) { var h = act(), t = marca(); if (!h || h.ocupa) return; if (!hay(h)) return f(h); h.ocupa = 'Guardando…'; guarda(h, function (ok, r) { h.ocupa = ''; if (!t()) return; if (!ok && !r.movio && !r.pega) return toast('Primero hay que guardar lo último. Revisa la señal.'); f(h); }); pinta(); }
  window.inmImprimir_ = function (p, k) { alDia(function (h) { var u = 'InspeccionMensualVista.html?placa=' + encodeURIComponent(p) + '&mes=' + encodeURIComponent(h.m) + '&h=' + k, t = { mec: 'Hoja para el mecánico', res: 'De dónde sale cada punto' }[k] || 'Inspección mensual F-LOG-08'; if (window.VR && VR.abrir) VR.abrir(u, t, p + ' · ' + may(mesL(h.m))); else window.open(u, '_blank'); }); };
  window.inmWord_ = function (k) { alDia(function (h) { toast('Armando el Word…'); DOCXF08.bajar(h.ins || INM.ins, k).then(function () { toast('Word descargado'); }, function (e) { toast('No se pudo armar el Word: ' + ((e && e.message) || 'error')); }); }); };
  function partes(v) { return (v.porMarcar ? 'PARCIAL, ' + nn(v.porMarcar, 'punto', 'puntos') + ' sin revisar' : 'Completa') + (v.malos ? ', ' + v.malos + ' en Mal' : '') + ', ' + mil(v.km) + ' km'; }
  window.IR = {
    /* «Está bien»: queda anotado que esta persona vio la hoja como está. Sigue la próxima sin revisar; si no queda ninguna, se firma ahí mismo */
    revisada: function () {
      var h = act(), t = marca(); if (!h || h.ocupa || !INM.ins) return; h.ocupa = 'Guardando…'; h.falla = h.aviso = '';
      guarda(h, function (ok) { h.ocupa = ''; if (!ok || !t()) return; IR.sigue(1); }, 1); pinta();
    },
    /* la próxima sin revisar; si no queda ninguna, la firma */
    sigue: function () {
      var h = act(), t = marca(), va = function () {
        var q = sigueCon(); if (q) { toast('Sigue ' + q); return inmAbrir_(q); }
        if (INM.ficha) { pinta(); return IR.firmar(h.p); } cierraSel(); flPintar_(); arriba(); IR.firmar();
      }; if (!h || h.ocupa) return; if (INM.lista && INM.lista.mes === h.m) return va(); h.ocupa = 'Un momento…'; pinta();
      var n = ++pedidas; llama('lista', { mes: h.m }, function (r) { h.ocupa = ''; if (n === pedidas && INM.mes === r.mes) { INM.vuelo = ''; llego(r); } if (t() && INM.lista) return va(); repinta(); }, function () { h.ocupa = ''; if (n === pedidas) INM.vuelo = ''; h.falla = 'Quedó revisada, pero no hay señal para seguir. Toca otra vez.'; repinta(); }, 1);
    },
    descarta: function () { var h = act(); if (!h || h.va) return; clearTimeout(h.reloj); h.reloj = 0; h.e = { puntos: {} }; h.falla = h.aviso = ''; pinta(); },
    /* sin placa: todas las que revisó. Con placa: solo esa */
    firmar: function (p) {
      var L = INM.lista, h = act(), t = marca(), V, una; if (FIRMA.abierta() || (h && h.ocupa)) return;
      if (!L) { if (!h) return; h.ocupa = 'Un momento…'; pinta(); var n = ++pedidas; llama('lista', { mes: h.m }, function (r) { h.ocupa = ''; if (n === pedidas && INM.mes === r.mes) { INM.vuelo = ''; llego(r); } repinta(); if (t() && INM.lista) IR.firmar(p); }, function () { h.ocupa = ''; if (n === pedidas) INM.vuelo = ''; h.falla = 'Sin señal para firmar. Toca otra vez.'; repinta(); }, 1); return; }
      V = paraFirma(L).filter(function (v) { return !p || v.placa === p; }); if (!V.length) { if (p) { toast('La del ' + p + ' cambió. Mírala otra vez.'); inmAbrir_(p, 1); } return; }
      var S = V.filter(function (v) { return hay(hojaDe(v.placa, L.mes)); })[0]; if (S) { toast('Hay algo sin guardar en la del ' + S.placa + '. Mírala antes de firmar.'); return inmAbrir_(S.placa); }
      una = V.length === 1;
      var O = { titulo: una ? 'Firmar la inspección' : 'Firmar ' + V.length + ' inspecciones', sub: may(mesL(L.mes)) + ' de ' + L.mes.slice(0, 4) + ', coordinador de logística', docs: V.map(function (v) { return { t: v.placa, d: partes(v), c: v.porMarcar ? 'warn' : '' }; }), dice: una ? 'Revisaste esta hoja y autorizas que lleve tu firma. Queda con tu nombre, la fecha y la hora.' : 'Revisaste estas hojas y autorizas que lleven tu firma. Queda con tu nombre, la fecha y la hora en cada una.', boton: 'Autorizar y firmar' };
      /* con = lo que firma: el trazo de hoy, o la firma guardada y la contraseña */
      var manda = function (con, bien, no) {
        llama('firmarMes', Object.assign({ mes: L.mes, hojas: V.map(function (v) { return { placa: v.placa, huella: v.huella }; }) }, con), function (r) {
          bien(function () {
            var ficha = INM.ficha; toast(r.firmadas === 1 ? 'Inspección firmada' : r.firmadas + ' inspecciones firmadas'); V.forEach(function (v) { var q = hojaDe(v.placa, L.mes); q.ins = null; q.gen++; }); if (INM.mes === L.mes) sinLista();
            if (t()) { cierraSel(); INM.tras = ficha ? '' : L.mes; flPintar_(); arriba(); } else repinta();
          });
        }, function (r) { no(r, function () { toast(r.error); if (INM.mes === L.mes) sinLista(); if (!t()) return repinta(); if (INM.sel) inmAbrir_(INM.sel, 1); else pinta(); }); }, 1);
      }, NOSE = 'Sin señal. No se sabe si quedó. Inténtalo otra vez: no firma doble.';
      var dibuja = function (m) { FIRMA.pide(Object.assign({}, O, m && !m.tiene && !m.sinClave ? { dice: O.dice + ' Si guardas tu firma en «Mi perfil», la próxima vez solo pones tu contraseña.' } : {}), function (png, listo) { manda({ firma: png }, function (fin) { listo(''); fin(); }, function (r, fin) { if (!r.cambio) return listo(r.error || NOSE); listo(''); fin(); }); }); };
      var guardada = function (m) { FIRMADIG.firmar(Object.assign({ mia: m, dibujar: function () { dibuja(); }, manda: function (clave, bien, mal) { manda({ guardada: true, clave: clave }, function (fin) { bien(function (v) { v.cierra(true); fin(); }); }, function (r, fin) { if (!r.cambio) return mal(r.error || NOSE, r.claveMala); mal(r.error); document.querySelectorAll('.fdg').forEach(function (z) { if (z.cierra) z.cierra(true); }); fin(); }); } }, O)); };
      if (!window.FIRMADIG) return dibuja(); if (IR.pide) return;
      /* ¿tiene su firma guardada? Si no contesta pronto, se dibuja como siempre */
      var ya = 0, va = function (m) { if (ya) return; ya = 1; IR.pide = 0; clearTimeout(c1); clearTimeout(c2); if (!t() || FIRMA.abierta() || document.querySelector('.fdg:not(.va)')) return; if (m && m.tiene && m.img && !m.sinClave) guardada(m); else dibuja(m); }, c1 = setTimeout(function () { toast('Un momento…'); }, 700), c2 = setTimeout(va, 6000);
      IR.pide = 1; FIRMADIG.mia().then(function (r) { va(r && r.ok ? r.mia : null); }, function () { va(); });
    },
    /* ningún correo viene puesto: los de antes solo se ofrecen */
    correo: function (otra) {
      var L = INM.lista, V = paraCorreo(L), c = L.correo || {}, va = {}; V.forEach(function (v) { va[v.placa] = otra || !v.envio; });
      vista++; if (nvC) nvC(); (function sube() { nvC = nivel('correo', function () { nvC = null; var C = INM.correo; if (!C) return 'ajeno'; if (!visible()) { INM.correo = null; return 'ajeno'; } if (C.paso && !C.sale) { C.paso = 0; flPintar_(); arriba(); } else if (C.sale) toast('Se está enviando. Espera un momento.'); else return IR.sinCorreo(); sube(); }); })();
      INM.correo = { L: L, mes: L.mes, para: [], copia: [], tpara: '', tcopia: '', paso: 0, responder: c.responder || '', nota: 'Hola,\n\nAdjunto las inspecciones mensuales de los vehículos de ' + mesL(L.mes) + ' de ' + L.mes.slice(0, 4) + '.', va: va, er: '' }; flPintar_(); arriba();
    },
    sinCorreo: function () { vista++; if (INM.correo && INM.correo.duda) sinLista(); INM.correo = null; if (nvC) { nvC(); nvC = null; } flPintar_(); arriba(); }, limpiaEr: function () { var C = INM.correo; if (!C.er) return; C.er = ''; var e = document.querySelector('.ir-er'); if (e) e.remove(); [].forEach.call(document.querySelectorAll('.ir [aria-invalid]'), function (x) { x.removeAttribute('aria-invalid'); }); },
    c: function (k, v) { INM.correo[k] = v; IR.limpiaEr(); }, va: function (p, v) { INM.correo.va[p] = v; pinta(); },
    teclea: function (k, i) { INM.correo['t' + k] = i.value; IR.limpiaEr(); if (/[\s,;]/.test(i.value.trim()) || (/[\s,;]$/.test(i.value) && i.value.trim())) IR.junta(k, 1); },
    junta: function (k, foco) { var C = INM.correo, T = C['t' + k].split(/[\s,;<>"]+/).filter(Boolean); C['t' + k] = ''; T.forEach(function (x) { if (!C[k].some(function (y) { return igualM(x, y); })) C[k].push(x); }); pCampo(k, foco); },
    quita: function (k, n) { INM.correo[k].splice(n, 1); IR.limpiaEr(); pCampo(k, 1); },
    edita: function (k, n) { var C = INM.correo, x = C[k].splice(n, 1)[0]; if (C['t' + k].trim()) IR.junta(k); C['t' + k] = x; IR.limpiaEr(); pCampo(k, 1); },
    usa: function (x) { var C = INM.correo; if (!C.para.some(function (y) { return igualM(x, y); })) C.para.push(x); IR.limpiaEr(); pCampo('para'); },
    paso: function (n) {
      var C = INM.correo, mal = function (k, t) { C.er = t; C.paso = 0; pinta(); var i = $('ir-' + k); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } }, no = function (x) { return !MAIL.test(x); }; C.er = '';
      if (n) {
        IR.junta('para'); IR.junta('copia'); C.responder = C.responder.trim();
        if (!C.para.length) return mal('para', 'Escribe a qué correo van.');
        if (C.para.some(no)) return mal('para', 'Revisa este correo: ' + C.para.filter(no)[0]);
        if (C.copia.some(no)) return mal('copia', 'Revisa este correo: ' + C.copia.filter(no)[0]);
        if (C.para.length > 10 || C.copia.length > 10) return mal('para', 'Son máximo diez correos.');
        if (no(C.responder)) return mal('responder', C.responder ? 'Revisa el correo para dudas.' : 'Escribe el correo para dudas.');
      }
      C.paso = n; flPintar_(); arriba();
    },
    manda: function () {
      var C = INM.correo, L = C.L, V = paraCorreo(L).filter(function (v) { return C.va[v.placa]; }); if (C.sale || !V.length || !C.paso) return; C.sale = 1; C.er = '';
      var cierra = function () { if (INM.correo === C) { INM.correo = null; if (nvC) { nvC(); nvC = null; } } if (INM.mes === L.mes) sinLista(); repinta(); if (visible() && !INM.sel) arriba(); };
      var mal = function (r) { C.sale = 0; if (r.red) C.duda = 1; if (r.cambio || r.espera) { toast(r.espera ? 'El correo ya está saliendo. Abajo, en la lista, queda cuando salga.' : r.error); return cierra(); } C.er = r.error || 'Sin señal. No se sabe si salió. Toca otra vez: antes de mandarlo miro si ya salió.'; if (r.campo) C.paso = 0; if (INM.correo !== C) toast(C.er); repinta(); };
      var ya = {}, va = function () { llama('enviar', { mes: L.mes, hojas: V.map(function (v) { return { placa: v.placa, huella: v.huella }; }), para: C.para.join(', '), copia: C.copia.join(', '), responder: C.responder, asunto: 'Inspecciones de vehículos, ' + mesL(L.mes) + ' de ' + L.mes.slice(0, 4) + ' · ECOVSA', nota: C.nota }, function (r) { toast('Correo enviado a ' + r.para.join(', ')); cierra(); }, mal, 1); };
      (L.envios || []).forEach(function (x) { if (x.estado === 'aceptado') ya[x.id] = 1; }); pinta();
      if (!C.duda) return va();
      llama('lista', { mes: L.mes }, function (r) { var x = (r.envios || []).filter(function (x) { return x.estado === 'aceptado' && !ya[x.id] && x.por === L.yo; })[0]; if (x) { toast('Ya había salido a ' + x.para + '.'); return cierra(); } C.duda = 0; va(); }, mal, 1);
    },
    abre: function (n) { abiertos[n] = !abiertos[n]; pinta(); }, ve: function (k, v) { abiertos[k] = v; }, km: function () { abiertos.km = !abiertos.km; pinta(); if (abiertos.km) { var i = document.querySelector('.ir-km'); if (i) i.focus(); } },
    extintor: function (v) { if (!/^\d{4}-\d{2}$/.test(v)) return; toca(function (e) { var ve = v < INM.ins.datos.corte.slice(0, 7); e.puntos[17] = { estado: ve ? 'm' : 'b', obs: (ve ? 'Venció ' : 'Vence ') + v.slice(5) + '/' + v.slice(0, 4) }; }); debe = 1; },
    igual: function () { if (!INM.ins) return; var P = INM.ins.datos.puntos.filter(function (p) { return ef(p).estado === 'p' && p.causa === 'sin' && p.ref && p.ref.estado === 'b'; }); hoja('¿Todo sigue igual?', '<p>' + nn(P.length, 'punto queda', 'puntos quedan') + ' en Bien con tu nombre y la fecha de hoy. Hazlo solo si viste el camión. Si algo cambió, márcalo primero.</p>', 'Sí, lo vi y sigue igual', 'IR.igualYa()'); },
    igualYa: function () { var b = $('ir-si'); if (!b || b.disabled) return; cierraHoja(); var h = toca(function (e) { e.igual = true; }); if (h) { guarda(h); pinta(); } }
  };
  /* ── el conductor firma las suyas, en su tablet o su teléfono ── */
  window.IRC = {
    tarjeta: function (x) { return x ? '<button type="button" class="dz-c zi ir-co" onclick="IRC.abre()"><span style="flex:1"><b>Falta tu firma en la inspección de ' + mesL(x.mes) + '</b><small>' + esc(x.placas.join(', ')) + '. Se llenó con tus reportes.</small></span><em>Firmar</em></button>' : ''; },
    abre: function () {
      if (IRC.va || FIRMA.abierta()) return; IRC.va = 1;
      llama('paraFirmar', {}, function (r) {
        IRC.va = 0; var H = r.hojas, quita = function () { try { FLOTA.firmaMes = null; } catch (e) {} [].forEach.call(document.querySelectorAll('.ir-co'), function (e) { e.remove(); }); }; if (!H.length) { quita(); toast('No te falta ninguna firma'); return; }
        var M = H.map(function (h) { return h.mes; }).filter(function (m, i, A) { return A.indexOf(m) === i; }), varios = M.length > 1;
        FIRMA.pide({ titulo: varios ? 'Inspecciones de ' + M.slice().sort().map(mesL).join(' y ') : 'Inspección de ' + mesL(M[0]), sub: r.nombre + ', conductor', docs: H.map(function (h) { return { t: h.placa, c: h.sin.length ? 'warn' : '', d: (varios ? may(mesL(h.mes)) + '. ' : '') + mil(h.km) + ' km. ' + h.bien + ' puntos bien' + (h.malos.length ? '. En mal estado: ' + h.malos.join(', ') : '') + (h.otras.length ? '. También: ' + h.otras.join(', ') : '') + (h.sin.length ? '. ' + nn(h.sin.length, 'punto', 'puntos') + ' sin revisar' : '') + '.' }; }), dice: 'Esto es lo que reportaste. Si algo no está bien, no firmes y avísale a Logística.', boton: H.length === 1 ? 'Firmar' : 'Firmar las ' + H.length }, function (png, listo) {
          llama('firmarConductor', { hojas: H.map(function (h) { return { placa: h.placa, mes: h.mes, huella: h.huella }; }), firma: png }, function () { listo(''); toast('Gracias. Tu firma quedó guardada'); quita(); },
            function (z) { if (!z.cambio) return listo(z.error || 'Sin señal. No se sabe si quedó. Inténtalo otra vez: no firma doble.'); listo(''); toast(z.error); IRC.abre(); }, 1);
        });
      }, function () { IRC.va = 0; });
    }
  };
  /* las partes del dibujo se marcan tocándolas */
  document.addEventListener('click', function (e) { var g = e.target && e.target.closest ? e.target.closest('.ir-dib:not(.fijo) .zn') : null; if (!g || !INM.ins) return; toca(function (e) { var z = g.getAttribute('data-z'), l = (tocado().zonas || INM.ins.datos.zonas || []).slice(), i = l.indexOf(z); if (i >= 0) l.splice(i, 1); else l.push(z); e.zonas = l; abiertos.dib = 1; }); pinta(); });
})();
