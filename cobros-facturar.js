/* Cobros 3.206 · Por facturar: página propia en el menú (Documentos). Primero el reporte oficial para contabilidad, con los
   últimos 12 meses para escoger; al lado, los servicios sin factura (lo que antes era «Mes por mes»). Prefijo pf-.
   Los datos son los de siempre (api_paraFacturar y api_dsoParaFacturar) y la descarga es csvPF, en Cobros.html. */
(function () {
  'use strict';
  var h = Cob2.h, E = Cob2.E, $ = h.$, $$ = h.$$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, pl = h.pl, may = h.may, hoy = h.hoy;
  var S = { q: '', fil: 'todos', ab: '', C: {}, P: {}, fijo: 0 };
  function mesHoy() { return hoy().slice(0, 7); }
  function doce() { var L = [], m = mesHoy() + '-01'; for (var i = 11; i >= 0; i--) L.push(MK.masMeses(m, -i).slice(0, 7)); return L; }
  function nMes(ym) { return may(MK.mesNombre(ym)); }
  function n1(v) { return MK.num(v, 1); }
  function lim(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); }
  function ch() { return '<svg class="pf-ch" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'; }

  /* ── los datos: PF es el reporte del mes escogido (lo leen también csvPF y recargarPF); S.C guarda lo último de cada mes ── */
  function pide() {
    if (!PF_MES) PF_MES = MK.masMeses(mesHoy() + '-01', -1).slice(0, 7);
    if (PF && PF.mes === PF_MES) return;
    if (S.P[PF_MES]) { PF = S.P[PF_MES]; return; } /* ese mes ya se pidió y no ha contestado: se espera la misma respuesta */
    var p = PF = S.P[PF_MES] = { mes: PF_MES, r: null, manual: PF_MANUAL }; PF_MANUAL = false;
    var d1 = p.mes + '-01', d2 = MK.masDias(MK.masMeses(d1, 1), -1), pinta = function () { if (MK.seccion === 'pfac' && E.vfac === 'rep' && PF === p) MK.repintar(); };
    var ya = function (r) { p.r = r || { ok: false, error: 'No se pudo consultar el reporte.' }; listo(); if (p.manual && p.r.ok && PF === p) MK.aviso('Reporte actualizado'); };
    var sol = function (r) { p.sol = r || { ok: false }; p.solListo = true; listo(); };
    function listo() { if (p.r && p.solListo) { delete S.P[p.mes]; if (p.r.ok) S.C[p.mes] = p; } pinta(); }
    MK.api('api_paraFacturar', MK.pinUso(), d1, d2).then(ya, function () { ya(null); });
    MK.api('api_dsoParaFacturar', MK.pinUso(), p.mes).then(sol, function () { sol(null); });
  }
  function solidos(p) { return (p.sol && p.sol.filas) || []; }
  function facturables(p) { return solidos(p).filter(function (f) { return f.factura !== false; }); }
  function suma(L, k) { return h.r2(L.reduce(function (s, x) { return s + (Number(x[k]) || 0); }, 0)); }

  /* ── encabezado común de las dos pestañas ── */
  function cab(p, der) {
    var n = h.nFac();
    return '<header class="cb-h o-h pf-h"><div><h1>Por facturar</h1><p>' + p + '</p></div><div class="o-hd">' + (der || '') + '</div></header>' +
      '<div class="pf-tb">' + h.seg('vfac', [['rep', 'Reporte para contabilidad'], ['mes', 'Servicios sin factura', n]], E.vfac, 'Cob2.vfac') + '</div>';
  }
  function busca(ph) { return '<div class="c-bu pf-bu">' + ic('buscar', 17) + '<input id="pf-q" type="search" placeholder="' + ph + '" value="' + esc(S.q) + '" oninput="PorF.busca(this.value)" aria-label="' + ph + '"></div>'; }

  /* ── el reporte ── */
  function filas(r) {
    var Q = lim(S.q).trim();
    return r.lineas.map(function (l, i) { return { l: l, i: i }; }).filter(function (x) {
      var l = x.l; if (S.fil === 'rev' && !l.aviso || S.fil === 'sin' && !l.sinRegla) return false;
      return !Q || lim([l.titular, l.razon, l.ruc, l.puntos.map(function (p) { return p.nombre; }).join(' '), (l.recibos || []).join(' ')].join(' ')).indexOf(Q) >= 0;
    });
  }
  function dato(t, v) { return v ? '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>' : ''; }
  function fila(x) {
    var l = x.l, ab = S.ab === 'p' + x.i, P = l.puntos.map(function (p) { return p.nombre; }), R = l.recibos || [];
    return '<div class="pf-f' + (ab ? ' ab' : '') + '"><button class="pf-r" aria-expanded="' + ab + '" onclick="PorF.fila(\'p' + x.i + '\')"><span class="pf-c"><b>' + esc(l.titular) + '</b><small>' + (l.ruc ? 'RUC ' + esc(l.ruc) + (l.dv ? ' DV ' + esc(l.dv) : '') : 'Sin RUC') + '</small></span>' +
      '<span class="pf-co">' + esc(l.detalleCobro) + (l.aviso ? '<em>' + esc(l.aviso) + '</em>' : '') + '</span><span class="pf-v">' + pl(l.visitas, 'visita', 'visitas') + '<small>' + n1(l.kg) + ' kg</small></span>' +
      '<span class="num pf-s">' + D(l.subtotal) + '</span><span class="num pf-s">' + D(l.itbms) + '</span><b class="num">' + D(l.total) + '</b>' + ch() + '</button>' +
      (ab ? '<div class="pf-d"><dl>' + dato('Razón social', esc(l.razon || '')) + dato(P.length > 1 ? 'Puntos' : 'Punto', esc(P.join(', '))) + dato('Cómo se cobra', esc(l.sinRegla ? 'Sin regla de cobro: se calcula con lo que dice su ficha' : textoReglaPF(l))) + '</dl><dl>' +
        dato('Subtotal', D(l.subtotal)) + dato('ITBMS', D(l.itbms)) + dato('Retiene', l.retiene ? D(l.retiene) : '') + dato('Se cobra', D(l.aCobrar)) + '</dl>' +
        (R.length ? '<div class="pf-re"><small>' + pl(R.length, 'recibo', 'recibos') + '</small>' + R.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>' : '') + '</div>' : '') + '</div>';
  }
  function filaS(f, i) {
    var ab = S.ab === 's' + i, C = (f.lineas || []).map(function (l) { return l.concepto; }).join(' + '), raiz = location.href.replace(/[^/]*([?#].*)?$/, '');
    return '<div class="pf-f' + (ab ? ' ab' : '') + '"><button class="pf-r" aria-expanded="' + ab + '" onclick="PorF.fila(\'s' + i + '\')"><span class="pf-c"><b>' + esc(f.nombre) + '</b><small>' + (f.ruc ? 'RUC ' + esc(f.ruc) : 'Sin RUC') + '</small></span><span class="pf-co">' + esc(C) + (f.aviso ? '<em>' + esc(f.aviso) + '</em>' : '') + '</span><span class="pf-v">' + pl(f.visitas, 'visita', 'visitas') + '<small>' + MK.num(f.kg, 0) + ' kg</small></span><span class="num pf-s">' + D(f.subtotal) + '</span><span class="num pf-s">' + D(f.itbms) + '</span><b class="num">' + D(f.total) + '</b>' + ch() + '</button>' +
      (ab ? '<div class="pf-d"><dl>' + dato('Razón social', esc(f.razonSocial || '')) + dato('Puntos', String(f.puntos)) + dato('Tickets', String(f.tickets)) + '</dl><dl>' + dato('Subtotal', D(f.subtotal)) + dato('ITBMS', D(f.itbms)) + dato('Retiene', f.retencion ? D(f.retencion) : '') + dato('Se cobra', D(h.r2(f.total - (f.retencion || 0)))) + '</dl><div class="pf-re"><a class="cb-b" href="' + esc(raiz + f.enlaceReporte) + '" target="_blank" rel="noopener">' + ic('documento', 16) + 'Ver el reporte del cliente</a></div></div>' : '') + '</div>';
  }
  function titulos() { return '<div class="pf-r pf-th" aria-hidden="true"><span>Cliente</span><span>Cobro del mes</span><span class="pf-v">Servicio</span><span class="pf-s">Subtotal</span><span class="pf-s">ITBMS</span><span class="r">Total</span><i></i></div>'; }
  function total(t, v, kg, s, i, T) { return '<div class="pf-r pf-to"><span class="pf-c"><b>' + t + '</b></span><span class="pf-co"></span><span class="pf-v">' + pl(v, 'visita', 'visitas') + '<small>' + kg + ' kg</small></span><span class="num pf-s">' + D(s) + '</span><span class="num pf-s">' + D(i) + '</span><b class="num">' + D(T) + '</b><i></i></div>'; }
  function lista(p) {
    var L = filas(p.r), t = p.r.totales, todo = !S.q.trim() && S.fil === 'todos', X = L.map(function (x) { return x.l; });
    return L.length ? titulos() + L.map(fila).join('') + (todo ? total('Total', t.visitas, n1(t.kg), t.subtotal, t.itbms, t.total) : total(pl(L.length, 'cliente', 'clientes'), suma(X, 'visitas'), n1(suma(X, 'kg')), suma(X, 'subtotal'), suma(X, 'itbms'), suma(X, 'total'))) : '<p class="va">' + (S.q.trim() ? 'Nada con «' + esc(S.q) + '».' : 'No hay nada que facturar en ' + esc(MK.mesNombre(p.mes)) + '.') + '</p>';
  }
  function reporte() {
    pide(); var p = PF.r ? PF : S.C[PF_MES] || PF, r = p.r, car = !PF.r || !PF.solListo, si = !car && PF.r.ok, cur = PF_MES === mesHoy();
    var der = '<button class="cb-b" onclick="recargarPF(true)"' + (car ? ' disabled' : '') + '>' + ic('renovar', 16) + (car ? 'Actualizando…' : 'Actualizar') + '</button><button class="cb-b" onclick="PorF.imprime()"' + (si ? '' : ' disabled') + '>' + ic('imprimir', 16) + 'Imprimir o PDF</button><button class="cb-b pri" onclick="csvPF()"' + (si ? '' : ' disabled') + '>' + ic('bajar', 16) + 'Descargar</button>';
    var H = '<div class="cb c-pg pf-pg" id="pf-rep">' + cab('Lo que se factura cada mes, según las recolecciones y el plan de cada cliente.', der) +
      '<div class="pf-ms" role="group" aria-label="Mes del reporte">' + doce().map(function (m) { return '<button aria-pressed="' + (m === PF_MES) + '" onclick="PorF.mes(\'' + m + '\')" aria-label="' + esc(nMes(m)) + '"><b>' + may(MK.MESES[+m.slice(5) - 1]) + '</b><small>' + (m === mesHoy() ? 'En curso' : m.slice(0, 4)) + '</small></button>'; }).join('') + '</div>';
    if (!r) return H + '<section class="li"><p class="va">Calculando lo de ' + esc(MK.mesNombre(PF_MES)) + '…</p></section></div>';
    if (!r.ok) return H + '<section class="li"><div class="va"><p>' + esc(r.error || 'No se pudo consultar el reporte.') + '</p><button class="cb-b pf-ot" onclick="recargarPF(true)">Intentar otra vez</button></div></section></div>';
    var t = r.totales, V = solidos(p), W = facturables(p), rev = r.lineas.filter(function (l) { return l.aviso; }).length, sin = r.lineas.filter(function (l) { return l.sinRegla; }).length;
    if (S.fil === 'rev' && !rev || S.fil === 'sin' && !sin) S.fil = 'todos';
    H += '<div class="nu pf-nu"><div><span>A facturar, ' + esc(MK.mesNombre(p.mes)) + '</span><b class="num">' + D(t.total) + '</b><small>' + D(t.subtotal) + ' más ITBMS ' + D(t.itbms) + '</small></div><div><span>Se cobra</span><b class="num">' + D(t.aCobrar) + '</b><small>' + (t.retenedores ? pl(t.retenedores, 'cliente retiene', 'clientes retienen') + ' ' + D(t.retiene) : 'Sin retenciones') + '</small></div><div><span>Clientes</span><b class="num">' + t.titulares + '</b><small>' + pl(t.visitas, 'visita', 'visitas') + ', ' + n1(t.kg) + ' kg</small></div>' +
      (W.length ? '<div><span>Desechos sólidos, aparte</span><b class="num">' + D(suma(W, 'total')) + '</b><small>' + pl(W.length, 'cliente', 'clientes') + '</small></div>' : '<div class="' + (rev ? '' : 'v') + '"><span>Por revisar</span><b class="num">' + rev + '</b><small>' + (rev ? 'Sin ficha o sin tarifa' : 'Todo tiene tarifa') + '</small></div>') + '</div>' +
      (cur ? '<p class="pf-av">' + esc(nMes(p.mes)) + ' sigue en curso: las cifras cambian con cada recolección hasta que cierre el mes.</p>' : '') +
      '<section class="li pf-l"><div class="to">' + busca('Cliente, RUC o recibo') + (rev || sin ? h.seg('pffil', [['todos', 'Todos', r.lineas.length]].concat(rev ? [['rev', 'Por revisar', rev]] : [], sin ? [['sin', 'Sin regla de cobro', sin]] : []), S.fil, 'PorF.fil') : '') + (S.fil === 'sin' ? '<p class="pf-no">Se calculan con lo que dice su ficha. La regla la pone Mercadeo en la hoja del cliente, en «Cobro y certificados».</p>' : '') + '</div><div id="pf-li">' + lista(p) + '</div></section>';
    if (V.length) H += '<section class="li pf-l pf-so"><div class="to"><h2>Desechos sólidos</h2><p class="pf-no">Tienen su propio plan: cuota por sucursal, visita y tonelada, con el mínimo del mes.</p></div>' + titulos() + V.map(filaS).join('') + total('Total', suma(W, 'visitas'), MK.num(suma(W, 'kg'), 0), suma(W, 'subtotal'), suma(W, 'itbms'), suma(W, 'total')) + '</section>';
    else if (p.solListo && (!p.sol || p.sol.ok === false)) H += '<p class="pf-av">No se pudo consultar Desechos sólidos: la descarga y la hoja no los incluyen. Toca Actualizar para intentarlo otra vez.</p>';
    return H + '</div>';
  }

  /* ═══ LA HOJA: el documento oficial, con el membrete y la forma de los demás documentos de ECOVSA ═══ */
  function membrete(tit, sub) {
    var e = (MK.base || {}).empresa || {}, u = MK.usuario || {};
    return '<div class="dm"><img class="dm-logo" src="logo-ecovsa.png" alt="ECOVSA"><div class="dm-e"><b>' + esc(e.razonSocial || 'ECOTERMO DE PANAMA S.A.') + '</b><span>' + esc(e.comercial || 'ECOVSA') + ' · Recolección, transporte y tratamiento de desechos hospitalarios</span><span>RUC ' + esc(e.ruc || '1074020-1-552789') + ' DV ' + esc(e.dv || '50') + (e.direccion ? ' · ' + esc(e.direccion) : '') + '</span>' + (e.telefono || e.correo ? '<span>' + esc([e.telefono ? 'Tel. ' + e.telefono : '', e.correo].filter(Boolean).join(' · ')) + '</span>' : '') + '</div>' +
      '<div class="dm-r"><b>' + tit + '</b><span class="pe">' + esc(sub) + '</span><span>Cifras en balboas · emitido el ' + esc(fl(hoy(), 1)) + (u.nombre ? ' por ' + esc(u.nombre) : '') + '</span></div></div>' +
      '<div class="dm-res"><span class="ok">' + esc('Empresa registrada ante el Ministerio de Salud · ' + (e.resolucion || 'Resolución Sanitaria N° 1519 del 10 de diciembre de 2025')) + '</span><span>Documento interno para contabilidad</span></div>';
  }
  var CSS = '@page{size:letter landscape;margin:10mm 9mm 12mm;@bottom-left{content:"ECOVSA · Por facturar";font:8px Archivo,Arial,sans-serif;color:#5d6a80}@bottom-right{content:"Página " counter(page) " de " counter(pages);font:8px Archivo,Arial,sans-serif;color:#5d6a80}}' +
    '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#eef1f6;color:#0f2140;font:11px/1.4 Archivo,Arial,sans-serif;font-variant-numeric:tabular-nums}' +
    '.hoja{max-width:1080px;margin:22px auto;padding:26px 28px 24px;background:#fff;border-radius:4px;box-shadow:0 10px 34px rgba(15,42,87,.14)}.dm-r .pe{font-size:13px;font-weight:600;color:#0f2140}' +
    '.ci{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;margin:0 0 14px;border:1px solid #dfe4ec;border-radius:10px;overflow:hidden}.ci div{padding:9px 13px}.ci div+div{border-left:1px solid #dfe4ec}.ci .g{background:#14306b;color:#fff}.ci span,.ci small{display:block;font-size:9.5px;color:#5d6a80}.ci b{display:block;font-size:15px;font-weight:700;letter-spacing:-.01em}.ci .g :is(span,small){color:#cdd9ee}' +
    '.pre{margin:0 0 12px;padding:7px 12px;border-radius:8px;background:#fff4d6;color:#6b4a00;font-weight:600}h2{margin:18px 0 6px;font-size:13px;color:#0f2a57;break-after:avoid}thead{break-after:avoid}' +
    'table{width:100%;border-collapse:collapse}th{padding:6px;background:#0f2a57;color:#fff;font-size:9px;font-weight:600;text-align:left;vertical-align:bottom}td{padding:6px;border-bottom:1px solid #e3e8ef;vertical-align:top;font-size:10px}td b{font-weight:700}td small{display:block;font-size:9px;line-height:1.35;color:#4a5870}tbody tr:nth-child(even) td{background:#f7f9fc}tr{break-inside:avoid}.n{text-align:right;white-space:nowrap}.nw{white-space:nowrap}.cl{width:19%}.pu{width:13%}.co{width:17%}.re{width:13%}.re small span{white-space:nowrap}' +
    'tfoot{display:table-row-group}tfoot td{padding:8px 6px;border:0;border-top:2px solid #0f2a57;background:#eaf1fa!important;font-weight:700}.av{display:block;width:fit-content;margin-top:3px;padding:1px 6px;border-radius:4px;background:#fff4d6;color:#7a5200;font-size:9px;font-weight:600}.falta{color:#b3261e}' +
    '.no{margin:12px 0 0;font-size:9.5px;color:#5d6a80}.fi{display:flex;gap:34px;margin-top:52px;break-inside:avoid}.fi div{flex:1;padding-top:6px;border-top:1px solid #0f2140;font-size:10px}.fi b{display:block}.fr{display:flex;height:5px;margin-top:22px;border-radius:5px;overflow:hidden}.fr i:nth-child(1){flex:50;background:#0c5395}.fr i:nth-child(2){flex:28;background:#00782e}.fr i:nth-child(3){flex:22;background:#86b62c}' +
    '@media screen and (max-width:900px){.hoja{margin:0;border-radius:0;padding:16px;overflow-x:auto}.ci{grid-auto-flow:row;grid-template-columns:1fr 1fr}table{min-width:920px}}@media print{body{background:#fff}.hoja{max-width:none;margin:0;padding:0;box-shadow:none;overflow:visible}}';
  /* tit: en mayúsculas; per: el período; nom: el nombre con que se guarda el PDF */
  function hoja(tit, per, nom, cuerpo, nota) {
    var u = MK.usuario || {}, w = window.open('', '_blank'); if (!w) { MK.aviso('Permite las ventanas nuevas para ver la hoja.'); return; }
    w.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(nom) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap"><style>' + CSS + '</style><link rel="stylesheet" href="documento.css"></head><body>' +
      '<div class="barra doc-barra"><span class="db-marca"><img src="ecovsa-letras.png" alt="ECOVSA"></span><span class="ti">' + esc(nom) + '</span><button class="db-pdf" onclick="print()">Imprimir o guardar en PDF</button></div>' +
      '<main class="hoja">' + membrete(tit, per) + cuerpo + '<p class="no">' + nota + '</p><div class="fi"><div><b>Preparado por</b>' + esc(u.nombre ? u.nombre + ' · Cobros' : 'Cobros') + '</div><div><b>Revisado por</b>Nombre y fecha</div><div><b>Recibido por</b>Contabilidad, nombre y fecha</div></div><div class="fr"><i></i><i></i><i></i></div></main></body></html>');
    w.document.close();
  }
  function th(L, C) { return '<thead><tr>' + L.map(function (t, i) { return '<th class="' + (t[0] === '>' ? 'n' : (C || {})[i] || '') + '">' + t.replace(/^>/, '') + '</th>'; }).join('') + '</tr></thead>'; }
  function m2(v) { return MK.num(v, 2); }
  function imprime() {
    var p = PF; if (!p || !p.r || !p.r.ok || !p.solListo) return; var r = p.r, t = r.totales, W = facturables(p), mes = nMes(p.mes), av = r.lineas.filter(function (l) { return l.aviso; }).length;
    var C = '<div class="ci"><div class="g"><span>Total a facturar</span><b>B/. ' + m2(t.total) + '</b><small>' + m2(t.subtotal) + ' más ITBMS ' + m2(t.itbms) + '</small></div><div><span>Se cobra</span><b>B/. ' + m2(t.aCobrar) + '</b><small>' + (t.retenedores ? t.retenedores + (t.retenedores === 1 ? ' retiene ' : ' retienen ') + m2(t.retiene) : 'Sin retenciones') + '</small></div><div><span>Clientes</span><b>' + t.titulares + '</b><small>' + pl(t.visitas, 'visita', 'visitas') + '</small></div><div><span>Kilos recolectados</span><b>' + n1(t.kg) + '</b><small>Según los recibos</small></div>' + (W.length ? '<div><span>Desechos sólidos</span><b>B/. ' + m2(suma(W, 'total')) + '</b><small>Aparte, al final</small></div>' : '') + '</div>' +
      (p.mes === mesHoy() ? '<p class="pre">Preliminar: ' + esc(MK.mesNombre(p.mes)) + ' sigue en curso y las cifras pueden cambiar.</p>' : '') +
      '<table>' + th(['>N.°', 'Cliente', 'Puntos', '>Visitas', '>Kg', 'Cobro', '>Subtotal', '>ITBMS', '>Total', '>Retiene', '>Se cobra', 'Recibos'], { 1: 'cl', 2: 'pu', 5: 'co', 11: 're' }) + '<tbody>' + r.lineas.map(function (l, i) {
        return '<tr><td class="n">' + (i + 1) + '</td><td><b>' + esc(l.titular) + '</b>' + (l.razon && l.razon !== l.titular ? '<small>' + esc(l.razon) + '</small>' : '') + (l.ruc ? '<small class="nw">RUC ' + esc(l.ruc) + (l.dv ? ' DV ' + esc(l.dv) : '') + '</small>' : '<small class="falta">Sin RUC</small>') + '</td><td><small>' + esc(l.puntos.map(function (q) { return q.nombre; }).join(', ')) + '</small></td><td class="n">' + l.visitas + '</td><td class="n">' + n1(l.kg) + '</td><td>' + esc(l.detalleCobro) + (l.regla ? '<small>' + esc(textoReglaPF(l)) + '</small>' : '') + (l.aviso ? '<span class="av">' + esc(l.aviso) + '</span>' : '') + '</td><td class="n">' + m2(l.subtotal) + '</td><td class="n">' + m2(l.itbms) + '</td><td class="n"><b>' + m2(l.total) + '</b></td><td class="n">' + (l.retiene ? m2(l.retiene) : '') + '</td><td class="n">' + m2(l.aCobrar) + '</td><td class="re"><small>' + (l.recibos || []).map(function (f) { return '<span>' + esc(f) + '</span>'; }).join(', ') + '</small></td></tr>';
      }).join('') + '</tbody><tfoot><tr><td></td><td>Total, ' + pl(t.titulares, 'cliente', 'clientes') + '</td><td></td><td class="n">' + t.visitas + '</td><td class="n">' + n1(t.kg) + '</td><td></td><td class="n">' + m2(t.subtotal) + '</td><td class="n">' + m2(t.itbms) + '</td><td class="n">' + m2(t.total) + '</td><td class="n">' + (t.retiene ? m2(t.retiene) : '') + '</td><td class="n">' + m2(t.aCobrar) + '</td><td></td></tr></tfoot></table>';
    if (W.length) C += '<h2>Desechos sólidos</h2><table>' + th(['>N.°', 'Cliente', '>Puntos', '>Visitas', '>Kg', 'Cobro', '>Subtotal', '>ITBMS', '>Total', '>Retiene', '>Se cobra']) + '<tbody>' + W.map(function (f, i) { return '<tr><td class="n">' + (i + 1) + '</td><td><b>' + esc(f.nombre) + '</b>' + (f.razonSocial && f.razonSocial !== f.nombre ? '<small>' + esc(f.razonSocial) + '</small>' : '') + (f.ruc ? '<small>RUC ' + esc(f.ruc) + '</small>' : '<small class="falta">Sin RUC</small>') + '</td><td class="n">' + f.puntos + '</td><td class="n">' + f.visitas + '</td><td class="n">' + MK.num(f.kg, 0) + '</td><td>' + esc((f.lineas || []).map(function (l) { return l.concepto; }).join(' + ')) + (f.aviso ? '<span class="av">' + esc(f.aviso) + '</span>' : '') + '</td><td class="n">' + m2(f.subtotal) + '</td><td class="n">' + m2(f.itbms) + '</td><td class="n"><b>' + m2(f.total) + '</b></td><td class="n">' + (f.retencion ? m2(f.retencion) : '') + '</td><td class="n">' + m2(f.total - (f.retencion || 0)) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td></td><td>Total, ' + pl(W.length, 'cliente', 'clientes') + '</td><td></td><td class="n">' + suma(W, 'visitas') + '</td><td class="n">' + MK.num(suma(W, 'kg'), 0) + '</td><td></td><td class="n">' + m2(suma(W, 'subtotal')) + '</td><td class="n">' + m2(suma(W, 'itbms')) + '</td><td class="n">' + m2(suma(W, 'total')) + '</td><td class="n">' + (suma(W, 'retencion') ? m2(suma(W, 'retencion')) : '') + '</td><td class="n">' + m2(suma(W, 'total') - suma(W, 'retencion')) + '</td></tr></tfoot></table>';
    hoja('SERVICIOS POR FACTURAR', mes, 'Por facturar ' + MK.mesNombre(p.mes) + ' · ECOVSA', C, (av ? '<b>' + pl(av, 'cliente tiene', 'clientes tienen') + ' un aviso por revisar antes de facturar.</b> ' : '') + (!p.sol || p.sol.ok === false ? 'No incluye desechos sólidos: no se pudieron consultar. ' : '') + 'Fuente: recibos de recolección del mes y plan vigente de cada cliente. La factura la emite contabilidad en Sage.');
  }

  /* después de pintar: el mes escogido a la vista y el buscador con su foco */
  var pi = MK.op.pintar; MK.op.pintar = function (id) {
    var q = document.activeElement && document.activeElement.id === 'pf-q'; pi(id); if (id !== 'pfac') return;
    var z = $('.pf-ms'), o = z && $('[aria-pressed=true]', z); if (o && z.scrollWidth > z.clientWidth) z.scrollLeft = o.offsetLeft - z.clientWidth / 2 + o.offsetWidth / 2;
    if (q && (q = $('#pf-q'))) { q.focus({ preventScroll: true }); q.setSelectionRange(99, 99); }
  };
  /* desde el menú siempre abre en el reporte; «Ver la relación», del Inicio, abre en Servicios sin factura */
  var ir = MK.ir; MK.ir = function (id) { if (id === 'pfac' && MK.seccion !== 'pfac') { if (!S.fijo) E.vfac = 'rep'; S.q = ''; S.fil = 'todos'; S.ab = ''; } S.fijo = 0; return ir.apply(this, arguments); };
  function pintaL() { var z = $('#pf-li'), p = PF && PF.r ? PF : S.C[PF_MES]; if (z && p && p.r && p.r.ok) z.innerHTML = lista(p); }

  window.PorF = { S: S, cab: cab, buscador: busca, reporte: reporte, hoja: hoja, th: th, imprime: imprime,
    ver: function (t) { S.fijo = 1; E.vfac = t; MK.ir('pfac'); }, mes: function (m) { PF_MES = m; S.ab = ''; S.fil = 'todos'; MK.repintar(); }, fil: function (f) { S.fil = f; S.ab = ''; MK.repintar(); },
    fila: function (id) { S.ab = S.ab === id ? '' : id; var y = scrollY; MK.repintar(); scrollTo(0, y); var e = $('.pf-f.ab .pf-r'); if (e) e.focus({ preventScroll: true }); },
    busca: function (v) { clearTimeout(S.tq); S.tq = setTimeout(function () { S.q = v; S.ab = ''; if (E.vfac === 'mes') MK.repintar(); else pintaL(); }, 180); } };
  if (MK.base && MK.seccion === 'pfac') MK.repintar();
})();
