/* Cobros 3.182 · Cargar facturas y pagos, y «empezar desde cero» (prefijo e2-).
   Un archivo o los dos, cuando los tengan. Los archivos se leen con los mismos lectores de siempre (leerSage, leerSageFac
   y leerLote, en Cobros.html); qué es nuevo, qué ya estaba y a qué factura va cada pago lo decide el servidor, con una sola
   regla (api_cobPrevia y api_cobCargarLote). La pantalla no pregunta nada: lo que no se puede leer queda aparte. */
(function () {
  'use strict';
  var h = Cob2.h, $ = h.$, $$ = h.$$, esc = h.esc, ic = h.ic, D = h.D, fl = h.fl, pl = h.pl, C = { fase: 'vacio' }, S = { pg: 0, lt: 0, dv: '' };
  /* lo que se acaba de anotar se guarda antes de tocar la base entera */
  function primero(f) { return window.Fic ? Fic.manda().then(f) : f(); }
  function b() { return MK.base || {}; }
  function n0(v) { return Number(v || 0).toLocaleString('en-US'); }
  function fc(i) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(i || ''); return m ? +m[3] + ' ' + 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')[m[2] - 1] + ' ' + m[1] : ''; }
  function sin(t) { return String(t == null ? '' : t).replace(/¤(\d+|\?)/g, ''); }

  /* ═══ LEER ═══ */
  var XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  function conXlsx(f) { if (window.XLSX) return f(); var t = document.createElement('script'); t.src = XLSX_URL; t.onload = f; t.onerror = function () { C = { fase: 'vacio' }; MK.repintar(); MK.aviso('No se pudo cargar el lector de Excel. Revisa la conexión.'); }; document.head.appendChild(t); }
  function leeArchivo(f) {
    return new Promise(function (ok) {
      var rd = new FileReader(), xl = /\.xlsx?$/i.test(f.name);
      rd.onload = function (e) {
        try {
          if (!xl) return ok({ nombre: f.name, txt: String(e.target.result) });
          var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' }), H = [];
          wb.SheetNames.forEach(function (n) { var ws = wb.Sheets[n], rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: true }); if (rows.length) H.push({ hoja: n, rows: rows, csv: XLSX.utils.sheet_to_csv(ws, { FS: '\t', rawNumbers: false, dateNF: 'dd/mm/yyyy' }) }); });
          ok({ nombre: f.name, hojas: H });
        } catch (x) { ok({ nombre: f.name, error: 'No se pudo leer ' + f.name + '.' }); }
      };
      rd.onerror = function () { ok({ nombre: f.name, error: 'No se pudo leer ' + f.name + '.' }); };
      if (xl) rd.readAsArrayBuffer(f); else rd.readAsText(f);
    });
  }
  /* los títulos no siempre están en la primera fila (Sage pone arriba la empresa y el período): se buscan en las primeras 15.
     Si las facturas y los pagos vienen lado a lado, se separan. */
  function tablas(t) {
    if (!t.rows) return [t];
    for (var i = 0; i < Math.min(15, t.rows.length); i++) {
      var r = t.rows[i], sf = esSageFac(r), sp = esSage(r); if (!sf && !sp) continue;
      if (!(sf && sp)) return [{ hoja: t.hoja, off: i, rows: t.rows.slice(i) }];
      var T = [], a = 0, j; for (j = 0; j <= r.length; j++) if (j === r.length || String(r[j] == null ? '' : r[j]).trim() === '') { if (j > a) T.push([a, j]); a = j + 1; }
      return T.map(function (c) { return { hoja: t.hoja, off: i, rows: t.rows.slice(i).map(function (f) { return f.slice(c[0], c[1]); }) }; });
    }
    /* una lista cualquiera: los títulos son la primera fila con monto y con factura o cliente */
    var L = (t.csv || '').split('\n'), q = function (l) { return l.split('\t').map(function (x) { return qa(x.trim().toLowerCase().replace(/[°º#.:]/g, '')).replace(/\s+/g, ' ').trim(); }); };
    for (i = 0; i < Math.min(15, L.length); i++) { var c = q(L[i]), hay = function (k) { return c.some(function (x) { return SIN[k].indexOf(x) >= 0; }); }; if (hay('monto') && (hay('factura') || hay('cliente'))) return [{ hoja: t.hoja, off: i, csv: L.slice(i).join('\n') }]; }
    return [t];
  }
  /* corre un lector de siempre, sin que repinte, y devuelve lo que dejó en LOTE */
  function corre(fn) { var rp = MK.repintar, av = MK.aviso; corre.t = ''; MK.repintar = function () {}; MK.aviso = function (t) { corre.t = t; }; window.LOTE = null; try { fn(); } catch (e) { corre.t = 'No se pudo leer.'; window.LOTE = null; } finally { MK.repintar = rp; MK.aviso = av; } var L = window.LOTE; window.LOTE = null; return L; }
  function fila(r, arch, off) {
    return { fila: (r.fila || r.n || 0) + off, archivo: arch, factura: r.factura || '', fecha: r.fecha || '', cliente: r.cliente || '', ruc: r.ruc || '', monto: r.monto || 0, subtotal: r.subtotal, itbms: r.itbms, referencia: r.ref || '', metodo: r.metodo || '', nota: r.nota || '', malo: r.malo || '' };
  }
  function lee(files) {
    files = [].slice.call(files || []); if (!files.length || MK.soloVer) return;
    C = { fase: 'lee' }; if (MK.seccion !== 'lote') MK.ir('lote'); else MK.repintar();
    conXlsx(function () {
      Promise.all(files.map(leeArchivo)).then(function (A) {
        var d = { facturas: [], pagos: [], notas: [] }, mal = [], nada = [], raros = [], nom = [], base = b(), f0 = base.facturas, p0 = base.pagos;
        /* los lectores solo leen: qué es nuevo y qué no lo decide el servidor */
        base.facturas = []; base.pagos = [];
        try {
          A.forEach(function (a) {
            if (a.error) return mal.push(a.error);
            var algo = 0;
            (a.hojas || [{ txt: a.txt }]).reduce(function (l, t) { return l.concat(tablas(t)); }, []).forEach(function (t) {
              var c0 = t.rows ? t.rows[0] : null, off = t.off || 0, L;
              if (!c0 && !(t.csv || t.txt || '').trim()) return;
              if (c0 && esSageFac(c0)) L = corre(function () { leerSageFac(t.rows, a.nombre, 'archivo'); });
              else if (c0 && esSage(c0)) L = corre(function () { leerSage(t.rows, a.nombre, 'archivo'); });
              else L = corre(function () { window.LOTE = { txt: t.csv || t.txt, archivo: (t.hoja && !/^(hoja|sheet)\s*\d*$/i.test(t.hoja) ? t.hoja : a.nombre) }; leerLote(true); });
              if (!L || !L.filas) { nada.push(t.hoja && a.hojas.length > 1 ? 'la hoja «' + t.hoja + '» de ' + a.nombre : a.nombre); return; }
              algo = 1;
              L.filas.concat((L.sage && L.sage.sinLeer) || []).forEach(function (r) {
                if (/^\s*total/i.test(r.factura || '') || /^\s*(sub)?total/i.test(r.cliente || '') || (!r.factura && !r.cliente && !r.fecha)) return;   // la fila de totales no es una factura
                var x = fila(r, a.nombre, off);
                if (r.tipo === 'NC' || (r.tipo === 'F' && x.monto < 0)) d.notas.push(Object.assign({}, x, { nota: x.factura, monto: Math.abs(x.monto) })); else (r.tipo === 'P' ? d.pagos : d.facturas).push(x);
              });
              if (L.sage) raros = raros.concat((L.sage.raros || []).filter(function (t) { return !/no cuadra por sí solo/.test(t); }));
            });
            if (algo) nom.push(a.nombre);
          });
        } finally { base.facturas = f0; base.pagos = p0; }
        var total = d.facturas.length + d.pagos.length + d.notas.length;
        if (!total) { C = { fase: 'vacio' }; MK.repintar(); MK.aviso(mal[0] || 'No encontré facturas ni pagos en ese archivo. Tiene que traer la fila de títulos.'); return; }
        d.archivo = nom.join(' + ');
        MK.llamar('api_cobPrevia', d).then(function (r) { C = { fase: 'previa', d: d, r: r, mal: mal.concat(nada.map(function (n) { return 'No reconocí ' + n + '.'; })), raros: raros }; if (MK.seccion === 'lote') MK.repintar(); },
          function () { C = { fase: 'vacio' }; MK.repintar(); });
      });
    });
  }

  /* ═══ LA PANTALLA ═══ */
  function vista() {
    var lg = C.fase === 'lee', H = h.franja() + '<div class="cb" id="cb-car"><header class="cb-h"><div><h1>Cargar facturas y pagos</h1><p>' + (C.fase === 'previa' ? 'Así queda. Todavía no se ha guardado nada.' : 'Un archivo o los dos, cuando los tengas. El sistema reconoce qué es cada uno.') + '</p></div></header>';
    if (C.fase === 'previa') return H + previa() + '</div>';
    H += (C.hecho ? hecho(C.hecho) : '') + '<div class="so escribe' + (lg ? ' lee' : '') + '" id="cb-so"><input type="file" id="cb-ar" multiple accept=".xlsx,.xls,.csv,.txt"><div class="hj"><div class="h1' + (lg ? ' si' : '') + '">' + ic('factura', 26) + '<b>Lista de facturas</b><small>Lo que se facturó</small></div><div class="h2' + (lg ? ' si' : '') + '">' + ic('billete', 26) + '<b>Diario de cobros</b><small>Lo que pagaron</small></div></div>' +
      '<input type="hidden" id="lt-fmt" value="' + esc(Cob2.E.fmt || 'auto') + '">' + (lg ? '<h2>Leyendo…</h2><p class="ld"><i></i></p>' : '<h2>Suelta aquí lo que tengas</h2><p>Facturas, pagos o los dos. En Excel, y en cualquier orden.</p><div class="bs"><label class="cb-b pri" for="cb-ar">' + ic('subir', 15) + 'Elegir archivos</label></div>') + '</div>';
    return H + (lg ? '' : aparte() + cargas() + pega()) + '</div>';
  }
  function hecho(r) {
    var t = [r.facturas ? pl(r.facturas, 'factura', 'facturas') : '', r.pagos ? pl(r.pagos, 'pago', 'pagos') : '', r.notas ? pl(r.notas, 'nota de crédito', 'notas de crédito') : ''].filter(Boolean).join(' y ');
    return '<div class="e2-ok" role="status"><span>' + ic('check', 18) + '</span><p><b>' + (r.nada ? 'Todo eso ya estaba cargado' : t ? 'Quedó guardado: ' + t : 'Nada nuevo por guardar') + '</b><small>' + (r.nada ? 'No se duplicó nada.' : (r.llegaron ? pl(r.llegaron, 'pago que esperaba encontró', 'pagos que esperaban encontraron') + ' su factura. ' : '') + (r.ya ? n0(r.ya) + (r.ya === 1 ? ' ya estaba. ' : ' ya estaban. ') : '')) + '</small></p>' + (r.loteId ? '<button class="cb-b escribe" onclick="Cag.quita(\'' + r.loteId + '\')">Deshacer</button>' : '') + '<button class="cb-b" onclick="MK.ir(\'inicio\')">Ir al Inicio</button></div>';
  }
  function previa() {
    var r = C.r, T = function (t, n, s) { return '<div><span>' + t + '</span><b class="num">' + n0(n) + '</b><small>' + s + '</small></div>'; }, nada = !r.facturas && !r.pagos && !r.notas && !r.aparte.length, A = r.aparte, pg = r.pagos;
    var H = '<div class="e2-nu">' + T('Facturas nuevas', r.facturas, r.facturas ? D(r.totalFacturas) : 'Ninguna en lo que subiste') + T('Pagos nuevos', r.pagos, r.pagos ? D(r.totalPagos) : 'Ninguno en lo que subiste') + T('Ya estaban', r.ya, 'No se duplican') + T('Quedan aparte', A.length, 'No frena la carga') + '</div>';
    var I = r.iguales.length ? '<section class="e2-cd e2-li"><header><h2>Mismo número, otra factura</h2><p>Cambian de cliente o de fecha, así que entran como nuevas.</p></header>' + r.iguales.map(function (x) { return '<div class="e2-ig"><b>' + esc(x.num.replace(/^0+(?=\d)/, '')) + '</b><span>' + esc(x.cliente) + '</span><span>' + fc(x.fecha) + '</span><b class="num">' + D(x.monto) + '</b><em class="' + (x.nueva ? 'v' : '') + '">' + (x.nueva ? 'Nueva' : 'Ya estaba') + '</em></div>'; }).join('') + '</section>' : '';
    var L = [];
    if (r.facturas) L.push('<section class="e2-cd"><h2>' + (r.facturas === 1 ? 'Una factura nueva' : n0(r.facturas) + ' facturas nuevas') + '</h2><p>' + (r.desde === r.hasta ? 'Del ' + fl(r.hasta, 1) : 'Del ' + fl(r.desde, 1) + ' al ' + fl(r.hasta, 1)) + '.' + (r.sinCuenta ? ' ' + pl(r.sinCuenta, 'es de un cliente que no está', 'son de clientes que no están') + ' en el sistema: ' + (r.sinCuenta === 1 ? 'entra' : 'entran') + ' con el nombre del archivo.' : '') + (r.notas ? ' ' + pl(r.notas, 'nota de crédito rebaja', 'notas de crédito rebajan') + ' su factura.' : '') + '</p></section>');
    if (pg || r.llegaron) L.push('<section class="e2-cd"><h2>Cada pago, a su factura</h2><p>Se amarran por número, cliente, monto y fecha.</p><ul class="e2-pu">' +
      (r.encontraron ? '<li class="v">' + pl(r.encontraron, 'pago encontró', 'pagos encontraron') + ' su factura</li>' : '') + (r.llegaron ? '<li class="v">' + pl(r.llegaron, 'pago que esperaba encuentra', 'pagos que esperaban encuentran') + ' hoy su factura</li>' : '') +
      (r.esperan ? '<li class="a">' + pl(r.esperan, 'pago espera', 'pagos esperan') + ' una factura que no ha llegado</li>' : '') + (r.sinFactura ? '<li class="a">' + pl(r.sinFactura, 'pago no dice', 'pagos no dicen') + ' de qué factura ' + (r.sinFactura === 1 ? 'es' : 'son') + '</li>' : '') + '</ul>' +
      (r.esperan ? '<p>' + (r.esperan === 1 ? 'Cuando esa factura entre, el pago se amarra solo.' : 'Cuando esas facturas entren, los pagos se amarran solos.') + '</p>' : '') + '</section>');
    if (A.length) L.push('<section class="e2-cd"><h2>' + (A.length === 1 ? 'Una fila quedó aparte' : n0(A.length) + ' filas quedaron aparte') + '</h2><p>' + (A.length === 1 ? esc(donde(A[0])) + ': ' + esc(A[0].por) + '. ' : '') + 'Lo demás entra completo.</p>' + (A.length > 1 ? '<ul class="e2-pu l">' + A.slice(0, 5).map(function (x) { return '<li>' + esc(donde(x)) + ': ' + esc(x.por) + '</li>'; }).join('') + (A.length > 5 ? '<li>Y ' + n0(A.length - 5) + ' más. Las ves todas aquí mismo después de guardar.</li>' : '') + '</ul>' : '') + '</section>');
    if (C.mal.length) L.push('<section class="e2-cd"><h2>Algo no se leyó</h2><p>' + C.mal.map(esc).join('<br>') + '</p></section>');
    if (C.raros.length) L.push('<details class="e2-cd e2-ra"><summary>' + pl(C.raros.length, 'nota del diario para contabilidad', 'notas del diario para contabilidad') + '</summary><ul class="e2-pu l">' + C.raros.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details>');
    return H + '<div class="e2-pv' + (I ? '' : ' uno') + '">' + I + '<div class="e2-co">' + L.join('') + '</div></div>' +
      '<div class="gu2"><span>' + (nada ? 'Todo eso ya estaba. No hay nada nuevo.' : 'Se guarda todo de una vez.') + '</span><button class="cb-b" onclick="Cag.otra()">' + (nada ? 'Volver' : 'Cancelar') + '</button>' + (nada ? '' : '<button class="cb-b pri escribe" onclick="Cag.guarda(this)">' + ic('check', 15) + 'Guardar</button>') + '</div>';
  }
  function donde(x) { var a = x.tipo === 'P' ? 'pagos' : x.tipo === 'NC' ? 'notas' : 'facturas'; return (x.fila ? 'Fila ' + x.fila + ' del archivo de ' + a : 'Una fila de ' + a) + (x.datos && x.datos.cliente ? ' (' + x.datos.cliente + ')' : ''); }
  function guarda(btn) {
    if (btn) MK.ocupado(btn, true, 'Guardando…');
    primero(function () { return MK.llamar('api_cobCargarLote', C.d); }).then(function (r) { C = { fase: 'vacio', hecho: r }; Cob2.E.hechos = {}; Cob2.E.ab = ''; MK.recargar().then(function () { MK.repintar(); scrollTo(0, 0); }); }, function () { if (btn) MK.ocupado(btn, false); });
  }

  /* ── lo que quedó aparte: se ve cuando se quiera ── */
  function falta(x) { var d = x.datos || {}, F = []; if (x.tipo === 'F' && !d.factura) F.push(['factura', 'Número', 'text']); if (!d.fecha) F.push(['fecha', 'Fecha', 'date']); if (!(d.monto > 0)) F.push(['monto', 'Monto', 'text']); return F; }
  function aparte() {
    var A = b().aparte || []; if (!A.length) return '';
    return '<section class="e2-cd e2-li" id="e2-ap"><header><h2>Quedaron aparte<em>' + A.length + '</em></h2><p>No entraron porque algo no cuadraba. Míralas cuando quieras: no frenan nada.</p></header>' + A.slice(0, S.ap ? 999 : 5).map(function (x) {
      var d = x.datos || {}, F = falta(x), id = x.loteId + '|' + x.i, q = "'" + x.loteId + "'," + x.i;
      return '<div class="e2-af" data-id="' + esc(id) + '"><div><b>' + (x.tipo === 'P' ? 'Pago' : x.tipo === 'NC' ? 'Nota de crédito' : 'Factura') + (d.factura ? (x.tipo === 'P' ? ' a la ' : ' ') + esc(d.factura) : '') + (d.monto > 0 ? ' de ' + D(d.monto) : '') + '</b><small>' + esc([d.cliente, d.fecha ? fl(d.fecha, 1) : ''].filter(Boolean).join(' · ')) + '</small><small class="am">' + esc(x.por.charAt(0).toUpperCase() + x.por.slice(1)) + '.</small></div>' +
        '<div class="e2-in escribe">' + F.map(function (f) { return '<label>' + f[1] + '<input data-k="' + f[0] + '" type="' + f[2] + '"' + (f[0] === 'monto' ? ' inputmode="decimal" placeholder="0.00"' : '') + '></label>'; }).join('') + '<button class="cb-b" onclick="Cag.fila(this,' + q + ',\'descartar\')">Descartar</button>' + (x.tipo === 'NC' ? '' : '<button class="cb-b" onclick="Cag.fila(this,' + q + ',\'cargar\')">Cargarla</button>') + '</div></div>';
    }).join('') + (A.length > 5 && !S.ap ? '<button class="cb-lk e2-mas" onclick="Cag.verA()">Ver las ' + A.length + '</button>' : '') + '</section>';
  }
  function resuelve(btn, l, i, que) {
    var z = btn.closest('.e2-af'), d = {}, mal = ''; $$('input', z).forEach(function (t) { var v = t.value.trim(); if (que === 'cargar' && !v && !mal) mal = t; d[t.dataset.k] = t.dataset.k === 'monto' ? Number(v.replace(/[^\d.]/g, '')) || 0 : v; });
    if (mal) { mal.focus(); MK.aviso('Escribe lo que falta para cargarla.'); return; }
    MK.ocupado(btn, true); primero(function () { return MK.llamar('api_cobAparte', l, i, que, d); }).then(function (r) { z.classList.add('va'); setTimeout(function () { C.hecho = null; MK.recargar(); Cob2.di(que === 'cargar' ? 'Quedó cargada' + (r.aFavor > 0.009 ? '. Sobraron ' + D(r.aFavor) + ' y quedan a favor del cliente' : '') : 'Descartada'); }, h.quieto ? 0 : 260); }, function () { MK.ocupado(btn, false); });
  }

  /* ── últimas cargas ── */
  function cargas() {
    var L = b().lotes || [], N = S.lt ? L : L.slice(0, 5);
    return '<section class="e2-cd e2-li"><header class="e2-cf"><h2>Últimas cargas</h2><button class="cb-b escribe" onclick="nuevaFactura()">' + ic('mas', 15) + 'Nueva factura a mano</button></header>' + (N.length ? N.map(function (l) {
      var a = l.estado === 'ANULADO', q = [l.facturas ? pl(l.facturas, 'factura', 'facturas') : '', l.pagos ? pl(l.pagos, 'pago', 'pagos') : '', l.notas ? pl(l.notas, 'nota', 'notas') : ''].filter(Boolean).join(' y ') || 'Nada nuevo';
      return '<div class="e2-lo' + (a ? ' no' : '') + '"><i class="' + (a ? '' : l.pagos ? 'v' : 'z') + '"></i><b>' + esc(l.archivo || 'Carga') + '</b><span>' + fl((l.fecha || '').slice(0, 10), 1) + (l.quien ? '<small>' + esc(l.quien) + '</small>' : '') + '</span><span>' + q + '</span><span>' + (a ? 'Anulada' + (l.motivo ? '<small>' + esc(l.motivo) + '</small>' : '') : l.ya ? pl(l.ya, 'ya estaba', 'ya estaban') : '') + '</span><span class="r">' + (a ? '' : '<button class="cb-lk escribe" onclick="Cag.quita(\'' + esc(l.loteId) + '\')">Anular</button>') + '</span></div>';
    }).join('') : '<p class="e2-va">Todavía no se ha cargado ningún archivo.</p>') + (L.length > 5 && !S.lt ? '<button class="cb-lk e2-mas" onclick="Cag.todas()">Ver las ' + L.length + '</button>' : '') + '</section>';
  }
  function quita(L) {
    var l = (b().lotes || []).filter(function (x) { return x.loteId === L; })[0] || {};
    MK.hoja('<div class="cb cb-ho"><h2>Anular esta carga</h2><p>Salen las facturas y los pagos que entraron con ella' + (l.archivo ? ' (' + esc(l.archivo) + ')' : '') + ', y todo queda como antes. Se guarda copia.</p><label class="lb" for="cb-qm">Por qué se anula</label><input class="in" id="cb-qm"><div class="bs fin"><button class="cb-b" onclick="MK.cerrarHoja()">Cancelar</button><button class="cb-b pri" id="cb-qs">Sí, anularla</button></div></div>');
    $('#cb-qs').onclick = function () { var m = MK.val('cb-qm'), t = this; if (!m) { MK.aviso('Escribe por qué se anula.'); return; } MK.ocupado(t, true); primero(function () { return MK.llamar('api_cobAnularLote', L, m); }).then(function () { MK.cerrarHoja(); C = { fase: 'vacio' }; MK.recargar(); Cob2.di('Carga anulada'); }, function () { MK.ocupado(t, false); }); };
  }
  function pega() {
    var f = Cob2.E.fmt || 'auto';
    return '<div class="hr-pe escribe"><button class="cb-lk" aria-expanded="' + !!S.pg + '" onclick="Cag.abreP()">Pegar lo copiado de Excel</button><label>Fechas del archivo<select onchange="Cob2.E.fmt=this.value;document.getElementById(\'lt-fmt\').value=this.value">' + [['auto', 'Detectar solas'], ['dmy', 'Día, mes, año'], ['mdy', 'Mes, día, año']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === f ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label></div>' +
      (S.pg ? '<div class="hr-px escribe"><textarea id="hr-tx" aria-label="Lo copiado de Excel" placeholder="Pega aquí, con la fila de títulos. Reconoce Tipo, Fecha, Factura, Cliente, RUC, Monto y Referencia."></textarea><button class="cb-b pri" onclick="Cag.leeP()">' + ic('check', 15) + 'Leer</button></div>' : '');
  }
  function tras() {
    var s = $('#cb-so'), i = $('#cb-ar'); if (!s || !i) return; i.onchange = function () { if (i.files.length) lee(i.files); };
    ['dragenter', 'dragover'].forEach(function (e) { s.addEventListener(e, function (x) { x.preventDefault(); s.classList.add('en2'); }); }); s.addEventListener('dragleave', function () { s.classList.remove('en2'); }); s.addEventListener('drop', function (x) { x.preventDefault(); s.classList.remove('en2'); lee(x.dataTransfer && x.dataTransfer.files); });
  }

  /* ═══ AJUSTES › DATOS: empezar desde cero ═══ */
  function datos() {
    var F = b().facturas || [], P = (b().pagos || []).filter(function (p) { return !p.anulado; }), c = h.corte(), K = b().copias || [], ad = b().esAdmin, hay = F.length || P.length;
    return '<div class="e2-dt"><section class="e2-cd"><h2>Lo que hay cargado</h2><dl class="e2-dl">' + [['Facturas', n0(F.length)], ['Pagos', n0(P.length)], ['Facturas hasta el', c.f ? fl(c.f, 1) : 'Sin facturas'], ['Pagos hasta el', c.p ? fl(c.p, 1) : 'Sin pagos']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd class="num">' + x[1] + '</dd></div>'; }).join('') + '</dl></section>' +
      '<section class="e2-cd"><h2>Empezar desde cero</h2><p>Quita todas las facturas y los pagos de Cobros, para cargar la base completa de contabilidad. Los clientes, sus contactos y los recibos de Logística no se tocan.</p><ul class="e2-si">' + ['Antes se guarda una copia de todo', 'Solo lo puede hacer el administrador', 'Se puede devolver desde esa copia'].map(function (t) { return '<li>' + ic('check', 17) + t + '</li>'; }).join('') + '</ul>' +
      (!ad ? '' : hay ? '<label class="e2-lb" for="e2-em">Escribe EMPEZAR para confirmar</label><div class="e2-em"><input id="e2-em" autocomplete="off" autocapitalize="characters" oninput="Cag.emp(this)"><button class="cb-b e2-ro" id="e2-eb" disabled onclick="Cag.vacia(this)">Guardar copia y vaciar</button></div>' : '<p class="e2-nt">Ahora no hay facturas ni pagos. <button class="cb-lk" onclick="MK.ir(\'lote\')">Cargar la base</button></p>') + '</section>' +
      (ad && K.length ? '<section class="e2-cd e2-li e2-an"><header><h2>Copias guardadas</h2><p>Devolver una copia pone otra vez esas facturas y esos pagos. Lo que haya ahora también se guarda antes.</p></header>' + K.slice(0, 8).map(function (k) { var f = String(k.fecha); return '<div class="e2-cp"><div><b>' + fl(f.slice(0, 10), 1) + ', ' + esc(hora(f.slice(11, 16))) + '</b><small>' + pl(k.facturas, 'factura', 'facturas') + ' y ' + pl(k.pagos, 'pago', 'pagos') + ' · ' + esc(k.quien) + '</small></div><button class="cb-b" onclick="Cag.dev(\'' + esc(k.copiaId) + '\')">Devolver</button></div>'; }).join('') + '</section>' : '') + '</div>';
  }
  function hora(t) { var m = /^(\d\d):(\d\d)$/.exec(t); if (!m) return t; var x = +m[1]; return (x % 12 || 12) + ':' + m[2] + (x < 12 ? ' a. m.' : ' p. m.'); }
  function vacia(btn) {
    MK.ocupado(btn, true, 'Guardando la copia…');
    primero(function () { return MK.llamar('api_cobVaciar', MK.val('e2-em')); }).then(function (r) { C = { fase: 'vacio' }; Cob2.E.hechos = {}; Cob2.E.ab = ''; MK.recargar().then(function () { Cob2.di('Copia guardada con ' + pl(r.facturas, 'factura', 'facturas') + ' y ' + pl(r.pagos, 'pago', 'pagos') + '. Cobros quedó en cero'); }); }, function () { MK.ocupado(btn, false); });
  }
  function dev(id) {
    var k = (b().copias || []).filter(function (x) { return x.copiaId === id; })[0]; if (!k) return;
    MK.hoja('<div class="cb cb-ho"><h2>Devolver esta copia</h2><p>Vuelven ' + pl(k.facturas, 'factura', 'facturas') + ' y ' + pl(k.pagos, 'pago', 'pagos') + ' como estaban el ' + fl(k.fecha.slice(0, 10), 1) + '. Lo que hay ahora se guarda en otra copia.</p><div class="bs fin"><button class="cb-b" onclick="MK.cerrarHoja()">Cancelar</button><button class="cb-b pri" id="e2-dv">Sí, devolverla</button></div></div>');
    $('#e2-dv').onclick = function () { var t = this; MK.ocupado(t, true, 'Devolviendo…'); primero(function () { return MK.llamar('api_cobDevolver', id); }).then(function (r) { MK.cerrarHoja(); Cob2.E.hechos = {}; MK.recargar().then(function () { Cob2.di('Volvieron ' + pl(r.facturas, 'factura', 'facturas') + ' y ' + pl(r.pagos, 'pago', 'pagos')); }); }, function () { MK.ocupado(t, false); }); };
  }

  /* ═══ EL NÚMERO REPETIDO SE VE LIMPIO ═══
     Dos facturas con el mismo número se guardan con una marca interna («0000000102¤2»; un pago que espera, «¤?»).
     Los botones la necesitan para saber cuál es; la persona nunca la ve: se quita de todo texto que entra a la pantalla. */
  function limpiaT(n) { if (n.nodeType === 3) { if (n.data.indexOf('¤') >= 0) n.data = sin(n.data); return; } if (n.nodeType !== 1 || !n.textContent) return; if (n.textContent.indexOf('¤') >= 0) { var w = document.createTreeWalker(n, 4), t; while ((t = w.nextNode())) if (t.data.indexOf('¤') >= 0) t.data = sin(t.data); }
    if (n.outerHTML.indexOf('¤') >= 0) [n].concat($$('[aria-label*="¤"],[title*="¤"],[placeholder*="¤"]', n)).forEach(function (e) { ['aria-label', 'title', 'placeholder'].forEach(function (a) { var v = e.getAttribute && e.getAttribute(a); if (v && v.indexOf('¤') >= 0) e.setAttribute(a, sin(v)); }); }); }
  new MutationObserver(function (M) { if (!Cag.hay()) return; M.forEach(function (m) { if (m.type === 'characterData') limpiaT(m.target); else [].forEach.call(m.addedNodes, limpiaT); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  /* lo que sale de la pantalla: WhatsApp, correo, copiar, imprimir y Excel */
  var en = window.encodeURIComponent; window.encodeURIComponent = function (t) { return en(typeof t === 'string' && t.length > 24 ? sin(t) : t); };
  var ab = window.open; window.open = function () { var w = ab.apply(window, arguments); try { if (w && w.document && !arguments[0]) { var wr = w.document.write; w.document.write = function (t) { return wr.call(w.document, sin(t)); }; } } catch (e) { } return w; };
  var Bl = window.Blob; window.Blob = function (p, o) { return new Bl(o && /csv|html|plain/.test(o.type || '') ? (p || []).map(function (x) { return typeof x === 'string' ? sin(x) : x; }) : p || [], o); }; window.Blob.prototype = Bl.prototype;
  try { var cl = navigator.clipboard, ct = cl.writeText.bind(cl); cl.writeText = function (t) { return ct(sin(t)); }; } catch (e) { }
  var bh = null, hy = false;
  window.Cag = { vista: vista, tras: tras, lee: lee, guarda: guarda, otra: function () { C = { fase: 'vacio' }; MK.repintar(); }, quita: quita, fila: resuelve, todas: function () { S.lt = 1; MK.repintar(); }, verA: function () { S.ap = 1; MK.repintar(); }, datos: datos, vacia: vacia, dev: dev, sin: sin,
    emp: function (t) { $('#e2-eb').disabled = t.value.trim().toUpperCase() !== 'EMPEZAR'; }, hay: function () { if (bh !== MK.base) { bh = MK.base; hy = !!bh && ((bh.facturas || []).some(function (f) { return f.factura.indexOf('¤') > 0; }) || (bh.pagos || []).some(function (p) { return String(p.factura).indexOf('¤') > 0; })); } return hy; },
    abreP: function () { S.pg = !S.pg; MK.repintar(); var t = $('#hr-tx'); if (t) t.focus(); }, leeP: function () { var t = $('#hr-tx').value; if (!t.trim()) { MK.aviso('Pega primero lo que copiaste de Excel.'); return; } S.pg = 0; lee([new File([t], 'Pegado el ' + fl(h.hoy()) + '.txt', { type: 'text/plain' })]); } };
})();
