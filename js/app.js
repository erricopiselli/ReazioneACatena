// ═══ AVVIO E DISEGNO ═══
var app=document.getElementById('app'),LUOGO='home',DEV='',STATO='',PREC={},NUM={},FXC=0,MKEY='';
try{DEV=localStorage.getItem('rac_dev')||'';}catch(e){}
var RP=(location.search.match(/[?&]r=([A-Z0-9]{4,8})/i)||[])[1],DP=(location.search.match(/[?&]dev=(tv|phone|pc|cast)/)||[])[1];
if(RP)VISTA.tipo='tel';

function pagina(){
  if(!G){
    if(RP)return '<main><section class="st centro">'+logo()+'<p class="nota">'+esc(STATO||'Mi collego alla TV…')+'</p></section></main>';
    if(LUOGO==='home'){var g=salvata();return '<main><section class="st centro home">'+logo()+'<p class="motto">Una parola tira l’altra</p>'+B('@inizia',null,'Inizia','pri gran')+(g?B('@riprendi',null,'Riprendi la puntata<small>'+esc((g.t[0].n||'Squadra Arancio')+' '+g.t[0].p+' – '+g.t[1].p+' '+(g.t[1].n||'Squadra Blu'))+'</small>','sec'):'')+'</section></main>';}
    if(LUOGO==='dove'){var o=[['cast','📺📱','TV e telefono','la TV fa lo studio, il telefono la regia'],['phone','📱','Solo telefono','o tablet: si gioca su questo schermo'],['tv','📺','Solo TV','con le frecce del telecomando'],['pc','💻','Computer','mouse o tastiera']];
      if(/claude/.test(location.hostname))o.shift();   // nell'anteprima il collegamento TV-telefono non è permesso
      return '<main><section class="st centro"><h1>Dove giocate?</h1><div class="dove">'+o.map(function(x){return B('@dove',x[0],'<i>'+x[1]+'</i>'+x[2]+'<small>'+x[3]+'</small>','sec'+(DEV===x[0]?' scelto':''));}).join('')+'</div></section></main>';}
    if(LUOGO==='link')return '<main><section class="st centro"><h1>Collega il telefono</h1><div class="qrb"><div class="qr">'+(window.qrcode?qrSVG(indirizzo()):'')+'</div><div><p>Inquadra il codice con la fotocamera.<br>Il telefono diventa la regia del conduttore.</p><p class="cod">'+RCODE+'</p><p class="nota">'+esc(STATO||'Preparo il collegamento…')+'</p></div></div>'+B('@senza',null,'Continua senza telefono','lieve')+'</section></main>';
  }
  VISTA.tipo=RP?'tel':(DEV==='cast'&&NTEL>0)?'tv':'solo';
  var t=VISTA.tipo,barra='<div class="barra">'+(t==='tel'&&STATO!=='ok'?'<span class="avv">'+esc(STATO)+'</span>':'')+
    (DEV==='cast'&&!RP&&!NTEL?B('@qr',null,'📱 Collega il telefono · '+RCODE,'mini lieve'):'')+(t==='tel'&&(G.man===2&&!duello()||VISTA.ruolo==='sugg')?B('@ruolo',null,VISTA.ruolo==='regia'?'🤫 Dallo a chi suggerisce':'🎙 Regia','mini lieve'):'')+(t!=='tv'?B('@menu',null,'🎛 Regia','mini lieve'):'')+'</div>';
  if(t==='tel'&&VISTA.ruolo==='sugg')return '<main class="v-tel">'+suggeritore()+'</main>'+pausa();
  if(G.scr==='setup')return t==='tv'?'<main class="v-tv">'+pubblico()+'</main>':barra+'<main>'+moduli()+'</main>'+menu();
  return tabellone()+(t==='tv'?'':barra)+'<main class="v-'+t+'">'+pubblico()+'</main>'+(t==='tv'?'':comandi())+pausa()+menu();
}
function pausa(){return G.pause&&!VISTA.menu?'<div class="velo pz"><div><h1>Pausa</h1>'+(VISTA.tipo==='tv'?'<p class="nota">'+(DEV==='cast'?'Riprendete dal telefono':'')+'</p>':B('pausa',null,'▶ Riprendi la partita','pri gran'))+'</div></div>':'';}

