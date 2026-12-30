/* ═══ Planta · registrar la trituración ═══ prefijo tz-. Un solo recorrido: ciclo, triturar, contador, pesar cada Big Bag y decir a dónde va.
   Al guardar la trituración se abre solo el pesaje, y al guardar los pesos salen las etiquetas. */
(function () {
  var S = PN.S, F = PN.F, ic = MK.ic, esc = MK.esc, num = PN.num, kg = PN.kg, h12 = PN.h12, dur = PN.dur, b = PN.Z.b, pl = PN.pl;
  var su = function (L, g) { return L.reduce(function (a, x) { return a + (g(x) || 0); }, 0); }, nom = function (L) { return (L.length > 1 ? 'Ciclos ' : 'Ciclo ') + L.join(' y '); }, abierto = function () { return document.getElementById('pl-panel'); };
  var enseguida = function (fn) { setTimeout(function () { if (!abierto()) fn(); }, 900); };

  F.regTri = function () {
    var P = PN.D().porTri, TR = P.length && !PN.fuera('tri') ? F.triturar().campos.slice(1) : [];
    return { t: 'Registrar la trituración', n: 'Registrar la trituración', i: 'ajustes', ok: function (o) { return o.cu === 'fue' ? 'Guardar y pesar' : 'Iniciar trituración'; }, no: PN.fuera('tri') ? 'La trituradora está fuera de servicio.' : P.length ? '' : 'Ningún ciclo espera trituración.', av: 'Si se traba, apágala y bloquéala antes de meter las manos.', campos: [
      { k: 'ci', c: 'Ciclo', t: '¿Qué ciclo se tritura?', tipo: 'lotes', de: P, def: function () { return P.length ? [P[0].n] : []; } },
      { k: 'cu', c: 'Cuándo', t: '¿Cuándo se tritura?', tipo: 'op', ops: [['ya', 'Empieza ahora', 'Corre el tiempo desde que la inicias', 'encender'], ['fue', 'Ya se trituró', '', 'reloj']] }].concat(TR.map(function (c) { return Object.assign({}, c, { si: function (o) { return o.cu === 'fue'; } }); })),
      guarda: function (o) {
        if (o.cu === 'fue') return F.triturar().guarda(o); S.triC = o.ci.slice();
        if (!PN.on('ele')) PN.prende('ele'); PN.prende('tri'); PN.hecho(nom(o.ci) + ' en la trituradora', 'ajustes'); return 'Triturando. ' + nom(o.ci) + ', desde las ' + h12(S.now); } };
  };
  /* un solo botón, siempre a la vista: hace lo que toca */
  PN.regTri = function () {
    var d = PN.D(), w = d.porSalir[0], p = d.proc;
    if (PN.on('tri')) return PN.abrir('triturar'); if (d.porTri.length) return PN.abrir('regTri'); if (d.porPesar.length) return PN.abrir('pesar');
    PN.panel('tz-no', '<header class="pl-ch"><div><b>Registrar la trituración</b><small>Ningún ciclo espera</small></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu"><p>' + (w ? 'El ciclo ' + w.n + ' se está enfriando. Pésalo al salir y aparece aquí para triturar.' : p ? 'El ciclo ' + p.n + ' sigue en el autoclave. Cuando salga, se enfríe y se pese, aparece aquí para triturar.' : 'Los ciclos aparecen aquí después de salir del autoclave y pesarse.') + '</p></div><footer class="pl-pf"><button type="button" class="pv-b" onclick="PN.cerrar()">Cerrar</button><button type="button" class="pv-b pri" onclick="PN.cerrar();' + (w ? 'PN.abrir(\'sale\',' + w.n + ')' : 'PN.ir(\'tra\')') + '">' + (w ? 'Pesar al salir' : 'Ir a Tratamiento') + '</button></footer>');
  };

  /* después de triturar se pesa: se abre solo */
  var tr0 = F.triturar; F.triturar = function (n) { var G = tr0(n), g = G.guarda; G.guarda = function (o) { var m = g(o); if (o.r === 'si') enseguida(function () { var c = PN.D().porPesar.filter(function (x) { return o.ci.indexOf(x.n) >= 0; })[0]; if (c) PN.abrir('pesar', c.n); }); return m; }; return G; };
  /* ── cada Big Bag se pesa apenas sale, aunque la trituradora siga. Lo que va queda en c.bp; al decir «ya es todo» se cierra el peso del ciclo ── */
  var igual = function (a, b) { return a.length === b.length && a.every(function (x) { return b.some(function (y) { return y.n === x.n && y.kg === x.kg; }); }); }, enMarcha = PN.trD = function (n) { return PN.on('tri') && (S.triC || PN.D().porTri.map(function (c) { return c.n; })).indexOf(n) >= 0; };
  F.pesar = function (n) {
    var c = PN.ciclo(n) || PN.D().porPesar[0], en = c && enMarcha(c.n), ya = c && c.bp || [], es = c ? PN.kgDe(c) : 0, ne = function (o) { return PN.netoC(o.bb); }, G = function (v) { return PN.carrosG(v).map(function (e) { return { n: e.n, kg: e.kg }; }); }, li = c && c.st === 'listo' && !c.va, ab = function (o) { return en || o.ya !== 'si'; };
    if (!c) return { t: 'Pesar los Big Bag', n: 'Pesar los Big Bag', i: 'balanza', ok: 'Guardar', no: 'No hay nada por pesar.', campos: [], guarda: function () {} };
    return { t: 'Big Bag del ciclo ' + c.n, n: 'Pesar los Big Bag', i: 'balanza', ok: 'Guardar y etiquetar', no: PN.fuera('bas') ? 'La báscula está fuera de servicio.' : '', campos: [
      { k: 'bb', c: 'Big Bag', t: '¿Cuánto pesó cada Big Bag?', tipo: 'carros', mas: 1, fil: ya.length + 1, def: function () { return ya.map(function (e) { return { n: e.n, t: 0, kg: String(e.kg), bo: '' }; }); }, pre2: function () { return c.n; }, neto: function (v, o) { return ne(o); },
        ej: function () { var k = Math.round(es * .988), a = Math.round(k / 3), T = [a + 4, a - 2, k - 2 * a - 2]; return en ? ya.map(function (e) { return e.kg; }).concat(T[ya.length] || a) : ya.map(function (e) { return e.kg; }).concat(T.slice(ya.length)); },
        err: function (v, o) { return PN.carrosE(v) || (ab(o) && igual(G(v), ya) ? 'Falta' : ''); }, fa: function (o) { return Array.isArray(o.bb) && o.bb.length && o.bb.every(function (e) { return +e.kg; }) ? 'Anota el que acaba de salir.' : PN.carrosF(o.bb, 0, 'Big Bag'); }, ay: 'Del autoclave salió con ' + kg(es) + '.',
        av: function (x, o) { var v = ne(o), m = (es - v) / es * 100; return m < -1 ? ['warn', 'Suman ' + kg(v - es) + ' más de lo que salió del autoclave.'] : ab(o) && m > 3 ? ['nd', 'Quedan cerca de ' + kg(es - v) + '.'] : m > 8 ? ['warn', 'Faltan ' + kg(es - v) + ' de los ' + kg(es) + ' del autoclave.'] : ['ok', 'Coincide con el autoclave, ' + kg(es) + '.']; } },
      { k: 'ya', c: 'Si ya es todo', t: '¿Ya salió todo lo de este ciclo?', tipo: 'op', si: function () { return !en; }, ops: [['si', 'Sí, ya es todo', 'Se cierra el peso del ciclo', 'check'], ['no', 'No, falta más', 'Queda abierto para pesar los que siguen', 'reloj']] },
      { k: 'va', c: 'A dónde va', t: '¿A dónde van los Big Bag?', tipo: 'op', si: function () { return li; }, ops: [['pista', 'Pista de salida', 'Ya puede ir al relleno', 'camion', 'ok'], ['cua', 'Cuarentena', 'Queda detenido hasta revisarlo', 'candado', 'warn']] },
      { k: 'vq', c: 'A dónde va', t: '¿A dónde van los Big Bag?', tipo: 'op', pre: true, def: function () { return 'x'; }, si: function () { return !li; }, ops: [['x', PN.lugar(c)[0], PN.lugar(c)[2], 'candado']] }, PN.horaC('¿A qué hora se pesó?')],
      guarda: function (o) {
        var L = G(o.bb).map(function (e) { var a = ya.filter(function (x) { return x.n === e.n && x.kg === e.kg; })[0]; return a || { n: e.n, kg: e.kg, h: o.h }; }), nu = L.filter(function (e) { return ya.indexOf(e) < 0; }), v = ne(o), fin = !ab(o);
        if (li) { c.va = o.va; if (o.va === 'cua') { c.st = 'revision'; c.rev = 'Supervisor Demo'; c.det = 1; } } c.fp = PLD.HOY; if (fin) { c.bb = L; c.kgS = v; delete c.bp; } else c.bp = L;
        nu.forEach(function (e) { PN.hecho('Big Bag ' + c.n + '-' + e.n + ': ' + kg(e.kg), 'balanza', o.h); }); PN._et = { n: c.n, b: fin && !ya.length ? null : nu.map(function (e) { return e.n; }) }; if (fin && !nu.length) PN._et = null;
        return fin ? 'Ciclo ' + c.n + ': ' + L.length + ' Big Bag, ' + kg(v) + '. A ' + (PN.lugar(c)[1] === 'ok' ? 'la pista de salida' : 'cuarentena') : (nu.length === 1 ? 'Big Bag ' + c.n + '-' + nu[0].n + ': ' + kg(nu[0].kg) : nu.length + ' Big Bag') + '. Van ' + kg(v) + ' de ' + kg(es); } };
  };
  /* con varios ciclos, primero de cuál es */
  var ab1 = PN.abrir; PN.abrir = function (f, a) {
    var W = PN.D().porPesar; if (f !== 'pesar' || a || W.length < 2 || PN.op !== 'D') return ab1(f, f === 'pesar' && !a && W[0] ? W[0].n : a);
    PN.panel('menu', '<header class="pl-ch"><div><b>¿De qué ciclo es el Big Bag?</b></div><button type="button" class="pl-ib" onclick="PN.cerrar()" aria-label="Cerrar">' + ic('x', 22) + '</button></header><div class="pl-cu"><div class="pl-ml">' + W.map(function (c) { return '<button type="button" onclick="PN.abrir(\'pesar\',' + c.n + ')">' + ic('balanza', 22) + '<span><b>Ciclo ' + c.n + '</b><small>' + (c.bp ? 'Van ' + kg(su(c.bp, function (e) { return e.kg; })) + ' de ' : '') + kg(PN.kgDe(c)) + '</small></span>' + ic('flecha', 18) + '</button>'; }).join('') + '</div></div>');
  };

  /* lo que detuvo el supervisor lo libera él mismo */
  var re0 = F.revisar; F.revisar = function (n) { var G = re0(n), c = PN.ciclo(n), g = G.guarda; if (!c.det) return G; G.campos[0] = Object.assign({}, G.campos[0], { t: '¿Ya se puede liberar el ciclo ' + n + '?', ops: [['ok', 'Sí', 'Pasa a la pista de salida', 'check', 'ok'], ['no', 'Todavía no', 'Sigue en cuarentena', 'candado', 'warn']] }); G.guarda = function (o) { if (o.r !== 'ok') return 'El ciclo ' + n + ' sigue en cuarentena'; delete c.det; return g(o); }; return G; };

  PN.bagDe = function () { var z = document.querySelector('.dq.tz-b'); if (z) { z.scrollIntoView({ behavior: 'smooth', block: 'center' }); z.classList.remove('mi'); z.offsetWidth; z.classList.add('mi'); } };
  /* al lado: los Big Bag que van saliendo, cada uno con su etiqueta */
  PN.porPesarH = function (d) {
    var C = PN.on('tri') && !PN.fuera('tri') ? (S.triC || d.porTri.map(function (c) { return c.n; })).map(PN.ciclo) : [], W = C.concat(d.porPesar);
    return '<section class="dq tz-b"><h3>Big Bag <em>' + (C.length ? 'Se pesan apenas salen' : W.length ? 'Por pesar' : '') + '</em></h3>' + (W.map(function (c) { var P = c.bp || [], v = su(P, function (e) { return e.kg; }), k = PN.kgDe(c); return '<div class="tz-c"><header><button type="button" onclick="PN.lote(' + c.n + ')">Ciclo ' + c.n + '</button><span><b>' + num(v, v % 1 ? 1 : 0) + '</b> de ' + kg(k) + '</span></header><u><i style="width:' + Math.min(100, v / k * 100) + '%"></i></u>' + (P.length ? '<ul>' + P.map(function (e) { return '<li><button type="button" onclick="PN.etiquetas(' + c.n + ',[' + e.n + '])" aria-label="Ver la etiqueta del Big Bag ' + c.n + '-' + e.n + '"><b>' + c.n + '-' + e.n + '</b><span>' + kg(e.kg) + '</span>' + ic('imprimir', 17) + '</button></li>'; }).join('') + '</ul>' : '') + b(ic('balanza', 18) + 'Pesar un Big Bag', "PN.abrir('pesar'," + c.n + ')', C.length === 1 && c === C[0] ? 0 : 1) + '</div>'; }).join('') || '<p class="pl-va">' + ic('check', 20) + 'Todo pesado y etiquetado.</p>') + '</section>';
  };
  /* ── la tarjeta ── */
  PN.triH = function (d, on, fa) {
    var P = d.porTri, W = d.porPesar, C = S.triC || (on ? P.map(function (c) { return c.n; }) : []), et = S.ciclos.filter(function (c) { return c.bb && c.fp === PLD.HOY; }).pop(), k = fa ? -1 : on ? 1 : P.length ? 0 : W.length ? 3 : -1;
    var pa = [['Elegir el ciclo', on ? nom(C) : P.length ? pl(P.length, 'ciclo espera', 'ciclos esperan') + ': ' + P.map(function (c) { return c.n; }).join(', ') : W.length ? nom(W.map(function (c) { return c.n; })) : 'Ninguno espera'], ['Triturar', on ? 'Empezó a las ' + h12(S.on.tri) + ' Puedes ir pesando' : k === 3 ? 'Ya se trituró' : 'La hora en que empieza y termina'], ['Contador y resultado', k === 3 ? 'Anotado' : 'Lo que marca y si quedó irreconocible'], ['Pesar cada Big Bag', on && C[0] && PN.ciclo(C[0]).bp ? C.map(function (n) { var p = PN.ciclo(n).bp || []; return pl(p.length, 'Big Bag', 'Big Bag') + ' del ' + n + ', ' + kg(su(p, function (e) { return e.kg; })); }).join('. ') : on ? 'Pésalo apenas se llene' : W.length ? 'Falta pesar: ' + W.map(function (c) { return c.n; }).join(', ') : 'Se suma y se compara con el autoclave'], ['Etiqueta y destino', et ? 'Hoy, ciclo ' + et.n + ': ' + PN.lugar(et)[0].toLowerCase() : 'Cuarentena o pista de salida']];
    return '<section class="dh tz' + (on ? ' on' : fa ? ' mal' : '') + '"><button type="button" class="il-m" onclick="PN.eqD(\'tri\')" aria-label="Hoja de vida de la trituradora">' + PN.ilTri({ on: on, mal: !!fa, ciclo: on ? C[0] : W[0] ? W[0].n : '' }) + '</button><div>' +
      (fa ? '<span class="us-of mal">Fuera de servicio</span><strong>' + esc(fa.que) + '</strong>' + (P.length ? '<p>' + pl(P.length, 'ciclo espera', 'ciclos esperan') + ' hasta que se repare.</p>' : '') : on ? '<span class="us-on"><i></i>En marcha</span><strong data-us="tri">' + dur(S.now - S.on.tri) + '</strong>' : '<span class="us-of">Apagada</span><strong>' + (P.length ? kg(su(P, PN.kgDe)) + ' por triturar' : W.length ? kg(su(W, PN.kgDe)) + ' por pesar' : 'Nada por triturar') + '</strong>') +
      '<ol class="tz-p">' + pa.map(function (x, i) { return '<li class="' + (i === k ? 'aq' : k > 0 && i < k ? 'ya' : '') + '"><i>' + (k > 0 && i < k ? ic('check', 15) : i + 1) + '</i><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol>' +
      '<div class="dh-b' + (on ? ' dos' : '') + '">' + (on && !fa ? b(ic('balanza', 18) + 'Pesar un Big Bag', C.length > 1 ? "PN.bagDe()" : "PN.abrir('pesar'," + C[0] + ')', 1) : '') + (fa ? b('Cerrar la falla', "PN.abrir('reparar','" + fa.id + "')", 1) : b(ic(on ? 'check' : k === 3 ? 'balanza' : 'ajustes', 18) + (on ? 'Terminé de triturar' : k === 3 ? 'Pesar los Big Bag' : 'Registrar trituración'), 'PN.regTri()', on ? 0 : 1)) + '</div></div></section>';
  };
})();
