/* 3.198 · Las pantallas diarias del conductor. Maqueta aprobada por Álvaro el 29 dic.
   Va encima de la página: usa las mismas funciones y los mismos datos de siempre, solo para el conductor.
   Se apaga en un equipo con localStorage ecovsa_dia = '0' (vuelven las pantallas anteriores). */
(function(){
'use strict';
if(typeof C38==='undefined'||typeof H47==='undefined'||typeof CLI47==='undefined'||!window.NV37||!window.NAVX)return;
var apagado=function(k){try{return localStorage.getItem(k)==='0';}catch(e){return false;}};
var D=window.DIA={v:'',k:-1,sel:'',lista:false,cli:null,rec:null,fc:'hoy',mapaCli:false,q:'',mes:false,paso:0,cg:0,av:-1};
Object.defineProperty(D,'on',{get:function(){try{return c38Es_()&&!apagado('ecovsa_dia')&&!apagado('ecovsa_frente');}catch(e){return false;}}});
/* el mapa y la hoja de la tablet son la base de estas pantallas, también en el teléfono */
var ac0=H47.activo;H47.activo=function(){return D.on||ac0.apply(this,arguments);};
/* en un teléfono sin la app el modo noche no se pone solo: queda como estaba */
var ta0=T47.aplicar;T47.aplicar=function(){ta0.apply(this,arguments);if(D.on&&!ac0.call(H47))document.body.classList.remove('t47-noche');};
var lee=function(k,d){try{var x=JSON.parse(localStorage.getItem(k)||'null');return x===null?d:x;}catch(e){return d;}},pone=function(k,x){try{localStorage.setItem(k,JSON.stringify(x));}catch(e){}};
var $i=function(x){return document.getElementById(x);},E=function(s){return esc(String(s==null?'':s));},kg=function(n){return num(n).toFixed(1);};
IC38.gal='<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/>';IC38.ajustes='<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M19.100 4.900L17 7M7 17l-2.100 2.100"/>';IC38.fono='<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>';IC38.inicio='<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>';IC38.lista='<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>';IC38.reloj='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>';IC38.nota='<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>';IC38.wa=CLI47.I.wa;IC38.qr=CLI47.I.qr;IC38.x=CLI47.I.x;IC38.der=CLI47.I.der;IC38.pin='<path d="M12 21c4.6-4.8 7-8.300 7-11.500a7 7 0 0 0-14 0C5 12.700 7.400 16.200 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>';IC38.cam='<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>';IC38.caja='<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>';IC38.puntos='<path d="M5 12h.01M12 12h.01M19 12h.01"/>';
var ic=function(n,t){return ic38_(n,t||20);};
var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
var fe=function(f){return new Date(f+'T12:00:00');},mas=function(f,n){var d=fe(f);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
var May=function(s){return s.charAt(0).toUpperCase()+s.slice(1);};
function dia(f){var h=hoyISO(),t=DIAS[fe(f).getDay()]+' '+fe(f).getDate();return f===h?'Hoy, '+t:f===mas(h,1)?'Mañana, '+t:f===mas(h,-1)?'Ayer, '+t:May(t)+' de '+MES[fe(f).getMonth()];}
function pl(n,s,p){return n+' '+(n===1?s:p);}
var hr=function(h){return hora12_(h)||h;};
/* junta dos frases sin repetir el punto de «a. m.» */
function fr(a,b){return b?String(a).replace(/\.$/,'')+'. '+b:String(a).replace(/\.$/,'')+'.';}
function anc(){return innerWidth>innerHeight&&(innerWidth>860||document.body.classList.contains('u8a'));}
function hueco(c){return m36LL_(c.lat,c.lng);}
var pend=function(p){return !pAtendida_(p);},kgP=function(p){return num(p.kgBolsas)+num(p.kgPunzo)+num(p.kgAnatomo);};
/* de dónde es: «Universidad Demo · Medicina» y «Universidad Demo · Ciencias» son sedes del mismo lugar */
function lugar(c){var n=String(c&&c.nombre||''),i=n.indexOf(' · ');return i<0?'':n.slice(0,i);}
function sede(c){var n=String(c&&c.nombre||''),i=n.indexOf(' · ');return i<0?n:n.slice(i+3);}
function cierra(c){ /* cuánto falta para que deje de recibir: es la hora de su ficha, no un cálculo de tránsito */
  if(!c||c.horarioTipo!=='estricto')return null;var h=minDe_(c.horarioHasta);if(h===null)return null;var f=h-ahoraMin_();return{f:f,t:f<=0?'Ya no recibe hoy':'Faltan '+duracion_(f)};}
function horario(c){return !c||!c.horarioTipo?'':(c.horarioTipo==='estricto'?'Solo recibe de ':'Prefiere de ')+hr(c.horarioDesde)+' a '+hr(c.horarioHasta);}

/* ── la barra de lugares: una sola, siempre a la vista ── */
var TABS=[['hub','Ruta','nav'],['agenda','Semana','cal'],['clientes','Clientes','clientes'],['recibos','Recibos','recibo'],['jornada','Camión','camion'],['mas','Más','puntos']];
function monta(){
  if($i('dz'))return;
  var t=document.createElement('nav');t.id='dz-tabs';t.setAttribute('aria-label','Pantallas');
  t.innerHTML='<i></i>'+TABS.map(function(x){return '<button data-t="'+x[0]+'">'+ic(x[2],21)+'<span>'+x[1]+'</span></button>';}).join('');
  t.onclick=function(e){var b=e.target.closest('button');if(b)D.ir(b.dataset.t);};document.body.appendChild(t);
  var z=document.createElement('div');z.id='dz';document.body.appendChild(z);
  addEventListener('resize',function(){clearTimeout(D.rt);D.rt=setTimeout(function(){if(D.on&&D.v)D.pinta(1);desliza();},120);});
}
function desliza(){var t=$i('dz-tabs');if(!t)return;t.querySelectorAll('button').forEach(function(b){var si=b.dataset.t===(D.v==='insumos'?'mas':D.v);b.setAttribute('aria-current',si?'page':'false');if(si){var i=t.querySelector('i');i.style.width=b.offsetWidth+'px';i.style.height=b.offsetHeight+'px';i.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)';}});
  var m=t.querySelector('[data-t=recibos]'),n=(RX2.lista||[]).filter(detenido).length;if(m)m.classList.toggle('pt',n>0);}
/* el control que se desliza, el mismo en todas */
function seg(id,L,v,cls){return '<div class="dz-seg '+(cls||'')+'" data-seg="'+id+'" role="tablist"><i></i>'+L.map(function(x){return '<button role="tab" data-v="'+x[0]+'" aria-selected="'+(x[0]===v)+'"'+(x[2]?' disabled':'')+'>'+x[1]+'</button>';}).join('')+'</div>';}
function segs(raiz){(raiz||document).querySelectorAll('.dz-seg').forEach(function(s){var b=s.querySelector('[aria-selected=true]'),i=s.querySelector(':scope>i');if(!b)return;i.style.width=b.offsetWidth+'px';i.style.transform='translateX('+b.offsetLeft+'px)';if(s.scrollWidth>s.clientWidth)s.scrollTo({left:b.offsetLeft-s.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});});}
function segClick(e,id,fn){var b=e.target.closest('[data-seg="'+id+'"] button');if(!b)return false;var s=b.parentNode;s.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-selected',x===b);});segs(s.parentNode);fn(b.dataset.v);return true;}
function cuenta(raiz){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;raiz.querySelectorAll('[data-n]').forEach(function(e){var f=+e.dataset.n,d=+(e.dataset.d||0),t0=performance.now();(function p(t){var x=Math.min(1,(t-t0)/600);x=1-Math.pow(1-x,3);e.textContent=(f*x).toFixed(d);if(x<1&&e.isConnected)requestAnimationFrame(p);})(t0);});}
function entra(raiz){raiz.querySelectorAll('.zi').forEach(function(e,i){e.style.setProperty('--i',Math.min(i,14));});}
function pon(html,suave){var z=$i('dz');clearTimeout(D.pt);var haz=function(){z.className='dz-'+D.v+(D.lista&&D.v==='hub'?' lista':'');var G0=null,ac=document.activeElement;if(suave){G0=['.dz-p','.dz-li.corta'].map(function(q){var e=z.querySelector(q);return e?[q,e.scrollTop]:null;});G0.y=z.scrollTop;if(ac&&z.contains(ac)&&ac.tagName==='INPUT')G0.f=[ac.getAttribute('aria-label'),ac.value];}
  z._h=html;z.innerHTML='<div class="dz-v'+(suave?' ya':'')+'">'+html+'</div>';if(G0){G0.forEach(function(x){var e=x&&z.querySelector(x[0]);if(e)e.scrollTop=x[1];});z.scrollTop=G0.y;if(G0.f){var fo=z.querySelector('input[aria-label="'+G0.f[0]+'"]');if(fo){fo.value=G0.f[1];fo.focus();}}}else z.scrollTop=0;entra(z);segs(z);if(!suave)cuenta(z);if(D.tras){var f=D.tras;D.tras=null;f(z);}};
  var v=z.firstElementChild;if(v&&v.classList.contains('sale')){suave=0;return haz();}if(suave&&v&&z._h===html&&z.classList.contains('dz-'+D.v)){D.tras=null;return;}if(suave||!v)return haz();v.classList.add('sale');D.pt=setTimeout(haz,170);}
/* cambia solo un pedazo */
function parte(sel,html){var e=$i('dz').querySelector(sel);if(!e)return;$i('dz')._h='';e.style.opacity=0;setTimeout(function(){e.innerHTML=html;entra(e);segs(e);cuenta(e);e.style.opacity=1;},150);}
D.ir=function(t){if(document.querySelector('.dz-velo'))D.cierraHoja();if(t==='mas'){mostrarTab('hub');D.abre('mas');return;}if(t==='hub')D.lista=false;mostrarTab(t);};
D.abre=function(v){var antes=D.v;if(antes!==v)document.body.classList.remove('h47-trans','dz-baja','dz-alta');D.v=v;monta();document.body.classList.add('dz-si');document.body.classList.remove('c38-sub','c38-parada');document.body.classList.toggle('dz-map',v==='hub');desliza();VER[v](antes===v);};
/* sin señal no se recarga la página: solo se vuelven a pedir los datos */
D.otraVez=function(){window.RUTA_LLEGO=0;D.pinta(true);google.script.run.withSuccessHandler(alCargar).withFailureHandler(errCargar).api_bootstrap(PIN,hoyISO());};
D.pinta=function(s){if(VER[D.v])VER[D.v](s);};
D.cierra=function(){D.v='';clearTimeout(D.pt);document.body.classList.remove('dz-si','dz-map','h47-trans','dz-baja','dz-alta');var z=$i('dz');if(z){z.innerHTML='';z._h='';}};
var VER={};

/* ══ 1 · RUTA ══ */
/* la foto de la entrada se pide solo para el cliente que se está viendo; aquí queda su dirección unos minutos para no pedirla otra vez */
var FI={},FQ={};
function fInf(id){var x=FI[id];return x&&Date.now()-x.t<420000?x.i:null;}
function fCred(i){var a=i&&i.google&&(i.google.autor||[])[0];return i&&i.google?'Foto de Google'+(a&&a.nombre?' · '+a.nombre:''):'';}
function fIn(id){var i=fInf(id);if(i&&i.url)return '<img alt="" decoding="async" src="'+E(i.url)+'">'+(i.google?'<small class="gg">Google</small>':'');return '<span class="sf">'+(i&&i.cargada?ic('cam',24)+'Tomar foto':ic('pin',26))+'</span>';}
function fAl(c){var i=fInf(c.id);return i&&i.cargada&&!i.url?'Tomar la foto de la entrada de '+E(c.nombre):'Ver la foto de la entrada de '+E(c.nombre);}
function fBtn(c){return '<button class="fo" data-a="foto" data-f="'+c.id+'" data-c="'+c.id+'" aria-label="'+fAl(c)+'">'+fIn(c.id)+'</button>';}
function fPie(id){var i=fInf(id);return i&&i.url?(fCred(i)||'La entrada')+'. Toca para verla grande':i&&i.cargada?'Este local aún no tiene foto. Toca para tomarla':'La entrada';}
function fPon(id){var i=fInf(id),c=cli(id)||{id:id,nombre:''};document.querySelectorAll('.fo[data-f="'+id+'"]').forEach(function(b){b.innerHTML=fIn(id);b.setAttribute('aria-label',fAl(c));});document.querySelectorAll('.gf[data-f="'+id+'"]').forEach(function(b){b.classList.toggle('sin',!(i&&i.url));b.innerHTML=fIn(id)+'<span class="pe">'+E(fPie(id))+'</span>';});}
function pideFoto(id){id=Number(id);if(!(id>0)||fInf(id)||FQ[id]||navigator.onLine===false)return;var n=0;FQ[id]=1;delete H47.fotoT[id];delete H47.fotoInf[id];H47.fotoDe(id);
  (function mira(){var i=H47.fotoInf[id];if(i&&i.cargada){delete FQ[id];FI[id]={t:Date.now(),i:i};fPon(id);return;}if(++n>40){delete FQ[id];return;}if(H47.fotoT[id]===undefined)H47.fotoT[id]=Date.now();setTimeout(mira,300);})();}
D.foto=function(id){var c=cli(id),i=fInf(id);if(!c)return;if(i&&i.url)return H47.ampliar(i.url,c.nombre+(i.google?'. '+fCred(i):''));if(!i){if(navigator.onLine===false)return D.aviso('La foto se ve cuando vuelva la señal.');pideFoto(id);return D.aviso('Buscando la foto.');}
  FOT47.elegir(id,true,function(){delete FI[id];pideFoto(id);});};
function hermanas(seq,k){var x=seq[k];if(!x||x.tipo!=='cli'||!lugar(x.c))return[];return seq.filter(function(y){return y.tipo==='cli'&&lugar(y.c)===lugar(x.c);});}
/* las rutas de arriba: la que está en el tablero va siempre, aunque ya esté terminada */
function rutas(){var L=H47.lista(),a=(RUTA.paradas||[]).length||RUTA.info&&RUTA.info.tipo==='planta';if(a&&!L.some(function(r){return r.activa;}))L.unshift({id:RUTA.rutaId||'tablero',d:{fecha:RUTA.fecha,paradas:[]},activa:true,hoy:RUTA.fecha===hoyISO(),txt:RUTA.fecha===hoyISO()?'Hoy':dia(RUTA.fecha)});return L;}
function rutaAct(L){return L.find(function(r){return r.id===D.sel;})||L.find(function(r){return r.activa;})||L[0];}
function rutaTx(r){if(!r.activa)return r.txt.split(' · ')[1]||'';if(RUTA.cierre)return 'terminada antes';var f=cdSecuencia_().filter(function(x){return !x.hecha;}).length;return f?(f===1?'falta 1':'faltan '+f):'hecha';}
VER.hub=function(suave){
  var seq=cdSecuencia_(),sig=RUTA.cierre?-1:seq.findIndex(function(x){return !x.hecha;});if(D.k<0||D.k>seq.length||D.kr!==RUTA.rutaId){D.kr=RUTA.rutaId;D.k=sig<0?seq.length:sig;}
  if(D.ks!==undefined&&D.ks!==sig&&D.k===D.ks)D.k=sig<0?seq.length:sig;D.ks=sig;
  var L=rutas(),act=rutaAct(L),otra=act&&!act.activa?act:null;
  var h='';
  if(L.length)h+='<div class="dz-dias">'+seg('dia',L.map(function(r){return[r.id,'<b>'+E(r.txt.split(' · ')[0])+'</b><small>'+E(rutaTx(r))+'</small>'];}),act&&act.id)+'</div>';
  h+='<section class="dz-p'+(!otra&&seq.length&&!D.lista?' con':'')+'" aria-label="Paradas">'+asaH(seq,sig,otra)+(otra?panelOtra(otra):panelHoy(seq,sig))+'</section>';
  D.tras=function(z){z.onclick=clRuta;asa(z);if(!otra){var c=z.querySelector('.dz-car');if(c){c.scrollLeft=ancho(c)*D.k;var t;c.onscroll=function(){clearTimeout(t);t=setTimeout(function(){var k=Math.round(c.scrollLeft/ancho(c));if(k!==D.k&&k<=seq.length){D.k=k;tira();centra();}},90);};}tira();}
    if(!suave)H47.libre=false;setTimeout(function(){if(D.v==='hub'){H47.mapaListo();D.mapa(!suave);}},60);};
  pon(h,suave);};
/* lo que hay que atender, lo más urgente primero */
function atender(seq,sig,P){var A=[],e=$i('hub-fallas'),fa=e&&e.querySelector('.tx'),ca=RUTA.cambio,hoy=(RUTA.fecha||hoyISO())===hoyISO(),ab=JORNADA&&!JORNADA.cerrada,s=siguienteRutaHoy_();
  if(fa)A.push(['rj','alerta',E(fa.textContent.trim()),'Toca para ver la falla','jornada']);
  if(ca&&((ca.mas||[]).length||(ca.menos||[]).length||ca.planta))A.push(['az','campana','Logística cambió tu ruta'+(ca.hora?' a las '+hr(ca.hora):''),[(ca.mas||[]).length?'Se agregó '+E(ca.mas.join(', ')):'',(ca.menos||[]).length?'Se quitó '+E(ca.menos.join(', ')):'',ca.planta?'Cambió el momento de la entrega en planta':''].filter(Boolean).join('. ')+'.','cambio','Entendido']);
  if(!ab&&hoy&&sig>=0)A.push(['','camion','Falta la revisión del camión','Hazla antes de salir: con ella se abre la jornada.','jornada']);
  if(s&&sig<0)A.push(['az','nav','Empezar la '+(s.nDia?s.nDia+'.ª ruta':'otra ruta'),pl((s.paradas||[]).length,'parada','paradas')+(s.horaSalida?', sale a las '+hr(s.horaSalida):'')+(s.vehiculo?' en '+E(s.vehiculo):'')+(s.vehiculo&&RUTA.vehiculo&&s.vehiculo!==RUTA.vehiculo?'. Antes, cierra la jornada del '+E(RUTA.vehiculo)+' y abre otra con el '+E(s.vehiculo):'')+'.','otraRuta']);
  var ap=P.filter(function(x){return !x.hecha&&hoy&&!RUTA.cierre&&cierra(x.c)&&cierra(x.c).f<240;})[0];
  if(ap)A.push(['','reloj',E(ap.c.nombre)+' recibe hasta las '+hr(ap.c.horarioHasta),cierra(ap.c).t+'. Es la parada '+(P.indexOf(ap)+1)+'.','ver" data-k="'+seq.indexOf(ap)]);
  var R={},O=[];if(!RUTA.cierre)P.forEach(function(x){if(!x.hecha)repDe_(x.c).forEach(function(q){if(!q.toca)return;if(!R[q.nombre]){R[q.nombre]=0;O.push(q.nombre);}R[q.nombre]+=Number(q.cantidad)||0;});});
  if(O.length&&!RUTA.repCargado)A.push(['az','caja','Carga para reponer',O.map(function(n){return R[n]+' '+E(n);}).join(', ')+'. En cada parada dice cuánto se deja.','cargado','Ya lo cargué']);
  return A;}
function avisos(A,n){return A.slice(0,n).map(function(a){return '<button class="dz-ojo zi '+a[0]+'" data-a="'+a[4]+'">'+ic(a[1])+'<span><b>'+a[2]+'</b><small>'+a[3]+'</small></span>'+(a[5]?'<em>'+a[5]+'</em>':ic('der',18))+'</button>';}).join('');}
function ancho(c){var x=c.firstElementChild;return x?x.offsetWidth+32:1;}
function panelHoy(seq,sig){
  var P=seq.filter(function(x){return x.tipo==='cli';}),he=P.filter(function(x){return x.hecha&&!x.nr;}).length,nr=P.filter(function(x){return x.nr;}).length,k=P.reduce(function(s,x){return s+kgP(x.p);},0),ab=JORNADA&&!JORNADA.cerrada;
  if(!seq.length&&!window.RUTA_LLEGO)return '<div class="vacio ruta-esp">Trayendo tu ruta…</div>';
  if(!seq.length&&window.RUTA_LLEGO<0)return '<div class="dz-cab"><div><h2>Todavía no sabemos tu ruta</h2><p>No llegó la información. Revisa la señal y vuelve a intentar.</p></div></div><button class="dz-b pri" onclick="DIA.otraVez()">Volver a intentar</button>';
  if(!seq.length)return '<div class="dz-cab"><div><h2>Hoy no tienes ruta</h2><p>Cuando Logística la publique aparece aquí.</p></div></div>'+avisos(atender(seq,-1,P),1)+'<button class="dz-b pri" onclick="DIA.ir(\'agenda\')">Ver mi semana</button>';
  var ti=!P.length?'Viaje a planta':RUTA.cierre?'Terminaste la ruta antes':sig<0?'Terminaste tus paradas':'Llevas <span data-n="'+he+'">'+he+'</span> de '+P.length;
  var h='<div class="dz-cab zi"><div><h2>'+ti+'</h2><p>'+(RUTA.cierre?E(RUTA.cierre.motivo||'')+'. '+pl(P.filter(function(x){return !x.hecha;}).length,'parada quedó','paradas quedaron')+' para otro día.':(P.length?kg(k)+' kg recogidos':E(seq[0].d.nombre)))+(RUTA.cierre?'':(nr?', '+pl(nr,'parada no se pudo','paradas no se pudieron'):'')+(ab&&JORNADA.horaInicio?', saliste a las '+hr(JORNADA.horaInicio):'')+(RUTA.vehiculo?' en '+E(RUTA.vehiculo):''))+'</p></div>'+
    '<button class="dz-b lis" data-a="lista">'+ic(D.lista?'mapa':'lista',18)+(D.lista?'Una por una':'Ver lista')+'</button></div>';
  h+=avisos(atender(seq,sig,P),D.lista?9:anc()?2:1);
  if(D.lista)return h+listaHoy(seq,sig);
  h+='<div class="dz-tira zi"><i></i>'+seq.map(function(x,i){return '<button data-a="ver" data-k="'+i+'" class="'+(x.nr?'nr':x.hecha?'h':i===sig?'y':'')+'" aria-label="Parada '+(i+1)+', '+E(x.tipo==='cli'?x.c.nombre:'planta')+'">'+(x.tipo!=='cli'?'P':x.nr?'–':x.hecha?ic('ok',17):P.indexOf(x)+1)+'</button>';}).join('')+'<button data-a="ver" data-k="'+seq.length+'" class="fin" aria-label="Al terminar">'+ic('bandera',17)+'</button></div>';
  h+='<div class="dz-car zi">'+seq.map(function(x,i){return tarjeta(seq,x,i,sig);}).join('')+
    '<article class="dz-t fin"><span class="es">Al terminar</span><h3>Entregar y cerrar el día</h3><p>'+E(porEntregar())+'</p><div class="dz-bs"><button class="dz-b pri" data-a="planta">'+ic('planta')+'Entregar en planta</button>'+(ab?'<button class="dz-b" data-a="cerrar">'+ic('bandera')+'Cerrar la jornada</button>':'')+(RUTA.cierre?'<button class="dz-b" data-a="quitar">Quitar del tablero</button>':'')+'</div></article></div>';
  return h;}
function porEntregar(){var e=$i('hub-sub-planta'),t=e?e.textContent.trim():'';return /kg/.test(t)?t+' en planta':'Lleva los desechos a planta y anota el odómetro final';}
function tarjeta(seq,x,i,sig){
  if(x.tipo!=='cli')return '<article class="dz-t'+(x.hecha?' h':i===sig?' y':'')+'"><span class="es">'+(x.hecha?'Entregado':i===sig?'Sigue ahora: entrega en planta':'Entrega en planta')+'</span><h3>'+E(x.d.nombre)+'</h3><p>'+(x.d.direccion?E(x.d.direccion)+'. ':'')+'Recibe de '+hr(x.d.desde)+' a '+hr(x.d.hasta)+'</p>'+(x.hecha?'':'<div class="dz-bs"><button class="dz-b pri" data-a="navPl">'+ic('nav')+'Navegar</button><button class="dz-b" data-a="actaPl">'+ic('planta')+'Hacer la entrega</button><button class="dz-b" data-a="yaPl">Ya entregué</button></div>')+'</article>';
  var c=x.c,p=x.p,ku=kgP(p),hm=hermanas(seq,i),ho=horario(c),ce=(RUTA.fecha||hoyISO())===hoyISO()?cierra(c):null,en=p.horaInicio&&!x.hecha,no=!!RUTA.cierre&&!x.hecha,re=x.hecha?[]:repDe_(c).filter(function(q){return q.toca;});
  var es=x.nr?'No se pudo recolectar':x.hecha?'Hecha'+(p.horaFinal||p.horaInicio?' a las '+hr(p.horaFinal||p.horaInicio):''):no?'Quedó para otro día':en?'Estás aquí desde las '+hr(p.horaInicio):i===sig?'Sigue ahora':'Después';
  var h='<article class="dz-t'+(x.hecha?' h':i===sig?' y':'')+'"><div class="cu"><div class="tx"><span class="es">'+es+(hm.length>1?' <em>Sede '+(hm.indexOf(x)+1)+' de '+hm.length+'</em>':'')+'</span><h3>'+E(c.nombre)+'</h3><p>'+E(c.direccion||'Sin dirección')+'</p></div>'+fBtn(c)+'</div>';
  if(x.hecha)h+='<p class="da">'+(x.nr?E(p.motivo||'Quedó anotado'):'<b>'+kg(ku)+' kg</b>, recibo '+E(p.recibo||'sin número'))+'</p>';
  else{h+='<ul>'+(ho?'<li'+(ce?' class="oj"':'')+'>'+ic('reloj',17)+'<span>'+(ce?fr(ho,ce.t):ho)+'</span></li>':'')+(c.notaConductor?'<li>'+ic('nota',17)+'<span>'+E(c.notaConductor)+'</span></li>':'')+(re.length?'<li>'+ic('caja',17)+'<span>Se deja: '+re.map(function(q){return(Number(q.cantidad)||0)+' '+E(q.nombre);}).join(', ')+'</span></li>':'')+(p.contacto||c.contacto?'<li class="at">'+ic('clientes',17)+'<span>'+E(p.contacto||c.contacto)+'</span></li>':'')+'</ul>';}
  h+='<div class="dz-bs">'+(x.hecha?(p.recibo?'<button class="dz-b pri" data-a="recibo" data-i="'+x.i+'">'+ic('recibo')+'Ver recibo</button>':'')+'<button class="dz-b" data-a="abrir" data-i="'+x.i+'">Abrir la parada</button>'
    :(no?'':(hueco(c)?'<button class="dz-b pri" data-a="nav" data-c="'+c.id+'">'+ic('nav')+'Navegar</button>':'<button class="dz-b" data-a="mal" data-c="'+c.id+'">'+ic('pin')+'Sin ubicación: mandar la mía</button>')+'<button class="dz-b" data-a="llegue" data-i="'+x.i+'">'+ic('ok')+(en?'Abrir':'Llegué')+'</button>')+'<button class="dz-b ico" data-a="tel" data-c="'+c.id+'" aria-label="Llamar"'+(CLI47.tel(c.telefono)?'':' disabled title="Sin teléfono"')+'>'+ic('tel')+'</button>')+'<button class="dz-b ico" data-a="ficha" data-c="'+c.id+'" aria-label="Ficha del cliente">'+ic('clientes')+'</button></div></article>';
  return h;}
function listaHoy(seq,sig){
  var h='<div class="dz-li">',ult='',n=0;
  seq.forEach(function(x,i){
    if(x.tipo!=='cli'){h+='<button class="f zi'+(x.hecha?' h':i===sig?' y':'')+'" data-a="actaPl"><span class="n">'+(x.hecha?ic('ok',16):'P')+'</span><span class="t"><b>'+E(x.d.nombre)+'</b><small>Entrega en planta</small></span></button>';return;}n++;
    var c=x.c,p=x.p,lu=lugar(c),hm=hermanas(seq,i);if(lu&&hm.length>1&&lu!==ult)h+='<div class="lu zi">'+ic('pin',17)+'<span><b>'+E(lu)+'</b>, '+hm.length+' sedes en el mismo lugar</span></div>';ult=hm.length>1?lu:'';
    var ku=kgP(p),ce=(RUTA.fecha||hoyISO())===hoyISO()?cierra(c):null,st=x.nr?'No se pudo':x.hecha?kg(ku)+' kg':RUTA.cierre?'Otro día':i===sig?'Sigue ahora':ce&&!x.hecha?'Hasta las '+hr(c.horarioHasta):'';
    h+='<button class="f zi '+(x.nr?'nr':x.hecha?'h':i===sig?'y':'')+(ult?' de':'')+'" data-a="abrir" data-i="'+x.i+'"><span class="n">'+(x.nr?'–':x.hecha?ic('ok',16):n)+'</span><span class="t"><b>'+E(ult?sede(c):c.nombre)+'</b><small>'+(x.hecha&&!x.nr?'De '+hr(p.horaInicio)+' a '+hr(p.horaFinal):E(c.direccion||''))+'</small></span><em'+(ce&&!x.hecha&&i!==sig?' class="oj"':'')+'>'+st+'</em></button>';});
  return h+'</div><div class="dz-bs pie zi"><button class="dz-b" data-a="planta">'+ic('planta')+'Entregar en planta</button>'+(JORNADA&&!JORNADA.cerrada?'<button class="dz-b" data-a="cerrar">'+ic('bandera')+'Cerrar la jornada</button>':'')+(RUTA.cierre?'<button class="dz-b" data-a="quitar">Quitar del tablero</button>':seq.some(function(x){return x.tipo==='cli'&&!x.hecha;})?'<button class="dz-b rj" data-a="salirRuta">'+ic('salir')+'Salir de esta ruta</button>':'')+(!window.EcovsaApp&&!RUTA.cierre&&seq.filter(function(x){return !x.hecha&&x.ll;}).length>1?'<button class="dz-b" data-a="mapsRuta">'+ic('mapa')+'La ruta en Google Maps</button>':'')+'</div>';}
/* el panel de la ruta: tocando el mapa se vuelve transparente, y con el asa se baja hasta una pestaña o se sube entero.
   En el móvil empieza corto, con la parada que sigue; lo demás aparece al subirlo */
var CB=document.body.classList,MQ=matchMedia('(max-width:640px),(max-width:860px) and (max-height:520px)');
function asaH(seq,sig,otra){
  var P=seq.filter(function(x){return x.tipo==='cli';}),he=P.filter(function(x){return x.hecha&&!x.nr;}).length,n=otra?0:atender(seq,sig,P).length,x=seq[sig];
  var a=otra?dia(otra.d.fecha):!seq.length?'Hoy no tienes ruta':!P.length?'Viaje a planta':RUTA.cierre?'Terminaste la ruta antes':sig<0?'Terminaste tus paradas':'Llevas '+he+' de '+P.length;
  var b=otra||!x?a:'Sigue '+E(x.tipo==='cli'?x.c.nombre:x.d.nombre);
  return '<button class="dz-asa" data-a="asa"><i></i><span class="co"><b>'+a+'</b>'+(n?'<em>'+ic('alerta',16)+pl(n,'aviso','avisos')+'</em>':'')+'</span><span class="ba"><b>'+b+'</b></span></button>';}
function est(){return CB.contains('dz-baja')?'baja':MQ.matches&&!D.lista&&!CB.contains('dz-alta')?'corto':'alta';}
function asaTx(){var b=$i('dz')&&$i('dz').querySelector('.dz-asa');if(!b)return;var e=CB.contains('h47-trans')?'baja':est();b.setAttribute('aria-expanded',e!=='baja');b.setAttribute('aria-label',e==='baja'?'Subir el panel de paradas':e==='corto'?'Ver todo el panel de paradas':'Bajar el panel de paradas');}
function ponE(e){CB.toggle('dz-baja',e==='baja');CB.toggle('dz-alta',e==='alta');}
var quieto=matchMedia('(prefers-reduced-motion:reduce)');
/* de un alto al otro sin saltos; h0 es el alto que tenía cuando se soltó el dedo */
D.panel=function(e,h0){var p=$i('dz').querySelector('.dz-p');if(!p)return;if(h0===undefined)h0=p.offsetHeight;var t=CB.contains('h47-trans');CB.remove('h47-trans');
  if(D.lista&&e==='corto'){D.lista=false;ponE('corto');D.pinta();return;}
  ponE(e);p.style.height='';if(e!=='alta')p.scrollTop=0;var h1=p.offsetHeight;D.ph=h1;
  if(!quieto.matches&&h0!==h1){p.style.overflow='hidden';if(D.pa)D.pa.cancel();var a=D.pa=p.animate([{height:h0+'px'},{height:h1+'px'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});a.onfinish=a.oncancel=function(){if(D.pa===a){D.pa=null;p.style.overflow='';}};}
  tira();asaTx();if(t||!H47.libre||e==='baja')encuadra(e==='baja');};
function encuadra(todo){if(!H47.map||D.v!=='hub')return;var o=rutas();o=rutaAct(o);if(todo||!o||!o.activa||D.lista){H47.libre=false;D.mapa(true);}else centra();}
function asa(z){var b=z.querySelector('.dz-asa'),p=z.querySelector('.dz-p');if(!b)return;D.ph=0;asaTx();var y0=null,h0,dy,mv,e0;
  b.onpointerdown=function(e){if(e.button)return;y0=e.clientY;dy=0;mv=0;e0=est();h0=p.offsetHeight;try{b.setPointerCapture(e.pointerId);}catch(_){}};
  b.onpointermove=function(e){if(y0===null)return;dy=e.clientY-y0;if(!mv&&Math.abs(dy)<7)return;if(!mv){mv=1;CB.remove('h47-trans');if(D.pa)D.pa.cancel();p.style.overflow='hidden';}
    if(dy<0&&e0!=='alta'){ponE(e0==='baja'&&MQ.matches&&dy>-230?'corto':'alta');}else if(dy>=0)ponE(e0);
    p.style.height='';var mx=p.offsetHeight;p.style.height=Math.max(44,Math.min(mx,h0-dy))+'px';};
  var fin=function(){if(y0===null)return;y0=null;if(!mv)return;D.asaT=Date.now();var h=p.offsetHeight,a=est();p.style.overflow='';
    D.panel(dy>36?(e0==='alta'&&MQ.matches&&dy<h0*.6?'corto':'baja'):dy<-24?(a==='baja'?'alta':a):e0,h);};
  b.onpointerup=fin;b.onpointercancel=fin;}
function asaToca(){if(Date.now()-(D.asaT||0)<350)return;var e=est();if(CB.contains('h47-trans')){CB.remove('h47-trans');asaTx();encuadra();return;}D.panel(e==='baja'?(MQ.matches?'corto':'alta'):e==='corto'?'alta':MQ.matches?'corto':'baja');}
function mapaTocado(m){if(m._dzc)return;m._dzc=1;m.on('click',function(){setTimeout(function(){if(!D.on||D.v!=='hub')return;asaTx();encuadra(CB.contains('h47-trans'));},0);});}
function panelOtra(r){var d=r.d,P=d.paradas||[];
  return '<div class="dz-cab zi"><div><h2>'+dia(d.fecha)+'</h2><p>'+pl(P.length,'parada','paradas')+(d.vehiculo?' en '+E(d.vehiculo):'')+(d.horaSalida?', sales a las '+hr(d.horaSalida):'')+'</p></div></div><div class="dz-li corta">'+P.map(function(p,i){var c=cli(p.clienteId)||{},ce=c.horarioTipo==='estricto';return '<button class="f zi" data-a="ficha" data-c="'+p.clienteId+'"><span class="n">'+(i+1)+'</span><span class="t"><b>'+E(p.nombre)+'</b><small>'+E(c.direccion||'')+'</small></span><em'+(ce?' class="oj"':'')+'>'+(ce?'Hasta las '+hr(c.horarioHasta):'')+'</em></button>';}).join('')+'</div><div class="dz-bs zi">'+(d.fecha===hoyISO()?'<button class="dz-b pri" data-a="trabajar" data-f="'+E(d.fecha)+'" data-r="'+E(d.rutaId)+'">'+ic('nav')+'Trabajar esta ruta</button>':'')+'<button class="dz-b" data-a="enSemana" data-f="'+E(d.fecha)+'">'+ic('cal')+'Ver en la semana</button></div>';}
function tira(){var t=$i('dz').querySelector('.dz-tira');if(!t)return;var b=t.querySelectorAll('button')[D.k],i=t.querySelector('i');if(!b)return;t.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});i.style.transform='translateX('+(b.offsetLeft+(b.offsetWidth-44)/2)+'px)';clearTimeout(D.tf);D.tf=setTimeout(function(){var x=cdSecuencia_()[D.k];if(D.v==='hub'&&x&&x.tipo==='cli')pideFoto(x.c.id);},260);if(t.scrollWidth>t.clientWidth)t.scrollTo({left:b.offsetLeft-t.clientWidth/2+22,behavior:'smooth'});}
D.aParada=function(k){D.k=k;var z=$i('dz');if(D.lista){D.lista=false;D.pinta();return;}var c=z.querySelector('.dz-car');if(c)c.scrollTo({left:ancho(c)*k,behavior:'smooth'});tira();centra();};
function clRuta(e){
  if(segClick(e,'dia',function(v){D.sel=v;if(H47.lista().some(function(x){return x.id===v;}))H47.elegir(v);D.k=-1;D.lista=false;D.pinta();}))return;
  var b=e.target.closest('[data-a]');if(!b||b.disabled)return;var a=b.dataset.a,i=+b.dataset.i,c=b.dataset.c?cli(+b.dataset.c):null;
  if(a==='asa'){asaToca();return;}
  if(a==='lista'){D.lista=!D.lista;ponE('alta');D.pinta();}
  if(a==='ver')D.aParada(+b.dataset.k);
  if(a==='nav')NV37.abrir(c.id);if(a==='llegue')C38.llegue_(i);if(a==='abrir'){D.abreP(i);}
  if(a==='tel'){var n=CLI47.tel(c.telefono);if(n)H47.abrirExterno('tel:+'+n);}
  if(a==='wa'){var w=CLI47.tel(c.whatsapp||c.telefono);if(w){if(window.EcovsaApp)H47.abrirExterno('whatsapp://send?phone='+w);else window.open('https://wa.me/'+w,'_blank','noopener');}}
  if(a==='gmaps')window.open('https://www.google.com/maps/dir/?api=1&destination='+c.lat+','+c.lng,'_blank','noopener');
  if(a==='mal')cdMalUbicada_(c.id);if(a==='mapsRuta')abrirRutaEnMaps();
  if(a==='jornada')D.ir('jornada');if(a==='otraRuta'){var o=siguienteRutaHoy_();if(o)cargarRutaParaTrabajar(o.fecha,o.rutaId);}
  if(a==='cambio'){RUTA.cambio=null;guardarLocal(K_PAR,RUTA);renderParadas();pintarTablero();}
  if(a==='cargado'){RUTA.repCargado=true;guardarLocal(K_PAR,RUTA);D.pinta(1);}
  if(a==='quitar')bajarRutaDelTablero(true);if(a==='trabajar')trabaja(b.dataset.f,b.dataset.r);if(a==='enSemana'){CAL_DIA_SELEC=b.dataset.f;D.ir('agenda');}
  if(a==='navPl'){var d=RUTA.info&&RUTA.info.destino;if(d)NV37.abrir({lat:Number(d.lat),lng:Number(d.lng),nombre:d.nombre});}
  if(a==='actaPl')cdLlegue_(-1);if(a==='yaPl'){RUTA.plantaHecha=true;guardarLocal(K_PAR,RUTA);pintarTablero();D.pinta(1);}
  if(a==='ficha')D.ficha(c.id);if(a==='foto')D.foto(c.id);
  if(a==='recibo'){var q=RUTA.paradas[i];if(q&&!COLA.some(function(x){return x.registroId===q.registroId;})&&navigator.onLine!==false)verReciboEnPantalla(q.recibo);else verComprobanteOficial(i);}
  if(a==='planta')mostrarTab('disposicion');if(a==='cerrar'){mostrarTab('jornada');irACierre_();}
  if(a==='salirRuta')salirDeRuta();if(a==='qr'){CLI47.c=c;CLI47.qr();}
  return a;}
D.clRuta=clRuta;
function trabaja(f,id){var x=D.cal[f];if(x&&!(CAL_DATOS_RUTAS||{})[f])CAL_DATOS_RUTAS[f]=x;trabajarDiaCal_(f,id);}
C38.llegue_=function(i){D.yaP=1;mostrarTab('paradas');D.yaP=0;C38.llegue(i);};
D.abreP=function(i){ABIERTA=-1;D.yaP=1;mostrarTab('paradas');D.yaP=0;D.cierra();abrirParada(i);};
/* el mapa: la ruta de siempre con números que se leen y la parada elegida al centro */
D.mapa=function(fit){
  if(!D.on||D.v!=='hub'||!H47.map||!window.L)return;var m=H47.map,g=D.capa;mapaTocado(m);if(!g)g=D.capa=L.layerGroup().addTo(m);g.clearLayers();D.pin={};if(H47.cap)H47.cap.clearLayers();
  var L_=rutas(),r=rutaAct(L_);if(!r){if(fit&&!H47.yo)m.setView([8.99,-79.52],11,{animate:false});if(H47.yo)yo(g);return;}
  var n0=0,pts=r.activa?cdSecuencia_().map(function(x){return{ll:x.ll,h:x.hecha,nr:x.nr,n:x.tipo==='cli'?++n0:'P',t:x.tipo==='cli'?x.c.nombre:x.d.nombre};}):(r.d.paradas||[]).map(function(p,i){var c=cli(p.clienteId)||{};return{ll:hueco(c)?[+c.lat,+c.lng]:null,h:p.hecha,n:i+1,t:c.nombre||p.nombre};});
  var con=pts.filter(function(p){return p.ll;}),ll=con.map(function(p){return p.ll;}),sig=RUTA.cierre&&r.activa?-1:pts.findIndex(function(p){return !p.h;}),col=getComputedStyle(document.body).getPropertyValue('--z-ruta').trim()||'#14306b';
  /* el camino es siempre el de las calles: el que Logística guardó con la ruta o el que da el mapa; nunca una recta */
  var bl=function(c,w){return[{color:'#fff',weight:9,opacity:.9},{color:c,weight:w||5,opacity:1,lineCap:'round'}];};
  if(r.activa){var f=RUTA.info||{},B=f.base?[f.base.lat,f.base.lng]:null,Q=B?[B].concat(ll,[B]):ll,ya=0;while(ya<con.length&&con[ya].h)ya++;
    if(B&&m36TrazoOk_(f.trazo,Q))f.trazo.legs.forEach(function(x,i){var c=m36Dec_(x);bl(i<ya?'#2f9e44':col).forEach(function(o){L.polyline(c,o).addTo(g);});});
    else if(Q.length>1&&window.G47){var k=ya+(B?1:0);if(k>1)G47.linea(g,Q.slice(0,k),bl('#2f9e44'));if(Q.length-Math.max(0,k-1)>1)G47.linea(g,Q.slice(Math.max(0,k-1)),bl(col));}}
  else if(ll.length>1&&window.G47)G47.linea(g,ll,[{color:'#fff',weight:9,opacity:.9},{color:'#0B5394',weight:5,opacity:1,dashArray:'1 9',lineCap:'round'}]);
  pts.forEach(function(p,i){if(!p.ll)return;D.pin[i]=L.marker(p.ll,{zIndexOffset:i===sig?800:i===0?0:100-i,icon:L.divIcon({className:'',html:'<button class="dz-pin '+(p.h?'h':i===sig&&r.activa?'y':'')+'" aria-label="'+E(p.t)+'">'+(p.nr?'–':p.h?'✓':p.n)+'</button>',iconSize:[34,34],iconAnchor:[17,17]})}).on('click',function(){if(r.activa)D.aParada(i);}).addTo(g);});
  if(H47.yo)yo(g);
  var fk=r.id+'|'+con.length+'|'+(r.activa&&H47.yo?1:0);if(D.fk!==fk&&!H47.libre)fit=true;D.fk=fk;D.pts=pts;
  if(fit){m.invalidateSize();var b=con.map(function(p){return p.ll;});if(H47.yo&&r.activa)b.push(H47.yo);if(b.length)encu(m,b,pad);}marca();};
/* Leaflet termina la animación en curso aunque ya se le haya pedido otro encuadre: el nuevo espera a que acabe */
function encu(m,b,o){m._dzE=[b,o];if(m._animatingZoom){if(!m._dzW){m._dzW=1;m.once('zoomend',function(){m._dzW=0;var x=m._dzE;setTimeout(function(){if(m._dzE===x)encu(m,x[0],x[1]);},0);});}return;}m._dzE=0;m.fitBounds(b,typeof o==='function'?o():o);}
function yo(g){L.marker(H47.yo,{zIndexOffset:3000,icon:L.divIcon({className:'',html:'<div class="mc-yo"></div>',iconSize:[18,18]})}).addTo(g);}
function pad(){var z=$i('dz'),p=z.querySelector('.dz-p'),o=anc(),t=CB.contains('h47-trans'),b=CB.contains('dz-baja');if(t||b)return{paddingTopLeft:[40,o?90:86],paddingBottomRight:[40,t?64:84],maxZoom:16,animate:true,duration:.45};var ph=p?D.ph||p.offsetHeight:300;return{paddingTopLeft:[o?(p?p.offsetWidth+60:480):36,o?90:86],paddingBottomRight:[40,o?40:Math.min(ph,innerHeight*.62)+30],maxZoom:16,animate:false};}
function marca(){Object.keys(D.pin||{}).forEach(function(i){var e=D.pin[i]._icon;if(e)e.firstChild.classList.toggle('on',+i===D.k&&!D.lista);D.pin[i].setZIndexOffset(+i===D.k?2000:100-i);});}
function centra(){marca();var p=(D.pts||[])[D.k],m=H47.map;if(!m)return;if(!p||!p.ll){D.mapa(true);return;}var a=[p.ll];if(D.k===cdSecuencia_().findIndex(function(x){return !x.hecha;})&&H47.yo)a.push(H47.yo);var o=pad();o.animate=true;o.duration=.45;o.maxZoom=16;encu(m,a.length>1?a:[[p.ll[0]-.0035,p.ll[1]-.0035],[p.ll[0]+.0035,p.ll[1]+.0035]],o);}
var hd0=H47.dibujar;H47.dibujar=function(){if(D.on&&D.v==='hub'){D.mapa(false);return;}if(D.capa)D.capa.clearLayers();return hd0.apply(this,arguments);};

/* ══ 2 · SEMANA ══ */
VER.agenda=function(suave){var sel=CAL_DIA_SELEC||hoyISO();[sel,mas(sel,-((fe(sel).getDay()+6)%7)),mas(sel,9)].forEach(function(f){pideMes(f.slice(0,7));});
  pon('<div class="dz-2 zsem"><div class="col"><div class="dz-cab zi"><button class="dz-b ico" data-a="antes" aria-label="Semana anterior">'+ic('atras')+'</button><div><h2 class="ti">'+May(MES[fe(sel).getMonth()])+' '+fe(sel).getFullYear()+'</h2></div><button class="dz-b ico gi" data-a="despues" aria-label="Semana siguiente">'+ic('atras')+'</button>'+seg('mes',[['0','Semana'],['1','Mes']],D.mes?'1':'0','ch')+'</div><div class="dz-cal">'+(D.mes?mesHtml(sel):semHtml(sel))+'</div></div><div class="dz-ds">'+diaHtml(sel)+'</div><div class="dz-pr">'+proximas(sel)+'</div></div>',suave);
  D.tras=null;var z=$i('dz');z.onclick=clSem;setTimeout(function(){lleva(sel);},suave?0:190);};
/* los días que ya respondió el servidor, por mes: un día sin responder se dice así, nunca «libre» */
D.cal={};D.calM={};
function junta(M,X){Object.keys(D.cal).forEach(function(f){if(f.slice(0,7)===M)delete D.cal[f];});Object.keys(X).forEach(function(f){if(f.slice(0,7)===M)D.cal[f]=X[f];});D.calM[M]=Date.now();}
function pideMes(M){var x=D.calM[M];if(typeof x==='number'&&x>0&&Date.now()-x<120000||x==='va')return;if(!x||x==='mal')D.calM[M]='va';var y=+M.slice(0,4),m=+M.slice(5),u=new Date(y,m,0).getDate(),ya=function(ok){if(!ok&&D.calM[M]==='va')D.calM[M]='mal';if(D.v==='agenda')D.pinta(1);};
  google.script.run.withSuccessHandler(function(r){if(!r||!r.ok)return ya(false);var X={};(r.dias||[]).forEach(function(d){var p=X[d.fecha];if(p&&p.rutaId&&d.rutaId){(p.rutasDia=p.rutasDia||[p]).push(d);return;}X[d.fecha]=d;});junta(M,X);ya(true);}).withFailureHandler(function(){ya(false);}).api_agenda(PIN,null,M+'-01',M+'-'+('0'+u).slice(-2));}
function hayDia(f){return typeof D.calM[f.slice(0,7)]==='number';}
function rutasDe(f){var x=D.cal[f];return !x||!x.rutaId&&!x.total?[]:(x.rutasDia||[x]);}
function semHtml(sel){var lun=mas(sel,-((fe(sel).getDay()+6)%7)),h='<div class="sem"><i></i>';for(var k=0;k<7;k++){var f=mas(lun,k),R=rutasDe(f),n=R.reduce(function(s,r){return s+(r.total||0);},0),ya=R.reduce(function(s,r){return s+(r.completadas||0);},0);
  h+='<button data-f="'+f+'" aria-pressed="'+(f===sel)+'" class="'+(f===hoyISO()?'hoy':'')+(n?'':' li')+'"><small>'+DIAS[fe(f).getDay()].slice(0,3)+'</small><b>'+fe(f).getDate()+'</b><em>'+(n?(ya===n?ic('ok',14)+n:n):hayDia(f)?'Libre':'…')+'</em></button>';}return h+'</div>';}
function mesHtml(sel){var d=fe(sel),p=sel.slice(0,8)+'01',ini=mas(p,-((fe(p).getDay()+6)%7)),h='<div class="mes"><i></i>'+['L','M','M','J','V','S','D'].map(function(x){return '<span>'+x+'</span>';}).join('');for(var k=0;k<42;k++){var f=mas(ini,k);if(k===35&&fe(f).getMonth()!==d.getMonth())break;var n=rutasDe(f).reduce(function(s,r){return s+(r.total||0);},0);h+='<button data-f="'+f+'" aria-pressed="'+(f===sel)+'" class="'+(fe(f).getMonth()!==d.getMonth()?'ot ':'')+(f===hoyISO()?'hoy':'')+'"><b>'+fe(f).getDate()+'</b><em>'+(n?pl(n,'parada','paradas'):'')+'</em></button>';}return h+'</div>';}
function diaHtml(f){if(!hayDia(f))return '<div class="dz-c zi"><h3>'+dia(f)+'</h3><p>'+(D.calM[f.slice(0,7)]==='mal'?'No se pudo consultar. Se intenta otra vez cuando vuelvas a abrir la semana con señal.':'Consultando tus rutas…')+'</p></div>';var R=rutasDe(f);if(!R.length)return '<div class="dz-c zi"><h3>'+dia(f)+'</h3><p>No tienes ruta ese día.</p></div>';
  return R.map(function(d,k){var es=estadoDiaCal_(d),w={tablero:'En curso',completo:'Completa',terminada:'Se terminó antes',nueva:'Nueva, sin abrir',pendiente:'Con pendientes',programada:'Programada'}[es]||'',ya=d.completadas||0,b='';
   if(es==='tablero')b='<button class="dz-b pri" data-a="seguir">'+ic('nav')+'Seguir la ruta</button><button class="dz-b rj" data-a="salirRuta">'+ic('salir')+'Salir de la ruta</button>';
   else if(es!=='completo'&&es!=='terminada'&&k>0&&R.slice(0,k).some(function(x){return !rutaHechaCal_(x);}))b='<p>Se abre cuando termines la ruta anterior de este día.</p>';
   else if(es!=='completo'&&es!=='terminada')b='<button class="dz-b'+(f===hoyISO()?' pri':'')+'" data-a="trabajar" data-r="'+E(d.rutaId)+'" data-f="'+f+'">Trabajar esta ruta</button>';
   return '<div class="dz-c zi"><div class="ca"><h3>'+dia(f)+(R.length>1?', ruta '+(k+1):'')+'</h3><span class="st '+(es==='tablero'?'az':es==='completo'?'ok':es==='nueva'||es==='pendiente'?'oj':'')+'">'+w+'</span></div><p>'+pl(d.total,'parada','paradas')+(d.vehiculo?' en '+E(d.vehiculo):'')+(ya?', '+pl(ya,'hecha','hechas')+' y '+kg(d.totalKg)+' kg':'')+(d.horaSalida?', sale a las '+hr(d.horaSalida):'')+(d.motivoCierre?'. '+E(d.motivoCierre):'')+'</p><div class="dz-li">'+(d.paradas||[]).map(function(p,i){var c=cli(p.clienteId)||{},ce=c.horarioTipo==='estricto';return '<button class="f '+(p.hecha?'h':'')+'" data-a="ficha" data-c="'+p.clienteId+'"><span class="n">'+(p.hecha?ic('ok',16):i+1)+'</span><span class="t"><b>'+E(p.nombre)+'</b><small>'+(p.hecha?'De '+hr(p.horaInicio)+' a '+hr(p.horaFinal):E(c.direccion||''))+'</small></span><em'+(ce&&!p.hecha?' class="oj"':'')+'>'+(p.hecha?kg(p.totalKg)+' kg':ce?'Hasta las '+hr(c.horarioHasta):'')+'</em></button>';}).join('')+'</div>'+(b?'<div class="dz-bs">'+b+'</div>':'')+'</div>';}).join('');}
function proximas(f){var L=Object.keys(D.cal).filter(function(x){return x>f&&x<=mas(f,9)&&rutasDe(x).length;}).sort();if(!L.length&&!(hayDia(f)&&hayDia(mas(f,9))))return '';if(!L.length)return '<div class="dz-c zi"><h3>Después</h3><p>No hay más rutas publicadas para los días que siguen.</p></div>';
  return '<div class="dz-c zi"><h3>Después</h3><div class="dz-li">'+L.map(function(x){var R=rutasDe(x),n=R.reduce(function(s,r){return s+(r.total||0);},0),d=R[0];return '<button class="f" data-f="'+x+'"><span class="n cu">'+fe(x).getDate()+'</span><span class="t"><b>'+dia(x)+'</b><small>'+pl(n,'parada','paradas')+(d.horaSalida?', sale a las '+hr(d.horaSalida):'')+'</small></span>'+ic('der',18)+'</button>';}).join('')+'</div></div>';}
function lleva(f){var c=$i('dz').querySelector('.dz-cal>div'),b=c&&c.querySelector('[data-f="'+f+'"]'),i=c&&c.querySelector('i');if(!b)return;c.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});i.style.width=b.offsetWidth+'px';i.style.height=b.offsetHeight+'px';i.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)';}
function elige(f){var a=CAL_DIA_SELEC||hoyISO();CAL_DIA_SELEC=f;[f,mas(f,-((fe(f).getDay()+6)%7)),mas(f,9)].forEach(function(x){pideMes(x.slice(0,7));});if(!$i('dz').querySelector('.dz-cal [data-f="'+f+'"]')||f.slice(0,7)!==a.slice(0,7)){parte('.dz-cal',D.mes?mesHtml(f):semHtml(f));setTimeout(function(){lleva(f);},170);}else lleva(f);var t=$i('dz').querySelector('.ti');if(t)t.textContent=May(MES[fe(f).getMonth()])+' '+fe(f).getFullYear();parte('.dz-ds',diaHtml(f));parte('.dz-pr',proximas(f));}
function clSem(e){if(segClick(e,'mes',function(v){D.mes=v==='1';var f=CAL_DIA_SELEC||hoyISO();parte('.dz-cal',D.mes?mesHtml(f):semHtml(f));setTimeout(function(){lleva(f);},170);}))return;
  var b=e.target.closest('button');if(!b)return;var a=b.dataset.a,f=CAL_DIA_SELEC||hoyISO();if(b.dataset.f&&a!=='trabajar')return elige(b.dataset.f);
  if(a==='antes'||a==='despues'){var s=a==='antes'?-1:1;if(D.mes){var d=fe(f.slice(0,8)+'01');d.setMonth(d.getMonth()+s);return elige(mas(d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-01',0));}return elige(mas(f,7*s));}
  if(a==='seguir')return D.ir('hub');if(a==='trabajar')return trabaja(b.dataset.f,b.dataset.r);clRuta(e);}

/* ══ 3 · CLIENTES ══ */
var G=[['tarde','Atrasados'],['hoy','Te tocan hoy'],['sem','Esta semana'],['des','Más adelante'],['sin','Sin fecha']];
function grupo(c){var n=diasHasta_(c.proximaVisita);return n===null?'sin':n<0?'tarde':n===0?'hoy':n<=7?'sem':'des';}
function cuando(c){var n=diasHasta_(c.proximaVisita);return n===null?'Sin próxima fecha':n===0?'Le toca hoy':n<0?'Atrasado '+pl(-n,'día','días'):n===1?'Le toca mañana':'Le toca el '+DIAS[fe(c.proximaVisita).getDay()]+' '+fe(c.proximaVisita).getDate();}
function cliFil(){var q=D.q.toLowerCase();return CLIENTES.filter(function(c){return(D.fc==='todos'||grupo(c)===D.fc)&&(!q||(c.nombre+' '+(c.direccion||'')+' '+(c.region||'')).toLowerCase().indexOf(q)>=0);});}
function enRuta(id){return(RUTA.paradas||[]).findIndex(function(p){return p.clienteId===id;});}
VER.clientes=function(suave){var n={todos:CLIENTES.length};CLIENTES.forEach(function(c){var g=grupo(c);n[g]=(n[g]||0)+1;});if(D.fc!=='todos'&&!n[D.fc])D.fc='todos';
  var F=[['tarde','Atrasados'],['hoy','Hoy'],['sem','Esta semana'],['des','Después'],['todos','Todos']].filter(function(x){return x[0]==='todos'||n[x[0]];}).map(function(x){return[x[0],x[1]+' <em>'+n[x[0]]+'</em>'];});
  if(anc()&&!D.cli)D.cli=(cliFil()[0]||{}).id;
  pon('<div class="dz-2 cl"><div class="col"><div class="dz-bus zi"><label>'+ic('buscar')+'<input type="search" placeholder="Nombre, calle o zona" value="'+E(D.q)+'" aria-label="Buscar cliente"></label>'+seg('ver',[['0','Lista'],['1','Mapa']],D.mapaCli?'1':'0','ch')+'</div><div class="zi">'+seg('fc',F,D.fc,'an')+'</div><div class="dz-cl">'+(D.mapaCli?'':cliHtml())+'</div></div>'+(anc()?'<div class="col dz-fi">'+(D.cli?fichaHtml(cli(D.cli)):'')+'</div>':'')+'</div>',suave);
  var z=$i('dz');z.onclick=clCli;z.oninput=function(e){if(e.target.type==='search'){D.q=e.target.value;if(D.q)D.fc='todos',marcaSeg('fc','todos');pCli(1);}};if(D.mapaCli)setTimeout(mapaCli,suave?30:240);if(anc()&&D.cli)setTimeout(function(){var v=$i('dz-vis');if(v&&!v.dataset.id)visitas(D.cli);pideFoto(D.cli);},suave?0:190);};
function marcaSeg(id,v){var s=$i('dz').querySelector('[data-seg="'+id+'"]');if(!s)return;s.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.v===v);});segs(s.parentNode);}
function cliHtml(){var L=cliFil();if(!L.length)return '<div class="dz-c"><h3>Ningún cliente con eso</h3><p>Prueba con otra palabra o toca «Todos».</p></div>';
  return G.map(function(g){var l=L.filter(function(c){return grupo(c)===g[0];});if(!l.length)return '';return '<div class="dz-gr zi">'+g[1]+'</div><div class="dz-c lis">'+l.map(function(c){var i=enRuta(c.id),he=i>=0&&pAtendida_(RUTA.paradas[i]),ce=c.horarioTipo==='estricto';
    return '<div class="cf zi'+(D.cli===c.id&&anc()?' on':'')+'" data-c="'+c.id+'"><button class="t" data-a="ficha" data-c="'+c.id+'"><b>'+E(c.nombre)+'</b><small>'+E(c.direccion||'')+'</small><small class="p">'+(he?'<span class="ok">Ya pasaste hoy</span>':i>=0?'Parada '+(i+1)+' de hoy':'<span'+(g[0]==='tarde'?' class="ma"':'')+'>'+cuando(c)+'</span>')+(ce&&!he?'<span class="oj">Recibe hasta las '+hr(c.horarioHasta)+'</span>':'')+'</small></button><button class="dz-b ico" data-a="tel" data-c="'+c.id+'" aria-label="Llamar a '+E(c.nombre)+'"'+(c.telefono?'':' disabled title="Sin teléfono"')+'>'+ic('tel')+'</button><button class="dz-b ico" data-a="nav" data-c="'+c.id+'" aria-label="Navegar a '+E(c.nombre)+'"'+(hueco(c)?'':' disabled title="Sin ubicación"')+'>'+ic('nav')+'</button></div>';}).join('')+'</div>';}).join('');}
function pCli(sinA){var e=$i('dz').querySelector('.dz-cl');if(D.mapaCli){if($i('dz-mc'))pinesCli();else{e.innerHTML='';mapaCli();}return;}if(sinA&&!$i('dz-mc')){e.innerHTML=cliHtml();return;}parte('.dz-cl',cliHtml());}
function clCli(e){if(segClick(e,'fc',function(v){D.fc=v;pCli();}))return;if(segClick(e,'ver',function(v){D.mapaCli=v==='1';if(D.mc){D.mc.remove();D.mc=null;}var x=$i('dz').querySelector('.dz-cl');x.innerHTML=D.mapaCli?'':cliHtml();entra(x);if(D.mapaCli)mapaCli();}))return;clRuta(e);}
function mapaCli(){var x=$i('dz').querySelector('.dz-cl');if(!x||!window.L)return;if(D.mc){try{D.mc.remove();}catch(e){}D.mc=null;}x.innerHTML='<div id="dz-mc"></div>';var m=D.mc=m36Mapa_('dz-mc',{zoomControl:false});D.mcG=L.layerGroup().addTo(m);pinesCli();}
function pinesCli(){var m=D.mc,g=D.mcG;if(!m)return;g.clearLayers();var L_=cliFil().filter(hueco);L_.forEach(function(c){var gr=grupo(c);L.marker([+c.lat,+c.lng],{icon:L.divIcon({className:'',html:'<button class="dz-pin c '+gr+(D.cli===c.id?' on':'')+'" aria-label="'+E(c.nombre)+'"></button>',iconSize:[34,34],iconAnchor:[17,17]})}).bindTooltip(c.nombre,{direction:'top',offset:[0,-14],className:'dz-tt'}).on('click',function(){D.ficha(c.id);pinesCli();}).addTo(g);});if(L_.length)m.fitBounds(L_.map(function(c){return[+c.lat,+c.lng];}),{padding:[50,50],maxZoom:15});else m.setView([9.02,-79.5],12);}
/* la ficha: en ancho queda al lado; en vertical sube como hoja */
D.ficha=function(id){D.cli=id;if(D.v==='clientes'&&anc()){$i('dz').querySelectorAll('.cf').forEach(function(x){x.classList.toggle('on',+x.dataset.c===id);});parte('.dz-fi',fichaHtml(cli(id)));setTimeout(function(){visitas(id);pideFoto(id);},170);return;}if(!cli(id))return;D.hoja(fichaHtml(cli(id)),'Ficha del cliente');visitas(id);pideFoto(id);};
function fichaHtml(c){if(!c)return '';var i=enRuta(c.id),he=i>=0&&pAtendida_(RUTA.paradas[i]),t=!!CLI47.tel(c.telefono),w=!!CLI47.tel(c.whatsapp||c.telefono),ho=horario(c)||'Sin horario anotado';
  return '<div class="dz-c fi zi"><button class="gf'+(fInf(c.id)&&fInf(c.id).url?'':' sin')+'" data-a="foto" data-f="'+c.id+'" data-c="'+c.id+'" aria-label="'+fAl(c)+'">'+fIn(c.id)+'<span class="pe">'+E(fPie(c.id))+'</span></button><div class="dn"><h2>'+E(c.nombre)+'</h2><p>'+(he?'Ya pasaste hoy':i>=0?'Es la parada '+(i+1)+' de tu ruta de hoy':cuando(c))+(c.frecuencia?'. Visita '+E(c.frecuencia.toLowerCase()):'')+'</p></div>'+
   (c.notaConductor?'<div class="no">'+ic('nota',18)+'<span>'+E(c.notaConductor)+'</span></div>':'')+
   '<div class="dz-bs">'+(i>=0?'<button class="dz-b pri" data-a="'+(he?'abrir':'nav')+'" data-i="'+i+'" data-c="'+c.id+'">'+ic(he?'recibo':'nav')+(he?'Ver la parada':'Navegar')+'</button>':'<button class="dz-b pri" data-a="nav" data-c="'+c.id+'"'+(hueco(c)?'':' disabled')+'>'+ic('nav')+(hueco(c)?'Navegar':'Sin ubicación')+'</button>')+'<button class="dz-b" data-a="tel" data-c="'+c.id+'"'+(t?'':' disabled')+'>'+ic('tel')+(t?'Llamar':'Sin teléfono')+'</button><button class="dz-b" data-a="wa" data-c="'+c.id+'"'+(w?'':' disabled')+'>'+ic('wa')+'WhatsApp</button></div>'+
   '<dl><div><dt>Dirección</dt><dd>'+E(c.direccion||'Sin dirección')+'</dd></div><div><dt>Horario</dt><dd>'+ho+'</dd></div><div><dt>Atiende</dt><dd>'+E([c.contacto,c.telefono].filter(Boolean).join(', ')||'Sin contacto')+'</dd></div></dl></div><div class="dz-c zi" id="dz-vis"><h3>Lo que se ha recogido</h3><p>Consultando…</p></div><div class="dz-bs zi"><button class="dz-b" data-a="qr" data-c="'+c.id+'">'+ic('qr')+'QR del portal</button><button class="dz-b" data-a="mal" data-c="'+c.id+'">'+ic('pin')+(hueco(c)?'El punto está mal':'Mandar la ubicación')+'</button>'+(window.EcovsaApp||!hueco(c)?'':'<button class="dz-b" data-a="gmaps" data-c="'+c.id+'">'+ic('mapa')+'Abrir en Google Maps</button>')+'</div>';}
function visitas(id){var c=cli(id),b0=$i('dz-vis');if(!c)return;if(b0)b0.dataset.id=id;var mal=function(){var b=$i('dz-vis');if(b&&D.cli===id)b.innerHTML='<h3>Lo que se ha recogido</h3><p>'+(navigator.onLine===false?'Se ve cuando vuelva la señal.':'No se pudo consultar ahora.')+'</p>';};google.script.run.withFailureHandler(mal).withSuccessHandler(function(r){var b=$i('dz-vis');if(!b||D.cli!==id)return;if(!r||!r.ok)return mal();CLI47.h=r;var V=CLI47.visitas();CLI47.h=null;if(!V.length){b.innerHTML='<h3>Lo que se ha recogido</h3><p>Todavía no hay recolecciones anotadas.</p>';return;}
  var U=V.slice(0,10).reverse(),mx=Math.max.apply(null,U.map(function(v){return v.kg;}))||1;D.vis=U;
  b.innerHTML='<h3>Lo que se ha recogido</h3><div class="dz-ba">'+U.map(function(v,i){return '<button data-vi="'+i+'" aria-pressed="'+(i===U.length-1)+'" aria-label="'+E(CLI47.fecha(v.f))+', '+kg(v.kg)+' kg"><i style="--h:'+Math.max(6,Math.round(v.kg/mx*100))+'%;--i:'+i+'"></i><small>'+fe(v.f).getDate()+'</small></button>';}).join('')+'</div><div class="vd">'+visD(U[U.length-1])+'</div>'+(V.length>10?'<p>Se ven las últimas 10 de '+V.length+'.</p>':'');
  b.onclick=function(e){var x=e.target.closest('[data-vi]');if(!x)return;b.querySelectorAll('[data-vi]').forEach(function(y){y.setAttribute('aria-pressed',y===x);});b.querySelector('.vd').innerHTML=visD(U[+x.dataset.vi]);};}).api_historialCliente(PIN,c.nombre);}
function visD(v){return '<b>'+May(DIAS[fe(v.f).getDay()])+' '+fe(v.f).getDate()+' de '+MES[fe(v.f).getMonth()]+(v.a?', '+CLI47.hora(v.a):'')+'</b><em>'+kg(v.kg)+' kg</em><small>'+(v.rec.length?'Recibo '+E(v.rec.join(' y ')):'Sin recibo')+(v.act.length?'. Acta '+E(v.act.join(' y ')):'')+'</small>';}
D.hoja=function(h,t,al){D.cierraHoja(1);var v=document.createElement('div');v.className='dz-velo';v.innerHTML='<div class="dz-h" role="dialog" aria-label="'+t+'"><i class="asa"></i><button class="dz-b ico x" aria-label="Cerrar">'+ic('x')+'</button><div class="cu">'+h+'</div></div>';document.body.appendChild(v);entra(v);segs(v);v.onclick=function(e){if(e.target===v||e.target.closest('.x'))return D.cierraHoja();var a=e.target.closest('[data-a]');if(a&&!a.disabled){var k=a.dataset.a;if(k!=='foto'&&k!=='doc'&&k!=='imprime'&&k!=='comparte'&&k!=='grande'&&k!=='error'&&k!=='env'&&k!=='tel'&&k!=='wa'&&k!=='gmaps'&&k!=='qr')D.cierraHoja();clRuta(e);}if(al)al(e);};
  var h0=v.firstChild,y=null;h0.querySelector('.asa').onpointerdown=function(e){y=e.clientY;this.setPointerCapture(e.pointerId);};h0.querySelector('.asa').onpointermove=function(e){if(y!==null)h0.style.transform='translateY('+Math.max(0,e.clientY-y)+'px)';};h0.querySelector('.asa').onpointerup=function(e){if(y!==null&&e.clientY-y>90)D.cierraHoja();else h0.style.transform='';y=null;};};
D.cierraHoja=function(ya){document.querySelectorAll('.dz-velo').forEach(function(v){if(ya)return v.remove();v.classList.add('sale');setTimeout(function(){v.remove();},220);});};

/* ══ 4 · RECIBOS ══ */
VER.recibos=function(suave){var L=RX2.lista||[],F=rx2Filtrar_(L);if(!D.rec||!L.some(function(r){return r.recibo===D.rec;}))D.rec=F.length?F[0].recibo:null;if(RX2.cargando&&!L.length)D.rec=null;
  pon('<div class="dz-2 re"><div class="col"><div class="dz-bus zi"><label>'+ic('buscar')+'<input type="search" placeholder="Número de recibo o cliente" value="'+E(RX2.q||'')+'" aria-label="Buscar recibo"></label></div><div class="zi">'+seg('per',[['hoy','Hoy'],['semana','Semana'],['mes','Mes'],['rango','Fechas']],RX2.per,'an')+'</div><div class="ra"'+(RX2.per==='rango'?'':' hidden')+'><input type="date" aria-label="Desde" value="'+E($i('rx2-d')&&$i('rx2-d').value||mas(hoyISO(),-14))+'"><span>a</span><input type="date" aria-label="Hasta" value="'+E($i('rx2-h')&&$i('rx2-h').value||hoyISO())+'"><button class="dz-b" data-a="rango">Ver</button></div><div class="dz-rl">'+recHtml()+'</div></div>'+(anc()?'<div class="col dz-do">'+docHtml()+'</div>':'')+'</div>',suave);
  var z=$i('dz');z.oninput=null;z.onclick=clRec;var q=z.querySelector('input[type=search]');z.onkeydown=function(e){if(e.key==='Enter'&&e.target===z.querySelector('input[type=search]')){busca(e.target.value);}};z.onchange=function(e){if(e.target.type==='search')busca(e.target.value);};setTimeout(ajusta,suave?30:240);pideReglas();};
function busca(v){var q=$i('rx2-q');if(q)q.value=v;if(v!==(RX2.q||''))rx2Buscar_();}
function recHtml(){var L=RX2.lista||[];if(RX2.cargando)return '<div class="dz-c"><p>Consultando los recibos…</p></div>';if(RX2.error)return '<div class="dz-c"><h3>No se pudo consultar</h3><p>'+E(RX2.error)+'</p></div>';
  var n={porEnviar:L.filter(function(r){return r.pide&&!r.enviado;}),sinFirma:L.filter(function(r){return !r.firmado;}),enviados:L.filter(function(r){return r.enviado;}),sinActa:L.filter(function(r){return !r.acta;}),avisos:L.filter(function(r){return r.avisoError;})};
  var h='',de=L.filter(detenido),so=L.filter(function(r){return r.fecha===hoyISO()&&salir(r)==='jor';});if(de.length)h+='<button class="dz-ojo zi" data-a="doc" data-r="'+E(de[0].recibo)+'">'+ic('sobre')+'<span><b>'+(de.length===1?'1 correo detenido':de.length+' correos detenidos')+'</b><small>'+E(de[0].cliente)+': '+E(MO[sal(de[0]).mo]||'Logística lo revisa')+(de.length>1?', y '+pl(de.length-1,'más','más'):'')+'.</small></span>'+ic('der',18)+'</button>';if(so.length)h+='<p class="so zi">'+ic('reloj',18)+(so.length===1?'1 recibo de hoy sale solo':so.length+' recibos de hoy salen solos')+' por correo al terminar la jornada.</p>';
  h+='<div class="zi">'+seg('fil',[['todos','Todos <em>'+L.length+'</em>'],['porEnviar','Por enviar <em>'+n.porEnviar.length+'</em>'],['enviados','Enviados <em>'+n.enviados.length+'</em>'],['sinFirma','Sin firma <em>'+n.sinFirma.length+'</em>'],['sinActa','Sin acta <em>'+n.sinActa.length+'</em>']].concat(n.avisos.length?[['avisos','Con aviso <em>'+n.avisos.length+'</em>']]:[]),RX2.fil,'an ff')+'</div>';
  var F=rx2Filtrar_(L);if(!F.length)return h+'<div class="dz-c zi"><h3>'+(L.length?'Ninguno así':'No hay recibos')+'</h3><p>'+(L.length?'No hay recibos con esa condición en estas fechas.':'Prueba con otra semana o busca por número.')+'</p></div>';
  var g={};F.forEach(function(r){(g[r.fecha]=g[r.fecha]||[]).push(r);});Object.keys(g).sort().reverse().forEach(function(f){var l=g[f];h+='<div class="dz-gr zi">'+dia(f)+'<span>'+pl(l.length,'recibo','recibos')+', '+kg(l.reduce(function(s,r){return s+num(r.totalKg);},0))+' kg</span></div><div class="dz-c lis">'+l.map(function(r){
    return '<div class="cf zi'+(D.rec===r.recibo&&anc()?' on':'')+'" data-r="'+E(r.recibo)+'"><button class="t" data-a="doc" data-r="'+E(r.recibo)+'"><b>'+E(r.cliente)+'</b><small>'+E(r.recibo)+(r.horaInicio?', '+hr(r.horaInicio):'')+(r.firmado&&r.firmante?', firmó '+E(r.firmante):'')+'</small><small class="p">'+estR(r)+'</small></button><em class="k">'+(r.visita?'Visita':kg(r.totalKg)+' <i>kg</i>')+'</em>'+'</div>';}).join('')+'</div>';});return h;}
/* qué pasa con el correo de cada recibo: lo dice el servidor (sale); si todavía no lo dijo, la regla guardada del cliente */
var MO={firma:'falta la firma',correo:'el cliente no tiene correo',correoMal:'el correo del cliente está mal escrito',interno:'el correo anotado es interno de ECOVSA',aviso:'hay un aviso de error en este recibo',cero:'el recibo no tiene kilos',repetido:'ese número está repetido',cliente:'no se encontró la ficha del cliente'};
D.reg=lee('ecovsa_reglas',null);
function regla(id){var g=D.reg&&D.reg.reglas&&D.reg.reglas[id];return g||null;}
function pideReglas(ya){if(!D.on||!PIN||!ya&&D.regT&&Date.now()-D.regT<1800000)return;D.regT=Date.now();google.script.run.withSuccessHandler(function(r){if(!r||!r.ok||!r.reglas)return;D.reg={on:r.on,firma:r.firma,reglas:r.reglas,en:Date.now()};pone('ecovsa_reglas',D.reg);if(D.alReglas)D.alReglas();if(D.v==='recibos')D.pinta(1);}).withFailureHandler(function(){D.regT=Date.now()-1700000;}).api_recReglas(PIN);}
D.pideReglas=pideReglas;D.regla=regla;D.MO=MO;
function porCorreo(r){return /correo|papel/i.test(String(r.enviado||''))||!!r.enviado&&!/whatsapp/i.test(r.enviado);}
function porWa(r){return /whatsapp/i.test(String(r.enviado||''));}
function sal(r){if(porCorreo(r))return{e:'ya'};if(r.sale)return r.sale;var c=CLIENTES.find(function(x){return x.nombre===r.cliente;}),g=c&&regla(c.id);if(!g)return{e:''};if(!D.reg.on)return{e:'off'};if(g.r==='no')return{e:'no'};if(g.mo)return{e:'det',mo:g.mo};if(D.reg.firma&&!r.firmado)return{e:'det',mo:'firma'};return{e:g.r,para:g.para};}
function salir(r){return sal(r).e;}function detenido(r){return sal(r).e==='det';}
function estT(r){var x=sal(r);return x.e==='det'?'Correo detenido: '+(MO[x.mo]||'Logística lo revisa'):x.e==='jor'?'Sale solo al terminar la jornada':x.e==='sem'?'Sale solo el viernes, con los de la semana':x.e==='no'?'Lo envía Logística':x.e==='ant'?'Sin enviar por correo':x.e==='off'?'El envío automático está apagado':'Sin enviar por correo';}
function estR(r){var e=rx2Env_(r),t=[],x=sal(r),cu=e&&e.cuando?' '+E(e.cuando.replace(/ (\d\d?:\d\d)$/,function(_,h){return', '+hr(h);})):'';
  if(/papel/i.test(r.enviado||''))t.push('<span class="ok">Entregado en papel'+cu+'</span>');else if(x.e==='ya')t.push('<span class="ok">'+(/correo/i.test(r.enviado)?'Correo enviado':'Enviado')+cu+'</span>');else t.push('<span'+(x.e==='det'?' class="oj"':'')+'>'+E(estT(r))+'</span>');
  if(porWa(r))t.push('<span class="ok">Enviado por WhatsApp</span>');t.push(r.acta?'<span>Acta '+E(r.acta)+'</span>':'<span>Sin acta</span>');if(r.corregido)t.push('<span>Corregido</span>');if(r.avisoError)t.push('<span class="oj">Avisaste un error</span>');return t.join('');}
/* el documento es el original: la misma página del recibo, aquí mismo. Los botones de abajo hacen lo de su barra. */
function docHtml(){var r=(RX2.lista||[]).find(function(x){return x.recibo===D.rec;});if(!r)return '<div class="dz-c zi"><h3>El recibo se ve aquí</h3><p>Toca uno de la lista.</p></div>';
  return '<div class="ho zi" data-doc="'+E(r.recibo)+'"><p class="ab">Abriendo el recibo…</p></div><div class="dz-bs zi"><button class="dz-b pri" data-a="env" data-r="'+E(r.recibo)+'">'+ic('sobre')+(porCorreo(r)?'Enviar otra vez':'Enviar ahora')+'</button><button class="dz-b" data-a="comparte" data-r="'+E(r.recibo)+'">'+ic('compartir')+'Compartir PDF</button><button class="dz-b" data-a="imprime" data-r="'+E(r.recibo)+'">'+ic('impr')+'Imprimir</button><button class="dz-b" data-a="grande" data-r="'+E(r.recibo)+'">Ver en grande</button><button class="dz-b" data-a="error" data-r="'+E(r.recibo)+'" hidden>Avisar un error</button></div>';}
/* pone el recibo original dentro de una caja; crece hasta su alto y aparece cuando ya está dibujado */
D.original=function(h,folio,fin){if(!h||h.dataset.va===folio&&h.querySelector('iframe'))return;h.dataset.va=folio;if(navigator.onLine===false){h.innerHTML='<p class="ab">El recibo original se ve cuando vuelva la señal.</p>';h.dataset.va='';return;}
  conUrlApp(function(u){if(!h.isConnected||h.dataset.va!==folio)return;var f=document.createElement('iframe'),t=0,ya=0;f.title='Recibo '+folio;f.setAttribute('allow','web-share; clipboard-write');
    var listo=function(){clearTimeout(t);if(!f.isConnected)return;try{var d=f.contentDocument,w=f.contentWindow;if(!d||!d.body)throw 0;if(!d.getElementById('dz-in')){var s=d.createElement('style');s.id='dz-in';s.textContent='.barra-accion{display:none!important}html,body{overflow:hidden!important;margin:0!important;min-height:0!important}';d.head.appendChild(s);}
        var mide=function(){try{var a=Math.max(d.body.scrollHeight,d.body.offsetHeight);if(a>120)f.style.height=a+'px';}catch(e){}};mide();if(!ya&&window.ResizeObserver){ya=1;try{new ResizeObserver(mide).observe(d.body);}catch(e){}}setTimeout(mide,500);if(fin)fin(w);}catch(e){f.style.height='min(78vh,900px)';}
      f.classList.add('ya');var p=h.querySelector('.ab');if(p)p.remove();};
    f._l=listo;f.onload=function(){clearTimeout(t);t=setTimeout(listo,6000);};f.src=new URL('Recibo.html',new URL(u,location.href)).href+'?p=recibo&id='+encodeURIComponent(folio)+'&conductor=1';h.appendChild(f);t=setTimeout(listo,12000);});};
addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||e.data.tipo!=='ecovsa:recibo-listo')return;document.querySelectorAll('[data-va] iframe').forEach(function(f){if(f.contentWindow===e.source&&f._l)f._l();});});
function ajusta(){document.querySelectorAll('.ho[data-doc]').forEach(function(h){var f=h.dataset.doc;D.original(h,f,function(w){var d=w.DATOS_RECIBO,b=h.parentNode.querySelector('[data-a=error]');if(b&&d&&d.puedeAvisar){b.hidden=false;b.textContent=d.aviso?'Aviso enviado':'Avisar un error';}});});}
/* el aviso de error y lo demás del recibo siguen en su página: se abre en grande y, si es para avisar, con la hoja puesta */
function avisaError(f){verReciboEnPantalla(f);var n=0,t=setInterval(function(){try{var w=$i('mvr-frame').contentWindow;if(w&&w.DATOS_RECIBO&&w.DATOS_RECIBO.recibo===f&&w.abrirAviso){clearInterval(t);w.abrirAviso();return;}}catch(e){}if(++n>40)clearInterval(t);},300);}

/* ── el envío de verdad: un solo camino para Recibos y para el recibo recién guardado ── */
var R7=window.RecibosCanales3107,PEN={};
D.pdf=function(f){if(D.pdfU&&D.pdfU.f===f&&Date.now()-D.pdfU.t<120000)return Promise.resolve(D.pdfU);if(navigator.onLine===false)return Promise.reject(Error('Necesita señal.'));
  return R7.rpc('api_recCorreoEstado',[PIN,f]).then(function(e){return R7.rpc('api_obtenerDetalleRecibo',[f,'',PIN]).then(function(d){return R7.pdfCanonico(d.datos,d.empresa).then(function(r){return D.pdfU={f:f,t:Date.now(),e:e,d:d.datos,r:r};});});});};
D.pendiente=function(f){return PEN[f]||null;};
D.correo=function(f,para){var P0=PEN[f],L=P0?null:R7.correos(para);if(L&&!L.length)return Promise.reject(Error('Escribe el correo del cliente.'));
  var ar=P0?Promise.resolve(P0):D.pdf(f).then(function(x){if(!x.e.activo||!x.e.configurado)throw Error('El envío por correo está apagado.');return R7.base64(x.r.blob).then(function(b){return PEN[f]={id:crypto.randomUUID(),para:L.join(', '),asunto:String(R7.asunto(x.d)).trim(),texto:String(R7.mensaje(x.d)).trim(),pdf:b,guardar:false};});});
  return ar.then(function(p){return R7.rpc('api_recCorreoEnviar',[PIN,f,p]).then(function(r){if(!r.aceptado){var e=Error('No llegó la confirmación del correo.');e.incierto=true;throw e;}delete PEN[f];D.pdfU=null;return{r:r,para:p.para};},function(e){if(!e.incierto&&!/conectar|confirm|fetch|network|time|abort/i.test(e.message||''))delete PEN[f];else e.incierto=true;throw e;});});};
/* WhatsApp: en la tablet sale con el PDF ya adjunto; en el teléfono se baja el PDF y se abre el chat */
D.whats=function(f,n){n=CLI47.tel(n);if(!n)return Promise.reject(Error('Revisa el número.'));var na=APP38.tiene('compartirArchivo'),ch=na?null:window.open('about:blank','_blank');if(!na&&!ch)return Promise.reject(Error('Permite abrir WhatsApp en una pestaña nueva.'));if(ch)ch.opener=null;
  return D.pdf(f).then(function(x){if(na)APP38.compartir(x.r,R7.mensaje(x.d));else{baja(x.r);ch.location.href='https://wa.me/'+n+'?text='+encodeURIComponent(R7.mensaje(x.d)+'\n\nAdjuntamos el PDF del recibo.');}return n;}).catch(function(e){if(ch)ch.close();throw e;});};
D.whatsYa=function(f,n){return R7.rpc('api_recWhatsAppConfirmar',[PIN,f,CLI47.tel(n)]);};
function baja(r){var u=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=u;a.download=r.nombre||'Recibo.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);}
function conPdf(b,f,tx,haz){var h=b.innerHTML;b.disabled=true;b.textContent=tx;D.pdf(f).then(function(x){haz(x.r,x);},function(e){D.aviso(e.message||'No se pudo preparar el PDF.');}).then(function(){if(b.isConnected){b.disabled=false;b.innerHTML=h;}});}
function comparte(b,f){conPdf(b,f,'Preparando el PDF',function(r,x){if(APP38.compartir(r,R7.mensaje(x.d)))return;var fi=null;try{fi=new File([r.blob],r.nombre||'Recibo.pdf',{type:'application/pdf'});}catch(e){}if(fi&&navigator.canShare&&navigator.canShare({files:[fi]}))navigator.share({files:[fi],title:'Recibo '+f}).catch(function(e){if(e&&e.name!=='AbortError')baja(r);});else baja(r);});}
function clRec(e){if(segClick(e,'per',function(v){if(v==='rango'){RX2.per='rango';rx2Per_('rango');$i('dz').querySelector('.ra').hidden=false;}else rx2Per_(v);}))return;if(segClick(e,'fil',function(v){fil(v);}))return;
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,r=b.dataset.r;
  if(a==='fil')return fil(b.dataset.v);if(a==='rango'){var d=$i('dz').querySelectorAll('.ra input');$i('rx2-d').value=d[0].value;$i('rx2-h').value=d[1].value;return rx2Cargar_();}
  if(a==='doc'){D.rec=r;if(anc()){$i('dz').querySelectorAll('.cf').forEach(function(x){x.classList.toggle('on',x.dataset.r===r);});parte('.dz-do',docHtml());setTimeout(ajusta,170);}else{D.hoja('<div class="dz-do">'+docHtml()+'</div>','Recibo '+r,clRec);ajusta();}return;}
  if(a==='imprime')return conPdf(b,r,'Preparando el PDF',function(x){APP38.imprimir(x);});if(a==='comparte')return comparte(b,r);if(a==='grande')return verReciboEnPantalla(r);if(a==='error')return avisaError(r);if(a==='env')return envia(r);}
function fil(v){RX2.fil=v;var e=$i('dz').querySelector('.dz-rl'),F=rx2Filtrar_(RX2.lista);if(F.length&&!F.some(function(r){return r.recibo===D.rec;})){D.rec=F[0].recibo;if(anc()){parte('.dz-do',docHtml());setTimeout(ajusta,170);}}parte('.dz-rl',recHtml());}
function envia(f){var r=(RX2.lista||[]).find(function(x){return x.recibo===f;});if(!r)return;var c=CLIENTES.find(function(x){return x.nombre===r.cliente;})||{},x=sal(r),pe=D.pendiente(f),g=regla(c.id),L=(x.para||g&&g.para||[c.correo]).filter(Boolean),off=navigator.onLine===false;
  D.hoja('<div class="dz-en"><h2>Enviar '+E(f)+'</h2><p>'+E(r.cliente)+', '+kg(r.totalKg)+' kg</p><p class="q">'+(pe?'El envío anterior quedó sin confirmar. Reintenta ese mismo: si ya había salido, no se repite.':x.e==='ya'?'Este recibo ya se envió. Se mandaría otra vez.':x.e==='jor'?'Sale solo al terminar la jornada. Si lo envías ahora, después no se repite.':x.e==='sem'?'Sale solo el viernes. Si lo envías ahora, después no se repite.':E(estT(r))+'.')+'</p><label class="co1">Correo<input type="text" inputmode="email" autocapitalize="off" value="'+E(pe?pe.para:L.join(', '))+'"'+(pe?' disabled':'')+' placeholder="correo@cliente.com"></label><p class="er" role="alert" hidden></p><div class="dz-bs"><button class="dz-b pri" data-e="c"'+(off?' disabled':'')+'>'+ic('sobre')+(off?'Enviar necesita señal':pe?'Reintentar el mismo envío':'Enviar por correo')+'</button></div><button class="ln" data-e="w"'+(off?' disabled':'')+'>'+ic('wa',18)+'Compartir por WhatsApp</button><div class="wn" hidden><label class="co1">Número de WhatsApp<input inputmode="tel" value="'+E(telWhatsDe_(c)||'')+'"></label><button class="dz-b" data-e="wa">'+ic('wa')+'Abrir WhatsApp con el PDF</button></div></div>','Enviar recibo',function(e){var b=e.target.closest('[data-e]');if(!b||b.disabled)return;var z=b.closest('.dz-en'),i=z.querySelectorAll('input'),er=z.querySelector('.er'),mal=function(t){er.textContent=t;er.hidden=false;},k=b.dataset.e;er.hidden=true;
    if(k==='w'){z.querySelector('.wn').hidden=false;b.hidden=true;return;}
    if(k==='wa'){b.disabled=true;b.textContent='Preparando el PDF';D.whats(f,i[1].value).then(function(){b.disabled=false;b.dataset.e='wy';b.textContent='Ya envié el PDF';},function(x){b.disabled=false;b.innerHTML=ic('wa')+'Abrir WhatsApp con el PDF';mal(x.message);});return;}
    if(k==='wy'){b.disabled=true;b.textContent='Anotando';D.whatsYa(f,i[1].value).then(function(){D.cierraHoja();D.aviso('Queda anotado que fue por WhatsApp.');rx2Cargar_();},function(x){b.disabled=false;b.textContent='Ya envié el PDF';mal(x.message);});return;}
    if(!D.pendiente(f)){try{if(!R7.correos(i[0].value).length)throw Error('Escribe el correo del cliente.');}catch(x){i[0].focus();return mal(x.message);}}
    var para=i[0].value.trim(),caja=z.closest('.dz-velo');z.style.transition='opacity .17s';z.style.opacity=0;setTimeout(function(){z.style.opacity=1;D.vuelo(z,{folio:f,cliente:r.cliente,kg:kg(r.totalKg),para:para},function(){return D.correo(f,para);},{
      hecho:function(){rx2Cargar_();D.llego(f);},fin:function(){if(caja.isConnected)D.cierraHoja();},otra:function(){D.evia(f);}});},170);});}
D.evia=function(f){envia(f);};

/* ══ 5 · CAMIÓN ══ */
VER.jornada=function(suave){var J=JORNADA;if(!J)return;var ok=FLOTA&&FLOTA_VEH===J.vehiculo,F=ok?FLOTA:{},v=(F.vehiculos||[]).filter(function(x){return x.placa===J.vehiculo;})[0]||{},C=(F.cargas||[]).slice(0,8).reverse(),mx=Math.max.apply(null,C.map(function(c){return c.litros;}).concat([1]));if(D.cg>=C.length||!D.cgT)D.cg=C.length-1;D.C=C;
  var P=(F.plan||[]).map(function(t){var k=t.faltanKm!==null&&(t.faltanDias===null||t.faltanKm/50<=t.faltanDias),m=k?t.faltanKm<0:t.faltanDias<0;return{t:t.tarea,m:m,s:k?(m?'Pasado por '+nMiles_(-t.faltanKm)+' km':'Faltan '+nMiles_(t.faltanKm)+' km'):(m?'Venció hace '+pl(-t.faltanDias,'día','días'):'Vence el '+fe(t.vence).getDate()+' de '+MES[fe(t.vence).getMonth()])};}),ma=P.filter(function(x){return x.m;}),fa=F.fallas||[],mi=minDe_(J.horaInicio);
  var est=J.revisionId&&!ok?['','Revisión hecha. '+(navigator.onLine===false?'Lo demás del camión se ve cuando vuelva la señal.':'Consultando el camión…')]:!J.revisionId?['oj','Esta jornada se abrió sin la revisión del camión.']:fa.length?['oj','Revisión hecha. '+pl(fa.length,'falla abierta','fallas abiertas')+': '+E(fa.map(function(f){return f.punto;}).slice(0,2).join(', '))+'.']:['ok','Revisión hecha y sin fallas abiertas.'];
  var A=[['comb','gas','Cargar combustible','Litros, monto y odómetro'],['falla','llave','Reportar una falla','Algo que salió en ruta'],['rev','recibo','Ver mi revisión','La que hiciste al salir'],['cerrar','bandera','Cerrar la jornada','Odómetro final y revisión']];
  pon('<div class="dz-2 ca"><div class="col"><div class="dz-c zi he"><h2>'+E(J.vehiculo)+'</h2><p>'+E(v.marca||'')+'</p><p class="fr">Saliste '+(J.fecha&&J.fecha!==hoyISO()?'el '+E(dia(J.fecha).replace(/^(Ayer), /,'').toLowerCase())+' ':'')+'a las <b>'+hr(J.horaInicio)+'</b> con <b>'+nMiles_(J.kmInicio)+' km</b> en el odómetro.</p><div class="es '+est[0]+'">'+ic(est[0]==='oj'?'alerta':'ok',18)+'<span>'+est[1]+'</span></div></div><div class="dz-c lis">'+A.map(function(a){return '<button class="ac zi" data-j="'+a[0]+'">'+ic(a[1],22)+'<span><b>'+a[2]+'</b><small>'+a[3]+'</small></span>'+ic('der',18)+'</button>';}).join('')+'</div></div><div class="col">'+
   (P.length?'<div class="dz-c zi"><div class="ca"><h3>Mantenimiento</h3>'+(ma.length?'<span class="st ma">'+pl(ma.length,'pasado','pasados')+'</span>':'<span class="st ok">Al día</span>')+'</div><div class="pn">'+P.map(function(x){return '<div'+(x.m?' class="ma"':'')+'><b>'+E(x.t)+'</b><span>'+x.s+'</span></div>';}).join('')+'</div><p>Logística lo programa. Si notas algo antes, repórtalo como falla.</p></div>':'')+
   (C.length?'<div class="dz-c zi"><div class="ca"><h3>Combustible</h3><span class="st">'+(F.rendimiento?F.rendimiento+' km por litro':'')+'</span></div><div class="dz-ba gr">'+C.map(function(c,i){return '<button data-g="'+i+'" aria-pressed="'+(i===D.cg)+'" aria-label="'+E(c.fecha)+', '+c.litros+' litros"><i style="--h:'+Math.round(c.litros/mx*100)+'%;--i:'+i+'"></i><small>'+fe(c.fecha).getDate()+' '+MES[fe(c.fecha).getMonth()].slice(0,3)+'</small></button>';}).join('')+'</div><div class="vd">'+carga(C[D.cg])+'</div><p>En los últimos 7 días: '+num(F.litrosSemana).toFixed(1)+' litros, '+B_(F.gastoSemana)+'.</p></div>':'')+'</div></div>',suave);
  $i('dz').onclick=function(e){var g=e.target.closest('[data-g]'),b=e.target.closest('[data-j]');if(g){D.cg=+g.dataset.g;D.cgT=1;$i('dz').querySelectorAll('[data-g]').forEach(function(x){x.setAttribute('aria-pressed',x===g);});$i('dz').querySelector('.vd').innerHTML=carga(C[D.cg]);}
    if(b){var k=b.dataset.j;if(k==='comb')abrirHojaCombustible_();if(k==='falla')abrirHojaFalla_(null,null,'ruta');if(k==='rev')verMiRevision_();if(k==='cerrar')irACierre_();}};};
function carga(c){return c?'<b>'+May(DIAS[fe(c.fecha).getDay()])+' '+fe(c.fecha).getDate()+' de '+MES[fe(c.fecha).getMonth()]+(c.hora?', '+hr(c.hora):'')+'</b><em>'+num(c.litros).toFixed(1)+' L</em><small>'+B_(c.monto)+(c.estacion?' en '+E(c.estacion):'')+(c.km?', odómetro '+nMiles_(c.km)+' km':'')+'</small>':'';}

/* ══ 6 · MÁS ══ */
VER.mas=function(suave){var ab=0;try{ab=Number(inc38Abiertas_())||0;}catch(e){}var fi=function(a,i,t,s,c){return '<button class="ac zi '+(c||'')+'" data-m="'+a+'">'+ic(i,22)+'<span><b>'+t+'</b><small>'+s+'</small></span>'+ic('der',18)+'</button>';};
  D.ops=[];try{D.ops=APP38.opcionesMenu();}catch(e){}var x=document.createElement('div');x.innerHTML=D.ops.join('');var ops=[].slice.call(x.children).map(function(b,i){var s=b.querySelector('small'),t=(b.querySelector('span:not(.ic)')||b).cloneNode(true),q=t.querySelector('small');if(q)q.remove();return{b:b,t:t.textContent.trim(),s:s?s.textContent.trim():'',svg:(b.querySelector('.ic')||{}).innerHTML||'',o:b.getAttribute('onclick')};});D.opsL=ops;var se=$i('semaforo');
  pon('<div class="dz-2 mm"><div class="col"><div class="dz-gr zi">De tu trabajo</div><div class="dz-c lis">'+fi('planta','planta','Entrega en planta',porEntregar())+(window.INS?fi('insumos','caja','Mis insumos',INS.pendientes()?pl(INS.pendientes(),'firmada sin enviar','firmadas sin enviar'):'Recoger equipo y aseo, y firmar lo recibido'):'')+fi('avance','avance','Mi avance','Lo que has recogido, por día')+fi('incid','alerta','Reportar una incidencia',ab?pl(ab,'abierta','abiertas'):'Derrame, golpe, falla o seguridad','rj')+'</div></div>'+(D.mv?'<div class="col mv-g"><div class="dz-gr zi">Atajos</div><div class="dz-c lis">'+fi('at-camara','cam','Cámara','Abre la cámara de este teléfono')+fi('at-galeria','gal','Galería','Las fotos de este teléfono')+fi('at-whatsapp','wa','WhatsApp',waT())+fi('at-ajustes','ajustes','Ajustes','Pide el PIN de administrador')+'</div></div>':'')+'<div class="col"><div class="dz-gr zi">'+ecoEq('De la tablet')+'</div><div class="dz-c lis">'+fi('sync','sync','Conexión',E(se?se.textContent.trim():'')+'. Toca para enviar lo pendiente')+ops.map(function(o,i){return '<button class="ac zi" data-m="op'+i+'">'+o.svg+'<span><b>'+E(o.t)+'</b><small>'+E(o.s)+'</small></span>'+ic('der',18)+'</button>';}).join('')+fi('salir','salir','Salir','Cierra la sesión de '+E(USUARIO&&USUARIO.nombre||''),'rj')+'</div></div></div>',suave);
  $i('dz').onclick=function(e){var b=e.target.closest('[data-m]');if(!b)return;var m=b.dataset.m;if(m==='planta')mostrarTab('disposicion');if(m==='avance')mostrarTab('monitor');if(m==='insumos')D.abre('insumos');if(m==='incid')inc38Ir_('tipos');if(/^at-/.test(m)&&appT('atajo'))EcovsaApp.atajo(m.slice(3));if(m==='sync'){tocarSemaforo();setTimeout(function(){if(D.v==='mas')D.pinta(1);},900);}if(m==='salir')cerrarSesion();if(/^op/.test(m)){var o=D.opsL[+m.slice(2)];if(o)o.b.click();}};};

/* ══ 7 · MI AVANCE ══ */
var mp0=B38.monPintar;B38.monPintar=function(caja,r){if(!D.on)return mp0.apply(this,arguments);if(!r||!r.ok){caja.innerHTML='<div class="dz-c"><p>No se pudo consultar. Revisa la señal y toca otra vez.</p></div>';return;}
  var H=hoyISO(),L=(r.dias||[]).filter(function(d){return d.fecha<=H;}),F=(r.dias||[]).filter(function(d){return d.fecha>H;}),K=0,N=0;L.forEach(function(d){K+=num(d.totalKg)||(d.paradas||[]).reduce(function(s,p){return s+num(p.totalKg);},0);N+=(d.paradas||[]).filter(function(p){return p.hecha;}).length;});
  if(!L.length){caja.innerHTML='<div class="dz-c"><h3>Todavía no hay nada en estas fechas</h3><p>Prueba con «Este mes».</p></div>';return;}
  var kd=function(d){return num(d.totalKg)||(d.paradas||[]).reduce(function(s,p){return s+num(p.totalKg);},0);},mx=Math.max.apply(null,L.map(kd).concat([1])),s=D.av<0||D.av>=L.length?L.length-1:D.av;
  caja.innerHTML='<div class="dz-2 av"><div class="col"><div class="dz-c zi"><h2><span data-n="'+K.toFixed(1)+'" data-d="1">'+kg(K)+'</span> kg recogidos</h2><p>'+pl(N,'parada hecha','paradas hechas')+' en '+pl(L.length,'día','días')+'.'+(F.length?' Quedan '+pl(F.length,'ruta programada','rutas programadas')+', que no cuentan aquí.':'')+'</p><div class="dz-ba gr al">'+L.map(function(d,i){return '<button data-d="'+i+'" aria-pressed="'+(i===s)+'" aria-label="'+E(dia(d.fecha))+', '+kg(kd(d))+' kg"><i style="--h:'+Math.max(4,Math.round(kd(d)/mx*100))+'%;--i:'+i+'"></i><small>'+DIAS[fe(d.fecha).getDay()].charAt(0).toUpperCase()+' '+fe(d.fecha).getDate()+'</small></button>';}).join('')+'</div></div></div><div class="col dd">'+det(L[s])+'</div></div>';entra(caja);cuenta(caja);var al=caja.querySelector('.al');if(al)al.scrollLeft=9999;
  function det(d){var he=(d.paradas||[]).filter(function(p){return p.hecha;}).length;return '<div class="dz-c zi"><div class="ca"><h3>'+dia(d.fecha)+'</h3><span class="st '+(he===d.paradas.length?'ok':'az')+'">'+he+' de '+d.paradas.length+'</span></div><p>'+kg(kd(d))+' kg'+(d.vehiculo?' en '+E(d.vehiculo):'')+(d.estadoRuta?'. Se terminó antes: '+E(d.motivoCierre||''):'')+'</p><div class="dz-li">'+d.paradas.map(function(p,i){return '<button class="f '+(p.hecha?'h':'')+'" data-a="ficha" data-c="'+p.clienteId+'"><span class="n">'+(p.hecha?ic('ok',16):i+1)+'</span><span class="t"><b>'+E(p.nombre)+'</b><small>'+(p.hecha?'De '+hr(p.horaInicio)+' a '+hr(p.horaFinal):p.horaInicio?'En el sitio desde las '+hr(p.horaInicio):'Falta')+(p.fueraDeRuta?', fuera de ruta':'')+'</small></span><em>'+(p.hecha?kg(p.totalKg)+' kg':'')+'</em></button>';}).join('')+'</div></div>';}
  caja.onclick=function(e){var b=e.target.closest('[data-d]');if(b){D.av=+b.dataset.d;caja.querySelectorAll('.dz-ba [data-d]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});var x=caja.querySelector('.dd');x.style.opacity=0;setTimeout(function(){x.innerHTML=det(L[D.av]);entra(x);x.style.opacity=1;},150);return;}clRuta(e);};};

/* ══ 8 · LA PARADA: los mismos tres pasos, uno a la vez ══ */
var cp0=C38.parada;C38.parada=function(){cp0.apply(this,arguments);if(D.on)paso1();};
function paso1(nuevo){var i=ABIERTA,card=$i('parada-'+i),p=RUTA.paradas[i];if(!card||!p)return;var S=[].slice.call(card.querySelectorAll(':scope>.c38-paso'));if(S.length!==3)return;
  if(D.pi!==i){D.pi=i;D.paso=p.firma?2:kgP(p)>0?2:p.horaInicio?1:0;}var vc=p.vc&&p.vc.modo!=='si'?p.vc.modo:'';if(vc&&D.paso===2)D.paso=1;
  card.classList.add('dz-pa');var c=cli(p.clienteId)||{},b=card.querySelector('.dz-st');if(!b){b=document.createElement('div');b.className='dz-st';card.insertBefore(b,S[0]);
    var hero=card.querySelector('.c38-hero');if(hero&&!hero.querySelector('.fo')){hero.insertAdjacentHTML('afterbegin',fBtn(c));hero.querySelector('.fo').onclick=function(){D.foto(c.id);};pideFoto(c.id);}
    var pie=card.querySelector('.pc-pie');if(pie){pie.insertAdjacentHTML('beforeend','<button type="button" class="dz-b pri dz-sg" onclick="DIA.aPaso(DIA.paso+1)">Siguiente</button>');var en=pie.querySelector('.pc-enviar');if(en)en.textContent='Guardar el recibo';}}
  var ku=kgP(p),t=[p.horaInicio?'Desde las '+hr(p.horaInicio):'Marca tu llegada',ku>0?kg(ku)+' kg':'Pesos y bultos',p.firma?'Firmado':'Quién entrega y firma'],ok=[!!p.horaInicio,ku>0||p.estadoParada==='norecolectada',!!p.firma],nom=['Llegada','Lo que se retira','Recibo y firma'];
  if(vc){nom=vc==='nada'?['Llegada','Sin desecho']:['Llegada','No se pudo'];t[1]=vc==='nada'?'Constancia de visita':'Qué pasó y qué sigue';ok=[ok[0],false];}
  b.innerHTML='<i></i>'+nom.map(function(n,k){return '<button data-p="'+k+'" aria-current="'+(k===D.paso)+'" class="'+(ok[k]?'ok':'')+'"><span class="n">'+(ok[k]?ic('ok',16):k+1)+'</span><span><b>'+n+'</b><small>'+t[k]+'</small></span></button>';}).join('');
  b.onclick=function(e){var x=e.target.closest('button');if(x)D.aPaso(+x.dataset.p);};S.forEach(function(s,k){s.classList.toggle('dz-no',vc&&D.paso?k===0:k!==D.paso);if(k===D.paso&&nuevo){s.style.animation='none';void s.offsetWidth;s.style.animation='';}});
  card.classList.toggle('dz-ult',D.paso===2);requestAnimationFrame(function(){var x=b.querySelector('[aria-current=true]'),l=b.querySelector('i');if(x){l.style.width=x.offsetWidth+'px';l.style.transform='translateX('+x.offsetLeft+'px)';}});}
/* la visita sin desecho o que no se pudo (3.168) tiene sus propios pasos: se ven juntos */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#lista-paradas [data-vc=modo]');if(b&&D.on)setTimeout(function(){D.paso=1;paso1();},0);});
D.aPaso=function(n){D.paso=Math.max(0,Math.min(2,n));paso1(1);var m=document.querySelector('main');if(m)m.scrollTop=0;scrollTo(0,0);};

/* ══ 9 · ENTREGA EN PLANTA: los días por semana, el más viejo primero ══ */
var e1=enPaso1_;enPaso1_=function(){var h=e1.apply(this,arguments);if(!D.on)return h;var d=document.createElement('div');d.innerHTML=h;var card=d.querySelector('.en-card'),fs=card?[].slice.call(card.querySelectorAll(':scope>.en-row')):[],G0=EN.data.grupos.filter(function(g){return !g.viejo;}),ul='';
  fs.forEach(function(f,i){var g=G0[i];if(!g)return;var lu=mas(g.fecha,-((fe(g.fecha).getDay()+6)%7));if(lu!==ul){ul=lu;var de=G0.filter(function(x){return mas(x.fecha,-((fe(x.fecha).getDay()+6)%7))===lu;}),k=de.reduce(function(s,x){return s+x.kg;},0),t=de.every(function(x){return EN.sel[x.clave];}),x=document.createElement('div');x.className='dz-sw';x.innerHTML='<b>'+(lu===mas(hoyISO(),-((fe(hoyISO()).getDay()+6)%7))?'Esta semana':'Semana del '+fe(lu).getDate()+' de '+MES[fe(lu).getMonth()])+'</b><span>'+kg(k)+' kg</span><button onclick="DIA.semana(\''+lu+'\')">'+(t?'Quitar todos':'Marcar todos')+'</button>';card.insertBefore(x,f);}});
  return d.innerHTML;};
D.semana=function(lu){var de=EN.data.grupos.filter(function(x){return !x.viejo&&mas(x.fecha,-((fe(x.fecha).getDay()+6)%7))===lu;}),t=de.every(function(x){return EN.sel[x.clave];});de.forEach(function(x){EN.sel[x.clave]=!t;});enPintar_();};

/* ══ 10 · NAVEGACIÓN: qué viene, y por qué importa la hora ══ */
D.navAco=function(){if(!D.on||!NV37.abierta())return;var u=$i('nvx-ui'),ban=$i('nvx-ban'),pan=$i('nvx-pan'),v=document.querySelector('.nv38-voz');if(!u||!ban||!pan)return;var y0=(ban.offsetParent||u).getBoundingClientRect().top,bb=ban.getBoundingClientRect(),pt=pan.getBoundingClientRect().top;
  if(v){var vp=(v.offsetParent||document.body).getBoundingClientRect();v.style.setProperty('top',(bb.bottom-vp.top+8)+'px','important');v.style.setProperty('left',(bb.left-vp.left)+'px','important');v.style.setProperty('right','auto','important');v.style.setProperty('width',bb.width+'px','important');v.style.setProperty('max-width','none','important');}
  if(innerWidth<600)document.querySelectorAll('#nvx-sb .nvx-bt').forEach(function(b,i){b.style.top=(pt-y0-58)+'px';b.style.right=(12+i*56)+'px';});var ve=$i('nvx-vel');if(ve&&innerWidth<600){ve.style.setProperty('top',(pt-y0-72)+'px','important');ve.style.setProperty('bottom','auto','important');}
  var sp=pan.querySelector('.e span');if(sp)sp.innerHTML=sp.innerHTML.replace(/llegas (\d\d):(\d\d)(?! [ap]\.)/,function(_,h,m){h=+h;return'llegas '+(h%12||12)+':'+m+(h<12?' a. m.':' p. m.');});if(innerWidth<600)NAVX.pivote();
  if(CB.contains('u8a')&&!CB.contains('u8t')){document.body.style.setProperty('--navq',Math.max(120,innerHeight-bb.bottom-16)+'px');if(v){var vk={left:'350px',right:'70px',width:'auto',top:'8px'};for(var kv in vk)v.style.setProperty(kv,vk[kv],'important');}}};
/* en el móvil la flecha queda siempre por encima del panel, aunque el panel tenga más renglones */
var pv0=NAVX.pivote;NAVX.pivote=function(){pv0.apply(this,arguments);var v=$i('nvx-vista'),q=$i('nvx-pan');if(!D.on||!v||!q||innerWidth>=600||v.clientWidth>v.clientHeight)return;var r=v.getBoundingClientRect(),t=q.getBoundingClientRect().top;if(!r.height||!t)return;var y=(t-r.top-84)/r.height*100,a=parseFloat(v.style.getPropertyValue('--py'))||62;if(y<a)v.style.setProperty('--py',Math.max(40,y).toFixed(1)+'%');};
var np0=NAVX.pintar;NAVX.pintar=function(){np0.apply(this,arguments);if(!D.on)return;var u=$i('nvx-ui');if(!u)return;var c=NV37.cid>0?cli(NV37.cid):null,b=$i('dz-nb'),pan=$i('nvx-pan');
  if(!b&&pan){b=document.createElement('div');b.id='dz-nb';pan.insertBefore(b,$i('nvx-a'));}if(b){var h='',ce=c&&cierra(c);if(c){if(c.horarioTipo)h+='<li'+(ce?' class="oj"':'')+'>'+ic('reloj',17)+'<span>'+horario(c)+'</span></li>';if(c.notaConductor)h+='<li>'+ic('nota',17)+'<span>'+E(c.notaConductor)+'</span></li>';}if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h?'<ul>'+h+'</ul>':'';}}
  D.navAco();clearTimeout(D.tna);D.tna=setTimeout(D.navAco,350);
  var bc=$i('nvx-ban'),pr=$i('dz-npr');if(bc&&!pr){pr=document.createElement('div');pr.id='dz-npr';pr.innerHTML='<i></i>';bc.appendChild(pr);}if(pr){var P=NV37.pos,s=P&&(NV37.pasos||[])[P.k];pr.style.display=s&&!NV37.llegando?'':'none';if(s&&s.m)pr.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,1-P.finPaso/s.m))+')';}};

/* 3.212 · piezas que usa camion.js */
D.x={VER:VER,pon:pon,ic:ic,E:E,seg:seg,segs:segs,segClick:segClick,entra:entra,pl:pl,hr:hr,dia:dia,fe:fe,MES:MES,DIAS:DIAS,May:May};
/* un aviso corto, siempre en el mismo lugar */
D.aviso=function(t){var e=$i('dz-av');if(!e){e=document.createElement('div');e.id='dz-av';e.setAttribute('role','status');document.body.appendChild(e);}e.textContent=t;e.classList.add('v');clearTimeout(e._);e._=setTimeout(function(){e.classList.remove('v');},3200);};
/* ── enganches ── */
var mt0=mostrarTab;mostrarTab=function(t){if(D.on&&c38Es_()){document.body.classList.remove('h47-esp');document.querySelectorAll('.h47-hoja,.h47-cierra').forEach(function(e){e.classList.remove('h47-hoja','h47-cierra');});}var r=mt0.apply(this,arguments);try{engancha();}catch(e){console.error(e);}return r;};
/* entra y sale con la sesión del conductor: los estilos solo valen mientras está él */
function estilo(si){['css-3199','css-3212','css-3214','css-3252'].forEach(function(k){var l=$i(k);if(l){var m=si?'all':'not all';if(l.media!==m)l.media=m;}});if(si&&window.CM&&CM.lista)CM.lista();}
function pone0(){var si=D.on;if(document.body.classList.contains('dia')!==si){document.body.classList.toggle('dia',si);estilo(si);if(si)monta();else{D.cierraHoja(1);if(D.cierraCx)D.cierraCx();D.cierra();D.cal={};D.calM={};D.sel='';D.k=-1;if(D.capa)D.capa.clearLayers();document.querySelectorAll('#dz,#dz-tabs,#dz-av,#dz-nb,#dz-npr').forEach(function(e){e.remove();});}}movil(si);return si;}
/* 3.206 · en el teléfono, con la app 1.8 o mayor: una sola fila abajo (la de esta página). Emergencia y Despacho van arriba en todas las pantallas
   y los demás botones de la app pasan a «Más». La app esconde su fila mientras la página dice que tiene la suya; con una app anterior, o en la
   tablet, todo sigue como estaba. */
function appT(f){try{return !!(window.EcovsaApp&&typeof EcovsaApp[f]==='function');}catch(e){return false;}}
D.wa=0;D.waOk=false;D.desp=0;
function waT(){return D.waOk?(D.wa?pl(D.wa,'mensaje nuevo','mensajes nuevos'):'Sin mensajes nuevos'):'Abre WhatsApp';}
function quien(){if(!appT('quien'))return;var v='';try{v=JORNADA&&!JORNADA.cerrada&&JORNADA.vehiculo||'';}catch(e){}var t=D.on?[USUARIO&&USUARIO.nombre||'',v].filter(Boolean).join(', '):'';if(t!==D.qn){D.qn=t;EcovsaApp.quien(t);}}
function movil(si){if(!appT('menuUnico')||!appT('esTelefono'))return;try{quien();}catch(e){}
  var a=!!si&&(EcovsaApp.esTelefono()||appT('menuTablet'))&&!!$i('dz-tabs');   /* 3.209 · con la app 1.8.1 la tablet también deja un solo menú */
  if(D.mvD!==a){D.mvD=a;D.mv=a;document.body.classList.toggle('mv',a);EcovsaApp.menuUnico(a);if(a&&appT('cuentas'))try{ecoAtajos(EcovsaApp.cuentas());}catch(e){}if(a&&D.v==='mas')D.pinta(1);if(D.modo)D.modo();}
  var m=$i('mv');if(!a){if(m)m.remove();return;}
  if(!m){m=document.createElement('div');m.id='mv';m.innerHTML='<button class="de"><span>'+ic('inicio',19)+'</span><small>Despacho</small></button><button class="em" aria-label="Emergencia"><span>'+ic('fono',19)+'</span><small>Emergencia</small></button>';
    m.querySelector('.de').onclick=function(){if(window.ecoDespacho)ecoDespacho();else EcovsaApp.llamarDespacho();};m.querySelector('.em').onclick=function(){EcovsaApp.emergencia();};document.body.appendChild(m);}
  marcas();}
function globo(b,n,c){if(!b)return;var x=b.querySelector('.mv-n');if(!n){if(x)x.remove();return;}if(!x){x=document.createElement('em');x.className='mv-n'+(c||'');b.appendChild(x);}var t=n>99?'99+':String(n);if(x.textContent!==t)x.textContent=t;}
function marcas(){if(!D.mv)return;var d=document.querySelector('#mv .de'),m=document.querySelector('#dz-tabs [data-t=mas]');
  if(d){globo(d,D.desp);d.setAttribute('aria-label','Despacho'+(D.desp?', '+pl(D.desp,'mensaje nuevo','mensajes nuevos'):''));}
  if(m){globo(m,D.wa,' ta');m.setAttribute('aria-label','Más'+(D.wa?', '+pl(D.wa,'mensaje nuevo','mensajes nuevos')+' de WhatsApp':''));}
  var s=document.querySelector('#dz [data-m="at-whatsapp"] small');if(s&&s.textContent!==waT()){s.textContent=waT();$i('dz')._h='';}}
window.ecoAtajos=function(j){try{var o=typeof j==='string'?JSON.parse(j):j;D.wa=Math.max(0,Number(o.wa)||0);D.waOk=!!o.waOk;marcas();}catch(e){}};
D.despacho=function(n){D.desp=Math.max(0,Number(n)||0);marcas();};
/* 3.209 · la app 1.8.0 olvida la respuesta cuando la página termina de cargar y a los 12 segundos volvía a poner su fila: se le repite */
function repite(){if(D.mv&&appT('menuUnico'))EcovsaApp.menuUnico(true);}
var rep=function(){[300,2500,6000,14000].forEach(function(t){setTimeout(repite,t);});};if(document.readyState==='complete')rep();else addEventListener('load',rep);
document.addEventListener('visibilitychange',function(){if(!document.hidden)repite();});
/* al salir se va a la entrada, que no trae menú: la app recupera su fila en el momento */
var cs0=cerrarSesion;cerrarSesion=function(){try{if(D.mv)EcovsaApp.menuUnico(false);}catch(e){}return cs0.apply(this,arguments);};
/* «Mi tablet» de la app 1.8: una sola ventana, la de la app */
if(appT('abrirMiTablet')&&window.APP38)APP38.hojaTablet=function(){EcovsaApp.abrirMiTablet('');};
function engancha(){if(!pone0()){if(D.v)D.cierra();return;}pideReglas();var t=INI_TAB||'hub';if(t==='mapa')t='hub';
  if(t==='paradas'){D.cierra();if(ABIERTA<0&&!D.yaP){document.body.classList.add('dz-esp');setTimeout(function(){document.body.classList.remove('dz-esp');if(INI_TAB==='paradas'&&ABIERTA<0){D.lista=true;mt0('hub');D.abre('hub');}},90);}return;}
  if(t==='jornada'&&!(JORNADA&&!JORNADA.cerrada&&(!JV||JV.vista==='tablero'||!JV.vista))){D.cierra();return;}
  if(VER[t]){if(t==='recibos'&&RX2.cargando){D.v='recibos';}D.abre(t);}else D.cierra();}
var _=0;function luego(f,t){return function(o){return function(){var r=o.apply(this,arguments);try{if(D.on&&D.v===t)f();}catch(e){console.error(e);}return r;};};}
rx2Pintar_=luego(function(){clearTimeout(D.r1);D.r1=setTimeout(function(){if(D.v==='recibos')D.pinta(!!$i('dz').querySelector('.re'));desliza();},20);},'recibos')(rx2Pintar_);
renderJornada=(function(o){return function(){var r=o.apply(this,arguments);if(D.on&&INI_TAB==='jornada')engancha();return r;};})(renderJornada);
['pintarTableroJornada_','pintarJornadaAbierta_','pintarCierre_','pintarAntesDeSalir_'].forEach(function(n){var o=window[n];if(!o)return;window[n]=function(){var r=o.apply(this,arguments);if(D.on&&INI_TAB==='jornada')engancha();return r;};});
dibujarCuerpoCalendario=luego(function(){clearTimeout(D.r2);D.r2=setTimeout(function(){if(D.v==='agenda')D.pinta(!!$i('dz').querySelector('.dz-cal'));},20);},'agenda')(dibujarCuerpoCalendario);
dibujarCuerpoCalendario=(function(o){return function(){try{if(D.on&&Object.keys(CAL_DATOS_RUTAS||{}).length)junta(CAL_FECHA.getFullYear()+'-'+('0'+(CAL_FECHA.getMonth()+1)).slice(-2),CAL_DATOS_RUTAS);}catch(e){console.error(e);}return o.apply(this,arguments);};})(dibujarCuerpoCalendario);
var pt0=pintarTablero;pintarTablero=function(){var r=pt0.apply(this,arguments);if(D.on&&D.v==='hub'){clearTimeout(D.r3);D.r3=setTimeout(function(){if(D.v==='hub')D.pinta(1);},30);}return r;};
var hl0=H47.leyenda;H47.leyenda=function(){var r=hl0.apply(this,arguments);if(D.on&&D.v==='hub'){clearTimeout(D.r3);D.r3=setTimeout(function(){if(D.v==='hub')D.pinta(1);},30);}return r;};
var ab0=abrirParada;abrirParada=function(){var r=ab0.apply(this,arguments);if(D.on){if(ABIERTA>=0)D.cierra();else engancha();}return r;};
var at0=C38.atras;C38.atras=function(){if(D.on&&document.querySelector('.dz-velo')){D.cierraHoja();return true;}var r=at0.apply(this,arguments);if(D.on)engancha();return r;};
var cl0=CLI47.abrir;CLI47.abrir=function(n){if(!D.on)return cl0.apply(this,arguments);var c=CLIENTES.find(function(x){return x.nombre===n;});if(!c)return false;D.ficha(c.id);return true;};
C38.menu=(function(o){return function(){if(!D.on)return o.apply(this,arguments);D.ir('mas');};})(C38.menu);
var ti0=C38.titulo;C38.titulo=function(){var r=ti0.apply(this,arguments);if(D.on&&D.v)document.body.classList.remove('c38-sub','c38-parada');return r;};
addEventListener('keydown',function(e){if(e.key==='Escape')D.cierraHoja();});

/* el botón de volver: primero lo que está encima, después la ruta */
var ea0=window.ecoAtras;window.ecoAtras=function(){try{if(D.on){
    if(document.querySelector('.dz-velo')){D.cierraHoja();return true;}
    var q=function(x){return document.querySelector(x);},vr=$i('modal-ver-recibo'),en=q('#h47-lb,#cli47-qr,#fot47-pv,#cli47,.c38-menu,#mt38')||vr&&getComputedStyle(vr).display!=='none'||NV37.abierta();
    if(!en&&D.atrasCx&&D.atrasCx())return true;
    if(!en&&D.v&&!q('.mc-velo,.hoja-velo.ver')&&(D.v!=='hub'||D.lista)){D.ir('hub');return true;}
  }}catch(e){console.error(e);}return ea0?ea0.apply(this,arguments):false;};
if(D.on)monta(); /* 3.203 · solo con el conductor dentro: en la oficina la barra salía sin diseño */
/* al entrar o salir de la sesión cambia la clase del cuerpo de la página: ahí se ponen o se quitan */
var ul=null;function mira(){var a=D.on?'1':'';if(a===ul)return;ul=a;if(a){if(INI_TAB)engancha();else pone0();}else pone0();}
new MutationObserver(function(){try{mira();}catch(e){console.error(e);}}).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('online',function(){if(D.on){pideReglas(1);if(D.v)D.pinta(1);}});
setInterval(function(){if(document.hidden||!D.on)return;movil(true);pideReglas();if(D.v==='hub'&&!$i('dz').matches(':active'))D.pinta(1);},60000);
mira();
})();
/* ═══ 3.198 · los pesos, la firma y el envío del recibo ═══ */
(function(){
'use strict';
var D=window.DIA;if(!D)return;var R7=window.RecibosCanales3107,$i=function(x){return document.getElementById(x);},E=function(s){return esc(String(s==null?'':s));},ic=function(n,t){return ic38_(n,t||20);},r2=function(n){return Math.round(num(n)*100)/100;},k1=function(n){n=r2(n);return n===Math.round(n*10)/10?n.toFixed(1):n.toFixed(2);},hr=function(h){return hora12_(h)||h;};
IC38.mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';IC38.borra='<path d="M9 6h11v12H9l-6-6z"/><path d="m12.500 9.500 5 5M17.500 9.500l-5 5"/>';IC38.mas1='<path d="M12 5v14M5 12h14"/>';IC38.tabl='<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>';IC38.sube='<path d="M12 20V8m-5 5 5-5 5 5M5 4h14"/>';IC38.sobre='<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m3.500 7.500 8.500 6 8.500-6"/>';IC38.vuelve='<path d="M9 7H5V3"/><path d="M5 7a8 8 0 1 1-1 6"/>';
var quieto=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches;};
var pasos=function(P){return P.map(function(x,k){return '<li class="'+(x[0]?'q-'+x[0]:'')+'"><span class="q-c">'+ic(x[1],18)+'</span><span><b>'+x[2]+'</b><small>'+x[3]+'</small></span></li>';}).join('');};
function capa(id,h){var v=$i(id);if(!v){v=document.createElement('div');v.id=id;v.className='cx';document.body.appendChild(v);}v.classList.remove('sale');v.innerHTML=h;v.querySelectorAll('.zi').forEach(function(e,k){e.style.setProperty('--i',k);});segs(v);return v;}
function segs(v){v.querySelectorAll('.dz-seg').forEach(function(s){var b=s.querySelector('[aria-selected=true]'),i=s.querySelector(':scope>i');if(!b)return;i.style.width=b.offsetWidth+'px';i.style.transform='translateX('+b.offsetLeft+'px)';if(s.scrollWidth>s.clientWidth)s.scrollTo({left:b.offsetLeft-s.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});});}
function quita(id,ya){var v=$i(id);if(!v)return;if(ya){v.remove();return;}v.classList.add('sale');setTimeout(function(){if(v.classList.contains('sale'))v.remove();},200);}
function sube(e,a,b,d){if(!e)return;d=d==null?1:d;if(quieto()||a===b){e.textContent=b.toFixed(d);return;}var t0=performance.now(),id=e._t=Math.random();(function p(t){if(e._t!==id)return;var x=Math.max(0,Math.min(1,(t-t0)/420));x=1-Math.pow(1-x,3);e.textContent=(a+(b-a)*x).toFixed(d);if(x<1&&e.isConnected)requestAnimationFrame(p);else e.textContent=b.toFixed(d);})(t0);}
var dec=function(n){return r2(n)===Math.round(num(n)*10)/10?1:2;};
function parada(i){var p=RUTA.paradas[i];return{p:p,c:cli(p.clienteId)||{}};}

/* ══ A · LOS PESOS ══ */
var P=null,TI={bio:['Bioinfeccioso','bolsa','bolsas','ptl-bolsas.png'],pun:['Punzocortante','recipiente','recipientes','ptl-punzo.png'],ana:['Anatomopatológico','bolsa','bolsas','ptl-bolsas.png']};
var tot=function(t){var x=P.T[t];return x.dir?r2(x.tot):r2(x.pes.reduce(function(a,b){return a+b;},0));},can=function(t){var x=P.T[t];return x.dir?x.n:x.pes.length;},uni=function(t,n){return TI[t][n===1?1:2];};
function carga(){var p=RUTA.paradas[P.i];P.T={};['bio','pun','ana'].forEach(function(k){var d=DESECHOS_[k],L=(p['pes_'+k]||[]).map(num),kg=r2(p[d.kg]),n=num(p[d.cant])||0,s=r2(L.reduce(function(a,b){return a+b;},0)),ok=L.length&&Math.abs(s-kg)<.011;P.T[k]={pes:ok?L:[],dir:!ok&&kg>0,tot:ok?0:kg,n:ok?0:n};});P.ini=JSON.stringify(P.T);}
function pesos(t,i){var p=RUTA.paradas[i];if(!p||pAtendida_(p))return;P={i:i,t:t,txt:'',ed:-1,raro:0,voz:null,sale:false,T:{}};carga();if(P.T[t].dir)P.txt=String(P.T[t].tot);
  var c=cli(p.clienteId)||{};
  var v=capa('cx-p','<header><button class="cx-x" data-p="salir" aria-label="Volver a la parada">'+ic('atras',22)+'</button><div><h2>Pesos</h2><p>'+E(c.nombre)+'</p></div><button class="dz-b q-vo" data-p="voz" aria-pressed="false" hidden>'+ic('mic')+'Voz</button></header><div class="cx-ti">'+'<div class="dz-seg an" data-seg="ti" role="tablist"><i></i>'+['bio','pun','ana'].map(function(k){return '<button role="tab" data-t="'+k+'" aria-selected="'+(k===t)+'">'+TI[k][0]+' <em></em></button>';}).join('')+'</div></div><div class="cx-b q-pe"><section class="q-iz zi"></section><section class="q-de zi"></section></div><footer></footer>');
  v.onclick=toca;todo();var l=ultimo();if(l)l.scrollTop=l.scrollHeight;try{if(GA.alAbrir)GA.alAbrir(t,i);}catch(e){}vozPinta();}
D.pesos=pesos;
function ultimo(){return $i('cx-p').querySelector('.q-pl');}
function todo(){lista(1);tecl();pie();}
function lista(nuevo){var x=P.T[P.t],L=x.pes,T=TI[P.t],mx=Math.max.apply(null,L.concat([1])),z=$i('cx-p').querySelector('.q-iz'),t=tot(P.t),n=can(P.t);
  if(nuevo||!z.firstChild||z.dataset.t!==P.t+x.dir){z.dataset.t=P.t+x.dir;z.innerHTML='<div class="q-to"><img alt="" src="'+T[3]+'"><div><b><span class="q-g">'+t.toFixed(dec(t))+'</span> kg</b><small></small></div></div>'+(x.dir?'<div class="q-va"></div>':'<ol class="q-pl"></ol>');z._v=t;}
  var g=z.querySelector('.q-g');sube(g,z._v||0,t,dec(t));z._v=t;z.querySelector('.q-to small').textContent=n?n+' '+uni(P.t,n):'Sin '+T[2]+' todavía';
  if(x.dir)z.querySelector('.q-va').innerHTML='<p>Anotas el total y cuántas son. No queda el peso de cada '+T[1]+'.</p>';
  else z.querySelector('.q-pl').innerHTML=L.length?L.map(function(w,k){return '<li><button data-e="'+k+'" class="'+(P.ed===k?'q-on':'')+(nuevo==='n'&&k===L.length-1?' q-ne':'')+'"><span class="q-n">'+(k+1)+'</span><span class="q-ba"><i style="width:'+Math.max(6,w/mx*100)+'%"></i></span><b>'+k1(w)+' kg</b></button></li>';}).join(''):'<li class="q-va"><p>Escribe el peso de la primera '+(T[1]==='bolsa'?'bolsa':'pesada')+' y agrégala. Aquí queda cada una, y si una está mal la tocas para corregirla.</p></li>';
  $i('cx-p').querySelectorAll('.cx-ti button').forEach(function(b){var k=b.dataset.t,s=tot(k);b.querySelector('em').textContent=s?k1(s)+' kg':'';});segs($i('cx-p'));}
function tecl(){var x=P.T[P.t],T=TI[P.t],z=$i('cx-p').querySelector('.q-de'),n=x.pes.length+1,v=num(P.txt),h='';
  if(P.voz&&P.voz.on)h+=vozHtml();
  if(!P.raro&&!(P.voz&&P.voz.on))h+='<div class="dz-seg an mo" role="tablist"><i></i><button role="tab" data-m="0" aria-selected="'+!x.dir+'">'+(T[1]==='bolsa'?'Bolsa por bolsa':'Uno por uno')+'</button><button role="tab" data-m="1" aria-selected="'+x.dir+'">Total directo</button></div>';
  h+='<div class="q-pa'+(P.raro?' q-ra':'')+'"><small>'+(P.ed>=0?'Corrigiendo '+(T[1]==='bolsa'?'la bolsa ':'el recipiente ')+(P.ed+1):x.dir?'Peso total':(T[1]==='bolsa'?'Bolsa ':'Recipiente ')+n)+'</small><b class="'+(P.txt?'':'q-ce')+'">'+(P.txt||'0.0')+'<i>kg</i></b></div>';
  if(P.raro){var m=P.raro/10,bien=P.raro>25&&m>=.1&&m<=25;h+='<div class="q-rr" role="alert"><b>¿'+k1(P.raro)+' kg en '+(T[1]==='bolsa'?'una sola bolsa':'un solo recipiente')+'?</b><div>'+(bien?'<button class="dz-b" data-p="coma">Son '+k1(m)+' kg</button>':'<button class="dz-b" data-p="corr">Corregir</button>')+'<button class="dz-b" data-p="si">Sí, son '+k1(P.raro)+' kg</button></div></div>';}
  h+='<div class="q-kp">'+['7','8','9','4','5','6','1','2','3','.','0','b'].map(function(k){return '<button data-k="'+k+'"'+(k==='b'?' aria-label="Borrar un número"':'')+'>'+(k==='b'?ic('borra',26):k)+'</button>';}).join('')+'</div>';
  if(x.dir)h+='<div class="q-cu"><span>'+(T[1]==='bolsa'?'Cuántas bolsas':'Cuántos recipientes')+'</span><button class="dz-b ico" data-p="menos" aria-label="Quitar una">−</button><b>'+x.n+'</b><button class="dz-b ico" data-p="masn" aria-label="Agregar una">+</button></div>';
  else if(P.raro);else if(P.ed>=0)h+='<div class="q-ag"><button class="dz-b q-rj" data-p="quitar">Quitar</button><button class="dz-b q-ad" data-p="mas"'+(v>0?'':' disabled')+'>'+(v>0?'Dejarla en '+k1(v)+' kg':'Escribe el peso')+'</button></div>';
  else h+='<div class="q-ag">'+(x.pes.length?'<button class="dz-b" data-p="desh">'+ic('vuelve')+'Deshacer</button>':'')+'<button class="dz-b q-ad" data-p="mas"'+(v>0?'':' disabled')+'>'+(v>0?'Agregar '+k1(v)+' kg':'Escribe el peso')+'</button></div>';
  z.innerHTML=h;z.classList.add('ya');segs(z);despierta();}
function pie(){var f=$i('cx-p').querySelector('footer'),v=num(P.txt),x=P.T[P.t],pen=v>0&&!x.dir,s=r2(tot('bio')+tot('pun')+tot('ana')),cam=JSON.stringify(P.T)!==P.ini;
  if(P.sale){f.innerHTML='<p>Hay pesos sin guardar.</p><button class="dz-b q-rj" data-p="fuera">Salir sin guardar</button><button class="dz-b pri" data-p="sigue">Seguir pesando</button>';return;}
  if(P.raro){f.innerHTML='<button class="dz-b" data-p="salir">Cancelar</button><button class="dz-b pri" disabled>Confirma el peso primero</button>';return;}
  f.innerHTML='<button class="dz-b" data-p="salir">Cancelar</button><button class="dz-b pri" data-p="listo"'+(pen||s>0||cam?'':' disabled')+'>'+(pen?(P.ed>=0?'Corregir y guardar':'Agregar '+k1(v)+' kg y guardar'):s>0?'Guardar '+k1(s)+' kg':cam?'Guardar sin pesos':'Anota al menos un peso')+'</button>';}
function vuela(){var a=$i('cx-p').querySelector('.q-pa b'),b=$i('cx-p').querySelector('.q-pl .q-ne b');if(!a||!b||quieto()||!a.animate)return;var x=a._r||a.getBoundingClientRect(),y=b.getBoundingClientRect(),e=document.createElement('div');e.className='q-vl';e.textContent=b.textContent;e.style.cssText='left:'+y.left+'px;top:'+y.top+'px';$i('cx-p').appendChild(e);var X=P._de||x;P._de=null;b.style.visibility='hidden';e.animate([{transform:'translate('+(X.left-y.left)+'px,'+(X.top-y.top)+'px) scale(2)',opacity:.9},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=function(){e.remove();b.style.visibility='';};}
function agrega(seguro){var v=r2(P.txt),x=P.T[P.t];if(!(v>0))return false;if((v>25||v<.1)&&!seguro){P.raro=v;tecl();pie();return false;}
  P._de=$i('cx-p').querySelector('.q-pa b').getBoundingClientRect();if(P.ed>=0){x.pes[P.ed]=v;P.ed=-1;P.txt='';P.raro=0;lista();}else{x.pes.push(v);P.txt='';P.raro=0;lista('n');var l=ultimo();if(l)l.scrollTo({top:l.scrollHeight,behavior:'smooth'});vuela();}
  tecl();pie();return true;}
function tecla(k){try{navigator.vibrate&&navigator.vibrate(8);}catch(e){}var x=P.T[P.t];P.raro=0;if(k==='b')P.txt=P.txt.slice(0,-1);else if(k==='.'){if(P.txt.indexOf('.')<0)P.txt=(P.txt||'0')+'.';}else if(P.txt.replace('.','').length<5&&!/\.\d\d$/.test(P.txt))P.txt=(P.txt==='0'?'':P.txt)+k;
  if(x.dir){x.tot=num(P.txt);if(x.tot>0&&!x.n)x.n=1;lista();}var b=$i('cx-p').querySelector('.q-pa b');if($i('cx-p').querySelector('.q-rr')||x.dir)tecl();else{b.className=P.txt?'':'q-ce';b.innerHTML=(P.txt||'0.0')+'<i>kg</i>';var m=$i('cx-p').querySelector('[data-p=mas]'),v=num(P.txt);if(m){m.disabled=!(v>0);m.textContent=v>0?(P.ed>=0?'Dejarla en ':'Agregar ')+k1(v)+' kg':'Escribe el peso';}}pie();}
function anota(ks){var p=RUTA.paradas[P.i];(ks||['bio','pun','ana']).forEach(function(k){var d=DESECHOS_[k],y=P.T[k],t=tot(k),n=can(k);setCampo(P.i,d.kg,t?String(t):'');setCampo(P.i,d.cant,String(n));setCampo(P.i,'pes_'+k,y.dir?[]:y.pes.slice());});if(tot('ana'))p.verAna=true;P.ini=JSON.stringify(P.T);}
function cierraP(){quita('cx-p');P=null;try{if(GA.alCerrar)GA.alCerrar();}catch(e){}var k=$i('kp-vel');if(k&&!k.classList.contains('ver'))k.innerHTML='';}
function guarda(){var x=P.T[P.t];if(num(P.txt)>0&&!x.dir&&!agrega())return;anota();D.paso=1;cierraP();renderParadas();}
/* ── la voz de siempre (26 oct), con esta pantalla en lugar de la calculadora anterior: habla con ella por las mismas órdenes ── */
var C0=window.ecoCalcPesos||{},GA=C0.ganchos||{},tv=0;
function caja(){var k=$i('kp-vel');if(!k)return null;if(!k.querySelector('.kp-c')||k.classList.contains('ver')){k.className='';k.innerHTML='<div class="kp-c"></div><div class="kp-te"></div>';}return k;}
function despierta(){if(!P)return;clearTimeout(tv);tv=setTimeout(vozPinta,60);}
function vozPinta(){if(!P)return;var k=caja();if(!k)return;if(!k._o&&window.MutationObserver){k._o=new MutationObserver(function(){vozLee();});k._o.observe(k,{childList:true,subtree:true});}try{if(GA.alPintar)GA.alPintar(k);}catch(e){}vozLee();}
function vozLee(){if(!P||!$i('cx-p'))return;var k=$i('kp-vel'),q=function(s){return k&&k.querySelector(s);},sw=q('.vz-sw'),e=q('.vz-e'),t=q('.vz-t'),b=$i('cx-p').querySelector('.q-vo'),n=sw?{on:sw.classList.contains('on'),e:e?e.textContent:'',c:e?e.className:'',o:t?t.textContent.trim():'',m:!!q('.vz-mic')}:null,a=JSON.stringify(n);
  b.hidden=!sw;b.setAttribute('aria-pressed',!!(n&&n.on));if(a===P.va)return;var an=P.voz&&P.voz.on;P.va=a;P.voz=n;if(!!an!==!!(n&&n.on))return tecl();var z=$i('cx-p').querySelector('.q-vz');if(z&&n&&n.on)z.outerHTML=vozHtml();}
function vozHtml(){var v=P.voz,oye=/escuchando/.test(v.c);return '<div class="q-vz" role="status"><span class="q-on '+(oye||/hablando/.test(v.c)?'q-oye':'')+'"><i></i><i></i><i></i></span><div><b>'+E(v.e||'Voz lista')+'</b><small>'+(v.o?E(v.o):'Di el peso. «Borra» quita el último y «total» termina.')+'</small></div>'+(v.m?'<button class="dz-b pri" data-p="habla">Hablar</button>':'')+'</div>';}
var tuyo=function(f){return function(){if(!D.on)return C0[f]&&C0[f].apply(C0,arguments);return V0[f].apply(null,arguments);};},V0={
  abrir:function(t,i){if(P&&P.i===i&&$i('cx-p')){P.t=t;P.txt='';P.ed=-1;P.raro=0;$i('cx-p').querySelectorAll('.cx-ti button').forEach(function(q){q.setAttribute('aria-selected',q.dataset.t===t);});todo();try{if(GA.alAbrir)GA.alAbrir(t,i);}catch(e){}return;}pesos(t,i);},
  agregar:function(v,ya){if(!P)return{ok:false};v=r2(v);if(!(v>0))return{ok:false};if((v>25||v<.1)&&!ya)return{ok:false,rara:true,valor:v};var x=P.T[P.t];if(x.dir){x.dir=false;x.pes=[];}P.txt='';P.ed=-1;P.raro=0;x.pes.push(v);P._de=null;lista('n');var l=ultimo();if(l)l.scrollTo({top:l.scrollHeight,behavior:'smooth'});tecl();pie();return{ok:true,valor:v,n:x.pes.length,total:tot(P.t)};},
  deshacer:function(){if(!P||P.T[P.t].dir||!P.T[P.t].pes.length)return false;P.T[P.t].pes.pop();P.ed=-1;P.txt='';P.raro=0;lista();tecl();pie();return true;},
  estado:function(){if(!P)return{abierto:false,t:'',i:-1,n:0,total:0,unidad:'',nom:'',pes:[]};var x=P.T[P.t];return{abierto:true,t:P.t,i:P.i,n:x.dir?0:x.pes.length,total:x.dir?0:tot(P.t),unidad:TI[P.t][1],nom:DESECHOS_[P.t].nom,pes:x.dir?[]:x.pes.slice()};},
  listo:function(){if(!P)return{ok:false};var x=P.T[P.t];if(x.dir||!x.pes.length)return{ok:false,vacio:true};anota([P.t]);pie();return{ok:true,t:P.t,i:P.i,n:x.pes.length,total:tot(P.t)};},
  /* la voz cierra un tipo y a veces sigue con el otro: se guarda lo que hay y se mira si continúa */
  cierra:function(){if(!P)return;var q=P;anota();try{if(GA.alCerrar)GA.alCerrar();}catch(e){}setTimeout(function(){if(P!==q)return;var f='';try{f=ecoPesosVoz.estado().fase;}catch(e){}if(f==='pregunta_pun'||f==='pesos'){carga();return todo();}D.paso=1;cierraP();renderParadas();},300);}};
if(C0.abrir)window.ecoCalcPesos={abrir:tuyo('abrir'),agregar:tuyo('agregar'),deshacer:tuyo('deshacer'),estado:tuyo('estado'),listo:tuyo('listo'),cierra:tuyo('cierra'),ganchos:GA};
function modo(d){var x=P.T[P.t];if(!!d===x.dir)return;if(d){x.tot=tot(P.t);x.n=x.pes.length;x.dir=true;x._p=x.pes;P.txt=x.tot?String(x.tot):'';}else{x.dir=false;x.pes=x._p||x.pes;P.txt='';}P.ed=-1;P.raro=0;todo();}
function toca(e){var b=e.target.closest('button');if(!b||b.disabled||!P)return;var x=P.T[P.t];if(b.dataset.k)return tecla(b.dataset.k);
  if(b.dataset.t){if(num(P.txt)>0&&!x.dir&&P.ed<0){if(!agrega())return;}P.t=b.dataset.t;P.txt=P.T[P.t].dir&&P.T[P.t].tot?String(P.T[P.t].tot):'';P.ed=-1;P.raro=0;b.parentNode.querySelectorAll('button').forEach(function(q){q.setAttribute('aria-selected',q===b);});return todo();}
  if(b.dataset.m)return modo(+b.dataset.m);if(b.dataset.e){var k=+b.dataset.e;if(P.ed===k){P.ed=-1;P.txt='';}else{P.ed=k;P.txt=String(x.pes[k]);}P.raro=0;lista();tecl();return pie();}
  switch(b.dataset.p){case'mas':return agrega();case'si':return agrega(1);case'coma':P.txt=String(r2(P.raro/10));return agrega(1);case'corr':P.txt='';P.raro=0;tecl();return pie();case'quitar':x.pes.splice(P.ed,1);P.ed=-1;P.txt='';lista();tecl();return pie();case'desh':x.pes.pop();lista();tecl();return pie();
    case'menos':x.n=Math.max(0,x.n-1);lista();tecl();return pie();case'masn':x.n++;lista();tecl();return pie();
    case'voz':var w=$i('kp-vel').querySelector('.vz-sw');if(w)w.click();return vozLee();case'habla':var m=$i('kp-vel').querySelector('.vz-mic');if(m)m.click();return vozLee();
    case'salir':if(JSON.stringify(P.T)!==P.ini||num(P.txt)>0&&!x.dir){P.sale=true;return pie();}case'fuera':return cierraP();case'sigue':P.sale=false;return pie();case'listo':return guarda();}}
addEventListener('keydown',function(e){if(!P||!$i('cx-p')||e.target.tagName==='INPUT')return;if(/^\d$/.test(e.key)||e.key==='.'||e.key===',')tecla(e.key===','?'.':e.key);else if(e.key==='Backspace')tecla('b');else if(e.key==='Enter'&&num(P.txt)>0&&!P.T[P.t].dir){e.preventDefault();agrega();}});
/* al tocar los kilos se abre la nueva, no la de hoy ni el teclado */
function quien(e){if(!D.on||!e.target.closest)return null;var f=e.target.closest('.dz-pa .pc-fil');if(!f||e.target.closest('.pc-cnt'))return null;var n=f.querySelector('input'),m=n&&/^inp-(bio|pun|ana)-(\d+)$/.exec(n.id);return m?{t:m[1],i:+m[2]}:null;}
['pointerdown','focusin'].forEach(function(n){addEventListener(n,function(e){var q=quien(e);if(!q)return;e.preventDefault();e.stopImmediatePropagation();if(n==='focusin'){e.target.blur();if(!P)pesos(q.t,q.i);}},true);});
addEventListener('click',function(e){var q=quien(e);if(q){e.preventDefault();e.stopImmediatePropagation();if(!P)pesos(q.t,q.i);}},true);

/* ══ B · LA FIRMA ══ */
var F=null,af0=abrirFirma;abrirFirma=function(i){return D.on?firma(i):af0.apply(this,arguments);};
function llevas(p){return ['bio','pun','ana'].map(function(k){var d=DESECHOS_[k];return{k:k,n:TI[k][0],kg:num(p[d.kg]),c:num(p[d.cant])};}).filter(function(x){return x.kg>0||x.c>0;});}
function total(p){return r2(num(p.kgBolsas)+num(p.kgPunzo)+num(p.kgAnatomo));}
function firma(i){var q=parada(i),p=q.p,L=llevas(p),na=!!(p.vc&&p.vc.modo==='nada');if(!p.recibo)p.recibo=generarFolioSugerido();F={i:i,s:[],n:p.contacto||q.c.contacto||''};
  var v=capa('cx-f','<header><button class="cx-x" data-f="no" aria-label="Volver a la parada">'+ic('atras',22)+'</button><div><h2>Revisa y firma</h2><p>'+(na?'Constancia '+E(String(p.recibo).replace('ECV-','CV-')):'Recibo '+E(p.recibo))+'</p></div></header><div class="cx-b q-fi"><section class="q-iz zi"><h3>'+E(q.c.nombre)+'</h3><p>'+(RUTA.fecha===hoyISO()?'Hoy':E(nombreDia_(RUTA.fecha)))+(p.horaInicio?', '+hr(p.horaInicio):'')+'</p><ul class="q-lo">'+(L.length?L.map(function(x){return '<li><img alt="" src="'+TI[x.k][3]+'"><span><b>'+x.n+'</b><small>'+x.c+' '+uni(x.k,x.c)+'</small></span><em>'+k1(x.kg)+' kg</em></li>';}).join(''):'<li><span><b>'+(na?'Sin desecho en esta visita':'Sin pesos anotados')+'</b></span></li>')+'</ul><div class="q-tt"><span>Total</span><b>'+k1(total(p))+' kg</b></div><label class="q-no">Quién firma<input id="cx-no" value="'+E(F.n)+'" autocomplete="off" placeholder="Nombre de quien entrega"></label></section><section class="q-pd zi"><canvas aria-label="Espacio para firmar"></canvas><span class="q-gu">Firma aquí con el dedo</span><i class="q-ra"></i><div class="q-ar"><button class="dz-b" data-f="des" disabled>'+ic('vuelve')+'Deshacer</button><button class="dz-b" data-f="lim" disabled>Borrar</button></div></section></div><footer><p>'+(na?'Al firmar, confirma que ECOVSA pasó y no había desecho para retirar.':'Al firmar, confirma que entregó estos desechos a ECOVSA.')+'</p><button class="dz-b" data-f="no">Cancelar</button><button class="dz-b pri" data-f="ok"></button></footer>');
  var cv=v.querySelector('canvas'),mide=function(){var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);if(!r.width)return;cv.width=r.width*d;cv.height=r.height*d;pinta();};F.cv=cv;F.mide=mide;setTimeout(mide,20);
  var pt=function(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];};
  cv.onpointerdown=function(e){e.preventDefault();if(document.activeElement)document.activeElement.blur();cv.setPointerCapture(e.pointerId);F.a=[pt(e)];F.s.push(F.a);pinta();est();};cv.onpointermove=function(e){if(!F||!F.a)return;(e.getCoalescedEvents?e.getCoalescedEvents():[e]).forEach(function(x){F.a.push(pt(x));});pinta();};cv.onpointerup=cv.onpointercancel=function(){if(F)F.a=null;};
  v.oninput=function(e){if(e.target.id==='cx-no'){F.n=e.target.value;est();}};
  v.onclick=function(e){var b=e.target.closest('[data-f]');if(!b||b.disabled||!F)return;var a=b.dataset.f;if(a==='no'){quita('cx-f');F=null;}if(a==='des'){F.s.pop();pinta();est();}if(a==='lim'){F.s=[];pinta();est();}if(a==='ok')fin();};est();}
function largo(){return F.s.reduce(function(s,a){for(var k=1;k<a.length;k++)s+=Math.hypot(a[k][0]-a[k-1][0],a[k][1]-a[k-1][1]);return s;},0);}
function est(){var v=$i('cx-f'),n=F.s.length,b=v.querySelector('[data-f=ok]'),no=F.n.trim();v.querySelectorAll('.q-ar button').forEach(function(x){x.disabled=!n;});v.querySelector('.q-pd').classList.toggle('si',n>0);b.disabled=!n||!no;b.textContent=!n?'Falta la firma':!no?'Falta el nombre':'Guardar la firma';}
function traza(g,w,h,S,W){g.strokeStyle='#0F3B66';g.fillStyle='#0F3B66';g.lineWidth=W;g.lineCap=g.lineJoin='round';S.forEach(function(a){var q=a.map(function(p){return[p[0]*w,p[1]*h];});if(q.length<3){g.beginPath();g.arc(q[0][0],q[0][1],W*.7,0,7);g.fill();return;}g.beginPath();g.moveTo(q[0][0],q[0][1]);for(var k=1;k<q.length-1;k++)g.quadraticCurveTo(q[k][0],q[k][1],(q[k][0]+q[k+1][0])/2,(q[k][1]+q[k+1][1])/2);g.lineTo(q[q.length-1][0],q[q.length-1][1]);g.stroke();});}
function pinta(){var c=F.cv,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);traza(g,c.width,c.height,F.s,3*Math.min(devicePixelRatio||1,2.5));}
function png(w,h,S,W){var X=[],Y=[];S.forEach(function(a){a.forEach(function(p){X.push(p[0]*w);Y.push(p[1]*h);});});var x0=Math.min.apply(null,X),y0=Math.min.apply(null,Y),bw=Math.max(40,Math.max.apply(null,X)-x0),bh=Math.max(20,Math.max.apply(null,Y)-y0),o=document.createElement('canvas');o.width=600;o.height=200;var k=Math.min(560/bw,168/bh),ox=(600-bw*k)/2,oy=(200-bh*k)/2,g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,600,200);traza(g,1,1,S.map(function(a){return a.map(function(p){return[(p[0]*w-x0)*k+ox,(p[1]*h-y0)*k+oy];});}),W||6);return o.toDataURL('image/png');}
function fin(){var i=F.i,v=$i('cx-f');RUTA.paradas[i].firma=png(F.cv.width,F.cv.height,F.s);setCampo(i,'contacto',F.n.trim());guardarLocal(K_PAR,RUTA);var n=F.n.trim().replace(/^(dra?|lic|sra?|ing|enf)\.\s*/i,'').split(' ')[0];F=null;v.insertAdjacentHTML('beforeend','<div class="q-gr"><span class="q-ck"><svg viewBox="0 0 52 52"><path d="M14 27l8.500 8.500L39 18"/></svg></span><h2>Gracias, '+E(n)+'</h2><p>Devuelve la tablet al conductor.</p></div>');setTimeout(function(){D.paso=2;quita('cx-f');if(ABIERTA===i&&INI_TAB==='paradas')renderParadas();},quieto()?900:1500);}
addEventListener('resize',function(){if(F&&F.mide)F.mide();if(P)segs($i('cx-p'));if(N&&$i('cx-e'))ajusta();});

