/* La firma digital de cada persona. Usa firma-dibujada.js (FIRMA) para dibujar y el puente para hablar con el servidor.
   FIRMADIG.perfil({ alGuardar: fn(mia) })   «Mi perfil»: el cargo y la firma de quien entró.
   FIRMADIG.firmar({ titulo, sub, docs: [{ t, d, c }], mia, boton, dibujar: fn, manda: fn(clave, listo, mal) })   pide la contraseña; listo(seguir) o mal('qué pasó', esLaClave).
   La contraseña y el trazo no se guardan en el equipo. */
(function () {
  'use strict';
  var QUIETO = false; try { QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var OK = '<svg class="fg-tz" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.500 4.500L19 7.500"/></svg>', ROL = { admin: 'Administrador', gerente: 'Gerente', supervisor: 'Supervisor', mercadeo: 'Mercadeo', planta: 'Planta', cobros: 'Cobros', operador: 'Conductor', ingseguridad: 'Ingeniero de seguridad' };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pin() { try { return JSON.parse(localStorage.getItem('ecovsa_pin') || '""'); } catch (e) { return ''; } }
  function api(fn, a) { return new Promise(function (si, no) { google.script.run.withSuccessHandler(function (r) { r ? si(r) : no(new Error('Sin respuesta del servidor.')); }).withFailureHandler(function (e) { no(e || new Error('Sin conexión.')); })[fn](pin(), a); }); }
  function cascada(n) { [].forEach.call(n.children, function (h, i) { h.style.setProperty('--i', Math.min(i, 9)); }); }
  /* el botón conserva su ancho: «Guardando…» con las flechas, y luego la marca verde o vuelve a como estaba */
  function trabaja(b, dice) { var t = b.textContent; b.style.width = b.offsetWidth + 'px'; b.style.padding = '0 8px'; b.classList.add('esp'); b.textContent = dice; b.setAttribute('aria-busy', 'true'); var t0 = Date.now();
    return { bien: function (d, fin) { setTimeout(function () { b.classList.remove('esp'); b.classList.add('li'); b.innerHTML = OK + E(d); setTimeout(fin, QUIETO ? 250 : 620); }, QUIETO ? 0 : Math.max(0, 500 - (Date.now() - t0))); }, mal: function () { b.classList.remove('esp'); b.textContent = t; b.style.width = b.style.padding = ''; b.removeAttribute('aria-busy'); } }; }
  function mala(i) { i.classList.remove('mal'); void i.offsetWidth; i.classList.add('mal'); i.focus(); if (i.select) i.select(); i.addEventListener('input', function f() { i.classList.remove('mal'); i.removeEventListener('input', f); }); }
  /* una capa: velo, teclado dentro, Escape y el botón «atrás» del teléfono la cierran */
  function capa(html, cierraSolo) {
    var v = document.createElement('div'), foco = document.activeElement, fuera = false, suelta; v.className = 'fdg'; v.innerHTML = html; document.body.appendChild(v); document.documentElement.classList.add('fdg-si');
    function quita() { fuera = true; v.classList.add('va'); setTimeout(function () { v.remove(); if (!document.querySelector('.fdg')) document.documentElement.classList.remove('fdg-si'); }, QUIETO ? 0 : 250); if (foco && foco.isConnected && foco.focus) foco.focus({ preventScroll: true }); }
    function pon() { suelta = FIRMA.nivel(function () { if (fuera) return; if (v.ocupada) { pon(); return; } quita(); if (cierraSolo) cierraSolo(); }); }
    pon();
    v.cierra = function (callado) { if (fuera) return; suelta(); quita(); if (!callado && cierraSolo) cierraSolo(); };
    v.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !v.ocupada) { e.stopPropagation(); return v.cierra(); } if (e.key !== 'Tab') return;
      var L = [].slice.call(v.querySelectorAll('button,input')).filter(function (x) { return x.offsetParent; }), i = L.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && i === L.length - 1) { e.preventDefault(); L[0].focus(); }
    });
    return v;
  }
  function aviso(t, x, boton, va) { var v = capa('<div class="fdg-v" data-a="no"></div><div class="fdg-c"><div class="fdg-w" role="dialog" aria-modal="true" aria-label="' + E(t) + '"><h2>' + E(t) + '</h2><p class="fdg-g" style="margin-top:8px">' + E(x) + '</p><div class="fdg-a"><button type="button" class="fdg-b" data-a="no">' + (boton ? 'Ahora no' : 'Entendido') + '</button>' + (boton ? '<button type="button" class="fdg-b p" data-a="si">' + E(boton) + '</button>' : '') + '</div></div></div>');
    cascada(v.querySelector('.fdg-w')); v.querySelector('button.fdg-b:last-child').focus({ preventScroll: true }); v.onclick = function (e) { var a = e.target.getAttribute('data-a'); if (a) { v.cierra(); if (a === 'si') va(); } }; return v; }

  /* ═════════ quitar el papel de la foto y dejar el trazo ═════════
     Compara cada punto con el papel que tiene alrededor: así una sombra no cuenta como tinta. Sale como la firma dibujada: 600 × 200 sobre blanco. */
  function limpia(im) {
    var W0 = im.naturalWidth || im.width, H0 = im.naturalHeight || im.height, e = Math.min(1, 1100 / W0, 1100 / H0), w = Math.round(W0 * e), h = Math.round(H0 * e), c = document.createElement('canvas'), i, x, y; if (w < 40 || h < 20) return ''; c.width = w; c.height = h;
    var g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h), p = d.data, n = w * h, L = new Float32Array(n), W = w + 1, I = new Float64Array(W * (h + 1)), R = Math.max(18, Math.round(Math.max(w, h) / 22)), A = new Float32Array(n), t = 0;
    for (i = 0; i < n; i++) L[i] = (p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2]) / 3;
    for (y = 0; y < h; y++) { var f = 0; for (x = 0; x < w; x++) { f += L[y * w + x]; I[(y + 1) * W + x + 1] = I[y * W + x + 1] + f; } }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), m = (I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0]) / ((x1 - x0) * (y1 - y0)); A[y * w + x] = Math.max(0, Math.min(1, (m - L[y * w + x] - m * .13) / (m * .16 + 1))); }
    /* fuera las motas: solo quedan los trazos con cuerpo */
    var V = new Uint8Array(n), B = [w, h, 0, 0], pila = [], K = new Float32Array(n);
    for (i = 0; i < n; i++) if (A[i] > .35 && !V[i]) {
      var G = [i]; V[i] = 1; pila.push(i);
      while (pila.length) { var q0 = pila.pop(), qx = q0 % w, qy = (q0 - qx) / w; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var nx = qx + a, ny = qy + b, j = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && ny < h && !V[j] && A[j] > .12) { V[j] = 1; G.push(j); pila.push(j); } } }
      if (G.length > Math.max(w, h) / 12) for (var z = 0; z < G.length; z++) { var k = G[z], kx = k % w, ky = (k - kx) / w; K[k] = A[k]; t++; if (kx < B[0]) B[0] = kx; if (ky < B[1]) B[1] = ky; if (kx > B[2]) B[2] = kx; if (ky > B[3]) B[3] = ky; }
    }
    var bw = B[2] - B[0] + 1, bh = B[3] - B[1] + 1; if (bw < 30 || bh < 10 || t > bw * bh * .5 || t > n * .25) return '';
    for (i = 0; i < n; i++) { p[i * 4] = 15; p[i * 4 + 1] = 59; p[i * 4 + 2] = 102; p[i * 4 + 3] = Math.round(K[i] * 255); }
    g.putImageData(d, 0, 0); var s = Math.min(540 / bw, 160 / bh), o = document.createElement('canvas'), r = o.getContext('2d'); o.width = 600; o.height = 200; r.fillStyle = '#fff'; r.fillRect(0, 0, 600, 200); r.imageSmoothingQuality = 'high'; r.drawImage(c, B[0], B[1], bw, bh, (600 - bw * s) / 2, (200 - bh * s) / 2, bw * s, bh * s); return o.toDataURL('image/png');
  }
  function foto(f, bien, mal) {
    if (!f) return; if (!/^image\//.test(f.type || 'image/')) return mal('Ese archivo no es una foto. Sube una imagen.'); if (f.size > 30e6) return mal('Esa foto pesa demasiado. Prueba con otra.');
    var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { var s = ''; try { s = limpia(im); } catch (e) { console.error('firma', e); } URL.revokeObjectURL(u); s ? bien(s) : mal('No se ve una firma en esa foto. Prueba con otra: hoja blanca, buena luz y sin sombras.'); }; im.onerror = function () { URL.revokeObjectURL(u); mal('Ese archivo no es una foto que se pueda abrir.'); }; im.src = u;
  }

  /* la firma sin el blanco de alrededor, como la recorta el servidor para el PDF */
  function recorta(u, va) { var im = new Image(); im.onload = function () { try { var c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, g = c.getContext('2d', { willReadFrequently: true }), x, y, B = [w, h, 0, 0]; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0); var p = g.getImageData(0, 0, w, h).data;
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (p[(y * w + x) * 4] < 235) { if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; }
      if (B[2] <= B[0] || B[3] <= B[1]) return va(u, w, h); x = Math.max(3, Math.ceil(Math.max(B[2] - B[0], B[3] - B[1]) * .025)); B = [Math.max(0, B[0] - x), Math.max(0, B[1] - x), Math.min(w - 1, B[2] + x), Math.min(h - 1, B[3] + x)]; var o = document.createElement('canvas'); o.width = B[2] - B[0] + 1; o.height = B[3] - B[1] + 1; o.getContext('2d').drawImage(c, -B[0], -B[1]); va(o.toDataURL('image/png'), o.width, o.height); } catch (e) { va(u, 600, 200); } }; im.src = u; }
  /* la hoja a escala, en milímetros: el recuadro de la inspección o, para Mercadeo, el pie de la propuesta. Las mismas cuentas que el PDF y que firma-propuesta.js */
  function hojaTam(rol, nombre, cargo, tam, r) {
    var q = tam / 100, T = function (s, x, y, z, b, c, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" font-weight="' + (b ? 700 : 400) + '" fill="' + c + '"' + (a ? ' text-anchor="' + a + '"' : '') + ' font-family="Archivo,Arial,sans-serif">' + E(s) + '</text>'; };
    if (rol === 'mercadeo') { var al = (72 + 24 * (q - 1)) * .2646, k0 = al / 200, y0 = 30 - al; return '<svg viewBox="0 0 98 41" role="img" aria-label="Así sale tu firma en la propuesta"><image href="' + r.o + '" x="3" y="' + y0.toFixed(2) + '" width="' + (600 * k0).toFixed(2) + '" height="' + al.toFixed(2) + '"/><path d="M3 30.500h77" stroke="#333" stroke-width=".4"/>' + T(nombre, 3, 34.6, 3.3, 1, '#1a1a1a') + T(cargo + ' · ECOVSA', 3, 38.6, 3, 0, '#1a1a1a') + '</svg>'; }
    var H = Math.max(20.8, 6.3 + 11.5 * q), k = Math.min(92 / r.w, 11.5 * q / r.h), w = r.w * k, h = r.h * k;
    return '<svg viewBox="0 0 98 40" role="img" aria-label="Así sale tu firma en la hoja"><path fill="#0f2a57" d="M.2 .2h97.600v4.200H.2z"/><path fill="#fff" stroke="#9fb0c8" stroke-width=".25" d="M.2 4.400h97.600v' + H.toFixed(2) + 'H.2z"/>' + T(String(cargo).toUpperCase(), 1.7, 3.2, 2.4, 1, '#fff') + T('Nombre: ' + nombre, 1.7, 8.1, 2.7, 1, '#16233b') + '<image href="' + r.u + '" x="' + ((98 - w) / 2).toFixed(2) + '" y="' + (9.2 + (H - 6.3 - h) / 2).toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '"/></svg>';
  }

  /* ═════════ Mi perfil ═════════ */
  var abierto = null;
  function perfil(o) {
    o = o || {}; if (abierto) return; var S = null, t = { cargo: '', img: '', nueva: false, tam: 100 }, REC = null, cambia = false, v, rol = '';
    v = abierto = capa('<div class="fdg-v" data-a="cierra"></div><div class="fdg-la" role="dialog" aria-modal="true" aria-label="Mi perfil"><div class="fdg-h"><div><h2>Mi perfil</h2><p class="fdg-g" id="fg-q">&nbsp;</p></div><button type="button" class="fdg-b" data-a="cierra">Cerrar</button></div><div id="fg-z"></div></div>', function () { abierto = null; });
    var q = function (s) { return v.querySelector(s); }; q('.fdg-h button').focus({ preventScroll: true }); q('#fg-z').innerHTML = '<p class="fdg-g" role="status" style="margin-top:20px">Abriendo tu firma…</p>';
    function trae() { api('api_miFirma').then(function (r) { if (!v.isConnected) return; if (!r.ok) return falla(r.error); S = r.mia; rol = r.rol; q('#fg-q').textContent = S.nombre + (ROL[rol] ? ', ' + ROL[rol] : ''); t = { cargo: S.cargo, img: S.img || '', nueva: false, tam: S.tam || 100 }; cambia = !S.tiene; pinta(); }, function () { falla('No hay señal para abrir tu perfil.'); }); }
    function falla(x) { if (!v.isConnected) return; q('#fg-z').innerHTML = '<div class="fdg-s"><p>' + E(x) + '</p><div class="fdg-a"><button type="button" class="fdg-b" data-a="otra">Intentar otra vez</button></div></div>'; }
    /* modo quieto: se repinta sin volver a entrar. paso: cambia el contenido y la tarjeta acomoda su alto */
    function pinta(modo, escribe) {
      var c0 = q('.fdg-s'), h0 = c0 ? c0.offsetHeight : 0, x = cambia && !S.sinClave; v.classList.toggle('quieto', modo === 'quieto');
      q('#fg-z').innerHTML = '<div class="fdg-s"><h3>Mi firma digital</h3><p class="fdg-g" style="margin-top:4px">' + (S.tiene && !x ? 'Así sale en los documentos que firmas.' : 'La agregas una vez y la usas en los documentos que te toca firmar.') + '</p>' +
        (x ? '<label class="fdg-l" for="fg-cargo">Mi cargo</label><input class="fdg-i" type="text" id="fg-cargo" maxlength="60" autocomplete="off" aria-describedby="fg-nc"><p class="fdg-g" id="fg-nc" style="margin-top:6px">Escríbelo como quieres que salga en los documentos.</p><p class="fdg-l" style="margin-top:16px;font-weight:700">Mi firma</p>' : '') +
        (t.img ? '<div class="fdg-p fdg-ho' + (escribe ? ' ya' : '') + '"></div>' : '') +
        (x && t.img ? '<label class="fdg-l fdg-tl" for="fg-tam"><span>Tamaño de mi firma</span><output id="fg-tv" for="fg-tam"></output></label><div class="fdg-tm"><button type="button" class="fdg-b" data-a="menos" aria-label="Más pequeña">−</button><input type="range" id="fg-tam" min="100" max="250" step="10"><button type="button" class="fdg-b" data-a="mas" aria-label="Más grande">+</button></div><p class="fdg-g" style="margin-top:6px">Sirve para lo que firmes desde que la guardes.' + (rol === 'mercadeo' ? '' : ' En las propuestas crece menos, porque ahí ya sale más grande.') + '</p>' : '') +
        (x ? '<div class="fdg-o"><button type="button" class="fdg-b" data-a="dib">' + (t.img ? 'Dibujarla otra vez' : 'Dibujarla') + '</button><label class="fdg-b">Subir una foto<input id="fg-ar" type="file" accept="image/*" aria-label="Subir una foto de tu firma"></label></div><div class="fdg-n"><b>Para que tu foto salga bien</b><ul><li>Firma con bolígrafo azul oscuro o negro en una hoja blanca sin rayas.</li><li>Toma la foto de frente, con buena luz y sin sombras.</li><li>Que en la foto solo salga tu firma, sin otro texto.</li></ul><span>No hace falta escanearla: el sistema quita el papel y la acomoda.</span></div>' +
          '<label class="fdg-k"><input type="checkbox" id="fg-ac"><span>Entiendo que mi cargo es parte formal de mi firma digital y que los dos salen en cada documento que firme.</span></label><label class="fdg-l" for="fg-cl">Tu contraseña</label><input class="fdg-i" type="password" id="fg-cl" autocomplete="off" maxlength="200" aria-describedby="fg-ncl"><p class="fdg-g" id="fg-ncl" style="margin-top:6px">La misma con la que entras al sistema.</p><p class="fdg-e" role="alert"></p><div class="fdg-a" style="margin-top:8px">' + (S.tiene ? '<button type="button" class="fdg-b" data-a="deja">Cancelar</button>' : '') + '<button type="button" class="fdg-b p" data-a="guarda">Guardar mi firma</button></div>'
        : S.tiene && !S.sinClave ? '<div class="fdg-y">' + OK + '<span>Tu firma está guardada. Cada vez que firmes te pediremos tu contraseña.</span></div><div class="fdg-a"><button type="button" class="fdg-b" data-a="cambia">Cambiar firma, tamaño o cargo</button>' + (o.sigue ? '<button type="button" class="fdg-b p" data-a="sigue">' + E(o.sigue) + '</button>' : '') + '</div><p class="fdg-g" style="margin-top:12px">Si la cambias, lo que ya firmaste queda igual.</p>'
        : '<div class="fdg-am">' + E(S.sinClave) + '</div>') + '</div>';
      var c = q('.fdg-s'); cascada(c); if (modo === 'paso' && h0 && !QUIETO && c.animate) c.animate([{ height: h0 + 'px', overflow: 'hidden' }, { height: c.offsetHeight + 'px', overflow: 'hidden' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
      if (t.img) { var im0 = t.img; if (REC && REC.o === im0) hoja(escribe); else recorta(im0, function (u, w, h) { if (t.img !== im0) return; REC = { o: im0, u: u, w: w, h: h }; hoja(escribe); }); }
      if (!x) return;
      q('#fg-cargo').value = t.cargo; q('#fg-cargo').oninput = function () { t.cargo = this.value.replace(/\s+/g, ' ').trim(); hoja(); };
      if (q('#fg-tam')) { q('#fg-tam').value = t.tam; q('#fg-tam').oninput = function () { t.tam = Number(this.value) || 100; hoja(); }; }
      q('#fg-ar').onchange = function () { var f = this.files[0]; this.value = ''; q('.fdg-e').textContent = ''; foto(f, pone, function (m) { if (q('.fdg-e')) { q('.fdg-e').textContent = m; q('.fdg-e').scrollIntoView({ block: 'nearest' }); } }); };
      q('#fg-cl').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); guarda(); } };
    }
    /* la hoja de muestra se vuelve a dibujar con cada paso del control */
    function hoja(escribe) { var c = q('.fdg-ho'), o = q('#fg-tv'), i = q('#fg-tam'); if (c && REC) { c.innerHTML = hojaTam(rol, S.nombre, t.cargo || 'Tu cargo', t.tam, REC); if (escribe) c.firstChild.classList.add('fg-esc'); } var d = t.tam === 100 ? 'El de siempre' : String(t.tam / 100) + ' veces'; if (o) o.textContent = d; if (i) { i.setAttribute('aria-valuetext', d); q('[data-a=menos]').disabled = t.tam <= 100; q('[data-a=mas]').disabled = t.tam >= 250; } }
    function pone(img) { if (!v.isConnected || !q('#fg-ac')) return; var a = q('#fg-ac').checked, c = q('#fg-cl').value, p = q('.fdg-la'), y = p.scrollTop; t.img = img; t.nueva = true; pinta('quieto', true); q('#fg-ac').checked = a; q('#fg-cl').value = c; p.scrollTop = y; q('.fdg-p').scrollIntoView({ block: 'nearest', behavior: QUIETO ? 'auto' : 'smooth' }); }
    function pasa(escribe) { q('.fdg-s').classList.add('sale'); setTimeout(function () { if (!v.isConnected) return; pinta('paso', escribe); q('.fdg-la').scrollTop = 0; }, QUIETO ? 0 : 150); }
    function guarda() {
      var b = q('[data-a=guarda]'), e = q('.fdg-e'), no = function (x, i) { e.textContent = x; if (i && i.type !== 'checkbox') mala(i); else if (i) i.focus(); e.scrollIntoView({ block: 'nearest' }); }; if (v.ocupada) return;
      if (t.cargo.length < 3) return no(t.cargo ? 'El cargo lleva entre 3 y 60 letras.' : 'Escribe tu cargo.', q('#fg-cargo')); if (!t.img) return no('Falta tu firma. Dibújala o sube una foto.'); if (!q('#fg-ac').checked) return no('Marca la casilla para continuar.', q('#fg-ac')); if (!q('#fg-cl').value) return no('Escribe tu contraseña.', q('#fg-cl'));
      e.textContent = ''; v.ocupada = true; var w = trabaja(b, 'Guardando…');
      api('api_miFirmaGuardar', { cargo: t.cargo, entiende: true, firma: t.nueva ? t.img : '', tam: t.tam, clave: q('#fg-cl').value }).then(function (r) {
        if (!r.ok) { v.ocupada = false; w.mal(); return no(r.error || 'No se pudo guardar.', r.campo === 'clave' || r.claveMala ? q('#fg-cl') : r.campo === 'cargo' ? q('#fg-cargo') : null); }
        w.bien('Guardada', function () { v.ocupada = false; var sigue = !S.tiene && o.alGuardar; S = r.mia; t = { cargo: S.cargo, img: S.img || '', nueva: false, tam: S.tam || 100 }; cambia = false; if (o.alGuardar) o.alGuardar(S); if (sigue && o.cierraAlGuardar) return v.cierra(true), abierto = null; pasa(true); });
      }, function (x) { v.ocupada = false; w.mal(); no('No se supo si quedó guardada. Revisa la señal e inténtalo otra vez.'); console.warn('firma', x && x.message); });
    }
    v.onclick = function (e) {
      var b = e.target.closest('[data-a]'); if (!b || v.ocupada) return; var a = b.dataset.a;
      if (a === 'cierra') v.cierra(); if (a === 'sigue') v.cierra(); if (a === 'otra') trae(); if (a === 'guarda') guarda();
      if (a === 'cambia') { cambia = true; pasa(); } if (a === 'deja') { cambia = false; t = { cargo: S.cargo, img: S.img || '', nueva: false, tam: S.tam || 100 }; pasa(); }
      if (a === 'menos' || a === 'mas') { t.tam = Math.max(100, Math.min(250, t.tam + (a === 'mas' ? 10 : -10))); q('#fg-tam').value = t.tam; hoja(); }
      if (a === 'dib') FIRMA.pide({ titulo: 'Mi firma', sub: S.nombre, docs: [], dice: '', boton: 'Usar esta firma' }, function (png, listo) { listo(''); pone(png); });
    };
    trae();
  }

  /* ═════════ firmar: la firma guardada y la contraseña ═════════ */
  function firmar(o) {
    var M = o.mia, v = capa('<div class="fdg-v" data-a="no"></div><div class="fdg-c"><form class="fdg-w" role="dialog" aria-modal="true" aria-label="' + E(o.titulo) + '" novalidate><h2>' + E(o.titulo) + '</h2><p class="fdg-g" style="margin-top:8px">' + E(o.sub) + '</p>' + (o.docs && o.docs.length ? '<ul class="fdg-d">' + o.docs.map(function (d) { return '<li class="' + E(d.c || '') + '"><b>' + E(d.t) + '</b><span>' + E(d.d) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<div class="fdg-p"><img alt="Tu firma"><b>' + E(M.nombre) + '</b><span>' + E(M.cargo) + '</span></div>' + (o.dice ? '<p class="fdg-g" style="margin-top:12px">' + E(o.dice) + '</p>' : '') + '<label class="fdg-l" for="fg-cl2">Tu contraseña</label><input class="fdg-i" id="fg-cl2" type="password" autocomplete="off" maxlength="200" aria-describedby="fg-n2"><p class="fdg-g" id="fg-n2" style="margin-top:6px">La misma con la que entras al sistema.</p><p class="fdg-e" role="alert"></p><div class="fdg-a" style="margin-top:8px"><button type="button" class="fdg-b" data-a="no">Cancelar</button><button type="submit" class="fdg-b p">' + E(o.boton || 'Firmar') + '</button></div>' + (o.dibujar ? '<button type="button" class="fdg-t" data-a="dib">Prefiero dibujarla esta vez</button>' : '') + (o.otro ? '<button type="button" class="fdg-t" data-a="otro">' + E(o.otro.t) + '</button>' : '') + '</form></div>', o.alCerrar);
    var q = function (s) { return v.querySelector(s); }, i = q('#fg-cl2'), e = q('.fdg-e'); q('.fdg-p img').src = M.img; cascada(q('.fdg-w')); i.focus({ preventScroll: true });
    v.onclick = function (x) { var a = x.target.getAttribute('data-a'); if (!a || v.ocupada) return; v.cierra(a === 'dib'); if (a === 'dib') o.dibujar(); if (a === 'otro') o.otro.fn(); };
    q('form').onsubmit = function (x) {
      x.preventDefault(); if (v.ocupada) return; if (!i.value) { e.textContent = 'Escribe tu contraseña.'; return mala(i); }
      v.ocupada = true; e.textContent = ''; var w = trabaja(q('.p[type=submit]'), 'Firmando…');
      o.manda(i.value, function (fin) { i.value = ''; w.bien('Firmada', function () { v.ocupada = false; if (fin) fin(v); else v.cierra(true); }); }, function (t, clave) { v.ocupada = false; w.mal(); e.textContent = t; if (clave) mala(i); });
    };
    return v;
  }
  /* sin firma guardada, o sin su propia contraseña: qué falta y cómo se arregla. Devuelve true si ya puede firmar */
  function lista(mia, para, sigue) {
    if (mia.sinClave) { aviso('Falta tu contraseña', mia.sinClave); return false; }
    if (!mia.tiene) { aviso('Primero agrega tu firma', para + ', y todavía no tienes tu firma en el perfil. Se agrega una sola vez y luego vuelves aquí.', 'Agregar mi firma', function () { perfil({ alGuardar: sigue, cierraAlGuardar: true }); }); return false; }
    return true;
  }
  window.FIRMADIG = { perfil: perfil, firmar: firmar, lista: lista, aviso: aviso, limpia: limpia, mia: function () { return api('api_miFirma'); }, api: api, OK: OK, quieto: QUIETO, E: E };
})();