// Se si sta scrivendo, il campo resta al suo posto (altrimenti iPhone chiude la tastiera a ogni aggiornamento)
var ULTHTML='';
function trapianta(html){
  ULTHTML=html;var a=document.activeElement;if(!a||a.tagName!=='INPUT'||!app.contains(a))return false;
  var n=document.createElement('div');n.innerHTML=html;
  var b=n.querySelector(a.dataset.p?'[data-p="'+a.dataset.p+'"]':'[data-in]');if(!b||b.disabled)return false;
  function via(x,r){var l=[];while(x!==r){l.unshift(x);x=x.parentNode;}return l;}
  var A=via(a,app),N=via(b,n);if(A.length!==N.length||A.some(function(x,i){return x.tagName!==N[i].tagName;}))return false;
  var v=app,w=n;
  A.forEach(function(x,i){
    var y=N[i];[].slice.call(v.childNodes).forEach(function(c){if(c!==x)v.removeChild(c);});
    var prima=true;[].slice.call(w.childNodes).forEach(function(c){if(c===y){prima=false;return;}if(prima)v.insertBefore(c,x);else v.appendChild(c);});
    if(x!==a){x.className=y.className;}
    v=x;w=y;
  });
  return true;
}
function disegna(){
  var a=document.activeElement,fk=a&&app.contains(a)?(a.dataset.p||a.dataset.in||(a.dataset.a?a.dataset.a+(a.dataset.v||''):'')):'',val=a&&a.tagName==='INPUT'?a.value:null,ss=val!==null?a.selectionStart:0;
  var me=document.querySelector('.menu'),my=me?me.scrollTop:0;
  document.body.dataset.man=G?(G.scr==='setup'?'s':G.scr==='end'?'v':G.scr==='spareggio'?1:G.man):'s';
  document.body.className='v-'+VISTA.tipo+(G?' in-'+G.scr:'');
  if(!trapianta(pagina()))app.innerHTML=ULTHTML;
  me=document.querySelector('.menu');if(me)me.scrollTop=my;
  adatta();
  // anima solo ciò che è comparso adesso
  var ora={};app.querySelectorAll('[data-an]').forEach(function(e){var k=e.dataset.an;if(!k)return;ora[k]=1;if(!PREC[k])e.classList.add('entra');});PREC=ora;
  // i numeri salgono e scendono
  app.querySelectorAll('[data-num]').forEach(function(e){var k=e.dataset.num,n=+e.textContent,p=NUM[k];NUM[k]=n;if(p!==undefined&&p!==n)scorri(e,p,n,k);});
  if(fk){var f=[].filter.call(app.querySelectorAll('button,input'),function(e){return (e.dataset.p||e.dataset.in||(e.dataset.a||'')+(e.dataset.v||''))===fk&&!e.disabled;})[0];
    if(f&&f!==document.activeElement){try{f.focus({preventScroll:true});}catch(e){}if(val!==null&&f.tagName==='INPUT'){f.value=val;try{f.setSelectionRange(ss,ss);}catch(e){}}}}
  if((!document.activeElement||document.activeElement===document.body)&&(DEV==='tv'||DEV==='pc'||(DEV==='cast'&&!RP))){var b=app.querySelector('.menu .pri,.velo .pri')||app.querySelector('.pri:not(:disabled),.scelto,.op:not(:disabled),.dock button:not(:disabled)');if(b)try{b.focus({preventScroll:true});}catch(e){}}
  battito();musica();
}
// Le parole lunghe si rimpiccioliscono quanto basta per stare dentro il pannello, punte comprese
function adatta(){
  app.querySelectorAll('.pan').forEach(function(p){
    var t=p.querySelector('.tx');if(!t)return;t.style.fontSize='';
    var em=parseFloat(getComputedStyle(p).fontSize),largo=p.clientWidth-em*2.1,w=t.offsetWidth;
    if(w>largo&&largo>0)t.style.fontSize=Math.max(.35,largo/w*.99)+'em';
  });
}
window.addEventListener('resize',adatta);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(adatta);
function scorri(e,p,n,k){
  e.classList.add(n>p?'su':'giu');var t0=null;
  function f(t){if(t0===null)t0=t;var x=Math.min(1,(t-t0)/700);if(!e.isConnected)return;e.textContent=Math.round(p+(n-p)*(1-Math.pow(1-x,3)));if(x<1)requestAnimationFrame(f);}
  e.textContent=p;requestAnimationFrame(f);
}
var ULT=-1;
function battito(){
  if(!G||!G.tm)return;var l=tmLeft(),s=Math.ceil(l);
  document.querySelectorAll('[data-tm]').forEach(function(e){e.textContent=s;});
  document.querySelectorAll('[data-ring]').forEach(function(e){e.classList.toggle('corto',l<=10);e.querySelector('.p').style.strokeDashoffset=100-100*l/G.tm.len;});
  if(s!==ULT){ULT=s;if(!RP&&G.tm.run&&s<=5&&s>0)sfx('bip');}
}
setInterval(function(){if(!RP)tmCheck();battito();},100);
function musica(){          // tensione di sottofondo: sulla TV, mai sul telefono-regia
  if(RP)return;var k='';
  if(G&&!G.pause&&!G.wait){if(G.tm&&G.tm.run)k='t'+G.man+(G.man<2||G.tie?G.x.i+'.'+G.turn+'.'+G.open+(G.prov||[]).length+G.lett:'')+(G.iv?G.iv.k:'')+(G.f?G.f.i+'.'+G.f.step+'.'+G.f.out.length:'');else if((G.scr==='gioco'&&G.man<2||G.scr==='spareggio')&&!G.sol&&(G.open||G.man>0))k='q'+G.man+G.x.i;}
  if(!SND)k='';
  if(k===MKEY)return;MKEY=k;if(k)musicStart(k[0]==='t'?Math.max(1,tmLeft()):0);else musicStop();
}

