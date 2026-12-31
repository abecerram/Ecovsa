/* ═══ Dirección y Finanzas, dos módulos en una misma página ═══ api 3.189
   Inicio.html#res es Dirección; Inicio.html#fin es Finanzas. Se cambia de uno a otro sin recargar. */
(function () {
  var ORIG = MK.op, DUE = ORIG.paginas, si = function () { return true; }, fin = function (u) { return !!u._fin; }, fe = function (u) { return !!u._finErp; }, no = function () { return false; };
  var g = function (t, q) { return { g: t, quien: q }; }, n = function (id, nom, i, q) { return { id: id, n: nom, i: i, quien: q }; };
  /* las cuatro listas de antes siguen: se abren desde cada pregunta */
  var LISTAS = DUE.filter(function (p) { return /^(log|mer|pla|cob)$/.test(p.id || ''); }).map(function (p) { return n(p.id, p.n, p.i, no); });
  var DIR = Object.assign({}, ORIG, { modulo: 'Dirección', inicio: 'res', accion: { t: '', quien: no }, pieMenu: '',
    paginas: [n('res', 'Resumen', 'casa')].concat(CLARO.GRUPOS.reduce(function (l, k) { return l.concat([g(k.n.toUpperCase())], CLARO.PREG.filter(function (p) { return p.g === k.id; }).map(function (p) { return n(p.id, p.n, p.i); })); }, []), [g('AYUDA'), n('neg', 'Conocer el negocio', 'libro')], LISTAS),
    buscar: { ph: 'Buscar un indicador', fn: function (q) { var ll = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }; q = ll(q); return DATOS.IND.filter(function (x) { var t = CLARO.I[x.id]; return ll(t.n + ' ' + x.n + ' ' + t.q).indexOf(q) >= 0; }).map(function (x) { return { t: CLARO.I[x.id].n, d: CLARO.P[CLARO.I[x.id].pre].q, i: 'grafico', ir: function () { DT.ficha(x.id); } }; }); } } });
  var FIN = Object.assign({}, ORIG, { modulo: 'Finanzas', inicio: 'fin', pieMenu: '',
    accion: { t: 'Solicitudes', i: 'billete', fn: function () { MK.ir('fsol'); }, quien: fin },
    paginas: [n('fin', 'Inicio', 'casa', fe), g('DÍA A DÍA', fin), n('fnue', 'Nueva solicitud', 'mas', fin), n('fsol', 'Solicitudes de pago', 'billete', fin), n('freq', 'Requisiciones', 'agenda', fin), n('fcxc', 'Por cobrar y por pagar', 'moneda', fe), n('fprv', 'Proveedores', 'carrito', fin), n('fgas', 'Gastos', 'factura', fin), n('fper', 'Personal y planilla', 'personas', fe), n('fcmn', 'Caja menuda', 'recibo', fin),
      g('RESULTADOS', fin), n('fcaj', 'Flujo de caja', 'caja', fe), n('fut', 'Utilidad', 'tendencia', fe), n('fcos', 'Costos y precios', 'balanza', fe), n('fniv', 'Cobro nivelado', 'calendario', fin), n('finf', 'Informes y estados', 'documento', fe),
      g('CIERRE', fe), n('fcie', 'Cierre del mes', 'candado', fe), g('AJUSTES', fin), n('ffij', 'Gastos fijos y anuales', 'agenda', fin), n('fact', 'Activos', 'camion', fe), n('fcat', 'Plan de cuentas', 'libro', fin), n('freg', 'Tasas y reglas', 'ajustes', fe)] });
  var VIEJA = { ftab: 'fin' };
  function esFin(id) { return FIN.paginas.some(function (p) { return p.id === id; }); }
  function esDir(id) { return DIR.paginas.some(function (p) { return p.id === id; }); }
  FIN.pintar = function (id) { ORIG.pintar(id); var m = document.getElementById('main'), h = m && m.querySelector('h1'); if (h) h.textContent = h.textContent.replace(/^(Ajustes de )?Finanzas · /, ''); try { FN.despues(id); } catch (e) { if (window.console) console.error('Finanzas ' + id + ': ' + (e && e.message)); } };
  DIR.pintar = function (id) { ORIG.pintar(id); if (/^(log|mer|pla|cob)$/.test(id)) { var m = document.getElementById('main'), p = { log: 'rec', mer: 'cre', pla: 'plt', cob: 'pag' }[id]; if (m && !m.querySelector('.dx-vu')) m.insertAdjacentHTML('afterbegin', '<div class="dx"><button class="dx-vu" onclick="DT.ir(\'' + p + '\')">' + MK.ic('atras', 14) + MK.esc(CLARO.P[p].q) + '</button></div>'); } };
  FIN.alCargar = DIR.alCargar = function (b) {
    ORIG.alCargar(b); DATOS.listo = false;
    if (MK.op === FIN && !MK.usuario._fin) { viste(DIR); MK.seccion = 'res'; }
    FIN.inicio = MK.usuario._finErp ? 'fin' : 'fsol'; if (MK.op === FIN) MK.seccion = va(MK.seccion);
    cuentaModulo();
  };
  window.cuentaModulo = function () {
    var s = MK.base && MK.base.finanzas && MK.base.finanzas.solicitudes, t = SOL && SOL.totales, pp = t ? t.aprobadas : s ? s.porPagar : 0, pa = t ? t.solicitadas : s ? s.porAprobar : 0, rq = FX.req && FX.req.kpis && FX.req.kpis.porTramitar;
    if (MK.op === FIN) { MK.contadores = { fsol: pp || pa ? { n: pa || pp, t: 'am' } : null, freq: rq ? { n: rq, t: 'am' } : null }; FIN.accion.t = 'Solicitudes' + (pp ? ' · ' + pp + ' por pagar' : ''); }
    else { var v = 0; try { v = DT.u.asuntos().filter(function (a) { return a.u; }).length; } catch (e) {} MK.contadores = { res: v ? { n: v } : null }; }
    MK.pintarMenu(); if (MK.op === FIN) { var b = document.querySelector('.bt-accion, #mk-accion'); if (b && b.lastChild) b.lastChild.textContent = FIN.accion.t; }
  };
  function viste(op) {
    MK.op = op; var f = op === FIN; document.body.classList.toggle('mo-fin', f); document.body.classList.add('mo-pro');
    if (window.EcovsaAurora) EcovsaAurora.pagina = f ? 'finanzas' : 'inicio'; document.title = (f ? 'Finanzas' : 'Dirección') + ' · ECOVSA';
  }
  function cambia(op) { if (MK.op === op) return; viste(op); MK.cerrarLado(); MK.pintarBarra(); cuentaModulo(); }
  /* cualquier enlace a una pantalla del otro módulo cambia de módulo solo */
  var CERR = /^(fin|fcxc|fper|fcaj|fut|fcos|finf|fcie|fact|freg)$/;   /* resultados, caja y cartera: administración y gerencia */
  function va(id) { return CERR.test(id) && MK.usuario && MK.usuario._fin && !MK.usuario._finErp ? 'fsol' : id; }
  var ir = MK.ir; MK.ir = function (id, sin) { id = va(VIEJA[id] || id); if (MK.op !== FIN && esFin(id) && (!MK.usuario || MK.usuario._fin)) cambia(FIN); else if (MK.op !== DIR && esDir(id) && !esFin(id)) cambia(DIR); return ir.call(MK, id, sin); };
  window.irModulo = function (m, sec) { FXM = ''; MK.ir(sec || (m === 'fin' ? 'fin' : 'res')); };
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); h = VIEJA[h] || h; if (h && h !== MK.seccion && (esFin(h) || esDir(h))) MK.ir(h, true); });
  /* al tocar el menú, la pantalla cambia con la transición del módulo */
  window.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[onclick^="MK.ir("]'); if (!a || e.ctrlKey || e.metaKey) return; var id = (a.getAttribute('href') || '').slice(1); if (!id) return; e.preventDefault(); e.stopImmediatePropagation(); var ag = window.EcovsaAgendaPantallas; if (ag && ag.cerrar) ag.cerrar(); DT.ir(id); }, true);
  /* abrir en la página que diga la dirección */
  var h = (location.hash || '').slice(1); h = VIEJA[h] || h;
  viste(esFin(h) ? FIN : DIR); MK.seccion = esFin(h) || esDir(h) ? h : 'res'; MK.pintarBarra(); MK.pintarMenu(); if (MK.base) { MK.op.alCargar(MK.base); MK.repintar(); }
})();
