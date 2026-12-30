/* ═══ Planta · operación ═══ prefijo po-. El inicio del supervisor: un ciclo al frente con su siguiente paso,
   y abajo en qué etapa va cada uno. El 3D acompaña: muestra dónde está el ciclo elegido. */
(function () {
  var S = PN.S, ic = MK.ic, esc = MK.esc, num = PN.num, kg = PN.kg, h12 = PN.h12, dur = PN.dur, foco = null;
  var b = function (t, on, cl, i) { return '<button type="button" class="pv-b ' + (cl || '') + '" onclick="' + on + '">' + (i ? ic(i, 18) : '') + t + '</button>'; };
  var plural = function (n, a, z) { return num(n) + ' ' + (n === 1 ? a : z); };
  var vivos = function () { return S.ciclos.filter(function (c) { return !/salio|anterior|anulado|retratar/.test(c.st); }); };

  /* un ciclo en revisión también tiene salida */
  PN.F.revisar = function (n) { var c = PN.ciclo(n); return { t: 'Revisión del ciclo ' + n, n: 'Anotar una revisión', i: 'ojo', ok: 'Guardar la revisión', campos: [{ k: 'r', c: 'Resultado', t: '¿Qué decidió ' + (c.rev || 'quien revisó') + '?', tipo: 'op', ops: [['ok', 'La cinta sí cambió', 'El ciclo se libera', 'check', 'ok'], ['no', 'La cinta no cambió', 'El ciclo sigue retenido', 'alerta', 'bad']] }, PN.horaC('¿A qué hora se revisó?')],
    guarda: function (o) { if (o.r === 'ok') { c.st = 'listo'; c.cinta = 'si'; c.motivo = ''; } else c.st = 'retenido'; PN.hecho('Ciclo ' + n + (o.r === 'ok' ? ' liberado' : ' sigue retenido'), 'ojo', o.h); return 'Ciclo ' + n + (o.r === 'ok' ? ' liberado' : ' sigue retenido'); } }; };

  /* ── las seis etapas de un ciclo: [nombre, dato, detalle, estado] ── */
  var dia = function (f) { return !f ? '' : f === PLD.HOY ? 'Hoy' : MK.fecha(f); };
  function etapas(c) {
    var pr = c.st === 'proceso', fin = c.hi + c.dur, r = fin - S.now, lib = c.st === 'salio' || c.st === 'listo' && c.tri && c.kgS != null;
    var L = [['Cargar', c.esp ? 'Sin peso' : kg(c.kgE), dia(c.f), 1], ['Esterilizar', pr ? r > 0 ? 'Faltan ' + dur(r) : 'Cumplió' : c.tem ? c.tem + ' °C, ' + c.min + ' min' : 'Terminó', pr ? '' : dia(c.f), !pr], ['Triturar', c.tri ? 'Irreconocible' : 'Falta', c.tri ? dia(c.ft) : '', c.tri], ['Pesar', c.kgS != null ? kg(c.kgS) : 'Falta', c.kgS != null ? dia(c.fp) : '', c.kgS != null], ['Liberar', lib ? 'Liberado' : c.st === 'retenido' ? 'Retenido' : c.st === 'revision' ? 'En revisión' : c.st === 'vial' ? 'Espera el vial' : 'Falta', '', lib], ['Despachar', c.sal ? 'Salió' : 'Falta', c.sal || '', !!c.sal]];
    var aq = c.st === 'retenido' || c.st === 'revision' || c.st === 'vial' ? (c.tri && c.kgS != null ? 4 : L.findIndex(function (x) { return !x[3]; })) : L.findIndex(function (x) { return !x[3]; });
    return L.map(function (x, i) { return { n: x[0], v: i > aq && !x[3] && aq >= 0 ? '' : x[1], s: x[2], e: x[3] ? 'ya' : i === aq ? c.st === 'retenido' && i === 4 ? 'aq mal' : 'aq' : '' }; });
  }
  /* ── qué sigue: siempre una sola acción principal ── */
  function sigue(c) {
    var fin = c.hi + c.dur, r = fin - S.now, n = c.n, fa = PN.abiertas('tri').filter(function (x) { return x.uso === 'no'; })[0];
    if (c.st === 'proceso') return r > 0 ? { t: dur(r), g: 1, s: 'para terminar, a las ' + h12(fin), p: (S.now - c.hi) / c.dur * 100, x: ['Cerrar antes', 'terminar'], v: 'auto' } : { t: 'Listo para cerrar', s: 'Cumplió a las ' + h12(fin) + ' Abre la puerta solo con la presión en cero.', b: ['Cerrar el ciclo', 'terminar', 'check'], v: 'auto' };
    if (!c.tri) return fa ? { t: 'La trituradora está fuera de servicio', s: fa.que + '. El ciclo espera sin poder salir.', m: 1, f: ['Cerrar la falla', "PN.abrir('reparar','" + fa.id + "')", 'llaveInglesa'], v: 'tri' } : PN.on('tri') && c === PN.D().porTri[0] ? { t: dur(S.now - S.on.tri), g: 1, s: 'triturando, desde las ' + h12(S.on.tri), p: Math.min(100, (S.now - S.on.tri) / 42 * 100), b: ['Terminé de triturar', 'triturar', 'check'], v: 'tri' } : { t: 'Espera la trituradora', s: 'Tratado ' + (c.f === PLD.HOY ? 'hoy' : 'el ' + MK.fecha(c.f)) + '. Se puede triturar hoy u otro día, solo o con otros ciclos.', f: ['Ir a Trituración', "PN.ir('tri')", 'ajustes'], x: ['Ya se trituró', 'triturar'], v: 'tri' };
    if (c.kgS == null) return { t: 'Espera la báscula', s: 'Entró con ' + kg(c.kgE) + '. La báscula vacía debe marcar cero.', b: ['Anotar el peso', 'pesar', 'balanza'], v: 'sal' };
    if (c.st === 'vial') return { t: 'Espera la lectura del vial', s: 'En incubación desde ' + (c.f === PLD.HOY ? 'hoy' : 'el ' + MK.fecha(c.f)) + '. No sale hasta que sea conforme.', b: ['Anotar la lectura', 'vial', 'matraz'], v: 'cua' };
    if (c.st === 'retenido') return { t: 'Está retenido', s: c.motivo || 'La cinta no cambió de color.', m: 1, b: ['Decidir qué hacer', 'retenido', 'alerta'], v: 'cua' };
    if (c.st === 'revision') return { t: 'Lo revisa ' + c.rev, s: 'Sigue sin poder salir hasta que se resuelva.', b: ['Anotar la revisión', 'revisar', 'ojo'], v: 'cua' };
    if (c.st === 'listo') return { t: 'Puede salir al relleno', s: 'Cinta conforme, triturado y pesado.', f: ['Preparar el despacho', "PN.abrir('despacho')", 'camion'], v: 'cua' };
    return { t: PN.estado(c)[0], s: c.sal ? 'Salió en ' + c.sal + '.' : '', v: 'rel' };
  }
  /* ── lo que hace falta para poder cargar ── */
  function permiso(d) {
    var her = S.hermetica, g = PN.ins('Gas LP'), q = function (id, n) { var f = PN.fuera(id), e = PN.eq(id); return [n, f ? 'Fuera de servicio' : e.t === 'Con una falla' ? 'Con una falla' : 'Lista', f ? 'mal' : e.t === 'Con una falla' ? 'ojo' : 'ok', "PN.eqD('" + id + "')"]; };
    var L = [['Autoclave', PN.fuera('aut') ? 'Fuera de servicio' : her === true ? 'Listo' : her === false ? 'Hermeticidad vencida' : 'No pasó la prueba', PN.fuera('aut') || her !== true && her !== false ? 'mal' : her === true ? 'ok' : 'ojo', "PN.eqD('aut')"], q('cal', 'Caldera'), q('bas', 'Báscula'), ['Gas', num(g.q) + ' % del tanque', g.q < 6 ? 'mal' : g.q < g.min ? 'ojo' : 'ok', "PN.ir('con')"], ['Contenedor', d.zona > 0 ? kg(d.zona) : 'Vacío', d.zona > 0 ? 'ok' : 'mal', "PN.ir('rec')"]];
    return { L: L, no: L.some(function (x) { return x[2] === 'mal'; }) };
  }
  PN.permiso = permiso;
  /* el ciclo que va al frente si nadie eligió otro: primero lo que ya se puede hacer */
  function elige(d) { var V = vivos(), c = foco && V.filter(function (x) { return x.n === foco; })[0]; if (c || foco === 'carga') return c || 'carga'; return d.proc && d.finH <= S.now && d.proc || d.porTri[0] || d.porPesar[0] || d.proc || 'carga'; }
  PN.focoD = function (n) { foco = n; MK.repintar(); var z = document.querySelector('.pv-ho .pv-cu'); if (z) z.scrollTo({ top: 0, behavior: 'smooth' }); };
  PN.focoPon = function (n) { foco = n; };

  function frente(d) {
    var c = elige(d), h; PN.focoVe = 'todo';
    if (c === 'carga') {
      var P = permiso(d), oc = d.proc; PN.focoVe = 'bas';
      h = '<header><h2>Ciclo ' + d.sig + '</h2><span class="po-et">Por cargar</span></header><div class="po-q' + (P.no ? ' mal' : '') + '"><strong>' + (oc ? 'El autoclave está ocupado' : P.no ? 'Todavía no se puede cargar' : 'Listo para cargar') + '</strong><p>' + (oc ? 'El ciclo ' + oc.n + ' termina a las ' + h12(d.finH) : P.no ? 'Resuelve lo que está en rojo.' : 'Hay ' + kg(d.zona) + ' en el contenedor, para ' + plural(d.cargas, 'carga', 'cargas') + '.') + '</p></div><ul class="po-pe">' + P.L.map(function (x) { return '<li class="' + x[2] + '"><button type="button" onclick="' + x[3] + '">' + ic(x[2] === 'ok' ? 'check' : 'alerta', 16) + '<span>' + x[0] + '</span><b>' + x[1] + '</b></button></li>'; }).join('') + '</ul><footer>' + (oc || P.no ? '<button type="button" class="pv-b pri gr" disabled>' + ic('fuego', 18) + 'Cargar el ciclo ' + d.sig + '</button>' : b('Cargar el ciclo ' + d.sig, "PN.abrir('iniciar')", 'pri gr', 'fuego')) + '</footer>';
      return h;
    }
    var g = sigue(c), on = function (f) { return "PN.abrir('" + f + "'," + c.n + ')'; }; PN.focoVe = g.v;
    return '<header><h2>Ciclo ' + c.n + '</h2>' + PN.tagC(c) + '<button type="button" class="po-lk" onclick="PN.lote(' + c.n + ')">Todo lo medido</button></header><ol class="po-ps">' + etapas(c).map(function (x, i) { return '<li class="' + x.e + '"' + (/aq/.test(x.e) ? ' aria-current="step"' : '') + '><i>' + (x.e === 'ya' ? ic('check', 15) : /mal/.test(x.e) ? ic('alerta', 15) : i + 1) + '</i><b>' + x.n + '</b><span>' + x.v + '</span><small>' + x.s + '</small></li>'; }).join('') + '</ol><div class="po-q' + (g.m ? ' mal' : '') + (g.g ? ' gr' : '') + '"><strong>' + esc(g.t) + '</strong><p>' + esc(g.s) + '</p>' + (g.g ? '<u><i style="width:' + Math.min(100, g.p) + '%"></i></u>' : '') + '</div><footer>' + (g.b ? b(g.b[0], on(g.b[1]), 'pri gr', g.b[2]) : g.f ? b(g.f[0], g.f[1], 'pri gr', g.f[2]) : '') + (g.x ? b(g.x[0], on(g.x[1])) : '') + '</footer>';
  }

  /* ── dónde va cada ciclo ── */
  function tablero(d, sel) {
    var V = vivos(), ta = function (c) { var g = sigue(c), e = PN.estado(c), m = c.st === 'proceso' ? g.g ? 'Faltan ' + g.t : g.t : c.st === 'listo' && c.tri && c.kgS != null ? 'Listo' : c.st === 'listo' ? e[0].replace('Falta triturarlo', 'Por triturar').replace('Falta pesarlo', 'Por pesar') : e[0]; return '<button type="button" class="po-ta ' + e[1] + '" aria-pressed="' + (sel === c) + '" onclick="PN.focoD(' + c.n + ')"><b>' + c.n + '</b><em>' + kg(PN.kgDe(c)) + '</em><span>' + m + '</span></button>'; };
    var cua = V.filter(function (c) { return /vial|retenido|revision/.test(c.st) && c.tri && c.kgS != null; }), tp = V.filter(function (c) { return c.st !== 'proceso' && (!c.tri || c.kgS == null); }), sr = S.viajes.filter(function (v) { return !v.rec; }), kl = d.listos.reduce(function (a, c) { return a + c.kgS; }, 0);
    var C = [
      ['Contenedor', kg(d.zona) + ' por tratar', '<button type="button" class="po-ta nd" aria-pressed="' + (sel === 'carga') + '" onclick="PN.focoD(\'carga\')"><b>' + d.sig + '</b><em>' + (d.zona ? plural(d.cargas, 'carga', 'cargas') : 'Vacío') + '</em><span>' + (d.proc ? 'Sigue al ' + d.proc.n : 'Por cargar') + '</span></button>', ''],
      ['Autoclave', d.proc ? kg(d.proc.kgE) : 'Libre', d.proc ? ta(d.proc) : '', d.proc ? '' : 'Sin carga'],
      ['Triturar y pesar', tp.length ? plural(tp.length, 'ciclo', 'ciclos') : '', tp.map(ta).join(''), 'Nada pendiente'],
      ['Cuarentena', cua.length ? kg(cua.reduce(function (a, c) { return a + PN.kgDe(c); }, 0)) : '', cua.map(ta).join(''), 'Nada en espera'],
      ['Listos para salir', d.listos.length ? kg(kl) : '', d.listos.map(ta).join('') + (d.listos.length ? b('Despachar', "PN.abrir('despacho')", 'ch') : ''), 'Ninguno'],
      ['En el relleno', sr.length ? 'Falta el recibo' : '', sr.map(function (v) { return '<button type="button" class="po-ta warn" onclick="PN.abrir(\'recibo\',\'' + v.id + '\')"><b>' + v.id.replace(/^SAL-\d+-/, '') + '</b><em>' + kg(v.kg) + '</em><span>Anotar el recibo</span></button>'; }).join(''), 'Recibos completos']];
    return '<section class="po-tb" aria-label="Dónde va cada ciclo">' + C.map(function (x) { return '<div class="' + (x[2] ? '' : 'va') + '"><header><h3>' + x[0] + '</h3><span>' + x[1] + '</span></header>' + (x[2] || '<p>' + x[3] + '</p>') + '</div>'; }).join('') + '</section>';
  }
  /* ── la planta en miniatura: qué está encendido y dónde va el ciclo que está al frente ── */
  var AN = { aut: 'auto', cal: 'cal', ele: 'ele', tri: 'tri', bas: 'bas', com: 'com', mon: 'mon', hid: 'hid' }, MI = PN.MINI = {"lle":[14.4,69.4],"zona":[19.9,63],"bas":[66.6,33.6],"auto":[47.4,38.8],"tri":[33.5,39.2],"cua":[50.7,56.8],"sal":[67.8,26],"rel":[27.4,54.3],"cal":[68.6,12.8],"gas":[85.7,19.8],"agu":[68.4,4],"ele":[80.2,26.1],"com":[55.4,17.8],"mon":[61.5,43.4],"hid":[73.4,35.1]};
  PN.puntos = function (fijo, extra) {
    var at = PN.enPunto = function (p) { return fijo ? (MI[p] ? ' style="left:' + MI[p][0] + '%;top:' + MI[p][1] + '%"' : ' hidden') : ' data-p="' + p + '"'; };
    return S.equipos.filter(function (e) { return AN[e.id]; }).map(function (e) { var on = PN.on(e.id), mal = PN.fuera(e.id); return '<button type="button" class="po-pt' + (on ? ' on' : mal ? ' mal' : '') + '"' + at(AN[e.id]) + ' onclick="PN.eqD(\'' + e.id + '\')" aria-label="' + e.n + ', ' + (on ? 'en marcha' : mal ? 'fuera de servicio' : 'sin marchar') + '"><i></i><span>' + e.n + '</span></button>'; }).join('') + (extra ? extra(at) : '');
  };
  PN.cicloH = function (d) { var sel = elige(d), fr = frente(d); return '<section class="po-fr so"><div class="po-ct">' + fr + '</div></section>' + tablero(d, sel); };
  /* el reloj avanza sin volver a pintar toda la pantalla */
  PN.operaVivo = function () { var z = document.querySelector('.pv-ho .po-ct'); if (z && !document.getElementById('pl-panel')) z.innerHTML = frente(PN.D()); };
})();
