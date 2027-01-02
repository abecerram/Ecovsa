/* Las hojas de la carpeta del cliente. Solo pintan: los datos (R) y lo que hace cada botón siguen en MerCliente.html
   (los botones llevan los mismos data-… de siempre). F trae las funciones de la ficha que hacen falta. */
(function () {
  'use strict';
  var F = null, R = null, E = function (s) { return MK.esc(s); }, IC = function (n, s) { return MK.ic(n, s); }, MES = null, NM = 12, FAC = 'todas', CERT = false;
  var D = function (n) { return MK.dinero(n); };
  function n1(v) { v = Number(v) || 0; return (Math.round(v * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }); }
  function fc(f) { return f ? MK.fechaCorta(String(f).slice(0, 10)) : '—'; }
  function dia(f) { f = String(f || '').slice(0, 10); return '<span class="h-dia"><b>' + (Number(f.slice(8, 10)) || '—') + '</b>' + (MK.MESES[Number(f.slice(5, 7)) - 1] || '') + '</span>'; }
  function cir(ic, tono) { return '<span class="h-ci ' + (tono || '') + '">' + IC(ic, 19) + '</span>'; }
  function est(t, tono) { return '<span class="h-es ' + (tono || '') + '">' + t + '</span>'; }
  var FAM = { 's-hoy': 'f1', 's-sede': 'f2', 's-contactos': 'f2', 's-contratado': 'f3', 's-rec': 'f3', 's-cuenta': 'f4', 's-plan': 'f4', 's-cobro': 'f4', 's-docs': 'f5', 's-prop': 'f5', 'e-hoy': 'f1', 'e-sedes': 'f2', 'e-cobro': 'f4', 'e-emp': 'f5', 's-lic': 'f3' };   /* cada familia, un color de la marca */
  var DEQ = { 'Inicio': 's-hoy', 'La sede': 's-sede', 'Contactos y actividad': 's-contactos', 'Lo contratado': 's-contratado', 'Recolecciones': 's-rec', 'Facturas y pagos': 's-cuenta', 'Contrato y plan': 's-plan', 'Reglas de cobro': 's-cobro', 'Documentos': 's-docs', 'Propuestas': 's-prop', 'Las sedes': 'e-sedes', 'Cobro y certificados': 'e-cobro', 'La empresa': 'e-emp', 'Licitación': 's-lic' };
  /* la franja de la hoja: su color, su nombre, sus botones y (si las tiene) sus cifras */
  function tit(t, sub, bot, cifras) { return '<header class="h-t"><span class="ic">' + IC(ICO[DEQ[t]] || 'carpeta', 24) + '</span><div class="n"><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (bot ? '<div class="h-bs">' + bot + '</div>' : '') + (cifras || '') + '</header>'; }
  function bot(t, ic, at, cl) { return '<button type="button" class="h-b ' + (cl || '') + '" ' + at + '>' + (ic ? IC(ic, 17) : '') + '<span>' + t + '</span></button>'; }
  function vac(ic, t, s, b) { return '<div class="h-va">' + cir(ic) + '<b>' + t + '</b>' + (s ? '<p>' + s + '</p>' : '') + (b || '') + '</div>'; }
  function dato(ic, t, v, extra) { return '<div class="h-da">' + IC(ic, 18) + '<div><span>' + t + '</span><b>' + (v || '<i>Sin dato</i>') + '</b></div>' + (extra || '') + '</div>'; }

  /* ── el encabezado de la carpeta ── */
  function cabeza() {
    var c = R.cliente, tel = F.telDe(), ed = F.puedeEditar(), s = F.selector(false);
    return '<header class="fx-h"><div class="fx-fo" id="hj-foto"><div class="ph">' + IC('edificio', 26) + '</div></div>' +
      '<div class="fx-n"><h1>' + E(F.corto(c.nombre)) + '</h1><p>' + [c.contacto ? E(c.contacto) : '', tel ? E(tel) : '', c.region ? E(F.titulo(c.region)) : ''].filter(Boolean).join('<i></i>') + '</p><div class="fx-g">' + (c.gob ? EMPRESA.etiqueta() : '') + F.tagSit() + F.tagTarde() + '</div>' + (s ? fila(s) : '') + '</div>' +
      FR.buscador() +
      '<div class="fx-a">' + (tel ? '<a class="fx-i" id="q-tel" href="tel:' + E(tel.replace(/[^\d+]/g, '')) + '" title="Llamar" aria-label="Llamar">' + IC('telefono', 19) + '</a><button class="fx-i wa" id="q-wa" title="WhatsApp" aria-label="WhatsApp">' + IC('whatsapp', 19) + '</button>' : '') +
      '<button class="fx-i" id="q-mail" title="Correo" aria-label="Correo">' + IC('correo', 19) + '</button><button class="h-b pri" id="q-act">' + IC('nota', 17) + '<span>Anotar</span></button>' +
      '<div class="fx-m"><button class="fx-i" id="fx-mas" title="Más" aria-label="Más acciones" aria-expanded="false">' + IC('menu', 19) + '</button><div class="fx-mm" id="fx-mm">' +
      (ed ? '<button id="q-prop">' + IC('documento', 17) + 'Nueva propuesta</button>' : '') + '<button id="q-tar">' + IC('tarea', 17) + 'Nueva tarea</button>' +
      (ed ? '<button id="q-edit">' + IC('lapiz', 17) + 'Editar ficha</button><button id="q-nom">' + IC('nota', 17) + 'Cambiar nombre</button>' : '') + (F.sedes().length ? '<button data-emp>' + IC('edificio', 17) + 'Ver la empresa</button>' : '') +
      '<button data-una>' + IC('lista', 17) + (F.una() ? 'Ver todas las hojas seguidas' : 'Ver una hoja a la vez') + '</button><button id="fx-re">' + IC('renovar', 17) + 'Actualizar</button></div></div></div></header>';
  }
  function foto(url, nota, pedida, punto) {
    var el = document.getElementById('hj-foto'), gr = document.getElementById('h-foto'), im = url ? '<img alt="La entrada" src="' + E(url) + '">' : '';
    if (el && url) el.innerHTML = '<button type="button" class="ph" data-verfoto title="Ver la entrada">' + im + '</button>';
    if (gr) { gr.classList.toggle('no', !url); gr.innerHTML = url ? '<button type="button" data-verfoto aria-label="Ver la entrada en grande">' + im + (nota ? '<em>' + E(nota) + '</em>' : '') + '</button>' : '<div class="h-sf">' + cir('edificio') + '<div><b>Sin foto de la entrada</b><span>' + (pedida ? 'Logística ya se la pidió al conductor' : 'La pide Logística y la toma el conductor') + '</span></div></div>'; }
    var ma = document.getElementById('h-mapa'); if (ma && punto && punto.lat) ma.innerHTML = '<a class="h-ln" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + punto.lat + ',' + punto.lng + '">Ver en el mapa</a>';
  }

  /* ── las pestañas, la espera y la falla ── */
  var ICO = { 's-hoy': 'lista', 's-sede': 'edificio', 's-contratado': 'caja', 's-rec': 'camion', 's-cuenta': 'billete', 's-plan': 'contrato', 's-cobro': 'moneda', 's-contactos': 'personas', 's-docs': 'carpeta', 's-prop': 'documento', 'e-hoy': 'lista', 'e-sedes': 'edificio', 'e-cobro': 'moneda', 'e-emp': 'sello', 's-lic': 'contrato' };
  function indice(S) { var f = ''; return '<nav class="hj-ix fx-l" id="hj-ix" aria-label="Hojas de la carpeta"><i class="mv" aria-hidden="true"></i>' + S.map(function (s) { var g = FAM[s[0]], z = f && f !== g; f = g; return '<a href="#' + s[0] + '" data-ix="' + s[0] + '" class="' + g + (z ? ' sep' : '') + '">' + IC(ICO[s[0]], 18) + '<span>' + s[1] + '</span></a>'; }).join('') + '</nav>'; }
  function marca() {
    var n = document.querySelector('.fx-l'), a = n && n.querySelector('a.on'), v = n && n.querySelector('.mv'); if (!a) return;
    v.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)'; v.style.width = (n.scrollWidth > n.clientWidth + 2 || matchMedia('(max-width:860px)').matches ? a.offsetWidth : n.clientWidth) + 'px'; v.style.height = a.offsetHeight + 'px'; v.className = 'mv si ' + FAM[a.getAttribute('data-ix')];
    var h = document.querySelector('.fx-h'), ch = document.querySelector('.fx-n .chip.on'); n.style.top = matchMedia('(max-width:860px)').matches ? '' : h.offsetHeight + 'px'; if (ch) ch.parentNode.scrollLeft = Math.max(0, ch.offsetLeft - ch.parentNode.offsetLeft - 20);
    if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    else if (n.scrollHeight > n.clientHeight) n.scrollTo({ top: a.offsetTop - 60, behavior: 'smooth' });
  }
  addEventListener('resize', marca);
  var ARO = '<div class="h-aro" role="status" aria-label="Trayendo sus datos"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="h-g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0B5394"/><stop offset="1" stop-color="#1E9032"/></linearGradient></defs><circle cx="50" cy="50" r="46"/><circle class="v" cx="50" cy="50" r="46" stroke="url(#h-g)"/></svg><img alt="" src="espera-emblema.png"></div>';
  function espera(n, S) {
    var m = document.getElementById('main');
    m.innerHTML = '<div class="fx una va"><header class="fx-h"><div class="fx-fo"><div class="ph">' + IC('edificio', 26) + '</div></div><div class="fx-n"><h1>' + E(n) + '</h1><p>&nbsp;</p></div></header><div class="fx-c"><div class="fx-p">' + ARO + '</div>' + indice(S) + '</div></div>';
  }
  function falla(t, otra) { var p = document.querySelector('.fx-p'); if (!p) return; p.innerHTML = vac('alerta', E(t), '', '<button type="button" class="h-b pri" id="h-otra">' + IC('renovar', 17) + '<span>Probar otra vez</span></button>'); document.getElementById('h-otra').onclick = function () { p.innerHTML = ARO; otra(); }; }

  /* ── La sede ── */
  function sede() {
    var c = R.cliente, d = R.datos, s = c.salud || {}, P = F.pilares(), nom = F.corto(c.nombre), p = Number(s.puntos) || 0, tono = { sano: 'ok', crecer: 'ok', atencion: 'warn', riesgo: 'bad' }[s.nivel] || 'nd', L = 2 * Math.PI * 52;
    var hor = d.horarioDesde || d.horarioHasta ? E((d.horarioDesde || '') + ' a ' + (d.horarioHasta || '') + (d.horarioTipo ? ' (' + d.horarioTipo + ')' : '')) + (d.horarioNota ? '<small>' + E(d.horarioNota) + '</small>' : '') : '';
    var alias = String(d.nombresRecibo || '').split('|').concat([d['nombre 2']]).map(function (x) { return String(x || '').trim(); }).filter(function (x, i, l) { return x && x !== c.nombre && l.indexOf(x) === i; });
    var ed = F.puedeEditar(), dias = String(d['dias semana'] || '').split(',').map(function (x) { x = x.trim(); return /^[1-7]$/.test(x) ? MK.DIAS_L[Number(x) % 7] : ''; }).filter(Boolean).join(', ');
    return tit('La sede', E(c.razon || F.nomEmpresa()) + (c.ruc ? ' · RUC ' + E(c.ruc + F.dvTx()) : ' · sin RUC'), ed ? bot('Editar ficha', 'lapiz', 'data-edit') : '') +
      '<div class="h-2 h-sede"><div class="h-foto" id="h-foto"></div><div class="h-das">' +
      dato('edificio', 'Nombre', E(nom) + (nom !== c.nombre ? '<small>En la ficha: ' + E(c.nombre) + '</small>' : '') + (alias.length ? '<small>Sus recibos también dicen: ' + E(alias.join(' · ')) + '</small>' : ''), ed ? '<button class="h-mi" data-nom title="Cambiar nombre" aria-label="Cambiar nombre">' + IC('lapiz', 16) + '</button>' : '') +
      dato('ruta', 'Dirección', E(d.direccion || F.titulo(c.region)) + (d.direccion && c.region ? '<small>' + E(F.titulo(c.region)) + '</small>' : '') + '<small id="h-mapa"></small>') + dato('reloj', 'Horario', hor) + (dias ? dato('calendario', 'Día de la semana', E(dias)) : '') +
      dato('persona', 'Contacto en la sede', E([c.contacto, d.telefono || c.telefono].filter(Boolean).join(' · '))) + dato('sello', 'Cliente desde', d['inicio recoleccion'] ? E(MK.fechaLarga(d['inicio recoleccion'])) + '<small>N.º ' + E(d.clienteRef || c.id) + '</small>' : 'N.º ' + E(d.clienteRef || c.id)) + '</div></div>' +
      '<section class="h-sa ' + tono + '"><div class="h-an"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="' + (L * p / 100).toFixed(1) + ' ' + L.toFixed(1) + '"/></svg><b>' + p + '<small>de 100</small></b></div><div class="h-sx"><h3>' + ({ sano: 'Está sano', crecer: 'Puede crecer', atencion: 'Pide atención', riesgo: 'Está en riesgo' }[s.nivel] || 'Salud del cliente') + '</h3>' + (s.accion ? '<p>' + E(s.accion) + '</p>' : '') + '</div><div class="h-pi">' +
      P.map(function (x, i) { return '<a href="#" data-ir="' + ['s-cuenta', 's-rec', 's-plan', 's-rec'][i] + '" class="' + x[1] + '"><span>' + F.titulo(x[0]) + '</span><b>' + E(x[2]) + '</b><small>' + E(x[3]) + '</small></a>'; }).join('') + '</div></section>' +
      '<div id="enc-ficha" class="h-enc"></div>' + (R.oportunidad ? '<section class="h-li"><div class="h-f">' + cir('embudo') + '<div><b>Vino de la oportunidad ' + E(R.oportunidad) + '</b><small>Ahí están su propuesta y su historia comercial</small></div>' + bot('Abrir', 'flecha', 'data-op="' + E(R.oportunidad) + '"') + '</div></section>' : '');
  }

  /* ── Lo contratado (lo pinta MC49 cuando llega su dato) ── */
  var SRV = [['peligrosos', 'Desechos peligrosos', 'alerta'], ['solidos', 'Desechos sólidos', 'basura'], ['fumigacion', 'Fumigación', 'campana']];
  function contratado() { return '<div id="mc49" class="h-c49">' + tit('Lo contratado', 'Buscando…') + '</div><div id="rep-box" class="h-enc"></div>'; }
  function mc49(X) {
    var f = X.ficha, ok = f.revisado, sv = f.servicios || {}, n = SRV.filter(function (x) { return sv[x[0]]; }).length;
    return tit('Lo contratado', n + (n === 1 ? ' servicio' : ' servicios') + ' · es la lista que ve en su portal', X.puede ? bot(ok ? 'Cambiar' : 'Confirmar', ok ? 'lapiz' : 'check', 'data-mc49="editar"', ok ? '' : 'pri') : '') +
      (ok ? '' : '<div class="h-no warn">' + IC('alerta', 19) + '<div><b>Nadie lo ha confirmado</b><span>Mientras tanto, el portal lo toma solo con recolección de peligrosos. Lo demás le sale como «¿Desea contratarlo?».</span></div></div>') +
      '<div class="h-sv">' + SRV.map(function (x) { var si = sv[x[0]]; return '<div class="' + (si ? 'si' : '') + '">' + cir(x[2]) + '<b>' + x[1] + '</b><span>' + (si ? (x[0] === 'fumigacion' ? E((X.fumFrec || {})[sv.fumFrec] || 'Cada mes') : F.titulo(R.cliente.frecuencia) || 'Contratado') : 'No lo tiene') + '</span>' + (si ? '<em>' + IC('check', 15) + 'Contratado</em>' : F.puedeEditar() ? '<button class="h-ln" data-ofrecer>Ofrecérselo</button>' : '') + '</div>'; }).join('') + '</div>' +
      ((f.insumos || []).length ? '<section class="h-se"><h3>Envases e insumos del contrato</h3><div class="h-in">' + f.insumos.map(function (i) { return '<span><b>' + E(i.cantidad) + '</b>' + E(i.nombre) + '<small>' + E((i.cadaTxt || '').toLowerCase()) + '</small></span>'; }).join('') + '</div></section>' : '') +
      (X.puede ? '<p class="h-pie">¿Tiene otro local? <button class="h-ln" data-mc49="sucursal">Agregar una sede</button></p>' : '');
  }

  /* ── Recolecciones ── */
  function meses() { return (R.servicio.porMes || []).slice(-NM); }
  function grafica() {
    var S = meses(), c = R.cliente, plan = F.planCompartido() ? 0 : Number(c.planKg) || 0, mx = Math.max.apply(null, S.map(function (x) { return x.kg; }).concat([plan, 1])) * 1.12, hoy = MK.hoy.slice(0, 7);
    if (!S.length) return vac('camion', 'Sin recolecciones todavía', '');
    return '<div class="h-gr" style="--n:' + S.length + '">' + (plan ? '<i class="pl" style="bottom:' + (plan / mx * 100).toFixed(1) + '%"><em>Plan ' + n1(plan) + ' kg</em></i>' : '') + S.map(function (s, i) {
      return '<button type="button" data-mes="' + s.mes + '" class="' + (MES === s.mes ? 'on' : '') + (s.mes === hoy ? ' hoy' : '') + (plan && s.kg < plan * .8 && s.mes !== hoy ? ' bajo' : '') + '" style="--i:' + i + '" aria-label="' + E(MK.mesNombre(s.mes)) + ': ' + n1(s.kg) + ' kg"><span><u>' + (s.kg ? n1(Math.round(s.kg)) : '') + '</u><i style="height:' + (s.kg / mx * 100).toFixed(1) + '%"></i></span><b>' + MK.MESES[Number(s.mes.slice(5, 7)) - 1] + '</b></button>'; }).join('') + '</div>';
  }
  /* del mes que se toca: kilos, visitas y cuánto pasó o le faltó para el plan */
  function deMes() { var s = (R.servicio.porMes || []).filter(function (x) { return x.mes === MES; })[0], p = F.planCompartido() ? 0 : Number(R.cliente.planKg) || 0; return s ? ' · ' + n1(s.kg) + ' kg en ' + s.visitas + (s.visitas === 1 ? ' visita' : ' visitas') + (p ? ', ' + n1(Math.abs(s.kg - p)) + (s.kg > p ? ' sobre' : ' bajo') + ' el plan' : '') : ''; }
  function visitas() {
    var V = R.servicio.visitas || [], L = MES ? V.filter(function (v) { return v.fecha.slice(0, 7) === MES; }) : V.slice(0, 6), mx = Math.max.apply(null, V.map(function (v) { return v.kg; }).concat([1]));
    return '<div class="h-sh"><h3>' + (MES ? E(MK.mesNombre(MES)) + deMes() : 'Las últimas') + '</h3>' + (MES ? '<button class="h-ln" data-mes="">Ver las últimas</button>' : V.length > 6 ? '<button class="h-ln" data-lado="rec">Ver todas</button>' : '') + '</div>' +
      (L.length ? '<div class="h-vi">' + L.map(function (v) { return '<a href="Recibo.html?p=recibo&id=' + encodeURIComponent(v.recibo) + '" target="_blank" rel="noopener">' + dia(v.fecha) + '<span class="ba"><i style="width:' + Math.max(4, v.kg / mx * 100).toFixed(0) + '%"></i></span><b>' + n1(v.kg) + ' kg</b><span class="tx">' + E(v.recibo) + '<small>' + E(v.responsable || '') + '</small></span>' + IC('ojo', 18) + '</a>'; }).join('') + '</div>' : '<p class="h-pie">Las de ese mes ya no están en la lista corta. ' + '<button class="h-ln" data-lado="rec">Ver todas</button></p>');
  }
  function recolecciones() {
    var c = R.cliente, d = R.datos, pc = F.planCompartido(), ra = c.planKg && !pc ? Math.round(c.kgMes / c.planKg * 100) : 0, prox = /^\d{4}-/.test(c.proximaVisita || '');
    return tit('Recolecciones', F.titulo(c.frecuencia) + ' · la programación la lleva Logística', '',
      '<div class="h-he"><div class="gr"><span>Genera al mes</span><strong>' + n1(c.kgMes) + '<small>kg</small></strong>' + (ra ? '<div class="h-tb"><i style="width:' + Math.min(100, ra) + '%"></i></div><small>' + ra + ' % de su plan de ' + n1(c.planKg) + ' kg</small>' : '<small>' + (pc ? 'Plan compartido de la empresa' : 'Sin plan de kilos') + '</small>') + '</div>' +
      '<div><span>Próxima visita</span><b>' + (prox ? E(MK.fecha(c.proximaVisita)) : 'Sin fecha') + '</b><small>' + (prox ? E(MK.cuando(c.proximaVisita)) : '') + (prox && c.vencimiento && c.proximaVisita > c.vencimiento ? '<em class="bad">después del vencimiento</em>' : '') + (d.diasAtraso ? '<em class="bad">' + E(d.diasAtraso) + ' días de atraso</em>' : '') + '</small></div>' +
      '<div><span>Última</span><b>' + (/^\d{4}-/.test(c.ultimaVisita || '') ? E(MK.fecha(c.ultimaVisita)) : '—') + '</b><small>' + (c.ultimaVisita ? E(MK.cuando(c.ultimaVisita)) : '') + '</small></div>' +
      '<div><span>En 90 días</span><b>' + n1(c.kg90) + ' kg</b><small>' + c.visitas90 + ' visitas' + (d.kg ? ' · ' + E(d.kg) + ' kg por visita en la ficha' : '') + '</small></div></div>') +
      '<section class="h-se"><div class="h-sh"><h3>Kilos por mes</h3><div class="h-seg" role="group" aria-label="Cuántos meses">' + [6, 12, 24].filter(function (x) { return x === 6 || (R.servicio.porMes || []).length >= x; }).map(function (x) { return '<button type="button" data-nm="' + x + '" aria-pressed="' + (NM === x) + '">' + x + ' meses</button>'; }).join('') + '</div></div><div id="h-gra">' + grafica() + '</div></section><section class="h-se" id="h-vis">' + visitas() + '</section>';
  }

  /* ── Facturas y pagos ── */
  function facturas() {
    var L = (R.cobros.facturas || []).filter(function (f) { return FAC === 'todas' || (FAC === 'pagar') === (f.saldo > 0.009); }), P = R.cobros.pagos || [];
    if (FAC === 'pagos') return P.length ? '<div class="h-fa">' + P.map(function (p) { return '<div>' + dia(p.fecha) + '<span class="tx"><b>Pago de la factura ' + E(p.factura) + '</b><small>' + E(MK.fecha(p.fecha)) + '</small></span><strong>' + D(p.monto) + '</strong>' + est(IC('check', 14) + 'Recibido', 'ok') + '</div>'; }).join('') + '</div>' : vac('billete', 'Sin pagos registrados');
    return L.length ? '<div class="h-fa">' + L.slice(0, 8).map(function (f) { var pg = f.saldo <= 0.009; return '<div>' + dia(f.fecha) + '<span class="tx"><b>Factura ' + E(f.factura) + '</b><small>' + (R.cliente.gob ? 'Del ' + E(fc(f.fecha)) : (pg ? 'Vencía el ' : f.vencida ? 'Venció el ' : 'Vence el ') + E(fc(f.vencimiento))) + '</small></span><strong>' + D(f.neto || f.total) + '</strong>' +
      (pg ? est(IC('check', 14) + 'Pagada', 'ok') : R.cliente.gob ? est(IC('reloj', 14) + 'En gestión', 'info') : f.vencida ? est(IC('alerta', 14) + 'Vencida hace ' + MK.dias(f.vencimiento, MK.hoy) + (MK.dias(f.vencimiento, MK.hoy) === 1 ? ' día' : ' días'), 'bad') : est(IC('reloj', 14) + 'Por vencer', 'info')) + '</div>'; }).join('') + '</div>' + (L.length > 8 ? '<p class="h-pie"><button class="h-ln" data-lado="cob">Ver todas las facturas y pagos</button></p>' : '') : vac('billete', FAC === 'pagar' ? 'No debe nada' : 'Sin facturas registradas');
  }
  function cuenta() {
    var c = R.cliente, k = R.cobros, U = k.puntualidad, pv = Math.max(0, k.saldo - k.vencido), up = (k.pagos || [])[0], T = (k.facturas || []).filter(function (f) { return f.saldo <= 0.009; }).slice(0, 8).reverse(), debe = k.saldo > 0.009, nv = (k.facturas || []).filter(function (f) { return f.vencida; }).length;
    return tit('Facturas y pagos', 'Se factura a ' + E(c.razon || F.nomEmpresa()) + (c.ruc ? ' · RUC ' + E(c.ruc + F.dvTx()) : ''), bot('Anotar gestión de cobro', 'nota', 'data-gc'),
      '<div class="h-he"><div class="gr"><span>' + (debe ? 'Debe' : 'Su cuenta') + '</span><strong>' + (debe ? D(k.saldo) : 'Al día') + '</strong>' + (debe ? '<div class="h-dos">' + (k.vencido > 0 ? '<i class="bad" style="flex:' + k.vencido + '"></i>' : '') + (pv > 0 ? '<i style="flex:' + pv + '"></i>' : '') + '</div><div class="h-ley">' + (k.vencido > 0 ? '<span class="bad"><b>' + D(k.vencido) + '</b> vencido' + (nv ? ' en ' + nv + (nv === 1 ? ' factura' : ' facturas') : '') + '</span>' : '') + (pv > 0 ? '<span><b>' + D(pv) + '</b> ' + (c.gob ? 'en gestión de pago' : 'por vencer') + '</span>' : '') + '</div>' : '<small>No tiene facturas pendientes</small>') + '</div>' +
      '<div><span>Último pago</span><b>' + (up ? D(up.monto) : 'Ninguno') + '</b><small>' + (up ? E(MK.fecha(up.fecha)) : '') + '</small></div>' +
      (c.gob ? '' : '<div class="an"><span>Cómo paga</span><b>' + (U && U.pagadas ? (U.pagaTarde ? 'Suele pagar tarde' : 'Paga a tiempo') : 'Sin historia') + '</b>' + (U && U.pagadas ? '<div class="h-pu" aria-hidden="true">' + Array.apply(null, Array(Math.min(12, U.pagadas))).map(function (x, i, l) { return '<i class="' + (i < Math.round(U.tarde / U.pagadas * l.length) ? 'warn' : 'ok') + '"></i>'; }).join('') + '</div><small>' + U.tarde + ' de ' + U.pagadas + ' llegaron tarde' + (U.tarde ? ', ' + U.diasTarde + ' días en promedio' : '') + '</small>' : '') + '</div>') + '</div>') +
      (c.gob ? '<div class="h-no info">' + IC('sello', 19) + '<div><b>Al Estado se le cobra por gestión</b><span>En qué paso va cada pago se ve en «Licitación».</span></div><button type="button" class="h-b" data-ir="s-lic">' + IC('ojo', 17) + '<span>Ver el pago</span></button></div>' : '') +
      '<section class="h-se"><div class="h-sh"><div class="h-seg" role="group" aria-label="Qué facturas">' + [['todas', 'Todas'], ['pagar', 'Por pagar'], ['pagos', 'Pagos recibidos']].map(function (x) { return '<button type="button" data-fac="' + x[0] + '" aria-pressed="' + (FAC === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><span class="h-pie">Los cobros los lleva Cobros; aquí solo se consultan</span></div><div id="h-fac">' + facturas() + '</div></section>';
  }

  /* ── Contrato y plan ── */
  function plan() {
    var c = R.cliente, d = R.datos, H = R.historial || [], pc = F.planCompartido(), s = c.salud || {}, ini = d['inicio recoleccion'], v = c.vencimiento, ed = F.puedeEditar();
    var sug = F.sugPlan(), mx = Math.max(c.planKg || 0, c.kgMes || 0, sug || 0, 1) * 1.15, tot = ini && v ? Math.max(1, MK.dias(ini, v)) : 0, va = tot ? Math.max(0, Math.min(100, MK.dias(ini, MK.hoy) / tot * 100)) : 0, por = c.diasVence !== null && c.diasVence <= 90;
    var barra = function (t, kg, cl, sub) { return '<div class="' + cl + '"><span>' + t + '</span><div><i style="width:' + Math.max(2, kg / mx * 100).toFixed(1) + '%"></i></div><b>' + n1(kg) + ' kg</b><small>' + sub + '</small></div>'; };
    var ce = (R.servicio.porMes || []).filter(function (x) { return x.mes !== MK.hoy.slice(0, 7); }), pm = ce.length ? ce.reduce(function (a, x) { return a + x.kg; }, 0) / ce.length : 0;
    var S = F.sit(), nm = (F.SIT[S] || [F.titulo(S)])[0];
    var dist = R.distintivo || {}, C = R.certificados || [];
    return tit('Contrato y plan', d.contrato ? 'Contrato ' + E(d.contrato) : 'Sin número de contrato', (R.oportunidad ? '<a class="h-b" href="Contrato.html?p=contrato&cod=' + encodeURIComponent(R.oportunidad) + '" target="_blank" rel="noopener">' + IC('contrato', 17) + '<span>Ver el contrato</span></a><a class="h-b" href="Propuesta.html?p=propuesta&cod=' + encodeURIComponent(R.oportunidad) + '" target="_blank" rel="noopener">' + IC('documento', 17) + '<span>Ver la propuesta</span></a>' : '') + (ed ? bot('Cambiar plan o tarifas', 'lapiz', 'data-edit') : ''),
      '<div class="h-vida ' + (c.diasVence < 0 ? 'bad' : por ? 'warn' : '') + '"><div class="h-sh"><h3>' + (v ? (c.diasVence < 0 ? 'Venció hace ' + -c.diasVence + ' días' : c.diasVence <= 90 ? 'Vence en ' + c.diasVence + ' días' : 'Vigente, le quedan ' + (c.diasVence > 60 ? Math.round(c.diasVence / 30) + ' meses' : c.diasVence + ' días')) : 'No tiene fecha de vencimiento') + '</h3><div class="h-bs">' + bot('Dejar tarea', 'calendario', 'data-rt') + bot('Mensaje de renovación', 'correo', 'data-rm', por ? 'pri' : '') + '</div></div>' + (tot ? '<div class="li"><i style="width:' + va.toFixed(1) + '%"></i><u style="left:' + va.toFixed(1) + '%"><em>Hoy</em></u></div><div class="ex"><span>' + E(MK.fechaLarga(ini)) + '</span><span>' + E(MK.fechaLarga(v)) + '</span></div>' : '<p class="h-pie">Póngala en «Cambiar plan o tarifas» para que avise a tiempo.</p>') + '</div>') +
      '<div class="h-2"><section class="h-se"><h3>Lo que paga y lo que genera</h3>' + (pc ? '<p class="h-pie">El plan de ' + n1(c.planKg) + ' kg es de toda la empresa.</p>' : '') + '<div class="h-co">' + barra('Su plan', c.planKg || 0, 'pl', D(c.planCosto) + ' al mes') + barra('Lo que genera', c.kgMes || 0, 're', (c.planKg && !pc ? Math.round(c.kgMes / c.planKg * 100) + ' % del plan, ' : '') + 'promedio de 90 días' + (pm ? '. En los meses cerrados, ' + n1(pm) + ' kg' : '')) + (sug && sug !== c.planKg ? barra('Le conviene', sug, 'su', 'plan sugerido') : '') + '</div><p class="h-su">' + IC('tendencia', 17) + E(F.sugerencia()) + '</p></section>' +
      '<section class="h-se"><h3>Sus tarifas</h3><dl class="h-dl"><div><dt>Plan mensual</dt><dd>' + D(c.planCosto) + '</dd></div><div><dt>Kilos incluidos</dt><dd>' + n1(c.planKg) + ' kg</dd></div><div><dt>Kilo adicional</dt><dd>' + (d['tarifa kg adic'] !== '' && d['tarifa kg adic'] != null ? D(d['tarifa kg adic']) : '—') + '</dd></div><div><dt>Visita adicional</dt><dd>' + (d['tarifa visita adic'] !== '' && d['tarifa visita adic'] != null ? D(d['tarifa visita adic']) : '—') + '</dd></div><div><dt>Frecuencia</dt><dd>' + E(F.titulo(d.frecuencia) || '—') + '</dd></div><div><dt>Modalidad</dt><dd>' + E(F.titulo(d.modalidad) || 'Plan') + '</dd></div><div><dt>Facturación</dt><dd>' + E(F.titulo(d.facturacion) || '—') + '</dd></div></dl></section></div>' +
      '<section class="h-se"><div class="h-sh"><h3>Cómo está el servicio</h3></div>' + (F.fuera() ? '<div class="h-no bad">' + IC('candado', 19) + '<div><b>' + E(nm) + (d['fecha baja'] ? ' desde el ' + E(MK.fechaLarga(d['fecha baja'])) : '') + '</b><span>' + E(d['motivo baja'] || d.motivoEstado || 'Sin motivo anotado') + '. No aparece en las rutas.</span></div>' + (ed ? '<button class="h-b pri" data-sit="activo">' + IC('renovar', 17) + '<span>Reactivar</span></button>' : '') + '</div>' : '') +
      (ed ? '<div class="h-si" role="group" aria-label="Situación del servicio">' + [['activo', 'Activo', 'En las rutas'], ['pausa', 'En pausa', 'Lo pidió el cliente'], ['mora', 'Suspendido', 'Hasta que pague'], ['cierre', 'De baja', 'Cerró el local'], ['retiro', 'De baja', 'Se retiró']].filter(function (x) { return !F.fuera() || S === x[0] || (x[0] === 'cierre' && (S === 'mora' || S === 'pausa')); }).map(function (x) { var on = S === x[0]; return '<button type="button" ' + (on ? 'aria-pressed="true"' : 'data-sit="' + x[0] + '"') + ' class="' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div>' : '') + '<p class="h-pie">Al salir de servicio deja de aparecer en las rutas. Nada se borra: recibos, certificados y facturas se siguen viendo.' + (c.estado ? ' Estado operativo de hoy: <b>' + E(F.titulo(c.estado)) + '</b>.' : '') + '</p>' + (d.estadoPor ? '<p class="h-pie">Último cambio: ' + E(d.estadoPor) + (d.fechaEstado ? ' · ' + E(fc(d.fechaEstado)) : '') + '</p>' : '') + '</section>' +
      '<div class="h-2"><section class="h-se"><h3>Distintivo</h3><div class="h-f">' + cir('estrella', dist.entregado ? 'ok' : 'warn') + '<div><b>' + (dist.entregado ? 'Entregado el ' + E(fc(dist.entregado)) : 'Falta entregarlo') + '</b><small>' + E(dist.entregadoPor || 'El que va en la entrada del local') + '</small></div>' + (dist.entregado ? '<button class="h-ln" data-dist="0">Desmarcar</button>' : bot('Entregado hoy', 'check', 'data-dist="1"')) + '</div>' +
      '<h3 style="margin-top:22px">Certificados</h3>' + (C.length ? (CERT ? C : C.slice(0, 3)).map(function (x) { return '<div class="h-f">' + cir('sello', 'ok') + '<div><b>' + E(x.folio) + '</b><small>' + E(fc(x.desde)) + ' a ' + E(fc(x.hasta)) + ' · ' + n1(x.totalKg) + ' kg · ' + (x.visitas || 0) + ' visitas · emitido el ' + E(fc(x.fecha)) + '</small></div><a class="h-mi" title="Ver el certificado" aria-label="Ver el certificado ' + E(x.folio) + '" href="CertificadoVista.html?p=vercert&folio=' + encodeURIComponent(x.folio) + '" target="_blank" rel="noopener">' + IC('ojo', 18) + '</a></div>'; }).join('') : '<p class="h-pie">Todavía no se le ha emitido ninguno.</p>') + '<div class="h-bs" style="margin-top:12px">' + (C.length > 3 && !CERT ? '<button class="h-ln" data-certs>Ver los ' + C.length + '</button>' : '') + '<a class="h-b" href="MerEntregables.html?cli=' + encodeURIComponent(c.id) + '">' + IC('sello', 17) + '<span>Emitir certificado</span></a></div></section>' +
      '<section class="h-se"><h3>Cambios de plan y tarifas</h3>' + (H.length ? '<div class="cl">' + H.slice(0, 4).map(F.histItem).join('') + '</div>' + (H.length > 4 ? '<p class="h-pie"><button class="h-ln" data-lado="his">Ver los ' + H.length + ' cambios</button></p>' : '') : '<p class="h-pie">Sin cambios desde que existe el historial.</p>') + (d['notas comerciales'] ? '<h3 style="margin-top:22px">Notas comerciales</h3><div class="h-nt">' + E(d['notas comerciales']) + '</div>' : '') + '</section></div>';
  }

  /* ── Reglas de cobro (una sede; con varias sigue el cuadro de la empresa) ── */
  function cobro() {
    if (!R.cobro56 || F.ccMulti()) return tit('Reglas de cobro', 'Las usa Cobros para facturar') + '<div class="h-vj">' + (F.pCobro() || vac('moneda', 'Sin reglas de cobro')) + '</div>';
    var y = (R.cobro56.sedes || [])[0]; if (!y) return tit('Reglas de cobro', '') + vac('moneda', 'Sin reglas de cobro');
    var ok = y.regla && y.regla.conf, m = y.modalidad || 'plan', L = F.ccCobroLi(y);
    return tit('Reglas de cobro', ok ? 'Confirmadas por ' + E(y.regla.por || '—') + ' el ' + E(fc(y.regla.conf)) : 'Las usa Cobros para facturar', F.puedeEditar() ? bot(ok ? 'Editar' : 'Confirmar', ok ? 'lapiz' : 'check', 'data-cobro', ok ? '' : 'pri') : '') +
      (ok ? '' : '<div class="h-no warn">' + IC('alerta', 19) + '<div><b>Falta confirmarlas</b><span>Vienen de la ficha y de su propuesta. Revíselas antes de que Cobros facture con ellas.</span></div></div>') +
      '<div class="h-fr"><p>Se le cobra <b>' + E(F.ccModTx(m).toLowerCase()) + '</b>' + (m === 'plan' ? ' de <b>' + L[0][1] + '</b> con <b>' + L[1][1] + '</b> incluidos.' : ' a <b>' + L[0][1] + '</b>.') + '</p>' + (m === 'plan' ? '<p>Si se pasa, cada kilo de más vale <b>' + L[2][1] + '</b> y cada visita de más, <b>' + L[3][1] + '</b>.</p>' : '') + '<p>ITBMS: <b>' + E(F.ccItbms(y)) + '</b>.' + (ok && y.regla.pago ? ' Paga por <b>' + E(y.regla.pago) + '</b>' + (y.regla.dias ? ' a <b>' + y.regla.dias + ' días</b>' : '') + '.' : '') + '</p></div>' +
      '<section class="h-se"><h3>Qué recibe y a nombre de quién</h3><div class="h-do">' + [['billete', 'Factura', 'Una, a ' + (R.cliente.razon || F.nomEmpresa())], ['camion', 'Recibos', 'Uno por visita, de esta sede'], ['sello', 'Certificado', 'Formato actual'], ['estrella', 'Distintivo', 'El de esta sede']].map(function (x) { return '<div>' + cir(x[0]) + '<b>' + x[1] + '</b><small>' + E(x[2]) + '</small></div>'; }).join('') + '</div><p class="h-pie">Con una sola sede esto es automático. Si se agrega otra, aquí se elige cómo va cada documento.</p></section>';
  }

  /* ── Contactos y actividad ── */
  function contactos() {
    var C = R.contactos || [];
    return tit('Contactos y actividad', C.length + (C.length === 1 ? ' contacto' : ' contactos'), bot('Agregar contacto', 'mas', 'data-nc') + bot('Nueva tarea', 'tarea', 'data-nt') + bot('Anotar', 'nota', 'data-ra', 'pri')) +
      '<div class="h-pe">' + (C.map(function (k, i) {
        var t = k.celular || k.telefono, ok = t && t.replace(/\D/g, '').length >= 7;
        return '<article><span class="av">' + E(MK.ini(k.nombre)) + '</span><div class="tx"><b>' + E(k.nombre) + '</b><small>' + E(k.cargo || (k.deFicha ? 'El de la ficha: lo usan Logística y Cobros' : k.principal ? 'Contacto principal' : 'Contacto')) + '</small><span>' + E(t || 'Sin teléfono') + '</span><span>' + E(k.correo || 'Sin correo') + '</span></div><div class="ac">' +
          (ok ? '<a class="fx-i" title="Llamar" aria-label="Llamar a ' + E(k.nombre) + '" data-ll="' + i + '" href="tel:' + E(t.replace(/[^\d+]/g, '')) + '">' + IC('telefono', 18) + '</a><button class="fx-i wa" title="WhatsApp" aria-label="WhatsApp a ' + E(k.nombre) + '" data-wa="' + i + '">' + IC('whatsapp', 18) + '</button>' : '') + (k.correo ? '<button class="fx-i" title="Correo" aria-label="Correo a ' + E(k.nombre) + '" data-ml="' + i + '">' + IC('correo', 18) + '</button>' : '') + '<span class="sp"></span><button class="h-mi" title="Editar" aria-label="Editar a ' + E(k.nombre) + '" data-ec="' + i + '">' + IC('lapiz', 17) + '</button>' + (k.id ? '<button class="h-mi" title="Borrar" aria-label="Borrar a ' + E(k.nombre) + '" data-bc="' + i + '">' + IC('basura', 17) + '</button>' : '') + '</div></article>'; }).join('') || vac('personas', 'Sin contactos registrados')) + '</div>' +
      '<div class="h-2 h-act"><section class="h-se"><div class="h-sh"><h3>Lo que ha pasado</h3></div>' + F.linea() + '</section><section class="h-se"><div class="h-sh"><h3>Tareas</h3></div>' + F.tareas() + '</section></div>';
  }

  /* ── Propuestas ── */
  function propuestas(L, cod) {
    var P = ['Registrado', 'Propuesta enviada', 'En negociación', 'Contrato en proceso', 'Firmado'], paso = function (e) { var i = P.indexOf(e); return i < 0 ? (/cartera/i.test(e) ? 5 : /Formulario/.test(e) ? 1 : 1) : i + 1; };
    return tit('Propuestas', L.length ? L.length + (L.length === 1 ? ' propuesta' : ' propuestas') : 'Ampliar el servicio, cambiar el plan u ofrecer algo nuevo', F.puedeEditar() ? '<button type="button" class="h-b pri" id="pp-nueva">' + IC('mas', 17) + '<span>Nueva propuesta</span></button>' : '') +
      (L.length ? '<div class="h-pr">' + L.map(function (x) { var n = paso(x.estado), pe = /perdid|rechaz/i.test(x.estado); return '<article><div class="ca"><b>' + E(x.cod) + '</b><strong>' + D(x.valor) + '<small>al mes</small></strong></div><p>' + E(x.empresa) + (x.gran && x.sedes >= 2 ? ' · ' + x.sedes + ' sedes' : '') + ((x.kgMes || 0) >= 100 ? ' · gran generador' : '') + '</p><div class="pa ' + (pe ? 'bad' : '') + '" aria-hidden="true">' + P.map(function (z, i) { return '<i class="' + (i < n ? 'ya' : '') + '"></i>'; }).join('') + '</div><div class="pi"><span>' + E(x.estado) + (x.fecha ? ' · ' + E(MK.fecha(x.fecha)) : '') + '</span>' + (x.gran ? '<a class="h-b" href="MerCuenta.html?id=' + encodeURIComponent(x.cod) + '"><span>Cuenta</span></a>' : '') + '<a class="h-b" href="MerOportunidad.html?id=' + encodeURIComponent(x.cod) + '"><span>Abrir</span></a></div></article>'; }).join('') + '</div>'
        : vac('documento', 'Todavía no tiene propuestas', 'Cuando se le haga una, aquí se ve en qué paso va.'));
  }

  /* ── lo que se toca dentro de las hojas ── */
  function liga(m) {
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mes],[data-nm],[data-fac],[data-ofrecer],[data-certs]'); if (!b) return;
      if (b.hasAttribute('data-certs')) { CERT = true; F.repinta(); return; }
      if (b.hasAttribute('data-mes')) { var v = b.getAttribute('data-mes'); MES = MES === v ? null : v || null; [].forEach.call(m.querySelectorAll('.h-gr button'), function (x) { x.classList.toggle('on', x.getAttribute('data-mes') === MES); }); cambia('h-vis', visitas()); }
      else if (b.hasAttribute('data-nm')) { NM = +b.getAttribute('data-nm'); apri(b); MES = null; cambia('h-gra', grafica()); cambia('h-vis', visitas()); }
      else if (b.hasAttribute('data-fac')) { FAC = b.getAttribute('data-fac'); apri(b); cambia('h-fac', facturas()); }
      else F.nuevaPropuesta();
    });
  }
  function apri(b) { [].forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b); }); }
  function cambia(id, h) { var e = document.getElementById(id); if (!e) return; e.innerHTML = h; e.classList.remove('h-nv'); void e.offsetWidth; e.classList.add('h-nv'); [].forEach.call(e.querySelectorAll('[data-lado]'), function (x) { x.onclick = function (z) { z.preventDefault(); F.lado(x.getAttribute('data-lado')); }; }); }
  /* 3.241 · la fila de sedes cuando no caben: flechas a los lados, rueda del ratón y el dedo; la que está abierta siempre queda a la vista */
  function fila(s) {
    var b = function (d, t) { return '<button type="button" class="hj-mv" data-mv="' + d + '" title="' + t + '" aria-label="' + t + '">' + IC('flecha', 16) + '</button>'; };
    return '<div class="hj-fila">' + b(-1, 'Sedes anteriores') + '<div class="hj-ver">' + s + '</div>' + b(1, 'Más sedes') + '</div>';
  }
  function filaViva() {
    var f = document.querySelector('.hj-fila'), v = f && f.querySelector('.hj-ver'); if (!v) return;
    var B = f.querySelectorAll('.hj-mv'), on = v.querySelector('.chip.on'),
      mide = function () { f.classList.toggle('mas', v.scrollWidth > f.clientWidth + 2); var x = v.scrollLeft, m = v.scrollWidth - v.clientWidth - 2; B[0].disabled = x <= 2; B[1].disabled = x >= m; f.classList.toggle('hay-a', x > 2); f.classList.toggle('hay-d', x < m); };
    mide(); if (on) v.scrollLeft = on.offsetLeft - v.offsetLeft - (v.clientWidth - on.offsetWidth) / 2; mide();
    v.onscroll = mide; if (window.ResizeObserver) new ResizeObserver(mide).observe(f);
    [].forEach.call(B, function (b) { b.onclick = function () { v.scrollBy({ left: b.dataset.mv * v.clientWidth * .75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; });
    v.addEventListener('wheel', function (e) { if (!f.classList.contains('mas') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); v.scrollLeft += e.deltaY; }, { passive: false });
  }
  window.HOJAS = { fila: fila, filaViva: filaViva, fam: function (id) { return FAM[id] || ''; }, datos: function (r, f) { if (R && R.cliente.id !== r.cliente.id) { MES = null; FAC = 'todas'; CERT = false; } R = r; F = f; }, cabeza: cabeza, foto: foto, indice: indice, marca: marca, espera: espera, falla: falla, sede: sede, contratado: contratado, mc49: mc49, recolecciones: recolecciones, cuenta: cuenta, plan: plan, cobro: cobro, contactos: contactos, propuestas: propuestas, liga: liga, tit: tit, bot: bot, cir: cir, vac: vac };
})();
