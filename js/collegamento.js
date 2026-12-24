// ═══ TV + TELEFONO ═══
// La TV mostra un QR; il telefono apre la stessa pagina con ?r=CODICE.
// La TV tiene lo stato e lo manda ai telefoni; i telefoni mandano solo comandi.
var RCODE='',LINK=null,NTEL=0;
function carica(src){return new Promise(function(ok,ko){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s);});}
function nuovoCodice(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',c='';for(var i=0;i<5;i++)c+=a[Math.floor(Math.random()*a.length)];return c;}
function indirizzo(){return location.origin+location.pathname+'?r='+RCODE+(/[?&]bc=1/.test(location.search)?'&bc=1':'');}
function qrSVG(t){try{var q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:6,margin:2,scalable:true});}catch(e){return '';}}
function apriLink(ruolo,code,suMsg,suStato){
  if(/[?&]bc=1/.test(location.search)){             // solo per le prove: due schede dello stesso browser
    var ch=new BroadcastChannel('rac-'+code);
    ch.onmessage=function(ev){var d=ev.data;if(d.from===ruolo)return;if(d.m.t==='ciao'&&ruolo==='tv'){NTEL=1;suStato('ok');}suMsg(d.m);};
    setTimeout(function(){suStato(ruolo==='tv'?'pronto':'ok');if(ruolo==='tel')ch.postMessage({from:ruolo,m:{t:'ciao'}});},50);
    return {send:function(m){ch.postMessage({from:ruolo,m:m});},riprova:function(){}};
  }
  var conns=[],peer=null,prove=0,L={send:function(m){conns.forEach(function(c){try{if(c.open)c.send(m);}catch(e){}});},riprova:function(){}};
  carica('lib/peerjs.min.js').then(function(){
    function tv(){
      peer=new Peer('rac-px-'+code);
      peer.on('open',function(){prove=0;suStato('pronto');});
      peer.on('error',function(e){
        if(e.type==='unavailable-id'&&prove++<6){suStato('attesa');peer.destroy();setTimeout(tv,2500);}   // pagina ricaricata: il vecchio codice si libera tra poco
        else suStato('errore',e.type);
      });
      peer.on('disconnected',function(){setTimeout(function(){try{if(!peer.destroyed)peer.reconnect();}catch(e){}},1000);});
      peer.on('connection',function(c){
        conns.push(c);
        function conta(){conns=conns.filter(function(x){return x.open;});NTEL=conns.length;suStato(NTEL?'ok':'perso');}
        c.on('open',conta);c.on('data',suMsg);c.on('close',conta);c.on('error',conta);
      });
    }
    var rt=null;
    function tel(){
      clearTimeout(rt);if(peer)try{peer.destroy();}catch(e){}
      conns=[];peer=new Peer();
      peer.on('open',function(){
        var c=peer.connect('rac-px-'+code,{reliable:true});
        c.on('open',function(){conns=[c];suStato('ok');c.send({t:'ciao'});});
        c.on('data',suMsg);c.on('close',function(){conns=[];suStato('perso');rt=setTimeout(tel,2500);});
      });
      peer.on('error',function(e){suStato('errore',e.type);clearTimeout(rt);rt=setTimeout(tel,4000);});
    }
    if(ruolo==='tv')tv();
    else{tel();L.riprova=function(){if(!conns.length||!conns[0].open)tel();};
      document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(L.riprova,400);});}
  }).catch(function(){suStato('errore','rete');});
  return L;
}
