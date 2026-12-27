/* ECOVSA · Mensajes directos y de grupo dentro del Buzón (3.149). Lo usa agenda-barra3119b.js.
   Los ve solo quien participa: el servidor (api_mensajes) entrega a cada persona únicamente sus conversaciones. */
(() => {
  'use strict';
  const vacio = () => ({ chats: [], gente: {}, marca: 0, pin: '', sel: '', filtro: 'todos', q: '', vista: 'chat', elegidos: new Set(), listo: false, sinAcceso: false, borradores: {}, pintados: {}, adjunto: null, anunciados: null, pend: [], fallido: null, fotos: {}, pidiendo: new Set(), fallas: 0, corriendo: false, intento: '' });
  const S = vacio();
  Object.defineProperty(S, 'base', { get: () => host?.base() || null });
  let raiz, host, reloj, turno = 0, uso = Date.now(), ultima = 0, avisoReloj, cola = Promise.resolve();
  const I = {
    buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', mas: '<path d="M12 5v14M5 12h14"/>', clip: '<path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.700 4.700L9.300 17a1.700 1.700 0 0 1-2.400-2.400L14.500 7"/>',
    enviar: '<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/>', atras: '<path d="M15 5l-7 7 7 7"/>', grupo: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c1-3.500 3.500-5.500 6.500-5.500s5.500 2 6.500 5.500"/><circle cx="17" cy="7" r="2.800"/><path d="M16 12.800c2.700.2 4.600 2 5.500 5"/>',
    act: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="m8.500 12 2 2 4.500-4.500"/>', doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>', mudo: '<path d="M6 16V11a6 6 0 0 1 9-5.200M18 11v5l1.500 2H8M4 4l16 16M10 21h4"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const ic = (k, t = 18) => `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:${t}px;height:${t}px" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yo = () => S.base?.usuario.id;
  const P = id => S.gente[id] || S.base?.personas[id] || { n: 'Integrante', a: 'dir' };
  const corto = id => P(id).n.split(' ')[0];
  const area = id => S.base?.areas[P(id).a] || '';
  const ini = n => n.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const cara = (id, t = 36) => `<span class="bm-cara bm-${h(P(id).a)}" style="--t:${t}px" aria-hidden="true">${h(ini(P(id).n))}</span>`;
  const sesion = () => { try { return JSON.parse(localStorage.getItem('ecovsa_pin') || 'null') || ''; } catch { return ''; } };
  const nuevoIntento = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const ahora = () => new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 16).replace('T', ' ');   // hora de Panamá
  /* Una respuesta que llega después de cambiar de usuario no se usa. */
  async function llamar(fn, d) {
    const t = turno, pin = sesion(), r = await window.PUENTE.llamar(fn, pin, d);
    if (t !== turno || pin !== sesion()) throw Error('Cambió la sesión.');
    if (!r?.ok) throw Object.assign(Error(r?.error || 'No se pudo completar.'), { sinAcceso: !!r?.sinAcceso });
    return r;
  }
  /* Cada llamada manda la última marca y recibe solo las conversaciones que cambiaron. */
  async function msj(d) { const r = await llamar('api_mensajes', { ...d, marca: S.marca }); if (r.ids) r.cambio = aplicar(r); return r; }
  function aplicar(r) {
    let cambio = false;
    if (r.gente) S.gente = Object.fromEntries(r.gente.map(p => [p.id, p]));
    for (const c of r.chats) {
      const i = S.chats.findIndex(x => x.id === c.id), v = S.chats[i];
      if (v && v.v > c.v) continue;   // una respuesta atrasada no pisa lo más nuevo
      if (v) {
        const desde = c.msgs[0]?.id;
        if (c.mas && v.msgs.some(m => m.id >= desde)) { c.msgs = v.msgs.filter(m => m.id < desde).concat(c.msgs); c.mas = v.mas; }   // conserva los anteriores ya pedidos
        c.corte = v.corte;
        S.chats[i] = c;
      } else S.chats.push(c);
      cambio = true;
    }
    const quedan = S.chats.filter(c => r.ids.includes(c.id) || c.v > r.marca);
    if (quedan.length !== S.chats.length) { S.chats = quedan; cambio = true; if (/^[dg]-/.test(S.sel) && !quedan.some(c => c.id === S.sel)) { S.sel = ''; S.vista = 'chat'; } }
    S.marca = Math.max(S.marca, r.marca);
    return cambio;
  }
  /* El Buzón es una ventana modal: el aviso va dentro para que se vea. */
  function avisar(t) {
    if (!raiz?.isConnected) return host.avisar ? host.avisar(t) : window.EcovsaAurora?.avisar?.(t);
    let z = raiz.querySelector('.bm-aviso'); if (!z) { z = document.createElement('div'); z.className = 'bm-aviso'; z.setAttribute('role', 'status'); raiz.append(z); }
    z.textContent = t; z.hidden = false; clearTimeout(avisoReloj); avisoReloj = setTimeout(() => { z.hidden = true; }, 6000);
  }
  const hora = s => { if (!s || s.length < 16) return ''; const [H, M] = s.slice(11, 16).split(':').map(Number); return `${H % 12 || 12}:${String(M).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`; };
  const diaTxt = f => { const n = Math.round((Date.parse(S.base.hoy) - Date.parse(f)) / 864e5); return n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(f)); };
  const cuando = s => { if (!s) return ''; const f = s.slice(0, 10); return f === S.base.hoy ? hora(s) : diaTxt(f); };

  /* ── movimiento: la pastilla se desliza, las vistas entran de lado, la lista se reacomoda ── */
  const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches, SUA = 'cubic-bezier(.22,1,.36,1)', antes = {};
  function pastilla(barra, cual, clave) {
    requestAnimationFrame(() => {
      const p = barra.querySelector('.bz-pil'), b = barra.querySelector(cual); if (!p || !b || !b.offsetWidth) return;
      const v = { x: b.offsetLeft, w: b.offsetWidth }, a = antes[clave] || v; antes[clave] = v;
      p.style.width = v.w + 'px'; p.style.transform = `translateX(${v.x}px)`;
      if (!quieto() && (a.x !== v.x || a.w !== v.w)) p.animate([{ transform: `translateX(${a.x}px)`, width: a.w + 'px' }, { transform: `translateX(${v.x}px)`, width: v.w + 'px' }], { duration: 420, easing: SUA });
    });
  }
  /* la marca verde del menú, que aquí viaja de la fila anterior a la elegida */
  function marca(fila, desde) {
    if (!fila || desde === undefined || quieto()) return;
    const d = desde - fila.getBoundingClientRect().top; if (Math.abs(d) < 2 || Math.abs(d) > innerHeight) return;
    fila.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 440, easing: SUA, pseudoElement: '::before' });
  }
  function entra(el, lado, px = 70) { if (el && !quieto()) el.animate([{ transform: `translateX(${lado * px}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: SUA }); }

  /* Una sola lista: directos, grupos y las conversaciones que ya existen en las actividades */
  function lista() {
    const de = S.chats.map(c => {
      const otro = c.miembros.find(m => m !== yo()), u = c.msgs.at(-1);
      return { id: c.id, tipo: c.tipo, c, otro, nombre: c.tipo === 'grupo' ? c.nombre : P(otro).n, sub: c.tipo === 'grupo' ? c.miembros.length + ' personas' : area(otro),
        ultimo: u ? (u.de === yo() ? 'Tú: ' : c.tipo === 'grupo' && u.de !== '_sys' ? corto(u.de) + ': ' : '') + (u.t || u.adj?.n || '') : 'Sin mensajes todavía', h: u?.h || c.nuevo || '', sin: c.sin, mudo: c.mudo };
    });
    const ac = (S.base?.actividades || []).filter(a => a.para && !a.reunion && (a.de === yo() || a.para === yo()) && a.cm.some(m => m[0] !== '_sys')).map(a => {
      const u = a.cm.at(-1), otro = a.de === yo() ? a.para : a.de;
      return { id: 'a-' + a.id, tipo: 'actividad', a, otro, nombre: a.t, sub: 'Actividad con ' + P(otro).n, ultimo: (u[0] === yo() ? 'Tú: ' : u[0] === '_sys' ? '' : corto(u[0]) + ': ') + u[1], h: u[2] || '', sin: 0 };
    });
    return de.concat(ac).sort((x, y) => y.h.localeCompare(x.h));
  }
  const actual = () => lista().find(x => x.id === S.sel);
  const sinLeer = () => S.chats.filter(c => !c.mudo).reduce((n, c) => n + c.sin, 0);

  function filaHtml(x) {
    const av = x.tipo === 'grupo' ? `<span class="bm-cara bm-grupo" aria-hidden="true">${ic('grupo', 19)}</span>` : x.tipo === 'actividad' ? `<span class="bm-cara bm-act" aria-hidden="true">${ic('act', 19)}</span>` : cara(x.otro);
    return `<button type="button" class="bm-fila${x.sin ? ' bm-nueva' : ''}" data-ir="${h(x.id)}" aria-pressed="${x.id === S.sel}">${av}<span class="bm-tx"><span class="bm-l1"><strong>${h(x.nombre)}</strong><time>${x.h ? h(cuando(x.h)) : ''}</time></span><small>${h(x.sub)}</small><span class="bm-l2"><span>${h(x.ultimo)}</span>${x.mudo ? ic('mudo', 14) : ''}${x.sin ? `<b aria-label="${x.sin} sin leer">${x.sin}</b>` : ''}</span></span></button>`;
  }
  function pintarLista() {
    const q = S.q.toLowerCase(), l = lista().filter(x => (S.filtro === 'todos' || x.tipo === S.filtro) && (!q || (x.nombre + ' ' + x.sub + ' ' + x.ultimo + ' ' + (x.c?.msgs || []).map(m => m.t).join(' ')).toLowerCase().includes(q)));
    const z = raiz.querySelector('.bm-lista'), top = z.scrollTop, deFila = z.querySelector('.bm-fila[aria-pressed=true]')?.getBoundingClientRect().top, era = new Map([...z.querySelectorAll('.bm-fila')].map(b => [b.dataset.ir, b.getBoundingClientRect().top]));
    z.innerHTML = l.map(filaHtml).join('') || `<p class="buzon-vacio">${q ? 'Nada coincide con la búsqueda.' : 'No hay conversaciones aquí.'}</p>`;
    z.scrollTop = top; marca(z.querySelector('.bm-fila[aria-pressed=true]'), deFila);
    if (era.size && !quieto()) z.querySelectorAll('.bm-fila').forEach(b => {
      const a = era.get(b.dataset.ir), d = a === undefined ? 0 : a - b.getBoundingClientRect().top;
      if (a === undefined) b.animate([{ transform: 'translateX(-22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: SUA });
      else if (Math.abs(d) > 1) b.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 460, easing: SUA });
    });
    raiz.querySelectorAll('[data-filtro]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filtro === S.filtro));
    pastilla(raiz.querySelector('.bm-filtros'), '[aria-pressed="true"]', 'filtro');
  }
  function adjunto(a) {
    const url = a.url || S.fotos[a.id], dato = a.id ? ` data-adjunto="${h(a.id)}"` : ' disabled';
    if (a.img && url) return `<button type="button" class="bm-abre"${dato} aria-label="Abrir ${h(a.n)}"><img class="bm-foto" src="${h(url)}" alt="${h(a.n)}"></button>`;
    return `<button type="button" class="bm-abre bm-doc"${dato} aria-label="Abrir ${h(a.n)}"${a.img ? ` data-foto="${h(a.id)}"` : ''}>${ic('doc', 20)}<span><b>${h(a.n)}</b><small>${h(a.k)} KB</small></span></button>`;
  }
  /* Las fotos se piden al mostrarlas: el enlace es privado y dura pocos minutos. */
  async function pedirFotos(id) {
    for (const b of raiz.querySelectorAll('[data-foto]')) {
      const f = b.dataset.foto; if (S.fotos[f] || S.pidiendo.has(f)) continue; S.pidiendo.add(f);
      try {
        const r = await llamar('api_mensajes', { accion: 'adjuntoVer', id, adjunto: f }), q = await fetch(r.url); if (!q.ok) continue;
        S.fotos[f] = URL.createObjectURL(await q.blob()); if (S.sel === id && S.vista === 'chat') pintarHilo();
      } catch { /* queda el nombre del archivo, que también lo abre */ }
    }
  }
  async function verAdjunto(f, id = S.sel) {
    const w = window.open('', '_blank'); if (w) w.opener = null;
    try { const r = await llamar('api_mensajes', { accion: 'adjuntoVer', id, adjunto: f }); if (w) w.location.href = r.url; else avisar('Permite las ventanas nuevas para abrir el archivo.'); }
    catch (e) { w?.close(); avisar(e.message); }
  }
  function burbujas(x) {
    const L = x.a ? (x.a.d ? [{ de: x.a.de, t: x.a.d, h: x.a.cm[0]?.[2] || '' }] : []).concat(x.a.cm.map(m => ({ de: m[0], t: m[1], h: m[2] }))) : x.c.msgs.concat(S.pend.filter(m => m.chat === x.id).map(m => ({ de: yo(), t: m.texto, h: m.h, adj: m.adj, espera: true })));
    let dia = '', ant = '', cortado = !x.c?.corte;
    return (x.c?.mas ? '<div class="bm-dia"><button type="button" class="bm-bt" data-mas>Ver mensajes anteriores</button></div>' : '') + L.map(m => {
      let s = ''; const f = m.h.slice(0, 10);
      if (f && f !== dia) { s += `<div class="bm-dia"><span>${h(diaTxt(f))}</span></div>`; dia = f; ant = ''; }
      if (!cortado && m.id > x.c.corte && m.de !== yo() && m.de !== '_sys') { cortado = true; s += '<div class="bm-dia bm-corte"><span>Mensajes nuevos</span></div>'; ant = ''; }
      if (m.de === '_sys') { ant = ''; return s + `<div class="bm-sys">${h(m.t)} · ${h(hora(m.h))}</div>`; }
      const mio = m.de === yo(), sigue = ant === m.de; ant = m.de;
      const adj = m.adj ? adjunto(m.adj) : '';
      return s + `<div class="bm-m${mio ? ' bm-yo' : ''}${sigue ? ' bm-sigue' : ''}${m.espera ? ' bm-espera' : ''}" data-n="${h(mio ? 'Tú' : P(m.de).n)}">${mio ? '' : sigue ? '<span class="bm-hueco"></span>' : cara(m.de, 28)}<div class="bm-b">${!mio && !sigue && x.tipo !== 'directo' ? `<b class="bm-quien">${h(P(m.de).n)}</b>` : ''}${adj}${m.t ? `<p>${h(m.t)}</p>` : ''}<time>${m.espera ? 'Enviando…' : h(hora(m.h))}</time></div></div>`;
    }).join('');
  }
  function visto(x) {
    if (!x.c || S.pend.some(m => m.chat === x.id) || x.c.msgs.at(-1)?.de !== yo()) return '';
    const n = x.c.msgs.at(-1).id, v = x.c.miembros.filter(m => m !== yo() && (x.c.visto?.[m] || 0) >= n);
    return !v.length ? 'Enviado' : x.tipo === 'directo' ? 'Visto' : v.length === x.c.miembros.length - 1 ? 'Visto por todos' : 'Visto por ' + v.map(corto).join(', ');
  }
  function pintarHilo(abajo) {
    const x = actual(), z = raiz.querySelector('.bm-hilo'); if (!z || !x) return;
    const antes_ = z.scrollTop, pegado = abajo || z.scrollHeight - z.scrollTop - z.clientHeight < 90;
    const hilo = burbujas(x);
    z.innerHTML = hilo + `<div class="bm-visto">${h(visto(x))}</div>`;
    if (!hilo) z.innerHTML = `<div class="bm-inicio">${x.tipo === 'grupo' ? `<span class="bm-cara bm-grupo" style="--t:52px">${ic('grupo', 26)}</span>` : cara(x.otro, 52)}<b>${h(x.nombre)}</b><p>Escribe el primer mensaje.</p></div>`;
    if (pegado) z.scrollTop = z.scrollHeight; else z.scrollTop = antes_;
    pedirFotos(x.id);
    /* solo se mueve lo que acaba de llegar */
    const m = [...z.querySelectorAll('.bm-m')], n = S.pintados[x.id]; S.pintados[x.id] = m.length;
    if (n !== undefined && !quieto()) m.slice(n).forEach((e, i) => { const yo_ = e.classList.contains('bm-yo'); e.lastElementChild.animate([{ transform: `translate(${yo_ ? 26 : -26}px,14px) scale(.9)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, delay: i * 60, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'backwards' }); });
  }
  function pintarChat() {
    const d = raiz.querySelector('.bm-derecha'), x = actual();
    raiz.classList.toggle('bm-abierto', !!x || S.vista !== 'chat');
    if (S.vista === 'nuevo') return pintarNuevo(d);
    if (!x) { d.innerHTML = `<div class="bm-inicio"><b>Elige una conversación</b><p>O escribe a alguien del equipo.</p><button type="button" class="buzon-principal" data-nuevo>${ic('mas')}Nuevo mensaje</button></div>`; return; }
    if (S.vista === 'grupo' && x.tipo === 'grupo') return pintarGrupo(d, x);
    const av = x.tipo === 'grupo' ? `<span class="bm-cara bm-grupo">${ic('grupo', 19)}</span>` : x.tipo === 'actividad' ? `<span class="bm-cara bm-act">${ic('act', 19)}</span>` : cara(x.otro);
    const sub = x.tipo === 'grupo' ? x.c.miembros.map(m => m === yo() ? 'Tú' : corto(m)).join(', ') : x.sub;
    d.innerHTML = `<div class="bm-cab"><button type="button" class="bm-ico bm-volver" data-volver aria-label="Volver a la lista">${ic('atras')}</button>${av}<div class="bm-nom"><strong>${h(x.nombre)}</strong><small>${h(sub)}</small></div>` +
      (x.tipo === 'actividad' ? `<button type="button" class="bm-bt" data-actividad="${x.a.id}">Ver actividad</button>` : `<button type="button" class="bm-ico" data-mudo aria-pressed="${!!x.mudo}" aria-label="${x.mudo ? 'Activar avisos' : 'Silenciar'}" title="${x.mudo ? 'Activar avisos' : 'Silenciar'}">${ic('mudo')}</button>${x.tipo === 'grupo' ? '<button type="button" class="bm-bt" data-grupo>Integrantes</button>' : ''}`) +
      `</div><div class="bm-hilo" role="log" aria-label="Conversación con ${h(x.nombre)}" tabindex="0"></div><div class="bm-adj" hidden></div><form class="bm-escribe">` +
      (x.tipo === 'actividad' ? '' : `<label class="bm-ico" title="Adjuntar PDF o foto">${ic('clip')}<input type="file" id="bm-archivo" accept="application/pdf,image/jpeg,image/png" aria-label="Adjuntar PDF o foto"></label>`) +
      `<textarea id="bm-texto" rows="1" maxlength="2000" placeholder="Escribe un mensaje" aria-label="Mensaje para ${h(x.nombre)}">${h(S.borradores[x.id] || '')}</textarea><button type="submit" class="bm-enviar" aria-label="Enviar">${ic('enviar')}</button></form>` +
      (x.tipo === 'actividad' ? '' : `<div class="bm-pie"><button type="button" data-convertir>${ic('act', 16)}Convertir en actividad</button></div>`);
    pintarAdjunto(); pintarHilo(true);
  }
  function pintarAdjunto() {
    const z = raiz.querySelector('.bm-adj'); if (!z) return; z.hidden = !S.adjunto;
    z.innerHTML = S.adjunto ? `${ic('doc')}<span>${h(S.adjunto.n)}</span><button type="button" class="bm-ico" data-quitar aria-label="Quitar archivo">${ic('x', 15)}</button>` : '';
  }
  function gente(marcados, fuera = []) {
    const g = {};
    Object.values(S.gente).filter(p => p.activa && p.id !== yo() && !fuera.includes(p.id)).forEach(p => (g[p.a] ||= []).push(p));
    return Object.keys(g).map(a => `<fieldset class="bm-area"><legend>${h(S.base.areas[a])}</legend>${g[a].map(p => `<label class="bm-per">${cara(p.id, 32)}<span>${h(p.n)}</span><input type="checkbox" value="${h(p.id)}"${marcados.has(p.id) ? ' checked' : ''}></label>`).join('')}</fieldset>`).join('');
  }
  function pintarNuevo(d) {
    d.innerHTML = `<div class="bm-cab"><button type="button" class="bm-ico" data-volver aria-label="Cancelar">${ic('atras')}</button><div class="bm-nom"><strong>Nuevo mensaje</strong><small>Marca a una persona, o a varias para armar un grupo.</small></div></div><div class="bm-gente">${gente(S.elegidos)}</div><form class="bm-crear"><input id="bm-nombre" maxlength="60" placeholder="Nombre del grupo" aria-label="Nombre del grupo" hidden><button type="submit" class="buzon-principal" disabled>Escribir</button></form>`;
    ajustarNuevo();
  }
  function ajustarNuevo() {
    const n = S.elegidos.size, b = raiz.querySelector('.bm-crear button'), i = raiz.querySelector('#bm-nombre'); if (!b) return;
    i.hidden = n < 2; b.disabled = !n;
    b.textContent = n > 1 ? `Crear grupo con ${n} personas` : n ? 'Escribir a ' + corto([...S.elegidos][0]) : 'Elige a alguien';
  }
  function pintarGrupo(d, x) {
    const mio = x.c.crea === yo();
    d.innerHTML = `<div class="bm-cab"><button type="button" class="bm-ico" data-chat aria-label="Volver a la conversación">${ic('atras')}</button><div class="bm-nom"><strong>${h(x.nombre)}</strong><small>Grupo creado por ${x.c.crea === yo() ? 'ti' : h(P(x.c.crea).n)}</small></div></div><div class="bm-gente">` +
      (mio ? `<form class="bm-renombra"><input id="bm-renombre" maxlength="60" value="${h(x.nombre)}" aria-label="Nombre del grupo"><button type="submit" class="bm-bt">Guardar nombre</button></form>` : '') +
      `<fieldset class="bm-area"><legend>Integrantes</legend>${x.c.miembros.map(m => `<div class="bm-per">${cara(m, 32)}<span>${m === yo() ? 'Tú' : h(P(m).n)}<small>${h(area(m))}</small></span>${mio && m !== yo() ? `<button type="button" class="bm-bt" data-sacar="${h(m)}">Quitar</button>` : ''}</div>`).join('')}</fieldset>` +
      (mio && Object.values(S.gente).some(p => p.activa && !x.c.miembros.includes(p.id)) ? `<fieldset class="bm-area"><legend>Agregar</legend>${Object.values(S.gente).filter(p => p.activa && !x.c.miembros.includes(p.id)).map(p => `<div class="bm-per">${cara(p.id, 32)}<span>${h(p.n)}<small>${h(area(p.id))}</small></span><button type="button" class="bm-bt" data-meter="${h(p.id)}">Agregar</button></div>`).join('')}</fieldset>` : '') +
      `<button type="button" class="bm-bt bm-salir" data-salir>Salir del grupo</button></div>`;
  }

  async function leer(id) {
    const c = S.chats.find(x => x.id === id), hasta = c?.msgs.at(-1)?.id; if (!c?.sin || !hasta) return;
    c.sin = 0; host.contador();
    try { await msj({ accion: 'leer', id, hasta }); } catch { /* se marca en la próxima consulta */ }
  }
  /* en el celular, la conversación entra por la derecha; en la computadora se desliza corto */
  function entraChat(lado) { const cel = matchMedia('(max-width:700px)').matches; entra(raiz.querySelector(cel ? (raiz.classList.contains('bm-abierto') ? '.bm-derecha' : '.bm-izq') : '.bm-derecha > :is(.bm-hilo,.bm-gente,.bm-inicio)'), lado, cel ? innerWidth * .6 : 46); }
  async function abrir(id) {
    S.sel = id; S.vista = 'chat'; S.adjunto = null;
    const c = S.chats.find(x => x.id === id); if (c) c.corte = c.sin ? c.leido : 0;
    leer(id); if (!raiz) return; pintarLista(); pintarChat(); entraChat(1);
    if (matchMedia('(min-width:701px)').matches) raiz.querySelector('#bm-texto')?.focus({ preventScroll: true });
  }
  const viendo = () => { const d = raiz?.isConnected && raiz.closest('dialog,.bzp'); return !!d && (d.open ?? !!d.offsetParent); };   // .bzp: la página del Buzón en Logística
  /* Consulta ligera: seguido con el Buzón abierto, de vez en cuando cerrado, y nada con la pestaña oculta. */
  function programar() {
    clearTimeout(reloj); if (!S.pin || S.sinAcceso || document.hidden) return;
    const quieta = Date.now() - uso, ms = S.fallas ? Math.min(18e4, 15e3 * 2 ** S.fallas) : viendo() || host.viendo?.() ? (quieta < 12e4 ? 6e3 : 3e4) : quieta < 3e5 ? 6e4 : 18e4;
    reloj = setTimeout(refrescar, ms);
  }
  async function refrescar() {
    if (S.pin && sesion() !== S.pin) return limpiar();   // salió: lo suyo no se queda en la pantalla
    if (!S.pin || S.sinAcceso || S.corriendo) return;
    const t = turno; S.corriendo = true;
    try {
      const primera = !S.listo, r = await msj({ accion: 'base' }); if (!r.ids) throw Error('Sin mensajes en este servidor.'); S.fallas = 0; S.listo = true;
      const nuevos = S.chats.filter(c => c.sin).flatMap(c => c.msgs.filter(m => m.id > c.leido && m.de !== yo() && m.de !== '_sys').map(m => ({ c, m })));
      if (viendo() && S.vista === 'chat' && S.sel) leer(S.sel);
      const antes = S.anunciados, extra = antes ? nuevos.filter(x => !antes.has(x.m.id) && !x.c.mudo && !(viendo() && S.sel === x.c.id)) : [];
      S.anunciados = new Set(nuevos.map(x => x.m.id));
      if (primera) host.listo(); else if (r.cambio) repintar();
      if (primera || r.cambio) host.contador();
      const u = extra.at(-1);
      if (u) host.notificar({ texto: (u.c.tipo === 'grupo' ? u.c.nombre + ' · ' : '') + corto(u.m.de) + ': ' + (u.m.t || u.m.adj?.n), id: u.c.id });
    } catch (e) { if (t !== turno) return; if (e.sinAcceso) S.sinAcceso = true; else S.fallas++; }
    finally { if (t === turno) { S.corriendo = false; ultima = Date.now(); programar(); } }
  }
  /* no toca lo que se está escribiendo ni una lista de personas a medio marcar */
  function repintar() {
    if (!viendo()) return; pintarLista();
    if (S.vista === 'chat') { if (actual() && raiz.querySelector('.bm-hilo')) pintarHilo(); else pintarChat(); } else if (S.vista === 'grupo' && document.activeElement?.id !== 'bm-renombre') pintarChat();
  }
  async function subir(m) {
    const f = m.adj.archivo;
    m.adj.intento ||= nuevoIntento();
    const r = await llamar('api_mensajes', { accion: 'adjuntoPreparar', id: m.chat, archivo: { nombre: f.name, mime: f.type, tamano: f.size }, intento: m.adj.intento });
    if (!r.subida) throw Error('El espacio de archivos no respondió. Vuelve a intentar.');
    const q = await fetch(r.subida, { method: 'PUT', headers: { 'x-upsert': 'true', 'content-type': f.type }, body: f }).catch(() => null);
    if (!q?.ok) throw Error('El archivo no llegó completo. Vuelve a intentar.');
    if (m.adj.url) S.fotos[r.adjunto] = m.adj.url;
    return r.adjunto;
  }
  async function enviar() {
    const x = actual(), t = raiz.querySelector('#bm-texto'), texto = t.value.trim(), adj = S.adjunto; if (!x || (!texto && !adj)) return;
    if (x.a) return comentar(x, t, texto);
    /* si es el mismo mensaje que falló, va con la misma etiqueta: si ya había llegado, no se repite */
    const f = S.fallido, igual = f && f.chat === x.id && f.texto === texto && f.adj === adj;
    const m = igual ? f : { chat: x.id, texto, adj, intento: nuevoIntento() }; m.h = ahora(); S.fallido = null; S.pend.push(m);
    t.value = ''; t.style.height = ''; S.borradores[x.id] = ''; S.adjunto = null; pintarAdjunto(); window.EcovsaAgendaVista?.sonido('mensaje'); pintarHilo(true);
    cola = cola.then(() => mandar(m, turno));   // en el orden en que se escribieron
  }
  async function mandar(m, t) {
    if (t !== turno) return;
    let falla;
    try { if (m.adj) m.adj.subido ||= await subir(m); await msj({ accion: 'enviar', id: m.chat, texto: m.texto, adjunto: m.adj?.subido || '', intento: m.intento }); }
    catch (e) { falla = e; }
    if (t !== turno) return;
    S.pend = S.pend.filter(y => y !== m);
    m.falla = falla; const c = S.chats.find(y => y.id === m.chat); if (c && !falla) c.corte = 0;
    if (!falla) raiz?.querySelector('.bm-aviso')?.setAttribute('hidden', '');
    if (falla) {
      const caja = S.sel === m.chat && S.vista === 'chat' ? raiz?.querySelector('#bm-texto') : null, hay = (caja ? caja.value : S.borradores[m.chat] || '').trim();
      S.borradores[m.chat] = [m.texto, hay].filter(Boolean).join('\n'); if (caja) caja.value = S.borradores[m.chat];
      delete S.pintados[m.chat];
      if (!S.adjunto && S.sel === m.chat) S.adjunto = m.adj; S.fallido = m;
      avisar('No se envió. ' + falla.message);
    }
    if (viendo()) { pintarLista(); if (S.vista === 'chat' && S.sel === m.chat) { pintarAdjunto(); pintarHilo(!falla); } }
  }
  async function comentar(x, t, texto) {
    t.value = ''; S.borradores[x.id] = '';
    try { const r = await llamar('api_agendaEquipo', { accion: 'comentar', id: x.a.id, version: x.a.v, texto }); if (r.actividad) Object.assign(x.a, r.actividad); window.MK?.recargar?.(); host.actualizar(); pintarLista(); pintarHilo(true); }
    catch (e) { t.value = texto; avisar(e.message); host.actualizar(); }
  }
  async function anteriores() {
    const c = actual().c, z = raiz.querySelector('.bm-hilo'), r = await llamar('api_mensajes', { accion: 'anteriores', id: c.id, antes: c.msgs[0].id });
    const y = S.chats.find(q => q.id === c.id); if (!y) return;
    y.msgs = r.msgs.filter(m => m.id < y.msgs[0].id).concat(y.msgs); y.mas = r.mas; if (S.sel !== c.id || !z?.isConnected) return;
    const alto = z.scrollHeight, top = z.scrollTop; delete S.pintados[c.id]; pintarHilo(); z.scrollTop = top + z.scrollHeight - alto;
  }
  async function cambiarGrupo(d) { await msj({ accion: 'grupo', id: S.sel, ...d }); pintarLista(); pintarChat(); }

  function crearRaiz() {
    raiz = document.createElement('div'); raiz.className = 'bm';
    raiz.innerHTML = `<section class="bm-izq" aria-label="Conversaciones"><div class="bm-top"><label class="bm-busca">${ic('buscar', 16)}<input id="bm-buscar" type="search" placeholder="Buscar persona o mensaje" aria-label="Buscar persona o mensaje"></label><button type="button" class="buzon-principal" data-nuevo>${ic('mas', 16)}Nuevo</button></div><div class="buzon-filtros bm-filtros" role="group" aria-label="Filtrar conversaciones"><i class="bz-pil"></i>${[['todos', 'Todos'], ['directo', 'Personas'], ['grupo', 'Grupos'], ['actividad', 'Actividades']].map(([k, t]) => `<button type="button" data-filtro="${k}">${t}</button>`).join('')}</div><div class="bm-lista"></div></section><section class="bm-derecha" aria-label="Conversación"></section>`;
    const enCurso = new Set();
    raiz.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || enCurso.has(b)) return; enCurso.add(b);
      try { await tocar(b, b.dataset); } catch (x) { avisar(x.message); } finally { enCurso.delete(b); }
    });
    async function tocar(b, d) {
      if (d.ir) abrir(d.ir);
      else if (d.filtro) { S.filtro = d.filtro; pintarLista(); }
      else if ('nuevo' in d) { S.vista = 'nuevo'; S.elegidos.clear(); S.intento = nuevoIntento(); pintarChat(); entraChat(1); }
      else if ('volver' in d) { if (S.vista === 'nuevo' && matchMedia('(min-width:701px)').matches) S.vista = 'chat'; else { S.vista = 'chat'; S.sel = ''; } pintarLista(); pintarChat(); entraChat(-1); }
      else if ('chat' in d) { S.vista = 'chat'; pintarChat(); entraChat(-1); }
      else if ('grupo' in d) { S.vista = 'grupo'; pintarChat(); entraChat(1); }
      else if ('mudo' in d) { const c = actual().c; await msj({ accion: 'silenciar', id: c.id, mudo: !c.mudo }); b.setAttribute('aria-pressed', String(!c.mudo)); const t = c.mudo ? 'Silenciar' : 'Activar avisos'; b.title = t; b.setAttribute('aria-label', t); pintarLista(); host.contador(); }
      else if ('quitar' in d) { S.adjunto = null; pintarAdjunto(); }
      else if (d.sacar) await cambiarGrupo({ quitar: [d.sacar] });
      else if (d.meter) await cambiarGrupo({ agregar: [d.meter] });
      else if ('mas' in d) await anteriores();
      else if (d.adjunto) verAdjunto(d.adjunto);
      else if ('salir' in d) { if (d.salir !== 'ya') { d.salir = 'ya'; b.textContent = 'Toca otra vez para salir'; return; } await msj({ accion: 'salir', id: S.sel }); S.sel = ''; S.vista = 'chat'; pintarLista(); pintarChat(); host.contador(); }
      else if (d.actividad) host.actividad(+d.actividad);
      else if ('convertir' in d) { const x = actual(), u = x.c.msgs.filter(m => m.t && m.de !== '_sys').at(-1); host.convertir({ para: x.tipo === 'directo' ? x.otro : '', t: raiz.querySelector('#bm-texto').value.trim() || u?.t || '' }); }
    }
    raiz.addEventListener('load', e => { if (e.target.matches('.bm-foto')) { const z = raiz.querySelector('.bm-hilo'); z.scrollTop = z.scrollHeight; } }, true);
    raiz.addEventListener('input', e => {
      if (e.target.id === 'bm-buscar') { S.q = e.target.value.trim(); pintarLista(); }
      if (e.target.id === 'bm-texto') { S.borradores[S.sel] = e.target.value; e.target.style.height = 'auto'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; }
    });
    raiz.addEventListener('change', e => {
      if (e.target.closest('.bm-gente') && e.target.type === 'checkbox') { S.elegidos[e.target.checked ? 'add' : 'delete'](e.target.value); ajustarNuevo(); }
      if (e.target.id === 'bm-archivo') {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        if (!/^(application\/pdf|image\/(jpeg|png))$/.test(f.type) || f.size > 10485760) return avisar('Solo PDF, JPG o PNG de hasta 10 MB.');
        S.adjunto = { n: f.name, k: Math.max(1, Math.round(f.size / 1024)), img: f.type.startsWith('image/'), archivo: f, url: f.type.startsWith('image/') ? URL.createObjectURL(f) : '' }; pintarAdjunto();
      }
    });
    raiz.addEventListener('keydown', e => { if (e.target.id === 'bm-texto' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(min-width:701px)').matches) { e.preventDefault(); enviar(); } });
    raiz.addEventListener('submit', async e => {
      e.preventDefault();
      if (e.target.matches('.bm-escribe')) return enviar();
      if (e.target.matches('.bm-renombra')) { const n = raiz.querySelector('#bm-renombre').value.trim(); if (n) cambiarGrupo({ nombre: n }).catch(x => avisar(x.message)); return; }
      const m = [...S.elegidos], i = raiz.querySelector('#bm-nombre'), nombre = i.value.trim();
      if (m.length > 1 && !nombre) { i.focus(); i.setAttribute('aria-invalid', 'true'); i.placeholder = 'Ponle un nombre al grupo'; return; }
      const b = e.target.querySelector('button'); b.disabled = true;
      try { const r = await msj({ accion: 'crear', miembros: m, nombre, intento: S.intento }); abrir(r.id); } catch (x) { b.disabled = false; avisar(x.message); }
    });
  }
  /* Al salir o cambiar de usuario no queda nada de la persona anterior. */
  function limpiar() {
    turno++; clearTimeout(reloj); clearTimeout(avisoReloj); Object.values(S.fotos).forEach(u => URL.revokeObjectURL(u));
    const v = vacio(); for (const k of Object.keys(v)) S[k] = v[k];
    cola = Promise.resolve(); raiz?.remove(); raiz = null;
  }
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, () => { const dormia = Date.now() - uso > 12e4; uso = Date.now(); if (dormia) programar(); }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(reloj); else if (Date.now() - ultima > 5e3) refrescar(); else programar(); });
  window.BuzonMensajes = {
    sinLeer, abrir, refrescar, limpiar, marca, pastilla, entra, quieto,
    iniciar(h0) { host = h0; },
    /* 3.167: el Buzón «uno por uno» muestra cada conversación sin leer como una hoja */
    conversaciones: () => S.listo ? lista() : [], yo, persona: P, leida: leer,
    enviando: id => S.pend.filter(m => m.chat === id).map(m => ({ de: yo(), t: m.texto, h: m.h, adj: m.adj })),
    enviarA(id, texto) { const m = { chat: id, texto, adj: null, intento: nuevoIntento(), h: ahora() }, t = turno; S.pend.push(m); window.EcovsaAgendaVista?.sonido('mensaje'); cola = cola.then(() => mandar(m, t)); return cola.then(() => !m.falla); },
    nuevo() { S.vista = 'nuevo'; S.elegidos.clear(); S.intento = nuevoIntento(); if (raiz) { pintarChat(); entraChat(1); } },
    verAdjunto,
    disponible: () => S.listo,
    /* la barra ya reconoció a la persona y su acceso */
    entrar() { if (!S.pin) { S.pin = sesion(); refrescar(); } else if (viendo() && S.vista === 'chat') { pintarLista(); if (S.sel.startsWith('a-')) pintarHilo(); } },
    nodo() { if (!raiz) crearRaiz(); if (!S.sel && matchMedia('(min-width:701px)').matches && S.vista === 'chat') { const x = lista()[0]; if (x) { abrir(x.id); return raiz; } } leer(S.sel); pintarLista(); pintarChat(); return raiz; },
    alMostrar() { const z = raiz.querySelector('.bm-hilo'); if (z) z.scrollTop = z.scrollHeight; programar(); }
  };
})();
