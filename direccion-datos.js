/* ═══ Dirección · los datos ═══ api 3.189
   Aquí solo va qué es cada indicador. Las cifras llegan del servidor (api_dirIndicadores); nada se escribe a mano.
   Lo que el servidor no tiene llega en null y la pantalla dice «sin dato». */
window.DATOS = (function () {
  var AREAS = [{"id": "fin", "n": "Finanzas", "i": "billete"}, {"id": "cob", "n": "Cobros", "i": "moneda"}, {"id": "mer", "n": "Mercadeo", "i": "maletin"}, {"id": "log", "n": "Logística", "i": "camion"}, {"id": "pla", "n": "Planta", "i": "planta"}, {"id": "cal", "n": "Calidad y seguridad", "i": "sello"}];
  var IND = [
    {"id":"ing","a":"fin","n":"Ingresos","u":"B/.","t":"sum","b":1,"m":"Finanzas › Utilidad","c":"Suma de las facturas del mes menos su ITBMS."},
    {"id":"uti","a":"fin","n":"Utilidad de operación","u":"B/.","t":"sum","b":1,"m":"Finanzas › Utilidad","c":"Ingresos − costo de los servicios − gastos de administración. Solo meses terminados."},
    {"id":"mar","a":"fin","n":"Margen de operación","u":"%","dec":1,"t":"raz","b":1,"m":"Finanzas › Utilidad","c":"Utilidad de operación ÷ ingresos."},
    {"id":"mas","a":"fin","n":"Margen de Sólidos","u":"%","dec":1,"t":"raz","b":1,"m":"Finanzas › Utilidad","c":"Utilidad de Sólidos ÷ ingresos de Sólidos."},
    {"id":"efe","a":"fin","n":"Efectivo en bancos","u":"B/.","t":"last","b":1,"m":"Finanzas › Flujo de caja","c":"Saldo anterior + entradas − salidas, contra el estado de cuenta."},
    {"id":"ckg","a":"fin","n":"Costo por kilo, Peligrosos","u":"B/.","dec":2,"t":"raz","b":-1,"m":"Finanzas › Utilidad","c":"Costos de Peligrosos con su parte de administración ÷ kilos recolectados."},
    {"id":"ven","a":"cob","n":"Cartera vencida","u":"B/.","t":"last","b":-1,"m":"Cobros › Cartera","c":"Saldo de las facturas con la fecha de pago pasada."},
    {"id":"v90","a":"cob","n":"Vencido a más de 90 días","u":"%","t":"last","b":-1,"m":"Cobros › Cartera","c":"Saldo con más de 90 días desde la factura ÷ cartera vencida."},
    {"id":"dso","a":"cob","n":"Período promedio de cobro","u":"días","t":"last","b":-1,"m":"Cobros › Cartera","c":"Promedio de los pagos de los últimos 90 días."},
    {"id":"cob","a":"cob","n":"Cobros recibidos","u":"B/.","t":"sum","b":1,"m":"Cobros › Facturas y pagos","c":"Suma de los pagos por su fecha."},
    {"id":"cli","a":"mer","n":"Clientes activos","u":"","t":"last","b":1,"m":"Mercadeo › Clientes","c":"Clientes activos en cartera."},
    {"id":"fir","a":"mer","n":"Contratos firmados","u":"","t":"sum","b":1,"m":"Mercadeo › Oportunidades","c":"Conteo por fecha de contrato."},
    {"id":"tas","a":"mer","n":"Tasa de cierre","u":"%","t":"avg","b":1,"m":"Mercadeo › Reportes","c":"Contratos firmados ÷ propuestas enviadas en el mes."},
    {"id":"xve","a":"mer","n":"Contratos por vencer en 30 días","u":"","t":"last","b":-1,"m":"Mercadeo › Clientes","c":"Clientes activos cuyo contrato vence en 30 días o menos."},
    {"id":"kgs","a":"log","n":"Kilos recolectados, Peligrosos","u":"kg","t":"sum","b":1,"m":"Logística › Cierre y análisis","c":"Suma de los recibos del período, sin traslados."},
    {"id":"ton","a":"log","n":"Toneladas, Sólidos","u":"t","t":"sum","b":1,"m":"Logística › Sólidos","c":"Suma del peso neto de los viajes al relleno."},
    {"id":"cbt","a":"log","n":"Cobertura de visitas","u":"%","t":"avg","b":1,"m":"Logística › Calendario","c":"Clientes visitados en el mes ÷ clientes activos."},
    {"id":"atr","a":"log","n":"Clientes pasados de su fecha","u":"","t":"last","b":-1,"m":"Logística › Clientes","c":"Clientes activos con días de atraso."},
    {"id":"kml","a":"log","n":"Rendimiento de la flota","u":"km/L","dec":1,"t":"avg","b":1,"m":"Logística › Combustible","c":"Kilómetros recorridos ÷ litros cargados."},
    {"id":"kkm","a":"log","n":"Kilos por kilómetro","u":"kg","dec":1,"t":"avg","b":1,"m":"Logística › Cierre y análisis","c":"Kilos recolectados ÷ kilómetros de las jornadas."},
    {"id":"tra","a":"pla","n":"Kilos tratados","u":"kg","t":"sum","b":1,"m":"Planta › Ciclos","c":"Suma de los ciclos terminados."},
    {"id":"mer","a":"pla","n":"Merma","u":"%","dec":1,"t":"avg","b":-1,"m":"Planta › Salida","c":"(Kilos de planta − kilos del destino) ÷ kilos de planta."},
    {"id":"cic","a":"pla","n":"Ciclos no conformes","u":"","t":"sum","b":-1,"m":"Planta › Ciclos","c":"Ciclos por debajo de la temperatura o del tiempo de la receta."},
    {"id":"act","a":"pla","n":"Kilos sin acta de entrega","u":"kg","t":"last","b":-1,"m":"Planta › Salida","c":"Recolecciones que todavía no tienen acta de entrega en la planta."},
    {"id":"mto","a":"pla","n":"Mantenimientos vencidos","u":"","t":"last","b":-1,"m":"Planta › Mantenimiento","c":"Último mantenimiento de cada equipo con su próxima fecha ya pasada."},
    {"id":"sat","a":"cal","n":"Satisfacción de clientes","u":"de 5","dec":1,"t":"avg","b":1,"m":"Mercadeo › Encuestas","c":"Promedio de las respuestas del período."},
    {"id":"nps","a":"cal","n":"Recomendación (NPS)","u":"","t":"avg","b":1,"m":"Mercadeo › Encuestas","c":"% de promotores − % de detractores."},
    {"id":"iso","a":"cal","n":"Avance ISO 9001","u":"%","t":"last","b":1,"m":"Sistema de gestión › Calidad","c":"Mitad por etapas cumplidas y mitad por documentos listos."},
    {"id":"acc","a":"cal","n":"Accidentes con incapacidad","u":"","t":"sum","b":-1,"m":"Sistema de gestión › Seguridad","c":"Reportes de lesión y choque con incapacidad."}
  ];
  var D = { AREAS: AREAS, IND: IND, MESES: [], AVANCE: 1, listo: false, error: '', pide: false, PEND: [], hoy: '' };
  D.llena = function (r) {
    D.MESES = r.meses; D.AVANCE = r.avance; D.hoy = r.hoy; D.PEND = r.pendientes || []; D.fallas = r.fallas || [];
    IND.forEach(function (x) { ['s', 'num', 'den', 'ref', 'refN', 'nRef', 'ok', 'ojo', 'd', 'det', 'dn', 'din', 'mayor', 'pct', 'viejo', 'falta', 'cerr'].forEach(function (k) { delete x[k]; }); Object.assign(x, r.ind[x.id] || {}); x.hay = !!r.ind[x.id]; if (r.falta && r.falta[x.id]) x.falta = r.falta[x.id]; x.cerr = (r.reservado || []).indexOf(x.id) >= 0; x.d = x.d || []; });
    D.listo = true; D.error = '';
  };
  D.trae = function () { if (D.pide) return; D.pide = true; MK.api('api_dirIndicadores', MK.pinUso()).then(function (r) { D.pide = false; if (!r || !r.ok) D.error = (r && r.error) || 'No se pudo leer.'; else { D.llena(r); if (window.EcoReintento) EcoReintento.bien(); } D.solo = false; MK.repintar(); if (window.cuentaModulo) cuentaModulo(); }, function () { D.pide = false; D.error = 'Sin conexión con el servidor.'; D.solo = true; MK.repintar(); }); };
  return D;
})();
