/* «Entrega en planta» del conductor: qué va en el camión, llegué, quién recibe, firma y acta. Mismos datos y mismo guardado de hoy (api_acopioConductor, api_generarActaDias). */
(function(){
'use strict';
var D=window.DIA;if(!D||!D.x||!window.CM||!CM.dib)return;
var X=D.x,ic=X.ic,E=X.E,pl=X.pl,hr=function(t){return X.hr(t).replace(/ /g,'\u00a0');},P=window.PLA={on:true};
var K='ecovsa_entrega',KL='ecovsa_entrega_lista',KC='ecovsa_actas_cola';
var $i=function(x){return document.getElementById(x);},q1=function(s,r){return(r||document).querySelector(s);},qa=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
function quieto(){return matchMedia('(prefers-reduced-motion:reduce)').matches;}
function k1(n){return(Math.round((Number(n)||0)*10)/10).toFixed(1);}
function kc(n){n=Number(n)||0;return n%1?k1(n):String(n);}
function pila(n){return String(n||'').split(' ')[0];}
function esYo(g){return !g.responsable||g.responsable.trim().toLowerCase()===String(USUARIO&&USUARIO.nombre||'').trim().toLowerCase();}
function dLargo(f){var d=X.fe(f);return X.DIAS[d.getDay()]+' '+d.getDate()+' de '+X.MES[d.getMonth()];}
function eq(){try{return window.EcovsaApp&&EcovsaApp.esTelefono?(EcovsaApp.esTelefono()?'el teléfono':'la tablet'):Math.min(innerWidth,innerHeight)<600?'el teléfono':'la tablet';}catch(e){return'la tablet';}}
/* lo que se va eligiendo queda guardado en el equipo: cerrar la app no lo pierde */
var S=null;
function limpio(){return{f:hoyISO(),lleg:'',corr:false,sel:null,veh:'',dest:'',rec:'',otra:false,obs:'',obsA:false,paso:1};}
function lee(){if(!S){S=leerLocal(K,null);if(!S||S.f!==hoyISO())S=limpio();}return S;}
function guarda(){guardarLocal(K,S);}
function cola(){return leerLocal(KC,[])||[];}
function mia(a){return String(a.d.operador||'').trim().toLowerCase()===yo().trim().toLowerCase();}
function sinSubir(){try{return leerPendientes_().length;}catch(e){return 0;}}
function enCola(){var o={};cola().forEach(function(a){a.d.grupos.forEach(function(k){o[k]=1;});});return o;}
function G(){var c=enCola();return((EN.data&&EN.data.grupos)||[]).filter(function(g){return !c[g.clave];});}
function va(){return G().filter(function(g){return S.sel[g.clave];});}
function tot(L){return enTot_(L);}
function flotaV(){return((window.FLOTA||{}).vehiculos||[]);}
function vehN(p){var v=flotaV().filter(function(x){return x.placa===p;})[0];return v?CM.nombre(v):'';}

/* ══ CARGAR LA LISTA ══ */
var ca0=enCargar_;
function carga(){lee();if(EN.vuelo)return;EN.vuelo=true;var c=$i('en-cuerpo');if(!EN.data&&!q1('.pl',c))c.innerHTML='<div class="cm pl"><p class="pl-es">Consultando lo que está pendiente de entregar</p></div>';
  google.script.run.withSuccessHandler(function(r){EN.vuelo=false;if(!r||!r.ok){falla0((r&&r.error)||'No se pudo consultar lo pendiente.');return;}P.vieja='';guardarLocal(KL,{hora:ahoraHM(),f:hoyISO(),r:r});pon(r);envia();})
   .withFailureHandler(function(){EN.vuelo=false;var l=leerLocal(KL,null);if(l&&l.f===hoyISO()){P.vieja=l.hora;pon(l.r);}else falla0('Sin señal, y '+eq()+' todavía no tiene la lista de hoy.');}).api_acopioConductor(PIN);
  if(!flotaV().length)cargarFlota_(S.veh||(JORNADA&&!JORNADA.cerrada&&JORNADA.vehiculo)||RUTA.vehiculo||'',function(){if(EN.data&&S.paso===1)pinta(1);});}
function falla0(t){var c=$i('en-cuerpo');c.innerHTML='<div class="cm pl"><section class="dz-c zi pl-va"><h3>'+E(t)+'</h3><p>Lo que está pendiente sigue guardado en ECOVSA.</p><button class="dz-b pri gr" data-x="reint">Volver a intentar</button></section></div>';c.onclick=clic;}
function pon(r){EN.data=r;var vj=r.viaje&&r.viaje.grupos&&r.viaje.grupos.length?r.viaje:null;
  if(!S.sel){S.sel={};r.grupos.forEach(function(g){if(vj?vj.grupos.indexOf(g.clave)>=0:!g.viejo&&esYo(g))S.sel[g.clave]=true;});}
  if(vj&&vj.destino&&!S.dest)S.dest=vj.destino;if(!S.veh)S.veh=(JORNADA&&!JORNADA.cerrada&&JORNADA.vehiculo)||RUTA.vehiculo||'';guarda();
  if(S.paso===4&&!P.res)S.paso=1;if(S.paso===2&&(!S.lleg||!va().length))S.paso=1;pinta(1);}

/* ══ PINTAR ══ */
function raiz(){return q1('#en-cuerpo>.pl');}
function pinta(ya){var c=$i('en-cuerpo');if(!c||!EN.data)return;lee();CM.veh=S.veh;var h=S.paso===4?acta():S.paso===2?recibe():viaje(),a=raiz(),pone=function(){c.innerHTML=h;c.onclick=clic;c.oninput=escribe;c.onkeydown=function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur();};qa('.zi',c).forEach(function(e,i){e.style.setProperty('--i',i);});if(S.paso===1){bloques(1);}pie(1);C38.titulo();};
  EN.paso=S.paso===4?4:S.paso===2?2:1;
  if(!a||ya||quieto()){pone();if(ya)c.firstChild.classList.add('ya');return;}
  a.style.transition='opacity .17s';a.style.opacity=0;setTimeout(function(){pone();var m=q1('main');if(m)m.scrollTop=0;scrollTo(0,0);},170);}
function ir(n){S.paso=n;guarda();pinta();}

/* ── 1 · qué va en el camión ── */
function ficha(g){var d=X.fe(g.fecha),h=g.fecha===EN.data.hoy,si=!!S.sel[g.clave];return '<button class="pl-d" data-g="'+E(g.clave)+'" aria-label="'+E(X.May(dLargo(g.fecha))+(esYo(g)?'':', de '+g.responsable)+', '+k1(g.kg)+' kg. '+(si?'Dejar en acopio':'Llevar en el camión'))+'"><small>'+(h?'Hoy':X.May(X.DIAS[d.getDay()]))+'</small><b>'+d.getDate()+' '+X.MES[d.getMonth()].slice(0,3)+'</b><em>'+k1(g.kg)+' kg</em>'+(esYo(g)?'':'<i>De '+E(pila(g.responsable))+'</i>')+'</button>';}
function tipos(t){return [['bio','Bioinfeccioso'],['punzo','Punzocortante'],['anato','Anatomopatológico']].filter(function(x){return t[x[0]]>0;}).map(function(x){return x[1]+' <b>'+k1(t[x[0]])+' kg</b>';}).join('. ');}
function avisos(){var h='',c=cola(),vj=EN.data.viaje,J=JORNADA&&!JORNADA.cerrada?JORNADA:null;
  c.forEach(function(a){h+='<section class="dz-c zi pl-co"><div class="ln">'+ic('reloj',22)+'<span><b>Acta firmada, sin enviar</b><small>'+k1(a.kg)+' kg, la firmó '+E(a.d.recibe)+' a las '+hr(a.hora)+(!mia(a)?' Sale cuando '+E(pila(a.d.operador))+' entre en '+eq()+'.':a.err?'</small><small class="er">'+E(a.err)+'</small><small>El acta firmada sigue guardada.':' Sale sola cuando vuelva la señal.')+'</small></span></div>'+(mia(a)?'<button class="dz-b" data-x="envia">'+(a.err?'Volver a enviar':'Enviar ahora')+'</button>':'')+'</section>';});
  if((c=sinSubir()))h+='<section class="dz-c zi pl-av oj"><p><b>'+pl(c,'recibo sin enviar','recibos sin enviar')+' en '+eq()+'.</b> No '+(c>1?'entran':'entra')+' en esta acta. Envía'+(c>1?'los':'lo')+' antes de firmar si '+(c>1?'van':'va')+' en el camión.</p><button class="dz-b" data-x="sube">'+(c>1?'Enviar los recibos':'Enviar el recibo')+'</button></section>';
  if(P.vieja)h+='<section class="dz-c zi pl-av oj"><p><b>Sin señal.</b> Esta es la lista de las '+hr(P.vieja)+' Puedes hacer la entrega igual.</p></section>';
  if(vj)h+='<section class="dz-c zi pl-av"><p><b>Logística programó este viaje</b>'+(vj.destino?' para '+E(vj.destino):'')+(vj.horaSalida?', con salida a las '+hr(vj.horaSalida):'.')+' Puedes cambiar los días.</p></section>';
  if(J&&S.veh&&J.vehiculo!==S.veh)h+='<section class="dz-c zi pl-av oj"><p>Tu jornada está abierta con <b>'+E(J.vehiculo)+'</b>. Revisa que sí vayas en '+E(S.veh)+'.</p></section>';return h;}
function viaje(){var L=G(),A=L.filter(function(g){return S.sel[g.clave];}),B=L.filter(function(g){return !S.sel[g.clave]&&!g.viejo;}),V=L.filter(function(g){return !S.sel[g.clave]&&g.viejo;}),t=tot(A),nr=V.reduce(function(s,g){return s+g.recibos.length;},0);
  if(!L.length)return '<div class="cm pl"><div class="pl-uno">'+avisos()+'<section class="dz-c zi pl-va">'+palomita()+'<h2>No hay nada pendiente de entregar</h2><p>Cuando recojas, los kilos salen aquí por día.</p></section>'+ultimas()+'</div></div>';
  return '<div class="cm pl"><div class="dz-2"><div class="col pl-iz"><section class="dz-c zi pl-ca"><div class="cm-ti"><div><h2 class="pla">'+E(S.veh||'Elige el camión')+'</h2><p class="mo">'+E(vehN(S.veh))+'</p></div>'+(flotaV().length>1?'<button class="dz-b ch" data-x="cam" aria-expanded="'+!!P.cam+'">'+(P.cam?'Listo':'Cambiar camión')+'</button>':'')+'</div>'+
    '<div class="cm-pl pl-cv'+(P.cam?' ve':'')+'"'+(P.cam?'':' inert')+'><div><div class="cm-ve">'+camiones()+'</div></div></div>'+
    '<div class="cm-d">'+CM.dib('der',1,S.veh)+'</div>'+
    '<div class="pl-kg"><b><span data-n="'+t.kg+'">'+k1(t.kg)+'</span> kg</b><span class="cu">'+cuantos(t)+'</span></div><p class="tp">'+(tipos(t)||'&nbsp;')+'</p></section></div>'+
   '<div class="col pl-de">'+avisos()+'<section class="dz-c zi pl-g" data-gr="si"><div class="ca"><h3>Va en el camión</h3><button class="dz-b ch" data-x="ning">Dejar todo</button></div><p class="ay">Toca un día para dejarlo en acopio.</p><div class="pl-ds">'+A.map(ficha).join('')+'</div><p class="va">No llevas ningún día. Toca abajo los que subieron al camión.</p></section>'+
    '<section class="dz-c zi pl-g" data-gr="no"><div class="ca"><h3>Se queda en acopio</h3><button class="dz-b ch" data-x="todo">Llevar todo</button></div><p class="ay">Toca un día para subirlo al camión.</p><div class="pl-ds">'+B.map(ficha).join('')+'</div><p class="va">No se queda nada.</p></section>'+
    '<button class="dz-b zi" data-x="rec">'+ic('recibo',20)+'Ver los recibos de cada día</button>'+
    (V.length?'<section class="dz-c zi pl-vi"><button class="cm-ln" data-ab="v" aria-expanded="'+!!P.v+'">'+ic('alerta',22)+'<span><b>'+pl(nr,'recibo viejo sin acta','recibos viejos sin acta')+'</b><small>De hace más de '+EN.data.diasViejo+' días</small></span>'+ic('der',18)+'</button><div class="cm-pl'+(P.v?' ve':'')+'"'+(P.v?'':' inert')+'><div><p>Tócalos solo si de verdad van en este viaje. Si no, avísale a Logística.</p><div class="pl-ds" data-gr="vi">'+V.map(ficha).join('')+'</div></div></div></section>':'')+ultimas()+'</div></div>'+pieH()+'</div>';}
function cuantos(t){return pl(t.recibos,'recibo','recibos')+', '+pl(t.bultos,'bulto','bultos');}
function camiones(){return flotaV().map(function(v){return '<button data-veh="'+E(v.placa)+'" aria-pressed="'+(v.placa===S.veh)+'">'+CM.dib('der',1,v.placa,1)+'<b>'+E(v.placa)+'</b><small>'+E(CM.nombre(v))+'</small></button>';}).join('');}
function ultimas(){var A=(EN.data&&EN.data.actas)||[];if(!A.length)return'';return '<section class="dz-c zi pl-ua"><button class="cm-ln" data-ab="u" aria-expanded="'+!!P.u+'">'+ic('recibo',22)+'<span><b>Tus últimas actas</b><small>La última, '+E(dLargo(A[0].fecha))+', con '+k1(A[0].kg)+' kg</small></span>'+ic('der',18)+'</button><div class="cm-pl'+(P.u?' ve':'')+'"'+(P.u?'':' inert')+'><div>'+A.map(function(a){return '<button class="r" data-acta="'+E(a.actaId)+'"><span><b>'+E(a.actaId)+'</b><small>'+E(X.May(dLargo(a.fecha)))+(a.vehiculo?', '+E(a.vehiculo):'')+'</small></span><em>'+k1(a.kg)+' kg</em>'+ic('der',18)+'</button>';}).join('')+'</div></div></section>';}
/* cada día que va es un bloque dentro de la caja del camión */
function bloques(ya){var s=q1('.pl-ca .cm-d svg');if(!s)return;var z=q1('.zn[data-z=caja]',s),A=va(),N=Math.max(6,G().filter(function(g){return !g.viejo||S.sel[g.clave];}).length),g=q1('.pl-bl',s);if(!z)return;
  if(!g||g.childNodes.length!==N){if(g)g.remove();var mo=CM.modelo(S.veh),b=(z.querySelector('.fo')||z).getBBox(),r=mo==='hino'?[-159,-146,216,99]:mo==='dmax'?[-123,-131,111,84]:[b.x+b.width*.05,b.y+b.height*.1,b.width*.9,b.height*.8],f=1,mj=0,cf=1;
    for(var i=1;i<=N;i++){var co=Math.ceil(N/i),l=Math.min(r[2]/co,r[3]/i);if(l>mj+.01){mj=l;f=i;cf=co;}}var pw=r[2]/cf,ph=Math.min(r[3]/f,pw*1.12),h='';for(i=0;i<N;i++){var c=Math.floor(i/f),y=i%f;h+='<rect x="'+(r[0]+c*pw+pw*.06).toFixed(1)+'" y="'+(r[1]+r[3]-(y+1)*ph+ph*.06).toFixed(1)+'" width="'+(pw*.88).toFixed(1)+'" height="'+(ph*.88).toFixed(1)+'" rx="3"/>';}
    g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','pl-bl'+(ya?' ya':''));g.innerHTML=h;s.appendChild(g);void g.getBoundingClientRect();}
  qa('rect',g).forEach(function(e,i){e.style.transitionDelay=(quieto()?0:Math.abs(i-(g._n||0))*24)+'ms';e.classList.toggle('on',i<A.length);});g._n=A.length;s.setAttribute('aria-label',(S.veh||'Camión')+' con '+pl(A.length,'día cargado','días cargados'));setTimeout(function(){g.classList.remove('ya');},60);}
/* las líneas del dibujo pueden llegar después de abrir la pantalla */
CM.llega=function(){var c=q1('#en-cuerpo .pl-ca .cm-d');if(!c||!S)return;c.innerHTML=CM.dib('der',1,S.veh);var v=q1('#en-cuerpo .cm-ve');if(v)v.innerHTML=camiones();bloques(1);};
function sube(e,b){if(!e)return;var a=Number(e.dataset.n)||0;e.dataset.n=b;if(quieto()||a===b){e.textContent=k1(b);return;}var t0=performance.now(),id=e._t=Math.random();(function p(t){if(e._t!==id)return;var x=Math.max(0,Math.min(1,(t-t0)/420));x=1-Math.pow(1-x,3);e.textContent=k1(a+(b-a)*x);if(x<1&&e.isConnected)requestAnimationFrame(p);else e.textContent=k1(b);})(t0);}
/* los días cambian de lado deslizándose; solo se mueve lo que cambió */
function mueve(ks,si){var R=raiz(),T=qa('.pl-d',R),a=T.map(function(e){return e.getBoundingClientRect();}),v0={};qa('.pl-g,.pl-de>*',R).forEach(function(e){v0[qa('*',R).indexOf(e)]=1;});
  ks.forEach(function(k){if(si)S.sel[k]=true;else delete S.sel[k];});guarda();
  var por={};T.forEach(function(e){por[e.dataset.g]=e;});var c={si:q1('[data-gr=si] .pl-ds',R),no:q1('[data-gr=no] .pl-ds',R),vi:q1('[data-gr=vi]',R)};
  G().forEach(function(g){var e=por[g.clave],d=S.sel[g.clave]?c.si:g.viejo&&c.vi?c.vi:c.no;if(!e)return;if(e.parentNode!==d||d.lastChild!==e)d.appendChild(e);e.setAttribute('aria-label',e.getAttribute('aria-label').replace(/(Dejar en acopio|Llevar en el camión)$/,S.sel[g.clave]?'Dejar en acopio':'Llevar en el camión'));});
  if(!quieto())T.forEach(function(e,i){var n=e.getBoundingClientRect(),x=a[i].left-n.left,y=a[i].top-n.top;if(!n.width||!a[i].width||!x&&!y)return;var m=ks.indexOf(e.dataset.g)>=0;if(m)e.style.zIndex=3;e.animate([{transform:'translate('+x+'px,'+y+'px)'+(m?' scale(1.04)':'')},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=function(){e.style.zIndex='';};});
  var t=tot(va());sube(q1('.pl-kg [data-n]',R),t.kg);q1('.pl-kg .cu',R).textContent=cuantos(t);q1('.tp',R).innerHTML=tipos(t)||'&nbsp;';vacios();bloques();pie();}
function vacios(){var R=raiz();qa('.pl-g',R).forEach(function(s){var n=!!q1('.pl-d',s);s.classList.toggle('sin',!n);q1('.ca .dz-b',s).disabled=!n;});var vi=q1('.pl-vi',R);if(vi){var L=G().filter(function(g){return g.viejo&&!S.sel[g.clave];}),n=L.reduce(function(s,g){return s+g.recibos.length;},0);q1('b',vi).textContent=n?pl(n,'recibo viejo sin acta','recibos viejos sin acta'):'Los recibos viejos van en el camión';}}
function hojaRec(){var W=[],o={};G().forEach(function(g){var d=X.fe(g.fecha),l=new Date(d);l.setDate(d.getDate()-(d.getDay()+6)%7);var k=l.toISOString().slice(0,10);if(!o[k]){o[k]={k:k,l:l,g:[]};W.push(o[k]);}o[k].g.push(g);});
  var hh=function(){return '<div class="dz-en cm pl-hr"><h2>Los recibos de cada día</h2><p>Lo que está pendiente de entregar, por semana.</p>'+W.map(function(w){var si=w.g.every(function(g){return S.sel[g.clave];});return '<div class="pl-sm"><h3>Semana del '+w.l.getDate()+' de '+X.MES[w.l.getMonth()]+'</h3><button class="dz-b ch" data-sem="'+w.k+'">'+(si?'Dejar la semana':'Llevar la semana')+'</button></div>'+w.g.map(function(g){return '<div class="dz-c"><div class="r"><span><b>'+E(X.May(dLargo(g.fecha)))+'</b><small>'+(S.sel[g.clave]?'Va en el camión':'Se queda en acopio')+(esYo(g)?'':', recogido por '+E(g.responsable))+'</small></span><em>'+k1(g.kg)+' kg</em></div>'+g.recibos.map(function(z){return '<div class="r re"><span><b>'+E(z.cliente)+'</b><small>'+E(z.recibo||'Sin número')+'</small></span><em>'+k1(z.kg)+' kg</em></div>';}).join('')+'</div>';}).join('');}).join('')+'</div>';};
  D.hoja(hh(),'Recibos de cada día',function(e){var b=e.target.closest('[data-sem]');if(!b)return;var w=o[b.dataset.sem],si=w.g.every(function(g){return S.sel[g.clave];});mueve(w.g.map(function(g){return g.clave;}),!si);var c=q1('.dz-velo .cu'),y=c.scrollTop;c.innerHTML=hh();c.scrollTop=y;});q1('.dz-velo').classList.add('cm-v');}

/* ── 2 · quién recibe ── */
function destinos(){var A=EN.data.destinos||[],f=A.filter(function(d){return d!=='Planta de Tratamiento Autorizada';});return{a:(f.length?f:A).slice(0,2),b:A.filter(function(d){return(f.length?f:A).slice(0,2).indexOf(d)<0;})};}
function recibe(){var d=destinos(),R=(EN.data.receptores||[]),fu=S.rec&&R.indexOf(S.rec)<0,bt=function(x){return '<button data-de="'+E(x)+'" aria-pressed="'+(x===S.dest)+'">'+E(x)+'</button>';},mas=P.mas||d.b.indexOf(S.dest)>=0;
  return '<div class="cm pl"><div class="dz-2"><div class="col"><section class="dz-c zi pl-ll"><div class="ln">'+palomita()+'<span><b>Llegaste a las '+hr(S.lleg)+'</b><small>'+(S.corr?'Hora corregida por ti':'La salida se anota al firmar')+'</small></span><button class="dz-b ch" data-x="hora">Corregir</button></div></section>'+
    '<section class="dz-c zi"><h3>¿Dónde entregas?</h3><div class="pl-dt">'+d.a.map(bt).join('')+(mas?d.b.map(bt).join(''):'')+'</div>'+(d.b.length&&!mas?'<button class="cm-vm pl-lk" data-x="mas">Otro destino</button>':'')+'</section></div>'+
   '<div class="col"><section class="dz-c zi"><h3>¿Quién recibe en planta?</h3>'+(R.length?'<div class="cm-ch pl-re">'+R.map(function(r){return '<button data-re="'+E(r)+'" aria-pressed="'+(r===S.rec&&!S.otra)+'">'+E(r)+'</button>';}).join('')+'<button data-re="" aria-pressed="'+!!(S.otra||fu)+'">Otra persona</button></div>':'')+'<div class="cm-pl pl-ot'+(S.otra||fu||!R.length?' ve':'')+'"'+(S.otra||fu||!R.length?'':' inert')+'><div><label class="cm-in">Nombre y apellido<input id="pl-rec" autocomplete="off" value="'+(S.otra||fu||!R.length?E(S.rec):'')+'" placeholder="Escribe el nombre"></label></div></div></section>'+
    '<section class="dz-c zi pl-ob"><button class="cm-ln" data-x="obs" aria-expanded="'+!!(S.obsA||S.obs)+'">'+ic('nota',22)+'<span><b>Agregar una observación</b><small>Opcional. Sale en el acta</small></span>'+ic('der',18)+'</button><div class="cm-pl'+(S.obsA||S.obs?' ve':'')+'"'+(S.obsA||S.obs?'':' inert')+'><div><label class="cm-in">Observación<input id="pl-obs" maxlength="500" autocomplete="off" value="'+E(S.obs)+'" placeholder="Ej.: una bolsa llegó rota"></label></div></div></section></div></div>'+pieH()+'</div>';}
function hojaHora(){D.hoja('<div class="dz-en cm"><h2>¿A qué hora llegaste?</h2><p>Úsalo solo si se te pasó tocar «Llegué a planta».</p><label class="cm-in">Hora de llegada<input id="pl-h" type="time" value="'+E(S.lleg)+'" max="'+ahoraHM()+'"></label><p class="fl" role="status"></p><button class="dz-b pri gr" data-ok="1">Guardar la hora</button></div>','Corregir la hora de llegada',function(e){if(!e.target.closest('[data-ok]'))return;var v=$i('pl-h').value,f=q1('.dz-velo .fl'),J=JORNADA&&!JORNADA.cerrada&&JORNADA.fecha===hoyISO()?JORNADA:null;f.className='fl er';if(!v){f.textContent='Escribe la hora.';return;}if(v>ahoraHM()){f.textContent='Esa hora todavía no ha pasado.';return;}if(J&&J.horaInicio&&v<J.horaInicio.slice(0,5)){f.textContent='A esa hora no habías salido: tu jornada empezó a las '+hr(J.horaInicio);return;}if(v!==S.lleg){S.lleg=v;S.corr=true;guarda();}D.cierraHoja();pinta(1);});q1('.dz-velo').classList.add('cm-v');}

/* ── el pie: un solo botón, y dice qué falta ── */
function falta(){var L=va();if(S.paso===1)return !S.veh?'Elige el camión.':!L.length?'Sube al menos un día al camión.':'';return !S.dest?'Elige dónde entregas.':!S.rec.trim()?'Elige quién recibe.':'';}
function pieH(){return '<div class="cm-pie"><div class="ba"><i></i></div><div class="fi"><p class="fl" role="status"></p><div class="cu"><small>En el camión</small><b></b></div><button class="dz-b pri gr" data-x="sig"></button></div></div>';}
function pie(){var R=raiz(),b=R&&q1('[data-x=sig]',R);if(!b)return;if(S.paso===1)vacios();var f=falta(),t=tot(va());b.disabled=!!f;b.innerHTML=S.paso===1?(S.lleg?'Sigue: quién recibe':'Llegué a planta'):'Sigue: la firma';q1('.cm-pie .fl',R).textContent=f||(S.paso===1&&!S.lleg?'Tócalo al llegar: guarda la hora.':'');q1('.cm-pie .cu b',R).textContent=k1(t.kg)+' kg';q1('.cm-pie .ba i',R).style.transform='scaleX('+(S.paso===1?(S.lleg?.34:.12):f?.5:.67)+')';}
function sigue(){if(falta())return;if(S.paso===1){if(!S.lleg){S.lleg=ahoraHM();S.corr=false;}P.cam=false;ir(2);}else firma();}

/* ── 3 · la firma: la misma pantalla de los recibos ── */
/* primero firma quien entrega y después quien recibe; las dos salen en el acta */
var F=null;
function yo(){return(USUARIO&&USUARIO.nombre)||'';}
function quienF(k){return k?S.rec.trim():yo();}
function firma(){var L=va(),t=tot(L),f=L.map(function(g){return g.fecha;}).sort(),I=[['ptl-bolsas.png','Bioinfeccioso','bio'],['ptl-punzo.png','Punzocortante','punzo'],['ptl-lleno.png','Anatomopatológico','anato']];F={k:0,S:[[],[]],s:null};F.s=F.S[0];
  var v=document.createElement('div');v.id='cx-f';v.className='cx pl-f';v.innerHTML='<header><button class="cx-x" data-f="no" aria-label="Volver">'+ic('atras',22)+'</button><div><h2></h2><p>Entrega en '+E(S.dest)+'</p></div></header><div class="cx-b q-fi"><section class="q-iz zi"><p>'+E(S.veh)+', llegó a las '+hr(S.lleg)+' Recibos del '+E(dLargo(f[0]))+(f[f.length-1]!==f[0]?' al '+E(dLargo(f[f.length-1])):'')+'.</p><ul class="q-lo">'+I.filter(function(x){return t[x[2]]>0;}).map(function(x){return '<li><img alt="" src="'+x[0]+'"><span><b>'+x[1]+'</b></span><em>'+k1(t[x[2]])+' kg</em></li>';}).join('')+'</ul><div class="q-tt"><span>'+cuantos(t)+'</span><b>'+k1(t.kg)+' kg</b></div>'+
    '<div class="pl-qf" role="tablist" aria-label="Quién firma">'+[0,1].map(function(k){return '<button role="tab" data-q="'+k+'"><i></i><span><small>'+(k?'Recibe':'Entrega')+'</small><b>'+E(quienF(k))+'</b></span></button>';}).join('')+'</div></section><section class="q-pd zi"><canvas aria-label="Espacio para firmar"></canvas><span class="q-gu"></span><i class="q-ra"></i><div class="q-ar"><button class="dz-b" data-f="des" disabled>'+ic('vuelve')+'Deshacer</button><button class="dz-b" data-f="lim" disabled>Borrar</button></div></section></div><footer><p class="pl-pf"></p><button class="dz-b pri" data-f="ok"></button></footer>';
  var o=$i('cx-f');if(o)o.remove();document.body.appendChild(v);qa('.zi',v).forEach(function(e,i){e.style.setProperty('--i',i);});
  var cv=q1('canvas',v),mide=F.mide=function(){var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);if(!r.width||!F)return;cv.width=r.width*d;cv.height=r.height*d;trazo();},pt=function(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];};F.cv=cv;setTimeout(mide,20);
  cv.onpointerdown=function(e){if(!F||F.env||F.pasa)return;e.preventDefault();cv.setPointerCapture(e.pointerId);F.a=[pt(e)];F.s.push(F.a);trazo();est();};cv.onpointermove=function(e){if(!F||!F.a)return;(e.getCoalescedEvents?e.getCoalescedEvents():[e]).forEach(function(x){F.a.push(pt(x));});trazo();};cv.onpointerup=cv.onpointercancel=function(){if(F)F.a=null;};
  v.onclick=function(e){if(!F||F.env||F.pasa)return;var q=e.target.closest('[data-q]');if(q){if(!q.disabled)turno(+q.dataset.q);return;}var b=e.target.closest('[data-f]');if(!b||b.disabled)return;var a=b.dataset.f;if(a==='no')atrasF();if(a==='des'){F.s.pop();trazo();est();}if(a==='lim'){F.s.length=0;trazo();est();}if(a==='ok'){if(F.k)genera();else turno(1);}};est();}
function atrasF(){if(F.k)turno(0);else cierraF();}
/* cambia de mano: la firma de antes sale hacia un lado y el espacio limpio entra por el otro */
function turno(k){if(!F||F.k===k)return;var v=$i('cx-f'),c=[q1('canvas',v),q1('.q-gu',v)],d=k>F.k?1:-1,pone=function(){if(!F)return;F.k=k;F.s=F.S[k];F.a=null;F.pasa=false;trazo();est();if(!quieto())c.concat(q1('header>div',v)).forEach(function(e){e.animate([{opacity:0,transform:'translateX('+d*34+'px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});});};
  if(quieto())return pone();F.pasa=true;c.forEach(function(e){e.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+-d*26+'px)'}],{duration:170,easing:'ease-in'});});setTimeout(pone,165);}
function cierraF(ya){F=null;if(P.viejo){P.viejo=false;setTimeout(carga,ya?0:200);}var v=$i('cx-f');if(!v)return;if(ya||quieto())return v.remove();v.classList.add('sale');setTimeout(function(){v.remove();},190);}
function pasa(g,w,h,T){g.strokeStyle=g.fillStyle='#0F3B66';g.lineCap=g.lineJoin='round';(T||F.s).forEach(function(a){var q=a.map(function(p){return[p[0]*w,p[1]*h];});g.beginPath();if(q.length<3){g.arc(q[0][0],q[0][1],g.lineWidth*.7,0,7);g.fill();return;}g.moveTo(q[0][0],q[0][1]);for(var k=1;k<q.length-1;k++)g.quadraticCurveTo(q[k][0],q[k][1],(q[k][0]+q[k+1][0])/2,(q[k][1]+q[k+1][1])/2);g.stroke();});}
function trazo(){var c=F.cv,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.lineWidth=3*Math.min(devicePixelRatio||1,2.5);pasa(g,c.width,c.height);}
function est(){var v=$i('cx-f'),n=F.s.length,k=F.k,b=q1('[data-f=ok]',v),p=q1('.pl-pf',v),r=!F.S[0].length;qa('.q-ar button',v).forEach(function(x){x.disabled=!n;});q1('.q-pd',v).classList.toggle('si',n>0);
  q1('h2',v).textContent=k?'Firma quien recibe':'Firma quien entrega';q1('.q-gu',v).textContent='Firma aquí, '+pila(quienF(k));p.classList.remove('er');p.textContent=k?'Al firmar, planta confirma que recibió estos desechos.':'Al firmar, confirmas que entregas estos desechos.';
  qa('.pl-qf button',v).forEach(function(x,i){x.setAttribute('aria-selected',i===k);x.disabled=i===1&&r;x.classList.toggle('lista',F.S[i].length>0);});
  b.disabled=!n||k&&r;b.textContent=!n?(k?'Falta la firma de planta':'Falta tu firma'):k?(r?'Falta la firma de quien entrega':'Generar el acta'):'Sigue: firma quien recibe';}
/* se recorta a lo firmado: sale del mismo tamaño en el acta, sea teléfono o tablet */
function imagen(T){var w=F.cv.width,h=F.cv.height,Q=[],R=[];T.forEach(function(a){a.forEach(function(p){Q.push(p[0]*w);R.push(p[1]*h);});});var x0=Math.min.apply(null,Q),y0=Math.min.apply(null,R),bw=Math.max(40,Math.max.apply(null,Q)-x0),bh=Math.max(20,Math.max.apply(null,R)-y0),k=Math.min(560/bw,168/bh),o=document.createElement('canvas');o.width=600;o.height=200;var g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,600,200);g.lineWidth=6;pasa(g,1,1,T.map(function(a){return a.map(function(p){return[(p[0]*w-x0)*k+(600-bw*k)/2,(p[1]*h-y0)*k+(200-bh*k)/2];});}));return o.toDataURL('image/png');}
function genera(){var L=va(),t=tot(L),v=$i('cx-f'),b=q1('[data-f=ok]',v),a={id:'E'+Date.now()+Math.random().toString(36).slice(2,6),hora:ahoraHM(),kg:t.kg,t:t,lleg:S.lleg,rec:S.rec,d:{grupos:L.map(function(g){return g.clave;}),recibe:S.rec.trim(),destino:S.dest,vehiculo:S.veh,llegada:S.lleg,salida:ahoraHM(),fecha:hoyISO(),observaciones:S.obs,firma:imagen(F.S[1]),firmaEntrega:imagen(F.S[0]),operador:yo(),recibos:{},kgFirmado:t.kg}};a.d.entregaId=a.id;L.forEach(function(g){a.d.recibos[g.clave]=g.recibos.map(function(z){return z.recibo;});});F.env=true;b.disabled=true;b.textContent='Generando el acta';
  manda(a,function(r){listo(a,r);},function(er,red,ch){if(red){var c=cola();c.push(a);guardarLocal(KC,c);listo(a,null);arma();}else{F.env=false;b.disabled=false;b.textContent='Generar el acta';var p=q1('.pl-pf',v);p.textContent=er;p.classList.add('er');P.viejo=!!ch;}});}
function manda(a,ok,mal){google.script.run.withSuccessHandler(function(r){r&&r.ok?ok(r):mal((r&&r.error)||'No se pudo generar el acta.',false,r&&r.choque);}).withFailureHandler(function(){mal('Sin señal.',true);}).api_generarActaDias(PIN,a.d);}
function listo(a,r){var q=G().filter(function(g){return a.d.grupos.indexOf(g.clave)<0&&!g.viejo;});P.res={a:a,r:r,q:tot(q),nq:q.length};if(RUTA&&RUTA.info&&RUTA.info.tipo==='planta'){RUTA.plantaHecha=true;guardarLocal(K_PAR,RUTA);}if(r&&EN.data)EN.data.grupos=EN.data.grupos.filter(function(g){return a.d.grupos.indexOf(g.clave)<0;});var ve=S.veh;S=limpio();S.veh=ve;S.paso=4;guarda();cierraF();pinta();if(window.cargarKgPlanta)cargarKgPlanta();}

/* ── sin señal: la cola sale sola ── */
function arma(){clearTimeout(P.t);var c=cola().filter(mia)[0];if(c)P.t=setTimeout(function(){envia();},(P.cada||30000)*(c.err?10:1));}
function envia(mano){var a=cola().filter(mia)[0];if(!a||P.env||!PIN)return;P.env=true;manda(a,function(r){P.env=false;var c2=cola().filter(function(x){return x.id!==a.id;});guardarLocal(KC,c2);if(EN.data)EN.data.grupos=EN.data.grupos.filter(function(g){return a.d.grupos.indexOf(g.clave)<0;});if(P.res&&P.res.a.id===a.id)P.res.r=r;D.aviso('Acta '+r.actaId+' enviada');repinta();if(c2.filter(mia).length)envia();else if(INI_TAB==='entrega'&&!F&&S&&S.paso===1)carga();},
  function(er,red){P.env=false;var c=cola(),x=c.filter(function(z){return z.id===a.id;})[0],y=red?'':er;if(x&&(x.err||'')!==y){x.err=y;c.push(c.splice(c.indexOf(x),1)[0]);guardarLocal(KC,c);if(P.res&&P.res.a.id===a.id)P.res.a.err=y;repinta();}if(mano)D.aviso(red?'Todavía no hay señal. El acta sigue guardada.':'El acta todavía no sale. Sigue guardada.');arma();});}
function repinta(){var e=document.activeElement;if(!(e&&e.tagName==='INPUT')&&INI_TAB==='entrega'&&!$i('cx-f')&&!q1('.dz-velo')&&EN.data&&S)pinta(P.res&&S.paso===4?0:1);}
function subeRec(b){var n=sinSubir(),v=0;b.disabled=true;b.textContent='Enviando';sincronizar(true);(function mira(){setTimeout(function(){if(!raiz()||INI_TAB!=='entrega')return;if(sinSubir()<n){carga();return;}if(++v<16)return mira();pinta(1);D.aviso('Los recibos no salieron. Siguen guardados.');},700);})();}
addEventListener('online',function(){setTimeout(envia,800);});

/* ── 4 · el acta ── */
function palomita(){return '<span class="q-ck"><svg viewBox="0 0 52 52"><path d="M14 27l8.500 8.500L39 18"/></svg></span>';}
function acta(){var x=P.res;if(!x)return viaje();var a=x.a,r=x.r,J=JORNADA&&!JORNADA.cerrada,fin=J&&(RUTA.paradas||[]).length&&!(RUTA.paradas||[]).some(function(p){return !pAtendida_(p);});
  var f=function(k,v){return '<div class="r"><span>'+k+'</span><em>'+v+'</em></div>';};
  return '<div class="cm pl"><div class="pl-uno pl-ok'+(r?'':' oj')+'"><section class="dz-c zi">'+(r?palomita():'<span class="q-ck rl">'+ic('reloj',26)+'</span>')+'<h2>'+(r?'Acta '+E(r.actaId):'Acta guardada en '+eq())+'</h2><p>'+(r?'Planta recibió <b>'+k1(a.kg)+' kg</b>.':a.err?'Está firmada, pero no ha salido. '+E(a.err):'Está firmada. Sale sola cuando vuelva la señal y su número aparece aquí.')+'</p>'+
    '<div class="da">'+f('Entregó',E(a.d.operador))+f('Recibió',E(a.d.recibe))+f('Destino',E(a.d.destino))+f('Camión',E(a.d.vehiculo))+f('Llegada y salida',hr(a.d.llegada)+' a '+hr(r&&r.salida||a.d.salida))+f('Entregado',k1(a.kg)+' kg, '+pl(a.t.bultos,'bulto','bultos'))+(x.nq?f('Quedó en acopio',k1(x.q.kg)+' kg de '+pl(x.nq,'día','días')):'')+'</div>'+
    (r?'<button class="dz-b" data-acta="'+E(r.actaId)+'">'+ic('recibo',20)+'Ver el acta completa</button>':'<button class="dz-b" data-x="envia">Enviar ahora</button>')+
    (fin?'<button class="dz-b pri gr" data-x="cierra">'+ic('bandera',22)+'Cerrar la jornada</button><button class="dz-b" data-x="ruta">Volver a la ruta</button>':'<button class="dz-b pri gr" data-x="ruta">Volver a la ruta</button>')+'</section></div></div>';}

/* ══ TOQUES ══ */
function clic(e){var t=e.target,b=t.closest('.pl-d');if(b){mueve([b.dataset.g],!S.sel[b.dataset.g]);return;}
  if((b=t.closest('[data-acta]'))){abrirActa(b.dataset.acta);return;}
  if((b=t.closest('[data-ab]'))){var k=b.dataset.ab;P[k]=!P[k];abre(b,P[k]);return;}
  if((b=t.closest('[data-veh]'))){if(b.dataset.veh!==S.veh)camion(b.dataset.veh);return;}
  if((b=t.closest('[data-de]'))){S.dest=b.dataset.de;guarda();marca('[data-de]',b);pie();return;}
  if((b=t.closest('[data-re]'))){S.otra=!b.dataset.re;S.rec=b.dataset.re;guarda();marca('[data-re]',b);var o=q1('.pl-ot');o.classList.toggle('ve',S.otra);o.inert=!S.otra;if(S.otra){$i('pl-rec').value='';$i('pl-rec').focus();}pie();return;}
  if(!(b=t.closest('[data-x]'))||b.disabled)return;var x=b.dataset.x;
  if(x==='sig')sigue();if(x==='reint')carga();if(x==='rec')hojaRec();if(x==='hora')hojaHora();if(x==='envia')envia(1);if(x==='sube')subeRec(b);
  if(x==='ning')mueve(va().map(function(g){return g.clave;}),false);if(x==='todo')mueve(G().filter(function(g){return !g.viejo;}).map(function(g){return g.clave;}),true);
  if(x==='cam'){P.cam=!P.cam;b.textContent=P.cam?'Listo':'Cambiar camión';abre(b,P.cam,q1('.pl-cv'));}
  if(x==='obs'){S.obsA=b.getAttribute('aria-expanded')!=='true';guarda();abre(b,S.obsA);if(S.obsA)$i('pl-obs').focus();}
  if(x==='mas'){P.mas=true;pinta(1);}
  if(x==='ruta'){sale();D.ir('hub');}if(x==='cierra'){sale();mostrarTab('jornada');irACierre_();}}
function sale(){S.paso=1;S.sel=null;guarda();P.res=null;}
function abre(b,si,p){p=p||b.closest('section').querySelector('.cm-pl');b.setAttribute('aria-expanded',!!si);p.classList.toggle('ve',!!si);p.inert=!si;}
function marca(s,b){qa(s,raiz()).forEach(function(x){x.setAttribute('aria-pressed',x===b);});}
/* al cambiar de camión, el dibujo de antes se va y entra el nuevo con su carga */
function camion(p){S.veh=p;CM.veh=p;guarda();var R=raiz(),c=q1('.pl-ca .cm-d',R),v=q1('svg',c),pone=function(){c.innerHTML=CM.dib('der',1,p);bloques();if(!quieto())q1('svg',c).animate([{opacity:0,transform:'translateX(34px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});};
  qa('[data-veh]',R).forEach(function(x){x.setAttribute('aria-pressed',x.dataset.veh===p);});q1('.pla',R).textContent=p;q1('.mo',R).textContent=vehN(p);
  qa('.pl-de>.pl-av,.pl-de>.pl-co',R).forEach(function(e){e.remove();});q1('.pl-de',R).insertAdjacentHTML('afterbegin',avisos());
  if(quieto())pone();else{v.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-26px)'}],{duration:170,fill:'forwards',easing:'ease-in'});setTimeout(pone,170);}pie();}
function escribe(e){if(e.target.id==='pl-rec')S.rec=e.target.value;if(e.target.id==='pl-obs')S.obs=e.target.value;guarda();pie();setTimeout(function(){var s=$i('pantalla-entrega');if(s)s._s=0;},0);}

/* ══ ENGANCHES ══ */
var act=function(){return P.on&&D.on;};
enCargar_=function(){return act()?carga():ca0.apply(this,arguments);};
var pi0=enPintar_;enPintar_=function(){return act()?pinta(1):pi0.apply(this,arguments);};
var ti0=C38.T.entrega;C38.T.entrega=function(){if(!act())return ti0.apply(this,arguments);var s=S&&EN.data?S.paso===4?'Acta':S.paso===2?'Quién recibe':'Qué va en el camión':'';return{t:innerWidth<600?'Entrega':'Entrega en planta',s:s};};
var at0=C38.atras;C38.atras=function(){if(act()&&INI_TAB==='entrega'&&!q1('.dz-velo')&&S){if($i('cx-f')&&F){atrasF();return true;}if(S.paso===2){ir(1);return true;}if(S.paso===4)sale();}return at0.apply(this,arguments);};
var hc0=D.hayCx,ac0=D.atrasCx,cc0=D.cierraCx;D.hayCx=function(){return F?'f':hc0.apply(this,arguments);};D.atrasCx=function(){if(F){if(!F.env&&!F.pasa)atrasF();return true;}return ac0.apply(this,arguments);};D.cierraCx=function(){if(F)cierraF(1);return cc0.apply(this,arguments);};
addEventListener('resize',function(){if(F&&F.mide)setTimeout(F.mide,120);});
P.limpia=function(){S=null;P.res=null;P.vieja='';P.cam=P.v=P.u=P.mas=false;P.env=false;clearTimeout(P.t);[K,KC,KL].forEach(function(k){guardarLocal(k,null);});EN.data=null;EN.vuelo=false;if(F||$i('cx-f'))cierraF(1);};
P.st=function(){return lee();};P.firma=firma;P.pinta=pinta;P.ir=ir;arma();
})();
