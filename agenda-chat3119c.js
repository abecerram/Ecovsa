/* ECOVSA 3.119c · chat de actividad con entrada/salida y seguimiento por turno. */
(function(){
  'use strict';
  var A=window.AG119, estado={a:null,html:'',scroll:0,volver:'cal',busy:false,poll:0}, $=function(s,r){return(r||document).querySelector(s)}, h=A.E;
  function sesion(){try{return JSON.parse(localStorage.getItem('ecovsa_pin')||'null')||MK.pin;}catch(_){return MK.pin;}}
  function api(accion,extra,a){var d=Object.assign({accion:accion},extra||{});if(a){d.id=a.id;d.version=a.v;}return MK.api('api_agendaEquipo',sesion(),d).then(function(r){if(!r||!r.ok)throw Error(r&&r.error||'No se pudo guardar.');return r;});}
  function transicion(fn){var m=$('#main');if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.startViewTransition(fn);}else{fn();m?.classList.remove('agc-in');void m?.offsetWidth;m?.classList.add('agc-in');}}
  function personas(){return A.B().personas||{};}
  function persona(id){return personas()[id]||{n:'Equipo',a:'dir'};}
  function safeDate(v){return v||'';}
  function archivoHtml(f){return '<button class="agc-file" type="button" onclick="AG119C.evidencia(\''+h(f.id)+'\')"><span>▤</span><span>'+h(f.nombre)+'</span><small>'+Math.max(1,Math.ceil((f.tamano||0)/1024))+' KB</small></button>';}
  function card(a){var own=a.para===A.YO(),crea=a.de===A.YO(),taken=!!a.para, creator=persona(a.de), assignee=persona(a.para);return '<article class="agc-open"><div class="agc-open-icon">✳</div><div class="agc-open-info"><b>'+h(a.t)+'</b><span>'+h(creator.n)+' · '+(taken?'A cargo de '+h(assignee.n):'Sin responsable')+'</span>'+(a.f?'<small>Fecha sugerida · '+h(a.f)+(a.h?' · '+h(a.h):'')+'</small>':'<small>Sin fecha obligatoria</small>')+'</div><button class="agc-open-btn" onclick="AG119C.abrir('+a.id+')">'+(taken?'Abrir conversación':'Ver y tomar')+' <span>→</span></button></article>';}
  function publicadas(){var l=(A.B().actividades||[]).filter(x=>x.publica&&!x.para&&!x.cerrada);if(!l.length)return;var box=document.createElement('section');box.className='agc-public';box.innerHTML='<div class="agc-public-title"><div><small>ESPACIO DEL EQUIPO</small><h2>Actividades abiertas</h2></div><span>'+l.length+'</span></div>'+l.map(card).join('');$('#main')?.prepend(box);}
  function snapshot(){estado.html=$('#main')?.innerHTML||'';estado.scroll=window.scrollY;estado.volver=MK.seccion||'cal';estado.foco=document.activeElement;}
  async function abrir(id){var x=(A.B().actividades||[]).find(a=>a.id===+id);if(!x||estado.busy)return; snapshot();try{estado.busy=true;var r=await api('abrir',{id:x.id,version:x.v},x);estado.a=r.actividad;dibujar();empezarPoll();}catch(e){estado.busy=false;MK.aviso(e.message);}}
  function volver(){
    clearInterval(estado.poll);estado.poll=0;
    const ventana=$('.ag2-chat-velo');
    if(ventana){
      window.EcovsaAgendaVista?.sonido('cerrar');
      ventana.remove();
      document.body.classList.remove('ag2-chat-abierto');
      estado.foco?.focus({preventScroll:true});
    }else{
      var main=$('#main');if(main){transicion(function(){main.innerHTML=estado.html;});setTimeout(function(){window.scrollTo({top:estado.scroll,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},80);}
    }
    estado.a=null;estado.busy=false;
  }
  function animarMensajes(){var m=$('.agc-messages');if(m)m.scrollTop=m.scrollHeight;}
  const respuestasReunion={pendiente:'Pendiente de responder',aceptada:'Aceptó',no_asiste:'No puede asistir',otro_horario:'Propuso otro horario'};
  function panelReunion(a){
    const reunion=a.reunion;
    const yo=A.YO();
    const invitado=reunion.invitados.find(i=>i.id===yo);
    const organizar=a.de===yo;
    const modalidad=reunion.modalidad==='virtual'?'Virtual':'Presencial';
    const horario=a.f?h(a.f)+(a.h?' · '+h(a.h):''):'Horario por coordinar';
    const lugar=reunion.lugar?'<p>'+h(reunion.lugar)+'</p>':'';
    const enlace=reunion.enlace?'<p><a href="'+h(reunion.enlace)+'" target="_blank" rel="noopener noreferrer">Abrir enlace de reunión</a></p>':'';
    let acciones='';
    if(invitado){
      acciones='<div class="agc-actions"><button class="agc-primary" onclick="AG119C.responderReunion(\'aceptada\')">Aceptar</button>'+
        '<button onclick="AG119C.responderReunion(\'no_asiste\')">No puedo asistir</button><button onclick="AG119C.proponerReunion()">Proponer otro horario</button></div>';
    }else if(organizar)acciones='<div class="agc-actions"><button onclick="AG119C.formulario(\'fecha\')">Cambiar horario</button></div>';
    const asistentes=reunion.invitados.map(i=>{
      const otro=i.alternativa;
      const nota=otro?'<p>'+h([otro.f,otro.h,otro.nota].filter(Boolean).join(' · '))+'</p>':'';
      const vista=i.vistaEn&&i.respuesta==='pendiente'?'<small>Invitación vista</small>':'';
      return '<div class="ag2-invitado"><b>'+h(persona(i.id).n)+'</b><span>'+h(respuestasReunion[i.respuesta])+'</span>'+vista+nota+'</div>';
    }).join('');
    return '<div class="agc-side-card ag2-reunion-resumen"><h2>Invitación a reunión</h2><p>'+h(modalidad+' · '+a.dur+' min')+'</p><p>'+horario+'</p>'+lugar+enlace+'</div>'+acciones+
      '<div class="agc-side-card ag2-reunion-resumen"><h2>'+(invitado?'Tu asistencia':'Asistencia')+'</h2>'+(asistentes||'<p>Sin invitados.</p>')+'</div>';
  }
  function responderReunion(respuesta){
    const reunion=estado.a?.reunion;
    if(reunion)return actuar('reunion',{respuesta,convocatoria:reunion.convocatoria});
  }
  function proponerReunion(){
    const reunion=estado.a?.reunion;
    if(!reunion)return;
    MK.hoja('<form id="ag2-propuesta-reunion" class="agc-modal"><h2>Proponer otro horario</h2><div class="agc-new-dates"><label>Fecha<input name="fecha" type="date" required></label><label>Hora<input name="hora" type="time" required></label></div><label>Nota opcional<textarea name="nota" maxlength="500" rows="2"></textarea></label><div class="agc-modal-actions"><button type="button" id="ag2-cancelar-propuesta" class="btn">Cancelar</button><button type="submit" class="btn prim">Enviar propuesta</button></div></form>',{ancho:520});
    const form=$('#ag2-propuesta-reunion');
    $('#ag2-cancelar-propuesta',form).addEventListener('click',()=>MK.cerrarHoja());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const datos=Object.fromEntries(new FormData(form));
      MK.cerrarHoja();
      await actuar('reunion',{...datos,respuesta:'otro_horario',convocatoria:reunion.convocatoria});
    });
  }
  function logros(a){var me=A.YO(),crea=a.de===me,recibe=a.para===me&&a.turno===me,btn=[];
    if(a.publica&&!a.para)btn.push('<button class="agc-primary" onclick="AG119C.actuar(\'tomar\')">Tomar actividad <span>→</span></button>');
    if(recibe&&a.e==='recibida')btn.push('<button onclick="AG119C.actuar(\'estado\',{estado:\'en_curso\'})">Empezar</button>');
    if(recibe&&a.e==='en_curso')btn.push('<button class="agc-primary" onclick="AG119C.formulario(\'completar\')">Marcar hecha ✓</button>');
    if(recibe&&!['hecha','cerrada','devuelta'].includes(a.e))btn.push('<button class="agc-soft" onclick="AG119C.formulario(\'devolver\')">Devolver al creador</button>');
    if(crea&&a.e==='devuelta')btn.push('<button class="agc-primary" onclick="AG119C.actuar(\'redelegar\')">Volver a delegar ↗</button>');
    if(crea&&a.e==='hecha')btn.push('<button class="agc-primary" onclick="AG119C.actuar(\'cerrar\')">Dar por cerrada ✓</button><button onclick="AG119C.formulario(\'reabrir\')">Reabrir</button>');
    if(crea&&a.e==='cerrada')btn.push('<button onclick="AG119C.formulario(\'reabrir\')">Reabrir</button>');
    if(crea&&!a.cerrada&&a.e!=='hecha')btn.push('<button onclick="AG119C.formulario(\'pasar\')">Pasar a…</button>');
    if(crea&&!a.cerrada)btn.push('<button onclick="AG119C.formulario(\'fecha\')">'+(a.f?'Cambiar fecha':'Sugerir fecha')+'</button>');
    if(recibe&&a.e!=='hecha'&&a.e!=='cerrada')btn.push('<button onclick="AG119C.formulario(\'proponer\')">Proponer otra fecha</button>');
    if(a.propuesta&&((crea&&a.propuesta.por!==me)||(recibe&&a.propuesta.por===a.de)))btn.push('<button class="agc-primary" onclick="AG119C.formulario(\'responder\')">Responder fecha propuesta</button>');
    return '<div class="agc-actions">'+btn.join('')+'</div>';
  }
  function mensajes(a){return(a.cm||[]).map(function(m){var sys=m[0]==='_sys',me=m[0]===A.YO(),who=sys?'ECOVSA':persona(m[0]).n;return '<div class="agc-msg '+(sys?'system':me?'mine':'')+'">'+(sys?'<span class="agc-event">✦</span>':'<small>'+h(who)+'</small>')+'<div>'+h(m[1])+'</div><time>'+h(String(m[2]||'').replace('T',' ').slice(0,16))+'</time></div>';}).join('')||'<div class="agc-empty-chat"><span>✧</span><b>Todo empieza aquí</b><p>Comparte avances, dudas y acuerdos en esta conversación.</p></div>';}
  function dibujar(){var a=estado.a;if(!a)return;var p=persona(a.para),d=persona(a.de),status={nueva:'Por recibir',recibida:'Recibida',en_curso:'En curso',devuelta:'Esperando al creador',hecha:'Completada',cerrada:'Cerrada'}[a.e]||a.e;
    if(a.reunion){const invitado=a.reunion.invitados.find(i=>i.id===A.YO());status=invitado?respuestasReunion[invitado.respuesta]:'Reunión';}
    var propuesta=a.propuesta?'<div class="agc-proposal"><div><small>PROPUESTA DE FECHA</small><b>'+h(a.propuesta.f)+(a.propuesta.h?' · '+h(a.propuesta.h):'')+'</b>'+(a.propuesta.nota?'<span>'+h(a.propuesta.nota)+'</span>':'')+'</div></div>':'';
    var view='<section class="agc-chat agc-in"><header class="agc-head"><button class="agc-back" onclick="AG119C.volver()" aria-label="Volver a Agenda">←</button><div class="agc-head-mark">✳</div><div class="agc-head-title"><small>CONVERSACIÓN DE ACTIVIDAD</small><h1>'+h(a.t)+'</h1><span>'+h(d.n)+(a.para?' <i>→</i> '+h(p.n):' · Abierta al equipo')+'</span></div><div class="agc-head-state"><b class="agc-dot '+(a.e==='en_curso'?'live':a.e==='hecha'||a.e==='cerrada'?'done':'')+'"></b>'+h(status)+'</div><button class="agc-refresh" onclick="AG119C.refrescar()">↻ <span>Actualizar</span></button></header>'+
    '<div class="agc-layout"><main class="agc-convo"><div class="agc-context"><span class="agc-type">'+h((a.tipo||'tarea').toUpperCase())+'</span><span class="agc-prio '+h(a.prio||'normal')+'">'+h(a.prio||'normal')+'</span><span>◷ '+(a.f?h(a.f)+(a.h?' · '+h(a.h):''):'Fecha flexible')+'</span>'+(a.ref?'<span>⌁ '+h(a.ref)+'</span>':'')+'</div>'+(a.d?'<p class="agc-detail">'+h(a.d)+'</p>':'')+propuesta+'<div class="agc-thread-label"><span>HISTORIAL</span><i></i><small>'+((a.cm||[]).length)+' eventos</small></div><div class="agc-messages">'+mensajes(a)+'</div><form class="agc-compose" onsubmit="return AG119C.comentar(event)"><textarea id="agc-text" rows="2" placeholder="Escribe un mensaje para dar seguimiento…" '+(a.cerrada?'disabled':'')+'></textarea><div><label class="agc-attach">＋ Adjuntar evidencia<input id="agc-file" type="file" accept="application/pdf,image/jpeg,image/png" onchange="AG119C.subir(this)"></label><span class="agc-compose-hint">Solo el creador y la persona responsable</span><button type="submit" '+(a.cerrada?'disabled':'')+'>Enviar <b>↑</b></button></div></form></main>'+
    '<aside class="agc-side"><div class="agc-side-card"><small>RESPONSABILIDAD</small><div class="agc-person">'+avatarHtml(a.de)+'<span><b>'+h(d.n)+'</b><small>Creó la actividad</small></span></div><div class="agc-connector"></div><div class="agc-person">'+(a.para?avatarHtml(a.para):'<div class="agc-avatar open">✧</div>')+'<span><b>'+h(a.para?p.n:'Disponible para tomar')+'</b><small>'+(a.turno===a.de&&a.e==='devuelta'?'Siguiente paso · creador':a.para?'Responsable actual':'Sin responsable')+'</small></span></div></div>'+logros(a)+'<div class="agc-side-card agc-evidence"><small>EVIDENCIA Y ARCHIVOS</small>'+((a.adjuntos||[]).length?a.adjuntos.map(archivoHtml).join(''):'<p>Los archivos que compartan aquí quedarán en el hilo de esta actividad.</p>')+'</div><div class="agc-private">♙ <span>Conversación privada entre participantes. Gerencia puede consultarla en Equipo.</span></div></aside></div><footer class="agc-foot"><span>ECOVSA · AGENDA DEL EQUIPO</span><span>Actualización automática cada 15 s</span></footer></section>';
    if(window.EcovsaAgendaVista){
      let ventana=$('.ag2-chat-velo');
      const nuevaVentana=!ventana;
      if(nuevaVentana){
        ventana=document.createElement('div');
        ventana.className='ag2-chat-velo';
        ventana.setAttribute('role','dialog');
        ventana.setAttribute('aria-modal','true');
        ventana.addEventListener('click',e=>{if(e.target===ventana)volver();});
        document.body.append(ventana);
        document.body.classList.add('ag2-chat-abierto');
      }
      ventana.setAttribute('aria-label',a.t);
      ventana.innerHTML=view;
      const cerrar=$('.agc-back',ventana);
      cerrar.textContent='×';cerrar.setAttribute('aria-label','Cerrar actividad');
      if(a.reunion){
        $('.agc-side',ventana).innerHTML=panelReunion(a);
        const encabezado=$('.agc-head-title',ventana);
        $('small',encabezado).textContent='REUNIÓN';
        $('span',encabezado).textContent='Organiza '+d.n;
        const pieChat=$('.agc-compose-hint',ventana);
        if(pieChat)pieChat.textContent='Conversación entre organizador e invitados';
        const vacio=$('.agc-empty-chat',ventana);
        if(vacio)vacio.textContent='Aún no hay mensajes en esta reunión.';
      }
      if(a.de!==A.YO()&&a.para!==A.YO()&&!a.reunion?.invitados.some(i=>i.id===A.YO()))$('.agc-compose',ventana)?.remove();
      if(nuevaVentana)cerrar.focus({preventScroll:true});
    }else transicion(function(){var m=$('#main');if(m)m.innerHTML=view;});
    animarMensajes();estado.busy=false;
  }
  function avatarHtml(id){var p=persona(id),name=(p.n||'E').split(' ');return '<div class="agc-avatar a-'+h(p.a)+'">'+h((name[0][0]||'E')+(name[1]?.[0]||''))+'</div>';}
  async function actuar(accion,extra){
    if(estado.busy||!estado.a)return;
    estado.busy=true;
    const previa=estado.a;
    try{
      const r=await api(accion,Object.assign({},extra||{}),previa);
      await MK.recargar();
      if(estado.a!==previa)return;
      estado.a=r.actividad||Object.assign({},previa,{v:r.version});
      dibujar();MK.aviso(estado.a.reunion?'Invitación actualizada.':'Actividad actualizada.');
    }catch(e){if(estado.a===previa){estado.busy=false;MK.aviso(e.message);}}
  }
  async function comentar(ev){ev.preventDefault();var el=$('#agc-text'),txt=el.value.trim();if(!txt)return false;window.EcovsaAgendaVista?.sonido('mensaje');await actuar('comentar',{texto:txt});return false;}
  async function refrescar(){if(!estado.a||estado.busy)return;const abierta=estado.a;try{var r=await api('abrir',{id:abierta.id,version:abierta.v},abierta);if(estado.a===abierta&&r.actividad.v!==abierta.v){var draft=$('#agc-text')?.value||'';estado.a=r.actividad;dibujar();var t=$('#agc-text');if(t){t.value=draft;t.focus({preventScroll:true});}}}catch(e){if(estado.a===abierta)MK.aviso(e.message);}}
  function empezarPoll(){clearInterval(estado.poll);estado.poll=setInterval(refrescar,15000);}
  function formulario(tipo){var a=estado.a, title='',fields='',action='',button='Guardar';if(!a)return;
    if(tipo==='devolver'){title='Devolver al creador';fields='<p>Explica qué ocurrió y qué debe hacer el creador antes de volver a delegarla.</p><label>Motivo obligatorio<textarea id="agc-reason" rows="4" required placeholder="Describe el avance o lo que falta…"></textarea></label>';action='devolver';button='Devolver actividad';}
    if(tipo==='reabrir'){title='Reabrir actividad';fields='<p>La actividad volverá a la persona responsable para continuar.</p><label>Motivo obligatorio<textarea id="agc-reason" rows="4" required placeholder="¿Qué falta por resolver?…"></textarea></label>';action='reabrir';button='Reabrir actividad';}
    if(tipo==='completar'){title='Completar actividad';fields='<p>Comparte un resumen del resultado. También puedes adjuntar evidencia en el chat.</p><label>Nota de cierre (opcional)<textarea id="agc-reason" rows="4" placeholder="Qué se realizó, resultado o siguiente paso…"></textarea></label>';action='completar';button='Marcar hecha';}
    if(tipo==='pasar'){title='Pasar a otra persona';fields='<p>La nueva persona verá el historial completo desde la reasignación.</p><label>Responsable<select id="agc-person">'+Object.keys(personas()).filter(id=>personas()[id].activa&&id!==a.de&&id!==a.para).map(id=>'<option value="'+h(id)+'">'+h(personas()[id].n)+'</option>').join('')+'</select></label><label>Motivo obligatorio<textarea id="agc-reason" rows="3" required placeholder="Explica el cambio de responsable…"></textarea></label>';action='pasar';button='Pasar actividad';}
    if(tipo==='fecha'||tipo==='proponer'){title=tipo==='fecha'?'Fecha de la actividad':'Proponer otra fecha';fields='<p>'+(tipo==='fecha'?'Sugiere o cambia la fecha. Puedes dejarla vacía.':'La fecha nueva quedará pendiente de respuesta del creador.')+'</p><label>Fecha<input id="agc-date" type="date" value="'+h(safeDate(tipo==='proponer'?a.f:a.f))+'" '+(tipo==='proponer'?'required':'')+'></label><label>Hora (opcional)<input id="agc-time" type="time" value="'+h(a.h||'')+'"></label><label>Nota (opcional)<textarea id="agc-reason" rows="2" placeholder="Contexto para el cambio…"></textarea></label>';action=tipo==='fecha'?'cambiarFecha':'proponer';button=tipo==='fecha'?'Guardar fecha':'Enviar propuesta';}
    if(tipo==='responder'){title='Responder a la fecha';fields='<div class="agc-proposal"><b>'+h(a.propuesta?.f||'')+(a.propuesta?.h?' · '+h(a.propuesta.h):'')+'</b></div><label>Tu respuesta<select id="agc-answer" onchange="AG119C.campoAlterna(this.value)"><option value="aceptar">Aceptar y agendar</option><option value="otra">Proponer otra fecha</option><option value="mantener">Mantener la actual</option></select></label><div id="agc-alt-date" hidden><label>Fecha alternativa<input id="agc-date" type="date"></label><label>Hora<input id="agc-time" type="time"></label></div>';action='responderFecha';button='Confirmar respuesta';}
    MK.hoja('<div class="agc-modal"><div class="agc-modal-mark">✧</div><h2>'+h(title)+'</h2>'+fields+'<div class="agc-modal-actions"><button class="btn" onclick="MK.cerrarHoja()">Cancelar</button><button class="btn prim" onclick="AG119C.enviarFormulario(\''+action+'\')">'+h(button)+' →</button></div></div>',{ancho:520});
  }
  function campoAlterna(v){var el=$('#agc-alt-date');if(el)el.hidden=v!=='otra';}
  async function enviarFormulario(action){var x={};if(action==='devolver'||action==='reabrir'){x.motivo=$('#agc-reason').value.trim();if(!x.motivo){MK.aviso('Escribe el motivo para continuar.');return;}}if(action==='completar')x.nota=$('#agc-reason').value.trim();
    if(action==='pasar'){x.para=$('#agc-person').value;x.motivo=$('#agc-reason').value.trim();if(!x.para||!x.motivo){MK.aviso('Elige a la persona y escribe el motivo.');return;}}
    if(action==='cambiarFecha'||action==='proponer'){x.fecha=$('#agc-date').value;x.hora=$('#agc-time').value;x.texto=$('#agc-reason').value;}
    if(action==='responderFecha'){x.respuesta=$('#agc-answer').value;if(x.respuesta==='otra'){x.fecha=$('#agc-date').value;x.hora=$('#agc-time').value;if(!x.fecha){MK.aviso('Elige la fecha alternativa.');return;}}}
    MK.cerrarHoja();await actuar(action,x);
  }
  function nuevo(pre={}){
    /* 3.149: «Convertir en actividad» del Buzón deja aquí la persona y el texto, una sola vez. */
    try{const m=JSON.parse(sessionStorage.getItem('eco_ag_nueva')||'null');sessionStorage.removeItem('eco_ag_nueva');if(m&&Date.now()-m.h<60000)pre=Object.assign({para:m.para,t:m.t},pre);}catch(e){}
    const ps=personas();
    const responsables=Object.keys(ps).filter(id=>ps[id].activa&&id!==A.YO()).map(id=>'<option value="'+h(id)+'">'+h(ps[id].n)+'</option>').join('');
    const reuniones=A.B().caracteristicas?.reuniones===true;
    const candidatos=Object.keys(ps).filter(id=>ps[id].activa&&id!==A.YO()).map(id=>'<label><input name="ag2-invitado" type="checkbox" value="'+h(id)+'"> '+h(ps[id].n)+'</label>').join('');
    const datosReunion=reuniones?'<section id="ag2-reunion" class="ag2-reunion-form" hidden>'+
      '<div class="agc-new-dates"><label>Modalidad<select id="ag2-modalidad"><option value="virtual">Virtual</option><option value="presencial">Presencial</option></select></label><label>Duración en minutos<input id="ag2-duracion" type="number" min="1" max="1440" value="30"></label></div>'+
      '<label id="ag2-reunion-link">Enlace de reunión<input id="ag2-enlace" type="url" maxlength="1000"></label><label id="ag2-reunion-sede" hidden>Lugar<input id="ag2-lugar" maxlength="250"></label>'+
      '<fieldset class="ag2-opciones"><legend>Invitados</legend>'+candidatos+'</fieldset></section>':'';
    const html='<form class="agc-modal ag2-creacion" id="agc-new-form"><div class="ag2-form-titulo"><h2>Nueva actividad</h2></div>'+
      '<label>Título de la actividad<input id="agc-new-title" maxlength="200" required></label>'+
      '<div class="agc-new-dates"><label>Tipo<select id="agc-new-type"><option value="tarea">Actividad</option><option value="llamada">Llamada</option><option value="visita">Visita</option><option value="reunion">Reunión</option><option value="documento">Entrega de documentos</option></select></label><label>Prioridad<select id="agc-new-prio"><option value="normal">Normal</option><option value="alta">Alta</option><option value="urgente">Urgente</option></select></label></div>'+
      '<label>Detalle<textarea id="agc-new-detail" rows="2" maxlength="5000"></textarea></label><label>Referencia<input id="agc-new-ref" maxlength="200" placeholder="Cliente, lugar o referencia"></label>'+
      '<fieldset class="ag2-opciones" id="ag2-responsabilidad"><legend>Responsabilidad</legend><label><input type="radio" name="ag2-modo" value="self"> Asignarme</label><label><input type="radio" name="ag2-modo" value="persona" checked> Elegir persona</label><label><input type="radio" name="ag2-modo" value="publica"> Disponible al equipo</label></fieldset>'+
      '<label id="ag2-persona">Responsable<select id="agc-new-person"><option value="">Elige persona…</option>'+responsables+'</select></label>'+
      datosReunion+
      '<fieldset class="ag2-opciones"><legend>Programación</legend><label><input type="radio" name="ag2-fecha" value="fecha" '+(pre.f?'checked':'')+'> Con fecha</label><label><input type="radio" name="ag2-fecha" value="sin" '+(pre.f?'':'checked')+'> Sin fecha</label></fieldset>'+
      '<div class="agc-new-dates" id="ag2-fechas"><label>Fecha<input id="agc-new-date" type="date" value="'+h(pre.f||'')+'"></label><label>Hora<input id="agc-new-time" type="time"></label></div>'+
      '<div class="agc-modal-actions"><button type="button" class="btn" id="ag2-cancelar">Cancelar</button><button class="btn prim" id="ag2-guardar" type="submit">Crear actividad</button></div></form>';
    MK.hoja(html,{ancho:690});
    const form=$('#agc-new-form');
    estado.intento=null;
    if(pre.t)$('#agc-new-title',form).value=pre.t;
    if(pre.para){const modo=pre.para===A.YO()?'self':'persona';$('[name=ag2-modo][value='+modo+']',form).checked=true;$('#agc-new-person',form).value=pre.para;}
    sincronizarCampos(form);
    form.addEventListener('change',()=>sincronizarCampos(form));
    form.addEventListener('submit',e=>{e.preventDefault();crear();});
    $('#ag2-cancelar',form).addEventListener('click',()=>MK.cerrarHoja());
  }
  function sincronizarCampos(form){
    const camposReunion=$('#ag2-reunion',form);
    const reunion=!!camposReunion&&$('#agc-new-type',form).value==='reunion';
    const personal=!reunion&&$('[name=ag2-modo]:checked',form).value==='persona';
    const conFecha=$('[name=ag2-fecha]:checked',form).value==='fecha';
    $('#ag2-responsabilidad',form).hidden=reunion;
    $('#ag2-persona',form).hidden=!personal;
    $('#agc-new-person',form).required=personal;
    $('#ag2-fechas',form).hidden=!conFecha;
    $('#agc-new-date',form).required=conFecha;
    if(camposReunion){
      camposReunion.hidden=!reunion;
      const virtual=$('#ag2-modalidad',form).value==='virtual';
      $('#ag2-duracion',form).required=reunion;
      $('#ag2-duracion',form).disabled=!reunion;
      $('#ag2-reunion-link',form).hidden=!virtual;
      $('#ag2-reunion-sede',form).hidden=virtual;
      $('#ag2-enlace',form).disabled=!reunion||!virtual;
    }
    $('#ag2-guardar',form).textContent=reunion?'Guardar reunión':'Crear actividad';
  }
  async function crear(){
    const form=$('#agc-new-form');
    if(!form||!form.reportValidity())return;
    const guardar=$('#ag2-guardar',form);
    if(guardar.disabled)return;
    const campo=id=>$(id,form).value.trim();
    const modo=$('[name=ag2-modo]:checked',form).value;
    const fecha=$('[name=ag2-fecha]:checked',form).value==='fecha';
    const datos={t:campo('#agc-new-title'),d:campo('#agc-new-detail'),para:modo==='publica'?'':modo==='self'?A.YO():campo('#agc-new-person'),publica:modo==='publica',f:fecha?campo('#agc-new-date'):'',h:fecha?campo('#agc-new-time'):'',ref:campo('#agc-new-ref'),prio:campo('#agc-new-prio'),tipo:campo('#agc-new-type')};
    if($('#ag2-reunion:not([hidden])',form)){
      datos.reunion={modalidad:campo('#ag2-modalidad'),duracion:Number(campo('#ag2-duracion')),lugar:campo('#ag2-lugar'),enlace:campo('#ag2-enlace'),invitados:[...form.querySelectorAll('[name=ag2-invitado]:checked')].map(i=>i.value)};
    }
    if(!datos.t){MK.aviso('Escribe el título de la actividad.');return;}
    const firma=JSON.stringify(datos);
    if(estado.intento?.firma!==firma)estado.intento={firma,id:crypto.randomUUID()};
    guardar.disabled=true;
    try{
      const r=await api('crear',{datos,intento:estado.intento.id});
      MK.cerrarHoja();
      await MK.recargar();
      await abrir(r.id);
      MK.aviso(datos.reunion?'Reunión guardada.':'Actividad creada.');
    }catch(e){MK.aviso(e.message);}finally{guardar.disabled=false;}
  }
  async function subir(inp){var file=inp.files?.[0],a=estado.a;if(!file)return;if(file.size>10*1024*1024){MK.aviso('El archivo supera 10 MB.');inp.value='';return;}var intent=crypto.randomUUID();try{var r=await api('adjuntoPreparar',{archivo:{nombre:file.name,mime:file.type,tamano:file.size},intento:intent},a);var up=await fetch(r.subida,{method:'PUT',headers:{'x-upsert':'true','content-type':file.type},body:file});if(!up.ok)throw Error('No se pudo subir el archivo al espacio privado.');var f=await api('adjuntoListo',{adjunto:r.adjunto},Object.assign({},a,{v:r.version}));estado.a=f.actividad||estado.a;dibujar();MK.aviso('Evidencia adjuntada.');}catch(e){MK.aviso(e.message);}finally{inp.value='';}}
  async function evidencia(id){try{var r=await api('evidenciaVer',{adjunto:id},estado.a);window.open(r.url,'_blank','noopener,noreferrer');}catch(e){MK.aviso(e.message);}}
  function cambiarAbrir(id){return abrir(id);}
  var anteriorAbierta=A.abierta;A.abierta=function(x){return x.e!=='cerrada'&&anteriorAbierta(x);};window.abierta=A.abierta;A.abrir=abrir;A.nuevo=nuevo;A.abrirLado=abrir;
  window.abrir=abrir;window.nuevo=nuevo;window.AG119C={abrir:abrir,volver:volver,actuar:actuar,comentar:comentar,refrescar:refrescar,formulario:formulario,enviarFormulario:enviarFormulario,campoAlterna:campoAlterna,crear:crear,subir:subir,evidencia:evidencia,responderReunion,proponerReunion};
  var revisarVista=function(){if(!window.EcovsaAgendaVista&&!estado.a&&MK.seccion==='cal'&&!$('.agc-public')&&$('#main')&&!$('#main').innerText.includes('La sesión cambió'))publicadas();};
  new MutationObserver(function(){setTimeout(revisarVista,0);}).observe($('#main'),{childList:true,subtree:true});setTimeout(revisarVista,300);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&estado.a){
      e.preventDefault();e.stopImmediatePropagation();
      if($('#hoja.si'))MK.cerrarHoja();else volver();
    }
  },true);
})();