// ── Effetti ──
onFx=function(n,x){
  if(RP)return;sfx(n,x);if(n==='giusto'&&cpu(G.turn))return;
  if(n==='giusto')lampo('ok',26);else if(n==='sbagliato'||n==='gong')lampo('ko',0);else if(n==='vittoria'){lampo('ok',120);setTimeout(function(){lampo('ok',80);},900);}else if(n==='sigla'||n==='fanfara')lampo('oro',0);
};
function lampo(c,n){
  document.body.classList.remove('f-ok','f-ko','f-oro');void document.body.offsetWidth;document.body.classList.add('f-'+c);
  setTimeout(function(){document.body.classList.remove('f-'+c);},900);
  if(!n||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var d=document.createElement('div');d.className='cor';var h='';for(var i=0;i<n;i++)h+='<i style="left:'+Math.random()*100+'%;background:'+['#ffb627','#ff6b1a','#23c4ff','#fff','#ffe28a'][i%5]+';animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*900-450)+'deg;--x:'+Math.round(Math.random()*160-80)+'px"></i>';
  d.innerHTML=h;document.body.appendChild(d);setTimeout(function(){d.remove();},3600);
}

// ── Invio agli altri schermi ──
function invia(){if(LINK&&!RP&&G){var g=JSON.parse(JSON.stringify(G));if(g.tm)g.tm.left=tmLeft();LINK.send({t:'g',g:g,snd:SND});}}
onChange=function(){disegna();invia();};
function comando(a,v){if(RP){if(LINK)LINK.send({t:'a',a:a,v:v});}else act(a,v);}

function locale(a,v){
  if(a==='inizia'){LUOGO='dove';if(DP){scegli(DP);return;}}
  else if(a==='riprendi'){riprendi(salvata());if(DEV==='cast')apriTV();onChange();return;}
  else if(a==='dove'){scegli(v);return;}
  else if(a==='senza'){LUOGO='';if(!G)nuovo();}
  else if(a==='qr'){LUOGO='link';VISTA.menu='qr';mostraQR();return;}
  else if(a==='menu')VISTA.menu='si';
  else if(a==='regole')VISTA.menu='regole';
  else if(a==='chiudi')VISTA.menu=VISTA.menu==='regole'&&G.scr!=='setup'?'si':false;
  else if(a==='sbircia')VISTA.sbircia=!VISTA.sbircia;
  else if(a==='ruolo')VISTA.ruolo=VISTA.ruolo==='regia'?'sugg':'regia';
  else if(a==='suoni'){if(RP){LINK.send({t:'suoni'});return;}setSnd(!SND);MKEY='';invia();}
  else if(a==='schermo')schermo();
  else if(a==='prova'){var i=app.querySelector('[data-in]');if(i&&i.value.trim()){var x=i.value;i.value='';if(G.man!==2){i.blur();}else i.focus();comando('prova',x);}return;}
  disegna();
}
function mostraQR(){VISTA.menu=false;var d=document.createElement('div');d.className='velo pz';d.innerHTML='<div class="qrb"><div class="qr">'+(window.qrcode?qrSVG(indirizzo()):'')+'</div><div><p class="cod">'+RCODE+'</p><button class="pri">Chiudi</button></div></div>';document.body.appendChild(d);d.querySelector('button').onclick=function(){d.remove();};d.querySelector('button').focus();window._qr=d;}
function scegli(v){DEV=v;try{localStorage.setItem('rac_dev',v);}catch(e){}if(v==='cast'){LUOGO='link';apriTV();disegna();}else{LUOGO='';nuovo();onChange();}}
function schermo(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen();}catch(e){}}
function sveglio(){try{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(function(){});}catch(e){}}
document.addEventListener('visibilitychange',sveglio);

