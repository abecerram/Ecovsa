(function () {
  'use strict';

  const script = document.currentScript;
  const pagina = script?.dataset.modulo;
  if (!pagina || window.top !== window || window.EcovsaApp || (/Android/i.test(navigator.userAgent) && /\bwv\b/.test(navigator.userAgent))) return;

  const html = document.documentElement;
  // 3.121a · Dentro de Mercadeo no hay Iris: las páginas del módulo cambian con el marco quieto (barra y menú fijos, fundido corto del centro)
  // que define mercadeo-kit.css. El Iris queda solo para entrar o salir del módulo; ahí se apaga la transición nativa para que no compitan.
  const esDeMercadeo = nombre => /^(Mer[A-Za-z]*|Alta)\.html$/.test(nombre || '');
  const mismoModulo = url => pagina === 'alta' && esDeMercadeo(url.pathname.split('/').at(-1));
  if (pagina !== 'alta') {
    const transicionNativa = document.createElement('style');
    transicionNativa.textContent = '@view-transition { navigation: none; }';
    script.after(transicionNativa);
  } else {
    window.addEventListener('pageswap', e => {
      try { if (e.viewTransition && e.activation?.entry && !mismoModulo(new URL(e.activation.entry.url))) e.viewTransition.skipTransition(); } catch {}
    });
    window.addEventListener('pagereveal', e => {
      try { if (e.viewTransition && new URLSearchParams(location.search).has('iris')) e.viewTransition.skipTransition(); } catch {}
    });
  }
  const rutas = [
    ['lobby', 'Mi día', 'index.html'], ['agenda', 'Agenda del equipo', 'Agenda.html'], ['inicio', 'Dirección', 'Inicio.html'],
    ['campo', 'Logística', 'Logistica.html'], ['planta', 'Planta', 'Planta.html'],
    ['alta', 'Mercadeo', 'Mercadeo.html'], ['cobros', 'Cobros', 'Cobros.html'],
    ['finanzas', 'Finanzas', 'Inicio.html#fin'], ['administracion', 'Administración', 'Administracion.html'],
    ['fumigacion', 'Fumigación', 'Fumigacion.html'], ['solicitud', 'Solicitud de pago', 'SolicitudPago.html'],
    ['certificados', 'Certificados', 'Certificado.html'], ['config', 'SOC', 'Configuracion.html'],
    ['calidad', 'Calidad', 'Calidad.html'], ['seguridad', 'Seguridad', 'Seguridad.html']
  ].map(([id, nombre, archivo]) => ({ id, nombre, archivo }));

  function sesion() {
    try { return JSON.parse(localStorage.getItem('ecovsa_pin') || 'null'); } catch { return null; }
  }

  const ui = window.EcovsaAurora = {
    pagina, rutas, permitidos: ['lobby'], iconos: {"casa":"<path d=\"M3 11l9-7 9 7\"/><path d=\"M5 10v10h14V10\"/>","personas":"<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5\"/><circle cx=\"17\" cy=\"7\" r=\"2.8\"/><path d=\"M16 12.8c2.7.2 4.6 2 5.5 5\"/>","llave":"<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l9-9M17 6l3 3M14 9l2 2\"/>","escudo":"<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z\"/>","billete":"<rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2.2\"/><circle cx=\"12\" cy=\"12\" r=\"2.8\"/><path d=\"M6 9.5v5M18 9.5v5\"/>","moneda":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M14.8 9.2a3 3 0 0 0-2.8-1.7c-1.6 0-2.7.9-2.7 2.1 0 2.9 5.6 1.6 5.6 4.5 0 1.3-1.2 2.2-2.9 2.2a3.1 3.1 0 0 1-2.9-1.8\"/><path d=\"M12 6v12\"/>","ajustes":"<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1\"/>","camion":"<path d=\"M3 6h11v10H3zM14 10h4l3 3v3h-7\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/>","maletin":"<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18\"/>","planta":"<path d=\"M3 21h18M5 21V10l5 3V10l5 3V6l4 2v13\"/>","matraz":"<path d=\"M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3\"/><path d=\"M7 15h10\"/>","brujula":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>","sello":"<circle cx=\"12\" cy=\"9\" r=\"5.5\"/><path d=\"M9 13.8 7.5 21l4.5-2.4 4.5 2.4-1.5-7.2\"/><path d=\"M10 9l1.5 1.5L14 7.5\"/>","recibo":"<circle cx=\"12\" cy=\"9\" r=\"5.5\"/><path d=\"M9 13.8 7.5 21l4.5-2.4 4.5 2.4-1.5-7.2\"/><path d=\"M10 9l1.5 1.5L14 7.5\"/>"},
    activo() { return pagina !== 'campo' || document.body?.classList.contains('es-sup'); }
  };
  html.dataset.ecovsaAurora = '';
  ui.iconos.agenda='<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h3M8 18h6"/>';
  let ultimaSesion;
  let ultimaConsulta = 0;
  let pendiente;
  let fallo = { llave: '', t: 0 };

  ui.permisos = () => {
    const llave = sesion();
    if (!llave) return Promise.resolve(false);
    if (llave === ultimaSesion && Date.now() - ultimaConsulta < 45_000) return Promise.resolve(true);
    if (pendiente?.llave === llave) return pendiente.promesa;
    if (fallo.llave === llave && Date.now() - fallo.t < 10_000) return Promise.resolve(false);

    const validar = window.google?.script?.run;
    if (!validar) return Promise.resolve(false);
    const permiso = { llave };
    pendiente = permiso;
    permiso.promesa = new Promise(resolve => {
      /* 3.181 · a los 4,5 s se deja de esperar, pero la consulta sigue viva y su respuesta sirve. Antes se botaba y
         salía otra en cada cambio de la pantalla: con el servidor lento, eso lo cargaba más (28 dic). */
      const limite = setTimeout(() => { if (sesion() === llave) ui.permitidos = ['lobby']; resolve(false); }, 4500);
      const suelta = setTimeout(() => terminar(null), 45_000);
      let terminado = false;
      function terminar(r) {
        if (terminado) return;
        terminado = true;
        clearTimeout(limite);
        clearTimeout(suelta);
        if (pendiente === permiso) pendiente = null;
        if (r?.ok && r.permisos && sesion() === llave) {
          ui.usuario = r.usuario;
          ui.permitidos = rutas.filter(m => m.id === 'lobby' || (m.id === 'agenda' && ['admin','gerente','supervisor','mercadeo','planta','cobros','operador','logistica','solidos'].includes(String(r.usuario?.rol || '').toLowerCase())) || (m.id === 'config' && String(r.usuario?.rol || '').toLowerCase() === 'admin') || ['ve', 'trabaja'].includes(r.permisos[m.id])).map(m => m.id);
          ultimaSesion = llave;
          ultimaConsulta = Date.now();
          resolve(true);
        } else {
          fallo = { llave, t: Date.now() };
          if (sesion() === llave) ui.permitidos = ['lobby'];
          resolve(false);
        }
      }
      try {
        validar.withSuccessHandler(terminar).withFailureHandler(() => terminar(null)).api_misPermisos(llave);
      } catch { terminar(null); }
    });
    return permiso.promesa;
  };

  ui.usuariosLocal = () => ui.usuario || window.MK?.usuario || window.USUARIO || window._US || {};

  // Los paneles antiguos conservan sus propios controles. Solo se añade el acceso común.
  ui.cabeceraAntigua = () => {
    if (document.body.dataset.auroraMarco !== 'antiguo' || !sesion()) return null;
    const barra = document.querySelector('body > header, #app > header, #contenido > header, header');
    if (!barra || !barra.getClientRects().length) return null;
    if (barra.querySelector('.aurora-legado')) return barra;
    const zona = document.createElement('div');
    zona.className = 'aurora-legado';
    const marca = document.createElement('button');
    marca.type = 'button';
    marca.className = 'aurora-regreso';
    marca.setAttribute('aria-label', 'Volver al Lobby');
    const imagen = document.createElement('img');
    imagen.src = 'ecovsa-emblema.png';
    imagen.alt = '';
    marca.append(imagen);
    marca.addEventListener('click', e => ui.abrirRuta?.('index.html', e));
    const modulo = document.createElement('span');
    modulo.className = 'mod';
    modulo.textContent = rutas.find(r => r.id === pagina)?.nombre || 'Dirección';
    const usuario = document.createElement('button');
    usuario.type = 'button';
    usuario.className = 'aurora-legado-usuario';
    usuario.setAttribute('aria-label', 'Tu usuario');
    usuario.textContent = 'Tu usuario';
    usuario.addEventListener('click', async () => {
      if (!window.TemaECOVSA) return;
      await ui.permisos();
      if (sesion() && !document.querySelector('#ent.bq')) TemaECOVSA.menuUsuario(usuario, ui.usuariosLocal());
    });
    zona.append(marca, modulo, usuario);
    barra.append(zona);
    return barra;
  };
})();

