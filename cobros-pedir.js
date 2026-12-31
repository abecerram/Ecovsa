/* Cobros 3.220 · Pedir a Compras: un pago, un servicio o un insumo. Usa las mismas requisiciones de Planta y Logística, así que en Finanzas › Requisiciones
   sale con su número y se tramita igual. Aquí se ve en qué va cada pedido, se contesta lo que pregunten y se cierra. Prefijo pc-. */
(function () {
  'use strict';
  var h = Cob2.h, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, R = null, err = '', pide = false, N = null, fil = 'ab';
  var TIPO = [['Servicio o reparación', 'Un servicio o trámite', 'ajustes'], ['Insumo', 'Algo para la oficina', 'carrito'], ['Otro', 'Otro pago', 'recibo']], PASO = ['Enviado', 'En trámite', 'Aprobado', 'Pagado', 'Recibido'];
  var CERR = /^(recibida|noprocede|rechazada)$/, uno = function (id) { return R && R.lista.filter(function (x) { return x.reqId === id; })[0]; }, cual = function (r) { return (TIPO.filter(function (t) { return t[0] === r.tipo; })[0] || TIPO[2]); };
  function trae(otra) {
    if (pide || R && !otra) return; pide = true; err = '';
    MK.api('api_reqLista', MK.pinUso(), 'cobros').then(function (r) { pide = false; if (r && r.ok) { R = r; cuenta(); } else err = (r && r.error) || 'No se pudieron leer los pedidos.'; if (MK.seccion === 'pedir') MK.repintar(); }, function () { pide = false; err = 'Sin conexión con el servidor.'; if (MK.seccion === 'pedir') MK.repintar(); });
  }
  function cuenta() { var n = R ? R.lista.filter(function (r) { return r.fase === 'pregunta' || r.fase === 'pagada'; }).length : 0; MK.contadores = MK.contadores || {}; MK.contadores.pedir = n ? { n: n, t: 'am' } : null; MK.pintarMenu(); }
  var trab = function () { return !MK.soloVer; };

  /* en qué va, en una frase */
  function dice(r) {
    var s = r.solicitud, q = s ? (s.proveedor ? ' a ' + s.proveedor : '') + (s.total ? ', ' + D(s.total) : '') : '';
    return { enviada: 'Compras todavía no lo ha tramitado.', respondida: 'Contestaste. Lo tiene Compras.', pregunta: r.preguntaPor.split(' ')[0] + ' pregunta: ' + r.pregunta, tramite: 'Compras ya hizo la solicitud de pago' + q + '. Falta aprobarla.', aprobada: 'Aprobado' + q + '. Falta pagarlo.', pagada: 'Pagado' + q + '. Avisa cuando lo recibas.', recibida: 'Pagado' + q + ' y recibido.', noprocede: 'No procede: ' + r.motivo, rechazada: 'No se aprobó' + (s && s.motivoRechazo ? ': ' + s.motivoRechazo : '.') }[r.fase] || r.texto;
  }
  function pasos(r) { if (/^(noprocede|rechazada)$/.test(r.fase)) return '<span class="pc-no">' + (r.fase === 'noprocede' ? 'No procede' : 'No aprobado') + '</span>'; var n = r.fase === 'recibida' ? 5 : r.paso; return '<div class="pc-pa" role="img" aria-label="' + (n > 4 ? 'Terminado' : 'Va por: ' + PASO[n]) + '">' + PASO.map(function (t, i) { return '<span class="' + (i < n ? 'si' : i === n ? (r.fase === 'pregunta' ? 'hoy mal' : 'hoy') : '') + '"><i></i>' + t + '</span>'; }).join('') + '</div>'; }
  function fila(r) {
    var b = !trab() ? '' : r.fase === 'pregunta' ? '<button class="cb-b pri" onclick="Ped.ver(\'' + r.reqId + '\')">Contestar</button>' : r.fase === 'pagada' ? '<button class="cb-b pri" onclick="Ped.llego(this,\'' + r.reqId + '\')">Ya lo recibí</button>' : '';
    return '<article class="pc-f' + (r.fase === 'pregunta' ? ' mal' : '') + '"><button class="pc-t" onclick="Ped.ver(\'' + r.reqId + '\')"><span class="ic">' + ic(cual(r)[2], 18) + '</span><span><b>' + esc(r.que) + '</b><small>' + esc(r.reqId) + ', ' + fl(r.fecha) + (r.urgencia === 'Normal' ? '' : '. <em>' + esc(r.urgencia) + '</em>') + '</small></span></button><div class="pc-e">' + pasos(r) + '<p>' + esc(dice(r)) + '</p></div>' + b + '</article>';
  }
  function vista() {
    trae(); var top = '<div class="cb c-pg"><header class="cb-h o-h"><div><h1>Pedir a Compras</h1><p>Un pago, un servicio o algo que haga falta en Cobros. Compras consigue el precio y hace la solicitud de pago.</p></div>' + (trab() ? '<div class="o-hd"><button class="cb-b pri" onclick="Ped.nuevo()">' + ic('mas', 16) + 'Nuevo pedido</button></div>' : '') + '</header>';
    if (!R) return top + '<section class="li"><p class="va">' + (err ? esc(err) + ' <button class="cb-lk" onclick="Ped.otra()">Volver a intentar</button>' : 'Cargando…') + '</p></section></div>';
    var A = R.lista.filter(function (r) { return !CERR.test(r.fase); }).sort(function (a, b) { var p = function (r) { return r.fase === 'pregunta' ? 0 : r.fase === 'pagada' ? 1 : 2; }; return p(a) - p(b); }), C = R.lista.filter(function (r) { return CERR.test(r.fase); }), L = fil === 'ab' ? A : C;
    return top + (R.lista.length ? h.seg('pcf', [['ab', 'En camino ' + A.length], ['ce', 'Terminados ' + C.length]], fil, 'Ped.fil') + '<section class="li pc-l">' + (L.length ? L.map(fila).join('') : '<p class="va">' + (fil === 'ab' ? 'No hay pedidos en camino.' : 'Todavía no hay pedidos terminados.') + '</p>') + '</section>' : '<section class="li"><div class="va pc-0"><b>Todavía no has pedido nada</b><p>Cuando haga falta pagar algo o comprarlo, pídelo aquí y vas a ver en qué va hasta que se pague.</p></div></section>') + '</div>';
  }

  /* ── el formulario ── */
  function nuevo() {
    N = { tipo: TIPO[0][0], urg: 'Normal', arch: '' };
    MK.lado('<div class="cb pc-n"><h2>Nuevo pedido</h2><p class="su">Compras lo recibe enseguida. No hace falta que sepas el precio.</p>' +
      '<div class="pc-ti" role="radiogroup" aria-label="Qué es">' + TIPO.map(function (t, i) { return '<button type="button" role="radio" aria-checked="' + !i + '" data-v="' + t[0] + '" onclick="Ped.pon(this,\'tipo\')">' + ic(t[2], 20) + '<span>' + t[1] + '</span></button>'; }).join('') + '</div>' +
      '<label class="lb" for="pc-q">¿Qué hace falta?</label><input class="in" id="pc-q" maxlength="200" placeholder="Por ejemplo: mensajería para entregar cartas de cobro" autofocus>' +
      '<div class="pc-ca" id="pc-ca" hidden><div><label class="lb" for="pc-n">Cantidad</label><input class="in" id="pc-n" type="number" inputmode="decimal" min="0" value="1"></div><div><label class="lb" for="pc-u">Se cuenta en</label><input class="in" id="pc-u" maxlength="30" placeholder="cajas, resmas…"></div></div>' +
      '<label class="lb" for="pc-p">¿Para qué es?</label><input class="in" id="pc-p" maxlength="120" value="Cobros">' +
      '<label class="lb">¿Para cuándo?</label><div class="pc-ur" role="radiogroup" aria-label="Para cuándo">' + [['Normal', 'Sin apuro'], ['Esta semana', 'Esta semana'], ['Urgente', 'Urgente']].map(function (u, i) { return '<button type="button" role="radio" aria-checked="' + !i + '" data-v="' + u[0] + '" onclick="Ped.pon(this,\'urg\')">' + u[1] + '</button>'; }).join('') + '</div>' +
      '<label class="lb" for="pc-d">Detalle (opcional)</label><textarea class="in" id="pc-d" rows="3" maxlength="600" placeholder="Por qué hace falta. Si ya sabes cuánto cuesta, escríbelo aquí."></textarea>' +
      '<label class="lb" for="pc-v">Proveedor que conoces (opcional)</label><input class="in" id="pc-v" maxlength="120">' +
      '<label class="pc-ad"><span id="pc-a">' + ic('documento', 17) + 'Agregar una factura, cotización o foto</span><input type="file" accept="image/*,application/pdf" onchange="Ped.archivo(this)"></label>' +
      '<div class="pie2"><button class="btn" onclick="MK.cerrarLado()">Cancelar</button><button class="btn pri" id="pc-ok" onclick="Ped.envia(this)">Enviar a Compras</button></div></div>');
  }
  function pon(b, k) { [].forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-checked', x === b); }); N[k] = b.dataset.v; if (k === 'tipo') document.getElementById('pc-ca').hidden = N.tipo !== 'Insumo'; }
  function archivo(i) {
    var f = i.files[0], z = document.getElementById('pc-a'), ok = document.getElementById('pc-ok'); if (!f) return; if (!window.ARCH) { z.textContent = 'No se pudo preparar el archivo.'; return; }
    z.textContent = 'Preparando ' + f.name + '…'; ok.disabled = true;
    ARCH.preparar(f).then(function (p) { return MK.llamar('api_reqPedirSubida', p.meta).then(function (r) { return ARCH.subir(r.subida, p, function (c) { z.textContent = 'Subiendo, ' + c + ' %'; }).then(function () { return MK.llamar('api_reqAdjuntoListo', r.archivoId); }); }); })
      .then(function (r) { N.arch = r.archivo.archivoId; z.textContent = r.archivo.nombre + ', listo'; ok.disabled = false; }, function (e) { z.textContent = 'No se pudo subir. ' + ((e && (e.message || e.error)) || 'Intenta de nuevo.'); ok.disabled = false; });
  }
  function envia(b) {
    var q = MK.val('pc-q').trim(), p = MK.val('pc-p').trim(), ins = N.tipo === 'Insumo', c = ins ? Number(MK.val('pc-n')) : 1; if (!q) { MK.aviso('Escribe qué hace falta.'); document.getElementById('pc-q').focus(); return; } if (!p) { MK.aviso('Escribe para qué es.'); document.getElementById('pc-p').focus(); return; } if (ins && !(c > 0)) { MK.aviso('Escribe la cantidad.'); document.getElementById('pc-n').focus(); return; }
    MK.ocupado(b, true, 'Enviando…');
    MK.llamar('api_reqGuardar', { modulo: 'cobros', tipo: N.tipo, paraTipo: 'cobros', para: p, renglones: [{ desc: q, cant: c, unidad: ins ? MK.val('pc-u').trim() || 'unidades' : 'servicio' }], porque: MK.val('pc-d').trim(), urgencia: N.urg, proveedorSugerido: MK.val('pc-v').trim(), archivoId: N.arch, origen: 'Cobros' })
      .then(function (r) { MK.cerrarLado(); MK.aviso('Pedido ' + r.reqId + ' enviado a Compras'); fil = 'ab'; trae(1); }, function () { MK.ocupado(b, false); });
  }

  /* ── un pedido ── */
  function ver(id) {
    var r = uno(id); if (!r) return; var d = function (a, b) { return b ? '<div><dt>' + a + '</dt><dd>' + esc(b) + '</dd></div>' : ''; }, x = r.renglones[0] || {};
    MK.lado('<div class="cb pc-n"><h2>' + esc(r.renglones.map(function (y) { return y.desc; }).join(', ')) + '</h2><p class="su">' + esc(r.reqId) + ', lo pidió ' + esc(r.solicitadoPor) + ' el ' + fl(r.fecha, 1) + '</p>' + pasos(r) + '<p class="pc-di">' + esc(dice(r)) + '</p>' +
      '<dl class="pc-dl">' + d('Qué es', cual(r)[1]) + d('Cantidad', r.tipo === 'Insumo' ? MK.num(x.cant, 0) + ' ' + (x.unidad || '') : '') + d('Para', r.para) + d('Cuándo', r.urgencia === 'Normal' ? 'Sin apuro' : r.urgencia) + d('Detalle', r.porque) + d('Proveedor que conoces', r.proveedorSugerido) + d('Contestaste', r.respuesta) + d('Solicitud de pago', r.solicitudId) + '</dl>' +
      (r.archivoId ? '<button class="cb-b" onclick="Ped.adjunto(\'' + r.reqId + '\')">' + ic('documento', 16) + 'Ver el archivo</button>' : '') + (r.fase === 'pregunta' && trab() ? '<label class="lb" for="pc-r">Tu respuesta</label><textarea class="in" id="pc-r" rows="3" maxlength="400" autofocus></textarea>' : '') +
      '<div class="pie2"><button class="btn" onclick="MK.cerrarLado()">Cerrar</button>' + (!trab() ? '' : r.fase === 'pregunta' ? '<button class="btn pri" onclick="Ped.responde(this,\'' + r.reqId + '\')">Enviar respuesta</button>' : r.fase === 'pagada' ? '<button class="btn pri" onclick="Ped.llego(this,\'' + r.reqId + '\')">Ya lo recibí</button>' : '') + '</div></div>');
  }
  function responde(b, id) { var t = MK.val('pc-r').trim(); if (!t) { MK.aviso('Escribe la respuesta.'); return; } MK.ocupado(b, true); MK.llamar('api_reqResponder', id, t).then(function () { MK.cerrarLado(); MK.aviso('Respuesta enviada a Compras'); trae(1); }, function () { MK.ocupado(b, false); }); }
  function llego(b, id) { MK.ocupado(b, true); MK.llamar('api_reqRecibida', id).then(function () { MK.cerrarLado(); MK.aviso('Pedido terminado'); trae(1); }, function () { MK.ocupado(b, false); }); }
  function adjunto(id) { var w = window.open('', '_blank'); MK.llamar('api_reqVerAdjunto', id).then(function (r) { if (w) w.location.href = r.url; else location.href = r.url; }, function () { if (w) w.close(); }); }

  window.Ped = { nuevo: nuevo, pon: pon, archivo: archivo, envia: envia, ver: ver, responde: responde, llego: llego, adjunto: adjunto, fil: function (v) { fil = v; MK.repintar(); }, otra: function () { trae(1); MK.repintar(); } };
  /* en el menú, después de los documentos */
  var P = MK.op.paginas, i = P.map(function (p) { return p.g || ''; }).indexOf('AJUSTES DE COBRO'); P.splice(i < 0 ? P.length : i, 0, { id: 'pedir', n: 'Pedir a Compras', i: 'carrito' });
  var pinta0 = MK.op.pintar; MK.op.pintar = function (id) { if (id !== 'pedir') return pinta0.apply(this, arguments); var m = document.getElementById('main'); if (m && MK.base) { m.innerHTML = vista(); if (h.segs) h.segs(m); } };
  var carga0 = MK.op.alCargar; MK.op.alCargar = function () { var r = carga0.apply(this, arguments); if (R) cuenta(); else trae(); return r; };
  if ((location.hash || '') === '#pedir') MK.seccion = 'pedir'; if (MK.base) { MK.pintarMenu(); trae(); if (MK.seccion === 'pedir') MK.repintar(); }
})();
