/* ECOVSA · La Agenda del equipo dentro de cada módulo (3.191): su lugar en el menú, su número y el paso al Buzón.
   La pantalla en sí es agenda-equipo.js, la misma en todos. */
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
  const parametros = new URLSearchParams(location.search);
  if (window.EcovsaAurora && window.top === window) instalarAnfitrion(window.EcovsaAurora);

  function instalarAnfitrion(aurora) {
    const areas = { inicio: 'direccion', alta: 'mercadeo', campo: 'logistica', planta: 'planta', cobros: 'cobros' };
    const modulo = areas[aurora.pagina];
    if (!modulo) return;
    const logistica = modulo === 'logistica';
    const mercadeo = modulo === 'mercadeo';
    const agendaMercadeo = mercadeo && /\/MerAgenda\.html$/i.test(location.pathname);
    const selectorMenu = logistica ? '#menu-sup' : '#mnav';
    let marco, accesible = false, validando = false;

    function autorizada() {
      try {
        return aurora.activo() && !!JSON.parse(localStorage.getItem('ecovsa_pin') || 'null') && !$('#ent.bq');
      } catch { return false; }
    }

    function iniciarMarco() {
      const principal = $(logistica ? '#cuerpo > main' : '#main');
      if (!principal || !window.EcovsaAgendaEquipo) return false;
      marco = nodo('section', 'ag2-anfitrion');
      marco.setAttribute('aria-label', 'Agenda del equipo');
      if (logistica) principal.prepend(marco);
      else principal.after(marco);
      return true;
    }

    /* «#cal», «#pedi», «#nuevo» o una actividad: «#me-ID», «#yo-ID», «#todos-ID» */
    function abrir(destino = '') {
      if (!accesible || !autorizada() || (destino && !/^#(?:cal|pedi|nuevo|(?:me|yo|todos)--?\d+)$/.test(destino))) return false;
      if (!marco?.isConnected && !iniciarMarco()) return false;
      document.body.classList.add('ag2-anfitrion-activo');
      document.body.classList.remove('ag2-bandeja-activa');
      marcarMenu();
      if (logistica) {
        window.cerrarMenuSup_?.();
        if (window.INI_TAB === 'solicitudes') window.INI_TAB = 'agenda-equipo';   // el Buzón ya no está a la vista: al refrescarse no debe tapar la Agenda
      }
      const A = window.EcovsaAgendaEquipo;
      if (!A.montada()) (document.scrollingElement || document.documentElement).scrollTop = 0;
      A.monta(marco, {
        buzon: logistica ? () => mostrarBandeja() : null,
        contarBuzon: () => window.EcovsaBuzonUno?.listo() ? window.EcovsaBuzonUno.contar() : 0,
        enlace: mercadeo ? ['Diario de Mercadeo', 'MerAgenda.html?vista=actividades'] : null,
        alContar: contar
      });
      A.abrir(destino || '#cal');
      return true;
    }

    function ocultar() {
      document.body.classList.remove('ag2-anfitrion-activo', 'ag2-bandeja-activa');
      if (marco) window.EcovsaAgendaEquipo?.quita();
      marco?.remove();
      marco = null;
      marcarMenu();
    }

    /* cuántas cosas te esperan en la agenda. En Logística el número del menú lo pone el Buzón, que ya las suma */
    function contar(n) {
      if (logistica) return;
      const item = $('[data-ag2-agenda]', $(selectorMenu) || document);
      if (!item) return;
      if (typeof n !== 'number') { const b = window.EcovsaAgendaBarra?.base?.(); if (!b || !window.EcovsaAgendaEquipo) return; n = window.EcovsaAgendaEquipo.pendientes(b).length; }
      item.querySelectorAll('.n:not([data-ag2-n])').forEach(e => e.remove());
      let e = $('[data-ag2-n]', item);
      if (!n) { e?.remove(); return; }
      if (!e) { e = nodo('span', 'n'); e.dataset.ag2N = ''; item.append(e); }
      if (e.textContent !== String(n)) { e.textContent = n; e.title = n === 1 ? '1 cosa te espera' : n + ' cosas te esperan'; }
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
          item.title = 'Agenda del equipo';
          item.innerHTML = icono + '<span>Agenda del equipo</span>';
          const primera = [...nav.children].find(el => el.matches('a'));
          if (primera) primera.after(item);
          else nav.insertBefore(item,$('.pg-riel-pie',nav));
        } else if (logistica) {
          const etiqueta = [...item.childNodes].find(n => n.nodeType === Node.TEXT_NODE && /Bandeja/i.test(n.textContent));
          if (etiqueta) etiqueta.textContent = ' Agenda del equipo ';
          else if (/Bandeja/i.test(item.textContent)) {
            const texto = [...item.querySelectorAll('span')].find(n => n.textContent.trim() === 'Bandeja');
            if (texto) texto.textContent = 'Agenda del equipo';
          }
          item.title = 'Agenda del equipo';
        }
        if (mercadeo) { const t = [...item.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim()); if (t) t.textContent = 'Agenda del equipo'; }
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
      contar();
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
    /* el título y las pestañas de «Agenda del equipo» sobre el Buzón, se llegue por donde se llegue */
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
        encabezadoTabs.append(boton('Calendario', () => abrir()), boton('Lo que pedí', () => abrir('#pedi')), ver);
        encabezado.append(nodo('h1', '', 'Agenda del equipo'), encabezadoTabs);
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

    /* 3.218: ir a cualquier página del módulo cierra la Agenda, se llegue por el menú, el buscador o el botón Atrás.
       En Dirección y Finanzas el menú atiende el toque antes que esta pantalla y la Agenda se quedaba encima. */
    if (!logistica && window.MK && typeof MK.ir === 'function') {
      const irDelModulo = MK.ir;
      MK.ir = function () { if (marco) ocultar(); return irDelModulo.apply(this, arguments); };
    }

    window.EcovsaAgendaPantallas = { vestir: () => { if (accesible) instalarMenu(); }, abrir, mostrarBandeja, encabezar, cerrar: () => { if (marco) ocultar(); } };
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
})();
