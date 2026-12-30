/* ═══ Planta · lo que la pantalla necesita antes de recibir los datos ═══
   La fecha de Panamá, los textos de los meses y lo fijo de cada equipo. Ningún dato de la operación vive aquí. */
(function () {
  var M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var pan = function () { var p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Panama', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return { f: p.year + '-' + p.month + '-' + p.day, h: (p.hour % 24) * 60 + +p.minute }; };
  var H = pan(), HOY = H.f, P = HOY.slice(0, 7), mn = +HOY.slice(5, 7), dh = +HOY.slice(8), dm = new Date(Date.UTC(+HOY.slice(0, 4), mn, 0)).getUTCDate(), may = function (t) { return t[0].toUpperCase() + t.slice(1); }, mes = function (k, c) { var t = M[(k + 23) % 12]; return c ? may(t) : t; };
  var vacio = function () { return { now: pan().h, abre: { zona: 0 }, recibido: 0, ciclos: [], viajes: [], actas: [], archivo: [], faltan: [], equipos: [], servicios: [], insumos: ['Vial Attest', 'Gas LP', 'ACPM (diésel)', 'Cilindro del montacargas', 'Agua'].map(function (n) { return { n: n, q: 0, min: 0, al: 0, can: 0, u: '', p: 0, g: 0, m1: 0 }; }), consumos: [], pedidos: [], meses: [], hecho: [], aguaMed: 0, aguaMes: 0, horoEle: 0, horoMes: 0, hermetica: true, revision: null, vialMes: '', tanque: '', fallas: [], rondas: [], ron: { i: 0, res: {}, fin: null }, camino: [], arm: null, carros: [], vac: [], bio: { cada: 30, act: null, P: [], base: HOY }, hor: { tri: 0, mon: 0, cal: 0, aut: 0, com: 0 }, dia: { a: null, z: null }, dias: {}, ext: {}, us: [], mol: [], lec: [{ f: HOY, h: 0, g: 0, a: 0, d: 0, rg: 0, rd: 0 }], recs: [], on: {}, cap: {}, camiones: [], conductores: [], sem: 's0' }; };
  window.PLD = {
    HOY: HOY, P: P, A: HOY.slice(0, 4), MN: mn, DH: dh, DM: dm, MC: M[mn - 1].slice(0, 3), margen: 15, objetivo: 800, receta: { temperatura: 137, minutos: 56 }, tanqueEle: 47.5, topes: {}, QR: {}, pan: pan, vacio: vacio, semilla: vacio, nuevo: function (s) { return s; },
    mes: function (c) { return mes(mn, c); }, mesA: function (c) { return mes(mn - 1, c); }, dia: function (n) { return new Date(Date.parse(HOY + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); },
    larga: function () { return DS[new Date(HOY + 'T12:00:00Z').getUTCDay()] + ' ' + dh + ' de ' + M[mn - 1]; }, M4: function () { return [3, 2, 1, 0].map(function (k) { return mes(mn - k + 12).slice(0, 3); }); },
    EJE: function () { var L = [1, 8, 15, 22, 29].filter(function (d) { return d <= dm && Math.abs(d - dh) > 2; }).map(function (d) { return [d, d === 1 ? '1 ' + M[0 + mn - 1].slice(0, 3) : String(d)]; }); L.push([dh, 'Hoy']); return L; },
    sumi: { 'Gas LP': { t: 'Gas de la caldera', i: 'fuego', eq: 'cal', c0: 250, un: 'galones', pc: 1, k: 'g', s: 'gas' }, 'ACPM (diésel)': { t: 'Diésel', i: 'rayo', eq: 'ele', c0: 47.5, un: 'galones', pc: 0, k: 'd', s: 'diesel' }, 'Agua': { t: 'Agua', i: 'gota', eq: 'cal', c0: 10000, un: 'litros', pc: 1, k: 'a', s: 'agua' }, 'Cilindro del montacargas': { t: 'Gas del montacargas', i: 'camion', eq: 'mon', c0: 0, un: 'cilindros', pc: 0, s: 'cilindro' } }
  };
  Object.keys(PLD.sumi).forEach(function (n) { Object.defineProperty(PLD.sumi[n], 'cap', { get: function () { var C = window.PN && PN.S && PN.S.cap; return C && C[n] || PLD.sumi[n].c0; } }); });
  /* ── lo fijo de cada equipo: su código, qué se mira en la ronda y sus fotos ── */
  PLD.EQ = {
    aut: { n: 'Autoclave', i: 'fuego', cod: 'EQ-AUT-01', uso: ['Ciclos en el contador', 'ciclos'], ro: ['Empaque de la puerta sin cortes', 'Manómetros en cero con la puerta abierta', 'Torre de luces encendida'], fo: [['aut', 'Puerta y cuerpo'], ['aut2', 'Cuerpo, desde atrás'], ['pan', 'Pantalla de control']] },
    cal: { n: 'Caldera', i: 'termometro', cod: 'EQ-CAL-01', ro: ['Nivel de agua a la vista en el visor', 'Ninguna luz roja en el tablero', 'Sin olor a gas ni fugas de vapor'], fo: [['cal', 'Frente y quemador'], ['cal2', 'Tablero'], ['gas', 'Tanque de gas']] },
    ele: { n: 'Planta eléctrica', i: 'tanque', cod: 'EQ-ELE-01', uso: ['Horómetro', 'h'], ro: ['Diésel suficiente en el tanque', 'Sin goteo de aceite ni de diésel', 'Llave de la jaula en su lugar'], fo: [['ele', 'En su jaula']] },
    tri: { n: 'Triturador', i: 'ajustes', cod: 'EQ-TRI-01', uso: ['Horas de triturado en el mes', 'h'], ro: ['Tolva vacía y sin restos', 'Guardas y parada de emergencia puestas', 'Sin cables sueltos'], fo: [['tri', 'Tolva y cuchillas']] },
    bas: { n: 'Báscula', i: 'balanza', cod: 'EQ-BAS-01', ro: ['Plataforma vacía y limpia', 'La pantalla marca cero', 'Cable y enchufe en buen estado'], fo: [['bas', 'Plataforma'], ['bas2', 'Pantalla en la pared']] },
    com: { n: 'Compresor', i: 'ajustes', cod: 'EQ-COM-01', ro: ['Presión dentro de lo normal', 'Sin fugas de aire', 'Agua del tanque drenada'], fo: [['com', 'Tanque y motor']] },
    mon: { n: 'Montacargas', i: 'camion', cod: 'EQ-MON-01', ro: ['Frenos y bocina', 'Luces', 'Horquillas sin golpes ni grietas'], fo: [['mon', 'De lado']] },
    hid: { n: 'Hidrolavadora', i: 'gota', cod: 'EQ-HID-01', ro: ['Manguera sin grietas', 'Cable y enchufe en buen estado'], fo: [] },
    inc: { n: 'Incubadora', i: 'matraz', cod: 'EQ-INC-01', ro: ['Marca entre 54 y 58 °C', 'Enchufada y en una mesa firme'], fo: [] }
  };
})();
