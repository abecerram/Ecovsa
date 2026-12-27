/* ECOVSA · Pantallas compartidas de Agenda y actividades. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const nodo = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };
  const boton = (texto, fn, clase = 'ag2-boton') => {
    const b = nodo('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  };
  const icono = '<svg class="i ag2-icono-agenda" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4m8-4v4m-8 7h4m-4 3h8"/></svg>';
  const altavoz = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path data-ondas d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path data-silencio d="m15 9 5 6m0-6-5 6"/></svg>';
  const parametros = new URLSearchParams(location.search);
  const rutaAgenda = /\/Agenda\.html$/i.test(location.pathname);
  const origen = location.origin;

  if (rutaAgenda) {
    instalarAgenda();
  } else if (window.EcovsaAurora && window.top === window) {
    instalarAnfitrion(window.EcovsaAurora);
  }

  function instalarAnfitrion(aurora) {
    const areas = { inicio: 'direccion', alta: 'mercadeo', campo: 'logistica', planta: 'planta', cobros: 'cobros' };
    const modulo = areas[aurora.pagina];
    if (!modulo) return;
    const logistica = modulo === 'logistica';
    const mercadeo = modulo === 'mercadeo';
    const agendaMercadeo = mercadeo && /\/MerAgenda\.html$/i.test(location.pathname);
    const selectorMenu = logistica ? '#menu-sup' : '#mnav';
    let marco, frame, accesible = false, validando = false;

    function autorizada() {
      try {
        return aurora.activo() && !!JSON.parse(localStorage.getItem('ecovsa_pin') || 'null') && !$('#ent.bq');
      } catch { return false; }
    }

    function iniciarMarco() {
      const principal = $(logistica ? '#cuerpo > main' : '#main');
      if (!principal) return false;
      marco = nodo('section', 'ag2-anfitrion');
      marco.setAttribute('aria-label', 'Agenda y actividades');
      frame = nodo('iframe', 'ag2-marco');
      frame.title = 'Agenda y actividades';
      marco.append(frame);
      if (logistica) principal.prepend(marco);
      else principal.after(marco);
      return true;
    }

    function abrir(destino = '') {
      if (!accesible || !autorizada() || (destino && !/^#(?:cal|nuevo|(?:me|yo|todos)--?\d+)$/.test(destino))) return false;
      if (!marco?.isConnected && !iniciarMarco()) return false;
      const estaba = document.body.classList.contains('ag2-anfitrion-activo');
      document.body.classList.add('ag2-anfitrion-activo');
      document.body.classList.remove('ag2-bandeja-activa');
      marcarMenu();
      if (logistica) window.cerrarMenuSup_?.();
      const hidratada = estaba && frame.contentWindow?.AG119 && frame.contentWindow.MK?.base;
      if (hidratada) {
        if (destino === '#nuevo') frame.contentWindow.AG119.nuevo();
        else if (destino && destino !== '#cal') {
          const id = Number(destino.replace(/^#(?:me|yo|todos)-/, ''));
          const ventana = frame.contentWindow;
          if (ventana.AG119.act().some(a => a.id === id)) ventana.AG119.abrir(id);
          else ventana.MK.recargar().then(() => {
            if (frame?.contentWindow === ventana) ventana.AG119.abrir(id);
          }).catch(() => ventana.MK.aviso('No se pudo actualizar la agenda.'));
        } else frame.contentWindow.MK.ir('cal');
      } else if (!estaba || !frame.getAttribute('src') || destino) {
        frame.src = 'Agenda.html?integrada=' + modulo + (destino || '#cal');
      }
      return true;
    }

    function ocultar() {
      document.body.classList.remove('ag2-anfitrion-activo', 'ag2-bandeja-activa');
      marco?.remove();
      marco = frame = null;
      marcarMenu();
    }

    function marcarMenu() {
      const item = $('[data-ag2-agenda]', $(selectorMenu) || document);
      if (!item) return;
      const activa = document.body.classList.contains('ag2-anfitrion-activo') || document.body.classList.contains('ag2-bandeja-activa');
      if (activa) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }

    function instalarMenu() {
      const nav = $(selectorMenu);
      if (!accesible || !autorizada() || !nav?.childElementCount) return;
      let item = $('[data-ag2-agenda]', nav);
      if (!item) {
        item = logistica ? [...nav.querySelectorAll('a')].find(a => a.getAttribute('onclick')?.includes("'solicitudes'"))
          : mercadeo ? [...nav.querySelectorAll('a')].find(a => /(?:^|\/)MerAgenda\.html(?:$|[?#])/i.test(a.getAttribute('href') || '')) : null;
        if (!item) {
          item = nodo('a', 'ag2-enlace-menu pg-opcion');
          item.href = '?agenda=1';
          item.title = 'Agenda y actividades';
          item.innerHTML = icono + '<span>Agenda y actividades</span>';
          const primera = [...nav.children].find(el => el.matches('a'));
          if (primera) primera.after(item);
          else nav.insertBefore(item,$('.pg-riel-pie',nav));
        } else if (logistica) {
          const etiqueta = [...item.childNodes].find(n => n.nodeType === Node.TEXT_NODE && /Bandeja/i.test(n.textContent));
          if (etiqueta) etiqueta.textContent = ' Agenda y actividades ';
          else if (/Bandeja/i.test(item.textContent)) {
            const texto = [...item.querySelectorAll('span')].find(n => n.textContent.trim() === 'Bandeja');
            if (texto) texto.textContent = 'Agenda y actividades';
          }
          item.title = 'Agenda y actividades';
        }
        item.dataset.ag2Agenda = '';
        if (!item.querySelector('.ag2-icono-agenda')) {
          const plantilla = document.createElement('template');
          plantilla.innerHTML = icono;
          const anterior = item.querySelector('svg');
          const contenedor = item.querySelector('.ic');
          const svg = plantilla.content.firstElementChild;
          if (anterior) anterior.replaceWith(svg);
          else if (contenedor) contenedor.replaceChildren(svg);
          else item.prepend(svg);
        }
      }
      marcarMenu();
    }

    function mostrarBandeja(clave = '', categoria = '') {
      if (!logistica || !autorizada() || typeof window.mostrarTab !== 'function') return false;
      ocultar();
      document.body.classList.add('ag2-bandeja-activa');
      if (clave && typeof window.bq38Ir_ === 'function') window.bq38Ir_(clave,categoria);
      else window.mostrarTab('solicitudes');
      encabezar();
      return true;
    }
    /* el título y las pestañas de «Agenda y actividades» sobre el Buzón, se llegue por donde se llegue */
    function encabezar() {
      if (!logistica || !autorizada()) return;
      const contenedor = $('#pantalla-solicitudes');
      if (marco) ocultar();
      document.body.classList.add('ag2-bandeja-activa');
      if (contenedor && !$('.ag2-tab-bandeja', contenedor)) {
        const encabezado = nodo('section', 'ag2-tab-bandeja');
        const encabezadoTabs = nodo('div', 'ag2-tabs');
        const ver = boton('Buzón', () => {}, 'ag2-boton');
        ver.setAttribute('aria-current', 'page');
        encabezadoTabs.append(boton('Calendario', () => abrir()), boton('Actividades', () => abrir('#cal') && frame.addEventListener('load', () => frame?.contentWindow.EcovsaAgendaVista?.actividades(), { once: true })), ver);
        encabezado.append(nodo('h1', '', 'Agenda y actividades'), encabezadoTabs);
        contenedor.prepend(encabezado);
      }
      marcarMenu();
    }

    document.addEventListener('click', e => {
      const nav = e.target.closest?.(selectorMenu);
      const enlace = e.target.closest?.('[data-ag2-agenda]');
      if (enlace && nav && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && abrir()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      } else if (nav && e.target.closest('a,button') && (marco || document.body.classList.contains('ag2-bandeja-activa'))) ocultar();
    }, true);
    window.addEventListener('message', e => {
      if (e.origin !== origen || e.source !== frame?.contentWindow || !autorizada()) return;
      if (e.data?.tipo === 'ecovsa-agenda-bandeja') mostrarBandeja();
      if (e.data?.tipo === 'ecovsa-agenda-mercadeo' && mercadeo) location.assign('MerAgenda.html?vista=actividades');
    });
    window.addEventListener('storage', e => { if (e.key === 'ecovsa_pin') { accesible = false; ocultar(); }});

    function montar() {
      if (!autorizada()) {
        if (marco) ocultar();
        return;
      }
      if (accesible) { instalarMenu(); return; }
      if (validando) return;
      validando = true;
      aurora.permisos().then(ok => {
        accesible = !!ok && autorizada() && aurora.permitidos.includes('agenda');
        if (!accesible) return;
        instalarMenu();
        if (parametros.get('agenda') === '1' || (agendaMercadeo && parametros.get('vista') !== 'actividades')) abrir();
      }).finally(() => { validando = false; });
    }

    window.EcovsaAgendaPantallas = { abrir, mostrarBandeja, encabezar };
    let pendiente = false;
    function iniciar() {
      montar();
      new MutationObserver(() => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => { pendiente = false; montar(); });
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      setInterval(montar, 5000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
    else iniciar();
  }

  function instalarAgenda() {
    const A = window.AG119;
    if (!A) return;
    document.body.classList.add('ag2-pantalla-nueva');
    const integrada = window.parent !== window ? parametros.get('integrada') : '';
    if (integrada) {
      document.body.classList.add('ag2-integrada');
      document.documentElement.classList.toggle('lg-agenda', integrada === 'logistica');
      try {
        const interfaz = parent.document.documentElement;
        const tema = () => { document.documentElement.dataset.pgPiel = interfaz.dataset.pgPiel || 'clara'; };
        const observador = new MutationObserver(tema);
        observador.observe(interfaz,{attributes:true,attributeFilter:['data-pg-piel']});
        window.addEventListener('pagehide',()=>observador.disconnect(),{once:true});
        tema();
      } catch {}
    }
    const mesFmt = new Intl.DateTimeFormat('es-PA', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const diaFmt = new Intl.DateTimeFormat('es-PA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    const semanaFmt = new Intl.DateTimeFormat('es-PA', { weekday: 'short', timeZone: 'UTC' });
    const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const tiposMetricas = [['vencidas','Vencidas'],['sin-hora','Sin hora esta semana'],['sin-fecha','Sin fecha']];
    const estados = { nueva:'Sin recibir', recibida:'Recibida', en_curso:'En curso', hecha:'Completada', devuelta:'Devuelta', cerrada:'Cerrada' };
    const estado = { fecha:'', vista:'mes', area:'', persona:'', metrica:'' };
    const fecha = d => new Date(d + 'T12:00:00Z');
    const textoDia = d => diaFmt.format(fecha(d));
    const pintarSi = () => { if (window.MK?.base && MK.seccion === 'cal') pintar(); };
    let audio, sonidoActivo = true;
    try { sonidoActivo = localStorage.getItem('eco_agenda_sonido') !== '0'; } catch {}

    function sonido(tipo) {
      if (!sonidoActivo || document.hidden) return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        audio ||= new Audio();
        const [frecuencia,llegada] = tipo === 'cerrar' ? [523,392] : tipo === 'mensaje' ? [523,660] : [392,523];
        const tocar = () => {
          const nota = audio.createOscillator();
          const volumen = audio.createGain();
          const inicio = audio.currentTime;
          nota.frequency.setValueAtTime(frecuencia,inicio);
          nota.frequency.exponentialRampToValueAtTime(llegada,inicio+.08);
          volumen.gain.setValueAtTime(.001,inicio);
          volumen.gain.linearRampToValueAtTime(.038,inicio+.02);
          volumen.gain.exponentialRampToValueAtTime(.001,inicio+.14);
          nota.connect(volumen);
          volumen.connect(audio.destination);
          nota.start();
          nota.stop(inicio+.15);
          nota.onended = () => { nota.disconnect(); volumen.disconnect(); };
        };
        if (audio.state === 'running') tocar();
        else if (navigator.userActivation?.isActive) audio.resume().then(tocar).catch(()=>{});
      } catch {}
    }

    function elegir(dia, vista = estado.vista) {
      estado.fecha = dia;
      estado.vista = vista;
      estado.metrica = '';
      pintar();
    }

    function abrirActividad(a) { sonido('abrir'); A.abrir(a.id); }
    function crear(dia = '') { sonido('abrir'); A.nuevo(dia ? { f: dia } : {}); }

    function seleccion(label, valor, items, elegirValor) {
      const l = nodo('label', 'ag2-select');
      const s = nodo('select');
      s.setAttribute('aria-label',label);
      for (const [id, nombre] of items) s.append(new Option(nombre, id));
      s.value = valor;
      s.addEventListener('change', () => { elegirValor(s.value); pintar(); });
      l.append(nodo('span', '', label), s);
      return l;
    }

    function controles() {
      const grupo = nodo('div', 'ag2-controles');
      const vista = nodo('div', 'ag2-selector');
      for (const [id, etiqueta] of [['mes','Mes'],['dia','Día']]) {
        const b = boton(etiqueta, () => elegir(estado.fecha, id));
        b.setAttribute('aria-pressed', String(estado.vista === id));
        vista.append(b);
      }
      const mover = n => {
        if (estado.vista === 'dia') return elegir(A.suma(estado.fecha,n));
        const mes = fecha(estado.fecha.slice(0,7) + '-01');
        mes.setUTCMonth(mes.getUTCMonth() + n);
        elegir(mes.toISOString().slice(0,10));
      };
      const anterior = boton('‹', () => mover(-1));
      const siguiente = boton('›', () => mover(1));
      anterior.setAttribute('aria-label', estado.vista === 'mes' ? 'Mes anterior' : 'Día anterior');
      siguiente.setAttribute('aria-label', estado.vista === 'mes' ? 'Mes siguiente' : 'Día siguiente');
      grupo.append(vista, anterior, boton('Hoy', () => elegir(MK.hoy,'dia')), siguiente);
      return grupo;
    }

    function tarjeta(a, completa = false) {
      const b = boton('', () => abrirActividad(a), 'ag2-actividad');
      if (a.prio === 'urgente') b.dataset.urgente = '';
      b.append(nodo('span', 'ag2-hora', a.h || (completa ? 'Sin hora' : '')), nodo('strong', '', a.t));
      if (completa) {
        const contexto = a.reunion ? ['Reunión',a.reunion.modalidad === 'virtual' ? 'Virtual' : 'Presencial'] : [a.para ? A.PE(a.para).n : 'Disponible al equipo',estados[a.e] || ''];
        b.append(nodo('small', 'ag2-estado', contexto.filter(Boolean).join(' · ')));
      }
      if (a.prio === 'urgente' && completa) b.append(nodo('span', 'ag2-urgente', 'Urgente'));
      b.title = a.t;
      return b;
    }

    function mensual(items) {
      const grilla = nodo('div', 'ag2-mes');
      for (const d of diasSemana) grilla.append(nodo('div', 'ag2-diasemana', d));
      const mes = estado.fecha.slice(0,7);
      const principio = A.lunes(mes + '-01');
      for (let i = 0; i < 42; i++) {
        const dia = A.suma(principio, i);
        if (i >= 28 && i % 7 === 0 && !dia.startsWith(mes)) break;
        const celda = nodo('section', 'ag2-celda');
        if (!dia.startsWith(mes)) celda.dataset.fuera = '';
        if (dia === MK.hoy) celda.dataset.hoy = '';
        const numero = boton(String(Number(dia.slice(8))), () => elegir(dia,'dia'), 'ag2-numero');
        numero.setAttribute('aria-label', 'Ver ' + textoDia(dia));
        if (dia === MK.hoy) numero.setAttribute('aria-current', 'date');
        const delDia = items.filter(a => a.f === dia);
        celda.append(numero, ...delDia.slice(0,3).map(a => tarjeta(a)));
        if (delDia.length > 3) celda.append(boton('+' + (delDia.length-3) + ' más', () => elegir(dia,'dia'), 'ag2-mas'));
        if (!MK.soloVer) {
          const espacio = boton('+', () => crear(dia), 'ag2-espacio');
          espacio.setAttribute('aria-label', 'Crear actividad el ' + textoDia(dia));
          celda.append(espacio);
        }
        grilla.append(celda);
      }
      return grilla;
    }

    function lista(items, vacio) {
      const bloque = nodo('div', 'ag2-lista');
      bloque.append(...items.map(a => tarjeta(a,true)));
      if (!items.length) bloque.append(nodo('p','ag2-vacio',vacio));
      return bloque;
    }

    function diaria(items) {
      const foco = nodo('div', 'ag2-dia');
      const semana = nodo('nav', 'ag2-semana');
      semana.setAttribute('aria-label','Semana');
      const primero = A.lunes(estado.fecha);
      for (let i = 0; i < 7; i++) {
        const d = A.suma(primero,i);
        const b = boton('', () => elegir(d,'dia'), 'ag2-boton');
        b.append(nodo('small','',semanaFmt.format(fecha(d))), nodo('strong','',String(Number(d.slice(8)))));
        b.setAttribute('aria-pressed',String(d === estado.fecha));
        if (d === MK.hoy) b.setAttribute('aria-current','date');
        semana.append(b);
      }
      foco.append(semana, lista(items.filter(a => a.f === estado.fecha),'No hay actividades para este día.'));
      if (!MK.soloVer) foco.append(boton('Nueva actividad en este día', () => crear(estado.fecha),'ag2-boton ag2-nueva-dia'));
      return foco;
    }

    function pintar() {
      const main = $('#main');
      if (!main || !MK.base) return;
      const foco = document.activeElement?.getAttribute('aria-label');
      estado.fecha ||= MK.hoy;
      const personas = A.B().personas || {};
      const areas = A.B().areas || {};
      const gerencia = A.esGerencia() || A.B().usuario?.rol === 'gerente';
      const participantes = a => [a.de, a.para, ...(a.reunion?.invitados || []).map(i => i.id)].filter(Boolean);
      const visibles = A.ordenar(A.act().filter(a => gerencia || participantes(a).includes(A.YO()) || (a.publica && !a.para)));
      const items = visibles.filter(a => {
        const ids = participantes(a);
        return (!estado.area || ids.some(id => personas[id]?.a === estado.area)) && (!estado.persona || ids.includes(estado.persona));
      });
      const lunes = A.lunes(MK.hoy);
      const fin = A.suma(lunes,6);
      const pendientes = items.filter(a => !a.reunion && A.abierta(a));
      const metricas = {
        vencidas: pendientes.filter(a => a.f && a.f < MK.hoy),
        'sin-hora': pendientes.filter(a => a.f >= lunes && a.f <= fin && !a.h),
        'sin-fecha': pendientes.filter(a => !a.f)
      };
      const cont = nodo('section','ag2-pagina');
      const titulo = nodo('div','ag2-titulo');
      titulo.append(nodo('h1','','Agenda y actividades'));
      const acciones = nodo('div','ag2-controles');
      const controlSonido = boton('',()=>{
        sonidoActivo = !sonidoActivo;
        try { localStorage.setItem('eco_agenda_sonido',sonidoActivo?'1':'0'); } catch {}
        actualizarSonido();
        if(sonidoActivo)sonido('abrir');
      },'ag2-boton ag2-sonido');
      controlSonido.innerHTML = altavoz;
      controlSonido.setAttribute('aria-label','Sonido de la agenda');
      function actualizarSonido() {
        controlSonido.setAttribute('aria-pressed',String(sonidoActivo));
        controlSonido.title = sonidoActivo ? 'Silenciar sonidos' : 'Activar sonidos';
      }
      actualizarSonido();
      acciones.append(controlSonido);
      if (!MK.soloVer) acciones.append(boton('Nueva actividad', () => crear(estado.vista === 'dia' ? estado.fecha : ''), 'ag2-boton ag2-primario'));
      titulo.append(acciones);
      const tabs = nodo('nav','ag2-tabs');
      tabs.setAttribute('aria-label','Agenda y actividades');
      const cal = boton('Calendario', () => { estado.metrica = ''; if (estado.vista === 'lista') estado.vista = 'mes'; pintar(); });
      const act = boton('Actividades', () => {
        if (integrada === 'mercadeo') return parent.postMessage({ tipo:'ecovsa-agenda-mercadeo' },origen);
        estado.vista = 'lista'; estado.metrica = ''; pintar();
      });
      (estado.vista === 'lista' ? act : cal).setAttribute('aria-current','page');
      tabs.append(cal,act);
      if (integrada === 'logistica') tabs.append(boton('Buzón', () => parent.postMessage({ tipo:'ecovsa-agenda-bandeja' },origen)));
      const arriba = nodo('div','ag2-arriba');
      const indicadores = nodo('div','ag2-kpis');
      for (const [id,label] of tiposMetricas) {
        const b = boton('', () => { estado.metrica = estado.metrica === id ? '' : id; pintar(); });
        b.dataset.kpi = id;
        b.setAttribute('aria-pressed',String(estado.metrica === id));
        b.append(nodo('strong','',String(metricas[id].length)),nodo('span','',label));
        indicadores.append(b);
      }
      arriba.append(indicadores);
      if (gerencia) {
        const filtros = nodo('div','ag2-filtros');
        filtros.append(seleccion('Área',estado.area,[['','Todas las áreas'],...Object.entries(areas)],v => { estado.area = v; estado.persona = ''; }),
          seleccion('Persona',estado.persona,[['','Todo el equipo'],...Object.entries(personas).filter(([,p]) => !estado.area || p.a === estado.area).map(([id,p]) => [id,p.n])],v => { estado.persona = v; }));
        arriba.append(filtros);
      }
      const panel = nodo('section','ag2-calendario');
      const cab = nodo('div','ag2-cal-cab');
      const nombre = estado.metrica ? tiposMetricas.find(([id]) => id === estado.metrica)[1]
        : estado.vista === 'lista' ? 'Actividades' : estado.vista === 'dia' ? textoDia(estado.fecha) : mesFmt.format(fecha(estado.fecha));
      cab.append(nodo('h2','',nombre[0].toLocaleUpperCase('es-PA')+nombre.slice(1)));
      if (estado.metrica) cab.append(boton('Volver al calendario', () => { estado.metrica = ''; pintar(); }));
      else if (estado.vista !== 'lista') cab.append(controles());
      panel.append(cab);
      if (estado.metrica) panel.append(lista(metricas[estado.metrica],'No hay actividades en este grupo.'));
      else if (estado.vista === 'lista') panel.append(lista(items,'No hay actividades para mostrar.'));
      else if (estado.vista === 'dia') panel.append(diaria(items));
      else panel.append(mensual(items));
      cont.append(titulo,tabs,arriba,panel);
      main.replaceChildren(cont);
      if (foco && document.activeElement === document.body) $(`[aria-label="${CSS.escape(foco)}"]`,main)?.focus({ preventScroll:true });
    }

    window.EcovsaAgendaVista = { pintar, sonido, actividades:() => { estado.vista = 'lista'; pintarSi(); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',pintarSi,{once:true});
    else pintarSi();
  }
})();
