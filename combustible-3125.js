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

  function metricas(datos) {
    return '<dl class="fu3125-metricas">' + datos.map(([t,v]) => '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>';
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
      metricas([['Recorrido',r.km===null?'—':km(r.km)],['Consumo medido',medicion?litros(medicion.litros):'—'],
        ['Meta de rendimiento',medicion?.meta?caF_(medicion.meta,2)+' km/L':'—'],['Litros esperados',r.esperado===null?'—':litros(r.esperado)]]) +
      (medicion ? '<p class="ca-nota">Fuente: ' + esc(medicion.referencia) + ' · registrado por ' + esc(medicion.por) + '</p>' : '') +
      (editando && dato.puedeMedir ? form(r) : '') + '</section>';
  }

  function consumo(dato) {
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

  function compras(dato, f) {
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
    return metricas([['Importe',dinero(f.monto)],['Litros comprados',litros(f.litros)],['Cargas',f.cargas],['Precio por litro',f.litros>0?dinero(f.monto/f.litros):'—']]) +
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
