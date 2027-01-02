/* El archivador: la página es la lista y cada renglón se abre encima, en su carpeta. Sirve a Clientes y a Oportunidades (data-de="op").
   La lista nunca se va: al volver está como se dejó. Las carpetas abiertas tampoco se cierran: cada una vive en su marco
   (MerCliente.html#carpeta o MerOportunidad.html#carpeta) y volver a ella no pide nada al servidor. */
(function () {
  'use strict';
  var OP = document.currentScript.getAttribute('data-de') === 'op';
  var DE = OP ? { k: 'mk_carpetas_op', pag: 'MerOportunidad.html', lis: 'MerOportunidades.html', n: 'Prospectos', uno: 'Prospecto', top: '.op-cab', r: '[data-op]' }
    : { k: 'mk_carpetas', pag: 'MerCliente.html', lis: 'MerClientes.html', n: 'Clientes', uno: 'Cliente', top: '.c-top', r: '.c-r' };
  var K = DE.k, MAX = 6, M = {}, LIBRE = null, ACT = '', CAPA = null, CAJA = null, E = function (s) { return MK.esc(s); };
  var S = 'cubic-bezier(.22,1,.36,1)', QUIETO = false; try { QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function lee() { try { var l = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(l) ? l.filter(function (x) { return x && x.id; }) : []; } catch (e) { return []; } }
  function guarda(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch (e) {} }
  function corto(n) { n = String(n || ''); var i = n.lastIndexOf(' - '); return i > 0 && n.slice(i + 3).trim() ? n.slice(i + 3).trim() : n; }
  function fila(id) { if (OP) return [].filter.call(document.querySelectorAll('[data-op="' + String(id).replace(/[^\w-]/g, '') + '"]'), function (r) { return r.offsetWidth; })[0] || null; return document.querySelector('.c-r[data-id="' + String(id).replace(/[^\w-]/g, '') + '"]') || document.querySelector('.c-r[data-emp="' + String(id).replace(/[^\w-]/g, '') + '"]') || document.querySelector('[data-alta="' + String(id).replace(/[^\w-]/g, '') + '"]') || [].filter.call(document.querySelectorAll('.c-r[data-g]'), function (r) { return M[id] && M[id].g && r.getAttribute('data-g') === M[id].g; })[0] || null; }

  /* una empresa con varias sedes ocupa una sola pestaña: adentro se pasa de la empresa a cada sede sin abrir otra */
  function letrero(x) { return x.g ? '<b>' + E(x.g) + '</b>' + (x.v === 'empresa' || !x.n ? '' : '<i>' + E(x.n) + '</i>') : E(x.n); }
  function grupo(x) { return Object.keys(M).filter(function (k) { return k === x.id || (x.g && M[k].g === x.g); }); }
  function sucia(x) { return grupo(x).filter(function (k) { return M[k].sucio; })[0]; }

  /* pasar de una carpeta a la lista no es «volver a la ventana»: sin esto, cada cambio de pestaña pedía los ajustes y encendía la franja de carga.
     Volver de verdad desde otra ventana, y la revisión de cada minuto, siguen igual. */
  var ADENTRO = false;
  addEventListener('blur', function () { setTimeout(function () { var a = document.activeElement; ADENTRO = !!a && a.tagName === 'IFRAME' && document.hasFocus(); }, 0); });
  addEventListener('focus', function (e) { if (e.target !== window) return; if (ADENTRO) { ADENTRO = false; e.stopImmediatePropagation(); } }, true);
  /* ── la tira de carpetas abiertas: la misma arriba de la lista y arriba de la carpeta ── */
  function dentro() {
    return '<button type="button" class="ar-p li' + (ACT ? '' : ' on') + '" data-ar="">' + MK.ic('carpetas', 17) + DE.n + '</button>' + lee().map(function (x) {
      return '<span class="ar-p' + (x.id === ACT ? ' on' : '') + (sucia(x) ? ' su' : window.AR_AVISA && AR_AVISA(x.id) ? ' nu' : '') + '"' + (sucia(x) ? ' title="Tiene cambios sin guardar"' : '') + '><button type="button" data-ar="' + E(x.id) + '"' + (x.id === ACT ? ' aria-current="page"' : '') + '>' + letrero(x) + '</button><button type="button" class="x" data-arx="' + E(x.id) + '" aria-label="Cerrar la carpeta de ' + E(x.g || x.n) + '" title="Cerrar la carpeta">' + MK.ic('x', 13) + '</button></span>'; }).join('');
  }
  /* ── como el Explorador: flechas, dirección, minimizar y X. El recorrido va en el historial del navegador, así el «atrás» del teléfono hace lo mismo.
     H: por dónde se ha pasado ({k} es la lista); I: dónde se está. Lo que se cerró (x) se salta. ── */
  var KH = K + '_ir', H = [{ k: '' }], I = 0, MOV = 0, CORRIGE = false, VEZ = Date.now(), SIGUE = false, HASH = location.hash;
  function limpia() { return location.pathname.split('/').pop() + location.search; }
  function memo() { try { sessionStorage.setItem(KH, JSON.stringify({ s: VEZ, h: H })); } catch (e) {} }
  try { var h0 = JSON.parse(sessionStorage.getItem(KH) || 'null'), s0 = history.state; if (h0 && s0 && h0.s === s0.s && h0.h[s0.i]) { H = h0.h; I = s0.i; VEZ = h0.s; SIGUE = !!(H[I].k && !H[I].x); } else history.replaceState({ i: 0, s: VEZ }, '', /^#c=/.test(HASH) ? limpia() : location.href); } catch (e) {}
  function anota() {
    var y = lee().filter(function (z) { return z.id === ACT; })[0], k = y ? y.id + '|' + (y.g ? y.v || 'sede' : '') : ''; if (ACT && !y) return;
    var h = y ? { k: k, id: y.id, n: y.n, g: y.g, v: y.v } : { k: '' }, pon = CORRIGE || !(history.state && history.state.i != null);   /* un enlace #c=… ya puso su propia entrada */
    if (k === H[I].k) { MOV = 0; if (!pon || CORRIGE) return; }
    else if (MOV > Date.now()) return;
    if (CORRIGE) H[I] = h; else { H = H.slice(0, I + 1); H.push(h); I++; }
    try { history[pon ? 'replaceState' : 'pushState']({ i: I, s: VEZ }, '', y ? '#c=' + encodeURIComponent(y.id) : limpia()); } catch (e) {}
    memo();
  }
  function olvida(y) { H.forEach(function (h) { if (h.k && (h.id === y.id || (y.g && h.g === y.g))) h.x = true; }); memo(); }
  function busca(d) { var j = I + d; while (H[j] && (H[j].x || H[j].k === H[I].k)) j += d; return H[j] ? j : -1; }
  function llega(j) {
    var h = H[j]; I = j; MOV = Date.now() + 2500; if (!h.k) { if (ACT) lista(); pintaRuta(); return; }
    var q = h.g ? (h.v === 'empresa' ? 'empresa' : 's-hoy') : ''; if (h.id === ACT) { if (q) manda(M[ACT], { ar: 'hoja', h: q }); } else abre(h.id, { n: h.n, g: h.g, h: q }); pintaRuta();
  }
  addEventListener('popstate', function (e) {
    var i = e.state && e.state.i; if (i == null || !H[i]) return;
    if (i === I) return;
    if (CAPA.classList.contains('velo') && ACT) { manda(M[ACT], { ar: 'tapa' }); history.go(I - i); return; }   /* primero se cierra la ventana que está abierta encima */
    if (H[i].x || H[i].k === H[I].k) { var j = busca(i < I ? -1 : 1); if (j < 0 && i < I && i > 0) j = 0; if (j >= 0) { history.go(j - i); return; } I = i; pintaRuta(); return; }
    llega(i);
  });
  function flechas() { var b = function (d, n, ic) { return '<button type="button" data-arn="' + d + '" title="' + n + '" aria-label="' + n + '"' + (busca(d) < 0 ? ' disabled' : '') + '>' + MK.ic(ic, 19) + '</button>'; }; return b(-1, 'Atrás', 'atras') + b(1, 'Adelante', 'flecha'); }
  function pintaRuta() {
    [].forEach.call(document.querySelectorAll('.ar-t .ar-fl'), function (z) { z.innerHTML = flechas(); if (!ACT) z.parentNode.scrollLeft = 0; });
    var b = CAPA && CAPA.querySelector('.ar-ru'), y = lee().filter(function (z) { return z.id === ACT; })[0]; if (!b || !y) return;
    var sede = !!y.g && y.v !== 'empresa', f = '<i aria-hidden="true"></i>';
    b.innerHTML = '<div class="ar-fl">' + flechas() + '</div><nav class="ar-di" aria-label="Dónde estás"><button type="button" data-ar="">' + MK.ic('carpetas', 17) + '<span>' + DE.n + '</span></button>' + f + (sede ? '<button type="button" class="m" data-arn="0">' + E(y.g) + '</button>' + f : '') + '<b aria-current="page">' + E(sede || !y.g ? y.n : y.g) + '</b></nav>' +
      '<div class="ar-ve"><button type="button" data-ar="" title="Minimizar" aria-label="Minimizar"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10"/></svg></button><button type="button" class="x" data-arx="' + E(y.id) + '" title="Cerrar" aria-label="Cerrar la carpeta">' + MK.ic('x', 17) + '</button></div>';
  }
  function tira() {
    marcaAbiertas(); anota(); pintaRuta();
    [].forEach.call(document.querySelectorAll('.ar-t'), function (t) { t.innerHTML = (t.closest('#ar') ? '' : '<div class="ar-fl">' + flechas() + '</div>') + dentro(); t.hidden = !lee().length && !t.closest('#ar'); var o = t.querySelector('.on'); var li = t.querySelector('.li'); if (o && o !== li) t.scrollLeft = Math.max(0, o.offsetLeft - t.offsetLeft - li.offsetWidth - 8); });
  }
  /* en la lista, las carpetas que ya están abiertas se distinguen */
  function marcaAbiertas() { var L = lee().map(function (x) { return x.id; }); var G = lee().map(function (x) { return x.g; }); [].forEach.call(document.querySelectorAll(OP ? DE.r : '.c-r'), function (r) { r.classList.toggle('abierta', r.hasAttribute('data-g') ? G.indexOf(r.getAttribute('data-g')) >= 0 : L.indexOf(r.getAttribute(OP ? 'data-op' : 'data-id')) >= 0); }); }
  function enLista() { var m = document.getElementById('main'); if (!m || m.querySelector('.ar-t') || !m.querySelector(DE.top)) return; m.insertAdjacentHTML('afterbegin', '<nav class="ar-t" aria-label="Carpetas abiertas"></nav>'); tira(); }

  /* ── los marcos ── */
  function deOP(id) { return OP || !/^\d+$/.test(id); }   /* los clientes llevan número; un prospecto, su código */
  function marco(pag) {
    var f = document.createElement('iframe'); f.title = 'Carpeta de ' + DE.uno.toLowerCase(); f.src = (pag || DE.pag) + '#carpeta'; f.className = 'ar-f';
    var o = { f: f, id: '', cola: [], vivo: false }; CAJA.appendChild(f); return o;
  }
  function manda(o, d) { if (o.vivo) o.f.contentWindow.postMessage(d, location.origin === 'null' ? '*' : location.origin); else o.cola.push(d); }
  function de(w) { if (LIBRE && LIBRE.f.contentWindow === w) return LIBRE; for (var k in M) if (M[k].f.contentWindow === w) return M[k]; return null; }
  function prepara() { if (!LIBRE && Object.keys(M).length < MAX) LIBRE = marco(); }
  function luego() { (window.requestIdleCallback || function (f) { setTimeout(f, 500); })(prepara, { timeout: 2500 }); }

  /* ── abrir, pasar de una a otra y volver ── */
  function recorte(id) {
    var r = fila(id), c = CAPA.getBoundingClientRect(); if (!r) return null; var b = r.getBoundingClientRect();
    if (b.bottom < c.top + 20 || b.top > c.bottom - 20 || !b.width) return null;
    return 'inset(' + Math.max(0, b.top - c.top) + 'px ' + Math.max(0, c.right - b.right) + 'px ' + Math.max(0, c.bottom - b.bottom) + 'px ' + Math.max(0, b.left - c.left) + 'px round 10px)';
  }
  var LLENA = 'inset(0px 0px 0px 0px round 0px)';
  function mide() { var m = document.getElementById('main'), b = document.querySelector('.sysbar'); if (!m || !CAPA) return; CAPA.style.left = Math.round(m.getBoundingClientRect().left) + 'px'; CAPA.style.top = Math.round(b ? b.getBoundingClientRect().bottom : 58) + 'px'; }
  function deEmp(h) { return /^(empresa$|e-)/.test(h || ''); }
  function abre(id, op) {
    id = String(id); op = op || {}; if (!CAPA) capa();
    var L = lee(), x = L.filter(function (z) { return z.id === id; })[0], r = fila(id), n = op.n || (x && x.n) || (r && corto(r.getAttribute('data-n') || (r.querySelector('a.ir,.c-emp,b') || {}).textContent)) || DE.uno;
    var g = op.g || (x && x.g) || (r && r.getAttribute('data-g')) || '', her = g && !x && L.filter(function (z) { return z.g === g; })[0];
    if (her) { her.id = id; her.n = n; her.v = deEmp(op.h) ? 'empresa' : 'sede'; x = her; guarda(L); }   /* otra sede de una empresa ya abierta: la misma pestaña */
    if (x && op.h && g) { x.v = deEmp(op.h) ? 'empresa' : 'sede'; guarda(L); }
    if (!x) { L.push({ id: id, n: n, g: g, v: deEmp(op.h) ? 'empresa' : 'sede' }); while (L.length > MAX) { var q = L.findIndex(function (z) { return z.id !== ACT && z.id !== id && !sucia(z); }); if (q < 0) break; grupo(L.splice(q, 1)[0]).forEach(suelta); }   /* nunca se suelta una con cambios sin guardar */ guarda(L); }
    var o = M[id], antes = ACT, nuevo = !o;
    if (nuevo) { if (deOP(id) !== OP) o = marco('MerOportunidad.html'); else { o = LIBRE || marco(); LIBRE = null; } o.id = id; o.g = g; M[id] = o; guardaSedes(id); manda(o, { ar: 'abre', id: id, n: x && x.v === 'empresa' && g ? g : n, h: op.h || (x && x.v === 'empresa' ? 'empresa' : ''), a: op.a || '' }); luego(); }
    else { o.t = Date.now(); if (op.h) manda(o, { ar: 'hoja', h: op.h }); else if (her) manda(o, { ar: 'hoja', h: 's-hoy' }); manda(o, { ar: 'visto' }); }
    if (antes === id) return;
    ACT = id; mide(); tira();
    var viejo = antes && M[antes] && M[antes].f, orden = lee().map(function (z) { return z.id; }), dir = orden.indexOf(id) > orden.indexOf(antes) ? 1 : -1;
    for (var k in M) M[k].f.classList.toggle('on', k === id);
    if (!antes) {
      var de0 = recorte(id); document.documentElement.classList.add('ar-si'); CAPA.classList.add('on'); CAPA.removeAttribute('inert');
      if (!QUIETO && !op.callado && CAPA.animate) {
        CAPA.animate(de0 ? [{ clipPath: de0 }, { clipPath: LLENA }] : [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: de0 ? 460 : 280, easing: S });
        if (de0) velo(1, 0, 340);
      }
    } else if (viejo && !QUIETO && viejo.animate) {
      viejo.classList.add('va'); viejo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-36 * dir) + 'px)' }], { duration: 200, easing: 'ease-out' }).onfinish = function () { viejo.classList.remove('va'); };
      o.f.animate([{ opacity: 0, transform: 'translateX(' + (48 * dir) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: S });
    }
    setTimeout(function () { try { o.f.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  /* de una empresa con muchas sedes quedan listas las últimas cinco que se abrieron */
  function guardaSedes(id) { M[id].t = Date.now(); var v = lee().map(function (x) { return x.id; }), l = Object.keys(M).filter(function (k) { return v.indexOf(k) < 0 && k !== id && k !== ACT && !M[k].sucio; }).sort(function (a, b) { return M[a].t - M[b].t; }); while (l.length > 5) suelta(l.shift()); }
  function velo(a, b, t) { var v = CAPA.querySelector('.ar-v'); if (v.animate) v.animate([{ opacity: a }, { opacity: b }], { duration: t, easing: 'ease-out', fill: 'forwards' }); }
  function lista() {
    if (!ACT) return; var id = ACT, r = fila(id), a = recorte(id); ACT = ''; tira();
    var fin = function () { if (ACT) return; CAPA.classList.remove('on'); CAPA.setAttribute('inert', ''); document.documentElement.classList.remove('ar-si'); for (var k in M) M[k].f.classList.remove('on'); velo(0, 0, 1); };
    if (r) { r.classList.remove('ar-luz'); void r.offsetWidth; r.classList.add('ar-luz'); }
    if (QUIETO || !CAPA.animate) { fin(); return; }
    if (a) velo(0, 1, 260);
    CAPA.animate(a ? [{ clipPath: LLENA, opacity: 1 }, { clipPath: a, opacity: 1, offset: .82 }, { clipPath: a, opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: a ? 400 : 200, easing: a ? S : 'ease-out' }).onfinish = fin;
  }
  /* el alta quedó confirmada: la carpeta se cierra, se encoge, viaja hasta «Clientes» en el menú y deja de estar aquí */
  function seVa(id, d) {
    var c = CAPA.getBoundingClientRect(), L = lee().filter(function (x) { return x.id !== id; }), ve = function (q) { return [].filter.call(document.querySelectorAll(q), function (x) { return x.offsetWidth; })[0]; }, m = ve('#mnav a[href="MerClientes.html"]') || ve('.sysbar button');
    var fin = function () {
      if (m) { m.classList.add('ar-llega'); setTimeout(function () { m.classList.remove('ar-llega'); }, 1500); }
      var r = fila(id), ya = function () { MK.cambio({ tipo: 'cartera', codigo: id }); }; avisa(id, d); setTimeout(function () { suelta(id); }, 300);
      if (r && r.animate && !QUIETO) { [].forEach.call(r.tagName === 'TR' ? r.children : [r], function (z) { z.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-26px)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); }); setTimeout(ya, 400); } else ya();
    };
    if (ACT !== id) { guarda(L); tira(); fin(); return; }
    ACT = ''; guarda(L); olvida({ id: id }); tira();
    var sale = function () { CAPA.classList.remove('on'); CAPA.setAttribute('inert', ''); document.documentElement.classList.remove('ar-si'); for (var k in M) M[k].f.classList.remove('on'); };
    if (QUIETO || !CAPA.animate) { sale(); fin(); return; }
    var v = document.createElement('div'); v.className = 'ar-vu'; v.innerHTML = '<i></i><b>' + E(corto(d.n)) + '</b>'; document.body.appendChild(v);
    var x0 = c.left + c.width / 2 - 60, y0 = c.top + c.height / 2 - 60, t = m ? m.getBoundingClientRect() : { left: 20, top: 20, width: 40, height: 40 }, x1 = t.left + Math.min(t.width / 2, 40) - 60, y1 = t.top + t.height / 2 - 45, T = function (x, y, s, r) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotate(' + (r || 0) + 'deg)'; };
    CAPA.animate([{ clipPath: LLENA, opacity: 1 }, { clipPath: 'inset(' + (c.height / 2 - 46) + 'px ' + (c.width / 2 - 62) + 'px ' + (c.height / 2 - 46) + 'px ' + (c.width / 2 - 62) + 'px round 14px)', opacity: 1, offset: .8 }, { clipPath: 'inset(' + (c.height / 2 - 46) + 'px ' + (c.width / 2 - 62) + 'px ' + (c.height / 2 - 46) + 'px ' + (c.width / 2 - 62) + 'px round 14px)', opacity: 0 }], { duration: 620, easing: S }).onfinish = sale;
    velo(0, 1, 360);
    v.animate([{ opacity: 0, transform: T(x0, y0, 1) }, { opacity: 0, transform: T(x0, y0, 1), offset: .55 }, { opacity: 1, transform: T(x0, y0, 1.06) }], { duration: 620, easing: 'ease-out', fill: 'forwards' }).onfinish = function () {
      v.classList.add('ya');   /* verde (firmó) pasa a azul (cliente) */
      setTimeout(function () {
        v.animate([{ transform: T(x0, y0, 1.06), easing: 'cubic-bezier(.45,0,.7,.4)' }, { transform: T(x0 + (x1 - x0) * .42, Math.min(y0, y1) + (Math.max(y0, y1) - Math.min(y0, y1)) * .18 - 30, .78, -5), offset: .48, easing: 'cubic-bezier(.3,.6,.4,1)' }, { transform: T(x1, y1, .26, 0), opacity: 1, offset: .92 }, { transform: T(x1, y1, .2, 0), opacity: 0 }], { duration: 980, fill: 'forwards' }).onfinish = function () { v.remove(); };
        setTimeout(fin, 900);
      }, 420);
    };
  }
  function avisa(id, d) {
    var a = document.querySelector('.ar-avi'); if (a) a.remove(); a = document.createElement('div'); a.className = 'ar-avi'; a.setAttribute('role', 'status');
    a.innerHTML = '<i></i><div><b>' + E(corto(d.n)) + ' ya está en Clientes</b><small>' + (d.correo ? 'El correo salió. ' : 'Falta el correo. ') + 'Logística tiene el alta por verificar</small></div><button type="button" class="btn">Verlo ahí</button><button type="button" class="x" aria-label="Cerrar">' + MK.ic('x', 15) + '</button>';
    document.body.appendChild(a); var q = function () { a.classList.add('va'); setTimeout(function () { a.remove(); }, 260); }, t = setTimeout(q, 11000);
    a.querySelector('.btn').onclick = function () { clearTimeout(t); MK.ve('MerClientes.html#nuevo=' + encodeURIComponent(id)); }; a.querySelector('.x').onclick = function () { clearTimeout(t); q(); };
  }
  window.ARCHIVO = { abre: abre };
  function suelta(id) { var o = M[id]; if (o) { o.f.remove(); delete M[id]; } }
  function cierra(id) {
    var L = lee(), i = L.map(function (x) { return x.id; }).indexOf(id); if (i < 0) return; var su = sucia(L[i]), T = grupo(L[i]);
    if (su) { abre(su); manda(M[su], { ar: 'cerrar' }); return; }   /* pregunta la propia carpeta */
    var z = L.splice(i, 1)[0];
    var y = T.concat(id).indexOf(ACT) >= 0; if (y) lista();   /* la X lleva a la lista, nunca a otra carpeta */
    guarda(L); olvida(z); tira(); setTimeout(function () { T.forEach(function (k) { if (ACT !== k) suelta(k); }); }, 450);
  }

  function capa() {
    CAPA = document.createElement('div'); CAPA.id = 'ar'; CAPA.setAttribute('inert', '');
    CAPA.innerHTML = '<nav class="ar-t" aria-label="Carpetas abiertas"></nav><div class="ar-ru"></div><div class="ar-c"></div><div class="ar-v"></div>';
    document.body.appendChild(CAPA); CAJA = CAPA.querySelector('.ar-c'); mide();
    if (window.ResizeObserver) new ResizeObserver(mide).observe(document.getElementById('main')); addEventListener('resize', mide);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="' + DE.pag + '?id="]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button) { var u = new URL(a.href); e.preventDefault(); e.stopPropagation(); if (MK.cerrarLado) MK.cerrarLado(); abre(u.searchParams.get('id'), { h: u.hash.slice(1) }); return; }
    var me = e.target.closest && e.target.closest('a[href="' + DE.lis + '"]'); if (me && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); if (ACT) lista(); else scrollTo({ top: 0, behavior: 'smooth' }); return; }   /* su nombre en el menú: ya se está ahí */
    var b = e.target.closest && e.target.closest('[data-arx],[data-ar],[data-arn]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.hasAttribute('data-arn')) { var n = +b.getAttribute('data-arn'), j = n ? busca(n) : -1; if (!n) manda(M[ACT], { ar: 'hoja', h: 'empresa' }); else if (j >= 0) history.go(j - I); return; }
    if (b.hasAttribute('data-arx')) cierra(b.getAttribute('data-arx')); else if (b.getAttribute('data-ar')) abre(b.getAttribute('data-ar')); else lista();
  }, true);
  addEventListener('hashchange', function () { if (!(history.state && history.state.i != null)) delHash(location.hash); });   /* lo del recorrido ya lo atendió popstate */
  function delHash(h) { var m = /^#c=([^&]+)(?:&h=([\w-]*))?(?:&a=([^&]+))?/.exec(h); if (m && decodeURIComponent(m[1]) !== ACT) abre(decodeURIComponent(m[1]), { h: m[2] || '', a: m[3] ? decodeURIComponent(m[3]) : '', callado: true }); return !!m; }
  addEventListener('message', function (e) {
    var d = e.data, o = d && d.arc && de(e.source); if (!o) return;
    if (d.arc === 'listo') { o.vivo = true; o.cola.splice(0).forEach(function (x) { manda(o, x); }); }
    else if (d.arc === 'nombre') { o.g = d.g || ''; var L = lee(), yo = L.filter(function (x) { return x.id === o.id; })[0]; if (!yo) return;
      if (d.g) L = L.filter(function (x) { return x === yo || x.g !== d.g; });   /* la misma empresa no queda en dos pestañas */
      yo.n = d.n; yo.g = d.g || ''; yo.v = d.v || ''; guarda(L); CORRIGE = !o.dicho && o.id === ACT && H[I].id === o.id; o.dicho = true; tira(); CORRIGE = false; }
    else if (d.arc === 'cambio') { DEL = true; MK.cambio(d.d || {}); DEL = false; }
    else if (d.arc === 'velo') CAPA.classList.toggle('velo', !!d.si);
    else if (d.arc === 'lista') lista();
    else if (d.arc === 'cliente') { if (OP) MK.irCliente(d.id, d.h); else abre(d.id, { h: d.h, n: d.n, g: d.g }); }
    else if (d.arc === 'sucio') { o.sucio = !!d.si; tira(); }
    else if (d.arc === 'alta') seVa(o.id, d);
    else if (d.arc === 'ir') ir(String(d.u || ''));
    else if (d.arc === 'cierra') cierra(o.id);
  });
  /* lo que se cambia desde la lista llega a las carpetas abiertas; lo de una carpeta, a la lista */
  var DEL = false; window.addEventListener('mk:cambio', function () { if (!DEL) for (var k in M) manda(M[k], { ar: 'refresca' }); });
  MK[OP ? 'irOportunidad' : 'irCliente'] = function (id, h) { MK.cerrarLado(); MK.cerrarHoja(); abre(id, { h: h }); };
  /* una carpeta pide ir a otra página: si es de esta misma lista no se recarga nada */
  function ir(u) {
    if (!/^[A-Z]\w*\.html([?#]|$)/.test(u)) return; var x = new URL(u, location.href), p = x.pathname.split('/').pop();
    if (p === DE.pag && x.searchParams.get('id')) { abre(x.searchParams.get('id'), { h: x.hash.slice(1) }); return; }
    var c = /^#c=([^&]+)(?:&h=([\w-]*))?/.exec(x.hash); if (p === DE.lis && c) { abre(decodeURIComponent(c[1]), { h: c[2] || '' }); return; }
    var al = /^#altas(?:=([^&]+))?/.exec(x.hash); if (p === DE.lis && al) { lista(); window.dispatchEvent(new CustomEvent('mk:altas', { detail: decodeURIComponent(al[1] || '') })); return; }
    if (p === DE.lis) { lista(); if (x.searchParams.get('vista')) window.dispatchEvent(new CustomEvent('mk:vista', { detail: x.searchParams.get('vista') })); return; }
    location.href = u;
  }
  document.addEventListener('DOMContentLoaded', function () {
    capa(); if (SIGUE) llega(I); else { tira(); delHash(HASH); }   /* al recargar sigue en el mismo punto del recorrido */
    var m = document.getElementById('main');
    new MutationObserver(function () { enLista(); if (m.querySelector(DE.r)) { luego(); marcaAbiertas(); } }).observe(m, { childList: true, subtree: true });
  });

  var s = document.createElement('style');
  s.textContent = '#ar{position:fixed;right:0;bottom:0;z-index:29;background:var(--tm-fondo);display:flex;flex-direction:column;padding:14px 22px 0;visibility:hidden;clip-path:inset(0)}#ar.on{visibility:visible}html.ar-si{overflow:hidden}' +
    '.ar-c{position:relative;flex:1;min-height:0}.ar-f{position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden;background:transparent;color-scheme:light}.ar-f.on,.ar-f.va{visibility:visible}.ar-f.va{pointer-events:none}#ar:not(.on) .ar-f{visibility:hidden}' +
    '.ar-v{position:absolute;inset:0;background:var(--tm-carpeta);opacity:0;pointer-events:none}' +
    '#ar.velo{z-index:60;clip-path:none}#ar.velo .ar-c{box-shadow:0 0 0 200vmax rgba(10,25,50,.4)}' +
    '.ar-t{display:flex;align-items:flex-end;gap:3px;overflow-x:auto;scrollbar-width:none;flex:none;padding:0 0 0 2px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent)}.ar-t::-webkit-scrollbar{display:none}.ar-t[hidden]{display:none}' +
    '.ar-ru{display:flex;align-items:center;gap:10px;flex:none;min-height:50px;padding:6px 10px;background:var(--tm-carpeta1);border-radius:0 14px 0 0}.ar-fl,.ar-ve{display:flex;flex:none;gap:2px}.ar-t>.ar-fl{align-self:center;margin-right:6px}' +
    ':is(.ar-fl,.ar-ve) button{display:grid;place-items:center;width:38px;height:38px;padding:0;border:0;border-radius:9px;background:none;color:var(--tm-navy2);cursor:pointer;transition:background .15s,color .15s}.ar-t .ar-fl button{height:34px}:is(.ar-ru,.ar-t) :is(.ar-fl,.ar-ve) button:not(:disabled):hover{background:color-mix(in srgb,var(--tm-tarjeta) 62%,transparent)}.ar-t .ar-fl button:not(:disabled):hover{background:var(--tm-info-bg)}.ar-fl button:disabled{opacity:.32;cursor:default}.ar-ru .ar-ve .x:hover{background:var(--tm-rojo)!important;color:var(--tm-tarjeta)}' +
    '.ar-di{display:flex;align-items:center;flex:1;min-width:0;height:38px;padding:0 6px;border-radius:9px;background:var(--tm-tarjeta);font:500 14px var(--tm-letra);color:var(--tm-navy2);overflow:hidden}.ar-di button{display:inline-flex;align-items:center;gap:8px;flex:none;height:30px;padding:0 8px;border:0;border-radius:7px;background:none;font:inherit;color:inherit;white-space:nowrap;cursor:pointer}.ar-di button:hover{background:var(--tm-info-bg)}.ar-di .m{display:block;flex:0 1 auto;min-width:40px;overflow:hidden;text-overflow:ellipsis}.ar-di b{flex:0 1 auto;min-width:0;padding:0 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.ar-di .m~b{flex-shrink:0;max-width:60%}.ar-di>i{flex:none;width:7px;height:7px;margin:0 4px 0 1px;border:solid color-mix(in srgb,currentColor 55%,transparent);border-width:1.6px 1.6px 0 0;transform:rotate(45deg)}:is(.ar-ru,.ar-fl) :focus-visible{outline:2.5px solid var(--tm-info);outline-offset:-2px}' +
    '@media(max-width:860px){.ar-ru{gap:4px;padding:5px 4px;min-height:54px}:is(.ar-fl,.ar-ve) button{width:40px;height:44px}.ar-fl,.ar-ve{gap:0}.ar-di{height:42px;padding:0 3px;font-size:13.5px}.ar-di button{height:42px;padding:0 7px}.ar-di button:first-child span{display:none}.ar-di b{padding:0 5px}.ar-di>i{margin:0 3px 0 0}}' +
    '.main>.ar-t{margin:-6px 0 16px;border-bottom:3px solid var(--tm-carpeta1)}' +
    '.ar-p{display:flex;align-items:center;flex:none;height:36px;border:0;border-radius:11px 11px 0 0;background:color-mix(in srgb,var(--tm-carpeta1) 34%,var(--tm-tarjeta));color:var(--tm-gris);font:600 13px var(--tm-letra);transition:background .2s,color .2s,height .25s ' + S + '}button.ar-p{gap:8px;padding:0 16px;cursor:pointer}.ar-p button{border:0;background:none;color:inherit;font:inherit;height:100%;padding:0 2px 0 15px;cursor:pointer;max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ar-p .x{padding:0;width:28px;display:grid;place-items:center;opacity:.55;margin-right:4px}.ar-p .x:hover{opacity:1}' +
    '.ar-p button>b{font-weight:inherit}.ar-p button>i{font-style:normal;font-weight:500;margin-left:7px;padding-left:8px;border-left:1px solid currentColor}' +
    '.ar-p.li{position:sticky;left:0;z-index:2}#ar .ar-p.li:not(:hover){background:color-mix(in srgb,var(--tm-carpeta1) 34%,var(--tm-tarjeta));box-shadow:5px 0 0 var(--tm-fondo)}' +
    '.ar-p:hover{color:var(--tm-navy2);background:color-mix(in srgb,var(--tm-carpeta1) 60%,var(--tm-tarjeta))}.ar-p.on{height:40px;background:var(--tm-carpeta1);color:var(--tm-navy2);font-weight:700}.ar-p :focus-visible,.ar-p:focus-visible{outline:2.5px solid var(--tm-info);outline-offset:-3px;border-radius:9px}' +
    '.ar-p.nu button:first-child::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--tm-info);margin-right:7px}.ar-p.su button:first-child::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--tm-warn);margin-right:7px}@keyframes ar-luz{0%,30%{background:color-mix(in srgb,var(--tm-carpeta1) 70%,var(--tm-tarjeta))}}.ar-luz:not(tr),tr.ar-luz>td{animation:ar-luz 1.3s ease-out}' +
    '.ar-vu{position:fixed;left:0;top:0;z-index:80;width:120px;height:120px;display:grid;justify-items:center;align-content:start;pointer-events:none}.ar-vu i,.ar-avi>i{position:relative;display:block;width:112px;height:80px;margin-top:12px;border-radius:5px 14px 14px 14px;background:color-mix(in srgb,var(--tm-ok) 62%,var(--tm-tarjeta));box-shadow:0 18px 34px color-mix(in srgb,var(--tm-navy) 26%,transparent);transition:background .32s}.ar-vu i::before,.ar-avi>i::before{content:"";position:absolute;left:0;top:-11px;width:48px;height:14px;border-radius:9px 9px 0 0;background:inherit}.ar-vu i::after,.ar-avi>i::after{content:"";position:absolute;inset:17px 0 0;border-radius:5px 14px 14px 14px;background:color-mix(in srgb,var(--tm-ok) 36%,var(--tm-tarjeta));transition:background .32s}' +
    '.ar-vu.ya i,.ar-avi>i{background:color-mix(in srgb,var(--tm-azul) 40%,var(--tm-tarjeta))}.ar-vu.ya i::after,.ar-avi>i::after{background:color-mix(in srgb,var(--tm-azul) 24%,var(--tm-tarjeta))}.ar-vu b{position:relative;margin-top:-44px;max-width:100px;font:700 11px/1.15 var(--tm-letra);text-align:center;color:var(--tm-navy);overflow:hidden;max-height:38px}' +
    '@keyframes ar-llega{30%{background:var(--tm-ok-bg);color:var(--tm-verde);box-shadow:inset 0 0 0 2px var(--tm-ok)}}.ar-llega{animation:ar-llega 1.4s ease-out}' +
    '.ar-avi{position:fixed;left:50%;bottom:24px;z-index:75;display:flex;align-items:center;gap:14px;width:max-content;max-width:calc(100vw - 24px);padding:14px 12px 14px 18px;border-radius:16px;background:var(--tm-tarjeta);box-shadow:0 20px 50px color-mix(in srgb,var(--tm-navy) 30%,transparent),0 0 0 1px var(--tm-linea);transform:translateX(-50%);animation:ar-avi .42s ' + S + ';transition:opacity .24s}.ar-avi.va{opacity:0}@keyframes ar-avi{from{opacity:0;transform:translate(-50%,18px)}}.ar-avi>i{flex:none;width:34px;height:24px;margin:5px 0 0;border-radius:2px 6px 6px 6px;box-shadow:none}.ar-avi>i::before{top:-5px;width:15px;height:6px;border-radius:4px 4px 0 0}.ar-avi>i::after{inset:6px 0 0;border-radius:2px 6px 6px 6px}.ar-avi b{display:block;font-size:14.5px}.ar-avi small{font-size:13px;color:var(--tm-gris)}.ar-avi .x{border:0;background:none;width:34px;height:34px;color:var(--tm-gris);cursor:pointer}' +
    '@media(max-width:900px){.ar-p button>b+i{display:none}.ar-avi{flex-wrap:wrap;bottom:14px;width:calc(100vw - 24px)}.ar-avi>div{flex:1;min-width:0}.ar-avi .btn{order:9;flex:1 0 100%;min-height:44px;justify-content:center}}@media(max-width:900px){#ar{padding:8px 8px 0}.ar-p,.ar-p.on{height:44px}.ar-p .x{width:34px}.ar-p button{max-width:170px}}';
  document.head.appendChild(s);
})();