/* ══ C · EL RECIBO: el correo sale solo, según la regla de cada cliente ══ */
var N=null,cf0=window.cfConfirmar_;
window.cfConfirmar_=function(i){return D.on?envio(i):cf0.apply(this,arguments);};
/* antes de guardar: sin firma el correo automático se detiene */
var gr0=guardarRecoleccionDirecta;guardarRecoleccionDirecta=function(i){var p=RUTA.paradas[i];if(!D.on||!p||pAtendida_(p)||p.firma||D.sinF||total(p)<=0)return gr0.apply(this,arguments);
  var g=D.regla(p.clienteId),so=D.reg&&D.reg.on&&D.reg.firma&&g&&g.r!=='no';
  D.hoja('<div class="dz-en"><h2>Falta la firma</h2><p>'+(so?'Sin la firma, el recibo se guarda pero su correo no sale solo. Queda detenido hasta que Logística lo revise.':'El recibo se guarda igual, pero queda sin firmar.')+'</p><div class="dz-bs"><button class="dz-b" data-e="s">Guardar sin firma</button><button class="dz-b pri" data-e="f">Firmar ahora</button></div></div>','Falta la firma',function(e){var b=e.target.closest('[data-e]');if(!b)return;D.cierraHoja();if(b.dataset.e==='f')firma(i);else{D.sinF=1;try{guardarRecoleccionDirecta(i);}finally{D.sinF=0;}}});};
