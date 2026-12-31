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
  /* hojas de luz: salen parejas, una corona cerca y otra lejos; faltan dos para no cruzar las letras */
  const HOJAS = [0, 1, 2, 4, 6, 7, 8, 9, 10, 11].map(i => `<b style="--a:${i * 30}deg;--r:${i % 2 ? 1.75 : 2.5};--g:${i % 2 ? .1 : .14}"></b>`).join('');
  function orbita(nombre, arma) {
    const eo = crear('div', '', { class: 'eo' + (arma && animar() ? ' eo-arma eo-espera' : '') });
    eo.style.setProperty('--eo-t', Date.now() % 1600);   /* una media vuelta de las flechas */
    const im = c => '<img class="eo-' + c + '" src="' + PIEZAS[c] + '" alt="" draggable="false" decoding="sync">';
    eo.innerHTML = '<div class="eo-fondo"></div><div class="eo-c"><div class="eo-e"><i class="eo-w"></i><i class="eo-hs">' + HOJAS + '</i><i class="eo-o"><b></b><b></b></i><div class="eo-x"><div class="eo-d"><i class="eo-b"></i>' +
      im('gl') + im('bi') + '<div class="eo-f">' + im('fa') + im('fb') + '</div></div></div></div><span class="eo-l"></span><span class="eo-v">Ecología · Vida · Salud</span><p class="eo-m"></p></div><i class="eo-3"></i>';
    const dice = nombre ? 'Preparando ' + nombre + '…' : 'Un momento…', m = eo.querySelector('.eo-m');
    m.textContent = dice;
    if (arma) Promise.race([Promise.allSettled([...eo.querySelectorAll('img')].map(p => p.decode())), new Promise(r => setTimeout(r, 700))]).then(() => eo.classList.remove('eo-espera'));
    setTimeout(() => { if (eo.isConnected && m.textContent === dice) m.textContent = 'Sigue cargando, gracias por esperar'; }, 4500);
    return eo;
  }
  /* se va: el emblema vuela a su lugar en la barra y desde ahí se abre la pantalla. No tapa los toques. */
  function salirOrbita(eo, fin) {
    const D = 480, caja = eo.parentElement, marca = document.querySelector('.pg-barra :is(.pg-marca, .lg, .aurora-regreso, .tm-marca), #sysbar .lg, body.es-sup > header .logo-img-header');
    caja.style.pointerEvents = 'none';
    const d = marca?.getBoundingClientRect(), x = eo.querySelector('.eo-x'), disco = eo.querySelector('.eo-d'), blanco = disco.querySelector('.eo-b'), o = x.getBoundingClientRect(), fondo = eo.querySelector('.eo-fondo');
    const op = (el, kf, ms, extra) => el.animate(kf, { duration: ms, fill: 'both', ...extra });
    if (!animar() || !(d?.width > 0 && o.width > 0)) { op(eo, [{ opacity: 1 }, { opacity: 0 }], 200); setTimeout(fin, 210); return; }
    eo.classList.remove('eo-arma', 'eo-espera');
    for (const e of eo.querySelectorAll('.eo-e > i')) op(e, { opacity: [getComputedStyle(e).opacity, 0], scale: ['1', '1.28'] }, 170, { easing: 'ease-out' });
    for (const e of eo.querySelectorAll('.eo-l,.eo-m,.eo-v,.eo-3')) op(e, [{ opacity: 1 }, { opacity: 0 }], 140);
    const tx = d.left + d.width / 2, ty = d.top + d.height / 2, vuelo = { easing: 'cubic-bezier(.55,0,.15,1)' };
    op(x, { transform: ['none', `translateX(${tx - o.left - o.width / 2}px)`] }, 260, vuelo);
    op(disco, { transform: ['none', `translateY(${ty - o.top - o.height / 2}px) scale(${Math.min(d.width, d.height) / blanco.offsetWidth})`] }, 260, { easing: 'cubic-bezier(.3,0,.1,1)' });
    if (getComputedStyle(blanco).opacity === '0') op(blanco, { transform: ['scale(.3)', 'scale(1)'], opacity: [0, 1] }, 180);
    marca.animate([{ opacity: 0 }, { opacity: 0 }], 260);   /* un solo logo a la vista: el de la barra sale cuando este llega */
    op(x, [{ opacity: 1 }, { opacity: 0 }], 90, { delay: D - 110 });
    if (window.CSS?.registerProperty) {
      fondo.style.webkitMask = fondo.style.mask = `radial-gradient(circle at ${tx}px ${ty}px, #0000 calc(var(--eo-r) - 1.6vmax), #000 var(--eo-r))`;
      op(fondo, { '--eo-r': ['0px', Math.ceil(Math.hypot(Math.max(tx, innerWidth - tx), Math.max(ty, innerHeight - ty)) + .02 * Math.max(innerWidth, innerHeight)) + 'px'] }, D - 70, { delay: 70, easing: 'cubic-bezier(.4,.2,.45,1)' });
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

