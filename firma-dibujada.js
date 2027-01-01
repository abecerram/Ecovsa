/* La firma dibujada, para cualquier documento. Cada vez se dibuja: el trazo no se guarda en el equipo ni se vuelve a poner solo.
   FIRMA.pide({ titulo, sub, docs: [{ t, d, c }], dice, boton, hecho }, function (png, listo) { … listo('') si salió bien, listo('qué pasó') si no })
   · docs: lo que cubre esta firma, para verlo antes de dibujar.   · dice: qué se afirma al firmar. */
(function () {
  'use strict';
  var F = null;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(s) { return F.v.querySelector(s); }
  function pide(o, fn) {
    if (F) cierra(); var v = document.createElement('div'), D = o.docs || [];
    v.className = 'fd'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', o.titulo);
    v.innerHTML = '<div class="fd-h"><div class="fd-t"><button type="button" class="fd-x" data-f="no" aria-label="Volver sin firmar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button><div><h2>' + E(o.titulo) + '</h2>' + (o.sub ? '<p>' + E(o.sub) + '</p>' : '') + '</div></div>' +
      (D.length ? '<ul>' + D.map(function (d) { return '<li class="' + E(d.c || '') + '"><b>' + E(d.t) + '</b><span>' + E(d.d) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<div class="fd-p"><canvas aria-label="Espacio para firmar"></canvas><span class="g">Firma aquí con el dedo</span><i></i><div><button type="button" data-f="des" disabled>Deshacer</button><button type="button" data-f="lim" disabled>Borrar</button></div></div>' +
      '<div class="fd-b">' + (o.dice ? '<p>' + E(o.dice) + '</p>' : '') + '<p class="e" role="alert"></p><button type="button" class="s" data-f="ok" disabled>Falta la firma</button></div></div>';
    F = { v: v, s: [], o: o, fn: fn, foco: document.activeElement, cv: v.querySelector('canvas') }; document.body.appendChild(v); document.documentElement.classList.add('fd-si');
    F.mide = function () { var c = F.cv, r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5); if (!r.width) return; c.width = r.width * d; c.height = r.height * d; pinta(); }; F.mide(); setTimeout(function () { if (F) F.mide(); }, 60);
    var c = F.cv, pt = function (e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    c.onpointerdown = function (e) { if (F.va) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {} F.a = [pt(e)]; F.s.push(F.a); q('.e').textContent = ''; pinta(); est(); };
    c.onpointermove = function (e) { if (!F || !F.a) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (x) { F.a.push(pt(x)); }); pinta(); est(); };
    c.onpointerup = c.onpointercancel = function () { if (F) { F.a = null; est(); } };
    /* sin esto el teléfono toma el final del trazo como un deslizamiento y se come el primer toque del botón */
    ['touchstart', 'touchmove', 'touchend'].forEach(function (t) { c.addEventListener(t, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); });
    v.onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b || b.disabled || F.va) return; var a = b.dataset.f; if (a === 'no') return cierra(); if (a === 'des') F.s.pop(); if (a === 'lim') F.s = []; if (a === 'ok') return manda(); pinta(); est(); };
    v.onkeydown = function (e) { if (e.key === 'Escape' && !F.va) { e.stopPropagation(); return cierra(); } if (e.key !== 'Tab') return; var L = [].slice.call(v.querySelectorAll('button:not(:disabled)')), i = L.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && i === L.length - 1) { e.preventDefault(); L[0].focus(); } };
    F.nv = nivel(function () { if (!F) return; if (F.va) { F.nv = nivel(F.atras); return; } cierra(); }); F.atras = NV[NV.length - 1]; q('[data-f=no]').focus(); est();
  }
  function largo() { var r = F.cv.height / (F.cv.width || 1); return F.s.reduce(function (s, a) { for (var k = 1; k < a.length; k++) s += Math.hypot(a[k][0] - a[k - 1][0], (a[k][1] - a[k - 1][1]) * r); return s; }, 0); }
  function est() { var n = F.s.length, ok = largo() > .25, b = q('[data-f=ok]'); q('[data-f=des]').disabled = q('[data-f=lim]').disabled = !n; q('.fd-p').classList.toggle('si', n > 0); b.disabled = !ok; b.textContent = ok ? F.o.boton || 'Firmar' : 'Falta la firma'; }
  function traza(g, S, W) {
    g.strokeStyle = g.fillStyle = '#0F3B66'; g.lineWidth = W; g.lineCap = g.lineJoin = 'round';
    S.forEach(function (a) { g.beginPath(); if (a.length < 3) { g.arc(a[0][0], a[0][1], W * .7, 0, 7); g.fill(); return; } g.moveTo(a[0][0], a[0][1]); for (var k = 1; k < a.length - 1; k++) g.quadraticCurveTo(a[k][0], a[k][1], (a[k][0] + a[k + 1][0]) / 2, (a[k][1] + a[k + 1][1]) / 2); g.lineTo(a[a.length - 1][0], a[a.length - 1][1]); g.stroke(); });
  }
  function px(w, h) { return F.s.map(function (a) { return a.map(function (p) { return [p[0] * w, p[1] * h]; }); }); }
  function pinta() { var c = F.cv, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); traza(g, px(c.width, c.height), 3 * Math.min(window.devicePixelRatio || 1, 2.5)); }
  /* el trazo recortado, en 600 × 200 sobre blanco: lo mismo que guardan los recibos */
  function png() {
    var S = px(F.cv.width, F.cv.height), X = [], Y = []; S.forEach(function (a) { a.forEach(function (p) { X.push(p[0]); Y.push(p[1]); }); });
    var x0 = Math.min.apply(null, X), y0 = Math.min.apply(null, Y), w = Math.max(40, Math.max.apply(null, X) - x0), h = Math.max(20, Math.max.apply(null, Y) - y0), k = Math.min(540 / w, 160 / h), ox = (600 - w * k) / 2, oy = (200 - h * k) / 2, o = document.createElement('canvas'), g = o.getContext('2d');
    o.width = 600; o.height = 200; g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 200); traza(g, S.map(function (a) { return a.map(function (p) { return [(p[0] - x0) * k + ox, (p[1] - y0) * k + oy]; }); }), 5); return o.toDataURL('image/png');
  }
  function manda() {
    var yo = F, b = q('[data-f=ok]'); F.va = true; b.disabled = true; b.textContent = 'Firmando…'; q('.e').textContent = '';
    F.fn(png(), function (mal) { if (F !== yo) return; F.va = false; if (!mal) return cierra(); q('.e').textContent = mal; est(); });
  }
  function cierra() { if (!F) return; var f = F.foco; F.nv(); F.v.remove(); F = null; document.documentElement.classList.remove('fd-si'); if (f && f.isConnected && f.focus) f.focus(); }
  window.addEventListener('resize', function () { if (F) F.mide(); });
  /* el botón «atrás» del teléfono cierra lo de encima, no la página. nivel(cerrar) devuelve cómo soltarlo cuando se cierra por otro lado */
  var NV = [], antes = hondo();
  function hondo() { return (history.state && history.state.nv) || 0; }
  function nivel(f) { NV.push(f); if (hondo() < NV.length) try { history.pushState({ nv: NV.length }, ''); } catch (e) {} antes = hondo(); return function () { var i = NV.indexOf(f); if (i >= 0) NV.splice(i, 1); }; }
  window.addEventListener('popstate', function () {
    var d = hondo(), baja = d < antes, n = Math.max(NV.length - d, baja && NV.length ? 1 : 0), ajeno = baja && !NV.length; antes = d;
    while (n-- > 0 && NV.length) ajeno = NV.pop()() === 'ajeno' && !NV.length;
    if (ajeno) history.back();   // no había nada abierto: ese toque era para salir de la página
  });
  window.FIRMA = { nivel: nivel, pide: pide, cierra: cierra, abierta: function () { return !!F; } };
})();
