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

  /* PROPUESTA · la Órbita. La misma escena para cargador.js y para el Iris; el dibujo está en aurora-interna.css (.eo). */
  /* las cuatro piezas van aquí adentro (los mismos dibujos de entrada-*.png, a su tamaño real): el disco nunca sale vacío esperándolas */
  const PIEZAS = { gl: 'data:image/webp;base64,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', bi: 'data:image/webp;base64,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', fa: 'data:image/webp;base64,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', fb: 'data:image/webp;base64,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' };
  function orbita(nombre, arma) {
    const eo = crear('div', '', { class: 'eo' + (arma && animar() ? ' eo-arma eo-espera' : '') });
    eo.style.setProperty('--eo-t', Date.now() % 6000);   /* 6 s = vueltas enteras de los tres giros (2, 3 y 1.5 s) */
    const im = c => '<img class="eo-' + c + '" src="' + PIEZAS[c] + '" alt="" draggable="false" decoding="sync">';
    eo.innerHTML = '<div class="eo-fondo"></div><div class="eo-c"><div class="eo-e"><i class="eo-o1"></i><i class="eo-o2"></i><i class="eo-co"></i><i class="eo-sa"></i><div class="eo-x"><div class="eo-d">' +
      im('gl') + im('bi') + '<div class="eo-f">' + im('fa') + im('fb') + '</div></div></div></div><span class="eo-l"></span><p class="eo-m"></p></div>' +
      '<div class="eo-v"><i></i><i></i><i></i>Ecología · Vida · Salud</div>';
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
    for (const e of eo.querySelectorAll('.eo-l,.eo-m,.eo-v')) op(e, [{ opacity: 1 }, { opacity: 0 }], 140);
    const tx = d.left + d.width / 2, ty = d.top + d.height / 2, vuelo = { easing: 'cubic-bezier(.55,0,.15,1)' };
    op(x, { transform: ['none', `translateX(${tx - o.left - o.width / 2}px)`] }, 300, vuelo);
    op(disco, { transform: ['none', `translateY(${ty - o.top - o.height / 2}px) scale(${Math.min(d.width, d.height) / o.width})`] }, 300, { easing: 'cubic-bezier(.3,0,.1,1)' });
    op(eo.querySelector('.eo-d'), [{ boxShadow: '0 0 0 7px #88be4733, 0 16px 44px #08172f59' }, { boxShadow: '0 0 0 0 #88be4700, 0 0 0 #08172f00' }], 300);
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

