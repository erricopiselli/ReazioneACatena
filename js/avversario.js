// ═══ IL COMPUTER ═══
// Gioca con gli stessi comandi di una persona: pensa, a volte passa, a volte sbaglia.
var PENSA=null,FORZA=[.6,1,1.4];
function pensa(){
  clearTimeout(PENSA);PENSA=null;
  if(typeof RP!=='undefined'&&RP)return;
  if(!G||G.cfg.mod!=='pc'||G.pause||G.wait||!cpu(G.turn))return;
  var f=FORZA[G.cfg.cpu-1],r=Math.random(),fai=null,ms=2200+Math.random()*2600;
  function quasi(l){return Math.min(.93,l*f);}
  function altra(lista,s){           // una risposta sbagliata ma credibile: stessa lunghezza
    var L=lista.filter(function(w){return w!==s&&Math.abs(w.length-s.length)<1;});return L.length?L[Math.floor(Math.random()*L.length)]:null;}
  if(G.scr==='gioco'&&G.man===0&&!G.sol){
    var s=soluzione().s,p=quasi([.1,.2,.35,.55][G.open-1]);
    if(r<p)fai=['prova',s];else{var x=r<p+.35?altra(ENIGMI.map(function(e){return e.s;}),s):null;fai=x?['prova',x]:['passo'];}
  }else if((G.scr==='gioco'&&G.man===1||G.scr==='spareggio')&&!G.sol){
    var c=CATENE[G.x.l[G.x.i]],q=quasi([.55,.4,.25][c.d-1]+G.lett*.15);
    if(r<q)fai=['prova',c.c[c.h]];else{var y=r<q+.3?altra(CATENE.map(function(e){return e.c[e.h];}),c.c[c.h]):null;fai=y?['prova',y]:['passo'];}
  }else if(G.scr==='gioco'&&G.man===2){
    var iv=G.iv;
    if(iv.st==='pronti'){fai=['ivVia'];ms=1800;}
    else if(iv.st==='gioco'){ms=1300+Math.random()*1500;fai=r<quasi(.55)?['ivOk']:['ivPasso'];}
  }else if(G.scr==='gioco'&&G.man===3){
    var fi=G.f;
    if(fi.st==='attesa'){fai=['fVia'];ms=2000;}
    else if(fi.st==='scelta'){var F=FINALI[fi.l[fi.i]],w=F.c[fi.step+1],ok=r<quasi([.55,.42,.32][F.d-1]+fi.aiuti*.12);
      ms+=1500;
      if(!fi.libera){var L=fi.opz.filter(function(o){return o!==w&&fi.out.indexOf(o)<0;});fai=['fScegli',ok||!L.length?w:L[0]];}
      else fai=ok?['prova',w]:['prova',altra(FINALI.reduce(function(a,e){return a.concat(e.c);},[]),w)||'BOH'];}
  }
  if(fai)PENSA=setTimeout(function(){PENSA=null;act(fai[0],fai[1]);},ms);
}