var vale=function(x){try{return R7.correos(x).length===1;}catch(e){return false;}},junta=function(L){L=L.map(function(x){return '<b>'+E(x)+'</b>';});return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' y '+L[L.length-1];};
/* lo que va a pasar con el correo de este recibo, con lo último que dijo el servidor */
function plan(p){var g=D.regla(p.clienteId);if(!D.reg||!g)return{e:''};if(!D.reg.on)return{e:'off',L:g.para||[]};if(g.r==='no')return{e:'no',L:g.para||[]};var L=(g.para||[]).slice(),mo=g.mo;(N&&N.nue||[]).forEach(function(x){if(L.map(function(y){return y.toLowerCase();}).indexOf(x.toLowerCase())<0)L.push(x);});if(L.length&&(mo==='correo'||mo==='correoMal'))mo='';if(mo)return{e:'det',mo:mo,L:L};if(D.reg.firma&&!p.firma)return{e:'det',mo:'firma',L:L};return{e:g.r,L:L};}
function subio(p){return !!p.registroId&&!recibosSync.lecturaFallida&&!COLA.some(function(x){return x.registroId===p.registroId;});}
function envio(i){var q=parada(i);if(!q.p)return;D.pideReglas();N={i:i,p:q.p,c:q.c,nue:[],ya:'',wa:'',tel:telWhatsDe_(q.c)||'',gu:hr(q.p.horaFinal||ahoraHM())};
  nuevos().forEach(function(x){if(x.reg===q.p.registroId)N.nue.push(x.correo);});
  var sig=siguientePendiente(i+1),s=sig>=0&&!RUTA.cierre?cli(RUTA.paradas[sig].clienteId):null,he=RUTA.paradas.filter(function(x){return x.estadoParada==='completada';}).length;N.sig=sig;
  var v=capa('cx-e','<header class="li"><span class="q-ck"><svg viewBox="0 0 52 52"><path d="M14 27l8.500 8.500L39 18"/></svg></span><div><h2>Recibo guardado</h2><p>'+E(q.c.nombre)+', '+k1(total(q.p))+' kg. Llevas '+he+' de '+RUTA.paradas.length+' paradas.</p></div></header><div class="cx-b q-en"><section class="q-iz"><ol class="q-ps zi"></ol><div class="q-co zi"></div><div class="q-wa zi"></div></section><section class="q-do zi"><div class="q-ho"><div class="recibo-papel"></div></div></section></div><footer><button class="dz-b" data-n="ruta">Ver la ruta</button>'+(s?'<button class="dz-b pri" data-n="'+(m36LL_(s.lat,s.lng)?'sig':'abre')+'">'+ic('nav')+'<span>'+(m36LL_(s.lat,s.lng)?'Navegar a':'Ir a')+' la parada '+(sig+1)+'<small>'+E(s.nombre)+'</small></span></button>':'<button class="dz-b pri" data-n="planta">Ir a la entrega en planta</button>')+'</footer>');
  copia(v,i,q);v.onclick=tocaE;v.oninput=function(e){if(e.target.id!=='cx-co')return;var b=v.querySelector('[data-n=gua]'),x=e.target.value.trim(),ok=vale(x);if(!b)return;b.disabled=!ok;b.textContent=ok?'Guardar correo':x?'Revisa el correo':'Escribe el correo';};
  todoE(1);setTimeout(ajusta,40);clearInterval(N.t);N.t=setInterval(todoE,2000);}
