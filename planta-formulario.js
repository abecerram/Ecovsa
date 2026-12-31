/* ═══ Planta · formularios ═══ prefijo fo- (campos) y cl- (lista de carros).
   Todos los registros se llenan de corrido en una sola hoja. Lo que ya se sabe viene puesto y se cambia ahí mismo.
   En el celular cada número abre su teclado, la hora su reloj y la foto la cámara. */
(function () {
  var S = PN.S, M = PN.motor, ic = MK.ic, esc = MK.esc, num = PN.num, kg = PN.kg, pl = PN.pl, h12 = PN.h12, intento = false, conBolsas = false, extra = 0;
  var hhmm = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }, tara = function (x) { return x.t != null ? x.t : x.tara; };
  /* una etiqueta corta; la pregunta entera solo cuando la respuesta es sí o no */
  var rot = function (c) { return c.tipo === 'op' && c.ops.some(function (x) { return /^(Sí|No)([ ,]|$)/.test(x[1]); }) ? c.t : c.c; };

  function campo(cap, c) {
    var o = cap.d, v = M.val(c, o), id = 'pc-' + c.k, u = typeof c.u === 'function' ? c.u(o) : c.u, esp = c.alt && v && /[a-z]/.test(v), t = esc(rot(c)), av = '<div id="av-' + c.k + '" class="fo-av">' + M.aviso(c, o) + '</div>', q = "'" + c.k + "'", l = '<label for="' + id + '">' + t + (c.opc ? ' <i>opcional</i>' : '') + '</label>';
    if (c.tipo === 'num') return ['n', l + '<div class="fo-n"><input id="' + id + '" inputmode="decimal" autocomplete="off" placeholder="0" value="' + esc(esp || v == null ? '' : v) + '" oninput="PN.esc(' + q + ',this.value)">' + (u ? '<span>' + esc(u) + '</span>' : '') + '</div>' + av + (c.alt ? '<div class="fo-al">' + c.alt.map(function (a) { return '<button type="button" aria-pressed="' + (v === a[0]) + '" onclick="PN.pon(' + q + ',\'' + (v === a[0] ? '' : a[0]) + '\')">' + esc(a[1]) + '</button>'; }).join('') + '</div>' : '')];
    if (c.tipo === 'hora') return ['n', l + '<div class="fo-n ho"><input type="time" id="' + id + '" value="' + hhmm(v) + '" max="' + hhmm(S.now) + '" onchange="PN.foH(' + q + ',this)"></div>' + av];
    if (c.tipo === 'paso') return ['n', l + '<div class="fo-p"><button type="button" aria-label="Quitar uno" onclick="PN.suma(' + q + ',-1)">−</button><input id="' + id + '" inputmode="decimal" autocomplete="off" value="' + esc(v == null ? '' : v) + '" oninput="PN.esc(' + q + ',this.value)"><button type="button" aria-label="Agregar uno" onclick="PN.suma(' + q + ',1)">+</button></div>' + (u ? '<small class="fo-u">' + esc(u) + '</small>' : '') + av];
    if (c.tipo === 'txt') return ['t', l + '<input class="fo-t" id="' + id + '" autocomplete="off" value="' + esc(v || '') + '" placeholder="' + esc(c.ej || '') + '" oninput="PN.esc(' + q + ',this.value)">'];
    if (c.tipo === 'foto') return ['n', '<span class="fo-l">' + esc(c.c) + (c.opc ? ' <i>opcional</i>' : '') + '</span><div class="fo-f">' + (v ? '<img src="' + v + '" alt="' + esc(c.c) + '">' : '') + '<label>' + ic('camara', 20) + (v ? 'Cambiar' : 'Tomar foto') + '<input type="file" id="' + id + '" accept="image/*" capture="environment" onchange="PN.foto(' + q + ',this)"></label></div>'];
    if (c.tipo === 'lotes') return ['t', '<span class="fo-l">' + esc(c.c) + '</span><div class="fo-lo" role="group" aria-label="' + esc(c.t) + '">' + c.de.map(function (x) { return '<button type="button" aria-pressed="' + ((v || []).indexOf(x.n) >= 0) + '" onclick="PN.lote_(' + q + ',' + x.n + ')"><i>' + ic('check', 17) + '</i><b>' + x.n + '</b><span>' + (c.bb ? PN.pl((x.bb || []).length, 'Big Bag', 'Big Bag') : PN.fe(x.f)) + '</span><em>' + kg(PN.kgDe(x)) + '</em></button>'; }).join('') + (c.no || []).map(function (x) { return '<p><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></p>'; }).join('') + '</div>' + (c.pie ? '<p class="fo-lp">' + c.pie(o) + '</p>' : '')];
    if (c.tipo === 'carros') return ['t', lista(cap, c, v, o)];
    /* opciones: una sola ya decidida se muestra; muchas van en una lista; las demás, en botones */
    var s = c.ops.filter(function (x) { return x[0] === v; })[0], e = v != null && c.err ? c.err(v, o) : '', pie = e ? '<p class="pl-av bad" role="alert">' + ic('alerta', 16) + esc(e) + '</p>' : s && s[2] ? '<p class="fo-d ' + (s[4] || '') + '">' + esc(s[2]) + '</p>' : '';
    if (c.ops.length === 1) return ['n fi', '<span class="fo-l">' + esc(c.c) + '</span><b>' + esc(c.ops[0][1]) + '</b>' + pie];
    if (c.ops.length > 6) return ['t', '<label for="' + id + '">' + t + '</label><select class="fo-t" id="' + id + '" onchange="PN.foS(' + q + ',this.value)"><option value="-1">Elegir</option>' + c.ops.map(function (x, i) { return '<option value="' + i + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' + pie];
    var la = Math.max.apply(null, c.ops.map(function (x) { return x[1].length; })), n = c.ops.length;
    return ['t', '<span class="fo-l">' + t + '</span><div class="fo-o' + (la > 21 ? ' u' : n === 3 && la < 14 ? ' tr' : '') + '" role="group" aria-label="' + esc(c.t) + '">' + c.ops.map(function (x, i) { return '<button type="button" class="' + (x[4] || '') + '" aria-pressed="' + (x[0] === v) + '" onclick="PN.elige(' + q + ',' + i + ')">' + esc(x[1]) + '</button>'; }).join('') + '</div>' + pie];
  }

  /* ── los carros, o los Big Bag, en una lista: el número, lo que marca la báscula y lo que queda ── */
  var ent = function (k, n) { var v = PN.cap.d(k); return (Array.isArray(v) ? v : []).filter(function (e) { return e.n === n; })[0]; };
  function filas(c, v) { if (!c.mas) return (c.de || S.carros).filter(function (x) { return x.st !== 'fuera'; }); var m = Math.max.apply(null, [0].concat((Array.isArray(v) ? v : []).map(function (e) { return e.n; }))), L = []; for (var i = 1; i <= Math.min(9, Math.max((c.fil || 3) + extra, m)); i++) L.push({ n: i, t: 0 }); return L; }
  var neto = function (e) { return e && +e.kg ? PN.netoE(e) : 0; }, mal = function (e) { return e && e.kg !== '' && String(e.kg).length > 1 && +e.kg <= PN.netoT(e); };
  PN.netoT = function (e) { return e.t != null ? e.t : PN.carro(e.n).tara; };
  function lista(cap, c, v, o) {
    var pr = v === 'prueba', q = "'" + c.k + "'", F = filas(c, v), fu = c.mas || c.de ? [] : S.carros.filter(function (x) { return x.st === 'fuera'; }), bo = c.bolsas && (conBolsas || (Array.isArray(v) && v.some(function (e) { return +e.bo; })));
    return '<div class="cl' + (pr ? ' ap' : '') + (bo ? ' bo' : '') + '"><div class="cl-h"><span>' + (c.mas ? 'N.º' : 'Carro') + '</span><span>Marca la báscula</span><span>' + (c.mas ? 'Peso' : 'Desecho') + '</span>' + (bo ? '<span>Bolsas</span>' : '') + '</div>' +
      F.map(function (x) { var e = ent(c.k, x.n), n = neto(e), i = function (f, d) { return '<input id="' + (f === 'kg' ? 'ck-' : 'cb-') + x.n + '" inputmode="' + (f === 'kg' ? 'decimal' : 'numeric') + '" autocomplete="off" placeholder="' + d + '" value="' + esc(e && e[f] || '') + '" aria-label="' + (f === 'kg' ? 'Lo que marca la báscula con el ' + (c.mas ? 'Big Bag ' : 'carro ') : 'Bolsas del carro ') + x.n + '" oninput="PN.clI(' + q + ',' + x.n + ',\'' + f + '\',this.value)">'; };
        return '<div class="cl-f' + (n ? ' si' : '') + (mal(e) ? ' mal' : '') + '" id="cl-' + x.n + '"><b>' + x.n + '</b><label>' + i('kg', '0') + '<em>kg</em></label><p><strong>' + (n ? num(n, n % 1 ? 1 : 0) + ' kg' : '—') + '</strong>' + (c.mas ? '' : '<small>' + (c.de ? 'entró ' + num(x.e) : (x.ap ? 'aprox. ' : 'vacío ') + num(tara(x), tara(x) % 1 ? 1 : 0)) + '</small>') + '</p>' + (bo ? i('bo', '—') : '') + '</div>'; }).join('') +
      '</div>' + (!c.mas && !c.de && F.some(function (x) { return x.ap; }) ? '<p class="cl-fu">Hay carros que nadie ha pesado vacíos: se descuenta un aproximado y se corrige solo cuando se pesen.</p>' : '') + (fu.length ? '<p class="cl-fu">' + (fu.length > 1 ? 'Los carros ' : 'El carro ') + fu.map(function (x) { return x.n; }).join(', ') + (fu.length > 1 ? ' están' : ' está') + ' fuera de uso.</p>' : '') +
      '<div class="fo-al">' + (c.mas ? (F.length < 9 ? '<button type="button" onclick="PN.clM()">Agregar otro Big Bag</button>' : '') : '') + (c.bolsas && !pr ? '<button type="button" id="cl-bo" aria-pressed="' + !!bo + '" onclick="PN.clB(' + q + ')">Contar las bolsas</button>' : '') + (c.prueba ? '<button type="button" aria-pressed="' + pr + '" onclick="PN.pon(' + q + ',\'' + (pr ? '' : 'prueba') + '\')">Es una prueba, sin carga</button>' : '') + '</div>';
  }
  var total = function (c, v) { if (v === 'prueba') return '<b>Prueba</b> sin carga'; var L = (Array.isArray(v) ? v : []).filter(function (e) { return +e.kg; }), n = PN.netoC(L), z = L.filter(function (e) { return +e.bo; }), b = z.reduce(function (a, e) { return a + +e.bo; }, 0); return '<b>' + num(n, n % 1 ? 1 : 0) + ' kg</b> en ' + pl(L.length, c.mas ? 'Big Bag' : 'carro', c.mas ? 'Big Bag' : 'carros') + (z.length ? ', ' + pl(b, 'bolsa', 'bolsas') + (z.length < L.length ? ' contadas en ' + pl(z.length, 'carro', 'carros') : '') : ''); };
  PN.clI = function (k, n, f, x) {
    x = x.replace(',', '.').replace(f === 'bo' ? /[^0-9]/g : /[^0-9.]/g, '').replace(/(\..*)\./, '$1').slice(0, f === 'bo' ? 3 : 5);
    var c = PN.cap.c(k), v = PN.cap.d(k), X = filas(c, v).filter(function (q) { return q.n === n; })[0], e = Object.assign({ n: n, t: tara(X), kg: '', bo: '' }, ent(k, n)); v = (Array.isArray(v) ? v : []).filter(function (q) { return q.n !== n; }); e[f] = x; if (e.kg || e.bo) v.push(e); v.sort(function (a, b) { return a.n - b.n; });
    var I = document.getElementById((f === 'kg' ? 'ck-' : 'cb-') + n), r = document.getElementById('cl-' + n), t = neto(e); if (I.value !== x) I.value = x; r.classList.toggle('si', !!t); r.classList.toggle('mal', !!mal(e)); r.querySelector('strong').textContent = t ? num(t, t % 1 ? 1 : 0) + ' kg' : '—'; PN.cap.pon(k, v);
  };
  PN.clB = function (k) { conBolsas = !conBolsas; if (!conBolsas) { var v = PN.cap.d(k); if (Array.isArray(v)) PN.cap.pon(k, v.map(function (e) { return Object.assign({}, e, { bo: '' }); }).filter(function (e) { return e.kg; })); } PN.cap.pinta(); if (conBolsas) { var i = document.querySelector('[id^=cb-]'); if (i && innerWidth >= 768) i.focus({ preventScroll: true }); } };
  PN.clM = function () { extra++; PN.cap.pinta(); var L = document.querySelectorAll('.cl-f input[id^=ck-]'), i = L[L.length - 1]; if (i) i.focus({ preventScroll: true }); };
  PN.foH = function (k, I) { var m = /^(\d\d):(\d\d)/.exec(I.value), c = M.cap(); if (!c) return; c.d[k] = m ? Math.min(S.now, m[1] * 60 + +m[2]) : S.now; I.value = hhmm(c.d[k]); M.sucia(); M.vivo(k); };
  PN.foS = function (k, i) { if (+i >= 0) PN.elige(k, +i); else PN.pon(k, ''); };

  /* ── la hoja ── */
  PN.formulario = function (cap) {
    var F = cap.F, x = '<header class="pl-ch"><div><b>' + esc(F.t) + '</b></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header>';
    if (F.no) return x + '<div class="pl-cu"><p class="pl-banda bad">' + ic('candado', 18) + esc(F.no) + '</p></div><footer class="pl-pf"><button type="button" class="pl-b" onclick="PN.cerrar()">Entendido</button></footer>';
    var L = M.campos(cap), ca = L.filter(function (c) { return c.tipo === 'carros'; })[0];
    return x + '<div class="pl-cu fo">' + (F.av ? '<p class="pl-banda warn">' + ic('alerta', 18) + '<span>' + esc(F.av) + '</span></p>' : '') + L.map(function (c, i) { var h = campo(cap, c), g = c.gr && c.gr !== (L[i - 1] || {}).gr ? '<h4 class="fo-gr">' + c.gr.trim() + '</h4>' : ''; return g + '<div class="fo-c ' + h[0] + (intento && M.err(c, cap.d) ? ' fal' : '') + '" id="fo-' + c.k + '" data-t="' + esc(c.t) + '" data-k="' + c.tipo + '">' + h[1] + '</div>'; }).join('') + '</div>' +
      '<footer class="pl-pf fo-pf">' + (ca ? '<div class="cl-to" id="cl-to" role="status"></div>' : '') + '<p id="pl-falta" role="status"></p><button type="button" class="pl-b pri" id="pl-sig" onclick="PN.foG()">' + ic('check', 20) + esc(typeof F.ok === 'function' ? F.ok(cap.d) : F.ok) + '</button></footer>';
  };
  /* lo que falta se dice abajo; al tocar Guardar se marca y la hoja va hasta ahí */
  PN.formularioB = function (cap) {
    var L = M.campos(cap), n = L.filter(function (c) { return M.err(c, cap.d); }), f = document.getElementById('pl-falta'), s = document.getElementById('pl-sig'), T = document.getElementById('cl-to'), ca = L.filter(function (c) { return c.tipo === 'carros'; })[0];
    if (f) { f.textContent = !n.length || (ca && n.length === 1 && n[0] === ca) ? '' : n.length > 3 ? 'Faltan ' + n.length + ' datos' : 'Falta: ' + n.map(function (c) { return c.c.toLowerCase(); }).join(', '); f.hidden = !f.textContent; }
    if (s) s.dataset.ok = n.length ? '' : '1'; if (T && ca) T.innerHTML = '<p>' + total(ca, cap.d[ca.k]) + '</p><div id="av-' + ca.k + '">' + M.aviso(ca, cap.d) + '</div>';
    if (intento) L.forEach(function (c) { var e = document.getElementById('fo-' + c.k); if (e) e.classList.toggle('fal', !!M.err(c, cap.d)); });
  };
  PN.foG = function () {
    var cap = M.cap(); if (!cap) return; var c = M.campos(cap).filter(function (x) { return M.err(x, cap.d); })[0]; if (!c) { intento = false; PN.guardar(); return; }
    intento = true; if (!document.getElementById('fo-' + c.k)) PN.cap.pinta(); PN.formularioB(cap); var e = document.getElementById('fo-' + c.k), z = e.closest('.pl-cu'); z.scrollTo({ top: Math.max(0, e.offsetTop - z.offsetTop - 14), behavior: 'smooth' }); var i = [].filter.call(e.querySelectorAll('input:not([type=file]),select'), function (x) { return !x.value || x.value === '-1'; })[0] || e.querySelector('input:not([type=file])'); if (i) i.focus({ preventScroll: true });
  };
  var ab0 = PN.abrir; PN.abrir = function (f, a) { intento = conBolsas = false; extra = 0; ab0(f, a); };
  /* Enter o «siguiente» pasa al próximo número; en el último, guarda si no falta nada */
  document.addEventListener('keydown', function (e) {
    var t = e.target; if (e.key !== 'Enter' || t.tagName !== 'INPUT' || !t.closest('.fo')) return; e.preventDefault(); e.stopPropagation(); var g = t.id.slice(0, 3), L = [].filter.call(t.closest('.fo').querySelectorAll('input:not([type=file])'), function (x) { return g === 'ck-' || g === 'cb-' ? x.id.slice(0, 3) === g : x.id.slice(0, 3) === 'pc-' && x.type !== 'time'; }), i = L[L.indexOf(t) + 1];
    if (i) { i.focus(); i.select(); } else { t.blur(); var s = document.getElementById('pl-sig'); if (s && s.dataset.ok && g !== 'ck-' && g !== 'cb-') s.click(); }
  }, true);
  document.addEventListener('focusin', function (e) { var t = e.target; if (t.tagName === 'INPUT' && t.closest('.fo') && t.type === 'text' && t.value && !/fo-t/.test(t.className)) setTimeout(function () { if (document.activeElement === t) t.select(); }, 0); });

  /* ── la ronda también cabe en una hoja: todos los equipos, con lo que hay que mirar ── */
  PN.ronda = function () {
    var R = S.ron, O = PN.ordenRonda, E = O.map(function (id) { return S.equipos.filter(function (x) { return x.id === id; })[0]; }), n = O.filter(function (x) { return R.res[x]; }).length; R.i = n; var y = (document.querySelector('.fo-r') || {}).scrollTop || 0;
    PN.panel('cap ron', '<header class="pl-ch"><div><b>Ronda de inicio de turno</b><small>Van ' + n + ' de ' + O.length + '</small></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu fo fo-r">' + E.map(function (e) { var r = R.res[e.id]; return '<div class="fo-e' + (r ? ' ' + r : '') + '"><div><b>' + esc(e.n) + '</b><small>' + esc(e.ro.join('. ')) + '</small></div><div class="fo-o" role="group" aria-label="' + esc(e.n) + '"><button type="button" class="ok" aria-pressed="' + (r === 'ok') + '" onclick="PN.rondaP(\'' + e.id + '\',\'ok\')">Bien</button><button type="button" class="bad" aria-pressed="' + (r === 'nov') + '" onclick="PN.rondaP(\'' + e.id + '\',\'nov\')">Novedad</button></div></div>'; }).join('') + '</div><footer class="pl-pf fo-pf"><p id="pl-falta">' + (n < O.length ? 'Faltan ' + (O.length - n) + ' por mirar' : '') + '</p><button type="button" class="pl-b pri" id="pl-sig" onclick="PN.rondaF()"' + (n < O.length ? ' disabled' : '') + '>' + ic('check', 20) + 'Terminar la ronda</button></footer>');
    var z = document.querySelector('.fo-r'); if (z) z.scrollTop = PN._ry || y;
  };
  PN.rondaP = function (id, r) { var R = S.ron; if (!R.foto) R.foto = JSON.stringify(S); PN._ry = (document.querySelector('.fo-r') || {}).scrollTop || 0; if (r === 'nov') { if (R.res[id] === 'nov') return; PN._ron = id; PN.abrir('falla', id); return; } R.res[id] = r; PN.ronda(); };
})();
