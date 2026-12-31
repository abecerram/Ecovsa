/* ═══════════════════════════════════════════════════════════════════
   ECOVSA · ESPERAS (esperas.js · 3.226)
   Un solo juego de piezas para todo lo que espera, sube, baja, guarda o
   falla, igual en todos los módulos. Lo carga puente.js, que está en
   todas las páginas. Se apaga con cargas.json (ver CARGAS NUEVAS al
   comienzo de puente.js).

   Cómo trabaja: no cambia lo que hacen las pantallas ni sus textos. Mira
   lo que se acaba de pintar y, si dice «Cargando…», «Subiendo…» o «No se
   pudo… Reintentar», le pone una clase. El dibujo sale del CSS. Cuando la
   pantalla escribe el dato en su lugar, la clase se quita sola.

     .esp-li   una lista o sección entera que está por llegar
     .esp-z    una espera centrada (documentos, ventanas, recuadros)
     .esp-in   un texto corto dentro de otra cosa (avisos, notas)
     .esp-bt   un botón que está trabajando
     .esp-fa   algo que no se pudo cargar, con su «Reintentar»
     #esp-t    la tarjeta de abajo: subir archivos, armar PDF y procesos
               de varios pasos («8 de 12») que antes solo eran un texto

   En la tablet del conductor va la versión liviana: solo el aro, sin
   imagen, sin tarjeta y sin bloques.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.ECOESPERAS) return;
  var yo = document.currentScript, BASE = yo && yo.src ? yo.src.replace(/[^\/]*$/, '') : '';
  var D = document, LIV = false;
  try { if (window.EcovsaApp && typeof EcovsaApp.miTablet === 'function') { var m_ = JSON.parse(EcovsaApp.miTablet()); LIV = !!(m_ && m_.quiosco); } } catch (e) {}

  /* ── estilos ── */
  var aro = 'border:3px solid #dde5ef;border-top-color:#1E9032;border-right-color:#1E9032;border-radius:50%;animation:espG 1.1s linear infinite',
    emb = LIV ? 'none' : 'url(' + BASE + 'espera-emblema.png)';
  /* PROPUESTA · las flechas y el globo del logo, sueltos, para que en toda espera gire el logo y no un aro cualquiera */
  var FLE = LIV ? 'none' : 'url(data:image/webp;base64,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)', GLO = LIV ? 'none' : 'url(data:image/webp;base64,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)',
    media = 'espM 1.6s cubic-bezier(.6,0,.2,1) infinite', fran = 'linear-gradient(90deg,#0c5395 0 50%,#00782e 50% 78%,#86b62c 78%)';
  var CSS =
    '@keyframes espG{to{transform:rotate(1turn)}}@keyframes espR{50%{opacity:.5}}@keyframes espS{from{opacity:0;transform:translateY(10px)}}' +
    /* esperas centradas y de lista: el aro (::before) gira alrededor del emblema (::after). NO se toca «display»: si la pantalla esconde
       la espera (style, clase o hidden), se esconde de verdad; por eso las piezas van con posición y espacio, no con una rejilla */
    '.esp-rel{position:relative!important}' +
    ':is(.esp-z,.esp-li)::before,:is(.esp-z,.esp-li)::after{all:unset;content:""!important;display:block!important;position:absolute!important;box-sizing:border-box!important;margin:0!important;padding:0!important;opacity:1!important;border-radius:50%!important;pointer-events:none!important}' +
    ':is(.esp-z,.esp-li)::after{background:#fff ' + emb + ' center/66% auto no-repeat!important}' +
    ':is(.esp-z,.esp-li)::before{z-index:1!important;' + aro.replace(/;/g, '!important;') + '!important}' +
    ':is(.esp-z,.esp-li)>:is(:empty:not(.esp-fil,.esp-sil),.eco-lg,.doc-esp,svg,img){display:none!important}' +
    (LIV ? '' : '@keyframes espM{82%,to{transform:rotate(180deg)}}.esp-z::before{border:0!important;background:' + FLE + ' center/84% no-repeat!important;animation:' + media + '!important}.esp-z::after{background:#fff ' + GLO + ' center/84% no-repeat!important;box-shadow:0 6px 22px rgba(15,42,87,.12)!important}' +
      '#esp-t .e{background:#fff ' + GLO + ' center/100% no-repeat!important}#esp-t .e::after{border:0!important;background:' + FLE + ' center/100% no-repeat;animation:' + media + '!important}') +
    '.esp-z{padding-top:88px!important;text-align:center!important;color:#50607a!important;font-size:14px;font-weight:600!important}' +
    '.esp-z::before,.esp-z::after{width:64px!important;height:64px!important;left:calc(50% - 32px)!important;top:14px!important}' +
    '.esp-z:is(.esp-gr,.esp-fx){font-size:16px!important;color:#0f2a57!important}.esp-z:is(.esp-gr,.esp-fx)::before,.esp-z:is(.esp-gr,.esp-fx)::after{width:112px!important;height:112px!important;left:calc(50% - 56px)!important}' +
    '.esp-z.esp-gr{padding-top:calc(24vh + 132px)!important;padding-bottom:24vh!important}.esp-z.esp-gr::before,.esp-z.esp-gr::after{top:24vh!important}' +
    /* las que ya tapan toda la pantalla: su texto sigue donde estaba y el emblema va encima */
    '.esp-z.esp-fx{padding-top:128px!important}.esp-z.esp-fx::before,.esp-z.esp-fx::after{top:calc(50% - 88px)!important}' +
    '.esp-li{box-sizing:border-box!important;min-height:0!important;padding:15px 16px 165px 54px!important;border:1px solid #e1e7ef!important;border-radius:16px!important;background:#fff!important;' +
      'text-align:left!important;justify-content:flex-start!important;align-items:flex-start!important;color:#0f2a57!important;font-size:14px!important;font-weight:600!important;line-height:20px!important;overflow:hidden!important}' +
    '@keyframes espV{from{opacity:0}}.esp-li,.mk-esp-msg:is(.esp-li,.esp-z){opacity:1!important;animation:espV .2s .15s backwards!important}.cargando.mk-esp:has(.esp-li){padding:0!important}' +   /* si el dato llega enseguida, ni se ve: no parpadea */
    '.esp-li::before,.esp-li::after{width:28px!important;height:28px!important;left:16px!important;top:11px!important}.esp-li::before{border-width:2.5px!important}' +
    '.esp-fil{position:absolute!important;left:0!important;right:0!important;bottom:0!important;display:block!important;height:150px!important;margin:0!important;animation:espR 1.5s ease-in-out infinite}' +
    '.esp-fil u{all:unset;display:flex!important;align-items:center!important;justify-content:space-between!important;box-sizing:border-box!important;height:50px!important;padding:0 16px!important;border-top:1px solid #eef1f5!important}' +
    '.esp-fil b{all:unset;display:block!important;height:11px!important;width:64px!important;border-radius:6px!important;background:#dfe7f0!important}.esp-fil b:first-child{width:52%!important}.esp-fil u:nth-child(2) b:first-child{width:40%!important}.esp-fil u:nth-child(3) b:first-child{width:46%!important}' +
    /* PROPUESTA · la silueta: la lista que viene, dibujada con las medidas de la última vez que se vio en este equipo (ver «la silueta») */
    '.esp-li.esp-si{padding:0!important;border:0!important;border-radius:0!important;background:none!important;color:transparent!important;overflow:visible!important;min-height:var(--esp-h)!important;display:block!important;max-width:none!important}' +
    '.esp-li.esp-si:is(*,.mk-esp-msg){animation:espV .18s .12s backwards!important}.esp-li.esp-si.esp-ya{animation:none!important}.esp-li.esp-si::before,.esp-li.esp-si::after{content:none!important}.esp-si>:not(.esp-sil){color:transparent!important}' +
    '.esp-sil{position:absolute!important;inset:0 0 auto!important;display:block!important;height:var(--esp-h)!important;margin:0!important;padding:0!important;overflow:hidden!important;pointer-events:none!important;opacity:1!important}' +
    '.esp-sil u{all:unset;position:absolute!important;box-sizing:border-box!important;display:block!important;border-radius:5px;background:#d3e0f0}.esp-sil u.c{background:#fff;border:1px solid #e3e9f1;border-radius:14px}.esp-sil u.o{background:linear-gradient(110deg,#b4c9e6,#bfd9d6);border-radius:14px}.esp-sil u.o~u.x{background:#dde6f2}.esp-sil u.b{background:#e1eedc}.esp-sil u.l{background:#edf1f6;border-radius:0}.esp-sil u.h{background:#a9c0de}' +
    '.esp-sil::after{content:"";position:absolute;top:0;bottom:0;left:-45%;width:45%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7) 42%,rgba(222,240,206,.5) 58%,transparent);animation:espB 1.5s cubic-bezier(.4,0,.5,1) infinite}@keyframes espB{to{transform:translateX(330%)}}' +
    '.esp-sil s{all:unset;position:absolute!important;z-index:2;top:min(40%,230px);left:50%;transform:translateX(-50%);display:flex!important;align-items:center;gap:14px;box-sizing:border-box;max-width:94%;min-height:76px;padding:6px 26px 6px 90px;border-radius:99px;background:#fff;box-shadow:0 14px 40px rgba(15,42,87,.2);animation:espS2 .32s .45s cubic-bezier(.22,1,.36,1) backwards}@keyframes espS2{from{opacity:0;transform:translate(-50%,12px)}}' +
    '.esp-ya .esp-sil s{animation:none}.esp-sil s b,.esp-sil s em{all:unset;position:absolute;left:10px;top:5px;width:66px;height:66px;background:' + GLO + ' center/contain no-repeat}.esp-sil s em{background-image:' + FLE + ';animation:' + media + ';animation-delay:var(--esp-t)}' +
    '.esp-sil s::after{content:attr(data-t);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 16px/1.4 Archivo,system-ui,sans-serif;color:#0f2a57}' +
    /* la franja de ECOVSA (la de los documentos) baja y va destapando los datos */
    '.esp-fr{position:fixed!important;z-index:6;height:5px!important;border-radius:5px;pointer-events:none!important;background:' + fran + ';box-shadow:0 3px 14px rgba(0,120,46,.35)}' +
    /* Mercadeo dejaba en blanco el título y las pestañas mientras llegaba la lista, y al final los volvía a mover */
    'html[data-esperas] #main.mk-espera>*{opacity:1!important}html[data-esperas] .mk-ci{animation:none!important}' +
    /* textos cortos y botones: un aro del color de la letra */
    ':is(.esp-in,.esp-bt)::before{content:""!important;all:unset;display:inline-block!important;box-sizing:border-box!important;flex:none!important;width:1.05em!important;height:1.05em!important;margin-right:.5em!important;vertical-align:-.16em!important;' +
      'border:2.4px solid currentColor!important;border-right-color:transparent!important;border-radius:50%!important;animation:espG .7s linear infinite!important}' +
    ':is(.esp-in,.esp-bt)>:is(:empty,.eco-lg,svg,img){display:none!important}.esp-bt{opacity:.92!important;cursor:progress!important}' +
    /* avance real: el aro se llena */
    ':is(.esp-in,.esp-bt).esp-pc::before{border:0!important;animation:none!important;background:conic-gradient(currentColor calc(var(--esp-pc)*1%),transparent 0)!important;box-shadow:inset 0 0 0 1.5px currentColor!important}' +
    /* lo que no se pudo cargar */
    '.esp-fa{flex-direction:column!important;align-items:center!important;box-sizing:border-box!important;max-width:460px!important;margin:14px auto!important;padding:24px 20px!important;border:1px solid #e1e7ef!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(15,42,87,.05),0 14px 36px rgba(15,42,87,.1)!important;' +
      'color:#0f2a57!important;font-size:15.5px!important;font-weight:600!important;line-height:1.45!important;text-align:center!important}' +
    '.esp-fa::before{content:""!important;all:unset;display:block!important;box-sizing:border-box!important;width:60px!important;height:60px!important;margin:0 auto 12px!important;border:3px solid #dde5ef!important;border-radius:50%!important;background:#fff ' + emb + ' center/64% auto no-repeat!important}' +
    '.esp-fa .esp-re{all:unset;box-sizing:border-box;display:table;margin:16px auto 0!important;min-height:44px!important;padding:11px 20px!important;border-radius:11px!important;background:#14306b!important;color:#fff!important;font-weight:600!important;font-size:14.5px!important;line-height:22px!important;text-decoration:none!important;cursor:pointer!important}' +
    '.esp-fa .esp-re:focus-visible{outline:3px solid #1E9032!important;outline-offset:2px!important}.esp-fa small{display:block;margin-top:10px!important;color:#50607a!important;font-size:13px!important;font-weight:500!important}' +
    '.esp-fa[hidden],.esp-fa :is(.esp-re,small)[hidden]{display:none!important}' +
    /* la tarjeta de abajo */
    '#esp-t{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147480000;box-sizing:border-box;width:min(360px,calc(100vw - 28px));padding:14px 16px;border:1px solid #e1e7ef;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(15,42,87,.06),0 14px 36px rgba(15,42,87,.18);' +
      'font:400 13px/1.35 Archivo,system-ui,sans-serif;color:#0f2140;text-align:left;pointer-events:none;animation:espS .28s cubic-bezier(.22,1,.36,1)}' +
    '@media(max-width:760px){#esp-t{bottom:calc(76px + env(safe-area-inset-bottom,0px))}}' +
    '#esp-t .h{display:flex;align-items:center;gap:12px}#esp-t .e{position:relative;flex:none;width:44px;height:44px;border-radius:50%;background:#fff ' + emb + ' center/64% auto no-repeat}' +
    '#esp-t .e::after{content:"";position:absolute;inset:0;box-sizing:border-box;' + aro + '}#esp-t b{flex:1;min-width:0;font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#esp-t .n{font-size:20px;font-weight:700;color:#14306b;font-variant-numeric:tabular-nums;white-space:nowrap}#esp-t .p{height:7px;margin-top:12px;border-radius:7px;background:#e3e9f1;overflow:hidden}' +
    '#esp-t .p i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#0B5394,#1E9032);transition:width .3s cubic-bezier(.22,1,.36,1)}#esp-t:not(.con) :is(.p,.n){display:none}' +
    /* lo que ya tenía dibujo propio, con la misma cara */
    '#arc-pildora{background:#fff!important;color:#0f2a57!important;border:1px solid #e1e7ef!important;border-radius:14px!important;box-shadow:0 14px 36px rgba(15,42,87,.18)!important}' +
    'body:has(#esp-t) #arc-pildora{bottom:calc(120px + env(safe-area-inset-bottom,0px))!important}' +
    'dialog.pg-espera{border:1px solid #e1e7ef!important;border-radius:20px!important;background:#fff!important;padding:26px 24px!important;box-shadow:0 14px 36px rgba(15,42,87,.16)!important}dialog.pg-espera::backdrop{background:rgba(15,42,87,.28)!important;backdrop-filter:none!important}' +
    '.pg-espera .pg-espera-emblema{position:relative;box-shadow:none!important;background:#fff}.pg-espera .pg-espera-emblema::after{content:"";position:absolute;inset:-6px;box-sizing:border-box;' + aro + '}' +
    '.pg-espera strong{font-size:16px!important;font-weight:600!important}' +
    '.pg-red{inset:auto!important;left:50%!important;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom,0px))!important;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:11px 18px!important;border:1px solid #efd9a2;border-radius:12px;background:#fff9ea!important;color:#5f4a16!important;font-size:14px!important;font-weight:600!important;box-shadow:0 14px 36px rgba(15,42,87,.16)!important}' +
    '@media(max-width:760px){.pg-red{bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}}' +
    '.pg-red::before{content:"";display:inline-block;box-sizing:border-box;width:14px;height:14px;margin-right:9px;vertical-align:-2px;border:2.4px solid #a86f00;border-right-color:transparent;border-radius:50%;animation:espG .7s linear infinite}' +
    '.pg-red[data-en-linea="true"]{background:#eef8ef!important;border-color:#b9dfc0!important;color:#17652a!important}.pg-red[data-en-linea="true"]::before{width:7px;height:12px;border:solid #17652a;border-width:0 2.4px 2.4px 0;border-radius:0;transform:rotate(42deg);vertical-align:0;animation:none}' +
    '#eco-fallo{background:linear-gradient(160deg,#e3f1ff,#f3f5f8 34%,#f3f5f8 72%,#dcf3e2)!important}#eco-fallo .ef{border:1px solid #e1e7ef;border-radius:20px!important;box-shadow:0 1px 2px rgba(15,42,87,.05),0 14px 36px rgba(15,42,87,.1)!important}' +
    '#eco-fallo .ef>img{width:64px!important;height:64px!important;padding:11px;box-sizing:border-box;border:3px solid #dde5ef;border-radius:50%;object-fit:contain}' +
    '.vr-b .vr-esp{background:linear-gradient(160deg,#e3f1ff,#f3f5f8 34%,#f3f5f8 72%,#dcf3e2)!important}' +
    (LIV ? '.esp-fil,.esp-sil{display:none!important}' : '') +
    '@media(prefers-reduced-motion:reduce){.esp-li,.mk-esp-msg:is(.esp-li,.esp-z),:is(.esp-z,.esp-li,.esp-in,.esp-bt)::before,.esp-fil,.esp-si,.esp-sil::after,.esp-sil s,.esp-sil s em,#esp-t,#esp-t .e::after,.pg-red::before,.pg-espera-emblema::after{animation:none!important}}' +
    '@media print{.esp-z,.esp-li,#esp-t,.pg-red{display:none!important}}';
  var st = D.createElement('style'); st.id = 'esp-css'; st.textContent = CSS; (D.head || D.documentElement).appendChild(st);

  try { CSS_reg(); } catch (e) {}
  function CSS_reg() { window.CSS.registerProperty({ name: '--esp-y', syntax: '<length>', inherits: false, initialValue: '0px' }); }

  /* ── qué es una espera ── */
  var VERBO = 'Abriendo|Achicando|Activando|Actualizando|Agregando|Analizando|Anotando|Anulando|Aplicando|Aprobando|Armando|Asignando|Autorizando|Avisando|Bajando|Borrando|Buscando|Calculando|Cambiando|Cancelando|Cargando|Cerrando|Cifrando|Completando|Comprobando|Conectando|Confirmando|Consultando|Convirtiendo|Copiando|Cortando|Creando|Deshaciendo|Desbloqueando|Descargando|Devolviendo|Duplicando|Eliminando|Entrando|Enviando|Escribiendo|Firmando|Generando|Guardando|Imprimiendo|Iniciando|Instalando|Leyendo|Limpiando|Mandando|Marcando|Midiendo|Moviendo|Obteniendo|Ordenando|Pasando|Pensando|Pidiendo|Poniendo|Preparando|Procesando|Programando|Publicando|Quitando|Reasignando|Recalculando|Recibiendo|Registrando|Reintentando|Renovando|Restaurando|Reuniendo|Revisando|Sacando|Saliendo|Sincronizando|Subiendo|Terminando|Trayendo|Ubicando|Uniendo|Validando|Verificando';
  var ESPERA = new RegExp('^(?:(?:' + VERBO + ')(?![\\wáéíóúñ])|Un momento|Espere? (?:un|a que))', 'i'),
    HAY = new RegExp('(?:' + VERBO + '|Un momento|Espere? |Reintentar|Volver a intentar)'), PUNTOS = /(?:…|\.\.\.)\s*$/,
    FALLA = /no se pud|no pud|sin conexi|sin señal|se cort[oó]|no hay conexi|no contest|no respond|error|fall[oó]|no carg|tard[oó]/i,
    REIN = /^\s*[↻⟳]?\s*(?:Reintentar(?: ahora)?|Volver a intentar|Intentar (?:de nuevo|otra vez))\s*$/i,
    ZONA = /(?:^|[\s_-])(?:cargando|vacio|vacia|vac|espera|esp|carga|centro|nada)(?:[\s_-]|$)|(?:cargando|vacio|-esp|espera)(?:\s|$)/i,
    /* sin puntos suspensivos no basta el texto: puede ser el nombre de una etapa. Tiene que ser el renglón de espera de su pantalla o llevar un círculo al lado */
    TRAE = /^(?:Abriendo|Actualizando|Armando|Buscando|Calculando|Cargando|Consultando|Leyendo|Obteniendo|Ordenando|Preparando|Reuniendo|Revisando|Trayendo|Un momento)/i,   /* solo lo que se trae lleva la forma de lista */
    SINP = /cargando|(?:^|\s)(?:va|vacio|pl-vacio|pl-es|cx-va|i-gris|pv-ce|espera)(?:\s|$)/, GIRA = /gira|spin|giro|pn-gi|(?:^|-)sp$/,
    AVISO = /toast|aviso|pildora|semaforo|chip|badge|pill|(?:^|\s)(?:msg|err|nota|sub|small)(?:\s|$)/i,
    NUNCA = 'script,style,template,textarea,select,option,input,title,svg,canvas,[contenteditable="true"],.leaflet-container,.arc-t,#arc-pildora,#esp-t,#eco-cortina,#eco-fallo,.pg-iris,.pg-red,.pg-espera,#ent,#ei,#ec,.ec-hilo,.ch-m';
  var CL = ['esp-li', 'esp-z', 'esp-gr', 'esp-fx', 'esp-rel', 'esp-in', 'esp-bt', 'esp-pc', 'esp-fa', 'esp-si', 'esp-ya'];

  function limpio(el) {
    if (!el.classList) return;
    for (var i = 0; i < CL.length; i++) if (el.classList.contains(CL[i])) el.classList.remove(CL[i]);
    if (el.style && el.style.getPropertyValue('--esp-pc')) el.style.removeProperty('--esp-pc');
    var f = el.querySelector && el.querySelector(':scope>.esp-fil'); if (f) f.remove();
    if (el._sil) llega(el);
    el._esp = 0; if (dueno === el) baja();
  }
  /* los hijos no llevan texto: solo el círculo o el dibujo que giraba */
  function soloTexto(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (c.tagName !== 'BR' && String(c.textContent || '').trim()) return false;
    return true;
  }
  /* con más de un texto adentro ya no es una espera: llegó contenido al lado */
  function unTexto(el) {
    var n = 0; for (var c = el.firstChild; c; c = c.nextSibling) if ((c.nodeType === 3 || c.nodeType === 1) && String(c.textContent).trim()) n++;
    return n < 2;
  }
  function giraJunto(el) {
    var a = el.previousElementSibling, b = el.firstElementChild;
    return !!((a && !a.textContent && GIRA.test(a.className)) || (b && !b.textContent && GIRA.test(b.className)));
  }
  /* la espera de una página completa (documentos, Mi día, páginas del cliente) */
  function entera(el) { var p = el.parentElement; return !!p && (p === D.body || /^(?:app|cont|doc|cargando|estado)$/.test(p.id) || el.id === 'cargando'); }
  function avanceDe(t) {
    var m = /(\d{1,3})\s?%/.exec(t); if (m) return Math.min(100, +m[1]);
    m = /(\d{1,4}) de (\d{1,4})(?!\d)/.exec(t); return m && +m[2] > 0 && +m[1] <= +m[2] ? Math.round((+m[1] - .5) / +m[2] * 100) : null;
  }
  function mira(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return;
    var t = String(el.textContent || '').trim();
    if (!t || t.length > 140) { if (el._esp) limpio(el); return; }
    var boton = el.tagName === 'BUTTON' || (el.tagName === 'A' && /\bbtn\b/.test(el.className)), clase = String(el.className && el.className.baseVal === undefined ? el.className : '');
    var si = ESPERA.test(t) && (boton || unTexto(el)) && (boton ? (el.disabled || PUNTOS.test(t)) : ((el._esp || soloTexto(el)) && (el._esp || PUNTOS.test(t) || SINP.test(clase) || giraJunto(el) || el.id === 'toast')));
    if (!si) { if (el._esp && el._esp !== 'fa') limpio(el); return; }
    if (el.closest(NUNCA)) return;
    var pc = avanceDe(t), tipo, juntos = false, r = null;
    if (boton) tipo = 'esp-bt';
    else {
      /* el texto va junto a un emblema o un círculo suelto: la espera es la caja que los tiene a los dos */
      var p = el.parentElement;
      if (p && p !== D.body && p.children.length > 1 && p.children.length < 4 && String(p.textContent).trim() === t && !/^(?:MAIN|TR|UL|OL|TABLE)$/.test(p.tagName)) { if (el._esp && el !== p) limpio(el); el = p; clase = String(p.className || ''); juntos = true; }
      var tag = el.tagName, caja = /^(?:DIV|P|MAIN|SECTION)$/.test(tag), solo = el.parentElement && el.parentElement.children.length === 1, pag = entera(el);
      if (!caja || (AVISO.test(clase + ' ' + el.id) && !(pag && el.id !== 'toast')) || !(ZONA.test(clase) || pag || (solo && !juntos && TRAE.test(t)))) tipo = 'esp-in';
      else {
        r = el.getBoundingClientRect(); var pos = getComputedStyle(el).position;
        if (pos === 'fixed') tipo = r.height > innerHeight * .6 ? 'esp-z' : 'esp-in';
        else if (r.width && r.width < 150) tipo = 'esp-in';
        else if (LIV || pos === 'absolute' || r.width < 300 || el.closest('dialog,.hoja,#hoja,#mk-lado,.vr-p,.modal,.velo') || pag || !TRAE.test(t)) tipo = 'esp-z';
        else tipo = 'esp-li';
      }
    }
    if (el._esp !== tipo) {
      if (el._esp) limpio(el);
      el._esp = tipo; el.classList.add(tipo);
      if (tipo === 'esp-z' || tipo === 'esp-li') {
        var ps = getComputedStyle(el).position;
        if (ps === 'static') el.classList.add('esp-rel');
        if (tipo === 'esp-z') { if (ps === 'fixed' || (ps === 'absolute' && r && r.height > 260)) el.classList.add('esp-fx'); else if (entera(el)) el.classList.add('esp-gr'); }
      }
      if (tipo === 'esp-li' && !LIV) silueta(el, t);
    }
    if (pc !== null && (tipo === 'esp-bt' || tipo === 'esp-in')) { el.classList.add('esp-pc'); el.style.setProperty('--esp-pc', pc); } else el.classList.remove('esp-pc');
    /* procesos largos y PDF: además la tarjeta de abajo, con su avance */
    if (!LIV && (pc !== null || /\bPDF\b/.test(t)) && (tipo === 'esp-bt' || tipo === 'esp-in') && (!dueno || dueno === el || !dueno.isConnected)) sube(el, t, pc);
  }
  /* ── la silueta ──
     Cuando una lista termina de llegar se guardan sus medidas en este equipo (dónde va cada título, renglón y botón; nunca lo que dicen).
     La próxima vez, la espera se dibuja con esa forma, y al llegar los datos cada cosa aparece en su sitio, de arriba hacia abajo. */
  var K_S = 'eco_siluetas', sigue = 0, previas = [], tMide = 0, AVISA = ['pointerdown', 'keydown', 'wheel', 'scroll'];
  function siluetas() { try { return JSON.parse(localStorage.getItem(K_S)) || {}; } catch (e) { return {}; } }
  function seccion() { return (window.MK && MK.seccion) || (/^#[a-z]+$/i.exec(location.hash) || [''])[0]; }
  function silueta(el, t) {
    var caja = el.closest('.mk-esp') || el, host = caja.parentElement, tb = host && host.closest('td,th') && host.closest('table'); if (tb) host = tb.parentElement; if (!host) return;
    el.classList.add('esp-si'); caja.style.setProperty('text-align', 'left');
    var ids = [], x = host; while (x && x !== D.body && ids.length < 3) { if (x.id) ids.push(x.id); x = x.parentElement; }
    var r = el.getBoundingClientRect(), hr = host.getBoundingClientRect(),
      S = { host: host, dx: r.left - hr.left, dy: r.top - hr.top, w: r.width, mr: hr.width - r.width, t0: Date.now(), sec: seccion(),
        k: location.pathname.split('/').pop() + '|' + seccion() + '|' + ids.join('/') + '|' + t.replace(/\d+/g, '').slice(0, 40) + '|' + (innerWidth < 760 ? 'c' : 'p') };
    var g = siluetas()[S.k], alto = Math.max(260, innerHeight - Math.max(0, r.top) - 12), F = g && g.f, h;
    if (!F) F = deMuestra(r.width, alto, host.id === 'main');
    h = 0; F.forEach(function (f) { h = Math.max(h, f[2] + f[4]); }); h = Math.min(h, alto);
    var s = D.createElement('i'); s.className = 'esp-sil'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = F.map(function (f) { return f[2] > h ? '' : '<u class="' + f[0] + '" style="left:' + f[1] / 10 + '%;top:' + f[2] + 'px;width:' + f[3] / 10 + '%;height:' + f[4] + 'px' + (f[5] !== undefined ? ';border-radius:' + f[5] + 'px' : '') + '"></u>'; }).join('') + '<s><b></b><em></em></s>';
    s.lastChild.setAttribute('data-t', t); s.style.setProperty('--esp-t', -(Date.now() % 1600) + 'ms');
    el.style.setProperty('--esp-h', h + 'px'); s.style.setProperty('--esp-h', h + 'px'); el.appendChild(s);
    if (Date.now() - sigue < 120) { el.classList.add('esp-ya'); S.t0 -= 400; }
    S.s = s; S.h = h; el._sil = S;
  }
  /* la primera vez, sin medidas: una lista común que se desvanece hacia abajo */
  function deMuestra(w, alto, pagina) {
    var F = [], y = 0, cel = w < 620;
    if (pagina) { F.push(['h', 0, 6, cel ? 420 : 170, 22, 6], ['b', cel ? 700 : 880, 0, cel ? 300 : 120, 36, 10], ['b', 0, 58, cel ? 1000 : 460, 40, 10]); y = 118; }
    var n = Math.max(3, Math.min(9, Math.floor((alto - y - 10) / 62))), an = [360, 290, 410, 330, 250, 380];
    F.push(['c', 0, y, 1000, n * 62 + 2, 14]);
    for (var i = 0; i < n; i++) {
      var q = y + i * 62; if (i) F.push(['l', 0, q, 1000, 1]);
      F.push(['x', cel ? 40 : 18, q + 17, an[i % 6] * (cel ? 1.2 : .8), 12], ['x', cel ? 40 : 18, q + 37, an[(i + 2) % 6] * (cel ? .9 : .5), 9]);
      if (!cel) F.push(['x', 470, q + 25, 120, 11], ['x', 680, q + 25, 90, 11]); F.push(['b', cel ? 780 : 890, q + 18, cel ? 180 : 92, 26, 13]);
    }
    return F;
  }
  function medir() { var L = previas; previas = []; L.forEach(function (x) { if (x.sec === seccion()) mide(x); }); }
  function mide(S) {
    var h = S.host, hr = h.getBoundingClientRect(), X = hr.left + S.dx, Y = hr.top + S.dy, tope = innerHeight * 1.1, F = [], txt = 0;
    if (!h.isConnected || !hr.width || h.querySelector('.esp-fa')) return;
    if (h.querySelector('.esp-li,.esp-z')) { if (!S.n) S.n = 0; if (S.n++ < 12) { previas.push(S); if (previas.length === 1) { clearTimeout(tMide); tMide = setTimeout(medir, 560); } } return; }
    S.w = hr.width - S.mr;   /* el menú pudo encogerse mientras cargaba */
    function pon(c, r, rad) {
      var x = Math.max(0, r.left - X), w = Math.min(S.w - x, r.width), y = r.top - Y;
      if (w < 3 || r.height < 1 || y < -2 || y > tope || F.length > 170) return 0;
      var f = [c, Math.round(x / S.w * 1000), Math.round(y), Math.round(w / S.w * 1000), Math.round(Math.min(r.height, tope - y))]; if (rad !== undefined) f.push(Math.round(rad)); F.push(f); return 1;
    }
    (function anda(n, nivel, der) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) {
          if (!c.data.trim()) continue;
          var q = n.getBoundingClientRect(), g = D.createRange(); g.selectNodeContents(c); var L = g.getClientRects(), fs = parseFloat(getComputedStyle(n).fontSize) || 14;
          for (var i = 0; i < L.length && i < 3; i++) { var a = fs * .66; var iz = Math.max(L[i].left, q.left), an = Math.min(L[i].right, q.right, der) - iz; if (an > 3) txt += pon(fs >= 19 ? 'h' : 'x', { left: iz, top: L[i].top + (L[i].height - a) / 2, width: an, height: a }, Math.min(6, a / 2)); }
          continue;
        }
        if (c.nodeType !== 1 || /^(?:SCRIPT|STYLE|OPTION|TEMPLATE)$/.test(c.tagName) || nivel > 14) continue;
        var r = c.getBoundingClientRect(); if (!r.width || !r.height || r.top - Y > tope) continue;
        var e = getComputedStyle(c); if (e.visibility === 'hidden' || e.position === 'fixed') continue;
        if (/^(?:IMG|svg|CANVAS|VIDEO)$/i.test(c.tagName)) { if (r.width > 9) pon('b', r, Math.min(parseFloat(e.borderRadius) || 4, 40)); continue; }
        var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(e.backgroundColor), op = m && (m[4] === undefined || +m[4] > .1), luz = m ? (+m[1] * .3 + +m[2] * .59 + +m[3] * .11) : 255,
          img = /gradient/.test(e.backgroundImage), fondo = op && !img && e.backgroundColor === getComputedStyle(D.body).backgroundColor,
          borde = parseFloat(e.borderLeftWidth) > 0 && parseFloat(e.borderTopWidth) > 0, rad = Math.min(parseFloat(e.borderTopLeftRadius) || 0, 40);
        if (fondo && !borde) op = false;
        if (/^(?:BUTTON|INPUT|SELECT|TEXTAREA)$/.test(c.tagName) && r.height < 64) { if (op || borde || img) { pon('b', r, rad); continue; } }
        if ((op || img || borde) && r.width >= 70 && r.height >= 38) pon(op && luz < 110 ? 'o' : 'c', r, rad);
        else if ((op || img || borde) && r.height < 38 && r.width < 260) { pon('b', r, rad); continue; }
        else if (parseFloat(e.borderTopWidth) > 0 && r.width > 120) pon('l', { left: r.left, top: r.top, width: r.width, height: 1 });
        else if (parseFloat(e.borderBottomWidth) > 0 && r.width > 120) pon('l', { left: r.left, top: r.bottom - 1, width: r.width, height: 1 });
        anda(c, nivel + 1, e.overflowX === 'visible' ? der : Math.min(der, r.right));
      }
    })(h, 0, 1e6);
    if (txt < 3) return;
    try {
      var T = siluetas(); T[S.k] = { t: Date.now(), f: F };
      var ks = Object.keys(T).sort(function (a, b) { return T[b].t - T[a].t; }); ks.slice(40).forEach(function (k) { delete T[k]; });
      localStorage.setItem(K_S, JSON.stringify(T));
    } catch (e) {}
  }
  /* llegó: los datos van apareciendo de arriba hacia abajo justo encima de su silueta */
  function llega(el) {
    var S = el._sil; el._sil = 0; if (!S) return;
    S.s.remove(); el.style.removeProperty('--esp-h');
    var h = S.host; sigue = Date.now();
    previas.push(S); clearTimeout(tMide);
    /* una espera puede seguir a otra («Cargando…», luego «Leyendo las solicitudes…»): al final se miden todas. Si ya pasó a otra sección, no */
    tMide = setTimeout(medir, 560);
    Promise.resolve().then(function () {
      if (!h.isConnected || h.querySelector('.esp-li')) return;
      var q = false; try { q = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      if (q || Date.now() - S.t0 < 260 || !window.CSS || !window.CSS.registerProperty || !h.animate) return;
      var r = h.getBoundingClientRect(), g = S.s; S.w = r.width - S.mr; var fin = S.dy + S.h + 26, op = { duration: 480, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' };
      if (S.dy + r.top > innerHeight) return;
      g.style.cssText += ';position:fixed!important;inset:auto!important;left:' + (r.left + S.dx) + 'px!important;top:' + (r.top + S.dy) + 'px!important;width:' + S.w + 'px!important;z-index:5';
      g.lastChild.remove(); D.body.appendChild(g);
      var fr = D.createElement('i'); fr.className = 'esp-fr'; fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'left:' + (r.left + S.dx) + 'px;top:' + (r.top + S.dy) + 'px;width:' + S.w + 'px'; D.body.appendChild(fr);
      fr.animate([{ transform: 'translateY(0) scaleX(.3)', opacity: 0 }, { transform: 'translateY(' + S.h * .25 + 'px) scaleX(1)', opacity: 1, offset: .3 }, { opacity: 1, offset: .82 }, { transform: 'translateY(' + S.h + 'px)', opacity: 0 }], op);
      var a = 'linear-gradient(#000 calc(var(--esp-y) - 26px),transparent var(--esp-y))', b = 'linear-gradient(transparent calc(var(--esp-y) - 26px),#000 var(--esp-y))';
      h.style.webkitMaskImage = h.style.maskImage = a; g.style.webkitMaskImage = g.style.maskImage = b;
      g.animate({ '--esp-y': ['0px', S.h + 26 + 'px'] }, op);
      var ah = h.animate({ '--esp-y': [S.dy + 'px', fin + 'px'] }, op), ya = 0;
      function acaba() { if (ya) return; ya = 1; g.remove(); fr.remove(); h.style.webkitMaskImage = h.style.maskImage = ''; ah.cancel(); AVISA.forEach(function (n) { removeEventListener(n, acaba, true); }); }
      AVISA.forEach(function (n) { addEventListener(n, acaba, { capture: true, passive: true }); }); setTimeout(acaba, 490);   /* si la persona toca, escribe o se desplaza, termina en el acto */
    });
  }

  function falla(b) {
    var p = b.parentElement; if (!p || p === D.body || p._esp === 'fa' || b.closest(NUNCA) || b.closest('tr,li,nav,header')) return;
    if (/^(?:SPAN|SMALL|B|P)$/.test(p.tagName) && p.parentElement && p.parentElement !== D.body && p.parentElement.children.length < 4) { var q = p.parentElement; if (FALLA.test(q.textContent) && String(q.textContent).trim().length < 260 && q.tagName === 'DIV') p = q; }
    var t = String(p.textContent || '').trim();
    if (!/^(?:DIV|P|SECTION|ARTICLE)$/.test(p.tagName) || p.id === 'app' || t.length > 260 || !FALLA.test(t) || p.querySelector('input,select,textarea,table') || AVISO_FIJO(p)) return;
    p._esp = 'fa'; p.classList.add('esp-fa'); b.classList.add('esp-re');
  }
  function AVISO_FIJO(p) { return /toast/i.test(p.id + ' ' + p.className) || getComputedStyle(p).position === 'fixed'; }

  /* ── la tarjeta de abajo ── */
  var dueno = null, tj = null, tQ = 0;
  function sube(el, t, pc) {
    dueno = el; clearTimeout(tQ);
    pon(t.replace(/\s*[·,(:-]?\s*\d{1,3}\s?%\)?/, '').replace(/\s*[·,(:-]?\s*\d+ de \d+\)?/, '').replace(PUNTOS, '').trim(), pc);
  }
  function pon(t, pc) {
    if (LIV || !D.body) return;
    if (!tj || !tj.isConnected) {
      tj = D.createElement('div'); tj.id = 'esp-t'; tj.setAttribute('aria-hidden', 'true');
      tj.innerHTML = '<div class="h"><div class="e"></div><b></b><span class="n"></span></div><div class="p"><i style="width:0"></i></div>'; D.body.appendChild(tj);
    }
    tj.querySelector('b').textContent = t; tj.classList.toggle('con', pc !== null && pc !== undefined);
    if (pc !== null && pc !== undefined) { tj.querySelector('.n').textContent = pc + ' %'; tj.querySelector('.p i').style.width = pc + '%'; }
  }
  function baja() { dueno = null; clearTimeout(tQ); tQ = setTimeout(function () { if (!dueno && !subiendo && tj) { tj.remove(); tj = null; } }, 350); }
  /* subidas que no usan la tarjeta de archivos.js: ARCH.subir avisa aquí */
  var subiendo = 0;
  function archivo(nombre) {
    subiendo++; var ya = false; clearTimeout(tQ); pon('Subiendo ' + (nombre || 'el archivo'), 0);
    return { avance: function (pc) { if (!ya) pon('Subiendo ' + (nombre || 'el archivo'), pc); }, fin: function () { if (!ya) { ya = true; subiendo--; if (!subiendo) baja(); } } };
  }

  /* ── vigilar lo que se pinta: solo lo nuevo ── */
  function recorre(n) {
    if (n.nodeType === 3) { mira(n.parentElement); return; }
    if (n.nodeType !== 1 || n.id === 'esp-t' || /^esp-(?:fil|sil)$/.test(n.className) || (n.parentElement && n.parentElement.className === 'esp-fil') || /^(?:SCRIPT|STYLE|SVG|IMG|CANVAS|LINK|OPTION)$/i.test(n.tagName)) return;
    var t = n.textContent; if (!t || !HAY.test(t)) return;
    if (t.length < 140) mira(n);
    var w = D.createTreeWalker(n, 4), x, v;
    while ((x = w.nextNode())) {
      v = x.data; if (v.length > 160 || v.length < 8 || !HAY.test(v)) continue;
      if (REIN.test(v)) { var b = x.parentElement.closest('button,a,[role=button]'); if (b) falla(b); }
      else mira(x.parentElement);
    }
  }
  function cambios(L) {
    for (var i = 0; i < L.length; i++) {
      var m = L[i], el = m.target;
      if (m.type === 'characterData') { mira(el.parentElement); continue; }
      if (el._esp && el._esp !== 'fa') mira(el);
      else if (el._esp === 'fa' && !el.querySelector('.esp-re')) limpio(el);
      if (dueno && !dueno.isConnected) baja();
      for (var z = 0; z < m.removedNodes.length; z++) { var v = m.removedNodes[z]; if (v.nodeType === 1 && !v.isConnected) { var o = v._sil ? v : v.querySelector('.esp-si'); if (o && o._sil) llega(o); } }
      for (var j = 0; j < m.addedNodes.length; j++) recorre(m.addedNodes[j]);
    }
  }
  function vigila() {
    recorre(D.body);
    if (window.MutationObserver) new MutationObserver(function (L) { try { cambios(L); } catch (e) { console.warn('[esperas] ' + e.message); } }).observe(D.body, { childList: true, subtree: true, characterData: true });
  }
  window.ECOESPERAS = { archivo: archivo, revisa: function (n) { recorre(n || D.body); }, liviana: LIV };
  if (D.body && D.readyState !== 'loading') vigila(); else D.addEventListener('DOMContentLoaded', vigila);
})();
