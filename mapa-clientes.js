(function () {
  'use strict';

  const vista = document.getElementById('pantalla-mapadia');
  const cuerpo = document.getElementById('md-cuerpo');
  if (!vista || !cuerpo) return;

  const marcas = new Map();
  const fechaCorta = new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short' });
  let panel, mapa, vistaInicial, buscar, panelResultados, bUbicaciones, regresarA, visor, seleccion;

  function el(tag, clase, texto) {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto) n.textContent = texto;
    return n;
  }

  function boton(texto, clase, accion, etiqueta) {
    const b = el('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', accion);
    if (etiqueta) b.setAttribute('aria-label', etiqueta);
    return b;
  }

  function mover(centro, zoom, segundos) {
    mapa.stop();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) mapa.setView(centro, zoom, { animate: false });
    else mapa.flyTo(centro, zoom, { duration: segundos });
  }

  function resaltar(id) {
    for (const clave of new Set([seleccion, id])) {
      const marca = marcas.get(clave)?.marca;
      if (!marca) continue;
      marca.getElement()?.classList.toggle('md-fotos-pin-activo', clave === id);
      marca.getElement()?.setAttribute('aria-pressed', String(clave === id));
      marca.setZIndexOffset(clave === id ? 500 : 0);
    }
    seleccion = id;
  }

  function cerrar() {
    panel?.remove();
    panel = null;
    resaltar(null);
    if (vistaInicial && mapa?.getContainer().isConnected) mover(vistaInicial.centro, vistaInicial.zoom, .65);
    vistaInicial = null;
    regresarA?.focus({ preventScroll: true });
  }

  function imagenDeSede(c, src) {
    const foto = el('img');
    foto.alt = 'Fachada de ' + c.nombre;
    foto.referrerPolicy = 'no-referrer';
    foto.decoding = 'async';
    foto.src = src;
    return foto;
  }

  function fotoGrande(c, src, activar) {
    const d = el('dialog', 'md-fotos-grande');
    visor = d;
    d.setAttribute('aria-label', 'Foto de ' + c.nombre);
    const cab = el('header');
    cab.append(el('h2', '', c.nombre), boton('×', 'md-fotos-cerrar', () => d.close(), 'Cerrar foto'));
    const imagen = imagenDeSede(c, src);
    imagen.addEventListener('error', () => imagen.replaceWith(el('p', 'md-fotos-vacia', 'No se pudo abrir la foto.')), { once: true });
    d.append(cab, imagen);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      if (visor === d) visor = null;
      d.remove();
      if (vista.classList.contains('activa') && activar.isConnected) activar.focus({ preventScroll: true });
    }, { once: true });
    document.body.append(d);
    d.showModal();
  }

  function cargarFoto(c, media) {
    const sesion = PIN;
    const vigente = () => media.isConnected && PIN === sesion && vista.classList.contains('activa');
    function cargar() {
      if (!vigente()) return;
      media.replaceChildren(el('p', 'md-fotos-vacia', 'Cargando foto…'));
      function fallo() {
        if (vigente()) media.replaceChildren(el('p', 'md-fotos-vacia', 'No se pudo cargar la foto.'),
          boton('Reintentar', 'pl-btn md-fotos-reintentar', cargar));
      }
      google.script.run.withSuccessHandler(r => {
        if (!vigente()) return;
        if (!r?.ok) { fallo(); return; }
        if (!r.url) {
          media.replaceChildren(el('p', 'md-fotos-vacia', 'Esta sucursal todavía no tiene foto.'));
          return;
        }
        let src;
        try { src = new URL(r.url, location.href); } catch (_) { fallo(); return; }
        if (src.protocol !== 'https:') { fallo(); return; }
        const ampliar = boton('', 'md-fotos-preview', () => fotoGrande(c, src.href, ampliar), 'Ampliar foto de ' + c.nombre);
        const foto = imagenDeSede(c, src.href);
        foto.addEventListener('error', fallo, { once: true });
        ampliar.append(foto, el('span', 'md-fotos-ampliar', 'Ampliar foto'));
        media.replaceChildren(ampliar, el('figcaption', 'md-fotos-pie', 'Foto de la sucursal'));
      }).withFailureHandler(fallo).api_fotoLocalVer(sesion, c.id);
    }
    cargar();
  }

  function visita(titulo, valor) {
    const d = el('div');
    const fecha = new Date(valor + 'T12:00:00');
    d.append(el('dt', '', titulo), el('dd', '', Number.isFinite(fecha.valueOf()) ? fechaCorta.format(fecha) : 'Sin fecha'));
    return d;
  }

  function abrir(c, foco) {
    const registro = marcas.get(c.id);
    if (!registro || !mapa || !vista.classList.contains('activa')) return;
    if (!vistaInicial) vistaInicial = { centro: mapa.getCenter(), zoom: mapa.getZoom() };
    regresarA = foco;
    panelResultados.hidden = true;
    cuerpo.querySelector('.mt-grid')?.classList.remove('md-fotos-ubicaciones');
    bUbicaciones.setAttribute('aria-expanded', 'false');
    panel?.remove();
    resaltar(c.id);

    panel = el('aside', 'md-fotos-panel');
    panel.setAttribute('aria-labelledby', 'md-fotos-cabecera');
    const cab = el('div', 'md-fotos-titulo');
    const titulo = el('h2', '', 'Detalle de sucursal');
    titulo.id = 'md-fotos-cabecera';
    const salir = boton('×', 'md-fotos-cerrar', cerrar, 'Cerrar detalle de sucursal');
    cab.append(titulo, salir);
    const contenido = el('div', 'md-fotos-cuerpo');
    const identidad = el('div', 'md-fotos-nombre');
    const [color, etiqueta] = MD_EC[c.estado] || ['#98a3b3', 'Sin estado registrado'];
    const estado = el('span', 'md-fotos-estado', etiqueta === 'Atrasados' ? 'Visita atrasada' : etiqueta);
    estado.style.setProperty('--md-sede', color);
    identidad.append(estado, el('h3', '', c.nombre), el('p', '', [c.direccion, c.zona, c.frec].filter(Boolean).join(' · ')));
    const foto = el('figure', 'md-fotos-media');
    foto.setAttribute('aria-live', 'polite');
    const fechas = el('dl', 'md-fotos-visitas');
    fechas.append(visita('Última visita', c.ultima), visita('Próxima visita', c.proxima));
    const acciones = el('div', 'md-fotos-footer');
    if (esSupervisor()) {
      acciones.append(boton('Ver su ficha', 'pl-btn', () => {
        mostrarTab('cli2');
        if (INI_TAB === 'cli2') abrirFichaC2_(c.id);
      }), boton('Añadir a una ruta', 'pl-btn', () => mdMeter_(c.id)));
    }
    contenido.append(identidad, foto, fechas);
    if (acciones.childElementCount) contenido.append(acciones);
    panel.append(cab, contenido);
    cuerpo.querySelector('.mt-grid').append(panel);
    cargarFoto(c, foto);
    const zoom = Math.max(vistaInicial.zoom, 14);
    const offset = innerWidth > 800 ? [panel.offsetWidth / 2, 0] : [0, 0];
    const punto = mapa.project(registro.marca.getLatLng(), zoom).add(offset);
    mover(mapa.unproject(punto, zoom), zoom, .82);
    salir.focus({ preventScroll: true });
    if (innerWidth <= 800) panel.scrollIntoView({ block: 'nearest' });
  }

  const normal = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function resultados() {
    const q = normal(buscar.value.trim());
    const clientes = MD.clientes.filter(c => (!MD_Z || c.zona === MD_Z) &&
      normal([c.nombre, c.direccion, c.zona].join(' ')).includes(q));
    panelResultados.replaceChildren(...clientes.slice(0, 20).map(c => {
      const r = boton(c.nombre, 'pl-btn', () => abrir(c, buscar));
      r.append(el('small', '', c.zona));
      return r;
    }));
    if (!clientes.length) panelResultados.append(el('p', '', 'No hay coincidencias en esta zona.'));
    if (clientes.length > 20) panelResultados.append(el('p', '', 'Escribe para afinar la búsqueda.'));
    panelResultados.hidden = false;
  }

  function salir() {
    visor?.close();
    visor = null;
    mapa?.stop();
    mapa = null;
    panel?.remove();
    panel = null;
    vistaInicial = null;
    seleccion = null;
    regresarA = null;
    panelResultados = null;
    marcas.clear();
  }

  function montar() {
    salir();
    vista.classList.toggle('md-fotos-amplia', MD_V === 'cli');
    if (MD_V !== 'cli') return;
    const grid = cuerpo.querySelector('.mt-grid');
    const barra = el('div', 'md-fotos-barra');
    const controles = el('div', 'md-fotos-acciones');
    const busqueda = el('div', 'md-fotos-busqueda');
    buscar = el('input', 'c2-in');
    buscar.type = 'search';
    buscar.placeholder = 'Buscar cliente o sucursal';
    buscar.setAttribute('aria-label', buscar.placeholder);
    buscar.setAttribute('aria-controls', 'md-fotos-resultados');
    panelResultados = el('div', 'md-fotos-resultados');
    panelResultados.id = 'md-fotos-resultados';
    panelResultados.hidden = true;
    buscar.addEventListener('focus', resultados);
    buscar.addEventListener('input', resultados);
    buscar.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      panelResultados.querySelector('button')?.click();
    });
    busqueda.append(buscar, panelResultados);
    const sinUbicacion = MD.sinUbicacion.filter(c => !MD_Z || c.zona === MD_Z).length;
    const nombre = 'Ubicaciones · ' + (MD.propuestas.length + sinUbicacion);
    bUbicaciones = boton(nombre, 'pl-btn', () => {
      if (panel) cerrar();
      panelResultados.hidden = true;
      const abierto = grid.classList.toggle('md-fotos-ubicaciones');
      bUbicaciones.setAttribute('aria-expanded', String(abierto));
    });
    bUbicaciones.setAttribute('aria-expanded', 'false');
    controles.append(busqueda, bUbicaciones);
    const zonas = cuerpo.querySelector('.md-fil');
    zonas.before(barra);
    barra.append(zonas, controles);
  }

  window.MapaClientesDia = {
    montar,
    dibujado(nuevoMapa) { mapa = nuevoMapa; },
    salir,
    registrar(marca, cliente) {
      marcas.set(cliente.id, { marca, cliente });
      function rotular() {
        const icono = marca.getElement();
        if (!icono || icono.dataset.sucursal) return;
        icono.dataset.sucursal = String(cliente.id);
        icono.setAttribute('aria-label', cliente.nombre);
        icono.setAttribute('aria-pressed', 'false');
        L.DomEvent.disableClickPropagation(icono);
        let inicio;
        icono.addEventListener('pointerdown', e => {
          if (e.button !== 0) return;
          inicio = { x: e.clientX, y: e.clientY };
          icono.setPointerCapture(e.pointerId);
          e.stopPropagation();
        });
        icono.addEventListener('click', e => {
          e.stopPropagation();
          const toque = !inicio || !e.detail || Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 10;
          inicio = null;
          if (!toque) return;
          abrir(cliente, icono);
        });
        icono.addEventListener('keydown', e => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          e.stopPropagation();
          abrir(cliente, icono);
        });
      }
      marca.on('add', rotular);
      rotular();
    }
  };

  vista.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !panelResultados) return;
    if (!panelResultados.hidden) { e.stopPropagation(); panelResultados.hidden = true; }
    else if (panel) cerrar();
  });
  vista.addEventListener('pointerdown', e => {
    if (panelResultados && !e.target.closest('.md-fotos-busqueda')) panelResultados.hidden = true;
  });

})();
