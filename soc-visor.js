/* SOC · Visor de pantallas: cada pantalla real, aquí mismo, dentro de un marco aislado (visor.html + visor-marco.js) y con ejemplos inventados (visor/*.json).
   El marco no ve la sesión ni llega al servidor. Nombres propios: vz / VZ. */
var VZ_L = [
  ['portal', 'Portal de clientes', 'maletin', 'c', 'Clientes con acceso', 'ver sus visitas, recibos, certificados y pagos', 'cel,pc', '@c/Portal.html'],
  ['inv', 'Invitación al portal', 'llave', 'c', 'Un cliente nuevo', 'crear su contraseña la primera vez', 'cel,pc', '@c/Portal.html?inv=ejemplo'],
  ['frm', 'Primer contacto', 'documento', 'c', 'Un posible cliente', 'dar los datos de su empresa', 'cel,pc', 'FormularioCliente.html', 'datos'],
  ['prop', 'Propuesta', 'factura', 'c', 'Quien pidió precio', 'ver la propuesta y aceptarla', 'cel,pc', 'FormularioCliente.html', 'propuesta'],
  ['docs', 'Pedido de documentos', 'subir', 'c', 'Quien aceptó la propuesta', 'subir los papeles del contrato', 'cel,pc', 'FormularioCliente.html', 'documentos'],
  ['enc', 'Encuesta', 'check', 'c', 'Clientes activos', 'decir cómo fue el servicio', 'cel,pc', 'Encuesta.html?e=ENC-EJEMPLO&k=ejemplo', ' '],
  ['conductor', 'Conductor', 'camion', 'e', 'Conductores en ruta', 'seguir su ruta y firmar recibos', 'tab,cel', 'Logistica.html'],
  ['logistica', 'Logística', 'ruta', 'e', 'Supervisión de rutas', 'planificar y seguir el día', 'pc,cel', 'Logistica.html'],
  ['planta', 'Planta', 'planta', 'e', 'Operadores de planta', 'registrar los ciclos de tratamiento', 'pc,cel', 'Planta.html'],
  ['cobros', 'Cobros', 'moneda', 'e', 'Cobros', 'saber a quién cobrar', 'pc,cel', 'Cobros.html'],
  ['mercadeo', 'Mercadeo', 'grafico', 'e', 'Mercadeo', 'manejar la cartera de clientes', 'pc,cel', 'Mercadeo.html'],
  ['direccion', 'Dirección', 'brujula', 'e', 'Gerencia', 'ver cómo va cada área', 'pc,cel', 'Inicio.html'],
  ['recibo', 'Recibo de visita', 'documento', 'd', 'El cliente, después de cada visita', 'saber qué se recogió y quién firmó', 'cel,pc', 'Recibo.html?p=recibo&solover=1&id=ECV-2026-00001&k=ejemplo'],
  ['propdoc', 'Propuesta impresa', 'factura', 'd', 'Quien pidió precio', 'llevarse la propuesta en papel o PDF', 'cel,pc', 'Propuesta.html?p=propuesta&cod=PRO-EJEMPLO-001'],
  ['contrato', 'Contrato', 'documento', 'd', 'Quien aceptó la propuesta', 'leer y firmar las condiciones del servicio', 'cel,pc', 'Contrato.html?p=contrato&cod=PRO-EJEMPLO-001'],
  ['bienvenida', 'Hoja de bienvenida', 'maletin', 'd', 'El cliente nuevo', 'conocer cómo funciona su plan', 'cel,pc', 'HojaBienvenida.html?n=Clinica%20de%20Ejemplo&f=SEMANAL', '', 1],
  ['constancia', 'Constancia de entrega', 'check', 'd', 'Quien recibe el distintivo', 'tener prueba de lo que se le entregó', 'cel,pc', 'Constancia.html?f=ENT-EJEMPLO&k=ejemplo'],
  ['certserv', 'Certificado de servicio', 'escudo', 'd', 'Clientes con contrato', 'mostrar que tienen el servicio al día', 'cel,pc', 'CertificadoServicio.html?f=CSV-EJEMPLO&k=ejemplo'],
  ['certtrat', 'Certificado ambiental', 'planta', 'd', 'Clientes al día con sus pagos', 'demostrar que sus desechos se trataron', 'cel,pc', 'CertificadoVista.html?folio=EJEMPLO&cli=1&cod=ejemplo&t=ejemplo'],
  ['carta', 'Carta de cobro', 'correo', 'd', 'Clientes con saldo vencido', 'saber cuánto deben y hasta cuándo pagar', 'cel,pc', 'Carta.html?carta=00000000000000000000'],
  ['solrec', 'Recibo de sólidos', 'documento', 'd', 'Clientes de desechos sólidos', 'ver la visita con sus fotos', 'cel,pc', 'SolidosRecibo.html?h=EJEMPLO&i=0&k=ejemplo'],
  ['solrep', 'Reporte mensual de sólidos', 'grafico', 'd', 'Clientes de desechos sólidos', 'ver lo recogido en el mes por sucursal', 'cel,pc', 'SolidosReporte.html?c=EJEMPLO&m=2026-11&k=ejemplo']];
