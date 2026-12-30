/* 3.168 · Constancia de visita en la parada del conductor. Maqueta aprobada por Álvaro el 27 dic.
   La parada pregunta cómo fue la visita: «Se recoge» (lo de siempre), «No hay desecho» (constancia firmada, sin kilos) o «No se pudo»
   (foto del momento, con hora y distancia). Se monta sobre la tarjeta que ya dibuja C38.parada: si algo falta, queda la de antes.
   Sin señal todo se guarda en la tableta: la visita sin desecho va en la cola de los recibos y lo demás en la de las incidencias. */
(function () {
  'use strict';
  if (!window.Constancia || typeof renderParadas !== 'function' || typeof C38 === 'undefined') return;
  var C = window.Constancia, CERCA = 1500, FOLIO = /^ECV-\d{4}-\d{5}$/, VIEJA = 30 * 60000;
  var IC = { cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.6"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.6"/>', pin: '<path d="M12 21c4.6-4.8 7-8.3 7-11.5a7 7 0 0 0-14 0C5 12.7 7.4 16.2 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', fal: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>' };
  function ic(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }
  /* foto: hace falta para la constancia · pide: hay que explicar · nadie: no se llegó, no lleva constancia */
  var MOT = [['Estaba cerrado', 'foto'], ['No me atendieron', 'foto'], ['No autorizaron el retiro', 'foto'], ['No encontré el lugar', 'foto'], ['Otra cosa', 'foto pide'], ['No me dio el tiempo', 'nadie']];
  function es(m, k) { var x = MOT.filter(function (y) { return y[0] === m; })[0]; return !!x && x[1].indexOf(k) >= 0; }
  function st(p) { return p.vc || (p.vc = { modo: 'si', motivo: '', foto: '', fotoHora: '', accion: '', nota: '', sinFirma: false, sedes: false, otras: null, avisar: false, lejos: null, prec: null, ubi: '' }); }
  function guarda() { guardarLocal(K_PAR, RUTA); }
  function cliente(p) { return cli(p.clienteId) || { nombre: 'Cliente #' + p.clienteId }; }
  function quieto() { return matchMedia('(prefers-reduced-motion:reduce)').matches; }
  function metros(a, b) { var r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos(a.lat * r), y = (b.lat - a.lat) * r, m = Math.sqrt(x * x + y * y) * 6371000; return m < 1000 ? Math.max(5, Math.round(m / 5) * 5) : Math.round(m / 100) * 100; }
  function conPunto(c) { return !!c && !!Number(c.lat) && !!Number(c.lng); }
  function espera(p) { var a = minDe_(p.horaInicio); return a === null ? 0 : Math.max(0, ahoraMin_() - a); }
  /* las otras sedes del mismo lugar que faltan en la ruta: mismo nombre delante y cerca de aquí */
  function hermanas(i) {
    var yo = RUTA.paradas[i], c = cliente(yo), b = C.sede(c.nombre); if (!b[1] || !conPunto(c)) return [];
    return RUTA.paradas.filter(function (p) { var o = cli(p.clienteId); return p !== yo && !pAtendida_(p) && conPunto(o) && C.sede(o.nombre)[0].toLowerCase() === b[0].toLowerCase() && metros(c, o) <= CERCA; }).map(function (p) { var o = cliente(p); return { p: p, id: p.clienteId, c: o, m: metros(c, o) }; });
  }
  function marcadas(i, s) { return s.modo === 'no' && s.motivo === 'Estaba cerrado' && s.sedes && s.otras ? hermanas(i).filter(function (x) { return s.otras[x.id]; }) : []; }

  /* ── las fotos se guardan aparte de la ruta, para no reescribirlas a cada tecla ── */
  var FOT = {};
  window.vcFoto_ = function (k) { if (!/^vcf:/.test(k || '')) return k || ''; try { return FOT[k] || localStorage.getItem(k) || ''; } catch (e) { return FOT[k] || ''; } };
  /* 3.202 · en la tablet del camión la foto se borra en cuanto ECOVSA confirma que la tiene (si ninguna otra visita la espera). Después se ve desde el sistema */
  window.vcSuelta_ = function (k) {
    if (!window.LIGERA || !/^vcf:/.test(k || '') || inc38Pend_().some(function (x) { return (x.fotos || []).slice(x.subidas || 0).indexOf(k) >= 0; })) return;
    delete FOT[k]; try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ }
  };
  function limpiaFotos(dias) {
    try {
      var usa = JSON.stringify([inc38Pend_(), RUTA]), hoy = Date.now(); Object.keys(localStorage).forEach(function (k) { if (/^vcf:/.test(k) && usa.indexOf(k) < 0 && hoy - parseInt(k.slice(4), 36) > dias * 864e5) localStorage.removeItem(k); });
    } catch (e) { /* sin almacenamiento */ }
  }
  function ponFoto(d) {
    var k = 'vcf:' + Date.now().toString(36); FOT[k] = d;
    try { localStorage.setItem(k, d); if (window.LIGERA && localStorage.getItem(k) === d) delete FOT[k]; /* ya está guardada: no ocupa también la memoria */ } catch (e) { limpiaFotos(0); try { localStorage.setItem(k, d); } catch (e2) { toast('La tableta casi no tiene espacio. No cierres la aplicación hasta que se envíe.'); } }
    return k;
  }

  /* ── dónde está la tableta en ese momento ── */
  function ubica(p, s) {
    if (!navigator.geolocation) { s.ubi = 'no'; return; }
    s.ubi = 'busca'; var c = cliente(p);
    /* si la tableta ya sabía dónde estaba hace menos de dos minutos, se parte de ahí: la firma puede llegar antes que el GPS */
    try { var y = GEO37.yo; if (s.prec == null && y && Date.now() - y.t < 120000) { s.lat = +y.lat.toFixed(6); s.lng = +y.lng.toFixed(6); s.prec = Math.round(y.prec || 0); s.lejos = conPunto(c) ? metros(y, { lat: Number(c.lat), lng: Number(c.lng) }) : null; } } catch (e) {}
    navigator.geolocation.getCurrentPosition(function (g) {
      var yo = { lat: g.coords.latitude, lng: g.coords.longitude }; s.ubi = 'si'; s.lat = +yo.lat.toFixed(6); s.lng = +yo.lng.toFixed(6); s.prec = Math.round(g.coords.accuracy || 0); s.lejos = conPunto(c) ? metros(yo, { lat: Number(c.lat), lng: Number(c.lng) }) : null;
      if (!p.gps) p.gps = yo.lat.toFixed(6) + ', ' + yo.lng.toFixed(6); if (p.vc === s) { guarda(); pintaUbi(p, s); }
    }, function () { s.ubi = s.prec == null ? 'no' : 'si'; if (p.vc === s) { guarda(); pintaUbi(p, s); } }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 });
  }
  function lineaUbi(s) {
    if (s.prec == null) return [s.ubi === 'busca' ? 'Buscando tu ubicación' : 'Sin ubicación en este momento', s.ubi === 'busca' ? 'Puedes seguir mientras tanto' : 'La constancia lo dirá así'];
    return [s.lejos == null ? 'Ubicación anotada' : 'A unos ' + C.dist(s.lejos) + ' del punto del cliente', s.lejos == null ? 'Este cliente no tiene su punto en el mapa' : 'La ubicación de la tableta puede variar unos ' + C.dist(s.prec)];
  }
  function pintaUbi(p, s) {
    var u = document.querySelector('.vc [data-ubi]'), i = ABIERTA; if (!u || i < 0 || RUTA.paradas[i] !== p) return;
    var L = lineaUbi(s); u.classList.toggle('fal', s.prec == null); u.querySelector('b').textContent = L[0]; u.querySelector('span').textContent = L[1]; var z = document.querySelector('.vc-sello'); if (z) z.outerHTML = sello(p, s);
  }

  /* ── qué falta para poder guardar ── */
  function falta(p, s) {
    if (s.modo === 'nada') { if (!String(p.contacto || cliente(p).contacto || '').trim()) return ['quien', 'Escribe quién te atendió']; return s.sinFirma ? (s.foto ? null : ['foto', 'Falta la foto del lugar']) : p.firma ? null : ['firma', 'Falta la firma']; }
    if (!s.motivo) return ['mot', 'Elige qué pasó'];
    if (es(s.motivo, 'pide') && s.nota.trim().length < 4) return ['nota', 'Cuenta qué pasó'];
    if (es(s.motivo, 'foto') && !s.foto) return ['foto', 'Falta la foto del lugar'];
    if (!s.accion) return ['acc', 'Elige qué hacemos después'];
    return null;
  }
  function sello(p, s) { return '<div class="vc-sello"><b>' + esc(cliente(p).nombre) + '</b>' + nombreDia_(hoyISO()) + ' · ' + C.h12(s.fotoHora) + (s.lejos == null ? '' : ' · a unos ' + C.dist(s.lejos) + ' del punto') + '</div>'; }
  function prueba(p, s) {
    var e = espera(p), u = lineaUbi(s), f = s.foto && vcFoto_(s.foto);
    return '<div class="vc-pr"><button type="button" class="vc-pr-foto' + (f ? ' con' : '') + '" data-vc="foto">' +
      (f ? '<img src="' + f + '" alt="Foto del lugar">' + sello(p, s) + '<span class="vc-otra">Tomar otra</span>' : ic('cam') + '<span>Tomar la foto del lugar</span><small>Que se vea la puerta o el letrero. La hora y el sitio se ponen solos.</small>') + '</button>' +
      '<ul class="vc-dat"><li>' + ic('ok') + '<div><b>Llegaste a las ' + C.h12(p.horaInicio) + '</b><span>' + (e ? 'Llevas ' + (e < 60 ? e + (e === 1 ? ' minuto' : ' minutos') : Math.floor(e / 60) + ' h ' + e % 60 + ' min') + ' en el lugar' : 'Acaba de anotarse') + '</span></div></li>' +
      '<li data-ubi' + (s.prec == null ? ' class="fal"' : '') + '>' + ic('pin') + '<div><b>' + u[0] + '</b><span>' + u[1] + '</span></div></li>' +
      '<li' + (f ? '' : ' class="fal"') + '>' + ic(f ? 'ok' : 'fal') + '<div><b>' + (f ? 'Foto de las ' + C.h12(s.fotoHora) : 'Foto del lugar') + '</b><span>' + (f ? 'Queda guardada con la constancia' : 'Es lo que reemplaza a la firma') + '</span></div></li></ul></div>';
  }
  function paso2(s) {
    if (s.modo === 'nada') return '<div class="vc-nada"><b>0 kg</b><span>La visita queda registrada. No hace falta escribir un peso.</span></div>';
    return '<div role="radiogroup" aria-label="Qué pasó" class="vc-mot" data-z="mot">' + MOT.map(function (m) { return '<button type="button" role="radio" aria-checked="' + (s.motivo === m[0]) + '" data-vc="mot" data-v="' + m[0] + '">' + m[0] + '</button>'; }).join('') + '</div>' +
      (es(s.motivo, 'pide') ? '<label class="vc-l" for="vc-nota">Cuenta qué pasó</label><input class="vc-in" id="vc-nota" data-z="nota" maxlength="300" value="' + esc(s.nota) + '" placeholder="Con pocas palabras">' : '');
  }
  function sedes(p, s, i) {
    if (s.motivo !== 'Estaba cerrado') return ''; var L = hermanas(i); if (!L.length) return '';
    if (!s.otras) { s.otras = {}; L.forEach(function (x) { s.otras[x.id] = true; }); }
    return '<section class="vc-sed"><div class="ca"><b>¿Todo el lugar está cerrado?<small>' + (L.length === 1 ? 'Falta otra sede' : 'Faltan otras ' + L.length + ' sedes') + ' de ' + esc(C.sede(cliente(p).nombre)[0]) + ' en tu ruta</small></b><button type="button" class="vc-sw" role="switch" aria-label="Avisar también de las otras sedes" aria-checked="' + s.sedes + '" data-vc="sedes"></button></div>' +
      '<div class="vc-ab' + (s.sedes ? ' si' : '') + '"' + (s.sedes ? '' : ' inert') + '><div>' + L.map(function (x) { return '<label><input type="checkbox" data-sede="' + x.id + '"' + (s.otras[x.id] ? ' checked' : '') + '><span>' + esc(C.sede(x.c.nombre)[1]) + '</span><small>a ' + C.dist(x.m) + ' de aquí</small></label>'; }).join('') +
      '<p>Quedan avisadas con esta misma foto. En su constancia dirá que no llegaste hasta esa puerta, porque así fue.</p></div></div></section>';
  }
  function despues(s) { return '<span class="vc-l">¿Qué hacemos con esta parada?</span><div class="vc-dos" role="radiogroup" data-z="acc"><button type="button" role="radio" aria-checked="' + (s.accion === 'tarde') + '" data-vc="acc" data-v="tarde">Vuelvo más tarde<small>Pasa al final de mi ruta de hoy</small></button><button type="button" role="radio" aria-checked="' + (s.accion === 'otro') + '" data-vc="acc" data-v="otro">Otro día<small>Logística la vuelve a planificar</small></button></div>'; }
  function mensaje(p, s) { var q = { 'Estaba cerrado': 'el local estaba cerrado', 'No me atendieron': 'no nos pudieron atender', 'No encontré el lugar': 'no logramos ubicar la entrada', 'No autorizaron el retiro': 'no se autorizó el retiro' }[s.motivo] || 'no se pudo hacer la recolección'; return 'Buenos días, ' + cliente(p).nombre + '. Somos ECOVSA: pasamos hoy a las ' + C.h12(p.horaInicio) + ' y ' + q + '. ' + (s.accion === 'tarde' ? 'Volveremos más tarde hoy.' : 'Logística le escribirá para una nueva fecha.'); }
  /* la constancia usa el mismo número del recibo de la parada, con CV- en lugar de ECV- */
  function numero(p) { if (!FOLIO.test(p.recibo || '')) p.recibo = generarFolioSugerido(); return p.recibo.replace('ECV-', 'CV-'); }
  function paso3(p, s, i) {
    var c = cliente(p);
    if (s.modo === 'nada') return '<div class="fila" style="grid-template-columns:1fr 1.25fr"><div><label style="margin-top:0" for="vc-num">N.º de constancia</label><input id="vc-num" value="' + esc(numero(p)) + '" readonly></div><div><label style="margin-top:0" for="vc-quien">Quién te atendió</label><input data-z="quien" id="vc-quien" value="' + esc(p.contacto || c.contacto || '') + '" placeholder="Nombre"></div></div>' +
      '<label for="vc-obs">Observaciones</label><input id="vc-obs" value="' + esc(p.obs || '') + '" placeholder="Opcional">' +
      (s.sinFirma ? '<div class="vc" data-z="foto"><span class="vc-l">En lugar de la firma</span>' + prueba(p, s) + '<button type="button" class="vc-lk" data-vc="confirma">Sí va a firmar</button></div>'
        : '<label>Firma de quien te atendió</label><div class="firma-caja" data-z="firma" onclick="abrirFirma(' + i + ')">' + (p.firma ? '<img src="' + p.firma + '" alt="Firma" class="firma-mini">' : '<span class="firma-vacia">Toca para firmar</span>') + '</div><div class="vc"><button type="button" class="vc-lk" data-vc="sinfirma">Me atendió, pero no puede firmar</button></div>');
    if (es(s.motivo, 'nadie')) return '<div class="vc">' + despues(s) + '<p style="margin:14px 0 0;color:#46587a">Como no llegaste al lugar, no lleva constancia. Solo se le avisa a Logística.</p></div>';
    var v = telWhatsDe_(c) ? '<div class="vc-av"><div><b>Avisar al cliente por WhatsApp</b><small>' + esc(mensaje(p, s)) + '</small></div><button type="button" class="vc-sw" role="switch" aria-label="Avisar al cliente por WhatsApp" aria-checked="' + s.avisar + '" data-vc="avisar"></button></div>' : '';
    return '<div class="vc"><div data-z="foto">' + prueba(p, s) + '</div>' + sedes(p, s, i) + despues(s) +
      (es(s.motivo, 'pide') ? '' : '<label class="vc-l" for="vc-nota">Nota, si hace falta</label><input class="vc-in" id="vc-nota" maxlength="300" value="' + esc(s.nota) + '" placeholder="Ej.: el guardia dice que abren a las 2">') + v + '</div>';
  }

  /* ── se monta sobre la tarjeta que ya está dibujada ── */
  function monta(anima) {
    var i = ABIERTA, p = i >= 0 && (RUTA.paradas || [])[i], card = p && document.getElementById('parada-' + i); if (!card || pAtendida_(p) || RUTA.cierre || esSupervisor()) return;
    var P = card.querySelectorAll('.c38-paso'), nose = card.querySelector('.pc-nose'), pie = card.querySelector('.pc-pie'); if (P.length < 3 || !pie || (!nose && !card._r)) return;
    var s = st(p), k = ['si', 'nada', 'no'].indexOf(s.modo); if (nose) nose.remove();
    var b2 = P[1].querySelector('.pb'), b3 = P[2].querySelector('.pb'), seg = card.querySelector('.vc-seg');
    if (!card._r) card._r = [[].slice.call(b2.childNodes), [].slice.call(b3.childNodes), pie.innerHTML, [1, 2].map(function (n) { return P[n].querySelector('.ph').innerHTML; })];
    if (!seg) {
      seg = document.createElement('div'); seg.className = 'vc-seg'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'Cómo fue la visita');
      seg.innerHTML = '<i></i>' + [['si', 'Se recoge'], ['nada', 'No hay desecho'], ['no', 'No se pudo']].map(function (x) { return '<button type="button" role="radio" data-vc="modo" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('');
      seg.querySelector('i').style.transform = 'translateX(' + (anima === 1 ? 0 : k * 100) + '%)';
    }
    [1, 2].forEach(function (n) { var ph = P[n].querySelector('.ph'); P[n].classList.toggle('ok', s.modo === 'si' && /c38-tag ok/.test(card._r[3][n - 1])); if (s.modo === 'si') ph.innerHTML = card._r[3][n - 1]; else ph.innerHTML = '<span class="pn">' + (n + 1) + '</span><b>' + (n === 1 ? (s.modo === 'no' ? 'Qué pasó' : 'Lo que se retira') : s.modo === 'nada' ? 'Constancia de visita' : es(s.motivo, 'nadie') ? 'Qué sigue' : 'Constancia de que llegaste') + '</b>'; });
    b2.textContent = ''; b2.appendChild(seg); b3.textContent = ''; void seg.offsetWidth;
    seg.querySelector('i').style.transform = 'translateX(' + k * 100 + '%)';
    [].forEach.call(seg.querySelectorAll('button'), function (b) { b.setAttribute('aria-checked', String(b.dataset.v === s.modo)); });
    var d2 = document.createElement('div'), d3 = document.createElement('div');
    if (s.modo === 'si') { card._r[0].forEach(function (x) { d2.appendChild(x); }); card._r[1].forEach(function (x) { d3.appendChild(x); }); if (pie.dataset.vc) { pie.innerHTML = card._r[2]; delete pie.dataset.vc; totalParada_(i); } }
    else {
      d2.className = 'vc'; d2.innerHTML = paso2(s); d3.innerHTML = paso3(p, s, i); pinPie(p, s, pie, i);
      if (s.modo === 'nada') card._r[0].forEach(function (x) { if (x.classList && x.classList.contains('pc-rep')) d2.appendChild(x); });   /* lo que se repone se entrega igual */
    }
    P[2].style.display = s.modo === 'no' && !s.motivo ? 'none' : '';
    b2.appendChild(d2); b3.appendChild(d3); escribe(card, p, s, pie, i);
    if (anima && d2.animate && !quieto()) [d2, d3].forEach(function (d, z) { if (anima === 2 && !z) return; d.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: z * 70, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); });
  }
  function pinPie(p, s, pie, i) {
    var f = falta(p, s), con = s.modo === 'nada' || !es(s.motivo, 'nadie'), m = marcadas(i, s).length;
    pie.dataset.vc = 1; pie.innerHTML = '<div class="vc-fal"><b>' + (f ? f[1] : s.modo === 'nada' ? 'Visita sin desecho' : m ? 1 + m + ' sedes' : con ? 'Constancia lista' : 'Aviso listo') + '</b>' + (f ? 'Para poder guardar' : 'Todo completo') + '</div><button type="button" class="vc-ok" data-vc="guarda" aria-disabled="' + !!f + '">' + (s.modo === 'nada' ? 'Enviar constancia' : con ? 'Guardar constancia' : 'Avisar a Logística') + '</button>';
  }
  function escribe(card, p, s, pie, i) {
    var q = function (id, f) { var e = card.querySelector('#' + id); if (e) e.oninput = function () { f(e.value); guarda(); pinPie(p, s, pie, i); }; };
    q('vc-nota', function (v) { s.nota = v; }); q('vc-quien', function (v) { p.contacto = v; }); q('vc-obs', function (v) { p.obs = v; });
    [].forEach.call(card.querySelectorAll('[data-sede]'), function (e) { e.onchange = function () { s.otras[e.dataset.sede] = e.checked; guarda(); pinPie(p, s, pie, i); }; });
  }
  function modo(i, v) { var p = RUTA.paradas[i], s = st(p); s.modo = v; if (v !== 'si') { if (!p.horaInicio) p.horaInicio = ahoraHM(); if (s.prec == null) ubica(p, s); } var c = document.querySelector('#parada-' + i + ' .pc-relojes'); if (c) c.innerHTML = botonHora_(i, 'horaInicio', 'LLEGADA') + botonHora_(i, 'horaFinal', 'SALIDA'); monta(1); guarda(); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-vc]'); if (!b || !b.closest('#lista-paradas') || ABIERTA < 0) return; var i = ABIERTA, p = RUTA.paradas[i], s = p && st(p), v = b.dataset.v; if (!p) return;
    ev.preventDefault(); ev.stopPropagation();
    switch (b.dataset.vc) {
      case 'modo': if (s.modo !== v) modo(i, v); return;
      case 'mot': var a = s.motivo; s.motivo = v; monta(a ? 0 : 2); break;
      case 'acc': s.accion = v; monta(); break;
      case 'sinfirma': s.sinFirma = true; monta(); break;
      case 'confirma': s.sinFirma = false; monta(); break;
      case 'foto': camara(i); return;
      case 'avisar': s.avisar = !s.avisar; b.setAttribute('aria-checked', String(s.avisar)); break;
      case 'sedes': s.sedes = !s.sedes; b.setAttribute('aria-checked', String(s.sedes)); var x = b.closest('.vc-sed').querySelector('.vc-ab'); x.classList.toggle('si', s.sedes); x.inert = !s.sedes; pinPie(p, s, b.closest('.parada-card').querySelector('.pc-pie'), i); break;
      case 'guarda': var f = falta(p, s); if (f) { var z = document.querySelector('#parada-' + i + ' [data-z="' + f[0] + '"]'); if (z) { z.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); z.classList.remove('vc-mira'); void z.offsetWidth; z.classList.add('vc-mira'); } return; } if (b.dataset.ya) return; b.dataset.ya = 1; guardar(i); return;
    }
    guarda();
  }, true);

  /* ── la cámara de la tableta ── */
  function camara(i) {
    var p = RUTA.paradas[i], s = st(p), inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.id = 'vc-cam'; inp.style.display = 'none';
    var viejo = document.getElementById('vc-cam'); if (viejo) viejo.remove(); document.body.appendChild(inp); ubica(p, s); guarda(); pintaUbi(p, s);
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      if (f.lastModified && Date.now() - f.lastModified > VIEJA) { toast('Esa foto es de antes. Tómala ahora con la cámara.'); return; }
      var u = URL.createObjectURL(f), im = new Image(); im.onerror = function () { URL.revokeObjectURL(u); toast('No se pudo leer la foto. Tómala otra vez.'); };
      im.onload = function () {
        var k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var antes = s.foto; s.foto = ponFoto(c.toDataURL('image/jpeg', .7)); s.fotoHora = ahoraHM(); if (antes) { delete FOT[antes]; try { localStorage.removeItem(antes); } catch (e) { /* sin almacenamiento */ } } guarda(); if (p.vc !== s || RUTA.paradas[ABIERTA] !== p) return; monta();
        var z = document.querySelector('#parada-' + ABIERTA + ' .vc-pr-foto'); if (!z) return; z.scrollIntoView({ block: 'nearest' }); if (z.animate && !quieto()) { z.querySelector('img').animate([{ transform: 'scale(1.25)', filter: 'brightness(2.2)' }, { transform: 'none', filter: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.25,1)' }); z.querySelector('.vc-sello').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 220, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); }
      };
      im.src = u;
    };
    inp.click();
  }

  /* ── guardar ── */
  function op() { return RUTA.conductor || (USUARIO && USUARIO.nombre) || ''; }
  function veh() { return RUTA.vehiculo || (JORNADA && JORNADA.vehiculo) || ''; }
  function guardar(i) {
    var p = RUTA.paradas[i], s = st(p), c = cliente(p), extra = marcadas(i, s), nadie = s.modo === 'no' && es(s.motivo, 'nadie'), tarde = s.modo === 'no' && s.accion === 'tarde';
    if (s.modo === 'nada') { retomarPendientes_(); if (pAtendida_(p)) { renderParadas(); sincronizar(true); return; } }
    if (!p.horaInicio) p.horaInicio = ahoraHM(); if (!p.horaFinal) p.horaFinal = ahoraHM();
    var foto = s.modo === 'nada' ? (s.sinFirma ? s.foto : '') : nadie ? '' : s.foto, D = nadie ? null : { num: numero(p), tipo: s.modo, fecha: s.modo === 'nada' ? RUTA.fecha || hoyISO() : hoyISO(), cliente: c.nombre, dir: c.direccion || '', quien: s.modo === 'nada' ? String(p.contacto || c.contacto || '').trim() : '', motivo: s.modo === 'nada' ? '' : s.motivo, nota: String((s.modo === 'nada' ? p.obs : s.nota) || '').trim(), llega: p.horaInicio, sale: p.horaFinal, lejos: s.lejos, prec: s.prec, veh: veh(), op: op(), foto: foto, fotoHora: foto ? s.fotoHora : '', otras: extra.map(function (x) { return x.c.nombre; }) };
    if (s.modo === 'nada') { if (!sinDesecho(i, p, c, s, D)) { monta(); return; } } else noSePudo(i, p, c, s, D, extra, tarde);
    ABIERTA = -1; guarda(); renderParadas(); if (s.modo === 'nada') { pintarSync(); sincronizar(false); }
    if (!D) { mostrarTab('paradas'); toast(navigator.onLine === false ? 'Anotado. Se avisa a Logística al volver la señal.' : 'Anotado. Logística ya se entera.'); return; }
    var sig = siguientePendiente(0), B = [{ t: 'Ver mi ruta', f: lista }]; if (sig >= 0) B.push({ t: 'Seguir con la parada ' + (sig + 1), pri: 1, f: function () { abre(sig); } }); else B[0].pri = 1;
    C.ver(conFotos(p, D), { empresa: empresa(), titulo: extra.length ? 'Quedaron ' + (extra.length + 1) + ' constancias' : 'Constancia guardada', linea: (tarde ? 'La parada pasó al final de tu ruta. ' : '') + (navigator.onLine === false ? 'Se envía sola al volver la señal.' : s.modo === 'nada' ? 'Queda con los recibos del día.' : 'Ya va para Logística.'), botones: B, alCerrar: lista });
  }
  /* se llegó y no había desecho: va en la cola de los recibos, con 0 kg y su marca */
  function sinDesecho(i, p, c, s, D) {
    p.registroId = p.registroId || uid(); p.clave = p.clave || p9Clave_(); p.recibo = D.num;
    var reg = { registroId: p.registroId, clave: p.clave, clienteId: p.clienteId, rutaId: RUTA.rutaId || '', jornadaId: JORNADA && !JORNADA.cerrada && (!JORNADA.fecha || JORNADA.fecha === RUTA.fecha) ? JORNADA.jornadaId || '' : '', cliente: c.nombre, fecha: D.fecha, horaInicio: p.horaInicio, horaFinal: p.horaFinal,
      kgBolsas: 0, cantBolsas: 0, kgPunzo: 0, cantPunzo: 0, kgAnatomo: 0, cantAnatomo: 0, recibo: D.num, manifiesto: '', obs: p.obs || '', responsable: D.op, contactoAtiende: D.quien, gps: p.gps || '', firma: s.sinFirma ? '' : p.firma, vehiculo: RUTA.vehiculo || '', firmante: D.quien, lat: s.lat || '', lng: s.lng || '', entregas: entregasDe_(p, c),
      visita: { lejos: s.lejos, prec: s.prec, sinFirma: s.sinFirma ? 1 : 0, fotoHora: D.fotoHora } };
    if (!ponerPendiente_(reg)) { p.recibo = D.num.replace('CV-', 'ECV-'); preguntar({ titulo: 'La constancia no quedó guardada', texto: 'Conserva esta pantalla y revisa el espacio disponible. La parada sigue abierta. Vuelve a intentarlo después de verificar el almacenamiento.', boton: 'Entendido' }); return false; }
    COLA.push(reg); D.entregas = reg.entregas; if (D.foto) inc38Foto_('rec:' + p.registroId, [D.foto]);
    p.kgBolsas = p.kgPunzo = p.kgAnatomo = p.cantBolsas = p.cantPunzo = p.cantAnatomo = 0; if (s.sinFirma) p.firma = ''; p.estadoParada = 'completada'; p.constancia = D; delete p.vc; guardarEnHistorialRecibos(reg, c); return true;
  }
  /* no se pudo: la incidencia de siempre, con su constancia. Cada sede avisada tiene la suya */
  function noSePudo(i, p, c, s, D, extra, tarde) {
    var hora = p.horaInicio, id = id38_('NR'), rep = function (idl, cid, acc, con) {
      var d = { motivo: s.motivo, accion: acc, nota: s.nota.trim(), avisado: !!s.avisar && cid === p.clienteId }; if (con) d.con = con;
      return { idLocal: idl, tipo: 'norecolectada', rutaId: RUTA.rutaId || '', fechaRuta: RUTA.fecha || hoyISO(), clienteId: cid, vehiculo: veh(), datos: d, relato: s.nota.trim(), lat: s.lat || '', lng: s.lng || '', fecha: hoyISO(), hora: hora };
    }, con = D && { num: D.num, llega: D.llega, sale: D.sale, lejos: D.lejos, prec: D.prec, fotoHora: D.fotoHora };
    if (s.avisar && telWhatsDe_(c)) window.open('https://wa.me/' + telWhatsDe_(c) + '?text=' + encodeURIComponent(mensaje(p, s)), '_blank');
    var cola = [[rep(id, p.clienteId, s.accion, con), D && D.foto ? [D.foto] : []]]; if (D) p.recibo = '';
    extra.forEach(function (x) {
      var q = x.p, idq = id38_('NR'), n = numero(q), cq = Object.assign({}, con, { num: n, de: id, desde: c.nombre, metros: x.m, refer: D.num }); q.recibo = '';
      q.constancia = Object.assign({}, D, { num: n, tipo: 'sede', cliente: x.c.nombre, dir: x.c.direccion || '', desde: c.nombre, metros: x.m, refer: D.num, otras: [] }); q.estadoParada = 'norecolectada'; q.noRec = { motivo: s.motivo, accion: 'otro', hora: hora, nota: s.nota.trim(), idLocal: idq, fotos: 0 }; delete q.vc; cola.push([rep(idq, q.clienteId, 'otro', cq), []]);
    });
    if (tarde) { p.intento = { motivo: s.motivo, hora: hora, idLocal: id }; if (D) p.intentoC = D; p.horaInicio = p.horaFinal = ''; RUTA.paradas.splice(i, 1); RUTA.paradas.push(p); }
    else { p.estadoParada = 'norecolectada'; p.noRec = { motivo: s.motivo, accion: s.accion, hora: hora, nota: s.nota.trim(), idLocal: id, fotos: D && D.foto ? 1 : 0 }; if (D) p.constancia = D; }
    delete p.vc; guarda(); cola.forEach(function (x) { inc38Encolar_(x[0], x[1]); });
  }

  /* ── ver la constancia ── */
  function empresa() { return (USUARIO && USUARIO.empresaRecibo) || null; }
  function conFotos(p, D) { var f = vcFoto_(D.foto); return Object.assign({}, D, { firma: D.tipo === 'nada' ? p.firma || '' : '', foto: f, conFoto: !!D.fotoHora, aviso: f ? '' : 'Se ve cuando haya señal.' }); }
  /* si esta tableta no la guardó (se cambió de equipo o se borraron los datos), se arma con lo que hay y se pide al servidor */
  function dela(p) {
    if (p.constancia) return p.constancia; if (p.estadoParada !== 'completada' || !/^CV-/.test(p.recibo || '')) return null; var c = cliente(p);
    return { num: p.recibo, tipo: 'nada', fecha: RUTA.fecha || hoyISO(), cliente: c.nombre, dir: c.direccion || '', quien: p.contacto || '', nota: p.obs || '', llega: p.horaInicio, sale: p.horaFinal, lejos: null, prec: null, veh: veh(), op: op(), otras: [], pide: 1 };
  }
  function ver(p, D) {
    var L = conFotos(p, D), B = [{ t: 'Volver a mi ruta', pri: 1 }]; if (p.noRec && p.constancia === D && !RUTA.cierre) B.unshift({ t: 'Me equivoqué: sí se pudo', f: function () { var i = RUTA.paradas.indexOf(p); if (i >= 0) { nr38Deshacer_(i); abre(i); } } });
    var v = C.ver(L, { empresa: empresa(), botones: B });
    if ((D.pide || (D.fotoHora && !L.foto)) && navigator.onLine !== false) google.script.run.withSuccessHandler(function (r) { var N = r && r.ok && r.datos && r.datos.constancia; if (!N) return; v.cambia(N); if (D.pide && p.constancia === D) { p.constancia = Object.assign({}, D, N, { foto: '', firma: '', pide: 0 }); guarda(); } }).withFailureHandler(function () { }).api_obtenerDetalleRecibo(D.num, '', PIN);
  }
  function lista() { ABIERTA = -1; mostrarTab('paradas'); renderParadas(); }
  function abre(i) { mostrarTab('paradas'); C38.llegue(i); }

  /* ── la lista de la ruta dice cómo quedó cada visita ── */
  function pintaLista() {
    if (ABIERTA >= 0) return;
    [].forEach.call(document.querySelectorAll('#lista-paradas .c38-tl .it'), function (it, k) {
      var p = RUTA.paradas[k], D = p && (dela(p) || (!pAtendida_(p) && p.intentoC)), c = it.querySelector('.c'); if (!D || !c || c.querySelector('.vc-ver')) return;
      var sm = c.querySelector('small'), tg = c.querySelector('.tg'), t = document.createElement('button'); t.type = 'button'; t.className = 'vc-ver'; t.textContent = 'Ver constancia';
      if (pAtendida_(p)) { it.classList.add(D.tipo === 'nada' ? 'vcv' : D.tipo === 'sede' ? 'vcs' : 'vcn'); it.querySelector('.dot').textContent = D.tipo === 'nada' ? '✓' : D.tipo === 'sede' ? '=' : '!'; if (tg) tg.remove(); sm.textContent = (D.tipo === 'nada' ? 'No había desecho' : D.tipo === 'sede' ? 'Lugar cerrado. Avisada desde ' + (C.sede(D.desde)[1] || D.desde || 'otra sede') : D.motivo) + (D.tipo === 'sede' ? '' : '. Llegaste a las ' + C.h12(D.llega)); c.onclick = function () { ver(p, D); }; }
      else sm.textContent = 'Vuelves hoy. La primera vez, ' + String(D.motivo || '').toLowerCase();
      t.onclick = function (e) { e.stopPropagation(); ver(p, D); }; c.insertBefore(t, c.firstChild);
    });
  }
  function hecho() { try { if (!esSupervisor()) { monta(); pintaLista(); } } catch (e) { console.error(e); } }
  renderParadas = (function (o) { return function () { var r = o.apply(this, arguments); hecho(); return r; }; })(renderParadas);
  nr38Deshacer_ = (function (o) { return function (i) { var p = RUTA.paradas[i]; if (p) { delete p.constancia; delete p.vc; p.horaFinal = ''; } return o.apply(this, arguments); }; })(nr38Deshacer_);
  /* «Enviar» sin kilos y «No se pudo» desde el mapa llegan a las mismas opciones */
  nr38Abrir_ = (function (o) { return function (i) { if (!c38Es_() || !RUTA.paradas[i]) return o.apply(this, arguments); cerrarNr38_(); if (ABIERTA !== i) { ABIERTA = i; mostrarTab('paradas'); renderParadas(); } if (!document.querySelector('#parada-' + i + ' .vc-seg')) return o.apply(this, arguments); modo(i, 'no'); irSeg(i); }; })(nr38Abrir_);
  function irSeg(i) { var e = document.querySelector('#parada-' + i + ' .vc-seg'); if (e) e.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); }
  nr38SinKilos_ = (function (o) { return function (i) {
    if (!document.querySelector('#parada-' + i + ' .vc-seg')) return o.apply(this, arguments);
    var v = velo_('hoja-nr38'), pon = function (m) { return function () { cerrarNr38_(); if (m) { modo(i, m); irSeg(i); } }; };
    v.innerHTML = '<div class="hoja-abajo" onclick="event.stopPropagation()"><h3>No anotaste kilos</h3><div class="sub">Elige cómo fue la visita.</div><div class="vc" style="padding-top:12px"><div class="vc-mot vc-kg"><button type="button">Anotar los kilos</button><button type="button">No había desecho</button><button type="button">No se pudo recolectar</button></div></div></div>';
    [].forEach.call(v.querySelectorAll('.vc-kg button'), function (b, n) { b.onclick = pon(['', 'nada', 'no'][n]); }); v.classList.add('ver'); v.onclick = cerrarNr38_;
  }; })(nr38SinKilos_);
  /* al volver a abrir la tableta, lo que ya tiene el servidor regresa con su constancia */
  inc38Restaurar_ = (function (o) { return function (L) {
    o.apply(this, arguments); var cambio = 0; if (!RUTA || !RUTA.paradas) return;
    (L || []).forEach(function (x) { var n = x.datos && x.datos.con; if (!n || !n.num || x.estado === 'ANULADA' || String(x.rutaId) !== String(RUTA.rutaId)) return; RUTA.paradas.forEach(function (p) { if (Number(p.clienteId) !== Number(x.clienteId) || !p.noRec || p.constancia || (p.noRec.incId !== x.incId && p.noRec.idLocal !== x.idLocal)) return; var c = cliente(p); p.constancia = Object.assign({ tipo: n.de ? 'sede' : 'no', fecha: x.fecha, cliente: c.nombre, dir: c.direccion || '', motivo: x.datos.motivo, nota: x.datos.nota || '', veh: veh(), op: op(), otras: [], pide: 1 }, n); cambio = 1; }); });
    if (cambio) { guarda(); if (document.querySelector('#pantalla-paradas.activa')) renderParadas(); }
  }; })(inc38Restaurar_);
  setTimeout(function () { limpiaFotos(3); }, 20000);
  window.VisitaConductor = { ver: ver, abre: abre, estado: st };
})();
