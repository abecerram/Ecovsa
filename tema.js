/* ═══════════════════════════════════════════════════════════════════
   ECOVSA · TEMA DEL SISTEMA (tema.js) — lo que el estilo solo no hace.
   Pone el emblema de ECOVSA (globo + flechas) en el lugar del logo de la
   barra azul de cada pantalla: da una vuelta al abrir y otra si lo tocan.
   Dónde: Mercadeo (.sysbar .lg), el lobby (.lb .lg) y Logística solo para
   supervisión (body.es-sup header .logo-img-header). api 3.8: también el
   conductor (body.cond-nuevo); a él tocarlo lo lleva a su menú, no al lobby.
   api 3.4.1: tocar el emblema lleva al lobby (los módulos) desde cualquier
   página; en el lobby solo gira. Si hay algo a medio llenar, pregunta antes.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  if (window.TemaECOVSA) return;
  var SEL = '.sysbar .lg, .lb .lg, body.es-sup header .logo-img-header, body.cond-nuevo header .logo-img-header';
  var girado = false;
  function marca(el) {
    if (!el || el.classList.contains('tm-marca')) return;
    el.classList.add('tm-marca');
    el.setAttribute('title', esLobby(el) ? 'ECOVSA' : (esConductor() ? 'Mi menú' : 'Volver a los módulos'));
    el.setAttribute('role', 'button');
    el.innerHTML = '<div class="tm-3d"><img decoding="sync" src="entrada-globo.png" alt=""><img decoding="sync" src="entrada-bio.png" alt="">' +
      '<div class="tm-fl"><img decoding="sync" src="entrada-flecha-a.png" alt=""><img decoding="sync" src="entrada-flecha-b.png" alt=""></div></div>';
    el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tocar(el); });
    /* una vuelta al abrir la pantalla; los repintados no vuelven a girar */
    if (!girado) { girado = true; setTimeout(function () { girar(el); }, 250); }
  }
  /* ── volver al lobby ── */
  function esLobby(el) { return !!(el.closest && el.closest('.lb')); }
  function esConductor() { return document.body.classList.contains('cond-nuevo'); }
  var tocados = [];
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== 'search' && !(t.closest && t.closest('.srch,.bus,#tm-menu-us'))) {
      if (tocados.indexOf(t) < 0) tocados.push(t);
    }
  }, true);
  function visible(el) { return !!(el && el.isConnected && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); }
  /* ¿hay algo escrito sin guardar? Un campo que se tocó y sigue a la vista
     dentro de un cajón, una hoja o un formulario abierto. */
  function aMedias() {
    tocados = tocados.filter(function (t) { return t.isConnected; });
    return tocados.some(function (t) {
      if (!visible(t) || t.disabled || t.readOnly) return false;
      var v = t.type === 'checkbox' || t.type === 'radio' ? t.checked !== t.defaultChecked : String(t.value || '') !== String(t.defaultValue || '');
      return v;
    });
  }
  function irLobby() { if (!window.EcovsaAurora?.navegar('index.html')) location.href = 'index.html'; }
  function tocar(el) {
    girar(el);
    if (esLobby(el)) return;
    if (esConductor()) { if (typeof window.mostrarTab === 'function') window.mostrarTab('hub'); return; }
    if (aMedias()) { preguntar(); return; }
    setTimeout(irLobby, 420);
  }
  function preguntar(continuar) {
    if (window.EcovsaAurora?.confirmar?.({titulo:'¿Salir sin guardar?', mensaje:'Hay cambios sin guardar en esta pantalla.', cancelar:'Seguir aquí', boton:'Salir sin guardar', peligro:true}, function(ok) { if (ok) (continuar || irLobby)(); })) return;
    if (document.getElementById('tm-salir')) return;
    var d = document.createElement('div'); d.id = 'tm-salir';
    d.innerHTML = '<div class="c" role="dialog" aria-modal="true"><b>¿Salir sin guardar?</b><p>Tienes algo escrito que todavía no se ha guardado. Si vuelves a los módulos, se pierde.</p>' +
      '<div class="p"><button type="button" data-a="no">Seguir aquí</button><button type="button" data-a="si" class="si">Salir a los módulos</button></div></div>';
    if (!document.getElementById('tm-salir-css')) {
      var st = document.createElement('style'); st.id = 'tm-salir-css';
      st.textContent = '#tm-salir{position:fixed;inset:0;z-index:2147483000;background:rgba(10,25,50,.45);display:flex;align-items:center;justify-content:center;padding:18px;font-family:var(--tm-letra,Archivo,system-ui,sans-serif)}' +
        '#tm-salir .c{background:#fff;color:var(--tm-tinta,#0f2140);border-radius:16px;padding:20px;max-width:360px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.3)}' +
        '#tm-salir b{font-size:17px}#tm-salir p{margin:6px 0 16px;font-size:13.5px;color:var(--tm-gris,#667489);line-height:1.45}' +
        '#tm-salir .p{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
        '#tm-salir button{font:700 13px var(--tm-letra,Archivo,sans-serif);border-radius:9px;padding:9px 14px;border:1px solid var(--tm-linea,#e1e6ee);background:#fff;color:inherit;cursor:pointer}' +
        '#tm-salir button.si{background:var(--tm-navy2,#14306b);border-color:var(--tm-navy2,#14306b);color:#fff}';
      document.head.appendChild(st);
    }
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (e.target === d || a === 'no') { d.parentNode.removeChild(d); return; }
      if (a === 'si') (continuar || irLobby)();
    });
  }
  function girar(el) {
    var f = el.querySelector('.tm-fl'); if (!f) return;
    f.classList.remove('gira'); void f.offsetWidth; f.classList.add('gira');
  }
  function quitar() {
    /* si la barra deja de ser de supervisión (otra sesión), vuelve el logo de siempre */
    document.querySelectorAll('header .logo-img-header.tm-marca').forEach(function (el) {
      if (document.body.classList.contains('es-sup') || document.body.classList.contains('cond-nuevo')) return;
      el.classList.remove('tm-marca'); el.innerHTML = '';
    });
  }
  function revisar() { document.querySelectorAll(SEL).forEach(marca); quitar(); }
  function arrancar() {
    revisar();
    if (window.MutationObserver) {
      var pend = 0;
      new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(function () { pend = 0; revisar(); }); })
        .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }
  /* ── api 3.4: el menú del usuario (tocar su nombre en la barra) ──
     Nombre y rol, «Configuración del sistema» (SOLO el administrador: es el
     apartado oculto), «Bloquear pantalla» y «Salir». */
  var ROLES = { admin: 'Administrador', gerente: 'Gerente', supervisor: 'Supervisor', mercadeo: 'Mercadeo', planta: 'Planta', cobros: 'Cobros', operador: 'Conductor', ingseguridad: 'Ingeniero de seguridad' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* 3.244 · «Mi perfil»: el cargo y la firma digital. Sus archivos se piden al abrirlo */
  function miPerfil(o) {
    if (window.FIRMADIG) { FIRMADIG.perfil(o); return; }
    if (miPerfil.va) return; miPerfil.va = true;
    function js(u) { return new Promise(function (si, no) { var s = document.createElement('script'); s.src = u; s.onload = si; s.onerror = function () { s.remove(); no(); }; document.head.appendChild(s); }); }
    function css(u) { var n = u.split('?')[0]; if (document.querySelector('link[rel="stylesheet"][href^="' + n + '"]')) return Promise.resolve(); return new Promise(function (si, no) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; l.onload = si; l.onerror = function () { l.remove(); no(); }; document.head.appendChild(l); }); }
    Promise.all([css('firma-dibujada.css?v=3233'), css('firma-digital.css?v=3247'), window.FIRMA ? null : js('firma-dibujada.js?v=3238')]).then(function () { return js('firma-digital.js?v=3247'); })
      .then(function () { miPerfil.va = false; FIRMADIG.perfil(o); }, function () { miPerfil.va = false; alert('No se pudo abrir tu perfil. Revisa la señal e inténtalo otra vez.'); });
  }
  function menuUsuario(ancla, usuario) {
    var viejo = document.getElementById('tm-menu-us'); if (viejo) { viejo.parentNode.removeChild(viejo); return; }
    if (!document.getElementById('tm-menu-css')) {
      var st = document.createElement('style'); st.id = 'tm-menu-css';
      st.textContent = '#tm-menu-us{position:fixed;z-index:95;min-width:250px;background:#fff;color:var(--tm-tinta,#0f2140);border:1px solid var(--tm-linea,#e1e6ee);border-radius:12px;box-shadow:0 16px 40px rgba(15,33,64,.22);padding:6px;font:500 13.5px var(--tm-letra,Archivo,sans-serif)}' +
        '#tm-menu-us .q{padding:10px 12px 8px;border-bottom:1px solid var(--tm-linea2,#eef1f5);margin-bottom:4px}#tm-menu-us .q b{display:block;font-size:14px}#tm-menu-us .q span{font-size:12px;color:var(--tm-gris,#667489)}' +
        '#tm-menu-us a{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;color:inherit;text-decoration:none;cursor:pointer;font-weight:600}#tm-menu-us a:hover{background:var(--tm-hover,#f7f9fc)}' +
        '#tm-menu-us a.cfg{color:var(--tm-navy2,#14306b)}#tm-menu-us svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
      document.head.appendChild(st);
    }
    var u = usuario || {}, m = document.createElement('div'); m.id = 'tm-menu-us';
    var ic = function (p) { return '<svg viewBox="0 0 24 24">' + p + '</svg>'; };
    m.innerHTML = '<div class="q"><b>' + esc(u.nombre || '') + '</b><span>' + esc(ROLES[u.rol] || u.rol || '') + '</span></div>' +
      (u.rol === 'admin' || u.rol === 'ingseguridad' ? '<a class="cfg" href="Configuracion.html">' + ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>') + 'SOC · Seguridad y ajustes</a>' : '') +
      (window.google && google.script && google.script.run ? '<a data-a="perfil" href="#">' + ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>') + 'Mi perfil</a>' : '') +
      '<a data-a="bloq">' + ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>') + 'Bloquear pantalla</a>' +
      '<a data-a="salir">' + ic('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>') + 'Salir</a>';
    document.body.appendChild(m);
    var r = ancla.getBoundingClientRect();
    m.style.top = (r.bottom + 8) + 'px';
    m.style.right = Math.max(8, innerWidth - r.right) + 'px';
    m.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-a]'); if (!a) return;
      e.preventDefault(); cerrar();
      if (a.getAttribute('data-a') === 'perfil') { miPerfil(); return; }
      if (a.getAttribute('data-a') === 'bloq') { if (window.EntradaECOVSA && EntradaECOVSA.bloquear) EntradaECOVSA.bloquear(); }
      else { try { localStorage.removeItem('ecovsa_pin'); sessionStorage.clear(); } catch (x) {} location.href = 'index.html'; }
    });
    function cerrar() { if (m.parentNode) m.parentNode.removeChild(m); document.removeEventListener('pointerdown', fuera, true); }
    function fuera(e) { if (!m.contains(e.target) && !ancla.contains(e.target)) cerrar(); }
    setTimeout(function () { document.addEventListener('pointerdown', fuera, true); }, 0);
  }
  window.TemaECOVSA = { marca: marca, girar: girar, revisar: revisar, menuUsuario: menuUsuario, miPerfil: miPerfil, roles: ROLES, irLobby: irLobby, aMedias: aMedias, confirmarSalida: preguntar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
