/* 3.253 · «Mis insumos» del conductor: lo que tiene, lo que recoge de la bodega y su firma. Maqueta «Insumos del conductor».
   Su ayudante no tiene usuario: se elige arriba y firma lo suyo en esta misma tablet. Lo consumible es de los dos, con una sola firma; botas y demás, de cada uno.
   Lee api_misInsumos; firma y avisa con api_misInsumosGuardar. La constancia es la misma F-SST-01 de Seguridad y del Inventario. */
(function(){
'use strict';
var D=window.DIA;if(!D||!D.x)return;
var X=D.x,ic=X.ic,E=X.E,pl=X.pl,VER=X.VER,M=window.INS={v:'mis',data:null,q:''};
var K='ecovsa_insumos',KC='ecovsa_insumos_cola',KL='ecovsa_insumos_lista',KV='ecovsa_insumos_con',TALLAS=['S','M','L','XL','XXL'],TOPE=99;
var $i=function(x){return document.getElementById(x);},q1=function(s,r){return(r||document).querySelector(s);},qa=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
function quieto(){return matchMedia('(prefers-reduced-motion:reduce)').matches;}
function yo(){return(USUARIO&&USUARIO.nombre)||'';}
/* quién recoge: M.q vacío es el conductor; si no, el ayudante elegido */
function ayus(){return(M.todo&&M.todo.Q)||[];}
function quien(){var a=M.q&&ayus().filter(function(z){return z.id===M.q;})[0];return a?a.n:yo();}
function pila(n){var p=n.trim().split(/\s+/),L=[yo()].concat(ayus().map(function(a){return a.n;}));return L.filter(function(x){return x.trim().split(/\s+/)[0]===p[0];}).length>1?n:p[0];}
function tu(a,b){return M.q?b.replace('%',E(pila(quien()))):a;}
/* con quién va el conductor hoy: lo último que dijo; si hay un solo ayudante, ese. undefined = falta decirlo */
function con(){if(M.q)return'';var A=ayus(),g=leerLocal(KV,null);if(!A.length)return'';if(g&&g.u===yo()&&(g.id===''||A.some(function(a){return a.id===g.id;})))return g.id;return A.length===1?A[0].id:undefined;}
function otro(){if(M.q)return yo();var k=con(),a=k&&ayus().filter(function(z){return z.id===k;})[0];return a?a.n:'';}
function elige(){var a=M.q&&ayus().filter(function(z){return z.id===M.q;})[0];if(!a)M.q='';M.data=a?Object.assign({},M.todo,a):M.todo;}
function eq(){try{return window.EcovsaApp&&EcovsaApp.esTelefono?(EcovsaApp.esTelefono()?'el teléfono':'la tablet'):Math.min(innerWidth,innerHeight)<600?'el teléfono':'la tablet';}catch(e){return'la tablet';}}
/* «cajas» → «caja», «unidades» → «unidad», «galones» → «galón» */
function uno(t){t=String(t||'').trim().toLowerCase();if(t.length<3||/[^a-záéíóúüñ]/.test(t))return'unidad';if(!/s$/.test(t))return t;return /ones$/.test(t)?t.slice(0,-4)+'ón':/(dad|red|[aeiou][rnl])es$/.test(t)?t.slice(0,-2):t.slice(0,-1);}
function varios(t){t=String(t||'').trim().toLowerCase();if(t.length<3||/[^a-záéíóúüñ]/.test(t))return'unidades';return /s$/.test(t)?t:/ón$/.test(t)?t.slice(0,-2)+'ones':/[aeiouáéó]$/.test(t)?t+'s':t+'es';}
function cu(n,us){return n+' '+(n===1?uno(us):varios(us));}
function fd(f){var d=X.fe(f);return d.getDate()+' '+X.MES[d.getMonth()].slice(0,3)+(f.slice(0,4)!==hoyISO().slice(0,4)?' '+f.slice(0,4):'');}
function cuando(f){return f===hoyISO()?'hoy':'el '+fd(f);}
function lista(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' y '+L[L.length-1];}
function min(s){return s.charAt(0).toLowerCase()+s.slice(1);}

/* lo que se va marcando queda en el equipo: cerrar la app no lo pierde */
var S=null;
function KP(){return K+(M.q?'_'+M.q:'');}
function mia(){return S&&S.f===hoyISO()&&S.u===yo()&&(S.p||'')===M.q;}
function limpio(){return{f:hoyISO(),u:yo(),p:M.q,q:{},t:{},rq:''};}
function lee(){if(!mia()){S=leerLocal(KP(),null);if(!mia())S=limpio();}return S;}
function guarda(){guardarLocal(KP(),S);}
function etiqueta(){return'I'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function cola(){return leerLocal(KC,[])||[];}
function mias(){return cola().filter(function(c){return c.u===yo();});}
function sinEnviar(){return mias().filter(function(c){return !c.img;});}
function suyas(q){return sinEnviar().filter(function(c){return(c.p||'')===(q===undefined?M.q:q);});}
function ins(id){return((M.data&&M.data.I)||[]).filter(function(i){return i.id===id;})[0];}
/* lo que ya se llevó sin señal todavía no lo ha restado el servidor */
function hay(i){return Math.max(0,sinEnviar().reduce(function(n,c){return c.d.items.reduce(function(a,x){return x.i===i.id?a-x.q:a;},n);},i.hay));}
function lleva(){return((M.data&&M.data.I)||[]).filter(function(i){return S.q[i.id]>0;});}
function ult(i){var l=i.l,f=i.eq?sinEnviar():suyas();f.forEach(function(c){c.d.items.forEach(function(x){if(x.i===i.id)l={q:x.q,f:c.d.fecha,de:(c.p||'')===M.q?'':c.pn||c.u};});});return l;}

/* ══ EL SERVIDOR ══ */
/* la última lista queda en el equipo, para abrir sin señal */
function tiene(r){M.todo=r;elige();M.vieja='';guardarLocal(KL,{u:yo(),f:hoyISO(),h:ahoraHM(),r:r});}
function dia(f,n){var d=X.fe(f);d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
function pone(r){tiene(r);M.mal='';ajusta();}
function ajusta(){lee();Object.keys(S.q).forEach(function(k){var i=ins(k);if(!i)delete S.q[k];else S.q[k]=Math.min(S.q[k],hay(i));if(!S.q[k])delete S.q[k];});guarda();}
function carga(){if(M.vuelo)return;M.vuelo=true;
  google.script.run.withSuccessHandler(function(r){M.vuelo=false;if(!r||!r.ok){M.mal=(r&&r.error)||'No se pudo abrir.';if(D.v==='insumos'&&!M.data)pinta(1);return;}pone(r);envia();if(D.v==='insumos'&&M.v!=='ok'&&!F)pinta(1);})
   .withFailureHandler(function(){M.vuelo=false;if(M.data)return;var l=leerLocal(KL,null);if(l&&l.r&&l.u===yo()&&l.f>=dia(hoyISO(),-7)){pone(l.r);guardarLocal(KL,l);M.vieja=l;if(D.v==='insumos')pinta(1);return;}M.mal='Sin señal, y '+eq()+' todavía no tiene tu lista. Ábrela una vez con señal y después funciona sin ella.';if(D.v==='insumos')pinta(1);}).api_misInsumos(PIN);}
function manda(d,ok,mal){google.script.run.withSuccessHandler(function(r){r&&r.ok?ok(r):mal((r&&r.error)||'No se pudo guardar.',false,r);}).withFailureHandler(function(e){var red=!e||e.reintentable||e.mantenimiento||!e.message;mal(red?'Sin señal.':e.message,!!red);}).api_misInsumosGuardar(PIN,'firmar',d);}

/* ══ PINTAR ══ */
VER.insumos=function(suave){if(!suave){M.v='mis';M.q='';if(M.todo)elige();M.res=null;M.nota='';carga();}lee();pinta(suave);};
function pinta(suave){if(D.v!=='insumos')return;lee();var h=!M.data?espera():M.v==='rec'?recoge():M.v==='ok'&&M.res?listo():mis();X.pon(h,suave);$i('dz').onclick=clic;}
function ve(v){M.v=v;$i('dz')._h='';pinta();}
function cab(t,s){return '<div class="in-cab zi"><button class="dz-b ico in-v" data-x="atras" aria-label="Volver">'+ic('atras',22)+'</button><div><h2>'+t+'</h2>'+(s?'<p>'+s+'</p>':'')+'</div></div>';}
/* ── quién recoge ── */
function gente(){var A=ayus();if(!A.length)return'';return '<div class="in-pe zi" role="group" aria-label="Quién recoge">'+[{id:'',n:yo(),E:M.todo.E}].concat(A).map(function(a){var d=devuelta(a,suyas(a.id));return '<button data-q="'+E(a.id)+'" aria-pressed="'+(a.id===M.q)+'"><b>'+E(pila(a.n))+'</b><small'+(d?' class="er"':'')+'>'+(d?'Constancia devuelta':a.id?'Ayudante':'Tú')+'</small></button>';}).join('')+'</div>';}
function cambia(q){if(q===M.q)return;M.q=q;elige();ajusta();M.nota='';ve(M.data.falta?'mis':M.v);}
function espera(){return cab('Mis insumos','')+'<div class="in-uno"><section class="dz-c zi in-ce">'+(M.mal?'<h3>'+E(M.mal)+'</h3><button class="dz-b pri" data-x="reint">Volver a intentar</button>':'<p>Abriendo tu lista</p>')+'</section></div>';}

/* ── 1 · lo que tiene ── */
function estado(i){var l=ult(i),h=hoyISO();if(l&&l.f===h)return['ok','Recién recogido'];if(i.av)return['oj','Avisado a Logística'];if(!i.r)return null;return i.r<=h?['oj',tu('Ya te toca','Ya le toca')]:['','Hasta el '+fd(i.r)];}
/* la que Logística devolvió se avisa una semana, o hasta que firme otra vez algo de eso */
function devuelta(r,P){var de=function(e){return e.it.concat(e.as).map(function(x){return x.n;});},otra=function(A,B){return A.some(function(n){return B.indexOf(n)>=0;});};
  return r.E.filter(function(e){return e.an&&e.an.dev&&e.an.f>=dia(hoyISO(),-7)&&!r.E.some(function(z){return !z.an&&z.id>e.id&&otra(de(z),de(e));})&&!P.some(function(c){return otra(c.n,de(e));});})[0];}
function mis(){var r=M.data,P=suyas(),no=!!r.falta,dev=devuelta(r,P);
  var av=(M.vieja?'<section class="dz-c zi in-av"><p><b>Sin señal.</b> Esta es la lista '+(M.vieja.f===hoyISO()?'de las '+X.hr(M.vieja.h).replace(/\.$/,''):'del '+fd(M.vieja.f))+(no?'.':'. Se puede recoger y firmar igual.')+'</p></section>':'')+(no?'<section class="dz-c zi in-av"><p>'+E(r.dice)+'</p></section>':'')+(dev?'<section class="dz-c zi in-av"><p><b>Logística devolvió '+tu('tu constancia','la constancia de %')+' '+E(dev.num)+'.</b> '+E(dev.an.mot)+'. '+tu('Recoge otra vez y firma lo que de verdad te llevas.','% recoge otra vez y firma lo que de verdad se lleva.')+'</p></section>':'');
  var fila=function(i){var l=ult(i),s=estado(i),b=!i.av&&!(l&&l.f===hoyISO());return '<div class="in-r"><div><b>'+E(i.n)+'</b><small>'+(l?E(cu(l.q,i.us))+', '+cuando(l.f)+(l.de?', lo recogió '+E(pila(l.de)):''):tu('Todavía no has recogido','Todavía no ha recogido'))+'</small></div>'+(s?'<span class="in-tg '+s[0]+'">'+s[1]+'</span>':'')+(b?'<button class="dz-b ch" data-poco="'+E(i.id)+'" aria-label="Me queda poco de '+E(i.n)+'">Me queda poco</button>':'')+'</div>';};
  var con=P.slice().reverse().map(function(c){return '<div class="in-r"><div><b>Firmada, sin enviar</b><small>'+E(X.May(cuando(c.d.fecha)))+' a las '+X.hr(c.d.hora)+': '+E(lista(c.n.map(min)))+'</small>'+(c.err?'<small class="er">'+E(c.err)+'</small>':'<small>Sale sola cuando vuelva la señal.</small>')+'</div><button class="dz-b ch" data-x="envia">Enviar</button></div>';}).join('')+
    r.E.map(function(e){var n=e.it.concat(e.as).map(function(x){return min(x.n);});return '<button class="in-r in-co" data-ver="'+E(e.id)+'"><div><b>'+E(e.num)+'</b><small>'+E(X.May(cuando(e.f)))+(e.h?' a las '+X.hr(e.h):'')+': '+E(lista(n))+'</small></div><span class="in-tg '+(e.an?'ma':e.cf?'':'ok')+'">'+(e.an?'Anulada':e.cf?'Por confirmar':'Confirmada')+'</span>'+ic('der',18)+'</button>';}).join('');
  return cab('Mis insumos',tu('Lo que tienes y cuándo te toca','Lo que tiene % y cuándo le toca'))+gente()+'<div class="dz-2 in-2"><div class="col">'+av+'<section class="dz-c zi in-l">'+(r.I.length?r.I.map(fila).join(''):'<div class="in-r"><div><b>La bodega todavía no tiene insumos para entregar</b><small>Logística los agrega en el Inventario.</small></div></div>')+'</section></div>'+
    '<div class="col"><button class="dz-b pri gr zi in-ya" data-x="rec"'+(no||!r.I.length?' disabled':'')+'>'+ic('caja',24)+tu('Recoger insumos','Recoge %')+'</button><div class="dz-gr zi">'+tu('Lo que has firmado','Lo que % firmó aquí')+'</div><section class="dz-c zi in-l">'+(con||'<div class="in-r"><div><small>'+tu('Cuando firmes, tus constancias quedan aquí.','Cuando firme, sus constancias quedan aquí.')+'</small></div></div>')+'</section></div></div>';}

/* ── 2 · lo que recoge ── */
function renglon(i){var n=S.q[i.id]||0,h=hay(i);var T=talla(i).split(' y ');return '<div class="in-r in-q'+(n?' si':'')+'" data-i="'+E(i.id)+'"><div><b>'+E(i.n)+'</b><small></small></div><span class="in-mm"><button data-m="-1" aria-label="Menos '+E(i.n)+'">−</button><output aria-live="polite">'+n+'</output><button data-m="1" aria-label="Más '+E(i.n)+'">+</button></span>'+(i.ta?'<div class="in-ta"'+(n?'':' hidden')+'><span>'+(i.eq&&otro()?'Tallas de los dos':'Talla')+'</span>'+TALLAS.map(function(t){return '<button data-t="'+t+'" aria-pressed="'+(T.indexOf(t)>=0)+'">'+t+'</button>';}).join('')+'</div>':'')+'</div>';}
/* lo de los dos puede llevar dos tallas; si va solo o es de cada uno, una */
function talla(i){var t=S.t[i.id]==='-'?'':S.t[i.id]||i.talla||'';return i.eq&&otro()?t:t.split(' y ')[0];}
/* los dos del equipo: con quién va el conductor. Si recoge el ayudante, ya se sabe */
function van(){if(M.q||!ayus().length)return'';var k=con();return '<div class="in-va"><span>¿Con quién vas?</span>'+ayus().map(function(a){return '<button data-va="'+E(a.id)+'" aria-pressed="'+(a.id===k)+'">'+E(pila(a.n))+'</button>';}).join('')+'<button data-va="" aria-pressed="'+(k==='')+'">Voy solo</button></div>';}
function recoge(){var I=M.data.I,g=function(k,t,x){var L=I.filter(function(i){return !!i.eq===k;}).sort(function(a,b){return a.t===b.t?0:a.t==='e'?-1:1;});return L.length?'<div class="col"><div class="dz-gr zi">'+t+'</div><section class="dz-c zi in-l">'+x+L.map(renglon).join('')+'</section></div>':'';},o=otro();
  D.tras=function(z){qa('.in-q',z).forEach(pon1);pie();};
  return cab(tu('¿Qué recogiste?','¿Qué recogió %?'),'Toca + por cada caja, par, unidad o galón')+gente()+(M.nota?'<section class="dz-c zi in-av" role="alert"><p>'+E(M.nota)+'</p></section>':'')+'<div class="dz-2 in-2">'+g(true,o?'Consumibles, para '+tu('ti',E(pila(quien())))+' y '+E(pila(o)):'Consumibles',van())+g(false,tu('Solo para ti','Solo para %'),'')+'</div><div class="in-pie"><p role="status"></p><button class="dz-b pri gr" data-x="fir"></button></div>';}
function pon1(r){var i=ins(r.dataset.i),n=S.q[i.id]||0,h=hay(i);r.classList.toggle('si',n>0);q1('output',r).textContent=n;q1('small',r).textContent=!h?'No queda en la bodega':n>=h?'Es todo lo que hay':'Por '+uno(i.us)+', hay '+h;q1('[data-m="-1"]',r).disabled=!n;q1('[data-m="1"]',r).disabled=n>=Math.min(h,TOPE);var t=q1('.in-ta',r);if(t)t.hidden=!n;}
function pie(){var p=q1('.in-pie');if(!p)return;var L=lleva(),s=L.filter(function(i){return i.ta&&!talla(i);})[0],v=con()===undefined&&L.some(function(i){return i.eq;}),b=q1('button',p);q1('p',p).textContent=L.length?pl(L.length,'insumo','insumos'):'Nada todavía';b.disabled=!L.length||!!s||v;b.textContent=v?'Di con quién vas':s?'Falta la talla':'Revisar y firmar';}

/* ── 3 · la firma ── */
var F=null;
function firma(){var L=lleva();if(!L.length)return;if(!S.rq){S.rq=etiqueta();guarda();}F={s:[],a:null};
  var ep=L.some(function(i){return i.t==='e';}),C=window.EPPA?(ep?EPPA.compromisos:EPPA.aseo):[],o=L.some(function(i){return i.eq;})?otro():'',v=document.createElement('div');v.id='cx-f';v.className='cx pl-f in-f';
  v.innerHTML='<header><button class="cx-x" data-f="no" aria-label="Volver">'+ic('atras',22)+'</button><div><h2>Firma lo que recibiste</h2><p>'+E(quien())+', '+E(fd(hoyISO()))+'</p></div></header><div class="cx-b q-fi"><section class="q-iz zi"><ul class="q-lo">'+L.map(function(i){return '<li><span><b>'+E(i.n)+'</b>'+(i.ta||i.eq&&o?'<small>'+(i.eq&&o?'Para '+E(pila(quien()))+' y '+E(pila(o)):'')+(i.ta?(i.eq&&o?', talla ':'Talla ')+E(talla(i)):'')+'</small>':'')+'</span><em>'+E(cu(S.q[i.id],i.us))+'</em></li>';}).join('')+'</ul>'+
    (C.length?'<details><summary>Lo que declaras al firmar</summary><ol>'+C.map(function(c){return '<li>'+c+'</li>';}).join('')+'</ol></details>':'')+'</section><section class="q-pd zi"><canvas aria-label="Espacio para firmar"></canvas><span class="q-gu">Firma aquí, '+E(pila(quien()))+'</span><i class="q-ra"></i><div class="q-ar"><button class="dz-b" data-f="des" disabled>'+ic('vuelve')+'Deshacer</button><button class="dz-b" data-f="lim" disabled>Borrar</button></div></section></div><footer><p class="pl-pf" role="status"></p><button class="dz-b pri" data-f="ok"></button></footer>';
  var ya=$i('cx-f');if(ya)ya.remove();document.body.appendChild(v);qa('.zi',v).forEach(function(e,i){e.style.setProperty('--i',i);});
  var c=q1('canvas',v),pt=function(e){var r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];};F.cv=c;F.mide=function(){var r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);if(!r.width||!F)return;c.width=r.width*d;c.height=r.height*d;trazo();};setTimeout(function(){if(F)F.mide();},20);
  c.onpointerdown=function(e){if(!F||F.env)return;e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(x){}F.a=[pt(e)];F.s.push(F.a);F.mal='';trazo();est();};c.onpointermove=function(e){if(!F||!F.a)return;var L=e.getCoalescedEvents?e.getCoalescedEvents():[];(L.length?L:[e]).forEach(function(x){F.a.push(pt(x));});trazo();};c.onpointerup=c.onpointercancel=function(){if(F){F.a=null;est();}};
  v.onclick=function(e){var b=e.target.closest('[data-f]');if(!F||F.env||!b||b.disabled)return;var a=b.dataset.f;if(a==='no')return cierraF();if(a==='des')F.s.pop();if(a==='lim')F.s=[];if(a==='ok')return firmar();trazo();est();};est();}
function cierraF(ya){F=null;var v=$i('cx-f');if(!v||!v.classList.contains('in-f'))return;if(ya||quieto())return v.remove();v.classList.add('sale');setTimeout(function(){v.remove();},190);}
/* un toque suelto no es una firma */
function largo(){var r=F.cv.height/(F.cv.width||1);return F.s.reduce(function(s,a){for(var k=1;k<a.length;k++)s+=Math.hypot(a[k][0]-a[k-1][0],(a[k][1]-a[k-1][1])*r);return s;},0);}
function est(){var v=$i('cx-f');if(!v||!F)return;var n=F.s.length,si=n&&largo()>.2,b=q1('[data-f=ok]',v),p=q1('.pl-pf',v);qa('.q-ar button',v).forEach(function(x){x.disabled=!n||F.env;});q1('.q-pd',v).classList.toggle('si',n>0);b.disabled=!si||!!F.env;b.textContent=F.env?'Guardando':si?'Firmar recibido':n?'Sigue firmando':'Falta tu firma';
  p.classList.toggle('er',!!F.mal);p.textContent=F.mal||'Al firmar confirmas que lo recibiste en buen estado, que sabes usarlo y que avisarás si se daña o se acaba.';}
function pasa(g,w,h,T){g.strokeStyle=g.fillStyle='#0F3B66';g.lineCap=g.lineJoin='round';T.forEach(function(a){var q=a.map(function(p){return[p[0]*w,p[1]*h];});g.beginPath();if(q.length<3){g.arc(q[0][0],q[0][1],g.lineWidth*.7,0,7);g.fill();return;}g.moveTo(q[0][0],q[0][1]);for(var k=1;k<q.length-1;k++)g.quadraticCurveTo(q[k][0],q[k][1],(q[k][0]+q[k+1][0])/2,(q[k][1]+q[k+1][1])/2);g.stroke();});}
function trazo(){var c=F.cv,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.lineWidth=3*Math.min(devicePixelRatio||1,2.5);pasa(g,c.width,c.height,F.s);}
/* recortada a lo firmado, en 600 × 200 sobre blanco: lo mismo que guardan los recibos */
function imagen(){var w=F.cv.width||600,h=F.cv.height||200,Q=[],R=[];F.s.forEach(function(a){a.forEach(function(p){Q.push(p[0]*w);R.push(p[1]*h);});});var x0=Math.min.apply(null,Q),y0=Math.min.apply(null,R),bw=Math.max(40,Math.max.apply(null,Q)-x0),bh=Math.max(20,Math.max.apply(null,R)-y0),k=Math.min(560/bw,168/bh),o=document.createElement('canvas');o.width=600;o.height=200;var g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,600,200);g.lineWidth=5;pasa(g,1,1,F.s.map(function(a){return a.map(function(p){return[(p[0]*w-x0)*k+(600-bw*k)/2,(p[1]*h-y0)*k+(200-bh*k)/2];});}));return o.toDataURL('image/png');}
function firmar(){var L=lleva(),c={id:S.rq,u:yo(),p:M.q,pn:quien(),n:L.map(function(i){return i.n;}),d:{p:M.q,co:con()||'',reqId:S.rq,items:L.map(function(i){return{i:i.id,q:S.q[i.id],t:i.ta?talla(i):''};}),firma:imagen(),fecha:hoyISO(),hora:ahoraHM()}};
  F.env=true;F.mal='';est();
  manda(c.d,function(r){fin(c,r);},function(er,red,r){
    if(red){c.d.cola=1;var C=cola();C.push(c);guardarLocal(KC,C);fin(c,null);arma();return;}
    if(r&&r.recarga&&r.vista){cierraF(1);S.rq='';pone(r.vista);M.nota=er;ve('rec');return;}
    if(!F)return;F.env=false;F.mal=er;est();});}
/* r = null: quedó firmada en el equipo */
function fin(c,r){if(r&&r.almacenError){c.img=1;var C=cola();C.push(c);guardarLocal(KC,C);arma();}S=limpio();guarda();M.nota='';M.res={c:c,r:r};if(r&&r.vista)tiene(r.vista);cierraF();ve('ok');}

/* ── 4 · listo ── */
function listo(){var x=M.res,r=x.r;return '<div class="in-uno in-ok"><section class="dz-c zi in-ce">'+(r?'<span class="q-ck"><svg viewBox="0 0 52 52"><path d="M14 27l8.5 8.5L39 18"/></svg></span>':'<span class="q-ck rl">'+ic('reloj',40)+'</span>')+'<h2>'+(r?'Recibido y firmado':'Firmado y guardado en '+eq())+'</h2><p>'+(r?'Constancia <b>'+E(r.num)+'</b>'+(M.q?' de '+E(pila(quien())):'')+'. Ya se restó de la bodega. Logística la confirma.':x.c.err?'No ha salido. '+E(x.c.err):'Sale sola cuando vuelva la señal, y su número aparece en Mis insumos.')+'</p><div class="dz-bs">'+(r?'<button class="dz-b" data-ver="'+E(r.id)+'">'+ic('recibo',20)+'Ver la constancia</button>':'<button class="dz-b" data-x="envia">Enviar ahora</button>')+'<button class="dz-b pri" data-x="mis">Mis insumos</button></div></section></div>';}

/* ── la hoja, con su firma ── */
function hoja(id){var e=(M.data&&M.data.E||[]).filter(function(z){return z.id===id;})[0],corto=e?'<div class="dz-c in-l">'+e.it.concat(e.as).map(function(x){return '<div class="in-r"><div><b>'+E(x.n)+'</b>'+(x.t?'<small>Talla '+E(x.t)+'</small>':'')+'</div><em>'+E(cu(x.q,x.us))+'</em></div>';}).join('')+'</div>':'';
  var t=e?e.num:'Constancia',h=function(c){return '<div class="dz-en in-ho"><h2>'+E(t)+'</h2>'+c+'</div>';};
  D.hoja(h('<p>Abriendo la constancia</p>'),'Constancia '+t);var pone=function(c){var z=q1('.dz-velo:not(.sale) .in-ho');if(z)z.outerHTML=h(c);};
  google.script.run.withSuccessHandler(function(r){if(!r||!r.ok)return pone('<p>'+E((r&&r.error)||'No se pudo abrir.')+'</p>'+corto);if(!window.EPPA)return pone(corto);EPPA.estilo();pone('<div class="in-doc">'+EPPA.hoja(r)+'</div>');}).withFailureHandler(function(){pone('<p>Sin señal. La hoja con tu firma se abre cuando vuelva.</p>'+corto);}).api_misInsumosVer(PIN,id);}

/* ── sin señal: la cola sale sola ── */
function arma(){clearTimeout(M.t);if(cola().length)M.t=setTimeout(function(){envia();},(M.cada||30000)*((mias()[0]||{}).err?10:1));}
function envia(mano){var c=mias()[0];if(!c||!PIN)return arma();if(M.env)return;M.env=true;
  manda(c.d,function(r){M.env=false;if(!r.almacenError)guardarLocal(KC,cola().filter(function(x){return x.id!==c.id;}));if(r.vista)tiene(r.vista);if(!c.img)D.aviso('Constancia '+r.num+(c.p?' de '+(c.pn||''):'')+' enviada');if(r.almacenError){var C=cola();C.forEach(function(x){if(x.id===c.id)x.img=1;});C.push(C.splice(C.map(function(x){return x.id;}).indexOf(c.id),1)[0]);guardarLocal(KC,C);}
      if(M.res&&M.res.c.id===c.id)M.res.r=r;repinta();if(r.almacenError)arma();else if(mias().length)envia();else if(!r.vista)carga();},
   function(er,red){M.env=false;var C=cola(),k=C.map(function(x){return x.id;}).indexOf(c.id),y=red?'':er;if(k>=0&&(C[k].err||'')!==y){C[k].err=y;C.push(C.splice(k,1)[0]);guardarLocal(KC,C);if(M.res&&M.res.c.id===c.id)M.res.c.err=y;repinta();}if(mano)D.aviso(red?'Todavía no hay señal. Tu firma sigue guardada.':'Todavía no sale. Tu firma sigue guardada.');arma();});}
function repinta(){if(D.v==='insumos'&&M.v!=='rec'&&!F)pinta(1);}
addEventListener('online',function(){setTimeout(function(){envia();},900);});

/* ══ TOQUES ══ */
function clic(e){var t=e.target,b=t.closest('[data-m]'),r=t.closest('.in-q');
  if(b&&r){if(b.disabled)return;var i=ins(r.dataset.i),n=Math.max(0,Math.min(hay(i),TOPE,(S.q[i.id]||0)+Number(b.dataset.m)));if(n)S.q[i.id]=n;else delete S.q[i.id];S.rq='';guarda();pon1(r);pie();return;}
  if((b=t.closest('[data-t]'))&&r){var it=ins(r.dataset.i),T=it.eq&&otro()?talla(it).split(' y ').filter(Boolean):[],k=T.indexOf(b.dataset.t);if(k>=0)T.splice(k,1);else T.push(b.dataset.t);T=T.slice(-2).sort(function(x,y){return TALLAS.indexOf(x)-TALLAS.indexOf(y);});S.t[it.id]=T.join(' y ')||'-';S.rq='';guarda();qa('[data-t]',r).forEach(function(x){x.setAttribute('aria-pressed',T.indexOf(x.dataset.t)>=0);});pie();return;}
  if((b=t.closest('[data-va]'))){guardarLocal(KV,{u:yo(),id:b.dataset.va});S.rq='';guarda();$i('dz')._h='';pinta(1);return;}
  if((b=t.closest('[data-q]')))return cambia(b.dataset.q);
  if((b=t.closest('[data-poco]')))return poco(b);
  if((b=t.closest('[data-ver]')))return hoja(b.dataset.ver);
  if(!(b=t.closest('[data-x]'))||b.disabled)return;var x=b.dataset.x;
  if(x==='atras')atras();if(x==='reint'){M.mal='';pinta(1);carga();}if(x==='rec'){M.nota='';ve('rec');}if(x==='fir')firma();if(x==='mis'){M.res=null;ve('mis');}if(x==='envia')envia(1);}
function poco(b){var id=b.dataset.poco;b.disabled=true;b.textContent='Avisando';google.script.run.withSuccessHandler(function(r){if(r&&r.ok){if(r.vista)tiene(r.vista);else ins(id).av=hoyISO();D.aviso(tu('Logística ya sabe que te queda poco.','Logística ya sabe que a % le queda poco.'));}else D.aviso((r&&r.error)||'No se pudo avisar.');repinta();}).withFailureHandler(function(){D.aviso('Sin señal. Avisa otra vez cuando vuelva.');$i('dz')._h='';repinta();}).api_misInsumosGuardar(PIN,'poco',{i:id,p:M.q});}
function atras(){if(M.v==='mis')return D.ir('mas');M.res=null;M.nota='';ve('mis');}

/* ══ ENGANCHES ══ */
var hc0=D.hayCx,ac0=D.atrasCx,cc0=D.cierraCx,ea0=window.ecoAtras;
D.hayCx=function(){return F?'f':hc0?hc0.apply(this,arguments):'';};D.atrasCx=function(){if(F){if(!F.env)cierraF();return true;}return ac0?ac0.apply(this,arguments):false;};D.cierraCx=function(){if(F)cierraF(1);return cc0?cc0.apply(this,arguments):undefined;};
/* «atrás» del equipo: un paso dentro de Mis insumos, y de ahí a Más */
window.ecoAtras=function(){try{if(D.on&&D.v==='insumos'&&!F&&!q1('.dz-velo:not(.sale)')&&!q1('.hoja-velo.ver')){atras();return true;}}catch(e){console.error(e);}return ea0?ea0.apply(this,arguments):false;};
addEventListener('resize',function(){if(F&&F.mide)setTimeout(function(){if(F)F.mide();},120);});
M.pendientes=function(){try{return sinEnviar().length;}catch(e){return 0;}};M.envia=envia;M.carga=carga;M.cola=cola;arma();
})();
