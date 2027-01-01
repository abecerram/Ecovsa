/* Inspección mensual (F-LOG-08) llenada con los reportes del conductor. Cada punto dice de qué reporte sale; lo que nadie ha visto
   queda por confirmar; lo que marca una persona se guarda al tocarlo. Las del mes se revisan, se firman juntas dibujando la firma
   (firma-dibujada.js) y salen por correo. Sale de la pestaña de 3.59 y usa su mismo estado (INM). */
(function () {
  'use strict';
  if (!window.INM || typeof flPintar_ !== 'function') return;
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], PAL = { b: ['ok', 'Bien'], m: ['bad', 'Mal'], x: ['', 'N/A'], p: ['warn', 'Sin revisar'] };
  var abiertos = {}, reloj = 0, van = 0, falla = '', $ = function (x) { return document.getElementById(x); };
  INM.edit = { puntos: {} };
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
    google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok) { if (!mudo) toast((r && r.error) || 'No se pudo'); if (mal) mal(r || {}); return; } bien(r); })
      .withFailureHandler(function () { if (!mudo) toast('Sin señal. No se guardó.'); if (mal) mal({}); }).api_inspeccionMensual(PIN, accion, d);
  }
  function pinta() { var m = document.querySelector('main'), y = m ? m.scrollTop : 0, w = window.pageYOffset; flPintar_(); if (m) m.scrollTop = y; window.scrollTo(0, w); }
  function arriba() { var m = document.querySelector('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); }

  /* ── la lista del mes ── */
  function carga(mes) {
    if (INM.vuelo) return; INM.vuelo = true; INM.err = '';
    llama('lista', { mes: mes || INM.mes || '' }, function (r) { INM.vuelo = false; INM.lista = r; INM.mes = r.mes; if (FL_TAB === 'inm') flPintar_(); }, function () { INM.vuelo = false; INM.err = 'No se pudo consultar la inspección mensual.'; if (FL_TAB === 'inm') flPintar_(); });
  }
  function deReportes(r, mes) {
    if (!r.revisiones) return 'Sin reportes en ' + mesL(mes) + (r.previo ? '. El último es del ' + dia(r.previo) : '') + '.';
    return nn(r.revisiones, 'reporte', 'reportes') + (r.desde && r.desde !== r.hasta ? ', del ' + Number(r.desde.slice(8)) + ' al ' + dia(r.hasta) : ', el último del ' + dia(r.hasta)) + '.';
  }
  var OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  function porHacer(L) { return L.vehiculos.filter(function (v) { return v.tipo !== 'falta' && v.estado !== 'firmada' && !v.revisada; }); }
  function paraFirma(L) { return L.vehiculos.filter(function (v) { return v.revisada && v.revisada.por === L.yo; }); }
  function paraCorreo(L) { return L.vehiculos.filter(function (v) { return v.estado === 'firmada' && !v.cambio.length; }); }
  function lista() {
    if (INM.err) return '<div class="ir"><div class="ir-c"><p>' + esc(INM.err) + '</p><div class="ir-bo">' + bot('Reintentar', "INM.err='';flPintar_()") + '</div></div></div>';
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
    var C = INM.correo, us = ((INM.lista.correo || {}).usados || []).filter(function (x) { return !C.para.concat(C.copia).some(function (y) { return igualM(x, y); }); });
    return C[k].map(function (x, i) { var ok = MAIL.test(x); return '<span class="ir-ma' + (ok ? '' : ' mal') + '"><button type="button" class="t" onclick="IR.edita(\'' + k + '\',' + i + ')" aria-label="Cambiar ' + esc(x) + '">' + esc(x) + (ok ? '' : '<small>Está mal escrito. Tócalo para arreglarlo</small>') + '</button><button type="button" class="x" onclick="IR.quita(\'' + k + '\',' + i + ')" aria-label="Quitar ' + esc(x) + '">' + EQUIS + '</button></span>'; }).join('') +
      '<input class="ir-in" type="text" inputmode="email" enterkeyhint="done" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" id="ir-' + k + '" aria-label="' + (k === 'para' ? 'Para' : 'Copia') + '" placeholder="' + (C[k].length ? 'Agregar otro correo' : k === 'para' ? 'Escribe el correo' : 'Opcional') + '" value="' + esc(C['t' + k]) + '" oninput="IR.teclea(\'' + k + '\',this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();IR.junta(\'' + k + '\',1)}">' +
      (k === 'para' && us.length ? '<span class="ir-us"><small>Usados antes</small>' + us.map(function (x) { return '<button type="button" onclick="IR.usa(\'' + esc(x).replace(/&#39;/g, "\\&#39;") + '\')">' + esc(x) + '</button>'; }).join('') + '</span>' : '');
  }
  function pCampo(k, foco) { var e = $('ir-c-' + k); if (!e) return; e.innerHTML = campo(k); if (k === 'copia' && $('ir-c-para')) { var t = document.activeElement && document.activeElement.id; if (t !== 'ir-para') $('ir-c-para').innerHTML = campo('para'); } if (foco) { var i = $('ir-' + k); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  function hojasC(V) { return V.map(function (v) { return '<div class="ir-p"><div class="t"><div><b>' + esc(v.placa) + '</b><small class="' + (v.porMarcar ? 'w' : '') + '">' + partes(v) + (v.chofer ? '' : '. Sin la firma de ' + esc(pila(v.conductor))) + '</small></div></div></div>'; }).join(''); }
  function correo() {
    var L = INM.lista, C = INM.correo, V = paraCorreo(L), va = V.filter(function (v) { return C.va[v.placa]; }), er = C.er ? '<p class="ir-er" role="alert">' + esc(C.er) + '</p>' : '', li = function (A) { return A.map(function (x) { return '<b>' + esc(x) + '</b>'; }).join(''); };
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
  function ef(p) { var e = INM.edit.puntos[p.n] || {}; return { estado: e.estado || p.estado, obs: e.obs !== undefined ? e.obs : p.obs }; }
  function deDonde(p) {
    var s = p.src, r = p.ref, q = function (x) { return 'el ' + corta(x.f) + ', ' + esc(pila(x.c)); };
    if (INM.edit.puntos[p.n] && INM.edit.puntos[p.n].estado) return 'Guardando…';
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
      (a && !firmada ? (p.n === 17 ? '<label>Fecha que dice el extintor<input class="ir-in" type="month" onchange="IR.extintor(this.value)"></label>' : '') + '<div class="ir-s">' + b('b') + b('m') + b('x') + '</div>' + (!pend ? '<label>Observación<input class="ir-in" value="' + esc(e.obs || '') + '" onchange="inmObs_(' + p.n + ',this.value)"></label>' + (p.mano || (p.auto && p.auto.obs !== p.obs) ? '<div class="ir-bo">' + bot('Volver a lo del reporte', "inmEstado_(" + p.n + ",'auto')") + '</div>' : '') : '') : '') + '</div>';
  }

  /* ── la revisión de un camión ── */
  function revision() {
    var I = INM.ins, d = I.datos, fi = I.estado === 'firmada', P = d.puntos, r = d.resumen || {}, cu = { b: 0, m: 0, x: 0, p: 0 }, h; P.forEach(function (p) { cu[ef(p).estado === 'auto' ? 'p' : ef(p).estado]++; });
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
    h += '<section class="ir-c"><label style="margin-top:0">Observaciones generales' + (fi ? '</label><p>' + (esc(d.observaciones || '').replace(/\n/g, '<br>') || 'Ninguna.') + '</p>' : '<textarea class="ir-in" onchange="inmCampo_(\'observaciones\',this.value)">' + esc(INM.edit.observaciones !== undefined ? INM.edit.observaciones : d.observaciones || '') + '</textarea></label>') + '</section>';
    var z = INM.edit.zonas || d.zonas || [], pre = d.ultimoPreventivo, ace = d.ultimoAceite, D = [['Fecha de la hoja', fch(d.fecha)], ['Conductor del mes', d.conductor], ['Modelo', [d.modelo, d.anio].filter(Boolean).join(' ')], ['Vence la póliza', fch(d.polizaVence)], ['Último preventivo', pre ? fch(pre.fecha) + (pre.taller ? ', ' + pre.taller : '') : ''], ['Último cambio de aceite', ace ? [fch(ace.fecha), ace.km ? mil(ace.km) + ' km' : ''].filter(Boolean).join(', ') : '']], M = (I.mecanico || {}).pendientes || [];
    var det = function (k, t, c) { return '<details' + (abiertos[k] ? ' open' : '') + ' ontoggle="IR.ve(\'' + k + '\',this.open)"><summary>' + t + '</summary><div>' + c + '</div></details>'; };
    h += '<section class="ir-c">' + det('dat', 'Datos del vehículo', '<dl class="ir-da">' + D.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1] || 'Sin anotar') + '</dd>'; }).join('') + '</dl>') +
      det('dib', 'Golpes en el dibujo' + (z.length ? ' (' + z.length + ')' : ''), '<div class="ir-dib' + (fi ? ' fijo' : '') + '"><p>' + (fi ? '' : 'Toca la parte que tenga un golpe. ') + esc(CAMION.nombres(z)) + '</p>' + CAMION.costados(z) + CAMION.resto(z) + '</div>') +
      ((d.reportes || []).length ? det('rep', 'Los ' + d.reportes.length + ' reportes del mes', d.reportes.slice().reverse().map(function (x) { return '<div class="ir-p"><div class="t"><div><b>' + may(dia(x.f)) + ', ' + hora(x.h) + '</b><small>' + esc(x.tipo) + ', ' + esc(pila(x.c)) + '. ' + (x.km ? mil(x.km) + ' km. ' : '') + (x.mal ? x.mal + ' de ' + x.n + ' en falla' : x.n + ' puntos bien') + '.</small></div></div></div>'; }).join('')) : '') +
      '<div class="ir-bo">' + bot('Ver la hoja', "inmImprimir_('" + esc(I.placa) + "','ins')") + bot('De dónde sale cada punto', "inmImprimir_('" + esc(I.placa) + "','res')") + (M.length ? bot('Hoja del mecánico', "inmImprimir_('" + esc(I.placa) + "','mec')") : '') + bot('Descargar en Word', "inmWord_('ins')") + '</div></section>';
    var fs = I.firmas || {}, fir = function (t, x, q) { return '<div><b>' + t + '</b>' + (x ? (x.img ? '<img src="' + esc(x.img) + '" alt="Firma de ' + esc(x.nombre) + '">' : '') + '<span>' + esc(x.nombre) + ', ' + corta(x.f) + ', ' + hora(x.h) + '</span>' : '<span>' + q + '</span>') + '</div>'; };
    h += '<section class="ir-c"><h3>Firmas</h3><div class="ir-fr">' + fir('Conductor', fs.conductor, d.conductor ? 'Le falta firmar a ' + esc(d.conductor) + '. Le sale en su pantalla del camión al terminar el mes.' : 'Sin conductor en el mes.') + fir('Coordinador', fs.coordinador, 'Firmas al terminar de revisar el mes.') + '</div></section>';
    var vista = I.revisada && I.revisada.huella === d.huella, falta = !r.revisiones && cu.p + cu.m === 36;
    h += '<section class="ir-fi">' + (fi ? bot('Reabrir', 'inmReabrir_()', 'an') : (falla ? '<p class="ir-er" role="alert">' + esc(falla) + '</p>' : falta ? '<p>Nadie ha revisado este camión en ' + mesL(I.mes) + '. Así no se puede firmar.</p>' : cu.p ? '<p>' + nn(cu.p, 'punto queda', 'puntos quedan') + ' sin revisar. La hoja sale como PARCIAL.</p>' : '') + bot(van || reloj ? 'Guardando…' : vista ? 'Ya la revisaste. Seguir' : cu.p ? 'Revisada, va como parcial' : 'Revisada, está bien', 'IR.revisada()', 'pri an', van || reloj || falta ? ' disabled' : '')) + '</section>';
    return h + '</div>';
  }
  function kilom(d, fi) {
    var k = d.kmDe, m = d.kmMalas || [], t = k ? (k.de === 'Escrito a mano' ? 'Lo escribió ' + esc(k.c) + ' el ' + corta(k.f) + '.' : esc(k.de) + ' del ' + corta(k.f) + (k.h ? ', ' + hora(k.h) : '') + (k.c ? ', ' + esc(k.de === 'Taller' ? k.c : pila(k.c)) : '') + '.' + (d.kmDelMes === false ? ' Este mes no hay lecturas.' : '')) : d.km ? '' : 'Sin lecturas.';
    return '<div class="ir-li"><div><b>' + (d.km ? mil(d.km) + ' km' : 'Sin kilometraje') + '</b><p>' + t + '</p>' + m.map(function (x) { return '<p class="ir-no">No se usó ' + mil(x.km) + ' del ' + corta(x.f) + ': ' + esc(x.porque) + '.</p>'; }).join('') +
      (abiertos.km && !fi ? '<input class="ir-km" inputmode="numeric" aria-label="Kilometraje" value="' + (d.km || '') + '" onchange="inmCampo_(\'km\',this.value.replace(/[^0-9]/g,\'\'))">' : '') + '</div>' + (fi ? '' : bot(abiertos.km ? 'Listo' : 'Cambiar', 'IR.km()')) + '</div>';
  }

  window.inmCuerpo_ = function () { var s = $('pantalla-flota'); s.classList.toggle('ir-on', !!(INM.sel || (INM.correo && INM.lista))); return INM.correo && INM.lista ? correo() : INM.sel ? INM.ins ? revision() : '<div class="ir"><div class="ir-c"><p>Abriendo la inspección…</p></div></div>' : lista(); };
  var fl0 = flPintar_, tab0 = ''; flPintar_ = function () { if (FL_TAB !== 'inm') $('pantalla-flota').classList.remove('ir-on'); var r = fl0.apply(this, arguments); if (FL_TAB === 'inm' && tab0 !== 'inm') { var t = document.querySelector('#pantalla-flota .cr-tabs [aria-selected=true],#pantalla-flota .cr-tabs .on'); if (t && t.parentNode.scrollWidth > t.parentNode.clientWidth) t.parentNode.scrollLeft = t.offsetLeft - 40; } tab0 = FL_TAB; return r; };

  /* ── lo que toca una persona se guarda solo ── */
  function limpia() { INM.edit = { puntos: {} }; falla = ''; }
  function hay() { var e = INM.edit; return !!(e.km !== undefined || e.fecha || e.observaciones !== undefined || e.zonas || e.igual || Object.keys(e.puntos).length); }
  function guarda(luego) {
    clearTimeout(reloj); reloj = 0; if (!hay()) { if (luego) luego(); return; } if (van) { setTimeout(function () { guarda(luego); }, 250); return; }
    var e = INM.edit, c = {}, sel = INM.sel, mes = INM.mes; ['km', 'fecha', 'observaciones', 'zonas', 'igual'].forEach(function (k) { if (e[k] !== undefined) c[k] = k === 'km' ? Number(e.km) || 0 : e[k]; });
    c.puntos = Object.keys(e.puntos).map(function (n) { return Object.assign({ n: Number(n) }, e.puntos[n]); }); INM.edit = { puntos: {} }; van = 1;
    llama('guardar', { placa: sel, mes: mes, cambios: c }, function (r) { van = 0; falla = ''; if (INM.sel !== sel || INM.mes !== mes) return; INM.ins = r.inspeccion; INM.lista = null; if (hay()) return guarda(luego); pinta(); if (luego) luego(); },
      function (r) { van = 0; if (INM.sel !== sel) return; /* lo que no se guardó vuelve a la pantalla */ INM.edit = Object.assign({}, e, INM.edit, { puntos: Object.assign({}, e.puntos, INM.edit.puntos) }); falla = (r && r.error) || 'Hay cambios sin guardar. Toca cualquier punto para intentarlo de nuevo.'; pinta(); });
  }
  function pronto() { clearTimeout(reloj); reloj = setTimeout(function () { guarda(); }, 700); pinta(); }
  window.inmEstado_ = function (n, v) { var p = INM.ins.datos.puntos.filter(function (x) { return x.n === n; })[0], e = INM.edit.puntos[n] || (INM.edit.puntos[n] = {}); if (v === 'auto') { INM.edit.puntos[n] = { estado: 'auto' }; delete abiertos[n]; } else { e.estado = v; if (v === 'm' && ef(p).estado === 'm') abiertos[n] = 1; else if (p.estado !== 'p') delete abiertos[n]; } pronto(); };
  window.inmObs_ = function (n, v) { var e = INM.edit.puntos[n] || (INM.edit.puntos[n] = {}); e.obs = v; pronto(); };
  window.inmCampo_ = function (k, v) { INM.edit[k] = v; pronto(); };
  window.inmGuardar_ = guarda;
  window.inmElegirMes_ = function (m) { INM.correo = null; INM.mes = m; INM.lista = null; INM.sel = ''; INM.ins = null; flPintar_(); };
  window.inmAbrir_ = function (p) { INM.correo = null; INM.sel = p; INM.ins = null; limpia(); abiertos = {}; flPintar_(); arriba(); llama('ver', { placa: p, mes: INM.mes }, function (r) { if (INM.sel !== p) return; INM.ins = r.inspeccion; flPintar_(); }, function () { INM.sel = ''; flPintar_(); }); };
  window.inmGenerar_ = function (p) { inmAbrir_(p); };   // ya no hay nada que generar: se abre y está al día
  window.inmVolver_ = function () { guarda(function () { var f = INM.ficha; INM.sel = ''; INM.ins = null; INM.ficha = 0; limpia(); INM.lista = null; $('pantalla-flota').classList.remove('ir-on'); if (f && window.FL3) { FL3.regresa(); return; } flPintar_(); }); };
  if (typeof hvInsp_ === 'function') { var hv0 = hvInsp_; window.hvInsp_ = function (m) { hv0(m, false); INM.ficha = 1; }; }
  function hoja(t, x, b, f) { abrirHojaIni_('<div class="ir-ho"><div class="ini-pt">' + t + '</div><div class="ini-ps">' + esc(INM.sel) + ', ' + mesL(INM.mes) + '</div>' + x + '<button class="ini-ok" id="ir-si" onclick="' + f + '">' + b + '</button><button class="ini-ok sec" style="margin-top:8px" onclick="cerrarHojaIni_()">Cancelar</button></div>'); }
  window.inmReabrir_ = function () { hoja('Reabrir la inspección', '<p>Tu firma deja de valer para esta hoja. Se vuelve a llenar con los reportes y conserva lo que marcaste a mano. Después la revisas y firmas otra vez.</p>', 'Reabrir', 'inmReabrirYa_()'); };
  window.inmReabrirYa_ = function () { llama('reabrir', { placa: INM.sel, mes: INM.mes }, function (r) { cerrarHojaIni_(); INM.ins = r.inspeccion; INM.lista = null; flPintar_(); }, function () { cerrarHojaIni_(); }); };
  window.inmImprimir_ = function (p, k) { guarda(function () { var u = 'InspeccionMensualVista.html?placa=' + encodeURIComponent(p) + '&mes=' + encodeURIComponent(INM.mes) + '&h=' + k, t = { mec: 'Hoja para el mecánico', res: 'De dónde sale cada punto' }[k] || 'Inspección mensual F-LOG-08'; if (window.VR && VR.abrir) VR.abrir(u, t, p + ' · ' + may(mesL(INM.mes))); else window.open(u, '_blank'); }); };
  window.inmWord_ = function (k) { guarda(function () { toast('Armando el Word…'); DOCXF08.bajar(INM.ins, k).then(function () { toast('Word descargado'); }, function (e) { toast('No se pudo armar el Word: ' + ((e && e.message) || 'error')); }); }); };
  function vuelve() { INM.sel = ''; INM.ins = null; INM.lista = null; limpia(); $('pantalla-flota').classList.remove('ir-on'); flPintar_(); arriba(); }
  function partes(v) { return (v.porMarcar ? 'PARCIAL, ' + nn(v.porMarcar, 'punto', 'puntos') + ' sin revisar' : 'Completa') + (v.malos ? ', ' + v.malos + ' en Mal' : '') + ', ' + mil(v.km) + ' km'; }
  window.IR = {
    /* «Revisada»: queda anotado que esta persona vio la hoja como está; después sigue la próxima sin revisar */
    revisada: function () {
      var I = INM.ins, sigue = function () {
        llama('lista', { mes: INM.mes }, function (r) { INM.lista = r; var q = porHacer(r)[0]; if (INM.ficha) return inmVolver_(); if (q) { toast('Revisada. Sigue ' + q.placa); return inmAbrir_(q.placa); } INM.sel = ''; INM.ins = null; limpia(); $('pantalla-flota').classList.remove('ir-on'); flPintar_(); arriba(); }, vuelve); };
      guarda(function () { I = INM.ins; if (I.revisada && I.revisada.huella === I.datos.huella) return sigue(); van = 1; pinta(); llama('guardar', { placa: INM.sel, mes: INM.mes, cambios: { revisada: I.datos.huella } }, function (r) { van = 0; INM.ins = r.inspeccion; sigue(); }, function (r) { van = 0; if (r.cambio) { var p = INM.sel; return inmAbrir_(p); } falla = r.error || 'No se guardó. Inténtalo otra vez.'; pinta(); }); });
    },
    firmar: function () {
      var L = INM.lista, V = paraFirma(L); if (!V.length) return;
      FIRMA.pide({ titulo: V.length === 1 ? 'Firmar la inspección' : 'Firmar ' + V.length + ' inspecciones', sub: may(mesL(L.mes)) + ' de ' + L.mes.slice(0, 4) + ', coordinador de logística', docs: V.map(function (v) { return { t: v.placa, d: partes(v), c: v.porMarcar ? 'warn' : '' }; }), dice: 'Revisaste ' + (V.length === 1 ? 'esta hoja y autorizas que lleve' : 'estas hojas y autorizas que lleven') + ' tu firma. Queda con tu nombre, la fecha y la hora en cada una.', boton: 'Autorizar y firmar' }, function (png, listo) {
        llama('firmarMes', { mes: L.mes, hojas: V.map(function (v) { return { placa: v.placa, huella: v.huella }; }), firma: png }, function (r) { listo(''); toast(r.firmadas === 1 ? 'Inspección firmada' : r.firmadas + ' inspecciones firmadas'); llama('lista', { mes: L.mes }, function (z) { INM.lista = z; if (!porHacer(z).length) IR.correo(); else pinta(); }, vuelve); },
          function (r) { listo(r.error || 'Sin señal. No se firmó. Inténtalo otra vez.'); if (r.cambio) { FIRMA.cierra(); toast(r.error); INM.lista = null; flPintar_(); } }, 1);
      });
    },
    /* ningún correo viene puesto: los de antes solo se ofrecen */
    correo: function (otra) {
      var L = INM.lista, V = paraCorreo(L), c = L.correo || {}, va = {}; V.forEach(function (v) { va[v.placa] = otra || !v.envio; });
      INM.correo = { para: [], copia: [], tpara: '', tcopia: '', paso: 0, responder: c.responder || '', nota: 'Hola,\n\nAdjunto las inspecciones mensuales de los vehículos de ' + mesL(L.mes) + ' de ' + L.mes.slice(0, 4) + '.', va: va, er: '' }; flPintar_(); arriba();
    },
    sinCorreo: function () { INM.correo = null; flPintar_(); arriba(); }, limpiaEr: function () { var C = INM.correo; if (!C.er) return; C.er = ''; var e = document.querySelector('.ir-er'); if (e) e.remove(); [].forEach.call(document.querySelectorAll('.ir [aria-invalid]'), function (x) { x.removeAttribute('aria-invalid'); }); },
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
      var C = INM.correo, L = INM.lista, V = paraCorreo(L).filter(function (v) { return C.va[v.placa]; }); if (C.sale || !V.length || !C.paso) return; C.sale = 1; C.er = ''; pinta();
      llama('enviar', { mes: L.mes, hojas: V.map(function (v) { return { placa: v.placa, huella: v.huella }; }), para: C.para.join(', '), copia: C.copia.join(', '), responder: C.responder, asunto: 'Inspecciones de vehículos, ' + mesL(L.mes) + ' de ' + L.mes.slice(0, 4) + ' · ECOVSA', nota: C.nota }, function (r) { INM.correo = null; INM.lista = null; toast('Correo enviado a ' + r.para.join(', ')); flPintar_(); arriba(); },
        function (r) { C.sale = 0; C.er = r.error || 'Sin señal. No se sabe si salió. Inténtalo otra vez: no sale doble.'; if (r.campo) C.paso = 0; pinta(); }, 1);
    },
    abre: function (n) { abiertos[n] = !abiertos[n]; pinta(); }, ve: function (k, v) { abiertos[k] = v; }, km: function () { abiertos.km = !abiertos.km; pinta(); if (abiertos.km) { var i = document.querySelector('.ir-km'); if (i) i.focus(); } },
    extintor: function (v) { if (!/^\d{4}-\d{2}$/.test(v)) return; var ve = v < INM.ins.datos.corte.slice(0, 7); INM.edit.puntos[17] = { estado: ve ? 'm' : 'b', obs: (ve ? 'Venció ' : 'Vence ') + v.slice(5) + '/' + v.slice(0, 4) }; pronto(); },
    igual: function () { var P = INM.ins.datos.puntos.filter(function (p) { return ef(p).estado === 'p' && p.causa === 'sin' && p.ref && p.ref.estado === 'b'; }); hoja('¿Todo sigue igual?', '<p>' + nn(P.length, 'punto queda', 'puntos quedan') + ' en Bien con tu nombre y la fecha de hoy. Hazlo solo si viste el camión. Si algo cambió, márcalo primero.</p>', 'Sí, lo vi y sigue igual', 'IR.igualYa()'); },
    igualYa: function () { cerrarHojaIni_(); INM.edit.igual = true; guarda(); pinta(); }
  };
  /* ── el conductor firma las suyas, en su tablet o su teléfono ── */
  window.IRC = {
    tarjeta: function (x) { return x ? '<button type="button" class="dz-c zi ir-co" onclick="IRC.abre()"><span style="flex:1"><b>Falta tu firma en la inspección de ' + mesL(x.mes) + '</b><small>' + esc(x.placas.join(', ')) + '. Se llenó con tus reportes.</small></span><em>Firmar</em></button>' : ''; },
    abre: function () {
      llama('paraFirmar', {}, function (r) {
        var H = r.hojas; if (!H.length) { toast('No te falta ninguna firma'); return; }
        FIRMA.pide({ titulo: 'Inspección de ' + mesL(H[0].mes), sub: r.nombre + ', conductor', docs: H.map(function (h) { return { t: h.placa, c: h.sin.length ? 'warn' : '', d: mil(h.km) + ' km. ' + h.bien + ' puntos bien' + (h.malos.length ? '. En mal estado: ' + h.malos.join(', ') : '') + (h.otras.length ? '. También: ' + h.otras.join(', ') : '') + (h.sin.length ? '. ' + nn(h.sin.length, 'punto', 'puntos') + ' sin revisar' : '') + '.' }; }), dice: 'Esto es lo que reportaste. Si algo no está bien, no firmes y avísale a Logística.', boton: H.length === 1 ? 'Firmar' : 'Firmar las ' + H.length }, function (png, listo) {
          llama('firmarConductor', { hojas: H.map(function (h) { return { placa: h.placa, mes: h.mes, huella: h.huella }; }), firma: png }, function () { listo(''); toast('Gracias. Tu firma quedó guardada'); try { FLOTA.firmaMes = null; } catch (e) {} [].forEach.call(document.querySelectorAll('.ir-co'), function (e) { e.remove(); }); }, function (z) { listo(z.error || 'Sin señal. No se firmó. Inténtalo otra vez.'); }, 1);
        });
      });
    }
  };
  /* las partes del dibujo se marcan tocándolas */
  document.addEventListener('click', function (e) { var g = e.target && e.target.closest ? e.target.closest('.ir-dib:not(.fijo) .zn') : null; if (!g || !INM.ins) return; var z = g.getAttribute('data-z'), l = (INM.edit.zonas || INM.ins.datos.zonas || []).slice(), i = l.indexOf(z); if (i >= 0) l.splice(i, 1); else l.push(z); INM.edit.zonas = l; abiertos.dib = 1; pronto(); });
})();