function apriTV(){
  if(!RCODE){try{RCODE=sessionStorage.getItem('rac_code')||'';}catch(e){}RCODE=RCODE||nuovoCodice();try{sessionStorage.setItem('rac_code',RCODE);}catch(e){}}
  carica('lib/qrcode.js').then(function(){if(!G)disegna();}).catch(function(){});
  if(LINK)return;
  LINK=apriLink('tv',RCODE,function(m){
    if(m.t==='ciao')invia();
    else if(m.t==='a')act(m.a,m.v);
    else if(m.t==='suoni')locale('suoni');
  },function(st,why){
    if(st==='pronto')STATO='In attesa del telefono… (stessa rete Wi-Fi)';
    if(st==='errore')STATO='Non riesco a collegarmi ('+(why||'errore')+'). Potete continuare senza telefono.';
    if(st==='ok'){STATO='ok';if(window._qr){window._qr.remove();window._qr=null;}if(!G){LUOGO='';nuovo();}onChange();return;}
    if(st==='perso'&&G&&G.scr==='gioco'&&!G.pause){act('pausa');return;}      // niente parole segrete in TV se il telefono cade
    disegna();
  });
}

// ── Tocchi, tastiera e telecomando ──
app.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  var a=b.dataset.a,v=b.dataset.v===undefined?undefined:JSON.parse(b.dataset.v);
  if(a[0]==='@')return locale(a.slice(1),v);
  if(a==='nuova'&&G.scr!=='end'&&b.dataset.sicuro!=='1'){b.dataset.sicuro='1';b.textContent='Sicuro? Tocca ancora';return;}
  if(a==='nuova'||a==='manche')VISTA.menu=false;
  if(a==='pausa'&&G.pause)VISTA.menu=false;
  if(a!=='punti'&&a!=='annulla')VISTA.sbircia=false;
  if(navigator.vibrate&&RP)try{navigator.vibrate(12);}catch(x){}
  comando(a,v);if(RP)disegna();
});
app.addEventListener('input',function(e){var p=e.target.dataset.p;if(!p)return;var v={p:p,x:e.target.value};
  if(RP){CMD.set.call(null,v);LINK.send({t:'a',a:'set',v:v});}else act('set',v);});
document.addEventListener('keydown',function(e){
  var k=e.key,inp=document.activeElement&&document.activeElement.tagName==='INPUT';
  if(inp){if(k==='Enter'){e.preventDefault();if(document.activeElement.dataset.in)locale('prova');else vicino('down');}if(k!=='ArrowUp'&&k!=='ArrowDown')return;}
  if(k.indexOf('Arrow')===0){e.preventDefault();vicino(k.slice(5).toLowerCase());}
  else if(k==='Escape'||k==='GoBack'||k==='BrowserBack'){if(VISTA.menu){e.preventDefault();locale('chiudi');}}
  else if(k==='p'&&G&&G.scr!=='setup')comando('pausa');
  else if(k==='m')locale('suoni');
});
function vicino(dir){
  var sc=document.querySelector('.menu')||document.querySelector('.velo')||app,L=[].filter.call(sc.querySelectorAll('button:not(:disabled),input:not(:disabled)'),function(x){return x.offsetParent!==null;}),a=document.activeElement;
  if(L.indexOf(a)<0){if(L[0])L[0].focus();return;}
  var r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,best=null,bs=1e9;
  L.forEach(function(e){if(e===a)return;var q=e.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy,p,o;
    if(dir==='right'){p=dx;o=dy;}else if(dir==='left'){p=-dx;o=dy;}else if(dir==='down'){p=dy;o=dx;}else{p=-dy;o=dx;}
    if(p<=4)return;var s=p+Math.abs(o)*2.2;if(s<bs){bs=s;best=e;}});
  if(best){best.focus();try{best.scrollIntoView({block:'nearest'});}catch(e){}}
}

// ── Partenza ──
sveglio();
if(RP){
  RCODE=RP.toUpperCase();DEV='tel';
  LINK=apriLink('tel',RCODE,function(m){if(m.t!=='g')return;G=m.g;SND=m.snd;STATO='ok';if(G.tm&&G.tm.run)TEND=Date.now()+G.tm.left*1000;disegna();},function(st,why){
    STATO=st==='ok'?'ok':st==='perso'?'Collegamento perso, riprovo…':st==='errore'?'Non trovo la TV ('+(why||'errore')+'), riprovo…':'Mi collego alla TV…';disegna();});
}
disegna();