/* mientras sube se ve la copia de la tablet; cuando ya está en ECOVSA, el original. Lo que no se anotó se dice así, sin rellenarlo. */
function copia(v,i,q){try{verComprobanteOficial(i);var x=document.querySelector('#modal-recibo-oficial .recibo-papel').cloneNode(true),po=function(id,ok){var e=x.querySelector('#'+id);if(e&&!ok)e.textContent='Sin anotar';};po('rec-gps',q.p.gps);po('rec-obs',q.p.obs);po('rec-contacto',q.p.contacto||q.c.contacto);po('rec-frec',q.c.frecuencia);x.querySelectorAll('button').forEach(function(b){b.remove();});v.querySelector('.recibo-papel').innerHTML=x.innerHTML.replace(/ id="[^"]*"/g,'');cerrarModalRecibo();}catch(e){console.error(e);}}
function ajusta(){var h=$i('cx-e')&&$i('cx-e').querySelector('.q-ho'),p=h&&h.querySelector('.recibo-papel');if(!p||!h.clientWidth)return;p.style.transform='none';h.style.height='';var k=Math.min(1,h.clientWidth/p.offsetWidth);p.style.transform='scale('+k+')';h.style.height=p.offsetHeight*k+'px';}
function cam(e,h){if(!e||e._h===h)return;var a=e._h;e._h=h;if(a===undefined){e.innerHTML=h;return;}e.style.opacity=0;clearTimeout(e._t);e._t=setTimeout(function(){e.innerHTML=e._h;e.style.opacity=1;},170);}
function todoE(){if(!N||!$i('cx-e')){return;}var up=subio(N.p),su=up?'':reciboEstado_(N.p);if(up&&!N.up){N.up=hr(ahoraHM());manda();var h=$i('cx-e').querySelector('.q-ho'),pe=N;if(navigator.onLine!==false)setTimeout(function(){if(N!==pe||!h.isConnected)return;var o=document.createElement('div');o.className='q-or';h.appendChild(o);D.original(o,pe.p.recibo,function(){o.classList.add('ya');h.style.height='auto';var p=h.querySelector('.recibo-papel');if(p)p.remove();});},900);}
  N.su=su;pasosE();correoE();waE();}
D.alReglas=function(){if(N)todoE();};
addEventListener('ecovsa:recibos-actualizados',function(){setTimeout(function(){todoE();manda();},60);});
var CUANDO={jor:'Al terminar la jornada',sem:'El viernes',no:'Lo envía Logística',off:'El envío automático está apagado','':'Según la regla del cliente'};
function pasosE(){var e=$i('cx-e').querySelector('.q-ps'),x=plan(N.p),sn=navigator.onLine===false,re=/revis|conflicto/i.test(N.su);
  var b=N.up?['ok','ok','En ECOVSA',N.up]:re?['oj','alerta','Por revisar',E(N.su)]:sn?['oj','sube','En ECOVSA','Sube al volver la señal']:['az','sube','Subiendo a ECOVSA','Un momento'];
  var c=N.ya?['ok','ok','Correo enviado','Hoy, '+N.ya]:x.e==='det'?['oj','sobre','Correo detenido',E(May(D.MO[x.mo]||'Logística lo revisa'))]:[x.e==='jor'||x.e==='sem'?'az':'','sobre','Correo',CUANDO[x.e]];
  cam(e,pasos([['ok','ok',ecoEq('En la tablet'),N.gu],b,c]));}
function May(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function caj(t,ph){return '<div class="q-in"><input type="email" id="cx-co" placeholder="'+ph+'" aria-label="'+t+'" autocomplete="off" autocapitalize="off"><button class="dz-b pri" data-n="gua" disabled>Escribe el correo</button></div>';}
function correoE(){var z=$i('cx-e').querySelector('.q-co'),h,p=N.p,x=plan(p),L=x.L||[],sn=navigator.onLine===false,pe=D.pendiente(p.recibo),mas=N.nue.length&&nuevos().some(function(q){return q.reg===p.registroId;})?'<p class="q-nt">'+junta(N.nue)+(N.up&&!sn?' se está anotando en la ficha.':' se anota en la ficha cuando suba el recibo.')+'</p>':'';
  if($i('cx-co')&&$i('cx-co').value&&!N.ya&&z._h&&/cx-co/.test(z._h))return;
  var ya='<button class="dz-b" data-n="ya"'+(N.env||sn||!N.up?' disabled':'')+'>'+(N.env?'Enviando':sn?'Enviar ahora necesita señal':!N.up?'Enviar ahora cuando suba':pe?'Reintentar el mismo envío':'Enviar ahora')+'</button>',er=N.er?'<p class="q-er" role="alert">'+E(N.er)+'</p>':'';
  var bs='<div class="dz-bs">'+(N.add?'':'<button class="dz-b" data-n="add">'+ic('mas1')+'Agregar un correo</button>')+(L.length?ya:'')+'</div>',otro=N.add?caj('Otro correo','otro@cliente.com'):'';
  if(N.ya)h='<h3>'+ic('sobre',22)+'Correo enviado</h3><p>Salió para '+junta(String(N.yaP).split(/,\s*/))+'. Al terminar la jornada no se manda otra vez.</p>';
  else if(x.e==='det'&&(x.mo==='correo'||x.mo==='correoMal'))h='<h3 class="q-oj">'+ic('sobre',22)+(x.mo==='correo'?'Este cliente no tiene correo':'El correo del cliente está mal escrito')+'</h3><p>Pídelo ahora y el recibo sale solo. Queda guardado para las próximas visitas.</p>'+caj('Correo del cliente','correo@cliente.com');
  else if(x.e==='det')h='<h3 class="q-oj">'+ic('sobre',22)+'No sale solo: '+E(D.MO[x.mo]||'Logística lo revisa')+'</h3><p>Logística lo ve detenido en Recibos y decide'+(L.length?' si lo envía a '+junta(L):' qué hacer')+'.</p>';
  else if(x.e==='no')h='<h3>'+ic('sobre',22)+'Lo envía Logística</h3><p>Con este cliente el correo no sale solo: Logística lo manda a mano'+(L.length?' a '+junta(L):'')+'. No tienes que hacer nada.</p>';
  else if(x.e==='off')h='<h3>'+ic('sobre',22)+'El envío automático está apagado</h3><p>Logística decide cuándo se manda. El recibo queda guardado.</p>';
  else if(x.e==='jor'||x.e==='sem')h='<h3>'+ic('sobre',22)+'Sale solo por correo</h3><p>'+(x.e==='jor'?'Al terminar la jornada':'El viernes, con los recibos de la semana,')+' le llega a '+junta(L)+'. No tienes que hacer nada.</p>'+mas+er+otro+bs;
  else h='<h3>'+ic('sobre',22)+'El recibo queda guardado</h3><p>El correo sale según la regla de este cliente. La tablet la consulta cuando haya señal.</p>';
  cam(z,h);}
function waE(){var z=$i('cx-e').querySelector('.q-wa'),t=String(N.tel).replace(/^507(?=\d{8}$)/,'').replace(/^(\d{4})(\d{4})$/,'$1-$2'),x=plan(N.p),li=N.up&&navigator.onLine!==false,so=(x.e==='jor'||x.e==='sem')&&!N.ya;
  if(document.activeElement&&document.activeElement.id==='cx-te')return;
  cam(z,N.wa==='si'?'<p class="q-ok">'+ic('ok',18)+'También va por WhatsApp'+(so?'. El correo sale igual.':'.')+'</p>':N.wab?'<label>Número de WhatsApp<input id="cx-te" inputmode="tel" value="'+E(t)+'"></label>'+(N.wa==='va'?'<button class="dz-b pri" data-n="wy">Ya envié el PDF</button>':'<button class="dz-b" data-n="wa"'+(li&&!N.wo?'':' disabled')+'>'+ic('wa')+(N.wo?'Preparando el PDF':li?'Abrir WhatsApp con el PDF':navigator.onLine===false?'Necesita señal':'Cuando suba el recibo')+'</button>')+(N.we?'<p class="q-er" role="alert">'+E(N.we)+'</p>':''):'<button class="q-ln" data-n="wab">'+ic('wa',18)+'¿Lo pide también por WhatsApp?</button>');}
/* los correos que se piden en la puerta: se guardan en la tablet y se anotan en la ficha cuando el recibo ya subió */
var KN='ecovsa_correos_nuevos',mv=0;
function nuevos(){try{var x=JSON.parse(localStorage.getItem(KN)||'[]');return Array.isArray(x)?x:[];}catch(e){return[];}}
function nuevosPon(L){try{localStorage.setItem(KN,JSON.stringify(L));}catch(e){}}
function manda(){if(mv||!D.on||!PIN||navigator.onLine===false)return;var yo=String(USUARIO&&USUARIO.nombre||''),x=nuevos().filter(function(q){return q.yo===yo&&!COLA.some(function(c){return c.registroId===q.reg;});})[0];if(!x)return;mv=1;
  var c=cli(x.cid)||{},m=/^(whatsapp|ambos)$/.test(String(c.reciboDigital||''))?'ambos':'correo';
  R7.rpc('api_recContactoGuardar',[PIN,x.folio,{canal:m,correoAdicional:x.correo,whatsapp:''}]).then(function(r){nuevosPon(nuevos().filter(function(q){return !(q.reg===x.reg&&q.correo===x.correo);}));if(r&&r.reciboDigital)c.reciboDigital=r.reciboDigital;if(r&&r.correosRecibos!==undefined)c.correosRecibos=r.correosRecibos;try{guardarLocal(K_CLI,CLIENTES);}catch(e){}D.pideReglas(1);mv=0;if(N&&N.p.registroId===x.reg)todoE();manda();},
    function(e){mv=0;var red=/conectar|fetch|network|time|abort/i.test(e.message||'');if(!red){var L=nuevos();L.forEach(function(q){if(q.reg===x.reg&&q.correo===x.correo)q.n=(q.n||0)+1;});if((x.n||0)>=4){L=L.filter(function(q){return !(q.reg===x.reg&&q.correo===x.correo);});D.aviso('No se pudo anotar '+x.correo+' en la ficha: '+(e.message||'')+' Avísale a Logística.');}nuevosPon(L);}});}
setInterval(manda,30000);addEventListener('online',function(){setTimeout(manda,2500);setTimeout(todoE,300);});addEventListener('offline',function(){todoE();});
function tocaE(e){var b=e.target.closest('[data-n]');if(!b||b.disabled||!N)return;var yo=N,p=N.p;switch(b.dataset.n){
  case'add':N.add=1;correoE();setTimeout(function(){var x=$i('cx-co');if(x)x.focus();},260);return;
  case'gua':var x=$i('cx-co').value.trim();b.disabled=true;b.textContent='Guardando';var L=nuevos();if(!L.some(function(q){return q.reg===p.registroId&&q.correo.toLowerCase()===x.toLowerCase();}))L.push({folio:p.recibo,reg:p.registroId,cid:p.clienteId,correo:x,yo:String(USUARIO&&USUARIO.nombre||'')});nuevosPon(L);if(N.nue.indexOf(x)<0)N.nue.push(x);N.add=0;$i('cx-co').value='';setTimeout(function(){if(N===yo){todoE();manda();}},300);return;
  case'ya':N.env=1;N.er='';correoE();var pa=(plan(p).L||[]).join(', ');D.hoja('<div class="dz-en"></div>','Enviar recibo');var cj=document.querySelector('.dz-velo');D.vuelo(cj.querySelector('.dz-en'),{folio:p.recibo,cliente:(cli(p.clienteId)||{}).nombre||p.nombre||'',kg:k1(total(p)),para:pa},function(){yo.env=1;yo.er='';if(N===yo)correoE();return D.correo(p.recibo,pa).then(function(o){if(o.r&&o.r.sello){p.correoEnviado=o.r.sello;p.marcaEnvio3107=o.r.sello;guardarLocal(K_PAR,RUTA);}yo.env=0;yo.ya=hr(ahoraHM());yo.yaP=o.para;if(N===yo)todoE();return o;},function(x){yo.env=0;yo.er=D.pendiente(p.recibo)?'No se confirmó si el correo salió. Reintenta: si ya había salido, no se repite.':x.message;if(N===yo)todoE();throw x;});},{fin:function(){if(cj.isConnected)D.cierraHoja();}});return;
  case'wab':N.wab=1;return waE();
  case'wa':N.tel=$i('cx-te').value;N.wo=1;N.we='';$i('cx-te').blur();var pr=D.whats(p.recibo,N.tel);waE();pr.then(function(){yo.wo=0;yo.wa='va';if(N===yo)waE();},function(x){yo.wo=0;yo.we=x.message;if(N===yo)waE();});return;
  case'wy':b.disabled=true;b.textContent='Anotando';D.whatsYa(p.recibo,N.tel).then(function(r){if(r&&r.whatsappEnviado){p.whatsappEnviado=r.whatsappEnviado;guardarLocal(K_PAR,RUTA);}yo.wa='si';if(N===yo)waE();},function(x){yo.we=x.message;if(N===yo)waE();});return;
  case'ruta':cierraE();return D.ir('hub');case'planta':cierraE();EN.paso=1;return mostrarTab('disposicion');
  case'sig':var s=N.sig;cierraE();ABIERTA=-1;D.ir('hub');NV37.abrir(RUTA.paradas[s].clienteId);return;case'abre':var t=N.sig;cierraE();return D.abreP(t);}}
function cierraE(ya){if(N)clearInterval(N.t);N=null;quita('cx-e',ya);}
D.cierraCx=function(){['cx-p','cx-f','cx-e'].forEach(function(x){quita(x,1);});if(P)cierraP();P=F=null;cierraE(1);};
D.hayCx=function(){return P&&'p'||F&&'f'||N&&'e'||'';};
D.atrasCx=function(){var h=D.hayCx();if(!h)return false;if(h==='p')$i('cx-p').querySelector('[data-p=salir]').click();else if(h==='f'){quita('cx-f');F=null;}else if(h==='e'){cierraE();D.ir('hub');}return true;};

})();

/* ══ 3.209 · más espacio, una sola salida y el recibo que se ve salir (maqueta aprobada por Álvaro el 30 dic) ══
   u8: hay conductor dentro. u8p / u8a: la página trae el único menú (app 1.8 en teléfono, 1.8.1 en tablet), de pie o acostado. u8t: es tablet. */
(function(){
'use strict';
var D=window.DIA,CB=document.body.classList,orig='hub',b=null,ti=null,ult='',antes='',rq=0;
var q1=function(s,r){return(r||document).querySelector(s);},E=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
function vis(e){if(!e)return false;var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return false;var r=e.getBoundingClientRect();return r.width>2&&r.height>2;}
function quieto(){return matchMedia('(prefers-reduced-motion:reduce)').matches;}

/* ── cómo está puesto el equipo: con el teclado abierto la ventana se achica, por eso se mira la pantalla y no la ventana ── */
D.modo=function(){var on=!!D.on,mv=on&&!!D.mv,aco=screen.width>screen.height,tel=true;try{tel=window.EcovsaApp&&EcovsaApp.esTelefono?EcovsaApp.esTelefono():Math.min(screen.width,screen.height)<600;}catch(e){}
  CB.toggle('u8',on);CB.toggle('u8p',mv&&!aco);CB.toggle('u8a',mv&&aco);CB.toggle('u8t',!tel);
  var k=[on,mv,aco].join();if(k!==antes){var x=antes;antes=k;if(on&&x)setTimeout(function(){dispatchEvent(new Event('resize'));},60);}
  if(on)arma();else if(b){b.remove();ti.remove();b=ti=null;ult='';['u8-si','u8-ti','u8m','u8-foto','u8-hoja','u8-cx','u8-nav','u8-sub'].forEach(function(c){CB.remove(c);});}
  ve();};

/* ── «Volver»: el mismo botón, en el mismo lugar, en todo lo que no es del menú ── */
var NOM={hub:'Ruta',agenda:'Semana',clientes:'Clientes',recibos:'Recibos',jornada:'Camión',mas:'Más'},TIT={jornada:'Cerrar la jornada',monitor:'Mi avance'};
function arma(){if(b&&b.isConnected)return;b=document.createElement('button');b.id='u8-v';b.type='button';b.innerHTML='<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></span><small>Volver</small>';b.onclick=volver;ti=document.createElement('b');ti.id='u8-t';document.body.appendChild(ti);document.body.appendChild(b);}
var dc=D.cierra;D.cierra=function(){if(D.v)orig=D.v;return dc.apply(this,arguments);};
function capa(){var e;
  if(vis(q1('#login'))||vis(q1('#dlg')))return{no:1};
  if(q1('.dz-velo.u8-pr'))return{sin:1,f:function(){D.cierraHoja();}};
  if(e=q1('#h47-lb,#cli47-qr,#fot47-pv'))return{k:'foto',f:function(){e.remove();}};
  if(q1('#dsp-chat.ver'))return{k:'hoja',f:function(){DSP.cerrar();}};
  if(q1('.c38-menu'))return{k:'hoja',f:function(){C38.cerrarMenu();}};
  if(e=q1('.dz-velo:not(.sale)'))return{k:'hoja',e:e,f:function(){D.cierraHoja();}};
  if(q1('.mc-velo'))return{k:'hoja',f:function(){cdCerrarHoja_();}};
  e=[].filter.call(document.querySelectorAll('.hoja-velo.ver'),vis).pop();if(e)return{k:'hoja',e:e,f:function(){var c=[].find.call(e.querySelectorAll('button'),function(x){return/^(cancelar|cerrar)$/i.test(x.textContent.trim());});e._s=0;if(c)c.click();e.classList.remove('ver');}};
  if(vis(q1('#capa-firma'))||q1('#en-firma')||vis(q1('#modal-ver-recibo'))||vis(q1('#modal-recibo-oficial'))||q1('#cli47,#mt38'))return{no:1};
  if(D.hayCx&&D.hayCx())return{k:'cx',f:function(){D.atrasCx();}};
  if(NV37.abierta())return{k:'nav',f:function(){if(vis(q1('#nvx-mas')))NAVX.cerrarMenu();else NV37.salir();}};
  if(!CB.contains('dz-si')&&INI_TAB&&INI_TAB!=='hub')return{k:'sub',e:q1('.pantalla.activa'),f:function(){ea0();if(D.v==='hub'&&orig!=='hub'&&INI_TAB==='hub')D.ir(orig);}};
  return null;}
function pregunta(c,sigue){var t=((q1('h2,h3',c.e)||{}).textContent||'').replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]+/,'').trim();
  D.hoja('<div class="dz-en"><h2>¿Salir sin guardar?</h2><p class="q">Lo que escribiste'+(t&&t.length<40?' en «'+E(t)+'»':'')+' no se guarda.</p><div class="dz-bs"><button class="dz-b pri" data-q="no">Seguir aquí</button><button class="dz-b" data-q="si">Salir sin guardar</button></div></div>','Salir sin guardar',function(e){var x=e.target.closest('[data-q]');if(!x)return;D.cierraHoja(1);if(x.dataset.q==='si'){c.e._s=0;sigue();}ve();});
  q1('.dz-velo').classList.add('u8-pr');ve();}
function volver(){var c=capa();if(!c||c.no)return false;if(c.e&&c.e._s){pregunta(c,c.f);return true;}c.f();setTimeout(ve,30);setTimeout(ve,300);return true;}
var ea0=window.ecoAtras;window.ecoAtras=function(){try{if(D.on&&volver())return true;}catch(e){console.error(e);}return ea0?ea0.apply(this,arguments):false;};
document.addEventListener('input',function(e){if(!D.on)return;var z=e.target.closest&&e.target.closest('.hoja-velo,#pantalla-incidencias,#pantalla-disposicion,#pantalla-entrega');if(z)z._s=1;},true);
document.addEventListener('click',function(e){if(D.on&&e.target.classList&&e.target.classList.contains('hoja-velo')){e.stopPropagation();volver();}},true);
function ve(){if(!b)return;var c=capa(),k=c&&!c.sin&&!c.no?c.k:'',a=k==='sub'?((q1('.pantalla.activa')||{}).id||'').replace('pantalla-',''):'',t=k==='sub'&&!CB.contains('c38-sub')?TIT[a]||'':'';
  if(ti.textContent!==t)ti.textContent=t;CB.toggle('u8-ti',!!t);CB.toggle('u8m',a==='monitor'&&CB.contains('u8p'));
  if(a&&ult!=='sub'){var p=q1('.pantalla.activa');if(p)p._s=0;}
  if(k!==ult){ult=k;CB.toggle('u8-si',!!k);['foto','hoja','cx','nav','sub'].forEach(function(x){CB.toggle('u8-'+x,x===k);});}
  var l=k==='hoja'||k==='foto'?'Volver, cierra esta ventana':k==='sub'?'Volver a '+(NOM[orig]||'Ruta'):'Volver';if(b.getAttribute('aria-label')!==l)b.setAttribute('aria-label',l);}
/* solo se miran las capas (los hijos directos del cuerpo de la página), no el mapa ni lo de adentro: no gasta batería */
function pide(){if(!rq&&D.on)rq=requestAnimationFrame(function(){rq=0;try{ve();}catch(e){console.error(e);}});}
var mo=new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes||[],sigue);});pide();}),VE={attributes:true,attributeFilter:['class','style']};
function sigue(n){if(n.nodeType===1&&n.id!=='u8-v'&&n.id!=='u8-t'&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE'&&n.tagName!=='LINK')mo.observe(n,VE);}
mo.observe(document.body,{childList:true,attributes:true,attributeFilter:['class']});[].forEach.call(document.body.children,sigue);
var on0=null;new MutationObserver(function(){if(on0!==!!D.on){on0=!!D.on;D.modo();}}).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('resize',function(){if(D.on)D.modo();var c=q1('#dz .dz-car');if(c&&c.clientWidth)setTimeout(function(){c.scrollLeft=Math.round(c.scrollLeft/c.clientWidth)*c.clientWidth;},350);});
D.modo();

/* ── el recibo se envía: la hoja entra al sobre, y el sobre solo sale cuando el correo confirma ── */
var CV='cubic-bezier(.2,.8,.2,1)';
function esp(ms){return new Promise(function(r){setTimeout(r,quieto()?Math.min(ms,120):ms);});}
function an(e,k,o){if(!e||quieto()||!e.animate)return Promise.resolve();return e.animate(k,Object.assign({easing:CV,fill:'forwards'},o)).finished.catch(function(){});}
function hora(){var d=new Date(),h=d.getHours();return(h%12||12)+':'+('0'+d.getMinutes()).slice(-2)+(h<12?' a. m.':' p. m.');}
/* z: dónde · d: {folio,cliente,kg,para} · pr(): el envío de verdad · o: {hecho(r), fin(), otra()} */
D.vuelo=function(z,d,pr,o){
  z.innerHTML='<div class="en8" role="status" aria-live="polite"><div class="esc" aria-hidden="true"><i class="ra r1"></i><i class="ra r2"></i><i class="ra r3"></i><div class="so"><i class="fo"></i><div class="ho"><img src="ecovsa-letras-azul.png" alt=""><b>'+E(d.folio)+'</b><i></i><i></i><i class="c"></i><em>'+E(String(d.kg).replace(/ ?kg$/,''))+' kg</em></div><i class="fr"></i><i class="ta"></i><i class="se"><img src="ecovsa-emblema.png" alt=""></i></div><span class="ok"><svg viewBox="0 0 52 52"><path d="M14 27l8.5 8.5L39 18"/></svg></span></div><h2>Enviando el recibo</h2><p>'+E(d.cliente)+'<br>A '+E(d.para)+'</p><div class="dz-bs"></div></div>';
  var r=z.firstChild,q=function(s){return r.querySelector(s);},so=q('.so'),h2=q('h2'),p=q('p'),bs=q('.dz-bs'),vela=z.closest('.dz-velo'),vivo=function(){return r.isConnected&&!(vela&&vela.classList.contains('sale'));};
  function txt(t,s,c){[h2,p].forEach(function(e){e.style.opacity=0;});setTimeout(function(){r.className='en8 '+(c||'')+(c==='bien'?'':' cer');h2.textContent=t;p.innerHTML=s;[h2,p].forEach(function(e){e.style.opacity=1;});},170);}
  function mete(){return an(so,[{opacity:0,transform:'translateY(26px) scale(.94)'},{opacity:1,transform:'none'}],{duration:420})
    .then(function(){return an(q('.ho'),[{transform:'translate(-50%,-96px) rotate(-3deg)',opacity:0},{transform:'translate(-50%,-78px) rotate(-3deg)',opacity:1,offset:.35},{transform:'translate(-50%,-78px)',opacity:1,offset:.55},{transform:'translate(-50%,8px)',opacity:1}],{duration:1050,easing:'cubic-bezier(.45,.05,.3,1)'});})
    .then(function(){r.classList.add('cer');return esp(430);});}
  /* la respuesta se atiende apenas llega, se esté mirando o no */
  function pide(){return pr().then(function(x){x=x||{};x.hr=hora();if(o.hecho)o.hecho(x);if(!vivo())D.aviso('Correo enviado a '+(x.para||d.para)+'.');return{o:x};},function(x){x=x||Error('');x.dudoso=!!D.pendiente(d.folio);if(!vivo())D.aviso(x.dudoso?'No se confirmó si salió el correo del recibo '+d.folio+'.':'No se envió el recibo '+d.folio+'. '+(x.message||''));return{x:x};});}
  function sigue(a){if(!vivo())return;r.classList.remove('esp');return a.o?sale(a.o):falla(a.x);}
  function sale(x){r.classList.add('vue');var W=r.offsetWidth/2+90;
    return an(so,[{transform:'none',opacity:1},{transform:'translate(-22px,10px) rotate(-7deg) scale(.96)',opacity:1,offset:.24,easing:'cubic-bezier(.5,0,.8,.4)'},{transform:'translate('+W*.5+'px,-46px) rotate(-14deg) scale(.72)',opacity:1,offset:.66},{transform:'translate('+W+'px,-120px) rotate(-20deg) scale(.42)',opacity:0}],{duration:980,easing:'ease-out'}).then(function(){
      if(!vivo())return;so.style.visibility='hidden';r.classList.remove('vue');txt('Correo enviado','Salió para <b>'+E(x.para||d.para)+'</b><br>Hoy, '+x.hr,'bien');setTimeout(function(){r.classList.add('ya');},190);return esp(2600).then(function(){if(vivo()&&o.fin)o.fin();});});}
  function falla(x){txt(x.dudoso?'Sin confirmar':'No se envió',x.dudoso?'No sabemos si el correo salió. El recibo sigue guardado. Reintenta: si ya había salido, no se repite.':E(x.message||'El recibo sigue guardado. Intenta otra vez.'),'mal');
    bs.innerHTML='<button class="dz-b pri" data-r="1">'+(x.dudoso?'Reintentar el mismo envío':'Intentar otra vez')+'</button>'+(!x.dudoso&&o.otra?'<button class="dz-b" data-r="2">Cambiar el correo</button>':'');
    an(so,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:360});
    bs.onclick=function(e){var t=e.target.closest('[data-r]');if(!t)return;e.stopPropagation();if(t.dataset.r==='2')return o.otra();bs.innerHTML='';txt('Enviando el recibo',E(d.cliente)+'<br>A '+E(d.para));setTimeout(function(){r.classList.add('esp');},180);Promise.all([pide(),esp(700)]).then(function(a){sigue(a[0]);});};}
  var res=null,pm=pide().then(function(a){res=a;return a;});
  return Promise.all([mete().then(function(){if(!res)r.classList.add('esp');}),pm]).then(function(){return esp(180);}).then(function(){return sigue(res);});};
/* la fila del recibo se marca cuando la lista ya trae «Correo enviado» */
D.llego=function(f){var n=0,t=setInterval(function(){if(++n>40)return clearInterval(t);if(document.querySelector('.dz-velo'))return;var e=[].find.call(document.querySelectorAll('.dz-rl .cf'),function(x){return x.dataset.r===f;});if(e&&/Correo enviado/.test(e.textContent)){clearInterval(t);e.classList.add('en8-ll');}},250);};
})();
