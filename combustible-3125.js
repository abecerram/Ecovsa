(function () {
  'use strict';
  let vista = 'consumo', medida = 'monto', seleccion = '', placa = '', editando = false;
  let contexto = '';
  const dinero = v => 'B/. ' + caF_(v, 2);
  const litros = v => caF_(v, 2) + ' L';
  const km = v => caF_(v, Number.isInteger(v) ? 0 : 1) + ' km';
  const dia = f => f ? caDia_(f) : '—';
  const suma = (datos, campo) => datos.reduce((s, d) => s + (Number(d[campo]) || 0), 0);

  function agrupar(lista, campo) {
    const grupos = new Map();
    for (const d of lista) {
      if (!grupos.has(d[campo])) grupos.set(d[campo], []);
      grupos.get(d[campo]).push(d);
    }
    return [...grupos];
  }

  function boton(accion, valor, texto, activo) {
    const presionado = activo == null ? '' : ' aria-pressed="' + activo + '"';
    return '<button type="button" class="pl-btn" data-fuel="' + accion + '" data-valor="' + esc(valor) + '"' + presionado + '>' + esc(texto) + '</button>';
  }

  function metricas(datos,clase='') {
    return '<dl class="fu3125-metricas '+clase+'">' + datos.map(([t,v]) => '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>';
  }

  function balance(r) {
    if (r.diferencia === null) return '—';
    if (r.diferencia === 0) return caPill_('En meta', 'v');
    return caPill_(litros(Math.abs(r.diferencia)) + (r.diferencia > 0 ? ' más' : ' menos'), r.diferencia > 0 ? 'a' : 'v');
  }

  function form(r) {
    const m = r.medicion || {};
    return '<form class="fu3125-form" data-fuel-form><label>Litros consumidos medidos<input required name="litros" type="number" min=".01" max="10000" step=".01" value="' + esc(m.litros ?? '') + '"></label>' +
      '<label>Meta de esta ruta (km/L, opcional)<input name="meta" type="number" min=".01" max="100" step=".01" value="' + esc(m.meta ?? '') + '"></label>' +
      '<label>Fuente de la medición<input required name="referencia" maxlength="140" minlength="3" value="' + esc(m.referencia || '') + '" placeholder="Referencia del medidor o del reporte"></label>' +
      '<div class="fu3125-acciones"><button type="submit" class="pl-btn a">Guardar medición</button>' + boton('cancelar', '', 'Cancelar') + '</div>' +
      '<p class="ca-nota" role="status" data-fuel-aviso></p></form>';
  }

  function detalleRuta(r, dato) {
    if (!r) return '';
    const medicion = r.medicion;
    const accion = dato.puedeMedir && r.km !== null && r.vehiculo && !editando
      ? boton('editar', '', medicion ? 'Editar medición' : 'Registrar medición') : '';
    return '<section class="fu3125-detalle"><div class="fu3125-cab"><h3>' + esc(r.vehiculo || r.rutaId) + ' · ' + esc(dia(r.fecha)) + '</h3>' +
      '<div class="fu3125-acciones">' + accion + boton('cerrar-ruta', '', 'Cerrar ruta') + '</div></div>' +
      '<p class="ca-nota">' + esc([r.conductor, r.salida && r.llegada && r.salida + '–' + r.llegada, r.fuenteKm].filter(Boolean).join(' · ')) + '</p>' +
      metricas([['Recorrido',r.km===null?'—':km(r.km)],['Consumo medido',medicion?litros(medicion.litros):'Sin medición directa'],
        ['Consumo estimado',r.estimacion?.litros!=null?litros(r.estimacion.litros):'—'],['Cobertura estimada',r.estimacion?caF_(r.estimacion.cobertura,1)+'%':'—']]) +
      (r.estimacion?'<p class="ca-nota">'+esc(r.estimacion.motivo || 'Estimación por km entre cargas completas; no es una medición directa de esta ruta.')+'</p>':'') +
      (r.estimacion?.ciclos?.length?'<p class="ca-nota">Ciclos de referencia: '+r.estimacion.ciclos.map(c=>esc(dia(c.desde)+' a '+dia(c.hasta))+' · '+caF_(c.rendimiento,2)+' km/L'+(c.tipo==='referencia'?' (referencia anterior)':'')).join(' · ')+'</p>':'') +
      (medicion ? '<p class="ca-nota">Fuente: ' + esc(medicion.referencia) + ' · registrado por ' + esc(medicion.por) + '</p>' : '') +
      (editando && dato.puedeMedir ? form(r) : '') + '</section>';
  }

  function consumoAnterior(dato) {
    const rutas = dato.rutas, medidos = rutas.filter(r => r.medicion && r.km !== null);
    const recorrido = suma(rutas,'km'), kmMedidos = suma(medidos,'km');
    const usados = medidos.reduce((s,r) => s + r.medicion.litros, 0);
    const filas = rutas.map(r => [
      boton('ruta',r.rutaId,[r.conductor, r.salida].filter(Boolean).join(' · ') || r.rutaId,seleccion === r.rutaId), esc(dia(r.fecha)),
      esc(r.vehiculo || '—'), r.km === null ? '—' : km(r.km),
      r.medicion ? litros(r.medicion.litros) : caPill_('Sin medición','a'),
      r.rendimiento === null ? '—' : caF_(r.rendimiento,2) + ' km/L', balance(r)
    ]);
    const ciclos = dato.ciclos.map(c => [esc(c.vehiculo),esc(dia(c.desde)),esc(dia(c.hasta)),
      c.km===null?'—':km(c.km),c.litros===null?'—':litros(c.litros),c.rendimiento===null?'—':caF_(c.rendimiento,2)+' km/L',
      { fuera:'Empezó antes del rango', medible:'Ciclo completo', inconsistente:'Revisar odómetro' }[c.estado] || '—']);
    return metricas([['Kilómetros recorridos',rutas.some(r=>r.km!==null)?km(recorrido):'—'],['Consumo medido',medidos.length?litros(usados):'—'],
      ['Rendimiento medido',usados?caF_(kmMedidos/usados,2)+' km/L':'—'],['Rutas con medición',medidos.length+' de '+rutas.length]]) +
      '<div class="fu3125-cab"><h3>Rendimiento por ruta</h3><span class="ca-nota">' + km(kmMedidos) + ' con medición de combustible</span></div>' +
      '<p class="ca-nota">El balance compara lo medido con la meta del mismo vehículo en un recorrido comparable.</p>' +
      (filas.length ? caTabla_(['Ruta','Fecha','Vehículo','Recorrido','Consumo','Rendimiento','Frente a su meta'],filas) :
        '<p class="ca-nota">Sin rutas cerradas en este período.</p>') +
      detalleRuta(rutas.find(r=>r.rutaId===seleccion),dato) +
      '<details><summary>Ciclos de tanque por vehículo</summary><p class="ca-nota">El ciclo requiere dos llenados completos confirmados dentro del rango. Incluye las cargas parciales entre ambos llenados.</p>' +
      (ciclos.length ? caTabla_(['Vehículo','Inicio','Cierre','Distancia','Consumo','Rendimiento','Medición'],ciclos) :
        '<p class="ca-nota">Sin cierres de ciclos confirmados en este período.</p>') + '</details>';
  }

  function consumoAnterior3128(dato) {
    if (!dato.resumen) return consumoAnterior(dato);
    const rutas=dato.rutas,s=dato.resumen;
    const cobertura=e=>e&&e.kmCubiertos>0?caF_(e.cobertura,1)+'% de los km'+(e.completa?'':' · parcial'):'Sin cobertura';
    const filas=rutas.map(r=>{
      const e=r.estimacion,med=r.medicion;
      return [boton('ruta',r.rutaId,[r.conductor,r.salida].filter(Boolean).join(' · ')||r.rutaId,seleccion===r.rutaId),esc(dia(r.fecha)),esc(r.vehiculo||'—'),r.km===null?'—':km(r.km),
        med?litros(med.litros)+' '+caPill_('Medido','v'):e?.litros!=null?litros(e.litros)+' '+caPill_('Estimado','i'):'—',
        r.rendimiento===null?'—':caF_(r.rendimiento,2)+' km/L'+(!med?' <small>estimado</small>':''),
        med?esc(med.referencia):e?.litros!=null?esc(cobertura(e)+(e.kmReferencia>0?' · usa ciclo anterior como referencia':'')):esc(e?.motivo||'Sin datos válidos')];
    });
    const diarios=dato.dias.map(d=>[esc(dia(d.fecha)),esc(d.vehiculo),km(d.km),d.litros===null?'—':litros(d.litros),d.km?caF_(d.kmCubiertos/d.km*100,1)+'%':'—',esc(d.motivos.join(' · ')||(d.kmReferencia?'Último ciclo válido como referencia · estimado':'Ciclo que cubre el tramo · estimado'))]);
    const ciclos=dato.ciclos.map(c=>[esc(c.vehiculo),esc(dia(c.desde)),esc(dia(c.hasta)),c.km===null?'—':km(c.km),c.litros===null?'—':litros(c.litros),c.rendimiento===null?'—':caF_(c.rendimiento,2)+' km/L',esc(c.motivo||'Carga completa por regla operativa')]);
    const medidos=rutas.filter(r=>r.medicion),litrosMedidos=medidos.reduce((a,r)=>a+r.medicion.litros,0);
    return metricas([['Recorrido registrado',s.jornadas?km(s.km):'—'],['Consumo estimado',s.litrosEstimados===null?'—':litros(s.litrosEstimados)],
      ['Rendimiento entre cargas',s.rendimientoCiclos===null?'—':caF_(s.rendimientoCiclos,2)+' km/L'],['Cobertura por km',s.km?caF_(s.cobertura,1)+'%':'—']])+
      '<p class="ca-nota">Cada carga deja el tanque lleno. El consumo es estimado por kilómetros usando el ciclo correspondiente o el último ciclo válido de referencia; las compras del período se consultan por separado.</p>'+
      '<p class="ca-nota">'+km(s.kmCubiertos)+' con referencia de '+km(s.km)+' · '+s.jornadasConEstimacion+' de '+s.jornadas+' jornadas con estimación · '+s.ciclosValidos+' ciclos válidos'+(s.ciclosDescartados?' · '+s.ciclosDescartados+' para revisar':'')+'.'+(s.kmReferencia?' '+km(s.kmReferencia)+' estimados usando un ciclo anterior.':'')+(s.litrosEstimados===null?' No hay un ciclo válido aplicable a estas jornadas.':'')+'</p>'+
      (medidos.length?'<p class="ca-nota">Mediciones directas de rutas: '+litros(litrosMedidos)+' en '+medidos.length+' rutas. Se muestran como mediciones y no se suman otra vez al consumo diario estimado.</p>':'')+
      '<h3>Consumo diario estimado</h3>'+(diarios.length?caTabla_(['Fecha','Vehículo','Recorrido','Consumo estimado','Cobertura km','Referencia'],diarios):'<p class="ca-nota">Sin jornadas cerradas en este período.</p>')+
      '<div class="fu3125-cab"><h3>Rendimiento por ruta</h3><span class="ca-nota">Mediciones y estimaciones identificadas por separado</span></div>'+
      (filas.length?caTabla_(['Ruta','Fecha','Vehículo','Recorrido','Consumo','Rendimiento','Origen y cobertura'],filas):'<p class="ca-nota">Sin rutas cerradas en este período.</p>')+
      detalleRuta(rutas.find(r=>r.rutaId===seleccion),dato)+
      '<details><summary>Ciclos de tanque por vehículo</summary><p class="ca-nota">Rendimiento = diferencia de odómetro ÷ litros repuestos en la carga de cierre. Se incluyen cargas anteriores o posteriores al filtro necesarias para cerrar los ciclos. Sus litros completos no se atribuyen al consumo del período.</p>'+
      (ciclos.length?caTabla_(['Vehículo','Inicio','Cierre','Distancia','Litros al cierre','Rendimiento del ciclo','Estado'],ciclos):'<p class="ca-nota">Sin ciclos que intersecten este período.</p>')+'</details>';
  }

  function consumo(dato) {
    if(!dato.recorridos)return consumoAnterior3128(dato);
    const s=dato.resumen,i=dato.integridadRecorridos;
    const valor=v=>v===null?'—':litros(v),importe=v=>v===null?'—':dinero(v);
    const filas=dato.recorridos.map(r=>{
      const rutas=r.rutas.map(x=>'<div class="fu3128-item"><b>'+esc('Ruta '+x.rutaId)+'</b> · '+esc(x.estado)+
        '<p>'+esc([x.salida,x.llegada].filter(Boolean).join('–')||'Sin horas de jornada')+' · '+(x.km===null?'Sin km':km(x.km))+'</p>'+
        '<p>'+(x.medicion?'Medido: '+litros(x.medicion.litros)+' · '+esc(x.medicion.referencia):x.estimacion?.litros!=null?'Estimado: '+litros(x.estimacion.litros):esc(x.estimacion?.motivo||'Sin consumo atribuible a esta ruta'))+'</p>'+
        '<p>Costo estimado de ruta: '+importe(x.costoEstimado?.monto??null)+'</p>'+
        (x.detalleDisponible?boton('ruta',x.rutaId,'Ver detalle de ruta',seleccion===x.rutaId):'')+'</div>').join('');
      const jornadas=r.jornadas.map(j=>'<div class="fu3128-item"><b>'+esc('Jornada '+j.jornadaId)+'</b> · '+(j.cerrada?'Cerrada':'Abierta')+
        '<p>'+esc([j.salida,j.llegada].filter(Boolean).join('–'))+' · '+(j.km===null?'Sin km':km(j.km))+' · Estimado: '+valor(j.estimacion.litros)+'</p><p>'+esc(j.estimacion.motivo||'Estimación por kilómetros entre cargas completas')+'</p></div>').join('');
      const identidad='<div class="fu3128-origen"><details><summary>'+esc(r.titulo)+'</summary><p>'+esc(r.conductor||'Sin conductor')+'</p>'+rutas+jornadas+'</details></div>';
      const consumo=r.litros===null?'—':litros(r.litros)+' '+caPill_(r.origen==='medido'?'Medido':r.conjunto?'Estimado conjunto':'Estimado',r.origen==='medido'?'v':'i');
      const estados=[...new Set(r.rutas.map(x=>x.estado))].join(' / ');
      const estado=(estados?estados+' · ':'')+(r.jornadas.length?(r.cobertura===null?'Cobertura no determinable':caF_(r.cobertura,1)+'% de km conocidos'+(r.completa?'':' · parcial')):'Sin jornada')+
        (r.motivos.length?' · '+r.motivos.join(' · '):'');
      return [esc(dia(r.fecha)),esc(r.vehiculo),identidad,r.km===null?'—':km(r.km),consumo,
        r.rendimiento===null?'—':caF_(r.rendimiento,2)+' km/L',importe(r.costoEstimado)+(r.costoEstimado!==null&&r.conjunto?'<small class="fu3127-nota">Del conjunto</small>':'')+(r.costoEstimado!==null&&r.origen==='medido'?'<small class="fu3127-nota">Sobre consumo estimado</small>':''),'<div class="fu3128-estado">'+esc(estado)+'</div>'];
    });
    const ciclos=dato.ciclos.map(c=>[esc(c.vehiculo),esc(dia(c.desde)),esc(dia(c.hasta)),c.km===null?'—':km(c.km),valor(c.litros),c.rendimiento===null?'—':caF_(c.rendimiento,2)+' km/L',esc(c.motivo||'Carga completa por regla operativa')]);
    return metricas([['Recorrido registrado',s.jornadas?km(s.km):'—'],['Consumo estimado',valor(s.litrosEstimados)],['Rendimiento entre cargas',s.rendimientoCiclos===null?'—':caF_(s.rendimientoCiclos,2)+' km/L'],['Cobertura por km',s.km?caF_(s.cobertura,1)+'%':'—']])+
      '<h3>Recorridos · consumo, rendimiento y costo</h3><p class="ca-nota">'+i.rutas+' rutas publicadas y '+i.jornadas+' jornadas en '+i.filas+' filas. '+i.jornadasSinRuta+' jornadas sin ruta asociada; '+i.rutasSinJornada+' rutas sin jornada.</p>'+
      '<p class="ca-nota">Cada conjunto se muestra una sola vez. Abre la identificación para ver sus rutas y jornadas. Las estimaciones por kilómetros se distinguen de las mediciones directas; las compras se consultan por separado.</p>'+
      (filas.length?caTabla_(['Fecha','Vehículo','Ruta / recorrido','Kilómetros','Consumo','Rendimiento','Costo estimado','Estado y cobertura'],filas):'<p class="ca-nota">Sin rutas ni jornadas registradas en este período.</p>')+
      detalleRuta(dato.rutas.find(r=>r.rutaId===seleccion),dato)+
      '<details><summary>Ciclos de referencia por vehículo</summary><p class="ca-nota">Datos de referencia: sus litros completos no se suman de nuevo a los recorridos.</p>'+
      (ciclos.length?caTabla_(['Vehículo','Inicio','Cierre','Distancia','Litros al cierre','Rendimiento','Estado'],ciclos):'<p class="ca-nota">Sin ciclos de referencia.</p>')+'</details>';
  }

  function compras(dato, f) {
    const costo=dato.costoRutaPromedio;
    const promedio=costo?.promedio;
    const nota=promedio==null?'Sin rutas con datos suficientes en este período.':
      'Promedio de '+costo.rutasCalculables+' rutas calculables. '+costo.rutasExcluidas+' fuera por falta de datos.';
    const valorCosto=(promedio==null?'—':dinero(promedio))+'<small class="fu3127-nota">'+esc(nota)+'</small>';
    const lista = dato.compras;
    const dias = agrupar(lista,'fecha').reverse();
    const serie = dias.map(([fecha,filas]) => [dia(fecha),suma(filas,medida)]);
    const maximo = Math.max(1,...serie.map(p=>p[1]));
    const formato = medida==='monto'?dinero:litros;
    const barras = serie.map(([fecha,v]) => '<div class="fu3125-bar"><span>' + esc(fecha) + '</span><span aria-hidden="true"><i style="width:' +
      Math.max(0,v/maximo*100) + '%"></i></span><b>' + formato(v) + '</b></div>').join('');
    const veh = agrupar(lista,'placa').sort((a,b)=>suma(b[1],'monto')-suma(a[1],'monto'));
    const filas = veh.map(([p,l])=>[boton('placa',p,l[0].vehiculo,placa===p),dinero(suma(l,'monto')),litros(suma(l,'litros')),l.length]);
    const historial = lista.filter(c=>c.placa===placa);
    const historico = historial.length ? '<section class="fu3125-detalle"><div class="fu3125-cab"><h3>Cargas · ' + esc(historial[0].vehiculo) + '</h3>' +
      boton('cerrar-placa','','Cerrar detalle') + '</div>' + caTabla_(['Fecha','Estación','Odómetro','Litros','Importe','Precio/L'],
        historial.map(c=>[esc(dia(c.fecha)),esc(c.estacion||'—'),c.km?km(c.km):'—',litros(c.litros),dinero(c.monto),c.litros>0?dinero(c.monto/c.litros):'—'])) + '</section>' : '';
    return metricas([['Importe',dinero(f.monto)],['Litros comprados',litros(f.litros)],['Cargas',f.cargas],['Precio por litro',f.litros>0?dinero(f.monto/f.litros):'—'],['Costo estimado por ruta',valorCosto]],'fu3127-compras') +
      '<p class="ca-nota">Promedio de rutas cerradas con cobertura completa. Cada costo usa litros estimados y el precio ponderado del vehículo en las cargas que cierran sus ciclos de referencia; estas cargas pueden estar fuera del rango.</p>' +
      '<div class="fu3125-dos"><section><div class="fu3125-cab"><h3>Días con carga</h3><div class="fu3125-acciones">' +
      boton('medida','monto','Gasto',medida==='monto') + boton('medida','litros','Litros',medida==='litros') + '</div></div><div class="fu3125-barras">' +
      (barras || '<p class="ca-nota">Sin cargas registradas en este período.</p>') +
      '</div></section><section><h3>Compras por vehículo</h3>' + (filas.length ? caTabla_(['Vehículo','Importe','Litros','Cargas'],filas) :
        '<p class="ca-nota">Sin compras en este período.</p>') + '</section></div>' + historico;
  }

  function render(d) {
    const llave = d.desde + '|' + d.hasta;
    if (contexto !== llave) { contexto=llave; seleccion=''; placa=''; editando=false; }
    return '<section id="fu3125" class="ca-c"><header class="fu3125-cab"><h2>Combustible</h2><div class="fu3125-acciones" role="group" aria-label="Vista de combustible">' +
      boton('vista','compras','Compras',vista==='compras') + boton('vista','consumo','Consumo y rendimiento',vista==='consumo') +
      '</div></header>' + (vista==='compras' ? compras(d.combustibleDetalle,d.kpi.combustible) : consumo(d.combustibleDetalle)) + '</section>';
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('#fu3125 [data-fuel]');
    if (!b) return;
    const { fuel, valor } = b.dataset;
    const ref = document.activeElement === b;
    if (fuel==='vista') { vista=valor; editando=false; }
    else if (fuel==='medida') medida=valor;
    else if (fuel==='ruta') { seleccion=seleccion===valor?'':valor; editando=false; }
    else if (fuel==='placa') placa=placa===valor?'':valor;
    else if (fuel==='cerrar-ruta') { seleccion=''; editando=false; }
    else if (fuel==='cerrar-placa') placa='';
    else if (fuel==='editar' || fuel==='cancelar') editando=fuel==='editar';
    caPintar_();
    if (editando) document.querySelector('#fu3125 input[name="litros"]')?.focus({preventScroll:true});
    else if (ref) [...document.querySelectorAll('#fu3125 [data-fuel]')].find(x=>x.dataset.fuel===fuel && x.dataset.valor===valor)?.focus({preventScroll:true});
    if (fuel === 'ruta' || fuel === 'placa') document.querySelector('#fu3125 .fu3125-detalle')?.scrollIntoView({block:'nearest',behavior:'instant'});
  });

  document.addEventListener('submit', e => {
    const formulario = e.target.closest('#fu3125 [data-fuel-form]');
    if (!formulario) return;
    e.preventDefault();
    const r = CA.d.combustibleDetalle.rutas.find(x=>x.rutaId===seleccion);
    const guardar = formulario.querySelector('[type=submit]');
    if (!r || guardar.disabled) return;
    guardar.disabled = true;
    const aviso = formulario.querySelector('[data-fuel-aviso]');
    aviso.textContent = 'Guardando…';
    const f = new FormData(formulario);
    const fallo = texto => { if(formulario.isConnected){ guardar.disabled=false; aviso.textContent=texto; } };
    google.script.run.withSuccessHandler(x => {
      if (!x?.ok) { fallo(x?.error || 'No se pudo guardar la medición.'); return; }
      if (formulario.isConnected) { editando=false; crCargar_(); }
    }).withFailureHandler(()=>fallo('Sin conexión. Puedes reintentar.')).api_combustibleMedirRuta(PIN,{
      rutaId:r.rutaId,fecha:r.fecha,litros:f.get('litros'),meta:f.get('meta'),referencia:f.get('referencia'),revision:r.medicion?.revision || 0
    });
  });
  window.Combustible3125 = { render };
})();
