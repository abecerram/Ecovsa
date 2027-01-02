/* Mercadeo, páginas para administrar (3.246): las piezas que comparten. Los estilos están en mer-gestion.css. Va después de mercadeo-kit.js y mer-paginas.js.
   La página entrega MG.pagina({ rep, acc, tab, cif, chip, q, fila }) y pinta con MG.pinta(encabezado, barra, cuerpo). Al escribir en el buscador solo se repinta el cuerpo. */
(function () {
  'use strict';
  var P = {}, MAS = '', V = null, E = MK.esc, ic = MK.ic;
  function $(i) { return document.getElementById(i); }
  function sin(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var MG = window.MG = {
    sin: sin,
    /* palabras en cualquier orden, sin tildes */
    pasa: function (t, q) { t = sin(t); return sin(q).trim().split(/\s+/).every(function (w) { return t.indexOf(w) >= 0; }); },
    pagina: function (p) { P = p; },
    b: function (t, acc, cls, icono, d, tit) { return '<button type="button" class="btn sm ' + (cls || '') + '" data-a="' + acc + '"' + (d !== undefined ? ' data-d="' + E(d) + '"' : '') + (tit ? ' title="' + E(tit) + '"' + (t ? '' : ' aria-label="' + E(tit) + '"') : '') + '>' + (icono ? ic(icono, 15) : '') + (t ? '<span>' + t + '</span>' : '') + '</button>'; },
    tag: function (t, x, s) { return '<span class="tag t-' + t + '">' + x + '</span>' + (s ? '<small>' + s + '</small>' : ''); },
    cab: function (titulo, id, nota, tabs, tab, bot, cifras, cif) {
      return '<div class="mp-cab"><div class="ph"><div><h1>' + titulo + ' ' + MP.duda(id) + '</h1></div><div class="mp-tabs">' + tabs.map(function (x) { return '<button type="button" data-tab="' + x[0] + '" aria-pressed="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + (x[2] !== undefined ? '<span class="cnt">' + x[2] + '</span>' : '') + '</button>'; }).join('') + '</div><div class="sp"></div>' + bot + '</div>' + MP.nota(id, nota) +
        '<div class="g-cifras">' + cifras.map(function (x) { return '<button type="button" data-cif="' + x[0] + '" aria-pressed="' + (cif === x[0]) + '" class="' + (cif === x[0] ? 'on' : '') + (x[4] && x[1] ? ' rj' : '') + '"><b>' + x[1] + '</b><span>' + x[2] + '</span><small>' + x[3] + '</small></button>'; }).join('') + '</div></div>';
    },
    bus: function (ph, v) { return '<label class="mp-bus">' + ic('buscar', 16) + '<input id="g-q" placeholder="' + ph + '" aria-label="' + ph + '" value="' + E(v) + '" autocomplete="off"></label>'; },
    chips: function (l, v) { return '<div class="chips">' + l.map(function (x) { return '<button type="button" class="chip ' + (x[0] === v ? 'on' : '') + '" aria-pressed="' + (x[0] === v) + '" data-chip="' + x[0] + '">' + x[1] + ' <span class="c">' + x[2] + '</span></button>'; }).join('') + '</div>'; },
    lista: function (c, cab, filas, vacio) { return '<div class="g-l" style="--c:' + c + '">' + (filas.length ? '<div class="g-h">' + cab.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' + filas.join('') : '<div style="padding:26px">' + MK.vacio(vacio || 'Nada con ese filtro.') + '</div>') + '</div>'; },
    nombre: function (n, id) { return '<button type="button" class="g-nm" data-fila="' + E(id) + '">' + E(n) + '</button>'; },
    ce: function (t, h, c) { return '<div class="g-ce' + (c ? ' ' + c : '') + '" data-t="' + t + '"><div>' + h + '</div></div>'; },
    mas: function (d, l) { return !l.length ? '' : '<span class="g-me"><button type="button" class="btn sm" data-a="mas" data-d="' + E(d) + '" aria-label="Más acciones" aria-expanded="' + (MAS === String(d)) + '">⋯</button>' + (MAS === String(d) ? '<div>' + l.map(function (x) { return '<button type="button" data-a="' + x[0] + '" data-d="' + E(d) + '">' + ic(x[2], 15) + x[1] + '</button>'; }).join('') + '</div>' : '') + '</span>'; },
    marcados: function (n, bot) { return n ? '<div class="g-sel" role="status"><b>' + n + ' marcado' + (n > 1 ? 's' : '') + '</b><span class="sp"></span>' + bot + MG.b('Quitar marcas', 'desmarca', 'cl') + '</div>' : ''; },
    aviso: function (html, bot) { return '<div class="g-no">' + ic('alerta', 16) + '<span>' + html + '</span>' + (bot || '') + '</div>'; },
    pinta: function (cab, bar, cuerpo, solo) {
      if (solo && $('g-cu')) { $('g-cu').innerHTML = cuerpo; return; }
      var m = $('main'), a = document.activeElement, f = a && a.id === 'g-q', p = f ? a.selectionStart : 0, x = ['.g-cifras', '.g-bar .chips', '.mp-tabs'].map(function (s) { var e = m.querySelector(s); return [s, e ? e.scrollLeft : 0]; });
      m.innerHTML = cab + '<div id="g-av"></div>' + bar + '<div id="g-cu">' + cuerpo + '</div>';
      x.forEach(function (s) { var e = m.querySelector(s[0]); if (!e || e.scrollWidth <= e.clientWidth + 2) return; e.scrollLeft = s[1]; var o = e.querySelector('.on'); if (o) { var a = o.getBoundingClientRect(), z = e.getBoundingClientRect(); if (a.right > z.right - 10 || a.left < z.left) e.scrollLeft += a.left - z.left - 14; } });
      if (f && $('g-q')) { $('g-q').focus(); try { $('g-q').setSelectionRange(p, p); } catch (e) {} }
    },
    /* el panel de la derecha. MG.repanel() lo vuelve a pintar si sigue abierto */
    panel: function (h) { var l = MK.lado('<div class="g-p">' + h() + '</div>'); l.onclick = clic; MG._p = h; },
    repanel: function () { var l = $('mk-lado'), g = l && l.classList.contains('si') && l.querySelector('.g-p'); if (g && MG._p) g.innerHTML = MG._p(); },
    /* el visor: l = [{ t, s, html(), w, a } | { t, s, url, w, a, css } | { t, s, archivo() }], cada uno con imp (función o dirección), env (función) y otro ({ t, fn }). archivo() promete un texto o los datos de una hoja { url, w, a, mide, css, imp } */
    visor: function (l, i) { if (!l.length) return; V = { l: l, i: Math.max(0, i), z: 1 }; MK.cerrarLado(); verV(); var x = $('g-v').querySelector('[data-v=x]'); if (x) x.focus(); },
    cerrarVisor: function () { var e = $('g-v'); if (e) e.remove(); V = null; document.body.classList.toggle('g-abierto', !!$('g-e')); },
    enVisor: function () { return !!V; }
  };
  function clic(e) {
    var t = e.target.closest('[data-a],[data-tab],[data-cif],[data-chip],[data-fila]');
    if (!t) { if (MAS && !e.target.closest('.g-me')) { MAS = ''; P.rep(); } return; }
    if (t.hasAttribute('data-fila') && e.target.closest('a,input,select,label,button:not(.g-nm)')) return;
    var d = t.dataset, x = MAS; if (d.a !== 'mas') MAS = '';
    if (d.a === 'mas') { MAS = x === d.d ? '' : d.d; P.rep(); return; }
    if (d.a) { if (x) P.rep(); var f = (P.acc || {})[d.a]; if (f) f(d.d, t); return; }
    if (d.tab) P.tab(d.tab); else if (d.cif) P.cif(d.cif); else if (d.chip) P.chip(d.chip); else P.fila(d.fila);
  }
  document.addEventListener('click', function (e) { var m = $('main'); if (m && P.rep && m.contains(e.target)) clic(e); });
  document.addEventListener('input', function (e) { if (e.target.id === 'g-q' && P.q) P.q(e.target.value); });

  /* ── el visor ── */
  function verV() {
    var x = V.l[V.i], el = $('g-v'), n = V.l.length; if (!el) { el = document.createElement('div'); el.id = 'g-v'; el.className = 'g-v'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); document.body.classList.add('g-abierto'); }
    el.setAttribute('aria-label', x.t);
    el.innerHTML = '<header><div class="ti"><b>' + E(x.t) + '</b><small>' + E(x.s || '') + '</small></div>' + (n > 1 ? '<button class="btn" data-v="-1"' + (V.i ? '' : ' disabled') + ' aria-label="Anterior"><span style="transform:scaleX(-1);display:grid">' + ic('flecha', 16) + '</span></button><span class="pos">' + (V.i + 1) + ' de ' + n + '</span><button class="btn" data-v="1"' + (V.i < n - 1 ? '' : ' disabled') + ' aria-label="Siguiente">' + ic('flecha', 16) + '</button>' : '') +
      (x.otro ? '<button class="btn" data-v="otro">' + E(x.otro.t) + '</button>' : '') + '<button class="btn" data-v="m" aria-label="Más pequeño">−</button><button class="btn" data-v="g" aria-label="Más grande">+</button>' + (x.env ? '<button class="btn" data-v="env" aria-label="Enviar">' + ic('correo', 15) + '<span class="tx">Enviar</span></button>' : '') +
      (x.imp || x.archivo ? '<button class="btn pri" data-v="imp" aria-label="Imprimir o guardar en PDF">' + ic('imprimir', 15) + '<span class="tx">' + (x.impT || 'Imprimir o PDF') + '</span></button>' : '') + '<button class="btn" data-v="x" aria-label="Cerrar">' + ic('x', 16) + '</button></header><div class="cu"></div>';
    var cu = el.querySelector('.cu'), pon = function (h) {   /* h = texto: tal cual; objeto: la dirección de la hoja y sus medidas */
      if (typeof h === 'object') Object.assign(x, h); var hoja = x.url || x.html;
      [].forEach.call(el.querySelectorAll('[data-v=m],[data-v=g]'), function (z) { z.hidden = !hoja; }); [].forEach.call(el.querySelectorAll('[data-v=imp]'), function (z) { z.hidden = !x.imp; });
      if (!hoja) { cu.innerHTML = h; cu.classList.toggle('ll', !!cu.querySelector('.g-pdf')); return; }
      cu.innerHTML = '<div class="g-pl">' + (x.url ? '<iframe title="' + E(x.t) + '" src="' + E(x.url) + '"></iframe>' : x.html()) + '</div>';
      var f = cu.querySelector('iframe'); if (f) f.onload = function () { mide(f, x, 0); }; escala();
    };
    if (x.archivo && !x.url) {
      cu.innerHTML = '<div class="g-ca">Abriendo…</div>';
      x.archivo(x).then(function (h) { if (V && V.l[V.i] === x) pon(h); }, function (e) { if (V && V.l[V.i] === x) pon('<div class="aviso rj">' + E(e.message || 'No se pudo abrir.') + '</div>'); });
    } else pon({});
    el.onclick = function (e) {
      var t = e.target.closest('[data-v]'); if (!t) return; var v = t.dataset.v, y = V.l[V.i];
      if (v === 'x') MG.cerrarVisor(); else if (v === 'imp') { if (typeof y.imp === 'function') y.imp(t); else { var fr = el.querySelector('.g-pl iframe'); if (fr && y.mide && y._a && innerWidth >= 900) { fr.contentWindow.focus(); fr.contentWindow.print(); } else window.open(y.imp, '_blank', 'noopener'); } } else if (v === 'env') y.env(); else if (v === 'otro') y.otro.fn();
      else if (v === 'm' || v === 'g') { V.z = Math.max(.5, Math.min(2, V.z + (v === 'g' ? .2 : -.2))); escala(); } else { V.i += +v; verV(); var o = $('g-v').querySelector('[data-v="' + v + '"]'); if (o && !o.disabled) o.focus(); }
    };
  }
  function escala() {
    var el = $('g-v'), x = V && V.l[V.i], h = el && el.querySelector('.g-pl'); if (!h) return;
    var w = x.w || 816, a = x.a || 1056, cu = el.querySelector('.cu'), k = Math.min(1, (cu.clientWidth - (innerWidth < 900 ? 20 : 44)) / w) * V.z, n = h.firstElementChild;
    n.style.width = w + 'px'; n.style.height = a + 'px'; n.style.transform = 'scale(' + k + ')'; h.style.width = w * k + 'px'; h.style.height = a * k + 'px';
  }
  /* la hoja vive en su propia página: se le quita la barra y se toma su alto cuando termina de cargar */
  function mide(f, x, i) {
    if (!V || V.l[V.i] !== x || !f.isConnected) return;
    try {
      var d = f.contentDocument; if (!d.getElementById('g-sinbarra')) { var s = d.createElement('style'); s.id = 'g-sinbarra'; s.textContent = '.doc-barra,.barra{display:none!important}body{padding:0!important;background:#fff!important}' + (x.css || ''); d.head.appendChild(s); }
      var r = x.mide && d.querySelector(x.mide), h = r ? Math.ceil(r.getBoundingClientRect().height + (x.mas || 0)) : 0; if (h > 200) x._a = 1; if (h > 200 && Math.abs(h - (x.a || 0)) > 2) { x.a = h; escala(); }
    } catch (e) {}
    if (i < 24) setTimeout(function () { mide(f, x, i + 1); }, i < 10 ? 250 : 600);
  }
  window.addEventListener('resize', function () { if (V) escala(); });
  /* primero que el de la barra: Escape cierra solo lo que está encima */
  window.addEventListener('keydown', function (e) {
    if ((!V && !$('g-e')) || document.querySelector('dialog[open]')) return; var h = $('hoja'); if (h && h.classList.contains('si')) return;
    if (e.key === 'Escape') { e.stopPropagation(); if (V) MG.cerrarVisor(); else if (MG.cierraE) MG.cierraE(); return; }
    if (!V || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) return;
    if (e.key === 'ArrowRight' && V.i < V.l.length - 1) { V.i++; verV(); } else if (e.key === 'ArrowLeft' && V.i) { V.i--; verV(); }
  }, true);
})();
