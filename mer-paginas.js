/* Páginas de Mercadeo con la cara de Clientes y Prospectos (3.241): piezas que comparten. Los estilos están en mer-paginas.css. */
(function () {
  'use strict';
  var AB = {};   /* qué «?» dejó abierto la persona: la pantalla se vuelve a pintar y sigue igual */
  window.MP = {
    /* el botón «?» y la nota que abre: van por separado porque la nota sale debajo del encabezado */
    duda: function (id) { return '<button type="button" class="mp-q" data-duda="' + id + '" aria-expanded="' + !!AB[id] + '" title="Cómo funciona" aria-label="Cómo funciona">?</button>'; },
    abre: function (id) { return '<div class="mp-nota" data-nota="' + id + '"' + (AB[id] ? '' : ' hidden') + '>'; },
    nota: function (id, html) { return MP.abre(id) + html + '</div>'; },
    /* la carpeta y la hoja, con el color que dice cómo está: ok, ojo, mal, gris o info */
    carpeta: function (t) { return '<span class="mp-cf k-' + t + '" aria-hidden="true"></span>'; },
    hoja: function (t, ic) { return '<span class="mp-hj k-' + t + '" aria-hidden="true">' + ic + '</span>'; }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-duda]'); if (!b) return;
    var id = b.getAttribute('data-duda'), n = document.querySelector('[data-nota="' + id + '"]');
    AB[id] = !AB[id]; b.setAttribute('aria-expanded', AB[id]); if (n) n.hidden = !AB[id];
  });
})();
