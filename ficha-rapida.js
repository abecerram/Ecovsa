/* Ficha del cliente: buscar dentro del cliente, «Resumen» y anotar rápido.
   Usa los datos que la ficha ya cargó (R) y las acciones que la ficha le pasa (A). */
(function () {
  'use strict';
  var R = null, A = {}, IDX = [], EXP = null, CONT = null, ENC = null, ABRE = false, Q = { tipo: 'llamada', res: '', dias: null };
  var E = function (s) { return MK.esc(s); }, IC = function (n, s) { return MK.ic(n, s); }, $ = function (i) { return document.getElementById(i); };
  function nt(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function D(n) { return MK.dinero(n); }
  function habil(n) { var f = MK.masDias(MK.hoy, n), i = 0; while (i++ < 8 && !MK.laborable(f)) f = MK.masDias(f, 1); return f; }
  /* si ya quedó un recordatorio para más adelante, el aviso espera hasta esa fecha */
  function espera(re) { return (R.tareas || []).some(function (t) { return t.estado === 'pendiente' && t.fecha > MK.hoy && re.test(nt(t.titulo)); }); }
  function edita() { return A.edita(); }

  function estilos() {
    if ($('fr-css')) return; var s = document.createElement('style'); s.id = 'fr-css';
    s.textContent = '.fr-b{position:relative;flex:1;max-width:460px;min-width:230px;margin-left:auto}.fr-b .bx{display:flex;gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:11px;padding:0 12px;background:#fff;min-height:42px}.fr-b .bx:focus-within{border-color:var(--navy2);box-shadow:0 0 0 3px rgba(30,75,150,.14)}.fr-b .bx svg{color:var(--muted);flex:none}.fr-b input{border:0;outline:0;background:none;flex:1;min-width:0;font:500 14px Archivo,sans-serif;color:var(--ink);height:40px}.fr-b kbd{font:600 11px Archivo,sans-serif;border:1px solid var(--line);border-radius:5px;padding:1px 6px;color:var(--muted)}' +
      '.fr-r{position:absolute;right:0;top:calc(100% + 6px);width:min(560px,92vw);background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 44px rgba(10,25,50,.2);z-index:40;padding:6px;max-height:min(440px,60vh);overflow:auto;display:none}.fr-r.si{display:block}.fr-r .g{font-size:11px;letter-spacing:.7px;font-weight:700;color:var(--muted2);padding:9px 10px 3px}.fr-r .o{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:9px;cursor:pointer;min-height:42px}.fr-r .o.on{background:var(--line2)}.fr-r .o svg{color:var(--navy2);flex:none}.fr-r .o .tx{flex:1;min-width:0}.fr-r .o b{font-weight:600;font-size:13.5px;overflow-wrap:anywhere}.fr-r .o small{display:block;color:var(--muted);font-size:12px}.fr-r .o mark{background:#fff0c2;color:inherit;border-radius:3px}.fr-r .cp{flex:none}' +
      '';
    document.head.appendChild(s);
  }

  /* ── buscar dentro del cliente ── */
  function buscador() { return '<div class="fr-b" id="fr-b"><label class="bx">' + IC('buscar', 16) + '<input id="fr-q" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="fr-r" placeholder="Buscar en este cliente" aria-label="Buscar en este cliente"><kbd>/</kbd></label><div class="fr-r" id="fr-r" role="listbox"></div></div>'; }
  function indice() {
    var c = R.cliente, d = R.datos, k = R.cobros, L = [], up = (k.pagos || [])[0], v0 = (R.servicio.visitas || [])[0];
    var dato = function (t, v, sec, claves, cod) { L.push({ g: 'Datos', ic: 'documento', t: t, v: v || 'Sin dato', s: claves, cop: v ? (cod || v) : '', f: function () { A.ir(sec); } }); };
    dato('Teléfono', c.telefono, 's-contactos', 'celular llamar numero contacto whatsapp');
    dato('Correo', c.correo, 's-contactos', 'email mail contacto');
    dato('Contacto', c.contacto, 's-contactos', 'persona encargado nombre quien');
    dato('RUC', c.ruc ? c.ruc + (d.dv !== '' && d.dv != null ? ' DV ' + d.dv : '') : '', 's-sede', 'dv fiscal identificacion');
    dato('Razón social', c.razon, 's-sede', 'empresa nombre legal factura');
    dato('Dirección', d.direccion || c.region, 's-sede', 'donde ubicacion zona region local');
    dato('Saldo', D(c.saldo) + (c.vencido > 0 ? ' · ' + D(c.vencido) + ' vencido' : ' · nada vencido'), 's-cuenta', 'debe deuda cobro cuenta vencido plata mora');
    dato('Último pago', up ? D(up.monto) + ' · ' + MK.fechaCorta(up.fecha) : '', 's-cuenta', 'pago cuando abono');
    dato('Plan', c.planKg ? c.planKg + ' kg · ' + D(c.planCosto) + ' al mes' : '', 's-plan', 'tarifa precio costo kilos contratado mensualidad cuanto paga');
    dato('Tarifas adicionales', 'Kilo ' + D(d['tarifa kg adic']) + ' · visita ' + D(d['tarifa visita adic']), 's-plan', 'kilo adicional visita extra precio');
    dato('Vencimiento del contrato', c.vencimiento ? MK.fechaLarga(c.vencimiento) : '', 's-plan', 'vence renovar renovacion contrato fecha');
    dato('Última recolección', v0 ? MK.fecha(v0.fecha) + ' · ' + v0.kg + ' kg' : '', 's-rec', 'visita recogida cuando paso');
    dato('Próxima visita', c.proximaVisita ? MK.fecha(c.proximaVisita) : '', 's-rec', 'cuando pasan recoleccion siguiente frecuencia');
    dato('Kilos al mes', c.kgMes + ' kg' + (c.planKg ? ' de ' + c.planKg : ''), 's-rec', 'volumen genera consumo');
    ((EXP && EXP.docs) || []).forEach(function (x) { L.push({ g: 'Documentos', ic: 'documento', t: x.nombre, v: x.estado === 'falta' ? 'Falta: subirlo' : x.estado === 'revisar' ? 'Llegó: revisarlo' : x.detalle, s: 'documento archivo papel pdf expediente ' + (x.tipo || '') + ' ' + x.carpeta, f: function () { x.estado === 'falta' ? A.subir(x) : x.estado === 'revisar' ? EXPE.revisar(x.id) : EXPE.ver(x.id); } }); });
    (k.facturas || []).forEach(function (x) { L.push({ g: 'Facturas y pagos', ic: 'moneda', t: 'Factura ' + x.factura, v: D(x.total) + ' · ' + MK.fechaCorta(x.fecha) + ' · ' + (x.saldo <= 0.009 ? 'pagada' : x.vencida ? 'vencida' : 'pendiente'), s: 'factura cobro ' + mes(x.fecha), f: function () { A.ir('s-cuenta'); A.cobros(); } }); });
    (R.servicio.visitas || []).forEach(function (x) { L.push({ g: 'Recibos', ic: 'camion', t: 'Recibo ' + x.recibo, v: MK.fecha(x.fecha) + ' · ' + x.kg + ' kg', s: 'recibo recoleccion acta ' + (x.acta || '') + ' ' + mes(x.fecha), f: function () { window.open('Recibo.html?p=recibo&id=' + encodeURIComponent(x.recibo), '_blank', 'noopener'); } }); });
    (R.contactos || []).forEach(function (x) { L.push({ g: 'Contactos', ic: 'persona', t: x.nombre, v: [x.cargo, x.celular || x.telefono, x.correo].filter(Boolean).join(' · '), s: 'contacto persona', f: function () { A.ir('s-contactos'); } }); });
    (R.tareas || []).forEach(function (x) { L.push({ g: 'Tareas y conversaciones', ic: 'tarea', t: x.titulo, v: 'Tarea · ' + (x.estado === 'hecha' ? 'hecha' : x.fecha ? MK.cuando(x.fecha) : 'sin fecha'), s: 'tarea pendiente', f: function () { A.ir('s-contactos'); } }); });
    (R.linea || []).filter(function (x) { return x.tipo !== 'sistema'; }).forEach(function (x) { L.push({ g: 'Tareas y conversaciones', ic: 'nota', t: x.texto, v: (MK.TIPOS[x.tipo] || 'Nota') + ' · ' + MK.fecha(x.fecha), s: 'conversacion actividad ' + (x.resultado || ''), f: function () { A.ir('s-contactos'); } }); });
    A.lista().forEach(function (x) { L.push({ g: 'Hacer', ic: x[2], t: x[0], v: '', s: x[1], f: x[3] }); });
    IDX = L.map(function (x) { x.n = nt(x.t + ' ' + x.v); x.m = x.n + ' ' + nt(x.s); return x; });
  }
  function mes(f) { return ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][Number(String(f).slice(5, 7)) - 1] || ''; }
  function halla(q) {
    var P = nt(q).split(/\s+/).filter(Boolean);
    return IDX.map(function (x) { var p = 0, ok = P.every(function (w) { if (x.m.indexOf(w) < 0) return false; p += nt(x.t).indexOf(w) === 0 ? 6 : nt(x.t).indexOf(w) >= 0 ? 4 : x.n.indexOf(w) >= 0 ? 2 : new RegExp('(^| )' + w.replace(/[^\w]/g, '.')).test(x.m) ? 3 : 0; return true; }); return ok && p ? [p + (x.g === 'Datos' ? 1 : 0), x] : null; })
      .filter(Boolean).sort(function (a, b) { return b[0] - a[0]; }).map(function (z) { return z[1]; });
  }
  var VIS = [], SEL = 0;
  function marca(t, q) { var i = q ? nt(t).indexOf(nt(q).trim()) : -1, n = nt(q || '').trim().length; return i < 0 || !n ? E(t) : E(t.slice(0, i)) + '<mark>' + E(t.slice(i, i + n)) + '</mark>' + E(t.slice(i + n)); }
  function pintaRes() {
    var q = $('fr-q').value.trim(), box = $('fr-r'); indice(); var L, G = [], por = {};
    if (q) L = halla(q); else L = IDX.filter(function (x) { return x.g === 'Datos' && /^(Teléfono|Saldo|Plan|Próxima visita|Vencimiento)/.test(x.t) || x.g === 'Hacer' && /^(Anotar|Subir|Nueva propuesta)/.test(x.t); });
    L.forEach(function (x) { if (!por[x.g]) { por[x.g] = []; G.push(x.g); } if (por[x.g].length < (q ? 4 : 6)) por[x.g].push(x); });
    VIS = []; G.forEach(function (g) { VIS = VIS.concat(por[g]); }); VIS = VIS.slice(0, 12); SEL = 0;
    var ult = '';
    box.innerHTML = VIS.length ? VIS.map(function (x, i) { var h = x.g !== ult ? '<div class="g">' + E(x.g.toUpperCase()) + '</div>' : ''; ult = x.g;
      return h + '<div class="o" role="option" data-i="' + i + '">' + IC(x.ic, 16) + '<div class="tx">' + (x.g === 'Datos' ? '<b>' + marca(x.v, q) + '</b><small>' + marca(x.t, q) + '</small>' : '<b>' + marca(x.t, q) + '</b>' + (x.v ? '<small>' + marca(x.v, q) + '</small>' : '')) + '</div>' + (x.cop ? '<button class="btn sm gh cp" data-cp="' + i + '">Copiar</button>' : '') + '</div>'; }).join('')
      : MK.vacio('Nada con «' + E(q) + '» en este cliente.');
    box.classList.add('si'); $('fr-q').setAttribute('aria-expanded', 'true'); luz();
  }
  function luz() { [].forEach.call(document.querySelectorAll('#fr-r .o'), function (o, i) { o.classList.toggle('on', i === SEL); if (i === SEL) o.scrollIntoView({ block: 'nearest' }); }); }
  function cierra() { var b = $('fr-r'); if (b) { b.classList.remove('si'); $('fr-q').setAttribute('aria-expanded', 'false'); } }
  function elige(i) { var x = VIS[i]; if (!x) return; cierra(); $('fr-q').value = ''; $('fr-q').blur(); x.f(); }
  function copia(t) { var ok = function () { MK.aviso('Copiado: ' + t); }, no = function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); ok(); }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); } }
  function ligaBusca() {
    var q = $('fr-q'), r = $('fr-r'); if (!q) return;
    q.onfocus = q.oninput = pintaRes;
    q.onkeydown = function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); SEL = Math.max(0, Math.min(VIS.length - 1, SEL + (e.key === 'ArrowDown' ? 1 : -1))); luz(); } else if (e.key === 'Enter') { e.preventDefault(); elige(SEL); } else if (e.key === 'Escape') { q.value = ''; cierra(); q.blur(); } };
    r.onmousedown = function (e) { e.preventDefault(); var c = e.target.closest('[data-cp]'); if (c) { copia(VIS[+c.getAttribute('data-cp')].cop); return; } var o = e.target.closest('[data-i]'); if (o) elige(+o.getAttribute('data-i')); };
    q.onblur = function () { setTimeout(cierra, 120); };
  }
  document.addEventListener('keydown', function (e) { if (e.key !== '/' || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return; var h = $('hoja'); if (h && h.classList.contains('si')) return; if ($('fr-q')) { e.preventDefault(); A.arriba(); $('fr-q').focus(); } });

  /* ── lo que toca: sale solo de los datos y se quita solo cuando se resuelve ── */
  function toca() {
    var c = R.cliente, s = c.salud || {}, L = [], T = (R.tareas || []).filter(function (t) { return t.estado === 'pendiente'; }).sort(function (a, b) { return String(a.fecha || '9').localeCompare(b.fecha || '9'); });
    T.forEach(function (t) { var tarde = t.fecha && t.fecha < MK.hoy; L.push({ p: !t.fecha || t.fecha > MK.hoy ? 4 : 0, c: tarde ? 'bad' : 'info', t: t.titulo, d: (t.fecha ? (tarde ? 'Quedó pendiente ' : 'Toca ') + MK.cuando(t.fecha) : 'Sin fecha'), b: ['Hecha', 'check', function () { MK.completar(t); }] }); });
    if (c.vencido > 0 && !espera(/pago|cobr/)) L.push({ p: 1, c: 'bad', t: 'Cobrar ' + D(c.vencido) + ' vencido', d: 'Se quita solo cuando entre el pago', ir: 's-cuenta', b: ['Recordar', 'whatsapp', function () { escribir('Recordatorio de pago', 'Revisar si pagó ' + D(c.vencido), 3); }] });
    if ((s.baja || s.kilos === 'ojo') && !espera(/llamar/)) L.push({ p: 2, c: 'warn', t: (s.accion && /Llamar/.test(s.accion) ? s.accion : 'Llamar: sus kilos no llegan al plan'), d: (s.motivos || []).filter(function (m) { return /kilos|kg|plan/i.test(m); })[0] || '', ir: 's-rec', b: ['Llamar', 'telefono', llamar] });
    var go = c.gob && EMPRESA.pago(c.gob), sl = !!document.getElementById('s-lic');
    if (go && sl) L.push({ ic: 'sello', uno: true, p: go.c === 'bad' ? 0 : 1, c: go.c, t: go.t, d: go.d, ir: 's-lic', b: ['Ver el pago', 'ojo', function () { A.ir('s-lic'); }] });
    if (s.kilos === 'crecer' && !c.gob) L.push({ p: 2, c: 'info', t: 'Ofrecerle un plan mayor', d: (s.motivos || [])[0] || '', ir: 's-plan', b: ['Escribir', 'whatsapp', function () { escribir('Propuesta', 'Saber si acepta el plan mayor', 3); }] });
    if (c.gob && c.diasVence !== null && c.diasVence <= 90) L.push({ ic: 'contrato', uno: true, p: 1, c: c.diasVence < 0 ? 'bad' : 'warn', t: c.diasVence < 0 ? 'El contrato con la entidad terminó' : 'El contrato con la entidad está por terminar', d: (c.diasVence < 0 ? 'Terminó ' : 'Termina ') + MK.cuando(c.vencimiento) + '. Revisar si habrá adenda o un acto nuevo', ir: sl ? 's-lic' : 's-plan', b: ['Ver', 'ojo', function () { A.ir(sl ? 's-lic' : 's-plan'); }] });
    else if (c.diasVence !== null && c.diasVence <= 90) L.push({ p: 1, c: c.diasVence < 0 ? 'bad' : 'warn', t: c.diasVence < 0 ? 'Contrato vencido' : 'Renovar el contrato', d: c.diasVence < 0 ? 'Venció ' + MK.cuando(c.vencimiento) : 'Vence ' + MK.cuando(c.vencimiento), ir: 's-plan', b: ['Preparar', 'renovar', function () { A.ir('s-plan'); }] });
    if (CONT && !CONT.revisado && edita()) L.push({ p: 3, c: 'warn', t: 'Confirmar lo contratado', d: 'Mientras tanto, el portal lo toma solo con recolección de peligrosos', ir: 's-contratado', b: ['Confirmar', 'check', function () { A.contratado(); }] });
var DX = (EXP && EXP.docs) || [], FA = DX.filter(function (x) { return x.estado === 'falta' && ((EXP || {}).pedibles || []).some(function (q) { return q[0] === x.tipo; }) && !espera(new RegExp('mando.*' + nt(x.nombre).replace(/[^a-z ]/g, '.'))); });
    DX.filter(function (x) { return x.estado === 'revisar'; }).forEach(function (x) { L.push({ p: 1, c: 'info', t: 'Revisar ' + x.nombre, d: 'El cliente lo subió por su enlace ' + MK.cuando(String(x.fecha).slice(0, 10)), ir: 's-docs', b: ['Revisar', 'ojo', function () { EXPE.revisar(x.id); }] }); });
    var RA = DX.filter(function (x) { return x.reabrir; }); if (RA.length) L.push({ p: 1, c: 'warn', ic: 'renovar', t: 'Abrirle de nuevo su enlace', d: 'Se le venció y pidió más tiempo para subir ' + RA.map(function (x) { return x.nombre; }).join(', '), ir: 's-docs', b: ['Mandárselo', 'whatsapp', function () { EXPE.pedir(RA.map(function (x) { return x.tipo; })); }] });
    if (FA.length) L.push({ p: 3, c: 'warn', t: FA.length === 1 ? 'Pedir ' + FA[0].nombre : 'Pedir ' + FA.length + ' documentos', d: FA.length === 1 ? 'Lo sube el cliente desde su enlace' : FA.map(function (x) { return x.nombre; }).join(', '), ir: 's-docs', b: ['Pedir', 'whatsapp', function () { EXPE.pedir(FA.map(function (x) { return x.tipo; })); }] });
    if (ENC && ENC.toca) L.push({ p: 5, c: 'gris', t: 'Enviar la encuesta', d: 'Le tocaba el ' + MK.fechaCorta(String(ENC.toca.toca).slice(0, 10)), ir: 's-sede', b: ['Enviar', 'whatsapp', function () { MK.encEnviar(c.id, {}); }] });
    if (R.distintivo && !R.distintivo.entregado) L.push({ p: 6, c: 'gris', t: 'Entregar el distintivo', d: 'Todavía no está marcado como entregado', ir: 's-plan', b: ['Entregado', 'check', function () { A.distintivo(); }] });
    return L.sort(function (a, b) { return a.p - b.p; });
  }
  function llamar() { Q.tipo = 'llamada'; Q.res = ''; pintaSeg(); var t = $('q-tel'); if (t) location.href = t.href; else MK.aviso('Este cliente no tiene teléfono en la ficha.'); var n = $('fr-n'); if (n) { n.classList.remove('fr-luz'); void n.offsetWidth; n.classList.add('fr-luz'); } }
  function escribir(momento, titulo, dias, texto, alEnviar, enlace) { MK.mensaje(A.ctx({ enlace: enlace || '',  canal: A.tel() ? 'whatsapp' : 'correo', telefono: A.tel(), correo: A.correo(), momento: momento, texto: texto || '', alEnviar: alEnviar, siguiente: { titulo: titulo, tipo: 'tarea', fecha: habil(dias) } })); }
  var TIPOS = [['llamada', 'Llamé'], ['whatsapp', 'WhatsApp'], ['correo', 'Correo'], ['visita', 'Visité']];
  var RES = [['Contestó', 'Volver a llamar', 7, 'llamada'], ['No contestó', 'Volver a llamar', 1, 'llamada'], ['Quedó en pagar', 'Revisar si pagó', 3, 'tarea'], ['Pidió propuesta', 'Enviarle la propuesta', 1, 'tarea'], ['Pidió un cambio', 'Resolver el cambio que pidió', 1, 'tarea']];
  function ultima() { var a = (R.linea || []).filter(function (x) { return x.tipo !== 'sistema' && x.tipo !== 'nota'; })[0]; return a ? 'Último contacto: ' + MK.cuando(a.fecha) + ' · ' + (a.resultado || MK.TIPOS[a.tipo] || '') : 'Todavía no hay conversaciones anotadas'; }
  /* quién es este cliente, en una línea: solo lo que no dicen ya los separadores */
  function quien() {
    var c = R.cliente, fr = String(c.frecuencia || ''), L = [['Cliente desde', c.desde ? MK.mesNombre(String(c.desde).slice(0, 7)) : ''], ['Plan', c.planKg ? c.planKg + ' kg · ' + D(c.planCosto) + ' al mes' : ''],
      ['Recolección', fr ? fr.charAt(0).toUpperCase() + fr.slice(1).toLowerCase() : ''], ['Próxima visita', c.proximaVisita ? MK.cuando(c.proximaVisita) : '']].filter(function (x) { return x[1]; });
    return L.length ? '<dl class="h-qn">' + L.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + E(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '';
  }
  function seguimiento() { return '<div id="fr-seg"></div>'; }
  function pintaSeg() {
    var el = $('fr-seg'); if (!el) return; setTimeout(avisos, 0); var L = toca(), N = ABRE ? L : L.slice(0, 4), r = RES.filter(function (x) { return x[0] === Q.res; })[0], txt = $('fr-tx') ? $('fr-tx').value : '';
    var p = L[0], ico = function (x) { return x.ic ? x.ic : x.b[1] === 'whatsapp' ? (/Cobrar/.test(x.t) ? 'billete' : /^Pedir/.test(x.t) ? 'documento' : /encuesta/.test(x.t) ? 'estrella' : /[Cc]ontrato/.test(x.t) ? 'contrato' : 'tendencia') : x.b[1] === 'check' && !x.ir ? 'tarea' : x.b[1] === 'check' ? (/distintivo/.test(x.t) ? 'estrella' : 'caja') : x.b[1]; };
    var bs = function (x, i, g) { return edita() ? (x.ir ? '<button class="h-mi" data-tt="' + i + '" title="Dejarlo para otro día" aria-label="Dejar para otro día: ' + E(x.t) + '">' + IC('calendario', 18) + '</button>' : '') + '<button class="h-b' + (g ? ' pri' : '') + '" data-tb="' + i + '">' + IC(x.b[1], 17) + '<span>' + x.b[0] + '</span></button>' : ''; };
    var CV = (R.linea || []).filter(function (x) { return x.tipo !== 'sistema'; }).slice(0, 3), TI = { llamada: 'telefono', whatsapp: 'whatsapp', correo: 'correo', visita: 'visita', reunion: 'reunion' };
    var dq = Q.dias === null ? (r && r[2]) : Q.dias;
    el.innerHTML = HOJAS.tit('Resumen', E(ultima()), '', quien()) + '<div class="h-2 h-hoy"><div>' +
      (p ? '<article class="h-pri ' + p.c + '">' + HOJAS.cir(ico(p), p.c) + '<div class="tx"><small>Lo primero</small><b>' + E(p.t) + '</b><span>' + E(p.d) + '</span></div><div class="bs">' + bs(p, 0, true) + (p.ir && !p.uno ? '<button class="h-ln" data-tir="' + p.ir + '">Ver el detalle</button>' : '') + '</div></article>' : HOJAS.vac('check', 'Nada pendiente con este cliente', 'Lo que aparezca saldrá aquí solo.')) +
      (N.length > 1 ? '<div class="h-se h-col"><h3>Después</h3>' + N.slice(1).map(function (x, i) { return '<div class="h-f">' + HOJAS.cir(ico(x), x.c) + '<div>' + (x.ir ? '<button class="h-tx" data-tir="' + x.ir + '">' + E(x.t) + '</button>' : '<b>' + E(x.t) + '</b>') + '<small>' + E(x.d) + '</small></div>' + bs(x, i + 1) + '</div>'; }).join('') + (L.length > 4 ? '<p class="h-pie"><button class="h-ln" data-tm>' + (ABRE ? 'Ver menos' : 'Ver ' + (L.length - 4) + ' más') + '</button></p>' : '') + '</div>' : '') + '</div><div>' +
      (edita() ? '<section class="h-an2" id="fr-n"><h3>Anotar lo que habló</h3><div class="h-seg g4" role="group" aria-label="Cómo fue">' + TIPOS.map(function (t) { return '<button type="button" aria-pressed="' + (Q.tipo === t[0]) + '" data-qt="' + t[0] + '">' + IC(TI[t[0]], 18) + '<span>' + t[1] + '</span></button>'; }).join('') + '</div>' +
        '<div class="h-op" role="group" aria-label="Qué pasó">' + RES.map(function (t) { return '<button type="button" aria-pressed="' + (Q.res === t[0]) + '" data-qr="' + t[0] + '">' + t[0] + '</button>'; }).join('') + '</div>' +
        '<div class="sg' + (r ? ' si' : '') + '"><div><input class="in" id="fr-tx" placeholder="Detalle, si hace falta" aria-label="Detalle" value="' + E(txt) + '">' + (r ? '<p>' + IC('calendario', 17) + '<span>Recordarme: <b>' + E(r[1].toLowerCase()) + '</b></span></p><div class="h-seg" role="group" aria-label="Cuándo">' + [[1, ''], [3, ''], [7, ''], [0, 'Nunca']].filter(function (z, i, l) { return !z[0] || !l.some(function (y, j) { return j !== i && y[0] && habil(y[0]) === habil(z[0]) && (y[0] === dq || (j < i && z[0] !== dq)); }); }).map(function (z) { return '<button type="button" aria-pressed="' + (dq === z[0]) + '" data-qd="' + z[0] + '">' + (z[1] || E(MK.fechaCorta(habil(z[0])).replace(/ \d{4}$/, ''))) + '</button>'; }).join('') + '</div><button class="h-b pri an" id="fr-ok">' + IC('check', 17) + '<span>Guardar</span></button>' : '') + '</div></div><button class="h-ln" data-qm>Más opciones</button></section>' : '') +
      (CV.length ? '<section class="h-se h-cv"><h3>Lo último que hablaron</h3>' + CV.map(function (x) { return '<div class="h-f">' + HOJAS.cir(TI[x.tipo] || 'nota') + '<div><b>' + E(x.resultado || MK.TIPOS[x.tipo] || 'Nota') + '</b><small>' + E(MK.cuando(x.fecha)) + (x.usuario ? ' · ' + E(x.usuario) : '') + '</small>' + (x.texto && x.texto !== x.resultado ? '<p>' + E(x.texto) + '</p>' : '') + '</div></div>'; }).join('') + '<p class="h-pie"><button class="h-ln" data-tir="s-contactos">Ver todo</button></p></section>' : '') + '</div></div>';
    el.onclick = function (e) {
      var b = e.target.closest('button,a'); if (!b) return; var g = function (a) { return b.getAttribute(a); };
      if (b.hasAttribute('data-tir')) { e.preventDefault(); A.ir(g('data-tir')); }
      else if (b.hasAttribute('data-tb')) N[+g('data-tb')].b[2]();
      else if (b.hasAttribute('data-tt')) { var x = N[+g('data-tt')]; MK.tarea(A.ctx({ titulo: x.t, tipo: 'llamada', fecha: habil(1) })); }
      else if (b.hasAttribute('data-tm')) { ABRE = !ABRE; pintaSeg(); }
      else if (b.hasAttribute('data-qt')) { Q.tipo = g('data-qt'); pintaSeg(); }
      else if (b.hasAttribute('data-qr')) { Q.res = Q.res === g('data-qr') ? '' : g('data-qr'); Q.dias = null; pintaSeg(); }
      else if (b.hasAttribute('data-qd')) { Q.dias = +g('data-qd'); pintaSeg(); }
      else if (b.hasAttribute('data-qm')) { e.preventDefault(); MK.actividad(A.ctx({ tipo: Q.tipo, texto: txt })); }
      else if (b.id === 'fr-ok') guarda(b, r);
    };
  }
  function guarda(b, r) {
    var n = Q.dias === null ? r[2] : Q.dias, tx = $('fr-tx').value.trim(), a = A.ctx({ tipo: Q.tipo, resultado: Q.res, texto: tx || Q.res });
    if (n) a.siguiente = { titulo: r[1], tipo: r[3], fecha: habil(n) };
    MK.ocupado(b, true, 'Guardando…');
    MK.api('api_crmGuardarActividad', MK.pin, a).then(function (x) {
      if (!x || !x.ok) { MK.ocupado(b, false); MK.aviso((x && x.error) || 'No se pudo guardar.'); return; }
      Q = { tipo: 'llamada', res: '', dias: null }; $('fr-tx').value = ''; MK.aviso('Anotado' + (a.siguiente ? ' · te lo recuerdo ' + MK.cuando(a.siguiente.fecha) : '')); MK.cambio({ tipo: 'actividad', ref: a.ref });
    }, function (e) { MK.ocupado(b, false); MK.aviso(e.message); });
  }

  /* ── el índice: avisos cortos junto a cada parte ── */
  function avisos() {
    var c = R.cliente, D = (EXP && EXP.docs) || [], rv = D.filter(function (x) { return x.estado === 'revisar'; }).length, f = D.filter(function (x) { return x.estado === 'falta' || x.estado === 'pedido'; }).length, g = D.filter(function (x) { return x.estado === 'generar'; }).length, gu = D.filter(function (x) { return x.estado === 'guardado'; }).length;
    var n = (R.tareas || []).filter(function (t) { return t.estado === 'pendiente'; }).length, q = toca().length, k = (R.contactos || []).length;
    var M = { 's-hoy': q ? [q + ' por hacer', ''] : ['al día', ''], 's-sede': [MK.fechaCorta && c.region ? c.region.charAt(0) + c.region.slice(1).toLowerCase() : '', ''],
      's-contratado': CONT ? (CONT.revisado ? ['confirmado', ''] : ['sin confirmar', 'w']) : null, 's-rec': [c.kgMes + ' kg al mes', ''],
      's-cuenta': c.gob ? [c.saldo > 0 ? 'en gestión' : 'al día', ''] : c.vencido > 0 ? ['vencido', 'b'] : [c.saldo > 0 ? 'por vencer' : 'al día', ''], 's-plan': c.diasVence === null ? ['sin fecha', 'w'] : c.diasVence < 0 ? ['vencido', 'b'] : c.diasVence <= 90 ? [c.gob ? 'termina pronto' : 'por renovar', 'w'] : ['hasta ' + MK.fechaCorta(c.vencimiento), ''],
      's-contactos': [n ? n + (n === 1 ? ' tarea' : ' tareas') : k + (k === 1 ? ' contacto' : ' contactos'), ''], 's-docs': !EXP ? null : rv ? [rv + ' por revisar', 'w'] : f ? ['falta ' + f, 'w'] : g ? ['1 sin guardar', 'w'] : [gu + ' guardados', ''] };
    [].forEach.call(document.querySelectorAll('.fx-l [data-ix]'), function (a) { var m = M[a.getAttribute('data-ix')], v = a.querySelector('small'); if (v) v.remove(); a.classList.remove('w', 'b'); if (m && m[0]) { a.insertAdjacentHTML('beforeend', '<small>' + E(m[0]) + '</small>'); if (m[1]) a.classList.add(m[1]); } });
  }
  function pinta(r, a) { R = r; A = a; estilos(); ligaBusca(); pintaSeg(); avisos(); MK.api('api_encCliente', MK.pin, R.cliente.id).then(function (x) { if (x && x.ok && R === r) { ENC = x; pintaSeg(); } }, function () {}); }
  window.addEventListener('mc49:ficha', function (ev) { CONT = ev.detail && ev.detail.ficha; if (R) { pintaSeg(); avisos(); } });
  window.addEventListener('expe:listo', function (ev) { EXP = ev.detail; if (R) { pintaSeg(); avisos(); } });
  window.FR = { escribir: escribir, buscador: buscador, seguimiento: seguimiento, pinta: pinta };
})();
