/* ═══ Planta · ilustraciones ═══ prefijo il-. El autoclave y la trituradora por dentro, movidos por lo que está registrado.
   La fase se estima con el tiempo que lleva el ciclo: el equipo no manda sus datos al sistema. */
(function () {
  var S = PN.S, num = PN.num, R = function (n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; };
  /* vacío, calentar, esterilizar, sacar el vapor: repartido como la receta, 56 de unos 114 minutos */
  var FA = PN.FASES = [[0, 'Sacando el aire', 'vac'], [.12, 'Calentando', 'cal'], [.36, 'Esterilizando', 'est'], [.85, 'Sacando el vapor', 'sec']];
  PN.fase = function (p) { var k = 0; FA.forEach(function (f, i) { if (p >= f[0]) k = i; }); return k; };
  /* imágenes hechas del modelo de cada equipo. El autoclave va en su cavidad. Vacío cuando no trabaja, con sus carros cuando trabaja y cerrado si está fuera de servicio, siempre desde el mismo ángulo */
  var CA = [[1.151,-0.396,-0.001,2.05,802.339,442.214],[1.009,-0.347,-0.015,1.923,867.351,419.858],[0.891,-0.306,-0.026,1.811,924.519,400.199],[0.793,-0.273,-0.035,1.712,975.18,382.777],[0.71,-0.244,-0.042,1.623,1020.386,367.232],[0.639,-0.22,-0.047,1.542,1060.973,353.274],[0.579,-0.199,-0.051,1.47,1097.615,340.674]], RE = [[1.023,-0.077,-0.003,1.903,814.765,168.953],[0.957,-0.072,-0.01,1.841,847.592,166.493]], TB = [1.993,-0.199,-0.003,2.106,421.005,669.105], m6 = function (m) { return 'matrix(' + m.join(' ') + ')'; };
  var vial = PN.vialG = function (x, y, c) { return '<g class="il-v ' + (c || 'm') + '" transform="translate(' + x + ' ' + y + ')"><rect x="0" y="0" width="9" height="6" rx="1.500" class="ta"/><rect x="1" y="6" width="7" height="17" rx="3" class="tu"/><rect x="1.800" y="12" width="5.400" height="10" rx="2.500" class="li"/></g>'; };
  /* est: libre, lista, marcha, listo, frio */
  PN.ilAuto = function (o) {
    var m = o.est === 'marcha' || o.est === 'listo', k = o.fase || 0, f = o.est === 'marcha' ? FA[k][2] : o.est, gi = o.est === 'marcha' ? [[-70, -95], [-15, 10], [62, 72], [5, 40]][k] : [-118, o.est === 'listo' ? -20 : -110];
    return '<div class="il il-a f-' + f + '" role="img" aria-label="' + (o.est === 'marcha' ? 'El autoclave en marcha, ' + FA[k][1].toLowerCase() : o.est === 'listo' ? 'El autoclave ya cumplió' : o.mal ? 'El autoclave cerrado, fuera de servicio' : 'El autoclave vacío') + '"><img src="fotos-planta/e-aut' + (m ? '-ab' : o.mal ? '' : '-vac') + '.webp" alt="" width="1600" height="750">' +
      (m ? '<div class="il-in"><i class="ca"></i><i class="v1"></i><i class="v2"></i></div>' : '') +
      '<svg viewBox="0 0 1600 750">' + RE.map(function (r, i) { return '<g transform="' + m6(r) + '"><path class="ag" d="M0 2V-8.500" style="transform:rotate(' + gi[i] + 'deg)"/><circle r="1.300"/></g>'; }).join('') +
      (m ? (o.car || []).slice(0, 7).map(function (n, i) { return '<g transform="' + m6(CA[i]) + '"><text y="3.400">' + n + '</text>' + (o.via && i % 3 === 0 ? '<g transform="translate(-9 -62) scale(2)">' + vial(0, 0, o.via[i / 3]) + '</g><text class="lu" y="-68">' + ['Puerta', 'Centro', 'Fondo'][i / 3] + '</text>' : '') + '</g>'; }).join('') : '') + '</svg></div>';
  };
  /* la trituradora: cerrada, o abierta y triturando. El número es el del ciclo que cae en el Big Bag */
  PN.ilTri = function (o) {
    return '<div class="il il-r' + (o.on ? ' on' : '') + (o.mal ? ' mal' : '') + '" role="img" aria-label="' + (o.on ? 'La trituradora en marcha llena un Big Bag' : o.mal ? 'La trituradora está fuera de servicio' : 'La trituradora apagada') + '">' + (o.on ? '<picture><source srcset="fotos-planta/e-tri-ab.webp" media="(prefers-reduced-motion:reduce)"><img src="fotos-planta/e-tri-mov.webp" alt="" width="600" height="600"></picture>' : '<img src="fotos-planta/e-tri.webp" alt="" width="600" height="600">') + (o.ciclo ? '<svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><g transform="' + m6(TB) + '"><text class="ci" y="-3">CICLO</text><text y="8.500">' + o.ciclo + '</text></g></svg>' : '') + '</div>';
  };
})();
