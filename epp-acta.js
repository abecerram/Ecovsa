/* 3.188 · La constancia de entrega de equipo de protección (F-SST-01) y la lista para el auditor, con el membrete de ECOVSA.
   Es la misma hoja que hace Seguridad; aquí la abre y la imprime el Inventario. No guarda nada. */
window.EPPA = (function () {
  'use strict';
  var ML = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var COMPROMISOS = ['Recibí el equipo descrito en buen estado y adecuado a mi talla.',
    'Fui capacitado en su uso correcto, en cómo ponérmelo y quitármelo sin contaminarme, y en cuándo se cambia.',
    'Me comprometo a usarlo siempre en las tareas que lo requieren, según la matriz de EPP de mi puesto (DG-SST-03).',
    'Me comprometo a cuidarlo, a no prestarlo y a mantenerlo limpio y en buen estado.',
    'Avisaré de inmediato a mi jefe si se daña, se pierde o deja de proteger, para su reposición.',
    'Devolveré el equipo que no sea desechable cuando cambie de puesto o termine mi relación con ECOVSA.'];
  /* cuando solo se entregan insumos de aseo no se declara nada de equipo de protección */
  var ASEO = ['Recibí los insumos descritos en buen estado.', 'Sé usarlos.', 'Avisaré si se dañan o se acaban.'];
  var CSS = '.ea{position:relative;background:#fff;max-width:760px;margin:0 auto;padding:26px 30px 18px;font:12.5px/1.4 Archivo,Arial,sans-serif;color:#0f2140;text-align:left}.ea,.ea *{box-sizing:border-box}' +
    '.ea .m{display:flex;gap:12px;align-items:center}.ea .m img{height:46px;width:auto}.ea .e{flex:1;line-height:1.35}.ea .e b{color:#0f2a57;font-size:17px;letter-spacing:1px;display:block}.ea .e small{display:block;color:#5d6a80;font-size:10.5px}' +
    '.ea .t{text-align:right;border:1px solid #e1e6ee;border-radius:8px;padding:6px 10px;max-width:46%}.ea .t b{display:block;color:#14306b;font-size:12.5px;letter-spacing:.3px}.ea .t small{display:block;color:#5d6a80;font-size:10.5px;margin-top:2px}' +
    '.ea .ry{height:3px;background:#0f2a57;margin:10px 0 0}.ea .fr{display:flex;justify-content:space-between;gap:8px;background:linear-gradient(90deg,#0C5395 50%,#00782E 50% 78%,#4f7a10 78%);color:#fff;font-size:9.5px;padding:4px 8px;margin-bottom:14px}.ea .fr b{white-space:nowrap}' +
    '.ea .d{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;margin-bottom:12px}.ea .d div{border-bottom:1px solid #e1e6ee;padding:4px 0}.ea .d span{display:block;color:#5d6a80;font-size:10px;text-transform:uppercase;letter-spacing:.5px}.ea .d b{font-size:12.5px;min-height:17px;display:block}' +
    '.ea table{width:100%;border-collapse:collapse;margin:6px 0 12px;table-layout:fixed}.ea th{background:#14306b;color:#fff;font-size:10.5px;text-align:left;padding:6px 8px;text-transform:none;letter-spacing:0}.ea td{border-bottom:1px solid #e1e6ee;padding:6px 8px;font-size:12px;vertical-align:top;overflow-wrap:break-word}.ea tr{break-inside:avoid}' +
    '.ea p{font-size:12px;line-height:1.5;margin:8px 0 12px}.ea p.c{margin-bottom:4px}.ea ol{margin:4px 0 10px 18px;padding:0;font-size:12px;line-height:1.5;list-style:decimal}.ea ol li{list-style:decimal;display:list-item}' +
    '.ea .f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px;margin-top:22px;align-items:end}.ea .f i{display:block;border-top:1px solid #0f2140;margin-bottom:4px}.ea .f b{display:block;font-size:12px}.ea .f small{color:#5d6a80;font-size:10.5px}.ea .f img{height:46px;max-width:100%;display:block;margin:0 0 -8px;mix-blend-mode:multiply}' +
    '.ea .p{margin-top:16px;text-align:center;color:#5d6a80;font-size:10.5px;font-weight:600}.ea .an{margin:0 0 12px;padding:8px 12px;border:1.5px solid #b5323a;border-radius:8px;color:#b5323a;font-size:12px;font-weight:600}.ea.x td,.ea .x td{text-decoration:line-through;color:#5d6a80}.ea .x td.s,.ea .x td.s *{text-decoration:none}' +
    '.ea h4{font:700 11px Archivo,Arial,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#14306b;margin:16px 0 4px}.ea.l{max-width:none}.ea.l td{font-size:11px;padding:5px 6px}.ea.l th{padding:5px 6px}' +
    '@media screen and (max-width:600px){.ea{padding:16px}.ea .m{flex-wrap:wrap}.ea .t{max-width:none;width:100%;text-align:left}.ea .d{grid-template-columns:1fr}.ea .eatb{overflow-x:auto}.ea .eatb table{min-width:560px}.ea.l .tb table{min-width:760px}}';
  function es(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fl(f) { return f ? (+f.slice(8)) + ' de ' + ML[+f.slice(5, 7) - 1] + ' de ' + f.slice(0, 4) : ''; }
  function h12(h) { var n = +h.slice(0, 2); return (n % 12 || 12) + h.slice(2, 5) + (n < 12 ? ' a. m.' : ' p. m.'); }
  function fn(f) { return f ? f.slice(8) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : ''; }
  function marco(e, cod, t, sub, cuerpo, cls) {
    e = e || {};
    return '<div class="ea' + (cls || '') + '"><div class="m"><img src="logo-ecovsa.png" alt="ECOVSA"><div class="e"><b>' + es(e.comercial || 'ECOVSA') + '</b><small>' + es((e.razonSocial || '') + (e.ruc ? ' · RUC ' + e.ruc + (e.dv ? ' DV ' + e.dv : '') : '')) + '</small><small>' + es([e.direccion, e.telefono ? 'Tel. ' + e.telefono : '', e.correo].filter(Boolean).join(' · ')) + '</small></div>' +
      '<div class="t"><b>' + es(t) + '</b><small>' + es(sub) + '</small></div></div><div class="ry"></div><div class="fr"><span>Empresa registrada ante el Ministerio de Salud' + (e.resolucion ? ' · ' + es(e.resolucion) : '') + '</span><b>' + es(cod) + '</b></div>' + cuerpo + '</div>';
  }
  function datos(L) { return '<div class="d">' + L.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + es(x[1]) + '</b></div>'; }).join('') + '</div>'; }
  function tabla(cab, filas, an, cls) { return '<div class="eatb"><table><colgroup>' + an.map(function (a) { return '<col style="width:' + a + '%">'; }).join('') + '</colgroup><thead><tr>' + cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + filas.map(function (f, k) { return '<tr class="' + (cls && cls[k] || '') + '">' + f.map(function (x, j) { return '<td' + (j === f.length - 1 ? ' class="s"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

  /* r = { empresa, formato, c: { num, nombre, ced, cargo, linea, fecha, tipo, items, entregadoPor, firmaId, originalId, firma, original, anulada } } */
  function hoja(r) {
    var c = r.c, a = c.anulada, sin = !c.num, as = c.aseo || [], solo = as.length && !c.items.length, x = a && function () { return 'x'; };
    return marco(r.empresa, r.formato.cod, solo ? 'CONSTANCIA DE ENTREGA DE INSUMOS' : 'CONSTANCIA DE ENTREGA DE EPP', sin ? 'Equipo de protección personal · N.° ____________' : 'N.° ' + c.num + ' · ' + fl(c.fecha),
      (a ? '<div class="an">ANULADA el ' + fl(a.f) + ' por ' + es(a.por) + '. Motivo: ' + es(a.mot) + '</div>' : '') +
      datos([['Colaborador', c.nombre], ['Cédula', c.ced], ['Cargo', c.cargo], ['Línea', c.linea], ['Fecha de entrega', fl(c.fecha) + (c.hora ? ', ' + h12(c.hora) : '')], ['Constancia N.°', c.num]]) +
      '<p>ECOVSA (' + es((r.empresa || {}).razonSocial) + ') hace entrega a <b>' + es(c.nombre) + '</b>, con cédula <b>' + es(c.ced || '—') + '</b>, quien ocupa el cargo de <b>' + es(c.cargo || '—') + '</b>, ' + (solo ? 'de los insumos de aseo y desinfección que se detallan a continuación, para el desempeño seguro de sus funciones.' : 'del equipo de protección personal que se detalla a continuación, para el desempeño seguro de sus funciones y conforme a la matriz de EPP de su puesto (DG-SST-03).') + (c.con ? ' Lo consumible es para los dos del equipo: también para <b>' + es(c.con.n) + '</b>' + (c.con.c ? ', ' + es(c.con.c) : '') + '.' : '') + '</p>' +
      (solo ? '' : tabla(['Artículo', 'Descripción', 'Norma', 'Cant.', 'Talla', 'Nuevo o reposición', 'Motivo'], c.items.map(function (i) { return [es(i.nombre) + (c.con && i.eq ? ' (para los dos)' : ''), es(i.espec || '—'), es(i.nor || '—'), es(i.cant), es(i.talla || '—'), es(i.nr || c.tipo || '—'), es(i.mot || '—')]; }), [18, 21, 14, 8, 8, 15, 16], x && c.items.map(x))) +
      (as.length ? '<h4>Insumos de aseo y desinfección' + (c.con ? ', para los dos' : '') + '</h4>' + tabla(['Insumo', 'Cantidad'], as.map(function (i) { return [es(i.nombre), es(i.cant + ' ' + (i.unidad || ''))]; }), [60, 40], x && as.map(x)) : '') +
      '<p class="c"><b>Declaración de compromiso del colaborador</b></p><ol>' + (solo ? ASEO : COMPROMISOS).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      '<div class="f"><div>' + (c.firma && c.firma.url ? '<img src="' + es(c.firma.url) + '" alt="Firma de ' + es(c.nombre) + '">' : '') + '<i></i><b>' + es(c.nombre) + '</b><small>Recibe · cédula ' + es(c.ced || '—') + '</small></div><div><i></i><b>' + es(c.porConfirmar ? 'Por confirmar' : c.entregadoPor) + '</b><small>' + (c.porConfirmar ? 'Logística confirma la entrega' : 'Entrega') + '</small></div></div>' +
      (sin ? '' : '<div class="p">' + (c.originalId ? 'La hoja firmada a mano está guardada con esta constancia' : c.firmaId ? 'Firmada en pantalla por quien recibe' + (c.tablet && c.tablet !== c.nombre ? ', en la tablet de ' + es(c.tablet) : '') : 'Falta la firma de quien recibe') + '</div>'));
  }
  /* r = lo que responde api_invAuditor */
  var FI = { pantalla: 'En pantalla', papel: 'En papel, con la hoja guardada', si: 'Firmada, sin la imagen', '': 'Falta la firma' };
  function lista(r, quien) {
    var L = r.lista, f = [], c = [];
    L.forEach(function (e) { f.push([fn(e.f), es(e.num), es(e.n), es(e.ced || 'Falta'), es(e.c), e.it.map(function (i) { return es(i.q + ' ' + i.n + (i.t && !/talla/i.test(i.n) ? ', talla ' + i.t : '') + (i.nor ? ', ' + i.nor : '')); }).concat((e.as || []).map(function (i) { return es('Aseo: ' + i.q + ' ' + (i.us ? i.us + ' de ' : '') + i.n); })).concat(e.co ? [es('Lo consumible, también para ' + e.co.n)] : []).join('<br>'), es(e.por || (e.cf ? 'Por confirmar' : '')), e.an ? 'Anulada: ' + es(e.an.mot) : FI[e.fi]]); c.push(e.an ? 'x' : ''); });
    return marco(r.empresa, r.formato.cod, 'ENTREGAS DE EQUIPO DE PROTECCIÓN', 'Del ' + fl(r.desde) + ' al ' + fl(r.hasta) + (quien ? ' · ' + quien : ''),
      (f.length ? tabla(['Fecha', 'Constancia', 'Persona', 'Cédula', 'Cargo', 'Qué se le entregó', 'Entregó', 'Firma'], f, [10, 15, 12, 10, 11, 21, 11, 10], c) : '<p>No hay entregas de equipo de protección entre estas fechas.</p>') +
      (r.sueltas.length ? '<h4>Entregas anotadas sin constancia</h4>' + tabla(['Fecha', 'Persona', 'Qué se le entregó'], r.sueltas.map(function (m) { return [fn(m.f), es(m.n), es(m.q + ' ' + m.it)]; }), [15, 35, 50]) : '') +
      (r.falta.length ? '<h4>Pendientes a la fecha</h4>' + tabla(['Persona', 'Cargo', 'Qué falta'], r.falta.map(function (p) { return [es(p.n), es(p.c), p.k.map(es).join('<br>')]; }), [25, 25, 50]) : '<h4>Pendientes a la fecha</h4><p>Nadie tiene equipo pendiente.</p>') +
      '<div class="p">Generada el ' + fl(r.hoy) + ' por ' + es(r.por) + '</div>', ' l');
  }
  function imprime(html, titulo, ancha) {
    var w = window.open('', '_blank'); if (!w) return false;
    html = html.replace(/src="logo-ecovsa\.png"/g, 'src="' + new URL('logo-ecovsa.png', location.href).href + '"');
    w.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>' + es(titulo) + '</title><base href="' + location.href.replace(/[^\/]*$/, '') + '"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap"><style>' + CSS +
      'body{background:#fff;margin:0}.ea{max-width:none;margin:0;padding:0}@media screen{.ea{padding:28px 32px}}@page{size:letter' + (ancha ? ' landscape' : '') + ';margin:.3in}@media print{body{zoom:.94;-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>' + html + '</body></html>');
    w.document.close();
    var ya = 0, va = function () { if (ya++) return; try { w.focus(); w.print(); } catch (e) {} }, im = [].slice.call(w.document.images), n = im.filter(function (x) { return !x.complete; }).length;
    if (!n) setTimeout(va, 500); else { im.forEach(function (x) { x.onload = x.onerror = function () { if (!--n) setTimeout(va, 200); }; }); setTimeout(va, 6000); }
    return true;
  }
  function estilo() { if (document.getElementById('estilo-epp-acta')) return; var s = document.createElement('style'); s.id = 'estilo-epp-acta'; s.textContent = CSS; document.head.append(s); }
  return { compromisos: COMPROMISOS, aseo: ASEO, hoja: hoja, lista: lista, imprime: imprime, estilo: estilo };
})();
