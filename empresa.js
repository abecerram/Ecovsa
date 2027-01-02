/* La carpeta de una empresa con varias sedes y la hoja «Licitación» de los clientes de gobierno.
   Solo pintan, con las piezas de hojas.js. Los datos (R) y lo que hace cada botón siguen en MerCliente.html. */
(function () {
  'use strict';
  var R = null, F = null, E = function (s) { return MK.esc(s); }, IC = function (n, s) { return MK.ic(n, s); }, D = function (n) { return MK.dinero(n); }, SINC = null;
  var n1 = function (v) { return (Math.round((Number(v) || 0) * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }); };
  var suma = function (k) { return F.sedes().reduce(function (a, x) { return a + (Number(x[k]) || 0); }, 0); };
  var fuera = function (x) { return ['mora', 'pausa', 'cierre', 'retiro'].indexOf(String(x.situacion || '').toLowerCase()) >= 0; };
  var y = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]; };

  /* ── gobierno: cómo va el pago ── */
  var PASOS = [['presentar', 'Por presentar'], ['tesoreria', 'En tesorería'], ['refrendo', 'En refrendo'], ['pagar', 'Por pagar'], ['pagada', 'Pagada']];
  function nPaso(p) { return PASOS.map(function (x) { return x[0]; }).indexOf(p); }
  function mes(p) { return MK.mesNombre(p).split(' ')[0]; }
  /* lo que hay que saber primero: un papel que falta, un pago pasado de plazo o en qué paso va el más viejo */
  function pago(g) {
    if (!g) return null;
    if (!g.proceder) return { c: 'bad', t: 'Falta la orden de proceder', d: 'Sin ella sus sedes no se programan ni se cobran' };
    if (!g.refrendo) return { c: 'warn', t: 'Falta el refrendo de la Contraloría', d: 'El contrato todavía no lo tiene anotado' };
    var P = (g.pagos || []).filter(function (x) { return x.paso !== 'pagada'; }).sort(function (a, b) { var o = { bad: 0, warn: 1 }; return (a.aten in o ? o[a.aten] : 2) - (b.aten in o ? o[b.aten] : 2) || (a.p < b.p ? -1 : 1); }), x = P[0];
    if (!x) return null;
    var m = mes(x.p);
    if (x.paso === 'presentar') return { c: x.aten || 'info', t: 'Falta presentar el cobro de ' + m, d: x.txt + ((x.faltan || []).length ? '. Falta ' + y(x.faltan) : '') };
    return { c: x.aten || 'info', t: x.aten === 'bad' ? 'El pago de ' + m + ' pasó su plazo' : 'El pago de ' + m + ' está ' + PASOS[nPaso(x.paso)][1].toLowerCase(), d: x.txt };
  }
  function etiqueta() { return '<span class="tag t-go">' + IC('sello', 13) + 'Gobierno</span>'; }

  /* ── la hoja «Licitación» ── */
  function lic() {
    var g = R.cliente.gob; if (!g) return '';
    var fin = g.hasta ? MK.dias(MK.hoy, g.hasta) : null, tot = g.proceder && g.hasta ? Math.max(1, MK.dias(g.proceder, g.hasta)) : 0, va = tot ? Math.max(0, Math.min(100, MK.dias(g.proceder, MK.hoy) / tot * 100)) : 0;
    var vida = tot ? '<div class="h-vida ' + (fin < 0 ? 'bad' : fin <= 90 ? 'warn' : '') + '"><div class="h-sh"><h3>' + (fin < 0 ? 'Terminó hace ' + -fin + ' días' : fin <= 90 ? 'Termina en ' + fin + ' días' : 'Vigente, le quedan ' + Math.round(fin / 30) + ' meses') + '</h3></div><div class="li"><i style="width:' + va.toFixed(1) + '%"></i><u style="left:' + va.toFixed(1) + '%"><em>Hoy</em></u></div><div class="ex"><span>' + E(MK.fechaLarga(g.proceder)) + '</span><span>' + E(MK.fechaLarga(g.hasta)) + '</span></div></div>' : '';
    var papel = function (t, v, f, no) { var ok = v || f; return '<div class="h-f">' + HOJAS.cir(ok ? 'check' : 'alerta', ok ? 'ok' : 'warn') + '<div><b>' + t + '</b><small>' + (ok ? [v ? E(v) : '', f ? E(MK.fechaLarga(f)) : ''].filter(Boolean).join(' · ') : no) + '</small></div></div>'; };
    var P = (g.pagos || []).slice().sort(function (a, b) { return a.p < b.p ? 1 : -1; });
    return HOJAS.tit('Licitación', E([g.acto ? 'Acto ' + g.acto : '', g.modalidad].filter(Boolean).join(' · ')), g.cod ? HOJAS.bot('Ver la licitación', 'embudo', 'data-op="' + E(g.cod) + '"') : '', vida) +
      '<div class="h-2 h-lic"><section class="h-se"><div class="h-sh"><h3>Cómo va el pago</h3>' + (g.plazo ? '<span class="h-pie">Plazo de ' + g.plazo + ' días hábiles</span>' : '') + '</div>' +
      (P.length ? P.map(function (x) { var i = nPaso(x.paso); return '<div class="h-pa ' + (x.paso === 'pagada' ? 'ok' : x.aten || '') + '"><div><b>' + E(F.titulo(MK.mesNombre(x.p))) + '</b><strong>' + (x.monto ? D(x.monto) : '') + '</strong></div><ol aria-hidden="true">' + PASOS.map(function (p, j) { return '<li class="' + (j < i || x.paso === 'pagada' ? 'h' : j === i ? 'a' : '') + '"></li>'; }).join('') + '</ol><p><b>' + PASOS[i][1] + '</b> · ' + E(x.txt) + ((x.faltan || []).length && x.paso === 'presentar' ? '. Falta ' + E(y(x.faltan)) : '') + '</p></div>'; }).join('') : HOJAS.vac('billete', 'Todavía no hay cobros presentados', '')) +
      '<p class="h-pie">Al Estado se le cobra por gestión: se presenta, pasa por tesorería y refrendo, y luego pagan. Lo lleva Cobros en «Cobros al Estado»; aquí solo se consulta.</p></section>' +
      '<section class="h-se"><h3>Los papeles</h3>' + papel('Resolución de adjudicación', g.resolucion ? 'N.º ' + g.resolucion : '', g.resolucionFecha, 'Sin anotar') + papel(g.tipoDoc === 'orden' ? 'Orden de compra' : 'Contrato', g.numero ? 'N.º ' + g.numero : '', g.fechaDoc, 'Sin número') + papel('Refrendo de la Contraloría', '', g.refrendo, 'Todavía no lo tiene') + papel('Orden de proceder', '', g.proceder, 'Falta: sin ella no se programa ni se cobra') +
      (g.adendas || []).map(function (a) { return papel('Adenda ' + E(a.num || ''), a.motivo, a.fecha, ''); }).join('') +
      '<h3 style="margin-top:26px">Lo que se ganó</h3><dl class="h-dl ap">' + [['Entidad', g.entidad], ['Servicio', g.objeto], ['Monto del contrato', g.monto ? D(g.monto) : ''], ['Sedes', g.sedes]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + E(x[1]) + '</dd></div>'; }).join('') + '</dl></section></div>';
  }

  /* ── la carpeta de la empresa ── */
  function cabeza() {
    var c = R.cliente, S = F.sedes(), tel = F.telDe(), ed = F.puedeEditar(), act = S.filter(function (x) { return !fuera(x); }).length;
    return '<header class="fx-h e"><div class="fx-fo"><div class="ph">' + IC('carpetas', 27) + '</div></div>' +
      '<div class="fx-n"><h1>' + E(F.nomEmpresa()) + '</h1><p>' + [c.ruc ? 'RUC ' + E(c.ruc + F.dvTx()) : 'Sin RUC', S.length + ' sedes'].join('<i></i>') + '</p><div class="fx-g">' + (c.gob ? etiqueta() : '') + (act < S.length ? '<span class="tag t-warn">' + (S.length - act) + ' fuera de servicio</span>' : '<span class="tag t-ok">Todas activas</span>') + F.tagTarde() + '</div><div class="hj-ver">' + F.selector(false) + '</div></div>' +
      '<div class="fx-a">' + (tel ? '<a class="fx-i" id="q-tel" href="tel:' + E(tel.replace(/[^\d+]/g, '')) + '" title="Llamar" aria-label="Llamar">' + IC('telefono', 19) + '</a><button class="fx-i wa" id="q-wa" title="WhatsApp" aria-label="WhatsApp">' + IC('whatsapp', 19) + '</button>' : '') +
      '<button class="fx-i" id="q-mail" title="Correo" aria-label="Correo">' + IC('correo', 19) + '</button><button class="h-b pri" id="q-act">' + IC('nota', 17) + '<span>Anotar</span></button>' +
      '<div class="fx-m"><button class="fx-i" id="fx-mas" title="Más" aria-label="Más acciones" aria-expanded="false">' + IC('menu', 19) + '</button><div class="fx-mm" id="fx-mm"><button id="q-tar">' + IC('tarea', 17) + 'Nueva tarea</button>' +
      (ed ? '<button data-edemp>' + IC('lapiz', 17) + 'Editar la empresa</button><button data-mc49="sucursal">' + IC('mas', 17) + 'Agregar sede</button>' : '') +
      '<button data-una>' + IC('lista', 17) + (F.una() ? 'Ver todas las hojas seguidas' : 'Ver una hoja a la vez') + '</button><button id="fx-re">' + IC('renovar', 17) + 'Actualizar</button></div></div></div></header>';
  }
  function motivo(x) { if (fuera(x)) return F.titulo(x.situacion === 'mora' ? 'suspendida por mora' : x.situacion === 'pausa' ? 'en pausa' : 'de baja'); var s = x.salud || {}; return (s.motivos || [])[0] || 'Todo en orden'; }
  function nivel(x) { return fuera(x) ? 'baja' : (x.salud || {}).nivel || 'sano'; }

  /* lo que pide atención en toda la empresa: una línea por asunto, no una por sede */
  function toca() {
    var S = F.sedes().filter(function (x) { return !fuera(x); }), g = R.cliente.gob, L = [], p = pago(g), nom = function (l) { return l.length === S.length ? 'En todas sus sedes' : 'En ' + y(l.slice(0, 3).map(function (x) { return F.corto(x.nombre); })) + (l.length > 3 ? ' y ' + (l.length - 3) + ' más' : ''); };
    var V = S.filter(function (x) { return x.vencido > 0; }), C = S.filter(function (x) { return x.diasVence !== null && x.diasVence !== undefined && x.diasVence <= 90; }), B = S.filter(function (x) { return (x.salud || {}).baja || (x.salud || {}).kilos === 'ojo'; });
    if (p) L.push({ c: p.c, ic: 'sello', t: p.t, d: p.d, ir: 's-lic', b: ['Ver el pago', 'ojo', 'data-ir="s-lic"'] });
    if (V.length) L.push({ c: 'bad', ic: 'billete', t: 'Cobrar ' + D(V.reduce(function (a, x) { return a + Number(x.vencido); }, 0)) + ' vencido', d: nom(V), b: ['Recordar', 'whatsapp', 'data-e="cobrar"'] });
    if (C.length) L.push({ c: 'warn', ic: 'contrato', t: C.length === 1 ? 'Un contrato por renovar' : C.length + ' contratos por renovar', d: nom(C), b: ['Ver sedes', 'edificio', 'data-ir="e-sedes"'] });
    if (!F.regla()) L.push({ c: 'warn', ic: 'moneda', t: 'Poner la regla de cobro', d: 'La empresa todavía no tiene una para todas sus sedes', b: ['Ver', 'ojo', 'data-ir="e-cobro"'] });
    if (B.length) L.push({ c: 'warn', ic: 'tendencia', t: B.length === 1 ? 'Una sede genera menos' : B.length + ' sedes generan menos', d: nom(B), b: ['Ver sedes', 'edificio', 'data-ir="e-sedes"'] });
    if (SINC) L.push({ c: 'warn', ic: 'caja', t: 'Confirmar lo contratado', d: SINC === S.length ? 'En todas sus sedes' : 'En ' + SINC + ' de ' + S.length + ' sedes', b: ['Ver sedes', 'edificio', 'data-ir="e-sedes"'] });
    return L;
  }
  function boton(x, pri) { return '<button type="button" class="h-b' + (pri ? ' pri' : '') + '" ' + x.b[2] + '>' + IC(x.b[1], 17) + '<span>' + x.b[0] + '</span></button>'; }
  function pinta() {
    var el = document.getElementById('e-toca'); if (!el) return; var L = toca(), p = L[0];
    el.innerHTML = (p ? '<article class="h-pri ' + p.c + '">' + HOJAS.cir(p.ic, p.c) + '<div class="tx"><small>Lo primero</small><b>' + E(p.t) + '</b><span>' + E(p.d) + '</span></div><div class="bs">' + boton(p, true) + '</div></article>' : HOJAS.vac('check', 'Todo en orden', 'Ninguna sede pide atención ahora.')) +
      (L.length > 1 ? '<div class="h-se h-col"><h3>Después</h3>' + L.slice(1).map(function (x) { return '<div class="h-f">' + HOJAS.cir(x.ic, x.c) + '<div><b>' + E(x.t) + '</b><small>' + E(x.d) + '</small></div>' + boton(x) + '</div>'; }).join('') + '</div>' : '');
    el.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-ir')) F.irA(b.getAttribute('data-ir')); else if (b.hasAttribute('data-e')) F.cobrar(F.sedes().filter(function (x) { return !fuera(x) && x.vencido > 0; })); };
    var s = document.querySelector('.fx-l [data-ix="e-hoy"]'); if (s) { var k = s.querySelector('small'); if (k) k.remove(); s.insertAdjacentHTML('beforeend', '<small>' + (L.length ? L.length + ' por hacer' : 'al día') + '</small>'); }
  }
  function resumen() {
    var c = R.cliente, d = R.datos, S = F.sedes(), debe = suma('saldo'), ini = S.map(function (x) { return String(x.desde || ''); }).concat(String(d['inicio recoleccion'] || '')).filter(Boolean).sort()[0], q = [['Cliente desde', ini ? MK.mesNombre(ini.slice(0, 7)) : ''], ['Kilos al mes', n1(suma('kgMes')) + ' kg entre todas'], [c.gob ? 'En gestión de pago' : 'Debe', debe > 0 ? D(debe) : 'Nada']].filter(function (x) { return x[1]; });
    return HOJAS.tit('Inicio', E(c.razon || F.nomEmpresa()), '', '<dl class="h-qn">' + q.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + E(x[1]) + '</dd></div>'; }).join('') + '</dl>') +
      '<div class="h-2 h-hoy"><div id="e-toca"></div><section class="h-an2 e-ca"><h3>Sus sedes</h3>' + S.map(function (x) { return '<button type="button" class="n-' + nivel(x) + '" data-sede="' + E(x.id) + '"><i class="cf" aria-hidden="true"></i><span><b>' + E(F.corto(x.nombre)) + '</b><small>' + E(c.gob && /^Debe/.test(motivo(x)) ? 'Todo en orden' : motivo(x)) + '</small></span>' + IC('flecha', 15) + '</button>'; }).join('') + '</section></div>';
  }
  function sedes() {
    var S = F.sedes(), N = { sano: ['Sano', 'ok'], crecer: ['Puede crecer', 'info'], atencion: ['Atención', 'warn'], riesgo: ['En riesgo', 'bad'], baja: ['Fuera', 'gris'] };
    return HOJAS.tit('Las sedes', S.length + ' sedes, una al lado de la otra', F.puedeEditar() ? '<button type="button" class="h-b" data-mc49="sucursal">' + IC('mas', 17) + '<span>Agregar sede</span></button>' : '') +
      '<div class="e-tb"><table><thead><tr><th>Sede</th><th>Lo contratado</th><th>Recolección</th><th class="r">Kilos al mes</th><th>Contrato</th><th class="r">Debe</th><th>Salud</th></tr></thead><tbody>' + S.map(function (x) {
        var n = N[nivel(x)] || N.sano, v = x.diasVence; return '<tr data-sede="' + E(x.id) + '"><td data-t="Sede"><button type="button" class="h-tx">' + E(F.corto(x.nombre)) + '</button><small>' + E(F.titulo(x.region)) + '</small></td><td data-t="Lo contratado" id="emp-lc-' + E(x.id) + '">…</td><td data-t="Recolección">' + E(F.titulo(x.frecuencia) || '—') + '<small>' + (x.proximaVisita ? 'Próxima ' + E(MK.fechaCorta(x.proximaVisita)) : 'Sin fecha') + '</small></td><td class="r" data-t="Kilos al mes">' + n1(x.kgMes) + (x.planKg && !F.planCompartido() ? '<small>de ' + n1(x.planKg) + '</small>' : '') + '</td>' +
          '<td data-t="Contrato">' + (v === null || v === undefined ? '<em class="warn">Sin fecha</em>' : v < 0 ? '<em class="bad">Vencido</em>' : v <= 90 ? '<em class="warn">En ' + v + ' días</em>' : 'Hasta ' + E(MK.fechaCorta(x.vencimiento))) + '</td><td class="r" data-t="Debe">' + (x.saldo > 0 ? D(x.saldo) : '—') + (x.vencido > 0 ? '<small class="bad">' + D(x.vencido) + ' vencido</small>' : '') + '</td><td data-t="Salud"><span class="h-es ' + n[1] + '">' + n[0] + '</span></td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td>Total</td><td></td><td></td><td class="r">' + n1(suma('kgMes')) + '</td><td></td><td class="r">' + D(suma('saldo')) + '</td><td></td></tr></tfoot></table></div>';
  }
  function cobro() { return HOJAS.tit('Cobro y certificados', 'Vale para toda la empresa') + '<div class="h-vj">' + (F.pCobroEmp() || HOJAS.vac('moneda', 'Sin reglas de cobro')) + '</div>'; }
  function empresa() {
    var c = R.cliente, d = R.datos, K = R.contactos || [], kp = K.filter(function (k) { return k.principal; })[0] || {}, r = F.regla(), da = function (ic, t, v) { return '<div class="h-da">' + IC(ic, 18) + '<div><span>' + t + '</span><b>' + (v || '<i>Sin dato</i>') + '</b></div></div>'; };
    return HOJAS.tit('La empresa', 'Los datos que comparten todas sus sedes', F.puedeEditar() ? '<button type="button" class="h-b" data-edemp>' + IC('lapiz', 17) + '<span>Editar la empresa</span></button>' : '') + '<div class="h-2"><div class="h-das">' +
      da('edificio', 'Nombre comercial', E(F.nomEmpresa())) + da('documento', 'Razón social', E(c.razon)) + da('sello', 'RUC', c.ruc ? E(c.ruc + F.dvTx()) : '') + da('persona', 'Contacto principal', E([kp.nombre || c.contacto, kp.cargo, kp.celular || kp.telefono || c.telefono].filter(Boolean).join(' · '))) + '</div><div class="h-das">' +
      da('billete', 'Facturación', r ? (r.fact === 'una' ? 'Una factura para todas' : 'Una factura por sede') : E(F.titulo(d.facturacion))) + da('moneda', 'Plan', F.planCompartido() ? 'Uno para todas: ' + n1(c.planKg) + ' kg por ' + D(c.planCosto) + ' al mes' : 'Cada sede con su plan') + da('candado', 'Accesos al portal', 'Cada sede con el suyo<small>Se dan en Configuración › Portal de clientes</small>') + '</div></div>';
  }
  var HOJ = { 'e-hoy': resumen, 'e-sedes': sedes, 'e-cobro': cobro, 'e-emp': empresa, 's-lic': lic };
  window.EMPRESA = {
    datos: function (r, f) { if (!R || R.cliente.id !== r.cliente.id) SINC = null; R = r; F = f; }, cabeza: cabeza, hoja: function (id) { return HOJ[id](); }, pinta: pinta, pago: pago, etiqueta: etiqueta,
    sinConfirmar: function (n) { SINC = n; pinta(); var s = document.querySelector('.fx-l [data-ix="e-sedes"]'); if (s && n) { var k = s.querySelector('small'); if (k) k.remove(); s.insertAdjacentHTML('beforeend', '<small>' + n + ' sin confirmar</small>'); s.classList.add('w'); } }
  };
})();
