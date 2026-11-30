(function () {
  'use strict';

  var opciones = { mes: 'Mes', trim: 'Trimestre actual', anio: 'Año actual', todo: 'Todo el registro', rango: 'Rango de fechas' };
  var dias = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function hoy() { return new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10); }

  function fechaValida(valor) {
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(valor) || valor.startsWith('0000-')) return false;
    var fecha = new Date(valor + 'T00:00:00Z');
    return !isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
  }

  function validar(periodo) {
    return (periodo.tipo === 'todo' && periodo.desde === '' || fechaValida(periodo.desde)) &&
      fechaValida(periodo.hasta) && periodo.desde <= periodo.hasta;
  }

  function resolver(tipo, campos, actual) {
    var mesActual = actual.slice(0, 7);
    var p = { tipo: tipo, mes: campos.mes || mesActual, desde: campos.desde, hasta: campos.hasta };
    if (tipo === 'mes') {
      if (!fechaValida(p.mes + '-01')) return null;
      var fin = new Date(p.mes + '-01T00:00:00Z');
      fin.setUTCMonth(fin.getUTCMonth() + 1, 0);
      p.desde = p.mes + '-01';
      p.hasta = fin.toISOString().slice(0, 10);
    } else if (tipo === 'trim') {
      var inicio = Math.floor((Number(mesActual.slice(5)) - 1) / 3) * 3 + 1;
      p.desde = actual.slice(0, 5) + String(inicio).padStart(2, '0') + '-01';
      p.hasta = actual;
    } else if (tipo === 'anio' || tipo === 'todo') {
      p.desde = tipo === 'anio' ? actual.slice(0, 4) + '-01-01' : '';
      p.hasta = actual;
    }
    return validar(p) ? p : null;
  }

  function fechaTexto(fecha) {
    return fecha.slice(8, 10) + '/' + fecha.slice(5, 7) + '/' + fecha.slice(0, 4);
  }

  function etiqueta(periodo) {
    if (periodo.tipo === 'mes') {
      return dias[Number(periodo.desde.slice(5, 7)) - 1] + ' de ' + periodo.desde.slice(0, 4);
    }
    return periodo.desde ? fechaTexto(periodo.desde) + ' al ' + fechaTexto(periodo.hasta) : 'Todo el registro hasta el ' + fechaTexto(periodo.hasta);
  }

  function parametros(periodo) {
    return new URLSearchParams({ modo: 'recepcion', tipo: periodo.tipo, desde: periodo.desde, hasta: periodo.hasta });
  }

  function desdeEnlace(query) {
    var tipo = Object.prototype.hasOwnProperty.call(opciones, query.tipo) ? query.tipo : 'rango';
    var p = { tipo: tipo, mes: (query.desde || '').slice(0, 7), desde: query.desde || '', hasta: query.hasta || '' };
    return validar(p) ? p : null;
  }

  function montar(contenedor, periodo, actual, aplicar) {
    contenedor.innerHTML = '<form class="recepcion-periodo">' +
      '<label><span id="recepcion-periodo-nombre">Periodo</span><select name="tipo" aria-labelledby="recepcion-periodo-nombre">' +
      Object.keys(opciones).map(function (tipo) { return '<option value="' + tipo + '">' + opciones[tipo] + '</option>'; }).join('') +
      '</select></label>' +
      '<label data-mes>Mes<input name="mes" type="month" pattern="[0-9]{4}-[0-9]{2}" placeholder="AAAA-MM"></label>' +
      '<label data-rango>Desde<input name="desde" type="date"></label>' +
      '<label data-rango>Hasta<input name="hasta" type="date"></label>' +
      '<button type="submit" class="btn">Aplicar</button>' +
      '<p class="recepcion-error" role="alert" hidden></p></form>';

    var form = contenedor.firstElementChild, campos = form.elements, error = form.querySelector('[role="alert"]');
    campos.tipo.value = periodo.tipo;
    campos.mes.value = periodo.mes || actual.slice(0, 7);
    campos.desde.value = periodo.desde || actual.slice(0, 8) + '01';
    campos.hasta.value = periodo.hasta || actual;

    function verCampos() {
      var esMes = campos.tipo.value === 'mes', esRango = campos.tipo.value === 'rango';
      form.querySelector('[data-mes]').hidden = !esMes;
      form.querySelectorAll('[data-rango]').forEach(function (label) { label.hidden = !esRango; });
      campos.mes.disabled = !esMes;
      campos.desde.disabled = !esRango;
      campos.hasta.disabled = !esRango;
      error.hidden = true;
    }
    campos.tipo.addEventListener('change', verCampos);
    form.addEventListener('input', function () { error.hidden = true; });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var elegido = resolver(campos.tipo.value, {
        mes: campos.mes.value, desde: campos.desde.value, hasta: campos.hasta.value
      }, actual);
      if (!elegido || campos.tipo.value === 'mes' && !campos.mes.value) {
        error.textContent = campos.tipo.value === 'mes' ? 'Elige un mes válido.' : 'Indica ambas fechas. Desde debe ser igual o anterior a Hasta.';
        error.hidden = false;
        return;
      }
      aplicar(elegido);
    });
    verCampos();
  }

  window.RecepcionPeriodo = { hoy: hoy, resolver: resolver, etiqueta: etiqueta, parametros: parametros, desdeEnlace: desdeEnlace, montar: montar, fechaTexto: fechaTexto };
})();
