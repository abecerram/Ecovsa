/* ═══════════════════════════════════════════════════════════════════
   ECOVSA · Mercadeo (CRM) · kit común de las pantallas
   ───────────────────────────────────────────────────────────────────
   Cada pantalla de mercadeo:
     <head>
       <script>window.PUENTE_CONFIG={sinCopia:/./,indicador:'oculto',enSupabase:/^api_(?!optimizarRuta$)/,
         escritura:/^api_(crm(Guardar|Completar|Anular|Captura|Mover|Reasignar|Borrar|Subir|Usar)|guardar|marcar|abrir|cerrar|registrar|borrar|eliminar|crear|actualizar|enviar|corregir|dar|anular|confirmar|aprobar|rechazar|subir|asignar|mover|cambiar|agregar|nuevo|editar|reabrir|emitir|pasar|pedir)/i};</script>
       <script src="puente.js"></script>
       <link rel="stylesheet" href="mercadeo-kit.css">
       <script src="mercadeo-kit.js"></script>
     </head>
     <body class="mk">
       <div id="sysbar"></div>
       <div class="shell"><nav class="mnav" id="mnav"></nav><main class="main" id="main"> … </main></div>
       <script> MK.iniciar('inicio', function(base){ … }); </script>

   Lo que da MK:
     MK.api(fn, ...args) → Promise con la respuesta del servidor.
        Si el PIN ya no vale, vuelve a la entrada. Si responde {ok:false},
        la promesa se resuelve igual (la pantalla decide qué decir).
     MK.base (api_crmBase), MK.usuario, MK.hoy, MK.pin
     MK.esc, MK.dinero, MK.num, MK.fecha, MK.fechaLarga, MK.hora, MK.dias,
     MK.masDias, MK.lunes, MK.param(nombre), MK.ic(nombre, tam), MK.ini(nombre)
     MK.aviso(texto)                    mensaje corto abajo
     MK.hoja(html, {ancha}) / MK.cerrarHoja()
     MK.lado(html) / MK.cerrarLado()
     MK.confirmar(texto, alAceptar, {boton, peligro})
     MK.captura({empresa})             captura rápida de oportunidad (tecla N)
     MK.actividad({ref, refTipo, cuenta, tipo, tareaId, texto})
     MK.completar(tarea)               cerrar una tarea: qué pasó + la siguiente
     MK.tarea({ref, refTipo, cuenta, fecha, hora, …})  crear / editar tarea
     MK.mensaje({canal, telefono, correo, ref, refTipo, cuenta, contacto, momento, vars})
     MK.irOportunidad(cod) / MK.irCliente(id)
     MK.enlaceCatalogo(volver, de)     api 3.13 · ir al catálogo y volver a la propuesta
     MK.quitarParam(['agregar'])       api 3.13 · limpia de la dirección lo ya atendido
     MK.cambio()                     avisa a la pantalla que algo se guardó
                                       (window 'mk:cambio'); cada pantalla
                                       recarga lo suyo al oírlo.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  var K_PIN = 'ecovsa_pin';
  var MK = window.MK = { pin: '', base: null, usuario: null, hoy: '' };
  /* ── 3.232 · la vista anterior de Clientes y Prospectos: las primeras semanas se puede volver a ella con un toque.
     Las páginas de antes quedan enteras como MerClientesAnterior.html, etc. Es un gusto de cada persona (este navegador). ── */
  var VP = /^Mer(Clientes|Cliente|Oportunidades|Oportunidad)(Anterior)?\.html$/.exec(location.pathname.split('/').pop() || ''), ANTES = false;
  try { ANTES = localStorage.getItem('mer_vista') === 'anterior'; } catch (e) {}
  if (VP && window.parent === window && ANTES !== !!VP[2]) {
    var vx = ANTES ? 'Anterior' : '', vc = ANTES && /s$/.test(VP[1]) && /^#c=([^&]+)/.exec(location.hash);
    document.documentElement.style.visibility = 'hidden';
    location.replace(vc ? (VP[1] === 'Clientes' ? 'MerCliente' : 'MerOportunidad') + 'Anterior.html?id=' + vc[1] : 'Mer' + VP[1] + vx + '.html' + location.search + location.hash);
  }
  MK.vista = function (antes) {
    try { if (antes) localStorage.setItem('mer_vista', 'anterior'); else localStorage.removeItem('mer_vista'); } catch (e) { MK.aviso('Este navegador no deja guardar el cambio.'); return; }
    location.href = (/Oportunidad/.test((VP || [])[1] || '') ? 'MerOportunidades' : 'MerClientes') + (antes ? 'Anterior' : '') + '.html';
  };
  function vistaPie() { return VP && !VP[2] ? '<br>Clientes y Prospectos cambiaron. <a href="#" onclick="MK.vista(true);return false">Verlos como antes</a>' : ''; }
  if (VP && VP[2]) document.addEventListener('DOMContentLoaded', function () {
    document.body.insertAdjacentHTML('beforeend', '<div class="vis-a" role="status"><span>Está en la vista anterior de Clientes y Prospectos.</span><button type="button" onclick="MK.vista(false)">Volver a la nueva</button></div>');
  });
  var MARCO = location.hash === '#carpeta' && window.parent !== window;   /* esta página es una carpeta dentro de su lista (archivador.js) */
  /* api 3.3: el tema del sistema (emblema de la barra) lo pone tema.js */
  if (!window.TemaECOVSA && !document.getElementById('tema-js')) {
    ['entrada-globo.png', 'entrada-bio.png', 'entrada-flecha-a.png', 'entrada-flecha-b.png'].forEach(function (u) { var i = document.createElement('link'); i.rel = 'preload'; i.as = 'image'; i.href = u; document.head.appendChild(i); });
    var tj = document.createElement('script'); tj.id = 'tema-js'; tj.src = 'tema.js'; tj.setAttribute('blocking', 'render'); (document.head || document.documentElement).appendChild(tj);
  }

  var PAGINAS = [
    { g: 'COMERCIAL' },
    { id: 'inicio', n: 'Mi día comercial', i: 'casa', f: 'Mercadeo.html', b: 'suspensiones' },
    { id: 'oportunidades', n: 'Prospectos', i: 'embudo', f: 'MerOportunidades.html', b: 'oportunidades', bg: true },
    { id: 'oportunidad', n: 'Ficha de oportunidad', i: 'documento', f: 'MerOportunidad.html', oculto: true },
    { id: 'cuenta', n: 'Cuenta con sedes', i: 'edificio', f: 'MerCuenta.html', oculto: true },
    /* «Nueva oportunidad» salió del menú (Oportunidades, parte 1): se crea con «Captura», la tecla N, el buscador o el botón de Oportunidades */
    { id: 'agenda', n: 'Agenda del equipo', i: 'calendario', f: 'MerAgenda.html', b: 'agenda' },
    { g: 'CLIENTES' },
    { id: 'clientes', n: 'Clientes', i: 'edificio', f: 'MerClientes.html' },
    { id: 'cliente', n: 'Ficha del cliente', i: 'persona', f: 'MerCliente.html', oculto: true },
    { id: 'documentos', n: 'Propuestas y contratos', i: 'contrato', f: 'MerDocumentos.html' },
    { id: 'entregables', n: 'Certificados y distintivos', i: 'sello', f: 'MerEntregables.html' },
    { id: 'encuestas', n: 'Encuestas', i: 'estrella', f: 'MerEncuestas.html', b: 'encuestas' },   // api 3.16
    { g: 'ADMINISTRATIVO' },
    { id: 'compras', n: 'Solicitudes de compra', i: 'carrito', f: 'MerCompras.html', b: 'compras', bg: true },
    { g: 'ANÁLISIS' },
    { id: 'reportes', n: 'Reportes', i: 'grafico', f: 'MerReportes.html' },
    { id: 'minsa', n: 'Informe al MINSA', i: 'documento', f: 'MerMinsa.html' },
    { id: 'tarifario', n: 'Planes y tarifas', i: 'moneda', f: 'MerTarifario.html' },
    { id: 'ajustes', n: 'Plantillas y ajustes', i: 'ajustes', f: 'MerAjustes.html' },
    { g: 'AYUDA' },
    { id: 'novedades', n: 'Novedades', i: 'estrella', accion: 'novedades' }   // api 3.78
  ];
  MK.PAGINAS = PAGINAS;

  var ICONOS = {
    casa: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    embudo: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    personas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><circle cx="17" cy="7" r="2.8"/><path d="M16 12.8c2.7.2 4.6 2 5.5 5"/>',
    carpetas: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 6h4M10 12h4M10 18h4"/>',
    carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    edificio: '<rect x="4" y="3" width="11" height="18" rx="1"/><path d="M15 9h5v12h-5"/><path d="M8 7h3M8 11h3M8 15h3"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    tarea: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
    telefono: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    llamada: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    whatsapp: '<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c.5 2 2.3 4 4.5 4.8l1.2-1.2 2 1-.5 1.5c-3.5.3-7.7-3.6-7.6-7.2l1.4-.6 1 2z"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    visita: '<path d="M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    reunion: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><circle cx="17" cy="7" r="2.8"/><path d="M16 12.8c2.7.2 4.6 2 5.5 5"/>',
    nota: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    sistema: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    documento: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    contrato: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 17c1.5-2 2.5-2 3 0s1.5 1 3-1"/>',
    sello: '<circle cx="12" cy="9" r="5.5"/><path d="M9 13.8 7.5 21l4.5-2.4 4.5 2.4-1.5-7.2"/><path d="M10 9l1.5 1.5L14 7.5"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/>',
    carrito: '<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 11h11l2-8H6.5"/>',
    billete: '<rect x="2.5" y="6" width="19" height="12" rx="2.2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    caja: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M3 13h18"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    tendencia: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    plantilla: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
    campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    filtro: '<path d="M4 5h16M7 12h10M10 19h4"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    ruta: '<path d="M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    camion: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    moneda: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2a3 3 0 0 0-2.8-1.7c-1.6 0-2.7.9-2.7 2.1 0 2.9 5.6 1.6 5.6 4.5 0 1.3-1.2 2.2-2.9 2.2a3.1 3.1 0 0 1-2.9-1.8"/><path d="M12 6v12"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    clip: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
    subir: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    bajar: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    imprimir: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>',
    ojo: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    renovar: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 3v5h5M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 21v-5h-5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    basura: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    tarea2: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'
  };
  MK.ICONOS = ICONOS;
  MK.ic = function (n, s) {
    return '<svg class="i" viewBox="0 0 24 24"' + (s ? ' style="width:' + s + 'px;height:' + s + 'px"' : '') + '>' + (ICONOS[n] || ICONOS.documento) + '</svg>';
  };

  /* ── formatos ── */
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  MK.MESES = MESES; MK.MESES_L = MESES_L; MK.DIAS = DIAS; MK.DIAS_L = DIAS_L;
  MK.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  MK.num = function (v, d) { var x = Number(String(v == null ? 0 : v).replace(/,/g, '')); if (!isFinite(x)) x = 0; return x.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  MK.dinero = function (v, corto) {
    var x = Number(String(v == null ? 0 : v).replace(/,/g, '')); if (!isFinite(x)) x = 0;
    if (corto && Math.abs(x) >= 10000) return 'B/. ' + (Math.round(x / 100) / 10).toLocaleString('en-US') + 'k';
    return 'B/. ' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  function d12(iso) { return new Date(String(iso).slice(0, 10) + 'T12:00:00'); }
  MK.fecha = function (iso) {   // "vie 25 sep"
    if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || '';
    var d = d12(iso); var s = DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()];
    if (MK.hoy && String(iso).slice(0, 4) !== MK.hoy.slice(0, 4)) s += ' ' + String(iso).slice(0, 4);
    return s;
  };
  MK.fechaCorta = function (iso) { if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || ''; var d = d12(iso); return d.getDate() + ' ' + MESES[d.getMonth()] + (MK.hoy && String(iso).slice(0, 4) !== MK.hoy.slice(0, 4) ? ' ' + String(iso).slice(2, 4) : ''); };
  MK.fechaLarga = function (iso) { if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || ''; var d = d12(iso); return DIAS_L[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES_L[d.getMonth()] + ' de ' + d.getFullYear(); };
  MK.mesNombre = function (ym) { if (!/^\d{4}-\d{2}/.test(ym || '')) return ym || ''; return MESES_L[Number(ym.slice(5, 7)) - 1] + ' ' + ym.slice(0, 4); };
  MK.cuando = function (iso) {  // hoy · mañana · ayer · hace 3 días · en 5 días
    if (!iso || !MK.hoy) return MK.fecha(iso);
    var n = MK.dias(MK.hoy, String(iso).slice(0, 10));
    if (n === 0) return 'hoy'; if (n === 1) return 'mañana'; if (n === -1) return 'ayer';
    if (n < 0 && n > -8) return 'hace ' + (-n) + ' días'; if (n > 0 && n < 8) return 'en ' + n + ' días';
    return MK.fecha(iso);
  };
  /* días de trabajo: sin sábados, domingos ni feriados de Panamá (carnaval y Viernes Santo salen de la Pascua) */
  var FIJOS = ['01-01', '01-09', '05-01', '11-03', '11-04', '11-05', '11-10', '11-28', '12-08', '12-20', '12-25'], MOVIL = {};
  MK.laborable = function (iso) {
    var d = d12(iso), y = d.getFullYear(); if (d.getDay() % 6 === 0 || FIJOS.indexOf(iso.slice(5, 10)) >= 0) return false;
    if (!MOVIL[y]) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), t = h + l - 7 * m + 114,
      p = y + '-0' + Math.floor(t / 31) + '-' + ('0' + (t % 31 + 1)).slice(-2); MOVIL[y] = [MK.masDias(p, -47), MK.masDias(p, -2)]; }
    return MOVIL[y].indexOf(iso.slice(0, 10)) < 0;
  };
  MK.habiles = function (de, a) { var n = 0; de = String(de || '').slice(0, 10); if (!de) return 0; while (de < a && n < 99) { de = MK.masDias(de, 1); if (MK.laborable(de)) n++; } return n; };   /* cuántos han pasado */
  MK.dias = function (a, b) { return Math.round((d12(b) - d12(a)) / 86400000); };
  MK.masDias = function (iso, n) { var d = d12(iso); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  MK.lunes = function (iso) { var d = d12(iso); var w = (d.getDay() + 6) % 7; return MK.masDias(iso, -w); };
  /* api 3.74 · copias al instante (decisión del 28 oct, «como las cookies»): lo último que se vio de una lectura se guarda
     en este navegador y la pantalla abre con eso mientras llega lo nuevo. Cada copia lleva la versión, el ingreso
     (eco_login_t: cambia en cada PIN) y el día; si algo no coincide o tiene más de 12 h, se borra sola.
     La clave nunca lleva el PIN. No guarda nada que escriba ni datos de pago. Sin service workers. */
  var V_COPIA = '3.74';
  function ingreso() { try { return localStorage.getItem('eco_login_t') || ''; } catch (e) { return ''; } }
  MK.copia = {
    clave: function (fn, args) { return 'mk_c:' + fn + ':' + JSON.stringify(args || []); },
    leer: function (k) {
      try {
        var c = JSON.parse(localStorage.getItem(k) || 'null');
        if (!c || c.v !== V_COPIA || c.i !== ingreso() || c.d !== MK.hoyLocal() || Date.now() - c.t > 12 * 3600e3) { if (c) localStorage.removeItem(k); return null; }
        return c.x;
      } catch (e) { return null; }
    },
    guardar: function (k, x) {
      try { localStorage.setItem(k, JSON.stringify({ v: V_COPIA, i: ingreso(), d: MK.hoyLocal(), t: Date.now(), x: x })); }
      catch (e) { MK.copia.limpiar(); }   // sin espacio: se borran todas las copias y se sigue sin copia
    },
    /* al pintar una copia se levanta la cortina de entrada del módulo (no espera al servidor) */
    pintada: function () { try { if (window.ECOCARGA && ECOCARGA.listo) setTimeout(ECOCARGA.listo, 30); } catch (e) {} },
    limpiar: function () { try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && k.indexOf('mk_c:') === 0) localStorage.removeItem(k); } } catch (e) {} }
  };
  /* Lectura con copia: alLlegar(r, deCopia) se llama primero con la copia (si hay) y luego con lo nuevo,
     solo si cambió. Devuelve la promesa de lo nuevo (si falla y ya se ve la copia, avisa y no borra la pantalla). */
  MK.leerConCopia = function (fn, args, alLlegar) {
    var k = MK.copia.clave(fn, args.slice(1)), c = MK.copia.leer(k), j0 = c ? JSON.stringify(c) : null;
    if (c) { try { alLlegar(c, true); MK.copia.pintada(); } catch (e) { console.error(e); } }
    return MK.api.apply(null, [fn].concat(args)).then(function (r) {
      if (r && r.ok) MK.copia.guardar(k, r);
      if (!c) alLlegar(r, false);
      else if (JSON.stringify(r) !== j0) MK.suave(function () { alLlegar(r, false); });   // api 3.75: lo que cambió se funde
      return r;
    }, function (e) {
      if (c) { MK.aviso('Sin conexión: se ve lo último que se leyó'); return c; }
      throw e;
    });
  };
  /* api 3.75 · los datos nuevos entran suave: se repinta y solo lo que cambió (una cifra, una fila) se funde en su lugar.
     Se compara el texto de cada fila o tarjeta antes y después; lo que quedó igual no se toca. */
  var SEL_SUAVE = '[data-id],[data-clave],[data-et],[data-cod],[data-ref],.it,.row2,.paso,.kpi,.kk,tr,.card>h3';
  function llaveSuave(e, i) { return e.getAttribute('data-id') || e.getAttribute('data-clave') || e.getAttribute('data-et') || e.getAttribute('data-cod') || e.getAttribute('data-ref') || (e.tagName + ':' + (e.className || '') + ':' + i); }
  MK.suave = function (pintar) {
    var m = document.getElementById('main'), antes = {};
    if (!m) { pintar(); return; }
    [].forEach.call(m.querySelectorAll(SEL_SUAVE), function (e, i) { antes[llaveSuave(e, i)] = e.textContent; });
    pintar();
    var marcados = [];
    [].forEach.call(m.querySelectorAll(SEL_SUAVE), function (e, i) {
      if (antes[llaveSuave(e, i)] === e.textContent) return;
      if (e.parentElement && e.parentElement.closest('.mk-nuevo')) return;   // ya se funde su fila
      e.classList.add('mk-nuevo'); marcados.push(e);
    });
    setTimeout(function () { marcados.forEach(function (e) { e.classList.remove('mk-nuevo'); }); }, 450);
  };
  MK.hoyLocal = function () { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  MK.ahoraHM = function () { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  MK.ini = function (n) { var p = String(n || '').replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, ' ').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
  MK.param = function (k) { try { return new URLSearchParams(location.search).get(k) || ''; } catch (e) { return ''; } };
  MK.telWa = function (t) { var n = String(t || '').replace(/\D/g, ''); if (!n) return ''; if (n.length === 7 || n.length === 8) n = '507' + n; return n; };
  MK.TIPOS = { llamada: 'Llamada', visita: 'Visita', whatsapp: 'WhatsApp', correo: 'Correo', reunion: 'Reunión', nota: 'Nota', tarea: 'Tarea', sistema: 'Sistema' };
  MK.ETAPA_TAG = function (e) {
    var m = { 'Registrado': 't-gris', 'Formulario enviado': 't-info', 'Formulario recibido': 't-info', 'Propuesta enviada': 't-info',
      'En negociación': 't-warn', 'Contrato en proceso': 't-warn', 'Firmado': 't-ok', 'Pasado a cartera': 't-ok', 'Rechazado': 't-bad', 'Stand-by': 't-gris' };
    return '<span class="tag ' + (m[e] || 't-gris') + '">' + MK.esc(e === 'Pasado a cartera' ? 'Pasó a Clientes' : e || 'Registrado') + '</span>';
  };

  /* ── servidor ── */
  function irEntrada() { try { localStorage.removeItem(K_PIN); } catch (e) {} location.href = 'index.html'; }
  MK.api = function (fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    return new Promise(function (ok, mal) {
      var run = window.google && google.script && google.script.run;
      if (!run) { mal(new Error('Falta la conexión con el servidor (puente.js).')); return; }
      run.withSuccessHandler(function (r) {
        if (r && r.requiereLogin) { irEntrada(); return; }
        ok(r);
      }).withFailureHandler(function (e) { mal(e instanceof Error ? e : new Error(String((e && e.message) || e || 'Sin conexión'))); })[fn].apply(null, args);
    });
  };
  /* Llamada que avisa sola si falla. Devuelve la respuesta solo si ok. */
  MK.llamar = function (fn) {
    var a = arguments;
    return MK.api.apply(null, a).then(function (r) {
      if (!r || r.ok === false) { MK.aviso((r && r.error) || 'No se pudo completar.'); throw new Error((r && r.error) || 'Error'); }
      return r;
    }, function (e) { MK.aviso(e.message || 'Sin conexión'); throw e; });
  };
  MK.cambio = function (detalle) { try { window.dispatchEvent(new CustomEvent('mk:cambio', { detail: detalle || {} })); } catch (e) {} refrescarBase(); };

  /* ── piezas de interfaz ── */
  MK.aviso = function (t) {
    if (window.EcovsaAurora?.avisar?.(t)) return;
    var e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; document.body.appendChild(e); }
    e.textContent = t; e.classList.add('si'); clearTimeout(MK.aviso._t); MK.aviso._t = setTimeout(function () { e.classList.remove('si'); }, 3200);
  };
  MK.hoja = function (html, op) {
    var h = document.getElementById('hoja'); if (!h) { h = document.createElement('div'); h.id = 'hoja'; h.className = 'hoja'; h.onclick = function (e) { if (e.target === h) MK.cerrarHoja(); }; document.body.appendChild(h); }
    h.innerHTML = '<div class="cuerpo' + (op && op.ancha ? ' ancha' : '') + '" role="dialog" aria-modal="true">' + html + '</div>'; h.classList.add('si');
    var f = h.querySelector('[autofocus]'); if (f) setTimeout(function () { f.focus(); }, 60);
    return h.firstChild;
  };
  MK.cerrarHoja = function () { var h = document.getElementById('hoja'); if (!h) return; h.querySelectorAll('button:disabled').forEach(function (b) { if (b._t != null) MK.ocupado(b, false); }); h.classList.remove('si'); };   // 3.246: al cerrar se suelta la espera («Guardando…» se quedaba tapando la pantalla)
  /* ── el correo que sale: la hoja entra en su sobre, el sobre se cierra y se va cuando el servidor confirma que lo aceptó.
     Si no sale, el sobre se vuelve a abrir y dice por qué. o: { titulo, para, copia, manda(): promesa, otro(): salida alterna, seguir, queda } ── */
  MK.NOREPLY = 'noreply@ecovsaapp.com';
  MK.saleCorreo = function (caja, o) {
    evCss(); var Q = false; try { Q = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var S = 'cubic-bezier(.22,1,.36,1)';
    caja.innerHTML = '<div class="ev-o" role="status" aria-live="polite"><div class="ev-s" aria-hidden="true"><svg class="ev-r" viewBox="0 0 320 190"><path pathLength="1" d="M170 112C205 128 236 92 300 18"/></svg><div class="ev-b"><i class="ev-at"></i><i class="ev-a"></i><div class="ev-p"><img alt="" src="espera-emblema.png"><u></u><u></u><u></u></div><i class="ev-f"></i><i class="ev-f2"></i><img class="ev-l" alt="" src="espera-emblema.png"></div><span class="ev-k">' + MK.ic('check', 30) + '</span></div>' +
      '<b class="ev-t">' + MK.esc(o.titulo || 'Enviando el correo…') + '</b><p class="ev-d">Para ' + MK.esc(o.para) + (o.copia ? ' · con copia a ti' : '') + '</p><div class="pie ev-pie"></div></div>';
    var q = function (c) { return caja.querySelector(c); }, b = q('.ev-b'), a = q('.ev-a'), p = q('.ev-p'), l = q('.ev-l'), k = q('.ev-k'), r = q('.ev-r path'), pie = q('.ev-pie');
    var an = function (el, f, t, e) { if (Q || !el.animate) { var u = f[f.length - 1]; for (var x in u) if (x !== 'offset' && x !== 'easing') el.style[x] = u[x]; return Promise.resolve(); } return el.animate(f, { duration: t, easing: e || S, fill: 'forwards' }).finished.catch(function () {}); };
    var cierra = function () { return an(p, [{ transform: 'translateY(-76px)' }, { transform: 'translateY(0)' }], 620).then(function () { setTimeout(function () { a.style.zIndex = 5; }, Q ? 0 : 190); return an(a, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], 420, 'ease-in-out'); }).then(function () { return an(l, [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'scale(1)' }], 260); }); };
    var abre = function () { an(l, [{ opacity: 1 }, { opacity: 0 }], 160); setTimeout(function () { a.style.zIndex = 1; }, Q ? 0 : 170); return an(a, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], 360, 'ease-in-out').then(function () { return an(p, [{ transform: 'translateY(0)' }, { transform: 'translateY(-76px)' }], 420); }); };
    return new Promise(function (listo) {
      var ve = function () {
        pie.innerHTML = ''; var pr = Promise.resolve().then(o.manda).then(function (x) { if (!x || !x.ok) throw new Error((x && x.error) || 'el servidor no lo confirmó'); return x; }); pr.catch(function () {});
        cierra().then(function () { b.classList.add('es'); return pr; }).then(function (x) {
          b.classList.remove('es'); an(r, [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: .4, opacity: 1, offset: .45 }, { strokeDashoffset: 0, opacity: 0 }], 900, 'ease-out');
          return an(b, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-12px,7px) rotate(-3deg)', opacity: 1, offset: .24, easing: 'cubic-bezier(.5,0,.75,0)' }, { transform: 'translate(136px,-98px) rotate(9deg) scale(.36)', opacity: 0 }], 820, 'ease-out').then(function () {
            q('.ev-t').textContent = o.hecho || 'Correo enviado'; q('.ev-d').textContent = 'A ' + [].concat(x.para || o.para).join(', ') + (x.copia ? ' · te llegó una copia a ' + x.copia : o.copia ? ' · te llega una copia' : '') + (x.hora ? ' · ' + x.hora : '');
            return an(k, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)' }], 340);
          }).then(function () { if (!o.queda) { pie.innerHTML = '<button type="button" class="btn pri">Listo</button>'; var f = function () { if (caja.contains(pie)) MK.cerrarHoja(); }; pie.firstChild.onclick = f; setTimeout(function () { if (caja.querySelector('.ev-pie') === pie) f(); }, 3600); } listo(x); });
        }).catch(function (e) {
          b.classList.remove('es'); abre(); q('.ev-t').textContent = 'El correo no salió'; q('.ev-d').textContent = String(e && e.message || 'Sin conexión') + '. No se perdió nada: puedes intentarlo otra vez.';
          pie.innerHTML = (o.otro ? '<button type="button" class="btn" data-e="o">Abrir en mi correo</button>' : '') + (o.seguir ? '<button type="button" class="btn" data-e="s">' + MK.esc(o.seguir) + '</button>' : o.queda ? '' : '<button type="button" class="btn" data-e="c">Cerrar</button>') + '<button type="button" class="btn pri" data-e="r">Reintentar</button>';
          pie.onclick = function (z) { var t = z.target.closest('[data-e]'); t = t && t.getAttribute('data-e'); if (!t) return; pie.onclick = null; if (t === 'r') { q('.ev-t').textContent = o.titulo || 'Enviando el correo…'; q('.ev-d').textContent = 'Para ' + o.para; ve(); } else if (t === 'o') { o.otro(); listo(null); } else if (t === 's') listo(null); else MK.cerrarHoja(); };
        });
      };
      ve();
    });
  };
  function evCss() {
    if (document.getElementById('ev-css')) return; var s = document.createElement('style'); s.id = 'ev-css';
    s.textContent = '.ev-o{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;padding:4px 0 0}.ev-s{position:relative;width:320px;max-width:100%;height:190px;perspective:760px}.ev-b{position:absolute;left:calc(50% - 78px);top:80px;width:156px;height:100px;filter:drop-shadow(0 9px 14px color-mix(in srgb,var(--tm-navy) 20%,transparent))}.ev-b>*{position:absolute}.ev-b.es{animation:ev-es 1.5s ease-in-out infinite alternate}@keyframes ev-es{to{transform:translateY(-5px)}}' +
      '.ev-at{inset:0;border-radius:9px;background:color-mix(in srgb,var(--tm-azul) 46%,var(--tm-tarjeta))}.ev-a{left:0;right:0;top:0;height:62px;z-index:1;border-radius:9px 9px 0 0;background:color-mix(in srgb,var(--tm-azul) 62%,var(--tm-tarjeta));clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transform:rotateX(180deg)}' +
      '.ev-p{left:13px;right:13px;bottom:7px;height:88px;z-index:2;display:grid;align-content:start;gap:7px;padding:10px 12px;border-radius:6px;background:var(--tm-tarjeta);box-shadow:0 0 0 1px var(--tm-linea);transform:translateY(-76px)}.ev-p img{width:20px;height:20px;object-fit:contain}.ev-p u{height:5px;border-radius:3px;background:var(--tm-linea2);box-shadow:inset 0 0 0 9px color-mix(in srgb,var(--tm-navy2) 13%,transparent)}.ev-p u:nth-of-type(2){width:82%}.ev-p u:nth-of-type(3){width:56%}' +
      '.ev-f{inset:0;z-index:3;border-radius:9px;background:color-mix(in srgb,var(--tm-azul) 20%,var(--tm-tarjeta));clip-path:polygon(0 0,50% 56%,100% 0,100% 100%,0 100%)}.ev-f2{inset:0;z-index:4;border-radius:9px;background:color-mix(in srgb,var(--tm-azul) 12%,var(--tm-tarjeta));clip-path:polygon(0 100%,50% 50%,100% 100%)}.ev-l{left:60px;top:42px;width:36px;height:36px;z-index:6;padding:4px;border-radius:50%;background:var(--tm-tarjeta);box-shadow:0 1px 4px color-mix(in srgb,var(--tm-navy) 26%,transparent);opacity:0;object-fit:contain}' +
      '.ev-r{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.ev-r path{fill:none;stroke:color-mix(in srgb,var(--tm-azul) 55%,var(--tm-tarjeta));stroke-width:2;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0}.ev-k{position:absolute;left:50%;top:84px;margin-left:-34px;width:68px;height:68px;display:grid;place-items:center;border-radius:50%;background:var(--tm-ok-bg);color:var(--tm-verde);opacity:0}.ev-k svg{stroke-width:2.4}' +
      '.ev-t{margin-top:8px;font-size:18px;font-weight:700;letter-spacing:-.01em;color:var(--tm-navy2)}.ev-d{margin:5px 0 0;max-width:46ch;font-size:14px;line-height:1.45;color:var(--tm-gris);overflow-wrap:anywhere}.ev-o .pie{width:100%;min-height:42px;justify-content:center}.nr{display:grid;gap:7px;margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--tm-papel);box-shadow:inset 0 0 0 1px var(--tm-linea);font-size:13px;color:var(--tm-gris)}.nr[hidden],.nr [hidden]{display:none}.nr button{border:0;background:none;padding:6px 0;font:700 13px var(--tm-letra);color:var(--tm-navy2);text-decoration:underline;text-underline-offset:3px;cursor:pointer}.nr #nr-i{display:grid;gap:4px}.nr #nr-i[hidden]{display:none}.nr small{color:var(--tm-gris)}.nr .chk{font-size:14px;color:var(--tm-tinta)}.nr .chk span{min-width:0;overflow-wrap:anywhere}@media(prefers-reduced-motion:reduce){.ev-b.es{animation:none}}';
    document.head.appendChild(s);
  }
  /* lo que se ofrece al mandar un enlace por correo: sale desde noreply y, de fábrica, con copia para quien lo manda */
  MK.nrHtml = function () {
    evCss(); var c = (MK.usuario && MK.usuario.correo) || '';
    return '<div class="nr" id="nr" hidden><label class="chk"><input type="checkbox" id="nr-c" checked onchange="var i=document.getElementById(\'nr-i\');if(i)i.hidden=!this.checked||i.dataset.ya===\'1\'"><span>Me llega una copia' + (c ? ' a <b id="nr-b">' + MK.esc(c) + '</b> <button type="button" class="h-ln" onclick="var i=document.getElementById(\'nr-i\');i.hidden=false;i.dataset.ya=\'0\';i.firstChild.focus();this.remove()">Cambiar</button>' : '') + '</span></label>' +
      '<div id="nr-i" data-ya="' + (c ? 1 : 0) + '"' + (c ? ' hidden' : '') + '><input class="in" id="nr-m" type="email" autocomplete="email" value="' + MK.esc(c) + '" placeholder="Tu correo de ECOVSA" aria-label="Tu correo"><small>' + (c ? '' : 'Se escribe una sola vez; ') + 'ahí te llega la copia y lo que responda el cliente.</small></div>' +
      '<span>Sale desde ' + MK.NOREPLY + ', sin abrir Outlook. Si el cliente responde, su respuesta te llega a ti.</span></div>';
  };
  /* lo que se eligió: { copia, mio } o { error } si falta el correo */
  MK.nrLee = function () {
    var cp = document.getElementById('nr-c').checked, m = document.getElementById('nr-m').value.trim(), ya = (MK.usuario && MK.usuario.correo) || '';
    if (cp && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(m || ya)) return { error: 'Escribe tu correo para mandarte la copia, o quita la marca.' };
    return { copia: cp, mio: m && m !== ya ? m : '' };
  };
  MK.nrYa = function (m) { if (!m || !MK.usuario) return; MK.usuario.correo = m; if (MK.base && MK.base.usuario) MK.base.usuario.correo = m; };
  MK.lado = function (html) {
    var l = document.getElementById('mk-lado'); if (!l) { l = document.createElement('aside'); l.id = 'mk-lado'; l.className = 'lado'; document.body.appendChild(l); }
    l.innerHTML = '<button class="btn gh sm cerrar" onclick="MK.cerrarLado()" aria-label="Cerrar">' + MK.ic('x', 16) + '</button>' + html; l.classList.add('si'); l.scrollTop = 0; return l;
  };
  MK.cerrarLado = function () { var l = document.getElementById('mk-lado'); if (l) l.classList.remove('si'); };
  MK.confirmar = function (texto, alAceptar, op) {
    op = op || {};
    if (window.EcovsaAurora?.confirmar?.({titulo:op.titulo || '¿Seguro?', mensaje:texto, boton:op.boton || 'Sí, continuar', peligro:op.peligro}, function(ok) { if (ok) alAceptar(); })) return;
    MK.hoja('<h2>' + MK.esc(op.titulo || '¿Seguro?') + '</h2><p class="muted" style="margin-top:6px;white-space:pre-wrap">' + MK.esc(texto) + '</p>' +
      '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn ' + (op.peligro ? 'bad' : 'pri') + '" id="mk-si">' + MK.esc(op.boton || 'Sí, continuar') + '</button></div>');
    document.getElementById('mk-si').onclick = function () { MK.cerrarHoja(); alAceptar(); };
  };
  /* api 3.121a · espera: la línea de arriba y la pantalla en blanco; pasado 1 s, el emblema con el mensaje (el tiempo lo lleva el CSS: .mk-esp-msg).
     Cuando llegan los datos entra la Cascada (cascadaAlEntrar). */
  MK.cargando = function (el, t) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el) return;
    var lg = ''; try { lg = window.ECOCARGA && ECOCARGA.logo ? ECOCARGA.logo(24, { gira: true }) : ''; } catch (e) { lg = ''; }
    el.innerHTML = '<div class="cargando mk-esp" data-eco="1" role="status" aria-live="polite">' +
      '<div class="mk-esp-msg">' + lg + '<span>' + MK.esc(t || 'Cargando…') + '</span></div></div>';
  };
  /* api 3.121a · al pasar el puntero (o enfocar) un enlace del módulo se adelanta la descarga de esa pantalla */
  (function () {
    var vistos = {};
    function adelantar(e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var h = a.getAttribute('href') || '';
      if (!/^(Mer[A-Za-z]*|Alta|Mercadeo)\.html(\?|$)/.test(h) || vistos[h] || h.indexOf('#') > -1) return;
      vistos[h] = 1;
      try { var l = document.createElement('link'); l.rel = 'prefetch'; l.href = h; document.head.appendChild(l); } catch (x) {}
    }
    document.addEventListener('pointerover', adelantar, { passive: true });
    document.addEventListener('focusin', adelantar);
  })();
  MK.vacio = function (t) { return '<div class="vacio">' + MK.esc(t) + '</div>'; };
  MK.error = function (el, t) {
    if (typeof el === 'string') el = document.getElementById(el); if (!el) return;
    t = String(t || 'No se pudo cargar.').replace(/^Sin conexión: (?=.)/, 'No se pudo abrir. ');
    var R = window.EcoReintento, solo = R && R.esRed(t);   /* 3.225 · si fue la conexión o el servidor, vuelve a cargar solo */
    el.innerHTML = '<div class="aviso rj">' + MK.esc(t) + ' <a href="#" onclick="location.reload();return false">Reintentar</a>' + (solo ? ' <small data-eco-reint aria-live="off" style="display:block;margin-top:4px"></small>' : '') + '</div>';
    if (solo) R.vigila();
  };
  /* api 3.13: ir al catálogo de «Planes y tarifas» y volver a la propuesta.
     volver = la página de donde se sale (relativa, Mer*.html); de = el nombre que se ve en «← Volver a la propuesta de …».
     Al crear el artículo, «Volver y agregarlo» regresa a «volver» con &agregar=<id>. */
  MK.enlaceCatalogo = function (volver, de) {
    return 'MerTarifario.html?volver=' + encodeURIComponent(volver || '') + (de ? '&de=' + encodeURIComponent(de) : '') + '#catalogo';
  };
  /* quita de la dirección los parámetros ya atendidos (así, al recargar, no se repite) */
  MK.quitarParam = function (claves) {
    try { var u = new URL(location.href); [].concat(claves).forEach(function (k) { u.searchParams.delete(k); }); history.replaceState(history.state, '', u.pathname.split('/').pop() + (u.search || '') + (u.hash || '')); } catch (e) {}
  };
  /* api 3.15 · ruta tipo carpetas (como el explorador de Windows).
     partes: [{t:'Clientes', href:'MerClientes.html'}, {t:'CUENTA'}, {t:'NOMBRE'}] · la última es donde estás (verde).
     {t, attr:'data-volver'} = enlace sin href que la pantalla atiende por su cuenta. */
  MK.ruta = function (partes) {
    var CARP = '<svg class="rc" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.4l2 2h8.6A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/></svg>';
    var SEP = '<svg class="sp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    var ult = partes.length - 1;
    return '<nav class="ruta" aria-label="Ruta">' + CARP + partes.map(function (p, i) {
      if (i === ult) return '<span class="act" aria-current="page">' + MK.esc(p.t) + '</span>';
      if (p.href) return '<a href="' + MK.esc(p.href) + '">' + MK.esc(p.t) + '</a>';
      if (p.attr) return '<a ' + p.attr + ' role="button" tabindex="0">' + MK.esc(p.t) + '</a>';
      return '<span class="txt">' + MK.esc(p.t) + '</span>';
    }).join(SEP) + '</nav>';
  };
  /* ir a otra página: desde una carpeta (marco) lo hace la página de afuera */
  MK.ve = function (u) { if (MARCO) parent.postMessage({ arc: 'ir', u: u }, location.origin === 'null' ? '*' : location.origin); else location.href = u; };
  MK.irOportunidad = function (cod, h) { MK.ve(ANTES ? 'MerOportunidad.html?id=' + encodeURIComponent(cod) + (h ? '#' + h : '') : 'MerOportunidades.html#c=' + encodeURIComponent(cod) + (h ? '&h=' + h : '')); };
  MK.irCliente = function (id, h) { MK.ve(ANTES ? 'MerCliente.html?id=' + encodeURIComponent(id) + (h ? '#' + h : '') : 'MerClientes.html#c=' + encodeURIComponent(id) + (h ? '&h=' + h : '')); };
  MK.ocupado = function (btn, si, texto) {
    window.EcovsaAurora?.ocupado?.(btn, si, texto);
    if (!btn) return; if (si) { btn._t = btn.innerHTML; btn._mw = btn.style.minWidth; btn.style.minWidth = btn.offsetWidth + 'px'; btn.disabled = true; btn.innerHTML = MK.esc(texto || 'Guardando…'); } else { btn.disabled = false; if (btn._mw !== undefined) { btn.style.minWidth = btn._mw; delete btn._mw; } if (btn._t) btn.innerHTML = btn._t; }
  };

  /* ── barra y menú ── */
  function contador(p) {
    var c = (MK.base && MK.base.contadores) || {};
    if (p.b === 'oportunidades') return c.excedidas ? '<span class="n">' + c.excedidas + '</span>' : (c.oportunidades ? '<span class="n g">' + c.oportunidades + '</span>' : '');
    if (p.b === 'agenda') { var n = (c.tareasHoy || 0) + (c.atrasadas || 0); return n ? '<span class="n' + (c.atrasadas ? '' : ' g') + '">' + n + '</span>' : ''; }
    if (p.b === 'compras') return c.compras ? '<span class="n g">' + c.compras + '</span>' : '';
    if (p.b === 'encuestas') return c.encuestas ? '<span class="n g" title="Encuestas que ya toca enviar y respuestas que piden atención">' + c.encuestas + '</span>' : '';   // api 3.16
    if (p.b === 'suspensiones') { var t = (c.suspensiones || 0) + (c.docsPorRevisar || 0); return t ? '<span class="n" title="Suspensiones que pidió Cobros y documentos que subieron los clientes">' + t + '</span>' : ''; }
    return '';
  }
  function menuHtml(pag) {
    return PAGINAS.map(function (p) {
      if (p.g) return '<div class="grp">' + p.g + '</div>';
      if (p.oculto && p.id !== pag) return '';
      if (p.id === 'compras' && p.id !== pag && MK.usuario && /^(admin|gerente|mercadeo)$/.test(MK.usuario.rol || '')) return '';   // api 3.189: está en Finanzas
      if (p.g === 'ADMINISTRATIVO' && MK.usuario && /^(admin|gerente|mercadeo)$/.test(MK.usuario.rol || '')) return '';
      if (p.oculto) return '<a class="on" aria-current="page" style="cursor:default" title="Estás aquí">' + MK.ic(p.i, 17) + MK.esc(p.n) + '</a>';   // api 3.15: marcada y sin enlace (antes abría la pantalla sin decir cuál)
      if (p.accion === 'captura' && MK.usuario && MK.usuario.rol === 'gerente') return '';
      var href = p.f ? ' href="' + p.f + '"' : (p.accion === 'novedades' ? ' onclick="MK.novedades();return false"' : ' onclick="MK.captura();return false"');
      return '<a' + href + ' class="' + (p.id === pag ? 'on' : '') + '">' + MK.ic(p.i, 17) + MK.esc(p.n) + contador(p) + '</a>';
    }).join('') + '<div class="pie">¿Buscas la pantalla anterior? <a href="Alta.html">Abrir Alta</a>' + vistaPie() + '</div>' + botonOcultar();
  }
  /* api 3.75 · marco quieto, fundido corto y datos que entran suave (ver MK.suave y mercadeo-kit.css) */
  /* api 3.74 · base sin esperar, copias al instante y Cascada (ver MK.copia y cascadaAlEntrar) */
  /* api 3.73 · «Ocultar el menú solo»: encendido, el menú queda como una franja de íconos y se abre al pasar el ratón.
     Es un gusto de cada persona: se guarda en este navegador (nada delicado). En el celular no aplica. */
  var K_OCULTAR = 'mk_menu_oculto';
  function menuOculto() { try { return localStorage.getItem(K_OCULTAR) === '1'; } catch (e) { return false; } }
  function botonOcultar() { var on = menuOculto(); return '<button type="button" class="oc373" aria-pressed="' + on + '" onclick="MK.ocultarMenu(this)" title="Encendido, el menú queda como íconos y se abre al pasar el ratón">' + MK.ic('menu', 17) + '<span>Ocultar el menú solo</span><span class="sw" aria-hidden="true"></span></button>'; }
  MK.ocultarMenu = function (b) {
    var on = !menuOculto(); try { localStorage.setItem(K_OCULTAR, on ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('mk-oculto', on); if (b) { b.setAttribute('aria-pressed', String(on)); b.blur(); }
  };
  /* la carpeta de un cliente o de una oportunidad, dentro de su lista (archivador.js) */
  if (MARCO) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'), h = a && a.getAttribute('href'); if (!h || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || !/^(Mer\w*|Mercadeo)\.html/.test(h)) return;
    e.preventDefault(); MK.ve(h);
  });
  function pintarBarra(pag) {
    if (MARCO) return;
    var sb = document.getElementById('sysbar');
    if (sb) {
      var u = MK.usuario || { nombre: '' };
      /* 3.245 · la barra se vuelve a pintar cuando llegan los datos: lo que ya se estaba escribiendo en el buscador se conserva */
      var qA = document.getElementById('mk-q'), antes = qA && { v: qA.value, foco: document.activeElement === qA, abre: qA.parentNode.classList.contains('abre') };
      sb.className = 'sysbar';
      sb.innerHTML = '<button class="ham" onclick="MK.menuCel()" aria-label="Menú">' + MK.ic('menu', 22) + '</button>' +
        '<div class="lg"></div><div class="mk"><b>ECOVSA</b><span>Sistema de operaciones</span></div><div class="sep"></div><span class="mod">Mercadeo</span>' +
        '<div class="sp"></div><div class="srch">' + MK.ic('buscar', 15) + '<input id="mk-q" placeholder="Buscar cliente, prospecto, RUC…" autocomplete="off"><div class="res" id="mk-res" hidden></div></div>' +
        (u.rol === 'gerente' ? '' : '<button class="cap" onclick="MK.captura()" title="Captura rápida (tecla N)">') + (u.rol === 'gerente' ? '' : MK.ic('mas', 15) + '<span class="tx">Captura</span></button>') +
        '<div class="us" role="button" tabindex="0" title="Tu usuario" onclick="window.TemaECOVSA&&TemaECOVSA.menuUsuario(this,MK.usuario)"><span>' + MK.esc(u.nombre) + '</span><div class="av">' + MK.esc(MK.ini(u.nombre)) + '</div></div>';
      /* api 3.38: sin botón «Módulos»; el emblema ya lleva a los módulos */
      var q = document.getElementById('mk-q'); q.oninput = buscar; q.onkeydown = teclasBusqueda;
      q.onfocus = function () { if (q.value.trim().length >= 2) buscar(); };
      /* 3.241 · en el celular solo cabe la lupa: al tocarla el buscador se abre a lo ancho de la barra */
      var caja = q.parentNode; caja.insertAdjacentHTML('beforeend', '<button type="button" class="srch-x" aria-label="Cerrar el buscador">' + MK.ic('x', 18) + '</button>');
      caja.addEventListener('click', function (e) { if (e.target.closest('.srch-x')) return cierraBusqueda(true); if (e.target.closest('.res')) return; if (q.offsetWidth < 90) caja.classList.add('abre'); q.focus(); });
      if (antes && (antes.v || antes.foco)) {
        q.value = antes.v; if (antes.abre) caja.classList.add('abre');
        if (antes.foco) q.focus();
      }
      if (!buscarLigado) {
        buscarLigado = true;
        document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.srch')) cierraBusqueda(); });
        /* tocar dentro de una carpeta abierta (va en su propio marco) también cierra la lista */
        window.addEventListener('blur', function () { setTimeout(function () { var a = document.activeElement; if (a && a.tagName === 'IFRAME') cierraBusqueda(); }, 0); });
      }
    }
    var nv = document.getElementById('mnav'); if (nv) nv.innerHTML = menuHtml(pag);
    document.body.classList.toggle('mk-oculto', menuOculto());
    viste();
  }
  /* 3.239 · la barra y el menú salen ya vestidos (emblema, botón de módulo, riel): entre una pantalla y otra del módulo no cambia nada a la vista */
  function viste() { try { if (window.TemaECOVSA) TemaECOVSA.revisar(); if (window.EcovsaAurora && EcovsaAurora.vestir) EcovsaAurora.vestir(); if (window.EcovsaAgendaPantallas) EcovsaAgendaPantallas.vestir(); } catch (e) { console.error(e); } }
  MK.menuCel = function () {
    var m = document.getElementById('mk-menu');
    if (!m) { m = document.createElement('div'); m.id = 'mk-menu'; m.className = 'menu-cel'; m.onclick = function (e) { if (e.target === m) m.classList.remove('si'); }; document.body.appendChild(m); }
    m.innerHTML = '<nav class="mnav">' + menuHtml(MK._pag) + '<div class="pie"><a href="index.html">← Volver a los módulos</a></div></nav>'; m.classList.add('si');
  };
  function refrescarBase() {
    MK.api('api_crmBase', MK.pin).then(function (b) { if (b && b.ok) { MK.base = b; var nv = document.getElementById('mnav'); if (nv) { nv.innerHTML = menuHtml(MK._pag); viste(); } } }, function () {});
  }

  /* ── búsqueda global ── */
  var tBus = null, resBus = [], selBus = -1, nBus = 0, buscarLigado = false, abreAlLlegar = false;
  function cierraBusqueda(limpia) {
    var q = document.getElementById('mk-q'), r = document.getElementById('mk-res'); clearTimeout(tBus); nBus++;
    if (r) r.hidden = true;
    if (q) { q.parentNode.classList.remove('abre'); if (limpia) { q.value = ''; resBus = []; q.blur(); } }
  }
  /* 3.245 · las palabras valen en cualquier orden y sin tildes. El servidor busca la frase tal cual: si son varias palabras
     se le pide además la más larga y aquí se dejan los que las tienen todas. */
  function palabras(t) { return String(t || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(S\.?\s?A\.?|INC|CORP|CORPORACION)(?![A-Z0-9])/g, ' ').split(/[^A-Z0-9]+/).filter(Boolean); }
  function pideBusqueda(q) {
    var w = palabras(q), larga = w.slice().sort(function (a, b) { return b.length - a.length; })[0] || '';
    var l = [MK.api('api_crmBuscar', MK.pin, q)];
    if (w.length > 1 && larga.length > 2 && !/[\d@]/.test(q)) l.push(MK.api('api_crmBuscar', MK.pin, larga));
    return Promise.all(l).then(function (rs) {
      var ya = {}, orden = { cliente: 0, oportunidad: 1, contacto: 2 }, mal = rs.filter(function (x) { return !x || x.ok === false; })[0];
      if (mal) throw new Error(mal.error || 'Sin respuesta');
      return rs.reduce(function (todo, x, i) {
        return todo.concat((x.resultados || []).filter(function (z) {
          var k = z.tipo + '|' + z.id + '|' + z.nombre; if (ya[k]) return false;
          if (i) { var n = palabras(z.nombre + ' ' + z.detalle).join(' '); if (!w.every(function (p) { return n.indexOf(p) >= 0; })) return false; }
          return (ya[k] = true);
        }));
      }, []).sort(function (a, b) { return orden[a.tipo] - orden[b.tipo]; });
    });
  }
  function buscar() {
    var q = document.getElementById('mk-q').value.trim(), r = document.getElementById('mk-res');
    clearTimeout(tBus); var n = ++nBus; resBus = []; selBus = -1; abreAlLlegar = false;
    if (q.length < 2) { r.hidden = true; return; }
    r.hidden = false; r.innerHTML = '<div class="vac">Buscando…</div>';
    if (palabras(q).join('').length < 2) { r.innerHTML = '<div class="vac">Escribe un poco más del nombre.</div>'; return; }
    tBus = setTimeout(function () {
      pideBusqueda(q).then(function (l) {
        if (n !== nBus) return;   // ya se escribió otra cosa o se cerró
        resBus = l; selBus = -1;
        if (!resBus.length) { r.innerHTML = '<div class="vac">Nada con «' + MK.esc(q) + '». <a href="#" onclick="MK._creaDeBusqueda();return false">Crear prospecto</a></div>'; return; }
        r.innerHTML = resBus.map(function (z, i) {
          var ic = z.tipo === 'cliente' ? 'edificio' : z.tipo === 'oportunidad' ? 'embudo' : 'persona';
          return '<a href="#" data-i="' + i + '" onclick="MK._abrirRes(' + i + ');return false">' + MK.ic(ic, 16) + '<span><b>' + MK.esc(z.nombre) + '</b><small>' +
            (z.tipo === 'cliente' ? 'Cliente' : z.tipo === 'oportunidad' ? 'Prospecto' : 'Contacto') + (z.detalle ? ' · ' + MK.esc(z.detalle) : '') + '</small></span></a>';
        }).join('');
        if (abreAlLlegar) MK._abrirRes(0);
      }).catch(function () { if (n === nBus) r.innerHTML = '<div class="vac">No se pudo buscar. Prueba otra vez.</div>'; });
    }, 250);
  }
  function teclasBusqueda(e) {
    if (e.key === 'Escape') { e.stopPropagation(); cierraBusqueda(true); return; }
    var r = document.getElementById('mk-res'); if (r.hidden) return;
    if (e.key === 'Enter') { e.preventDefault(); if (resBus.length) MK._abrirRes(selBus < 0 ? 0 : selBus); else abreAlLlegar = true; return; }   // Enter antes de que llegue la respuesta: abre el primero al llegar
    if (resBus.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); selBus = (selBus + (e.key === 'ArrowDown' ? 1 : -1) + resBus.length) % resBus.length;
      [].forEach.call(r.querySelectorAll('a'), function (a, i) { a.classList.toggle('on', i === selBus); }); }
  }
  MK._creaDeBusqueda = function () { var t = document.getElementById('mk-q').value; cierraBusqueda(true); MK.captura({ empresa: t }); };
  MK._abrirRes = function (i) {
    var z = resBus[i]; if (!z) return;
    cierraBusqueda(true);
    if (z.tipo === 'cliente') MK.irCliente(z.id);
    else if (z.tipo === 'oportunidad') MK.irOportunidad(z.id);
    else if (z.refTipo === 'cli') MK.irCliente(z.id); else MK.irOportunidad(z.id);
  };

  /* ── opciones de chip ── */
  function chips(nombre, opciones, valor) {
    return '<div class="row w" data-chips="' + nombre + '">' + opciones.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o;
      return '<button type="button" class="chip' + (v === valor ? ' on' : '') + '" data-v="' + MK.esc(v) + '">' + t + '</button>';
    }).join('') + '</div>';
  }
  function activarChips(raiz) {
    [].forEach.call(raiz.querySelectorAll('[data-chips]'), function (g) {
      g.onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; [].forEach.call(g.querySelectorAll('.chip'), function (c) { c.classList.toggle('on', c === b); }); if (g._cambio) g._cambio(b.getAttribute('data-v')); };
    });
  }
  function valorChips(raiz, nombre) { var b = raiz.querySelector('[data-chips="' + nombre + '"] .chip.on'); return b ? b.getAttribute('data-v') : ''; }
  MK.chips = chips; MK.activarChips = activarChips; MK.valorChips = valorChips;
  var TIPOS_PASO = [['llamada', MK.ic('llamada', 14) + ' Llamar'], ['whatsapp', MK.ic('whatsapp', 14) + ' WhatsApp'], ['correo', MK.ic('correo', 14) + ' Correo'], ['visita', MK.ic('visita', 14) + ' Visita'], ['reunion', MK.ic('reunion', 14) + ' Reunión']];
  MK.TIPOS_PASO = TIPOS_PASO;

  /* ── captura rápida (Nueva oportunidad · opción C) ── */
  /* api 3.11: lo primero es el tipo — micro (captura rápida), cuenta con sedes o visita única.
     api 3.13: «gran generador» ya no es un tipo: es una etiqueta interna por volumen (100 kg al mes o más, sumando sedes). */
  /* api 3.62 · Nueva oportunidad (maqueta Oportunidades, aprobada el 28 oct): servicio recurrente o servicio especial.
     Mercadeo registra la empresa y al solicitante; el resto lo completa el cliente en su formulario, que se envía por
     WhatsApp o correo, o Mercadeo lo completa en el momento (el mismo formulario) si ya tiene los datos.
     La licitación llega con su propia pestaña (parte 4). La cuenta con sedes se sigue armando desde la ficha.
     api 3.65 · Licitaciones 4a: tercer tipo «Licitación». Pide lo del acto (entidad, n.º, qué se licita, modalidad, entrega,
     precio de referencia, enlace); no lleva solicitante ni formulario. Queda en la pestaña Licitaciones, fuera del Embudo. */
  MK.captura = function (pre) {
    pre = pre || {};
    var aj = (MK.base && MK.base.ajustes) || {}, esc = MK.esc, URL0 = '';
    MK.api('api_urlApp').then(function (u) { if (typeof u === 'string') URL0 = u; }, function () {});
    var TIPOS = [['rec', 'Servicio recurrente', 'Con contrato, una sede o varias.'], ['unica', 'Servicio especial', 'Una sola vez: limpieza, cierre, fármacos vencidos.'], ['lic', 'Licitación', 'Un acto público de PanamaCompra.']];
    var MODAL = ['Licitación pública', 'Licitación por mejor valor', 'Contratación menor', 'Procedimiento excepcional', 'Convenio marco'];
    var ENVIO = [['whatsapp', MK.ic('whatsapp', 14) + ' Por WhatsApp', 'El cliente lo llena desde su celular.'], ['correo', MK.ic('correo', 14) + ' Por correo', 'Llega al correo del solicitante.'],
      ['ahora', MK.ic('lapiz', 14) + ' Completar ahora', 'Ya tengo los datos: abro el mismo formulario.'], ['despues', MK.ic('reloj', 14) + ' Más tarde', 'Se envía desde la ficha.']];
    var S = { tipo: pre.licitacion ? 'lic' : pre.tipoServicio === 'VISITA UNICA' ? 'unica' : 'rec', envio: 'whatsapp', cli: pre.clienteId ? { id: pre.clienteId, nombre: pre.empresa || '' } : null, forzar: false, editado: false };
    var waNum = function (v) { var n = String(v || '').replace(/[^0-9]/g, ''); return /^6\d{7}$/.test(n) ? '507' + n : /^5076\d{7}$/.test(n) ? n : ''; };
    var h = MK.hoja('<h2>Nuevo prospecto</h2><p class="muted small" id="nv-sub">Registre la empresa y al solicitante. El resto de la información la completa el cliente en su formulario, o usted si ya la tiene.</p>' +
      '<label class="lb" id="nv-l-tipo">TIPO DE PROSPECTO</label><div class="nv-tipo" data-g="tipo" role="group" aria-labelledby="nv-l-tipo">' + TIPOS.map(function (t) { return '<button type="button" data-v="' + t[0] + '" aria-pressed="' + (t[0] === S.tipo) + '" class="' + (t[0] === S.tipo ? 'on' : '') + '"><b>' + t[1] + '</b><small>' + t[2] + '</small></button>'; }).join('') + '</div>' +
      '<div class="nv-sec"><h3 id="nv-h-emp">Empresa</h3><label class="lb" for="nv-emp" id="nv-l-emp">NOMBRE DE LA EMPRESA</label><input class="in" id="nv-emp" autofocus value="' + esc(pre.empresa || '') + '" placeholder="Nombre comercial">' +
        '<div id="nv-dup" class="small" style="margin-top:6px"></div>' +
        '<div id="nv-ori"><label class="lb">ORIGEN</label>' + chips('fuente', (aj.fuentes || []), pre.fuente || '') + '</div></div>' +
      '<div class="nv-sec" id="nv-lic" hidden><h3>El acto público</h3><div class="grid g2" style="gap:10px"><div><label class="lb" for="nv-acto">N.º DE ACTO PÚBLICO <span style="color:var(--bad)">*</span></label><input class="in" id="nv-acto" placeholder="2026-0-00-0-00-LP-000000"></div>' +
          '<div><label class="lb" for="nv-mod">MODALIDAD</label><select class="in" id="nv-mod">' + MODAL.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></div></div>' +
        '<label class="lb" for="nv-obj">QUÉ SE LICITA</label><input class="in" id="nv-obj" placeholder="Ej. Recolección y tratamiento de desechos hospitalarios en 3 instalaciones">' +
        '<div class="grid g3" style="gap:10px"><div><label class="lb" for="nv-flic">ENTREGA DE PROPUESTAS</label><input class="in" type="date" id="nv-flic"></div>' +
          '<div><label class="lb" for="nv-plic">PRECIO DE REFERENCIA</label><input class="in" id="nv-plic" inputmode="decimal" placeholder="B/."></div>' +
          '<div><label class="lb" for="nv-enl">ENLACE EN PANAMACOMPRA</label><input class="in" id="nv-enl" inputmode="url" placeholder="https://www.panamacompra.gob.pa/…"></div></div>' +
        '<p class="small muted" style="margin:8px 0 0">El resto del cronograma (consultas, apertura…) se anota en la pestaña Licitaciones; cada fecha deja su aviso en la Agenda.</p></div>' +
      '<div class="nv-sec" id="nv-sol"><h3>Solicitante</h3>' +
        '<div class="grid g2" style="gap:10px"><div><label class="lb" for="nv-con">NOMBRE Y APELLIDO <span style="color:var(--bad)">*</span></label><input class="in" id="nv-con" placeholder="Persona que solicita la propuesta"></div>' +
          '<div><label class="lb" for="nv-car">CARGO</label><input class="in" id="nv-car" placeholder="Administración, dirección médica, compras…"></div></div>' +
        '<div class="grid g2" style="gap:10px"><div><label class="lb" for="nv-cel">CELULAR (WHATSAPP)</label><input class="in" id="nv-cel" inputmode="tel" placeholder="6612-3344"></div>' +
          '<div><label class="lb" for="nv-cor">CORREO ELECTRÓNICO</label><input class="in" id="nv-cor" type="email" inputmode="email" placeholder="nombre@empresa.com"></div></div></div>' +
      '<div class="nv-sec" id="nv-frm"><h3 class="nv-h">Formulario del cliente <button type="button" class="nv-ay" id="nv-ay" aria-expanded="false" aria-controls="nv-ayuda" title="¿Qué pide el formulario?">?</button></h3>' +
        '<div class="nv-cli" id="nv-ayuda" hidden>' + MK.ic('documento', 16) + '<div><b>El cliente completa en su formulario:</b><ul><li>tipo de establecimiento, desechos que genera, cantidad estimada y frecuencia;</li><li>número de sedes y ubicación de cada una;</li><li>razón social, RUC, DV y representante legal.</li></ul>Con «Completar ahora» se abre ese mismo formulario para llenarlo usted; queda registrado que lo completó Mercadeo. Los datos de la factura se le piden al cliente cuando acepta la propuesta.</div></div>' +
        '<div class="nv-op" data-g="envio" role="group" aria-label="Formulario del cliente">' + ENVIO.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === S.envio) + '"><b>' + o[1] + '</b><small>' + o[2] + '</small></button>'; }).join('') + '</div>' +
        '<div id="nv-env"><label class="lb" for="nv-msj">MENSAJE</label><textarea class="in nv-msg" id="nv-msj" rows="4"></textarea></div></div>' +
      '<div id="nv-m" class="small" role="alert" style="margin-top:10px;color:var(--bad)"></div>' +
      '<div class="nv-pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><span class="sp"></span><button class="btn pri" id="nv-ok"></button></div>', { ancha: true });
    activarChips(h);
    var $ = function (i) { return document.getElementById(i); }, emp = $('nv-emp'), dup = $('nv-dup'), msj = $('nv-msj'), tD = null;
    var leer = function () { return { empresa: emp.value.trim(), contacto: $('nv-con').value.trim(), cargo: $('nv-car').value.trim(), celular: $('nv-cel').value.trim(), correo: $('nv-cor').value.trim() }; };
    var texto = function (x) {
      var yo = (MK.usuario && MK.usuario.nombre) || 'Mercadeo';
      return 'Buenos días' + (x.contacto ? ', ' + x.contacto.split(' ')[0] : '') + '. Le saluda ' + yo + ', de ECOVSA. Para preparar la propuesta' + (x.empresa ? ' de ' + x.empresa : '') +
        ', le agradeceré completar el siguiente formulario (toma unos 4 minutos y se guarda automáticamente): {enlace}\nQuedo atento a cualquier consulta.';
    };
    var marcar = function (g, v) { [].forEach.call(h.querySelectorAll('[data-g="' + g + '"] button'), function (x) { var on = x.getAttribute('data-v') === v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); };
    var refrescar = function () {
      var lic = S.tipo === 'lic';
      $('nv-lic').hidden = !lic; $('nv-sol').hidden = lic; $('nv-frm').hidden = lic; $('nv-ori').hidden = lic; dup.hidden = lic;
      $('nv-sub').textContent = lic ? 'Guarde el acto público tal como sale en PanamaCompra. La etapa y el cronograma se llevan en la pestaña Licitaciones.' : 'Registre la empresa y al solicitante. El resto de la información la completa el cliente en su formulario, o usted si ya la tiene.';
      $('nv-h-emp').textContent = lic ? 'Entidad' : 'Empresa'; $('nv-l-emp').textContent = lic ? 'ENTIDAD QUE LICITA' : 'NOMBRE DE LA EMPRESA';
      emp.placeholder = lic ? 'Ministerio, hospital, caja de seguro…' : 'Nombre comercial';
      if (!S.editado) msj.value = texto(leer());
      $('nv-env').hidden = S.envio !== 'whatsapp' && S.envio !== 'correo';
      marcar('tipo', S.tipo); marcar('envio', S.envio);
      $('nv-ok').innerHTML = lic ? 'Guardar la licitación' : { whatsapp: MK.ic('whatsapp', 15) + ' Guardar y enviar por WhatsApp', correo: MK.ic('correo', 15) + ' Guardar y enviar por correo', ahora: MK.ic('lapiz', 15) + ' Guardar y abrir el formulario', despues: 'Guardar' }[S.envio];
    };
    h.addEventListener('click', function (e) { var b = e.target.closest('[data-g] button'); if (b) { S[b.parentNode.getAttribute('data-g')] = b.getAttribute('data-v'); refrescar(); } });
    $('nv-ay').onclick = function () { var a = $('nv-ayuda'); a.hidden = !a.hidden; this.setAttribute('aria-expanded', String(!a.hidden)); };
    h.addEventListener('input', function (e) { if (e.target === msj) { S.editado = true; return; } refrescar(); });
    refrescar();
    var pintarDup = function () {
      if (S.cli) { dup.innerHTML = '<div class="aviso az">' + MK.ic('edificio', 15) + ' <b>' + esc(S.cli.nombre) + '</b> ya es cliente: el prospecto queda vinculado a su ficha. <a href="#" id="nv-suelta">No es este cliente</a></div>'; $('nv-suelta').onclick = function () { S.cli = null; pintarDup(); return false; }; return; }
      clearTimeout(tD); var q = emp.value.trim(); if (q.length < 3) { dup.innerHTML = ''; return; }
      tD = setTimeout(function () {
        MK.api('api_crmBuscar', MK.pin, q).then(function (x) {
          var l = ((x && x.resultados) || []).filter(function (z) { return z.tipo !== 'contacto'; }).slice(0, 4);
          dup.innerHTML = l.map(function (z) {
            return z.tipo === 'cliente' ? '¿Es cliente? <a href="#" data-cli="' + esc(z.id) + '">' + esc(z.nombre) + '</a>' : 'Ya registrada: <a href="#" onclick="MK.irOportunidad(\'' + esc(z.id) + '\');return false">' + esc(z.nombre) + '</a> <span class="muted">(' + esc(z.detalle || '') + ')</span>';
          }).join(' · ');
          [].forEach.call(dup.querySelectorAll('[data-cli]'), function (a) { a.onclick = function () { S.cli = { id: a.getAttribute('data-cli'), nombre: a.textContent }; emp.value = a.textContent; refrescar(); pintarDup(); return false; }; });
        }, function () {});
      }, 300);
    };
    emp.addEventListener('input', function () { S.forzar = false; if (S.cli && emp.value !== S.cli.nombre) S.cli = null; pintarDup(); });
    if (pre.empresa) pintarDup();
    $('nv-ok').onclick = function () {
      var x = leer(), b = this, m = $('nv-m');
      if (S.tipo === 'lic') return guardarLic(x, b, m);
      if (!x.empresa) { m.textContent = 'Indique el nombre de la empresa.'; emp.focus(); return; }
      if (!x.contacto) { m.textContent = 'Indique el nombre del solicitante: la propuesta y el formulario van a su nombre.'; $('nv-con').focus(); return; }
      if (x.celular && !waNum(x.celular)) { m.textContent = 'El celular debe tener 8 dígitos y empezar en 6.'; $('nv-cel').focus(); return; }
      if (x.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.correo)) { m.textContent = 'Revise el correo.'; $('nv-cor').focus(); return; }
      if (S.envio === 'whatsapp' && !x.celular) { m.textContent = 'Para enviar por WhatsApp, indique el celular del solicitante.'; $('nv-cel').focus(); return; }
      if (S.envio === 'correo' && !x.correo) { m.textContent = 'Para enviar por correo, indique el correo del solicitante.'; $('nv-cor').focus(); return; }
      m.textContent = '';
      var d = Object.assign({ v62: true, clienteId: S.cli ? S.cli.id : '', fuente: valorChips(h, 'fuente'), tipoServicio: S.tipo === 'unica' ? 'VISITA UNICA' : 'RECURRENTE', forzar: S.forzar }, x);
      if (S.envio === 'whatsapp' || S.envio === 'correo') d.primerPaso = { tipo: 'llamada', titulo: 'Confirmar que ' + (x.contacto.split(' ')[0] || 'el cliente') + ' completó el formulario', fecha: MK.masDias(MK.hoy || MK.hoyLocal(), 2), hora: '' };
      /* la ventana se abre con el clic (si se abre después de guardar, el navegador la bloquea) */
      var abre = S.envio !== 'despues' ? (window.__ABRIR__ ? null : window.open('', '_blank')) : null;
      MK.ocupado(b, true, 'Guardando…');
      MK.api('api_crmCaptura', MK.pin, d).then(function (r) {
        MK.ocupado(b, false);
        if (r && r.duplicado) { if (abre) abre.close(); S.forzar = true; m.innerHTML = esc(r.error) + ' Si es otra empresa, vuelva a guardar.'; return; }
        if (!r || !r.ok) { if (abre) abre.close(); m.textContent = (r && r.error) || 'No se pudo guardar.'; return; }
        var cod = r.codigoPropuesta, aviso = x.empresa + ' quedó registrada';
        var enlace = (URL0 || new URL('index.html', location.href).href.replace(/index\.html$/, '')) + '?p=formulario&token=' + encodeURIComponent(cod) + (r.formClave ? '&k=' + r.formClave : '');
        var ir = function (u) { if (window.__ABRIR__) window.__ABRIR__(u, S.envio); else if (abre) abre.location.href = u; else window.open(u, '_blank'); };
        if (S.envio === 'whatsapp' || S.envio === 'correo') {
          var t = msj.value.replace('{enlace}', enlace); if (t.indexOf(enlace) < 0) t += '\n' + enlace;
          ir(S.envio === 'whatsapp' ? 'https://wa.me/' + waNum(x.celular) + '?text=' + encodeURIComponent(t)
            : 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(x.correo) + '&subject=' + encodeURIComponent('Formulario para su propuesta · ECOVSA') + '&body=' + encodeURIComponent(t));
          MK.api('api_marcarFormularioEnviado', MK.pin, cod, S.envio).then(function () {
            return MK.api('api_crmGuardarActividad', MK.pin, { tipo: S.envio, ref: cod, refTipo: 'op', cuenta: x.empresa, contacto: x.contacto, texto: 'Formulario enviado a ' + x.contacto, resultado: 'Enviado' });
          }).then(function () { MK.cambio({ tipo: 'formulario', codigo: cod }); }, function () {});
          aviso += ' · formulario enviado';
        } else if (S.envio === 'ahora') { ir(enlace + '&m=1'); aviso += ' · complete el formulario en la pestaña que se abrió'; }
        MK.cerrarHoja(); MK.cambio({ tipo: 'captura', codigo: cod });
        MK.hoja('<h2>Prospecto registrado</h2><p class="muted" style="margin-top:6px">' + esc(aviso) + '.</p>' +
          '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Seguir aquí</button><button class="btn" onclick="MK.cerrarHoja();MK.captura()">Otro prospecto</button><button class="btn pri" onclick="MK.irOportunidad(\'' + esc(cod) + '\')">Abrir la ficha</button></div>');
      }, function (e) { MK.ocupado(b, false); if (abre) abre.close(); m.textContent = e.message; });
    };
    /* la licitación: lo del acto; el servidor deja la entrega en el cronograma con su aviso en la Agenda */
    var guardarLic = function (x, b, m) {
      if (!x.empresa) { m.textContent = 'Indique la entidad que licita.'; emp.focus(); return; }
      var acto = $('nv-acto').value.trim(), enl = $('nv-enl').value.trim();
      if (!acto) { m.textContent = 'Indique el número del acto público.'; $('nv-acto').focus(); return; }
      if (enl && !/^https:\/\//i.test(enl)) { m.textContent = 'El enlace debe empezar con https://'; $('nv-enl').focus(); return; }
      m.textContent = '';
      var d = { empresa: x.empresa, fuente: 'Licitación', licitacion: { acto: acto, entidad: x.empresa, objeto: $('nv-obj').value.trim(), modalidad: $('nv-mod').value, entrega: $('nv-flic').value, referencia: $('nv-plic').value.trim(), enlace: enl },
        primerPaso: { tipo: 'tarea', titulo: 'Estudiar el pliego del acto ' + acto, fecha: MK.masDias(MK.hoy || MK.hoyLocal(), 1), hora: '' } };
      MK.ocupado(b, true, 'Guardando…');
      MK.api('api_crmCaptura', MK.pin, d).then(function (r) {
        MK.ocupado(b, false);
        if (!r || !r.ok) { m.textContent = (r && r.error) || 'No se pudo guardar.'; return; }
        MK.cerrarHoja(); MK.cambio({ tipo: 'captura', codigo: r.codigoPropuesta });
        try { window.dispatchEvent(new CustomEvent('mk:ir-licitaciones')); } catch (e) {}
        var enOp = /MerOportunidades\.html/.test(location.pathname);
        MK.hoja('<h2>Licitación guardada</h2><p class="muted" style="margin-top:6px">Acto ' + esc(acto) + ' de ' + esc(x.empresa) + '. Quedó en «Encontrada», en la pestaña Licitaciones' + (d.licitacion.entrega ? ', con el aviso de la entrega en su Agenda' : '') + '.</p>' +
          '<div class="pie"><button class="btn" onclick="MK.cerrarHoja();MK.captura({licitacion:true})">Otra licitación</button>' + (enOp ? '<button class="btn pri" onclick="MK.cerrarHoja()">Listo</button>' : '<a class="btn pri" href="MerOportunidades.html?vista=licitaciones">Ver las licitaciones</a>') + '</div>');
      }, function (e) { MK.ocupado(b, false); m.textContent = e.message; });
    };
  };
  /* Cuenta con sedes: empresa (o un cliente que ya existe) y a la cuenta paso a paso */
  function capturaGran(pre) {
    var aj = (MK.base && MK.base.ajustes) || {}, cli = pre.clienteId ? { id: pre.clienteId, nombre: pre.empresa || '' } : null;
    var h = MK.hoja('<h2>Cuenta con sedes</h2><p class="muted small">Empieza con la empresa. Las sedes, el precio, los servicios y la facturación se arman paso a paso y se guarda en cada paso.</p>' +
      '<label class="lb" for="cg-emp">EMPRESA O CLIENTE</label><input class="in" id="cg-emp" autofocus value="' + MK.esc(pre.empresa || '') + '" placeholder="Nombre de la empresa">' +
      '<div id="cg-cli" style="margin-top:8px"></div>' +
      '<div class="grid g3" style="gap:10px"><div><label class="lb" for="cg-con">CONTACTO</label><input class="in" id="cg-con" placeholder="Nombre"></div>' +
      '<div><label class="lb" for="cg-cor">CORREO</label><input class="in" id="cg-cor" inputmode="email"></div>' +
      '<div><label class="lb" for="cg-cel">CELULAR</label><input class="in" id="cg-cel" inputmode="tel"></div></div>' +
      '<label class="lb">¿DE DÓNDE VIENE?</label>' + chips('fuente', (aj.fuentes || []), pre.fuente || '') +
      '<div id="cg-msg" class="small" style="margin-top:8px;color:var(--bad)"></div>' +
      '<div class="pie"><button class="btn" onclick="MK.captura()">' + MK.ic('atras', 14) + ' Tipo</button><button class="btn pri" id="cg-ok">Empezar ' + MK.ic('flecha', 14) + '</button></div>');
    activarChips(h);
    var emp = document.getElementById('cg-emp'), box = document.getElementById('cg-cli'), tD = null;
    var pintarCli = function (l) {
      if (cli) { box.innerHTML = '<div class="aviso az">' + MK.ic('edificio', 15) + ' <b>' + MK.esc(cli.nombre) + '</b> ya es cliente: el prospecto queda amarrado a su ficha y sus datos vienen de allá. <a href="#" id="cg-suelta">No es este</a></div>';
        document.getElementById('cg-suelta').onclick = function () { cli = null; pintarCli([]); return false; }; return; }
      box.innerHTML = l.length ? '<div class="small">¿Ya es cliente? ' + l.map(function (z, i) { return '<a href="#" data-i="' + i + '">' + MK.esc(z.nombre) + '</a>'; }).join(' · ') + '</div>' : '';
      [].forEach.call(box.querySelectorAll('[data-i]'), function (a) { a.onclick = function () { var z = l[Number(a.getAttribute('data-i'))]; cli = { id: z.id, nombre: z.nombre }; emp.value = z.nombre; pintarCli([]); return false; }; });
    };
    emp.oninput = function () {
      clearTimeout(tD); var q = emp.value.trim(); if (cli && q !== cli.nombre) cli = null; if (q.length < 3) { pintarCli([]); return; }
      tD = setTimeout(function () { MK.api('api_crmBuscar', MK.pin, q).then(function (x) { pintarCli(((x && x.resultados) || []).filter(function (z) { return z.tipo === 'cliente'; }).slice(0, 4)); }, function () {}); }, 300);
    };
    pintarCli([]); if (pre.empresa && !cli) emp.oninput();
    document.getElementById('cg-ok').onclick = function () {
      var b = this, msg = document.getElementById('cg-msg');
      var d = { empresa: emp.value.trim(), clienteId: cli ? cli.id : '', contacto: document.getElementById('cg-con').value.trim(), correo: document.getElementById('cg-cor').value.trim(),
        celular: document.getElementById('cg-cel').value.trim(), fuente: valorChips(h, 'fuente'), tipo: 'gran' };
      if (!d.empresa) { msg.textContent = 'Escribe el nombre de la empresa.'; emp.focus(); return; }
      MK.ocupado(b, true, 'Creando…');
      MK.api('api_crearCuentaGran', MK.pin, d).then(function (r) {
        if (!r || !r.ok) { MK.ocupado(b, false); msg.textContent = (r && r.error) || 'No se pudo crear.'; return; }
        MK.ve('MerCuenta.html?id=' + encodeURIComponent(r.codigoPropuesta));
      }, function (e) { MK.ocupado(b, false); msg.textContent = e.message; });
    };
  }
  MK.capturaGran = capturaGran;
  function capturaRapida(pre) {
    pre = pre || {};
    var aj = (MK.base && MK.base.ajustes) || {};
    var h = MK.hoja('<h2>Captura rápida</h2><p class="muted small">Lo mínimo para no perder a nadie. Entra al embudo como «Registrado» y queda en «Completar después».</p>' +
      '<label class="lb">TIPO DE SERVICIO</label>' + chips('tipo', [['RECURRENTE', 'Recurrente (contrato)'], ['VISITA UNICA', 'Visita única']], pre.tipoServicio || 'RECURRENTE') +
      '<label class="lb" for="cp-emp">EMPRESA</label><input class="in" id="cp-emp" autofocus value="' + MK.esc(pre.empresa || '') + '" placeholder="Nombre como lo conoce la gente">' +
      '<div id="cp-dup" class="small" style="margin-top:6px"></div>' +
      '<div class="grid g3" style="gap:10px"><div><label class="lb" for="cp-con">CONTACTO</label><input class="in" id="cp-con" placeholder="Nombre"></div>' +
      '<div><label class="lb" for="cp-car">CARGO</label><input class="in" id="cp-car" placeholder="Administradora"></div>' +
      '<div><label class="lb" for="cp-cel">CELULAR</label><input class="in" id="cp-cel" inputmode="tel" placeholder="6612-3344"></div></div>' +
      '<label class="lb" for="cp-cor">CORREO <span class="muted">(opcional)</span></label><input class="in" id="cp-cor" inputmode="email">' +
      /* api 3.51: un solo lugar o varios, y cuántos; si el cliente responde distinto en su formulario, le llega el aviso a Mercadeo */
      '<label class="lb">¿PARA CUÁNTOS LUGARES? <span class="muted">(si lo sabe)</span></label><div class="row w" style="gap:8px;align-items:center">' + chips('lugares', [['1', 'Un solo lugar'], ['V', 'Varios']], '') +
      '<input class="in" id="cp-lug" type="number" min="2" max="60" placeholder="¿Cuántos?" style="width:110px;display:none" aria-label="Cuántos lugares"></div>' +
      '<label class="lb">¿DE DÓNDE VIENE?</label>' + chips('fuente', (aj.fuentes || []), pre.fuente || '') +
      '<label class="chk" style="margin-top:12px"><input type="checkbox" id="cp-ya"> El cliente ya aceptó: entra en «Contrato en proceso»</label>' +
      '<label class="lb">PRIMER PASO</label>' + chips('paso', TIPOS_PASO, 'llamada') +
      '<div class="grid g2" style="gap:10px;margin-top:8px"><input class="in" type="date" id="cp-fec" value="' + (MK.hoy || MK.hoyLocal()) + '"><input class="in" type="time" id="cp-hor"></div>' +
      '<label class="lb" for="cp-not">NOTA <span class="muted">(opcional)</span></label><input class="in" id="cp-not" placeholder="Lo que dijo, lo que necesita">' +
      '<div id="cp-msg" class="small" style="margin-top:8px;color:var(--bad)"></div>' +
      '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="cp-ok">Guardar</button></div>');
    activarChips(h);
    (function () { var g = h.querySelector('[data-chips="lugares"]'), n = document.getElementById('cp-lug'); if (g) g._cambio = function (v) { n.style.display = v === 'V' ? '' : 'none'; if (v === 'V' && !n.value) n.value = 2; }; })();
    var emp = document.getElementById('cp-emp'), dup = document.getElementById('cp-dup'), tD = null, forzar = false;
    emp.oninput = function () {
      forzar = false; clearTimeout(tD); var q = emp.value.trim(); if (q.length < 3) { dup.innerHTML = ''; return; }
      tD = setTimeout(function () {
        MK.api('api_crmBuscar', MK.pin, q).then(function (x) {
          var l = ((x && x.resultados) || []).filter(function (z) { return z.tipo !== 'contacto'; }).slice(0, 3);
          dup.innerHTML = l.length ? '¿Es esta? ' + l.map(function (z) {
            return '<a href="#" onclick="' + (z.tipo === 'cliente' ? 'MK.irCliente' : 'MK.irOportunidad') + '(\'' + MK.esc(z.id) + '\');return false">' + MK.esc(z.nombre) + '</a> <span class="muted">(' + (z.tipo === 'cliente' ? 'cliente' : MK.esc(z.detalle)) + ')</span>';
          }).join(' · ') : '';
        }, function () {});
      }, 300);
    };
    if (pre.empresa) emp.oninput();
    document.getElementById('cp-ok').onclick = function () {
      var b = this, msg = document.getElementById('cp-msg');
      var d = { empresa: emp.value.trim(), contacto: document.getElementById('cp-con').value.trim(), cargo: document.getElementById('cp-car').value.trim(), celular: document.getElementById('cp-cel').value.trim(),
        correo: document.getElementById('cp-cor').value.trim(), fuente: valorChips(h, 'fuente'), tipoServicio: valorChips(h, 'tipo'),
        notas: document.getElementById('cp-not').value.trim(), yaAcepto: document.getElementById('cp-ya').checked ? 'SI' : '',
        primerPaso: { tipo: valorChips(h, 'paso'), fecha: document.getElementById('cp-fec').value, hora: document.getElementById('cp-hor').value },
        forzar: forzar };
      var lg = valorChips(h, 'lugares'); if (lg === '1') d.lugares = 1; else if (lg === 'V') d.lugares = Math.max(2, Math.min(60, Number(document.getElementById('cp-lug').value) || 2));
      if (!d.empresa) { msg.textContent = 'Escribe el nombre de la empresa.'; emp.focus(); return; }
      MK.ocupado(b, true);
      MK.api('api_crmCaptura', MK.pin, d).then(function (r) {
        MK.ocupado(b, false);
        if (r && r.duplicado) { forzar = true; msg.innerHTML = MK.esc(r.error) + ' Si es otra empresa, toca Guardar otra vez.'; b.textContent = 'Es otra, guardar'; return; }
        if (!r || !r.ok) { msg.textContent = (r && r.error) || 'No se pudo guardar.'; return; }
        MK.cerrarHoja(); MK.cambio({ tipo: 'captura', codigo: r.codigoPropuesta });
        MK.hoja('<h2>Guardada ✓</h2><p class="muted" style="margin-top:6px">' + MK.esc(d.empresa) + ' quedó en el embudo' + (r.tarea ? ' con su primer paso para ' + MK.cuando(r.tarea.fecha) : '') + '.</p>' +
          '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Seguir aquí</button><button class="btn" onclick="MK.cerrarHoja();MK.captura()">Otra captura</button><button class="btn pri" onclick="MK.irOportunidad(\'' + MK.esc(r.codigoPropuesta) + '\')">Abrir la ficha</button></div>');
      }, function (e) { MK.ocupado(b, false); msg.textContent = e.message; });
    };
  }

  /* ── registrar actividad / completar tarea ── */
  MK.actividad = function (o) {
    o = o || {};
    var titulo = o.tareaId ? 'Completar: ' + (o.titulo || 'tarea') : 'Registrar actividad';
    var h = MK.hoja('<h2>' + MK.esc(titulo) + '</h2>' + (o.cuenta ? '<p class="muted small">' + MK.esc(o.cuenta) + '</p>' : '') +
      '<label class="lb">¿QUÉ FUE?</label>' + chips('tipo', [['llamada', MK.ic('llamada', 14) + ' Llamada'], ['whatsapp', MK.ic('whatsapp', 14) + ' WhatsApp'], ['correo', MK.ic('correo', 14) + ' Correo'], ['visita', MK.ic('visita', 14) + ' Visita'], ['reunion', MK.ic('reunion', 14) + ' Reunión'], ['nota', MK.ic('nota', 14) + ' Nota']], o.tipo || 'llamada') +
      '<label class="lb" for="ac-txt">¿QUÉ PASÓ?</label><textarea class="in" id="ac-txt" autofocus placeholder="Lo que se habló, lo que pidió">' + MK.esc(o.texto || '') + '</textarea>' +
      '<label class="lb">RESULTADO</label>' + chips('res', [['Contactado', 'Contactado'], ['No contestó', 'No contestó'], ['Interesado', 'Interesado'], ['Pidió propuesta', 'Pidió propuesta'], ['No le interesa', 'No le interesa']], '') +
      '<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line2)"><label class="chk"><input type="checkbox" id="ac-sig" ' + (o.ref ? 'checked' : '') + '> Dejar el siguiente paso</label>' +
      '<div id="ac-sigbox"><div class="grid g2" style="gap:10px;margin-top:8px"><input class="in" id="ac-st" placeholder="Qué sigue (ej. llamar para confirmar)" value="' + MK.esc(o.siguienteTitulo || '') + '"><div class="row">' + '<select class="sel" id="ac-stt">' + TIPOS_PASO.map(function (t) { return '<option value="' + t[0] + '">' + MK.TIPOS[t[0]] + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="row w" style="margin-top:8px"><button type="button" class="chip" data-d="1">Mañana</button><button type="button" class="chip" data-d="3">En 3 días</button><button type="button" class="chip" data-d="7">En una semana</button>' +
      '<input class="in" type="date" id="ac-sf" style="width:auto" value="' + MK.masDias(MK.hoy || MK.hoyLocal(), 3) + '"><input class="in" type="time" id="ac-sh" style="width:auto"></div></div></div>' +
      '<div id="ac-msg" class="small" style="margin-top:8px;color:var(--bad)"></div>' +
      '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="ac-ok">' + (o.tareaId ? 'Completar' : 'Guardar') + '</button></div>');
    activarChips(h);
    var sig = document.getElementById('ac-sig'), box = document.getElementById('ac-sigbox');
    var ver = function () { box.style.display = sig.checked ? '' : 'none'; }; sig.onchange = ver; ver();
    [].forEach.call(box.querySelectorAll('[data-d]'), function (c) { c.onclick = function () { document.getElementById('ac-sf').value = MK.masDias(MK.hoy || MK.hoyLocal(), Number(c.getAttribute('data-d'))); }; });
    document.getElementById('ac-ok').onclick = function () {
      var b = this, msg = document.getElementById('ac-msg');
      var a = { tipo: valorChips(h, 'tipo'), texto: document.getElementById('ac-txt').value.trim(), resultado: valorChips(h, 'res'),
        ref: o.ref || '', refTipo: o.refTipo || 'op', cuenta: o.cuenta || '', contacto: o.contacto || '', tareaId: o.tareaId || '', plantilla: o.plantilla || '' };
      if (!a.texto && !a.resultado) { msg.textContent = 'Escribe qué pasó o elige un resultado.'; return; }
      if (!a.texto) a.texto = o.titulo || MK.TIPOS[a.tipo];
      if (sig.checked) {
        var st = document.getElementById('ac-st').value.trim();
        if (!st) { msg.textContent = 'Escribe cuál es el siguiente paso, o desmarca la casilla.'; return; }
        a.siguiente = { titulo: st, tipo: document.getElementById('ac-stt').value, fecha: document.getElementById('ac-sf').value, hora: document.getElementById('ac-sh').value };
      }
      if (o.etapa) a.etapa = o.etapa;
      MK.ocupado(b, true);
      MK.api('api_crmGuardarActividad', MK.pin, a).then(function (r) {
        MK.ocupado(b, false);
        if (!r || !r.ok) { msg.textContent = (r && r.error) || 'No se pudo guardar.'; return; }
        MK.cerrarHoja(); MK.aviso(o.tareaId ? 'Tarea completada' + (r.siguiente ? ' · siguiente para ' + MK.cuando(r.siguiente.fecha) : '') : 'Actividad guardada');
        MK.cambio({ tipo: 'actividad', ref: a.ref });
        if (o.alGuardar) o.alGuardar(r);
      }, function (e) { MK.ocupado(b, false); msg.textContent = e.message; });
    };
  };
  MK.completar = function (t) {
    MK.actividad({ tareaId: t.id, titulo: t.titulo, tipo: MK.TIPOS[t.tipo] && t.tipo !== 'tarea' ? t.tipo : 'llamada', ref: t.ref, refTipo: t.refTipo, cuenta: t.cuenta, texto: t.titulo, alGuardar: t.alGuardar });
  };

  /* ── tarea nueva o editar ── */
  MK.tarea = function (t) {
    t = t || {};
    var ases = (MK.base && MK.base.asesores) || [];
    var h = MK.hoja('<h2>' + (t.id ? 'Editar tarea' : 'Nueva tarea') + '</h2>' + (t.cuenta ? '<p class="muted small">' + MK.esc(t.cuenta) + '</p>' : '') +
      '<label class="lb" for="ta-t">QUÉ HAY QUE HACER</label><input class="in" id="ta-t" autofocus value="' + MK.esc(t.titulo || '') + '" placeholder="Llamar para confirmar la visita">' +
      '<label class="lb">TIPO</label>' + chips('tipo', TIPOS_PASO.concat([['tarea', MK.ic('tarea', 14) + ' Otra']]), t.tipo || 'llamada') +
      (t.id || t.ref ? '' : '<label class="lb" for="ta-c">CON QUIÉN <span class="muted">(oportunidad o cliente)</span></label><input class="in" id="ta-c" placeholder="Escribe para buscar"><div id="ta-cr" class="small"></div>') +
      '<div class="grid g3" style="gap:10px"><div><label class="lb">FECHA</label><input class="in" type="date" id="ta-f" value="' + MK.esc(t.fecha || MK.hoy || '') + '"></div>' +
      '<div><label class="lb">HORA</label><input class="in" type="time" id="ta-h" value="' + MK.esc(t.hora || '') + '"></div>' +
      '<div><label class="lb">DURACIÓN</label><select class="sel" id="ta-d">' + [15, 30, 45, 60, 90, 120].map(function (m) { return '<option value="' + m + '"' + ((t.duracion || 30) == m ? ' selected' : '') + '>' + (m < 60 ? m + ' min' : (m / 60) + ' h') + '</option>'; }).join('') + '</select></div></div>' +
      '<label class="lb" for="ta-l">LUGAR <span class="muted">(opcional)</span></label><input class="in" id="ta-l" value="' + MK.esc(t.lugar || '') + '">' +
      (ases.length > 1 ? '<label class="lb">RESPONSABLE</label><select class="sel" id="ta-a">' + ases.map(function (a) { return '<option' + ((t.asignado || MK.usuario.nombre) === a.nombre ? ' selected' : '') + '>' + MK.esc(a.nombre) + '</option>'; }).join('') + '</select>' : '') +
      '<label class="lb" for="ta-n">NOTAS</label><input class="in" id="ta-n" value="' + MK.esc(t.notas || '') + '">' +
      '<div id="ta-msg" class="small" style="margin-top:8px;color:var(--bad)"></div>' +
      '<div class="pie">' + (t.id ? '<button class="btn bad" id="ta-anu" style="margin-right:auto">Anular</button>' : '') + '<button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="ta-ok">Guardar</button></div>');
    activarChips(h);
    var ref = { ref: t.ref || '', refTipo: t.refTipo || '', cuenta: t.cuenta || '' };
    var ci = document.getElementById('ta-c');
    if (ci) {
      var tt = null; ci.oninput = function () {
        clearTimeout(tt); var q = ci.value.trim(); ref = { ref: '', refTipo: '', cuenta: q }; if (q.length < 2) { document.getElementById('ta-cr').innerHTML = ''; return; }
        tt = setTimeout(function () {
          MK.api('api_crmBuscar', MK.pin, q).then(function (x) {
            var l = ((x && x.resultados) || []).filter(function (z) { return z.tipo !== 'contacto'; }).slice(0, 5);
            document.getElementById('ta-cr').innerHTML = l.map(function (z, i) { return '<a href="#" data-i="' + i + '" style="display:inline-block;margin:6px 8px 0 0">' + MK.esc(z.nombre) + ' <span class="muted">(' + (z.tipo === 'cliente' ? 'cliente' : 'oportunidad') + ')</span></a>'; }).join('');
            [].forEach.call(document.querySelectorAll('#ta-cr a'), function (a) { a.onclick = function (e) { e.preventDefault(); var z = l[+a.getAttribute('data-i')]; ref = { ref: z.id, refTipo: z.tipo === 'cliente' ? 'cli' : 'op', cuenta: z.nombre }; ci.value = z.nombre; document.getElementById('ta-cr').innerHTML = '<span class="tag t-ok">✓ ' + MK.esc(z.nombre) + '</span>'; }; });
          }, function () {});
        }, 250);
      };
    }
    if (t.id) document.getElementById('ta-anu').onclick = function () {
      MK.confirmar('La tarea «' + (t.titulo || '') + '» se anula y sale de la agenda.', function () {
        MK.llamar('api_crmAnularTarea', MK.pin, t.id).then(function () { MK.aviso('Tarea anulada'); MK.cambio({ tipo: 'tarea' }); });
      }, { boton: 'Anular', peligro: true });
    };
    document.getElementById('ta-ok').onclick = function () {
      var b = this, msg = document.getElementById('ta-msg');
      var d = { id: t.id || '', titulo: document.getElementById('ta-t').value.trim(), tipo: valorChips(h, 'tipo'), fecha: document.getElementById('ta-f').value,
        hora: document.getElementById('ta-h').value, duracion: Number(document.getElementById('ta-d').value), lugar: document.getElementById('ta-l').value.trim(),
        notas: document.getElementById('ta-n').value.trim(), ref: ref.ref, refTipo: ref.refTipo, cuenta: ref.cuenta };
      var as = document.getElementById('ta-a'); if (as) d.asignado = as.value;
      if (!d.titulo) { msg.textContent = 'Escribe qué hay que hacer.'; return; }
      MK.ocupado(b, true);
      MK.api('api_crmGuardarTarea', MK.pin, d).then(function (r) {
        MK.ocupado(b, false);
        if (!r || !r.ok) { msg.textContent = (r && r.error) || 'No se pudo guardar.'; return; }
        MK.cerrarHoja(); MK.aviso('Tarea guardada'); MK.cambio({ tipo: 'tarea' }); if (t.alGuardar) t.alGuardar(r);
      }, function (e) { MK.ocupado(b, false); msg.textContent = e.message; });
    };
  };

  /* ── mensaje con plantilla (WhatsApp o correo) ── */
  var PLANTILLAS = null;
  function plantillas() {
    if (PLANTILLAS) return Promise.resolve(PLANTILLAS);
    return MK.api('api_crmAjustes', MK.pin).then(function (r) { PLANTILLAS = (r && r.ok && r.plantillas) || []; MK._firma = r && r.ajustes && r.ajustes.firma; return PLANTILLAS; });
  }
  MK.rellenar = function (texto, v) {
    v = v || {};
    var h = new Date().getHours();
    var tono = (MK.base && MK.base.ajustes && MK.base.ajustes.tono) || 'formal';
    var base = { saludo: tono === 'cercano' ? 'Hola' : (h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'), hora: MK.ahoraHM(), asesor: (MK.usuario && MK.usuario.nombre) || '', firma: MK._firma || ((MK.base && MK.base.ajustes && MK.base.ajustes.firma) || ''), fecha: MK.fechaLarga(MK.hoy) };
    return String(texto || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null && v[k] !== '' ? v[k] : (base[k] != null ? base[k] : m); });
  };
  /* 3.244 · la propuesta se firma antes de enviarla. Si ya está firmada (o el servidor todavía no lo pide), sigue de una vez */
  MK.conFirma = function (cod, fn) {
    return MK.api('api_propuesta', MK.pin, cod).then(function (r) {
      var f = r && r.ok && r.firma; if (!f || f.estado === 'firmada') return fn();
      var u = 'Propuesta.html?cod=' + encodeURIComponent(cod), puede = f.puede && !f.cerrada, va = false;
      MK.hoja('<h2>' + (f.estado === 'cambio' ? 'La propuesta cambió: falta firmarla otra vez' : 'Falta la firma de la propuesta') + '</h2><p class="small muted" style="margin-top:6px">' + (puede ? 'Para enviarla debe llevar tu firma. Se abre la propuesta, la firmas con tu contraseña y vuelves aquí.' : f.de ? 'Esta propuesta la firma ' + MK.esc(f.de) + '. Si ahora la llevas tú, cambia el asesor en la ficha.' : 'Tu usuario no la puede firmar.') + '</p>' +
        '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cerrar</button><button class="btn pri" id="fm-ok">' + (puede ? 'Abrir y firmar' : 'Ver la propuesta') + '</button></div>');
      document.getElementById('fm-ok').onclick = function () {
        if (va) { MK.ocupado(this, true); var b = this; MK.conFirma(cod, function () { MK.cerrarHoja(); fn(); }).then(null, function () { MK.ocupado(b, false); }); return; }
        if (puede) { u += '&firmar=1'; va = true; this.textContent = 'Ya la firmé, seguir'; }
        if (window.VR && VR.esDocumento && VR.esDocumento(u)) VR.abrir(u, 'Propuesta', cod); else window.open(u, '_blank');
      };
    }, function (e) { MK.aviso((e && e.message) || 'Sin conexión'); throw e; });
  };
  MK.mensaje = function (o) {
    o = o || {};
    if ((o.propuesta || o.momento === 'Propuesta enviada') && o.ref && o.refTipo === 'op' && !o.conFirma) { MK.conFirma(o.ref, function () { MK.mensaje(Object.assign({}, o, { conFirma: true })); }).catch(function () {}); return; }
    plantillas().then(function (lista) {
      var canal = o.canal || (o.telefono ? 'whatsapp' : 'correo');
      var vars = Object.assign({ empresa: o.cuenta || '', contacto: o.contacto || '' }, o.vars || {});
      var util = lista.filter(function (p) { return p.activa !== false; });
      var pref = o.texto && o.siguiente ? null : util.filter(function (p) { return o.momento && p.momento === o.momento; })[0] || null;
      var h = MK.hoja('<h2 id="ms-h">' + (canal === 'whatsapp' ? 'Mensaje por WhatsApp' : 'Correo') + '</h2><p class="muted small">' + MK.esc(o.cuenta || '') + '</p>' +
        '<label class="lb">CANAL</label>' + chips('canal', [['whatsapp', MK.ic('whatsapp', 14) + ' WhatsApp'], ['correo', MK.ic('correo', 14) + ' Correo']], canal) +
        '<label class="lb" for="ms-p">PLANTILLA</label><select class="sel" id="ms-p"><option value="">— Escribir desde cero —</option>' + util.map(function (p) { return '<option value="' + MK.esc(p.id) + '"' + (pref && pref.id === p.id ? ' selected' : '') + '>' + MK.esc(p.nombre) + (p.momento ? ' · ' + MK.esc(p.momento) : '') + '</option>'; }).join('') + '</select>' +
        '<label class="lb" for="ms-d">PARA</label><input class="in" id="ms-d" value="' + MK.esc(canal === 'whatsapp' ? (o.telefono || '') : (o.correo || '')) + '">' +
        '<div id="ms-asb"><label class="lb" for="ms-as">ASUNTO</label><input class="in" id="ms-as"></div>' +
        '<label class="lb" for="ms-t">MENSAJE</label><textarea class="in" id="ms-t" rows="8"></textarea>' +
        '<p class="small muted" id="ms-n" style="margin-top:6px">Se abre ' + (canal === 'whatsapp' ? 'WhatsApp' : 'tu correo') + ' con el mensaje listo; tú lo revisas y lo envías. Queda anotado en la actividad.</p>' + (o.enlace ? MK.nrHtml() : '') +
        (o.siguiente ? '<label class="chk" style="margin-top:8px"><input type="checkbox" id="ms-sg" checked> Recordármelo ' + MK.esc(MK.cuando(o.siguiente.fecha)) + ': ' + MK.esc(o.siguiente.titulo) + '</label>' : '') +
        '<div class="pie"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn pri" id="ms-ok">Abrir y anotar</button></div>');
      activarChips(h);
      var sel = document.getElementById('ms-p'), txt = document.getElementById('ms-t'), as = document.getElementById('ms-as'), dest = document.getElementById('ms-d');
      var poner = function () { var p = util.filter(function (z) { return z.id === sel.value; })[0]; if (p) { txt.value = MK.rellenar(p.texto, vars); as.value = MK.rellenar(p.asunto || '', vars); } };
      sel.onchange = poner; if (pref) poner(); else if (o.texto) txt.value = o.texto;
      var gC = h.querySelector('[data-chips="canal"]');
      var verCanal = function (c) { canal = c; document.getElementById('ms-h').textContent = c === 'whatsapp' ? 'Mensaje por WhatsApp' : 'Correo'; document.getElementById('ms-asb').style.display = c === 'correo' ? '' : 'none'; dest.value = c === 'whatsapp' ? (o.telefono || '') : (o.correo || ''); if (o.enlace) { var nr = c === 'correo'; document.getElementById('nr').hidden = !nr; document.getElementById('ms-n').hidden = nr; document.getElementById('ms-ok').textContent = nr ? 'Enviar correo' : 'Abrir y anotar'; if (nr && !as.value) as.value = o.asunto || 'Su enlace de ECOVSA'; } };
      gC._cambio = verCanal; verCanal(canal);
      document.getElementById('ms-ok').onclick = function () {
        var d = dest.value.trim(), t = txt.value.trim();
        if (!t) { MK.aviso('Escribe el mensaje.'); return; }
        if (canal === 'correo' && o.enlace) {
          if (!/@/.test(d)) { MK.aviso('Escribe un correo válido.'); return; } if (t.indexOf(o.enlace) < 0) { MK.aviso('El mensaje tiene que llevar el enlace.'); return; }
          var nr = MK.nrLee(); if (nr.error) { MK.aviso(nr.error); return; } var cop = nr.copia, sig = o.siguiente && (document.getElementById('ms-sg') || {}).checked ? o.siguiente : undefined, asu = as.value;
          MK.saleCorreo(h, { titulo: 'Enviando el enlace…', hecho: 'El enlace ya salió', para: d, copia: cop, manda: function () { return MK.api('api_enlaceCorreo', MK.pin, { ref: o.ref, refTipo: o.refTipo || 'op', para: d, contacto: o.contacto || '', asunto: asu, cuerpo: t, copia: cop, miCorreo: nr.mio, plantilla: sel.value, siguiente: sig }); },
            otro: function () { location.href = 'mailto:' + encodeURIComponent(d) + '?subject=' + encodeURIComponent(asu) + '&body=' + encodeURIComponent(t); } }).then(function (x) { if (!x) return; MK.nrYa(nr.mio); MK.cambio({ tipo: 'actividad', ref: o.ref }); if (typeof o.alEnviar === 'function') o.alEnviar('correo', d); });
          return;
        }
        if (canal === 'whatsapp') {
          var n = MK.telWa(d); if (!n) { MK.aviso('Escribe un número de WhatsApp.'); return; }
          window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(t), '_blank');
        } else {
          if (!/@/.test(d)) { MK.aviso('Escribe un correo válido.'); return; }
          location.href = 'mailto:' + encodeURIComponent(d) + '?subject=' + encodeURIComponent(as.value) + '&body=' + encodeURIComponent(t);
        }
        if (sel.value) MK.api('api_crmUsarPlantilla', MK.pin, sel.value).catch(function () {});
        if (o.ref) MK.api('api_crmGuardarActividad', MK.pin, { tipo: canal, ref: o.ref, refTipo: o.refTipo || 'op', cuenta: o.cuenta || '', contacto: o.contacto || '',
          texto: (canal === 'correo' && as.value ? as.value + ' — ' : '') + t.slice(0, 400), resultado: 'Enviado', plantilla: sel.value, siguiente: o.siguiente && (document.getElementById('ms-sg') || {}).checked ? o.siguiente : undefined }).then(function () { MK.cambio({ tipo: 'actividad', ref: o.ref }); }, function () {});
        MK.cerrarHoja(); MK.aviso('Mensaje listo · quedó anotado');
        if (typeof o.alEnviar === 'function') { try { o.alEnviar(canal, d); } catch (e) { console.error(e); } }
      };
    });
  };

  /* ── api 3.16 · encuesta de satisfacción: enviarla o recordarla con el mensaje de siempre ── */
  function encTexto(texto, contacto) {
    var pila = String(contacto || '').trim().split(/\s+/)[0] || '';
    return MK.rellenar(String(texto || '').replace(/,?\s*\{contacto\}/, pila ? ', ' + pila : ''), {});
  }
  MK.encEnviar = function (clienteId, op) {
    op = op || {};
    MK.api('api_encPreparar', MK.pin, clienteId).then(function (r) {
      if (!r || !r.ok) { MK.aviso((r && r.error) || 'No se pudo preparar la encuesta.'); return; }
      MK.mensaje({ canal: r.telefono ? 'whatsapp' : 'correo', telefono: r.telefono, correo: r.correo, cuenta: r.cliente, contacto: r.contacto,
        texto: encTexto(r.texto, r.contacto), ref: String(clienteId), refTipo: 'cli',
        alEnviar: function (canal) {
          MK.api('api_encMarcarEnviada', MK.pin, r.encuestaId, canal).then(function (x) {
            if (x && x.ok) MK.aviso('Encuesta enviada a ' + r.cliente + ' · queda en «Enviadas»'); else if (x && x.error) MK.aviso(x.error);
            if (op.alEnviar) op.alEnviar(); MK.cambio({ tipo: 'encuesta' });
          }, function () {});
        } });
    }, function (e) { MK.aviso(e.message || 'Sin conexión'); });
  };
  MK.encRecordar = function (v, op) {
    op = op || {};
    var txt = '{saludo}, {contacto}. Le recordamos la encuesta de ECOVSA; son 2 minutos y puede seguir donde se quedó:\n' + v.enlace + '\n\nGracias.\n{firma}';
    MK.mensaje({ canal: v.canal === 'correo' || !v.telefono ? 'correo' : 'whatsapp', telefono: v.telefono, correo: v.correo, cuenta: v.cliente, contacto: v.contacto,
      texto: encTexto(txt, v.contacto), ref: String(v.clienteId), refTipo: 'cli',
      alEnviar: function () {
        MK.api('api_encMarcarEnviada', MK.pin, v.encuestaId, '', true).then(function () { MK.aviso('Recordatorio enviado'); if (op.alEnviar) op.alEnviar(); }, function () {});
      } });
  };

  /* ── arranque ── */
  /* api 3.74 · Cascada al entrar a cualquier pantalla de Mercadeo (Mi día comercial trae la suya): cuando ya no queda
     ningún «Cargando…» a la vista, lo que se ve aparece de arriba abajo, uno tras otro. Sin movimiento con «reducir movimiento». */
  /* api 3.121a · las cifras de las tarjetas (.kpi b) cuentan desde 0 hasta su valor (≈0,75 s) mientras su tarjeta sube en la Cascada.
     Conserva el signo, las comas y los decimales del texto; sin movimiento con «reducir movimiento». */
  MK.contarCifras = function (raiz) {
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
    [].slice.call((raiz || document).querySelectorAll('.kpi b')).slice(0, 12).forEach(function (b, k) {
      if (b.children.length || b.getAttribute('data-cuenta')) return;
      var tx = b.textContent, mt = tx.match(/\d[\d,]*(\.\d+)?/); if (!mt) return;
      var num = parseFloat(mt[0].replace(/,/g, '')); if (!isFinite(num) || num < 1 || num > 1e9) return;
      var dec = mt[1] ? mt[1].length - 1 : 0, ini = performance.now() + 150 + k * 70, dur = 750;
      b.setAttribute('data-cuenta', '1');
      (function paso(t) {
        var x = Math.min(1, Math.max(0, (t - ini) / dur)), e = 1 - Math.pow(1 - x, 3);
        if (x >= 1) { b.textContent = tx; b.removeAttribute('data-cuenta'); return; }
        b.textContent = tx.replace(mt[0], (num * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
        requestAnimationFrame(paso);
      })(performance.now());
    });
  };
  function cascadaAlEntrar(pagina) {
    if (pagina === 'inicio' || MARCO || cascadaAlEntrar._ya) return; cascadaAlEntrar._ya = true;
    var m = document.getElementById('main'); if (!m || !window.MutationObserver) return;
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
    m.classList.add('mk-espera');
    var t0 = Date.now(), tt = null, hecho = false, ob = new MutationObserver(function () { clearTimeout(tt); tt = setTimeout(revisar, 60); });
    function visible(e) { return e.offsetParent !== null && e.getBoundingClientRect().height > 0; }
    function revisar() {
      if (hecho) return;
      var esperando = [].some.call(m.querySelectorAll('.cargando'), visible);
      if (esperando && Date.now() - t0 < 6000) { tt = setTimeout(revisar, 120); return; }
      hecho = true; ob.disconnect(); m.classList.remove('mk-espera');
      if (esperando) return;
      var alto = window.innerHeight, L = [];
      (function abrir(lista, nivel) {
        lista.forEach(function (e) {
          if (!visible(e) || L.length >= 14) return;
          var r = e.getBoundingClientRect(); if (r.top > alto) return;
          var hijos = [].filter.call(e.children, visible);
          if (nivel < 2 && r.height > alto * 0.55 && hijos.length > 1) abrir(hijos, nivel + 1); else L.push(e);
        });
      })([].slice.call(m.children), 0);
      L.forEach(function (e, i) { e.style.setProperty('--ci', i); e.classList.add('mk-ci'); });
      MK.contarCifras(m);
      setTimeout(function () { L.forEach(function (e) { e.classList.remove('mk-ci'); e.style.removeProperty('--ci'); }); }, 900 + L.length * 60);
    }
    ob.observe(m, { childList: true, subtree: true });
    tt = setTimeout(revisar, 60);
  }
  /* api 3.78 · Novedades: la presentación corta de lo nuevo (novedades.js + novedades/mercadeo.js, se cargan aparte y tarde,
     para no frenar ninguna pantalla). Sale sola una vez por persona y por versión del contenido; queda en el menú. */
  var NOV_V = '3.78';
  function cargarJs(src) { return new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = src + '?v=' + NOV_V; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }); }
  function novCargar() {
    if (window.ECO_NOV && ECO_NOV._mer) return Promise.resolve();
    return (window.ECO_NOV ? Promise.resolve() : cargarJs('novedades.js')).then(function () { return cargarJs('novedades/mercadeo.js'); }).then(function () { ECO_NOV._mer = 1; });
  }
  MK.novedades = function () {
    var m = document.getElementById('mk-menu'); if (m) m.classList.remove('si');
    novCargar().then(function () { ECO_NOV.abrir('mercadeo', MK.usuario && MK.usuario.nombre); }, function () { MK.aviso('No se pudieron abrir las novedades. Revisa la conexión.'); });
  };
  function novRevisar() {
    if (novRevisar._ya || MARCO) return; novRevisar._ya = 1;
    setTimeout(function () { if (!MK.usuario) return; novCargar().then(function () { ECO_NOV.revisar('mercadeo', MK.usuario.nombre); }, function () {}); }, 4000);
  }
  MK.iniciar = function (pagina, alListo) {
    MK._pag = pagina;
    document.body.classList.add('mk');
    try { var v = localStorage.getItem(K_PIN); if (v) MK.pin = JSON.parse(v); } catch (e) { MK.pin = ''; }
    if (!MK.pin) { location.href = 'index.html'; return; }
    pintarBarra(pagina);
    var main = document.getElementById('main');
    /* api 3.121a · el «Cargando…» escrito en la página se cambia por la espera nueva (en blanco · emblema con mensaje pasado 1 s) */
    if (main && main.children.length === 1 && main.firstElementChild.classList.contains('cargando') && !main.firstElementChild.classList.contains('mk-esp')) MK.cargando(main, main.firstElementChild.textContent.replace(/^\s*$/, '') || 'Cargando…');
    /* api 3.74 · la base (quién es, ajustes y números del menú) sale de la copia: la pantalla pide sus datos de una vez,
       sin esperar esta vuelta. Si al llegar la base es de otra persona o de otro día, la pantalla se vuelve a abrir. */
    var kB = MK.copia.clave('api_crmBase', []), cB = MK.copia.leer(kB);
    if (cB && cB.ok && cB.usuario) {
      MK.base = cB; MK.usuario = cB.usuario; MK.hoy = cB.hoy; pintarBarra(pagina); cascadaAlEntrar(pagina);
      /* después de que termine de leerse el resto de la página (sus variables se definen más abajo) */
      novRevisar();
      setTimeout(function () { try { alListo(cB); } catch (e) { console.error(e); if (main) main.innerHTML = '<div class="aviso rj">Error al pintar la pantalla: ' + MK.esc(e.message) + '</div>'; } }, 0);
    }
    MK.api('api_crmBase', MK.pin).then(function (b) {
      if (cB && b && b.ok) {
        if (!b.usuario || b.usuario.nombre !== cB.usuario.nombre || b.usuario.rol !== cB.usuario.rol || b.hoy !== cB.hoy) { MK.copia.limpiar(); location.reload(); return; }
        MK.base = b; MK.usuario = b.usuario; MK.copia.guardar(kB, b);
        var nv0 = document.getElementById('mnav'); if (nv0) { nv0.innerHTML = menuHtml(pagina); viste(); }   // los números del menú, al día
        return;
      }
      if (cB) return;   // ya se ve la pantalla con la copia; si la base no llegó, sus datos sí dicen si falta algo
      if (b && b.ok) MK.copia.guardar(kB, b);
      if (!b || !b.ok) { if (main) main.innerHTML = '<div class="aviso rj">' + MK.esc((b && b.error) || 'No se pudo abrir mercadeo.') + ' <a href="index.html">Volver a los módulos</a></div>'; return; }
      MK.base = b; MK.usuario = b.usuario; MK.hoy = b.hoy;
      pintarBarra(pagina); cascadaAlEntrar(pagina);
      novRevisar();
      try { alListo(b); } catch (e) { console.error(e); if (main) main.innerHTML = '<div class="aviso rj">Error al pintar la pantalla: ' + MK.esc(e.message) + '</div>'; }
    }, function (e) { if (!cB && main) MK.error(main, 'No se pudo abrir. ' + e.message); });
    document.addEventListener('keydown', function (e) {
      var t = e.target, escribe = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === 'Escape') { MK.cerrarHoja(); MK.cerrarLado(); var m = document.getElementById('mk-menu'); if (m) m.classList.remove('si'); }
      if (!escribe && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'n' || e.key === 'N') && MK.usuario && MK.usuario.rol !== 'gerente' && !(document.getElementById('hoja') || {}).classList?.contains('si')) { e.preventDefault(); MK.captura(); }
      if (!escribe && e.key === '/') { e.preventDefault(); var q = document.getElementById('mk-q'); if (q) q.focus(); }
    });
  };
})();
