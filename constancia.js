/* 3.168 · La constancia de visita, con el mismo papel del recibo oficial. La usan la tableta del conductor, el Buzón, Recibos y Recibo.html.
   El estilo va aquí adentro para que la tableta la pueda mostrar sin señal. El PDF del correo lo dibuja el servidor con estas mismas
   funciones «vc_»: si una cambia, cambia la otra. */
(function (w) {
  'use strict';
  function vc_h12_(h) { var m = /^(\d+):(\d+)/.exec(h || ''); return m ? ((+m[1] % 12) || 12) + ':' + m[2] + (+m[1] < 12 ? ' a. m.' : ' p. m.') : '--:--'; }
  function vc_dist_(m) { return m >= 1000 ? (m / 1000).toFixed(1) + ' km' : m + ' m'; }
  function vc_fecha_(f) { var M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], p = String(f || '').split('-'); return p.length === 3 ? Number(p[2]) + ' de ' + M[Number(p[1]) - 1] + ' de ' + p[0] : String(f || ''); }
  /* «Universidad X - Odontología», «Clínica X · Centro»: el nombre común y la sede */
  function vc_sede_(n) { var m = /^(.{4,}?)\s*[·–-]\s*(.+)$/.exec(String(n || '').trim()); return m ? [m[1], m[2]] : [String(n || '').trim(), '']; }
  function vc_textos_(D) {
    var nada = D.tipo === 'nada', sede = D.tipo === 'sede', cerr = D.motivo === 'Estaba cerrado';
    return { titulo: nada ? 'Visita sin desecho' : cerr ? 'Lugar cerrado' : D.motivo === 'Otra cosa' || !D.motivo ? 'No se pudo recolectar' : D.motivo,
      lugar: sede ? 'En ' + (D.desde || 'otra sede') + (D.metros == null ? '' : ', a ' + vc_dist_(D.metros) + ' de esta sede') : D.lejos == null ? (D.prec == null ? 'Sin ubicación en ese momento' : 'El cliente no tiene su punto en el mapa') : 'A unos ' + vc_dist_(D.lejos) + ' del punto del cliente',
      texto: nada ? 'Se visitó el establecimiento y no había desechos para retirar. Peso retirado: 0 kg.'
        : sede ? 'El lugar estaba cerrado. No se llegó hasta la puerta de esta sede. La prueba es la misma de la constancia ' + D.refer + '.'
        : 'Se llegó al establecimiento y no fue posible hacer la recolección. Peso retirado: 0 kg.',
      otras: D.otras && D.otras.length ? 'Con esta misma prueba: ' + D.otras.map(function (n) { return vc_sede_(n)[1] || n; }).join(', ') + '.' : '',
      entrega: D.entregas && D.entregas.length ? 'Se entregó en esta visita: ' + D.entregas.map(function (e) { return e.cantidad + ' ' + e.nombre; }).join(', ') + '.' : '',
      sinFirma: nada ? 'No pudo firmar' + (D.conFoto ? '. Hay foto del lugar.' : '') : 'Sin nadie que firme' + (D.conFoto ? '. Hay foto del lugar.' : ''),
      atendio: nada ? 'Atendió la visita' : 'No atendió',
      pie: 'Esta constancia prueba la visita. No es un recibo de recolección: no suma kilos en actas ni en certificados.' };
  }
  function vc_dibuja_(d, D, E, o) {
    var T = vc_textos_(D), W = 215.9, M = 18, X2 = W - M, y = 16, NAVY = [20, 48, 107], GRIS = [94, 107, 126], LIN = [227, 232, 239], FON = [241, 244, 248], NEG = [17, 17, 17];
    var col = function (c) { d.setTextColor(c[0], c[1], c[2]); }, txt = function (t, x, yy, p) { d.text(Array.isArray(t) ? t : String(t == null ? '' : t), x, yy, p || {}); };
    var letra = function (f, t) { d.setFont('helvetica', f); d.setFontSize(t); };
    if (o.logo) o.imagen(o.logo, M, y, 24, 23.7);
    var xT = o.logo ? M + 28 : M; letra('bold', 17); col(NAVY); txt(E.comercial, xT, y + 6); letra('normal', 8.5); col(GRIS);
    txt('Recolección, transporte y disposición final de desechos hospitalarios', xT, y + 11); txt('RUC: ' + E.ruc + ' DV ' + E.dv + ' · Tel. ' + E.telefono + ' · ' + E.correo, xT, y + 15);
    letra('bold', 7.5); txt('COMPROBANTE OFICIAL', X2, y + 3, { align: 'right' }); letra('bold', 15); col(NAVY); txt('Constancia de Visita', X2, y + 10, { align: 'right' });
    letra('bold', 13); var nr = String(D.num || '—'), wN = d.getTextWidth(nr) + 10; d.setFillColor(20, 48, 107); d.roundedRect(X2 - wN, y + 13, wN, 9, 2, 2, 'F'); d.setTextColor(255, 255, 255); txt(nr, X2 - wN / 2, y + 19.3, { align: 'center' });
    y += 28; d.setDrawColor(20, 48, 107); d.setLineWidth(1); d.line(M, y, X2, y); y += 1;
    var sec = function (t) { y += 7; d.setFillColor(FON[0], FON[1], FON[2]); d.roundedRect(M, y - 4.5, X2 - M, 7, 1.5, 1.5, 'F'); letra('bold', 9); col(NAVY); txt(t, M + 3, y); y += 5; };
    var cajas = function (a, b) {
      var w = (X2 - M - 4) / 2; letra('bold', 10.5); var V = [a, b].map(function (k) { return d.splitTextToSize(String(k[1] || '—'), w - 6); }), h = Math.max(13, 13 + (Math.max(V[0].length, V[1].length) - 1) * 4.4);
      [a, b].forEach(function (k, j) { var x = M + j * (w + 4); d.setDrawColor(LIN[0], LIN[1], LIN[2]); d.setLineWidth(.3); d.roundedRect(x, y, w, h, 1.5, 1.5, 'S'); letra('bold', 6.8); col(GRIS); txt(k[0].toUpperCase(), x + 3, y + 4.5); letra('bold', 10.5); col(NEG); txt(V[j], x + 3, y + 10, { lineHeightFactor: 1.18 }); });
      y += h + 2;
    };
    sec('1 · GENERADOR'); cajas(['Establecimiento de salud', D.cliente], D.tipo === 'nada' ? ['Contacto que atiende', D.quien] : ['Dirección', D.dir]);
    sec('2 · DATOS DE LA VISITA'); cajas(['Fecha de la visita', vc_fecha_(D.fecha)], ['Horario (llegada / salida)', vc_h12_(D.llega) + ' a ' + vc_h12_(D.sale)]);
    cajas(['Vehículo asignado', D.veh], ['Operador responsable', D.op]); cajas(['Ubicación', T.lugar], ['Peso retirado', '0 kg']);
    sec('3 · RESULTADO'); letra('normal', 10);
    var P = []; [T.texto, T.entrega, D.nota ? 'Nota: ' + D.nota : '', T.otras].filter(Boolean).forEach(function (t) { P = P.concat(d.splitTextToSize(t, X2 - M - 12)); });
    var hR = 13 + P.length * 4.7; d.setDrawColor(LIN[0], LIN[1], LIN[2]); d.setLineWidth(.3); d.roundedRect(M, y, X2 - M, hR, 1.5, 1.5, 'S'); d.setFillColor(11, 83, 148); d.rect(M, y, 1.4, hR, 'F');
    letra('bold', 12.5); col(NAVY); txt(T.titulo, M + 6, y + 7.5); letra('normal', 10); col([51, 68, 95]); txt(P, M + 6, y + 13.5, { lineHeightFactor: 1.33 }); y += hR + 2;
    var w2 = (X2 - M - 14) / 2, xb = M + w2 + 14, yF;
    var linea = function (x, yy, a, b) { d.setDrawColor(51, 51, 51); d.setLineWidth(.4); d.line(x, yy, x + w2, yy); letra('bold', 9); col(NEG); txt(a, x + w2 / 2, yy + 5, { align: 'center' }); letra('normal', 8.5); txt(b, x + w2 / 2, yy + 9.5, { align: 'center' }); };
    if (o.foto && o.foto.w) {   /* con foto, las firmas van a su lado: todo cabe en una hoja */
      if (y + 88 > 266) { d.addPage(); y = 18; }
      sec('4 · PRUEBA DEL LUGAR'); var s = Math.min((w2 + 7) / o.foto.w, 62 / o.foto.h); o.imagen(o.foto, M, y, o.foto.w * s, o.foto.h * s);
      letra('italic', 8.5); col(GRIS); txt(d.splitTextToSize(T.sinFirma, w2), xb + w2 / 2, y + 13, { align: 'center' }); linea(xb, y + 19, D.quien || 'Generador', T.atendio);
      letra('bold', 11); col(NAVY); txt(D.op || '', xb + w2 / 2, y + 43, { align: 'center' }); linea(xb, y + 48, E.comercial, 'Transportista Especializado'); yF = y + Math.max(57.5, o.foto.h * s) - 11;
    } else {
      y += 6; if (y + 50 > 264) { d.addPage(); y = 24; } yF = y + 27;
      if (o.firma) { var z = Math.min((w2 - 6) / o.firma.w, 23 / o.firma.h); o.imagen(o.firma, M + (w2 - o.firma.w * z) / 2, yF - 2 - o.firma.h * z, o.firma.w * z, o.firma.h * z); }
      else { letra('italic', 8.5); col(GRIS); txt(T.sinFirma, M + w2 / 2, y + 16, { align: 'center' }); }
      letra('bold', 11); col(NAVY); txt(D.op || '', xb + w2 / 2, y + 16, { align: 'center' }); linea(M, yF, D.quien || 'Generador', T.atendio); linea(xb, yF, E.comercial, 'Transportista Especializado');
    }
    y = yF + 17; d.setDrawColor(LIN[0], LIN[1], LIN[2]); d.setLineWidth(.3); d.line(M, y, X2, y); y += 5; letra('normal', 7.8); col(GRIS); txt(d.splitTextToSize(T.pie, X2 - M), M, y);
    for (var i = 1; i <= d.getNumberOfPages(); i++) { d.setPage(i); letra('normal', 7.5); col(GRIS); txt('Comprobante digital emitido el ' + o.emitido + (o.clave ? ' · consulta en línea con la clave ' + o.clave : ''), M, 268); }
  }

  var BASE = { comercial: 'ECOVSA', ruc: '1074020-1-552789', dv: '50', direccion: 'Distrito Panamá, Edif. P.H. Credicorp Bank, Piso 7', telefono: '310-2268', correo: 'info@ecovsa.com', resolucion: 'Resolución Sanitaria N° 1519 del 10 de diciembre de 2025' };
  function empresa(e) { var r = {}, k; for (k in BASE) r[k] = (e && e[k]) || BASE[k]; return r; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sello(D) { return vc_fecha_(D.fecha) + ' · ' + vc_h12_(D.fotoHora) + (D.lejos == null ? '' : ' · a unos ' + vc_dist_(D.lejos) + ' del punto'); }
  var CSS = ':host{display:block;font-family:Archivo,system-ui,sans-serif;color:#0F172A}*{box-sizing:border-box;margin:0;padding:0}.h{max-width:640px;margin:0 auto;background:#fff;border:1px solid #dbe2ec;border-radius:10px;padding:32px 36px;box-shadow:0 4px 16px rgba(0,0,0,.08)}.m{display:flex;align-items:center;gap:16px;padding-bottom:12px;border-bottom:3px solid #0f2a57}.m img{width:70px;height:70px;flex:none;object-fit:contain}.m .e{flex:1;min-width:0}.m .e b{display:block;font-size:16.5px;font-weight:800;color:#0f2a57;line-height:1.2}.m .e span{display:block;font-size:10.5px;color:#5d6a80;line-height:1.5}.m .r{margin-left:auto;text-align:right;flex:none;max-width:48%}.m .r small{display:block;font-size:9.5px;letter-spacing:1px;text-transform:uppercase;color:#5d6a80}.m .r b{display:block;font-size:17px;font-weight:800;color:#0f2a57}.m .r span{display:block;font-size:10.5px;color:#5d6a80}.f{margin:8px 0 14px;font-size:10px}.f span{display:inline-block;background:#eaf6e4;color:#1f6b2e;font-weight:700;border-radius:5px;padding:3px 8px}.t{background:#F1F5F9;color:#0F3B66;font-weight:900;font-size:10.5px;padding:5px 10px;border-radius:5px;text-transform:uppercase;margin:16px 0 8px;letter-spacing:.5px}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.g+.g{margin-top:6px}.g div{background:#FAFCFB;border:1px solid #E2E8F0;border-radius:6px;padding:7px 10px;min-width:0}.g small{display:block;font-size:9px;color:#5d6a80;font-weight:800;text-transform:uppercase}.g b{display:block;font-size:12.5px;font-weight:800;margin-top:2px;overflow-wrap:anywhere}.s{border:1px solid #E2E8F0;border-left:4px solid #0B5394;border-radius:6px;padding:10px 12px}.s b{display:block;font-size:16px;color:#0f2a57;margin-bottom:3px}.s p{font-size:12.5px;line-height:1.5;color:#33445f;overflow-wrap:anywhere}figure{position:relative;border-radius:8px;overflow:hidden;height:290px;background:#dfe5ec}figure img{width:100%;height:100%;object-fit:cover;display:block}figcaption{position:absolute;left:0;right:0;bottom:0;padding:26px 12px 9px;background:linear-gradient(transparent,rgba(8,20,44,.82));color:#fff;font:600 12px/1.45 Archivo,system-ui,sans-serif}figcaption b{display:block;font-size:13px}.nf{padding:14px;border:1px dashed #b9c5d6;border-radius:8px;font-size:12.5px;color:#46587a}.d{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px;border-top:1px solid #E2E8F0;padding-top:12px;text-align:center}.d .c{height:60px;display:flex;align-items:center;justify-content:center}.d .c img{max-height:55px;max-width:160px}.d .c i{font-size:11.5px;color:#5b6b85}.d .c b{color:#0f3b66;font-size:13px}.d .l{border-top:1.5px solid #111;font-size:10px;margin-top:6px;padding-top:4px;line-height:1.4}.p{margin-top:20px;padding-top:10px;border-top:1px solid #E2E8F0;font-size:9.5px;color:#5d6a80;line-height:1.5}@media(max-width:600px){.h{padding:20px 16px}figure{height:230px}.m{flex-wrap:wrap}.m img{width:54px;height:54px}.m .r{margin-left:0;text-align:left;max-width:none;flex-basis:100%}}@media print{.h{max-width:none;border:0;box-shadow:none;padding:0;border-radius:0}*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}figure,.d,.s{page-break-inside:avoid}}';

  function hoja(D, e) {
    var E = empresa(e), T = vc_textos_(D), caja = function (a, b) { return '<div><small>' + a + '</small><b>' + (esc(b) || '—') + '</b></div>'; };
    return '<div class="m"><img src="' + logo + '" alt=""><div class="e"><b>' + esc(E.comercial) + '</b><span>Recolección, transporte y tratamiento de desechos hospitalarios</span><span>RUC ' + esc(E.ruc) + ' DV ' + esc(E.dv) + ' · ' + esc(E.direccion) + '</span><span>Tel. ' + esc(E.telefono) + ' · ' + esc(E.correo) + '</span></div>' +
      '<div class="r"><small>Comprobante oficial</small><small>Constancia de visita N°</small><b>' + esc(D.num) + '</b><span>' + vc_fecha_(D.fecha) + '</span></div></div><div class="f"><span>Empresa registrada ante el Ministerio de Salud · ' + esc(E.resolucion) + '</span></div>' +
      '<div class="t">1 · Generador</div><div class="g">' + caja('Establecimiento de salud', D.cliente) + (D.tipo === 'nada' ? caja('Contacto que atiende', D.quien) : caja('Dirección', D.dir)) + '</div>' +
      '<div class="t">2 · Datos de la visita</div><div class="g">' + caja('Horario (llegada / salida)', vc_h12_(D.llega) + ' a ' + vc_h12_(D.sale)) + caja('Ubicación', T.lugar) + '</div><div class="g">' + caja('Vehículo asignado', D.veh) + caja('Operador responsable', D.op) + '</div>' +
      '<div class="t">3 · Resultado</div><div class="s"><b>' + esc(T.titulo) + '</b>' + [T.texto, T.entrega, D.nota ? 'Nota: ' + D.nota : '', T.otras].filter(Boolean).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      (D.foto ? '<div class="t">4 · Prueba del lugar</div><figure><img src="' + esc(D.foto) + '" alt="Foto del lugar"><figcaption><b>' + esc(D.desde || D.cliente) + '</b>' + sello(D) + '</figcaption></figure>'
        : D.conFoto ? '<div class="t">4 · Prueba del lugar</div><div class="nf">Hay una foto del lugar, tomada a las ' + vc_h12_(D.fotoHora) + '. ' + (D.aviso || 'La guarda ECOVSA.') + '</div>' : '') +
      '<div class="d"><div><div class="c">' + (D.firma ? '<img src="' + esc(D.firma) + '" alt="Firma">' : '<i>' + esc(T.sinFirma) + '</i>') + '</div><div class="l"><b>' + esc(D.quien || 'Generador') + '</b><br>' + T.atendio + '</div></div><div><div class="c"><b>' + esc(D.op) + '</b></div><div class="l"><b>' + esc(E.comercial) + '</b><br>Transportista especializado</div></div></div><div class="p">' + T.pie + '</div>';
  }
  function papel(el, D, e) { var r = el.shadowRoot || el.attachShadow({ mode: 'open' }); r.innerHTML = '<style>' + CSS + '</style><div class="h">' + hoja(D, e) + '</div>'; return r; }

  /* ── PDF ── */
  function carga(src, retoca, max) {
    return new Promise(function (ok) {
      if (!src) return ok(null); var im = new Image(); im.crossOrigin = 'anonymous'; im.onerror = function () { ok(null); };
      im.onload = function () { try { var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); if (retoca) c = retoca(c, x) || c; ok({ w: c.width, h: c.height, data: c.toDataURL('image/jpeg', .88) }); } catch (z) { ok(null); } };
      im.src = src;
    });
  }
  function recorta(c, x) {   /* la firma, sin el blanco de alrededor */
    var a = x.getImageData(0, 0, c.width, c.height).data, l = c.width, t = c.height, r = -1, b = -1, i, j, n;
    for (j = 0; j < c.height; j++) for (i = 0; i < c.width; i++) { n = (j * c.width + i) * 4; if (a[n] < 235 || a[n + 1] < 235 || a[n + 2] < 235) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j); } }
    if (r < l) return c; var o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1; o.getContext('2d').drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height); return o;
  }
  function pdf(D, e, clave) {
    if (!w.jspdf) return Promise.reject(Error('No se cargó la biblioteca PDF.'));
    var pie = function (c, x) { var h = Math.round(c.width * .035), g = x.createLinearGradient(0, c.height - h * 4.4, 0, c.height); g.addColorStop(0, 'rgba(8,20,44,0)'); g.addColorStop(1, 'rgba(8,20,44,.85)'); x.fillStyle = g; x.fillRect(0, c.height - h * 4.4, c.width, h * 4.4); x.fillStyle = '#fff'; x.font = '700 ' + h + 'px Archivo,Arial,sans-serif'; x.fillText(D.desde || D.cliente, h, c.height - h * 2.2, c.width - 2 * h); x.font = '500 ' + Math.round(h * .9) + 'px Archivo,Arial,sans-serif'; x.fillText(sello(D), h, c.height - h * .9, c.width - 2 * h); };
    return Promise.all([carga(logo, null, 300), carga(D.firma, recorta, 1600), carga(D.foto, pie, 1200)]).then(function (I) {
      var d = new w.jspdf.jsPDF({ unit: 'mm', format: 'letter' }), h = new Date(), dos = function (n) { return ('0' + n).slice(-2); };
      vc_dibuja_(d, D, empresa(e), { logo: I[0], firma: I[1], foto: I[2], clave: clave, emitido: h.getFullYear() + '-' + dos(h.getMonth() + 1) + '-' + dos(h.getDate()) + ' ' + dos(h.getHours()) + ':' + dos(h.getMinutes()), imagen: function (im, x, y, an, al) { d.addImage(im.data, 'JPEG', x, y, an, al); } });
      return { blob: d.output('blob'), nombre: 'Constancia_' + String(D.num || '').replace(/[^A-Za-z0-9-]/g, '') + '_' + String(D.cliente || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').slice(0, 30) + '.pdf' };
    });
  }

  /* ── lo que se le escribe al cliente ── */
  function dia(f) { return vc_fecha_(f).replace(/ de \d{4}$/, ''); }
  function texto(D, url) {
    return 'Estimados ' + D.cliente + ':\n\n' + (url ? 'La constancia de nuestra visita del ' + dia(D.fecha) + ' está lista.' : 'Le enviamos en PDF la constancia de nuestra visita del ' + dia(D.fecha) + '.') + '\n\nConstancia N.º ' + D.num + '. No había desechos para retirar.\n' + (D.quien ? 'Atendió: ' + D.quien + '.\n' : '') +
      (url ? '\nVéala y descárguela en PDF aquí:\n' + url + '\n' : '') + '\nGracias por confiar en ECOVSA.\nTel. 310-2268 · info@ecovsa.com';
  }
  function asunto(D) { return 'Constancia de visita N.º ' + D.num + ' · ' + dia(D.fecha) + ' · ECOVSA'; }

  var MARCO = '.vc-doc{position:fixed;inset:0;z-index:99990;margin:0;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#e9eef4;display:none}.vc-doc[open]{display:grid;grid-template-rows:1fr auto;animation:vcin .25s}.vc-doc .pa{overflow:auto;padding:26px 14px 30px}.vc-doc .hoja{max-width:640px;margin:0 auto}.vc-doc footer{all:unset;display:flex;align-items:center;gap:12px;padding:12px max(16px,calc(50vw - 520px));background:#fff;border-top:1px solid #dbe2ec;box-shadow:0 -6px 18px rgba(15,42,87,.08)}.vc-doc footer div{flex:1;min-width:0;font:500 14px/1.4 Archivo,sans-serif;color:#46587a}.vc-doc footer b{display:block;font:800 17px/1.25 Archivo,sans-serif;color:#0f2a57}.vc-doc footer button{min-height:50px;margin:0;padding:0 22px;border-radius:12px;font:700 15.5px Archivo,sans-serif;cursor:pointer;border:1px solid #cdd5e1;background:#fff;color:#14306b}.vc-doc footer button.pri{background:#14306b;border-color:#14306b;color:#fff}@keyframes vcin{from{opacity:0}}@media(max-width:640px){.vc-doc footer{flex-wrap:wrap}.vc-doc footer div{flex:1 1 100%}.vc-doc footer button{flex:1;padding:0 10px}.vc-doc .pa{padding:12px 8px 20px}}@media(prefers-reduced-motion:reduce){.vc-doc{animation:none!important}}';
  /* ── se abre encima de la pantalla; un toque en el fondo la cierra ── */
  function ver(D, op) {
    op = op || {}; var d = document.createElement('dialog'), q = !matchMedia('(prefers-reduced-motion:reduce)').matches, sale, fuera = false;
    d.className = 'vc-doc'; d.setAttribute('aria-label', 'Constancia de visita');
    d.innerHTML = '<div class="pa"><div class="hoja"></div></div><footer><div><b>' + esc(op.titulo || 'Constancia ' + D.num) + '</b>' + esc(op.linea == null ? D.cliente : op.linea) + '</div>' + (op.botones || [{ t: 'Volver', pri: 1 }]).map(function (b, i) { return '<button type="button" data-b="' + i + '"' + (b.pri ? ' class="pri"' : '') + '>' + esc(b.t) + '</button>'; }).join('') + '</footer>';
    if (!document.getElementById('vc-marco')) { var es = document.createElement('style'); es.id = 'vc-marco'; es.textContent = MARCO; document.head.appendChild(es); }
    document.body.appendChild(d); var h = d.querySelector('.hoja'); papel(h, D, op.empresa); d.showModal();
    if (q && h.animate) h.animate([{ opacity: 0, transform: 'translateY(46px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
    sale = function (f) { if (fuera) return; fuera = true; var fin = function () { d.close(); d.remove(); if (f) f(); }; if (!q || !h.animate) return fin(); h.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px) scale(.5)' }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.3)', fill: 'forwards' }).onfinish = fin; };
    d.addEventListener('cancel', function (e) { e.preventDefault(); sale(op.alCerrar); }); d.querySelector('.pa').addEventListener('click', function (e) { if (e.target === this) sale(op.alCerrar); });
    [].forEach.call(d.querySelectorAll('[data-b]'), function (b) { b.onclick = function () { sale(((op.botones || [])[b.dataset.b] || {}).f || op.alCerrar); }; });
    return { cambia: function (N) { if (!fuera) papel(h, N, op.empresa); }, cierra: function () { sale(op.alCerrar); } };
  }
  var logo = 'logo-ecovsa.png';
  /* se deja leído desde el principio, para que el papel lo lleve aunque después no haya señal */
  setTimeout(function () { try { fetch(logo).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { if (b) { var l = new FileReader(); l.onload = function () { logo = l.result; }; l.readAsDataURL(b); } }).catch(function () {}); } catch (e) {} }, 0);
  w.Constancia = { hoja: hoja, papel: papel, pdf: pdf, ver: ver, texto: texto, asunto: asunto, textos: vc_textos_, h12: vc_h12_, dist: vc_dist_, sede: vc_sede_ };
})(window);
