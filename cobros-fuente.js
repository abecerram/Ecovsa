/* ═══ Cobros 3.169 · la fuente de verdad de las pantallas nuevas ═══
   Las pantallas nuevas de Cobros (cobros-*.js) se diseñaron en maqueta con datos ficticios.
   Aquí se conectan con el servidor de verdad, sin cambiarle nada al servidor:
   · COB.base es la base real que trae api_cobBase (MK.base).
   · Lo que se anota, se paga o se corrige se ve al instante en pantalla y se guarda en el
     servidor 9 segundos después: así «Deshacer» de verdad no guarda nada. Si se cierra o se
     esconde la página antes, se guarda en ese momento. Al terminar, la base se vuelve a pedir.
   · Los textos de los mensajes salen de api_cob_mensaje; lo recolectado de api_paraFacturar;
     los recibos de api_buscarRecibos. Se piden cuando hacen falta y se guardan en memoria.
   Nada de esto envía correos ni mensajes, ni cobra: WhatsApp y el correo se abren para que
   una persona los mande. */
(function () {
  'use strict';
  if (window.CobF) return;

  /* la base: la misma de la pantalla de siempre */
  window.COB = { modo: 'dia' };
  /* El «periodo» de Sage es un número de periodo contable (13 = enero 2026), no un mes. Las pantallas nuevas
     muestran el mes del servicio: se toma el mes anterior a la fecha de la factura (por confirmar con Álvaro).
     El número de Sage queda en periodoSage. */
  function mesServicio(B) {
    if (!B || B._per === B.facturas) return B; B._per = B.facturas;
    (B.facturas || []).forEach(function (f) { var p = String(f.periodo || ''); if (/^\d{4}-\d{2}$/.test(p)) return; f.periodoSage = p; f.periodo = f.fecha ? MK.masMeses(String(f.fecha).slice(0, 7) + '-01', -1).slice(0, 7) : ''; });
    return B;
  }
  Object.defineProperty(window.COB, 'base', { get: function () { return conMan(mesServicio(MK.base)); }, set: function (v) { MK.base = v; }, configurable: true });

  /* 3.169.1 · «Mañana» y lo que se mueve en el Tablero se quedan así aunque se recargue la página.
     Se guarda en este equipo, solo por hoy (no cambia nada en el servidor). */
  var MAN = null, manV = '', movV = '';
  function claveMan() { return 'ecv_cob_man_' + (MK.hoy || ''); }
  function claveMov() { return 'ecv_cob_mov_' + (MK.hoy || ''); }
  function syncMan() {
    var E = window.Cob2 && Cob2.E; if (!E || !MK.hoy) return;
    if (E._manOk !== MK.hoy) {
      E._manOk = MK.hoy; var m = {};
      try { m = JSON.parse(localStorage.getItem(claveMan()) || '{}') || {}; for (var i = localStorage.length - 1; i >= 0; i--) { var k0 = localStorage.key(i); if (k0 && k0.indexOf('ecv_cob_man_') === 0 && k0 !== claveMan()) localStorage.removeItem(k0); } } catch (e) {}
      Object.keys(m).forEach(function (k) { if (!E.hechos[k]) E.hechos[k] = m[k]; });
      /* el Tablero: la cuenta que se devolvió a «Cobrar» o a «Por vencer» se queda ahí hoy (mismo objeto, lo comparten Tablero y Día) */
      var mv = {}; try { mv = JSON.parse(localStorage.getItem(claveMov()) || '{}') || {}; for (var j = localStorage.length - 1; j >= 0; j--) { var k1 = localStorage.key(j); if (k1 && k1.indexOf('ecv_cob_mov_') === 0 && k1 !== claveMov()) localStorage.removeItem(k1); } } catch (e) {}
      E.mov = E.mov || {}; Object.keys(mv).forEach(function (k) { if (!E.mov[k]) E.mov[k] = mv[k]; });
      if (window.Cob3 && Cob3.S && Cob3.S.mov && Cob3.S.mov !== E.mov) Object.keys(mv).forEach(function (k) { if (!Cob3.S.mov[k]) Cob3.S.mov[k] = mv[k]; });
    }
    var M2 = {}; [E.mov, window.Cob3 && Cob3.S && Cob3.S.mov].forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (o[k] === 'cob' || o[k] === 'avi') M2[k] = o[k]; }); });
    var s2 = JSON.stringify(M2); if (s2 !== movV) { movV = s2; try { if (s2 === '{}') localStorage.removeItem(claveMov()); else localStorage.setItem(claveMov(), s2); } catch (e) {} }
    var o = {}; Object.keys(E.hechos).forEach(function (k) { if (/^Queda para mañana/.test(E.hechos[k])) o[k] = E.hechos[k]; });
    var s = JSON.stringify(o); MAN = o;
    if (s !== manV) { manV = s; try { if (s === '{}') localStorage.removeItem(claveMan()); else localStorage.setItem(claveMan(), s); } catch (e) {} }
  }
  function conMan(B) {
    if (!B || !MAN) return B; if (!B._ag0) B._ag0 = B.agenda || [];
    if (B._agV !== manV) { B._agV = manV; B.agenda = B._ag0.filter(function (a) { return !MAN[a.clave]; }); }
    return B;
  }

  /* 3.169.1 · lo que llega del servidor por detrás (la base después de guardar, lo recolectado de cada mes)
     repinta sin animar, sin mover la vista y sin cortar lo que la persona está haciendo */
  var rep0 = MK.repintar, fondo = 0, fondoT = 0, dedo = 0, toque = 0;
  addEventListener('pointerdown', function () { dedo = 1; toque = Date.now(); }, true);
  addEventListener('pointerup', function () { dedo = 0; toque = Date.now(); }, true);
  addEventListener('pointercancel', function () { dedo = 0; }, true);
  addEventListener('keydown', function () { toque = Date.now(); }, true);
  function ocupado() {
    var a = document.activeElement;
    return dedo || Date.now() - toque < 1500 || !!document.querySelector('#o-gr,#pz-gl,#fp-gl,#mr-gl,.hoja.si,.lado.si') ||
      !!(a && a !== document.body && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
  }
  function quieto(f) {
    var H = window.Cob2 && Cob2.h, q = H ? H.quieto : 0, y = window.scrollY || 0, b = document.body;
    if (H) H.quieto = true; b.classList.add('cb-quieto');
    try { f(); } catch (e) { console.error(e); }
    if (Math.abs((window.scrollY || 0) - y) > 2) try { scrollTo(0, y); } catch (e) {}
    /* 3.231 · al quitar la clase, las animaciones de entrada volvían a empezar y toda la pantalla se aclaraba otra vez: se dan por terminadas */
    var fin = function () {
      if (H) H.quieto = q; b.classList.remove('cb-quieto');
      var m = document.getElementById('main'); if (m && m.getAnimations) m.getAnimations({ subtree: true }).forEach(function (a) { try { if (a.animationName) a.finish(); } catch (e) { /* las que no terminan siguen */ } });
    };
    if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(fin); }); else setTimeout(fin, 40);
  }
  function repintaFondo(t) {
    clearTimeout(fondoT);
    fondoT = setTimeout(function () { if (ocupado()) return repintaFondo(700); syncMan(); quieto(function () { rep0.call(MK); }); }, t == null ? 250 : t);
  }
  MK.repintar = function () { if (fondo) return repintaFondo(); syncMan(); return rep0.apply(MK, arguments); };

  /* ── la cola de lo que se guarda ── */
  var ESPERA = 9500, Q = [], sig = 1, recarga = 0, enVuelo = 0;
  function aviso(t) { if (MK.aviso) MK.aviso(t); }
  function encola(fn, args, que) {
    var it = { id: sig++, fn: fn, args: args || [], que: que || '', t: setTimeout(function () { manda(it); }, ESPERA) };
    Q.push(it); return it.id;
  }
  function manda(it) {
    var i = Q.indexOf(it); if (i < 0) return; Q.splice(i, 1); clearTimeout(it.t); enVuelo++;
    /* MK.llamar ya avisa si el servidor dice que no; aquí solo se vuelve a pedir la base */
    MK.llamar.apply(null, [it.fn].concat(it.args)).then(function () { enVuelo--; pideBase(); }, function () { enVuelo--; pideBase(); });
  }
  /* «Deshacer»: quita de la cola lo que se anotó después de la marca */
  function marca() { return sig; }
  function deshaceDesde(m) {
    var n = 0; Q.slice().forEach(function (it) { if (it.id >= m) { clearTimeout(it.t); Q.splice(Q.indexOf(it), 1); n++; } });
    return n;
  }
  function enCola(id) { return Q.some(function (it) { return it.id === id; }); }
  function quita(id) { Q.slice().forEach(function (it) { if (it.id === id) { clearTimeout(it.t); Q.splice(Q.indexOf(it), 1); } }); }
  function pendientes() { return Q.length + enVuelo; }
  function vacia() { Q.slice().forEach(manda); }
  function pideBase() {
    clearTimeout(recarga);
    recarga = setTimeout(function () {
      if (pendientes()) return pideBase(); if (!MK.recargar) return;
      fondo = 1; var p = MK.recargar(); var listo = function () { fondo = 0; };
      if (p && p.then) p.then(listo, listo); else listo();
    }, 900);
  }
  addEventListener('pagehide', vacia);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') vacia(); });
  addEventListener('beforeunload', function (e) { if (Q.length) { vacia(); e.preventDefault(); e.returnValue = ''; } });

  /* ── lo que se pide al servidor y se guarda en memoria ── */
  var M = {}, LI = {}, RC = {}, pedidos = {};
  function repinta() { repintaFondo(); }
  /* el texto del mensaje de una cuenta, como lo arma Cobros (plantillas de «Cómo cobramos») */
  function mensaje(c, canal) {
    var k = c.clave + '|' + canal; if (M[k]) return M[k];
    if (!pedidos['m' + k]) {
      pedidos['m' + k] = 1;
      var clave = c.rucFactura || c.nombreFactura || c.ruc || c.cliente;
      MK.api('api_cob_mensaje', MK.pinUso(), clave, canal, '', c.promesa && c.promesa.estado === 'rota' ? 'promesa' : 'saldo').then(function (r) {
        M[k] = r && r.ok ? r : { ok: false, error: (r && r.error) || 'No se pudo armar el mensaje.' }; delete pedidos['m' + k]; if (window.Cob2) Cob2.refi(); else repinta();
      }, function () { M[k] = { ok: false, error: 'Sin conexión para armar el mensaje.' }; delete pedidos['m' + k]; if (window.Cob2) Cob2.refi(); });
    }
    return null;
  }
  /* lo recolectado de un mes, por cliente: { clienteId: { v, kg, sub, itb, t, d, recibos, n } } */
  var colaLI = [], pidiendoLI = 0;
  /* 3.169.1: los meses cerrados se guardan en la sesión del navegador, por hoy, para no pedirlos otra vez */
  function guardaLI(ym) {
    if (!MK.hoy || ym >= MK.hoy.slice(0, 7) || !LI[ym] || LI[ym]._error) return;
    try { var c = JSON.parse(sessionStorage.getItem('ecv_cob_li') || '{}'); if (c.dia !== MK.hoy) c = { dia: MK.hoy, m: {} }; c.m[ym] = LI[ym]; sessionStorage.setItem('ecv_cob_li', JSON.stringify(c)); } catch (e) {}
  }
  function leeLI(ym) {
    try { var c = JSON.parse(sessionStorage.getItem('ecv_cob_li') || '{}'); if (c.dia === MK.hoy && c.m && c.m[ym]) return (LI[ym] = c.m[ym]); } catch (e) {}
    return null;
  }
  function mesLI(ym) {
    if (LI[ym]) return LI[ym];
    if (leeLI(ym)) return LI[ym];
    if (!pedidos['l' + ym]) { pedidos['l' + ym] = 1; colaLI.unshift(ym); sigueLI(); }
    return null;
  }
  /* tres meses a la vez, el más reciente primero. 3.231: se repinta una sola vez, cuando ya están todos */
  function sigueLI() {
    if (pidiendoLI > 2 || !colaLI.length) return; var ym = colaLI.shift(); pidiendoLI++;
    var d1 = ym + '-01', d2 = MK.masDias(MK.masMeses(d1, 1), -1);
    var fin = function () { pidiendoLI--; delete pedidos['l' + ym]; guardaLI(ym); if ((MK.seccion === 'pfac' || MK.seccion === 'inicio') && !colaLI.length && !pidiendoLI) repinta(); sigueLI(); };
    MK.api('api_paraFacturar', MK.pinUso(), d1, d2).then(function (r) {
      var o = {}; if (r && r.ok) (r.lineas || []).forEach(function (l) {
        var id = Number(l.clienteId); if (!id) return;
        var x = o[id] || (o[id] = { v: 0, kg: 0, sub: 0, itb: 0, t: 0, d: '', recibos: [], n: l.titular || l.razon || '' });
        x.v += Number(l.visitas) || 0; x.kg += Number(l.kg) || 0; x.sub += Number(l.subtotal) || 0; x.itb += Number(l.itbms) || 0; x.t += Number(l.total) || 0;
        x.d = x.d ? x.d + ' · ' + (l.detalleCobro || '') : (l.detalleCobro || ''); x.recibos = x.recibos.concat(l.recibos || []);
      });
      Object.keys(o).forEach(function (k) { var x = o[k]; ['kg', 'sub', 'itb', 't'].forEach(function (c) { x[c] = Math.round(x[c] * 100) / 100; }); });
      LI[ym] = r && r.ok ? o : { _error: (r && r.error) || 'No se pudo leer lo recolectado.' }; fin();
    }, function () { LI[ym] = { _error: 'Sin conexión.' }; fin(); });
  }
  /* los recibos de un cliente en un mes: [[folio, fecha, kg]] */
  function recibos(clienteId, ym, folios, cb) {
    var k = clienteId + '|' + ym; if (RC[k]) return RC[k];
    if (!pedidos['r' + ym]) {
      pedidos['r' + ym] = 1;
      var d1 = ym + '-01', d2 = MK.masDias(MK.masMeses(d1, 1), -1);
      MK.api('api_buscarRecibos', MK.pinUso(), { desde: d1, hasta: d2, limite: 600 }).then(function (r) {
        var por = {}; ((r && r.recibos) || []).forEach(function (x) { por[String(x.recibo)] = x; });
        var L = LI[ym] || {}; Object.keys(L).forEach(function (id) { if (id[0] === '_') return; RC[id + '|' + ym] = (L[id].recibos || []).map(function (f) { var x = por[String(f)]; return [String(f), x ? x.fecha : '', x ? x.totalKg : 0]; }).sort(function (a, z) { return a[1] < z[1] ? -1 : 1; }); });
        delete pedidos['r' + ym]; if (cb) cb(); else repinta();
      }, function () { delete pedidos['r' + ym]; });
    }
    return (folios || []).map(function (f) { return [String(f), '', 0]; });
  }
  /* el nombre de la asistente, como se puso en Configuración */
  var IAN = '';
  function nombreIA() {
    if (IAN) return IAN;
    if (!pedidos.ia) {
      pedidos.ia = 1;
      MK.api('api_iaAjustes', MK.pinUso()).then(function (a) { IAN = (a && a.nombre) || 'la asistente'; repinta(); }, function () { IAN = 'la asistente'; });
    }
    return IAN || 'la asistente';
  }
  /* abrir WhatsApp o el correo con el texto listo: lo manda la persona */
  function abreMsj(c, canal, texto) {
    if (canal === 'whatsapp') { var n = MK.telWa ? MK.telWa(c.telefono || '') : String(c.telefono || '').replace(/\D/g, ''); if (!n) { aviso('Esta cuenta no tiene WhatsApp'); return false; } window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(texto || ''), '_blank'); return true; }
    if (!c.correo) { aviso('Esta cuenta no tiene correo'); return false; }
    location.href = 'mailto:' + encodeURIComponent(c.correo) + '?subject=' + encodeURIComponent('Estado de cuenta · ' + (((MK.base || {}).empresa || {}).comercial || 'ECOVSA')) + '&body=' + encodeURIComponent(texto || '');
    return true;
  }

  window.CobF = { mesServicio: mesServicio, encola: encola, enCola: enCola, quita: quita, marca: marca, deshaceDesde: deshaceDesde, pendientes: pendientes, vacia: vacia, pideBase: pideBase,
    mensaje: mensaje, mesLI: mesLI, leyendo: function () { return pidiendoLI > 0 || colaLI.length > 0; }, recibos: recibos, nombreIA: nombreIA, abreMsj: abreMsj, syncMan: syncMan, quieto: quieto, ocupado: ocupado, _Q: Q, _LI: LI, _RC: RC, _M: M };
})();
