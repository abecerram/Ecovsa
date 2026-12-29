/* Cobros 3.182 · La ficha del cliente, una sola (imágenes 01 a 04, aprobadas el 28 dic 2026): debajo de la línea de tiempo y del
   contacto van sus Facturas, Pagos, Historial, Acuerdos y Datos. Reemplaza el panel de «Más de esta cuenta». Prefijo fi-. */
(function () {
  'use strict';
  var h = Cob2.h, $ = h.$, $$ = h.$$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, pl = h.pl, may = h.may, cta = h.cta, S = { k: '', t: 'fac', f: 'ab', ab: '', n: 12 };
  function b() { return MK.base || {}; }
  function q(k) { return "('" + String(k).replace(/['\\]/g, '') + "')"; }
  function nu(f) { return String(f.factura || f).replace(/¤.*$/, '').replace(/^0+(?=\d)/, ''); }
  function co(f) { return f ? Number(f.slice(8, 10)) + ' ' + MK.MESES[Number(f.slice(5, 7)) - 1] + ' ' + f.slice(0, 4) : ''; }
  function mes(p) { var m = MK.mesNombre(p); return m.slice(-4) === h.hoy().slice(0, 4) ? m.slice(0, -5) : m; }
  function ch(a) { return '<svg class="fi-ch" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (a ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"/></svg>'; }

  /* ── lo que hay de esta cuenta ── */
  function facs(k) { return h.facs(k); }
  function abre(f) { return f.saldo > 0.009; }
  function pagos(k) { return (b().pagos || []).filter(function (p) { return p.clave === k; }).sort(function (a, z) { return a.fecha < z.fecha ? 1 : a.fecha > z.fecha ? -1 : 0; }); }
  function sueltos(k) { var ya = {}, X = Fac.falta(); /* lo que se acaba de usar ya no sale, aunque el servidor todavía no conteste */ if (facs(k).some(abre)) { (b().conciliar || []).forEach(function (c) { if (!X.some(function (x) { return x.id === c.pagoId; })) ya[c.pagoId] = 1; }); } return (b().conciliar || []).filter(function (c) { return c.pago && (c.pago.clave === k || c.clave === k) && c.tipo !== 'duplicado' && !ya[c.pagoId]; }); }
  function plan(k) { return (b().planes || []).filter(function (p) { return p.clave === k && p.estado !== 'ANULADO'; }); }
  function vivo(p) { return /^(PROPUESTO|ACTIVO|ATRASADO)$/.test(p.estado); }

  /* ── historial: gestiones, portal, notas de crédito, cuotas y avisos ── */
  var DI = { noContesta: 'No contestó la llamada', yaPago: 'Dice que ya pagó', reclamo: 'Tiene un reclamo', resuelto: 'Reclamo resuelto', estado: 'Pidió el estado de cuenta', plan: 'Acepta un acuerdo de pago', numeroMal: 'Número o correo equivocado', niega: 'Se niega a pagar', suspension: 'Se pidió suspender el servicio' }, PT = { reclamo: 'am', promete: 'mo', niega: 'ro', suspension: 'ro', numeroMal: 'am' };
  function via(c) { return { whatsapp: 'WhatsApp', correo: 'correo', llamada: 'llamada', visita: 'visita', carta: 'carta' }[c] || c || ''; }
  function dice(g) { return g.tipo === 'promete' || g.seCompromete ? 'Prometió ' + (g.montoPrometido ? D(g.montoPrometido) + ' ' : 'pagar ') + (g.fechaPrometida ? 'para el ' + h.fds(g.fechaPrometida) : '') : g.tipo === 'enviado' ? (g.canal === 'llamada' ? 'Se le llamó' : 'Se le escribió por ' + via(g.canal)) : DI[g.tipo] || ((b().resultados || {})[g.tipo] || {}).n || g.resultado || 'Gestión'; }
  function historia(k) {
    var L = (b().gestiones || []).filter(function (g) { return g.clave === k; }).map(function (g) { return { f: g.fecha, c: PT[g.tipo] || 'az', b: dice(g), s: [g.tipo !== 'enviado' && g.canal ? 'Por ' + via(g.canal) : '', fl(g.fecha), g.hechoPor, g.conQuien ? 'con ' + g.conQuien : ''].filter(Boolean).join(', '), d: String(g.notas || '').replace(/^plantilla: [^·]*(· )?/, ''), g: g }; }), F = facs(k);
    if (window.historia319) historia319(k, [], [], [], [], plan(k).filter(vivo).slice(-1)[0]).forEach(function (e) { L.push({ f: String(e.f).slice(0, 10), c: e.x ? 'ro' : e.o === 'portal' ? 'mo' : 've', b: String(e.b).replace(/ · /g, ', '), s: [fl(String(e.f).slice(0, 10)), e.o === 'portal' ? 'portal de clientes' : 'acuerdo de pago', e.por].filter(Boolean).join(', '), d: e.d || '', bz: e.bz }); });
    F.forEach(function (f) { (f.notasCredito || []).forEach(function (n) { L.push({ f: n.fecha || f.fecha, c: 've', b: 'Nota de crédito ' + (n.nota || '') + ' por ' + D(n.monto), s: fl(n.fecha || f.fecha) + ', a la factura ' + nu(f), d: '' }); }); });
    return L.sort(function (a, z) { return String(a.f) < String(z.f) ? 1 : String(a.f) > String(z.f) ? -1 : 0; });
  }

  /* ── las cinco pestañas ── */
  function fila(o) { return '<div class="fi-r' + (S.ab === o.id ? ' ab' : '') + (o.cl ? ' ' + o.cl : '') + '" data-r="' + esc(o.id) + '"><button class="fi-t" aria-expanded="' + (S.ab === o.id) + '" onclick="Fic.fila(\'' + esc(o.id) + '\')"><i class="fi-' + o.c + '"></i><b>' + o.L[0] + '<small class="' + (o.r ? 'ro' : '') + '">' + (o.s || o.L[2]) + '</small></b><span class="mv">' + o.L[1] + '</span><span class="mv' + (o.r ? ' ro' : '') + '">' + o.L[2] + '</span><span class="mv r num">' + o.L[3] + '</span><b class="r num">' + o.L[4] + '</b>' + ch(S.ab === o.id) + '</button>' + (S.ab === o.id ? '<div class="fi-ab">' + o.h() + '</div>' : '') + '</div>'; }
  function cabT(L) { return '<div class="fi-t h"><i></i>' + L.map(function (t, i) { return '<span class="' + (i > 2 ? 'r' : '') + '">' + t + '</span>'; }).join('') + '<i></i></div>'; }
  function mas(n) { return n > S.n ? '<button class="cb-lk fi-ma" onclick="Fic.mas()">Ver ' + Math.min(30, n - S.n) + ' más</button>' : ''; }
  function vFac(k) {
    var F = facs(k), A = F.filter(abre).sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; }), P = F.filter(function (f) { return !abre(f) && f.estado !== 'INCOBRABLE'; }), I = F.filter(function (f) { return !abre(f) && f.estado === 'INCOBRABLE'; }), G = { ab: A, pa: P, in: I }, L = (G[S.f] || A);
    if (S.f !== 'ab') L = L.slice().sort(function (a, z) { return a.fecha < z.fecha ? 1 : -1; });
    return [h.seg('fif', [['ab', 'Abiertas', A.length], ['pa', 'Pagadas', P.length]].concat(I.length ? [['in', 'Incobrables', I.length]] : []), S.f, 'Fic.sub'),
      (L.length ? cabT(['Factura', 'Emitida', S.f === 'pa' ? 'Pagada' : 'Vencimiento', 'Total', S.f === 'pa' ? 'Entró' : 'Falta']) + L.slice(0, S.n).map(function (f) {
        var v = f.mora > 0 && abre(f), t = !abre(f) ? f.estado === 'INCOBRABLE' ? 'Incobrable' : 'Pagada el ' + co(f.ultimoPago || f.vencimiento) : v ? pl(f.mora, 'día', 'días') + ' vencida' : 'Vence el ' + co(f.vencimiento).slice(0, -5);
        return fila({ id: 'f' + f.factura, c: !abre(f) ? f.estado === 'INCOBRABLE' ? 'gr' : 've' : v ? 'ro' : 'az', r: v, L: [nu(f) + ', ' + esc(mes(f.periodo).toLowerCase()), co(f.fecha), t, D(f.total), D(abre(f) ? f.saldo : f.cobrado != null ? f.cobrado : f.total)], h: function () { return detF(f); } });
      }).join('') + mas(L.length) : '<p class="fi-va">' + (S.f === 'pa' ? 'Todavía no ha pagado ninguna.' : 'No debe ninguna factura.') + '</p>')];
  }
  function detF(f) {
    var P = pagos(f.clave).filter(function (p) { return p.factura === f.factura && !p.anulado; }).reverse(), N = f.notasCredito || [], n = String(f.factura);
    return '<div>' + '<p>' + esc(f.concepto && !/^servicio ecovsa$/i.test(f.concepto) ? f.concepto : 'Servicio') + ' de ' + esc(mes(f.periodo).toLowerCase()) + '. ' + (P.length ? 'Tiene ' + pl(P.length, 'pago', 'pagos') + ' por ' + D(P.reduce(function (s, p) { return s + p.monto; }, 0)) + '.' : 'Todavía no tiene pagos.') + '</p>' + P.map(function (p) { return '<p class="fi-pp"><span>' + may(fl(p.fecha)) + ', ' + esc([p.metodo, p.referencia].filter(Boolean).join(', ')) + '</span><b class="num">' + D(p.monto) + '</b></p>'; }).join('') + N.map(function (x) { return '<p class="fi-pp"><span>Nota de crédito ' + esc(x.nota || '') + '</span><b class="num">−' + D(x.monto) + '</b></p>'; }).join('') + '</div>' +
      '<div class="fi-bs">' + (abre(f) ? '<button class="cb-b pri escribe" onclick="Fic.paga(\'' + n + '\')">' + ic('billete', 16) + 'Registrar pago</button>' : '') + '<button class="cb-b" onclick="Fac.ficha(\'' + n + '\')">' + ic('factura', 16) + 'Ver la factura</button><button class="cb-b" onclick="Fic.envia(\'fac\',\'' + n + '\')">' + ic('whatsapp', 16) + 'Enviarla</button></div>';
  }
  function vPag(k) {
    var P = pagos(k), X = sueltos(k), A = facs(k).filter(abre).sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; })[0], en = {}; X.forEach(function (c) { en[c.pagoId] = 1; }); var L = P.filter(function (p) { return !en[p.pagoId]; });
    return ['', (L.length || X.length ? cabT(['Pago', 'Fecha', 'Referencia', 'Se aplicó a', 'Monto']) +
      X.map(function (c) { var p = c.pago, fv = c.tipo === 'aFavor'; return '<div class="fi-fv"><i class="fi-am"></i><b>' + (fv ? 'Saldo a favor' : 'Pago sin factura') + '</b><span>' + (A ? 'Se propone usarlo en la factura ' + nu(A) + ', la más vieja' : fv ? 'Queda para su próxima factura' : 'Espera su factura') + '</span><b class="r num">' + D(p.monto) + '</b>' + (A ? '<button class="cb-b pri escribe" onclick="Fac.rev(\'' + esc(c.pagoId) + '\',1)">Usarlo</button>' : '') + '</div>'; }).join('') +
      L.slice(0, S.n).map(function (p) { var si = p.factura && p.facturaExiste; return fila({ id: 'p' + p.pagoId, c: p.anulado ? 'gr' : si ? 've' : 'am', s: co(p.fecha) + (si ? ', factura ' + nu(p.factura) : p.anulado ? ', repetido' : ''), L: [esc(may(p.metodo || 'Pago')), co(p.fecha), esc(p.referencia || 'Sin referencia'), p.anulado ? 'Repetido, no cuenta' : si ? 'Factura ' + nu(p.factura) : p.factura ? 'Espera la factura ' + nu(p.factura) : 'Sin factura', p.anulado ? '<s>' + D(p.monto) + '</s>' : D(p.monto)], h: function () {
        return '<div><p>' + may(fl(p.fecha, 1)) + (si ? ', aplicado a la factura ' + nu(p.factura) : '') + '.' + (p.registradoPor ? ' Lo registró ' + esc(p.registradoPor) + '.' : p.lote ? ' Entró con la carga ' + esc(p.lote) + '.' : '') + (p.notas ? ' ' + esc(String(p.notas).slice(0, 200)) : '') + '</p></div><div class="fi-bs">' + (si ? '<button class="cb-b" onclick="Fac.ficha(\'' + p.factura + '\')">' + ic('factura', 16) + 'Ver la factura</button>' : '') + '</div>'; } }); }).join('') + mas(L.length) : '<p class="fi-va">Todavía no ha entrado ningún pago de esta cuenta.</p>')];
  }
  function vHis(k) {
    var c = cta(k), H = historia(k), p = c.promesa, ya = 0;
    return ['<button class="cb-b escribe fi-an" onclick="anotar' + q(k) + '">' + ic('lapiz', 15) + 'Anotar algo más</button>', H.length ? H.slice(0, S.n).map(function (e) {
      var es = p && !ya && e.g && e.g.tipo === 'promete' && e.g.fechaPrometida === p.fecha; if (es) ya = 1;
      return '<div class="fi-hi"><i class="fi-' + e.c + '"></i><div><b>' + esc(e.b) + (es && p.estado === 'rota' ? '<em>No cumplió</em>' : '') + '</b><small>' + esc(e.s) + '</small>' + (e.d ? '<p>' + esc(String(e.d).slice(0, 260)) + '</p>' : '') + '</div>' + (es ? '<div class="fi-bs"><button class="cb-b escribe" onclick="registrarPago' + q(k) + '">Ya entró</button><button class="cb-b escribe" onclick="Fic.fecha()">Cambiar fecha</button>' + (c.plan && vivo(c.plan) ? '' : '<button class="cb-b escribe" onclick="Pla.nuevo' + q(k) + '">Partir en pagos</button>') + (p.id ? '<button class="cb-b escribe" onclick="anularPromesa' + q(p.id) + '">Anular</button>' : '') + '</div>' : e.bz ? '<div class="fi-bs"><button class="cb-b" onclick="Cob3.cierraG(1);MK.ir(\'buzon\')">Ver en el Buzón</button></div>' : '') + '</div>';
    }).join('') + mas(H.length) : '<p class="fi-va">Todavía no se ha anotado nada en esta cuenta.</p>'];
  }
  var EP = { PROPUESTO: ['Falta que acepte', 'am'], ACTIVO: ['Al día', 've'], ATRASADO: ['Atrasado', 'ro'], ROTO: ['Roto', 'ro'], CUMPLIDO: ['Cumplido', 've'] };
  function vAcu(k) {
    var P = plan(k).slice().reverse(), c = cta(k), hay = P.some(vivo);
    return [c.saldo > 0.009 && !hay && P.length ? '<button class="cb-b pri escribe fi-an" onclick="Pla.nuevo' + q(k) + '">Hacer otro acuerdo</button>' : '', P.length ? P.map(function (p) {
      var e = EP[p.estado] || [p.estado, 'gr'];
      return '<div class="fi-ac"><header><i class="fi-' + e[1] + '"></i><div><b>' + D(p.total) + ' en ' + pl(p.cuotas.length, 'pago', 'pagos') + '</b><small>' + e[0] + (p.creadoEn ? ', hecho el ' + fl(String(p.creadoEn).slice(0, 10)) : '') + '</small></div><button class="cb-b" onclick="Cob3.cierraG(1);Pla.ve' + q(p.planId) + '">Abrir el acuerdo</button></header>' + (vivo(p) ? '<ol>' + p.cuotas.map(function (x) { return '<li class="' + (x.estado === 'pagada' ? 'si' : x.estado === 'vencida' ? 'no' : '') + '"><span>' + may(fl(x.fecha)) + '</span><b class="num">' + D(x.monto) + '</b><small>' + (x.estado === 'pagada' ? 'Pagada' : x.estado === 'vencida' ? 'Atrasada' : x.pagado > 0 ? 'Abonó ' + D(x.pagado) : 'Por vencer') + '</small></li>'; }).join('') + '</ol>' : '') + '</div>';
    }).join('') : '<div class="fi-va"><p>' + (c.saldo > 0.009 ? 'No tiene acuerdos. Puedes partir lo que debe en varios pagos.' : 'No tiene acuerdos.') + '</p>' + (c.saldo > 0.009 ? '<button class="cb-b pri escribe" onclick="Pla.nuevo' + q(k) + '">Partir la deuda</button>' : '') + '</div>'];
  }
  function vDat(k) {
    var c = cta(k), s = c.suspension, ca = c.cartaUltimo, F = facs(k), ven = F.some(function (f) { return abre(f) && f.mora > 0; }), sus = c.situacion === 'mora', pide = s && s.estado === 'PENDIENTE', L = [];
    L.push(['Quién paga', c.esPagador ? 'Paga por ' + pl((c.puntos || []).length, 'sede', 'sedes') + ', ' + (MODO_PAG[c.modo] || 'una sola factura') : (c.puntos || []).length > 1 ? 'Sus ' + c.puntos.length + ' sedes se cobran juntas, por RUC' : 'Paga su propia cuenta', 'Cambiar', 'Fic.quien()', 1]);
    L.push(c.sinFicha && !c.esPagador ? ['Contacto de cobro', 'No está unida a un cliente registrado', 'Elegir el cliente', 'elegirCliente' + q(k), 1] : ['Contacto de cobro', [c.contacto, c.telefono, c.correo].filter(Boolean).join(', ') || 'Falta el teléfono y el correo', 'Editar', 'contacto' + q(k), 1]);
    L.push(['Carta de último aviso', ca ? 'Se envió el ' + fl(ca.fecha) + (ca.limite ? ', con plazo hasta el ' + fl(ca.limite) : '') : ven ? 'No se ha enviado' : 'No hace falta: no debe nada vencido', ven ? ca ? 'Enviar otra' : 'Preparar carta' : '', 'carta(\'' + k + '\',\'ultimo\')', 1]);
    L.push(['Servicio', sus ? 'Suspendido' + (s && s.fechaDecision ? ' desde el ' + fl(s.fechaDecision) : '') + '. Lo reactiva Mercadeo' : pide ? 'Se pidió suspenderlo el ' + fl(s.fecha) + '. Decide Mercadeo' : s && s.estado === 'PLAZO' ? 'Activo. Mercadeo dio plazo hasta el ' + fl(s.plazoHasta) : s && s.estado === 'SEGUIR' && s.fechaDecision >= MK.masDias(h.hoy(), -30) ? 'Activo. Mercadeo decidió no suspender: ' + (s.motivoDecision || '') : 'Activo', pide ? 'Retirar el pedido' : !sus && ven && !c.sinFicha && !(s && s.estado === 'PLAZO') ? 'Pedir suspensión' : '', pide ? 'retirarSusp' + q(s.id) : 'pedirSuspension' + q(k), 1]);
    L.push(['Incobrable', c.incobrable > 0.009 ? D(c.incobrable) + ' ya pasaron a incobrable' : 'Necesita autorización de gerencia', ven ? 'Pasar' : '', 'incobrableCuenta' + q(k), 1]);
    L.push(['Estado de cuenta', 'Todas las facturas abiertas y los últimos pagos', 'Enviar', 'Fic.envia(\'est\')', 0]);
    var X = [c.razon && c.razon !== c.cliente ? 'Razón social: ' + c.razon : '', c.ruc ? 'RUC ' + c.ruc : 'Sin RUC', (c.puntos || []).length > 1 ? 'Sedes: ' + c.puntos.join(', ') : '', (c.nombres || []).filter(function (n) { return n !== c.cliente && n !== c.razon; }).length ? 'En contabilidad aparece como ' + c.nombres.join(', ') : '', c.pagaDesde ? 'Paga desde ' + c.pagaDesde : ''].filter(Boolean);
    return ['', '<div class="fi-da">' + L.map(function (l) { return '<div><span><b>' + l[0] + '</b><small>' + esc(l[1]) + '</small></span>' + (l[2] ? '<button class="cb-b' + (l[4] ? ' escribe' : '') + '" onclick="' + esc(l[3]) + '">' + l[2] + '</button>' : '') + '</div>'; }).join('') + '</div>' +
      (c.asignadas || []).map(function (a) { return '<div class="fi-as"><span>Las facturas de ' + esc([].concat(a.rucs || [], a.nombres || []).join(', ')) + ' se unieron a mano a este cliente' + (a.por ? ', por ' + esc(a.por) : '') + '.</span><button class="cb-lk escribe" onclick="deshacerAsig' + q(a.id) + '">Deshacer</button></div>'; }).join('') + '<p class="fi-no">' + esc(X.map(function (x) { return x.replace(/\.$/, ''); }).join('. ')) + '.</p>'];
  }
  var V = { fac: vFac, pag: vPag, his: vHis, acu: vAcu, dat: vDat };
  function dentro(k) {
    var n = plan(k).filter(vivo).length, r = V[S.t](k);
    return '<div class="fi-tb">' + h.seg('fit', [['fac', 'Facturas', facs(k).length], ['pag', 'Pagos', pagos(k).length], ['his', 'Historial', historia(k).length], ['acu', 'Acuerdos', n || null], ['dat', 'Datos']], S.t, 'Fic.tab') + r[0] + '</div><div class="fi-ls' + (S.t === 'dat' ? ' li2' : '') + '">' + r[1] + '</div>';
  }
  function html(k) { if (!cta(k)) return ''; if (S.k !== k) { var t = S.pide || 'fac'; S.k = k; S.f = facs(k).some(abre) ? 'ab' : 'pa'; S.t = t; S.ab = ''; S.n = 12; } S.pide = ''; return '<section class="fi-c" id="fi-c">' + dentro(k) + '</section>'; }
  function pinta() { var z = $('#o-gr #fi-c'); if (!z || !cta(S.k)) return; z.innerHTML = dentro(S.k); h.segs(z); centra(z); }
  function centra(z) { var s = $('[data-seg=fit]', z), o = s && $('[aria-pressed=true]', s); if (o && s.scrollWidth > s.clientWidth) s.scrollLeft = o.offsetLeft - s.clientWidth / 2 + o.offsetWidth / 2; }

  /* al guardar algo desde la ficha, la ficha se pone al día sola (sin perder un mensaje a medio escribir) */
  function firma(k) { var c = cta(k); return c ? JSON.stringify([c.saldo, c.vencido, c.telefono, c.correo, c.contacto, c.promesa, c.reclamo, c.situacion, c.abiertas]) : ''; }
  function re() { var o = $('#o-gr'), k = Cob3.S.k; if (!o || o.classList.contains('va3')) return; if (!cta(k)) { if (!window.Ini || !Ini.cola()) Cob3.cierraG(); return; } var a = document.activeElement, f = firma(k); if (S.fk === k + f || (a && a.tagName === 'TEXTAREA' && o.contains(a))) return pinta(); S.fk = k + f; var y = $('.hj3', o).scrollTop, z = $('.oz', o); z.className = 'oz hj2'; z.innerHTML = Cob3.h.cuerpo(k); h.segs(z); h.arma(z); $('.hj3', o).scrollTop = y; }
  var pi = MK.op.pintar; MK.op.pintar = function (id) { pi(id); if ($('#o-gr')) re(); };

  /* ── enviar una factura o el estado de cuenta: se ve el texto, se escoge por dónde y queda anotado ── */
  function textoF(f) { var c = cta(f.clave), E = b().empresa || {}; return 'Buen día' + (c.contacto ? ', ' + c.contacto : '') + '. Le escribe ' + (E.nombreCorto || 'ECOVSA') + '.\n\nFactura ' + nu(f) + ', servicio de ' + mes(f.periodo).toLowerCase() + '\nEmitida: ' + co(f.fecha) + '\n' + (abre(f) ? (f.mora > 0 ? 'Venció: ' : 'Vence: ') + co(f.vencimiento) : 'Pagada: ' + co(f.ultimoPago || f.vencimiento)) + '\nTotal: ' + D(f.total) + (abre(f) ? (f.saldo < f.total - .009 ? '\nAbonado: ' + D(f.total - f.saldo) : '') + '\nFalta: ' + D(f.saldo) + '\n\nSi ya la pagó, envíenos el comprobante y lo aplicamos. Gracias.' : '\n\nGracias por su pago.'); }
  function textoE(k) {
    var c = cta(k), A = facs(k).filter(abre).sort(function (a, z) { return a.fecha < z.fecha ? -1 : 1; }), P = pagos(k).filter(function (p) { return !p.anulado; }).slice(0, 5);
    return 'Estado de cuenta de ' + c.cliente + (c.ruc ? ', RUC ' + c.ruc : '') + '\nAl ' + fl(h.hoy(), 1) + '\n\n' + (A.length ? 'Facturas por pagar:\n' + A.map(function (f) { return '• ' + nu(f) + ', ' + mes(f.periodo).toLowerCase() + ': ' + D(f.saldo) + (f.mora > 0 ? ', ' + pl(f.mora, 'día', 'días') + ' vencida' : ', vence el ' + co(f.vencimiento)); }).join('\n') + '\n\nTotal por pagar: ' + D(c.saldo) + (c.vencido > .009 && c.vencido < c.saldo - .009 ? '\nDe eso, vencido: ' + D(c.vencido) : '') : 'No tiene facturas por pagar.') + (P.length ? '\n\nÚltimos pagos recibidos:\n' + P.map(function (p) { return '• ' + co(p.fecha) + ': ' + D(p.monto) + (p.factura ? ', factura ' + nu(p.factura) : ''); }).join('\n') : '') + '\n\nCualquier consulta, estamos a la orden.\nECOVSA, Departamento de Cobros';
  }
  function envia(q2, n) {
    var f = q2 === 'fac' ? (b().facturas || []).filter(function (x) { return x.factura === n; })[0] : null, k = f ? f.clave : S.k, c = cta(k); if (!c) return; S.en = { k: k, q: f ? 'la factura ' + nu(f) : 'el estado de cuenta', a: f ? 'Factura ' + nu(f) : 'Estado de cuenta' };
    MK.lado('<div class="cb fi-en"><h2>Enviar ' + S.en.q + '</h2><p>' + esc(c.cliente) + '. Se abre WhatsApp o tu correo con este texto; el sistema no lo manda solo.</p><textarea id="fi-tx" aria-label="Texto">' + esc(f ? textoF(f) : textoE(k)) + '</textarea><div class="fi-bs"><button class="cb-b pri" onclick="Fic.sale(\'whatsapp\')"' + (MK.telWa(c.whatsapp || c.telefono) ? '' : ' disabled') + '>' + ic('whatsapp', 16) + 'WhatsApp</button><button class="cb-b" onclick="Fic.sale(\'correo\')"' + (/@/.test(c.correo) ? '' : ' disabled') + '>' + ic('correo', 16) + 'Correo</button><button class="cb-lk" onclick="Fic.copia()">Copiar el texto</button></div>' + (c.sinContacto ? '<p class="fi-no">Falta el teléfono y el correo. Complétalos en Datos.</p>' : '') + '</div>');
  }
  function sale(ca) { var e = S.en, t = $('#fi-tx').value, c = cta(e.k); CobF.abreMsj(c, ca, t); MK.cerrarLado(); Cob2.anota({ clave: e.k, tipo: 'enviado', canal: ca, mensaje: t, notas: 'Se le envió ' + e.q }); h.pon(); Cob2.di('Anotado: se le envió ' + e.q, 1); }

  /* ── quién paga: la forma de facturar la define Mercadeo; Cobros corrige el contacto o lo pide ── */
  function quien() {
    var k = S.k, c = cta(k); if (!window.PAGD) { MK.aviso('Un momento…'); return MK.p('api_cobPagadores').then(function (r) { if (!r || !r.ok) return MK.aviso((r && r.error) || 'No se pudo abrir.'); PAGD = r; quien2(k, c); }, function (e) { MK.aviso(e.message); }); } quien2(k, c);
  }
  function quien2(k, c) {
    var id = c.esPagador ? String(k).replace(/^P/, '') : '', rl = function (r) { return String(r || '').replace(/[^0-9A-Z]/gi, '').toUpperCase(); }, SG = PAGD.sugerencias || [], i = SG.map(function (x) { return rl(x.ruc); }).indexOf(rl(c.ruc));
    if (defineMer()) { if (id) editarPagador(id); else if (i >= 0) editarPagador('', i); else { SG.push({ razon: c.razon || c.cliente, ruc: c.ruc, sedes: (c.clienteIds || []).map(function (x) { return { id: String(x) }; }) }); PAGD.sugerencias = SG; editarPagador('', SG.length - 1); SG.pop(); } if (!id) [['con', c.contacto], ['cor', c.correo], ['tel', c.telefono]].forEach(function (x) { var e = $('#pg-' + x[0]); if (e && !e.value) e.value = x[1] || ''; }); }
    else if (id) editarContactoPag(id); else if (i >= 0) pedirMercadeo('definir', i); else return MK.lado('<h2>Quién paga</h2><p class="muted">Este cliente paga su propia cuenta. Si otra empresa va a pagar por él, lo define Mercadeo en la ficha del cliente.</p><div class="pie2"><button class="btn" onclick="MK.cerrarLado()">Cerrar</button><button class="btn" onclick="Fic.todosPagan()">Ver todos los que pagan por otros</button></div>');
    var l = $('#mk-lado .sub') || $('#mk-lado h2'); if (l) l.insertAdjacentHTML('afterend', '<p class="fi-lk">' + (id && !defineMer() ? '<a href="#" onclick="pedirMercadeo(\'cambio\',\'' + id + '\');return false">Pedir otro cambio a Mercadeo</a>' : '') + '<a href="#" onclick="Fic.todosPagan();return false">Ver todos los que pagan por otros</a></p>');
  }

  window.Fic = {
    manda: manda, S: S, html: html, pinta: pinta, re: re, tab: function (t) { S.t = t; S.ab = ''; S.n = 12; pinta(); }, sub: function (f) { S.f = f; S.ab = ''; S.n = 12; pinta(); }, mas: function () { S.n += 30; pinta(); },
    fila: function (id) { S.ab = S.ab === id ? '' : id; pinta(); var e = S.ab && $('.fi-r.ab'); if (e) { e.scrollIntoView({ block: 'nearest', behavior: h.quieto ? 'auto' : 'smooth' }); $('.fi-t', e).focus({ preventScroll: true }); } },
    paga: function (n) { var f = (b().facturas || []).filter(function (x) { return x.factura === n; })[0]; registrarPago(f.clave); if (window.RP && RP.k === f.clave) { RP.F = RP.F.slice().sort(function (a, z) { return (z.factura === n) - (a.factura === n); }); RP.monto = f.saldo; repartir(); pintarPago(); } },
    fecha: function () { Cob3.pr(1); var o = $('#o-gr .hj3'), t = $('#o-gr .qr'); if (o && t) o.scrollTo({ top: innerWidth < 1100 ? t.offsetTop - 70 : 0, behavior: h.quieto ? 'auto' : 'smooth' }); },
    envia: envia, sale: sale, copia: function () { MK.copiar($('#fi-tx').value); }, quien: quien, todosPagan: function () { MK.cerrarLado(); Cob3.cierraG(1); MK.ir('pagadores'); },
    /* abre la ficha en una pestaña; la usan los enlaces que antes abrían el panel viejo */
    ver: function (k, t) { S.k = ''; S.pide = t || 'fac'; S.fk = ''; Ini.cuenta(k); }
  };
  /* al volver a pedir los datos, primero sale lo que esperaba por «Deshacer»: si no, lo recién anotado desaparecía unos segundos */
  function manda() {
    if (!CobF.pendientes()) return Promise.resolve(); CobF.vacia(); var t0 = Date.now();
    return new Promise(function (si) { (function va() { if (CobF.pendientes() && Date.now() - t0 < 12000) return setTimeout(va, 100); si(); })(); });
  }
  window.recargar = function () { return CobF.pendientes() ? manda().then(function () { return MK.recargar(); }) : MK.recargar(); };
  /* Escape cierra primero lo que está encima de la ficha */
  addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !$('#o-gr') || $('.lado.si,.hoja.si')) return; if ($('#fp-gl')) { Fac.cierra(); e.stopImmediatePropagation(); } else if ($('#pz-gl')) { Pla.cierra(); e.stopImmediatePropagation(); } }, true);
  window.abrirCuenta = function (k) { if (!cta(k)) { MK.aviso('Esa cuenta ya no debe nada o no existe.'); return; } MK.cerrarLado(); Fic.ver(k); };
  Cob2.todo = function (k) { Fic.ver(k, 'fac'); };
})();
