/* ECOVSA · Lo de Cobros dentro del Buzón (3.208). Convierte lo que llega del portal en avisos del Buzón «uno por uno»:
   cada tipo de pago con su propio botón. No escribe por su cuenta: usa las pantallas y funciones que Cobros ya tiene. */
(() => {
  'use strict';
  const TIPOS = ['portalComprobante', 'portalAyudaPago', 'portalServicio'], CERR = ['resuelto', 'descartado'], $ = n => 'B/. ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const corta = f => String(f).replace(/^0+/, ''), junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1), B = () => (window.MK && MK.base) || {}, BA = () => window.BuzonAvisos;
  const cuenta = k => (B().cuentas || []).find(c => c.clave === k), fac = n => (B().facturas || []).find(f => String(f.factura) === String(n)), D = l => l.filter(x => x && x[1]);
  const HORAS = ['En la mañana', 'En la tarde', 'A cualquier hora'], FERIADO = ['01-01', '01-09', '05-01', '11-03', '11-05', '11-10', '11-28', '12-08', '12-25'], solo = () => document.body.classList.contains('solo-ver');
  let lista = []; const anotada = {}; let plan = null;

  function recibir(r) {
    lista = (r.pendientes || []).filter(p => TIPOS.includes(p.tipo)).map(p => {
      let c = {}; try { c = JSON.parse(p.contenido || '{}') || {}; } catch { }
      const F = Array.isArray(c.facturas) ? c.facturas.map(f => String(f.factura || f)) : String(c.facturas || '').split(',').map(x => x.trim()).filter(Boolean);
      if (c.quien === 'Yappy' && !c.yappy) { c.yappy = /pausa/.test(p.titulo) ? 'pausa' : /de más/.test(p.titulo) ? 'favor' : 'sin'; c.orden = p.referencia; }
      if (!c.pide && p.tipo === 'portalServicio') c.pide = /^Duda con la factura/.test(c.nota) ? 'duda' : /^Pide su estado/.test(c.nota) ? 'estado' : '';
      p.F = F; c.facturas = F.join(', '); if (c.monto == null && c.total != null) c.monto = c.total; p.c = c; p.k = cuentaDeCliente(c.clienteId); return p;
    });
    BZN.lista = lista; BZN.cargado = true;
  }
  const abiertos = () => lista.filter(p => !CERR.includes(p.estado));
  const cliente = p => (p.k && cuenta(p.k) || {}).cliente || String(p.titulo || '').split(' · ').at(-1);
  /* Yappy lo confirmó después de avisar que faltaba */
  const entro = p => lista.some(x => x !== p && x.c.orden && x.c.orden === p.c.orden && x.c.yappy !== 'sin');
  /* qué es: pago con comprobante, Yappy, cobro en efectivo, ayuda o consulta */
  const clase = p => p.tipo === 'portalComprobante' ? 'comp' : p.tipo === 'portalAyudaPago' ? 'ayuda' : p.c.efectivo ? 'efe' : p.c.yappy === 'sin' ? (entro(p) ? 'pagado' : 'yappy') : p.c.yappy ? 'pagado' : 'duda';
  const facturas = p => p.F.length ? (p.F.length > 1 ? 'Facturas ' : 'Factura ') + junta(p.F.map(corta)) : '';
  const saldo = p => p.F.reduce((s, n) => s + ((fac(n) || {}).saldo || 0), 0);

  /* los próximos días hábiles; el que pidió el cliente va marcado */
  function dias(hoy, quiere, txt) {
    const A = BA(), l = []; for (let i = quiere === hoy ? 0 : 1; l.length < 4 && i < 12; i++) { const f = A.suma(hoy, i); if (new Date(f + 'T12:00:00Z').getUTCDay() && !FERIADO.includes(f.slice(5))) l.push(f); }
    if (quiere && quiere > hoy && !l.includes(quiere)) { l.pop(); l.push(quiere); l.sort(); }
    const n = f => ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(f + 'T12:00:00Z').getUTCDay()];
    return { l: l.map(f => ({ f, b: A.cap(n(f)) + ' ' + Number(f.slice(8)), s: f === quiere ? txt : f === hoy ? 'Hoy' : A.dias(hoy, f) === 1 ? 'Mañana' : ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][f.slice(5, 7) - 1], rutas: [] })), sel: Math.max(0, l.indexOf(quiere)) };
  }
  /* el panel «Registrar pago» de siempre, ya lleno; al guardarlo, el aviso queda atendido */
  function registrar(p, metodo) { return () => { bznPago(p.pendienteId); BZN_PAGO = p.pendienteId; if (window.RP && RP.k === p.k && metodo) { RP.metodo = metodo; if (metodo === 'Yappy') RP.ref = p.c.orden || ''; pintarPago(); } }; }

  function avisos(X) {
    const llama = X.llama, A = BA(), hoy = X.hoy;
    const cierra = (p, estado, nota) => llama('api_cerrarPendiente', p.pendienteId, estado, nota || '', 0);
    const ver = p => async () => { const r = await cierra(p, 'resuelto', 'Nuestro equipo lo atendió'); return { hecho: 'Atendido.', est: 'listo' }; };
    const no = (p, t, pide, listas, va, hecho) => ({ t, k: 'sec', pide, listas, va: async (d, r, nota) => { await va(nota); return { hecho: hecho || cliente(p) + ' ya lo ve en su portal.', est: 'listo' }; } });
    /* lo que se le contesta por aquí es lo que el cliente lee en su portal */
    const dile = (p, t, x) => llama('api_ptlResponder', p.pendienteId, t, true, x || {});
    /* anota en la cuenta y le contesta; si solo falló la respuesta, al repetir no se anota dos veces */
    const anota = async (p, d, t) => { if (!anotada[p.pendienteId]) { await llama('api_cobAnotar', d); anotada[p.pendienteId] = 1; } await dile(p, t); };
    const responde = (p, listas) => ({ a: cliente(p), listas, va: async t => { await dile(p, t); return { hecho: cliente(p) + ' ya lo ve en su portal.', est: 'listo' }; } });
    return abiertos().map(p => {
      const c = p.c, q = clase(p), n = cliente(p), S = saldo(p), M = Number(c.monto) || 0, cu = cuenta(p.k) || {}, dif = Math.round((S - M) * 100) / 100;
      const a = { id: 'cob:' + p.pendienteId, mod: 'cobros', quien: n, h: p.fecha, ref: p.referencia, firma: A.firma(p.pendienteId + JSON.stringify(c.visita || '')), acc: [], datos: [], mas: p.k ? 'Ver la cuenta' : 'Ir a Pagos', cuenta: p.k, sinListo: p.k ? 1 : 0 };
      const debe = p.k && ['Debe en total', cu.saldo > 0.009 ? $(cu.saldo) : 'Nada'], pago = { t: 'Registrar el pago', k: 'pri' };
      if (q === 'comp') {
        a.de = 'pag'; a.t = n + ' envió un comprobante de ' + $(M);
        a.x = !p.F.length ? 'No marcó a qué factura va.' : Math.abs(dif) < 0.01 ? 'Es justo lo que debe de la ' + facturas(p).toLowerCase() + '.' : dif > 0 ? 'Marcó ' + (p.F.length > 1 ? 'las ' : 'la ') + facturas(p).toLowerCase() + ', que ' + (p.F.length > 1 ? 'suman ' : 'es por ') + $(S) + '. Faltan ' + $(dif) + '.' : 'Pagó ' + $(-dif) + ' de más.';
        a.datos = D([['Referencia', c.referencia], ['Lo envió', c.quien], debe]); a.prueba = { t: 'img', arc: c.archivoId, alt: 'Comprobante que envió ' + n };
        a.acc = [{ ...pago, abre: registrar(p) }, no(p, 'Rechazar', 'Este mensaje lo lee el cliente en su portal', BZN_MSJ.map(t => [t.replace(/\.$/, ''), t]), t => cierra(p, 'descartado', t))];
      } else if (q === 'yappy') {
        a.de = 'pag'; a.t = 'Yappy no ha confirmado un pago de ' + n; a.x = 'El cliente aprobó ' + $(M) + ' y Yappy todavía no responde. Búscalo en la cuenta de Yappy antes de registrarlo.';
        a.datos = D([['Orden de Yappy', c.orden], ['Va a', facturas(p)], debe]);
        a.acc = [{ ...pago, abre: registrar(p, 'Yappy') }, no(p, 'No entró', 'Nota para el equipo. El cliente no la ve, avísale tú', [['No está en la cuenta de Yappy', 'Se revisó la cuenta de Yappy y el pago no entró.'], ['Ya se le avisó', 'El pago no entró y ya se le avisó al cliente.']], t => cierra(p, 'descartado', t), 'Cerrado. Avísale a ' + n + ' que su pago no entró.')];
      } else if (q === 'pagado') {
        a.de = 'pag'; const y = c.yappy; a.t = y === 'pausa' ? n + ' pagó por Yappy y tiene el servicio en pausa' : y === 'favor' ? n + ' pagó de más por Yappy' : n + ' pagó ' + (M ? $(M) + ' ' : '') + 'por Yappy';
        a.x = y === 'sin' ? 'Yappy ya confirmó este pago y quedó registrado. No lo registres otra vez.' : y === 'ok' ? 'Ya quedó registrado' + (p.F.length ? ' en la' + (p.F.length > 1 ? 's ' : ' ') + facturas(p).toLowerCase() : '') + '. No hay que hacer nada.' : c.nota; a.datos = D([['Orden de Yappy', c.orden], debe]); a.sinListo = 0; a.cierra = () => cierra(p, 'resuelto', 'Nuestro equipo lo atendió');
        a.acc = [{ t: 'Enterado', k: 'pri', va: ver(p) }];
      } else if (q === 'efe') {
        a.de = 'efe'; const v = c.visita, llego = v && v.f <= hoy, tarde = v && v.f < hoy; a.tel = c.telefono;
        a.datos = D([['Monto', $(M)], ['Va a', facturas(p)], ['Dirección', c.direccion], ['Teléfono', c.telefono], !v && ['Pidió', A.cap(A.largo(c.fecha, hoy)) + ', ' + String(c.horario || '').toLowerCase()]]);
        a.dias = dias(hoy, v ? (v.f > hoy ? v.f : '') : c.fecha, v ? 'Confirmada' : 'Lo pidió'); a.elige = { t: 'A qué hora', l: HORAS, v: (v && v.h) || (HORAS.includes(c.horario) ? c.horario : HORAS[0]) };
        const pon = { t: v ? 'Pasar la visita' : 'Confirmar la visita', k: v ? 'sec' : 'pri', dia: 1, une: ' para el ', va: async (d, r, nota, h) => { await llama('api_ptlResponder', p.pendienteId, '', false, { visita: { f: d.f, h } }); return { hecho: 'Visita confirmada para el ' + A.largo(d.f, hoy) + ', ' + h.toLowerCase() + '. El cliente ya lo ve.', est: 'prog', deshace: () => llama('api_ptlResponder', p.pendienteId, '', false, { visita: v && v.f >= hoy ? { f: v.f, h: v.h } : null }) }; } };
        if (v) { a.t = (tarde ? 'Faltan por registrar ' : llego ? 'Hoy se cobran ' : 'Cobro de ') + $(M) + ' en ' + n; a.x = 'La visita ' + (tarde ? 'era' : 'quedó') + ' para ' + (llego && !tarde ? 'hoy' : 'el ' + A.largo(v.f, hoy)) + ', ' + v.h.toLowerCase() + (tarde ? '. Si ya se cobró, registra el pago. Si no, pasa la visita a otro día.' : '. Cuando entre el dinero, registra el pago.'); a.urg = llego ? 1 : 0; if (!llego) a.prog = { f: v.f, txt: ', ' + v.h.toLowerCase() }; a.acc = [{ ...pago, abre: registrar(p, 'efectivo') }, pon]; }
        else { a.t = n + ' quiere pagar ' + $(M) + ' en efectivo'; const nota = (String(c.nota || '').split('Avisarle al ' + c.telefono + '.')[1] || '').trim(); a.x = 'Pide que pasen a cobrar a su local.' + (nota ? ' «' + nota + '»' : ''); a.acc = [pon, no(p, 'No podemos ir', 'Este mensaje lo lee el cliente en su portal', [['Ofrecer otra forma', 'Por ahora no podemos pasar por su local. Puede pagar por Yappy o por transferencia desde su portal.']], t => dile(p, t, { descartar: true }))]; }
      } else if (q === 'ayuda') {
        a.de = 'ayu'; a.sinListo = 0; a.cierra = () => cierra(p, 'resuelto', 'Nuestro equipo lo atendió'); a.x = c.nota ? '«' + c.nota + '»' : '';
        a.datos = D([['Pide ayuda con', facturas(p)], ['Suman', S ? $(S) : ''], debe, ['Teléfono', c.telefono], ['Lo pidió', c.quien]]);
        if (c.motivo === 'dias') { a.t = n + ' pide unos días más'; a.dias = dias(hoy, c.fecha, 'Lo pidió'); a.acc = [{ t: 'Anotar que paga', k: 'pri', dia: 1, va: async d => { await anota(p, { clave: p.k, tipo: 'promete', canal: 'portal', fechaPrometida: d.f, montoPrometido: S, notas: c.nota || '', fechaSiguiente: d.f }, 'De acuerdo. Le esperamos hasta el ' + A.largo(d.f, hoy) + '.'); return { hecho: 'Promesa anotada para el ' + A.largo(d.f, hoy) + '. El cliente ya lo ve.', est: 'listo' }; } }]; }
        else if (c.motivo === 'partes') { a.t = n + ' quiere pagar en partes'; a.acc = [{ t: 'Armar el plan de pago', k: 'pri', abre: () => { nuevoPlan(p.k); plan = { id: p.pendienteId, k: p.k }; } }]; }
        else { a.t = n + ' tiene una duda con su factura'; a.acc = [{ t: 'Anotarlo como reclamo', k: 'sec', va: async () => { await anota(p, { clave: p.k, tipo: 'reclamo', canal: 'portal', notas: c.nota || '' }, 'Recibimos su reclamo y lo estamos revisando.'); return { hecho: 'Reclamo anotado en la cuenta. El cliente ve que lo estás revisando.', est: 'listo' }; } }]; }
        a.escribe = responde(p, []);
      } else {
        a.sinListo = 0; a.cierra = () => cierra(p, 'resuelto', 'Nuestro equipo lo atendió'); const k = c.pide, f = facturas(p).toLowerCase(), la = p.F.length > 1 ? 'las ' : 'la ', cor = c.correo || cu.correo;
        a.de = k === 'mensaje' ? 'men' : 'fac'; a.t = n + (k === 'duda' ? ' tiene una duda con ' + (f ? la + f : 'su factura') : k === 'factura' ? ' pide ' + (f ? la + f : 'una factura') : k === 'estado' ? ' pide su estado de cuenta' : k === 'mensaje' ? ' le escribe a Cobros' : ' pregunta por su factura');
        const dijo = String(c.nota || '').replace(/^(Duda con la factura [^.]*(\.º[^.]*)*|Pide su estado de cuenta)\.\s*/, ''); a.x = dijo ? '«' + dijo + '»' : k === 'factura' ? 'Quiere que se la envíen a su correo.' : k === 'estado' ? 'Quiere el detalle de lo pagado y lo que debe.' : '';
        a.datos = D([[p.F.length > 1 ? 'Facturas' : 'Factura', junta(p.F.map(corta))], ['Por pagar', S ? $(S) : ''], ['Correo', k === 'factura' || k === 'estado' ? cor : ''], ['Lo pidió', c.quien], debe]);
        if (k === 'duda') a.acc = [{ t: 'Anotarlo como reclamo', k: 'sec', va: async () => { await anota(p, { clave: p.k, tipo: 'reclamo', canal: 'portal', notas: c.nota || '' }, 'Recibimos su reclamo y lo estamos revisando.'); return { hecho: 'Reclamo anotado en la cuenta. El cliente ve que lo estás revisando.', est: 'listo' }; } }];
        const H = 'Hola, le saluda ECOVSA. ', aC = cor ? ' a ' + cor : ' a su correo';
        a.escribe = responde(p, k === 'factura' ? [['Ya se la enviamos', H + 'Ya le enviamos ' + (f ? la + f : 'su factura') + aC + '.'], ['Todavía no está emitida', H + 'Esa factura todavía no está emitida. Se la enviamos en cuanto salga.']] : k === 'estado' ? [['Ya se lo enviamos', H + 'Ya le enviamos su estado de cuenta' + aC + '.']] : k === 'mensaje' ? [['Lo revisamos y le decimos', H + 'Recibimos su mensaje. Lo revisamos y hoy mismo le respondemos por aquí.']] : [['La cuenta está bien', H + 'Revisamos la factura y el monto es correcto. '], ['Se la corregimos', H + 'Tiene razón. Vamos a corregir la factura y le avisamos por aquí.']]);
      }
      if (!p.k) { a.acc = a.acc.filter(x => !/^(Registrar|Anotar|Armar)/.test(x.t)); a.x = [a.x, 'Su cuenta no aparece en la cartera. Revísalo en Pagos.'].filter(Boolean).join(' '); }
      if (solo()) { a.acc = []; delete a.escribe; a.sinListo = 1; }
      return a;
    });
  }
  /* lo cerrado, para la pestaña Atendido */
  function atendidas() {
    return lista.filter(p => CERR.includes(p.estado)).map(p => { const q = clase(p), M = $(p.c.monto); return { id: 'cob:' + p.pendienteId, de: q === 'efe' ? 'efe' : q === 'ayuda' ? 'ayu' : q === 'duda' ? (p.c.pide === 'mensaje' ? 'men' : 'fac') : 'pag', t: { comp: 'Comprobante de ', yappy: 'Yappy de ', pagado: 'Pago por Yappy de ', efe: 'Cobro en efectivo en ', ayuda: 'Ayuda con su pago, ', duda: { duda: 'Duda con una factura, ', factura: 'Pidió una factura, ', estado: 'Pidió su estado de cuenta, ', mensaje: 'Mensaje de ' }[p.c.pide] || 'Consulta de ' }[q] + cliente(p), h: p.atendidoEn || p.fecha, por: p.atendidoPor, x: q === 'yappy' && p.estado === 'descartado' ? 'No entró. ' + p.notaCierre : p.estado === 'descartado' ? 'Se le dijo: «' + (p.c.respuestaCliente || p.notaCierre) + '»' : p.notaCierre === 'Pago aplicado' ? 'Pago ' + (p.c.monto ? 'de ' + M + ' ' : '') + 'registrado' : p.c.respuestaCliente && !p.c.efectivo ? 'Se le contestó: «' + p.c.respuestaCliente + '»' : p.notaCierre || 'Atendido' }; });
  }

  /* sin nada pendiente, dice qué llega aquí */
  const LLEGA = [['pag', 'Un comprobante de pago', 'Lo revisas y registras el pago.'], ['pag', 'Un pago por Yappy', 'Queda registrado solo y te avisa.'], ['fac', 'Una duda con una factura', 'Le contestas y lo lee en su portal.'], ['fac', 'Pide una factura o su estado de cuenta', 'Se la envías y le avisas.'], ['men', 'Un mensaje para Cobros', 'Le contestas por aquí.'], ['efe', 'Pide pagar en efectivo o más días', 'Confirmas el día o anotas la promesa.']];
  const vacio = (hoy, sello) => `<div class="za-in bz-vac"><h3>Todo atendido</h3><p>${hoy ? hoy + ' ' : ''}Cuando un cliente haga algo de esto en su portal, aparece aquí:</p><ul>${LLEGA.map(l => `<li>${sello(l[0], 40)}<span><b>${l[1]}</b><small>${l[2]}</small></span></li>`).join('')}</ul></div>`;

  /* ── enganches con las pantallas de Cobros que ya existen ── */
  function enganchar() {
    vBuzon = window.vBuzon = () => { const monta = () => { const z = document.getElementById('bzn-casa'); if (!z) return; if (window.EcovsaBuzonUno) window.EcovsaBuzonUno.enCobros(z); else setTimeout(monta, 60); }; setTimeout(monta); return MK.cabeza('Buzón', 'Lo que los clientes le piden a Cobros desde su portal.') + '<div class="bzp bz-cob" id="bzn-casa"><div class="cargando">Cargando el buzón…</div></div>'; };
    window.cargarBuzon = () => { };
    window.contarBuzon = () => { const U = window.EcovsaBuzonUno, n = U && U.listo() ? U.clientes() : 0; (MK.contadores = MK.contadores || {}).buzon = n ? { n, t: 'am' } : null; };
    /* el pago que se registra cierra el aviso solo si se abrió desde ese aviso */
    const rp = window.registrarPago; window.registrarPago = function () { BZN_PAGO = null; return rp.apply(this, arguments); };
    window.bznTrasPago = () => { if (!BZN_PAGO) return; const id = BZN_PAGO, p = bznP(id); BZN_PAGO = null; if (!p || !window.RP || RP.k !== p.k) return; cerrarYa(id, 'Pago aplicado', 'Pago registrado.' + (p.tipo === 'portalComprobante' ? ' El cliente ya lo ve aplicado.' : '')); };
    /* el plan espera unos segundos por si se deshace: el aviso se cierra cuando ya quedó guardado en el servidor */
    const np = window.nuevoPlan; if (np) window.nuevoPlan = function () { plan = null; return np.apply(this, arguments); };
    const en = window.CobF && CobF.encola; if (en) CobF.encola = function (fn, args) { const r = en.apply(CobF, arguments), x = plan; if (fn === 'api_cobCrearPlan' && x && args[0].clave === x.k) { plan = null; guardado(r, x, args[0]); } return r; };
    const e = document.createElement('style'); e.textContent = '.bz-vac h3{margin:0 0 6px}.bz-vac>p{margin:0 0 18px;color:var(--gr)}.bz-vac ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px 22px}.bz-vac li{display:flex;gap:12px;align-items:center}.bz-vac b,.bz-vac small{display:block}.bz-vac b{font-size:15px}.bz-vac small{color:var(--gr);font-size:13.5px;margin-top:2px}.bz3.pag:has(.z-capa){z-index:3300!important}.bz-cob .zp-img img{object-fit:contain!important;background:#e9edf3}@media(min-width:700px){.bz-cob{height:calc(100dvh - var(--alto,215px));min-height:560px}}@media(max-width:699px){.bz-cob .zp-img{height:300px!important}}'; document.head.append(e);
  }
  /* CobF saca el plan de su cola al mandarlo y, si sale bien, la base nueva lo trae ya sin la marca «_nuevo» */
  function guardado(turno, x, d, n = 0) {
    if (n > 90) return;
    if (CobF.enCola(turno) || CobF.pendientes() || !(B().planes || []).some(p => p.clave === x.k && !p._nuevo && p.creadoEn === MK.hoy && p.estado !== 'ANULADO')) return setTimeout(guardado, 1000, turno, x, d, n + 1);
    const L = d.lista || [], t = d.aceptado && L.length ? 'Su plan de pago quedó listo en ' + (L.length > 1 ? L.length + ' pagos. El primero es el ' : 'un pago, el ') + BA().largo(L[0].fecha, MK.hoy) + '.' : 'Le preparamos un plan de pago. Le escribimos con las fechas y los montos.';
    MK.api('api_ptlResponder', MK.pinUso(), x.id, t, true).then(r => { if (r && r.ok) window.EcovsaBuzonUno.hecho('cob:' + x.id, 'Plan de pago guardado. El cliente ve que ya se lo preparaste.'); });
  }
  const cerrarYa = (id, nota, txt) => bznEstado(id, 'resuelto', nota).then(r => r && r.ok && window.EcovsaBuzonUno.hecho('cob:' + id, txt));
  enganchar();
  window.BuzonCobros = { recibir, avisos, atendidas, vacio };
})();
