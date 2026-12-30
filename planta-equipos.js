/* ═══ Planta · equipos ═══ hoja de vida, fallas, plan de mantenimiento y ronda del supervisor.
   Sigue el mismo orden de la hoja de vida que ya tienen los camiones: ficha, documentos, plan, servicios, fallas e inspecciones. */
(function () {
  var S = PN.S, F = PN.F, ic = MK.ic, esc = MK.esc, num = PN.num, kg = PN.kg, h12 = PN.h12, SUP = 'Supervisor Demo';
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var dias = function (n) { var d = new Date(PLD.HOY + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getDate() + ' ' + MES[d.getMonth()] + ' ' + d.getFullYear(); };
  var E_ = PN.eq = function (id) { return S.equipos.filter(function (e) { return e.id === id; })[0]; };
  var abiertas = PN.abiertas = function (id) { return S.fallas.filter(function (x) { return !x.cierre && (!id || x.eq === id); }); };
  var corta = function (f) { var d = f.split('-'); return f === PLD.HOY ? 'Hoy' : +d[2] + ' ' + MES[d[1] - 1]; };
  var bs = function (v) { return 'B/. ' + num(v, 2); }, pl = function (n, a, b) { return num(n) + ' ' + (n === 1 ? a : b); };
  var ORDEN = PN.ordenRonda = ['tri', 'aut', 'com', 'bas', 'cal', 'ele', 'mon', 'hid'];

  /* ── cómo está cada equipo: sale de sus fallas y de su plan, nadie lo escribe a mano ── */
  PN.estadoE = function () {
    S.equipos.forEach(function (e) {
      var f = abiertas(e.id), v = e.plan.filter(function (p) { return p[3] === 'bad'; }), w = e.plan.filter(function (p) { return p[3] === 'warn'; });
      var r = f.some(function (x) { return x.uso === 'no'; }) ? ['bad', 'Fuera de servicio'] : e.id === 'aut' && S.hermetica === 'no' ? ['bad', 'No pasó la prueba'] : e.id === 'aut' && S.hermetica === 'pedida' ? ['bad', 'Espera la reparación'] : e.id === 'aut' && S.hermetica === false ? ['bad', 'Hermeticidad vencida'] : v.length ? ['bad', 'Mantenimiento vencido'] : f.length ? ['warn', 'Con una falla'] : e.id === 'ele' && S.tanque ? ['warn', 'Poco diésel'] : w.length && e.id !== 'ele' ? ['warn', 'Vence pronto'] : ['ok', 'Al día'];
      e.st = r[0]; e.t = r[1];
    });
  };
  var cuenta0 = PN.cuenta; PN.cuenta = function () { PN.estadoE(); cuenta0(); };

  /* ── la agenda: todo el plan de la planta, de lo más urgente a lo que falta ── */
  PN.agenda = function () { var L = []; S.equipos.forEach(function (e) { e.plan.forEach(function (p) { if (p[4] < 9999) L.push({ e: e, p: p, d: p[4], g: p[3] === 'bad' || p[4] < 0 ? 0 : p[4] <= 7 ? 1 : p[4] <= 31 ? 2 : 3 }); }); }); return L.sort(function (a, b) { return a.g - b.g || a.d - b.d; }); };

  /* ── tareas nuevas en «Pendientes» ── */
  var tareas0 = PN.tareas; PN.tareas = function () {
    var L = tareas0(), X = [], d = PN.D(), R = S.ron, sem = PN.agenda().filter(function (x) { return x.g === 1 && !(x.e.id === 'ele' && x.p[4] === 0); });
    abiertas().sort(function (a, b) { return (a.uso === 'no' ? 0 : 1) - (b.uso === 'no' ? 0 : 1); }).forEach(function (x) { var e = E_(x.eq), no = x.uso === 'no', es = x.eq === 'tri' && no && d.porTri.length; X.push({ id: 'fx' + x.id, eq: x.eq, sec: 'mto', tono: no ? 'bad' : 'warn', i: 'llaveInglesa', t: e.n + ': ' + x.que.toLowerCase(), s: (no ? 'Fuera de servicio' : 'Se usa con cuidado') + ' desde ' + (x.f === PLD.HOY ? 'hoy a las ' + h12(x.h) : 'el ' + MK.fecha(x.f) + '.') + (es ? ' ' + (d.porTri.length === 1 ? 'El ciclo ' + d.porTri[0].n + ' espera.' : d.porTri.length + ' ciclos esperan.') : ''), f: 'reparar', a: x.id, b: 'Cerrar la falla' }); });
    if (!R.fin) X.push({ id: 'ron', sec: 'mto', tono: 'info', i: 'ruta', t: R.i ? 'Seguir la ronda' : 'Hacer la ronda de inicio de turno', s: R.i ? 'Vas por el equipo ' + (R.i + 1) + ' de ' + ORDEN.length + '.' : pl(ORDEN.length, 'equipo', 'equipos') + ', uno por uno. La planta te lleva.', ron: 1, b: R.i ? 'Seguir' : 'Empezar la ronda' });
    if (sem.length) L.push({ id: 'mtos', sec: 'mto', tono: 'nd', i: 'calendario', t: pl(sem.length, 'mantenimiento vence', 'mantenimientos vencen') + ' esta semana', s: sem.map(function (x) { return x.e.n; }).join(' y ') + '.', ir: 'mto', b: 'Ver la agenda', cta: false });
    return X.concat(L);
  };
  var hacer0 = PN.hacer; PN.hacer = function (id) { if (id === 'ron') { PN.ronda(); return; } hacer0(id); };

  /* ── registros ── */
  var sig = function (p) { /* el reloj de la tarea vuelve a empezar */
    var m = /Cada (\d+ )?(día|semana|mes|año|ciclos|horas)/.exec(p[1]) || [], n = +(m[1] || 1), u = m[2]; p[3] = 'ok'; p[5] = 0;
    if (u === 'ciclos' || u === 'horas') { p[2] = 'Faltan ' + n + ' ' + u; p[4] = 120; return; } p[4] = n * ({ día: 1, semana: 7, mes: 30, año: 365 }[u] || 30); p[2] = 'Vence el ' + dias(p[4]);
  };
  var quien = function () { return { k: 'quien', c: 'Quién lo hizo', t: '¿Quién lo hizo?', tipo: 'op', ops: [['Personal de planta', 'Personal de planta', '', 'persona'], ['Empresa de servicio', 'Empresa de servicio', '', 'maletin']] }; };
  var costo = { k: 'c', c: 'Costo', t: '¿Cuánto costó?', tipo: 'num', u: 'B/.', dec: 1, ay: 'Si lo hizo el personal y no se compró nada, déjalo vacío.', opc: true, pre: true }, foto = function (t) { return { k: 'fo', c: 'Foto o comprobante', t: t || 'Toma una foto del trabajo o del comprobante', tipo: 'foto', opc: true, pre: true, ej: 'tab' }; }, nota = { k: 'o', c: 'Observación', t: '¿Algo que anotar?', tipo: 'txt', opc: true, pre: true, ej: 'Sin novedad', def: function () { return ''; } };
  var anota = function (e, t, w, q, c, h) { e.hist.unshift({ f: PLD.HOY, t: t, w: w, e: q, c: +c || 0, h: h || 0, n: 1 }); };

  F.servicio = function (a) {
    var x = String(a).split('|'), e = E_(x[0]), ta = x[1], her = e.id === 'aut' && S.hermetica !== true && (!ta || /hermeticidad/.test(ta));
    return { t: her ? 'Prueba de hermeticidad' : e.n + (ta ? ': ' + ta.toLowerCase() : ': servicio'), n: 'Registrar un servicio', i: 'llaveInglesa', ok: her ? 'Guardar la prueba' : 'Guardar el servicio', campos: (her ? [{ k: 'r', c: 'Resultado', t: '¿Pasó la prueba?', tipo: 'op', ops: [['ok', 'Pasó', 'El autoclave queda al día', 'check', 'ok'], ['no', 'No pasó', 'No se puede cargar hasta repararlo', 'alerta', 'bad']] }] : ta ? [] : [{ k: 'ta', c: 'Servicio', t: '¿Qué se hizo?', tipo: 'op', ops: e.plan.map(function (p) { return [p[0], p[0], p[2], 'llaveInglesa']; }).concat([['Reparación', 'Reparación', 'Fuera del plan', 'ajustes'], ['Inspección', 'Inspección', 'Fuera del plan', 'ojo']]) }]).concat([quien(), costo, foto(), nota, PN.horaC('¿A qué hora fue?')]),
      guarda: function (o) {
        var w = her ? 'Prueba de hermeticidad' : ta || o.ta, p = e.plan.filter(function (q) { return q[0] === w; })[0], mal = her && o.r === 'no';
        if (her) S.hermetica = mal ? 'no' : true; if (p) { if (mal) { p[2] = 'No pasó hoy'; p[3] = 'bad'; } else sig(p); }
        anota(e, her ? 'Prueba' : /alibra/.test(w) ? 'Calibración' : w === 'Reparación' ? 'Correctivo' : /nspecci|evisi/.test(w) ? 'Inspección' : 'Preventivo', w + (mal ? ': no pasó' : '') + (o.o ? '. ' + o.o : ''), o.quien, o.c); PN.hecho(e.n + ': ' + w.toLowerCase(), 'llaveInglesa', o.h);
        return mal ? 'Autoclave detenido hasta repararlo' : p ? 'Anotado. ' + p[2].replace('Vence', 'La próxima vence') : 'Anotado en la hoja de vida';
      } };
  };
  F.falla = function (a) {
    var id = a, Q = [['No arranca', 'pausa'], ['Hace ruido o vibra', 'alerta'], ['Tiene una fuga', 'gota'], ['Marca un error', 'termometro'], ['Está dañado o suelto', 'llaveInglesa'], ['Otra cosa', 'nota']];
    return { t: id ? 'Falla: ' + E_(id).n : 'Reportar una falla', n: 'Reportar una falla', i: 'alerta', ok: 'Reportar la falla', campos: (id ? [] : [{ k: 'eq', c: 'Equipo', t: '¿Qué equipo falla?', tipo: 'op', chico: 1, ops: S.equipos.map(function (e) { return [e.id, e.n, e.t, e.i]; }) }]).concat([
      { k: 'que', c: 'Qué pasa', t: '¿Qué le pasa?', tipo: 'op', chico: 1, ops: Q.map(function (q) { return [q[0], q[0], '', q[1]]; }) },
      { k: 'uso', c: 'Se puede usar', t: '¿Se puede usar así?', tipo: 'op', ops: [['cu', 'Sí, con cuidado', 'Queda pendiente repararlo', 'ojo', 'warn'], ['no', 'No, hay que pararlo', 'Queda fuera de servicio', 'alerta', 'bad']] },
      { k: 'fo', c: 'Foto', t: 'Toma una foto de la falla', tipo: 'foto', opc: true, pre: true, ej: 'tab' }, { k: 'o', c: 'Detalle', t: '¿Qué viste?', tipo: 'txt', opc: true, pre: true, ej: 'Dónde y desde cuándo', def: function () { return ''; } }, PN.horaC('¿A qué hora empezó?')]),
      guarda: function (o) { var q = id || o.eq, e = E_(q), n = 'FAL-2026-0' + S.sigFal++; S.fallas.unshift({ id: n, eq: q, f: PLD.HOY, h: o.h, que: o.que, uso: o.uso, o: o.o, por: SUP, cierre: null }); PN.hecho(e.n + ': ' + o.que.toLowerCase(), 'alerta', o.h); return o.uso === 'no' ? e.n + ' fuera de servicio' : 'Falla ' + n + ' reportada'; } };
  };
  F.reparar = function (id) {
    var x = S.fallas.filter(function (f) { return f.id === id; })[0], e = E_(x.eq);
    return { t: e.n + ': ' + x.que.toLowerCase(), n: 'Cerrar una falla', i: 'llaveInglesa', ok: 'Cerrar la falla', campos: [
      { k: 'w', c: 'Reparación', t: '¿Qué se hizo?', tipo: 'op', ops: [['Se ajustó o se limpió', 'Se ajustó o se limpió', '', 'ajustes'], ['Se cambió una pieza', 'Se cambió una pieza', '', 'caja'], ['Se reparó la pieza', 'Se reparó la pieza', '', 'llaveInglesa']] },
      { k: 'pz', c: 'Pieza', t: '¿Qué pieza se cambió?', tipo: 'op', chico: 1, si: function (d) { return d.w === 'Se cambió una pieza'; }, ops: e.rep.map(function (r) { return [r[0], r[0], r[1] ? (r[1] === 1 ? 'Hay 1' : 'Hay ' + r[1]) : 'No había en planta', 'caja']; }).concat([['Otra pieza', 'Otra pieza', '', 'mas']]) },
      quien(), { k: 'ok', c: 'Prueba', t: '¿Quedó funcionando?', tipo: 'op', ops: [['si', 'Sí, ya se probó', 'El equipo vuelve a servicio', 'check', 'ok'], ['no', 'No todavía', 'La falla sigue abierta', 'alerta', 'bad']] }, costo, foto(), nota, PN.horaC('¿A qué hora quedó?')],
      guarda: function (o) {
        var h = x.f === PLD.HOY ? Math.max(0, o.h - x.h) / 60 : 24, w = o.w + (o.pz ? ': ' + o.pz.toLowerCase() : ''), r = e.rep.filter(function (q) { return q[0] === o.pz; })[0]; if (r && r[1]) r[1]--;
        anota(e, 'Correctivo', x.que + '. ' + w + (o.o ? '. ' + o.o : ''), o.quien, o.c, x.uso === 'no' && o.ok === 'si' ? Math.round(h * 10) / 10 : 0);
        if (o.ok !== 'si') { PN.hecho(e.n + ': reparación sin terminar', 'llaveInglesa', o.h); return 'Anotado. La falla sigue abierta'; }
        x.cierre = PLD.HOY; x.sol = w; PN.hecho(e.n + ' vuelve a servicio', 'check', o.h); return e.n + (abiertas(e.id).length ? ': falla cerrada, queda otra abierta' : ' vuelve a servicio');
      } };
  };
  /* corregir y anular un ciclo: no se borra nada, queda quién, cuándo y por qué */
  var DATO = [['kgE', 'Kilos de entrada', 'kg', 1], ['kgA', 'Kilos al salir del autoclave', 'kg', 1], ['kgS', 'Kilos después de triturar', 'kg', 1], ['bol', 'Bolsas', 'bolsas'], ['tem', 'Temperatura', '°C'], ['min', 'Minutos', 'min'], ['pre', 'Presión', 'mbar']];
  var MOT = function (L) { return { k: 'm', c: 'Motivo', t: '¿Por qué?', tipo: 'op', ops: L.map(function (x) { return [x, x, '', 'documento']; }) }; };
  F.corregir = function (n) {
    var c = PN.ciclo(n), L = DATO.filter(function (d) { return c.st === 'proceso' ? /kgE|bol/.test(d[0]) : true; }), D = function (o) { return DATO.filter(function (d) { return d[0] === o.q; })[0] || []; };
    return { t: 'Corregir el ciclo ' + n, n: 'Corregir un ciclo', i: 'lapiz', ok: 'Guardar la corrección', av: c.sal ? 'Este ciclo ya salió en ' + c.sal + '. El manifiesto no cambia solo.' : '', campos: [
      { k: 'q', c: 'Dato', t: '¿Qué dato está mal?', tipo: 'op', chico: 1, ops: L.map(function (d) { return [d[0], d[1], c[d[0]] == null ? 'Falta' : num(c[d[0]], c[d[0]] % 1 ? 1 : 0) + ' ' + d[2], 'lapiz']; }) },
      { k: 'v', c: 'Valor correcto', t: '¿Cuál es el valor correcto?', tipo: 'num', dec: 1, u: function (o) { return D(o)[2] || ''; }, ay: function (o) { return c[o.q] == null ? 'No estaba anotado.' : 'Dice ' + num(c[o.q], c[o.q] % 1 ? 1 : 0) + ' ' + D(o)[2] + '.'; } }, MOT(['Se anotó mal', 'Faltó anotarlo', 'La báscula o el medidor fallaba'])],
      guarda: function (o) { var d = D(o), a = c[o.q]; (c.cor = c.cor || []).push({ c: d[1], a: a == null ? 'sin dato' : num(a, a % 1 ? 1 : 0), d: num(+o.v, o.v % 1 ? 1 : 0) + ' ' + d[2], m: o.m, q: SUP, h: S.now }); c[o.q] = +o.v; PN.hecho('Ciclo ' + n + ' corregido', 'lapiz'); return 'Ciclo ' + n + ' corregido. Queda el dato anterior'; } };
  };
  F.anular = function (n) { var c = PN.ciclo(n); return { t: 'Anular el ciclo ' + n, n: 'Anular un ciclo', i: 'x', ok: 'Anular el ciclo', no: c.sal ? 'Ya salió al relleno. No se puede anular.' : '', av: 'No se borra: queda con el motivo, quién y cuándo. ' + (c.kgE ? kg(c.kgE) + ' vuelven a la zona sucia.' : ''), campos: [MOT(['Se registró dos veces', 'El ciclo no se hizo', 'Se registró en otro número'])],
    guarda: function (o) { c.st = 'anulado'; c.motivo = o.m; if (c.vial) { c.vial = false; S.vialMes = ''; } PN.hecho('Ciclo ' + n + ' anulado', 'x'); return 'Ciclo ' + n + ' anulado'; } }; };

  /* ── la ronda: la planta lleva al supervisor de equipo en equipo ── */
  PN.ronda = function () {
    var R = S.ron, i = R.i, id = ORDEN[i], cab = function (t, s) { return '<header class="pl-ch"><button type="button" class="pl-ib" onclick="' + (i && !R.fin ? 'PN.rondaA()' : 'PN.cerrar()') + '" aria-label="' + (i && !R.fin ? 'Equipo anterior' : 'Cerrar') + '">' + ic(i && !R.fin ? 'atras' : 'x', 22) + '</button><div><b>' + t + '</b><small>' + s + '</small></div>' + (i && !R.fin ? '<button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button>' : '') + '</header><div class="pl-seg">' + ORDEN.map(function (x, k) { return '<i class="' + (R.res[x] ? 'ya' : k === i ? 'aq' : '') + '"></i>'; }).join('') + '</div>'; };
    if (!id) { PN.rondaF(); return; } var e = E_(id), f = abiertas(id), sg = ORDEN[i + 1];
    PN.panel('cap ron', cab('Ronda de inicio de turno', 'Equipo ' + (i + 1) + ' de ' + ORDEN.length) + '<div class="pl-cu va"><h2>' + e.n + '</h2>' + (f.length ? '<p class="pl-banda ' + (f[0].uso === 'no' ? 'bad' : 'warn') + '">' + ic('alerta', 18) + 'Ya tiene una falla abierta: ' + esc(f[0].que.toLowerCase()) + '.</p>' : '') + '<p class="pv-rq">Mira esto antes de seguir</p><ul class="pv-ro">' + e.ro.map(function (x) { return '<li>' + ic('ojo', 20) + esc(x) + '</li>'; }).join('') + '</ul><p class="pv-rs">' + (sg ? 'Después sigue: ' + E_(sg).n.toLowerCase() : 'Es el último equipo') + '</p></div><footer class="pl-pf pv-rf"><button type="button" class="pl-b" onclick="PN.rondaN()">' + ic('alerta', 20) + 'Hay novedad</button><button type="button" class="pl-b pri" id="pl-sig" onclick="PN.rondaS(\'ok\')">' + ic('check', 20) + 'Todo bien</button></footer>');
    if (PN.alRonda) PN.alRonda(id, sg);
  };
  PN.rondaA = function () { S.ron.i = Math.max(0, S.ron.i - 1); PN.ronda(); };
  PN.rondaS = function (r) { var R = S.ron; if (!R.i && !R.foto) R.foto = JSON.stringify(S); R.res[ORDEN[R.i]] = r; R.i++; PN.ronda(); };
  PN.rondaN = function () { PN._ron = ORDEN[S.ron.i]; PN.abrir('falla', PN._ron); };
  PN.rondaF = function () { var R = S.ron, n = ORDEN.filter(function (x) { return R.res[x] === 'nov'; }).length, fo = R.foto; delete R.foto; R.fin = S.now; S.rondas.unshift({ f: PLD.HOY, h: S.now, nov: n }); PN.hecho('Ronda de inicio de turno' + (n ? ', ' + pl(n, 'novedad', 'novedades') : ', sin novedad'), 'ruta'); PN.cerrar(true); PN.antes = fo || null; PN.antesEst = PN.est; PN.cuenta(); MK.repintar(); PN.luego('Ronda terminada. ' + (n ? pl(n, 'novedad reportada', 'novedades reportadas') : 'Todo bien')); };

  /* ── lo que se ve: la lista de equipos y la hoja de vida ── */
  var fila = function (i, tono, a, s, on, der) { return '<' + (on ? 'button type="button" onclick="' + on + '"' : 'div') + ' class="pv-f"><span class="pl-ci ' + tono + '">' + ic(i, 17) + '</span><span><b>' + a + '</b><small>' + s + '</small></span>' + (der || (on ? ic('flecha', 16) : '')) + '</' + (on ? 'button' : 'div') + '>'; };
  var b = function (t, on, pri) { return '<button type="button" class="pv-b' + (pri ? ' pri' : '') + '" onclick="' + on + '">' + t + '</button>'; };
  var anio = function (e) { var H = e.hist.filter(function (s) { return s.f.slice(0, 4) === PLD.A; }); return { n: H.length, c: H.reduce(function (a, s) { return a + s.c; }, 0), h: H.reduce(function (a, s) { return a + s.h; }, 0), f: H.filter(function (s) { return s.t === 'Correctivo'; }).length }; };
  var uso = function (e) { if (e.id === 'aut') return num(PN.D().sig - 1); if (e.id === 'ele') return num(S.horoEle, S.horoEle % 1 ? 1 : 0) + ' h'; if (e.id === 'tri') { var m = PN.delMes().reduce(function (a, c) { return a + (c.tri ? c.triMin || 0 : 0); }, 0); return num(m / 60, 1) + ' h'; } return ''; };
  var tono = function (p) { return p[3] === 'ok' ? p[4] <= 7 ? 'warn' : '' : p[3]; };
  PN.equiposH = function () {
    var A = PN.agenda(), T = ['Vencido', 'Esta semana', 'Este mes', 'Después'], f = abiertas(), u = S.rondas[0], h = '<div class="pv-eq">' + S.equipos.map(function (x) { return '<button type="button" class="' + x.st + '" onclick="PN.eqD(\'' + x.id + '\')"><b>' + x.n + '</b><small>' + x.t + '</small></button>'; }).join('') + '</div><button type="button" class="pv-b pv-lc" onclick="PN.escanea()">' + ic('buscar', 18) + 'Leer el código de un equipo</button>';
    if (f.length) h += '<h3>Fallas abiertas</h3>' + f.map(function (x) { return fila('alerta', x.uso === 'no' ? 'bad' : 'warn', E_(x.eq).n + ': ' + esc(x.que.toLowerCase()), x.id + ', ' + (x.uso === 'no' ? 'fuera de servicio' : 'se usa con cuidado'), "PN.eqD('" + x.eq + "')"); }).join('');
    T.forEach(function (t, g) { var L = A.filter(function (x) { return x.g === g; }); if (L.length) h += '<h3>' + t + '</h3>' + L.map(function (x) { return fila(g ? 'calendario' : 'alerta', g === 0 ? 'bad' : g === 1 ? 'warn' : '', esc(x.p[0]), x.e.n + '. ' + x.p[2], "PN.eqD('" + x.e.id + "','plan')"); }).join(''); });
    return ['Equipos', h + '<h3>Última ronda</h3><p>' + (u ? PN.fe(u.f) + ' a las ' + h12(u.h) + ', ' + (u.nov ? pl(u.nov, 'novedad', 'novedades') : 'sin novedad') : 'Todavía no se ha hecho ninguna') + '.</p>', b('Reportar una falla', "PN.abrir('falla','')") + (S.ron.fin ? b('Registrar un servicio', 'PN.equipo()', 1) : b(S.ron.i ? 'Seguir la ronda' : 'Empezar la ronda', 'PN.ronda()', 1))];
  };
  PN.hojaH = function (id, tab) {
    var e = E_(id), f = abiertas(id), a = anio(e), us = uso(e), u = e.hist[0], faltan = e.fi.filter(function (x) { return !x[1]; }).length, h, px = e.plan.slice().sort(function (x, y) { return x[4] - y[4]; })[0];
    h = '<button type="button" class="pv-vo" onclick="PN.eqD(\'\')">' + ic('atras', 16) + 'Todos los equipos</button>' + f.map(function (x) { return '<div class="pv-fa ' + (x.uso === 'no' ? 'bad' : 'warn') + '">' + ic('alerta', 20) + '<span><b>' + esc(x.que) + '</b><small>' + x.id + ', reportada ' + (x.f === PLD.HOY ? 'hoy a las ' + h12(x.h) : 'el ' + MK.fecha(x.f)) + '</small>' + (x.o ? '<small>' + esc(x.o) + '</small>' : '') + '</span>' + b('Cerrar la falla', "PN.abrir('reparar','" + x.id + "')") + '</div>'; }).join('');
    var L = [['ficha', 'Ficha'], ['plan', 'Plan'], ['hist', 'Historial'], ['doc', 'Documentos']], k = L.findIndex(function (x) { return x[0] === tab; });
    h += '<div class="pv-se" style="--k:4;--i:' + k + '">' + L.map(function (x) { return '<button type="button" aria-pressed="' + (x[0] === tab) + '" onclick="PN.eqD(\'' + id + '\',\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'ficha') h += '<dl class="pv-d3">' + [[us ? e.uso[0].replace(' en el mes', '').replace('Ciclos en el contador', 'Contador').replace('Horas de triturado', 'Uso del mes') : 'Estado', us || e.t], ['Último servicio', corta(u.f)], ['Lo próximo', px[3] === 'bad' ? 'Vencido' : px[4] === 0 ? 'Hoy' : 'En ' + pl(px[4], 'día', 'días')]].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl><h3>En ' + PLD.A + '</h3><dl class="pv-d3">' + [['Reparaciones', num(a.f)], ['Horas parado', num(a.h, a.h % 1 ? 1 : 0)], ['Gasto', bs(a.c)]].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl><h3>Datos del equipo' + (faltan ? '<em>Faltan ' + faltan + ' por completar</em>' : '') + '</h3><dl class="pv-hv">' + e.fi.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd' + (x[1] ? '' : ' class="fal"') + '>' + esc(x[1] || 'Por completar') + '</dd></div>'; }).join('') + '</dl>';
    if (tab === 'plan') h += '<p>Al registrar una tarea, su plazo vuelve a empezar solo.</p><div class="pv-pl">' + e.plan.map(function (p) { var her = id === 'aut' && /hermeticidad/.test(p[0]); return '<div class="' + tono(p) + '"><span><b>' + esc(p[0]) + '</b><small>' + p[1] + '</small></span><em>' + p[2] + '</em><u><i style="width:' + Math.min(100, p[5]) + '%"></i></u>' + b(her ? 'Registrar la prueba' : 'Ya se hizo', id === 'ele' && /Nivel/.test(p[0]) ? "PN.abrir('lectura')" : "PN.abrir('servicio','" + id + '|' + esc(p[0]) + "')") + '</div>'; }).join('') + '</div>';
    if (tab === 'hist') h += '<p>' + pl(a.n, 'servicio', 'servicios') + ' en ' + PLD.A + ', ' + bs(a.c) + ' en total.</p><ol class="pv-tt">' + e.hist.map(function (s) { return '<li class="' + (s.t === 'Correctivo' ? 'co' : '') + '"><time>' + corta(s.f) + '</time><div><b>' + esc(s.w) + '</b><small>' + s.t + '. ' + esc(s.e || 'Personal de planta') + (s.h ? '. Parado ' + num(s.h, s.h % 1 ? 1 : 0) + ' h' : '') + '</small></div><em>' + (s.c ? bs(s.c) : '') + '</em></li>'; }).join('') + '</ol>';
    if (tab === 'doc') { var q = PLD.QR[id]; h += '<h3>Documentos</h3>' + e.doc.map(function (d) { return fila('documento', d[1] ? '' : 'warn', d[0], d[1] ? d[2] || 'Cargado' : 'Falta cargarlo', ""); }).join('') + (e.rep.length ? '<h3>Repuestos que conviene tener</h3>' + e.rep.map(function (r) { var bj = r[1] < r[2]; return fila('caja', bj ? 'warn' : '', r[0], r[3] ? 'No hay. Pedido en ' + r[3] : r[1] ? 'Hay ' + r[1] + ' en planta' : r[2] ? 'No hay en planta' : 'Se pide cuando haga falta', r[3] ? '' : "PN.abrir('pedido','" + r[0] + ', ' + e.n.toLowerCase() + "')"); }).join('') : '') + '<h3>Etiqueta para pegar en el equipo</h3><div class="pv-qr"><svg viewBox="-2 -2 ' + (q[0] + 4) + ' ' + (q[0] + 4) + '" role="img" aria-label="Código de ' + e.n + '"><path d="' + q[1] + '"/></svg><div><b>' + e.n + '</b><span>' + e.cod + '</span><small>Al leerlo con el celular se abre esta hoja de vida.</small></div></div>' + b('Ver la hoja de vida para imprimir', "PN.hoja('" + id + "')"); }
    return [e.n, h, b('Reportar una falla', "PN.abrir('falla','" + id + "')") + b(id === 'aut' && S.hermetica !== true ? 'Registrar la prueba' : 'Registrar un servicio', "PN.abrir('servicio','" + id + "')", 1), 'Hoja de vida, ' + e.cod];
  };
  /* leer el código pegado en el equipo; en la maqueta se elige cuál se leyó */
  PN.escanea = function () { PN.panel('menu', '<header class="pl-ch"><div><b>Leer un código</b><small>Apunta la cámara del teléfono a la etiqueta del equipo, o elígelo aquí</small></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu"><div class="pl-ml">' + S.equipos.map(function (e) { return '<button type="button" onclick="PN.eqD(\'' + e.id + '\',\'ficha\')">' + ic(e.i, 22) + '<span><b>' + e.n + '</b><small>' + e.cod + '</small></span>' + ic('flecha', 18) + '</button>'; }).join('') + '</div></div>'); };
  /* la hoja en papel, con el mismo formato de la de los camiones */
  PN.hoja = function (id) {
    var e = E_(id), a = anio(e), T = function (c, L, v) { return L.length ? '<table><tr>' + c.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' + L.map(function (f) { return '<tr>' + f.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' : '<p>' + v + '</p>'; }, P = []; for (var i = 0; i < e.fi.length; i += 2) P.push(e.fi.slice(i, i + 2));
    var F_ = S.fallas.filter(function (x) { return x.eq === id; });
    PN.panel('pv-lib pv-car', '<header class="pl-ch"><div><b>Hoja de vida, ' + e.n.toLowerCase() + '</b><small>Se arma sola con lo que está registrado</small></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu"><article class="pv-ca2"><header><img src="logo-ecovsa.png" alt=""><div><b>ECOVSA</b><small>Proceso: mantenimiento de equipos de planta</small></div><p><b>HOJA DE VIDA DEL EQUIPO</b><span>Código del formato por asignar en Calidad</span><span>Emitida el ' + dias(0) + '</span></p></header><h4>Datos del equipo</h4><table class="da">' + '<tr><th>Equipo</th><td>' + e.n + '</td><th>Código</th><td>' + e.cod + '</td></tr>' + P.map(function (x) { return '<tr>' + x.map(function (y) { return '<th>' + y[0] + '</th><td>' + esc(y[1] || '') + '</td>'; }).join('') + (x.length < 2 ? '<th></th><td></td>' : '') + '</tr>'; }).join('') + '</table><h4>Documentos</h4>' + T(['Documento', 'Estado'], (e.doc.length ? e.doc : [['Manuales y papeles del equipo', 1, 'Se guardan en Activos']]).map(function (d) { return [d[0], d[1] ? d[2] || 'Cargado' : 'Falta']; }), '') + '<h4>Plan de mantenimiento</h4>' + T(['Tarea', 'Frecuencia', 'Estado'], e.plan.map(function (p) { return [p[0], p[1], p[2]]; }), '') + '<h4>Historial de servicios</h4>' + T(['Fecha', 'Tipo', 'Trabajo', 'Quién', 'Parado', 'Costo'], e.hist.map(function (s) { return [MK.fecha(s.f), s.t, s.w, s.e || 'Personal de planta', s.h ? num(s.h, s.h % 1 ? 1 : 0) + ' h' : '', s.c ? bs(s.c) : '']; }), 'Sin servicios anotados.') + '<p class="to">Total de ' + PLD.A + ': ' + bs(a.c) + '</p><h4>Fallas reportadas</h4>' + T(['Número', 'Fecha', 'Falla', 'Cierre'], F_.map(function (x) { return [x.id, MK.fecha(x.f), x.que, x.cierre ? MK.fecha(x.cierre) + ', ' + x.sol.toLowerCase() : 'Abierta']; }), 'Sin fallas abiertas en este sistema.') + '<footer><span>Supervisor de planta</span><span>Gerencia de operaciones</span></footer></article></div><footer class="pl-pf"><button type="button" class="pl-b pri" onclick="PN.papelH()">' + ic('imprimir', 20) + 'Imprimir o guardar en PDF</button></footer>');
  };
  PN.estadoE();
})();