/* Parche del laboratorio. Trabaja sobre los controles de las páginas originales. */
(() => {
  'use strict';

  const html = document.documentElement;
  const params = new URLSearchParams(location.search);
  const vista = 'piel';
  const pruebaBarra = 'propuesta';
  const clavePiel = 'eco_aurora_piel';
  /* 3.143 · Logística abre con los nombres a la vista; quien suelte la barra ahí la conserva suelta. */
  const rielAbierto = window.EcovsaAurora?.pagina === 'campo';
  const claveRiel = rielAbierto ? 'eco_piel_riel_fijo_logistica' : 'eco_piel_riel_fijo';
  const memoria = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };
  const temas = [['noche', 'Noche Oscura'], ['clara', 'Mañana Clara']];
  const recursos = window.EcovsaAurora;
  if (!recursos) return;
  const rutas = recursos.rutas;
  const esDocumento = recursos.pagina === 'recibo';
  /* 3.121a: páginas del mismo módulo Mercadeo (sin Iris entre ellas) */
  const mismoModulo = url => recursos.pagina === 'alta' && /^(Mer[A-Za-z]*|Alta)\.html$/.test(url.pathname.split('/').at(-1) || '');
  const animar = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esTema = valor => temas.some(([k]) => k === valor);

  function crear(etiqueta, texto, atributos = {}) {
    const el = document.createElement(etiqueta);
    if (texto) el.textContent = texto;
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    return el;
  }

  function boton(texto, accion, atributos = {}) {
    const el = crear('button', texto, { type: 'button', ...atributos });
    el.addEventListener('click', accion);
    return el;
  }

  function cambiarTema(valor, persistir) {
    if (!esTema(valor)) return;
    html.dataset.pgPiel = valor;
    const tablero = document.getElementById('tablero');
    if (tablero) tablero.dataset.piel = valor;
    if (persistir) memoria.set(clavePiel, valor);
    for (const b of document.querySelectorAll('#tm-menu-us [data-piel]')) {
      b.setAttribute('aria-pressed', String(b.dataset.piel === valor));
    }
  }

  html.dataset.pgVista = vista;
  if (vista === 'piel' && pruebaBarra) html.dataset.pgBarra = pruebaBarra;
  const temaInicial = esTema(params.get('tema')) ? params.get('tema') : memoria.get(clavePiel);
  cambiarTema(temaInicial === 'clara' ? 'clara' : 'noche', !!temaInicial);
  window.addEventListener('storage', e => { if (e.key === clavePiel) cambiarTema(e.newValue, false); });

  const paginas = new Set(["index.html","Logistica.html","Agenda.html","Inicio.html","Planta.html","Mercadeo.html","Cobros.html","Configuracion.html","Calidad.html","Seguridad.html","Fumigacion.html","MerAgenda.html","MerAjustes.html","MerCliente.html","MerClientes.html","MerCompras.html","MerCuenta.html","MerDocumentos.html","MerEncuestas.html","MerEntregables.html","MerMinsa.html","MerOportunidad.html","MerOportunidades.html","MerReportes.html","MerTarifario.html","Administracion.html","Alta.html","SolicitudPago.html","Certificado.html","Panel.html","RCartera.html","RZona.html"]);
  function resolver(href) {
    try {
      const url = new URL(href, location.href);
      const id = url.searchParams.get('p');
      const ruta = rutas.find(r => r.id === id);
      if (ruta) {
        const local = new URL(ruta.archivo, location.href);
        for (const [k, v] of url.searchParams) if (k !== 'p') local.searchParams.set(k, v);
        if (url.hash) local.hash = url.hash;
        return resolver(local);
      }
      if (new URL('.', url).href !== new URL('.', location.href).href) return null;
      const nombre = url.pathname.split('/').at(-1);
      if (nombre === 'Index.html') {
        url.pathname = new URL('Logistica.html', url).pathname;
        return url;
      }
      if (nombre === 'Finanzas.html') {
        const finanzas = new URL('Inicio.html', location.href);
        finanzas.hash = url.hash || 'fut';
        return finanzas;
      }
      return paginas.has(nombre) ? url : null;
    } catch { return null; }
  }

  let navegando = false;
  let ultimoClic;
  const puntoIris = /^(\d{1,3})-(\d{1,3})$/.exec(params.get('iris') || '')?.slice(1).map(Number);
  const llegaIris = !esDocumento && vista === 'piel' && puntoIris?.every(n => n <= 100) && animar();
  if (llegaIris) {
    html.dataset.pgIris = 'espera';
    html.style.setProperty('--pg-x', puntoIris[0] + '%');
    html.style.setProperty('--pg-y', puntoIris[1] + '%');
  }
  /* PROPUESTA · la escena se pone apenas existe la página: el emblema no desaparece mientras cambia de pantalla */
  if (llegaIris && !window.EcovsaApp) {
    let si = !!window.ECO_ESPERAS;
    if (!si && !window.PUENTE) try { const v = localStorage.getItem('eco_esperas'); si = v ? v === '1' : localStorage.getItem('eco_esperas_todos') !== '0'; } catch {}
    const pon = () => { if (!document.body) return false; const i = crear('div', '', { class: 'pg-iris', 'data-fase': 'llegada', 'aria-hidden': 'true' }); i.append(orbita(nombreDe(location))); document.body.append(i); return true; };
    if (si) new MutationObserver((_, o) => { if (pon()) o.disconnect(); }).observe(html, { childList: true });
  }
  if (params.has('iris')) {
    const limpia = new URL(location.href);
    limpia.searchParams.delete('iris');
    try { history.replaceState(history.state, '', limpia); } catch {}
  }

  /* PROPUESTA · el logo de ECOVSA en movimiento. La misma escena para cargador.js y para el Iris; el dibujo está en aurora-interna.css (.eo). */
  /* las cuatro piezas van aquí adentro (los mismos dibujos de entrada-*.png, a su tamaño real): el disco nunca sale vacío esperándolas */
  const PIEZAS = { gl: 'data:image/webp;base64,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', bi: 'data:image/webp;base64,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', fa: 'data:image/webp;base64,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', fb: 'data:image/webp;base64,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' };
  function orbita(nombre, arma) {
    const eo = crear('div', '', { class: 'eo' + (arma && animar() ? ' eo-arma eo-espera' : '') });
    eo.style.setProperty('--eo-t', Date.now() % 1600);   /* una media vuelta de las flechas */
    const im = c => '<img class="eo-' + c + '" src="' + PIEZAS[c] + '" alt="" draggable="false" decoding="sync">';
    eo.innerHTML = '<div class="eo-fondo"></div><div class="eo-c"><div class="eo-e"><div class="eo-x"><div class="eo-d"><i class="eo-b"></i>' +
      im('gl') + im('bi') + '<div class="eo-f">' + im('fa') + im('fb') + '</div></div></div></div><span class="eo-l"></span><span class="eo-v">Ecología · Vida · Salud</span><p class="eo-m"></p></div><i class="eo-3"></i>';
    const dice = nombre ? 'Preparando ' + nombre + '…' : 'Un momento…', m = eo.querySelector('.eo-m');
    m.textContent = dice;
    if (arma) Promise.race([Promise.allSettled([...eo.querySelectorAll('img')].map(p => p.decode())), new Promise(r => setTimeout(r, 700))]).then(() => eo.classList.remove('eo-espera'));
    setTimeout(() => { if (eo.isConnected && m.textContent === dice) m.textContent = 'Sigue cargando, gracias por esperar'; }, 4500);
    return eo;
  }
  /* se va: el emblema vuela a su lugar en la barra y desde ahí se abre la pantalla. No tapa los toques. */
  function salirOrbita(eo, fin) {
    const D = 460, caja = eo.parentElement, marca = document.querySelector('.pg-barra :is(.pg-marca, .lg, .aurora-regreso, .tm-marca), #sysbar .lg, body.es-sup > header .logo-img-header');
    caja.style.pointerEvents = 'none';
    const d = marca?.getBoundingClientRect(), x = eo.querySelector('.eo-x'), disco = eo.querySelector('.eo-d'), o = x.getBoundingClientRect(), fondo = eo.querySelector('.eo-fondo');
    const op = (el, kf, ms, extra) => el.animate(kf, { duration: ms, fill: 'both', ...extra });
    if (!animar() || !(d?.width > 0 && o.width > 0)) { op(eo, [{ opacity: 1 }, { opacity: 0 }], 200); setTimeout(fin, 210); return; }
    eo.classList.remove('eo-arma', 'eo-espera');
    for (const e of eo.querySelectorAll('.eo-e > i')) op(e, { opacity: [1, 0], scale: ['1', '1.28'] }, 220, { easing: 'ease-out' });
    for (const e of eo.querySelectorAll('.eo-l,.eo-m,.eo-v,.eo-3')) op(e, [{ opacity: 1 }, { opacity: 0 }], 140);
    const tx = d.left + d.width / 2, ty = d.top + d.height / 2, vuelo = { easing: 'cubic-bezier(.55,0,.15,1)' };
    op(x, { transform: ['none', `translateX(${tx - o.left - o.width / 2}px)`] }, 300, vuelo);
    op(disco, { transform: ['none', `translateY(${ty - o.top - o.height / 2}px) scale(${.78 * Math.min(d.width, d.height) / o.width})`] }, 300, { easing: 'cubic-bezier(.3,0,.1,1)' });
    op(disco.querySelector('.eo-b'), { transform: ['scale(.3)', 'scale(1)'], opacity: [0, 1] }, 180);
    op(x, [{ opacity: 1 }, { opacity: 0 }], 90, { delay: D - 110 });
    if (window.CSS?.registerProperty) {
      fondo.style.webkitMask = fondo.style.mask = `radial-gradient(circle at ${tx}px ${ty}px, #0000 calc(var(--eo-r) - 14vmax), #000 var(--eo-r))`;
      op(fondo, { '--eo-r': ['0px', Math.ceil(Math.hypot(Math.max(tx, innerWidth - tx), Math.max(ty, innerHeight - ty)) + .15 * Math.max(innerWidth, innerHeight)) + 'px'] }, D - 110, { delay: 110, easing: 'cubic-bezier(.45,0,.4,1)' });
    } else op(fondo, [{ opacity: 1 }, { opacity: 0 }], D - 110, { delay: 110 });
    setTimeout(fin, D + 10);
  }
  window.ECO_ORBITAL = { escena: orbita, salir: salirOrbita };

  function marcaOrbital(nombre) {
    const marca = crear('div', '', { class: 'pg-orbital' });
    const etapa = crear('div', '', { class: 'pg-orbital-etapa' });
    const disco = crear('div', '', { class: 'pg-orbital-disco' });
    const flechas = crear('div', '', { class: 'pg-orbital-flechas' });
    const imagen = parte => crear('img', '', { src: 'entrada-' + parte + '.png', alt: '', draggable: 'false' });
    flechas.append(imagen('flecha-a'), imagen('flecha-b'));
    disco.append(imagen('globo'), imagen('bio'), flechas);
    /* 3.174 · el emblema aparece entero: con sus cuatro piezas listas, o al cabo de 1.2 s */
    const piezas = [...disco.querySelectorAll('img')];
    if (!piezas.every(p => p.complete)) {
      for (const p of piezas) p.style.visibility = 'hidden';
      Promise.race([Promise.allSettled(piezas.map(p => p.decode())), new Promise(r => setTimeout(r, 1200))])
        .then(() => { for (const p of piezas) p.style.visibility = ''; });
    }
    etapa.append(disco);
    const lema = crear('span', '', { class: 'pg-orbital-lema' });
    lema.append(crear('i'), crear('i'), crear('i'), document.createTextNode('Ecología · Vida · Salud'));
    marca.append(etapa, lema);
    return marca;
  }

  function montarIris(fase, nombre) {
    const iris = crear('div', '', { class: 'pg-iris', 'data-fase': fase, 'aria-hidden': 'true' });
    iris.append(window.ECO_ESPERAS ? orbita(nombre, fase === 'salida') : marcaOrbital(nombre));
    document.body.append(iris);
    return iris;
  }

  function quitarIris() {
    document.querySelector('.pg-iris')?.remove();
    delete html.dataset.pgIris;
    html.style.removeProperty('--pg-x');
    html.style.removeProperty('--pg-y');
    navegando = false;
  }

  function recibirIris() {
    const iris = document.querySelector('.pg-iris') || montarIris('llegada', nombreDe(location));
    html.dataset.pgIris = 'llegada';
    const inicio = performance.now();
    function esperarPantalla() {
      if (!iris.isConnected) return;
      const cargando = document.querySelector('#eco-cortina:not(.fuera)') ||
        (recursos.pagina === 'lobby' && document.querySelector('#cargando:not([hidden], [data-error])'));
      const tiempo = performance.now() - inicio;
      if (tiempo < 140 || cargando) {
        requestAnimationFrame(esperarPantalla);
        return;
      }
      const eo = iris.querySelector('.eo');
      if (eo) { iris.dataset.fase = 'revelar'; salirOrbita(eo, quitarIris); return; }
      const marca = document.querySelector('.pg-barra :is(.pg-marca, .lg, .aurora-regreso, .tm-marca), body.es-sup > header .logo-img-header');
      const destino = marca?.getBoundingClientRect();
      const origen = iris.querySelector('.pg-orbital-disco').getBoundingClientRect();
      const acoplar = destino?.width > 0 && destino.height > 0 && origen.width > 0;
      if (acoplar) {
        iris.style.setProperty('--pg-acople-x', (destino.left + destino.width / 2 - origen.left - origen.width / 2) + 'px');
        iris.style.setProperty('--pg-acople-y', (destino.top + destino.height / 2 - origen.top - origen.height / 2) + 'px');
        iris.style.setProperty('--pg-acople-escala', Math.min(destino.width, destino.height) / origen.width);
        iris.dataset.pgAcople = '';
      }
      iris.dataset.fase = 'revelar';
      setTimeout(quitarIris, acoplar ? 340 : 265);
    }
    requestAnimationFrame(esperarPantalla);
  }

  /* 3.226 · el nombre que se lee en el Aro: el del módulo al que se va */
  function nombreDe(a) {
    const archivo = a.pathname.split('/').at(-1) || 'index.html';
    if (archivo === 'Inicio.html') return /^#f/.test(a.hash) ? 'Finanzas' : 'Dirección';
    if (/^(Mer[A-Za-z]*|Alta)\.html$/.test(archivo)) return 'Mercadeo';
    return rutas.find(r => r.archivo === archivo)?.nombre || '';
  }

  function navegar(url, evento) {
    const a = resolver(url);
    if (!a || !recursos.activo()) return false;
    if (navegando || document.querySelector('#ent.bq')) return true;
    if (mismoModulo(a) && a.pathname !== location.pathname) { location.assign(a); return true; }
    if (a.pathname === location.pathname && a.search === location.search) {
      if (a.hash !== location.hash) location.assign(a);
      return true;
    }
    if (!animar()) { location.assign(a); return true; }
    navegando = true;
    const iris = montarIris('salida', nombreDe(a));
    const origen = evento?.detail ? evento : performance.now() - (ultimoClic?.desde ?? -Infinity) <= 550 ? ultimoClic : null;
    const porcentaje = (p, ancho) => Math.min(100, Math.max(0, Math.round(100 * (p ?? ancho / 2) / ancho)));
    const x = porcentaje(origen?.clientX, innerWidth);
    const y = porcentaje(origen?.clientY, innerHeight);
    iris.style.setProperty('--pg-x', x + '%');
    iris.style.setProperty('--pg-y', y + '%');
    a.searchParams.set('iris', x + '-' + y);
    setTimeout(() => location.assign(a), 355);
    return true;
  }

  document.addEventListener('click', e => {
    ultimoClic = e.detail ? { clientX: e.clientX, clientY: e.clientY, desde: performance.now() } : undefined;
  }, true);
  document.addEventListener('click', e => {
    if (vista !== 'piel' || esDocumento || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const enlace = e.target.closest?.('a[href]:not([download],[data-no-iris],[onclick])');
    if (!enlace || enlace.target && enlace.target !== '_self') return;
    const url = new URL(enlace.href);
    if (url.protocol !== location.protocol) return;
    const mismaCarpeta = new URL('.', url).href === new URL('.', location.href).href;
    if (!recursos.activo() || !mismaCarpeta || url.hash || !resolver(url)) return;
    if (mismoModulo(url) && !window.TemaECOVSA?.aMedias?.()) return;   /* 3.121a: dentro de Mercadeo, navegación normal con marco quieto (con cambios sin guardar sigue pasando por el aviso) */
    e.preventDefault();
    abrirModulo(url.href, e);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) quitarIris(); });
  recursos.navegar = navegar;
  recursos.abrirRuta = abrirModulo;

  recursos.presentarBloqueo = (pantalla, nombre, abrir, motivo) => {
    if (!recursos.activo()) return false;
    recursos.cerrarSelectorBarra?.();
    document.querySelectorAll('dialog.pg-confirmacion[open],dialog.pg-espera[open],dialog.pg-selector[open]').forEach(d => d.close());
    pantalla.setAttribute('aria-label', 'Pantalla bloqueada');
    pantalla.setAttribute('aria-modal', 'true');
    pantalla.classList.add('pg-bq-lista');
    const acciones = crear('div', '', { class: 'pg-bq-acciones' });
    const botones = crear('div', '', { class: 'pg-bq-botones' });
    const identidad = crear('p', '', { class: 'pg-bq-identidad' });
    const usuario = recursos.usuariosLocal();
    const nombreVisible = nombre || usuario.nombre || 'Tu sesión';
    const iniciales = nombreVisible.split(/\s+/).slice(0, 2).map(palabra => palabra[0]).join('');
    identidad.append(crear('span', iniciales, { 'aria-hidden': 'true' }), crear('b', nombreVisible), crear('small', usuario.rotulo || window.TemaECOVSA?.roles?.[usuario.rol] || ''));
    function abrirFormulario(cambiarUsuario) {
      acciones.remove();
      pantalla.classList.remove('pg-bq-lista');
      abrir(cambiarUsuario);
      if (!cambiarUsuario) pantalla.querySelector('.bq-formulario .go')?.setAttribute('aria-label', 'Desbloquear');
    }
    const continuar = boton('Desbloquear', () => abrirFormulario(false));
    botones.append(continuar, boton('Cambiar usuario', () => abrirFormulario(true), { class: 'pg-bq-cambiar' }));
    acciones.append(crear('h2', motivo === 'inactividad' ? 'Bloqueo por inactividad' : 'Pantalla bloqueada'), identidad, botones);
    pantalla.append(acciones);
    continuar.focus({ preventScroll: true });
    return true;
  };

  function opciones(titulo, items, conBusqueda) {
    document.querySelector('.pg-selector')?.remove();
    const dialogo = crear('dialog', '', { class: 'pg-selector', 'aria-labelledby': 'pg-selector-titulo' });
    const header = crear('header');
    const list = crear('div', '', { class: 'pg-opciones' });
    header.append(crear('strong', titulo, { id: 'pg-selector-titulo' }), boton('Cerrar', () => dialogo.close()));
    dialogo.append(header);
    const buscar = conBusqueda ? crear('input', '', { type: 'search', placeholder: 'Buscar módulo', 'aria-label': 'Buscar módulo' }) : null;
    const pintar = () => {
      const q = buscar?.value.trim().toLocaleLowerCase('es') || '';
      list.replaceChildren(...items.filter(x => x.nombre.toLocaleLowerCase('es').includes(q)).map(x => boton(x.nombre, e => {
        dialogo.close();
        x.accion(e);
      })));
      if (!list.childElementCount) list.append(crear('p', 'Sin coincidencias'));
    };
    if (buscar) {
      buscar.addEventListener('input', pintar);
      buscar.addEventListener('keydown', e => {
        if (e.key === 'Enter') list.querySelector('button')?.click();
      });
      dialogo.append(buscar);
    }
    dialogo.append(list);
    dialogo.addEventListener('close', () => dialogo.remove());
    document.body.append(dialogo);
    pintar();
    dialogo.showModal();
    buscar?.focus();
  }

  async function modulos(evento) {
    const control = document.querySelector('.pg-barra .pg-modulo');
    if (!recursos.activo() || !control) return;
    if (control.getAttribute('aria-expanded') === 'true') { recursos.cerrarSelectorBarra?.(); control.focus(); return; }
    if (control.getAttribute('aria-busy') === 'true') return;
    control.setAttribute('aria-busy', 'true');
    await recursos.permisos();
    control.removeAttribute('aria-busy');
    if (!control.isConnected || document.querySelector('#ent.bq')) return;
    const escribir = !evento?.detail || matchMedia('(min-width: 768px)').matches;
    if (recursos.abrirSelectorBarra?.(control, abrirModulo, escribir)) return;
    const permitidos = rutas.filter(x => recursos.permitidos.includes(x.id) && x.id !== recursos.pagina && !['certificados', 'fumigacion', 'agenda', 'solicitud', 'lobby', 'config'].includes(x.id));
    opciones('Módulos', permitidos.map(x => ({ nombre: x.nombre, accion: e => abrirModulo(x.archivo, e) })), true);
  }

  function abrirModulo(archivo, evento) {
    const tema = window.TemaECOVSA;
    if (!tema?.aMedias?.()) { navegar(archivo, evento); return; }
    if (tema.confirmarSalida) tema.confirmarSalida(() => navegar(archivo));
    else recursos.confirmar({ titulo: '¿Salir sin guardar?', mensaje: 'Hay cambios sin guardar en esta pantalla.',
      cancelar: 'Seguir aquí', boton: 'Salir sin guardar', peligro: true }, ok => { if (ok) navegar(archivo); });
  }

  /* 3.226 · solo para administradores: las cargas nuevas o las de antes, en este equipo.
     No recarga la pantalla, así no se pierde nada escrito: se ven en la siguiente que se abra. */
  function interruptorCargas(menu) {
    if (menu.querySelector('.pg-cargas') || recursos.usuariosLocal().rol !== 'admin') return;
    const grupo = crear('fieldset', '', { class: 'pg-temas pg-cargas' }), controles = crear('div'), nota = crear('small', '', { role: 'status' });
    let si = memoriaCargas();
    const pares = [['0', 'Las de antes'], ['1', 'Nuevas']].map(([v, t]) => boton(t, e => {
      e.stopPropagation();
      try { localStorage.setItem('eco_esperas', v); } catch { return; }
      si = v; pinta(); nota.textContent = 'Se ve en la próxima pantalla que abras, solo en este equipo.';
    }, { 'data-v': v }));
    const pinta = () => pares.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === si)));
    pinta(); controles.append(...pares); grupo.append(crear('legend', 'Pantallas de carga'), controles, nota);
    menu.firstElementChild?.after(grupo);
  }
  function memoriaCargas() { try { return localStorage.getItem('eco_esperas') || (localStorage.getItem('eco_esperas_todos') === '0' ? '0' : '1'); } catch { return '1'; } }

  function actualizarMenuUsuario() {
    const menu = document.getElementById('tm-menu-us');
    if (menu) interruptorCargas(menu);
    if (!menu || menu.querySelector('.pg-temas')) return;
    const actual = menu.querySelector('.aurora-temas');
    if (actual) {
      actual.classList.add('pg-temas');
      for (const [id, nombre] of temas) {
        const control = actual.querySelector('[data-piel="' + id + '"]');
        if (control) {
          control.textContent = nombre;
          control.addEventListener('click', () => cambiarTema(id, true));
        }
      }
      return;
    }
    const grupo = crear('fieldset', '', { class: 'pg-temas' });
    const controles = crear('div');
    for (const [id, nombre] of temas) controles.append(boton(nombre, () => cambiarTema(id, true), {
      'data-piel': id, 'aria-pressed': String(html.dataset.pgPiel === id)
    }));
    grupo.append(crear('legend', 'Apariencia'), controles);
    menu.firstElementChild?.after(grupo);
  }

  function activo(a) {
    if (document.body.classList.contains('ag2-anfitrion-activo') || document.body.classList.contains('ag2-bandeja-activa')) return a.hasAttribute('data-ag2-agenda');
    return a.classList.contains('on') || a.getAttribute('aria-current') === 'page';
  }

  function etiqueta(a) {
    const copia = a.cloneNode(true);
    copia.querySelectorAll('svg, em, .n, small').forEach(n => n.remove());
    return copia.textContent.trim();
  }

  let firmaMovil = '';
  function movil(opcionesNativas) {
    const firma = opcionesNativas.map(a => [etiqueta(a), activo(a), a.querySelector('svg')?.getAttribute('class')].join(':')).join('|');
    if (firma === firmaMovil) return;
    firmaMovil = firma;
    let barra = document.querySelector('.pg-movil');
    if (!barra) {
      barra = crear('nav', '', { class: 'pg-movil', 'aria-label': 'Navegación del módulo' });
      document.body.append(barra);
    }
    document.body.dataset.pgMovil = '';
    const botones = opcionesNativas.map(a => {
      const item = boton('', () => a.click());
      if (activo(a)) item.setAttribute('aria-current', 'page');
      const ic = a.querySelector('svg');
      if (ic) item.append(ic.cloneNode(true));
      item.append(crear('span', etiqueta(a)));
      return item;
    });
    barra.replaceChildren(...botones);
    const activa = barra.querySelector('[aria-current="page"]');
    if (activa && barra.clientWidth) barra.scrollLeft = activa.offsetLeft - (barra.clientWidth - activa.offsetWidth) / 2;
  }

  function fijar(riel) {
    if (!riel.querySelector(':scope > .pg-riel-encabezado')) {
      const encabezado = crear('div', '', { class: 'pg-riel-encabezado' });
      encabezado.append(crear('i'), crear('span', rutas.find(r => r.id === recursos.pagina)?.nombre));
      riel.prepend(encabezado);
    }
    let pie = riel.querySelector(':scope > .pg-riel-pie');
    if (!pie) {
      pie = crear('div', '', { class: 'pg-riel-pie' });
      riel.append(pie);
    }
    if (pie.querySelector('.pg-fijar')) return;
    const b = boton('', () => {
      const fijo = document.body.dataset.pgFijo !== 'true';
      document.body.dataset.pgFijo = String(fijo);
      memoria.set(claveRiel, fijo ? '1' : '0');
      rotulo();
    }, { class: 'pg-fijar' });
    const texto = crear('span');
    const icono = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icono.setAttribute('viewBox', '0 0 24 24');
    icono.setAttribute('aria-hidden', 'true');
    const trazo = document.createElementNS(icono.namespaceURI, 'path');
    trazo.setAttribute('d', 'm9 4 11 11-4 1-2 4-3-5-7-3 4-2 1-6Zm2 11-6 6');
    icono.append(trazo);
    const interruptor = crear('i', '', { class: 'pg-pin-estado', 'aria-hidden': 'true' });
    b.append(icono, texto, interruptor);
    function rotulo() {
      const fijo = document.body.dataset.pgFijo === 'true';
      texto.textContent = fijo ? 'Soltar barra' : 'Fijar barra';
      b.setAttribute('aria-pressed', String(fijo));
      b.title = texto.textContent;
    }
    rotulo();
    pie.append(b);
  }

  function decorar() {
    if (!recursos.activo()) return;
    const barra = document.querySelector('#tablero .lb, #sysbar.sysbar, body.es-sup > header') || recursos.cabeceraAntigua();
    if (!barra) return;
    barra.classList.add('pg-barra');
    const marca = barra.querySelector('.logo-img-header, .lg');
    const letras = barra.querySelector('.mk, .wm, .brand-mk');
    if (marca?.matches('.pg-marca[title]')) marca.removeAttribute('title');
    if (marca && recursos.pagina !== 'lobby' && !marca.classList.contains('pg-marca')) {
      marca.classList.add('pg-marca');
      marca.setAttribute('aria-label', 'Volver al Lobby');
      marca.removeAttribute('title');
      if (letras) {
        letras.classList.add('pg-letras');
        letras.addEventListener('click', () => marca.click());
      }
      if (marca.tabIndex < 0) {
        marca.tabIndex = 0;
        marca.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); marca.click(); }
        });
      }
    }
    recursos.dejarMarcaEnBarra?.(marca, letras);
    let modulo = barra.querySelector('.mod');
    if (!modulo && recursos.dejarMarcaEnBarra && recursos.pagina === 'lobby') {
      modulo = crear('span', 'Mi día', { class: 'mod' });
      barra.querySelector('.sep')?.after(modulo);
    }
    if (modulo && !modulo.matches('.pg-modulo')) {
      modulo.classList.add('pg-modulo');
      modulo.setAttribute('role', 'button');
      modulo.tabIndex = 0;
      modulo.setAttribute('aria-label', 'Cambiar de módulo');
      if (recursos.abrirSelectorBarra) {
        modulo.setAttribute('aria-expanded', 'false');
        modulo.setAttribute('aria-haspopup', 'dialog');
      }
      modulo.addEventListener('click', modulos);
      modulo.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); modulos(); }
      });
    }
    const perfil = barra.querySelector('.mk-us');
    if (perfil && !perfil.hasAttribute('data-pg-perfil') && window.TemaECOVSA) {
      perfil.dataset.pgPerfil = '';
      perfil.setAttribute('role', 'button');
      perfil.setAttribute('aria-label', 'Tu usuario');
      perfil.tabIndex = 0;
      perfil.addEventListener('click', () => {
        TemaECOVSA.menuUsuario(perfil, window.USUARIO);
        const salir = document.querySelector('#tm-menu-us [data-a="salir"]');
        salir?.addEventListener('click', e => {
          e.stopPropagation();
          document.getElementById('tm-menu-us')?.remove();
          window.cerrarSesion?.();
        });
      });
      perfil.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); perfil.click(); }
      });
    }
    const usuarioBarra = barra.querySelector('.us, .mk-us');
    if (usuarioBarra && !usuarioBarra.querySelector('.pg-chev, .us-chev')) {
      usuarioBarra.append(crear('i', '', { class: 'pg-chev', 'aria-hidden': 'true' }));
    }
    const riel = document.querySelector('.mnav, #menu-sup');
    if (riel) {
      const enlaces = Array.from(riel.querySelectorAll('a')).filter(a => !a.closest('.pie') && etiqueta(a) && (a.matches('[onclick], [aria-current=page]') || (a.hasAttribute('href') && resolver(a.href))));
      if (enlaces.length) {
        riel.classList.add('pg-riel');
        for (const a of enlaces) {
          a.classList.add('pg-opcion');
          if (!a.title) a.title = etiqueta(a);
          if (!a.hasAttribute('href') && !a.hasAttribute('data-pg-teclado')) {
            a.dataset.pgTeclado = '';
            a.tabIndex = 0;
            a.setAttribute('role', 'button');
            a.addEventListener('keydown', e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a.click(); }
            });
          }
        }
        fijar(riel);
        movil(enlaces);
      }
    }
    actualizarMenuUsuario();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (esDocumento) return;
    recursos.vestir = decorar;   /* 3.225 · el menú se viste al pintarse, no un instante después */
    if (llegaIris && (recursos.pagina !== 'campo' || !window.EcovsaApp)) recibirIris();
    document.body.dataset.pgFijo = String((memoria.get(claveRiel) ?? (rielAbierto ? '1' : '0')) === '1');
    decorar();
    let pendiente = false;
    new MutationObserver(() => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(() => { pendiente = false; decorar(); });
      }
    }).observe(document.body, { childList: true, subtree: true });
    if (vista === 'piel') document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('#ent.bq')) { e.preventDefault(); modulos(); }
    });
  });
})();