var VZ_C = ['Se entiende qué hacer', 'Los botones se ven claros', 'No muestra datos de más', 'Se lee bien en ese tamaño'], VZ_T = { cel: [390, 844], tab: [1280, 800], pc: [1366, 860] }, VZ_N = { cel: 'Celular', tab: 'Tablet', pc: 'Computadora' };
var VZ = { i: 0, v: 'cel', n: 0, est: '', html: {}, dat: {}, ed: {}, ok: vzLee() };
function vzLee() { try { return JSON.parse(localStorage.getItem('soc_visor') || '{}') || {}; } catch (e) { return {}; } }
function vzGuarda() { try { localStorage.setItem('soc_visor', JSON.stringify(VZ.ok)); return true; } catch (e) { return false; } }
function vzX() { return VZ_L[VZ.i]; } function vzK(x, v) { return (x || vzX())[0] + '-' + (v || VZ.v); }
function vzHay(x, v) { return x[6].split(',').indexOf(v) >= 0; }
function vzCasa() { return /(^|\.)ecovsaapp\.com$/.test(location.hostname) ? 'https://clientes.ecovsaapp.com/' : new URL(window.VZ_CLIENTES || 'clientes/', location.href).href; }

/* ── armar la pantalla para el marco ── */
function vzPide(m, k, u, f) { return m[k] ? Promise.resolve(m[k]) : fetch(u, { cache: 'no-store', credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('No se pudo leer la pantalla (' + r.status + ')'); return f ? r.json() : r.text(); }).then(function (t) { return (m[k] = t); }); }
function vzEjemplos(x) { if (!x[8]) return vzPide(VZ.dat, x[0], 'visor/' + x[0] + '.json?v=4', true);
  if (window.VP380_EJ) return Promise.resolve(window.VP380_EJ);
  return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'vp380-ejemplos.js'; s.onload = function () { ok(window.VP380_EJ); }; s.onerror = function () { no(new Error('No se pudieron leer los ejemplos')); }; document.head.appendChild(s); }); }
