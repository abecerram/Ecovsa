/* Descarga y envío de recibos desde la ficha corporativa de Logística. */
(function () {
  'use strict';

  const DIA = 86400000;
  const LIMITE_BUSQUEDA = 600;
  const LIMITE_ZIP = 0xffffffff;
  const LIMITE_PDF_CORREO = 2 * 1024 * 1024;
  const LIMITE_CORREO = 5 * 1024 * 1024;
  const envios = new Map();
  let sesion;
  const fechaLocal = new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const encoder = new TextEncoder();
  const tablaCRC = Uint32Array.from({ length: 256 }, (_, i) => {
    for (let bit = 0; bit < 8; bit++) i = (i >>> 1) ^ ((i & 1) ? 0xedb88320 : 0);
    return i;
  });

  function idSede(id) { return String(id ?? '').trim().replace(/^0+(?=\d)/, ''); }

  function nombreSeguro(nombre, alternativo) {
    const seguro = String(nombre ?? '').normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g, '-').trim()
      .slice(0, 100).replace(/[. ]+$/, '');
    if (!seguro) return alternativo;
    return /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(seguro) ? '_' + seguro : seguro;
  }

  function carpetasSede(sedes) {
    const carpetas = new Map(), usadas = new Set();
    for (const sede of sedes) {
      const id = idSede(sede.id);
      const base = nombreSeguro(sede.sucursal || sede.nombre, 'Sucursal ' + id);
      let carpeta = base, i = 1;
      while (usadas.has(carpeta.toLowerCase())) carpeta = base + ' (' + (++i) + ')';
      usadas.add(carpeta.toLowerCase());
      carpetas.set(id, carpeta);
    }
    return carpetas;
  }

  function fechaISO(ms) { return new Date(ms).toISOString().slice(0, 10); }

  function periodo(form) {
    if (form.elements.modo.value === 'mes') {
      const mes = form.elements.mes.value;
      if (!/^\d{4}-\d{2}$/.test(mes)) return null;
      const desde = mes + '-01';
      const fin = new Date(desde + 'T00:00:00Z');
      fin.setUTCMonth(fin.getUTCMonth() + 1, 0);
      return { desde, hasta: fechaISO(+fin), etiqueta: mes };
    }
    const { desde, hasta } = form.elements;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde.value) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta.value)) return null;
    if (desde.value > hasta.value) throw new Error('La fecha «Hasta» debe ser igual o posterior a «Desde».');
    return { desde: desde.value, hasta: hasta.value, etiqueta: desde.value + '_a_' + hasta.value };
  }

  async function buscar(canales, pin, fechas, carpetas, signal) {
    const pendientes = [[fechas.desde, fechas.hasta]], recibos = new Map();
    while (pendientes.length) {
      signal.throwIfAborted();
      const [desde, hasta] = pendientes.pop();
      const r = await canales.rpc('api_buscarRecibos', [pin, { desde, hasta, limite: LIMITE_BUSQUEDA }]);
      if (!Array.isArray(r.recibos)) throw new Error('La consulta de recibos devolvió datos incompletos.');
      if (r.truncado || r.total > r.recibos.length) {
        if (desde === hasta) throw new Error('La consulta del ' + desde + ' supera el límite diario del servidor.');
        const inicio = Date.parse(desde), fin = Date.parse(hasta);
        const mitad = inicio + Math.floor((fin - inicio) / DIA / 2) * DIA;
        pendientes.push([fechaISO(mitad + DIA), hasta], [desde, fechaISO(mitad)]);
        continue;
      }
      for (const fila of r.recibos) {
        if (!Object.hasOwn(fila, 'loteClienteId')) throw new Error('La consulta no identificó las sucursales de los recibos.');
        const carpeta = carpetas.get(idSede(fila.loteClienteId));
        const folio = String(fila.recibo ?? '').trim();
        if (carpeta && folio && fila.fecha >= desde && fila.fecha <= hasta && !recibos.has(folio)) {
          recibos.set(folio, { folio, fecha: fila.fecha, carpeta, sede: String(fila.loteClienteId), cuenta: fila.loteCuentaId || '' });
        }
      }
    }
    return [...recibos.values()];
  }

  function archivoBinario(longitud, campos32, campos16) {
    const datos = new DataView(new ArrayBuffer(longitud));
    for (const [posicion, valor] of campos32) datos.setUint32(posicion, valor, true);
    for (const [posicion, valor] of campos16) datos.setUint16(posicion, valor, true);
    return datos.buffer;
  }

  // Los PDF ya vienen comprimidos. ZIP almacena cada archivo con su CRC y el nombre en UTF-8.
  async function empaquetar(archivos, signal) {
    if (archivos.length >= 0xffff) throw new Error('Hay demasiados recibos para un ZIP. Elige un periodo más corto.');
    const cuerpo = [], directorio = [];
    let offset = 0, tamDirectorio = 0;
    for (const { ruta, fecha, blob } of archivos) {
      signal.throwIfAborted();
      const nombre = encoder.encode(ruta), tam = blob.size;
      const [anio, mes, dia] = fecha.split('-').map(Number);
      const fechaDOS = ((Math.min(2107, Math.max(1980, anio)) - 1980) << 9) | (mes << 5) | dia;
      const finLocal = offset + 30 + nombre.length + tam;
      tamDirectorio += 46 + nombre.length;
      if (finLocal + tamDirectorio + 22 >= LIMITE_ZIP) throw new Error('El ZIP es demasiado grande. Elige un periodo más corto.');
      let crc = 0xffffffff;
      for (const byte of new Uint8Array(await blob.arrayBuffer())) crc = (crc >>> 8) ^ tablaCRC[(crc ^ byte) & 0xff];
      crc = (crc ^ 0xffffffff) >>> 0;
      cuerpo.push(archivoBinario(30, [[0, 0x04034b50], [14, crc], [18, tam], [22, tam]],
        [[4, 20], [6, 0x800], [12, fechaDOS], [26, nombre.length]]), nombre, blob);
      directorio.push(archivoBinario(46, [[0, 0x02014b50], [16, crc], [20, tam], [24, tam], [42, offset]],
        [[4, 20], [6, 20], [8, 0x800], [14, fechaDOS], [28, nombre.length]]), nombre);
      offset = finLocal;
    }
    const fin = archivoBinario(22, [[0, 0x06054b50], [12, tamDirectorio], [16, offset]], [[8, archivos.length], [10, archivos.length]]);
    return new Blob([...cuerpo, ...directorio, fin], { type: 'application/zip' });
  }

  async function prepararPDF(canales, pin, recibos, signal, informar) {
    const archivos = [];
    const rutas = new Set();
    let hechos = 0;
    for (let i = 0; i < recibos.length; i += 4) {
      signal.throwIfAborted();
      const lote = await Promise.all(recibos.slice(i, i + 4).map(async recibo => {
        const { folio, fecha, carpeta } = recibo;
        const base = carpeta + '/' + fecha + ' - Recibo ' + nombreSeguro(folio, 'sin nombre');
        let ruta = base + '.pdf', ajuste = 1;
        while (rutas.has(ruta.toLowerCase())) ruta = base + ' (' + (++ajuste) + ').pdf';
        rutas.add(ruta.toLowerCase());
        try {
          const detalle = await canales.rpc('api_obtenerDetalleRecibo', [folio, '', pin]);
          signal.throwIfAborted();
          const { blob } = await canales.pdfCanonico(detalle.datos, detalle.empresa);
          signal.throwIfAborted();
          if (!(blob instanceof Blob) || !blob.size) throw new Error('PDF vacío');
          informar('Preparando PDF · ' + (++hechos) + ' de ' + recibos.length);
          return { ...recibo, ruta, blob };
        } catch {
          throw new Error('No se pudo preparar el recibo ' + folio + '. Vuelve a intentar la descarga.');
        }
      }));
      archivos.push(...lote);
    }
    return archivos;
  }

  function descargar(blob, nombre) {
    const url = URL.createObjectURL(blob), enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function cantidad(n, singular, plural) { return `${n} ${n === 1 ? singular : plural}`; }

  function lotesCorreo(archivos) {
    const agrupados = new Map();
    for (const archivo of archivos) {
      const { fecha, sede, cuenta, blob, folio } = archivo;
      if (blob.size > LIMITE_PDF_CORREO) throw new Error('El PDF del recibo ' + folio + ' supera los 2 MB admitidos por correo.');
      const clave = JSON.stringify([fecha, cuenta || sede]);
      if (!agrupados.has(clave)) agrupados.set(clave, []);
      agrupados.get(clave).push(archivo);
    }
    const lotes = [];
    for (const grupo of agrupados.values()) {
      let lote;
      for (const archivo of grupo) {
        if (!lote || lote.bytes + archivo.blob.size > LIMITE_CORREO) {
          lote = { fecha: archivo.fecha, cuenta: archivo.cuenta, sede: archivo.sede, adjuntos: [], bytes: 0 };
          lotes.push(lote);
        }
        lote.adjuntos.push(archivo);
        lote.bytes += archivo.blob.size;
      }
    }
    return lotes.sort((a, b) => a.fecha.localeCompare(b.fecha));
  }

  async function datosCorreo(plan, canales) {
    const lote = plan.lotes[plan.aceptados];
    const fecha = fechaLocal.format(new Date(lote.fecha + 'T00:00:00Z'));
    const parte = plan.lotes.length > 1 ? ` · ${plan.aceptados + 1} de ${plan.lotes.length}` : '';
    const asunto = `Recibos de recolección del ${fecha}${parte} · ECOVSA`;
    const texto = `Estimado equipo de ${plan.empresa}:\n\nAdjuntamos los recibos de recolección de desechos hospitalarios del ${fecha}.\n\n` +
      `Gracias por confiar en ECOVSA.\nTel. 310-2268 · info@ecovsa.com`;
    const recibos = [];
    for (const archivo of lote.adjuntos) recibos.push({ folio: archivo.folio, pdf: await canales.base64(archivo.blob) });
    const datos = { id: crypto.randomUUID(), para: plan.para, asunto, texto, sede: lote.sede, fecha: lote.fecha, recibos };
    if (lote.cuenta) datos.cuenta = lote.cuenta;
    return datos;
  }

  function abrir(boton, clave, sedes, hoy) {
    const empresa = sedes[0].empresa || sedes[0].nombre, carpetas = carpetasSede(sedes);
    const d = document.createElement('dialog');
    d.className = 'ce44-dialogo';
    d.setAttribute('aria-labelledby', 'ce44-descarga-titulo');
    d.innerHTML = `<div class="ce44-cabeza"><div><h2 id="ce44-descarga-titulo">Recibos de la empresa</h2><p data-empresa></p></div>
      <button type="button" class="ce44-cerrar" aria-label="Cerrar">×</button></div>
      <form data-periodo><fieldset class="ce44-filtros"><legend>Periodo de recolección</legend>
        <div class="ce44-modos">
          <label><input type="radio" name="modo" value="mes" checked autofocus><span>Mes completo</span></label>
          <label><input type="radio" name="modo" value="rango"><span>Rango de fechas</span></label>
        </div>
        <label class="ce44-fecha" data-mes>Mes<input type="month" name="mes" required></label>
        <div class="ce44-fechas" data-rango hidden>
          <label class="ce44-fecha">Desde<input type="date" name="desde" required disabled></label>
          <label class="ce44-fecha">Hasta<input type="date" name="hasta" required disabled></label>
        </div>
      </fieldset>
      <p class="ce44-ayuda">Los PDF del ZIP se organizan por sucursal. Para el correo podrás revisar los adjuntos y el destinatario.</p>
      <p class="ce44-estado" role="status" aria-live="polite"></p>
      <div class="ce44-pie"><button type="submit" class="ce44-secundario" name="accion" value="correo">Enviar por correo</button>
        <button type="submit" class="ce44-descarga" name="accion" value="zip">Descargar ZIP</button></div></form>
      <form data-correo hidden>
        <p class="ce44-resumen-correo" data-resumen></p>
        <label class="ce44-fecha">Correo de destino<input type="email" name="destino" placeholder="nombre@empresa.com" maxlength="254" required></label>
        <details class="ce44-adjuntos"><summary>Ver correos y adjuntos</summary><ol></ol></details>
        <p class="ce44-estado" role="status" aria-live="polite"></p>
        <div class="ce44-pie"><button type="button" class="ce44-secundario" data-volver>Volver al periodo</button>
          <button type="submit" class="ce44-descarga">Confirmar envío</button></div>
      </form>`;
    d.querySelector('[data-empresa]').textContent = empresa + ' · ' + sedes.length + ' sucursales';
    const form = d.querySelector('[data-periodo]'), filtros = form.querySelector('fieldset');
    const revisar = d.querySelector('[data-correo]'), destino = revisar.elements.destino;
    const estado = form.querySelector('[role="status"]'), acciones = [...form.querySelectorAll('[type="submit"]')];
    const [correo] = acciones, confirmar = revisar.querySelector('[type="submit"]'), cerrar = d.querySelector('.ce44-cerrar');
    const volver = revisar.querySelector('[data-volver]'), lista = revisar.querySelector('ol');
    const estadoCorreo = revisar.querySelector('[role="status"]');
    const { mes, desde, hasta } = form.elements;
    mes.value = hoy.slice(0, 7);
    desde.value = mes.value + '-01';
    hasta.value = hoy;
    let control, enviando = false, plan = envios.get(clave);
    const informar = (mensaje, error = false) => {
      if (!d.open || control?.signal.aborted) return;
      estado.textContent = mensaje;
      estado.classList.toggle('error', error);
    };
    form.addEventListener('change', () => {
      const porMes = form.elements.modo.value === 'mes';
      d.querySelector('[data-mes]').hidden = mes.disabled = !porMes;
      d.querySelector('[data-rango]').hidden = desde.disabled = hasta.disabled = porMes;
      informar('');
    });
    cerrar.addEventListener('click', () => {
      control?.abort();
      d.close();
    });
    d.addEventListener('cancel', ev => {
      if (enviando) ev.preventDefault();
      else control?.abort();
    });
    d.addEventListener('close', () => {
      control?.abort();
      d.remove();
      (boton.isConnected ? boton : document.querySelector('[data-ce44-descarga]'))?.focus();
    });

    function mostrarCorreo() {
      revisar.querySelector('[data-resumen]').textContent = plan.resumen;
      destino.value = plan.para || '';
      lista.replaceChildren(...plan.lotes.map(lote => {
        const item = document.createElement('li');
        const fecha = document.createElement('strong');
        fecha.textContent = fechaLocal.format(new Date(lote.fecha + 'T00:00:00Z'));
        const adjuntos = document.createElement('span');
        adjuntos.textContent = lote.adjuntos.map(a => 'Recibo ' + a.folio + ' · ' + a.carpeta).join(', ');
        item.append(fecha, adjuntos, document.createElement('small'));
        return item;
      }));
      form.hidden = true;
      revisar.hidden = false;
      pintarCorreo();
      (plan.para ? confirmar : destino).focus();
    }

    function pintarCorreo() {
      const terminado = plan.aceptados === plan.lotes.length;
      for (const [i, item] of Array.from(lista.children).entries()) {
        if (i < plan.aceptados) item.dataset.estado = 'Aceptado';
        else item.dataset.estado = i === plan.aceptados && plan.pendiente ? 'Por confirmar' : 'Pendiente';
        item.lastElementChild.textContent = item.dataset.estado;
      }
      const aceptados = `Correos aceptados: ${plan.aceptados} de ${plan.lotes.length}.`;
      estadoCorreo.textContent = terminado ? aceptados : [plan.mensaje, plan.aceptados ? aceptados : ''].filter(Boolean).join(' ');
      estadoCorreo.classList.toggle('error', Boolean(plan.error));
      destino.readOnly = enviando || Boolean(plan.para);
      cerrar.disabled = volver.disabled = enviando;
      confirmar.disabled = enviando || terminado;
      confirmar.textContent = enviando ? 'Enviando…' : terminado ? 'Envío aceptado' : plan.para ? 'Continuar envío' : 'Confirmar envío';
    }

    volver.addEventListener('click', () => {
      if ((!plan.pendiente && !plan.aceptados) || plan.aceptados === plan.lotes.length) {
        plan = null;
        envios.delete(clave);
      }
      revisar.hidden = true;
      form.hidden = false;
      correo.textContent = plan ? 'Continuar envío' : 'Enviar por correo';
      correo.focus();
    });

    revisar.addEventListener('submit', async ev => {
      ev.preventDefault();
      if (enviando || plan.aceptados === plan.lotes.length) return;
      const canales = window.RecibosCanales3107, pin = window.PIN;
      try {
        if (!pin || pin !== sesion || !window.c44On_()) throw new Error('La sesión cambió. Vuelve a abrir los recibos.');
        if (!plan.para) {
          const direcciones = canales.correos(destino.value);
          if (direcciones.length !== 1) throw new Error('Escribe un solo correo de destino.');
          plan.para = direcciones[0];
        }
        enviando = true;
        envios.set(clave, plan);
        plan.error = false;
        while (plan.aceptados < plan.lotes.length) {
          if (window.PIN !== pin) throw new Error('La sesión cambió.');
          plan.mensaje = `Enviando correo ${plan.aceptados + 1} de ${plan.lotes.length}…`;
          pintarCorreo();
          if (!plan.pendiente) plan.pendiente = await datosCorreo(plan, canales);
          if (window.PIN !== pin) throw new Error('La sesión cambió.');
          const resultado = await canales.rpc('api_recCorreoLote', [pin, plan.pendiente]);
          if (!resultado.aceptado) throw new Error('El servicio de correo aún no confirmó este envío.');
          plan.aceptados++;
          plan.pendiente = null;
        }
        envios.delete(clave);
      } catch (error) {
        plan.mensaje = error.message || 'No se pudo completar el envío.';
        plan.error = true;
      } finally {
        enviando = false;
        pintarCorreo();
      }
    });

    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      if (control) return;
      const porCorreo = ev.submitter?.value === 'correo';
      try {
        if (porCorreo && plan) { mostrarCorreo(); return; }
        const fechas = periodo(form);
        if (!fechas) throw new Error('Elige un periodo válido.');
        const pin = window.PIN, canales = window.RecibosCanales3107;
        if (!pin) throw new Error('Inicia sesión para descargar recibos.');
        if (!canales) throw new Error('Recarga la página para preparar los recibos.');
        control = new AbortController();
        const { signal } = control;
        filtros.disabled = true;
        acciones.forEach(b => b.disabled = true);
        informar('Buscando recibos de las sucursales…');
        const recibos = await buscar(canales, pin, fechas, carpetas, signal);
        signal.throwIfAborted();
        if (!recibos.length) { informar('No hay recibos de estas sucursales en el periodo elegido.'); return; }
        const archivos = await prepararPDF(canales, pin, recibos, signal, informar);
        signal.throwIfAborted();
        if (pin !== window.PIN) throw new Error('La sesión cambió. Vuelve a abrir los recibos.');
        if (porCorreo) {
          const lotes = lotesCorreo(archivos);
          const totalSedes = new Set(recibos.map(r => r.carpeta)).size;
          const resumen = [cantidad(recibos.length, 'PDF', 'PDF'), cantidad(totalSedes, 'sucursal', 'sucursales'),
            cantidad(lotes.length, 'correo', 'correos')].join(' · ');
          plan = { empresa, lotes, resumen, aceptados: 0, pendiente: null };
          informar('');
          mostrarCorreo();
          return;
        }
        informar('Comprimiendo el archivo ZIP…');
        const zip = await empaquetar(archivos, signal);
        signal.throwIfAborted();
        if (pin !== window.PIN) throw new Error('La sesión cambió. Abre de nuevo la descarga.');
        descargar(zip, 'Recibos - ' + nombreSeguro(empresa, 'Empresa') + ' - ' + fechas.etiqueta + '.zip');
        const totalSedes = new Set(recibos.map(r => r.carpeta)).size;
        informar(`${recibos.length} ${recibos.length === 1 ? 'recibo' : 'recibos'} de ${totalSedes} ${totalSedes === 1 ? 'sucursal' : 'sucursales'} en el ZIP.`);
      } catch (error) {
        informar(error.message || 'No se pudo preparar la descarga.', true);
        control?.abort();
      } finally {
        control = null;
        filtros.disabled = false;
        acciones.forEach(b => b.disabled = false);
      }
    });
    document.body.append(d);
    d.showModal();
    if (plan) {
      correo.textContent = 'Continuar envío';
      mostrarCorreo();
    }
  }

  document.addEventListener('click', ev => {
    const boton = ev.target.closest('[data-ce44-descarga]');
    if (!boton || !window.c44On_() || document.querySelector('.ce44-dialogo[open]')) return;
    if (sesion !== window.PIN) {
      envios.clear();
      sesion = window.PIN;
    }
    const clave = window.C44.emp, sedes = window.c44EmpTodas_(clave);
    if (sedes.length) abrir(boton, clave, sedes, window.C2.hoy);
  });
})();
