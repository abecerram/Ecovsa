/* Va DENTRO del marco aislado del visor, en lugar de puente.js. La pantalla es la real; las respuestas son ejemplos inventados.
   No hay camino al servidor: ni red, ni sesión, ni nada que guardar. Lo que se toca aquí no cambia nada. */
(function () {
  'use strict'; var V = window.VSM || {}, C = V.cfg || {}, D = V.datos || { r: {} };
  function di(t, x) { try { V.afuera.postMessage(Object.assign({ visor: t }, x), '*'); } catch (e) {} }
  function eco() { addEventListener('message', function (e) { if (e.source === V.afuera && e.data && e.data.visor === 'eco') di('eco', { t: e.data.t }); }); document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { di('pinta', {}); }, 450); }); }
  function Mem(o) { var d = Object.assign({}, o); return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); }, removeItem: function (k) { delete d[k]; }, clear: function () { d = {}; }, key: function (i) { return Object.keys(d)[i] || null; }, get length() { return Object.keys(d).length; } }; }
  function pon(o, k, v) { try { Object.defineProperty(o, k, { value: v, configurable: true, writable: true }); } catch (e) {} }
  if (C.viejo) { try { window.parent = { VP380_EJ: D, VP380: { anotar: function (m, o) { if (o && o.tipo === 'bloqueado') di('sale', {}); }, navegar: function () { di('sale', {}); }, escape: function () { di('esc', {}); } } }; } catch (e) {} eco(); return; }
  /* el reloj queda en el día en que se grabó el ejemplo */
  var R = Date, dif = D.ms ? D.ms - R.now() : 0; function F(a, b, c, d, e, f, g) { var n = arguments.length; if (!(this instanceof F)) return new R(R.now() + dif).toString(); return n === 0 ? new R(R.now() + dif) : n === 1 ? new R(a) : new R(a, b, c == null ? 1 : c, d || 0, e || 0, f || 0, g || 0); } F.prototype = R.prototype; F.now = function () { return R.now() + dif; }; F.parse = R.parse; F.UTC = R.UTC; if (dif) { window.Date = F; }
  var ya = String(F.now()), ls = Object.assign({}, D.ls); Object.keys(ls).forEach(function (k) { if (ls[k] === '#ahora') ls[k] = ya; });
  pon(window, 'localStorage', Mem(ls)); pon(window, 'sessionStorage', Mem(D.ss)); try { Object.defineProperty(document, 'cookie', { get: function () { return ''; }, set: function () {}, configurable: true }); } catch (e) {}
  pon(navigator, 'serviceWorker', undefined); pon(window, 'indexedDB', undefined); pon(navigator, 'sendBeacon', function () { return true; });
  pon(navigator, 'geolocation', { getCurrentPosition: function (ok) { setTimeout(function () { ok({ coords: { latitude: 8.9824, longitude: -79.5199, accuracy: 15 }, timestamp: F.now() }); }, 200); }, watchPosition: function () { return 0; }, clearWatch: function () {} });
  function sinRed() { return Promise.reject(new TypeError('Ejemplo sin conexión')); } window.fetch = sinRed; window.WebSocket = window.EventSource = function () { throw new Error('Ejemplo sin conexión'); };
  function clave(fn, a) { a = a.slice(typeof a[0] === 'string' ? 1 : 0); return fn + '|' + JSON.stringify(a); }
  var k0 = clave;
  function halla(fn, a) { var r = D.r, k = clave(fn, a), v = k in r ? r[k] : r[fn]; return typeof v === 'string' && v.charAt(0) === '@' ? r[v.slice(1)] : v; }
  var CALLA = /uso|presencia|latido|gps|ubicacion|sesion|visto|actividad|error/i, avisado = 0, toco = 0; ['pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function () { toco = R.now(); }, true); });
  function pide(fn, a) { return new Promise(function (ok, no) { setTimeout(function () { var r = halla(fn, a); if (r !== undefined) return ok(JSON.parse(JSON.stringify(r))); (V.falta = V.falta || []).push(k0(fn, a)); if (CALLA.test(fn)) return ok({ ok: true }); if (toco && R.now() - toco < 4000 && F.now() - avisado > 1500) { avisado = F.now(); di('nada', {}); } ok({ ok: false, error: 'Es un ejemplo: aquí no se guarda ni se envía nada.' }); }, 60 + Math.random() * 120); }); }
  function corre(ok, mal, u) { var b = { __puente: true, withSuccessHandler: function (f) { return corre(f, mal, u); }, withFailureHandler: function (f) { return corre(ok, f, u); }, withUserObject: function (x) { return corre(ok, mal, x); } }; return new Proxy(b, { get: function (t, fn) { if (fn in t) return t[fn]; if (typeof fn !== 'string') return undefined; return function () { pide(fn, [].slice.call(arguments)).then(function (r) { if (ok) ok(r, u); }, function (e) { if (mal) mal(e, u); }); }; } }); }
  function par() { var q = {}, s = {}; new URLSearchParams(location.search).forEach(function (v, k) { if (!(k in q)) q[k] = v; (s[k] = s[k] || []).push(v); }); return { parameter: q, parameters: s, hash: '' }; }
  window.google = { script: { url: { getLocation: function (f) { if (f) f(par()); } }, host: { close: function () {}, setHeight: function () {}, setWidth: function () {}, origin: '' }, history: { push: function () {}, replace: function () {}, setChangeHandler: function () {} } } };
  Object.defineProperty(window.google.script, 'run', { get: function () { return corre(null, null, undefined); } });
  var ll = function (fn) { return pide(fn, [].slice.call(arguments, 1)); }, P = { vistaPrevia: true, llamar: ll, guardar: ll, estado: function () { return { cola: 0, enLinea: true }; }, reporte: function () { return ''; }, pendientes: function () { return []; } };
  window.PUENTE = P;
  function sale(h) { di('sale', { a: String(h || '').split('?')[0].split('/').pop().slice(0, 60) }); }
  /* una pantalla dentro de otra (el recibo en el módulo del conductor) no se carga: se dice dónde verla */
  try { Object.defineProperty(HTMLIFrameElement.prototype, 'src', { configurable: true, get: function () { return 'about:srcdoc'; }, set: function (u) { if (!u || /^about:/.test(u)) return; var f = this; setTimeout(function () { if (typeof f._l === 'function') f._l(); }, 700); this.srcdoc = '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f9fc;font:600 17px Archivo,Arial,sans-serif;color:#41546f;text-align:center"><p style="max-width:300px;line-height:1.45">' + (/Recibo/i.test(u) ? 'El recibo completo está en el visor, en Documentos › Recibo de visita.' : 'Esta parte se abre en otra pantalla.') + '</p>'; } }); } catch (e) {}
  window.open = function (h) { sale(h); return null; }; window.print = function () { di('nada', {}); };
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return; var h = a.getAttribute('href') || ''; if (!h || /^javascript:/i.test(h)) return; if (h.charAt(0) === '#') { if (document.querySelector('base')) { e.preventDefault(); if (h.length > 1) location.hash = h; } return; } var u; try { u = new URL(h, location.href); } catch (x) { return; } if (u.pathname === location.pathname && u.search === location.search && u.hash) return; e.preventDefault(); if (!a.hasAttribute('onclick')) { e.stopPropagation(); sale(h); } }, true);
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') di('esc', {}); });
  eco();
})();