function vzArma(x, html, ej) { var c = x[7].charAt(0) === '@', aqui = new URL('.', location.href).href, base = c ? vzCasa() : aqui, q = x[7].replace(/^@c\//, '').split('?'), qs = q[1] || (x[8] ? 'token=' + encodeURIComponent(ej.token) + '&k=' + ej.k : '');
  /* sin puente.js no hay camino al servidor. Si la pantalla cambió y ya no se puede quitar, no se muestra */
  var re = /<script[^>]*\bsrc=["']puente\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>/gi; if (!re.test(html) && !x[9]) return null; html = html.replace(re, '');
  html = html.replace(/<script>[^<]*location\.replace\("https:\/\/clientes\.[^<]*<\/script>/i, ''); if (/puente\.js["'?]/.test(html.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, ''))) return null;
  var J = function (o) { return JSON.stringify(o).replace(/</g, '\\u003c'); }, S = '<\/script>';
  var cab = (c ? '<base href="' + base + '">' : '') + '<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'; worker-src \'none\'; frame-src \'none\'">' + '<script src="' + aqui + 'visor-marco.js?v=3">' + S;
  if (x[8]) cab += '<template id="vp380-cinta"></template><script>window.VP380_CFG=' + J({ marco: 'visor', pantalla: x[1], pag: q[0], qs: qs, paso: x[8].trim(), base: aqui }) + S + '<script src="' + aqui + 'vp380.js?v=3.80">' + S;
  return { visor: 1, html: /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (m) { return m + cab; }) : cab + html, datos: ej, cfg: { ruta: aqui + q[0] + (qs ? '?' + qs : ''), viejo: !!x[8] } }; }
function vzAbre() { var f = document.getElementById('vz-f'), x = vzX(), n = ++VZ.n; if (!f) return; VZ.msg = null; VZ.listo = false; vzEst('Abriendo la pantalla…');
  var pag = x[7].replace(/^@c\//, '').split('?')[0], c = x[7].charAt(0) === '@';
  /* un marco nuevo cada vez: el anterior se va con todo lo suyo */
  var g = document.createElement('iframe'); g.id = 'vz-f'; g.title = x[1] + ', con datos inventados'; g.setAttribute('sandbox', 'allow-scripts allow-modals'); g.setAttribute('referrerpolicy', 'no-referrer'); g.src = 'visor.html?v=1'; f.replaceWith(g); vzMide();
  g.addEventListener('load', function () { if (n !== VZ.n || !VZ.listo) return; var t = VZ.eco = String(Math.random()); try { g.contentWindow.postMessage({ visor: 'eco', t: t }, '*'); } catch (e) {} setTimeout(function () { if (n === VZ.n && VZ.eco === t) { MK.aviso('Esa salida no se abre en el ejemplo'); vzAbre(); } }, 1500); });
  Promise.all([vzPide(VZ.html, (c ? '@' : '') + pag, (c ? vzCasa() : '') + pag + '?visor=' + Date.now()), vzEjemplos(x)]).then(function (r) { if (n !== VZ.n) return; var m = vzArma(x, r[0], r[1]); if (!m) return vzEst('Esta pantalla cambió y no se puede mostrar sin riesgo. Hay que actualizar el visor.', true); VZ.msg = m; vzManda(); }, function (e) { if (n === VZ.n) vzEst(sE(/fetch|network|load/i.test(e.message) ? 'No hay conexión para leer la pantalla.' : e.message), true); });
  setTimeout(function () { if (n === VZ.n && VZ.est && !VZ.mal) vzEst('Está tardando más de lo normal…', true); }, 15000); }
function vzManda() { var f = document.getElementById('vz-f'); if (!f || !VZ.msg || VZ.puerta !== f.contentWindow) return; f.contentWindow.postMessage(VZ.msg, '*'); VZ.msg = null; }
addEventListener('message', function (e) { var f = document.getElementById('vz-f'), m = e.data; if (!f || e.source !== f.contentWindow || !m || typeof m.visor !== 'string') return;
  if (m.visor === 'listo') { VZ.puerta = e.source; vzManda(); }
  else if (m.visor === 'pinta') { VZ.listo = true; vzEst(''); }
  else if (m.visor === 'eco') { if (m.t === VZ.eco) VZ.eco = ''; }
  else if (m.visor === 'nada') MK.aviso('Es un ejemplo: no se guarda ni se envía nada');
  else if (m.visor === 'sale') MK.aviso('Ese enlace no se abre en el ejemplo');
  else if (m.visor === 'esc') vzGrande(false); });
function vzEst(t, mal) { VZ.est = t; VZ.mal = !!mal; var d = document.getElementById('vz-e'); if (!d) return; d.classList.toggle('si', !!t); if (t) d.innerHTML = (mal ? '' : '<i class="gira"></i>') + '<span>' + t + '</span>' + (mal ? '<button type="button" class="btn" onclick="vzAbre()">Reintentar</button>' : ''); }

/* ── tamaño: la pantalla corre a su medida real y se achica para caber ── */
function vzMide() { var p = document.getElementById('vz-p'), f = document.getElementById('vz-f'), d = document.getElementById('vz-d'); if (!p || !f || !d) return; var T = VZ_T[VZ.v], g = d.classList.contains('gra'), cel = VZ.v === 'cel', mg = cel ? 22 : VZ.v === 'tab' ? 26 : 2, W = g ? innerWidth - (cel ? 40 : 32) : d.parentNode.clientWidth, H = g ? innerHeight - 96 : cel ? 700 : 9999, s = Math.min(1, (W - mg) / T[0], (H - (mg > 2 ? mg : 34)) / T[1]);
  f.style.width = T[0] + 'px'; f.style.height = T[1] + 'px'; f.style.transform = 'scale(' + s + ')'; p.style.width = Math.floor(T[0] * s) + 'px'; p.style.height = Math.floor(T[1] * s) + 'px'; }
addEventListener('resize', vzMide);
function vzGrande(si) { var d = document.getElementById('vz-d'), a = document.getElementById('vz-esc'); if (!d || d.classList.contains('gra') === si) return; d.classList.toggle('gra', si); a.classList.toggle('gra', si); document.documentElement.style.overflow = si ? 'hidden' : ''; vzMide(); vzCab(); var b = document.getElementById('vz-g'); if (b) b.focus(); }
addEventListener('keydown', function (e) { if (e.key === 'Escape') vzGrande(false); });

/* ── dibujar ── */
function vzTot() { var t = 0, h = 0; VZ_L.forEach(function (x) { x[6].split(',').forEach(function (v) { t++; if (VZ.ok[vzK(x, v)]) h++; }); }); return [h, t]; }
function vzMarca(x) { var L = x[6].split(',').map(function (v) { return VZ.ok[vzK(x, v)]; }); return L.some(function (o) { return o && o.m; }) ? 'am' : L.every(Boolean) ? 'ok' : ''; }
function vzTira() { var x = vzX(), n = vzTot(), P = VZ_L.filter(function (y) { return y[6].split(',').some(function (v) { var o = VZ.ok[vzK(y, v)]; return o && o.m; }); }).length;
  document.getElementById('vz-t').innerHTML = '<div class="vz-c"><div class="seg2" role="group" aria-label="De quién">' + [['c', 'Clientes'], ['d', 'Documentos'], ['e', 'Equipo']].map(function (g) { return '<button type="button" aria-pressed="' + (x[3] === g[0]) + '" onclick="vzG(\'' + g[0] + '\')">' + g[1] + '</button>'; }).join('') + '</div><span class="sp"></span>' + (P ? '<button type="button" class="btn" onclick="vzCopia()">Copiar lo que hay que mejorar</button>' : '') + '<div class="vz-n"><b>' + n[0] + '</b> de ' + n[1] + ' evaluadas<div class="pro"><i style="width:' + n[0] / n[1] * 100 + '%"></i></div></div></div>' +
    '<div class="vz-l" role="group" aria-label="Pantallas">' + VZ_L.map(function (y, i) { var k = vzMarca(y); return y[3] !== x[3] ? '' : '<button type="button" aria-pressed="' + (i === VZ.i) + '" onclick="vzI(' + i + ')">' + MK.ic(y[2], 20) + '<span>' + y[1] + '</span>' + (k ? '<i class="' + k + '" title="' + (k === 'ok' ? 'Evaluada' : 'Por mejorar') + '"></i>' : '') + '</button>'; }).join('') + '</div>';
  var o = document.querySelector('.vz-l [aria-pressed=true]'); if (o) { var p = o.parentNode; p.scrollLeft = o.offsetLeft - p.offsetLeft - (p.clientWidth - o.offsetWidth) / 2; } }
function vzCab() { var x = vzX(), g = document.getElementById('vz-d').classList.contains('gra'); document.getElementById('vz-b').innerHTML = '<div class="seg2" role="group" aria-label="Tamaño">' + ['cel', 'tab', 'pc'].filter(function (z) { return vzHay(x, z); }).map(function (z) { return '<button type="button" aria-pressed="' + (VZ.v === z) + '" onclick="vzV(\'' + z + '\')">' + VZ_N[z] + '</button>'; }).join('') + '</div><span class="sp"></span><button type="button" class="btn" onclick="vzAbre()">Volver a empezar</button><button type="button" class="btn" id="vz-g" onclick="vzGrande(' + !g + ')">' + (g ? 'Cerrar' : 'Ver grande') + '</button>'; }
function vzFicha() { var x = vzX(), k = vzK(), o = VZ.ok[k], E = VZ.ed[k], h = '<div class="card sg"><h3>' + x[1] + '</h3><p class="vz-q">La ve: <b>' + x[4].toLowerCase() + '</b></p><p class="vz-q">Le sirve para <b>' + x[5] + '</b></p></div>';
  if (o && !E) h += '<div class="card sg vz-r"><h3>' + (o.m ? 'Por mejorar' : 'Está bien') + '<span class="sp"></span>' + MK.tag(VZ_N[VZ.v], o.m ? 'warn' : 'ok') + '</h3>' + (o.m ? '<p class="vz-q">No convence en:</p><ul>' + VZ_C.filter(function (c, i) { return o.r[i] === 2; }).map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul><p class="vz-nt">' + sE(o.n) + '</p>' : '<p class="vz-q">Marcaste bien los cuatro puntos.</p>') + '<div class="sac"><span class="small muted">' + sE(o.f) + '</span><span class="sp"></span><button type="button" class="btn" onclick="vzOtra()">Evaluar otra vez</button></div></div>';
  else { E = E || {}; var f = VZ_C.filter(function (c, i) { return !E[i]; }).length, m = VZ_C.some(function (c, i) { return E[i] === 2; });
    h += '<div class="card sg"><h3>¿Cómo se ve?</h3>' + VZ_C.map(function (c, i) { return '<div class="vz-p"><span>' + c + '</span><div class="seg2 s" role="group" aria-label="' + c + '"><button type="button" class="b" aria-pressed="' + (E[i] === 1) + '" onclick="vzE(' + i + ',1)">Bien</button><button type="button" class="m" aria-pressed="' + (E[i] === 2) + '" onclick="vzE(' + i + ',2)">Mejorar</button></div></div>'; }).join('') +
      '<div class="vz-dep' + (m ? ' si' : '') + '"' + (m ? '' : ' inert') + '><div><label class="lb" for="vz-m">Qué habría que mejorar</label><textarea class="in" id="vz-m" rows="3" maxlength="600" oninput="VZ.ed[vzK()].n=this.value">' + sE(E.n || '') + '</textarea></div></div><div class="sac"><span class="sp"></span><button type="button" class="btn pri" onclick="vzOk()"' + (f ? ' disabled' : '') + '>' + (f === 4 ? 'Marca los cuatro puntos' : f ? 'Falta' + (f > 1 ? 'n ' : ' ') + f : 'Guardar evaluación') + '</button></div></div>'; }
  document.getElementById('vz-s').innerHTML = h + '<p class="small muted vz-pie">Es ' + (x[3] === 'd' ? 'el documento real' : 'la pantalla real') + ', tal como se usa hoy, con datos inventados. Puedes tocarla: nada se guarda ni se envía. La evaluación queda en este navegador.</p>'; }
function vzPinta() { vzTira(); vzCab(); vzFicha(); document.getElementById('vz-d').className = 'vz-d ' + VZ.v + (document.getElementById('vz-d').classList.contains('gra') ? ' gra' : ''); document.getElementById('vz-u').textContent = vzX()[1]; vzMide(); }
SVISTA.vis = function () { return MK.cabeza('Visor de pantallas', 'Lo que ven los clientes y el equipo, y los documentos que se entregan, sin usar la cuenta de nadie') + '<div id="vz"><div id="vz-t"></div><div class="vz-g"><div class="vz-esc" id="vz-esc"><div class="vz-b" id="vz-b"></div><div class="vz-m"><div class="vz-d cel" id="vz-d"><div class="vz-db"><i></i><i></i><i></i><span id="vz-u"></span></div><div class="vz-p0" id="vz-p"><iframe id="vz-f" title="Pantalla" sandbox="allow-scripts"></iframe><div class="vz-e" id="vz-e"></div></div></div></div></div><div id="vz-s"></div></div></div>'; };
function vzAnima() { var d = document.getElementById('vz-d'); if (!QUIETO && d && d.animate) d.animate([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
function vzI(i) { VZ.i = i; if (vzX()[3] === 'e') VZ.v = vzHay(vzX(), 'cel') && innerWidth < 761 && !vzHay(vzX(), 'tab') ? 'cel' : vzX()[6].split(',')[0]; else if (!vzHay(vzX(), VZ.v)) VZ.v = vzX()[6].split(',')[0]; vzPinta(); vzAnima(); vzAbre(); }
function vzG(g) { if (vzX()[3] !== g) vzI(VZ_L.findIndex(function (x) { return x[3] === g; })); }
function vzV(v) { if (v === VZ.v) return; VZ.v = v; vzPinta(); vzAnima(); vzAbre(); }
function vzE(i, n) { var E = VZ.ed[vzK()] = VZ.ed[vzK()] || {}; if (E[i] === n) delete E[i]; else E[i] = n; vzFicha(); }
function vzOtra() { var o = VZ.ok[vzK()]; VZ.ed[vzK()] = Object.assign({ n: o.n }, o.r); vzFicha(); }
function vzOk() { var k = vzK(), E = VZ.ed[k], m = VZ_C.some(function (c, i) { return E[i] === 2; }), n = String(E.n || '').trim(); if (m && !n) { MK.aviso('Escribe qué habría que mejorar'); document.getElementById('vz-m').focus(); return; } VZ.ok[k] = { m: m, n: m ? n : '', r: { 0: E[0], 1: E[1], 2: E[2], 3: E[3] }, f: new Date().toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' }) }; delete VZ.ed[k]; MK.aviso(vzGuarda() ? 'Evaluación guardada en este navegador' : 'Este navegador no dejó guardar la evaluación'); vzTira(); vzFicha(); }
function vzCopia() { var t = 'Pantallas por mejorar\n'; VZ_L.forEach(function (x) { x[6].split(',').forEach(function (v) { var o = VZ.ok[vzK(x, v)]; if (o && o.m) t += '\n' + x[1] + ' (' + VZ_N[v].toLowerCase() + ')\n' + VZ_C.filter(function (c, i) { return o.r[i] === 2; }).map(function (c) { return '- No cumple: ' + c.toLowerCase(); }).join('\n') + '\n- Nota: ' + o.n + '\n'; }); });
  var mal = function () { MK.aviso('El navegador no dejó copiar'); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { MK.aviso('Copiado. Ya lo puedes pegar en un mensaje'); }, mal); else mal(); }
/* el marco no se vuelve a dibujar cuando la pantalla del SOC se refresca sola */
(function () { var p0 = MK.op.pintar; MK.op.pintar = function (id) { if (id === 'vis' && SULT.pag === 'vis' && document.getElementById('vz')) return; if (id !== 'vis') { VZ.n++; document.documentElement.style.overflow = ''; } p0(id); if (id === 'vis' && document.getElementById('vz')) { VZ.v = vzHay(vzX(), VZ.v) ? VZ.v : vzX()[6].split(',')[0]; vzPinta(); vzAbre(); } }; if (MK.base && PIN && MK.seccion === 'vis') MK.repintar(); })();
