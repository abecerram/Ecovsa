/* La firma del representante legal y el sello, puestos en el contrato y en los certificados (3.252). Usa sello.js y, para firmar, firma-digital.js.
   FIRMADOC.pon(linea, r.firma, opciones)   la pinta encima de la línea y pone el renglón de comprobación. opciones: { pie: donde va el renglón, hueco: elemento que baja para hacerle lugar, base: su margen de siempre, dentro: el espacio que la línea trae arriba por dentro, si la firma se cuelga de la línea misma }
   FIRMADOC.barra(r.firma, { antes, docu, alFirmar })   el botón «Firmar y sellar» o el aviso de qué falta; no se imprime.
   Si el servidor no manda la firma, la hoja queda como antes. */
(function () {
  'use strict';
  var PLUMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13 20h7"/></svg>', MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function larga(f) { return +f.slice(8, 10) + ' de ' + MES[+f.slice(5, 7) - 1] + ' de ' + f.slice(0, 4); }
  function quita(r) { [].forEach.call((r || document).querySelectorAll('.sl-an,.sl-pie'), function (x) { x.remove(); }); }
  function pon(linea, f, o) {
    o = o || {}; if (!linea) return; quita(document); var v = f && f.estado === 'firmada' && f.vale, h = o.hueco || linea; h.style.marginTop = ''; if (!v) return;
    h.style.marginTop = Math.max(o.base || 0, SELLOS.alto(f.tipo, v.sello || {})) + 'px'; if (o.dentro != null) { linea.insertAdjacentHTML('afterbegin', SELLOS.puesto(f.tipo, v)); var a = linea.firstElementChild; a.style.top = -o.dentro + 'px'; } else linea.insertAdjacentHTML('beforebegin', SELLOS.puesto(f.tipo, v)); (o.padre || linea.parentNode).style.overflow = 'visible';
    if (o.pie) o.pie.insertAdjacentHTML(o.como || 'beforebegin', '<p class="sl-pie" style="margin:14px 0 0;font-size:10.5px;line-height:1.45;color:inherit;opacity:.8">' + (v.papel === 'sello' ? 'Sello puesto el ' : 'Firma y sello puestos con autorización del representante legal, el ') + larga(v.f) + '. Código <b style="white-space:nowrap">' + E(v.codigo) + '</b>. Se comprueba con el QR del sello o en ecovsaapp.com/VerificarSello.html</p>');
  }
  function barra(f, o) {
    var b = document.getElementById('sl-b'), a = document.getElementById('sl-av'); if (b) b.remove(); if (a) a.remove(); if (!f || f.estado === 'firmada' || !o.antes) return;
    if (f.puede) { b = document.createElement('button'); b.id = 'sl-b'; b.type = 'button'; b.innerHTML = PLUMA + '<span>Firmar y sellar</span>'; b.onclick = function () { firma(f, o); }; o.antes.parentNode.insertBefore(b, o.antes); }
    if (o.aviso) { a = document.createElement('span'); a.id = 'sl-av'; a.className = 'nb am'; a.textContent = f.estado === 'cambio' ? 'Cambió después de firmarse: la firma de antes ya no vale.' + (f.puede ? ' Fírmalo otra vez.' : '') : f.no || (f.puede ? 'Todavía no lleva la firma ni el sello.' : 'Falta la firma del representante. La pone una persona autorizada.'); o.aviso.appendChild(a); o.aviso.style.display = ''; }
  }
  function firma(f, o) {
    var sello = f.tipo === 'certTratamiento', t = sello ? 'Sellar' : 'Firmar y sellar';
    return FIRMADIG.firmar({ titulo: t + ' ' + (f.tipo === 'contrato' ? 'el contrato' : 'el certificado'), sub: o.docu, mia: { nombre: f.rep ? f.rep.nombre : 'ECOVSA', cargo: f.rep ? 'Representante legal' : 'Sello de la empresa', img: f.rep ? f.rep.img : SELLOS.pon('qr', { solo: 1, num: 'SELLO', f: new Date().toLocaleDateString('en-CA'), cod: 'XXXX-XXXX' }) }, dice: f.rep ? 'La pones tú, con la autorización que dio el ' + larga(f.rep.desde) + '. Queda en el registro con tu nombre.' : 'Queda en el registro con tu nombre.', boton: t, manda: function (clave, bien, mal) {
      FIRMADIG.api('api_firmasPoner', { tipo: f.tipo, docs: [{ ref: f.ref, huella: f.huella }], clave: clave }).then(function (r) { if (!r.ok) return mal(r.error || 'No se pudo firmar.', r.claveMala); bien(function (v) { v.cierra(true); o.alFirmar(r.firmas[0]); }); }, function () { mal('No se supo si quedó firmado. Inténtalo otra vez: no firma doble.'); });
    } });
  }
  /* el sello cae sobre el papel */
  function cae() { var s = document.querySelector('.sl-se'), q = false; try { q = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {} if (!s) return; s.scrollIntoView({ block: 'center' }); if (!q && s.animate) { s.animate([{ opacity: 0, scale: 1.7 }, { opacity: 0, scale: 1.7, offset: .35 }, { opacity: .86, scale: 1 }], { duration: 760, easing: 'cubic-bezier(.2,1.2,.4,1)' }); var f = document.querySelector('.sl-fi'); if (f) f.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'ease-out' }); } }
  window.FIRMADOC = { pon: pon, barra: barra, firma: firma, cae: cae, larga: larga };
})();
