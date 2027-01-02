/* La firma del representante legal y el sello, puestos en el contrato y en los certificados (3.252). Usa sello.js y, para firmar, firma-digital.js.
   FIRMADOC.pon(linea, r.firma, opciones)   la pinta encima de la línea y pone el renglón de comprobación. opciones: { pie: donde va el renglón, hueco: elemento que baja para hacerle lugar, base: su margen de siempre, dentro: el espacio que la línea trae arriba por dentro, si la firma se cuelga de la línea misma, hoja: la hoja, para el sello que se puso en otro lugar }
   FIRMADOC.barra(r.firma, { antes, docu, alFirmar, hoja, parrafos, pone })   el botón «Firmar y sellar» o el aviso de qué falta; no se imprime. El botón abre la hoja para escoger el lugar, con la firma o solo con el sello, y después pide la contraseña. Con &sellar=1 en la dirección se abre sola, una vez (queda en 2).
   Si el servidor no manda la firma, la hoja queda como antes. */
(function () {
  'use strict';
  var PLUMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13 20h7"/></svg>', MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function larga(f) { return +f.slice(8, 10) + ' de ' + MES[+f.slice(5, 7) - 1] + ' de ' + f.slice(0, 4); }
  function quita() { [].forEach.call(document.querySelectorAll('.sl-an,.sl-pie,.sl-li'), function (x) { x.remove(); }); }
  /* ── un lugar cualquiera de la hoja ── se guarda por el párrafo donde cae, no en píxeles: así queda en el mismo sitio en la computadora, en el teléfono y en el papel.
     b: el número del párrafo, o -1 para la hoja entera (los certificados son de una sola página) · x, y: la parte de su ancho y de su alto */
  function partes(h) { return [].filter.call(h.querySelectorAll('h1,h2,h3,p,li,.numc,.firmas,.pie'), function (e) { return !e.classList.contains('sl-pie') && !e.closest('.barra'); }); }
  function punto(h, parr, cx, cy) {
    var b = -1, e = h, r, m = 1e9; if (parr) partes(h).forEach(function (z, i) { var q = z.getBoundingClientRect(), d = cy < q.top ? q.top - cy : cy > q.bottom ? cy - q.bottom : 0; if (q.height && (d < m || (d === m && !d))) { m = d; b = i; e = z; } });
    r = e.getBoundingClientRect(); var x = (cx - r.left) / r.width, y = (cy - r.top) / r.height; return b < 0 ? { b: -1, x: lim(x, 0, 1), y: lim(y, 0, 1) } : { b: b, x: lim(x, -.5, 1.5), y: lim(y, -6, 7) };
  }
  function lim(v, a, b) { return Math.round(Math.max(a, Math.min(b, v)) * 1e4) / 1e4; }
  function cuelga(h, tipo, v) { var l = v.sello.lib, e = l.b < 0 ? h : partes(h)[l.b] || h; if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.insertAdjacentHTML('beforeend', SELLOS.libre(tipo, v)); var s = e.lastElementChild; s.style.left = l.x * 100 + '%'; s.style.top = l.y * 100 + '%'; }
  function pon(linea, f, o) {
    o = o || {}; if (!linea) return; quita(); var v = f && f.estado === 'firmada' && f.vale, h = o.hueco || linea; h.style.marginTop = ''; if (!v) return;
    h.style.marginTop = Math.max(o.base || 0, SELLOS.alto(f.tipo, v.sello || {})) + 'px'; if (o.dentro != null) { linea.insertAdjacentHTML('afterbegin', SELLOS.puesto(f.tipo, v)); var a = linea.firstElementChild; a.style.top = -o.dentro + 'px'; } else linea.insertAdjacentHTML('beforebegin', SELLOS.puesto(f.tipo, v)); (o.padre || linea.parentNode).style.overflow = 'visible';
    if (o.pie) o.pie.insertAdjacentHTML(o.como || 'beforebegin', '<p class="sl-pie" style="margin:14px 0 0;font-size:10.5px;line-height:1.45;color:inherit;opacity:.8">' + (v.papel === 'sello' ? 'Sello puesto el ' : 'Firma y sello puestos con autorización del representante legal, el ') + larga(v.f) + '. Código <b style="white-space:nowrap">' + E(v.codigo) + '</b>. Se comprueba con el QR del sello o en ecovsaapp.com/VerificarSello.html</p>');
    if (v.sello && v.sello.lib && o.hoja) cuelga(o.hoja, f.tipo, v);
  }
  var CO = null;
  /* o: { antes, aviso, docu, alFirmar, hoja, parrafos, pone: fn(firma) que pinta la hoja con esa firma } */
  function barra(f, o) {
    var b = document.getElementById('sl-b'), a = document.getElementById('sl-av'); if (b) b.remove(); if (a) a.remove(); cierra(); if (!f || !o.antes || (f.estado === 'firmada' && !f.sube)) return; var si = f.puede || f.puedeSello || f.sube;
    if (si) { b = document.createElement('button'); b.id = 'sl-b'; b.type = 'button'; b.innerHTML = PLUMA + '<span>' + (f.sube ? 'Agregar la firma' : f.puede && f.tipo !== 'certTratamiento' ? 'Firmar y sellar' : 'Poner el sello') + '</span>'; b.onclick = function () { coloca(f, o); }; o.antes.parentNode.insertBefore(b, o.antes); }
    if (o.aviso) { a = document.createElement('span'); a.id = 'sl-av'; a.className = 'nb am'; a.textContent = f.sube ? 'Lleva el sello, sin la firma del representante.' : f.estado === 'cambio' ? 'Cambió después de firmarse: la firma de antes ya no vale.' + (f.puede ? ' Fírmalo otra vez.' : '') : f.no ? f.no + (f.puedeSello ? ' Puedes poner solo el sello.' : '') : f.puede ? 'Todavía no lleva la firma ni el sello.' : 'Falta la firma del representante. La pone una persona autorizada.'; o.aviso.appendChild(a); o.aviso.style.display = ''; }
    if (si && /[?&]sellar=1(&|$)/.test(location.search) && !barra.ya) { barra.ya = 1; try { history.replaceState(null, '', location.href.replace('sellar=1', 'sellar=2')); } catch (e) {} setTimeout(function () { coloca(f, o); }, 80); }
  }

  /* ═════════ escoger el lugar ═════════ la hoja de verdad, con el sello de muestra: se arrastra, se toca donde se quiere o se mueve con las flechas */
  function coloca(f, o) {
    if (CO) return; var T = f.tipo === 'certTratamiento', H = o.hoja, dos = (f.puede || f.sube) && !T, S = { solo: T || !dos, lib: (f.sube && f.vale.sello.lib) || null }, hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' }), p = document.createElement('div'), MU = null, VA = 0;
    p.id = 'sl-co'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Colocar el sello');
    p.innerHTML = '<div class="sc-t"><b>Escoge el lugar del sello</b><span>Arrástralo, o toca la parte de la hoja donde lo quieres.</span></div>' + (dos && f.puedeSello ? '<div class="sc-s" role="group" aria-label="Qué se pone"><button type="button" data-s="0">Firma y sello</button><button type="button" data-s="1">Solo el sello</button></div>' : '') + '<div class="sc-a"><button type="button" data-a="va">En su lugar de siempre</button><button type="button" data-a="no">Cancelar</button><button type="button" class="p" data-a="si">Continuar</button></div>';
    document.body.appendChild(p); document.documentElement.classList.add('sl-co'); H.classList.add('sl-ho');
    function vale() { return { papel: S.solo ? 'sello' : 'representante', img: S.solo || !f.rep ? '' : f.rep.img, nombre: f.rep ? f.rep.nombre : '', numero: f.numero, f: hoy, codigo: 'XXXX-XXXX', sello: Object.assign({}, f.selloHoy, S.lib ? { lib: S.lib } : {}) }; }
    function pinta(foco) {
      o.pone({ tipo: f.tipo, estado: 'firmada', vale: vale() }); [].forEach.call(p.querySelectorAll('[data-s]'), function (b) { b.setAttribute('aria-pressed', String(S.solo === (b.dataset.s === '1'))); }); p.querySelector('[data-a=va]').disabled = !S.lib;
      MU = document.querySelector('.sl-se'); MU.classList.add('mu'); MU.tabIndex = 0; MU.setAttribute('role', 'button'); MU.alt = 'Sello. Arrástralo o muévelo con las flechas'; if (foco) MU.focus({ preventScroll: true });
    }
    /* el centro del sello va a (x, y) de la pantalla, sin salirse de la hoja */
    function lleva(x, y, foco) { var h = H.getBoundingClientRect(), r = MU.getBoundingClientRect(), w = r.width / 2 + 3, a = r.height / 2 + 3; S.lib = punto(H, o.parrafos, Math.max(h.left + w, Math.min(h.right - w, x)), Math.max(h.top + a, Math.min(h.bottom - a, y))); pinta(foco); }
    function centro() { var r = MU.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    function baja(e) {
      if (e.target !== MU || e.button) return; e.preventDefault(); MU.focus({ preventScroll: true }); var m = MU, c = centro(), x0 = e.clientX, y0 = e.clientY + scrollY, d = [0, 0]; VA = 0; try { m.setPointerCapture(e.pointerId); } catch (z) {} m.classList.add('va');
      var k = (m.getBoundingClientRect().width / m.offsetWidth) / (Math.cos(4 * Math.PI / 180) + Math.sin(4 * Math.PI / 180) * m.offsetHeight / m.offsetWidth) || 1;
      m.onpointermove = function (v) { VA = 1; d = [v.clientX - x0, v.clientY + scrollY - y0]; m.style.translate = d[0] / k + 'px ' + d[1] / k + 'px'; };
      m.onpointerup = m.onpointercancel = function () { m.onpointermove = m.onpointerup = m.onpointercancel = null; m.classList.remove('va'); if (!VA) return; var q = centro(); lleva(q[0], q[1], 1); setTimeout(function () { VA = 0; }, 60); };
    }
    function toca(e) { if (VA || e.target === MU || !H.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); lleva(e.clientX, e.clientY, 1); var q = MU; if (!quieto() && q.animate) q.animate([{ opacity: 0, scale: 1.35 }, { opacity: .86, scale: 1 }], { duration: 280, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }
    function tecla(e) { var d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (document.querySelector('.fdg')) return; if (e.key === 'Escape') return fuera(); if (!d || e.target !== MU) return; e.preventDefault(); var c = centro(); lleva(c[0] + d[0], c[1] + d[1], 1); MU.scrollIntoView({ block: 'nearest' }); }
    function fuera() { cierra(); o.pone(f); }
    p.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { S.solo = b.dataset.s === '1'; return pinta(); } var a = b.dataset.a; if (a === 'va') { S.lib = null; pinta(); MU.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); } if (a === 'no') fuera(); if (a === 'si') firma(f, o, S); };
    H.addEventListener('pointerdown', baja); H.addEventListener('click', toca, true); document.addEventListener('keydown', tecla);
    CO = function () { CO = null; H.removeEventListener('pointerdown', baja); H.removeEventListener('click', toca, true); document.removeEventListener('keydown', tecla); H.classList.remove('sl-ho'); document.documentElement.classList.remove('sl-co'); p.remove(); };
    pinta(); MU.scrollIntoView({ block: 'center' });
  }
  function cierra() { if (CO) CO(); }
  function quieto() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function firma(f, o, S) {
    var solo = S.solo, que = f.tipo === 'contrato' ? 'el contrato' : 'el certificado', t = solo ? 'Poner el sello' : f.sube ? 'Agregar la firma' : 'Firmar y sellar', s = f.selloHoy || {};
    return FIRMADIG.firmar({ titulo: solo ? 'Sellar ' + que : f.sube ? 'Agregar la firma' : 'Firmar y sellar ' + que, sub: o.docu + (solo && f.tipo !== 'certTratamiento' ? ' Sale con el sello y sin la firma del representante.' : ''), mia: solo ? { nombre: 'ECOVSA', cargo: 'Sello de la empresa', img: SELLOS.pon(s.k, { solo: 1, num: f.numero, tin: s.tin, dat: s.dat, f: new Date().toLocaleDateString('en-CA'), cod: 'XXXX-XXXX' }) } : { nombre: f.rep.nombre, cargo: 'Representante legal', img: f.rep.img }, dice: solo ? 'Queda en el registro con tu nombre.' : 'La pones tú, con la autorización que dio el ' + larga(f.rep.desde) + '. Queda en el registro con tu nombre.', boton: t, manda: function (clave, bien, mal) {
      FIRMADIG.api('api_firmasPoner', { tipo: f.tipo, solo: solo && f.tipo !== 'certTratamiento', docs: [{ ref: f.ref, huella: f.huella, lib: S.lib || undefined }], clave: clave }).then(function (r) { if (!r.ok) return mal(r.error || 'No se pudo firmar.', r.claveMala); bien(function (v) { v.cierra(true); cierra(); o.alFirmar(r.firmas[0]); }); }, function () { mal('No se supo si quedó firmado. Inténtalo otra vez: no firma doble.'); });
    } });
  }
  /* el sello cae sobre el papel */
  function cae() { var s = document.querySelector('.sl-se'), q = quieto(); if (!s) return; s.scrollIntoView({ block: 'center' }); if (!q && s.animate) { s.animate([{ opacity: 0, scale: 1.7 }, { opacity: 0, scale: 1.7, offset: .35 }, { opacity: .86, scale: 1 }], { duration: 760, easing: 'cubic-bezier(.2,1.2,.4,1)' }); var f = document.querySelector('.sl-fi'); if (f) f.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'ease-out' }); } }
  window.FIRMADOC = { pon: pon, barra: barra, coloca: coloca, cae: cae, larga: larga };
})();
