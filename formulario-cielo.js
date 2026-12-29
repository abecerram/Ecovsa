/* 3.195 · «Primer contacto» con la imagen del portal de clientes. SOLO DISEÑO: aquí no hay textos, campos, reglas ni llamadas al servidor.
   Las preguntas siguen en FormularioCliente.html; esto pone el cielo, el emblema y el paso de una pregunta a otra. Los estilos: formulario-cielo.css */
(function () {
  'use strict';
  var H = document.documentElement; H.classList.add('fc');
  var EMB = '<span class="fc-emb" aria-hidden="true"><span><img src="entrada-globo.png" alt=""><img src="entrada-bio.png" alt=""><img src="entrada-flecha-a.png" alt=""><img src="entrada-flecha-b.png" alt=""></span></span>';
  var c = document.createElement('div'); c.className = 'fc-cielo'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<i class="ra"></i><i class="a1"></i><i class="a2"></i><i class="a3"></i>'; document.body.insertBefore(c, document.body.firstChild);
  var sp = document.querySelector('#cargando .spin'); if (sp) sp.innerHTML = EMB;

  /* la marca: el mismo encabezado de siempre, con el emblema grande y las letras en azul */
  var visto = false, marca0 = marca;
  marca = function () { var h = '<div class="fc-mar' + (visto ? '' : ' fc-arma') + '">' + marca0().replace('aria-label="ECOVSA"></span>', 'aria-label="ECOVSA">' + EMB + '</span>').replace('src="ecovsa-letras.png"', 'src="ecovsa-letras-azul.png"') + '</div>'; visto = true; return h; };

  /* de una pregunta a la otra: entra por el lado hacia donde se va. Si se repinta la misma, no se mueve nada */
  var clave = '', num = 0, pintar1 = pintar;
  pintar = function () {
    pintar1.apply(null, arguments);
    var k = PASOS[i] + (SUB ? '/' + SUB.k + SUB.v + (SUB.m || '') : ''), n = i + (SUB ? .5 : 0), b = document.querySelector('#app .bw'); if (!b) return;
    if (k !== clave) b.classList.add(n < num ? 'fc-atras' : 'fc-entra');
    clave = k; num = n;
  };
})();