/* Variante de la barra para revisión visual en la maqueta. */
(() => {
  'use strict';

  if (!window.EcovsaAurora) return;
  const lab = window.EcovsaAurora;
  const iconos = { agenda:'agenda', lobby: 'casa', inicio: 'brujula', campo: 'camion', planta: 'planta', alta: 'personas',
    cobros: 'moneda', config: 'ajustes', calidad: 'sello', seguridad: 'escudo', finanzas: 'billete', administracion: 'maletin', fumigacion: 'matraz', solicitud: 'recibo', certificados: 'sello' };
  const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es');
  let menu;
  let ancla;

  function nodo(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }

  lab.dejarMarcaEnBarra = (marca, letras) => {
    if (ancla && !ancla.isConnected) lab.cerrarSelectorBarra();
    if (!marca || marca.parentElement.matches('.pb-marca')) return;
    const conjunto = nodo('div', 'pb-marca');
    if (lab.pagina !== 'lobby') conjunto.dataset.regreso = '';
    if (marca.matches('.logo-img-header')) conjunto.classList.add('mk-only');
    marca.before(conjunto);
    conjunto.append(marca);
    if (letras) conjunto.append(letras);
    conjunto.addEventListener('click', e => { if (e.target === conjunto) marca.click(); });
  };

  function posicionar() {
    if (!ancla?.isConnected || !menu) return;
    const caja = ancla.getBoundingClientRect();
    const ancho = Math.min(298, innerWidth - 24);
    menu.style.left = Math.max(12, Math.min(caja.left, innerWidth - 12 - ancho)) + 'px';
    menu.style.top = caja.bottom + 10 + 'px';
    menu.style.setProperty('--pb-lista-altura', Math.max(120, innerHeight - caja.bottom - 26) + 'px');
  }

  function cerro() {
    ancla?.setAttribute('aria-expanded', 'false');
    ancla?.removeAttribute('aria-controls');
    ancla = null;
    menu?.remove();
    menu = null;
    window.removeEventListener('resize', posicionar);
    document.removeEventListener('pointerdown', cerrarSiFuera, true);
    document.removeEventListener('focusin', cerrarSiFuera);
  }

  function cerrarSiFuera(e) {
    if (menu && !menu.contains(e.target) && !ancla?.contains(e.target)) lab.cerrarSelectorBarra();
  }

  lab.cerrarSelectorBarra = () => {
    if (menu?.matches(':popover-open')) menu.hidePopover();
    cerro();
  };

  lab.abrirSelectorBarra = (control, elegir, escribir) => {
    if (!control || !('showPopover' in HTMLElement.prototype)) return false;
    if (menu?.matches(':popover-open')) { lab.cerrarSelectorBarra(); control.focus(); return true; }
    menu = nodo('div', 'pb-modulos');
    ancla = control;
    const abierto = menu;
    menu.id = 'pb-modulos';
    menu.popover = 'manual';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Cambiar de módulo');
    const cabecera = nodo('label', 'pb-busqueda');
    const buscar = nodo('input');
    buscar.type = 'search';
    buscar.setAttribute('aria-label', 'Buscar módulo');
    buscar.placeholder = 'Buscar módulo';
    const lente = nodo('i', 'pb-lente');
    lente.setAttribute('aria-hidden', 'true');
    cabecera.append(lente, buscar);
    const opciones = nodo('div', 'pb-opciones');
    /* Módulos que viven dentro de otro: se despliegan bajo él en vez de salir sueltos.
       Finanzas y Solicitud de pago ya son páginas de Dirección; los archivos viejos solo redirigen. */
    const hijosDe = {};   /* api 3.189: Finanzas es un módulo propio; Solicitud de pago es una de sus pantallas */
    /* Gestión no tiene página propia: solo reúne Calidad, Seguridad y Ambiente (Ambiente aún sin pantalla). */
    const gestion = { id: 'gestion', nombre: 'Gestión', icono: 'calidad', hijos: [
      { id: 'calidad', nombre: 'Calidad', archivo: 'Calidad.html' },
      { id: 'seguridad', nombre: 'Seguridad', archivo: 'Seguridad.html' }
    ] };
    const esHijo = new Set([...Object.values(hijosDe).flat(), ...gestion.hijos].map(h => h.id));
    const crearFila = (r, actual, clase) => {
      const item = nodo(actual ? 'div' : 'button', 'pb-opcion' + (clase ? ' ' + clase : ''));
      const icono = nodo('span', 'pb-icono');
      icono.setAttribute('aria-hidden', 'true');
      if (lab.iconos?.[iconos[r.id]]) icono.innerHTML = '<svg viewBox="0 0 24 24">' + lab.iconos[iconos[r.id]] + '</svg>';
      const direccion = nodo('span', 'pb-indicador', actual ? '✓' : '›');
      direccion.setAttribute('aria-hidden', 'true');
      item.append(icono, nodo('span', '', r.nombre), direccion);
      if (actual) item.setAttribute('aria-current', 'page');
      else {
        item.type = 'button';
        item.addEventListener('click', e => { lab.cerrarSelectorBarra(); elegir(r.archivo, e); });
      }
      return item;
    };
    /* Padre: al tocarlo se despliega; adentro, él mismo (si tiene página) y luego sus módulos. */
    const crearGrupo = (r, hijos, conPropio) => {
      const actualEnGrupo = r.id === lab.pagina || hijos.some(h => h.id === lab.pagina);
      const grupo = nodo('div', 'pb-grupo');
      const cab = nodo('button', 'pb-opcion pb-padre');
      cab.type = 'button';
      cab.setAttribute('aria-expanded', String(actualEnGrupo));
      const ic = nodo('span', 'pb-icono');
      ic.setAttribute('aria-hidden', 'true');
      const clave = iconos[r.icono || r.id];
      if (lab.iconos?.[clave]) ic.innerHTML = '<svg viewBox="0 0 24 24">' + lab.iconos[clave] + '</svg>';
      const fl = nodo('span', 'pb-indicador pb-flecha', '›');
      fl.setAttribute('aria-hidden', 'true');
      cab.append(ic, nodo('span', '', r.nombre), fl);
      if (actualEnGrupo) cab.setAttribute('aria-current', 'page');
      const sub = nodo('div', 'pb-sub');
      if (conPropio) sub.append(crearFila({ ...r, nombre: 'Resumen de ' + r.nombre }, r.id === lab.pagina, 'pb-hijo'));
      for (const h of hijos) sub.append(crearFila(h, h.id === lab.pagina, 'pb-hijo'));
      sub.hidden = !actualEnGrupo;
      cab.addEventListener('click', () => {
        const abierto = cab.getAttribute('aria-expanded') === 'true';
        cab.setAttribute('aria-expanded', String(!abierto));
        sub.hidden = abierto;
      });
      grupo.append(cab, sub);
      return { item: grupo, nombre: normalizar(r.nombre + ' ' + hijos.map(h => h.nombre).join(' ')), grupo: { cab, sub, abrir: actualEnGrupo } };
    };
    /* Certificados y Fumigación son de las pantallas viejas: ya no van en la lista de módulos. */
    /* 3.218: la Agenda del equipo se abre desde el menú de cada módulo y las solicitudes de pago desde Finanzas.
       «Mi día» es el Lobby y se vuelve tocando el logo; el SOC se abre desde el nombre del usuario. Aquí solo van módulos de trabajo. */
    const ocultos = new Set(['certificados', 'fumigacion', 'agenda', 'solicitud', 'lobby', 'config']);
    const permitidas = lab.rutas.filter(r => lab.permitidos.includes(r.id) && !ocultos.has(r.id));
    const filas = [];
    for (const r of permitidas) {
      if (esHijo.has(r.id)) continue;
      const hijos = (hijosDe[r.id] || []).filter(h => lab.permitidos.includes(h.id));
      if (!hijos.length) {
        filas.push({ item: crearFila(r, r.id === lab.pagina), nombre: normalizar(r.nombre) });
        continue;
      }
      filas.push(crearGrupo(r, hijos, true));
    }
    const hg = gestion.hijos.filter(h => lab.permitidos.includes(h.id));
    if (hg.length) filas.push(crearGrupo(gestion, hg, false));
    const vacio = nodo('p', 'pb-vacio', 'Sin coincidencias');
    vacio.hidden = true;
    opciones.append(...filas.map(f => f.item), vacio);
    menu.append(cabecera, opciones);
    buscar.addEventListener('input', () => {
      const filtro = normalizar(buscar.value.trim());
      for (const f of filas) {
        f.item.hidden = !f.nombre.includes(filtro);
        if (f.grupo) {
          const ab = filtro ? !f.item.hidden : f.grupo.abrir;
          f.grupo.cab.setAttribute('aria-expanded', String(ab));
          f.grupo.sub.hidden = !ab;
        }
      }
      vacio.hidden = filas.some(f => !f.item.hidden);
    });
    buscar.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'Enter') return;
      e.preventDefault();
      const primera = opciones.querySelector('button:not([hidden])');
      if (e.key === 'ArrowDown') primera?.focus();
      else primera?.click();
    });
    menu.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      lab.cerrarSelectorBarra();
      control.focus();
    });
    menu.addEventListener('toggle', e => {
      if (e.newState === 'closed' && menu === abierto) cerro();
    });
    document.body.append(menu);
    posicionar();
    window.addEventListener('resize', posicionar);
    control.setAttribute('aria-expanded', 'true');
    control.setAttribute('aria-controls', menu.id);
    menu.showPopover();
    if (escribir) buscar.focus();
    else opciones.querySelector('button')?.focus({ preventScroll: true });
    document.addEventListener('pointerdown', cerrarSiFuera, true);
    document.addEventListener('focusin', cerrarSiFuera);
    return true;
  };
})();

