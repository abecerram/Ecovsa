/* La propuesta se firma antes de enviarla. Se apoya en Propuesta.html (DATOS, pintar, pasoPrevio, cerrarPaso) y en firma-digital.js.
   Con un servidor que no manda la firma, la página queda como antes. */
(function () {
  'use strict';
  var PLUMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13 20h7"/></svg>', Q = FIRMADIG.quieto, E = FIRMADIG.E, seguirCon = null;
  function F() { return (window.DATOS && DATOS.firma) || null; }
  function firmada() { var f = F(); return !!(f && f.estado === 'firmada'); }
  function h12(h) { var n = Number(String(h).slice(0, 2)); return (n % 12 || 12) + String(h).slice(2) + (n < 12 ? ' a. m.' : ' p. m.'); }
  /* la firma en su línea de la hoja, o el botón para firmar */
  function enHoja(nueva) {
    var f = F(), L = document.querySelector('.firma .lin'), v = document.getElementById('fp'); if (v) v.remove(); if (!f || !L) return;
    var d = document.createElement('div'), x = f.vale; d.id = 'fp'; L.parentNode.classList.toggle('fp-si', !!x);
    if (x) {
      d.innerHTML = '<img class="fp-im' + (nueva === 'escribe' ? ' fg-esc' : '') + '" alt="Firma de ' + E(x.nombre) + '">'; d.firstChild.src = x.img;
      L.innerHTML = '<b>' + E(x.nombre) + '</b><span>' + E(x.cargo) + ' · ECOVSA</span><small>Firmado digitalmente el ' + E(larga(x.f)) + ', ' + E(h12(x.h)) + '</small>';
    } else if (!CLIENTE) {
      var m = f.mia || {}; if (f.puede) { d.innerHTML = '<button type="button" class="fp-aqui no-imprimir">' + PLUMA + '<span>Firmar aquí</span></button>'; d.firstChild.onclick = function () { pide(null); }; }
      L.innerHTML = '<b>' + E(DATOS.prospecto.asesor || m.nombre || '') + '</b><span>' + (f.puede && m.cargo ? E(m.cargo) : 'Coord. Comercial') + ' · ECOVSA</span>';
    }
    L.parentNode.insertBefore(d, L); L.classList.toggle('fp-nace', !!(x && nueva));
  }
  /* arriba: «Firmar» mientras falta la firma */
  function barra() {
    var f = F(), S = document.getElementById('envios'), b = document.getElementById('fp-b'); if (b) b.remove(); if (!f || CLIENTE || !S || firmada() || !f.edita) return;
    b = document.createElement('button'); b.id = 'fp-b'; b.type = 'button'; b.innerHTML = PLUMA + '<span>Firmar</span>'; b.onclick = function () { pide(null); }; S.parentNode.insertBefore(b, S);
  }
  function trae(luego) {
    google.script.run.withSuccessHandler(function (r) { if (!r || !r.ok) return FIRMADIG.aviso('No se pudo abrir la propuesta', (r && r.error) || 'Inténtalo otra vez.'); var v = luego; luego = null; if (v) { DATOS = r; pintar(r.prospecto); v(); } })
      .withFailureHandler(function () { FIRMADIG.aviso('Sin conexión', 'Revisa la señal e inténtalo otra vez.'); }).api_propuesta(pinDe(), COD);
  }
  function pinDe() { try { return JSON.parse(localStorage.getItem('ecovsa_pin') || '""'); } catch (e) { return ''; } }
  function total(p) { var c = Number(p['costo visita']) || 0, i = p.exento ? 0 : (Number(p.itbms) > 0 ? Number(p.itbms) : 0.07); return p.gran && p.cuenta ? 'Total mensual: B/. ' + n2(p.exento ? p.cuenta.subtotal : p.cuenta.total) : (p.sucursales && p.sucursales.length > 1 && !p.visitaUnica) ? p.sucursales.length + ' sucursales' : (p.visitaUnica ? 'Total: B/. ' : 'Total por visita: B/. ') + n2(Math.round((c + Math.round(c * i * 100) / 100) * 100) / 100); }
  /* seguir: por dónde se iba a enviar (outlook, whatsapp) o «pdf»; null si solo quería firmarla */
  function pide(seguir) {
    var f = F(), p = DATOS.prospecto; seguirCon = seguir; cerrarPaso(); if (!f || document.querySelector('.fdg:not(.va)')) return;
    if (f.cerrada) return FIRMADIG.aviso('El cliente ya firmó esta propuesta', 'No se cambia ni se vuelve a firmar.');
    if (!f.puede) return FIRMADIG.aviso('Falta la firma', f.edita && f.de ? 'Esta propuesta la firma ' + f.de + '. Si ahora la llevas tú, cambia el asesor en la ficha.' : 'Tu usuario ve la propuesta, pero no la firma ni la envía.');
    if (!FIRMADIG.lista(f.mia, 'Para enviar esta propuesta debes firmarla', function () { trae(function () { pide(seguir); }); })) return;
    if (f.viejos) return FIRMADIG.aviso('Los textos cambiaron', 'Esta propuesta guarda los textos y las notas de su último envío, y ya no son los de hoy. Ponlos al día, míralos y fírmala.', 'Usar los textos de hoy', function () { FIRMADIG.api('api_firmarPropuesta', { cod: COD, accion: 'textos' }).then(function (r) { if (!r.ok) return FIRMADIG.aviso('No se pudo', r.error); trae(function () { arriba('Los textos ya son los de hoy. Míralos y firma.'); }); }, function () { FIRMADIG.aviso('Sin conexión', 'Revisa la señal e inténtalo otra vez.'); }); });
    FIRMADIG.firmar({ titulo: seguir ? 'Firma para enviarla' : 'Firmar la propuesta', sub: 'Propuesta ' + p.codigoPropuesta + ' para ' + (p.empresa || '') + '. ' + total(p) + '.' + (p['fecha propuesta'] ? '' : ' Sale con fecha de hoy.'), mia: f.mia, boton: 'Firmar', manda: function (clave, bien, mal) {
      FIRMADIG.api('api_firmarPropuesta', { cod: COD, huella: f.huella, clave: clave }).then(function (r) {
        if (r.ok) {
          /* se vuelve a pedir la hoja: la fecha y la vigencia quedan como las verá el cliente */
          var fin = function (q) { if (q) DATOS = q; else { f.estado = 'firmada'; f.vale = r.firma; f.viejos = false; } bien(function (v) { pintar(DATOS.prospecto); posa(v); }); };
          return google.script.run.withSuccessHandler(function (q) { fin(q && q.ok && q.firma && q.firma.estado === 'firmada' ? q : null); }).withFailureHandler(function () { fin(null); }).api_propuesta(pinDe(), COD);
        }
        if (r.cambio) { mal(r.error); return trae(function () { [].forEach.call(document.querySelectorAll('.fdg'), function (z) { if (z.cierra) z.cierra(true); }); arriba(r.error); }); }
        mal(r.error || 'No se pudo firmar.', r.claveMala);
      }, function () { mal('No se supo si quedó firmada. Inténtalo otra vez: no firma doble.'); });
    } });
  }
  function arriba(t) { var P = document.getElementById('pre'); P.className = 'pre'; P.innerHTML = '<p style="margin:0">' + E(t) + '</p><div class="bs" style="margin-top:10px"><button class="no" onclick="cerrarPaso()">Entendido</button></div>'; P.style.display = 'block'; scrollTo(0, 0); }
  /* la firma sale de la ventana, viaja hasta su línea y queda puesta */
  function posa(v) {
    var im = v.querySelector('.fdg-p img'), a = im.getBoundingClientRect(); cerrarPaso(); barra(); enHoja('viaja'); var t = document.querySelector('#fp img'), caja = document.querySelector('.firma');
    function fin() { caja.classList.add('fp-llega'); setTimeout(listo, Q ? 0 : 1000); }
    t.scrollIntoView({ block: 'center', behavior: 'instant' }); var b = t.getBoundingClientRect(); if (Q || !t.animate || !b.width) { v.cierra(true); return fin(); }
    var k = im.naturalWidth / im.naturalHeight || 3, ca = function (q) { var h = Math.min(q.height, q.width / k); return { l: q.left, t: q.top + (q.height - h) / 2, w: h * k, h: h }; }, A = ca(a), B = ca(b), c = im.cloneNode(); c.alt = ''; c.className = '';
    c.style.cssText = 'position:fixed;z-index:2147482500;mix-blend-mode:multiply;margin:0;max-width:none;pointer-events:none;transform-origin:0 0;left:' + B.l + 'px;top:' + B.t + 'px;width:' + B.w + 'px;height:' + B.h + 'px'; document.body.appendChild(c); t.style.opacity = 0; im.style.opacity = 0; v.cierra(true);
    var dx = A.l - B.l, dy = A.t - B.t, e = A.w / B.w, ya = false, llega = function () { if (ya) return; ya = true; t.style.opacity = ''; c.remove(); fin(); };
    c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + e + ')' }, { transform: 'translate(' + dx * .45 + 'px,' + (dy * .45 - 26) + 'px) scale(' + (1 + (e - 1) * .5 + .12) + ')', offset: .5 }, { transform: 'none' }], { duration: 780, easing: 'cubic-bezier(.45,.05,.2,1)' }).onfinish = llega; setTimeout(llega, 1200);
  }
  function listo() {
    var P = document.getElementById('pre'), c = seguirCon, ca = c === 'outlook' || c === 'whatsapp' ? c : '', wa = c === 'whatsapp'; seguirCon = null;
    P.className = 'pre fp-baja'; P.innerHTML = '<div class="fp-cab"><i>' + FIRMADIG.OK + '</i><h5>Propuesta firmada. Ya la puedes enviar</h5></div>' + (ca ? '<ol><li>Guarda la propuesta con <b>Guardar en PDF</b>. Ya sale con tu firma.</li><li>Aquí se abre ' + (wa ? 'el chat' : 'el correo') + ' con el mensaje ya escrito.</li><li><b>Adjunta el PDF</b>, revisa el texto y envía.</li></ol>' : '') +
      '<p style="margin:0 0 11px">Si luego cambias un precio o un texto, la firma se quita y tendrás que firmarla otra vez.</p><div class="bs">' + (ca ? '<button class="ok" data-m="sale">Ya la tengo · abrir ' + (wa ? 'WhatsApp' : 'Outlook') + '</button>' : c === 'pdf' ? '<button class="ok" data-m="pdf">Guardar en PDF</button>' : '') + '<button class="no" data-m="hoja">Ver mi firma en la hoja</button><button class="no" data-m="no">Cerrar</button></div>';
    [].forEach.call(P.children, function (h, i) { h.style.setProperty('--i', i); }); P.style.display = 'block';
    P.onclick = function (e) { var b = e.target.closest('[data-m]'), m = b && b.dataset.m; if (!m) return; if (m === 'sale') return enviarPor(ca); cerrarPaso(); if (m === 'pdf') window.print(); if (m === 'hoja') ver(true); };
  }
  function ver(luz) { var f = document.querySelector('.firma'); f.scrollIntoView({ block: 'center', behavior: Q ? 'auto' : 'smooth' }); if (luz) { f.classList.remove('fp-luz'); void f.offsetWidth; f.classList.add('fp-luz'); } }

  /* ── los ganchos de la página ── */
  var pinta0 = window.pintar, paso0 = window.pasoPrevio, cierra0 = window.cerrarPaso;
  window.cerrarPaso = function () { var P = document.getElementById('pre'); if (P) { P.onclick = null; P.className = 'pre'; } cierra0(); };
  window.pintar = function (p) {
    pinta0(p); var f = F(); document.body.classList.toggle('fp-falta', !CLIENTE && !!f && !firmada() && !f.cerrada); if (!f) return; enHoja(); barra();
    if (CLIENTE) return cliente();
    if (!window._fpVio) { window._fpVio = 1; if (/[?&]firmar=1/.test(location.search) && !firmada()) setTimeout(function () { ver(); setTimeout(function () { pide(null); }, Q ? 0 : 700); }, 300); }
  };
  window.pasoPrevio = function (canal) { var f = F(); if (!f || canal === 'nada' || firmada()) return paso0(canal); pide(canal); };
  window.fpPDF = function () { var f = F(); if (!f || CLIENTE || firmada() || !f.puede || f.cerrada) return window.print(); pide('pdf'); };
  /* el cliente baja hasta la firma y la ve escribirse; al imprimir ya está completa */
  function cliente() {
    if (!firmada() || Q || !window.IntersectionObserver) return; enHoja('escribe'); var im = document.querySelector('#fp img'), C = document.querySelector('.firma'); im.style.animationPlayState = 'paused';
    var va = function () { im.style.animationPlayState = ''; C.classList.add('fp-ve'); }, o = new IntersectionObserver(function (x) { if (!x[0].isIntersecting) return; o.disconnect(); setTimeout(va, 250); }, { threshold: .5 }); o.observe(C); addEventListener('beforeprint', function () { o.disconnect(); enHoja(); C.classList.add('fp-llega'); });
  }
})();
