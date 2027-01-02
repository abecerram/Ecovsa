/* Plantillas y ajustes › Firmas y sello (3.252). Se abre con la contraseña de quien entra y se cierra sola.
   Todo lo que se ve y se cambia lo decide el servidor (api_firmasSello): aquí no se guarda ni la contraseña ni la llave, solo viven en memoria mientras la sección está abierta.
   Usa mer-gestion.js (MG), firma-digital.js (FIRMADIG) y sello.js (SELLOS).
   Encender o apagar cada documento, decir quién puede firmar y detener el uso se hace solo en el SOC (soc-firmas.js): aquí se ve el estado. */
(function () {
  'use strict';
  var E = MK.esc, ic = MK.ic, b = MG.b, tag = MG.tag, EL = null, R = null, LL = '', YO = null, N = function (s) { return [].slice.call(s); }, $ = function (i) { return document.getElementById(i); }, dile = MK.aviso;
  var QT = false; try { QT = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], ROL = { admin: 'Administrador', gerente: 'Gerente', supervisor: 'Supervisor', mercadeo: 'Mercadeo' };
  function fe(f) { f = String(f || ''); return f.length < 10 ? '' : +f.slice(8, 10) + ' ' + MES[+f.slice(5, 7) - 1] + ' ' + f.slice(0, 4); }
  function ho(h) { var n = +String(h).slice(0, 2); return (n % 12 || 12) + String(h).slice(2) + (n < 12 ? ' a. m.' : ' p. m.'); }
  function fh(x) { return x ? fe(x.f) + ', ' + ho(x.h) : ''; }
  var D = [
    { id: 'propuesta', n: 'Propuesta comercial', i: 'documento', f: 'ase', s: 0, c: 'Antes de enviarla', x: 'La firma el asesor con la firma de su perfil. Sin esa firma no se envía. Así funciona desde antes y no se cambia aquí.' },
    { id: 'contrato', n: 'Contrato de servicio', i: 'contrato', f: 'rep', s: 1, c: 'Antes de enviarlo', x: 'El cliente lo recibe con la firma y el sello puestos, lo firma y lo devuelve. Se guarda con «Subir firmado».' },
    { id: 'certServicio', n: 'Certificado de servicio', i: 'certificado', f: 'rep', s: 1, c: 'Después de emitirlo', x: 'El cliente lo abre por su enlace, ya firmado y sellado.' },
    { id: 'certTratamiento', n: 'Certificado de tratamiento', i: 'certificado', f: 'no', s: 1, c: 'Después de emitirlo', x: 'Sale a nombre de la empresa. Lleva solo el sello.' },
    { id: 'bienvenida', n: 'Hoja de bienvenida', i: 'documento', f: 'no', s: 0, x: 'Es informativa. No lleva firma ni sello.' },
    { id: 'distintivo', n: 'Distintivo', i: 'estrella', f: 'no', s: 0, x: 'Se comprueba con su propio código QR.' }];
  var S = { t: 'docs', m: {}, ch: 'todos', q: '', pv: null, d: '' };
  function doc(id) { return D.filter(function (x) { return x.id === id; })[0]; }
  function cf(id) { return (R && R.docs[id]) || null; }
  var QF = { ase: 'El asesor', rep: 'El representante legal', no: 'Nadie' };
  function sel(o) { var s = S.pv || R.sello; return SELLOS.pon(s.k, Object.assign({ dat: s.dat, tin: s.tin }, o)); }

  /* ── hablar con el servidor: cada respuesta trae la llave nueva ── */
  function pide(acc, d) {
    return MK.api('api_firmasSello', MK.pin, acc, Object.assign({ llave: LL }, d)).then(function (r) {
      if (!r) throw new Error('Sin respuesta del servidor.'); if (r.llave) { LL = r.llave; VISTO = Date.now(); } if (r.ok && r.docs) { var i = R && R.rep && R.rep.img; R = r; if (R.rep && !R.rep.img) R.rep.img = i || ''; }
      if (r.bloqueada) { cierra(r.error); } else if (r.requiereLogin) { cierra(''); dile(r.error); } return r;
    });
  }
  function hazlo(acc, d, bien) { return pide(acc, d).then(function (r) { if (!r.ok) { if (!r.bloqueada) dile(r.error || 'No se pudo.'); rep(); return r; } rep(); if (bien) dile(bien); return r; }, function () { dile('Sin conexión. No se supo si se guardó: revísalo al volver la señal.'); rep(); }); }

  /* ── la firma y el sello en su lugar: las medidas son las de la hoja de verdad y se achican para que quepan ── */
  var ANCHO = { contrato: 732, certServicio: 520, certTratamiento: 420, propuesta: 420 };
  function vale(d, o) { o = o || {}; var s = S.pv || R.sello, p = s.pos && s.pos[d.id]; return { img: d.f === 'rep' && R.rep ? R.rep.img : '', nombre: R.legal, numero: o.r || (d.id === 'contrato' ? 'CT-26-041' : 'CERT-041'), f: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' }), codigo: 'EJEM-PL02', sello: Object.assign({ k: s.k, tin: s.tin, dat: s.dat, tam: s.tam, lado: s.lado }, p || {}) }; }
  function pie(d, mueve) {
    var v = vale(d), l = function (n, c, an, w) { return '<div class="fs-l" style="width:' + w + 'px">' + (an || '') + '<i></i><b>' + E(n) + '</b><span>' + c + '</span></div>'; }, al = SELLOS.alto(d.id, v.sello), an = SELLOS.puesto(d.id, v, mueve && R.admin);
    return '<div class="fs-pi" style="width:' + ANCHO[d.id] + 'px;padding-top:' + al + 'px' + (d.id === 'certTratamiento' ? ';justify-content:flex-end' : '') + '">' + (d.id === 'contrato' ? l(R.legal.toUpperCase() || 'REPRESENTANTE LEGAL', 'Representante legal<br>ECOVSA', an, 346) + l('CLIENTE DE EJEMPLO', 'Representante legal<br>Empresa de ejemplo', '', 346) : d.id === 'certServicio' ? l(R.legal || 'Representante legal', 'Representante legal', an, 300) : l('ECOVSA', 'Certificado verificable con su folio', an, 260)) + '</div>';
  }
  function marco(d, mueve, id) { return '<div class="fs-mu"' + (id ? ' id="' + id + '"' : '') + '><div class="fs-es1">' + pie(d, mueve) + '</div></div>'; }
  function ajusta() { N(document.querySelectorAll('.fs-mu .fs-es1')).forEach(function (x) { var p = x.firstElementChild, w = x.clientWidth, k = Math.min(1, w / p.offsetWidth); if (!w) return; p.style.transform = k < 1 ? 'scale(' + k + ')' : ''; x.style.height = Math.ceil(p.offsetHeight * k) + 'px'; }); }
  addEventListener('resize', ajusta);
  function hoja(d) {
    var r = function (n) { return '<p>' + Array(n + 1).join('<u></u>') + '<u class="c"></u></p>'; };
    return '<div class="fs-ho" style="width:816px"><header><img src="logo-ecovsa.png" alt=""><div><b>' + E(d.n) + '</b><span>Hoja de ejemplo</span></div></header><h5></h5>' + r(4) + '<h5></h5>' + r(5) + '<h5></h5>' + r(3) + r(4) + pie(d, 1) + '<footer>Firma y sello puestos con autorización del representante legal. Código EJEM-PL02.</footer></div>';
  }
  function verHoja(id) { var d = doc(id); MG.visor([{ t: d.n, s: R.admin ? 'hoja de ejemplo, arrastra el sello al lugar que quieras' : 'hoja de ejemplo', w: 816, a: 1056, html: function () { return hoja(d); } }], 0); }
  function verDoc(x) {
    var d = doc(x.tipo), q = { contrato: { w: 820, a: 1300, mide: '.hoja' }, propuesta: { w: 860, a: 1300, mide: '.hoja' }, certServicio: { w: 816, a: 1056, mide: '.cert', url: x.url + '&mini=1' }, certTratamiento: { w: 1150, a: 900, css: '.hoja{margin:0!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}', mide: '#hoja' } }[x.tipo], p = R.por.filter(function (z) { return z.tipo === x.tipo && z.ref === x.ref && z.puede; })[0];
    MG.visor([Object.assign({ t: d.n + ' ' + x.num, s: x.cli, url: x.url, imp: x.url }, q, p ? { otro: { t: d.f === 'rep' ? 'Firmar y sellar' : 'Sellar', fn: function () { firma([p]); } } } : {})], 0);
  }

  /* ── el sello se arrastra, o se mueve con las flechas, en las vistas de ajustes; en lo ya firmado no ── */
  var TMR = 0;
  function corre(im, x, y) {
    var M = im.closest('.fs-ho,.fs-mu'), A = im.parentNode, pon = function () { im.style.left = 'calc(50% + ' + x + 'px)'; im.style.bottom = y + 'px'; }; pon();
    var k = A.getBoundingClientRect().width / A.offsetWidth || 1, a = im.getBoundingClientRect(), z = M.getBoundingClientRect(); x += (Math.max(0, z.left + 4 - a.left) - Math.max(0, a.right - z.right + 4)) / k; y -= (Math.max(0, z.top + 4 - a.top) - Math.max(0, a.bottom - z.bottom + 4)) / k; x = Math.round(x); y = Math.round(y); pon();
    var s = S.pv || R.sello; s.pos = s.pos || {}; s.pos[im.dataset.mv] = { x: x, y: y };
  }
  function suelta(im) {
    var id = im.dataset.mv, o = im.closest('.fs-pi'), c = id === 'contrato' && o && o.children[1], a = im.getBoundingClientRect(), z = c && c.getBoundingClientRect(); if (z && a.right > z.left + 6 && a.left < z.right && a.bottom > z.top && a.top < z.bottom) dile('Ojo: ahí el sello tapa el espacio donde firma el cliente.');
    N(document.querySelectorAll('[data-d^="lado|"]')).forEach(function (q) { q.setAttribute('aria-pressed', 'false'); q.classList.remove('on'); }); if (S.pv) return;
    var m = $('fs-mu'); if (m && !m.contains(im) && id === 'contrato') { m.firstElementChild.innerHTML = pie(doc('contrato'), 1); ajusta(); } var p = {}; p[id] = R.sello.pos[id]; clearTimeout(TMR); TMR = setTimeout(function () { guardaLugar({ pos: p }); }, 700);
  }
  function guardaLugar(d) { pide('lugar', d).then(function (r) { if (!r.ok && !r.bloqueada) { dile(r.error); pide('ver').then(rep); } else if (r.ok) dile('Guardado. Sale así en lo que se firme desde ahora.'); }, function () { dile('Sin conexión. El lugar del sello no se guardó.'); }); }
  document.addEventListener('pointerdown', function (e) {
    var im = e.target.closest && e.target.closest('.sl-se[data-mv]'); if (!im || e.button) return; e.preventDefault(); im.focus({ preventScroll: true }); var A = im.parentNode, k = A.getBoundingClientRect().width / A.offsetWidth || 1, p = SELLOS.sitio(im.dataset.mv, vale(doc(im.dataset.mv)).sello), a = e.clientX, c = e.clientY, ya = 0;
    try { im.setPointerCapture(e.pointerId); } catch (z) {} im.classList.add('va');
    im.onpointermove = function (v) { ya = 1; corre(im, p.x + (v.clientX - a) / k, p.y - (v.clientY - c) / k); };
    im.onpointerup = im.onpointercancel = function () { im.onpointermove = im.onpointerup = im.onpointercancel = null; im.classList.remove('va'); if (ya) suelta(im); };
  });
  document.addEventListener('keydown', function (e) { var im = e.target.closest && e.target.closest('.sl-se[data-mv]'), d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (!im || !d) return; e.preventDefault(); e.stopPropagation(); var p = SELLOS.sitio(im.dataset.mv, vale(doc(im.dataset.mv)).sello); corre(im, p.x + d[0], p.y + d[1]); suelta(im); }, true);

  /* ── pestañas ── */
  function estado(d) { var c = cf(d.id); return d.id === 'propuesta' ? tag('ok', 'Funcionando') : !c ? '—' : R.alto ? tag('bad', 'Detenido') : !c.on ? tag('gris', 'Apagado') : d.f === 'rep' && !R.rep ? tag('warn', 'Falta la firma', 'del representante') : tag('ok', 'Funcionando'); }
  function tDocs() {
    return MG.lista('minmax(0,1.5fr) minmax(0,1.1fr) minmax(0,.5fr) minmax(0,1fr) 92px', ['Documento', 'Quién firma', 'Sello', 'Estado', ''], D.map(function (d) {
      var nada = d.f === 'no' && !d.s, c = cf(d.id); return '<div class="g-f" data-fila="' + d.id + '"><div class="g-n">' + MP.hoja(nada ? 'gris' : d.id === 'propuesta' || (c && c.on) ? 'ok' : 'azul', ic(d.i, 16)) + '<div>' + MG.nombre(d.n, d.id) + '<small>' + (nada ? 'no lleva firma' : d.c.toLowerCase()) + '</small></div></div>' + MG.ce('Quién firma', QF[d.f]) + MG.ce('Sello', d.s ? 'Sí' : 'No') + MG.ce('Estado', estado(d)) + '<div class="g-ac">' + b('Ver', 'aj', '', 'ojo', d.id) + '</div></div>'; })) + '<p class="fs-pn">Encender o apagar un documento, decir quién puede firmar y detener el uso se hace solo en el SOC.' + (R.admin ? ' ' + b('Abrir en el SOC', 'soc', '', 'candado') : '') + '</p>';
  }
  function seg(k, l, v, no) { return '<div class="seg" data-g="' + k + '">' + l.map(function (x) { return '<button type="button" data-a="pon" data-d="' + k + '|' + x[0] + '"' + (no ? ' disabled' : '') + ' aria-pressed="' + (x[0] === v) + '" class="' + (x[0] === v ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function tRep() {
    var A = R.admin, r = R.rep, e = R.enlace, s = R.sello, u = R.envios[0], au = R.personas.filter(function (p) { return p.cont || p.cert; }), pu = function (x) { return '<span class="fs-pu' + (x ? ' si' : '') + '">' + (x ? ic('check', 15) + 'Sí' : 'No') + '</span>'; }, fr = r && R.personas.filter(function (p) { return p.faltaRep; });
    return '<div class="fs-2"><div><div class="card fs-c"><h3>Firma del representante legal</h3>' + (r ? '<div class="fs-im"><img alt="Firma guardada" src="' + E(r.img || '') + '"></div><b>' + E(r.nombre) + '</b><small>La guardó desde su enlace, el ' + fe(r.desde.f) + '</small>' : '<div class="fs-im fs-va"><span>' + ic('lapiz', 22) + '</span></div><b>' + E(R.legal || 'Falta el representante legal') + '</b><small>' + (!R.legal ? 'Se escribe en Configuración, Datos de la empresa.' : R.repOtro ? 'La firma guardada es de otro representante o de otro documento. Pídele la suya.' : 'Todavía no ha guardado su firma.') + '</small>') +
      (e ? '<div class="fs-es"><span>' + ic('reloj', 15) + '</span><div><b>Esperando al representante</b><small>Enlace enviado por ' + E(e.canal) + '. Vence el ' + fh(e.vence) + '</small></div>' + (A ? b('Anular enlace', 'anu') : '') + '</div>' : '') +
      '<div class="g-acc">' + (A && R.legal ? b(e ? 'Mandar otro enlace' : r ? 'Mandarle un enlace' : 'Pedirle su firma', 'pide', r ? '' : 'pri', 'enlace') : '') + (r && R.autoriza ? b('Ver su autorización', 'auto', '', 'documento') : '') + '</div>' +
      '<div class="fs-fi2"><div><b>Por dónde se le escribe</b><small>' + (R.contacto.correo ? (R.contacto.cel ? E(R.contacto.cel) + '<br>' : '') + E(R.contacto.correo) : 'Falta su celular y su correo') + '</small></div>' + (A ? b(R.contacto.correo ? 'Cambiar' : 'Agregar', 'cto', R.contacto.correo ? '' : 'pri') : '') + '</div></div>' +
      '<div class="card fs-c"><h3>Sello de la empresa</h3><div class="fs-im re"><img alt="Sello" src="' + sel({ cod: 'EJEM-PL02' }) + '"></div><div class="fs-dn"><div><b>' + SELLOS.D[s.k].n + '</b><small>Tinta ' + SELLOS.T[s.tin][0].toLowerCase() + (s.dat ? ', con número y fecha' : ', sin número ni fecha') + '</small></div>' + (A ? b('Cambiar diseño', 'sello', 'pri', 'lapiz') : '') + '</div>' + (A ? '<label class="lb" for="fs-tam">TAMAÑO EN LA HOJA</label><input type="range" id="fs-tam" min="95" max="155" step="5" value="' + s.tam + '"><label class="lb">DÓNDE VA</label>' + seg('lado', [['izq', 'Izquierda'], ['sobre', 'Sobre la firma'], ['der', 'Derecha']], s.pos.contrato ? '' : s.lado) + '<small class="fs-hi">O arrástralo en la vista del contrato.</small>' : '') + '</div></div>' +
      '<div><div class="card fs-c"><h3>Así sale en el contrato</h3>' + marco(doc('contrato'), 1, 'fs-mu') + b('Ver la hoja completa', 'hoja', '', 'ojo', 'contrato') + '</div>' +
      '<div class="card fs-c"><h3>Quién puede ponerla</h3><p>Funciona como el sello físico: la ponen solo estas personas, con su propia contraseña, y cada uso queda en el registro.</p>' + (fr && fr.length ? '<div class="g-no">' + ic('alerta', 16) + '<span>Falta que el representante autorice a ' + fr.map(function (p) { return E(p.n); }).join(', ') + '.</span>' + (A ? b('Pedírselo', 'pide') : '') + '</div>' : '') + '<div class="fs-au"><span></span><em>Contratos</em><em>Certificados</em>' + (au.map(function (a) { return '<div><b>' + E(a.n) + '</b><small>' + (ROL[a.rol] || E(a.rol)) + (a.sinClave ? '. Falta su contraseña' : '') + '</small></div>' + pu(a.cont) + pu(a.cert); }).join('') || '<small style="grid-column:1/-1;justify-self:start">Todavía nadie.</small>') + '</div>' + (A ? '<div class="g-acc" style="margin-top:12px">' + b('Cambiar en el SOC', 'soc', '', 'candado') + '</div>' : '') + '</div>' +
      '<div class="card fs-c"><h3>Registro para el representante</h3><p>La lista de todo lo firmado en su nombre le llega por correo. Él también la pide cuando guste, desde su página.</p><label class="lb">SE LE MANDA SOLA</label>' + seg('avisa', [['sem', 'Cada semana'], ['mes', 'Cada mes'], ['no', 'Solo si la pide']], R.avisa, !A) + (u ? '<div class="fs-ul"><span>' + ic('correo', 17) + '</span><div><b>Último envío: ' + fe(u.cu.f) + '</b><small>Constancia ' + E(u.id) + ', ' + u.n + (u.n === 1 ? ' documento' : ' documentos') + (u.estado === 'aceptado' ? '' : '. No se confirmó que saliera') + '</small></div></div>' : '<div style="height:14px"></div>') + '<div class="g-acc">' + (A ? b('Mandársela ahora', 'regm', 'pri', 'correo') : '') + (u ? b('Ver envíos', 'regv', '', 'ojo') : '') + '</div>' +
(R.alto ? '<div class="fs-al"><div><b>El uso está detenido</b><small>Lo detuvo ' + E(R.alto.por) + ', ' + fh(R.alto) + '. Nadie puede poner la firma ni el sello. Lo ya firmado sigue válido. Se vuelve a permitir en el SOC.</small></div></div>' : '') + '</div></div>';
  }
  function tGente() {
    return MG.lista('minmax(0,1.4fr) minmax(0,1.1fr) minmax(0,1fr) 150px', ['Persona', 'Qué firma', 'Su firma', ''], [{ n: R.legal || 'Representante legal', cargo: 'Representante legal', desde: R.rep ? R.rep.desde.f : '', rep: 1 }].concat(R.gente).map(function (g) { return '<div class="g-f" style="cursor:default"><div class="g-n">' + MP.carpeta(g.desde ? 'ok' : 'ojo') + '<div><b>' + E(g.n) + '</b><small>' + (E(g.cargo) || 'sin cargo todavía') + '</small></div></div>' + MG.ce('Qué firma', g.rep ? 'Contratos y certificados' : 'Sus propuestas') + MG.ce('Su firma', g.desde ? tag('ok', 'Guardada', 'el ' + fe(g.desde)) : tag('warn', 'No la ha puesto', g.rep ? '' : 'no puede enviar propuestas')) + '<div class="g-ac">' + (g.rep ? b('Ver', 'irrep', '', 'ojo') : g.desde ? '' : b('Pedírsela', 'pidea', 'pri', 'whatsapp', g.n)) + '</div></div>'; })) + '<p class="fs-pn">Cada asesor pone y cambia su firma y su cargo en «Mi perfil». Desde aquí se ve quién la tiene, pero nadie puede poner ni cambiar la de otro.</p>';
  }
  function kp(x) { return x.tipo + '|' + x.ref; }
  function bp(k) { return R.por.filter(function (x) { return kp(x) === k; })[0]; }
  function tPor() {
    var ms = Object.keys(S.m);
    return MG.lista('22px minmax(0,1.5fr) minmax(0,1.1fr) minmax(0,1fr) 250px', ['', 'Documento', 'Firma que lleva', 'Situación', ''], R.por.map(function (x) { var d = doc(x.tipo), p = x.tipo === 'propuesta', k = kp(x); return '<div class="g-f con' + (S.m[k] ? ' on' : '') + '" data-fila="p|' + E(k) + '">' + (x.puede ? '<input class="ck" type="checkbox" data-a="marca" data-d="' + E(k) + '"' + (S.m[k] ? ' checked' : '') + ' aria-label="Marcar ' + E(x.num) + '">' : '<span class="ck"></span>') + '<div class="g-n">' + MP.hoja('ambar', ic(d.i, 16)) + '<div>' + MG.nombre(x.cli || x.num, 'p|' + k) + '<small>' + d.n + ' ' + E(x.num) + '</small></div></div>' + MG.ce('Firma', p ? (E(x.de) || 'Sin asesor') + '<small>solo esa persona</small>' : d.f === 'rep' ? 'Representante legal<small>y sello</small>' : 'Solo el sello') + MG.ce('Situación', (x.cambio ? 'Cambió después de firmarse' : 'Listo para firmar') + (x.des ? '<small>desde el ' + fe(x.des) + '</small>' : '')) + '<div class="g-ac">' + b('Ver', 'vp', '', 'ojo', k) + (x.puede ? b(d.f === 'rep' ? 'Firmar y sellar' : 'Sellar', 'fi', 'pri', 'lapiz', k) : p && !x.mia ? b('Recordarle', 'rec', '', 'whatsapp', k) : p ? b('Firmar', 'vp', 'pri', 'lapiz', k) : '') + '</div></div>'; }), 'No hay nada esperando firma.') + MG.marcados(ms.length, b('Firmar y sellar', 'fiV', '', 'lapiz'));
  }
  var RK = { todos: function () { return 1; }, rep: function (x) { return x.tipo !== 'propuesta'; }, ase: function (x) { return x.tipo === 'propuesta'; }, an: function (x) { return x.estado !== 'vigente'; } };
  function nom(x) { return x.papel === 'sello' ? 'ECOVSA' : x.de; }
  function est(x) { return !x.intacta ? tag('bad', 'Alterada', 'no coincide con el registro') : x.estado === 'vigente' ? tag('ok', 'Vigente') : tag('bad', x.estado === 'reemplazada' ? 'Reemplazada' : 'Anulada'); }
  function tReg() {
    var C = [['todos', 'Todas'], ['rep', 'Del representante'], ['ase', 'De asesores'], ['an', 'Anuladas']].map(function (c) { return [c[0], c[1], R.registro.filter(RK[c[0]]).length]; }).concat([['env', 'Envíos al representante', R.envios.length], ['ent', 'Entradas y cambios', R.bitacora.length]]), BA = (R.integra ? '' : MG.aviso('El registro no está completo: alguien borró o cambió un renglón. Avisa al administrador.')) + '<div class="g-bar">' + MG.chips(C, S.ch) + '<span class="sp"></span>' + b('Bajar en Excel', 'xls', '', 'bajar') + '</div>';
    if (S.ch === 'env') return BA + MG.lista('minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,.7fr) minmax(0,1fr)', ['Constancia', 'Período', 'Documentos', 'Enviada por correo'], R.envios.map(function (x) { return '<div class="g-f" style="cursor:default"><div class="g-n">' + MP.hoja(x.estado === 'aceptado' ? 'ok' : 'rojo', ic('correo', 16)) + '<div><b>' + E(x.id) + '</b><small>a ' + E(x.para) + '</small></div></div>' + MG.ce('Período', fe(x.desde) + '<small>al ' + fe(x.hasta) + '</small>') + MG.ce('Documentos', x.n) + MG.ce('Enviada', x.estado === 'aceptado' ? fh(x.cu) + '<small>' + E(x.motivo) + '</small>' : tag('bad', x.estado === 'fallido' ? 'No salió' : 'Sin confirmar', E(x.motivo))) + '</div>'; }), 'Todavía no se le ha mandado el registro.');
    if (S.ch === 'ent') return BA + MG.lista('minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr)', ['Qué pasó', 'Quién', 'Cuándo y dónde'], R.bitacora.map(function (x) { var m = x.tipo === 'mal'; return '<div class="g-f" style="cursor:default"><div class="g-n">' + MP.hoja(m ? 'rojo' : 'azul', ic(m ? 'alerta' : x.tipo === 'ent' ? 'candado' : x.tipo === 'env' ? 'correo' : 'lapiz', 16)) + '<div><b>' + E(x.que) + '</b>' + (x.det ? '<small>' + E(x.det) + '</small>' : '') + '</div></div>' + MG.ce('Quién', E(x.por)) + MG.ce('Cuándo', fh(x.cu) + (x.equipo ? '<small>' + E(x.equipo) + '</small>' : '')) + '</div>'; }));
    return BA + MG.lista('minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.1fr) minmax(0,.7fr) 90px', ['Documento', 'En nombre de', 'Quién la puso', 'Estado', ''], R.registro.filter(RK[S.ch]).map(function (x) { var d = doc(x.tipo), k = 'r|' + x.id; return '<div class="g-f" data-fila="' + E(k) + '"><div class="g-n">' + MP.hoja(x.estado === 'vigente' ? 'ok' : 'rojo', ic(d.i, 16)) + '<div>' + MG.nombre(x.cli || x.num, k) + '<small>' + d.n + ' ' + E(x.num) + '</small></div></div>' + MG.ce('En nombre de', E(nom(x)) + (x.papel === 'sello' ? '<small>solo el sello</small>' : '')) + MG.ce('La puso', E(x.por) + '<small>' + fh(x) + '</small>') + MG.ce('Estado', est(x)) + '<div class="g-ac">' + b('Ver', 'vr', '', 'ojo', x.id) + '</div></div>'; }), 'Todavía no se ha firmado nada.');
  }

  /* ── el candado: se abre con la contraseña y se cierra solo ── */
  var ABIERTO = false, FIN = 0, VISTO = 0, PING = 0, MIN = 5, CAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2"/></svg>';
  function sigue() { if (!ABIERTO) return; FIN = Date.now() + MIN * 60000; if (Date.now() - VISTO > 210000 && !PING) { PING = 1; pide('sigue').then(function () { PING = 0; }, function () { PING = 0; }); } }
  function cierra(t) { if (!ABIERTO) return; ABIERTO = false; LL = ''; R = null; S.m = {}; S.pv = null; clearTimeout(TMR); MG.cerrarVisor(); MK.cerrarLado(); MK.cerrarHoja(); N(document.querySelectorAll('.fdg')).forEach(function (v) { if (v.cierra) v.cierra(true); }); if (EL && EL.isConnected && EL.querySelector('.fs-t')) candado(); if (t) dile(t); }
  function candado() {
    var q = YO || {}; EL.innerHTML = '<div class="fs-ca"><form class="card" novalidate><span class="fs-ci">' + CAND + '</span><h2>Firmas y sello</h2><p>Esta parte está protegida. Escribe tu contraseña para abrirla.</p><div class="fs-qu"><b>' + E(q.nombre || '') + '&nbsp;</b><small>' + (ROL[q.rol] || '&nbsp;') + '</small></div><label class="lb" for="fs-cl">TU CONTRASEÑA</label><input class="in" id="fs-cl" type="password" autocomplete="off" maxlength="200" aria-describedby="fs-er"><p class="msgerr" id="fs-er" role="alert"></p><button class="btn pri" type="submit">' + CAND + ' <span>Abrir</span></button><small>La misma con la que entras al sistema. Cada entrada y cada intento fallido quedan en el registro.</small></form></div>';
    var f = EL.querySelector('form'), i = f.querySelector('input'), er = f.querySelector('.msgerr'), bt = f.querySelector('.btn'), va = 0; if (innerWidth > 900) i.focus({ preventScroll: true });
    var mal = function (t) { er.textContent = t; i.value = ''; if (i.isConnected) i.focus(); i.classList.remove('fs-no'); void i.offsetWidth; i.classList.add('fs-no'); };
    if (!YO) MK.api('api_firmasSello', MK.pin, 'quien').then(function (r) { if (!r || !r.ok) { er.textContent = (r && r.error) || 'No se pudo abrir.'; return; } YO = r; if (!f.isConnected) return; f.querySelector('.fs-qu b').textContent = r.nombre; f.querySelector('.fs-qu small').textContent = ROL[r.rol] || ''; if (r.sinClave) er.textContent = r.sinClave; }, function () { er.textContent = 'Sin conexión. Esta parte necesita señal.'; });
    f.onsubmit = function (e) {
      e.preventDefault(); if (va) return; if (!i.value) return mal('Escribe tu contraseña.'); va = 1; er.textContent = ''; bt.disabled = true; bt.querySelector('span').textContent = 'Abriendo…';
      pide('abrir', { clave: i.value }).then(function (r) { va = 0; bt.disabled = false; bt.querySelector('span').textContent = 'Abrir'; if (!f.isConnected) { LL = ''; R = null; return; } if (!r.ok) return mal(r.error || 'No se pudo abrir.'); i.value = ''; ABIERTO = true; sigue(); rep(); }, function () { va = 0; bt.disabled = false; bt.querySelector('span').textContent = 'Abrir'; er.textContent = 'Sin conexión. Esta parte necesita señal.'; });
    };
  }
  ['pointerdown', 'keydown', 'input'].forEach(function (x) { document.addEventListener(x, sigue, true); });
  setInterval(function () { if (!ABIERTO) return; if (!EL || !EL.isConnected || !EL.querySelector('.fs-t')) return cierra(''); var q = Math.max(0, Math.round((FIN - Date.now()) / 1000)), r = $('fs-re'); if (!q) return cierra('Se bloqueó sola por falta de uso.'); if (r) r.textContent = Math.floor(q / 60) + ':' + ('0' + q % 60).slice(-2); }, 1000);
  addEventListener('pagehide', function () { ABIERTO = false; LL = ''; R = null; if (EL && EL.isConnected && EL.querySelector('.fs-t')) EL.innerHTML = ''; });
  addEventListener('pageshow', function (e) { if (e.persisted && EL && EL.isConnected && !EL.innerHTML) candado(); });

  /* lo más delicado vuelve a pedir la contraseña. va(clave) promete la respuesta del servidor; bien(r) sigue */
  function otra(t, x, va, bien, campos) {
    var c = MK.hoja('<h2>' + t + '</h2><p class="muted small">' + x + '</p>' + (campos || '') + '<label class="lb" for="fs-o">TU CONTRASEÑA</label><input class="in" id="fs-o" type="password" autocomplete="off" maxlength="200"><div class="msgerr" id="fs-oe" role="alert"></div><div class="pie"><button class="btn" id="fs-on">Cancelar</button><button class="btn pri" id="fs-os">Confirmar</button></div>'), i = $('fs-o'), ok = $('fs-os'), er = $('fs-oe'), q = 0;
    var si = function () {
      if (q) return; if (!i.value) { er.textContent = 'Escribe tu contraseña.'; i.focus(); return; } q = 1; ok.disabled = true; ok.textContent = 'Guardando…'; er.textContent = '';
      va(i.value).then(function (r) { q = 0; if (!r.ok) { if (r.bloqueada || !i.isConnected) return; ok.disabled = false; ok.textContent = 'Confirmar'; er.textContent = r.error || 'No se pudo.'; if (r.claveMala) { i.value = ''; i.focus(); } return; } MK.cerrarHoja(); rep(); MG.repanel(); ajusta(); if (bien) bien(r); }, function () { q = 0; if (!i.isConnected) return; ok.disabled = false; ok.textContent = 'Confirmar'; er.textContent = 'Sin conexión. No se supo si se guardó.'; });
    };
    (c.querySelector('input,textarea') || i).focus(); i.onkeydown = function (e) { if (e.key === 'Enter') si(); }; ok.onclick = si; $('fs-on').onclick = function () { MK.cerrarHoja(); };
  }
  /* cambia el contenido de una caja: lo viejo se va, la caja crece o encoge suave y lo nuevo entra */
  function cambia(c, va) {
    if (QT || !c.animate) { va(); return Promise.resolve(); } var h = c.offsetHeight;
    return c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished.then(function (x) {
      va(); x.cancel(); var n = c.offsetHeight; c.style.overflow = 'hidden';
      return c.animate([{ height: h + 'px', opacity: 0, transform: 'translateY(8px)' }, { height: n + 'px', opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' }).finished;
    }).catch(function () {}).then(function () { c.style.overflow = ''; });
  }

  /* ── los dos diseños del sello, en grande y puestos en el contrato ── */
  function sellos() {
    var V = S.pv = JSON.parse(JSON.stringify(R.sello)), c = MK.hoja('<div class="fs-ss"><h2>Diseño del sello</h2><p class="muted small">Dos modelos, los dos con QR. Toca uno para verlo puesto en el contrato. Sale nítido a cualquier tamaño, también impreso.</p><div class="fs-gs" role="radiogroup" aria-label="Diseño"></div><p class="fs-dx"></p><div class="fs-op"><div><label class="lb">TINTA</label><div class="fs-ti" role="radiogroup" aria-label="Tinta">' + Object.keys(SELLOS.T).map(function (k) { return '<button type="button" role="radio" data-ti="' + k + '"><i style="background:var(' + SELLOS.T[k][1] + ')"></i>' + SELLOS.T[k][0] + '</button>'; }).join('') + '</div></div><div class="fs-fi2"><div><b>Número y fecha</b><small>Cada sello sale distinto: copiado en otra hoja, se nota.</small></div><button type="button" class="fs-sw" role="switch" id="fs-da" aria-label="Número y fecha en el sello"><i></i></button></div><div><label class="lb" for="fs-tz">TAMAÑO</label><input type="range" id="fs-tz" min="95" max="155" step="5" value="' + V.tam + '"></div></div><div class="fs-vt"><label class="lb">ASÍ SALE EN EL CONTRATO</label><small class="fs-hi">Arrastra el sello al lugar que quieras</small></div>' + marco(doc('contrato'), 1, 'fs-ms') + '<div class="pie"><button class="btn" id="fs-sc">Cancelar</button><button class="btn pri" id="fs-sb">Usar este diseño</button></div></div>', { ancha: 1 });
    var q = function (x) { return c.querySelector(x); }, G = q('.fs-gs');
    G.innerHTML = ['rqr', 'qr'].map(function (k) { return '<button type="button" role="radio" data-sk="' + k + '"><span><img alt=""></span><b>' + SELLOS.D[k].n + '</b>' + (R.sello.k === k ? '<em>En uso</em>' : '') + '</button>'; }).join('');
    function ve(m) {
      N(G.children).forEach(function (x) { var k = x.dataset.sk; x.setAttribute('aria-checked', k === V.k); x.querySelector('img').src = SELLOS.pon(k, { dat: V.dat, tin: V.tin, cod: 'EJEM-PL02' }); }); N(c.querySelectorAll('[data-ti]')).forEach(function (x) { x.setAttribute('aria-checked', x.dataset.ti === V.tin); });
      q('.fs-dx').textContent = SELLOS.D[V.k].x; q('#fs-da').setAttribute('aria-checked', !!V.dat); q('#fs-ms .fs-es1').innerHTML = pie(doc('contrato'), 1); ajusta(); var i = q('#fs-ms .sl-se');
      if (m && !QT && i.animate) i.animate([{ opacity: 0, scale: 1.6 }, { opacity: .86, scale: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.2,.4,1)' });
    }
    c.onclick = function (e) { var x = e.target.closest('[data-sk],[data-ti],#fs-da'); if (!x || S.pv !== V) return; if (x.dataset.sk) V.k = x.dataset.sk; else if (x.dataset.ti) V.tin = x.dataset.ti; else V.dat = V.dat ? 0 : 1; ve(1); };
    q('#fs-sc').onclick = function () { MK.cerrarHoja(); S.pv = null; rep(); }; q('#fs-tz').oninput = function () { V.tam = +this.value; ve(); };
    q('#fs-sb').onclick = function () { c.onclick = null; S.pv = null; otra('Cambiar el diseño del sello', 'Sale en los documentos que se firmen desde ahora. Los de antes no cambian.', function (k) { return pide('diseno', { clave: k, k: V.k, tin: V.tin, dat: V.dat, tam: V.tam, pos: V.pos }); }, function () { dile('Sello guardado.'); }); };
    ve(); setTimeout(ajusta, 60);
  }

  /* ── el enlace del representante: va por WhatsApp, por correo o por los dos, y la clave se dice por llamada ── */
  function contacto(luego) {
    otra('Celular y correo del representante', 'A este celular va el enlace y a este correo, el registro de lo firmado en su nombre. Escríbelos con cuidado.', function (k) { return pide('contacto', { clave: k, cel: $('fs-ct').value, correo: $('fs-co').value }); }, function () { dile('Guardado.'); if (luego) luego(); },
      '<label class="lb" for="fs-ct">CELULAR</label><input class="in" id="fs-ct" type="tel" inputmode="tel" maxlength="20" value="' + E(R.contacto.cel) + '" placeholder="6000-0000"><label class="lb" for="fs-co">CORREO</label><input class="in" id="fs-co" type="email" maxlength="120" value="' + E(R.contacto.correo) + '" placeholder="nombre@empresa.com">');
  }
  function enlace() {
    if (!R.contacto.cel || !R.contacto.correo) return contacto(enlace); if (!R.personas.some(function (p) { return p.cont || p.cert; })) return dile('Primero marca, en «Quién puede ponerla», a las personas que él va a autorizar.');
    var V = { wa: 1, co: 1, ve: 'wa' }, FO = { wa: { n: 'WhatsApp', d: R.contacto.cel, i: 'whatsapp' }, co: { n: 'Correo', d: R.contacto.correo, i: 'correo' } }, K = ''; MK.hoja('<div id="fs-pz"></div>'); var P = $('fs-pz');
    function msj(k) { return k === 'wa' ? '<p class="fs-gl">Hola. Para guardar su firma en el sistema de ECOVSA abra este enlace desde su teléfono. Es personal y vence en 48 horas.<br><u>ecovsaapp.com/FirmaRepresentante…</u></p>' : '<div class="fs-ml"><header><img alt="" src="ecovsa-emblema.png"><div><b>Guarde su firma en ECOVSA</b><small>De ' + MK.NOREPLY + '</small></div></header><p>ECOVSA le pide guardar su firma para los contratos y certificados. Toma menos de dos minutos.</p><span>Poner mi firma</span><small>Es personal y vence en 48 horas.</small></div>'; }
    function boton() { var n = V.wa + V.co, x = $('fs-en'); x.disabled = !n || !$('fs-ek').value; x.innerHTML = ic('enlace', 15) + '<span>' + (n === 2 ? 'Enviar por los dos' : V.wa ? 'Enviar por WhatsApp' : V.co ? 'Enviar por correo' : 'Escoge una forma') + '</span>'; $('fs-nt').textContent = n ? [V.co && 'El correo sale solo.', V.wa && 'WhatsApp se abre con el mensaje listo para que toques enviar.'].filter(Boolean).join(' ') : 'Marca al menos una forma de envío.'; }
    function vista(k) { if (V.ve === k) return; V.ve = k; N(P.querySelectorAll('[data-ve]')).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.ve === k); }); cambia($('fs-vi'), function () { $('fs-vi').innerHTML = msj(V.ve); }); }
    function escoge(mal) {
      P.innerHTML = '<h2>Enlace para ' + E(R.legal) + '</h2><p class="muted small">Marca por dónde se lo mandas. Es el mismo enlace: abre el que le quede más fácil.' + (R.rep ? ' Su firma de hoy sirve hasta que guarde los cambios.' : '') + '</p><div class="fs-fo">' + ['wa', 'co'].map(function (k) { return '<button type="button" role="checkbox" aria-checked="' + !!V[k] + '" data-fo="' + k + '"><i>' + ic(FO[k].i, 19) + '</i><span><b>' + FO[k].n + '</b><small>' + E(FO[k].d) + '</small></span><em>' + ic('check', 13) + '</em></button>'; }).join('') + '</div>' +
        '<div class="fs-vt"><label class="lb">ASÍ LE LLEGA</label><div class="fs-sg">' + ['wa', 'co'].map(function (k) { return '<button type="button" data-ve="' + k + '" aria-pressed="' + (V.ve === k) + '">' + FO[k].n + '</button>'; }).join('') + '</div></div><div id="fs-vi">' + msj(V.ve) + '</div><p class="muted small" id="fs-nt"></p><label class="lb" for="fs-ek">TU CONTRASEÑA</label><input class="in" id="fs-ek" type="password" autocomplete="off" maxlength="200"><div class="msgerr" id="fs-ee" role="alert">' + E(mal || '') + '</div><div class="pie"><button class="btn" id="fs-ca">Cancelar</button><button class="btn pri" id="fs-en"></button></div>'; boton();
      N(P.querySelectorAll('[data-fo]')).forEach(function (x) { x.onclick = function () { var k = x.dataset.fo; V[k] = V[k] ? 0 : 1; x.setAttribute('aria-checked', !!V[k]); boton(); if (V[k]) vista(k); else if (V[k === 'wa' ? 'co' : 'wa']) vista(k === 'wa' ? 'co' : 'wa'); }; });
      N(P.querySelectorAll('[data-ve]')).forEach(function (x) { x.onclick = function () { vista(x.dataset.ve); }; }); var i = $('fs-ek'); i.oninput = boton; i.onkeydown = function (e) { if (e.key === 'Enter' && !$('fs-en').disabled) manda(); };
      $('fs-ca').onclick = function () { MK.cerrarHoja(); }; $('fs-en').onclick = manda;
    }
    function manda() {
      var i = $('fs-ek'), x = $('fs-en'), k = i.value, W = V.wa ? window.open('', '_blank') : null; x.disabled = true; x.innerHTML = '<span>Preparando…</span>';   /* la ventana se abre con el toque; si no, el navegador la bloquea */
      if (W) try { W.opener = null; W.document.write('<p style="font:16px system-ui;padding:24px">Abriendo WhatsApp…</p>'); } catch (e) {}
      var no = function (t) { if (W) W.close(); if (!P.isConnected) return; escoge(t); $('fs-ek').focus(); };
      pide('enlace', { clave: k, wa: !!V.wa, co: !!V.co }).then(function (r) {
        if (!r.ok) return no(r.error || 'No se pudo.'); K = r.enlaceNuevo; rep(); if (W) W.location = waLink(K); if (!V.co) return cambia(P, function () { clave(r); });
        cambia(P, function () { P.innerHTML = '<div id="fs-ev" style="min-height:290px"></div>'; }).then(function () { return MK.saleCorreo($('fs-ev'), { titulo: 'Enviando el correo…', para: FO.co.d, queda: true, seguir: 'Seguir con WhatsApp', manda: function () { var s = r.correoSale; r.correoSale = null; return s ? Promise.resolve(s) : Promise.resolve({ ok: false, error: 'Manda otro enlace para intentarlo otra vez' }); } }); }).then(function () { setTimeout(function () { if (P.isConnected) cambia(P, function () { clave(r); }); }, QT ? 0 : 650); });
      }, function () { no('Sin conexión. No se mandó nada.'); });
    }
    function waLink(k) { var n = k.cel.replace(/\D/g, ''); if (n.length === 8) n = '507' + n; return 'https://wa.me/' + n + '?text=' + encodeURIComponent('Hola. Para guardar su firma en el sistema de ECOVSA abra este enlace desde su teléfono. Es personal y vence en 48 horas.\n' + k.url); }
    function clave(r) {
      P.innerHTML = '<h2>Ahora dile la clave por llamada</h2><div class="fs-he">' + ['wa', 'co'].filter(function (k) { return V[k]; }).map(function (k) { return '<span>' + ic('check', 13) + (k === 'wa' ? 'WhatsApp abierto con el mensaje' : 'Correo enviado') + '</span>'; }).join('') + '</div><div class="fs-cv" aria-label="Clave ' + K.seis.split('').join(' ') + '">' + K.seis.split('').map(function (n, i) { return '<b style="animation-delay:' + (i * 55 + 120) + 'ms">' + n + '</b>'; }).join('') + '</div><ul class="fs-rg"><li>El sistema crea una clave distinta para cada enlace. Él no tiene que recordarla. Solo se muestra ahora.</li><li>No va en el mensaje ni en el correo: sin ella, el enlace no abre aunque otra persona lo reciba.</li><li>Sirve una sola vez, vence en 48 horas y se bloquea al quinto intento.</li></ul><div class="pie">' + (V.wa ? '<a class="btn" id="fs-wa" target="_blank" rel="noopener" href="' + E(waLink(K)) + '">Abrir WhatsApp otra vez</a>' : '') + '<button class="btn pri" id="fs-li">Ya se la dije</button></div>';
      $('fs-li').onclick = function () { K = ''; MK.cerrarHoja(); rep(); };
    }
    escoge();
  }

  function rep() {
    if (!EL || !EL.isConnected) return; if (!ABIERTO || !R) return candado(); S.pv = null; var faltan = R.gente.filter(function (g) { return !g.desde; }).length, hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' }).slice(0, 7), mes = R.registro.filter(function (x) { return x.f.slice(0, 7) === hoy; }).length, TB = [['docs', 'Documentos'], ['rep', 'Representante y sello'], ['gente', 'Firmantes'], ['por', 'Por firmar', R.por.length], ['reg', 'Registro']];
    Object.keys(S.m).forEach(function (k) { var x = bp(k); if (!x || !x.puede) delete S.m[k]; });
    EL.innerHTML = '<div class="sec-h"><div><h2>Firmas y sello</h2><p style="display:block">Qué documentos de Mercadeo se firman, de quién es la firma, quién puede poner el sello y todo lo que se ha firmado.</p></div><div class="fs-bl"><small>Se bloquea sola en <b id="fs-re">' + MIN + ':00</b></small><button type="button" class="btn sm" data-a="bloq">' + CAND + '<span>Bloquear ahora</span></button></div></div>' +
      '<div class="g-cifras fs-cf"><button type="button" data-cif="por" class="' + (S.t === 'por' ? 'on' : '') + '"><b>' + R.por.length + '</b><span>Por firmar</span><small>contratos, certificados y propuestas</small></button><button type="button" data-cif="reg" class="' + (S.t === 'reg' ? 'on' : '') + '"><b>' + mes + '</b><span>Firmas puestas</span><small>este mes</small></button><button type="button" data-cif="gente" class="' + (S.t === 'gente' ? 'on ' : '') + (faltan ? 'rj' : '') + '"><b>' + faltan + '</b><span>Sin su firma</span><small>personas que no la han puesto</small></button></div>' +
      '<div class="mp-tabs fs-t">' + TB.map(function (x) { return '<button type="button" data-tab="' + x[0] + '" aria-pressed="' + (S.t === x[0]) + '" class="' + (S.t === x[0] ? 'on' : '') + '">' + x[1] + (x[2] ? '<span class="cnt">' + x[2] + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      (R.alto ? MG.aviso('El uso de la firma del representante y del sello está detenido.', R.admin ? b('Abrir en el SOC', 'soc') : '') : '') + '<div class="fs-cu">' + { docs: tDocs, rep: tRep, gente: tGente, por: tPor, reg: tReg }[S.t]() + '</div>'; ajusta();
    var r = $('fs-tam'); if (r) { r.oninput = function () { R.sello.tam = +r.value; $('fs-mu').firstElementChild.innerHTML = pie(doc('contrato'), 1); ajusta(); }; r.onchange = function () { guardaLugar({ tam: +r.value }); }; }
    var m = $('ajMenu'), mo = m && m.querySelector('.on'); if (mo && m.scrollWidth > m.clientWidth) m.scrollLeft = mo.offsetLeft - m.offsetLeft - 14;
    var t = EL.querySelector('.fs-t'), o = t.querySelector('.on'); if (t.scrollWidth > t.clientWidth) t.scrollLeft = o.offsetLeft - t.offsetLeft - 14;
  }

  /* ── panel de un documento ── */
  function pDoc(id) { S.d = id; MG.panel(function () {
    if (!R) return ''; var d = doc(S.d), c = cf(d.id), A = R.admin; if (!c) return '<h2>' + d.n + '</h2><p class="su">' + d.x + '</p>' + (d.id === 'propuesta' ? '<dl class="g-dl"><dt>Quién firma</dt><dd>El asesor de la propuesta</dd><dt>Cuándo</dt><dd>Antes de enviarla</dd></dl>' : '');
    return '<h2>' + d.n + '</h2><p class="su">' + d.x + '</p><dl class="g-dl"><dt>Quién firma</dt><dd>' + QF[d.f] + '</dd><dt>Sello</dt><dd>Sí, el de la empresa</dd><dt>Cuándo</dt><dd>' + d.c + '</dd></dl><h3>Así sale</h3>' + marco(d, 0) + b('Ver la hoja completa', 'hoja', '', 'ojo', d.id) +
      '<div class="fs-fi2"><div><b>' + (R.alto ? 'Detenido' : c.on ? 'Encendido' : 'Apagado') + '</b><small>' + (c.on ? 'Si el documento cambia después, la firma deja de valer y se pide otra vez.' : 'Mientras esté apagado, sale como hoy: se imprime y se firma a mano.') + ' Se cambia solo en el SOC.</small></div>' + (A ? b('Abrir en el SOC', 'soc', '', 'candado') : '') + '</div>';
  }); ajusta(); setTimeout(ajusta, 320); }
  function br(id) { return R.registro.filter(function (x) { return x.id === id; })[0]; }
  function pReg(id) { MG.panel(function () {
    var x = R && br(id); if (!x) return ''; var d = doc(x.tipo), rp = x.tipo !== 'propuesta';
    return '<h2>' + E(x.cli || x.num) + '</h2><p class="su">' + d.n + ' ' + E(x.num) + ' ' + est(x) + '</p>' + (x.estado !== 'vigente' ? '<div class="g-no">' + ic('alerta', 15) + '<span>' + E(x.motivo) + (x.anulada ? ' ' + E(x.anuladaPor) + ', ' + fh(x.anulada) + '.' : '') + '</span></div>' : '') + '<h3>Firma</h3><dl class="g-dl"><dt>En nombre de</dt><dd>' + E(nom(x)) + '</dd><dt>La puso</dt><dd>' + E(x.por) + ', con su contraseña</dd><dt>Cuándo</dt><dd>' + fh(x) + '</dd><dt>Sello</dt><dd>' + (rp ? 'Sí' : 'No') + '</dd>' + (x.equipo ? '<dt>Equipo</dt><dd>' + E(x.equipo) + '</dd>' : '') + (x.codigo ? '<dt>Código</dt><dd>' + E(x.codigo) + '</dd>' : '') + '</dl><div class="g-acc" style="margin-top:16px">' + b('Ver el documento', 'vr', '', 'ojo', x.id) + (x.codigo ? b('Lo que abre el QR', 'qr', '', 'qr', x.codigo) : '') + (rp && x.estado === 'vigente' && R.admin ? b('Anular', 'anula', 'rj', '', x.id) : '') + '</div>';
  }); }

  /* ── poner la firma: la misma ventana de la propuesta ── */
  function firma(l) {
    l = l.filter(function (x) { return x && x.puede; }); if (!l.length) return; var t = l[0].tipo, d = doc(t), n = l.length, so = d.f !== 'rep', que = t === 'contrato' ? 'contrato' : 'certificado'; if (l.some(function (x) { return x.tipo !== t; })) return dile('Marca documentos del mismo tipo para firmarlos juntos.'); if (n > 30) return dile('Firma hasta 30 a la vez.'); MG.cerrarVisor();
    FIRMADIG.firmar({ titulo: (so ? 'Sellar ' : 'Firmar y sellar ') + (n > 1 ? n + ' ' + que + 's' : 'el ' + que), sub: n > 1 ? 'Revisa la lista antes de firmar.' : d.n + ' ' + l[0].num + ' para ' + String(l[0].cli).replace(/\.$/, '') + '.', docs: n > 1 ? l.map(function (x) { return { t: x.cli, d: x.num }; }) : null, mia: so ? { nombre: 'ECOVSA', cargo: 'Sello de la empresa', img: sel({ solo: 1 }) } : { nombre: R.rep.nombre, cargo: 'Representante legal', img: R.rep.img }, dice: 'La pones tú, ' + R.yo + (so ? '. ' : ', con la autorización ' + R.rep.comprobante + '. ') + 'Queda en el registro.', boton: so ? 'Sellar' : 'Firmar y sellar', manda: function (clave, bien, mal) {
      MK.api('api_firmasPoner', MK.pin, { tipo: t, docs: l.map(function (x) { return { ref: x.ref, huella: x.huella }; }), clave: clave }).then(function (r) { if (!r || !r.ok) { if (r && r.cambio) pide('ver'); return mal((r && r.error) || 'No se pudo firmar.', r && r.claveMala); } return pide('ver').then(function () {}, function () {}).then(function () { bien(function (v) { v.cierra(true); S.m = {}; rep(); if (n === 1) verDoc(l[0]); else dile(n + ' ' + que + 's listos. Ya se pueden enviar.'); }); }); }, function () { mal('No se supo si quedó firmado. Inténtalo otra vez: no firma doble.'); });
    } });
  }
  function wa(t) { window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); }
  function excel() {
    var c = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, L = S.ch === 'env' ? [['Constancia', 'Desde', 'Hasta', 'Documentos', 'Estado', 'Fecha', 'Hora', 'Motivo']].concat(R.envios.map(function (x) { return [x.id, x.desde, x.hasta, x.n, x.estado, x.cu.f, x.cu.h, x.motivo]; })) : S.ch === 'ent' ? [['Qué pasó', 'Detalle', 'Quién', 'Fecha', 'Hora', 'Equipo']].concat(R.bitacora.map(function (x) { return [x.que, x.det, x.por, x.cu.f, x.cu.h, x.equipo]; })) :
      [['Documento', 'Número', 'Cliente', 'En nombre de', 'La puso', 'Fecha', 'Hora', 'Estado', 'Motivo', 'Código']].concat(R.registro.filter(RK[S.ch]).map(function (x) { return [doc(x.tipo).n, x.num, x.cli, nom(x), x.por, x.f, x.h, x.estado, x.motivo, x.codigo]; }));
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + L.map(function (l) { return l.map(c).join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.href = u; a.download = 'Registro_de_firmas_' + new Date().toLocaleDateString('en-CA') + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); dile('Registro bajado. Se abre en Excel.');
  }
  function mandaReg() {
    var c = MK.hoja('<div id="fs-rg"><h2>Mandarle su registro</h2><p class="muted small">Le llega a ' + E(R.contacto.correo) + ' la lista de lo firmado en su nombre, con su constancia en PDF.</p><label class="lb">PERÍODO</label><div class="fs-sg" style="margin-bottom:14px">' + [['mes', 'Este mes'], ['ant', 'Mes pasado'], ['ano', 'Todo el año']].map(function (x, i) { return '<button type="button" data-pe="' + x[0] + '" aria-pressed="' + !i + '">' + x[1] + '</button>'; }).join('') + '</div><div class="pie"><button class="btn">Cancelar</button><button class="btn pri">Enviar</button></div></div>'), B = N(c.querySelectorAll('[data-pe]')), P = c.querySelector('#fs-rg'), z = c.querySelectorAll('.pie .btn'), k = 'mes';
    B.forEach(function (x) { x.onclick = function () { k = x.dataset.pe; B.forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); }; }); z[0].onclick = function () { MK.cerrarHoja(); };
    z[1].onclick = function () { cambia(P, function () { P.innerHTML = '<div id="fs-ev" style="min-height:290px"></div>'; }).then(function () { return MK.saleCorreo($('fs-ev'), { titulo: 'Enviando el registro…', hecho: 'Registro enviado', para: R.contacto.correo, manda: function () { return pide('registroManda', { p: k }).then(function (r) { return r.ok ? r.correoSale || { ok: false } : r; }); } }); }).then(function () { if (ABIERTO) rep(); }); };
  }
  function autoriza() { var a = R.autoriza; MK.hoja('<h2>Su autorización</h2><p class="muted small">' + E(a.nombre) + ', ' + fe(a.f) + ', ' + ho(a.h) + '. Comprobante ' + E(a.comprobante) + '</p><blockquote class="fs-cita">' + E(a.texto) + '</blockquote><label class="lb">PERSONAS AUTORIZADAS</label>' + a.personas.map(function (p) { return '<div class="fs-ni"><span>' + ic('persona', 17) + '</span><div><b>' + E(p.n) + '</b><small>' + [a.cont && p.cont && 'Contratos', a.cert && p.cert && 'Certificados'].filter(Boolean).join(' y ') + '</small></div></div>'; }).join('') + '<div class="pie"><button class="btn pri" onclick="MK.cerrarHoja()">Cerrar</button></div>'); }

  var acc = {
    aj: pDoc, hoja: verHoja, vp: function (k) { var x = bp(k); if (!x) return; if (x.tipo === 'propuesta' && x.mia) return window.open(x.url, '_blank', 'noopener'); verDoc(x); }, vr: function (id) { var x = br(id); if (x) verDoc(x); }, qr: function (c) { window.open('VerificarSello.html?c=' + encodeURIComponent(c.replace('-', '')), '_blank', 'noopener'); }, fi: function (k) { firma([bp(k)]); }, fiV: function () { firma(Object.keys(S.m).map(bp)); },
    marca: function (k) { if (S.m[k]) delete S.m[k]; else S.m[k] = 1; rep(); }, desmarca: function () { S.m = {}; rep(); }, irrep: function () { S.t = 'rep'; rep(); }, regv: function () { S.t = 'reg'; S.ch = 'env'; rep(); }, regm: function () { if (!R.contacto.correo) return contacto(mandaReg); mandaReg(); }, xls: excel, auto: autoriza, sello: sellos, pide: enlace, cto: function () { contacto(); },
    rec: function (k) { var x = bp(k); wa('Hola, ' + (x.de || '').split(' ')[0] + '. Falta tu firma en la propuesta ' + x.num + ' para ' + x.cli + '. Ábrela y fírmala: ' + new URL(x.url, location.href).href); }, pidea: function (n) { wa('Hola, ' + n.split(' ')[0] + '. Falta que guardes tu firma en el sistema de ECOVSA. Entra, toca tu nombre y abre «Mi perfil». Sin ella no puedes enviar propuestas.'); },
    anu: function () { hazlo('anularEnlace', {}, 'El enlace y su clave dejaron de servir.'); },
    soc: function () { location.href = 'Configuracion.html#fis'; }, bloq: function () { cierra('Bloqueada.'); },
    anula: function (id) { var x = br(id); otra('Anular la firma', doc(x.tipo).n + ' ' + E(x.num) + '. Quien escanee su sello verá que está anulado.', function (k) { return pide('anular', { clave: k, id: id, motivo: $('fs-mo').value }); }, function () { dile('Firma anulada.'); }, '<label class="lb" for="fs-mo">MOTIVO</label><textarea class="in" id="fs-mo" rows="2" maxlength="300"></textarea>'); },
    pon: function (x) { var p = x.split('|'); if (p[0] === 'lado') { R.sello.lado = p[1]; R.sello.pos = {}; rep(); guardaLugar({ lado: p[1] }); } else if (p[0] === 'avisa' && p[1] !== R.avisa) hazlo('avisa', { cada: p[1] }, 'Guardado.'); }
  };
  window.SECFIRMAS = function (el) {
    EL = el; if (ABIERTO) { ABIERTO = false; LL = ''; R = null; S.m = {}; S.pv = null; }   /* cada vez que se entra, se pide la contraseña */
    MG.pagina({ rep: rep, acc: acc, tab: function (t) { S.t = t; S.m = {}; rep(); }, cif: function (t) { S.t = t; rep(); }, chip: function (c) { S.ch = c; rep(); }, q: function () {}, fila: function (id) { var i = id.indexOf('|'), k = id.slice(i + 1); if (i === 1 && id[0] === 'p') acc.vp(k); else if (i === 1 && id[0] === 'r') pReg(k); else pDoc(id); } }); rep();
  };
})();