/* Muestra de interacciones del paquete visual sobre los controles internos. */
(() => {
  'use strict';

  const html = document.documentElement;
  const lab = window.EcovsaAurora;
  if (!lab) return;

  function nodo(etiqueta, clase, texto) {
    const resultado = document.createElement(etiqueta);
    if (clase) resultado.className = clase;
    if (texto) resultado.textContent = texto;
    return resultado;
  }

  function boton(texto, accion, clase) {
    const resultado = nodo('button', clase, texto);
    resultado.type = 'button';
    resultado.addEventListener('click', accion);
    return resultado;
  }

  let tiempoAviso;
  function avisar(texto, duracion = 2800, tipo = '') {
    if (!lab.activo()) return false;
    let aviso = document.getElementById('toast');
    if (!aviso) {
      aviso = nodo('div');
      aviso.id = 'toast';
      document.body.append(aviso);
    }
    aviso.setAttribute('role', 'status');
    aviso.classList.add('pg-aviso', 'pg-visible');
    aviso.dataset.tipo = tipo;
    aviso.textContent = texto;
    clearTimeout(tiempoAviso);
    tiempoAviso = setTimeout(() => aviso.classList.remove('pg-visible'), duracion);
    return true;
  }

  function confirmar(opciones, alCerrar) {
    if (!lab.activo()) return false;
    const dialogo = nodo('dialog', 'pg-confirmacion');
    const titulo = nodo('h2', '', opciones.titulo);
    const icono = nodo('span', 'pg-confirmacion-icono', '!');
    const pie = nodo('footer', 'pg-interaccion-acciones');
    const cancelar = boton(opciones.cancelar || 'Cancelar', () => dialogo.close());
    const aceptar = boton(opciones.boton || 'Confirmar', () => dialogo.close('aceptar'), 'pg-accion-primaria');
    titulo.id = 'pg-confirmacion-titulo';
    icono.setAttribute('aria-hidden', 'true');
    dialogo.setAttribute('aria-labelledby', titulo.id);
    if (opciones.peligro) dialogo.dataset.peligro = '';
    pie.append(cancelar, aceptar);
    const cabecera = nodo('div', 'pg-confirmacion-cabecera');
    cabecera.append(icono, titulo);
    const detalle = nodo('p', 'pg-confirmacion-texto', opciones.mensaje);
    detalle.id = 'pg-confirmacion-texto';
    dialogo.setAttribute('aria-describedby', detalle.id);
    dialogo.append(cabecera, detalle, pie);
    dialogo.addEventListener('close', () => {
      dialogo.remove();
      alCerrar?.(dialogo.returnValue === 'aceptar');
    }, { once: true });
    document.body.append(dialogo);
    dialogo.showModal();
    cancelar.focus();
    return true;
  }

  lab.avisar = avisar;
  lab.confirmar = confirmar;

  let tiempoRed;
  function mostrarRed(conectado) {
    if (!lab.activo()) return;
    let banner = document.querySelector('.pg-red');
    if (!banner) {
      banner = nodo('div', 'pg-red');
      banner.setAttribute('role', 'status');
      document.body.append(banner);
    }
    clearTimeout(tiempoRed);
    banner.dataset.enLinea = String(conectado);
    banner.textContent = conectado ? 'Conexión restablecida' : 'Sin conexión a internet';
    if (conectado) tiempoRed = setTimeout(() => banner.remove(), 2400);
  }

  const operaciones = new Map();
  let espera;

  function quitarEspera() {
    if (espera?.open) espera.close();
    espera?.remove();
    espera = null;
  }

  function mostrarEspera(texto) {
    if (espera || document.querySelector('#ent.bq')) return;
    espera = nodo('dialog', 'pg-espera');
    espera.setAttribute('aria-label', texto);
    espera.setAttribute('aria-busy', 'true');
    const emblema = nodo('div', 'pg-espera-emblema');
    emblema.setAttribute('aria-hidden', 'true');
    if (window.ECOCARGA?.logo) emblema.innerHTML = ECOCARGA.logo(64, { gira: true });
    const estado = nodo('strong', '', texto);
    estado.setAttribute('role', 'status');
    espera.append(emblema, estado);
    espera.addEventListener('cancel', e => e.preventDefault());
    const dialogo = espera;
    espera.addEventListener('close', () => { if (espera === dialogo) quitarEspera(); }, { once: true });
    document.body.append(espera);
    espera.showModal();
  }

  function finalizar(btn) {
    const timers = operaciones.get(btn);
    if (!timers) return;
    clearTimeout(timers.abrir);
    clearTimeout(timers.limite);
    operaciones.delete(btn);
    if (!operaciones.size) quitarEspera();
  }

  lab.ocupado = (btn, si, texto) => {
    if (!lab.activo() || !btn || !btn.closest('#hoja, #mk-lado')) return;
    if (!si) { finalizar(btn); return; }
    if (operaciones.has(btn)) return;
    operaciones.set(btn, {
      abrir: setTimeout(() => {
        if (btn.isConnected && btn.disabled) mostrarEspera(texto || 'Guardando…');
        else finalizar(btn);
      }, 300),
      limite: setTimeout(() => finalizar(btn), 30_000)
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('offline', () => mostrarRed(false));
    window.addEventListener('online', () => mostrarRed(true));
    if (!navigator.onLine) mostrarRed(false);
    new MutationObserver(() => {
      for (const btn of operaciones.keys()) if (!btn.isConnected || !btn.disabled) finalizar(btn);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  });
})();


/* 3.119b · cargador de la barra común; sin APK, conductor ni documentos. */
(function(){
  if(!window.EcovsaAurora || document.getElementById('ag119b-script'))return;
  const estilo = document.createElement('link');
  estilo.rel = 'stylesheet';
  estilo.href = 'tema.css?v=agenda-pantallas-3';
  document.head.prepend(estilo);
  const script = document.createElement('script');
  script.id = 'ag119b-script';
  script.src = 'agenda-barra3119b.js?v=3191';
  script.async = false;
  /* 3.149: los mensajes van antes que la barra, que los usa. */
  const estiloBuzon = document.createElement('link');
  estiloBuzon.rel = 'stylesheet';
  estiloBuzon.href = 'buzon-mensajes.css?v=3149';
  document.head.append(estiloBuzon);
  const mensajes = document.createElement('script');
  mensajes.src = 'buzon-mensajes.js?v=3167';
  mensajes.async = false;
  /* 3.167: el Buzón «uno por uno», entre los mensajes y la barra */
  const estiloUno = estiloBuzon.cloneNode();
  estiloUno.href = 'buzon-uno.css?v=3168';
  document.head.append(estiloUno);
  const uno = ['buzon-avisos.js?v=3208', ...(window.EcovsaAurora.pagina === 'cobros' ? ['buzon-cobros.js?v=3213'] : []), 'buzon-uno.js?v=3213'].map(src => { const s = document.createElement('script'); s.src = src; s.async = false; return s; });
  document.head.append(mensajes, ...uno, script);
  if (['inicio', 'alta', 'campo', 'planta', 'cobros'].includes(window.EcovsaAurora.pagina)) {
    /* 3.191: la Agenda del equipo es una sola pantalla para todos los módulos */
    const estiloAgenda = estiloBuzon.cloneNode();
    estiloAgenda.href = 'agenda-equipo.css?v=3191';
    document.head.append(estiloAgenda);
    for (const src of ['agenda-equipo.js?v=3191', 'agenda-pantallas.js?v=3225']) {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      document.head.append(s);
    }
  }
})();

