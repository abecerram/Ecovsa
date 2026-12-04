/* Mapa del día de Logística. La visita y su recibo usan los datos del servidor. */
(function () {
  'use strict';

  const vista = document.getElementById('pantalla-mapadia');
  const cuerpo = document.getElementById('md-cuerpo');
  if (!vista || !cuerpo) return;

  const formato = new Intl.NumberFormat('es-PA', { maximumFractionDigits: 2 });
  const filas = new Map();
  const marcadores = new Map();
  let amplia = true, listaAbierta = false;
  let panel, botonParadas, detalle, seleccion, mapa, contexto, anterior, repintado;

  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto) nodo.textContent = texto;
    return nodo;
  }

  function boton(texto, clase, hacer) {
    const b = el('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', hacer);
    return b;
  }

  function kg(peso) { return formato.format(Number(peso)) + ' kg'; }
  function tienePeso(p) { return p.hecha && p.kg !== '' && p.kg != null && Number.isFinite(Number(p.kg)); }
  function permiteMovimiento() { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function contextoRuta() { return JSON.stringify([MD.fecha, MD_RSEL === null ? null : (MD.rutas[MD_RSEL]?.rutaId || MD_RSEL)]); }
  function claveParada(r, k, p, i) { return JSON.stringify([r.rutaId || k, p.clienteId, i]); }
  function estado(p) { return p.hecha ? 'Visita completada' : mdAtrasada_(p) ? 'Atrasada' : 'Pendiente'; }

  function situarMapa(centro, zoom, duracion) {
    mapa.stop();
    if (permiteMovimiento()) mapa.flyTo(centro, zoom, { duration: duracion });
    else mapa.setView(centro, zoom, { animate: false });
  }

  function revelarRutas() {
    if (!permiteMovimiento() || !mapa?.getContainer().isConnected) return;
    const visible = mapa;
    let cantidad = 0;
    function revelarTrazo(capa) {
      if (cantidad >= 22 || mapa !== visible || !visible.getContainer().isConnected || !permiteMovimiento()) return;
      if (!(capa instanceof L.Polyline) || !capa.options.color || capa.options.color === '#fff') return;
      const original = capa.getElement();
      if (!original?.isConnected || typeof original.getTotalLength !== 'function') return;
      const longitud = original.getTotalLength();
      if (!Number.isFinite(longitud) || longitud < 4) return;
      const luz = original.cloneNode();
      luz.classList.remove('leaflet-interactive');
      luz.classList.add('md-movimiento-trazo');
      luz.setAttribute('aria-hidden', 'true');
      luz.setAttribute('stroke-dasharray', `${longitud} ${longitud}`);
      luz.setAttribute('stroke-width', '5');
      original.parentElement.append(luz);
      luz.animate([{ strokeDashoffset: `${longitud}`, opacity: .04 }, { strokeDashoffset: '0', opacity: .96, offset: .76 },
        { strokeDashoffset: '0', opacity: 0 }], { duration: 900, delay: Math.min(cantidad++ * 32, 180), fill: 'both',
        easing: 'cubic-bezier(.2,.65,.25,1)' }).finished.then(() => luz.remove(), () => luz.remove());
    }
    visible.getContainer().animate([{ opacity: .25 }, { opacity: 1 }], { duration: 540, easing: 'cubic-bezier(.2,.8,.3,1)' });
    visible.eachLayer(revelarTrazo);
    visible.on('layeradd', ev => revelarTrazo(ev.layer));
    for (const [i, marca] of [...marcadores.values()].entries()) {
      marca.getElement()?.querySelector('.mp-n')?.animate([{ opacity: .12, transform: 'translateY(5px) scale(.76)' },
        { opacity: 1, transform: 'scale(1.09)', offset: .77 }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 400, delay: Math.min(75 + i * 38, 280), fill: 'both', easing: 'ease-out' });
    }
  }

  function desglose(ficha, folio) {
    const recibo = el('details', 'md-visita-recibo');
    const contenido = el('div', 'md-visita-tipos');
    contenido.setAttribute('aria-live', 'polite');
    recibo.append(el('summary', '', 'Desglose · Recibo ' + folio), contenido);
    ficha.append(recibo);
    const sesion = PIN;

    function cargar() {
      if (!ficha.isConnected || sesion !== PIN || !recibo.open || recibo.dataset.cargado) return;
      recibo.dataset.cargado = '1';
      contenido.textContent = 'Cargando recibo…';
      const fallo = () => {
        if (!ficha.isConnected || sesion !== PIN) return;
        delete recibo.dataset.cargado;
        contenido.replaceChildren(el('p', '', 'No se pudo cargar el desglose.'), boton('Reintentar', 'pl-btn', cargar));
      };
      google.script.run.withSuccessHandler(r => {
        if (!ficha.isConnected || sesion !== PIN) return;
        if (!r?.ok || !r.datos || String(r.datos.recibo || '').trim() !== folio) { fallo(); return; }
        const tipos = [['Bioinfecciosos', 'kgBio'], ['Anatomopatológicos', 'kgAnatomo'], ['Punzocortantes', 'kgPunzo']]
          .filter(([, campo]) => Number(r.datos[campo]) > 0);
        if (!tipos.length) { contenido.textContent = 'El recibo no tiene pesos por tipo registrados.'; return; }
        const barra = el('div', 'md-movimiento-pesos');
        barra.setAttribute('aria-hidden', 'true');
        contenido.replaceChildren(barra, ...tipos.map(([nombre, campo]) => {
          const segmento = el('i', 'md-peso-' + campo);
          segmento.style.flexGrow = Number(r.datos[campo]);
          barra.append(segmento);
          const fila = el('div', 'md-peso-fila md-peso-' + campo);
          fila.append(el('span', '', nombre), el('strong', '', kg(r.datos[campo])));
          return fila;
        }));
      }).withFailureHandler(fallo).api_obtenerDetalleRecibo(folio, '', sesion);
    }
    recibo.addEventListener('toggle', cargar);
    recibo.open = true;
  }

  function ficha(ruta, parada, numero) {
    const cliente = (MD.clientes || []).find(c => String(c.id) === String(parada.clienteId));
    const carta = el('article', 'md-visita-ficha');
    const encabezado = el('div', 'md-visita-cab');
    encabezado.append(el('span', 'md-visita-estado' + (parada.hecha ? ' completa' : ''), estado(parada)),
      el('h3', '', parada.nombre), el('p', '', [cliente?.direccion, parada.zona].filter(Boolean).join(' · ')));
    const datos = el('dl', 'md-visita-datos');
    function dato(titulo, valor) {
      const d = el('div');
      d.append(el('dt', '', titulo), el('dd', '', valor));
      datos.append(d);
    }
    if (tienePeso(parada)) dato('Recolectado', kg(parada.kg));
    if (parada.hecha && parada.horaHecha) dato('Hora de visita', parada.horaHecha);
    if (!parada.hecha && parada.horaPlan) dato('Hora planificada', parada.horaPlan);
    carta.append(encabezado, datos, el('p', 'md-visita-ruta', [ruta.vehiculo, ruta.conductor, 'Parada ' + (numero + 1)].filter(Boolean).join(' · ')));
    const folio = String(parada.recibo || '').trim();
    if (parada.hecha && folio && PIN) desglose(carta, folio);
    return carta;
  }

  function marcar(clave) {
    seleccion = clave;
    for (const [k, { boton }] of filas) boton.setAttribute('aria-pressed', String(k === clave));
    for (const [k, marca] of marcadores) {
      const icono = marca.getElement();
      icono?.classList.toggle('md-visita-marcada', k === clave);
      icono?.setAttribute('aria-pressed', String(k === clave));
      marca.setZIndexOffset(k === clave ? 500 : 0);
    }
  }

  function cerrarDetalle(conservarSeleccion) {
    if (!detalle) return;
    const saliente = detalle;
    detalle = null;
    saliente.inert = true;
    saliente.removeAttribute('id');
    saliente.querySelector('h2').removeAttribute('id');
    if (permiteMovimiento()) {
      const transform = innerWidth < 850 ? 'translateY(18px)' : 'translateX(24px)';
      saliente.animate([{ opacity: 1 }, { opacity: 0, transform }], { duration: 200, easing: 'ease-in', fill: 'both' })
        .finished.then(() => saliente.remove(), () => saliente.remove());
    } else saliente.remove();
    if (anterior && mapa) situarMapa(anterior.centro, anterior.zoom, .67);
    anterior = null;
    if (!conservarSeleccion) marcar(null);
  }

  function mostrarLista(abierta) {
    listaAbierta = abierta;
    if (abierta) cerrarDetalle(true);
    if (panel) {
      panel.hidden = !abierta;
      botonParadas.setAttribute('aria-expanded', String(abierta));
    }
  }

  function abrirDetalle(clave, enfocar = true) {
    const fila = filas.get(clave);
    if (!fila || !mapa || mapa.getContainer() !== cuerpo.querySelector('#md-mapa')) return;
    const { ruta, parada, indice } = fila;
    const marca = marcadores.get(clave);
    if (enfocar && !anterior) anterior = { centro: mapa.getCenter(), zoom: mapa.getZoom() };
    mostrarLista(false);
    detalle?.remove();
    marcar(clave);

    detalle = el('aside', 'md-movimiento-detalle');
    detalle.setAttribute('aria-labelledby', 'md-movimiento-titulo');
    const cabecera = el('div', 'md-movimiento-cab');
    const titulo = el('h2', '', 'Detalle de visita');
    titulo.id = 'md-movimiento-titulo';
    const cerrar = boton('×', 'md-movimiento-cerrar', () => {
      cerrarDetalle(false);
      botonParadas.focus({ preventScroll: innerWidth >= 850 });
    });
    cerrar.setAttribute('aria-label', 'Cerrar detalle de visita');
    cabecera.append(titulo, cerrar);
    const contenido = el('div', 'md-movimiento-cuerpo');
    contenido.append(ficha(ruta, parada, indice));
    if (!marca) contenido.append(el('p', 'md-visit-nota', 'Esta parada no tiene coordenadas registradas.'));
    const volver = boton('Volver a paradas', 'pl-btn md-movimiento-volver', () => {
      mostrarLista(true);
      filas.get(seleccion)?.boton.focus({ preventScroll: true });
    });
    detalle.append(cabecera, contenido, volver);
    cuerpo.querySelector('.mt-grid').append(detalle);
    if (enfocar && marca) {
      marca.closeTooltip();
      const zoom = Math.max(anterior.zoom, Math.min(16, Math.max(14, anterior.zoom + 1)));
      const rect = detalle.getBoundingClientRect();
      const offset = innerWidth < 850 ? [0, rect.height / 2] : [rect.width / 2, 0];
      const centro = mapa.unproject(mapa.project(marca.getLatLng(), zoom).add(offset), zoom);
      situarMapa(centro, zoom, .86);
    }
    if (enfocar) {
      cerrar.focus({ preventScroll: true });
      if (innerWidth < 850) detalle.scrollIntoView({ block: 'nearest', behavior: permiteMovimiento() ? 'smooth' : 'instant' });
    }
  }

  function montarParadas(grid) {
    const barra = el('div', 'md-visita-barra');
    const rutas = el('div', 'md-visita-rutas');
    rutas.setAttribute('role', 'group');
    rutas.setAttribute('aria-label', 'Rutas del mapa');
    const visibles = MD.rutas.map((r, i) => [r, i]).filter(([, i]) => MD_RSEL === null || i === MD_RSEL);
    const opciones = [['Todas las rutas', null], ...MD.rutas.map((r, i) => [`${r.vehiculo || r.conductor} · ${r.hechas}/${r.paradas.length}`, i])];
    for (const [texto, valor] of opciones) {
      const b = boton(texto, 'pl-btn md-visita-filtro', () => {
        if (MD_RSEL === valor) return;
        MD_RSEL = valor;
        mdPintar_();
        cuerpo.querySelector('.md-visita-filtro[aria-pressed="true"]')?.focus({ preventScroll: true });
      });
      b.setAttribute('aria-pressed', String(valor === MD_RSEL));
      if (valor !== null) b.style.setProperty('--ruta', MD.rutas[valor].color);
      rutas.append(b);
    }
    const total = visibles.reduce((n, [r]) => n + r.paradas.length, 0);
    botonParadas = boton(`Paradas · ${total}`, 'pl-btn md-visita-abrir', () => {
      mostrarLista(!listaAbierta);
      if (listaAbierta) filas.get(seleccion)?.boton.scrollIntoView({ block: 'nearest' });
    });
    botonParadas.setAttribute('aria-controls', 'md-visita-lista');
    const acciones = el('div', 'md-visita-acciones');
    const estudio = grid.querySelector('.mt-col .e41-ir');
    if (estudio) acciones.append(estudio);
    acciones.append(botonParadas);
    barra.append(rutas, acciones);
    grid.before(barra);

    panel = el('aside', 'mt-card md-visita-lista');
    panel.id = 'md-visita-lista';
    panel.setAttribute('aria-labelledby', 'md-visita-lista-titulo');
    const cabecera = el('div', 'md-visita-lista-cab');
    const titulo = el('h3', '', 'Paradas de la ruta');
    titulo.id = 'md-visita-lista-titulo';
    const cerrar = boton('×', 'pl-btn md-visita-cerrar', () => { mostrarLista(false); botonParadas.focus(); });
    cerrar.setAttribute('aria-label', 'Cerrar lista de paradas');
    cabecera.append(titulo, cerrar);
    const contenido = el('div', 'md-visita-lista-cuerpo');
    for (const [ruta, k] of visibles) {
      contenido.append(el('h4', '', [ruta.vehiculo, ruta.conductor].filter(Boolean).join(' · ')));
      for (const [i, parada] of ruta.paradas.entries()) {
        const clave = claveParada(ruta, k, parada, i);
        const b = boton('', 'md-visita-fila', () => abrirDetalle(clave));
        b.setAttribute('aria-pressed', 'false');
        const texto = el('span');
        const etiqueta = [estado(parada), tienePeso(parada) ? kg(parada.kg) : '', m36LL_(parada.lat, parada.lng) ? '' : 'Sin ubicación'];
        texto.append(el('strong', '', parada.nombre), el('small', '', etiqueta.filter(Boolean).join(' · ')));
        b.append(el('span', 'md-visita-num' + (parada.hecha ? ' completa' : ''), parada.hecha ? '✓' : String(i + 1)), texto);
        contenido.append(b);
        filas.set(clave, { boton: b, ruta, parada, indice: i });
      }
    }
    if (!filas.size) contenido.append(el('p', 'md-visit-nota', 'La ruta no tiene paradas de clientes.'));
    panel.append(cabecera, contenido);
    grid.append(panel);
    mostrarLista(listaAbierta);
  }

  function salir() {
    mapa?.stop();
    detalle?.remove();
    mapa = null;
    detalle = null;
    panel = null;
    botonParadas = null;
    anterior = null;
    repintado = null;
    contexto = null;
    seleccion = null;
    listaAbierta = false;
    marcadores.clear();
    filas.clear();
  }

  window.MapaVisitasDia = {
    prepararRepintado() {
      const siguiente = amplia && MD_V === 'hoy' ? contextoRuta() : null;
      repintado = siguiente && contexto === siguiente && mapa && mapa.getContainer().isConnected
        ? { centro: mapa.getCenter(), zoom: mapa.getZoom(), seleccion: detalle ? seleccion : null } : null;
      if (!repintado) { anterior = null; seleccion = null; }
      detalle = null;
      panel = null;
      botonParadas = null;
      contexto = siguiente;
      filas.clear();
      marcadores.clear();
    },
    montar() {
      const grid = cuerpo.querySelector('.mt-grid');
      vista.classList.toggle('md-visita-amplia', Boolean(contexto && grid));
      if (MD_V !== 'hoy' || !grid) return;
      const control = boton(amplia ? 'Vista compacta' : 'Ampliar mapa', 'pl-btn md-visita-modo', () => {
        amplia = !amplia;
        mdPintar_();
        cuerpo.querySelector('.md-visita-modo')?.focus({ preventScroll: true });
      });
      cuerpo.querySelector('.cr-tt').append(control);
      if (amplia) montarParadas(grid);
    },
    registrar(marca, ruta, k, parada, i) {
      if (!contexto) return marca;
      const clave = claveParada(ruta, k, parada, i);
      marcadores.set(clave, marca);
      const etiqueta = [parada.nombre, estado(parada), tienePeso(parada) ? kg(parada.kg) : ''].filter(Boolean).join(' · ');
      function rotular() {
        marca.getElement()?.setAttribute('aria-label', etiqueta);
        marca.getElement()?.setAttribute('aria-pressed', String(clave === seleccion));
      }
      marca.on('add', rotular);
      rotular();
      marca.on('click', () => abrirDetalle(clave));
      return marca;
    },
    mapaDibujado(nuevoMapa) {
      mapa = nuevoMapa;
      if (!contexto) return;
      if (repintado) {
        mapa.setView(repintado.centro, repintado.zoom, { animate: false });
        if (repintado.seleccion && filas.has(repintado.seleccion)) abrirDetalle(repintado.seleccion, false);
        else { if (repintado.seleccion) anterior = null; marcar(filas.has(seleccion) ? seleccion : null); }
        repintado = null;
      } else revelarRutas();
    },
    salir
  };

  vista.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || (!detalle && !listaAbierta) || !botonParadas?.isConnected) return;
    if (detalle) cerrarDetalle(false);
    else mostrarLista(false);
    botonParadas.focus({ preventScroll: true });
  });
})();
