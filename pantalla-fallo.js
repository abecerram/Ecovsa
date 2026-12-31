/* ═══ ECOVSA · cuando una pantalla no se puede abrir ═══ 3.225
   Un solo aviso para todas las páginas que tenían su propia tarjeta de PIN o que dejaban ver una pantalla anterior.
   · Si la sesión venció (o no hay), se va a la entrada del sistema, igual que en los módulos nuevos.
   · Si el servidor no contestó, se dice y se puede reintentar. La sesión no se toca.
   · Si la persona no tiene permiso, se dice y se vuelve a Mi día.
   EcoFallo.sesion()                      a la entrada
   EcoFallo.muestra({ titulo, texto, reintentar:fn|false, otro:{t,fn}, solo:true si vuelve a intentar solo })
   EcoFallo.responde(r, titulo)           decide con lo que contestó el servidor (r) o con nada (no contestó) */
(function () {
  'use strict';
  if (window.EcoFallo) return;
  var CSS = '#eco-fallo{position:fixed;inset:0;z-index:2147480000;display:grid;place-items:center;padding:20px;background:var(--tm-fondo,#f3f5f8);font-family:var(--tm-letra,Archivo,system-ui,sans-serif)}' +
    '#eco-fallo .ef{box-sizing:border-box;width:min(460px,100%);background:#fff;border-radius:16px;padding:30px 26px;text-align:center;box-shadow:0 8px 30px rgba(15,33,64,.10)}' +
    '#eco-fallo img{display:block;width:52px;height:52px;margin:0 auto 14px}' +
    '#eco-fallo h1{all:unset;display:block;font:800 19px/1.3 var(--tm-letra,Archivo,system-ui,sans-serif);color:var(--tm-navy2,#14306b)}' +
    '#eco-fallo p{margin:8px 0 20px;font:500 14px/1.5 var(--tm-letra,Archivo,system-ui,sans-serif);color:var(--tm-gris,#667489)}' +
    '#eco-fallo .eb{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
    '#eco-fallo small{display:block;min-height:18px;margin-top:14px;font:500 12.5px/1.45 var(--tm-letra,Archivo,system-ui,sans-serif);color:var(--tm-gris,#667489);font-variant-numeric:tabular-nums}' +
    '#eco-fallo button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:11px 18px;border-radius:11px;font:700 14px/1.4 var(--tm-letra,Archivo,system-ui,sans-serif);color:var(--tm-navy2,#14306b);border:1px solid var(--tm-linea,#e1e6ee);background:#fff}' +
    '#eco-fallo button.si{background:var(--tm-navy2,#14306b);border-color:transparent;color:#fff}' +
    '#eco-fallo button:focus-visible{outline:3px solid #8fd46a;outline-offset:2px}';
  function quitar() { var v = document.getElementById('eco-fallo'); if (v) { v.remove(); if (window.EcoReintento) EcoReintento.para(); } }
  function boton(t, fn, clase) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (clase) b.className = clase; b.onclick = fn; return b; }
  function muestra(o) {
    o = o || {}; quitar();
    if (!document.getElementById('eco-fallo-css')) { var s = document.createElement('style'); s.id = 'eco-fallo-css'; s.textContent = CSS; document.head.appendChild(s); }
    var v = document.createElement('div'), c = document.createElement('div'), i = new Image(), h = document.createElement('h1'), p = document.createElement('p'), e = document.createElement('div');
    v.id = 'eco-fallo'; v.setAttribute('role', 'alert'); c.className = 'ef'; e.className = 'eb'; i.src = 'ecovsa-emblema.png'; i.alt = '';
    h.textContent = o.titulo || 'No se pudo abrir'; p.textContent = o.texto || 'El servidor no contestó. Revisa la conexión y vuelve a intentar.';
    if (o.reintentar !== false) e.append(boton('Reintentar', function () { if (o.reintentar) { quitar(); o.reintentar(); } else location.reload(); }, 'si'));
    if (o.otro) e.append(boton(o.otro.t, function () { quitar(); o.otro.fn(); }));
    else e.append(boton('Volver a Mi día', function () { location.href = 'index.html'; }, o.reintentar === false ? 'si' : ''));
    c.append(i, h, p, e);
    /* si fue la conexión o el servidor, vuelve a cargar solo (puente.js · EcoReintento) y se ve cuándo */
    var solo = o.solo && window.EcoReintento;
    if (solo) { var s = document.createElement('small'); s.setAttribute('data-eco-reint', ''); s.setAttribute('aria-live', 'off'); c.append(s); }
    v.append(c); document.body.appendChild(v);
    if (solo) EcoReintento.vigila();
    if (window.ECOCARGA) ECOCARGA.listo(true);
    return v;
  }
  function sesion() { try { localStorage.removeItem('ecovsa_pin'); } catch (x) {} location.replace('index.html'); }
  /* r es la respuesta del servidor; sin r (o un Error) es que no contestó */
  function responde(r, titulo, op) {
    op = op || {};
    if (r && !(r instanceof Error) && r.ok === false) {
      if (r.requiereLogin || op.esLogin) { sesion(); return; }
      muestra({ titulo: titulo, texto: r.error, reintentar: false }); return;
    }
    muestra({ titulo: titulo, reintentar: op.reintentar, solo: true });
  }
  window.EcoFallo = { muestra: muestra, sesion: sesion, responde: responde, quitar: quitar };
})();
