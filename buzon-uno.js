/* ECOVSA · El Buzón «uno por uno» (3.167). Cada cosa se abre completa con su prueba al lado, se decide y sale la siguiente.
   Es el mismo en todos los módulos y también la pestaña Buzón de «Agenda del equipo».
   Los avisos salen de buzon-avisos.js, las conversaciones de buzon-mensajes.js y el sobre de agenda-barra3119b.js. */
(() => {
  'use strict';
  const BA = window.BuzonAvisos, BM = window.BuzonMensajes; if (!BA || !BM || window.EcovsaBuzonUno) return;
  const SUA = 'cubic-bezier(.22,1,.36,1)', LOG = () => typeof window.bq38Items_ === 'function' && typeof window.esSupervisor === 'function' && window.esSupervisor();
  const vacio = () => ({ listo: false, log: false, yo: '', hoy: '', estados: new Map(), D: {}, enD: 0, enE: 0, pidiendo: null, L: [], sucio: true, abierto: false, pag: false, ver: 'cola', cur: '', orden: [], filtro: '', q: '', capa: null, borr: {}, dia: {}, ruta: {}, quien: {}, mot: 0, dice: {}, hilos: {}, fotos: {}, ido: {}, vuelto: new Set(), her: '', fuera: '', haciendo: '', seguro: 0, viejo: 0 });
  let S = vacio(), host = null, raiz = null, casa = null, PIL = {}, ocupado = false, salida = '', golpe = '', soltada = 0, pide = '', verLista = false, turno = 0, cierres = new Map(), avisoT = 0;

  /* ── íconos y colores de cada origen ── */
  const ORI = {
    con: ['Conductor', 'azul'], flo: ['Flota', 'azul'], rut: ['Rutas', 'azul'], pag: ['Pago', 'verde'], efe: ['Cobro en efectivo', 'lima'], ayu: ['Ayuda con su pago', 'azul'], fac: ['Facturas', 'mora'], men: ['Mensaje a Cobros', 'azul'], cli: ['Cliente', 'mora'], mer: ['Mercadeo', 'lima'], eco: ['Agente de Logística', 'verde'], age: ['Agenda', 'navy'], equ: ['Equipo', 'navy']
  };
  const CAM = '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7.5" cy="17.5" r="1.9"/><circle cx="17" cy="17.5" r="1.9"/>';
  const IC = {
    pag: '<rect x="3" y="6" width="18" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.600"/><path d="M6.500 9.500v.01M17.500 14.500v.01"/>', efe: '<path d="M12 21s6.500-5.600 6.500-11a6.500 6.500 0 0 0-13 0c0 5.400 6.500 11 6.500 11z"/><path d="M14 8.200c-.5-.7-1.200-1-2-1-1.200 0-2 .6-2 1.500 0 2.100 4.200 1 4.200 3.100 0 1-.9 1.600-2.200 1.600-.9 0-1.700-.3-2.200-1.100M12 6v1.200M12 13.400v1.200"/>', ayu: '<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.700a2.400 2.400 0 1 1 3.500 2.100c-.8.500-1.200.9-1.200 1.900M12 16.500v.01"/>',
    fac: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', men: '<path d="M5 5h14v11H10l-5 4z"/>',
    con: CAM, flo: CAM, rut: '<circle cx="6" cy="18" r="2.3"/><circle cx="18" cy="6" r="2.3"/><path d="M8.3 18H15a3.2 3.2 0 0 0 0-6.4H9a3.2 3.2 0 0 1 0-6.4h6.7"/>', mer: '<path d="M4 10v4h3l8 4.5v-13L7 10zM18.500 9.500a4 4 0 0 1 0 5M8 14.500l1.200 5"/>',
    eco: '<path d="M12 3.500c-1.500 3-6 7-6 11a6 6 0 0 0 12 0c0-4-4.500-8-6-11z"/><path d="M9.500 14.500h.01M14.500 14.500h.01"/>', cli: '<path d="M5 20V6l7-2.500V20M12 9l7 2v9M3 20h18M8 9v.01M8 13v.01M8 17v.01M15.500 14v.01M15.500 17v.01"/>',
    age: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>', equ: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 19.500c.8-3.300 3.200-5 6-5s5.200 1.700 6 5"/><circle cx="17" cy="8" r="2.500"/><path d="M16.500 13c2.300.2 4 1.700 4.700 4.500"/>',
    uno: '<circle cx="12" cy="8" r="3.600"/><path d="M5 20c.8-3.800 3.600-5.800 7-5.800s6.200 2 7 5.800"/>', act: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="m8.500 12 2 2 4.500-4.500"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', mas: '<path d="M12 5v14M5 12h14"/>',
    buscar: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', luego: '<circle cx="12" cy="13" r="7"/><path d="M12 9.500V13l2.500 1.500M9 3h6"/>', der: '<path d="M5 12h14m-5-5 5 5-5 5"/>', izq: '<path d="M15 5l-7 7 7 7"/>', aba: '<path d="m6 9 6 6 6-6"/>',
    pasar: '<path d="M4 12h11M11 7l5 5-5 5M20 5v14"/>', ver: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', chat: '<path d="M5 5h14v11H10l-5 4z"/>'
  };
  const ic = (k, t = 18) => `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:${t}px;height:${t}px" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sello = (k, t = 36, i) => `<span class="z-sel ${ORI[k][1]}" style="--t:${t}px">${ic(i || k, Math.round(t * .56))}</span>`;
  const selloDe = (p, t) => p.c ? sello(p.c.tipo === 'actividad' ? 'age' : 'equ', t, p.c.tipo === 'actividad' ? 'act' : p.c.tipo === 'grupo' ? 'equ' : 'uno') : sello(p.a.de, t);
  const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches, cel = () => innerWidth < 700;
  const pin = () => { try { return JSON.parse(localStorage.getItem('ecovsa_pin') || 'null') || ''; } catch { return ''; } };
  const ahora = () => new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 16).replace('T', ' ');   // hora de Panamá
  const seg = (n, ops, v) => `<div class="z-seg" role="group" data-seg="${n}"><i></i>${ops.map(o => `<button type="button" data-x="seg" data-seg-v="${h(o[0])}" aria-pressed="${o[0] === v}">${h(o[1])}${o[2] ? `<b>${h(o[2])}</b>` : ''}</button>`).join('')}</div>`;

  /* ── hablar con el servidor ── */
  async function lee(fn, ...a) { const t = turno, r = await window.PUENTE.llamar(fn, pin(), ...a); if (t !== turno) throw Error('Cambió la sesión.'); if (!r || !r.ok) throw Error((r && r.error) || 'No se pudo consultar.'); return r; }
  async function llama(fn, ...a) { const t = turno, g = window.PUENTE.guardar || window.PUENTE.llamar, r = await g(fn, pin(), ...a); if (t !== turno) throw Error('Cambió la sesión.'); if (!r || !r.ok) throw Error((r && r.error) || 'No se pudo guardar.'); return r; }

  /* 3.210: el Buzón de Cobros solo trae lo de Cobros, aunque entre un administrador. Los demás mensajes siguen en «Conversaciones» */
  const COB = !!window.BuzonCobros, suyo = p => !COB || /^cob:/.test(p.id), solo = () => COB && S.pag;

  async function estados() {
    const r = await lee('api_buzonEstado', { accion: 'base' }); S.log = !COB && !!r.logistica; S.yo = r.yo; S.hoy = r.hoy; S.enE = Date.now();
    const m = new Map(r.estados.map(x => [x.k, x])); S.estados.forEach((v, k) => { if (v.va) m.set(k, v); }); S.estados = m; S.sucio = true;
  }
  /* En Logística los datos ya están en la pantalla; en los demás módulos se piden aparte. */
  /* 3.208: en Cobros, lo que llega de los clientes (buzon-cobros.js) */
  const cobros = () => window.BuzonCobros ? lee('api_pendientes', 'cobros', true).then(r => { const j = JSON.stringify(r.pendientes); if (j !== S.jC) { S.jC = j; window.BuzonCobros.recibir(r); S.sucio = true; } S.enC = Date.now(); }).catch(e => { if (!S.jC) throw e; }) : Promise.resolve();
  async function datos() {
    if (!S.log) return; const T = lee('api_buzonAtencion').then(r => { S.D.T = r; }); S.enD = Date.now();
    if (LOG()) { if (typeof window.cargarSolicitudes === 'function') window.cargarSolicitudes(true); await T; }
    else { const [b, s, e] = await Promise.all([lee('api_bandejaLogistica'), lee('api_solLogistica'), lee('api_ecoBandeja').catch(() => null), T]); Object.assign(S.D, { b, s, e }); }
    S.sucio = true;
  }
  function refrescar(ya) {
    if (S.pidiendo) return S.pidiendo; const t = turno, n = Date.now(), quiere = ya === true;
    const E = quiere || n - S.enE > 24e4, D = S.log && (quiere ? n - S.enD > 15e3 : n - S.enD > 6e5); if (!E && !D && S.listo) return Promise.resolve();
    S.pidiendo = (async () => { try { await estados(); await cobros(); if (!S.listo || (S.log && (quiere || Date.now() - S.enD > 6e5))) await datos().catch(e => { S.enD = 0; throw e; }); if (t !== turno) return; const antes = S.listo; S.listo = true; S.falla = ''; if (!antes) alEstrenar(); } catch (e) { if (t === turno) { S.falla = e.message; if (S.alLlegar) { S.alLlegar = ''; host.abrir(); } if (S.listo && !S.D.b && !LOG()) S.enD = 0; } } finally { if (t === turno) { S.pidiendo = null; novedad(); } } })();
    return S.pidiendo;
  }
  function crudo() {
    const l = LOG(), W = window;
    return { hoy: S.hoy, base: host && host.base(), leidas: host ? host.leidas() : {}, T: S.D.T, llama, agenda: d => llama('api_agendaEquipo', d), b: l ? W.BQ && W.BQ.inc : S.D.b, s: l ? W.SQ : S.D.s, e: l ? (W.Eco3133 && W.Eco3133.b) || S.D.e : S.D.e,
      extra: l && W.BQ && W.BQ.inc && W.SQ && (W.INI || S.D.T) ? (() => { try { return W.bq38Items_(); } catch { return []; } })() : [] };
  }
  /* se arma de nuevo solo cuando algo cambió */
  function todos() {
    if (LOG()) { const W = window, r = [W.BQ && W.BQ.inc, W.SQ, W.Eco3133 && W.Eco3133.b, W.EcoUI && W.EcoUI.paraBuzon ? W.EcoUI.paraBuzon().length : 0]; if (!S.ref || r.some((x, i) => x !== S.ref[i])) { S.ref = r; S.sucio = true; } }
    const b = host && host.base(); if (b !== S.refB) { S.refB = b; S.sucio = true; }
    if (S.sucio) { S.sucio = false; try { S.L = BA.todos(crudo()).filter(suyo); } catch (e) { console.error(e); } S.L.forEach(a => { if (S.ido[a.id] && S.ido[a.id].f !== a.firma) delete S.ido[a.id]; }); }
    return S.L;
  }
  const av = id => todos().find(a => a.id === id);
  function estado(id, firma, propio) {
    const e = S.estados.get(id); if (!e || !e.e || (e.f && firma && e.f !== firma)) return null;
    if (e.e === 'luego') return e.h && (e.h.length > 10 ? e.h : e.h + ' 00:00') <= ahora() ? null : e;
    /* se dio por atendido pero en el sistema sigue abierto: vuelve a los tres días */
    if (e.e === 'listo' && !propio && BA.dias(String(e.en).slice(0, 10), S.hoy) >= 3) return null;
    return e;
  }
  const est = a => S.ido[a.id] ? { e: S.ido[a.id].e } : estado(a.id, a.firma, /^ag:/.test(a.id));

  /* ── lo que hay: avisos y conversaciones sin leer ── */
  const conv = () => BM.disponible() ? BM.conversaciones() : [];
  const chat = id => conv().find(c => 'conv:' + c.id === id);
  const uCon = c => String((c.c && c.c.msgs.at(-1) || {}).id || '');
  const pzA = a => ({ id: a.id, a, t: a.t, de: a.de, quien: a.quien, h: a.h || '', urg: a.urg || a.pasado ? 1 : 0, mod: a.mod });
  const pzC = c => ({ id: 'conv:' + c.id, c, t: c.tipo === 'directo' ? 'Mensaje de ' + c.nombre : c.nombre, de: 'equ', quien: c.nombre, h: c.h || '', urg: 0, mod: BA.AREA[BM.persona(c.otro || (c.c.miembros.find(m => m !== BM.yo())) || '').a] || 'direccion' });
  const pieza = id => { if (/^conv:/.test(id)) { const c = chat(id); return c ? pzC(c) : null; } const a = av(id); return a ? pzA(a) : null; };
  const cPend = c => c.c && (!COB || suyo(pzC(c))) && (S.vuelto.has('conv:' + c.id) || (c.sin && !c.mudo && !estado('conv:' + c.id, uCon(c), 1)));
  const MODS = [['logistica', 'Logística'], ['mercadeo', 'Mercadeo'], ['cobros', 'Cobros'], ['planta', 'Planta'], ['direccion', 'Dirección']];
  const PAG = { campo: 'logistica', alta: 'mercadeo', cobros: 'cobros', planta: 'planta' };
  const aqui = PAG[(window.EcovsaAurora || {}).pagina] || 'direccion';
  const orden = k => k === aqui ? -1 : MODS.findIndex(m => m[0] === k);
  function todoPend() { return todos().filter(a => !a.prog && !est(a)).map(pzA).concat(conv().filter(cPend).map(pzC)).sort((x, y) => orden(x.mod) - orden(y.mod) || y.urg - x.urg || y.h.localeCompare(x.h)); }
  const mio = p => p.a && p.a.resp && p.a.resp === S.yo;
  const pasa = p => { if (!S.pag) return true; const q = S.q.toLowerCase(); return (!S.filtro || (S.filtro === 'mio' ? mio(p) : p.de === S.filtro)) && (!q || [p.t, p.quien, p.a && p.a.x, p.a && p.a.ref, ...((p.a && p.a.datos) || []).map(d => d[1])].join(' ').toLowerCase().includes(q)); };
  const pend = () => todoPend().filter(pasa);
  const hayDatos = () => !S.log || (LOG() ? !!(window.SQ && window.BQ && window.BQ.inc) : !!S.D.b);
  function resumen() { const l = todoPend(), u = l.filter(p => p.urg).length; return l.length ? l.length + ' por atender' + (u ? `, <b class="z-urg">${u} ${u === 1 ? 'urgente' : 'urgentes'}</b>` : '') : hayDatos() ? 'Todo al día' : 'Consultando…'; }

  /* ── fechas dichas como se dicen ── */
  const dia = s => { const f = String(s).slice(0, 10), n = f ? BA.dias(f, S.hoy) : 0; return !f ? '' : n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : n === -1 ? 'Mañana' : BA.cap(BA.largo(f, S.hoy)); };
  const hm = s => BA.hora(String(s).slice(11, 16)), cuando = s => dia(s) === 'Hoy' ? hm(s) || 'Hoy' : dia(s);
  const desde = s => { const d = dia(s), x = hm(s); return !d ? '' : (d === 'Hoy' || d === 'Ayer' ? d.toLowerCase() : 'el ' + d.toLowerCase()) + (x ? ' a ' + (/^1:/.test(x) ? 'la ' : 'las ') + x : ''); };
  const vuelve = s => { const d = dia(s), x = hm(s); return (d === 'Hoy' || d === 'Mañana' ? d.toLowerCase() : 'el ' + d.toLowerCase()) + (x ? ' a ' + (/^1:/.test(x) ? 'la ' : 'las ') + x.replace(':00', '') : ''); };
  const manana = () => BA.suma(S.hoy, 1) + ' 07:00';

  /* ── piezas de la hoja ── */
  const lista = l => l && l.length ? `<dl class="z-dat">${l.map(d => `<div><dt>${h(d[0])}</dt><dd>${d[0] === 'Constancia' ? `<button type="button" class="z-cons" onclick="EcovsaBuzonUno.constancia()">${h(d[1])}</button>` : h(d[1])}</dd></div>`).join('')}</dl>` : '';
  const diaDe = a => a.dias && a.dias.l[a.id in S.dia ? Math.min(S.dia[a.id], a.dias.l.length - 1) : a.dias.sel];
  function rutaDe(a) { const d = diaDe(a); if (!d || !d.rutas.length) return null; return d.rutas.find(r => r.id === S.ruta[a.id + d.f]) || cercana(a, d) || d.rutas[0]; }
  function diasH(a) {
    if (!a.dias) return ''; const sel = diaDe(a), R = sel.rutas, r = rutaDe(a);
    return `<div class="z-dias" role="group" aria-label="Elegir día">${a.dias.l.map((d, i) => `<button type="button" data-x="dia" data-n="${i}" aria-pressed="${d === sel}"${d.no ? ' disabled' : ''}><b>${h(d.b)}</b><small>${h(d.s)}</small>${d.tope ? `<i class="z-cup"><em style="width:${Math.min(100, Math.round(d.n / d.tope * 100))}%"${d.tope - d.n < 2 ? ' class="lleno"' : ''}></em></i>` : ''}</button>`).join('')}</div>` +
      (R.length > 1 ? `<div class="z-rt"><span>Va con</span>${seg('rt', R.map(q => [q.id, BA.nom1(q.con), q.tope ? q.n + ' de ' + q.tope : '']), r.id)}</div>` : '') +
      (a.elige ? `<label class="z-rt"><span>${h(a.elige.t)}</span><select data-quien="${h(a.id)}">${a.elige.l.map(n => `<option${n === (S.quien[a.id] || a.elige.v) ? ' selected' : ''}>${h(n)}</option>`).join('')}</select></label>` : '');
  }
  function motivos(a) {
    const m = a.motivos[Math.min(S.mot, a.motivos.length - 1)];
    return `<div class="z-mot">${seg('mot', a.motivos.map((x, i) => [String(i), x[0], x[2].length]), String(a.motivos.indexOf(m)))}<p class="z-ayu">${h(m[1])}</p><div class="z-mcli">${m[2].map(c => `<button type="button" data-x="mas" data-i="${h(c[2])}"><span>${h(c[0])}</span><small>${h(c[1])}</small>${ic('der', 15)}</button>`).join('')}</div></div>`;
  }
  /* notas con nombre y hora, no globos */
  function notas(L, op = {}) {
    let d = '', ant = '';
    return L.map(m => {
      let s = ''; const f = String(m.h || '').slice(0, 10); if (f && f !== d) { d = f; ant = ''; if (!op.sinDia) s = `<div class="z-dia">${h(dia(f))}</div>`; }
      if (m.sis) { ant = ''; return s + `<div class="z-sys">${h(m.t)}</div>`; }
      const sig = ant === m.q; ant = m.q;
      return s + `<div class="z-r${m.yo ? ' yo' : ''}${sig ? ' z-sig' : ''}"><span class="z-q">${sig ? '' : `<b>${h(m.q)}</b>`}<small>${h(hm(m.h) || m.hx || '')}</small></span><div class="z-tx">${m.adj ? `<button type="button" class="z-doc" data-x="adj" data-i="${h(m.adj.id)}">${ic('doc', 20)}<span><b>${h(m.adj.n)}</b><small>${h(m.adj.k)} KB</small></span></button>` : ''}${m.t ? `<p>${h(m.t)}</p>` : ''}</div></div>`;
    }).join('');
  }
  const hiloC = c => { const M = c.c.msgs.concat(BM.enviando(c.id)), L = M.slice(-4); return (M.length > 4 || c.c.mas ? `<button type="button" class="z-lk z-ant" data-x="todo" data-i="${h(c.id)}">Ver la conversación completa</button>` : '') + notas(L.map(m => ({ sis: m.de === '_sys', yo: m.de === BM.yo(), q: m.de === BM.yo() ? 'Tú' : BM.persona(m.de).n, h: m.h, t: m.t, adj: m.adj }))); };
  function hiloA(a) {
    const x = S.hilos[a.id]; if (!a.hilo || !x || !x.length) return a.hilo ? notas([{ q: a.hilo.conductor, h: a.h, t: a.x }]) : ''; const l = x.slice(-5);
    return notas(l.map(m => ({ yo: m.de !== 'c', q: m.de === 'c' ? a.hilo.conductor : m.autor || 'Despacho', h: a.hilo.fecha + ' ' + m.hora, t: m.texto })));
  }
  const dichos = a => (a.dichos && a.dichos.length ? `<div class="z-hilo">${notas(a.dichos.map(d => ({ yo: d[0] === S.yo, q: d[0] === S.yo ? 'Tú' : d[0], hx: '', h: /^\d{4}-/.test(d[2] || '') ? d[2] : '', t: d[1] })), { sinDia: 1 })}</div>` : '') + ((S.dice[a.id] || []).length ? `<div class="z-hilo">${notas(S.dice[a.id])}</div>` : '');
  function responde(a) {
    const e = a.escribe; if (!e) return ''; const pri = (a.acc || []).some(x => x.k === 'pri') || a.masPri;
    return `<form class="z-esc" data-responder="${h(a.id)}">${e.listas.length ? `<div class="z-rap">${e.listas.map((r, i) => `<button type="button" data-x="rapida" data-n="${i}">${h(r[0])}</button>`).join('')}</div>` : ''}<textarea rows="1" maxlength="600" data-foco="esc-${h(a.id)}" data-borr="${h(a.id)}" placeholder="${e.eco ? 'Respóndele a Eco' : 'Responder a ' + h(e.a)}" aria-label="Responder a ${h(e.a)}">${h(S.borr[a.id] || '')}</textarea><div class="z-esc-p"><span></span><button type="submit" class="${pri ? 'z-sec' : 'z-pri'}"${S.haciendo ? ' disabled' : ''}>${S.haciendo === a.id + ':r' ? 'Enviando…' : e.eco ? 'Enviar' : 'Responder'}</button></div></form>`;
  }
  function botones(a) {
    const d = diaDe(a), acc = a.acc || [];
    return acc.map((x, i) => `<button type="button" class="z-${x.k === 'lk' ? 'lk' : x.k}" data-x="hacer" data-n="${i}"${S.haciendo ? ' disabled' : ''}>${S.haciendo === a.id + ':' + i ? 'Guardando…' : h(x.t) + (x.dia && d ? (d.f === S.hoy ? ' para hoy' : (x.une || (x.t === 'Pasar' ? ' al ' : ' el ')) + h(BA.largo(d.f, S.hoy))) : '')}</button>`).join('') +
      (a.mas ? `<button type="button" class="${a.masPri ? 'z-pri' : 'z-lk'}" data-x="mas" data-i="${h(a.id)}">${h(a.mas)}${a.masPri ? '' : ic('ver', 15)}</button>` : a.act ? `<button type="button" class="z-lk" data-x="act">Abrir en la agenda${ic('ver', 15)}</button>` : LOG() || S.log ? `<button type="button" class="z-lk" data-x="mas" data-i="${h(a.id)}">Todas las opciones${ic('ver', 15)}</button>` : '');
  }

  /* ── la vista ── */
  function alinear() { const l = pend().map(p => p.id); if (S.her) { S.cur = S.her; return l; } l.forEach(i => { if (!S.orden.includes(i)) S.orden.push(i); }); if (S.fuera && !pieza(S.fuera)) S.fuera = ''; if (S.fuera) S.cur = S.fuera; else if (!l.includes(S.cur)) S.cur = l[0] || ''; return l; }
  const fila = p => `<button type="button" class="z-fila" data-k="q-${h(p.id)}" data-x="ir" data-i="${h(p.id)}" aria-pressed="${p.id === S.cur}">${selloDe(p, 34)}<span class="z-ft"><span><strong>${h(p.t)}</strong></span><small>${p.urg ? `<b class="z-urg">${p.a && p.a.pasado && !p.a.urg ? 'Pasó el plazo' : 'Urgente'}</b>${p.h ? ', ' : ''}` : ''}${h(cuando(p.h))}${p.a && p.a.resp ? `, lo lleva ${h(mio(p) ? 'tú' : BA.nom1(p.a.resp))}`.replace('lo lleva tú', 'lo llevas tú') : ''}</small></span></button>`;
  function hoja(p) {
    if (S.her && S.her === S.cur) return `<div class="za-cp za-her"><div class="za-in" data-sc="her-${h(S.her)}"><button type="button" class="z-lk za-vh" data-x="deher">${ic('izq', 16)}${p ? 'Volver a la hoja' : 'Volver al Buzón'}</button><div class="bq38 bn"><div id="bq38-det" class="bn-det"></div></div></div></div>`;
    if (!p) return hayDatos() ? fin() : '<div class="za-in za-fin"><p>Buscando lo pendiente…</p></div>'; const a = p.a, sigue = a && S.estados.get(a.id), otra = sigue && sigue.e === 'listo' && sigue.f === a.firma ? ', sigue abierto' : '';
    const cab = `<div class="za-de">${selloDe(p, 40)}<div><b>${h(p.quien)}</b><small>${h([p.c ? (p.c.tipo === 'grupo' ? 'Grupo de ' + p.c.sub : p.c.sub) : ORI[p.de][0], desde(p.h)].filter(Boolean).join(', ') + (a && a.ref ? ', ' + a.ref : '') + otra)}</small>${a && a.plazo ? `<small class="z-pz ${a.plazo[0]}">${h(a.plazo[1])}</small>` : ''}</div>${a && a.urg ? '<span class="z-urg">Urgente</span>' : ''}</div>`;
    const Q = a && prueba(a), cu = p.c ? `<h3>${h(p.t)}</h3><div class="z-hilo">${hiloC(p.c)}</div>` : `<h3>${h(a.t)}</h3>${a.hilo ? `<div class="z-hilo">${hiloA(a)}</div>` : a.x ? `<p class="za-x">${h(a.x)}</p>` : ''}${a.motivos ? motivos(a) : diasH(a) + (Q.t !== 'datos' ? lista(a.datos) : '') + dichos(a) + responde(a)}`;
    const pie = p.c ? '' : `<div class="za-dec">${botones(a)}</div>`, prog = a && a.prog;
    return `<div class="za-cp"><div class="za-in${a && !a.motivos && Q.t ? ' con p-' + Q.t : ''}" data-sc="hoja-${h(p.id)}">${a && !a.motivos ? pruebaH(a, Q) : ''}${cab}${cu}</div></div>${p.c ? `<div class="za-esc">${escribir(p.c)}</div>` : ''}<footer>${pie}${prog ? `<div class="za-pas"><button type="button" data-x="defuera">${ic('izq')}Volver a Programado</button></div>` : `<div class="za-pas"><button type="button" data-x="luego">${ic('luego')}<span class="z-c2">Para después</span><span class="z-c1">Después</span></button><button type="button" data-x="pasar">${ic('pasar')}<span class="z-c2">Pasar a alguien</span><span class="z-c1">Pasar</span></button>${a && a.sinListo ? '' : `<button type="button" data-x="listo">${ic('ok')}Atendido</button>`}</div>`}</footer>`;
  }
  const escribir = c => `<form class="z-esc" data-enviar="${h(c.id)}"><textarea rows="1" maxlength="2000" data-foco="esc-${h(c.id)}" data-borr="conv:${h(c.id)}" placeholder="Escribe a ${h(c.tipo === 'grupo' ? c.nombre : BA.nom1(c.nombre))}" aria-label="Escribe a ${h(c.nombre)}">${h(S.borr['conv:' + c.id] || '')}</textarea><div class="z-esc-p"><button type="button" class="z-lk" data-x="todo" data-i="${h(c.id)}">${ic('chat', 16)}Abrir la conversación</button><button type="submit" class="z-pri">Enviar</button></div></form>`;
  function fin() {
    const n = [...S.estados.values()].filter(e => e.e === 'listo' && String(e.en).slice(0, 10) === S.hoy && (e.por === S.yo || e.m)).length, hay = S.filtro || S.q;
    if (solo() && !hay) return window.BuzonCobros.vacio(n ? 'Hoy resolviste ' + BA.uno(n, 'cosa', 'cosas') + '.' : '', sello);
    return `<div class="za-in za-fin"><svg viewBox="0 0 96 96" class="za-ok" aria-hidden="true"><circle cx="48" cy="48" r="42" pathLength="1"/><path d="m30 49 13 13 24-27" pathLength="1"/></svg><h3>${hay ? 'Nada pendiente aquí' : 'No queda nada por atender'}</h3><p>${hay ? 'De esto no hay pendientes.' : n ? 'Hoy resolviste ' + BA.uno(n, 'cosa', 'cosas') + '.' : 'Lo que llegue aparece aquí.'}</p><div class="za-dec">${hay ? '<button type="button" class="z-pri" data-x="todo0">Ver todo lo pendiente</button>' : (BM.disponible() ? '<button type="button" class="z-pri" data-x="irconv">Ver conversaciones</button>' : '') + (S.pag ? '' : '<button type="button" class="z-sec" data-x="cerrar">Volver a mi pantalla</button>')}</div></div>`;
  }
  const claseP = i => { const p = pieza(i); if (!p) return 'listo'; if (p.c) return cPend(p.c) ? '' : estado(p.id, uCon(p.c), 1) ? 'luego' : 'listo'; if (p.a.prog) return 'listo'; const e = est(p.a); return e ? (e.e === 'prog' ? 'listo' : e.e) : ''; };
  function pista() { const l = new Set(pend().map(p => p.id)); return `<div class="za-pista" role="slider" tabindex="0" aria-label="Recorrer lo pendiente" aria-valuemin="1" aria-valuemax="${Math.max(1, S.orden.length)}" aria-valuenow="${S.orden.indexOf(S.cur) + 1}">${S.orden.map(i => { const c = claseP(i); return c || l.has(i) ? `<i data-p="${h(i)}" class="${c}${i === S.cur ? ' cur' : ''}"></i>` : ''; }).join('')}</div>`; }
  function cola() {
    const l = alinear(), q = pend(), n = l.indexOf(S.cur), sig = q.slice(n + 1).concat(q.slice(0, Math.max(0, n))), cur = pieza(S.cur);
    return `<div class="za-c${verLista ? ' z-abre' : ''}"><aside class="za-rail"><div class="za-lis" data-sc="rail">${q.map((p, i) => (!COB && (!i || q[i - 1].mod !== p.mod) ? `<h4 class="z-gm" data-k="gm-${p.mod}">${MODS.find(m => m[0] === p.mod)[1]}<small>${q.filter(x => x.mod === p.mod).length}</small></h4>` : '') + fila(p)).join('')}</div>${q.length > 1 && !q.some(p => p.a && p.a.sinListo) ? `<button type="button" class="z-lk" data-x="todolisto">${ic('ok', 16)}${S.seguro ? 'Toca otra vez: ' + BA.uno(q.length, 'cosa', 'cosas') : 'Marcar todo como atendido'}</button>` : ''}<div class="za-pie">${S.pag ? '' : '<button type="button" class="z-lk" data-x="agenda">Abrir la agenda</button>'}${solo() ? '' : '<button type="button" class="z-lk" data-x="nuevaact">Nueva actividad</button>'}${S.pag && window.DSP && window.DSP.hist ? '<button type="button" class="z-lk" data-x="hist">Mensajes de conductores</button>' : ''}</div></aside>` +
      `<div class="za-mesa"><div class="za-top">${S.her && !l.includes(S.her) ? '<span></span>' : S.fuera ? '<span>Programado</span>' : l.length ? `<button type="button" class="za-nu" data-x="lista" aria-expanded="${verLista}">${n + 1} de ${l.length}${ic('aba', 15)}</button>` : '<span>Listo</span>'}${pista()}<button type="button" class="z-ico" data-x="mueve" data-n="-1" aria-label="Anterior">${ic('izq')}</button><button type="button" class="z-ico za-sg" data-x="mueve" data-n="1" aria-label="Siguiente">${ic('izq')}</button></div><div class="za-pila">${sig[1] && !S.fuera ? '<div class="za-at a2"></div>' : ''}${sig[0] && !S.fuera ? '<div class="za-at a1"></div>' : ''}<article class="za-hoja" data-id="${h(S.cur)}">${hoja(cur)}</article><b class="za-ind izq">${ic('luego', 22)}Para después</b><b class="za-ind der">${ic('ok', 22)}Atendido</b></div></div></div>`;
  }
  /* Para después, Programado y Atendido */
  function filasDe(k) {
    if (k === 'prog') return todos().filter(a => a.prog).sort((x, y) => x.prog.f.localeCompare(y.prog.f)).map(a => ({ id: a.id, s: sello(a.de), t: a.t.replace(/ pide (una )?(recolección extra|visita)$/, ', $2').replace(/^Inspección técnica en/, 'Inspección en'), x: (a.prog.f < S.hoy ? 'Era para el ' : 'Queda para el ') + BA.largo(a.prog.f, S.hoy) + (a.prog.con ? ', con ' + BA.nom1(a.prog.con) : '') + (a.prog.txt || '') + (a.prog.ok ? ', confirmada' : ''), b: [/^cob:/.test(a.id) ? 'Abrir' : 'Cambiar el día', 'afuera'] }));
    if (k === 'luego') return todos().filter(a => (est(a) || {}).e === 'luego').map(pzA).concat(conv().filter(c => c.sin && (estado('conv:' + c.id, uCon(c), 1) || {}).e === 'luego').map(pzC)).map(p => { const e = S.estados.get(p.id); return { id: p.id, s: selloDe(p), t: p.t, h: e.h, x: 'Vuelve ' + vuelve(e.h) + (e.por && e.por !== S.yo && !e.m ? ', lo dejó ' + BA.nom1(e.por) : ''), b: ['Atender ahora', 'reabrir'] }; }).sort((x, y) => x.h.localeCompare(y.h));
    const W = window, l = [], b = (LOG() ? W.BQ && W.BQ.inc : S.D.b) || {}, s = (LOG() ? W.SQ : S.D.s) || {}, e = (LOG() ? W.Eco3133 && W.Eco3133.b : S.D.e) || {}, tipo = { inc: 'con', ub: 'con', dsp: 'con', at: 'flo', ext: 'cli', ptl: 'cli', otr: 'cli', fumt: 'cli', fumc: 'cli', cli: 'mer', ins: 'mer', srv: 'mer', cc62: 'mer', rev49: 'mer', eco: 'eco', ecoa: 'eco', ag: 'age', conv: 'equ' };
    S.estados.forEach((x, id) => { if (x.e !== 'listo') return; const a = av(id); if (!a && (!x.t || COB)) return; const vivo = a && (est(a) || {}).e === 'listo'; if (a && !vivo) return; l.push({ id, s: sello(tipo[id.split(':')[0]] || 'equ'), t: a ? a.t : x.t, h: String(x.en), x: (x.m || x.por === S.yo ? 'Lo atendiste ' : 'Lo atendió ' + BA.nom1(x.por) + ' ') + desde(x.en), b: vivo ? ['Volver a abrir', 'reabrir'] : null }); });
    if (window.BuzonCobros) window.BuzonCobros.atendidas().forEach(x => { const i = l.findIndex(q => q.id === x.id); if (i >= 0) l.splice(i, 1); l.push({ id: x.id, s: sello(x.de), t: x.t, h: x.h, x: x.x.replace(/\.?(»?)\.?$/, '$1') + (x.por ? '. ' + (x.por === S.yo ? 'Lo atendiste ' : 'Lo atendió ' + BA.nom1(x.por) + ' ') + desde(x.h) : ''), b: null }); });
    const ya = new Set(l.map(x => x.id));
    (b.atendidas || []).forEach(x => { if (!ya.has('inc:' + x.incId)) l.push({ id: 'inc:' + x.incId, s: sello('con'), t: x.titulo.replace(' · ', ', '), h: x.cerradaEn || x.fecha, x: [x.accion || 'Cerrada', x.cerradaPor && BA.nom1(x.cerradaPor), desde(x.cerradaEn)].filter(Boolean).join(', '), b: LOG() ? ['Ver', 'mas'] : null }); });
    (s.atendidas || []).forEach((x, i) => l.push({ id: 'at-' + i, s: sello('cli'), t: x.nombre, h: x.fecha || '', x: [x.que, x.por && BA.nom1(x.por), desde(x.fecha)].filter(Boolean).join(', ') }));
    const dicho = l.map(x => x.t); (e.items || []).forEach(x => { if (x.carpeta === 'hizo') { if (x.deshacible || !dicho.some(t => x.texto.includes(t))) l.push({ id: 'ecoh:' + x.id, s: sello('eco'), t: x.texto, h: x.en + ' 00:00', x: (x.deshecho ? 'Deshecho' : / (rechazó|aprobó): /.test(x.texto) ? 'Decidido' : 'Lo hizo Eco') + (x.aprobadoPor ? ', lo aprobó ' + BA.nom1(x.aprobadoPor) : '') + (x.porque ? '. ' + x.porque : ''), b: x.deshacible ? ['Deshacer', 'ecodes'] : null }); } else if (x.carpeta === 'apr' && x.enUso) l.push({ id: 'ecoa:' + x.id, s: sello('eco'), t: x.texto, h: x.en + ' 00:00', x: 'Eco lo aprendió y lo usa', b: ['Dejar de usarlo', 'ecodes'] }); });
    const desdeF = BA.suma(S.hoy, -14); return l.filter(x => x.h.slice(0, 10) >= desdeF).sort((x, y) => y.h.localeCompare(x.h)).slice(0, 80);
  }
  function guardados(k) { return `<div class="za-g" data-sc="g-${k}">${filasDe(k).map(p => `<div class="za-gf" data-k="g-${h(p.id)}">${p.s}<span><strong>${h(p.t)}</strong><small>${h(p.x)}</small></span>${p.b ? `<button type="button" class="z-sec" data-x="${p.b[1]}" data-i="${h(p.id)}"${S.haciendo ? ' disabled' : ''}>${p.b[0]}</button>` : ''}</div>`).join('') || `<p class="z-vacio">${k === 'prog' ? 'Nada programado todavía.' : k === 'luego' ? 'No has dejado nada para después.' : 'Todavía no se ha atendido nada.'}</p>`}</div>`; }
  function pestanas() {
    const pr = filasDe('prog').length, o = [['cola', 'Por atender', todoPend().length]]; if (BM.disponible() && !solo()) o.push(['conv', 'Conversaciones', BM.sinLeer()]); o.push(['luego', 'Para después', filasDe('luego').length]); if ((S.log && S.pag) || pr) o.push(['prog', 'Programado', pr]); o.push(['listo', 'Atendido', 0]);
    return seg('ver', o, S.ver);
  }
  function filtros() {
    const l = todoPend(), F = [['pag', 'Pagos'], ['efe', 'En efectivo'], ['ayu', 'Piden ayuda'], ['fac', 'Facturas'], ['men', 'Mensajes'], ['con', 'Conductores'], ['flo', 'Flota'], ['rut', 'Rutas'], ['cli', 'Clientes'], ['mer', 'Mercadeo'], ['eco', 'Eco'], ['age', 'Agenda'], ['equ', 'Equipo']].map(f => f.concat(l.filter(p => p.de === f[0]).length)).concat([['mio', 'Lo mío', l.filter(mio).length]]);
    return `<div class="z-fu">${seg('fu', [['', 'Todo', l.length], ...F.filter(f => f[2] || S.filtro === f[0])], S.filtro)}<label class="z-busca">${ic('buscar', 16)}<input type="search" data-foco="q" data-q placeholder="Buscar cliente o folio" aria-label="Buscar cliente o folio" value="${h(S.q)}"></label></div>`;
  }
  const cabeza = () => `<div class="z-tit"><h2 id="buzon-titulo">Buzón</h2><p>${resumen()}</p></div>${pestanas()}<div class="z-cd">${BM.disponible() && !solo() ? `<button type="button" class="z-pri" data-x="nuevo">${ic('mas', 16)}Nuevo</button>` : ''}<button type="button" class="z-ico" data-x="cerrar" aria-label="Cerrar buzón">${ic('x')}</button></div>`;
  const vista = () => `<div class="z-velo" data-x="cerrar"></div><section class="za" aria-labelledby="buzon-titulo"><div class="z-cab">${cabeza()}</div>${S.falla ? `<div class="z-falla" role="status">${hayDatos() ? 'Se muestran los últimos datos.' : 'No se pudo consultar el buzón.'} <button type="button" class="z-lk" data-x="reintentar">Reintentar</button></div>` : ''}${S.pag && S.ver === 'cola' && !S.her && !(solo() && !todoPend().length) ? filtros() : ''}${S.ver === 'cola' ? cola() : S.ver === 'conv' ? '<div class="za-bm buzon-panel bm-modo"></div>' : guardados(S.ver)}</section>`;

  /* ── ventanas pequeñas ── */
  function capa() {
    const c = S.capa; if (!c) return ''; let x = '';
    if (c.t === 'nota') { const o = c.acc.horario; x = `<h3>${h(o ? 'Proponer otro horario' : c.acc.t)}</h3><p>${h(o ? 'Le llega a quien organizó la reunión.' : c.acc.pide + '.')}</p>${o ? `<div class="z-dos"><label class="z-cam">Día<input class="z-in" type="date" data-nf min="${S.hoy}" value="${h(c.f)}"></label><label class="z-cam">Hora<input class="z-in" type="time" data-nh value="${h(c.h)}"></label></div>` : ''}${c.acc.listas ? `<div class="z-rap">${c.acc.listas.map((r, i) => `<button type="button" data-x="frase" data-n="${i}">${h(r[0])}</button>`).join('')}</div>` : ''}<textarea class="z-in z-ta" data-foco="nota" data-nota maxlength="500" aria-label="${h(c.acc.pide)}" placeholder="${o ? 'Nota (opcional)' : ''}">${h(c.n || '')}</textarea><footer><button type="button" class="z-sec" data-x="capano">Cancelar</button><button type="button" class="z-pri" data-x="hacernota">${h(o ? 'Enviar propuesta' : c.acc.t)}</button></footer>`; }
    if (c.t === 'act') {
      const B = host.base(), G = Object.values((B && B.personas) || {}).filter(p => p.activa && p.id !== B.usuario.id && p.cargo !== 'operador').sort((p, q) => p.n.localeCompare(q.n)), F = [[S.hoy, 'Hoy'], [BA.suma(S.hoy, 1), 'Mañana']]; for (let f = BA.suma(S.hoy, 2); F.length < 7; f = BA.suma(f, 1)) if (new Date(f + 'T12:00:00Z').getUTCDay()) F.push([f, BA.cap(BA.largo(f, S.hoy))]);
      x = `<h3>Pasárselo a alguien</h3><p>Le llega a su Agenda y tú ves cuando la termina.</p><label class="z-cam">Qué hay que hacer<input class="z-in" data-foco="aq" data-aq maxlength="200" value="${h(c.q)}"></label><div class="z-dos"><label class="z-cam">Para<select class="z-in" data-ap>${G.map(p => `<option value="${h(p.id)}"${p.id === c.p ? ' selected' : ''}>${h(p.n)}</option>`).join('')}</select></label><label class="z-cam">Para cuándo<select class="z-in" data-af>${F.map(f => `<option value="${f[0]}"${f[0] === (c.f || F[1][0]) ? ' selected' : ''}>${h(f[1])}</option>`).join('')}</select></label></div><footer><button type="button" class="z-sec" data-x="capano">Cancelar</button><button type="button" class="z-pri" data-x="creaact"${G.length ? '' : ' disabled'}>Pasar</button></footer>`;
    }
    return `<div class="z-capa" data-x="capano"><div class="z-caja" role="dialog" aria-modal="true">${x}</div></div>`;
  }

  /* ── pintar conservando lo que se escribe y moviendo lo que cambió de lugar ── */
  function pinta(op = {}) {
    if (!raiz) return; if (S.capa) document.querySelectorAll('.z-av').forEach(e => e.remove()); const cuerpo = raiz.querySelector('.za-bm');
    if (S.ver === 'conv' && cuerpo && cuerpo.firstChild && !op.arma) { cabezal(); host.contador(); return; }   // no tocar lo que se está escribiendo
    const a = document.activeElement, foco = a && raiz.contains(a) ? a.dataset.foco : '', cur = foco && 'selectionStart' in a && a.type !== 'date' ? [a.selectionStart, a.selectionEnd] : null, R = {}, Sc = {}, ya = !!raiz.firstChild, habia = !!raiz.querySelector('.z-capa');
    raiz.querySelectorAll('[data-k]').forEach(e => { const r = e.getBoundingClientRect(); if (r.width) R[e.dataset.k] = r; }); raiz.querySelectorAll('[data-sc]').forEach(e => { Sc[e.dataset.sc] = e.scrollTop; });
    if (cuerpo && cuerpo.firstChild) cuerpo.firstChild.remove(); soltarMapa();
    raiz.className = 'bz3' + (S.pag ? ' pag' : ''); raiz.innerHTML = vista() + capa();
    raiz.querySelectorAll('[data-sc]').forEach(e => { const k = e.dataset.sc; e.scrollTop = k in Sc && !op.arriba ? Sc[k] : k === 'rail' && k in Sc ? Sc[k] : 0; });
    if (foco || op.foco) { const n = raiz.querySelector(`[data-foco="${CSS.escape(op.foco || foco)}"]`); if (n) { n.focus({ preventScroll: true }); if (cur && !op.foco) try { n.setSelectionRange(cur[0], cur[1]); } catch { } } }
    raiz.querySelectorAll('textarea').forEach(alto); pastillas(); const mov = !quieto() && ya;
    if (mov) raiz.querySelectorAll('[data-k]').forEach(e => { const r = e.getBoundingClientRect(), o = R[e.dataset.k]; if (!r.width) return; if (!o) { if (!op.sinEntrada) e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: SUA }); return; } const x = o.left - r.left, y = o.top - r.top; if (Math.abs(x) + Math.abs(y) > 2 && Math.abs(y) < 1600) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 480, easing: SUA }); });
    if (mov && S.capa && !habia) { raiz.querySelector('.z-capa').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); raiz.querySelector('.z-caja').animate([{ transform: 'translateY(26px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: SUA }); }
    despues(mov); host.contador(); if (LOG()) contarMenu();
  }
  const cabezal = () => { raiz.querySelector('.z-cab').innerHTML = cabeza(); pastillas(); };
  function despues(mov) {
    const r = raiz, e = r.querySelector('.za-pila .za-hoja');
    if (S.ver === 'conv') { const z = r.querySelector('.za-bm'); z.append(BM.nodo()); BM.alMostrar(); return; }
    if (S.ver !== 'cola') return; if (S.her) return herramienta(r.querySelector('#bq38-det')); const p = pieza(S.cur), a = p && p.a;
    if (e && !S.fuera) arrastre(e); if (a) { montaPrueba(a); if (a.hilo && !S.hilos[a.id]) { S.hilos[a.id] = []; lee('api_dspHilo', a.hilo.conductor, a.hilo.fecha).then(x => { S.hilos[a.id] = x.mensajes || (x.hilo && x.hilo.mensajes) || []; if (S.cur === a.id && !escribe()) pinta({ sinEntrada: 1 }); }, () => { }); } }
    const fi = r.querySelector('.za-lis [data-x="ir"][aria-pressed=true]'), li = fi && fi.closest('.za-lis'); if (li) { const y1 = fi.getBoundingClientRect(), y2 = li.getBoundingClientRect(); if (y1.top < y2.top || y1.bottom > y2.bottom) li.scrollTo({ top: li.scrollTop + y1.top - y2.top - (y2.height - y1.height) / 2, behavior: mov ? 'smooth' : 'auto' }); }
    if (golpe) { const g = r.querySelector(`[data-seg="ver"] [data-seg-v="${golpe}"]`); golpe = ''; if (g && mov) g.animate([{ transform: 'none' }, { transform: 'scale(1.16)', color: '#00792f' }, { transform: 'none' }], { duration: 460, delay: 470, easing: SUA }); }
    const pi = r.querySelector('.za-pista'); if (pi) recorrer(pi);
    if (e && mov && salida) {
      e.animate(salida === 'sube' ? [{ transform: 'translateY(-14px) scale(.965)' }, { transform: 'none' }] : [{ transform: `translateX(${salida * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: SUA }); const zp = e.querySelector('.zp'); if (zp) zp.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 620, delay: 60, easing: SUA, fill: 'backwards' });
      e.querySelectorAll('.za-in>*:not(.zp)').forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 40 + i * 45, easing: SUA, fill: 'backwards' }));
    } salida = '';
  }
  function pastillas() {
    raiz.querySelectorAll('.z-seg').forEach(s => { const i = s.firstChild, b = s.querySelector('[aria-pressed=true]'), k = s.dataset.seg; if (!b) { i.style.opacity = 0; return; } const n = { x: b.offsetLeft, w: b.offsetWidth }, o = PIL[k] || n; PIL[k] = n; i.style.width = n.w + 'px'; i.style.transform = `translateX(${n.x}px)`; if (s.scrollWidth > s.clientWidth) s.scrollLeft = n.x - (s.clientWidth - n.w) / 2; if (!quieto() && (o.x !== n.x || o.w !== n.w)) i.animate([{ transform: `translateX(${o.x}px)`, width: o.w + 'px' }, { transform: `translateX(${n.x}px)`, width: n.w + 'px' }], { duration: 440, easing: SUA }); });
  }
  function alto(t) { t.style.height = 'auto'; t.style.height = Math.min(130, Math.max(t.classList.contains('z-ta') ? 84 : 42, t.scrollHeight + 2)) + 'px'; }
  const escribe = () => { const a = document.activeElement; return !!(raiz && a && raiz.contains(a) && /TEXTAREA|INPUT|SELECT/.test(a.tagName)); };
  /* llegó algo nuevo: se repinta si no estorba */
  function novedad() { if (!host) return; if (window.BuzonCobros && window.contarBuzon) { window.contarBuzon(); MK.pintarMenu(); } host.contador(); if (S.listo && LOG()) contarMenu(); host.anunciar(); if (raiz && S.abierto && !ocupado && !S.capa && !S.haciendo && !(S.her && escribe())) pinta({ sinEntrada: 1 }); }

  /* ── avisito de abajo, con «Deshacer» ── */
  function aviso(t, des) {
    clearTimeout(avisoT); document.querySelectorAll('.z-av').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'bz3 z-av'; e.setAttribute('role', 'status'); e.innerHTML = `<span>${h(t)}</span>${des ? '<button type="button">Deshacer</button>' : ''}`;
    if (des) e.querySelector('button').onclick = () => { e.remove(); des(); }; (casa && casa.open ? casa : document.body).append(e); if (!quieto()) e.animate([{ transform: 'translate(-50%,24px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 320, easing: SUA }); avisoT = setTimeout(() => e.remove(), des ? 7000 : 4500);
  }

  /* ── guardar en qué quedó ── */
  const queda = p => ({ clave: p.id, firma: p.a ? p.a.firma : uCon(p.c), titulo: p.a ? p.a.t : '', de: p.a ? p.a.quien : '' });
  function pon(l, e, hasta) {
    const antes = l.map(p => [p.id, S.estados.get(p.id)]), en = ahora();
    l.forEach(p => { const q = queda(p); if (e) S.estados.set(p.id, { k: p.id, e, f: q.firma, h: hasta || '', t: /^(ag|conv):/.test(p.id) ? '' : q.titulo, por: S.yo, en, m: /^(ag|conv):/.test(p.id) ? 1 : 0, va: 1 }); else S.estados.delete(p.id); });
    const lista = l.map(p => ({ ...queda(p), estado: e, hasta: hasta || '' })), partes = []; for (let i = 0; i < lista.length; i += 80) partes.push(lista.slice(i, i + 80));
    return Promise.all(partes.map(x => llama('api_buzonEstado', { accion: 'poner', lista: x }))).then(() => { l.forEach(p => { const x = S.estados.get(p.id); if (x) delete x.va; }); }, er => { antes.forEach(([k, v]) => { if (v) S.estados.set(k, v); else S.estados.delete(k); }); l.forEach(p => { delete S.ido[p.id]; }); aviso('No se guardó. ' + er.message); novedad(); throw er; });
  }
  /* cerrar de verdad lo que también tiene su propio cierre: espera a que pase el «Deshacer» */
  function cierraLuego(a) { if (!a.cierra) return; const t = setTimeout(() => cierraYa(a.id), 7200); cierres.set(a.id, { t, fn: a.cierra }); }
  function cierraYa(id) { const c = cierres.get(id); if (!c) return; clearTimeout(c.t); cierres.delete(id); Promise.resolve().then(c.fn).then(() => tras(), () => { }); }
  function noCierres(id) { const c = cierres.get(id); if (c) { clearTimeout(c.t); cierres.delete(id); } }
  /* después de un cambio real, los datos se vuelven a pedir */
  let trasT = 0; function tras() { clearTimeout(trasT); trasT = setTimeout(() => { S.enD = 0; if (LOG() && window.Eco3133) lee('api_ecoBandeja').then(r => { window.Eco3133.b = r; S.sucio = true; novedad(); }, () => { }); Promise.resolve(S.pidiendo).then(() => { S.enD = 0; refrescar(true); }); }, 500); }

  function termina(id, e, txt, op = {}) {
    const p = pieza(id); if (!p || ocupado) return; const hasta = e === 'luego' ? op.hasta || manana() : '', antes = S.estados.get(id), eraSin = p.c && p.c.sin;
    if (p.c) { S.vuelto.delete(id); if (e === 'listo') BM.leida(p.c.id); else pon([p], 'luego', hasta).catch(() => { }); }
    else if (e === 'prog') S.ido[id] = { f: p.a.firma, e: 'prog' };
    else { pon([p], e, hasta).catch(() => { }); if (e === 'listo') { if (op.real) S.ido[id] = { f: p.a.firma, e: 'listo' }; else cierraLuego(p.a); } }
    const puede = !op.real || op.deshace, des = puede ? async () => {
      noCierres(id); delete S.ido[id]; try { if (op.deshace) { await op.deshace(); tras(); } if (p.c) { if (e === 'listo') { if (eraSin) S.vuelto.add(id); } else await pon([p], ''); } else if (e !== 'prog') await pon([p], ''); } catch (er) { aviso(er.message); }
      S.sucio = true; S.ver = 'cola'; S.cur = id; S.fuera = ''; alinear(); salida = -1; pinta(); } : null;
    aviso(txt || (e === 'luego' ? ('Vuelve ' + vuelve(hasta) + '.').replace('..', '.') : 'Atendido.'), des);
    if (S.ver !== 'cola' || !raiz) return novedad();
    const s = S.cur === id ? '' : S.cur; volar(e, soltada, () => { soltada = 0; golpe = e === 'listo' && p.c ? '' : e; const li = pend().map(x => x.id), en = S.orden.slice(S.orden.indexOf(id) + 1).filter(x => li.includes(x))[0]; if (S.fuera) { S.fuera = ''; S.ver = 'prog'; } S.her = ''; S.cur = pide || s || en || ''; pide = ''; alinear(); salida = 'sube'; pinta({ sinEntrada: 1 }); });
  }
  /* hacer lo que el aviso pide, con las funciones de siempre */
  async function hacer(a, n, nota, f, hr) {
    const x = a.acc[n]; if (S.haciendo) return; if (x.abre) { if (!S.pag) cerrar(true); return x.abre(); } if (x.pide && nota === undefined) { S.capa = { t: 'nota', i: a.id, cual: n, acc: x, f: (x.horario || [])[0], h: (x.horario || [])[1], n: '' }; return pinta({ foco: 'nota' }); }
    S.haciendo = a.id + ':' + n; pinta({ sinEntrada: 1 });
    try {
      const r = await x.va(diaDe(a), rutaDe(a), nota, a.elige ? S.quien[a.id] || a.elige.v : '', f, hr); S.haciendo = ''; tras();
      if (!r.est) { S.ido[a.id] = undefined; delete S.ido[a.id]; a.prog = null; S.fuera = ''; S.cur = a.id; aviso(r.hecho); return pinta(); }
      if (r.est === 'sigue') { aviso(r.hecho); return pinta(); }
      if (S.cur === a.id && raiz) pinta({ sinEntrada: 1 }); termina(a.id, r.est, r.hecho, { real: 1, deshace: r.deshace });
    } catch (e) { S.haciendo = ''; aviso(e.message || 'No se pudo guardar.'); pinta({ sinEntrada: 1 }); }
  }
  async function responder(a) {
    const t = (S.borr[a.id] || '').trim(), z = raiz.querySelector('[data-responder] textarea'); if (!t) { if (z) z.focus(); return; } if (S.haciendo) return;
    S.haciendo = a.id + ':r'; pinta({ sinEntrada: 1 });
    try {
      const r = await a.escribe.va(t); S.haciendo = ''; S.borr[a.id] = ''; tras(); const yo = { yo: 1, q: 'Tú', h: ahora(), t };
      if (r.dice) { (S.dice[a.id] = S.dice[a.id] || []).push(yo, { q: a.quien, h: ahora(), t: r.dice }); if (r.est === 'sigue') return pinta(); }
      if (r.est === 'sigue') { (S.dice[a.id] = S.dice[a.id] || []).push(yo); aviso(r.hecho); return pinta(); }
      termina(a.id, r.est, r.hecho, { real: 1 });
    } catch (e) { S.haciendo = ''; aviso(e.message || 'No se envió.'); pinta({ sinEntrada: 1 }); }
  }

  /* ── todas las herramientas de Logística, dentro de la hoja ── */
  function herramientas(id) {
    if (/^cob:/.test(id)) { const a = av(id); if (!S.pag) cerrar(true); return a.cuenta ? window.abrirCuenta(a.cuenta) : MK.ir('pagos'); }
    if (/^eco:T/.test(id) && window.EcoUI && window.EcoUI.abrirBuzon) { cerrar(); return window.EcoUI.abrirBuzon(id); }
    if (/^rev49/.test(id) && typeof window.s49Revision_ === 'function') { cerrar(); return window.s49Revision_(); }
    if (!LOG()) { const u = 'Logistica.html#buzon=' + encodeURIComponent(id); cerrar(true); const A = window.EcovsaAurora; if (!(A && A.abrirRuta && A.abrirRuta(u))) location.assign(u); return; }
    if (!S.pag) cerrar(true); S.her = id; S.ver = 'cola'; S.cur = id;
    if (window.EcovsaAgendaPantallas && window.EcovsaAgendaPantallas.mostrarBandeja(id)) return; if (typeof window.bq38Ir_ === 'function') window.bq38Ir_(id);
  }
  function herramienta(z) {
    if (!z) return; const W = window; W.BQ.sel = S.her; if (W.BN48) W.BN48.det = true; try { if (/^(ext|ins|cli):/.test(S.her)) W.SQ_AB = S.her; z.innerHTML = W.bn48Det_(); if (W.mkIconos_) W.mkIconos_(z); W.bq38Despues_(); } catch (e) { console.error(e); z.textContent = 'No se pudo abrir. Vuelve a la hoja.'; }
  }
  /* Logística pide pintar su Bandeja: aquí se pinta el Buzón */
  function enLogistica() {
    const W = window, P = document.getElementById('pantalla-solicitudes'); if (!P || !S.listo || !LOG()) return false; let z = P.querySelector('.bzp'); const det = document.getElementById('bq38-det'), vieja = document.getElementById('bq38');
    if (det && raiz && raiz.contains(det) && escribe()) return true;
    if (!z) { z = document.createElement('div'); z.className = 'bzp'; P.append(z); } P.classList.add('con-bzp'); if (vieja) vieja.textContent = ''; S.sucio = true;
    const A = W.EcovsaAgendaPantallas, k = String((W.BQ && W.BQ.sel) || ''), f = W.BQ && W.BQ.f, nuevo = !S.pag || !raiz || !z.contains(raiz); if (A && A.encabezar) A.encabezar();
    if (nuevo) { if (S.abierto) { S.pag = false; cerrar(true); } if (raiz) raiz.remove(); quitarMapa(); montar(z); Object.assign(S, { pag: true, abierto: true, capa: null, fuera: '', ver: 'cola', orden: [], cur: '', q: '', filtro: '' }); }
    if (W.BN48 && W.BN48.car === 'eco') { S.filtro = 'eco'; W.BN48.car = ''; }
    if (f === 'prog' || f === 'aten') { S.ver = f === 'prog' ? 'prog' : 'listo'; W.BQ.f = 'todo'; }
    if (S.her && !k && !nuevo) { S.her = S.fuera = ''; alinear(); salida = 'sube'; }   // se resolvió con sus herramientas: sigue la próxima
    else if (k && S.her) S.her = k; else if (k || S.espera) elige(k || S.espera);
    if (!nuevo && (ocupado || S.capa || S.haciendo)) return true; alinear(); pinta({ sinEntrada: 1 });
    if (nuevo) { if (!quieto()) raiz.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SUA }); refrescar(); } return true;
  }
  /* algo que se abrió desde otra parte de Logística: su hoja, o sus herramientas si ya no está pendiente */
  function elige(k) { const p = pieza(k); S.espera = ''; if (!p && !hayDatos()) { S.espera = k; return; } S.ver = 'cola'; if (!p) { S.her = k; return; } if (window.BQ) window.BQ.sel = ''; S.filtro = S.q = ''; S.cur = k; S.fuera = p.a && (p.a.prog || est(p.a)) ? k : ''; }

  /* ── tocar ── */
  const irA = v => { const o = ['cola', 'conv', 'luego', 'prog', 'listo'], d = o.indexOf(v) - o.indexOf(S.ver); if (!d) return; document.querySelectorAll('.z-av').forEach(e => { if (!e.querySelector('button')) e.remove(); }); S.ver = v; S.her = S.fuera = ''; verLista = false; S.seguro = 0; pinta({ sinEntrada: 1, arma: 1 }); const c = raiz.querySelector('.za > :last-child'); if (!quieto()) c.animate([{ transform: `translateX(${d > 0 ? 70 : -70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: SUA }); };
  const X = {
    cerrar: () => cerrar(), capano(b, e) { if (b.classList.contains('z-capa') && e.target !== b) return; S.capa = null; pinta(); }, reintentar() { S.falla = ''; S.enD = 0; refrescar(true); pinta(); },
    seg(b) { const s = b.parentElement.dataset.seg, v = b.dataset.segV; if (s === 'ver') return irA(v); if (s === 'mot') S.mot = +v; if (s === 'fu') { S.filtro = v; S.cur = ''; S.fuera = ''; } if (s === 'rt') { const a = av(S.cur); S.ruta[a.id + diaDe(a).f] = v; } pinta({ sinEntrada: 1 }); },
    lista() { verLista = !verLista; pinta({ sinEntrada: 1 }); }, ir(b) { verLista = false; const l = pend().map(p => p.id); vaA(b.dataset.i, l.indexOf(b.dataset.i) > l.indexOf(S.cur) ? 1 : -1); }, mueve(b) { const l = pend().map(p => p.id), n = +b.dataset.n; if (l.length) vaA(l[(l.indexOf(S.cur) + n + l.length) % l.length], n); },
    todo0() { S.filtro = S.q = ''; pinta(); }, irconv: () => irA('conv'), nuevo() { if (S.ver !== 'conv') irA('conv'); BM.nuevo(); }, todo(b) { BM.abrir(b.dataset.i); irA('conv'); }, adj(b) { const c = chat(S.cur); if (c) BM.verAdjunto(b.dataset.i, c.id); },
    dia(b) { S.dia[S.cur] = +b.dataset.n; pinta({ sinEntrada: 1 }); }, hacer: b => hacer(av(S.cur), +b.dataset.n), hacernota() { const c = S.capa, n = (c.n || '').trim(), i = raiz.querySelector('[data-nota]'); if (!c.acc.horario && n.length < (c.acc.min || 3)) { i.focus(); return; } if (c.acc.horario && !(c.f && c.h)) return; S.capa = null; hacer(av(c.i), c.cual, n, c.f, c.h); },
    rapida(b) { const a = av(S.cur), r = a.escribe.listas[+b.dataset.n]; S.borr[a.id] = r[1]; pinta({ sinEntrada: 1, foco: 'esc-' + a.id }); const z = raiz.querySelector('[data-responder] textarea'); if (z) z.setSelectionRange(z.value.length, z.value.length); },
    frase(b) { S.capa.n = S.capa.acc.listas[+b.dataset.n][1]; pinta({ foco: 'nota' }); }, listo: () => termina(S.cur, 'listo'), luego: () => termina(S.cur, 'luego'),
    pasar() { const p = pieza(S.cur); S.capa = { t: 'act', q: p.t.slice(0, 200), i: S.cur }; pinta(); },
    async creaact() { const c = S.capa, p = pieza(c.i), q = (c.q || '').trim(), para = raiz.querySelector('[data-ap]').value, f = raiz.querySelector('[data-af]').value, b = raiz.querySelector('[data-x=creaact]'); if (!q) return raiz.querySelector('[data-aq]').focus(); b.disabled = true; b.textContent = 'Pasando…'; c.intento = c.intento || 'bz-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { await llama('api_agendaEquipo', { accion: 'crear', intento: c.intento, datos: { para, t: q, d: p.a ? [p.a.x].concat((p.a.datos || []).map(d => d[0] + ': ' + d[1])).filter(Boolean).join('\n').slice(0, 4000) : '', ref: (p.a && p.a.ref) || '', f, h: '', prio: p.urg ? 'urgente' : 'normal', tipo: 'tarea' } }); S.capa = null; pinta({ sinEntrada: 1 }); host.actualizar(); const fin2 = (i, e, t) => p.a && p.a.sinListo ? aviso(t.replace(/\.$/, '') + '. Aquí sigue hasta que se registre.') : termina(i, e, t); fin2(c.i, 'listo', 'Se lo pasaste a ' + BM.persona(para).n + ' para ' + (f === S.hoy ? 'hoy' : BA.dias(S.hoy, f) === 1 ? 'mañana' : 'el ' + BA.largo(f, S.hoy)) + '.'); } catch (e) { b.disabled = false; b.textContent = 'Pasar'; aviso(e.message); } },
    async reabrir(b) { const p = pieza(b.dataset.i); if (!p) return; noCierres(p.id); delete S.ido[p.id]; pon([p], '').catch(() => { }); S.sucio = true; S.ver = 'cola'; S.cur = p.id; alinear(); salida = -1; pinta(); },
    afuera(b) { S.ver = 'cola'; S.fuera = S.cur = b.dataset.i; salida = 1; pinta(); }, defuera() { S.fuera = ''; S.ver = 'cola'; irA('prog'); },
    todolisto() { const l = pend().filter(p => !(p.a && p.a.sinListo)); if (!S.seguro) { S.seguro = 1; setTimeout(() => { if (S.seguro) { S.seguro = 0; if (raiz && S.ver === 'cola') pinta({ sinEntrada: 1 }); } }, 5000); return pinta({ sinEntrada: 1 }); } S.seguro = 0; const A = l.filter(p => p.a), C = l.filter(p => p.c); C.forEach(p => { S.vuelto.delete(p.id); BM.leida(p.c.id); }); if (A.length) pon(A, 'listo').catch(() => { }); aviso(BA.uno(l.length, 'cosa quedó atendida', 'cosas quedaron atendidas') + '.', () => { if (A.length) pon(A, '').catch(() => { }); C.forEach(p => S.vuelto.add(p.id)); alinear(); pinta(); }); pinta(); },
    mas: b => herramientas(b.dataset.i), deher() { S.her = ''; if (window.BQ) window.BQ.sel = ''; const p = pieza(S.cur); if (p && p.a && (p.a.prog || est(p.a))) S.fuera = p.id; else if (!p) S.cur = ''; alinear(); salida = -1; pinta({ sinEntrada: 1 }); }, act() { const a = av(S.cur); cerrar(); host.ir(a.dest); }, agenda() { cerrar(); host.ir(''); }, nuevaact() { cerrar(); host.ir('#nuevo'); }, hist() { window.DSP.hist.abrir(); },
    async ecodes(b) { const id = b.dataset.i.replace(/^eco[ha]:/, ''); if (b.dataset.va !== '1') { b.dataset.va = '1'; b.textContent = 'Toca otra vez'; setTimeout(() => { if (b.isConnected && !b.disabled) { b.dataset.va = ''; b.textContent = 'Deshacer'; } }, 4000); return; } b.disabled = true; b.textContent = 'Guardando…'; try { await llama('api_asisDeshacer', id); aviso('Volvió como estaba.'); tras(); } catch (e) { aviso(e.message); b.disabled = false; b.textContent = 'Deshacer'; } }
  };
  function vaA(id, lado) { if (!id || id === S.cur) return; if (ocupado) { pide = id; return; } S.cur = id; S.fuera = S.her = ''; S.mot = 0; salida = lado; pinta({ arriba: 1 }); }

  /* la hoja decidida se va a la pestaña donde queda guardada; si la arrastraste, sigue tu mano */
  function volar(e_, tiro, listo) {
    const r = raiz, e = r && r.querySelector('.za-pila .za-hoja'); if (!e || quieto()) return listo(); ocupado = true;
    const fin_ = () => { ocupado = false; listo(); }, a = r.querySelector('.a1'), z = r.querySelector('.a2'), t = tiro ? 0 : 230;
    if (a) a.animate([{ transform: 'translateY(-14px) scale(.965)' }, { transform: 'none' }], { duration: 420, delay: t, easing: SUA, fill: 'forwards' }); if (z) z.animate([{ transform: 'translateY(-26px) scale(.93)' }, { transform: 'translateY(-14px) scale(.965)' }], { duration: 420, delay: t, easing: SUA, fill: 'forwards' });
    if (tiro) { e.animate([{ transform: e.style.transform || 'none', opacity: 1 }, { transform: `translateX(${tiro > 0 ? 115 : -115}%) rotate(${tiro > 0 ? 7 : -7}deg)`, opacity: 0 }], { duration: 330, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); setTimeout(fin_, 330); return; }
    const s = document.createElement('div'); s.className = 'za-sello ' + e_; s.innerHTML = `<span>${ic(e_ === 'luego' ? 'luego' : 'ok', 40)}</span>`; e.append(s); s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, fill: 'forwards' }); s.firstChild.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.12)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: SUA });
    const d = r.querySelector(`[data-seg="ver"] [data-seg-v="${e_}"]`) || r.querySelector('[data-seg="ver"] [data-seg-v="listo"]'), g = d.closest('.z-seg').getBoundingClientRect(), q = d.getBoundingClientRect(), w = e.getBoundingClientRect(), x = Math.max(g.left + 20, Math.min(g.right - 20, q.left + q.width / 2)) - (w.left + w.width / 2), y = q.top + q.height / 2 - (w.top + w.height / 2);
    setTimeout(() => {
      if (!e.isConnected) return fin_();
      const c = document.createElement('div'); c.className = 'bz3 z-copia'; c.append(e.cloneNode(true)); Object.assign(c.style, { left: w.left + 'px', top: w.top + 'px', width: w.width + 'px', height: w.height + 'px' }); const zs = c.querySelector('.za-sello'); if (zs) zs.style.opacity = 1; (casa && casa.open ? casa : document.body).append(c); fin_();
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * .35}px,${y * .3 + 26}px) scale(.62)`, opacity: 1, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.05)`, opacity: .5 }], { duration: 540, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' }); setTimeout(() => c.remove(), 540);
    }, 260);
  }
  /* la hoja se arrastra: a la derecha queda atendida, a la izquierda para después */
  function arrastre(e) {
    if (!S.cur) return; let x0, y0, on = 0, dx = 0, id; const ii = e.parentElement.querySelector('.izq'), dd = e.parentElement.querySelector('.der');
    e.addEventListener('pointerdown', v => { if (v.button || S.haciendo || v.target.closest('button,textarea,input,select,label,.z-seg,.zp-l,a')) return; x0 = v.clientX; y0 = v.clientY; on = 1; dx = 0; id = v.pointerId; });
    e.addEventListener('pointermove', v => { if (!on) return; dx = v.clientX - x0; if (on === 1) { if (Math.abs(v.clientY - y0) > 12 && Math.abs(dx) < 12) { on = 0; return; } if (Math.abs(dx) < 10) return; on = 2; e.setPointerCapture(id); e.classList.add('va'); } e.style.transform = `translateX(${dx}px) rotate(${dx / 90}deg)`; const o = Math.min(1, Math.abs(dx) / 130); dd.style.opacity = dx > 0 ? o : 0; ii.style.opacity = dx < 0 ? o : 0; });
    const suelta = () => { if (on !== 2) { on = 0; return; } on = 0; e.classList.remove('va'); dd.style.opacity = ii.style.opacity = 0; if (dx > 130 && (av(S.cur) || {}).sinListo) aviso('Un pago se registra o se rechaza; así el cliente sabe en qué quedó.'); else if (Math.abs(dx) > 130) { soltada = dx; return termina(S.cur, dx > 0 ? 'listo' : 'luego'); } const de = e.style.transform; e.style.transform = ''; e.animate([{ transform: de }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' }); };
    e.addEventListener('pointerup', suelta); e.addEventListener('pointercancel', suelta);
  }
  function recorrer(p) {
    let on = false; const a = x => { const l = pend().map(q => q.id); let m = null, d = 1e9; raiz.querySelectorAll('.za-pista i').forEach(i => { const r = i.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - x); if (l.includes(i.dataset.p) && k < d) { d = k; m = i.dataset.p; } }); if (m && m !== S.cur) vaA(m, S.orden.indexOf(m) > S.orden.indexOf(S.cur) ? 1 : -1); };
    p.addEventListener('pointerdown', e => { on = true; e.preventDefault(); const mv = v => { if (on) a(v.clientX); }, up = () => { on = false; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); a(e.clientX); });
  }
  document.addEventListener('keydown', e => { if (!S.abierto || !raiz || !raiz.isConnected || S.capa || S.her || S.ver !== 'cola' || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName) || (S.pag && !raiz.offsetParent)) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); X.mueve({ dataset: { n: e.key === 'ArrowRight' ? 1 : -1 } }); } });

  /* ── la prueba: foto, mapa, ruta del día o agenda ── */
  const MAPA = { m: null, e: null, id: '', k: '' }; let hojaMapa;
  const punto = id => { const p = S.D.T && S.D.T.puntos && S.D.T.puntos[Number(id)]; return p && p[0] && p[1] ? p : null; };
  const base = () => { const b = S.D.T && S.D.T.base; return b && b[0] && b[1] ? b : null; };
  const km = (a, b) => Math.hypot((a[1] - b[1]) * 108.6, (a[0] - b[0]) * 110.6) * 1.32;
  function desvio(r, p) { const T = [base(), ...(r.cli || []).map(punto), base()].filter(Boolean); if (!T.length || !p) return null; if (T.length < 2) return Math.max(1, Math.round(km(T[0], p) * 2)); let m = 1e9; for (let i = 1; i < T.length; i++) m = Math.min(m, km(T[i - 1], p) + km(p, T[i]) - km(T[i - 1], T[i])); return Math.max(1, Math.round(m)); }
  function cercana(a, d) { const p = a.cli && punto(a.cli[0]); if (!p || d.rutas.length < 2 || !d.rutas[0].cli) return d.rutas.slice().sort((x, y) => (y.caben || 0) - (x.caben || 0))[0]; return d.rutas.slice().sort((x, y) => (x.caben < 1) - (y.caben < 1) || desvio(x, p) - desvio(y, p))[0]; }
  /* las rutas de cada día vienen con sus clientes en api_solLogistica */
  const conCli = r => { if (!r || r.cli) return r; const s = (LOG() ? window.SQ : S.D.s) || {}, q = (s.dias || []).flatMap(d => d.rutas).find(x => x.rutaId === r.id); return q ? { ...r, cli: q.clientes, n: q.paradas, veh: q.vehiculo } : r; };
  function prueba(a) {
    if (a.fotos && S.fotos[a.id] !== 'no') return { t: 'img', inc: a.inc, alt: 'Foto que mandó ' + BA.nom1(a.quien) }; const q = a.prueba; if (q) return q.t === 'img' && S.fotos[a.id] === 'no' ? { t: a.datos.length > 2 ? 'datos' : '' } : q;
    if (a.dias && a.cli && a.cli.some(punto)) return { t: 'dia' }; if (a.ruta && a.ruta.clientes.filter(punto).length > 1) return { t: 'ruta' }; return a.datos && a.datos.length > 2 ? { t: 'datos' } : { t: '' };
  }
  function pruebaH(a, q) {
    if (!q.t) return ''; if (q.t === 'datos') return `<div class="zp zp-dat">${lista(a.datos)}</div>`;
    if (q.t === 'img') { const f = S.fotos[a.id]; return `<div class="zp zp-img">${f ? `<button type="button" data-foto aria-label="Ver la foto completa"><img src="${h(f[S.nf || 0] || f[0])}" alt="${h(q.alt)}" draggable="false" referrerpolicy="no-referrer"></button>${f.length > 1 ? `<div class="zp-nf">${f.map((u, i) => `<button type="button" data-nf="${i}" aria-label="Foto ${i + 1}" aria-pressed="${i === (S.nf || 0)}"></button>`).join('')}</div>` : ''}${a.con ? '<button type="button" class="zp-cons" data-cons>Ver la constancia</button>' : ''}` : '<i class="zp-esp"></i>'}</div>`; }
    if (q.t === 'agenda') return `<div class="zp zp-age"><h4>${h(dia(q.f))}</h4>${agendaDe(a, q.f)}</div>`;
    return `<div class="zp zp-map"><div class="zp-pie">${pieMapa(a, q)}</div></div>`;
  }
  function agendaDe(a, f) {
    const B = host.base(), yo = B.usuario.id, l = B.actividades.filter(x => x.f === f && !x.cerrada && (x.para === yo || x.de === yo || (x.reunion && x.reunion.invitados.some(i => i.id === yo)))).sort((x, y) => (x.h || '').localeCompare(y.h || '')), o = [], H = l.filter(x => x.h).map(x => +x.h.slice(0, 2)), d = Math.max(6, Math.min(8, ...H)), t = Math.min(20, Math.max(d + 4, ...H.map(x => x + 1)));
    const linea = (x, hr) => `<div class="${x.id === a.act.id ? 'es' : ''}"><time>${h(hr ? BA.hora(hr).replace(/ .*/, '') : '')}</time><span>${h(x.t)}</span></div>`; l.filter(x => !x.h).forEach(x => o.push(linea(x, '')));
    for (let i = d, li = 0; i <= t && o.length < 9; i++) { const q = l.filter(x => x.h && +x.h.slice(0, 2) === i); q.forEach(x => o.push(linea(x, x.h))); if (q.length) li = 0; else if (!li++) o.push(`<div class="li"><time>${i % 12 || 12}:00</time><span>Libre</span></div>`); } return o.join('');
  }
  function pieMapa(a, q) {
    if (q.t === 'ubi') return q.a ? `<b>${h(q.dif)} de diferencia</b><span><i class="pu ant"></i>Punto de antes <i class="pu nue"></i>Punto nuevo</span>` : '<b>El punto que mandó</b><span>No tenía ninguno guardado</span>'; if (q.t === 'punto') return `<b>${h(q.n)}</b><span>El punto que puso Mercadeo</span>`;
    if (q.t === 'ruta') return `<b>Ruta de ${h(BA.nom1(a.quien))}</b><span>${h(BA.uno(a.ruta.paradas, 'parada', 'paradas') + ' en ' + a.ruta.vehiculo)}</span>`;
    const d = diaDe(a), r = conCli(rutaDe(a)), k = r && desvio(r, punto(a.cli.find(punto))); return `<b>${h(d.f === S.hoy ? 'Hoy' : BA.cap(BA.largo(d.f, S.hoy)))}${r && r.con ? ', con ' + h(BA.nom1(r.con)) : ''}</b><span>${r && r.cli ? h((r.n || r.cli.length) + ' paradas' + (r.veh ? ' en ' + r.veh : '') + (k ? `. Agrega unos ${k} km` : '')) : 'Todavía no hay ruta ese día'}</span>`;
  }
  function montaPrueba(a) {
    const q = prueba(a);
    if (q.t === 'img' && !S.fotos[a.id]) {
      S.fotos[a.id] = null; const t = turno, lista_ = u => { if (t !== turno) return; S.fotos[a.id] = u && u.length ? u : 'no'; if (S.cur === a.id && !escribe()) pinta({ sinEntrada: 1 }); };
      if (q.inc) lee('api_verIncidencia', q.inc).then(r => lista_((r.fotos || []).map(f => f.url).filter(u => /^https?:/.test(u))), () => lista_()); else lee('api_arcVer', q.arc).then(r => lista_([r.url]), () => lista_());
    }
    const z = raiz.querySelector('.zp-img'); if (z) z.addEventListener('click', e => { if (e.target.closest('[data-cons]')) return constancia(); const n = e.target.closest('[data-nf]'); if (n) { S.nf = +n.dataset.nf; return pinta({ sinEntrada: 1 }); } if (e.target.closest('[data-foto]')) grande(S.fotos[a.id][S.nf || 0], q.alt); });
    const c = raiz.querySelector('.zp-map'); if (c) leaflet().then(() => { if (c.isConnected) mapa(c, a, q); }, () => c.classList.add('sin'));
  }
  /* 3.168: la constancia de la visita, con el papel oficial */
  let papelC; const traePapel = () => window.Constancia ? Promise.resolve() : papelC || (papelC = new Promise((si, no) => { const s = document.createElement('script'); s.src = 'constancia.js?v=3168'; s.onload = si; s.onerror = () => { papelC = null; no(); }; document.head.append(s); }));
  async function constancia() {
    const a = av(S.cur); if (!a || !a.con) return;
    try { const [r] = await Promise.all([lee('api_verIncidencia', a.inc), traePapel()]); if (r && r.constancia) window.Constancia.ver(r.constancia, { empresa: r.empresa, linea: r.constancia.otras.length ? 'Las otras ' + r.constancia.otras.length + ' sedes tienen la suya, con la misma prueba.' : undefined, botones: [{ t: 'Volver al aviso', pri: 1 }] }); else throw 0; } catch { aviso('No se pudo abrir la constancia. Intenta otra vez.'); }
  }
  function grande(u, alt) { const d = document.createElement('dialog'); d.className = 'bz3-foto'; const i = new Image(); i.src = u; i.alt = alt; i.referrerPolicy = 'no-referrer'; d.append(i); d.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); if (!quieto()) i.animate([{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: SUA }); }
  function leaflet() {
    if (window.L && window.L.map) return Promise.resolve(); if (hojaMapa) return hojaMapa; const U = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.', c = document.createElement('link'); c.rel = 'stylesheet'; c.href = U + 'css'; document.head.append(c);
    return hojaMapa = new Promise((si, no) => { const s = document.createElement('script'); s.src = U + 'js'; s.onload = si; s.onerror = () => { hojaMapa = null; no(); }; document.head.append(s); });
  }
  /* el mapa se conserva entre pintadas para que el cambio de día se vea moverse */
  function soltarMapa() { if (MAPA.e) MAPA.e.remove(); }
  function quitarMapa() { soltarMapa(); if (MAPA.m) try { MAPA.m.remove(); } catch { } Object.assign(MAPA, { m: null, e: null, id: '', k: '' }); }
  function mapa(c, a, q) {
    const L = window.L, nuevo = MAPA.id !== a.id; if (nuevo || !MAPA.m) {
      quitarMapa(); const e = document.createElement('div'); e.className = 'zp-l'; c.prepend(e); const op = { zoomControl: false, attributionControl: true, scrollWheelZoom: false, zoomSnap: .25 };
      const m = typeof window.m36Mapa_ === 'function' ? window.m36Mapa_(e, op) : L.map(e, op); if (typeof window.m36Mapa_ !== 'function') L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m); Object.assign(MAPA, { m, e, id: a.id, k: '', capa: L.layerGroup().addTo(m) }); m.setView([8.985, -79.52], 12);
    } else c.prepend(MAPA.e);
    MAPA.m.invalidateSize(false); const r = q.t === 'dia' ? conCli(rutaDe(a)) : null, k = q.t === 'dia' ? diaDe(a).f + (r ? r.id : '') : 'x'; if (MAPA.k === k) return; MAPA.k = k; dibuja(a, q, r, nuevo);
  }
  const pinM = (p, t, cl, z) => window.L.marker(p, { keyboard: false, interactive: false, zIndexOffset: z || 0, icon: window.L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="zpin ${cl}">${t}</div>` }) }).addTo(MAPA.capa);
  function dibuja(a, q, r, nuevo) {
    const L = window.L, capa_ = MAPA.capa, m = MAPA.m, k = MAPA.k; capa_.clearLayers(); let P = [];
    if (q.t === 'ubi') { if (q.a) { L.polyline([q.a, q.b], { color: '#5d6b80', weight: 2.5, dashArray: '2 7' }).addTo(capa_); pinM(q.a, '', 'ant'); P.push(q.a); } pinM(q.b, '', 'nue'); P.push(q.b); }
    else if (q.t === 'punto') { pinM(q.p, '', 'nue'); P.push(q.p); }
    else {
      const ids = q.t === 'ruta' ? a.ruta.clientes : (r && r.cli) || [], T = ids.map(punto).filter(Boolean), N = q.t === 'dia' ? a.cli.filter(i => !ids.includes(i)).map(punto).filter(Boolean) : [], b = T.length ? base() : null;
      if (b) pinM(b, '', 'base'); ids.forEach((i, n) => { const p = punto(i), es = q.t === 'dia' && a.cli.includes(i); if (p) pinM(p, String(n + 1), 'nro' + (es ? ' nue' : ''), es ? 900 : n); }); N.forEach(p => pinM(p, '', 'nue', 950)); P = T.concat(N);
      const vuelta = b ? [b, ...T, b] : T; if (vuelta.length > 1) trazo(vuelta, l => { if (MAPA.k !== k || MAPA.capa !== capa_) return; L.polyline(l, { color: '#fff', weight: 9, opacity: .9, interactive: false }).addTo(capa_).bringToBack(); const x = L.polyline(l, { color: '#0B5394', weight: 4.5, lineJoin: 'round', interactive: false }).addTo(capa_), e = x.getElement(); if (e && e.getTotalLength && !quieto()) requestAnimationFrame(() => { const n = e.getTotalLength(); if (n) e.animate([{ strokeDasharray: `${n} ${n}`, strokeDashoffset: n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }], { duration: 1100, easing: SUA }); }); });
    }
    if (!P.length) return; const B = L.latLngBounds(P), op = { paddingTopLeft: [34, 40], paddingBottomRight: [34, cel() ? 70 : 96], maxZoom: 15 }; if (nuevo || quieto()) m.fitBounds(B, { animate: false, ...op }); else m.flyToBounds(B, { duration: .8, ...op });
  }
  /* la línea va por las calles; si no se consigue, quedan solo los puntos, nunca una recta */
  const TRZ = new Map();
  function trazo(P, listo) {
    if (window.G47 && window.G47.linea) { window.G47.linea(MAPA.capa, P, [], { listo }); return; }
    const k = P.map(p => p.join()).join(';'); if (TRZ.has(k)) return listo(TRZ.get(k)); const partes = []; for (let i = 0; i < P.length - 1; i += 25) partes.push(P.slice(i, i + 26));
    Promise.all(partes.map(x => lee('api_trazoPuntos', { puntos: x.map(p => ({ lat: p[0], lng: p[1] })) }))).then(l => { const g = l.flatMap(r => (r.trazo && r.trazo.legs) || []).flatMap(decodifica); if (g.length > 1) { TRZ.set(k, g); listo(g); } }, () => { });
  }
  function decodifica(s) { const o = []; let i = 0, la = 0, ln = 0; s = String(s || ''); const n = () => { let b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32 && i < s.length); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < s.length) { la += n(); ln += n(); o.push([la / 1e5, ln / 1e5]); } return o; }

  /* ── abrir y cerrar ── */
  function montar(z) {
    raiz = document.createElement('div');
    raiz.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || !raiz.contains(b) || b.disabled || e.target.closest('#bq38-det')) return; if (b.dataset.x !== 'capano' || b === e.target || !b.classList.contains('z-capa')) { const f = X[b.dataset.x]; if (f && !(ocupado && /^(listo|luego|hacer|pasar)$/.test(b.dataset.x))) f(b, e); } });
    raiz.addEventListener('input', e => { const d = e.target.dataset; if ('borr' in d) { S.borr[d.borr] = e.target.value; alto(e.target); } if ('q' in d) { S.q = e.target.value; S.cur = ''; pinta({ sinEntrada: 1 }); } if (S.capa) { if ('nota' in d) { S.capa.n = e.target.value; alto(e.target); } if ('aq' in d) S.capa.q = e.target.value; if ('nf' in d) S.capa.f = e.target.value; if ('nh' in d) S.capa.h = e.target.value; } });
    raiz.addEventListener('change', e => { if (e.target.dataset.quien) S.quien[e.target.dataset.quien] = e.target.value; if (S.capa && 'ap' in e.target.dataset) S.capa.p = e.target.value; if (S.capa && 'af' in e.target.dataset) S.capa.f = e.target.value; });
    raiz.addEventListener('submit', e => { const d = e.target.dataset; if (d.enviar) { e.preventDefault(); const id = d.enviar, t = (S.borr['conv:' + id] || '').trim(); if (!t) return e.target.querySelector('textarea').focus(); S.borr['conv:' + id] = ''; BM.enviarA(id, t).then(ok => { if (!ok) { S.borr['conv:' + id] = t; S.vuelto.add('conv:' + id); novedad(); } }); termina('conv:' + id, 'listo', 'Enviado a ' + chat('conv:' + id).nombre + '.', { real: 1 }); } if (d.responder) { e.preventDefault(); responder(av(d.responder)); } });
    raiz.addEventListener('keydown', e => { if (e.target.matches('.z-esc textarea') && e.key === 'Enter' && !e.shiftKey && !e.isComposing && !cel()) { e.preventDefault(); e.target.form.requestSubmit(); } });
    z.append(raiz);
  }
  const boton = () => document.getElementById('ag119b-boton');
  function abrir(id) {
    if (!S.listo) { S.alLlegar = id || ' '; return true; }   // todavía consultando: se abre al llegar
    if (S.abierto && !S.pag) { if (id) { S.ver = 'cola'; vaA(id, 1); } else cerrar(); return true; }
    const aqui = S.pag && raiz && raiz.isConnected && raiz.offsetParent, eq = aqui && COB && !id && BM.disponible(); if (!eq && aqui) { if (id && pieza(id)) { S.ver = 'cola'; vaA(id, 1); } else if (!id) aviso('Ya estás en el Buzón.'); return true; }
    if (raiz) { raiz.remove(); raiz = null; } quitarMapa(); S.pag = false; S.abierto = true; S.her = S.fuera = S.q = S.filtro = ''; S.capa = null; S.orden = []; S.ver = eq ? 'conv' : 'cola'; S.cur = ''; S.hilos = {}; verLista = false;
    casa = document.createElement('dialog'); casa.className = 'bz3-dlg'; casa.id = 'ag119b-panel'; casa.setAttribute('aria-labelledby', 'buzon-titulo'); casa.addEventListener('cancel', e => { e.preventDefault(); if (S.capa) { S.capa = null; pinta(); } else cerrar(); }); document.body.append(casa); montar(casa); casa.showModal();
    if (id && /^conv:/.test(id) && !(chat(id) && cPend(chat(id)))) { BM.abrir(id.slice(5)); S.ver = 'conv'; } else if (id && pieza(id)) S.cur = id; alinear(); pinta(); const b = boton(); if (b) b.setAttribute('aria-expanded', 'true');
    if (!quieto()) { const q = b ? b.getBoundingClientRect() : { left: innerWidth, top: 0 }, z = raiz.querySelector('.za'), w = z.getBoundingClientRect(); z.style.transformOrigin = `${q.left + 19 - w.left}px ${q.top + 18 - w.top}px`; raiz.querySelector('.z-velo').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); z.animate([{ transform: 'scale(.12)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: SUA }); setTimeout(() => { if (MAPA.m && MAPA.e.isConnected) MAPA.m.invalidateSize(false); }, 500); }
    host.actualizar(); BM.refrescar(); refrescar(true); return true;
  }
  function cerrar(ya) {
    if (!S.abierto || S.pag) return; S.abierto = false; S.her = ''; const d = casa, r = raiz; casa = raiz = null; const b = boton(); if (b) b.setAttribute('aria-expanded', 'false');
    const z = r.querySelector('.za-bm'); if (z && z.firstChild) z.firstChild.remove(); quitarMapa(); const fin_ = () => { if (d.open) d.close(); d.remove(); if (!ya && b && b.isConnected) b.focus({ preventScroll: true }); host.contador(); if (COB && MK.seccion === 'buzon') MK.repintar(); }; if (ya || quieto()) return fin_();
    r.style.pointerEvents = 'none'; r.querySelectorAll('.z-capa').forEach(x => x.remove()); r.querySelector('.z-velo').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); r.querySelector('.za').animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.12)', opacity: 0 }], { duration: 280, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); setTimeout(fin_, 280);
  }
  function limpiar() { turno++; if (window.BuzonCobros) window.BuzonCobros.recibir({}); [...cierres.keys()].forEach(k => clearTimeout(cierres.get(k).t)); cierres.clear(); clearTimeout(trasT); if (S.abierto && !S.pag) cerrar(true); if (raiz) raiz.remove(); raiz = null; quitarMapa(); TRZ.clear(); document.querySelectorAll('.z-av,.z-copia').forEach(e => e.remove()); S = vacio(); }

  /* ── al estrenar en Logística: su Bandeja pasa a ser este Buzón ── */
  let puesto = false;
  function alEstrenar() {
    if (S.alLlegar) { const id = S.alLlegar.trim(); S.alLlegar = ''; setTimeout(() => abrir(id)); }
    if (!LOG()) return; if (!puesto) { puesto = true; const W = window, vieja = W.renderSolicitudes, cuenta = W.bq38Contar_; W.renderSolicitudes = function () { return enLogistica() ? undefined : vieja.apply(this, arguments); }; W.bq38Contar_ = function () { if (!S.listo) return cuenta.apply(this, arguments); contarMenu(); }; }
    const m = /^#buzon=(.+)$/.exec(location.hash); if (m) { history.replaceState(null, '', location.pathname + location.search); const id = decodeURIComponent(m[1]); let n = 0; const t = setInterval(() => { if ((window.SQ && window.BQ && window.BQ.inc) || ++n > 40) { clearInterval(t); herramientas(id); } }, 250); } else if (window.INI_TAB === 'solicitudes') window.renderSolicitudes();
  }
  function contarMenu() { const I = window.INI; if (!I || !I.menu || !window.SQ || !(window.BQ && window.BQ.inc)) return; const P = todoPend(), ya = new Set(P.map(p => p.id)), n = P.length + (window.EcovsaAgendaEquipo ? window.EcovsaAgendaEquipo.pendientes(host.base()).filter(id => !ya.has('ag:' + id)).length : 0); /* 3.191: lo que espera en la Agenda y no está ya en el Buzón, una sola vez */ if (I.menu.bandeja !== n) { I.menu.bandeja = n; if (typeof window.pintarMenuSup_ === 'function') window.pintarMenuSup_(); } }
  addEventListener('pagehide', () => [...cierres.keys()].forEach(cierraYa));
  setInterval(() => { if (!S.listo || document.hidden) return; refrescar(); if (window.BuzonCobros && Date.now() - (S.enC || 0) > 6e4) S.enC = Date.now(), cobros().then(() => { const v = S.L; todos(); if (v !== S.L) novedad(); }, () => { }); const n = S.L; todos(); if (n !== S.L) novedad(); if (LOG()) contarMenu(); }, 5000);

  /* El Buzón del menú de Cobros es este mismo, dentro de la página */
  function enCobros(z) {
    if (!S.listo) return setTimeout(() => { if (z.isConnected) enCobros(z); }, 200); z.textContent = '';
    if (S.pag && raiz) { z.append(raiz); if (!ocupado && !S.capa && !S.haciendo) { S.sucio = true; alinear(); pinta({ sinEntrada: 1 }); } return; }
    if (S.abierto && !S.pag) return; if (raiz) raiz.remove(); quitarMapa(); z.style.setProperty('--alto', Math.round(z.getBoundingClientRect().top + scrollY + 18) + 'px'); montar(z); Object.assign(S, { pag: true, abierto: true, capa: null, fuera: '', her: '', ver: 'cola', orden: [], cur: '', q: '', filtro: '' }); alinear(); pinta({ sinEntrada: 1 });
  }
  function hecho(id, txt) { if (raiz && raiz.isConnected && S.pag && pieza(id)) { S.cur = id; termina(id, 'listo', txt, { real: 1 }); } else { S.ido[id] = { f: (av(id) || {}).firma, e: 'listo' }; aviso(txt); novedad(); } tras(); }

  window.EcovsaBuzonUno = { clientes: () => todoPend().length, enCobros, hecho,
    iniciar(x) { host = x; }, constancia, listo: () => S.listo, esperando: () => !S.listo && !S.falla, entrar() { if (!S.listo) refrescar(true); else { S.sucio = true; novedad(); } }, limpiar, abrir, cerrar, contar: () => todoPend().length + (COB && BM.disponible() ? conv().filter(c => c.sin && !c.mudo && !suyo(pzC(c))).length : 0), urgentes: () => todoPend().filter(p => p.urg).length, mensajes() { if (!raiz || !S.abierto) return; if (S.ver === 'conv') cabezal(); else if (!escribe() && !ocupado && !S.capa && !S.haciendo) pinta({ sinEntrada: 1 }); },
    paraAnunciar: () => todoPend().filter(p => p.a).map(p => ({ id: p.id, titulo: p.t, origen: /^cob:/.test(p.id) ? 'Cobros' : p.quien, urgente: !!p.urg, conductor: p.de === 'con', eco: p.de === 'eco', evento: 'bz:' + p.id + ':' + p.a.firma })), abierto: () => S.abierto && !S.pag, viendo: () => !!(raiz && S.abierto && (!S.pag || raiz.offsetParent)), aviso, todos,
    oculto(k) { const a = S.listo && av(k); return !!(a && est(a)); }, titulo: () => S.listo ? resumen() : ''
  };
})();
