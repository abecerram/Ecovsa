/* ECOVSA · Buzón en la barra común. */
(() => {
  'use strict';

  const aurora = window.EcovsaAurora;
  if (!aurora || window.EcovsaAgendaBarra || aurora.pagina === 'recibo' || window.top !== window || window.EcovsaApp || /Android.*\bwv\b/i.test(navigator.userAgent)) return;

  const intervalo = 90000;
  const fechaCorta = new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short', timeZone: 'America/Panama' });
  const estados = { nueva: 'Sin recibir', recibida: 'Recibida', en_curso: 'En curso', hecha: 'Hecha', devuelta: 'Devuelta', cerrada: 'Cerrada' };
  const iconos = {
    sobre: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4.5 7 7.5 6 7.5-6"/>',
    actividad: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="m8.5 12 2 2 4.5-4.5"/>',
    incidencia: '<path d="M12 8v4m0 4h.01M10.3 4.8 3.6 16.1A2 2 0 0 0 5.3 19h13.4a2 2 0 0 0 1.7-2.9L13.7 4.8a2 2 0 0 0-3.4 0Z"/>',
    chat: '<path d="M20 10.5a7.4 7.4 0 0 1-7.6 7.1 8 8 0 0 1-2.6-.4L5 19l1.3-4.2A6.8 6.8 0 0 1 4.8 10.5a7.6 7.6 0 0 1 15.2 0Z"/><path d="M9 10.5h6"/>',
    flecha: '<path d="M5 12h14m-5-5 5 5-5 5"/>'
  };
  let llave = '', generacion = 0, base = null, boton, panel, aviso;
  let acceso = false, cargando = false, error = false, ultima = 0, temporizador, avisoTimer;
  let leidas = {}, anunciadas = new Set(), filtro = 'todos', seleccion = '';
  let operativas = [];
  let vista = 'mensajes';   // Mensajes | avisos
  /* 3.149: los mensajes viven en buzon-mensajes.js. Si no cargó o el servidor no los da, el Buzón sigue con sus avisos. */
  const BM = window.BuzonMensajes || { disponible: () => false, sinLeer: () => 0, quieto: () => true, iniciar() {}, entrar() {}, limpiar() {}, refrescar() {}, pastilla() {}, marca() {}, entra() {} };
  /* 3.167: el Buzón «uno por uno» (buzon-uno.js). Si no cargó o el servidor no lo trae, sigue el panel de antes. */
  const BU = window.EcovsaBuzonUno || { listo: () => false, esperando: () => false, abierto: () => false, viendo: () => false, iniciar() {}, entrar() {}, limpiar() {}, cerrar() {}, mensajes() {} };
  const enMensajes = () => vista === 'mensajes' && BM.disponible();

  function nodo(tag, clase, texto) {
    const elemento = document.createElement(tag);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function control(texto, fn, clase, foco) {
    const elemento = nodo('button', clase, texto);
    elemento.type = 'button';
    elemento.addEventListener('click', fn);
    if (foco) elemento.dataset.focoBuzon = foco;
    return elemento;
  }

  function icono(tipo, clase) {
    const elemento = nodo('span', clase);
    elemento.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + iconos[tipo] + '</svg>';
    return elemento;
  }

  function sesion() {
    try { return JSON.parse(localStorage.getItem('ecovsa_pin') || 'null') || ''; }
    catch { return ''; }
  }

  function habilitada() {
    return !!sesion() && !document.querySelector('#ent.bq') && aurora.activo() && !document.hidden;
  }

  function claveLecturas() { return 'eco_ag119b_leidas_' + base.usuario.id; }

  function leerMarcas() {
    try {
      const datos = JSON.parse(localStorage.getItem(claveLecturas()) || '{}');
      return datos && typeof datos === 'object' && !Array.isArray(datos) ? datos : {};
    } catch { return {}; }
  }

  function marcar(item) {
    if (!item.evento) return;
    leidas = { ...leerMarcas() };
    for (const clave of [item.evento, item.respuesta, ...(item.eventos || [])]) if (clave) leidas[clave] = 1;
    try { localStorage.setItem(claveLecturas(), JSON.stringify(leidas)); } catch {}
  }

  function mensajesActividad(a, yo) {
    const mensajes = Array.isArray(a.cm) ? a.cm : [];
    const indice = mensajes.findLastIndex(m => Array.isArray(m) && m[0] && m[0] !== '_sys');
    const ultimo = mensajes[indice];
    const externo = ultimo && ultimo[0] !== yo;
    return { ultimo, externo, evento: externo ? `${a.id}:respuesta:${indice}` : '' };
  }

  function deActividad(a, yo) {
    if (a.reunion) return deReunion(a,yo);
    const recibida = a.para === yo;
    const nombre = id => base.personas?.[id]?.n || 'Integrante del equipo';
    const estado = estados[a.e] || '';
    const { ultimo, externo, evento: respuesta } = mensajesActividad(a, yo);
    const cambio = a.de === yo && (a.e === 'devuelta' || (a.e === 'hecha' && a.aviso));
    const asignacion = recibida && a.e === 'nueva';
    const version = `${a.id}:${a.v}`;
    const evento = asignacion || cambio ? version : respuesta;
    const noLeido = !!evento && !leidas[evento];
    const fecha = new Date(a.f + 'T12:00:00-05:00');
    const horario = [Number.isNaN(fecha.getTime()) ? '' : fechaCorta.format(fecha), a.h].filter(Boolean).join(' · ');
    const origen = asignacion ? 'Nueva asignación · ' + nombre(a.de)
      : cambio ? estado + ' · ' + nombre(a.para)
      : externo ? 'Mensaje de ' + nombre(ultimo[0])
      : recibida ? 'De ' + nombre(a.de) : 'Para ' + (a.para ? nombre(a.para) : 'el equipo');
    const contexto = [a.ref, horario, asignacion ? '' : estado].filter(Boolean).join(' · ');
    return { id: 'ag:' + a.id, titulo: a.t, origen, contexto, texto: externo && !asignacion ? ultimo[1] : a.d,
      icono: externo && !asignacion ? 'chat' : 'actividad', urgente: a.prio === 'urgente', noLeido,
      evento, respuesta, fecha: String(ultimo?.[2] || a.cuando || a.f || ''), destino: `#${recibida ? 'me' : 'yo'}-${a.id}`, accion: 'Abrir actividad' };
  }

  function deReunion(a, yo) {
    const recibe = a.de !== yo;
    const invitado = a.reunion.invitados.find(x => x.id === yo);
    const respondieron = a.reunion.invitados.filter(x => x.respondidaEn).sort((x,y) => y.respondidaEn.localeCompare(x.respondidaEn));
    const reciente = respondieron[0];
    const estado = { pendiente:'Pendiente de responder', aceptada:'Asistencia confirmada', no_asiste:'No puede asistir', otro_horario:'Propuso otro horario' };
    const evento = recibe ? `${a.id}:invitacion:${a.reunion.convocatoria}`
      : reciente ? `${a.id}:respuesta-reunion:${reciente.id}:${reciente.respondidaEn}:${reciente.respuesta}` : '';
    const remitente = base.personas?.[recibe?a.de:reciente?.id]?.n || '';
    const origen = recibe ? 'Invitación' : reciente ? estado[reciente.respuesta] : 'Reunión organizada';
    const contexto = [a.f,a.h,a.reunion.modalidad === 'virtual'?'Virtual':'Presencial'].filter(Boolean).join(' · ');
    return { id:'ag:'+a.id,titulo:a.t,origen:[origen,remitente].filter(Boolean).join(' · '),contexto,texto:a.d,
      icono:'actividad',urgente:a.prio==='urgente',noLeido:!!evento&&!leidas[evento]&&(!recibe||!invitado?.vistaEn),evento,
      fecha:String(reciente?.respondidaEn||a.f||''),destino:`#${recibe?'me':'yo'}-${a.id}`,accion:'Abrir invitación' };
  }

  /* 3.148: los seguimientos de Eco (un aviso por cliente, que sigue ahí hasta resolverse) van en una sola fila.
     Vuelve a «Sin leer» solo cuando entra un cliente o un motivo nuevo, no porque Eco repita el mismo aviso cada mañana. */
  function agruparSeguimientos(lista) {
    const es = x => x.seguimiento;
    const grupo = lista.filter(es);
    if (grupo.length < 2) return lista;
    const eventos = grupo.map(x => 'op:eco-seg:' + x.titulo + '|' + x.texto);
    const nuevos = eventos.filter(e => !leidas[e]).length;
    const fila = { ...grupo[0], id: 'op:eco-seg', titulo: `${grupo.length} clientes por revisar`, origen: 'Eco',
      contexto: nuevos && nuevos < grupo.length ? `${nuevos} ${nuevos === 1 ? 'nuevo' : 'nuevos'} desde la última vez` : '',
      texto: grupo.map(x => x.titulo + '\n' + x.texto).join('\n\n'), evento: 'op:eco-seg:' + eventos.join('|'), eventos, noLeido: !!nuevos,
      fecha: grupo.map(x => x.fecha).sort().pop(), grupo: true, accion: 'Ver en la Bandeja', miembros: grupo.map(x => ({ t: x.titulo, s: x.texto, k: x.bandeja })) };
    const resto = lista.filter(x => !es(x));
    resto.unshift(fila);
    return resto;
  }

  function cargarOperativas() {
    if (BU.listo()) return [];
    try {
      if (typeof window.esSupervisor !== 'function' || !window.esSupervisor() || typeof window.bq38Items_ !== 'function' || typeof window.bq38Ir_ !== 'function') return [];
      return agruparSeguimientos(window.bq38Items_().filter(x => /^(dsp|inc|ptl|cli|ins|ext|srv|ub|eco):/.test(x.k)).map(x => {   // 3.133: «eco» = alertas y propuestas de Eco
        const clase = x.k.split(':', 1)[0];
        const conductor = x.cat === 'cond' || x.car === 'con' || ['dsp', 'inc', 'ub'].includes(clase);
        const urgente = x.g === 'urg';
        const chat = clase === 'dsp';
        const incidencia = clase === 'inc';
        const evento = 'op:' + x.k + ':' + [x.f, x.h, x.b].filter(Boolean).join('|');
        const origen = chat ? 'Mensaje del conductor' : incidencia ? 'Incidencia del conductor' : clase === 'eco' ? 'Eco' : x.o || 'Bandeja de Logística';
        return { id: 'op:' + x.k, titulo: x.t, origen, contexto: x.o, texto: x.s, urgente, conductor,
          icono: chat ? 'chat' : incidencia ? 'incidencia' : 'sobre', noLeido: !leidas[evento], evento, fecha: [x.f, x.h].filter(Boolean).join('T'),
          bandeja: x.k, categoria: x.cat, accion: /^eco:T/.test(x.k) ? 'Ver análisis' : chat ? 'Abrir chat' : incidencia ? 'Abrir reporte' : 'Abrir en Bandeja',
          seguimiento: clase === 'eco' && x.eco?.regla === 'seguimiento' };
      }));
    } catch { return []; }
  }

  function avisos() {
    if (!base) return [];
    const yo = base.usuario.id;
    const lista = base.actividades.filter(a => (a.para === yo && !a.cerrada) || a.de === yo || a.reunion?.invitados.some(i => i.id === yo)).map(a => deActividad(a, yo));
    return lista.concat(operativas).sort((a, b) => Number(b.noLeido) - Number(a.noLeido) || Number(b.urgente) - Number(a.urgente) || b.fecha.localeCompare(a.fecha));
  }

  function actualizarOperativas() {
    if (!base || !habilitada() || BU.listo()) return;
    const datos = cargarOperativas();
    if (datos.length === operativas.length && datos.every((item, i) => item.evento === operativas[i].evento && item.noLeido === operativas[i].noLeido && item.urgente === operativas[i].urgente && item.texto === operativas[i].texto)) return;
    operativas = datos;
    pintarBoton();
    pintarPanel();
  }

  function marcarDetalleLogistica() {
    const detalle = document.getElementById('bq38-det');
    if (!detalle || BU.listo()) return;
    const item = operativas.find(x => x.bandeja === window.BQ?.sel);
    detalle.toggleAttribute('data-buzon-rojo', !!(item?.conductor || item?.urgente));
  }

  function ocultarAviso() {
    clearTimeout(avisoTimer);
    aviso?.remove();
    aviso = null;
  }

  function cerrar(devolver) {
    if (panel?.open) panel.close();
    boton?.setAttribute('aria-expanded', 'false');
    if (devolver && boton?.isConnected) boton.focus({ preventScroll: true });
  }

  function limpiar() {
    generacion++;
    llave = '';
    base = null;
    acceso = cargando = error = false;
    ultima = 0;
    leidas = {};
    operativas = [];
    seleccion = '';
    filtro = 'todos';
    anunciadas = new Set();
    cerrar(false);
    ocultarAviso();
    boton?.remove();
    panel?.remove();
    boton = panel = null;
    vista = 'mensajes';
    BM.limpiar();
    BU.limpiar();
    document.querySelectorAll('.ag119b-con-agenda').forEach(e => e.classList.remove('ag119b-con-agenda'));
    clearTimeout(temporizador);
  }

  async function ir(destino = '') {
    if (sesion() !== llave || !habilitada()) { limpiar(); return; }
    cerrar(false);
    BU.cerrar(true);
    ocultarAviso();
    if (window.EcovsaAgendaPantallas?.abrir(destino)) return;
    if (window.EcovsaAgendaEquipo?.montada()) { window.EcovsaAgendaEquipo.abrir(destino); return; }
    const url = 'Agenda.html' + destino;
    if (!aurora.abrirRuta?.(url)) location.assign(url);
  }

  /* 3.148: tocar un aviso para leerlo ya lo deja leído; antes solo contaba al abrirlo en su pantalla. */
  function leer(items) {
    if (sesion() !== llave || !habilitada() || !base) return;
    items.forEach(marcar);
    operativas = cargarOperativas();
    pintarBoton();
  }

  function abrirDestino(item) {
    if (sesion() !== llave || !habilitada() || !base) { limpiar(); return; }
    if (item.bandeja && !(typeof window.esSupervisor === 'function' && window.esSupervisor())) return;
    marcar(item);
    operativas = cargarOperativas();
    pintarBoton();
    if (item.bandeja) {
      cerrar(false);
      ocultarAviso();
      if (window.EcoUI?.abrirBuzon(item.bandeja)) return;   // 3.150: un análisis listo se abre en el panel de Eco
      if (!window.EcovsaAgendaPantallas?.mostrarBandeja(item.bandeja, item.categoria)) window.bq38Ir_(item.bandeja, item.categoria);
      marcarDetalleLogistica();
      return;
    }
    ir(item.destino);
  }

  function pintarBoton() {
    if (!boton) return;
    const uno = BU.listo(), cantidad = uno ? BU.contar() : BU.esperando() ? 0 : avisos().filter(item => item.noLeido).length + BM.sinLeer();
    const contador = boton.querySelector('[data-contador]');
    contador.textContent = cantidad > 99 ? '99+' : String(cantidad);
    contador.hidden = !cantidad;
    boton.setAttribute('aria-label', cantidad ? `Buzón · ${cantidad} ${uno ? 'por atender' : 'sin leer'}` : error ? 'Buzón · sin actualizar' : 'Buzón');
    boton.dataset.estado = error ? 'error' : 'listo';
  }

  function notificar(item) {
    if (!boton || panel?.open || BU.viendo()) return;
    boton.classList.add('ag119b-pulso');
    const deEco = /^eco:/.test(item.bandeja || '');
    if (deEco && window.EcoUI?.abierto) return;   // 3.150: ya lo está viendo en su panel
    ocultarAviso();
    aviso = nodo('div', 'ag119b-aviso');
    if (item.urgente || item.conductor) aviso.dataset.rojo = '';
    if (deEco) aviso.dataset.eco = '';
    aviso.setAttribute('role', 'status');
    const texto = (item.urgente ? 'Urgente · ' : '') + [item.origen, item.titulo].filter(Boolean).join(': ');
    aviso.append(control(texto, item.alAbrir || (() => abrirDestino(item))), control('Cerrar', ocultarAviso, 'ag119b-cerrar'));
    document.body.append(aviso);
    avisoTimer = setTimeout(ocultarAviso, 9000);
  }

  function fila(item) {
    const b = control('', () => { seleccion = item.id; if (item.noLeido) leer([item]); const antes = enDetalle; enDetalle = true; pintarPanel(item.id); if (!antes && matchMedia('(max-width:700px)').matches) BM.entra(panel.querySelector('.buzon-previa'), 1, innerWidth * .6); }, 'buzon-fila', item.id);
    if (item.urgente || item.conductor) b.dataset.rojo = '';
    b.setAttribute('aria-pressed', String(seleccion === item.id));
    const titulos = nodo('span', 'buzon-titulos');
    titulos.append(nodo('small', 'buzon-origen', item.origen), nodo('strong', '', item.titulo));
    const tipo = icono(item.icono, 'buzon-tipo');
    if (window.Eco3133?.esBuzon(item.bandeja)) tipo.innerHTML = window.Eco3133.iconoBuzon();   // 3.133
    b.append(tipo, titulos);
    if (item.urgente) b.append(nodo('span', 'buzon-urgente', 'Urgente'));
    if (item.noLeido) {
      const punto = nodo('span', 'buzon-punto');
      punto.setAttribute('role', 'img');
      punto.setAttribute('aria-label', 'Sin leer');
      b.append(punto);
    }
    return b;
  }

  function previa(item) {
    const detalle = nodo('section', 'buzon-previa');
    detalle.setAttribute('aria-label', 'Vista previa');
    if (!item) {
      detalle.append(nodo('p', 'buzon-vacio', base ? 'Selecciona un aviso para leerlo.' : ''));
      return detalle;
    }
    if (item.urgente || item.conductor) detalle.dataset.rojo = '';
    const contenido = nodo('div', 'buzon-contenido');
    const origen = nodo('div', 'buzon-origen', item.origen);
    if (item.urgente) origen.append(nodo('span', 'buzon-urgente', 'Urgente'));
    contenido.append(origen, nodo('h3', '', item.titulo));
    if (item.contexto) contenido.append(nodo('p', 'buzon-contexto', item.contexto));
    if (item.miembros) contenido.append(motivos(item));
    else if (item.texto) contenido.append(nodo('p', 'buzon-mensaje', item.texto));
    const pie = nodo('div', 'buzon-accion');
    const abrirItem = control(item.accion, () => abrirDestino(item), 'buzon-principal', 'abrir');
    abrirItem.append(icono('flecha', 'buzon-flecha'));
    pie.append(abrirItem, nodo('span', 'buzon-estado', item.noLeido ? 'Sin leer' : 'Leído'));
    if (!item.grupo && window.Eco3133?.esBuzon(item.bandeja)) window.Eco3133.accionesBuzon(item, pie);   // 3.133: Aprobar / Rechazar en la vista previa
    const cabeza = nodo('div', 'buzon-previa-titulo'), atras = control('', () => { enDetalle = false; pintarPanel(item?.id); BM.entra(panel.querySelector('.buzon-avisos'), -1, innerWidth * .6); }, 'bz-atras'); atras.setAttribute('aria-label', 'Volver a los avisos'); atras.append(icono('flecha', 'bz-izq'), nodo('span', '', 'Avisos')); cabeza.append(nodo('span', 'bz-vp', 'Vista previa'), atras); detalle.append(cabeza, contenido, pie);
    return detalle;
  }

  function cambiarVista(v) { if (v === vista) return; const lado = v === 'avisos' ? 1 : -1; vista = v; abiertoMotivo = ''; enDetalle = false; pintarPanel('vista-' + v); BM.entra(panel.querySelector(v === 'avisos' ? '.buzon-cuerpo' : '.bm'), lado); }

  function pestanas() {
    if (!BM.disponible()) return '';
    const barra = nodo('div', 'buzon-pestanas');
    barra.setAttribute('role', 'tablist');
    barra.append(nodo('i', 'bz-pil'));
    for (const [id, texto, n] of [['mensajes', 'Mensajes', BM.sinLeer()], ['avisos', 'Avisos', avisos().filter(x => x.noLeido).length]]) {
      const b = control(texto, () => cambiarVista(id), '', 'vista-' + id);
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(vista === id));
      if (n) b.append(nodo('b', '', String(n)));
      barra.append(b);
    }
    BM.pastilla(barra, '[aria-selected="true"]', 'vista');
    return barra;
  }

  /* Los avisos van por origen, no en una sola fila larga */
  const seccion = x => x.id.startsWith('ag:') ? 'Agenda' : /^eco/.test(x.bandeja || '') ? 'Eco' : x.conductor ? 'Conductores' : 'Clientes y Mercadeo';
  const ORDEN = ['Conductores', 'Eco', 'Clientes y Mercadeo', 'Agenda'];
  const porSeccion = l => ORDEN.flatMap(s => l.filter(x => seccion(x) === s));
  function filasPorSeccion(l) {
    return ORDEN.flatMap(s => { const g = l.filter(x => seccion(x) === s); if (!g.length) return []; const n = g.filter(x => x.noLeido).length, c = nodo('h4', 'bz-gr', s); c.append(nodo('small', '', n ? n + ' sin leer' : 'Al día')); return [c, ...g.map(fila)]; });
  }
  function resumir(todos) {
    const m = BM.sinLeer(), a = todos.filter(x => x.noLeido).length;
    return m + a ? [m && m + (m === 1 ? ' mensaje' : ' mensajes'), a && a + (a === 1 ? ' aviso' : ' avisos')].filter(Boolean).join(' y ') + ' sin leer' : 'Todo al día';
  }
  let abiertoMotivo = '', enDetalle = false;   // en el celular: lista completa y, al tocar, el aviso entero
  function motivos(item) {
    const g = new Map();
    for (const m of item.miembros) { const [que, ...resto] = m.s.split('. '); const k = que.replace(/\.$/, ''); if (!g.has(k)) g.set(k, { ayuda: resto.join('. '), l: [] }); g.get(k).l.push(m); }
    const caja = nodo('div', 'bz-motivos');
    [...g].sort((a, b) => b[1].l.length - a[1].l.length).forEach(([que, d], i) => {
      const abierto = abiertoMotivo ? abiertoMotivo === que : i === 0, s = nodo('section', 'bz-mot' + (abierto ? ' ab' : ''));
      const cab = control('', () => { const ya = s.classList.contains('ab'); abiertoMotivo = ya ? ' ' : que; caja.querySelectorAll('.bz-mot').forEach(x => { const si = x === s && !ya; x.classList.toggle('ab', si); x.firstChild.setAttribute('aria-expanded', String(si)); x.lastChild.inert = !si; }); }, 'bz-mcab');
      cab.setAttribute('aria-expanded', String(abierto));
      const tx = nodo('span', 'bz-mtx'); tx.append(nodo('strong', '', que), nodo('small', '', d.ayuda));
      cab.append(nodo('b', 'bz-n', String(d.l.length)), tx, icono('flecha', 'bz-gira'));
      const lista = nodo('div', 'bz-mlis'), dentro = nodo('div', ''); lista.inert = !abierto;
      d.l.forEach(m => { const [quien, ...f] = m.t.split(' · '), b = control('', () => abrirDestino({ ...item, bandeja: m.k }), 'bz-cli'); b.append(nodo('span', '', quien), nodo('small', '', f.join(' · ')), icono('flecha', 'bz-ve')); dentro.append(b); });
      lista.append(dentro); s.append(cab, lista); caja.append(s);
    });
    return caja;
  }

  function pintarPanel(foco) {
    if (!panel?.open) return;
    panel.classList.toggle('bm-modo', enMensajes());
    const puestas = panel.querySelector('.buzon-pestanas');
    if (enMensajes() && puestas && panel.querySelector('.bm')) { puestas.replaceWith(pestanas()); panel.querySelector('.bz-sub').textContent = resumir(avisos()); return; }   // no tocar lo que se está escribiendo
    const anterior = panel.querySelector('.buzon-lista')?.scrollTop || 0;
    const activo = foco || document.activeElement?.dataset?.focoBuzon;
    const todos = avisos();
    const disponibles = filtro === 'sin-leer' ? todos.filter(item => item.noLeido || item.id === seleccion) : todos;
    const item = disponibles.find(x => x.id === seleccion) || porSeccion(disponibles)[0];
    seleccion = item?.id || '';

    const cabecera = nodo('div', 'buzon-cabecera');
    const titulo = nodo('h2', '', 'Buzón');
    titulo.id = 'buzon-titulo';
    const marca = nodo('div', 'buzon-marca');
    const textos = nodo('div', ''); textos.append(titulo, nodo('p', 'bz-sub', resumir(todos))); marca.append(textos);
    const estado = nodo('div', 'buzon-estado-cabecera');
    const x = control('×', () => cerrar(true), 'buzon-cerrar', 'cerrar');
    x.setAttribute('aria-label', 'Cerrar buzón');
    estado.append(x);
    cabecera.append(marca, pestanas(), estado);
    if (enMensajes()) {
      panel.replaceChildren(cabecera, BM.nodo());
      BM.alMostrar();
      return;
    }

    const cuerpo = nodo('div', 'buzon-cuerpo');
    const izquierda = nodo('section', 'buzon-avisos');
    const herramientas = nodo('div', 'buzon-herramientas');
    const filtros = nodo('div', 'buzon-filtros');
    filtros.setAttribute('role', 'group');
    filtros.setAttribute('aria-label', 'Filtrar avisos');
    for (const [id, texto] of [['todos', 'Todos'], ['sin-leer', 'Sin leer']]) {
      const b = control(texto, () => { filtro = id; seleccion = ''; pintarPanel(id); }, '', id);
      b.setAttribute('aria-pressed', String(filtro === id));
      filtros.append(b);
    }
    herramientas.append(nodo('h3', '', 'Avisos'), filtros);
    const pendientes = todos.filter(x => x.noLeido);
    const todoLeido = pendientes.length ? control('Marcar todo como leído', () => { const l = [...panel.querySelectorAll('.buzon-punto')]; l.forEach((p, i) => { p.style.animationDelay = Math.min(i, 12) * 35 + 'ms'; p.classList.add('va'); }); setTimeout(() => { leer(pendientes); pintarPanel('todos'); }, BM.quieto() ? 0 : 300 + Math.min(l.length, 12) * 35); }, 'buzon-todo', 'todo-leido') : null;
    const lista = nodo('div', 'buzon-lista');
    if (error) {
      const mensaje = nodo('div', 'buzon-error');
      mensaje.setAttribute('role', 'status');
      mensaje.append(nodo('p', '', base ? 'Se muestran los últimos datos.' : 'No se pudo consultar el buzón.'), control('Reintentar', () => consultar(true), '', 'reintentar'));
      lista.append(mensaje);
    }
    if (!disponibles.length && !error) lista.append(nodo('p', 'buzon-vacio', base ? (filtro === 'sin-leer' ? 'No hay avisos sin leer.' : 'No tienes avisos.') : 'Cargando avisos…'));
    lista.append(...filasPorSeccion(disponibles));
    izquierda.append(herramientas, ...(todoLeido ? [todoLeido] : []), lista);
    cuerpo.append(izquierda, previa(item));

    const enlaces = nodo('div', 'buzon-agenda');
    enlaces.append(control('Abrir la agenda', () => ir(), '', 'agenda'), control('Nueva actividad', () => ir('#nuevo'), '', 'nueva'));
    cuerpo.classList.toggle('ver', enDetalle && !!item); const deFila = panel.querySelector('.buzon-fila[aria-pressed=true]')?.getBoundingClientRect().top; panel.replaceChildren(cabecera, cuerpo, enlaces);
    lista.scrollTop = anterior; BM.marca(panel.querySelector('.buzon-fila[aria-pressed=true]'), deFila);
    const recuperar = activo && panel.querySelector(`[data-foco-buzon="${CSS.escape(activo)}"]`);
    if (recuperar) recuperar.focus({ preventScroll: true });
    else if (!panel.contains(document.activeElement)) x.focus({ preventScroll: true });
  }

  function abrir() {
    if (panel?.open) { cerrar(true); return; }
    if (!acceso || !habilitada()) return;
    aurora.cerrarSelectorBarra?.();
    ocultarAviso();
    boton.classList.remove('ag119b-pulso');
    if (BU.listo() || BU.esperando()) { BU.abrir(); return; }
    if (!panel) {
      panel = nodo('dialog', 'buzon-panel');
      panel.id = 'ag119b-panel';
      panel.setAttribute('aria-labelledby', 'buzon-titulo');
      panel.addEventListener('cancel', e => { e.preventDefault(); cerrar(true); });
      panel.addEventListener('click', e => {
        if (e.target !== panel) return;
        const r = panel.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar(true);
      });
      document.body.append(panel);
    }
    operativas = cargarOperativas();
    panel.replaceChildren();   // se arma de nuevo: lo que llegó mientras estaba cerrado queda leído al verlo
    panel.showModal();
    boton.setAttribute('aria-expanded', 'true');
    pintarPanel('cerrar');
    pintarBoton();
    if (window.esSupervisor?.() && window.cargarSolicitudes && (!window.SQ || !window.BQ?.inc)) window.cargarSolicitudes(true);
    consultar(true);
    BM.refrescar();
  }

  /* 3.239 · si en este ingreso ya se supo que la persona tiene Buzón, el botón sale de una vez y la barra no se corre al cambiar de pantalla */
  function recuerdo(si) {
    try {
      const t = localStorage.getItem('eco_login_t') || '';
      if (si === undefined) return !!t && sessionStorage.getItem('eco_bz_si') === t;
      if (si && t) sessionStorage.setItem('eco_bz_si', t); else sessionStorage.removeItem('eco_bz_si');
    } catch {}
    return false;
  }

  function montar() {
    const activa = sesion();
    if (llave && activa !== llave) limpiar();
    if (!habilitada()) {
      if (boton) boton.hidden = true;
      cerrar(false);
      if (!document.hidden) BU.cerrar(true);
      ocultarAviso();
      return;
    }
    const barra = document.querySelector('#tablero .lb,#sysbar.sysbar,body.es-sup>header') || aurora.cabeceraAntigua?.();
    if (!barra?.getClientRects().length) return;
    if (!boton?.isConnected) {
      boton = control('', abrir, 'ag119b-boton');
      boton.id = 'ag119b-boton';
      boton.title = 'Buzón';
      boton.setAttribute('aria-haspopup', 'dialog');
      boton.setAttribute('aria-controls', 'ag119b-panel');
      boton.setAttribute('aria-expanded', 'false');
      const contador = nodo('span');
      contador.dataset.contador = '';
      boton.append(icono('sobre').firstElementChild, contador);
      const perfil = barra.querySelector('.us,.mk-us,.aurora-legado-usuario');
      if (perfil) perfil.before(boton);
      else barra.append(boton);
      barra.classList.add('ag119b-con-agenda');
      pintarBoton();
    }
    boton.hidden = !acceso && !recuerdo();
    if (!base && !cargando && !ultima) consultar(false);
  }

  function programar(ms = intervalo) {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => consultar(false), ms);
  }

  function consultarBase(pin) {
    return new Promise((resolve, reject) => {
      const limite = setTimeout(() => reject(Error('Sin conexión')), 15000);
      const terminar = (fn, valor) => { clearTimeout(limite); fn(valor); };
      try {
        const ok = valor => terminar(resolve, valor);
        const fallo = valor => terminar(reject, valor);
        if (window.PUENTE?.llamar) window.PUENTE.llamar('api_agendaEquipo', pin, { accion: 'base' }).then(ok, fallo);
        else window.google.script.run.withSuccessHandler(ok).withFailureHandler(fallo).api_agendaEquipo(pin, { accion: 'base' });
      } catch (e) { terminar(reject, e); }
    });
  }

  async function consultar(forzar) {
    if (!habilitada()) { programar(); return; }
    if (cargando) return;
    if (!forzar && ultima && Date.now() - ultima < intervalo) { programar(intervalo - (Date.now() - ultima)); return; }
    const pin = sesion();
    if (llave && llave !== pin) limpiar();
    llave = pin;
    const turno = generacion;
    const vigente = () => turno === generacion && sesion() === pin && habilitada();
    cargando = true;
    try {
      const permisos = await aurora.permisos();
      if (!vigente()) return;
      acceso = !!permisos && aurora.permitidos.includes('agenda');
      recuerdo(acceso);
      if (boton) boton.hidden = !acceso;
      if (!acceso) { cerrar(false); ocultarAviso(); base = null; return; }
      const respuesta = await consultarBase(pin);
      if (!vigente()) return;
      if (respuesta?.requiereLogin) { limpiar(); return; }
      if (!respuesta?.ok || !respuesta.usuario?.id || !Array.isArray(respuesta.actividades)) throw Error('Consulta no disponible');
      base = respuesta;
      leidas = leerMarcas();
      operativas = cargarOperativas();
      error = false;
      avisos().forEach(item => { if (/^eco:T/.test(item.bandeja || '')) anunciadas.add(item.evento); });   // 3.150: Eco ya lo dijo abajo; aquí solo sube el contador
      const nuevas = avisos().filter(item => item.noLeido && !anunciadas.has(item.evento));
      nuevas.forEach(item => anunciadas.add(item.evento));
      if (nuevas.length && !BU.listo() && !BU.esperando()) notificar(nuevas[0]);
      pintarBoton();
      pintarPanel();
      BM.entrar();
      BU.entrar();
    } catch {
      if (vigente()) { error = true; pintarBoton(); pintarPanel(); }
    } finally {
      if (turno === generacion) { cargando = false; ultima = Date.now(); programar(); }
    }
  }

  /* 3.167: cada cosa se anuncia una sola vez en este equipo; el número del sobre dice lo que sigue por atender */
  function anunciar() {
    if (!base || !BU.listo()) return;
    const clave = 'eco_bz_avisados_' + base.usuario.id, hay = BU.paraAnunciar(); let ya = null;
    try { ya = JSON.parse(localStorage.getItem(clave) || 'null'); } catch {}
    const nuevas = Array.isArray(ya) ? hay.filter(x => !ya.includes(x.evento)) : [];
    if (!Array.isArray(ya) || nuevas.length) try { localStorage.setItem(clave, JSON.stringify((ya || []).concat(hay.map(x => x.evento)).filter((x, i, l) => l.lastIndexOf(x) === i).slice(-400))); } catch {}
    const u = nuevas.filter(x => !/^eco:T/.test(x.id)).sort((a, b) => Number(b.urgente) - Number(a.urgente))[0];
    if (u) notificar({ ...u, bandeja: u.eco ? u.id : '', alAbrir: () => { ocultarAviso(); BU.abrir(u.id); } });
  }
  BU.iniciar({ base: () => base, leidas: () => leidas, contador: pintarBoton, anunciar, actualizar: () => consultar(true), ir, abrir });
  BM.iniciar({
    avisar: t => BU.listo() ? BU.aviso(t) : aurora.avisar?.(t),
    viendo: () => BU.listo() && BU.viendo(),
    base: () => base,
    actualizar: () => consultar(true),
    listo() { BU.mensajes(); if (panel?.open) { if (vista === 'mensajes') vista = 'avisos'; pintarPanel(); } },   // no cambia lo que la persona está leyendo
    contador() { pintarBoton(); BU.mensajes(); if (!panel?.open || !panel.querySelector('.bz-sub')) return; panel.querySelector('.buzon-pestanas')?.replaceWith(pestanas()); panel.querySelector('.bz-sub').textContent = resumir(avisos()); },
    notificar(m) {
      if (!boton || panel?.open) return;
      notificar({ origen: 'Mensaje nuevo', titulo: m.texto, alAbrir: () => { ocultarAviso(); if (BU.listo()) { BU.abrir('conv:' + m.id); return; } vista = 'mensajes'; BM.abrir(m.id); if (!panel?.open) abrir(); } });
    },
    actividad(id) { ir('#me-' + id); },
    convertir(pre) {
      try { sessionStorage.setItem('eco_ag_nueva', JSON.stringify({ para: pre.para, t: pre.t.slice(0, 200), h: Date.now() })); } catch {}
      ir('#nuevo');
    }
  });
  window.EcovsaAgendaBarra = { actualizar: () => consultar(true), base: () => base };
  window.addEventListener('storage', e => {
    if (e.key === 'ecovsa_pin') { limpiar(); montar(); }
    else if (base && e.key === claveLecturas()) { leidas = leerMarcas(); operativas = cargarOperativas(); pintarBoton(); pintarPanel(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (!enMensajes()) cerrar(false); ocultarAviso(); clearTimeout(temporizador); }
    else { montar(); consultar(false); }
  });
  window.addEventListener('pagehide', () => { cerrar(false); ocultarAviso(); clearTimeout(temporizador); });
  window.addEventListener('pageshow', () => { montar(); consultar(false); });
  function iniciar() {
    montar();
    let pendiente = false;
    new MutationObserver(() => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; montar(); marcarDetalleLogistica(); });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setInterval(() => {
      if (document.hidden) return;
      montar();
      actualizarOperativas();
      marcarDetalleLogistica();
    }, 5000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  else iniciar();
})();
