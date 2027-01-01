/* 3.212 · Camión, la pestaña del conductor (maqueta aprobada por Álvaro el 30 dic): el dibujo que se toca, un botón según el momento, y las revisiones por zonas.
   Usa los mismos datos y guarda lo mismo que hoy (api_guardarRevision, api_guardarCombustible, api_abrirJornada, api_cerrarJornada). */
(function(){
'use strict';
var D=window.DIA;if(!D||!D.x||!window.CAMION)return;
var X=D.x,ic=X.ic,E=X.E,pl=X.pl,hr=X.hr,CM=window.CM={on:true,cara:'',ab:{}};
var $i=function(x){return document.getElementById(x);},q1=function(s,r){return(r||document).querySelector(s);},qa=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
function quieto(){return matchMedia('(prefers-reduced-motion:reduce)').matches;}
function km(n){return nMiles_(n)+' km';}
function fecha(f){var d=X.fe(f);return X.DIAS[d.getDay()]+' '+d.getDate()+' de '+X.MES[d.getMonth()];}
function pila(n){return String(n||'').split(' ')[0];}
function rpc(fn){var a=[].slice.call(arguments,1);return new Promise(function(ok,mal){google.script.run.withSuccessHandler(function(r){r&&r.ok?ok(r):mal(Error((r&&r.error)||'No se pudo guardar.'));}).withFailureHandler(function(){mal(Error('Sin señal: no se envió. Vuelve a tocar el botón cuando haya señal.'));})[fn].apply(null,[PIN].concat(a));});}

/* ══ EL DIBUJO: cada vehículo con el suyo, sacado de su modelo 3D; si uno no tiene modelo, el de la inspección mensual ══ */
var MO=leerLocal('ecovsa_modelos',{})||{},NOM={hino:'Hino 300',dmax:'Isuzu D-Max'},tl=0,mal=false;
/* las líneas se piden una vez, solo para el conductor; mientras llegan queda el lugar, y si no llegan sale el dibujo de siempre */
function trae(){if(window.CAMLIN||tl)return;tl=1;var e=document.createElement('script');e.src='camion-lineas.js?v=3212';e.onload=repinta;e.onerror=function(){e.remove();mal=true;repinta();setTimeout(function(){tl=0;},30000);};document.head.appendChild(e);}
function repinta(){try{var c=q1('#dz .cm-d');if(D.v==='jornada'&&c){c.innerHTML=dib(CM.cara);pintaMarcas();}if(q1('.cm-rv')){q1('.cm-rv .cm-iz .cm-d').innerHTML=dib(act().v,1);qa('.cm-rv [data-veh]').forEach(function(b){var g=q1('svg',b);if(g)g.outerHTML=dib('der',1,b.dataset.veh,1);});pinta1();}else if(q1('.cm-bq'))pintaBloqueo();if(CM.llega)CM.llega();}catch(e){console.error(e);}}
function modelo(p){var v=((window.FLOTA||{}).vehiculos||[]).filter(function(x){return x.placa===p;})[0];if(v){var m=NOM[v.modelo3d]?v.modelo3d:/hino/i.test(v.marca)?'hino':/d-?max/i.test(v.marca)?'dmax':'gen';if(MO[p]!==m){MO[p]=m;guardarLocal('ecovsa_modelos',MO);}}return MO[p]||'';}
function nombre(v){return v.marca||NOM[modelo(v.placa)]||'';}
function cuatro(){return modelo(CM.veh)==='dmax';}
function txP(t){return cuatro()?String(t).replace('Las 6 llantas','Las 4 llantas'):t;}
function zo(z){var x=ZO[z];return x&&cuatro()&&/^llanta-tras/.test(z)?{p:x.p,d:/der$/.test(z)?'Tras. derecha':'Tras. izquierda'}:x;}
var VB={izq:'-3 2 286 126',der:'-3 2 286 126',fre:'-4 0 108 138',atr:'-4 0 108 138',arr:'2 6 264 102'},CARA={izq:'Izquierdo',fre:'Frente',der:'Derecho',atr:'Atrás'},ORD=['izq','fre','der','atr'],GR={};
function cara(v){if(GR[v])return GR[v];var a=['izq','der'],b=['fre','atr','arr'],t=document.createElement('div'),k=a.indexOf(v);t.innerHTML=k>=0?CAMION.costados([]):CAMION.resto([]);var g=t.querySelectorAll('svg>g')[k>=0?k:b.indexOf(v)];qa('text,title',g).forEach(function(x){x.remove();});return GR[v]=g.innerHTML;}
function dib(vs,ro,p,mini){trae();var mo=modelo(p||CM.veh),L=(window.CAMLIN||{})[mo];if(!L&&NOM[mo]&&!mal)mo='';return [].concat(vs).map(function(v){var g=L?L[v][1]:mo?cara(v):'';if(mini)g=g.replace(/<path class="li"[^>]*>/g,'');return '<svg class="cm-s c-'+v+(mini?' mi':'')+'" viewBox="'+(L?L[v][0].join(' '):VB[v])+'" role="img" aria-label="'+(mini?'':'Dibujo del '+E(p||CM.veh||'camión')+', '+(v==='arr'?'desde arriba':CARA[v].toLowerCase()))+'"'+(ro?'':' data-toca="1"')+'>'+g+'</svg>';}).join('');}
function marca(caja,m){qa('.zn',caja).forEach(function(g){var z=g.dataset.z;['sel','ok','oj','mal'].forEach(function(c){g.classList.toggle(c,(m[c]||[]).indexOf(z)>=0);});});}
/* el dedo es más grande que un faro: se toma la pieza chica más cercana y, si no hay, la caja o la cabina */
function zonaEn(svg,x,y){var m=null,g='',pt=svg.createSVGPoint(),M=svg.getScreenCTM().inverse(),dentro=function(e,a,b){pt.x=a;pt.y=b;var q=pt.matrixTransform(M);return qa(e.querySelector('.fo')?'.fo':'path,rect,circle',e).some(function(p){return p.isPointInFill&&p.isPointInFill(q);});};
  qa('.zn',svg).forEach(function(e){var z=e.dataset.z,gr=z==='caja'||z==='cabina',r=e.getBoundingClientRect(),ar=r.width*r.height,mx=gr?12:Math.min(r.width,r.height)<46?16:6;for(var d=0;d<=mx;d+=2)for(var k=0;k<(d?12:1);k++)if(dentro(e,x+Math.cos(k*Math.PI/6)*d,y+Math.sin(k*Math.PI/6)*d)){if(gr){if(!g||d<g.d)g={z:z,d:d};}else if(!m||d<m.d||d===m.d&&ar<m.ar)m={z:z,d:d,ar:ar};d=99;break;}});
  return m&&(!g||g.d>0||m.d<=6)?m.z:g?g.z:'';}

/* ══ QUÉ SE REVISA EN CADA PARTE ══ */
var DOS=['Izquierda','Derecha'];
var ZO={
 'llanta-tras-der':{p:['d08'],dd:['Afuera','Adentro'],df:function(x){return 'Tras. der. '+x.toLowerCase();}},'llanta-tras-izq':{p:['d08'],dd:['Afuera','Adentro'],df:function(x){return 'Tras. izq. '+x.toLowerCase();}},
 'llanta-del-der':{p:['d08'],d:'Del. derecha'},'llanta-del-izq':{p:['d08'],d:'Del. izquierda'},
 'faros':{p:['d09','m08'],dd:DOS,df:function(x){return 'Del. '+x.toLowerCase();}},'luces-tras':{p:['d10','d11','m03'],dd:DOS,df:function(x){return 'Tras. '+x.toLowerCase();}},
 'espejo-der':{p:['d13'],d:'Espejo derecho',q:['Roto','Flojo','Se cayó','Otra']},'espejo-izq':{p:['d13'],d:'Espejo izquierdo',q:['Roto','Flojo','Se cayó','Otra']},
 'parachoques-del':{p:['=Parachoques delantero']},'parachoques-tras':{p:['=Parachoques trasero']},
 'caja':{p:['d15','d14','d16','=Golpe en la caja']},'cabina':{p:['d04','d12','d13','m10','=Golpe en la cabina']}};
var CORTO={d04:'Testigo en el tablero',d08:'Llanta',d09:'Luz delantera',d10:'Luz de freno o trasera',d11:'Direccional',d12:'Bocina o alarma',d13:'Espejos, cinturón o limpiaparabrisas',d14:'Caja sucia',d15:'Puertas o candado',d16:'Rotulación',m03:'Luz de reversa',m08:'Mica de la luz',m10:'Vidrio delantero'};
function punto(id){if(id.charAt(0)==='=')return{puntoId:'otra',punto:id.slice(1),grupo:'',critico:false};return (FLOTA&&FLOTA.lista||[]).filter(function(x){return x.puntoId===id;})[0]||null;}
function zonaDe(f){var d=String(f.donde||'').toLowerCase(),p=f.puntoId||'',t=String(f.punto||'').toLowerCase(),de=/^del/.test(d),iz=/izq/.test(d);
  if(p==='d08'||/llanta/.test(t))return d?(de?'llanta-del-':'llanta-tras-')+(iz?'izq':'der'):'';
  if(p==='d09'||p==='m08')return'faros';if(p==='d10'||p==='d11'||p==='m03')return de?'faros':'luces-tras';if(/espejo/.test(d))return iz?'espejo-izq':'espejo-der';
  if(/parachoques/.test(t))return/tras/.test(t)?'parachoques-tras':'parachoques-del';if(/caja/.test(t)||p==='d15')return'caja';if(/cabina|vidrio|tablero|bocina|espejos/.test(t))return'cabina';return'';}
function caraDe(z){return !z?'der':/^luces|parachoques-tras/.test(z)?'atr':z==='faros'?'fre':/-izq$/.test(z)?'izq':'der';}
function txF(f){var z=zonaDe(f),n=z&&/^(llanta|espejo)/.test(z)?CAMION.zonas[z]:CORTO[f.puntoId]||f.punto,d=/^espejo/.test(z)?'':/^llanta/.test(z)?(/(afuera|adentro)/.exec(f.donde)||[''])[0]:String(f.donde||'').replace(/^Del\. /,'delantera ').replace(/^Tras\. /,'trasera ');return [n,f.que,d].filter(Boolean).map(function(x,i){return i?String(x).charAt(0).toLowerCase()+String(x).slice(1):x;}).join(', ');}

/* ══ CAMIÓN, CON LA JORNADA ABIERTA ══ */
var ver0=X.VER.jornada;
function flota(){return FLOTA&&JORNADA&&FLOTA_VEH===JORNADA.vehiculo?FLOTA:null;}
X.VER.jornada=function(suave){if(!CM.on)return ver0.apply(this,arguments);var J=JORNADA;if(!J)return;CM.veh=J.vehiculo;var F=flota(),v=((F||{}).vehiculos||[]).filter(function(x){return x.placa===J.vehiculo;})[0]||{},fa=(F||{}).fallas||[],L=(RUTA&&RUTA.paradas)||[],fal=L.filter(function(p){return !pAtendida_(p);}).length,fin=L.length>0&&!fal;
  if(!CM.cara)CM.cara=fa.length?caraDe(zonaDe(fa[0])):'der';
  var es=!J.revisionId?['oj','alerta','Sin revisión de salida']:!F?['','reloj',navigator.onLine===false?'Sin señal':'Consultando']:fa.length?['oj','alerta',pl(fa.length,'falla abierta','fallas abiertas')]:['ok','ok','Sin fallas abiertas'];
  var B={comb:['gas','Cargar combustible'],cerrar:['bandera','Cerrar jornada'],rev:['recibo','Ver mi revisión']},pr=fin?'cerrar':'comb',se=fin?'comb':'cerrar';
  var bt=function(k,c){return '<button class="dz-b '+(c||'')+'" data-j="'+k+'">'+ic(B[k][0],c?24:20)+'<span>'+B[k][1]+'</span></button>';};
  X.pon('<div class="dz-2 ca cm"><div class="col">'+(window.IRC&&FLOTA?IRC.tarjeta(FLOTA.firmaMes):'')+'<section class="dz-c zi cm-ca"><div class="cm-ti"><div><h2>'+E(J.vehiculo)+'</h2><p>'+E(v.placa?nombre(v):'')+'</p></div><span class="st '+es[0]+'">'+ic(es[1],18)+es[2]+'</span></div>'+
    '<div class="cm-d">'+dib(CM.cara)+'</div>'+X.seg('cara',ORD.map(function(k){return[k,CARA[k]];}),CM.cara)+
    '<div class="cm-to"><p>Toca en el dibujo la parte que falla.</p><button class="dz-b ch" data-j="otra">Otra parte</button></div>'+
    (fa.length?'<div class="cm-fa">'+fa.map(function(f){return '<button data-f="'+E(f.fallaId)+'">'+ic('alerta',20)+'<span><b>'+E(txF(f))+'</b><small>Reportada '+(f.fecha===hoyISO()?'hoy':'el '+E(fecha(f.fecha)))+' por '+E(pila(f.conductor))+(f.estado==='en taller'?'. Está en el taller':'. Logística ya la tiene')+'</small></span></button>';}).join('')+'</div>':'')+'</section></div>'+
   '<div class="col"><section class="dz-c zi cm-ac"><p>'+(fin?'<b>Ya atendiste '+(L.length===1?'la parada':'las '+L.length+' paradas')+'.</b> ':'')+'Saliste '+(J.fecha&&J.fecha!==hoyISO()?'el '+E(fecha(J.fecha))+' ':'')+'a las <b>'+hr(J.horaInicio)+'</b> con <b>'+km(J.kmInicio)+'</b>'+(J.tanque?' y el tanque en <b>'+tanqueTxt_(J.tanque).toLowerCase()+'</b>':'')+'.</p>'+bt(pr,'pri gr')+'<div class="dz-bs">'+bt(se)+bt('rev')+'</div></section>'+
    combu(F)+mante(F)+'</div></div>',suave);
  var z=$i('dz');pintaMarcas();
  z.onclick=function(e){
    if(X.segClick(e,'cara',function(k){gira(k);}))return;
    var s=e.target.closest('svg[data-toca]');if(s){var zn=zonaEn(s,e.clientX,e.clientY);if(zn)tocaZona(zn);return;}
    var f=e.target.closest('[data-f]');if(f){var x=(flota()||{fallas:[]}).fallas.filter(function(y){return y.fallaId===f.dataset.f;})[0],zz=x&&zonaDe(x);if(zz){var c=caraDe(zz);if(c!==CM.cara){ponCara(c);}late(zz);}return;}
    var a=e.target.closest('[data-ab]');if(a){var k=a.dataset.ab;CM.ab[k]=!CM.ab[k];a.setAttribute('aria-expanded',!!CM.ab[k]);var c2=a.closest('section').querySelector('.cm-pl');c2.classList.toggle('ve',!!CM.ab[k]);if('inert' in c2)c2.inert=!CM.ab[k];z._h='';return;}
    var b=e.target.closest('[data-j]');if(!b)return;var j=b.dataset.j;if(j==='comb')abrirHojaCombustible_();if(j==='cerrar')irACierre_();if(j==='rev')verMiRevision_();if(j==='otra')hojaPartes();};
  desliza(q1('.cm-d',z));};
function combu(F){if(!F)return'';var C=F.cargas||[],u=C[0];if(!u)return '<section class="dz-c zi"><h3>Combustible</h3><p>Todavía no hay cargas de este camión.</p></section>';
  var l=function(c){return E(X.May(fecha(c.fecha)))+(c.hora?', '+hr(c.hora):'');};
  return '<section class="dz-c zi cm-co"><h3>Combustible</h3><div class="u"><div><small>Última carga</small><b>'+num(u.litros).toFixed(1)+' L</b></div><div><small>Pagado</small><b>'+B_(u.monto)+'</b></div><div><small>Rinde</small><b>'+(F.rendimiento?F.rendimiento+' km/L':'Sin dato')+'</b></div></div><p>'+l(u)+(u.estacion?' en '+E(u.estacion):'')+(u.km?', con '+km(u.km):'')+'. En los últimos 7 días: '+num(F.litrosSemana).toFixed(1)+' L, '+B_(F.gastoSemana)+'.</p>'+
   (C.length>1?'<div class="cm-pl'+(CM.ab.c?' ve':'')+'"'+(CM.ab.c?'':' inert')+'><div>'+C.slice(1,8).map(function(c){return '<div class="r"><span><b>'+l(c)+'</b><small>'+E(c.estacion||'')+(c.km?', '+km(c.km):'')+'</small></span><em>'+num(c.litros).toFixed(1)+' L<small>'+B_(c.monto)+'</small></em></div>';}).join('')+'</div></div><button class="cm-vm" data-ab="c" aria-expanded="'+!!CM.ab.c+'"><span class="no">Ver las cargas anteriores</span><span class="si">Ocultar las cargas anteriores</span>'+ic('der',18)+'</button>':'')+'</section>';}
function mante(F){var P=((F||{}).plan||[]).map(function(t){var k=t.faltanKm!==null&&(t.faltanDias===null||t.faltanKm/50<=t.faltanDias),m=k?t.faltanKm<0:t.faltanDias<0;return{t:t.tarea,m:m,v:!k&&!m&&t.faltanDias<=30,s:k?(m?'Pasado por '+km(-t.faltanKm):'Faltan '+km(t.faltanKm)):(m?'Venció hace '+pl(-t.faltanDias,'día','días'):'Vence el '+X.fe(t.vence).getDate()+' de '+X.MES[X.fe(t.vence).getMonth()])};});if(!P.length)return'';var n=P.filter(function(x){return x.m;}).length;
  return '<section class="dz-c zi cm-ma"><button class="cm-ln" data-ab="m" aria-expanded="'+!!CM.ab.m+'">'+ic('llave',22)+'<span><b>Mantenimiento: '+(n?pl(n,'trabajo pasado','trabajos pasados'):'al día')+'</b><small>'+(n?'Le toca a Logística programarlos':'Logística lo programa')+'</small></span>'+ic('der',18)+'</button><div class="cm-pl'+(CM.ab.m?' ve':'')+'"'+(CM.ab.m?'':' inert')+'><div>'+P.map(function(x){return '<div class="r"><span><b>'+E(x.t)+'</b></span><em class="'+(x.m||x.v?'oj':'')+'">'+x.s+'</em></div>';}).join('')+'<p>Si notas algo antes, repórtalo como falla en el dibujo.</p></div></div></section>';}
function pintaMarcas(){var c=q1('#dz .cm-d'),F=flota();if(c&&F)marca(c,{oj:(F.fallas||[]).map(zonaDe).filter(Boolean),mal:(F.fallas||[]).filter(function(f){return f.bloquea||f.puedeSalir==='no';}).map(zonaDe)});}
/* el dibujo gira: la cara de antes se va hacia un lado y la nueva entra por el otro */
function cambia(c,vs,lado,luego,ro){if(!c)return;c._n=(c._n||0)+1;var n=c._n,pone=function(){if(c._n!==n)return;c.innerHTML=dib(vs,ro);if(luego)luego();qa('svg',c).forEach(function(s){if(!quieto())s.animate([{opacity:0,transform:'translateX('+lado*34+'px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});});};
  var v=qa('svg',c);if(quieto()||!v.length)return pone();v.forEach(function(s){s.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+-lado*26+'px)'}],{duration:170,fill:'forwards',easing:'ease-in'});});setTimeout(pone,170);}
function gira(k){var a=ORD.indexOf(CM.cara),b=ORD.indexOf(k);if(a===b)return;CM.cara=k;$i('dz')._h='';cambia(q1('#dz .cm-d'),k,b>a?1:-1,pintaMarcas);}
function ponCara(k){var b=q1('#dz [data-seg="cara"] [data-v="'+k+'"]');if(b)b.click();}
function desliza(c){var x=null;if(!c)return;c.onpointerdown=function(e){x=e.clientX;};c.onpointerup=function(e){if(x===null)return;var d=e.clientX-x;x=null;if(Math.abs(d)<46)return;c._sw=Date.now();var i=(ORD.indexOf(CM.cara)+(d<0?1:3))%4;ponCara(ORD[i]);};c.addEventListener('click',function(e){if(Date.now()-(c._sw||0)<350)e.stopPropagation();},true);}
function late(z){setTimeout(function(){qa('#dz .cm-d .zn[data-z="'+z+'"]').forEach(function(g){g.classList.remove('late');void g.getBoundingClientRect();g.classList.add('late');});},quieto()?0:430);}
function tocaZona(z){var c=q1('#dz .cm-d');qa('.zn',c).forEach(function(g){g.classList.toggle('sel',g.dataset.z===z);});setTimeout(function(){hojaFalla({modo:'ruta',zona:z});},quieto()?0:190);}

/* ══ REPORTAR UNA FALLA ══ */
var GAL='<label class="dz-b cm-fo ga"><span>Subir de la galería</span><input type="file" accept="image/*" hidden></label>';
var H=null;
function cerrada(){var c=q1('#dz .cm-d');if(c)qa('.sel',c).forEach(function(g){g.classList.remove('sel');});}
/* cuando la hoja se va, el dibujo suelta la parte tocada */
new MutationObserver(function(m){if(m.some(function(x){return x.removedNodes.length;})&&!q1('.dz-velo'))cerrada();}).observe(document.body,{childList:true});
function hojaPartes(){var g='',L=(FLOTA?FLOTA.lista:[]).filter(function(x){return x.momento!=='cierre';}),h='';L.forEach(function(p){var n=p.grupo.split(' · ')[0];if(n!==g){if(g)h+='</div>';g=n;h+='<div class="dz-gr">'+E(n)+'</div><div class="dz-c lis">';}h+='<button class="ac" data-p="'+p.puntoId+'"><span><b>'+E(txP(p.punto))+'</b></span>'+ic('der',18)+'</button>';});
  D.hoja('<div class="dz-en cm"><h2>¿Qué parte falla?</h2><p>Lo que no se ve en el dibujo: motor, frenos, tablero y equipo de seguridad.</p><div class="dz-c lis"><button class="ac" data-p="=Otra falla"><span><b>Otra cosa que no está en la lista</b></span>'+ic('der',18)+'</button></div>'+h+'</div></div>','Qué parte falla',function(e){var b=e.target.closest('[data-p]');if(b)hojaFalla({modo:'ruta',p:punto(b.dataset.p)});});}
function hojaFalla(o){H=Object.assign({que:'',donde:'',dv:'',puede:'',nota:'',foto:''},o);var Z=H.zona&&zo(H.zona);H.Z=Z;H.L=Z?Z.p.map(punto).filter(Boolean):[];if(Z){if(H.L.length===1)H.p=H.L[0];H.donde=Z.d||'';}
  if(H.zona&&!H.L.length)H.p=punto('='+CAMION.zonas[H.zona]);
  var ti=H.zona?CAMION.zonas[H.zona]:H.p.puntoId==='d08'?'Llantas':H.p.punto,veh=H.modo==='ruta'?JORNADA.vehiculo:FLOTA.vehiculo;
  D.hoja('<div class="dz-en cm cm-hf"><h2>'+E(txP(ti))+'</h2><p>'+E(veh)+'. Cuéntanos qué pasa.</p><div class="cu1"></div><div class="cu2"></div><div class="cu3"><h3>¿Puedes '+(H.modo==='ruta'?'seguir':'salir')+' así?</h3><div class="cm-dos"><button data-k="puede" data-v="si"><b>Sí, con cuidado</b><small>Se avisa a mantenimiento</small></button><button class="no" data-k="puede" data-v="no"><b>No, es peligroso</b><small>'+(H.modo==='ruta'?'Se avisa a Logística ya':'No sale hasta que Logística decida')+'</small></button></div>'+
    '<label class="co1">Algo más (opcional)<input data-n="1" aria-label="Nota" placeholder="Ej.: se notó desde ayer en la tarde" value="'+E(H.nota)+'"></label>'+(window.FOTOS_ACTIVAS?'<label class="dz-b cm-fo">'+ic('cam',20)+'<span>'+(H.foto?'Foto lista. Toca para cambiarla':'Tomar una foto (opcional)')+'</span><input type="file" accept="image/*" capture="environment" hidden></label>'+GAL:'')+'</div><div class="cm-pf"><p class="fl" role="status"></p><button class="dz-b pri gr" data-g="1">'+(H.modo==='ruta'?'Enviar la falla':'Guardar la falla')+'</button></div></div>','Reportar una falla',clFalla);
  var v=q1('.dz-velo');v.classList.add('cm-v');v.oninput=function(e){if(e.target.dataset.n){H.nota=e.target.value;toca();}};v.onchange=function(e){if(e.target.type==='file')leerFoto_(e.target,function(d){H.foto=d;var s=q1('.cm-fo span');if(s)s.textContent='Foto lista. Toca para cambiarla';toca();});};
  partes(1);pieF();}
function toca(){var v=q1('.dz-velo');if(v)v._s=1;}
function chips(L,k,val,n){return '<div class="cm-ch" role="group">'+L.map(function(x){var t=n?n(x):x,y=n?x.puntoId+'|'+x.punto:x;return '<button data-k="'+k+'" data-v="'+E(y)+'" aria-pressed="'+(y===val)+'">'+E(t)+'</button>';}).join('')+'</div>';}
function partes(ya){var a=q1('.cm-hf .cu1'),b=q1('.cm-hf .cu2');if(!a)return;var pv=H.p?H.p.puntoId+'|'+H.p.punto:'';
  if(ya)a.innerHTML=H.L.length>1?'<h3>¿Qué es?</h3>'+chips(H.L,'p',pv,function(x){return CORTO[x.puntoId]||x.punto;}):'';
  var op=H.p?opcionesFalla_(H.p):null,Q=!H.p?[]:H.Z&&H.Z.q||(H.p.puntoId==='otra'?['Golpe','Flojo','Falta una parte','Otra']:op.que),W=!H.p?[]:H.Z?(H.Z.dd||[]):cuatro()&&/afuera/.test(op.donde.join())?['Del. izquierda','Del. derecha','Tras. izquierda','Tras. derecha']:op.donde;if(op&&op.cual&&!(H.Z&&(H.Z.d||H.Z.dd)))W=op.donde;H.cual=!!(op&&op.cual)&&W.length>0;H.pideD=W.length>0;
  var h=H.p?'<h3>¿Qué tiene?</h3>'+chips(Q,'que',H.que)+(W.length?'<h3>'+(H.cual?'¿Cuál?':'¿Dónde?')+'</h3>'+chips(W,'dv',H.dv):''):'';if(ya){b.innerHTML=h;return;}b.style.opacity=0;setTimeout(function(){b.innerHTML=h;b.style.opacity=1;},150);}
function faltaF(){return !H.p?'Elige qué es.':!H.que?'Elige qué tiene.':H.cual&&!H.donde?'Elige cuál.':!H.puede?'Elige si puedes '+(H.modo==='ruta'?'seguir':'salir')+' así.':'';}
function pieF(){var b=q1('.cm-hf [data-g]'),t=q1('.cm-hf .cm-pf .fl'),f=faltaF();if(!b)return;b.disabled=!!f;t.textContent=f;t.classList.remove('er');}
function clFalla(e){var b=e.target.closest('[data-k],[data-g]');if(!b||!H)return;if(b.dataset.g)return enviaF(b);
  var k=b.dataset.k,v=b.dataset.v,g=b.parentNode;toca();
  if(k==='p'){H.p=H.L.filter(function(x){return x.puntoId+'|'+x.punto===v;})[0];H.que='';H.dv='';partes();}
  else if(k==='dv'){H.dv=H.dv===v?'':v;H.donde=H.dv?(H.Z&&H.Z.df?H.Z.df(H.dv):H.dv):'';v=H.dv;}
  else if(k==='que'){H.que=H.que===v?'':v;v=H.que;}else H[k]=v;
  qa('[data-k]',g).forEach(function(x){x.setAttribute('aria-pressed',x.dataset.v===v);});pieF();}
function enviaF(b){var f={puntoId:H.p.puntoId==='otra'?'':H.p.puntoId,punto:H.p.punto,que:H.que,donde:H.donde,puedeSalir:H.puede,nota:H.nota.trim(),foto:window.FOTOS_ACTIVAS?H.foto||'':''};
  if(H.modo!=='ruta'){JV.resp[H.p.puntoId]='m';JV.fallas[H.p.puntoId]=f;jvGuardar_();var id=H.p.puntoId;D.cierraHoja();RV.marco(id);return;}
  b.disabled=true;b.textContent='Enviando';var z=H.zona,s=q1('.cm-hf .fl'),v=b.closest('.dz-velo');s.textContent='';
  rpc('api_guardarRevision',{revisionId:'REV'+Date.now().toString(36).toUpperCase(),vehiculo:JORNADA.vehiculo,momento:'ruta',jornadaId:JORNADA.jornadaId,items:[],fallas:[f]}).then(function(){v._s=0;
    listo(v,'Falla enviada',f.puedeSalir==='no'?'Logística ya tiene el aviso de que no es seguro seguir. Detente en un lugar seguro y espera su respuesta.':'Mantenimiento ya la tiene. Puedes seguir con cuidado.',f.puedeSalir==='no'?0:2300);
    var cz=caraDe(z||zonaDe(f));CM.cara=cz||CM.cara;cargarFlota_(JORNADA.vehiculo,function(){if(D.v==='jornada'){X.VER.jornada(1);late(z||zonaDe(f));}});
  },function(x){if(!b.isConnected)return D.aviso(x.message);b.disabled=false;b.textContent='Enviar la falla';s.textContent=x.message;s.classList.add('er');});}
/* terminó bien: la misma hoja lo dice y se cierra sola */
function listo(v,t,d,ms,ex){var c=q1('.cu',v);if(!c||v.classList.contains('sale'))return;var h='<div class="cm-ls" role="status"><span><svg viewBox="0 0 52 52"><path d="M14 27l8.5 8.5L39 18"/></svg></span><h2>'+E(t)+'</h2><p>'+E(d)+'</p>'+(ex||'')+(ms?'':'<button class="dz-b pri gr" data-ok="1">Entendido</button>')+'</div>';
  c.style.transition='opacity .17s';c.style.opacity=0;setTimeout(function(){c.innerHTML=h;c.style.opacity=1;var b=q1('[data-ok]',c);if(b)b.onclick=function(){D.cierraHoja();};if(ms)setTimeout(function(){if(v.isConnected&&!v.classList.contains('sale'))D.cierraHoja();},ms);},quieto()?0:170);}

/* ══ CARGAR COMBUSTIBLE ══ */
var G=null;
function hojaComb(){var ul=leerLocal(K_ULT_EST,'');G={veh:JORNADA.vehiculo,est:ul||'',litros:'',monto:'',km:'',foto:''};
  var V=(FLOTA?FLOTA.vehiculos:[{placa:G.veh}]);
  D.hoja('<div class="dz-en cm cm-hc"><h2>Cargar combustible</h2><p>'+X.May(fecha(hoyISO()))+', '+hr(ahoraHM())+', con la tarjeta Maxiflota Delta.</p>'+
   '<div class="cm-2c"><label class="cm-in">Litros<input data-c="litros" inputmode="decimal" autocomplete="off" placeholder="0.0"><i>L</i></label><label class="cm-in">Monto<input data-c="monto" inputmode="decimal" autocomplete="off" placeholder="0.00"><i class="an">B/.</i></label></div><p class="pr" data-pr></p>'+
   '<label class="cm-in">Odómetro al cargar<input data-c="km" inputmode="numeric" autocomplete="off" placeholder="Kilometraje"><i>km</i></label><p class="od" data-od></p>'+
   fila('est','Estación',G.est?G.est.replace(/^Delta /,''):'Elige la estación',ESTACIONES.map(function(e){return[e,e.replace(/^Delta /,'')];}),G.est,!G.est)+fila('veh','Camión',G.veh+', el de tu jornada',V.map(function(x){return[x.placa,x.placa];}),G.veh)+
   (window.FOTOS_ACTIVAS?'<label class="dz-b cm-fo">'+ic('cam',20)+'<span>Foto del voucher (opcional)</span><input type="file" accept="image/*" capture="environment" hidden></label>'+GAL:'')+
   '<div class="cm-pf"><p class="fl" role="status"></p><button class="dz-b pri gr" data-g="1">Guardar la carga</button></div></div>','Cargar combustible',function(e){
     var a=e.target.closest('[data-ca]'),o=e.target.closest('[data-op]'),g=e.target.closest('[data-g]');
     if(a){var p=a.nextElementSibling,s=!p.classList.contains('ve');p.classList.toggle('ve',s);if('inert' in p)p.inert=!s;a.setAttribute('aria-expanded',s);}
     if(o){var k=o.dataset.op,x=o.closest('.cm-pl');G[k]=o.dataset.v;toca();qa('[data-op]',x).forEach(function(y){y.setAttribute('aria-pressed',y===o);});var h=x.previousElementSibling;q1('b',h).textContent=o.textContent+(k==='veh'&&G.veh===JORNADA.vehiculo?', el de tu jornada':'');setTimeout(function(){x.classList.remove('ve');x.inert=true;h.setAttribute('aria-expanded',false);},180);calc();}
     if(g)guardaC(g);});
  var v=q1('.dz-velo');v.classList.add('cm-v');v.oninput=function(e){var c=e.target.dataset.c;if(!c)return;if(c==='km')e.target.value=e.target.value.replace(/[^0-9]/g,'');else e.target.value=e.target.value.replace(',','.').replace(/[^0-9.]/g,'');G[c]=e.target.value;toca();calc();};v.onchange=function(e){if(e.target.type==='file')leerFoto_(e.target,function(d){G.foto=d;q1('.cm-fo span').textContent='Foto del voucher lista. Toca para cambiarla';toca();});};calc();}
function fila(k,t,v,L,val,ab){return '<div class="cm-fi"><button data-ca="'+k+'" aria-expanded="'+!!ab+'"><span><small>'+t+'</small><b>'+E(v)+'</b></span><em>Cambiar</em></button><div class="cm-pl'+(ab?' ve':'')+'"'+(ab?'':' inert')+'><div><div class="cm-ch">'+L.map(function(x){return '<button data-op="'+k+'" data-v="'+E(x[0])+'" aria-pressed="'+(x[0]===val)+'">'+E(x[1])+'</button>';}).join('')+'</div></div></div></div>';}
function calc(){var l=num(G.litros),m=num(G.monto),k=num(G.km),d=k-num(JORNADA.kmInicio),mio=G.veh===JORNADA.vehiculo,pr=q1('.cm-hc [data-pr]'),od=q1('.cm-hc [data-od]'),b=q1('.cm-hc [data-g]'),t=q1('.cm-hc .fl');if(!b)return;
  pr.textContent=l>0&&m>0?'Sale a '+B_(m/l)+' por litro.':'';
  od.className='od'+(k>0?d<0?' ma':' ok':'');od.textContent=!(k>0)?'Saliste con '+km(JORNADA.kmInicio)+'.':d<0?'Es menor que el de salida ('+km(JORNADA.kmInicio)+'). Revisa el número.':'Llevas '+km(d)+' hoy.';
  var f=!(l>0)?'Escribe los litros.':!(k>0)?'Escribe el odómetro.':d<0?'Revisa el odómetro.':!G.est?'Elige la estación.':'';b.disabled=!!f;t.textContent=f;t.classList.remove('er');b.textContent=f?'Guardar la carga':'Guardar '+l.toFixed(1)+' L';}
function guardaC(b){var v=b.closest('.dz-velo'),t=q1('.fl',v),l=num(G.litros),tx=b.textContent;b.disabled=true;b.textContent='Guardando';guardarLocal(K_ULT_EST,G.est);
  rpc('api_guardarCombustible',{litros:l,monto:num(G.monto),kilometraje:num(G.km),estacion:G.est,vehiculo:G.veh,fecha:hoyISO(),hora:ahoraHM(),foto:window.FOTOS_ACTIVAS?G.foto:''}).then(function(r){v._s=0;listo(v,'Carga guardada',l.toFixed(1)+' litros en '+G.est.replace(/^Delta /,'')+'.'+(r.rendimiento?' El camión rindió '+r.rendimiento+' km por litro desde la carga anterior.':''),2600);cargarFlota_(JORNADA.vehiculo,function(){if(D.v==='jornada')X.VER.jornada(1);});},
   function(x){if(!b.isConnected)return D.aviso(x.message);b.disabled=false;b.textContent=tx;t.textContent=x.message;t.classList.add('er');});}

/* ══ LAS REVISIONES, POR ZONAS ══ */
var ZR=[['cab','Cabina','Con la llave puesta',['izq'],['cabina'],['d01','d02','d03','d04','d12','d13','m01','m02','m04','m09','m10','s08']],['mot','Motor','Con el motor frío',['fre'],['cabina'],['d05','d06','d07','s01','s02','s03','s04','s07']],['luz','Luces','Enciéndelas y da la vuelta',['fre','atr'],['faros','luces-tras'],['d09','d10','d11','m03','m08']],['lla','Llantas','Las seis, por fuera y por dentro',['arr'],['llanta-tras-izq','llanta-tras-der','llanta-del-izq','llanta-del-der'],['d08','s05','s06','m07']],['caj','Caja','Por dentro y por fuera',['der'],['caja'],['d14','d15','d16']],['seg','Seguridad','El equipo que va en el camión',['izq'],['cabina'],['d17','d18','d19','d20','m05','m06']]];
var ZC=[['cj','Caja','Al llegar',['atr'],['caja'],['c01','c02']],['de','Al dejarlo','Antes de entregar las llaves',['der'],['caja','cabina'],['c03','c04']]];
var RV={paso:'',cie:false};CM.RV=RV;
function pasos(cie){var P=cie?puntosCierre_():puntosSalida_(),ab=cie?[]:(FLOTA.fallas||[]),us={},R=(cie?ZC:ZR).map(function(z){var x={k:z[0],t:z[1],s:z[2],v:z[3],z:z[4],p:P.filter(function(p){return z[5].indexOf(p.puntoId)>=0;}),f:[]};x.p.forEach(function(p){us[p.puntoId]=1;});return x;});
  var o=P.filter(function(p){return !us[p.puntoId];});if(o.length)R.push({k:'otr',t:'Otros',s:'Lo demás de la lista',v:['der'],z:[],p:o,f:[]});
  ab.forEach(function(f){var a=R.filter(function(x){return x.p.some(function(p){return p.puntoId===f.puntoId;});})[0],z=zonaDe(f);(a||R.filter(function(x){return x.z.indexOf(z)>=0;})[0]||R[0]).f.push(f);});
  return [{k:'odo',t:cie?'Odómetro':'Camión',v:['der'],z:[],p:[],f:[]}].concat(R.filter(function(x){return x.p.length||x.f.length;}),cie?[{k:'res',t:'Resumen',v:['der'],z:[],p:[],f:[]}]:[]);}
function pideExt(x){return !RV.cie&&x.k==='seg'&&FLOTA.pideExtintor&&!JV.revisionId;}
function hechosDe(x){return x.p.filter(function(p){return JV.resp[p.puntoId];}).length+x.f.filter(function(f){return JV.conf[f.fallaId]!==undefined;}).length;}
function odoTx(){var k=num(JV.km);if(!RV.cie){var o=textoOdo_(JV.km);return{c:o.c==='mal'?'ma':o.c==='ojo'?'oj':o.c==='bien'?'ok':'',t:o.t.replace(/^✓ /,'').replace(' · diferencia ',', diferencia ')};}var d=k-num(JORNADA.kmInicio);return !(k>0)?{c:'',t:'Saliste con '+km(JORNADA.kmInicio)+'.'}:d<0?{c:'ma',t:'Es menor que el de salida ('+km(JORNADA.kmInicio)+'). Revisa el número.'}:d>1000*(1+Math.max(0,Math.round((Date.parse(hoyISO())-Date.parse(JORNADA.fecha||hoyISO()))/864e5)))?{c:'ma',t:'Son '+km(d)+' desde la salida. Revisa el número.'}:d>600?{c:'oj',t:km(d)+' en un día. ¿Está bien el número?'}:{c:'ok',t:'Recorrido de hoy: '+km(d)+'.'};}
function faltaP(x){if(x.k==='odo')return !(num(JV.km)>0)?'Escribe el odómetro.':odoTx().c==='ma'?'Revisa el odómetro.':!JV.tanque?'Marca cómo está el tanque.':'';if(x.k==='res')return'';if(pideExt(x)&&!JV.ext)return'Escribe la fecha del extintor.';var n=x.p.length+x.f.length-hechosDe(x);return n?(n===1?'Falta 1 punto':'Faltan '+n+' puntos')+' de '+x.t+'.':'';}
function pintaRV(cie){var c=$i('caja-jornada');if(!c||!FLOTA||cie&&!JORNADA)return;var nu=RV.cie!==cie||!q1('.cm-rv',c)||RV.veh!==FLOTA.vehiculo||RV.nf!==(FLOTA.fallas||[]).length,otro=RV.veh&&RV.veh!==FLOTA.vehiculo&&!!q1('.cm-rv',c);CM.veh=FLOTA.vehiculo;RV.cie=cie;RV.veh=FLOTA.vehiculo;RV.nf=(FLOTA.fallas||[]).length;RV.L=pasos(cie);
  if(nu||!RV.L.some(function(x){return x.k===RV.paso;})){var s=RV.L.filter(faltaP)[0];RV.paso=(s||RV.L[RV.L.length-1]).k;nu=true;}
  if(!nu){pinta1();return;}
  c.classList.add('cm-caja');c.innerHTML='<div class="cm cm-rv"><div class="cm-pa">'+X.seg('paso',RV.L.map(function(x){return[x.k,'<span>'+x.t+'</span><em></em>'];}),RV.paso)+'</div><div class="cm-gr"><div class="cm-iz"><div class="cm-d"></div></div><div class="cm-de"></div></div><div class="cm-pie"><div class="ba"><i></i></div><div class="fi"><p class="fl" role="status"></p><div class="cu"><small>Revisión</small><b></b></div><button class="dz-b pri gr" data-sig="1"></button></div></div></div>';
  c.onclick=clRV;c.onchange=function(e){if(e.target.id==='cm-ext'){JV.ext=e.target.value;jvGuardar_();qa('[data-ext]',c).forEach(function(z){z.setAttribute('aria-pressed',false);});pinta1();avanza();}};c.oninput=function(e){if(e.target.id==='jv-km'){e.target.value=e.target.value.replace(/[^0-9]/g,'');JV.km=e.target.value;jvGuardar_();var o=odoTx(),a=q1('.od',c);a.className='od '+o.c;a.textContent=o.t;pinta1();}};
  tanque(c);cuerpo(0);pinta1();if(otro&&!quieto())qa('.cm-iz svg',c).forEach(function(s){s.animate([{opacity:0,transform:'translateX(60px)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});});requestAnimationFrame(function(){X.segs(c);});}
function act(){return RV.L.filter(function(x){return x.k===RV.paso;})[0]||RV.L[0];}
function cuerpo(lado){var c=$i('caja-jornada'),x=act(),d=q1('.cm-d',c),z=q1('.cm-de',c),pone=function(){z.innerHTML=x.k==='odo'?hOdo():x.k==='res'?hRes():hZona(x);X.entra(z);z.style.opacity=1;pinta1();};
  d.dataset.n=x.v.length;
  if(!lado){d.innerHTML=dib(x.v,1);pone();}else{RV.b=Date.now()+520;cambia(d,x.v,lado,pinta1,1);z.style.opacity=0;setTimeout(pone,quieto()?0:170);}
  var m=q1('main');if(m&&lado)m.scrollTop=0;if(lado)scrollTo(0,0);}
function va(k){if(k===RV.paso||!q1('.cm-rv'))return;var K=RV.L.map(function(x){return x.k;}),l=K.indexOf(k)>K.indexOf(RV.paso)?1:-1;RV.paso=k;clearTimeout(RV.t);var c=$i('caja-jornada');qa('[data-seg="paso"] button',c).forEach(function(b){b.setAttribute('aria-selected',b.dataset.v===k);});X.segs(c);cuerpo(l);}
function hOdo(){var o=odoTx(),h='',se='';
  if(!RV.cie){var no=pila(USUARIO&&USUARIO.nombre),r=FLOTA.revisionHoy;
    if(r&&!JV.revisionId&&!FLOTA.mensualToca)h+='<section class="dz-c zi cm-av"><p>Este camión ya se revisó hoy a las <b>'+hr(r.hora)+'</b>. La hizo '+E(pila(r.conductor))+': '+r.bien+' de '+r.puntos+' puntos bien.</p><button class="dz-b" data-usa="1">Usar esa revisión</button></section>';
    if(JV.revisionId)h+='<section class="dz-c zi cm-av ok"><p><b>Se usa la revisión que ya se hizo hoy.</b> Solo faltan el odómetro y el tanque.</p></section>';
    if(FLOTA.semanalToca||FLOTA.mensualToca)h+='<section class="dz-c zi cm-av"><p>'+(FLOTA.mensualToca?'<b>Hoy toca la revisión del mes.</b> Son 10 puntos más, una vez al mes por camión.':'<b>Hoy toca la revisión de la semana.</b> Son 8 puntos más.')+'</p></section>';
    h+=(window.IRC?IRC.tarjeta(FLOTA.firmaMes):'');h+='<section class="dz-c zi"><h3>¿Con qué camión sales'+(no?', '+E(no):'')+'?</h3><div class="cm-ve">'+FLOTA.vehiculos.map(function(v){return '<button data-veh="'+E(v.placa)+'" aria-pressed="'+(v.placa===FLOTA.vehiculo)+'">'+dib('der',1,v.placa,1)+'<b>'+E(v.placa)+'</b><small>'+E(nombre(v))+'</small></button>';}).join('')+'</div></section>';}
  if(!RV.cie&&!FLOTA.semanalToca&&!FLOTA.mensualToca)se='<p class="tx se">La revisión de la semana (8 puntos más) ya se hizo en este camión.</p>';
  return h+'<section class="dz-c zi"><label class="cm-in">'+(RV.cie?'Odómetro final':'Odómetro al salir')+'<input id="jv-km" inputmode="numeric" autocomplete="off" placeholder="Kilometraje" value="'+E(JV.km)+'"><i>km</i></label><p class="od '+o.c+'">'+E(o.t)+'</p></section>'+
   '<section class="dz-c zi"><h3 id="cm-tqh">Tanque '+(RV.cie?'al llegar':'al salir')+'</h3><div class="cm-tq" role="radiogroup" aria-labelledby="cm-tqh"><i></i>'+TANQUES.map(function(t,i){return '<button role="radio" data-tq="'+i+'" aria-checked="'+(JV.tanque===t[0])+'">'+t[1]+'</button>';}).join('')+'</div><p class="tx"></p></section>'+se;}
function hZona(x){var c=function(id,a,b,v,at){return '<div class="bf"><button '+at+'="'+id+'" data-v="'+a[1]+'" aria-pressed="'+(v===a[1])+'">'+a[0]+'</button><button class="n" '+at+'="'+id+'" data-v="'+b[1]+'" aria-pressed="'+(v===b[1])+'">'+b[0]+'</button></div>';};
  return '<section class="dz-c zi cm-zo"><div class="ti"><h2>'+x.t+'</h2><p>'+(x.k==='lla'&&cuatro()?'Las cuatro, una por una':x.s)+'</p></div>'+
   x.f.map(function(f){var v=JV.conf[f.fallaId];return '<div class="r ab"><div><b>Falla abierta: '+E(txF(f))+'</b><small>Reportada '+(f.fecha===hoyISO()?'hoy':'el '+E(fecha(f.fecha)))+' por '+E(pila(f.conductor))+(f.estado==='en taller'?'. Está en el taller':'')+(f.autorizadaPor?'. Salida autorizada por '+E(pila(f.autorizadaPor)):'')+'</small></div>'+c(f.fallaId,['Ya está bien','no'],['Sigue igual','si'],v===undefined?'':v?'si':'no','data-cf')+'</div>';}).join('')+
   x.p.map(function(p){return '<div class="r" data-r="'+p.puntoId+'"><div><b>'+E(txP(p.punto))+(p.critico?' <em>Crítico</em>':'')+'</b><small></small></div>'+c(p.puntoId,['Bien','b'],['Falla','m'],JV.resp[p.puntoId]||'','data-pt')+'</div>';}).join('')+(pideExt(x)?'<div class="r"><div style="flex:1"><b>¿Cuándo vence el extintor?</b><small>Está en la etiqueta: mes y año</small><label class="cm-in" style="margin-top:10px"><input id="cm-ext" type="month" aria-label="Mes y año en que vence el extintor" value="'+E(/^\d/.test(JV.ext||'')?JV.ext:'')+'"></label></div><div class="bf"><button class="n" data-ext="no" aria-pressed="'+(JV.ext==='no')+'">No se lee</button></div></div>':'')+'</section>';}
/* lo que hay que saber de un punto antes de marcarlo: el kit que se usó, o la falla que ya está reportada */
function aviP(p){var k=FLOTA&&FLOTA.kitDerrame;if(k&&(p.puntoId==='d18'||/kit de derrame/i.test(p.punto||'')))return 'Se usó el '+nombreDia_(k.fecha)+' ('+k.incId+'): repónlo antes de salir';if(!RV.cie)return '';var f=(FLOTA.fallas||[]).filter(function(x){return x.puntoId&&x.puntoId===p.puntoId;})[0];return f?'Ya reportada: '+(f.que||f.punto):'';}
function hRes(){var R=(RUTA&&RUTA.paradas)||[],he=R.filter(function(p){return p.estadoParada==='completada';}).length,kg=R.reduce(function(s,p){return s+(p.estadoParada==='completada'?num(p.kgBolsas)+num(p.kgPunzo)+num(p.kgAnatomo):0);},0),ca=FLOTA.cargas.filter(function(c){return c.fecha===hoyISO();}),nf=Object.keys(JV.fallas).length,f=function(a,b){return '<div class="r"><span><b>'+a+'</b></span><em>'+b+'</em></div>';},d=num(JV.km)-num(JORNADA.kmInicio);
  return '<section class="dz-c zi cm-re"><h2>Así queda tu día</h2>'+f('Recorrido',num(JV.km)>0&&d>=0?km(d):'Falta el odómetro')+f('Salida',hr(JORNADA.horaInicio))+f('Paradas recogidas',he+' de '+R.length)+f('Recogido',(Math.round(kg*10)/10)+' kg')+f('Cargas de combustible',ca.length?ca.length+', '+ca.reduce(function(s,c){return s+num(c.litros);},0).toFixed(1)+' L':'Ninguna')+f('Fallas nuevas al llegar',nf||'Ninguna')+'<p>Revisa los datos. Al cerrar ya no se pueden cambiar desde aquí.</p></section>';}
function pinta1(){var c=$i('caja-jornada');if(!c||!q1('.cm-rv',c))return;var x=act(),T=0,H0=0,todo=true,b=q1('[data-sig]',c),t=q1('.cm-pie .fl',c);
  RV.L.forEach(function(y){var n=y.p.length+y.f.length,h=hechosDe(y),ok=!faltaP(y),e=q1('[data-seg="paso"] [data-v="'+y.k+'"]',c);T+=n;H0+=h;if(!ok)todo=false;if(e){e.classList.toggle('ok',ok&&y.k!=='res');var s=n?h+'/'+n:'';if(ok&&y.k!=='res')s='✓';var em=q1('em',e);if(em.textContent!==s)em.textContent=s;}});
  q1('.ba i',c).style.transform='scaleX('+(T?H0/T:0)+')';q1('.cm-pie .cu b',c).textContent=H0+' de '+T;
  var f=faltaP(x),s=RV.L.filter(function(y){return faltaP(y)&&y.k!==x.k;}),K=RV.L.indexOf(x),sg=RV.L.slice(K+1).filter(faltaP)[0]||s[0];
  if(!f&&!sg&&RV.cie&&x.k!=='res')sg=RV.L[RV.L.length-1];RV.sg=f||sg?(sg||x).k:'';
  var fin=!f&&!sg;b.disabled=!!f||RV.va;b.textContent=fin?(RV.cie?'Cerrar la jornada':'Iniciar la jornada'):sg?'Sigue: '+sg.t:RV.cie?'Cerrar la jornada':'Iniciar la jornada';t.textContent=f;t.hidden=!f;
  var m={ok:[],mal:[],sel:[],oj:[]};if(x.k!=='odo'&&x.k!=='res'){var bad=x.p.some(function(p){return JV.resp[p.puntoId]==='m';});if(!f&&!bad)m.ok=x.z;else m.sel=x.z;x.p.forEach(function(p){var y=JV.fallas[p.puntoId];if(y){var z=zonaDe(y);m.mal.push(z&&x.z.indexOf(z)>=0?z:x.z[0]);}});m.sel=m.sel.filter(function(z){return m.mal.indexOf(z)<0;});}
  marca(q1('.cm-d',c),m);
  x.p.forEach(function(p){var r=q1('[data-r="'+p.puntoId+'"]',c);if(!r)return;var y=JV.fallas[p.puntoId],s=y?[y.que,y.donde].filter(Boolean).join(', ')+(y.puedeSalir==='no'?'. No es seguro salir':''):aviP(p)||p.ayuda||'',e=q1('small',r);if(e.textContent!==s)e.textContent=s;e.classList.toggle('ma',!!y);e.classList.toggle('oj',!y&&!!aviP(p));qa('.bf button',r).forEach(function(z){z.setAttribute('aria-pressed',z.dataset.v===JV.resp[p.puntoId]);});});
  if(x.k==='odo'){var n=TANQUES.map(function(z){return z[0];}).indexOf(JV.tanque),g=q1('.cm-tq',c);if(g){g.dataset.n=n;g.style.setProperty('--n',n<0?0:[.1,.25,.5,.75,1][n]);qa('button',g).forEach(function(z,i){z.setAttribute('aria-checked',i===n);z.classList.toggle('ba',n>=0&&i<=n);});q1('.cm-tq~.tx',c).textContent=n<0?'Toca el nivel o desliza el dedo.':n<2&&!RV.cie?'Tanque bajo: recuerda cargar y registrarlo en Camión.':'';}}}
/* el tanque se marca tocando o deslizando */
function tanque(c){var a=false,pon=function(e){var g=q1('.cm-tq',c),r=g.getBoundingClientRect(),i=Math.max(0,Math.min(4,Math.floor((e.clientX-r.left)/r.width*5)));if(JV.tanque!==TANQUES[i][0]){JV.tanque=TANQUES[i][0];jvGuardar_();pinta1();}};
  c.onpointerdown=function(e){var g=e.target.closest('.cm-tq');if(!g)return;a=true;try{g.setPointerCapture(e.pointerId);}catch(x){}pon(e);};c.onpointermove=function(e){if(a)pon(e);};c.onpointerup=c.onpointercancel=function(){a=false;};}
RV.marco=function(){pinta1();avanza();};
/* al completar una zona se pasa sola a la que sigue */
function avanza(){var x=act();clearTimeout(RV.t);if(faltaP(x)||!RV.sg)return;RV.t=setTimeout(function(){if(!q1('.cm-rv')||q1('.dz-velo'))return;if(RV.sg&&act()===x||RV.sg&&act().k===x.k)va(RV.sg);},quieto()?60:560);}
function clRV(e){if(RV.b>Date.now())return;if(X.segClick(e,'paso',function(k){va(k);}))return;var b=e.target.closest('button');if(!b||b.disabled)return;var d=b.dataset;
  if(d.tq!==undefined){JV.tanque=TANQUES[+d.tq][0];jvGuardar_();return pinta1();}
  if(d.pt){if(d.v==='m'){var p=punto(d.pt),y=JV.fallas[d.pt];return hojaFalla(Object.assign({modo:'revision',p:p},y?{que:y.que,donde:y.donde,dv:y.donde,puede:y.puedeSalir,nota:y.nota,foto:y.foto}:{}));}JV.resp[d.pt]='b';delete JV.fallas[d.pt];jvGuardar_();pinta1();return avanza();}
  if(d.cf){JV.conf[d.cf]=d.v==='si';jvGuardar_();qa('[data-cf="'+d.cf+'"]').forEach(function(z){z.setAttribute('aria-pressed',z===b);});pinta1();return avanza();}
  if(d.ext){JV.ext=JV.ext==='no'?'':'no';jvGuardar_();b.setAttribute('aria-pressed',JV.ext==='no');var xe=$i('cm-ext');if(xe&&JV.ext)xe.value='';pinta1();return avanza();}
  if(d.veh)return cambiarCamionSalida_(d.veh);
  if(d.usa){usarRevisionHoy_();RV.nf=-1;return pintaRV(false);}
  if(d.sig){if(RV.sg)return va(RV.sg);RV.cie?cerrarJornadaConRevision_():iniciarJornadaConRevision_();}}

/* ══ NO PUEDE SALIR, Y JORNADA CERRADA ══ */
function pintaBloqueo(){var c=$i('caja-jornada');if(!c)return;var b=JV.bloqueo||[],f0=b[0]||{},veh=JV.veh||(FLOTA&&FLOTA.vehiculo)||'',ot=(FLOTA?FLOTA.vehiculos:[]).filter(function(v){return v.placa!==veh;}),mi=b.filter(function(f){return f.conductor.trim().toLowerCase()===String(USUARIO.nombre||'').trim().toLowerCase()&&f.fecha===hoyISO();}),Z=b.map(zonaDe).filter(Boolean);
  CM.veh=veh;c.classList.add('cm-caja');c.onclick=function(e){var k=e.target.closest('[data-bq]');if(!k)return;k=k.dataset.bq;if(k==='ot')otroCamion_();if(k==='es')revisarAutorizacion_();if(k==='me')meEquivoque_();};c.oninput=null;
  var o=function(k,i,t,s){return '<button class="ac" data-bq="'+k+'">'+ic(i,22)+'<span><b>'+t+'</b><small>'+s+'</small></span>'+ic('der',18)+'</button>';};
  c.innerHTML='<div class="cm cm-bq"><div class="cm-gr"><div class="cm-iz"><div class="cm-d">'+dib(caraDe(Z[0]),1)+'</div></div><div class="cm-de"><section class="dz-c zi cm-no"><h2>'+E(veh)+' no puede salir todavía</h2>'+b.map(function(f){return '<p><b>'+E(txF(f))+'.</b></p>';}).join('')+'<p>Marcaste que no es seguro salir. Logística recibió el aviso a las '+hr(JV.bloqueoEn||f0.hora||'').replace(/\.$/,'')+'.</p><p class="es">Respuesta: <b id="jv-resp">esperando</b></p></section><section class="dz-c lis zi">'+(ot.length?o('ot','camion','Usar otro camión',ot.map(function(v){return E(v.placa);}).join(' o ')+'. Se hace la revisión de ese camión'):'')+o('es','ok','Ver si ya autorizaron','Si Logística autoriza, la jornada se inicia con este camión y queda anotado quién autorizó')+(mi.length?o('me','atras','Me equivoqué al marcar','Se anula esa falla y vuelves a la revisión'):'')+'</section></div></div></div>';
  X.entra(c);marca(c,{mal:Z});clearInterval(JV_POLL);JV_POLL=setInterval(function(){if(document.visibilityState!=='visible'||!$i('pantalla-jornada').classList.contains('activa')||JV.vista!=='bloqueo')return;revisarAutorizacion_(true);},45000);}
function pintaCerrada(){var c=$i('caja-jornada'),s=JV.resumen;if(!c||!s)return;c.classList.add('cm-caja');c.oninput=null;var f=function(a,b){return '<div class="r"><span><b>'+a+'</b></span><em>'+b+'</em></div>';};
  c.innerHTML='<div class="cm cm-ce"><section class="dz-c zi cm-re"><div class="cm-ls"><span><svg viewBox="0 0 52 52"><path d="M14 27l8.5 8.5L39 18"/></svg></span><h2>Jornada cerrada</h2><p>'+E(X.May(fecha(s.fecha)))+', '+E(s.vehiculo)+'. La revisión de cierre quedó guardada para mantenimiento.</p></div>'+f('Recorrido',km(s.km))+f('Salida y llegada',hr(s.salio)+' a '+hr(s.llego))+f('Paradas recogidas',String(s.paradas).replace('/',' de '))+f('Recogido',s.kg+' kg')+f('Fallas nuevas',s.fallas||'Ninguna')+'<div class="dz-bs"><button class="dz-b" data-ot="1">Iniciar otra jornada</button></div></section></div>';X.entra(c);
  c.onclick=function(e){if(e.target.closest('[data-ot]')){JV=jvNuevo_(s.vehiculo);jvGuardar_();renderJornada();}};}

/* ══ MI REVISIÓN ══ */
function hojaRevision(){var R=leerLocal(K_REVHOY,null),h,F=flota(),r=F&&F.revisionHoy;
  if(!R||R.fecha!==hoyISO()||R.vehiculo!==JORNADA.vehiculo)h=r?'<p>La hizo '+E(pila(r.conductor))+' hoy a las <b>'+hr(r.hora)+'</b>: <b>'+r.bien+' de '+r.puntos+'</b> puntos bien'+(r.fallas?' y '+pl(r.fallas,'falla marcada','fallas marcadas'):'')+'.</p><p>El detalle punto por punto quedó en el equipo donde se hizo, y Logística lo tiene completo.</p>':'<p>La revisión de hoy se hizo en otro equipo o con otro camión. Logística la tiene guardada.</p>';
  else{var L=ZR.map(function(z){return{t:z[1],p:R.lista.filter(function(p){return z[5].indexOf(p.puntoId)>=0;})};}),us=[].concat.apply([],ZR.map(function(z){return z[5];})),o=R.lista.filter(function(p){return us.indexOf(p.puntoId)<0;});if(o.length)L.push({t:'Otros',p:o});var m=R.lista.filter(function(p){return R.resp[p.puntoId]==='m';}).length;
    h='<p>Hoy a las <b>'+hr(R.hora)+'</b>: '+(R.lista.length-m)+' de '+R.lista.length+' puntos bien.</p>'+L.filter(function(x){return x.p.length;}).map(function(x){return '<div class="dz-gr">'+x.t+'</div><div class="dz-c cm-re">'+x.p.map(function(p){var f=R.fallas[p.puntoId],k=R.resp[p.puntoId]==='m';return '<div class="r"><span><b>'+E(txP(p.punto))+'</b></span><em class="'+(k?'ma':'ok')+'">'+(k?E((f&&f.que)||'Falla'):'Bien')+'</em></div>';}).join('')+'</div>';}).join('');}
  D.hoja('<div class="dz-en cm"><h2>Mi revisión de '+E(JORNADA.vehiculo)+'</h2>'+h+'</div>','Mi revisión');q1('.dz-velo').classList.add('cm-v');}

var ti0=C38.T.jornada;C38.T.jornada=function(){var r=ti0.apply(this,arguments);if(CM.on&&D.on&&r)r.t=r.t.replace('Revisión del camión','Revisión').replace('Cerrar la jornada','Cierre').replace('Jornada cerrada','Día cerrado');if(CM.on&&D.on&&r&&r.s&&innerWidth<600)r.s=r.s.replace(/^.* · (antes de salir|no puede salir.*)$/,function(x,a){return a.charAt(0).toUpperCase()+a.slice(1);}).replace(/^(.*) · (CU|AX)/,'$2');return r;};
/* ── enganches: lo de hoy sigue ahí si se apaga ── */
function cambio(n,f){var o=window[n];window[n]=function(){if(!CM.on||!D.on)return o.apply(this,arguments);var r=f.apply(this,arguments);if(INI_TAB==='jornada')tras();return r;};}
function tras(){try{var a=JORNADA&&!JORNADA.cerrada&&(!JV||JV.vista==='tablero'||!JV.vista);if(a)D.abre('jornada');else if(D.v)D.cierra();C38.titulo();}catch(e){console.error(e);}}
cambio('pintarAntesDeSalir_',function(){pintaRV(false);});cambio('pintarCierre_',function(){pintaRV(true);});cambio('pintarBloqueo_',pintaBloqueo);cambio('pintarJornadaCerrada_',pintaCerrada);
[['abrirHojaCombustible_',hojaComb],['verMiRevision_',hojaRevision],['abrirHojaFalla_',function(p,pr,m){if(!p&&m==='ruta')return hojaPartes();hojaFalla({modo:m||'ruta',p:p});}]].forEach(function(x){var o=window[x[0]];window[x[0]]=function(){return CM.on&&D.on?x[1].apply(this,arguments):o.apply(this,arguments);};});
CM.limpia=function(){var c=$i('caja-jornada');if(c){c.classList.remove('cm-caja');c.onclick=c.oninput=c.onpointerdown=c.onpointermove=c.onpointerup=c.onpointercancel=null;c.innerHTML='';}CM.cara='';CM.ab={};RV.paso='';RV.cie=null;clearTimeout(RV.t);};
CM.falla=function(z){tocaZona(z);};CM.dib=dib;CM.nombre=nombre;CM.modelo=modelo;
CM.lista=function(){setTimeout(trae,6000);};if(D.on)CM.lista();
addEventListener('resize',function(){var c=q1('.cm-rv');if(c)setTimeout(function(){X.segs(c);},130);});
})();
