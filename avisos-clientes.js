/* 3.144 · Avisos a clientes, pantalla propia de Logística (maqueta aprobada por Álvaro el 24 dic 2026).
   Toda la semana en una bandeja: a la izquierda los clientes por lo que falta hacer, a la derecha su conversación.
   Reemplaza al panel lateral de la 3.71: el menú, el Día, la Semana y «Avisar a los clientes» llegan aquí.
   Usa api_planSemana (rutas y horas), api_avisosDia (teléfonos, estados, texto, quién no quiere avisos y avisos
   anteriores), api_guardarAviso, api_guardarConfigLogistica, api_guardarOperativoCliente y api_moverParada.
   El mensaje se envía a mano por WhatsApp; lo que responden se marca a mano. */
window.AvisosClientes = (function () {
  'use strict';
  var A = { sem: null, dias: {}, dia: '', sel: 0, tab: 'falta', busca: '', modo: '', borr: {}, txt: {}, hecho: null, fdia: '', error: '' };
  function s(t) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>'; }
  var I = {
    izq: s('<path d="m14.5 6-6 6 6 6"/>'), der: s('<path d="m9.5 6 6 6-6 6"/>'),
    act: s('<path d="M20 11a8 8 0 0 0-14-4.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4.5l2-2.5M20 20v-5h-5"/>'),
    lupa: s('<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>'), tel: s('<path d="M6 4h3l1.5 4.5L8.5 10a11 11 0 0 0 5.5 5.5l1.5-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>'),
    ok: s('<path d="m5 12.5 4.5 4.5L19 7.50"/>'), reloj: s('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'), cal: s('<rect x="4" y="5.50" width="16" height="14.50" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'), sin: s('<path d="M5 5l14 14M9.5 5H15a2 2 0 0 1 2 2v7M17 17.5V18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8"/>'), sobre: s('<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>'),
    copia: s('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'), lapiz: s('<path d="M4.5 19.5l1-4.2L16 4.8l3.2 3.2L8.7 18.5z"/><path d="M14 7l3.2 3.2"/>'),
    env: s('<path d="M4 5h16v11H9.5L5 20v-4H4z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>')
  };
  var TABS = [['falta', 'Por avisar', ['falta']], ['espera', 'Esperan', ['espera']], ['resolver', 'Por resolver', ['otrodia', 'sinnum']], ['listos', 'Listos', ['confirmo', 'hecha', 'no']]];
  var VACIO = { falta: 'Nadie por avisar', espera: 'Nadie pendiente de responder', resolver: 'Nada por resolver', listos: 'Todavía nadie ha confirmado' };
  function caja() {
    var c = $('pantalla-avisos-log');
    if (!c) { c = document.createElement('section'); c.id = 'pantalla-avisos-log'; c.className = 'pantalla'; $('pantalla-plan').after(c); }
    return c;
  }
  /* Guardar pasa por el puente: si no hay señal queda en su cola y se envía después. */
  function pedir(fn) {
    var args = [].slice.call(arguments, 1);
    return new Promise(function (ok, mal) {
      var r = google.script.run.withSuccessHandler(function (x) { x && x.ok ? ok(x) : mal(new Error((x && x.error) || 'No se pudo')); })
        .withFailureHandler(function (e) { var x = new Error((e && e.message) || 'Sin conexión'); x.enCola = /en cola|en espera/.test(x.message); mal(x); });
      r[fn].apply(r, [PIN].concat(args));
    });
  }
  /* Leer va siempre en vivo: la copia local del puente puede traer estados viejos y se avisaría dos veces al mismo cliente. */
  function leer(fn) {
    var args = [].slice.call(arguments, 1), P = window.PUENTE;
    if (!P || !P.activo) return pedir.apply(null, arguments);
    return P.llamar.apply(P, [fn, PIN].concat(args)).then(function (x) { if (x && x.ok) return x; throw new Error((x && x.error) || 'No se pudo'); });
  }
  function dias() { return A.sem ? A.sem.dias.filter(function (d) { return !d.pasado && d.rutas.some(conClientes); }) : []; }
  function conClientes(r) { return r.tipo !== 'planta' && r.paradas.length; }
  function dia() { return dias().filter(function (d) { return d.fecha === A.dia; })[0]; }

  /* una fila por visita, con su hora calculada igual que en Planificar */
  function visitas(d) {
    var X = d && A.dias[d.fecha], L = [];
    if (!X) return L;
    d.rutas.filter(conClientes).forEach(function (r) {
      var K = p42Calc_(r, A.sem);
      r.paradas.forEach(function (p, i) {
        var a = X.avisos[p.clienteId] || {}, tel = X.tels[p.clienteId] || '', no = (X.acepta || {})[p.clienteId] === 'no';
        var e = p.hecha ? 'hecha' : a.estado === 'avisado' ? 'espera' : a.estado || (no ? 'no' : tel ? 'falta' : 'sinnum');
        L.push({ f: d.fecha, id: p.clienteId, c: A.sem.clientes[p.clienteId] || {}, r: r, n: i + 1, lleg: K.p[i].lleg, tel: tel, a: a, e: e });
      });
    });
    return L;
  }
  function franja(v) {
    var w = Number(A.dias[v.f].ventana) || 60, a = v.lleg - w, b = v.lleg + w, d = plMin_(v.c.hDesde), h = plMin_(v.c.hHasta);
    if (v.c.hTipo === 'estricto' && d !== null && h !== null) { a = Math.max(a, d); b = Math.min(b, h); if (a >= b) { a = d; b = h; } }
    var x = avzH12_(Math.round(a / 15) * 15), y = avzH12_(Math.round(b / 15) * 15);
    return 'entre ' + x.t + (x.pm !== y.pm ? (x.pm ? ' p. m.' : ' a. m.') : '') + ' y ' + y.t + (y.pm ? ' p. m.' : ' a. m.');
  }
  function clave(v) { return v.f + '|' + v.id; }
  function armar(txt, v) { return String(txt || '').split('{cliente}').join(v.c.nombre).split('{dia}').join(avzDiaTxt_(v.f)).split('{franja}').join(franja(v)).replace(/m\.\s*\./g, 'm.'); }
  function mensaje(v) { return A.txt[clave(v)] || armar(A.dias[v.f].texto, v); }
  var PLANTILLAS = {
    normal: ['El de siempre', ''],
    recordatorio: ['Recordatorio', 'Hola, {cliente}. Le recordamos su recolección de desechos del {dia}, {franja}. ¿Nos confirma, por favor? Gracias, ECOVSA.'],
    hora: ['Cambió la hora', 'Hola, {cliente}. Le escribe ECOVSA: cambió la hora de su recolección del {dia}. Ahora pasaremos {franja}. ¿Nos confirma si le queda bien?']
  };
  function plantilla(n, v) { return n === 'normal' ? armar(A.dias[v.f].texto, v) : armar(PLANTILLAS[n][1], v); }
  function fuera(v) {
    var d = plMin_(v.c.hDesde), h = plMin_(v.c.hHasta);
    return v.e !== 'hecha' && v.c.hTipo === 'estricto' && d !== null && h !== null && (v.lleg < d || v.lleg > h) ? 'Recibe de ' + hora(d) + ' a ' + hora(h) : '';
  }
  function hora(m) { var x = avzH12_(m); return x.t + (x.pm ? ' p. m.' : ' a. m.'); }
  function cuantos(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function cuando(v) { var t = v.a.avisadoEn; return t ? 'Avisado ' + nombreDia_(t.slice(0, 10)) + ', ' + hora(plMin_(t.slice(11, 16))) + (v.a.avisadoPor ? ' por ' + String(v.a.avisadoPor).split(' ')[0] : '') : ''; }
  function b(accion, id, texto, clase) { return '<button type="button" class="av-b ' + (clase || '') + '" data-av="' + accion + '" data-id="' + esc(id) + '">' + texto + '</button>'; }

  function semana() { return dias().reduce(function (L, d) { return L.concat(visitas(d).sort(function (a, b) { return a.lleg - b.lleg; })); }, []); }
  function tabDe(v) { return TABS.filter(function (t) { return t[2].indexOf(v.e) >= 0; })[0][0]; }
  function plano(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function base(V) { return A.fdia ? V.filter(function (v) { return v.f === A.fdia; }) : V; }
  function lista(V) {
    var q = plano(A.busca).trim();
    return q ? V.filter(function (v) { return plano(v.c.nombre + ' ' + v.tel + ' ' + v.r.vehiculo + ' ' + v.r.conductor).indexOf(q) >= 0; }) : base(V).filter(function (v) { return tabDe(v) === A.tab; });
  }
  function actual(V) { return V.filter(function (v) { return v.id === A.sel && v.f === A.dia; })[0]; }
  function ir(v) { A.sel = v ? v.id : 0; if (v) A.dia = v.f; A.modo = ''; A.borr = {}; }

  function resumen(v) {
    if (v.e === 'falta') return fuera(v) ? 'Revisar la hora antes de avisar' : v.r.vehiculo + ' · ' + avzTelTxt_(v.tel);
    if (v.e === 'espera') return cuando(v) || 'Avisado';
    if (v.e === 'otrodia') return 'Pidió otro día' + (v.a.nota ? ': ' + v.a.nota : '');
    return { sinnum: 'Falta su número', confirmo: 'Confirmó', hecha: 'Ya visitado', no: 'No quiere avisos' }[v.e];
  }
  function filas(V) {
    var dd = '', L = lista(V);
    if (!L.length) return '<div class="av-vacio">' + (A.busca ? '' : LISTO) + '<b>' + (A.busca ? 'Sin resultados' : VACIO[A.tab]) + '</b>' + (A.busca ? 'Prueba con otro nombre, número o camión.' : sigue(V)) + '</div>';
    return L.map(function (v) {
      var x = v.f === dd ? '' : '<h2>' + (v.f === hoyISO() ? 'Hoy, ' : '') + esc(v.f === hoyISO() ? avzDiaTxt_(v.f) : fechaLargaIni_(v.f)) + '</h2>'; dd = v.f;
      return x + '<button type="button" class="av-it e-' + v.e + (v.id === A.sel && v.f === A.dia ? ' on' : '') + '" data-av="chat" data-id="' + clave(v) + '">' + ciclo(v) + '<span><b>' + marcado(v.c.nombre) + '</b><small' + (v.e === 'falta' && fuera(v) ? ' class="av-ojo"' : '') + '>' + esc(resumen(v)) + '</small></span><time>' + avzH12_(v.lleg).t + '<small>' + (avzH12_(v.lleg).pm ? 'p. m.' : 'a. m.') + '</small></time></button>';
    }).join('');
  }

  /* lo que ya pasó con este cliente en visitas anteriores */
  function historial(v) {
    var vistos = {}, L = [];
    Object.keys(A.dias).forEach(function (f) { var a = A.dias[f].avisos[v.id]; if (f < v.f && a && a.estado) { vistos[f] = 1; L.push(Object.assign({ fecha: f }, a)); } });
    ((A.dias[v.f].antes || {})[v.id] || []).forEach(function (a) { if (!vistos[a.fecha]) L.push(a); });
    L.sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    return L.slice(-3).map(function (a) {
      return '<li><b>' + esc(nombreDia_(a.fecha)) + '</b> ' + (a.estado === 'confirmo' ? 'Confirmó' : a.estado === 'otrodia' ? 'Pidió otro día' + (a.nota ? ': ' + esc(a.nota) : '') : 'Avisado, no respondió') + '</li>'; }).join('');
  }
  function hecho() {
    if (!A.hecho) return '';
    var ya = Date.now() - (A.hecho.en = A.hecho.en || Date.now());
    return '<div class="av-un" role="status" style="--ya:-' + ya + 'ms"><span>' + esc(A.hecho.txt) + '</span>' + (A.hecho.v ? '<button type="button" class="av-link" data-av="deshacer">Deshacer</button>' : '') + '</div>';
  }
  function olvidar() {
    var h = A.hecho; if (!h || h.reloj) return;
    h.reloj = setTimeout(function () { if (A.hecho !== h) return; A.hecho = null; $$('.av-un').forEach(function (x) { var a = an(x, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(12px)' }], 260); if (a) a.onfinish = function () { x.remove(); }; else x.remove(); }); }, 9000);
  }
  /* ── lo que se ve ── */
  var PINTA = { falta: ['sobre', 'Por avisar'], espera: ['reloj', 'Espera respuesta'], confirmo: ['ok', 'Confirmó'], otrodia: ['cal', 'Pidió otro día'], sinnum: ['sin', 'Falta su número'], hecha: ['ok', 'Ya visitado'], no: ['sin', 'No quiere avisos'] };
  function iniciales(n) { var p = p42Corto_(String(n || '').replace(/\(.*?\)/g, '')).split(/\s+/).filter(function (x) { return x.length > 2 && !/^(del|las|los)$/i.test(x); }); return (p[1] ? p[0][0] + p[1][0] : (p[0] || '?').slice(0, 2)).toUpperCase(); }
  function etiqueta(v) { return '<span class="av-et e-' + v.e + '">' + I[PINTA[v.e][0]] + PINTA[v.e][1] + '</span>'; }
  function ciclo(v, grande) { return '<span class="av-ci e-' + v.e + (grande ? ' gr' : '') + '" data-ci="' + clave(v) + '" aria-hidden="true"><b>' + esc(iniciales(v.c.nombre)) + '</b><i>' + I[PINTA[v.e][0]] + '</i></span>'; }
  var LISTO = '<svg class="av-ok" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="42" pathLength="1"/><path d="m30 49.500 12.500 12.500L67 36.500" pathLength="1"/></svg>'.replace(/\.500/g, '.5');
  function aviso(v) { return ['espera', 'confirmo', 'otrodia', 'hecha'].indexOf(v.e) >= 0; }
  /* cuánto va la semana y cada día; tocar un día deja solo sus clientes */
  function avance(V) {
    var B = base(V), van = B.filter(aviso).length, D = dias();
    function dia(f, n, L) { var a = L.filter(aviso).length, p = L.length ? a / L.length * 100 : 0; return '<button type="button" data-av="dia" data-id="' + f + '" aria-pressed="' + (A.fdia === f) + '" aria-label="' + n + ', ' + a + ' de ' + L.length + ' avisados"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="va" cx="18" cy="18" r="15" pathLength="100" style="stroke-dasharray:' + p.toFixed(1) + ' 100"/></svg><span>' + n + '<small>' + a + ' de ' + L.length + '</small></span></button>'; }
    return '<div class="av-pr" data-van="' + van + '" data-de="' + B.length + '"><p><b>' + van + '</b> de ' + B.length + ' clientes avisados</p><div class="av-ba"><span style="width:' + (B.length ? van / B.length * 100 : 0).toFixed(1) + '%"></span></div>' +
      '<div class="av-ds' + (D.length > 2 ? ' col' : '') + '" role="group" aria-label="Ver un día">' + dia('', 'Semana', V) + D.map(function (d) { return dia(d.fecha, d.hoy ? 'Hoy ' + Number(d.fecha.slice(8)) : p42Dia_(d.fecha), V.filter(function (v) { return v.f === d.fecha; })); }).join('') + '</div></div>';
  }
  /* qué ofrecer cuando una lista queda vacía */
  function sigue(V) {
    var otra = TABS.filter(function (t) { return t[0] !== 'listos' && t[0] !== A.tab && base(V).some(function (v) { return tabDe(v) === t[0]; }); })[0];
    var fuera = A.fdia && V.filter(function (v) { return tabDe(v) === A.tab; }).length;
    if (fuera) return '<button type="button" class="av-link" data-av="dia" data-id="">Ver ' + (fuera === 1 ? 'el que queda' : 'los ' + fuera + ' que quedan') + ' en la semana</button>';
    return otra ? '<button type="button" class="av-link" data-av="tab" data-id="' + otra[0] + '">Ver «' + otra[1] + '»</button>' : (A.fdia ? 'Este día' : 'Esta semana') + ' está al día.';
  }
  function marcado(n) {
    var q = plano(A.busca).trim(), k = q ? plano(n).indexOf(q) : -1;
    return k < 0 ? esc(n) : esc(n.slice(0, k)) + '<mark>' + esc(n.slice(k, k + q.length)) + '</mark>' + esc(n.slice(k + q.length));
  }
  function numero(v, k) { return '<label for="av-tel">' + (v.tel ? 'Número correcto' : 'Su número de WhatsApp') + '</label><input id="av-tel" class="av-in" type="tel" inputmode="tel" placeholder="6000-0000" data-borr="tel" value="' + esc(A.borr.tel != null ? A.borr.tel : v.tel ? avzTelTxt_(v.tel) : '') + '">' + b('numero', k, 'Guardar número', 'pri'); }
  function charla(v) {
    var enviado = ['espera', 'confirmo', 'otrodia'].indexOf(v.e) >= 0, k = clave(v), H = historial(v), h = '<section class="av-ch">' + hecho() + '<div class="av-cab"><button type="button" class="av-b av-vol" data-av="cerrar">' + I.izq + 'Lista</button>' + ciclo(v, true) + '<div class="av-qn"><h2>' + esc(v.c.nombre) + '</h2><p>' +
      esc(fechaLargaIni_(v.f).split(' de ')[0]) + ' · llega cerca de las ' + hora(v.lleg).replace(/ /g, '\u00a0') + '</p><p>' + esc(v.r.vehiculo) + ' · ' + esc(v.r.conductor) + '</p></div>' + etiqueta(v) + (v.tel ? '<span class="av-gr"><a class="av-b" href="tel:+' + esc(v.tel) + '" data-av="llamar" aria-label="Llamar al ' + esc(avzTelTxt_(v.tel)) + '">' + I.tel + '<span>' + esc(avzTelTxt_(v.tel)) + '</span></a><button type="button" class="av-b" data-av="modo" data-id="tel" aria-label="Corregir el número" title="Corregir el número">' + I.lapiz + '</button></span>' : '') + b('ficha', v.id, 'Ficha') + '</div>' + '<div class="av-hl">';
    if (H) h += '<div class="av-an"><h3>Avisos anteriores</h3><ul>' + H + '</ul></div>';
    h += '<p class="av-sep">Visita del ' + esc(avzDiaTxt_(v.f)) + '</p>';
    if (fuera(v)) h += '<p class="av-nt av-ojo">' + fuera(v) + ' y la ruta llega fuera de esa hora. <button type="button" class="av-link" data-av="ruta">Ver la ruta</button></p>';
    if (v.r.estadoPlan === 'borrador' && v.e === 'falta') h += '<p class="av-nt">La ruta de ese día está en borrador: la hora puede cambiar.</p>';
    if (v.e === 'no') h += '<p class="av-nt">Pidió no recibir avisos por WhatsApp.</p>';
    else if (v.e === 'hecha') h += '<p class="av-nt">Ya se visitó hoy. No hace falta avisarle.</p>';
    else if (A.modo === 'texto' || A.modo === 'otra') h += '<div class="av-gl borr ed"><label for="av-txt1">' + (A.modo === 'otra' ? 'Avisarle otra vez' : 'Mensaje solo para este cliente') + '</label><div class="av-pl" role="group" aria-label="Empezar con">' + Object.keys(PLANTILLAS).map(function (n) { return '<button type="button" data-av="plantilla" data-id="' + n + '" aria-pressed="' + (A.borr.pl === n) + '">' + PLANTILLAS[n][0] + '</button>'; }).join('') + '</div><textarea id="av-txt1" class="av-in" rows="6" data-borr="txt">' + esc(A.borr.txt != null ? A.borr.txt : mensaje(v)) + '</textarea></div>';
    else h += '<div class="av-gl' + (enviado ? '' : ' borr') + '">' + esc(mensaje(v)) + '<small>' + (enviado ? I.ok + '<span>' + esc(cuando(v)) + '</span>' : '<span>Todavía no se ha enviado</span><button type="button" class="av-link" data-av="modo" data-id="texto">' + (A.txt[k] ? 'Cambiado para este cliente' : 'Cambiar') + '</button>') + '<button type="button" class="av-cop" data-av="copiar" data-id="' + k + '">' + I.copia + 'Copiar</button></small></div>';
    if (v.e === 'confirmo') h += '<div class="av-gl el">Confirmó la visita<small>Anotado a mano</small></div>';
    if (v.e === 'otrodia') h += '<div class="av-gl el">Pidió otro día' + (v.a.nota ? ': ' + esc(v.a.nota) : '') + '<small>Anotado a mano</small></div>';
    h += '</div><footer>';
    if (A.modo === 'texto') return h + b('textook', k, 'Usar este mensaje', 'pri') + b('nada', k, 'Cancelar') + (A.txt[k] ? '<button type="button" class="av-link av-fin" data-av="textono" data-id="' + k + '">Volver al de siempre</button>' : '') + '</footer></section>';
    if (A.modo === 'otra') return h + b('reenviar', k, I.env + 'Enviar por WhatsApp', 'pri') + b('nada', k, 'Cancelar') + '</footer></section>';
    if (A.modo === 'tel') return h + numero(v, k) + b('nada', k, 'Cancelar') + '</footer></section>';
    if (A.modo === 'dia' || v.e === 'otrodia') return h + elegirDia(v) + '</footer></section>';
    if (v.e === 'falta') h += b('avisar', k, I.env + 'Enviar por WhatsApp', 'pri');
    if (v.e === 'sinnum') h += numero(v, k);
    if (v.e === 'espera') h += '<p>¿Qué respondió?</p>' + b('confirmo', k, 'Confirmó', 'pri') + b('modo', 'dia', 'Pidió otro día');
    if (v.e === 'confirmo') h += b('modo', 'dia', 'Ahora pide otro día');
    if (v.e === 'espera' || v.e === 'confirmo') h += b('modo', 'otra', 'Avisar otra vez') + '<button type="button" class="av-link av-fin" data-av="quitar" data-id="' + k + '">Quitar la marca</button>';
    return h + '</footer></section>';
  }
  /* cambiar de día sin salir de la conversación */
  function carga(d) {
    var R = d.rutas.filter(conClientes), n = R.reduce(function (s, r) { return s + r.paradas.length; }, 0);
    return { n: n, tope: R.reduce(function (s, r) { var x = A.sem.vehiculos.filter(function (y) { return y.placa === r.vehiculo; })[0]; return s + ((x && Number(x.tope)) || 14); }, 0), r: R };
  }
  function elegirDia(v) {
    var F = A.borr.f || '', dentro = A.sem.dias.some(function (d) { return d.fecha === F; });
    return '<div class="av-cd"><p>¿A qué día lo pasas?</p><div class="av-cs">' + A.sem.dias.filter(function (d) { return !d.pasado && !d.feriado && d.fecha !== v.f; }).map(function (d) {
      var C = carga(d), lleno = C.n && C.n >= C.tope;
      return '<button type="button" class="av-di' + (F === d.fecha ? ' va' : '') + '" data-av="elige" data-id="' + d.fecha + '" aria-pressed="' + (F === d.fecha) + '"><b>' + (d.hoy ? 'Hoy ' + Number(d.fecha.slice(8)) : p42Dia_(d.fecha)) + '</b><small>' + (C.n ? C.n + ' de ' + C.tope + ' paradas' : 'Sin ruta aún') + '</small><span class="av-cg' + (lleno ? ' lleno' : '') + '"><i style="width:' + (C.n ? Math.min(100, C.n / C.tope * 100) : 0).toFixed(0) + '%"></i></span></button>'; }).join('') +
      '<label class="av-di' + (F && !dentro ? ' va' : '') + '"><b>Otra fecha</b><input type="date" aria-label="Otra fecha" min="' + hoyISO() + '" data-otra value="' + (F && !dentro ? F : '') + '"></label></div><label for="av-nota">Lo que dijo (opcional)</label><input id="av-nota" class="av-in" placeholder="Ej.: prefiere en la mañana" data-borr="nota" value="' + esc(A.borr.nota != null ? A.borr.nota : v.a.nota || '') + '"><div class="av-bs">' +
      '<button type="button" class="av-b pri" data-av="pasar"' + (F ? '' : ' disabled') + '>' + (F ? 'Pasar al ' + esc(avzDiaTxt_(F)) : 'Elige un día') + '</button>' +
      (v.e === 'otrodia' ? b('confirmo', clave(v), 'Al final confirmó') + '<button type="button" class="av-link av-fin" data-av="quitar" data-id="' + clave(v) + '">Quitar la marca</button>' : b('anotar', clave(v), 'Solo anotarlo') + b('nada', clave(v), 'Cancelar')) + '</div></div>';
  }
  function fin(V) {
    var B = base(V), esp = B.filter(function (v) { return v.e === 'espera'; }).length, si = A.tab === 'falta' && esp;
    return '<section class="av-ch av-fi">' + LISTO + '<h2>' + (A.tab === 'falta' ? 'Todos avisados' : VACIO[A.tab]) + '</h2><p>' + (si ? 'Ahora falta que respondan ' + cuantos(esp, 'cliente', 'clientes') + '.' : (A.fdia ? 'Este día' : 'Esta parte de la semana') + ' está al día.') + '</p>' + (si ? b('tab', 'espera', 'Ver quién falta', 'pri') : '') + '</section>';
  }
  function pintar() { clearTimeout(A.luego); caja().classList.remove('quieta'); var antes = foto(); dibujar(); colocar(); animar(antes); olvidar(); }
  /* al volver del servidor se actualiza sin mover nada, cuando ya terminó la transición */
  function repasar() {
    clearTimeout(A.luego);
    A.luego = setTimeout(function () { if (!visible() || escribiendo() || A.ocupado) return; caja().classList.add('quieta'); dibujar(); colocar(); }, 1300);
  }

  /* ── movimiento ── */
  var QUIETO = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, SUAVE = 'cubic-bezier(.22,1,.36,1)', REBOTE = 'cubic-bezier(.34,1.56,.64,1)';
  function an(el, pasos, ms, op) { return el && el.animate && !QUIETO.matches ? el.animate(pasos, Object.assign({ duration: ms, easing: SUAVE, fill: 'backwards' }, op)) : null; }
  function $$(s, d) { return [].slice.call((d || caja()).querySelectorAll(s)); }
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, QUIETO.matches ? 0 : ms); }); }
  function colocar() {
    var c = caja(), p = c.querySelector('.av-pi'), t = c.querySelector('.av-tb [aria-pressed=true]'), m = c.querySelector('.av-ma'), o = c.querySelector('.av-it.on');
    if (p) { p.style.opacity = t ? 1 : 0; if (t) { p.style.width = t.offsetWidth + 'px'; p.style.transform = 'translateX(' + t.offsetLeft + 'px)'; } }
    if (m) { m.style.opacity = o ? 1 : 0; if (o) { m.style.height = o.offsetHeight + 'px'; m.style.transform = 'translateY(' + o.offsetTop + 'px)'; } }
  }
  function foto() {
    var c = caja(), F = { filas: {}, tab: A.dTab, chat: A.dChat, ch: c.querySelector('.av-ch'), estados: A.dEst || {} };
    if (!c.querySelector('.av-bz') || c.querySelector('.av-esq')) return null;
    $$('.av-it').forEach(function (x) { F.filas[x.dataset.id] = { y: x.getBoundingClientRect().top, el: x }; });
    F.pi = (c.querySelector('.av-pi') || {}).style; F.pi = F.pi && F.pi.opacity === '1' ? F.pi.transform : '';
    F.ma = (c.querySelector('.av-ma') || {}).style; F.ma = F.ma && F.ma.opacity === '1' ? F.ma.transform : '';
    F.aros = $$('.av-ds .va').map(function (x) { return x.style.strokeDasharray; });
    F.num = $$('.av-tb b').map(function (x) { return x.textContent; });
    var pr = c.querySelector('.av-pr'); F.van = pr ? +pr.dataset.van : null; F.pct = pr ? pr.querySelector('.av-ba span').style.width : '';
    F.rect = F.ch && F.ch.getBoundingClientRect(); F.pie = c.querySelector('.av-ch footer'); F.pieAlto = F.pie ? F.pie.offsetHeight : 0;
    F.scroll = (c.querySelector('.av-ll') || {}).scrollTop;
    return F;
  }
  function animar(F) {
    var c = caja(), V = A.sem ? semana() : [], sel = actual(V), est = {}, bz = c.querySelector('.av-bz');
    V.forEach(function (v) { est[clave(v)] = v.e; });
    A.dTab = A.busca ? 'q' : A.tab; A.dChat = sel ? clave(sel) : ''; A.dEst = est;
    if (!bz) return;
    if (!F) {   /* primera vez: la pantalla se arma por partes */
      an(c.querySelector('.av-ls'), [{ opacity: 0, transform: 'translateX(-28px)' }, { opacity: 1, transform: 'none' }], 600);
      an(c.querySelector('.av-ch'), [{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], 600, { delay: 90 });
      $$('.av-it').slice(0, 14).forEach(function (x, i) { an(x, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], 480, { delay: 220 + i * 45 }); });
      $$('.av-ds .va').forEach(function (x, i) { an(x, [{ strokeDasharray: '0 100' }, {}], 1000, { delay: 300 + i * 90 }); });
      an(c.querySelector('.av-ba span'), [{ width: 0 }, {}], 1100, { delay: 250 });
      return;
    }
    var pi = c.querySelector('.av-pi'), ma = c.querySelector('.av-ma'), cambio = F.tab !== A.dTab;
    if (F.pi && F.pi !== pi.style.transform) an(pi, [{ transform: F.pi }, { transform: pi.style.transform }], 460, { easing: REBOTE });
    if (!cambio && F.ma && ma.style.opacity === '1' && F.ma !== ma.style.transform) an(ma, [{ transform: F.ma }, { transform: ma.style.transform }], 420);
    var n = 0;
    $$('.av-it').forEach(function (x) {
      var o = F.filas[x.dataset.id]; if (o && !cambio) { var d = o.y - x.getBoundingClientRect().top; if (Math.abs(d) > 1) an(x, [{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], 520, { delay: 120 }); return; }
      if (n < 14) an(x, [{ opacity: 0, transform: 'translateX(' + (cambio ? 26 : -26) + 'px)' }, { opacity: 1, transform: 'none' }], 420, { delay: n++ * 38 });
    });
    /* el cliente que cambió de estado vuela a su nueva pestaña */
    if (!cambio && !A.busca) Object.keys(F.filas).forEach(function (k) {
      var v = V.filter(function (x) { return clave(x) === k; })[0]; if (!v || tabDe(v) === A.tab) return;
      var it = F.filas[k], destino = c.querySelector('.av-tb .t-' + tabDe(v)), ls = c.querySelector('.av-ls'); if (!destino || !ls.offsetWidth) return;
      var L = ls.getBoundingClientRect(), D = destino.getBoundingClientRect(), g = document.createElement('div');
      g.className = 'av-vuela'; g.innerHTML = ciclo(v); ls.appendChild(g);
      var x0 = 14, y0 = it.y - L.top + 12, x1 = D.left - L.left + D.width / 2 - 23, y1 = D.top - L.top - 6;
      var a = an(g, [{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1)', opacity: 1 }, { transform: 'translate(' + ((x0 + x1) / 2 + 34) + 'px,' + (y0 + (y1 - y0) * .55) + 'px) scale(1.15)', opacity: 1, offset: .5 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.35)', opacity: .2 }], 760, { easing: 'cubic-bezier(.5,0,.2,1)' });
      if (!a) return g.remove();
      a.onfinish = function () { g.remove(); an(destino.querySelector('b'), [{ transform: 'scale(1)' }, { transform: 'scale(1.55)', offset: .4 }, { transform: 'scale(1)' }], 420, { easing: REBOTE }); };
    });
    $$('.av-tb b').forEach(function (x, i) { if (F.num[i] !== x.textContent) an(x, [{ opacity: 0, transform: 'translateY(' + (+x.textContent > +F.num[i] ? 14 : -14) + 'px)' }, { opacity: 1, transform: 'none' }], 360); });
    var pr = c.querySelector('.av-pr');
    if (F.van != null && F.van !== +pr.dataset.van) {
      an(pr.querySelector('.av-ba span'), [{ width: F.pct }, {}], 900); an(pr.querySelector('b'), [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 450);
    }
    $$('.av-ds .va').forEach(function (x, i) { var a = F.aros[i], z = x.style.strokeDasharray; if (a && a !== z) an(x, [{ strokeDasharray: a }, { strokeDasharray: z }], 900); });
    /* la conversación: sale una, entra la otra */
    var ch = c.querySelector('.av-ch'), otro = F.chat !== A.dChat;
    if (otro && !esEscritorio_()) window.scrollTo(0, 0);
    if (otro && ch) {
      if (F.ch && F.rect && F.rect.width && ch.offsetWidth && !QUIETO.matches) {
        var g = F.ch; g.classList.add('av-sale'); var B = bz.getBoundingClientRect();
        g.style.cssText = 'left:' + (F.rect.left - B.left) + 'px;top:' + (F.rect.top - B.top) + 'px;width:' + F.rect.width + 'px;height:' + F.rect.height + 'px'; g.setAttribute('aria-hidden', 'true'); g.inert = true; bz.appendChild(g);
        $$('[id]', g).forEach(function (x) { x.removeAttribute('id'); });
        an(g, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-46px)', opacity: 0 }], 260, { easing: 'ease-in' }).onfinish = function () { g.remove(); };
      }
      $$('.av-cab,.av-an,.av-sep,.av-nt,.av-gl,.av-ch footer,.av-fi>h2,.av-fi>p,.av-fi>button', ch).forEach(function (x, i) { an(x, [{ opacity: 0, transform: 'translateX(54px)' }, { opacity: 1, transform: 'none' }], 520, { delay: 120 + i * 55 }); });
      an(ch.querySelector('.av-ci.gr'), [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], 640, { delay: 120, easing: REBOTE });
    } else if (ch) {
      var pie = ch.querySelector('footer');
      if (pie && F.pieAlto && Math.abs(pie.offsetHeight - F.pieAlto) > 2) an(pie, [{ height: F.pieAlto + 'px', overflow: 'hidden' }, { height: pie.offsetHeight + 'px', overflow: 'hidden' }], 420);
      $$('.av-di', ch).forEach(function (x, i) { if (!F.pie || !F.pie.querySelector('.av-di')) an(x, [{ opacity: 0, transform: 'translateY(26px) scale(.9)' }, { opacity: 1, transform: 'none' }], 460, { delay: 60 + i * 50, easing: REBOTE }); });
      an(ch.querySelector('.av-gl.ed'), [{ opacity: .4, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], 320);
    }
    /* flechas del ciclo que se acaban de completar */
    Object.keys(est).forEach(function (k) {
      if (!F.estados[k] || F.estados[k] === est[k]) return;
      $$('[data-ci="' + k + '"]').forEach(function (x) { trazar(x); });
    });
  }
  function trazar(ci) { an(ci.querySelector('i'), [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'none' }], 520, { easing: REBOTE }); an(ci.querySelector('b'), [{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: .4 }, { transform: 'scale(1)' }], 480); }
  /* lo que se ve justo al tocar un botón, antes de pasar al siguiente */
  function escena(que, v, texto) {
    var ch = caja().querySelector('.av-ch'); if (QUIETO.matches || !ch) return Promise.resolve();
    var ci = ch.querySelector('.av-ci.gr'), gl = ch.querySelector('.av-gl'), hl = ch.querySelector('.av-hl'), pr = ch.querySelector('footer .pri'), e = que === 'avisado' ? 'espera' : que;
    clearTimeout(A.luego); A.ocupado = true; ch.classList.add('en-escena');
    if (ci) { ci.className = 'av-ci gr e-' + e; ci.querySelector('i').innerHTML = I[PINTA[e][0]]; trazar(ci); }
    if (que === 'avisado' && gl) {
      if (pr) { pr.innerHTML = I.ok + 'Listo'; pr.classList.add('hecho'); }
      gl.classList.add('pinta'); var x = gl.querySelector('small'); if (x) x.innerHTML = I.ok + 'Avisado ahora';
      an(gl, [{ transform: 'none' }, { transform: 'translateY(6px) scale(.975)', offset: .25 }, { transform: 'translateY(-5px) scale(1.012)', offset: .6 }, { transform: 'none' }], 720);
    } else if (hl) {
      var n = document.createElement('div'); n.className = 'av-gl el'; n.textContent = texto; hl.appendChild(n); hl.scrollTop = hl.scrollHeight;
      an(n, [{ opacity: 0, transform: 'translate(-26px,14px) scale(.8)' }, { opacity: 1, transform: 'none' }], 460, { easing: REBOTE });
      if (que === 'confirmo' && ci) { ci.classList.add('cierra'); }
    }
    return espera(que === 'confirmo' ? 1150 : 900).then(function () { A.ocupado = false; });
  }

  function dibujar() {
    var c = caja(), V = A.sem ? semana() : [], listo = A.sem && dias().every(function (d) { return A.dias[d.fecha]; });
    var h = '<div class="cr-tt"><div><h1>Avisos a clientes</h1><div class="sub">' + (A.sem ? 'Semana del ' + Number(A.sem.lunes.slice(8)) + ' al ' + Number(A.sem.sabado.slice(8)) + (listo ? ' · ' + cuantos(V.length, 'visita', 'visitas') : '') : 'Cargando…') + '</div></div><span class="sp"></span>' +
      '<button class="pl-btn" data-av="semana" data-id="-1" aria-label="Semana anterior" ' + (A.sem && A.sem.lunes <= hoyISO() ? 'disabled' : '') + '>◀</button><button class="pl-btn" data-av="semana" data-id="1" aria-label="Semana siguiente">▶</button>' +
      '<button class="pl-btn" data-av="texto"' + (listo && V.length ? '' : ' disabled') + '>Mensaje para todos</button><button class="pl-btn" data-av="refrescar" title="Actualizar">⟳</button></div>';
    if (A.error) { c.innerHTML = h + '<div class="av-tj av-vacio"><b>' + esc(A.error) + '</b><button type="button" class="av-link" data-av="refrescar">Volver a intentar</button></div>'; return; }
    if (!listo) { c.innerHTML = h + '<div class="av-bz av-esq" aria-label="Cargando los avisos"><div class="av-ls"><i class="g"></i>' + new Array(6).join('<i></i>') + '</div><div class="av-ch"><i></i><i class="m"></i></div></div>'; return; }
    if (!V.length) { c.innerHTML = h + '<div class="av-tj av-vacio"><b>No hay rutas por avisar esta semana</b>Cuando una ruta esté armada, sus clientes aparecen aquí.</div>'; return; }
    var sel = actual(V);
    if (!sel && esEscritorio_()) { sel = lista(V)[0]; ir(sel); }
    c.classList.toggle('av-conv', !!sel);
    var baja = (c.querySelector('.av-ll') || {}).scrollTop || 0, mismo = A.dTab === (A.busca ? 'q' : A.tab);
    c.innerHTML = h + '<div class="av-bz' + (sel ? ' abierta' : '') + '"><div class="av-ls">' + avance(V) + '<label class="av-bu">' + I.lupa + '<input type="search" placeholder="Buscar cliente, número o camión" aria-label="Buscar" data-busca value="' + esc(A.busca) + '"></label>' +
      '<div class="av-tb" role="group" aria-label="Qué falta hacer"><span class="av-pi"></span>' + TABS.map(function (t) {
        return '<button type="button" data-av="tab" data-id="' + t[0] + '" class="t-' + t[0] + '" aria-pressed="' + (!A.busca && t[0] === A.tab) + '"><b>' + base(V).filter(function (v) { return tabDe(v) === t[0]; }).length + '</b>' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="av-ll"><span class="av-ma"></span>' + filas(V) + '</div>' + hecho() + '</div>' +
      (sel ? charla(sel) : fin(V)) + '</div>';
    var l = c.querySelector('.av-ll'), o = l.querySelector('.on'), m = c.querySelector('.av-hl');
    if (mismo) l.scrollTop = baja;
    if (o && l.clientHeight) { var y = o.offsetTop; if (y < l.scrollTop + 34 || y + o.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = Math.max(0, y - 40); }
    if (m) m.scrollTop = m.scrollHeight;
  }
  function escribiendo() { var x = document.activeElement; return x && caja().contains(x) && /^(INPUT|TEXTAREA)$/.test(x.tagName); }

  function cargar(f) {
    var serie = A.serie = (A.serie || 0) + 1, cambios = A.cambios || 0, D = {};
    A.error = '';
    return leer('api_planSemana', f || A.dia || hoyISO()).then(function (S) {
      return Promise.all(S.dias.filter(function (d) { return !d.pasado && d.rutas.some(conClientes); }).map(function (d) { return leer('api_avisosDia', d.fecha).then(function (r) { D[d.fecha] = r; }); })).then(function () {
        if (serie !== A.serie) return;                            /* ya se pidió otra semana */
        if (cambios !== (A.cambios || 0)) return cargar(f);       /* se marcó algo mientras llegaba: esto ya es viejo */
        Object.assign(A.dias, D);
        var nueva = !A.sem || A.sem.lunes !== S.lunes || A.buscarTab; A.sem = S; A.buscarTab = false;
        var V = semana(), v = actual(V); if (A.fdia && !base(V).length) A.fdia = '';
        if (v) A.tab = tabDe(v);
        else if (nueva) {
          A.tab = (TABS.filter(function (t) { return base(V).some(function (v) { return tabDe(v) === t[0]; }); })[0] || TABS[0])[0];
          v = A.dia && lista(V).filter(function (x) { return x.f === A.dia; })[0];
          if (v && esEscritorio_()) ir(v);
        }
        if (visible() && !escribiendo() && !A.ocupado) pintar();
      });
    }).catch(function (e) { if (serie !== A.serie) return; if (A.sem) return toast(e.message); A.error = e.message; if (visible()) pintar(); });
  }
  function visible() { return caja().classList.contains('activa'); }
  function abrir(f) {
    if (typeof avzCerrar_ === 'function') avzCerrar_();
    document.querySelectorAll('.pantalla').forEach(function (p) { p.classList.remove('activa'); });
    caja().classList.add('activa'); INI_TAB = 'avisos'; cerrarMenuSup_(); pintarMenuSup_();
    ir(null); A.dia = f || ''; A.fdia = f || ''; A.busca = ''; A.hecho = null; A.buscarTab = true; pintar(); cargar(f); window.scrollTo(0, 0);
  }
  function una(k) { return semana().filter(function (v) { return clave(v) === k; })[0]; }
  /* al resolver uno, queda abierto el que sigue en la misma lista */
  function avanzar(v) {
    if (A.busca || tabDe(v) !== A.tab) return null;
    var L = lista(semana()), i = L.map(clave).indexOf(clave(v)); return L[i + 1] || L[i - 1] || null;
  }
  function guardar(v, estado, nota, txt) {
    var X = A.dias[v.f], previo = X.avisos[v.id], sigue = avanzar(v);
    X.avisos[v.id] = Object.assign({}, previo, { estado: estado, nota: nota || '' });
    if (txt) { A.hecho = { txt: v.c.nombre + ': ' + txt, v: v, previo: previo }; if (!A.busca && tabDe(una(clave(v))) !== A.tab) ir(sigue); else ir(v); } else { ir(v); A.busca || (A.tab = tabDe(una(clave(v)))); }
    pintar();
    marca();
    return pedir('api_guardarAviso', v.f, v.id, v.r.rutaId, estado, nota || '').then(function (r) { marca(); X = A.dias[v.f]; X.avisos[v.id] = r.aviso || X.avisos[v.id]; AVZ = null; repasar(); return true; })
      .catch(function (e) {
        marca(); if (e.enCola) { toast(e.message); return true; }
        X = A.dias[v.f]; if (previo) X.avisos[v.id] = previo; else delete X.avisos[v.id];
        A.hecho = null; toast(e.message + ': el aviso no se guardó'); if (visible()) pintar(); return false;
      });
  }
  function marca() { A.cambios = (A.cambios || 0) + 1; }
  function nota() { var n = $('av-nota'); return n ? n.value.trim() : ''; }
  function mover(f) {
    var v = actual(semana()), n = nota(), d = A.sem.dias.filter(function (x) { return x.fecha === f; })[0]; if (!v || !f) return;
    var R = d ? d.rutas.filter(function (r) { return r.tipo !== 'planta'; }) : [], dest = R.filter(function (r) { return r.estadoPlan === 'borrador'; })[0] || R[0];
    var hacer = function () {
      var x = caja().querySelector('.av-di[data-id="' + f + '"]'); if (x) x.classList.add('va');
      escena('otrodia', v, 'Pasa al ' + avzDiaTxt_(f)).then(function () { return pedir('api_guardarAviso', v.f, v.id, v.r.rutaId, 'otrodia', n); }).then(function () { return pedir('api_moverParada', v.r.rutaId, v.id, f, dest ? dest.rutaId : ''); }).then(function (r) {
        A.hecho = { txt: v.c.nombre + ' pasó al ' + avzDiaTxt_(f) + '. Falta avisarle la hora nueva.' };
        if (r.destino && r.destino.nueva) A.hecho.txt += ' Quedó en una ruta nueva en borrador.';
        ir(null); A.busca = ''; A.fdia = ''; if (d) { A.dia = f; A.sel = v.id; } else A.dia = v.f;
        P42.d = null; if (PL && (PL.fecha === f || PL.fecha === v.f)) ED = null;
        return cargar(A.sem.lunes).then(function () { if (!esEscritorio_()) window.scrollTo(0, 0); });
      }).catch(function (e) { toast(e.enCola ? e.message : 'No se cambió de día: ' + e.message); cargar(A.sem.lunes); });
    };
    if (dest && dest.estadoPlan === 'publicada') preguntar({ titulo: 'Esa ruta ya está publicada', icono: '!', boton: 'Sí, agregarlo', texto: 'La ruta del <b>' + esc(avzDiaTxt_(f)) + '</b> ya la tiene <b>' + esc(dest.conductor) + '</b>. <b>' + esc(v.c.nombre) + '</b> queda al final y le llega en su ruta.', alAceptar: hacer });
    else hacer();
  }
  function textos() {
    var X = A.dias[dias()[0].fecha]; A.ven = Number(X.ventana) || 60;
    abrirHojaIni_('<div class="av-hoja"><div class="ini-pt">Mensaje para todos los clientes</div><div class="av-e2"><div><label for="av-txt">Texto</label><textarea id="av-txt" class="av-in" rows="8">' + esc(X.texto) + '</textarea>' +
      '<div class="av-pz"><span>Agregar</span>' + [['cliente', 'Nombre'], ['dia', 'Día'], ['franja', 'Horario']].map(function (o) { return '<button type="button" data-pieza="{' + o[0] + '}">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<label id="av-venl">Cuánto margen se le da a la hora de llegada</label><div class="av-pl" role="group" aria-labelledby="av-venl">' + [[30, '½ hora'], [60, '1 hora'], [90, '1 hora y ½'], [120, '2 horas']].map(function (o) { return '<button type="button" data-ven="' + o[0] + '" aria-pressed="' + (A.ven === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="av-vp"><span>Así le llega a <b id="av-vn"></b></span><div class="av-gl" id="av-vt"></div></div></div>' +
      '<div class="av-bs"><button type="button" class="av-b pri" onclick="AvisosClientes.guardarTexto()">Guardar para todos</button><button type="button" class="av-b" data-original>Volver al texto original</button><button type="button" class="av-b" onclick="cerrarHojaIni_()">Cancelar</button></div></div>');
    var H = document.querySelector('.av-hoja'), T = $('av-txt'), v = actual(semana()) || semana()[0]; H.closest('.ini-hoja').classList.add('p44-ancha');
    function ver() { var d = A.dias[v.f], o = d.ventana; d.ventana = A.ven; $('av-vn').textContent = v.c.nombre; $('av-vt').textContent = armar(T.value, v); d.ventana = o; }
    T.addEventListener('input', ver); ver();
    H.addEventListener('click', function (e) {
      var x = e.target.closest('button'); if (!x) return;
      if (x.dataset.pieza) { T.setRangeText(x.dataset.pieza, T.selectionStart, T.selectionEnd, 'end'); T.focus(); ver(); }
      if (x.dataset.ven) { A.ven = Number(x.dataset.ven); H.querySelectorAll('[data-ven]').forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); ver(); an($('av-vt'), [{ transform: 'scale(.97)' }, { transform: 'none' }], 320, { easing: REBOTE }); }
      if ('original' in x.dataset) { T.value = X.textoBase; ver(); }
    });
    an(H.closest('.ini-hoja'), [{ opacity: 0, transform: 'translateY(26px) scale(.97)' }, { opacity: 1, transform: 'none' }], 420);
  }
  function guardarTexto() {
    var t = $('av-txt').value.trim(), w = A.ven, X = A.dias[dias()[0].fecha];
    if (t.indexOf('{cliente}') < 0) return toast('El texto tiene que llevar {cliente}');
    pedir('api_guardarConfigLogistica', { avisoTexto: t === X.textoBase ? '' : t, avisoVentana: w }).then(function () {
      Object.keys(A.dias).forEach(function (f) { A.dias[f].texto = t; A.dias[f].ventana = w; }); cerrarHojaIni_(); toast('Mensaje guardado'); pintar();
    }).catch(function (e) { toast(e.message); });
  }
  var HACER = {
    tab: function (t) { A.tab = t; A.busca = ''; ir(null); pintar(); },
    chat: function (k) { ir(una(k)); A.hecho = null; pintar(); if (!esEscritorio_()) window.scrollTo(0, 0); },
    cerrar: function () { ir(null); pintar(); },
    dia: function (f) { A.fdia = f; A.busca = ''; var V = semana(); if (!lista(V).length) { var t = TABS.filter(function (t) { return base(V).some(function (v) { return tabDe(v) === t[0]; }); })[0]; if (t) A.tab = t[0]; } var v = actual(V); if (!v || lista(V).indexOf(v) < 0) ir(esEscritorio_() ? lista(V)[0] : null); pintar(); },
    modo: function (m) { var v = actual(semana()); A.modo = m; A.borr = m === 'otra' ? { pl: 'recordatorio', txt: plantilla('recordatorio', v) } : m === 'texto' && !A.txt[clave(v)] ? { pl: 'normal' } : {}; pintar(); var x = $(m === 'tel' ? 'av-tel' : 'av-txt1'); if (x) x.focus({ preventScroll: true }); },
    plantilla: function (n) { A.borr = { pl: n, txt: plantilla(n, actual(semana())) }; pintar(); an($('av-txt1'), [{ opacity: .3, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], 320); },
    reenviar: function (k) { var x = $('av-txt1').value.trim(); if (x) A.txt[k] = x; A.modo = ''; A.borr = {}; dibujar(); colocar(); HACER.avisar(k); },
    copiar: function (k) {
      var x = caja().querySelector('.av-cop'), ok = function () { if (x) { x.innerHTML = I.ok + 'Copiado'; an(x, [{ transform: 'scale(.85)' }, { transform: 'none' }], 380, { easing: REBOTE }); setTimeout(function () { x.innerHTML = I.copia + 'Copiar'; }, 1600); } }, m = mensaje(una(k));
      var viejo = function () { var a = document.createElement('textarea'); a.value = m; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var s = document.execCommand('copy'); a.remove(); s ? ok() : toast('No se pudo copiar'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(ok, viejo); else viejo();
    },
    elige: function (f) { A.borr.nota = nota(); A.borr.f = f; pintar(); },
    pasar: function () { if (A.borr.f) mover(A.borr.f); },
    nada: function () { A.modo = ''; A.borr = {}; pintar(); },
    textook: function (k) { var x = $('av-txt1').value.trim(); if (x) A.txt[k] = x; HACER.nada(); },
    textono: function (k) { delete A.txt[k]; HACER.nada(); },
    avisar: function (k) {
      var v = una(k); if (!v || !v.tel) return;
      window.open('https://wa.me/' + v.tel + '?text=' + encodeURIComponent(mensaje(v)), '_blank');
      escena('avisado', v).then(function () { guardar(v, 'avisado', '', 'avisado'); });
    },
    confirmo: function (k) { var v = una(k); escena('confirmo', v, 'Confirmó la visita').then(function () { guardar(v, 'confirmo', '', 'confirmó'); }); },
    anotar: function (k) { var v = una(k), n = nota(); escena('otrodia', v, 'Pidió otro día' + (n ? ': ' + n : '')).then(function () { guardar(v, 'otrodia', n, 'pidió otro día'); }); },
    quitar: function (k) { guardar(una(k), '', ''); },
    deshacer: function () { var u = A.hecho; A.hecho = null; A.busca = ''; if (A.fdia && A.fdia !== u.v.f) A.fdia = ''; guardar(u.v, (u.previo || {}).estado || '', (u.previo || {}).nota || ''); },
    numero: function (k) {
      var v = una(k), n = p9TelNorm_($('av-tel').value); if (!n) return toast('Escribe un número completo, por ejemplo 6000-0000');
      pedir('api_guardarOperativoCliente', v.id, { whatsapp: n }).then(function () { Object.keys(A.dias).forEach(function (f) { if (v.id in A.dias[f].tels) A.dias[f].tels[v.id] = n; }); A.hecho = { txt: v.c.nombre + ': número guardado' + (una(k).e === 'falta' ? '. Ya puedes avisarle.' : '') }; ir(una(k)); A.tab = tabDe(una(k)); pintar(); }).catch(function (e) { toast(e.message); });
    },
    ruta: function () { var f = A.dia; mostrarTab('plan'); p42AbrirDia_(f); },
    ficha: function (id) { mostrarTab('cli2'); setTimeout(function () { abrirFichaC2_(Number(id)); }, 50); },
    semana: function (n) { var d = new Date(A.sem.lunes + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 7 * Number(n)); ir(null); A.dia = ''; A.fdia = ''; A.hecho = null; A.busca = ''; cargar(d.toISOString().slice(0, 10)); },
    texto: textos,
    refrescar: function () { cargar(A.sem ? A.sem.lunes : hoyISO()); }
  };
  caja().addEventListener('click', function (e) {
    var x = e.target.closest('[data-av]'); if (!x || x.disabled || A.ocupado || !HACER[x.dataset.av]) return;
    e.stopPropagation(); HACER[x.dataset.av](x.dataset.id);
  });
  caja().addEventListener('input', function (e) {
    if (e.target.dataset.borr) A.borr[e.target.dataset.borr] = e.target.value;
    if (e.target.matches('[data-busca]')) { A.busca = e.target.value; caja().querySelector('.av-ll').innerHTML = '<span class="av-ma"></span>' + filas(semana()); colocar(); caja().querySelectorAll('.av-tb button').forEach(function (b) { b.setAttribute('aria-pressed', !A.busca && b.dataset.id === A.tab); }); }
  });
  caja().addEventListener('change', function (e) { if (e.target.matches('[data-otra]') && e.target.value >= hoyISO()) HACER.elige(e.target.value); });
  caja().addEventListener('keydown', function (e) {
    var it = e.target.closest('.av-it'), pasos = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (it && pasos) { e.preventDefault(); var L = $$('.av-it'), s = L[L.indexOf(it) + pasos]; if (s) { var k = s.dataset.id; if (esEscritorio_()) HACER.chat(k); s = $$('.av-it').filter(function (x) { return x.dataset.id === k; })[0]; if (s) s.focus({ preventScroll: true }); } } if (e.key === 'Enter' && e.target.id === 'av-tel') HACER.numero(A.dia + '|' + A.sel); });
  window.addEventListener('resize', function () { if (visible()) colocar(); });
  /* todos los accesos que ya existen llegan aquí */
  window.avzIrMenu_ = function () { abrir(); };
  window.avzSemanaIr_ = function (f) { abrir(f); };
  window.avzAbrirDia_ = function () { abrir(PL && PL.fecha); };
  var pestana = window.avzTab_;
  window.avzTab_ = function (t) { if (t === 'avisos' && PL) abrir(PL.fecha); else pestana(t); };
  var antes = window.abrirAvisos;
  window.abrirAvisos = function (f) { if (!esSupervisor()) return antes.apply(this, arguments); abrir(f); };
  return { abrir: abrir, guardarTexto: guardarTexto };
})();
