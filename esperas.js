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
  var CSS =
    '@keyframes espG{to{transform:rotate(1turn)}}@keyframes espR{50%{opacity:.5}}@keyframes espS{from{opacity:0;transform:translateY(10px)}}' +
    /* esperas centradas y de lista: el aro (::before) gira alrededor del emblema (::after). NO se toca «display»: si la pantalla esconde
       la espera (style, clase o hidden), se esconde de verdad; por eso las piezas van con posición y espacio, no con una rejilla */
    '.esp-rel{position:relative!important}' +
    ':is(.esp-z,.esp-li)::before,:is(.esp-z,.esp-li)::after{all:unset;content:""!important;display:block!important;position:absolute!important;box-sizing:border-box!important;margin:0!important;padding:0!important;opacity:1!important;border-radius:50%!important;pointer-events:none!important}' +
    ':is(.esp-z,.esp-li)::after{background:#fff ' + emb + ' center/66% auto no-repeat!important}' +
    ':is(.esp-z,.esp-li)::before{z-index:1!important;' + aro.replace(/;/g, '!important;') + '!important}' +
    ':is(.esp-z,.esp-li)>:is(:empty:not(.esp-fil),.eco-lg,.doc-esp,svg,img){display:none!important}' +
    '.esp-z{padding-top:88px!important;text-align:center!important;color:#50607a!important;font-size:14px;font-weight:600!important}' +
    '.esp-z::before,.esp-z::after{width:52px!important;height:52px!important;left:calc(50% - 26px)!important;top:24px!important}' +
    '.esp-z:is(.esp-gr,.esp-fx){font-size:16px!important;color:#0f2a57!important}.esp-z:is(.esp-gr,.esp-fx)::before,.esp-z:is(.esp-gr,.esp-fx)::after{width:88px!important;height:88px!important;left:calc(50% - 44px)!important}' +
    '.esp-z.esp-gr{padding-top:calc(24vh + 108px)!important;padding-bottom:24vh!important}.esp-z.esp-gr::before,.esp-z.esp-gr::after{top:24vh!important}' +
    /* las que ya tapan toda la pantalla: su texto sigue donde estaba y el emblema va encima */
    '.esp-z.esp-fx{padding-top:104px!important}.esp-z.esp-fx::before,.esp-z.esp-fx::after{top:calc(50% - 64px)!important}' +
    '.esp-li{box-sizing:border-box!important;min-height:0!important;padding:15px 16px 165px 54px!important;border:1px solid #e1e7ef!important;border-radius:16px!important;background:#fff!important;' +
      'text-align:left!important;justify-content:flex-start!important;align-items:flex-start!important;color:#0f2a57!important;font-size:14px!important;font-weight:600!important;line-height:20px!important;overflow:hidden!important}' +
    '@keyframes espV{from{opacity:0}}.esp-li,.mk-esp-msg:is(.esp-li,.esp-z){opacity:1!important;animation:espV .2s .15s backwards!important}.cargando.mk-esp:has(.esp-li){padding:0!important}' +   /* si el dato llega enseguida, ni se ve: no parpadea */
    '.esp-li::before,.esp-li::after{width:28px!important;height:28px!important;left:16px!important;top:11px!important}.esp-li::before{border-width:2.5px!important}' +
    '.esp-fil{position:absolute!important;left:0!important;right:0!important;bottom:0!important;display:block!important;height:150px!important;margin:0!important;animation:espR 1.5s ease-in-out infinite}' +
    '.esp-fil u{all:unset;display:flex!important;align-items:center!important;justify-content:space-between!important;box-sizing:border-box!important;height:50px!important;padding:0 16px!important;border-top:1px solid #eef1f5!important}' +
    '.esp-fil b{all:unset;display:block!important;height:11px!important;width:64px!important;border-radius:6px!important;background:#dfe7f0!important}.esp-fil b:first-child{width:52%!important}.esp-fil u:nth-child(2) b:first-child{width:40%!important}.esp-fil u:nth-child(3) b:first-child{width:46%!important}' +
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
    (LIV ? '.esp-fil{display:none!important}' : '') +
    '@media(prefers-reduced-motion:reduce){.esp-li,.mk-esp-msg:is(.esp-li,.esp-z),:is(.esp-z,.esp-li,.esp-in,.esp-bt)::before,.esp-fil,#esp-t,#esp-t .e::after,.pg-red::before,.pg-espera-emblema::after{animation:none!important}}' +
    '@media print{.esp-z,.esp-li,#esp-t,.pg-red{display:none!important}}';
  var st = D.createElement('style'); st.id = 'esp-css'; st.textContent = CSS; (D.head || D.documentElement).appendChild(st);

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
  var CL = ['esp-li', 'esp-z', 'esp-gr', 'esp-fx', 'esp-rel', 'esp-in', 'esp-bt', 'esp-pc', 'esp-fa'];

  function limpio(el) {
    if (!el.classList) return;
    for (var i = 0; i < CL.length; i++) if (el.classList.contains(CL[i])) el.classList.remove(CL[i]);
    if (el.style && el.style.getPropertyValue('--esp-pc')) el.style.removeProperty('--esp-pc');
    var f = el.querySelector && el.querySelector(':scope>.esp-fil'); if (f) f.remove();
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
      if (tipo === 'esp-li' && !LIV) { var f = D.createElement('i'); f.className = 'esp-fil'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<u><b></b><b></b></u><u><b></b><b></b></u><u><b></b><b></b></u>'; el.appendChild(f); }
    }
    if (pc !== null && (tipo === 'esp-bt' || tipo === 'esp-in')) { el.classList.add('esp-pc'); el.style.setProperty('--esp-pc', pc); } else el.classList.remove('esp-pc');
    /* procesos largos y PDF: además la tarjeta de abajo, con su avance */
    if (!LIV && (pc !== null || /\bPDF\b/.test(t)) && (tipo === 'esp-bt' || tipo === 'esp-in') && (!dueno || dueno === el || !dueno.isConnected)) sube(el, t, pc);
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
    if (n.nodeType !== 1 || n.id === 'esp-t' || n.className === 'esp-fil' || (n.parentElement && n.parentElement.className === 'esp-fil') || /^(?:SCRIPT|STYLE|SVG|IMG|CANVAS|LINK|OPTION)$/i.test(n.tagName)) return;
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
