/* 3.143 · Diseño único de Logística (maqueta aprobada por Álvaro el 24 dic 2026).
   - ordenar(): agrupa el menú lateral y da a cada opción un ícono distinto.
   - encabezados: marca el encabezado de cada sección para que logistica-diseno.css los pinte iguales.
   No toca datos ni funciones, y solo actúa en la vista de supervisión de Peligrosos. */
window.LogisticaDiseno = (function () {
  'use strict';

  function svg(trazos) {
    return '<svg class="mki" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + trazos + '</svg>';
  }
  var ICONO = {
    actualizar: svg('<path d="M20 11a8 8 0 0 0-14-4.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4.5l2-2.5M20 20v-5h-5"/>'),
    anterior: svg('<path d="m14.5 6-6 6 6 6"/>'),
    siguiente: svg('<path d="m9.5 6 6 6-6 6"/>'),
    agregar: svg('<path d="M12 5v14M5 12h14"/>'),
    ruta: svg('<circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="5.5" r="2.3"/><path d="M8.3 18.5H15a3.3 3.3 0 0 0 0-6.6H9a3.2 3.2 0 0 1 0-6.4h6.7"/>'),
    aviso: svg('<path d="M4 10v4h3l8 4.5v-13L7 10H4ZM18.5 9.5a4 4 0 0 1 0 5M8 14.5V19h2.5"/>'),
    entrega: svg('<path d="M3 21V10l6 3v-3l6 3V5h6v16H3ZM7 17h2M12 17h2M17 17h1M17 9h1"/>'),
    cierre: svg('<path d="M5 21V4M5 5h12.5l-2.2 4 2.2 4H5"/>'),
    taller: svg('<path d="M14.6 6.2a4.2 4.2 0 0 0-5.5 5.4L3.7 17a2.3 2.3 0 0 0 3.3 3.3l5.4-5.4a4.2 4.2 0 0 0 5.4-5.5l-2.6 2.6-2.8-.4-.4-2.8 2.6-2.6Z"/>'),
    compra: svg('<path d="M3 4h2.2l2 11h10.3L20 7.5H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/>')
  };

  /* ── menú ── */
  var GRUPOS = [
    ['Día a día', ['hub', 'solicitudes', 'plan', 'avisos', 'mapadia', 'agenda']],
    ['Servicio', ['clientes', 'recibos', 'dfin', 'fumigacion', 'cierre']],
    ['Flota y bodega', ['flota', 'mto', 'inv', 'req']],
    ['Consultar', ['@inicio']]
  ];
  var CAMBIOS = {
    plan: { icono: ICONO.ruta }, avisos: { icono: ICONO.aviso }, agenda: { nombre: 'Calendario de Logística' },
    dfin: { icono: ICONO.entrega, nombre: 'Entregas a planta' }, cierre: { icono: ICONO.cierre }, mto: { icono: ICONO.taller }, req: { icono: ICONO.compra }
  };
  function ordenar(opciones) {
    var porId = {}, menu = [];
    opciones.forEach(function (o) { if (o.length > 1) porId[o[0]] = o; });
    if (!porId.hub) return opciones;                       /* menú de Sólidos: queda como está */
    GRUPOS.forEach(function (g) {
      var dentro = g[1].filter(function (id) { return porId[id]; }).map(function (id) {
        var o = porId[id].slice(), c = CAMBIOS[id] || {};
        delete porId[id];
        if (c.icono) o[1] = c.icono;
        if (c.nombre) o[2] = c.nombre;
        return o;
      });
      if (dentro.length) menu.push([g[0]], ...dentro);
    });
    /* una opción nueva que nadie agrupó todavía no se pierde: queda al final */
    var sueltas = opciones.filter(function (o) { return o.length > 1 && porId[o[0]]; });
    return sueltas.length ? menu.concat([['Otros']], sueltas) : menu;
  }

  /* ── encabezados ──
     Orden: 1 período y fecha · 2 buscar · 3 filtros · 4 botones · 5 actualizar · 6 principal */
  var SEGMENTOS = '.ini-seg,.mp-tg,.rx2-seg,.ag2-tabs';
  function html(el, contenido) {
    if (el.dataset.lgListo) return;
    el.dataset.lgListo = '1';
    el.innerHTML = contenido;
  }
  function escapar(t) { return t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function soloIcono(b, orden, icono, rotulo) {
    b.classList.add('lg-icono');
    b.dataset.lgOrden = orden;
    if (icono) html(b, icono);
    if (rotulo) { b.title = b.title || rotulo; if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', b.title); }
  }
  function boton(b) {
    if (b.classList.contains('lg-boton')) return;
    var texto = b.textContent.trim(), accion = b.getAttribute('onclick') || '';
    b.classList.add('lg-boton');
    if (/⟳/.test(texto) || /^Actualizar/.test(texto) || b.dataset.cl3120 === 'refresh') return soloIcono(b, 5, ICONO.actualizar, 'Actualizar');
    if (texto === '◀') return soloIcono(b, 1, ICONO.anterior, 'Anterior');
    if (texto === '▶') return soloIcono(b, 1, ICONO.siguiente, 'Siguiente');
    if (!texto) return soloIcono(b, 4);
    b.dataset.lgOrden = 4;
    if (/^[+＋]/.test(texto)) html(b, ICONO.agregar + '<span>' + escapar(texto.replace(/^[+＋]\s*/, '')) + '</span>');
    if (b.matches('.a,.mt-pri') || /^flDatos_\(''/.test(accion)) { b.classList.add('lg-principal'); b.dataset.lgOrden = 6; }
  }
  function parte(el) {
    if (el.classList.contains('lg-titulo') || el.classList.contains('sp')) return;
    if (el.tagName === 'BUTTON') return boton(el);
    var segmento = el.matches(SEGMENTOS);
    if (segmento || el.id === 'p42-semtx' || /rango/.test(el.id)) el.dataset.lgOrden = 1;
    else if (el.matches('input[type=date]')) { el.dataset.lgOrden = 1; el.classList.add('lg-campo'); }
    else if (el.matches('input')) {
      el.dataset.lgOrden = 2;
      el.classList.add('lg-campo', 'lg-busca');
      if (/^🔍/u.test(el.placeholder)) el.placeholder = el.placeholder.replace(/^🔍\s*/u, '');
    } else if (el.matches('select')) {
      el.dataset.lgOrden = 3;
      el.classList.add('lg-campo');
      [].forEach.call(el.options, function (o) { if (/^👤/u.test(o.textContent)) o.textContent = o.textContent.replace(/^👤\s*/u, ''); });
    } else el.dataset.lgOrden = el.matches('.rx2-q') ? 2 : 4;
    if (segmento) return;
    el.querySelectorAll('input[type=date],select').forEach(function (x) { x.classList.add('lg-campo'); });
    el.querySelectorAll('button').forEach(boton);
  }
  function encabezado(caja, titulo) {
    if (!caja || !titulo) return;
    caja.classList.add('lg-enc');
    titulo.classList.add('lg-titulo');
    [].forEach.call(caja.children, parte);
  }
  function nombre(h2, texto, detalle) {
    h2.classList.add('lg-nombre');
    html(h2, texto + '<span class="sub">' + detalle + '</span>');
    return h2;
  }

  var ESPECIAL = {
    'pantalla-recibos': function (s) {
      var barra = s.querySelector(':scope > .barra-navegacion-top'), arriba = s.querySelector('.rx2-top');
      if (!barra) return;
      if (arriba) barra.append.apply(barra, [].slice.call(arriba.children));   /* la sección se arma una sola vez */
      encabezado(barra, nombre(barra.querySelector('h2'), 'Recibos', 'Lo recolectado, su firma, su acta y su envío al cliente'));
    },
    'pantalla-solicitudes': function (s) {
      var barra = s.querySelector(':scope > .barra-navegacion-top'), agenda = s.querySelector(':scope > .ag2-tab-bandeja');
      if (barra) encabezado(barra, nombre(barra.querySelector('h2'), 'Bandeja', 'Todo lo que espera a Logística, ordenado por lo que hay que hacer'));
      if (agenda) encabezado(agenda, agenda.querySelector('h1'));
    },
    'pantalla-agenda': function (s) {
      var c = s.querySelector('#cal38'), h = c && c.querySelector('.cl3120-heading');
      if (!h) return;
      h.classList.add('lg-enc');
      c.querySelectorAll('.cl3120-toolbar .cl3120-button').forEach(function (b) {
        if (b.closest('.cl3120-viewgroup')) return;
        if (b.dataset.cl3120 === 'refresh') return boton(b);
        b.classList.add('lg-boton');
        if (!b.textContent.trim()) b.classList.add('lg-icono');
      });
    },
    'pantalla-hub': function (s) {
      var h = s.querySelector('#ini-sup h1');
      if (h) encabezado(h.parentElement.parentElement, h.parentElement);
    }
  };
  function vigente() { return document.body.classList.contains('es-sup') && !document.body.classList.contains('rb-sol'); }
  function pintar() {
    var s = document.querySelector('#cuerpo > main > .pantalla.activa');
    if (!s || !vigente()) return;
    s.querySelectorAll('.cr-tt,.pl-tt,.c2-tt').forEach(function (h) {
      var t = h.querySelector('h1');
      if (t) encabezado(h, t.parentElement);
    });
    if (ESPECIAL[s.id]) ESPECIAL[s.id](s);
  }

  var main = document.querySelector('#cuerpo > main'), pendiente = false;
  if (main) new MutationObserver(function () {
    if (pendiente || !vigente()) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; pintar(); });
  }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

  return { ordenar: ordenar, pintar: pintar };
})();
if (document.body.classList.contains('es-sup') && typeof pintarMenuSup_ === 'function') { pintarMenuSup_(); LogisticaDiseno.pintar(); }
