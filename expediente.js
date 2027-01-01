/* Expediente del cliente: la carpeta con su perfil y todos sus documentos.
   La usa la ficha (MerCliente.html). Los datos vienen de api_expedienteCliente. */
(function () {
  'use strict';
  var X = null, CLI = null, OP = {}, CARP = '';
  var E = function (s) { return MK.esc(s); }, IC = function (n, s) { return MK.ic(n, s); };
  var $ = function (i) { return document.getElementById(i); };
  var ICO = { perfil: 'persona', legales: 'edificio', comercial: 'contrato', certificados: 'sello', pagos: 'billete', otros: 'clip' };
  function peso(kb) { return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB'; }
  function fch(f) { return f ? MK.fechaCorta(String(f).slice(0, 10)) : ''; }
  function docs() { return X.docs || []; }
  function hay(d) { return d.estado === 'guardado' || d.estado === 'vivo'; }
  function por(id) { return docs().filter(function (d) { return d.id === id; })[0]; }

  function estilos() {
    if ($('exp-css')) return;
    var s = document.createElement('style'); s.id = 'exp-css';
    s.textContent = '' +
      '.exp-v{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px;margin-top:12px}.exp-p{background:var(--line2);border-radius:12px;padding:16px;display:grid;place-items:center;min-height:300px}' +
      '.exp-p.vis{padding:0;overflow:hidden;align-content:center;min-height:340px}.exp-p.vis.pags{display:block;max-height:62vh;overflow:auto;padding:10px}.exp-p.vis canvas{display:block;width:100%;height:auto;background:#fff;box-shadow:0 1px 5px rgba(10,25,50,.16);margin:0 0 10px}.exp-p.vis img{display:block;max-width:100%;max-height:62vh}.exp-p.vis iframe{width:100%;height:56vh;border:0;background:#fff}.exp-p.vis>p{padding:20px;text-align:center;color:var(--muted);font-size:13.5px}' +
      '.exp-d .cl button.it{width:100%;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}.exp-d .cl button.it[aria-pressed="true"] b{color:var(--navy2);text-decoration:underline;text-underline-offset:3px}' +
      '.exp-p .hj-p{background:#fff;color:#1b2940;width:100%;max-width:330px;aspect-ratio:8.5/11;padding:22px 20px;box-shadow:0 6px 20px rgba(10,25,50,.14);font-size:11px;overflow:hidden}.exp-p .hj-p.perf{aspect-ratio:auto;min-height:400px}' +
      '.exp-p .hj-p h5{margin:0 0 3px;font-size:14px;color:#14306b}.exp-p .hj-p p{margin:0 0 12px;color:#66758c}.exp-p .hj-p s{display:block;height:6px;border-radius:3px;background:#e6ebf2;margin:9px 0}.exp-p .hj-p dl{display:grid;grid-template-columns:92px minmax(0,1fr);gap:6px 8px;margin:0}.exp-p .hj-p dt{color:#66758c}.exp-p .hj-p dd{margin:0;font-weight:600;overflow-wrap:anywhere}' +
      '.exp-d .cl .it{grid-template-columns:82px minmax(0,1fr)}.exp-ck{display:grid;gap:2px;margin:10px 0}.exp-ck label{display:flex;gap:10px;align-items:center;min-height:42px;border-bottom:1px solid var(--line2);font-size:13.5px;cursor:pointer}.exp-ck label:last-child{border:0}.exp-ck input{width:18px;height:18px;accent-color:var(--navy2);flex:none}.exp-ck span{flex:1}.exp-ck small{color:var(--muted)}' +
      '@media(max-width:900px){.exp-v{grid-template-columns:minmax(0,1fr)}.exp-p{min-height:0}}';
    document.head.appendChild(s);
  }

  /* la tarjeta */
  function cargar(cli, op) {
    CLI = cli; OP = op || {}; estilos();
    var el = $('hj-exp'); if (!el) return;
    if (X && X.id === cli.id) pintar(); else el.innerHTML = HOJAS.tit('Documentos', 'Buscando…');
    MK.api('api_expedienteCliente', MK.pin, cli.id).then(function (r) {
      if (!$('hj-exp') || CLI !== cli) return;
      if (!r || !r.ok) { $('hj-exp').innerHTML = '<div class="aviso rj">' + E((r && r.error) || 'No se pudo abrir el expediente.') + '</div>'; return; }
      X = r; pintar();
    }, function (e) { if ($('hj-exp')) $('hj-exp').innerHTML = '<div class="aviso rj">' + E(e.message) + '</div>'; });
  }
  /* se pone al día callada: solo se vuelve a pintar si llegó o cambió algo */
  function refresca() {
    if (!CLI || !X) return; var cli = CLI;
    MK.api('api_expedienteCliente', MK.pin, cli.id).then(function (r) { if (r && r.ok && CLI === cli && JSON.stringify(r) !== JSON.stringify(X)) { X = r; pintar(); } }, function () {});
  }
  function pintar() {
    var el = $('hj-exp'); if (!el || !X) return;
    var D = docs(), G = D.filter(hay), faltan = D.filter(function (d) { return !hay(d); }), kb = G.reduce(function (s, d) { return s + (d.kb || 0); }, 0);
    var ult = G.map(function (d) { return d.fecha || ''; }).sort().pop();
    var rev = D.filter(function (d) { return d.estado === 'revisar'; }).length, fal = faltan.length - rev;
    el.innerHTML = HOJAS.tit('Documentos', [G.length + ' guardados', rev ? rev + ' por revisar' : '', fal ? fal + ' por completar' : '', !faltan.length ? 'completo' : '', peso(kb)].filter(Boolean).join(' · '), HOJAS.bot('Descargar', 'bajar', 'data-x="bajar"') + HOJAS.bot('Imprimir', 'imprimir', 'data-x="imprimir"') + (X.puede ? HOJAS.bot('Subir', 'subir', 'data-x="subir"') + ((X.pedibles || []).length ? HOJAS.bot('Pedir al cliente', 'whatsapp', 'data-x="pedir"', 'pri') : '') : '')) + llegaron() +
      '<div class="h-op dc" role="group" aria-label="Carpetas">' + bot('', 'Todo', G.length, 'carpeta', false) +
      X.carpetas.map(function (c) { var L = D.filter(function (d) { return d.carpeta === c[0]; }); return L.length ? bot(c[0], c[1], L.filter(hay).length, ICO[c[0]], L.some(function (d) { return !hay(d); })) : ''; }).join('') + '</div>' + lista();
    el.onclick = clic; miniaturas(el);
    try { window.dispatchEvent(new CustomEvent('expe:listo', { detail: X })); } catch (e) {}
  }
  function bot(id, n, c, ic, falta) { return '<button type="button" data-c="' + id + '" aria-pressed="' + (CARP === id) + '">' + E(n) + (falta ? '<i title="Falta algo"></i>' : '') + '<em>' + c + '</em></button>'; }
  function pedible(d) { return (X.pedibles || []).some(function (p) { return p[0] === d.tipo; }); }
  function porque(d) { return d.estado !== 'pedido' ? d.detalle || 'Falta' : d.reabrir ? 'El enlace venció y el cliente pidió que se lo abran de nuevo' : d.cerrado ? 'Se le pidió ' + MK.cuando(String(d.pedido).slice(0, 10)) + ' y su enlace ya venció sin que lo subiera' : d.detalle || 'Se lo pidieron por el enlace ' + MK.cuando(String(d.pedido).slice(0, 10)) + (d.vence ? '. Lo puede subir hasta el ' + MK.fechaCorta(d.vence) : ''); }
  function lista() {
    var F = docs().filter(function (d) { return !hay(d) && d.estado !== 'revisar' && (!CARP || CARP === d.carpeta); }), G = docs().filter(function (d) { return hay(d) && (!CARP || CARP === d.carpeta); });
    return (F.length ? '<section class="h-se h-fal">' + F.map(function (d) { var ped = d.estado === 'pedido';
      return '<div class="h-f">' + HOJAS.cir(ICO[d.carpeta], d.cerrado ? 'bad' : 'warn') + '<div><b>' + E(d.nombre) + (d.renueva ? ' renovado' : '') + '</b><small>' + E(porque(d)) + '</small></div>' + (!X.puede ? '' : btn('subir', d, 'Subirlo yo') + (pedible(d) ? btn('pedir', d, ped ? 'Recordárselo' : 'Pedir al cliente', 'whatsapp') : '')) + '</div>'; }).join('') + '</section>' : '') +
      (G.length ? '<div class="h-pap">' + G.map(papel).join('') + '</div>' : HOJAS.vac('carpeta', 'Todavía no hay nada guardado aquí'));
  }
  function btn(a, d, t, ic) { return '<button class="' + (ic ? 'h-b' : 'h-ln') + '" data-a="' + a + '" data-d="' + E(d.id) + '">' + (ic ? IC(ic, 17) + '<span>' + t + '</span>' : t) + '</button>'; }
  /* lo que el cliente subió por su enlace y espera que lo revisen */
  function llegaron() {
    var L = docs().filter(function (d) { return d.estado === 'revisar'; }); if (!L.length) return '';
    return '<section class="h-se h-lle"><h3>Llegó por el enlace del cliente</h3>' + L.map(function (d) { return '<div class="h-f">' + HOJAS.cir(ICO[d.carpeta], 'info') + '<div><b>' + E(d.nombre) + '</b><small>Lo subió el cliente ' + E(MK.cuando(String(d.fecha).slice(0, 10))) + ' · ' + peso(d.kb || 0) + (d.renueva ? ' · es el renovado' : '') + '</small></div>' + (X.puede ? btn('revisar', d, 'Revisar', 'ojo') : btn('ver', d, 'Ver', 'ojo')) + '</div>'; }).join('') + '</section>';
  }

  /* ── pedirle documentos al cliente: se abre su enlace y sale el mensaje ── */
  function pedibles() { return (X.pedibles || []).map(function (p) { var L = docs().filter(function (d) { return d.tipo === p[0]; }); return { id: p[0], n: p[1], tiene: L.filter(hay)[0], va: L.filter(function (d) { return !hay(d); })[0] }; }); }
  function pedir(ids) {
    var P = pedibles(); if (!P.length) { MK.aviso('La carga de documentos por el cliente está apagada en Configuración › Funciones.'); return; }
    if (ids) { manda(P.filter(function (p) { return ids.indexOf(p.id) >= 0; })); return; }
    var di = function (p) { var v = p.va; return v && v.estado === 'revisar' ? 'Llegó, por revisar' : v && v.estado === 'pedido' ? 'Ya se le pidió' : p.tiene ? 'Ya está, del ' + fch(p.tiene.fecha) + '. Pedir el renovado' : 'Falta'; };
    MK.hoja('<h2>Pedir documentos al cliente</h2><p class="small muted">Él los sube desde su enlace, en el celular. Aquí llegan para revisarlos y quedan guardados en su carpeta.</p><div class="exp-ck">' +
      P.map(function (p) { return '<label><input type="checkbox" value="' + E(p.id) + '"' + (p.va && p.va.estado !== 'revisar' ? ' checked' : '') + '><span>' + E(p.n) + '</span><small>' + E(di(p)) + '</small></label>'; }).join('') +
      '</div><div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="ep-ok">' + IC('whatsapp', 15) + 'Preparar el mensaje</button></div>');
    var ck = [].slice.call(document.querySelectorAll('.exp-ck input')), ok = $('ep-ok'), ve = function () { ok.disabled = !ck.some(function (z) { return z.checked; }); };
    ck.forEach(function (i) { i.onchange = ve; }); ve();
    ok.onclick = function () { var s = ck.filter(function (z) { return z.checked; }).map(function (z) { return z.value; }); MK.cerrarHoja(); manda(P.filter(function (p) { return s.indexOf(p.id) >= 0; })); };
  }
  /* el servidor contesta con la carpeta entera: así nunca queda a medias */
  function nuevo(q) { if (!q || !q.ok || !X || q.id !== CLI.id) return false; X = q; pintar(); return true; }
  function manda(P, motivo) {
    if (!P.length) return;
    MK.api('api_expedientePedir', MK.pin, CLI.id, P.map(function (p) { return p.id; })).then(function (r) {
      if (!r || !r.ok) { MK.aviso((r && r.error) || 'No se pudo abrir el enlace del cliente.'); return; }
      var ids = P.map(function (p) { return p.id; }), n = P.map(function (p) { return p.n; }).join(', ');
      FR.escribir('Documentos', 'Revisar si mandó: ' + n, 3, 'Buen día. ' + (motivo ? 'Revisamos su ' + n + ' y necesitamos que lo vuelva a subir: ' + motivo + '.' : 'Para tener su expediente al día en ECOVSA necesitamos: ' + n + '.') + '\n\nLo puede subir desde su celular, con una foto o un PDF, en su enlace:\n' + r.enlace + '\n\nGracias.', function () {
        /* solo cuenta como pedido si el mensaje salió */
        MK.api('api_expedientePedido', MK.pin, CLI.id, ids).then(function (q) { nuevo(q); }, function () {});
      }, r.enlace);
    }, function (e) { MK.aviso('Sin conexión: ' + e.message); });
  }

  /* ── revisar lo que llegó, con los datos de la ficha al lado ── */
  var COMPARA = { 'aviso operacion': ['Razón social', 'RUC', 'Región'], 'cedula representante': ['Contacto', 'Razón social'], 'registro publico': ['Razón social', 'RUC'] };
  function revisar(d) {
    var V = X.perfil.datos.filter(function (k) { return (COMPARA[d.tipo] || ['Razón social']).indexOf(k[0]) >= 0; });
    MK.hoja('<h2>Revisar: ' + E(d.nombre) + '</h2><p class="small muted">' + E(CLI.nombre) + ' · lo subió el cliente ' + E(MK.cuando(String(d.fecha).slice(0, 10))) + '</p><div class="exp-v"><div class="exp-p vis" id="ex-vis"></div><div class="exp-d"><div class="dgrp" style="margin-top:0">COMPARE CON LA FICHA</div><dl class="h-dl">' +
      V.map(function (k) { return '<div><dt>' + E(k[0]) + '</dt><dd>' + E(k[1] || 'Sin dato') + '</dd></div>'; }).join('') + '</dl><p class="pista">Al aceptarlo queda guardado en su carpeta. No se borra.</p></div></div>' +
      '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cerrar</button><button class="btn" id="er-no">' + IC('renovar', 15) + 'Pedir que lo suba otra vez</button><button class="btn pri" id="er-si">' + IC('check', 15) + 'Aceptar y guardar</button></div>', { ancha: true });
    var cu = document.querySelector('.hoja.si>.cuerpo'); if (cu) cu.classList.add('ancha');
    visor($('ex-vis'), d);
    $('er-si').onclick = function () { decide(d, 'aceptar', '', this); };
    $('er-no').onclick = function () {
      MK.hoja('<h2>Pedir otra vez: ' + E(d.nombre) + '</h2><p class="small muted">El cliente lee este motivo en su enlace.</p><label class="lb" for="er-m">QUÉ LE FALTA</label><input class="in" id="er-m" autofocus placeholder="Ej.: no se lee la fecha; falta la otra cara"><div id="er-x" class="small" style="margin-top:8px;color:var(--bad)"></div><div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="er-ok">Preparar el mensaje</button></div>');
      $('er-ok').onclick = function () { var m = $('er-m').value.trim(); if (!m) { $('er-x').textContent = 'Escriba el motivo: lo lee el cliente.'; return; } decide(d, 'rechazar', m, this); };
    };
  }
  function decide(d, q, m, b) {
    MK.ocupado(b, true);
    MK.api('api_expedienteRevisar', MK.pin, CLI.id, d.id, q, m).then(function (r) {
      MK.ocupado(b, false); if (!r || !r.ok) { MK.aviso((r && r.error) || 'No se pudo.'); return; }
      MK.cerrarHoja(); nuevo(r); MK.cambio({ tipo: 'documento' });
      if (q === 'aceptar') MK.aviso('Guardado en la carpeta del cliente'); else manda([{ id: d.tipo, n: d.nombre }], m);
    }, function (e) { MK.ocupado(b, false); MK.aviso('Sin conexión: ' + e.message); });
  }
  /* el archivo de verdad: la foto, o las páginas del PDF dibujadas aquí (en el celular un PDF dentro de la página no se ve bien) */
  function visor(el, d, pieza) {
    if (!el) return; el.className = 'exp-p vis'; el.innerHTML = '<p>Abriendo el documento…</p>'; var T = el._t = (el._t || 0) + 1, sigue = function () { return el._t === T && document.body.contains(el); };
    var mal = function (t) { if (sigue()) { el.className = 'exp-p vis'; el.innerHTML = '<p>' + E(t) + '</p>'; } };
    MK.api('api_expedienteArchivo', MK.pin, CLI.id, d.id, 'ver', pieza || '').then(function (r) {
      if (!sigue()) return;
      if (!r || !r.ok || !r.url) { mal((r && (r.error || r.almacenError)) || 'No se pudo abrir.'); return; }
      if (r.fuera) { el.innerHTML = '<p>Está guardado en otro lugar.<br><a class="h-b" style="margin-top:12px" target="_blank" rel="noopener" href="' + E(r.url) + '">' + IC('enlace', 17) + '<span>Abrirlo</span></a></p>'; return; }
      if (/^image\//i.test(r.mime)) { el.innerHTML = '<img alt="' + E(d.nombre) + '">'; var im = el.firstChild; im.onerror = function () { mal('La foto no se pudo abrir.'); }; im.src = r.url; return; }
      if (/pdf/i.test(r.mime)) { pdfEn(el, r.url, sigue); return; }
      el.innerHTML = '<p>Este tipo de archivo no se ve aquí. Use «Descargar» para abrirlo.</p>';
    }, function () { mal('Sin conexión.'); });
  }
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  function carga(v, u) { return window[v] ? Promise.resolve() : new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = CDN + u; s.onload = ok; s.onerror = function () { mal(new Error('Sin conexión para abrir el PDF.')); }; document.head.appendChild(s); }); }
  function abrePdf(url) { return carga('pdfjsLib', 'pdf.js/3.11.174/pdf.min.js').then(function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.js/3.11.174/pdf.worker.min.js'; return window.pdfjsLib.getDocument(url).promise; }); }
  function pdfEn(el, url, sigue) {
    abrePdf(url).then(function (doc) {
      if (!sigue()) return; el.innerHTML = ''; el.className = 'exp-p vis pags'; var cad = Promise.resolve(), n = Math.min(doc.numPages, 12);
      for (var i = 1; i <= n; i++) (function (k) { cad = cad.then(function () { return sigue() && doc.getPage(k); }).then(function (pg) { if (!pg) return; var v = pg.getViewport({ scale: 1.4 }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; el.appendChild(c); return pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; }); })(i);
      return cad.then(function () { if (sigue() && doc.numPages > n) el.insertAdjacentHTML('beforeend', '<p>Son ' + doc.numPages + ' páginas. Descárguelo para verlas todas.</p>'); });
    }).catch(function () { if (sigue()) { el.className = 'exp-p vis'; el.innerHTML = '<iframe title="Documento"></iframe>'; el.firstChild.src = url; } });
  }
  /* cada documento, como la hoja que es: se toca para verlo; imprimir y descargar están debajo */
  function papel(d) {
    var b = function (a, t, ic) { return '<button class="h-mi" data-a="' + a + '" data-d="' + E(d.id) + '" title="' + t + '" aria-label="' + t + ': ' + E(d.nombre) + '">' + IC(ic, 17) + '</button>'; }, v = (d.versiones || []).length;
    return '<article><button type="button" class="pg" data-a="ver" data-d="' + E(d.id) + '" aria-label="Ver ' + E(d.nombre) + '">' + (reservado(d) ? ejemplo(d) : MINI[llave(d)] ? real(MINI[llave(d)]) : '<span class="ho ' + E(d.carpeta) + '"' + (puedeMini(d) ? ' data-m="' + E(d.id) + '"' : '') + '><u></u><s></s><s></s><s></s><s></s><s></s><i>' + IC(ICO[d.carpeta] || 'clip', 22) + '</i></span>') + (v > 1 ? '<em>' + v + ' versiones</em>' : '') + '</button>' +
      '<div class="tx"><b>' + E(d.nombre) + '</b><small>' + E(d.estado === 'vivo' ? 'Siempre al día' : [fch(d.fecha), d.etiqueta].filter(Boolean).join(' · ') || d.detalle || '') + '</small>' + (/El cliente/.test(((d.versiones || [])[0] || [])[2] || '') ? '<small>Lo subió el cliente</small>' : '') + '</div><div class="ac">' + (d.pagina ? b('ver', 'Ver e imprimir', 'imprimir') : d.enlace ? b('ver', 'Abrir', 'enlace') : b('imprimir', 'Imprimir', 'imprimir') + b('bajar', 'Descargar', 'bajar')) + '</div></article>';
  }
  function clic(e) {
    var c = e.target.closest('[data-c]'); if (c) { CARP = c.getAttribute('data-c'); pintar(); return; }
    var x = e.target.closest('[data-x]'); if (x) { var q = x.getAttribute('data-x'); if (q === 'subir') OP.subir(); else if (q === 'pedir') pedir(); else armar(q); return; }
    var a = e.target.closest('[data-a]'); if (a) accion(a.getAttribute('data-a'), por(a.getAttribute('data-d')), a);
  }
  function accion(q, d, btn) {
    if (!d) return;
    if (q === 'revisar') revisar(d);
    else if (q === 'pedir') pedir([d.tipo]);
    else if (q === 'ver') ver(d);
    else if (q === 'subir') OP.subir(d);
    else archivo(d, q, btn);
  }
  /* descargar o imprimir un solo documento */
  function archivo(d, q, b, pieza) {
    if (d.id === 'perfil') { junta(['perfil'], q, b); return; }
    MK.ocupado(b, true, '…');
    MK.api('api_expedienteArchivo', MK.pin, CLI.id, d.id, q, pieza || '').then(function (r) {
      if (!r || !r.ok || !r.url) throw new Error((r && (r.error || r.almacenError)) || 'No se pudo abrir el archivo.');
      if (q === 'bajar') { baja(r.url, r.nombre); return; }
      return fetch(r.url).then(function (z) { if (!z.ok) throw new Error('No se pudo traer el archivo.'); return z.blob(); }).then(function (bl) { return /pdf/i.test(r.mime) ? bl : enHoja(bl); }).then(imprime);
    }).then(function () { MK.ocupado(b, false); }, function (e) { MK.ocupado(b, false); MK.aviso(e.message || 'Sin conexión'); });
  }
  function baja(u, n) { var a = document.createElement('a'); a.href = u; a.download = n || ''; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  function imprime(blob) {
    var u = URL.createObjectURL(blob), f = $('ex-print'); if (f) f.remove(); f = document.createElement('iframe'); f.id = 'ex-print'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    f.onload = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { window.open(u, '_blank'); } }; f.src = u; document.body.appendChild(f);
  }
  /* ver un documento, con sus versiones y sus movimientos */
  function ver(d) {
    if (d.pagina) { if (window.VR) VR.abrir(d.pagina, d.nombre, CLI.nombre); else window.open(d.pagina, '_blank', 'noopener'); return; }
    var V = d.versiones || [], H = d.historia || [], PZ = '', per = d.id === 'perfil';
    var hoja = per ? '<div class="hj-p perf"><h5>' + E(X.perfil.nombre) + '</h5><p>Perfil del cliente</p><dl>' + X.perfil.datos.map(function (k) { return '<dt>' + E(k[0]) + '</dt><dd>' + E(/^\d{4}-\d{2}-\d{2}$/.test(k[1] || '') ? MK.fecha(k[1]) : k[1] || 'Sin dato') + '</dd>'; }).join('') + '</dl></div>' : '';
    MK.hoja('<h2>' + E(d.nombre) + '</h2><p class="small muted">' + E(CLI.nombre) + '</p><div class="exp-v"><div class="exp-p' + (per ? '' : ' vis') + '" id="ex-vis">' + hoja + '</div><div class="exp-d">' +
      (V.length ? '<div class="dgrp" style="margin-top:0">' + (V.length > 1 ? 'VERSIONES · TOQUE UNA PARA VERLA' : 'VERSIONES') + '</div><div class="cl">' + V.map(function (v, i) { var t = V.length > 1 && v[3]; return '<' + (t ? 'button type="button" aria-pressed="' + !i + '" data-v="' + E(v[3]) + '"' : 'div') + ' class="it"><span class="f">' + E(fch(v[1])) + '</span><div><b>' + E(v[0]) + '</b><div class="muted small">' + E(v[2]) + '</div></div></' + (t ? 'button' : 'div') + '>'; }).join('') + '</div>' : '') +
      (H.length ? '<div class="dgrp"' + (V.length ? '' : ' style="margin-top:0"') + '>MOVIMIENTOS</div><div class="cl">' + H.map(function (h) { return '<div class="it"><span class="f">' + E(fch(h[0])) + '</span><div>' + E(h[1]) + '</div></div>'; }).join('') + '</div>' : '') +
      (per ? '<p class="pista">Se arma con los datos de la ficha. Si cambia un dato allá, cambia aquí.</p>' : '') + '</div></div>' +
      '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cerrar</button>' + (d.estado === 'revisar' ? '' : (X.puede && !per ? '<button class="btn" id="ev-s">' + IC('subir', 15) + 'Subir versión nueva</button>' : '') +
      (d.enlace ? '' : (per ? '' : '<button class="btn" id="ev-a">' + IC('enlace', 15) + 'Abrir aparte</button>') + '<button class="btn" id="ev-i">' + IC('imprimir', 15) + 'Imprimir</button><button class="btn pri" id="ev-b">' + IC('bajar', 15) + 'Descargar</button>')) + '</div>', { ancha: true });
    if (!per) visor($('ex-vis'), d);
    [].forEach.call(document.querySelectorAll('.exp-d [data-v]'), function (b) { b.onclick = function () { [].forEach.call(document.querySelectorAll('.exp-d [data-v]'), function (z) { z.setAttribute('aria-pressed', z === b); }); PZ = b.getAttribute('data-v'); visor($('ex-vis'), d, PZ); }; });
    if ($('ev-s')) $('ev-s').onclick = function () { OP.subir(d); };
    if ($('ev-a')) $('ev-a').onclick = function () { aparte(d, PZ); };
    if ($('ev-i')) $('ev-i').onclick = function () { archivo(d, 'imprimir', this, PZ); };
    if ($('ev-b')) $('ev-b').onclick = function () { archivo(d, 'bajar', this, PZ); };
  }
  /* en su propia pestaña, solo si alguien lo pide */
  function aparte(d, pieza) {
    var w = window.open('', '_blank'); if (!w) { MK.aviso('El navegador bloqueó la ventana. Permita las ventanas emergentes para esta página.'); return; }
    MK.api('api_expedienteArchivo', MK.pin, CLI.id, d.id, 'ver', pieza || '').then(function (r) { if (!r || !r.ok || !r.url) throw new Error((r && (r.error || r.almacenError)) || 'No se pudo abrir el archivo.'); try { w.opener = null; } catch (e) {} w.location.href = r.url; }).catch(function (e) { w.close(); MK.aviso(e.message || 'Sin conexión'); });
  }

  /* ── miniaturas: la primera página de verdad. Se hacen de dos en dos y solo de lo que está a la vista; quedan guardadas mientras la carpeta siga abierta ── */
  var MINI = {}, MAL = {}, FILA = [], VAN = 0, OJO = null, AN = 816;
  function llave(d) { return [CLI.id, d.pagina || d.pieza || d.id, d.fecha || '', d.etiqueta || '', d.id === 'perfil' ? JSON.stringify(X.perfil) : ''].join('|'); }
  /* abrir un contrato sin número se lo asigna: ese no se dibuja solo */
  function puedeMini(d) { return !reservado(d) && !MAL[llave(d)] && !d.enlace && (d.id === 'perfil' || !!d.pieza || (!!d.pagina && !(d.tipo === 'contrato' && d.nombre === 'Contrato ' + d.id.slice(5)))); }
  /* los documentos legales traen datos personales: la tarjeta lleva un dibujo de ejemplo y el archivo no se pide hasta que alguien lo abre */
  function reservado(d) { return d.carpeta === 'legales'; }
  function ejemplo(d) {
    var r = function (x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, 4) + '" class="' + (c || 'l') + '"/>'; }, ced = /cedula/.test(d.tipo), s;
    if (ced) s = r(0, 0, 300, 34, 'n') + r(18, 13, 120, 8, 'b') + '<rect x="18" y="54" width="84" height="104" rx="8" class="c"/><circle cx="60" cy="92" r="19" class="a"/><path d="M26 158c0-26 15-38 34-38s34 12 34 38z" class="a"/>' + r(122, 58, 60, 6, 's') + r(122, 72, 150, 10) + r(122, 96, 48, 6, 's') + r(122, 110, 118, 10) + r(122, 134, 54, 6, 's') + r(122, 148, 92, 10);
    else s = '<circle cx="150" cy="44" r="19" class="c"/><circle cx="150" cy="44" r="10" class="a"/>' + r(75, 76, 150, 11, 'n') + r(105, 96, 90, 7, 's') +
      (d.tipo === 'registro publico' ? [124, 142, 160, 178, 196, 214, 232, 250].map(function (y, i) { return r(34, y, i % 4 === 3 ? 150 : 232, 7); }).join('') : [126, 158, 190, 222].map(function (y) { return r(34, y, 70, 6, 's') + r(34, y + 12, 232, 9); }).join(''));
    return '<span class="ho ej' + (ced ? ' ced' : '') + '"><svg viewBox="0 0 300 ' + (ced ? 178 : 388) + '" aria-hidden="true">' + s + '</svg><i>' + IC('candado', 19) + '</i></span>';
  }
  function real(m) { return '<span class="ho real">' + (m.u ? '<img alt=""' + (m.a ? ' class="ac"' : '') + ' src="' + m.u + '">' : '<iframe sandbox="" tabindex="-1" aria-hidden="true" scrolling="no" srcdoc="' + E(m.h) + '"></iframe>') + '</span>'; }
  function miniaturas(el) {
    FILA = []; if (OJO) OJO.disconnect(); escala(el);
    OJO = new IntersectionObserver(function (L) { L.forEach(function (x) { if (!x.isIntersecting) return; OJO.unobserve(x.target); FILA.push(x.target); }); sigueMini(); }, { rootMargin: '120px' });
    [].forEach.call(el.querySelectorAll('[data-m]'), function (z) { OJO.observe(z); });
  }
  function escala(el) { [].forEach.call(el.querySelectorAll('.ho.real iframe'), function (f) { f.style.transform = 'scale(' + (f.parentNode.clientWidth / AN) + ')'; }); }
  addEventListener('resize', function () { var el = $('hj-exp'); if (el) escala(el); });
  function sigueMini() {
    while (VAN < 2 && FILA.length) (function (z) {
      var d = document.body.contains(z) && por(z.getAttribute('data-m')); if (!d) return; var k = llave(d);
      if (MINI[k]) { pon(z, MINI[k]); return; } VAN++;
      hazMini(d).then(function (m) { MINI[k] = m; var el = $('hj-exp'), y = document.body.contains(z) ? z : el && X && X.id === CLI.id && [].filter.call(el.querySelectorAll('[data-m]'), function (q) { return q.getAttribute('data-m') === d.id; })[0]; if (y && por(d.id) && llave(por(d.id)) === k) pon(y, m); }, function () { MAL[k] = 1; }).then(function () { VAN--; sigueMini(); });
    })(FILA.shift());
  }
  function pon(z, m) { var c = document.createElement('div'); c.innerHTML = real(m); var n = c.firstChild, pg = z.parentNode; pg.replaceChild(n, z); escala(pg); }
  function hazMini(d) {
    if (d.id === 'perfil') return Promise.resolve({ h: '<!doctype html><html><head>' + LETRA + '<style>body{margin:0;padding:70px 64px;font:27px Archivo,sans-serif;color:#1b2940}h1{margin:0;font-size:46px;line-height:1.15;color:#14306b}p{margin:8px 0 44px;color:#66758c}dl{display:grid;grid-template-columns:220px 1fr;gap:20px;margin:0}dt{color:#66758c}dd{margin:0;font-weight:600;overflow-wrap:anywhere}</style></head><body><h1>' + E(X.perfil.nombre) + '</h1><p>Perfil del cliente</p><dl>' + X.perfil.datos.map(function (k) { return '<dt>' + E(k[0]) + '</dt><dd>' + E(k[1] || 'Sin dato') + '</dd>'; }).join('') + '</dl></body></html>' });
    if (d.pagina) return dePagina(d.pagina);
    return MK.api('api_expedienteArchivo', MK.pin, CLI.id, d.id, 'ver', '').then(function (r) {
      if (!r || !r.ok || !r.url || r.fuera) throw new Error('sin archivo');
      if (/^image\//i.test(r.mime)) return fetch(r.url).then(function (z) { if (!z.ok) throw new Error('no bajó'); return z.blob(); }).then(chica);
      if (/pdf/i.test(r.mime)) return primera(r.url);
      throw new Error('no se dibuja');
    }).then(function (q) { return { u: q.u, a: q.a }; });
  }
  var LETRA = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&display=swap">';
  function chica(bl) { return new Promise(function (ok, mal) { var u = URL.createObjectURL(bl), im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = 340; c.height = Math.max(1, Math.round(im.naturalHeight * 340 / im.naturalWidth)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok({ u: c.toDataURL('image/jpeg', .82), a: c.width > c.height }); }; im.onerror = function () { URL.revokeObjectURL(u); mal(new Error('foto')); }; im.src = u; }); }
  function primera(url) {
    return abrePdf(url).then(function (doc) { return doc.getPage(1).then(function (pg) { var v = pg.getViewport({ scale: 340 / pg.getViewport({ scale: 1 }).width }), c = document.createElement('canvas'), x; c.width = v.width; c.height = v.height; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return pg.render({ canvasContext: x, viewport: v }).promise.then(function () { var u = c.toDataURL('image/jpeg', .85); doc.destroy(); return { u: u, a: c.width > c.height }; }); }); });
  }
  /* una hoja que arma el sistema: se abre escondida, se le toma la copia ya dibujada (sin programas) y se cierra */
  function dePagina(url) {
    return new Promise(function (ok, mal) {
      var f = document.createElement('iframe'), t0 = Date.now(), t, fin = function (e, m) { clearInterval(t); f.remove(); if (e) mal(new Error(e)); else ok(m); };
      f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + AN + 'px;height:1056px;border:0;visibility:hidden'; f.src = url; document.body.appendChild(f);
      t = setInterval(function () {
        if (Date.now() - t0 > 20000) { fin('tardó'); return; }
        try {
          var D = f.contentDocument, h = D && D.getElementById('hoja'), a = D && D.getElementById('app'), v = D && D.getElementById('aviso'); if (!h || !a) return;
          if (a.style.display === 'none') { if (v && v.textContent && !/^\s*Cargando/.test(v.textContent)) fin('no abre'); return; }
          if (h.textContent.trim().length < 60) return;
          var c = h.cloneNode(true), G = h.querySelectorAll('canvas'); [].forEach.call(c.querySelectorAll('canvas'), function (q, i) { var im = D.createElement('img'); im.src = G[i].toDataURL(); im.style.cssText = q.style.cssText; im.width = G[i].width; q.parentNode.replaceChild(im, q); });
          [].forEach.call(c.querySelectorAll('script'), function (s) { s.remove(); });
          var css = [].map.call(D.querySelectorAll('style,link[rel="stylesheet"]'), function (s) { return s.outerHTML; }).join('');
          fin('', { h: '<!doctype html><html lang="es"><head><base href="' + E(D.baseURI) + '">' + css + '<style>html,body{background:#fff!important;margin:0!important;padding:0!important;min-height:0!important;overflow:hidden!important}.no-imprimir{display:none!important}.hoja{margin:0!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}*{animation:none!important;transition:none!important}</style></head><body class="' + E(D.body.className) + '"><div id="app">' + c.outerHTML + '</div></body></html>' });
        } catch (e) { fin('no se pudo'); }
      }, 150);
    });
  }
  /* imprimir o descargar el expediente: se elige qué va */
  function armar(q) {
    var L = X.carpetas.map(function (c) { return [c[0], c[1], docs().filter(function (d) { return d.carpeta === c[0] && hay(d) && !d.pagina && !d.enlace; }).length]; }).filter(function (c) { return c[2]; }), ap = docs().filter(function (d) { return d.pagina; }).length;
    MK.hoja('<h2>' + (q === 'imprimir' ? 'Imprimir' : 'Descargar') + ' el expediente</h2><p class="small muted">' + E(CLI.nombre) + '. Sale en un solo PDF, con portada e índice.</p><div class="exp-ck">' +
      L.map(function (c) { return '<label><input type="checkbox" value="' + c[0] + '"' + ' checked' + '><span>' + E(c[1]) + '</span><small>' + c[2] + '</small></label>'; }).join('') + '</div>' +
      '<p class="pista">Los documentos siguen guardados en el sistema después de ' + (q === 'imprimir' ? 'imprimirlos' : 'descargarlos') + '.' + (ap ? ' Las propuestas, los contratos y los certificados que arma el sistema se imprimen desde su propia hoja.' : '') + '</p>' +
      '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="ex-ok">' + IC(q, 15) + (q === 'imprimir' ? 'Imprimir' : 'Descargar') + '</button></div>');
    var ck = [].slice.call(document.querySelectorAll('.exp-ck input')), ok = $('ex-ok');
    ck.forEach(function (i) { i.onchange = function () { ok.disabled = !ck.some(function (z) { return z.checked; }); }; });
    ok.onclick = function () { junta(ck.filter(function (z) { return z.checked; }).map(function (z) { return z.value; }), q, ok); };
  }
  /* el expediente en un solo PDF: portada con los datos, índice y los archivos, uno tras otro */
  function junta(carpetas, q, b) {
    MK.ocupado(b, true, b && b.classList.contains('h-mi') ? '…' : 'Armando…');
    MK.api('api_expedienteArmar', MK.pin, CLI.id, carpetas, q).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.error) || 'No se pudo armar.');
      return carga('PDFLib', 'pdf-lib/1.17.1/pdf-lib.min.js').then(function () { return pdfExp(r); });
    }).then(function (x) {
      MK.ocupado(b, false); if (b && b.id === 'ex-ok') MK.cerrarHoja();
      if (q === 'imprimir') imprime(x.blob); else { var u = URL.createObjectURL(x.blob); baja(u, x.nombre); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
      MK.aviso(x.mal.length ? 'No se pudo agregar: ' + x.mal.join(', ') : 'Listo: ' + x.paginas + (x.paginas === 1 ? ' página' : ' páginas'));
    }, function (e) { MK.ocupado(b, false); MK.aviso(e.message || 'Sin conexión'); });
  }
  function aJpg(blob) {
    return new Promise(function (ok, mal) { var u = URL.createObjectURL(blob), im = new Image(); im.onload = function () { var c = document.createElement('canvas'), x; c.width = im.naturalWidth; c.height = im.naturalHeight; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); URL.revokeObjectURL(u); c.toBlob(function (b) { b.arrayBuffer().then(ok, mal); }, 'image/jpeg', .88); }; im.onerror = function () { URL.revokeObjectURL(u); mal(new Error('imagen')); }; im.src = u; });
  }
  /* una foto sola, puesta en una hoja carta para imprimirla */
  function enHoja(blob) { return carga('PDFLib', 'pdf-lib/1.17.1/pdf-lib.min.js').then(function () { return window.PDFLib.PDFDocument.create(); }).then(function (pdf) { return agrega(pdf, blob, 'image').then(function () { return pdf.save(); }).then(function (y) { return new Blob([y], { type: 'application/pdf' }); }); }); }
  function agrega(pdf, blob, mime) {
    if (/pdf/i.test(mime)) return blob.arrayBuffer().then(function (buf) { return window.PDFLib.PDFDocument.load(buf, { ignoreEncryption: true }); }).then(function (src) { return pdf.copyPages(src, src.getPageIndices()); }).then(function (P) { P.forEach(function (p) { pdf.addPage(p); }); });
    return aJpg(blob).then(function (b) { return pdf.embedJpg(b); }).then(function (im) { var p = pdf.addPage([612, 792]), k = Math.min(576 / im.width, 756 / im.height); p.drawImage(im, { x: (612 - im.width * k) / 2, y: (792 - im.height * k) / 2, width: im.width * k, height: im.height * k }); });
  }
  function pdfExp(r) {
    var L = window.PDFLib, pdf, F, B, mal = [], NV = L.rgb(.08, .19, .42), GR = L.rgb(.36, .42, .5), TI = L.rgb(.11, .16, .24), LI = L.rgb(.87, .89, .93);
    var lim = function (t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, ''); };
    return L.PDFDocument.create().then(function (d) { pdf = d; pdf.setTitle('Expediente ' + r.empresa); pdf.setAuthor('ECOVSA'); return Promise.all([pdf.embedFont(L.StandardFonts.Helvetica), pdf.embedFont(L.StandardFonts.HelveticaBold)]); }).then(function (f) {
      F = f[0]; B = f[1]; var pg = pdf.addPage([612, 792]), y = 738;
      var corta = function (s, fu, z, w) { s = lim(s); while (s.length > 4 && fu.widthOfTextAtSize(s, z) > w) s = s.slice(0, -2); return s; };
      var t = function (s, x, o) { o = o || {}; var z = o.z || 10, fu = o.b ? B : F; pg.drawText(corta(s, fu, z, o.w || 566 - x), { x: x, y: y, size: z, font: fu, color: o.c || TI }); };
      var hoja = function (n) { if (y > n) return; pg = pdf.addPage([612, 792]); y = 738; };
      t('ECOVSA', 46, { z: 22, b: 1, c: NV }); t('EXPEDIENTE DEL CLIENTE', 440, { z: 9, b: 1, c: GR }); y -= 14; pg.drawLine({ start: { x: 46, y: y }, end: { x: 566, y: y }, thickness: 2, color: NV }); y -= 34; t(r.empresa, 46, { z: 18, b: 1 }); y -= 28;
      r.perfil.datos.forEach(function (k) { if (!k[1]) return; t(k[0].toUpperCase(), 46, { z: 7.5, b: 1, c: GR }); t(/^\d{4}-\d{2}-\d{2}$/.test(k[1]) ? MK.fecha(k[1]) : k[1], 190, { z: 10.5 }); y -= 8; pg.drawLine({ start: { x: 46, y: y }, end: { x: 566, y: y }, thickness: .5, color: LI }); y -= 14; });
      y -= 12; t(r.docs.length ? 'LO QUE TRAE ESTE EXPEDIENTE' : 'SOLO EL PERFIL', 46, { z: 8.5, b: 1, c: NV }); y -= 18;
      r.docs.forEach(function (d, i) { hoja(90); t((i + 1) + '.  ' + d.n, 56, { z: 10.5, b: 1, w: 270 }); t([d.fecha ? MK.fecha(d.fecha) : '', d.quien].filter(Boolean).join(' · '), 336, { z: 9, c: GR }); y -= 17; });
      if (r.aparte.length) { hoja(100); y -= 4; t('En su propia hoja del sistema: ' + r.aparte.join(', '), 56, { z: 9, c: GR }); y -= 15; }
      if (r.faltan.length) { hoja(90); t('Todavía faltan: ' + r.faltan.join(', '), 56, { z: 9, c: L.rgb(.54, .39, 0) }); }
      y = 52; t('Armado el ' + r.hecho + ' por ' + r.por + ' desde el sistema de ECOVSA.', 46, { z: 8, c: GR });
      return r.docs.reduce(function (c, d) { return c.then(function () { return d.url ? fetch(d.url).then(function (z) { if (!z.ok) throw new Error('no bajó'); return z.blob(); }).then(function (bl) { return agrega(pdf, bl, d.mime || bl.type); }) : Promise.reject(new Error('sin archivo')); }).catch(function () { mal.push(d.n); }); }, Promise.resolve());
    }).then(function () { return pdf.save(); }).then(function (b) { return { blob: new Blob([b], { type: 'application/pdf' }), paginas: pdf.getPageCount(), mal: mal, nombre: 'Expediente_' + String(r.empresa).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') + '.pdf' }; });
  }
  window.EXPE = { cargar: cargar, refresca: refresca, pedir: pedir, revisar: function (id) { var d = X && por(id); if (d) revisar(d); }, ver: function (id) { var d = X && por(id); if (d) ver(d); } };
})();
