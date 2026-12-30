/* ECOVSA · Los avisos del Buzón (3.167): de lo que entrega el servidor sale una lista igual en todos los módulos.
   Cada aviso dice de quién viene, qué pide, qué se puede hacer y qué prueba lo acompaña. buzon-uno.js los muestra.
   Los comprobantes, facturas y dudas de pago del portal son de Cobros: los pone buzon-cobros.js (3.208) y solo salen en Cobros. */
(() => {
  'use strict';
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const fecha = f => new Date(f + 'T12:00:00Z');
  const suma = (f, n) => { const d = fecha(f); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const dias = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
  const es = f => /^\d{4}-\d{2}-\d{2}$/.test(f || '');
  let HOY = '';
  function largo(f) { if (!es(f)) return ''; const d = fecha(f); return DIA[d.getUTCDay()] + ' ' + d.getUTCDate() + (f.slice(0, 7) === HOY.slice(0, 7) ? '' : ' de ' + MES[d.getUTCMonth()]); }
  function corto(f) { const d = fecha(f); return DIA[d.getUTCDay()].slice(0, 3) + ' ' + d.getUTCDate(); }
  const cap = s => String(s || '').replace(/^./, c => c.toUpperCase());
  const hora = h => { const m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? (m[1] % 12 || 12) + ':' + m[2] + (m[1] < 12 ? ' a. m.' : ' p. m.') : ''; };
  const uno = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const nom1 = s => String(s || '').trim().split(' ')[0];
  /* «novedad» de un aviso en pocas letras: solo sirve para saber si cambió */
  function firma(s) { let a = 0x811c9dc5, b = 5381; for (const c of String(s)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 16777619); b = (Math.imul(b, 33) + n) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
  const D = l => l.filter(x => x && x[1] !== '' && x[1] !== null && x[1] !== undefined);
  const RESPUESTAS = { con: ['Recibido, gracias.', 'Voy a llamarte.', 'Sigue con la próxima parada.'], ptl: [['Lo llevamos en la visita', 'Hola, le saluda ECOVSA. Con gusto: se lo llevamos en su próxima visita.'], ['Lo pasamos al área', 'Hola, le saluda ECOVSA. Pasamos su consulta al área que corresponde; le responden por aquí mismo.']] };
  const ECO = { ale: 'Alerta', pide: 'Espera tu sí', hizo: 'Lo hizo', apr: 'Aprendió' };

  /* ── días para programar: los que ya tienen ruta van primero en el orden del calendario ── */
  function rutas(d) { return d.rutas.map(r => ({ id: r.rutaId, con: r.conductor, veh: r.vehiculo, n: r.paradas, tope: r.tope, caben: r.caben, cli: r.clientes })); }
  function semana(X, sinRuta, quiere) {
    const l = ((X.s && X.s.dias) || []).filter(d => d.rutas.length || sinRuta).map(d => ({ f: d.fecha, b: d.fecha === HOY ? 'Hoy' : cap(corto(d.fecha)), rutas: rutas(d) }));
    l.forEach(d => { const r = d.rutas.slice().sort((a, b) => b.caben - a.caben)[0]; d.n = r ? r.n : 0; d.tope = r ? r.tope : 0; d.s = r ? r.n + ' de ' + r.tope : 'Sin ruta'; d.lleno = r && r.caben < 1; });
    const con = l.filter(d => d.f !== HOY || d.rutas.some(r => r.caben > 0)), fin = (con.length > 4 ? con.filter(d => d.f !== HOY) : con).slice(0, 4);
    if (es(quiere) && !fin.some(d => d.f === quiere)) { const q = l.find(d => d.f === quiere); if (q) { fin.splice(3); fin.push(q); fin.sort((a, b) => a.f.localeCompare(b.f)); } }
    if (!fin.length) return null;
    let sel = fin.findIndex(d => d.f === quiere); if (sel < 0) sel = fin.findIndex(d => d.rutas.length && !d.lleno && d.f !== HOY); if (sel < 0) sel = 0;
    return { l: fin, sel };
  }
  function pedidas(p) {
    const l = (p.libres || []).map(d => ({ f: d.fecha, b: cap(corto(d.fecha)), s: d.ruta && d.ruta.estadoPlan === 'publicada' ? 'Ya publicada' : d.pasa ? 'Pasamos cerca' : uno(d.cupo, 'cupo', 'cupos'), no: !!(d.ruta && d.ruta.estadoPlan === 'publicada'), rutas: d.ruta ? [{ id: d.ruta.rutaId, con: d.ruta.conductor }] : [] })).sort((a, b) => a.f.localeCompare(b.f));
    if (!l.length) return null;
    let sel = l.findIndex(d => d.f === p.fechaPref && !d.no); if (sel < 0) sel = l.findIndex(d => !d.no && d.s === 'Pasamos cerca'); if (sel < 0) sel = Math.max(0, l.findIndex(d => !d.no));
    return { l, sel };
  }
  const plazo = (X, horas, a) => { if (!a.h || !horas) return; const t = Date.parse(a.h.replace(' ', 'T') + (a.h.length > 10 ? '' : 'T08:00') + ':00-05:00'), q = horas - (Date.now() - t) / 36e5; if (isNaN(q)) return; if (q <= 0) { a.pasado = 1; a.plazo = ['r', 'Pasó el plazo para responder']; } else a.plazo = [q < horas / 2 ? 'a' : 'v', 'Quedan ' + Math.max(1, Math.round(q)) + ' h para responder']; };

  const coma = t => String(t || '').replace(/ · /g, ', '), zona = z => cap(String(z || '').toLowerCase());
  const horas = t => cap(coma(t).replace(/\b(\d{2}:\d{2}) ?[–-] ?(\d{2}:\d{2})\b/g, (m, a, b) => hora(a) + ' a ' + hora(b)));

  /* ── lo de Logística ── */
  function logistica(X) {
    const L = [], b = X.b || {}, s = X.s || {}, P = b.plazos || { cliente: 24, conductor: 12, flota: 12, mercadeo: 48 }, llama = X.llama;
    const pon = a => { a.mod = a.mod || 'logistica'; a.h = String(a.h || '').trim(); const g = b.seg && b.seg[a.id]; if (g && g.resp) a.resp = g.resp; L.push(a); return a; };
    const programar = (texto, fn) => ({ t: texto, k: 'pri', dia: 1, va: async (d, r) => { const x = await fn(d.f, r); return { hecho: texto.replace(/^Programar.*/, 'Programado') + ' para el ' + largo(d.f) + (x.con ? ', con ' + nom1(x.con) : '') + '.', est: 'prog', deshace: x.deshace }; } });

    /* incidencias y paradas sin recolectar */
    /* 3.168: si todo un lugar estaba cerrado, cada sede trae su constancia y sale un solo aviso con todas. Cuelgan de la que tiene la foto; si esa ya se cerró, de la primera que queda */
    const conDe = x => (x.datos && x.datos.con) || {}, sedes = new Map(), jefa = new Map();
    (b.incidencias || []).forEach(x => { if (x.idLocal && conDe(x).num && !conDe(x).de) jefa.set(x.idLocal, x.incId); });
    (b.incidencias || []).forEach(x => { const c = conDe(x); if (!c.de) return; if (!jefa.has(c.de)) { jefa.set(c.de, x.incId); return; } const j = jefa.get(c.de); if (!sedes.has(j)) sedes.set(j, []); sedes.get(j).push(x); });
    const colgadas = new Set([...sedes.values()].flat().map(x => x.incId)), partes = n => { const m = /^(.{4,}?)\s*[·–-]\s*(.+)$/.exec(String(n || '').trim()); return m ? [m[1], m[2]] : [String(n || ''), String(n || '')]; }, trecho = m => m >= 1000 ? (m / 1000).toFixed(1) + ' km' : m + ' m';
    (b.incidencias || []).forEach(x => {
      if (colgadas.has(x.incId)) return; const son = sedes.get(x.incId) || [], con = conDe(x);
      const nr = x.tipo === 'norecolectada', d = x.datos || {}, a = pon({ id: 'inc:' + x.incId, de: 'con', quien: x.usuario, t: coma(x.titulo), x: x.relato || x.resumen || '', h: x.fecha + ' ' + (x.hora || ''), urg: x.gravedad === 'alta', firma: firma(x.fecha + x.hora + x.gravedad), inc: x.incId, fotos: x.nFotos || 0,
        datos: D([['Resumen', x.relato ? cap(coma(x.resumen)) : ''], ['Camión', x.vehiculo], ['Cliente', String(x.titulo).includes(x.cliente) ? '' : x.cliente], ['Motivo', nr && !String(x.resumen).includes(d.motivo) ? d.motivo : ''], ['Estado', { VISTA: 'Vista', ATENCION: 'En atención' }[x.estado]]]),
        dichos: (x.respuestas || []).map(r => [r.quien, r.texto, r.cuando]) });
      if (con.num) {
        a.con = con.num; a.x = String(a.x || '').replace(/ · constancia CV-[\d-]+/, ''); if (son.length) { a.t = partes(x.cliente)[0] + ': lugar cerrado, ' + (son.length + 1) + ' sedes sin recolectar'; a.son = [x, ...son].map(q => 'inc:' + q.incId); a.firma = firma(a.firma + son.length); }
        a.datos = D([['Llegó', con.de ? 'Avisada desde ' + partes(con.desde)[1] : hora(con.llega) + (con.lejos === null || con.lejos === undefined ? '' : ', a unos ' + trecho(con.lejos) + ' del punto')], ['Constancia', con.num], ['Sedes', son.length ? [x, ...son].map(q => partes(q.cliente)[1]).join(', ') : ''], ['Motivo', String(x.resumen).includes(d.motivo) ? '' : d.motivo], ['Camión', x.vehiculo], ['Estado', { VISTA: 'Vista', ATENCION: 'En atención' }[x.estado]]]);
      }
      plazo(X, x.estado === 'ENVIADA' ? P.conductor : 0, a);
      a.escribe = { a: nom1(x.usuario), listas: RESPUESTAS.con.map(t => [t.replace(/\.$/, ''), t]), va: async t => { await llama('api_incidenciaResponder', x.incId, t); return { hecho: 'Le llegó a ' + nom1(x.usuario) + '.', est: 'sigue' }; } };
      if (nr && Number(x.clienteId)) {
        a.cli = [x, ...son].map(q => Number(q.clienteId)); a.dias = semana(X, false, d.fecha || '');
        if (a.dias) a.acc = [programar(son.length ? 'Programar las ' + (son.length + 1) : 'Programar', async (f, r) => { const v = await llama('api_clientesARuta', a.cli, f, r.id, r.con, r.veh); for (const q of [x, ...son]) await llama('api_cerrarIncidencia', q.incId, { accion: 'Se programó para el ' + largo(f) }); return { con: v.conductor }; })];
      }
      a.mas = nr ? 'Todas las opciones' : 'Cerrar con su reporte';
    });

    /* ubicaciones por corregir */
    (b.ubicaciones || []).forEach(x => {
      const lejos = x.distancia >= 1000 ? (x.distancia / 1000).toFixed(1) + ' km' : x.distancia + ' m', con = x.antes && x.antes.lat && x.distancia;
      const pone = si => async () => { await llama('api_revisarUbicacion', x.ubId, si); return { hecho: si ? 'El punto nuevo de ' + x.cliente + ' quedó guardado.' : 'El punto de ' + x.cliente + ' queda como estaba.', est: 'listo' }; };
      pon({ id: 'ub:' + x.ubId, de: 'con', quien: x.por, t: con ? 'El punto de ' + x.cliente + ' está a ' + lejos + ' de la puerta' : x.cliente + ' no tenía punto en el mapa', x: x.nota || 'Mandó el punto desde la puerta del cliente.', h: x.fecha + ' ' + (x.hora || ''), firma: firma(x.lat + ',' + x.lng),
        datos: D([['Dirección', x.direccion], ['Precisión', x.precision ? 'A ' + Math.round(x.precision) + ' m' : '']]), prueba: { t: 'ubi', a: con ? [x.antes.lat, x.antes.lng] : null, b: [x.lat, x.lng], dif: con ? lejos : '' },
        acc: [{ t: 'Usar el punto nuevo', k: 'pri', va: pone(true) }, { t: con ? 'Dejar el de antes' : 'No usarlo', k: 'sec', va: pone(false) }] });
    });

    /* camiones que no pueden salir y rutas que quedaron con pendientes */
    ((X.T && X.T.atencion) || []).forEach(x => {
      if (x.tipo === 'bloqueo') {
        const f = x.falla || {}, a = pon({ id: 'at:bloqueo:' + f.fallaId, de: 'flo', quien: x.vehiculo, t: x.vehiculo + ' no puede salir', x: [f.que, f.nota].filter(Boolean).join('. ') + (x.rutaId ? '. ' + nom1(x.conductor) + ' espera tu decisión.' : '.'), h: (f.fecha || HOY) + ' ' + (f.hora || ''), urg: 1, firma: firma(f.fallaId + x.rutaId),
          datos: D([['Punto de la revisión', f.punto], ['Dónde', f.donde], ['Paradas de hoy', x.paradas || ''], ['Con horario estricto', x.estrictos || ''], ['Este mes', x.vecesMes > 1 ? uno(x.vecesMes, 'vez', 'veces') : '']]), prueba: x.foto ? { t: 'img', arc: x.foto, alt: 'Foto de ' + x.vehiculo } : null, acc: [] });
        (x.rutaId ? x.libres : []).slice(0, 2).forEach((v, i) => a.acc.push({ t: 'Cambiar a ' + v, k: i ? 'sec' : 'pri', va: async () => { await llama('api_cambiarCamionRuta', x.rutaId, v, ''); return { hecho: nom1(x.conductor) + ' sale en ' + v + '.', est: 'listo' }; } }));
        a.acc.push({ t: 'Mandar al taller', k: a.acc.length ? 'sec' : 'pri', va: async () => { await llama('api_decidirFalla', f.fallaId, 'taller', ''); return { hecho: x.vehiculo + ' queda en taller.', est: 'listo' }; } });
        a.acc.push({ t: 'Dejarlo salir', k: 'lk', pide: 'Escribe por qué puede salir así', va: async (d, r, nota) => { await llama('api_decidirFalla', f.fallaId, 'autorizar', nota); return { hecho: x.vehiculo + ' puede salir.', est: 'listo' }; } });
        plazo(X, P.flota, a);
      } else if (x.tipo === 'terminada' && x.paradas.length) {
        const n = x.paradas.length, a = pon({ id: 'at:terminada:' + x.rutaId, de: 'rut', quien: 'Ruta de ' + nom1(x.conductor), t: uno(n, 'parada quedó', 'paradas quedaron') + ' sin hacer el ' + largo(x.fecha), x: (x.motivo ? 'Motivo: ' + x.motivo + '. ' : '') + 'Nadie las ha vuelto a programar.', h: x.fecha, firma: firma(x.rutaId + n), cli: x.paradas.map(p => Number(p.clienteId)), nombres: x.paradas.map(p => p.cliente),
          datos: D([['Clientes', x.paradas.map(p => p.cliente).join(', ')], ['Camión', x.vehiculo]]), dias: semana(X, false) });
        if (a.dias) a.acc = [programar(n === 1 ? 'Programar' : 'Programar las ' + n, async (f, r) => { const v = await llama('api_clientesARuta', a.cli, f, r.id, r.con, r.veh); return { con: v.conductor }; })];
      }
    });

    /* recolecciones extra pedidas con el QR */
    (s.extras || []).forEach(x => {
      const pr = x.programada, a = pon({ id: 'ext:' + x.pendienteId, de: 'cli', quien: x.nombre, t: x.nombre + ' pide una recolección extra', x: [x.motivo, x.cuando ? 'La necesita: ' + String(x.cuando).toLowerCase() + '.' : ''].filter(Boolean).join('. ').replace(/\.\.$/, '.'), h: x.pedida, urg: x.prioridad === 'alta', firma: firma(x.pedida + x.cantidad), cli: [Number(x.clienteId)], ref: x.folio,
        datos: D([['Cantidad', x.cantidad], ['Última visita', x.ultima ? cap(largo(x.ultima.fecha)) + (x.ultima.kg ? ', ' + x.ultima.kg + ' kg' : '') : ''], ['Próxima de su frecuencia', x.proxima ? cap(largo(x.proxima)) : ''], ['Horario', horas(x.horario)], ['Contacto', x.contacto || x.contactoFicha], ['Teléfono', x.telefonoFicha], ['Zona', zona(x.zona)], ['Dirección', x.direccion]]),
        dias: semana(X, true, pr ? pr.fecha : ''), tel: x.telefonoFicha });
      if (pr) a.prog = { f: pr.fecha, con: pr.conductor };
      const quita = async () => { await llama('api_solDeshacerExtra', x.pendienteId); };
      a.acc = [programar(pr ? 'Pasar' : 'Programar', async (f, r) => { if (pr) await quita(); const v = await llama('api_solProgramarExtra', x.pendienteId, f, r ? r.id : ''); return { con: v.ruta && v.ruta.conductor, deshace: quita }; })];
      if (pr) a.acc.push({ t: 'Quitar del día', k: 'sec', va: async () => { await quita(); return { hecho: 'Volvió a Por atender.', est: '' }; } });
      else { a.acc.push({ t: 'No procede', k: 'sec', pide: 'Escribe el motivo: el cliente lo va a leer', min: 6, va: async (d, r, nota) => { await llama('api_solNoProcede', x.pendienteId, nota); return { hecho: 'El cliente lee el motivo en su página.', est: 'listo' }; } }); plazo(X, P.cliente, a); }
    });

    /* clientes nuevos: los de un mismo grupo van en una sola hoja */
    const grupos = new Map(), nuevos = (s.nuevos && s.nuevos.pendientes) || [];
    nuevos.forEach(x => { const k = x.grupoAlta || x.solicitudId; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(x); });
    grupos.forEach(l => {
      const x = l[0], a = pon({ id: 'cli:' + x.solicitudId, de: 'mer', quien: x.registradoPor || 'Mercadeo', t: 'Cliente nuevo: ' + (l.length > 1 ? (x.razonSocial || x.empresa) + ', ' + uno(l.length, 'sede', 'sedes') : x.empresa), x: x.notas || 'Mercadeo lo mandó para darle de alta en Logística.', h: x.fechaSolicitud || '', firma: firma(l.length + x.solicitudId), son: l.map(q => 'cli:' + q.solicitudId),
        datos: D([['Frecuencia', cap(String(x.frecuencia || '').toLowerCase())], ['Desde', x.inicioRecoleccion ? cap(largo(x.inicioRecoleccion)) : ''], ['Kilos por visita', x.kgMax ? 'Hasta ' + x.kgMax + ' kg' : ''], ['Ubicación', x.plusCode || x.latSede ? 'Ya la tiene' : 'Falta ponerla'], ['Sedes', l.length > 1 ? l.map(q => q.sucursal || q.empresa).join(', ') : ''], ['Contacto', [x.contacto, x.telefono || x.celular].filter(Boolean).join(', ')], ['Zona', zona(x.zona)], ['Dirección', x.direccion]]) });
      a.prueba = Number(x.latSede) ? { t: 'punto', p: [Number(x.latSede), Number(x.lngSede)], n: x.empresa } : null; a.mas = 'Revisar y dar de alta'; a.masPri = 1; plazo(X, P.mercadeo, a);
    });

    /* inspecciones técnicas */
    ((s.insp && s.insp.pendientes) || []).forEach(x => {
      const pr = x.visitaProgramada, h = [], insp = s.inspectores || []; for (let f = suma(HOY, 1); h.length < 4; f = suma(f, 1)) if (fecha(f).getUTCDay() % 6) h.push({ f, b: cap(corto(f)), s: 'Libre', rutas: [] });
      if (es(pr) && !h.some(d => d.f === pr) && pr >= HOY) { h.pop(); h.push({ f: pr, b: cap(corto(pr)), s: 'Elegido', rutas: [] }); h.sort((p, q) => p.f.localeCompare(q.f)); }
      const pone = async (f, q) => { await llama('api_solProgramarInspeccion', x.inspeccionId, f, q || ''); };
      const a = pon({ id: 'ins:' + x.inspeccionId, de: 'mer', quien: x.pedidaPor || 'Mercadeo', t: 'Inspección técnica en ' + x.empresa, x: x.motivo || 'Mercadeo la pidió y todavía no tiene fecha.', h: x.pedidaEn || '', firma: firma(x.pedidaEn), datos: D([['Contacto', [x.contacto, x.celular || x.telefono].filter(Boolean).join(', ')], ['Dirección', x.direccion], ['Propuesta', x.codigoPropuesta]]),
        dias: { l: h, sel: Math.max(0, h.findIndex(d => d.f === pr)) }, elige: insp.length > 1 ? { t: 'Quién va', l: insp, v: insp.includes(x.inspector) ? x.inspector : insp.includes(b.yo) ? b.yo : insp[0] } : null });
      if (pr) a.prog = { f: pr, con: x.inspector };
      a.acc = [{ t: pr ? 'Pasar' : 'Agendar', k: 'pri', dia: 1, va: async (d, r, n, q) => { await pone(d.f, q); return { hecho: 'Inspección para el ' + largo(d.f) + (q ? ', con ' + nom1(q) : '') + '.', est: 'prog', deshace: () => pone(pr || '', pr ? x.inspector : '') }; } }];
      if (pr) a.acc.push({ t: 'Quitar la fecha', k: 'sec', va: async () => { await pone('', ''); return { hecho: 'Volvió a Por atender.', est: '' }; } }); else plazo(X, P.mercadeo, a);
    });

    /* insumos que Mercadeo puso para llevar en la visita */
    (b.servicios || []).forEach(x => pon({ id: 'srv:' + x.clienteId, de: 'mer', quien: (x.items[0] || {}).por || 'Mercadeo', t: 'Insumos para ' + x.cliente, x: 'Mercadeo los puso para llevar en su visita.', h: x.cuando, firma: firma(x.items.map(i => i.repId).join()),
      datos: x.items.map(i => [i.nombre, i.cantidad + (i.cadaTxt ? ', ' + String(i.cadaTxt).toLowerCase() : '')]), acc: [{ t: 'Entendido, se llevan', k: 'pri', va: async () => { await llama('api_reposicionRevisada', '', String(x.clienteId)); return { hecho: 'Van en la próxima visita de ' + x.cliente + '.', est: 'listo' }; } }] }));

    /* lo que piden los clientes desde su portal */
    (b.portal || []).forEach(x => {
      const c = x.canceladoCliente, nota = x.nota || '', a = pon({ id: 'ptl:' + x.pendienteId, de: 'cli', quien: x.cliente, h: x.fecha + ' ' + (x.horaPedido || ''), ref: x.folio, cli: Number(x.clienteId) ? [Number(x.clienteId)] : null,
        firma: firma([x.fecha, nota, c ? 'c' : '', x.cambioDe || '', x.fechaPref, x.cambiadoCliente ? JSON.stringify(x.cambiadoCliente) : ''].join('|')),
        datos: D([['Pidió', x.item || x.tipoSol], ['Prefiere', x.fechaPref ? cap(largo(x.fechaPref)) + (x.horario && x.horario !== 'Por coordinar' ? ', ' + x.horario.toLowerCase() : '') : ''], ['Horario de la ficha', horas(x.horarioFicha)], ['Lo pidió', x.quien], ['Zona', zona(x.zona)], ['Mismo pedido', x.grupoN > 1 ? uno(x.grupoN, 'sede', 'sedes') : '']]) });
      const responde = cierra => ({ a: x.cliente, listas: RESPUESTAS.ptl, previa: x.respuesta || '', va: async t => { await llama('api_ptlResponder', x.pendienteId, t, cierra); return { hecho: 'El cliente la lee en su portal.', est: cierra ? 'listo' : 'sigue' }; } });
      if (c) { a.t = x.cliente + ' canceló su pedido'; a.x = [x.fechaPref ? 'Era para el ' + largo(x.fechaPref) + '.' : '', c.motivo ? '«' + c.motivo + '»' : '', c.quitadaDe ? 'Ya salió de la ruta del ' + largo(c.quitadaDe) + '.' : ''].filter(Boolean).join(' '); a.acc = [{ t: 'Entendido', k: 'pri', va: async () => { await llama('api_cerrarPendiente', x.pendienteId, 'resuelto', 'Atendido desde el Buzón de Logística', 0); return { hecho: 'Enterado.', est: 'listo' }; } }]; return; }
      if (x.insumos) { a.t = 'Insumos para ' + x.cliente; a.x = String(x.item || '').replace(/^Insumos: /, '') + '. Van con su próxima visita.'; }
      else if (x.cambioDe) { a.t = x.cliente + (x.quitar ? ' pide cancelar su visita' : ' pide cambiar su visita'); a.x = [x.cambioAntes ? 'Está confirmada para el ' + largo(x.cambioAntes) + '.' : '', x.quitar ? '' : 'Pide el ' + (x.fechaPref ? largo(x.fechaPref) : 'otro día') + '.', nota ? '«' + nota + '»' : ''].filter(Boolean).join(' '); a.mas = 'Resolver el cambio'; a.masPri = 1; }
      else if (x.esFum) { a.t = x.cliente + ' pide fumigación'; a.x = nota ? '«' + nota + '»' : (x.tieneFum ? 'La tiene en su plan.' : 'No la tiene en su plan.'); a.mas = x.tieneFum ? 'Agendar la fumigación' : 'Pasar a Mercadeo'; a.masPri = 1; }
      else if (x.esVisita) { a.t = x.cliente + ' pide una visita'; a.x = nota ? '«' + nota + '»' : x.tipoSol + '.'; }
      else { a.t = x.cliente + ' pregunta por ' + String(x.item || x.tipoSol || 'su servicio').replace(/^./, q => q.toLowerCase()); a.x = nota ? '«' + nota + '»' : (x.tipoSol || ''); }
      if (x.cambiadoCliente && !x.programada) a.x += ' ' + (x.cambiadoCliente.unido ? 'Lo unió a otro pedido.' : 'El cliente lo cambió.');
      const pr = x.programada;
      if (x.esVisita && !x.cambioDe) {
        a.dias = pedidas(x); if (pr) a.prog = { f: pr.fecha, con: pr.conductor, ok: pr.confirmada };
        if (a.dias) a.acc = [programar(pr ? 'Pasar' : 'Programar', async (f, r) => { const v = await llama('api_planPonerPedida', x.pendienteId, f, r ? r.id : ''); return { con: v.destino && v.destino.conductor }; })];
      }
      a.escribe = responde(!x.esVisita && !x.esFum && !x.cambioDe && !x.insumos); if (!pr && !x.respuesta) plazo(X, P.cliente, a);
      if (x.respuesta) a.dichos = [[x.respondidoPor || 'Ya le respondieron', x.respuesta, '']];
    });

    /* fumigaciones de su plan y constancias */
    ((b.fum && b.fum.toca) || []).forEach(f => pon({ id: 'fumt:' + f.clienteId, de: 'cli', quien: f.cliente, t: f.nuevo ? f.cliente + ' firmó fumigación' : 'Le toca la fumigación a ' + f.cliente, x: f.nuevo ? 'Falta agendar la primera. Después el sistema avisa cada vez que le toca.' : (f.ultima ? 'La última fue el ' + largo(f.ultima) + '.' : 'Nunca se le ha hecho.') + (f.tocaEl ? ' Le toca ' + (f.vencida > 0 ? 'desde el ' : 'el ') + largo(f.tocaEl) + '.' : ''), h: f.tocaEl || HOY, firma: firma(f.tocaEl || f.ultima || 'n'), datos: D([['Frecuencia', f.frec], ['Vencida', f.vencida > 0 ? 'Hace ' + uno(f.vencida, 'día', 'días') : '']]), mas: 'Agendar la fumigación', masPri: 1 }));
    ((b.fum && b.fum.sinConstancia) || []).forEach(f => pon({ id: 'fumc:' + f.fumId, de: 'cli', quien: f.cliente, t: 'Falta la constancia de ' + f.cliente, x: 'Se fumigó el ' + largo(f.hechaEl) + (f.hicieron && f.hicieron.length ? ', por ' + f.hicieron.join(', ') : '') + '.', h: f.hechaEl, firma: firma(f.hechaEl), datos: [], mas: 'Ver la fumigación', masPri: 1 }));

    /* lo del portal que atiende Mercadeo. Lo de Cobros llega a Cobros y no sale aquí. */
    (b.otras || []).filter(m => m.modulo !== 'cobros' && !m.cerrada).forEach(m => {
      const a = pon({ id: 'otr:' + m.pendienteId, mod: 'mercadeo', de: 'cli', quien: m.cliente, t: m.cliente + ' pregunta por ' + String(m.item || m.tipoSol).replace(/^./, q => q.toLowerCase()), x: m.nota ? '«' + m.nota + '»' : m.tipoSol || '', h: m.fecha + ' ' + (m.hora || ''), ref: m.folio, firma: firma(m.fecha + m.nota), datos: D([['Lo atiende', 'Mercadeo'], ['Lo pidió', m.quien]]) });
      if (m.respuesta) a.dichos = [[m.respondidoPor || 'Mercadeo', m.respuesta, '']]; else a.escribe = { a: m.cliente, listas: [], va: async t => { await llama('api_ptlResponder', m.pendienteId, t, true); return { hecho: 'El cliente la lee en su portal.', est: 'listo' }; } };
    });

    /* cambios de lo contratado */
    (b.cambiosContratado || []).forEach(x => pon({ id: 'cc62:' + x.pendienteId, de: 'mer', quien: 'Mercadeo', t: 'Cambió lo contratado por ' + x.cliente, x: 'Firmó una propuesta nueva. No cuenta para programar hasta que lo confirmes.', h: x.fecha, firma: firma(JSON.stringify(x.cambios || '')), datos: D((x.cambios || []).map(c => [c.signo === '+' ? 'Se agrega' : 'Se quita', c.texto]).concat([['Propuesta', x.ref]])), mas: 'Revisar y confirmar', masPri: 1 }));
    if (b.revisionContratado > 0) pon({ id: 'rev49:1', de: 'mer', quien: 'Logística', t: 'Falta revisar lo contratado de ' + uno(b.revisionContratado, 'cliente', 'clientes'), x: 'Con eso el sistema sabe qué servicios e insumos lleva cada visita.', h: '', firma: firma('r'), datos: [], mas: 'Abrir la revisión', masPri: 1 });

    /* mensajes de los conductores al Despacho */
    const dsp = b.despacho || {}, hilos = (X.hilos || dsp.hilos || []), ya = new Set(hilos.map(h => h.conductor + '|' + h.fecha));
    hilos.concat((dsp.pendientes || []).filter(h => !ya.has(h.conductor + '|' + h.fecha))).filter(h => Number(h.sinResponder) > 0).forEach(h => {
      const u = h.ultimo || {}, r = ((s.dias || []).find(d => d.fecha === h.fecha) || { rutas: [] }).rutas.find(q => q.conductor === h.conductor), hoy = h.fecha === HOY;
      const a = pon({ id: 'dsp:' + h.conductor + '|' + h.fecha, de: 'con', quien: h.conductor, t: 'Mensaje de ' + h.conductor, x: u.texto || '', h: h.fecha + ' ' + (u.hora || ''), urg: /ayuda|falla|accidente|choque|emergencia|lesi/i.test(u.texto || ''), firma: firma(h.fecha + u.hora + u.texto), hilo: { conductor: h.conductor, fecha: h.fecha }, ruta: r, datos: D([['Sin responder', h.sinResponder > 1 ? uno(h.sinResponder, 'mensaje', 'mensajes') : ''], ['Camión', r && r.vehiculo], ['Paradas de su ruta', r && r.paradas], ['Lo atiende', h.atiende]]),
        cierra: () => llama('api_dspAtendido', h.conductor, h.fecha) });
      if (hoy) a.escribe = { a: nom1(h.conductor), listas: RESPUESTAS.con.map(t => [t.replace(/\.$/, ''), t]), va: async t => { await llama('api_dspResponder', h.conductor, t); return { hecho: 'Le llegó a ' + nom1(h.conductor) + '.', est: 'listo', real: 1 }; } };
    });

    /* Eco: alertas, propuestas y lo que aprendió */
    const E = (X.e && X.e.items) || [], seg = E.filter(x => x.carpeta === 'ale' && !x.leida && x.regla === 'seguimiento');
    const hEco = x => { const m = /(\d{1,2}):(\d{2})(?:\s*([ap]))?/.exec(String(x.enTxt || '').split('·').pop()); return x.en + (m ? ' ' + String((m[1] % 12) + (m[3] === 'p' || (!m[3] && m[1] > 11) ? 12 : 0)).padStart(2, '0') + ':' + m[2] : ''); };
    const porEco = x => ({ a: 'Eco', eco: 1, listas: [], dice: 1, va: async t => { let r = await llama('api_ecoResponder', x.id, t); if (r.propuesta) { const p = r.propuesta; const ok = window.Eco3133?.revisarPropuesta ? await window.Eco3133.revisarPropuesta(p) : window.confirm('Revisar propuesta de Eco\n\n' + p.resumen + '\n\n¿Confirmar el cambio?'); r = ok ? await llama('api_ecoResponder', x.id, { confirmarEco: p.id }) : { respuesta: 'Sin cambios. Propuesta cancelada.' }; } return { hecho: r.hecho ? 'Eco: hecho.' : '', dice: r.texto || r.respuesta || 'Recibido.', est: r.hecho ? 'listo' : 'sigue' }; } });
    if (seg.length > 1) {
      const m = new Map(); seg.forEach(x => { const [q, ...r] = String(x.porque || 'Por revisar').split('. '), k = q.replace(/\.$/, ''); if (!m.has(k)) m.set(k, [k, r.join('. '), []]); const [c, ...f] = x.texto.split(' · '); m.get(k)[2].push([c, f.join(', '), 'eco:' + x.id]); });
      pon({ id: 'eco:seguimiento', de: 'eco', quien: 'Eco', t: uno(seg.length, 'cliente', 'clientes') + ' por revisar', x: 'Eco no pudo acomodarlos solo.', h: seg.map(hEco).sort().pop(), firma: firma(seg.map(x => x.texto + x.porque).sort().join()), motivos: [...m.values()].sort((p, q) => q[2].length - p[2].length), datos: [], son: seg.map(x => 'eco:' + x.id) });
    }
    E.forEach(x => {
      if (x.carpeta === 'hizo' || (x.carpeta === 'ale' && x.leida) || (seg.length > 1 && seg.includes(x)) || (x.carpeta === 'apr' && (x.enUso || x.clase !== 'orden'))) return;
      const pide = x.carpeta === 'pide' || x.carpeta === 'apr', res = (q, t) => async () => { await llama('api_ecoResolver', x.id, q); return { hecho: t, est: 'listo' }; }, a = pon({ id: (x.carpeta === 'apr' ? 'ecoa:' : 'eco:') + x.id, de: 'eco', quien: 'Eco', t: x.texto, x: x.porque || '', h: hEco(x), urg: x.carpeta === 'ale' && x.regla !== 'seguimiento', firma: firma(x.texto + x.porque), datos: D([['Día', x.hacia || x.fecha ? cap(largo(x.hacia || x.fecha)) : '']]), escribe: porEco(x) });
      a.acc = pide ? [{ t: x.carpeta === 'apr' ? 'Usarlo' : 'Aprobar', k: 'pri', va: res('aprobar', x.carpeta === 'apr' ? 'Eco lo usa desde mañana.' : 'Eco lo hizo y quedó con tu nombre.') }, { t: x.carpeta === 'apr' ? 'No usarlo' : 'Rechazar', k: 'sec', va: res('rechazar', 'Queda como está.') }] : [{ t: 'Ya lo atendí', k: 'pri', va: res('descartar', 'Eco lo saca de la lista.') }];
      if (!pide) a.cierra = () => llama('api_ecoResolver', x.id, 'descartar');
    });

    /* cualquier otra cosa que la Bandeja de Logística tenga y aquí no: nada se pierde */
    const listas = new Set(L.flatMap(a => [a.id].concat(a.son || [])));
    (X.extra || []).forEach(x => { const k = x.k === 'rev49' ? 'rev49:1' : x.k; if (listas.has(k) || /^(otr|ecoh|ecoa):/.test(k) || (/^eco:/.test(k) && x.eco)) return; if (/^at:/.test(k) && (!X.T || /^at:(bloqueo|terminada):/.test(k))) return; pon({ id: k, de: /^eco/.test(k) ? 'eco' : x.cat === 'cond' ? 'con' : x.cat === 'mer' ? 'mer' : x.cat === 'flota' ? 'flo' : 'cli', quien: String(x.o || '').split(' · ')[0], t: String(x.t || '').replace(/ · /g, ', '), x: x.s || '', h: [x.f, x.h].filter(Boolean).join(' '), urg: x.g === 'urg', firma: firma(x.k + x.t), datos: [], mas: x.b === 'Ver' ? 'Abrir' : x.b || 'Abrir', masPri: 1 }); });
    return L;
  }

  /* ── lo de cada quien: actividades y reuniones de la Agenda ── */
  const AREA = { mer: 'mercadeo', cob: 'cobros', pla: 'planta', lps: 'logistica', lso: 'logistica', dir: 'direccion' };
  function agenda(X) {
    const B = X.base; if (!B || !B.usuario) return []; const yo = B.usuario.id, L = [], P = id => (B.personas && B.personas[id]) || { n: 'Equipo', a: '' }, visto = X.leidas || {};
    const manda = (a, d) => X.agenda({ id: a.id, version: a.v, ...d });
    B.actividades.forEach(a => {
      const R = a.reunion, inv = R && R.invitados.find(i => i.id === yo); if (!((a.para === yo && !a.cerrada) || a.de === yo || inv)) return;
      const o = { id: 'ag:' + a.id, de: 'age', act: a, dest: '#' + (a.para === yo || (R && a.de !== yo) ? 'me' : 'yo') + '-' + a.id, acc: [], ref: a.ref, urg: a.prio === 'urgente', datos: D([['Para cuándo', a.f ? cap(largo(a.f)) + (a.h ? ', ' + hora(a.h) : '') : 'Sin fecha'], ['Referencia', a.ref], ['Prioridad', a.prio === 'normal' ? '' : cap(a.prio)]]), prueba: es(a.f) ? { t: 'agenda', f: a.f } : null };
      let ev = '', quien = '';
      if (R) {
        const cu = [a.f ? cap(largo(a.f)) : '', hora(a.h)].filter(Boolean).join(', '); o.datos = D([['Cuándo', cu], ['Dónde', R.lugar || (R.modalidad === 'virtual' ? 'Virtual' : '')], ['Dura', a.dur ? a.dur + ' minutos' : ''], ['Van', R.invitados.map(i => P(i.id).n).join(', ')]]);
        if (inv && a.de !== yo) {
          if (inv.respuesta !== 'pendiente' || a.cerrada || (a.f && a.f < HOY)) return; ev = a.id + ':invitacion:' + R.convocatoria; quien = a.de; o.t = a.t; o.x = a.d || 'Te invita a una reunión.'; o.sigue = 1;
          const va = (respuesta, hecho, d) => X.agenda({ accion: 'reunion', id: a.id, version: a.v, convocatoria: R.convocatoria, respuesta, ...d }).then(() => ({ hecho, est: 'listo' }));
          o.acc = [{ t: 'Asistiré', k: 'pri', va: () => va('aceptada', 'Confirmaste que asistes.') }, { t: 'No puedo ir', k: 'sec', va: () => va('no_asiste', 'Avisaste que no puedes ir.') }, { t: 'Proponer otro horario', k: 'lk', pide: 'Otro horario', horario: [a.f, a.h], va: (d, r, nota, q, f, h) => va('otro_horario', 'Propusiste otro horario.', { fecha: f, hora: h, nota }) }];
        } else {
          const u = R.invitados.filter(i => i.respondidaEn).sort((x, y) => y.respondidaEn.localeCompare(x.respondidaEn))[0]; if (!u) return; ev = a.id + ':respuesta-reunion:' + u.id + ':' + u.respondidaEn + ':' + u.respuesta; quien = u.id;
          o.t = P(u.id).n + ({ aceptada: ' va a la reunión', no_asiste: ' no puede ir a la reunión', otro_horario: ' propone otro horario' }[u.respuesta] || ' respondió'); o.x = a.t + '.'; o.h = u.respondidaEn; o.acc = [];
        }
      } else {
        const C = Array.isArray(a.cm) ? a.cm : [], i = C.findLastIndex(m => Array.isArray(m) && m[0] && m[0] !== '_sys'), m = C[i], otro = m && m[0] !== yo;
        const nueva = a.para === yo && a.de !== yo && a.e === 'nueva', cambio = a.de === yo && (a.e === 'devuelta' || (a.e === 'hecha' && a.aviso)), pf = a.propuesta && a.propuesta.por !== yo && !a.cerrada && a.e !== 'hecha' && !cambio ? a.propuesta : null; ev = nueva || cambio || pf ? a.id + ':' + a.v : otro ? a.id + ':respuesta:' + i : ''; if (!ev) return;
        if (cambio && a.e === 'hecha') { quien = a.para; o.t = P(a.para).n + ' terminó: ' + a.t; o.x = otro ? m[1] : a.d; o.acc = [{ t: 'Cerrar la actividad', k: 'pri', va: async () => { await manda(a, { accion: 'cerrar' }); return { hecho: 'Actividad cerrada.', est: 'listo' }; } }, { t: 'Falta algo', k: 'sec', pide: 'Escribe qué falta', va: async (d, r, texto) => { await manda(a, { accion: 'reabrir', texto }); return { hecho: 'Volvió a ' + P(a.para).n + '.', est: 'listo' }; } }]; }
        else if (cambio) { quien = a.para; o.t = P(a.para).n + ' devolvió: ' + a.t; o.x = otro ? m[1] : a.d; o.acc = [{ t: 'Volver a pedírsela', k: 'pri', va: async () => { await manda(a, { accion: 'redelegar' }); return { hecho: 'Le llegó otra vez a ' + P(a.para).n + '.', est: 'listo' }; } }]; }
        else if (pf) { quien = pf.por; const dia = largo(pf.f) + (pf.h ? ', ' + hora(pf.h) : ''); o.t = P(pf.por).n + ' pide otra fecha: ' + a.t; o.x = 'Pide pasarla para el ' + dia + '.' + (pf.nota ? ' ' + pf.nota : ''); const res = (respuesta, hecho) => async () => { await manda(a, { accion: 'responderFecha', respuesta }); return { hecho, est: 'listo' }; }; o.acc = [{ t: 'Aceptar esa fecha', k: 'pri', va: res('aceptar', 'Quedó para el ' + dia + '.') }, { t: a.f ? 'Dejarla como estaba' : 'Dejarla sin fecha', k: 'sec', va: res('mantener', a.f ? 'Se queda para el ' + largo(a.f) + '.' : 'Se queda sin fecha.') }]; }
        else if (nueva) { quien = a.de; o.t = a.t; o.x = a.d || P(a.de).n + ' te la dejó en tu agenda.'; o.acc = [{ t: 'Recibida', k: 'pri', va: async () => { await manda(a, { accion: 'estado', estado: 'recibida' }); return { hecho: 'Queda en tu agenda' + (a.f ? ' para el ' + largo(a.f) : '') + '.', est: 'listo' }; } }]; }
        else { quien = m[0]; o.t = a.t; o.x = m[1]; o.h = m[2]; }
        if (!(a.cerrada || a.e === 'cerrada') && (a.para || otro)) o.escribe = { a: nom1(P(quien).n), listas: [], va: async texto => { await manda(a, { accion: 'comentar', texto }); return { hecho: 'Le llegó a ' + P(quien).n + '.', est: 'listo' }; } };
        o.h = o.h || (m && otro && m[2]) || a.cuando || '';
      }
      if (visto[ev]) return; o.quien = P(quien).n; o.mod = AREA[P(quien).a] || 'direccion'; o.firma = firma(ev); o.evento = ev; o.h = String(o.h || a.creada || a.f || ''); o.x = o.x || ''; L.push(o);
    });
    return L;
  }

  window.BuzonAvisos = {
    todos(X) { HOY = X.hoy; return (window.BuzonCobros ? window.BuzonCobros.avisos(X) : []).concat(logistica(X), agenda(X)); },
    largo: (f, hoy) => { HOY = hoy || HOY; return largo(f); }, hora, cap, suma, dias, uno, nom1, firma, AREA
  };
})();
