// ═══ MOTORE DEL GIOCO ═══
// Tutto lo stato della partita sta in G. Ogni comando passa da act(nome, valore):
// così TV, telefono e tastiera fanno esattamente le stesse cose.

// Regole modificabili dalla regia: k chiave, l etichetta, v valore iniziale
var REGOLE = [
  {g:"Partita"},
  {k:"dif",l:"Difficoltà (1 facile, 3 difficile)",v:3,min:1,max:3,st:1},
  {k:"tr",l:"Secondi per rispondere (0 = senza)",v:40,min:0,max:120,st:5},
  {k:"cpu",l:"Bravura del computer (1-3)",v:2,min:1,max:3,st:1},
  {k:"cond",l:"C’è un conduttore",v:true,aiuto:"Con il conduttore si risponde a voce. Senza, si scrive la risposta."},
  {k:"sus",l:"Suspense prima del verdetto",v:true},
  {k:"passa",l:"Dopo un errore tocca agli altri",v:true},
  {g:"Come, Dove, Quando, Perché"},
  {k:"n1",l:"Enigmi",v:6,min:2,max:20,st:2},
  {k:"a1",l:"Punti col 1° indizio",v:100,min:5,max:300,st:5},
  {k:"a2",l:"Punti col 2° indizio",v:75,min:5,max:300,st:5},
  {k:"a3",l:"Punti col 3° indizio",v:50,min:5,max:300,st:5},
  {k:"a4",l:"Punti col 4° indizio",v:25,min:5,max:300,st:5},
  {g:"Una tira l’altra"},
  {k:"n2",l:"Catene",v:8,min:2,max:30,st:2},
  {k:"b1",l:"Punti catena facile",v:20,min:5,max:200,st:5},
  {k:"b2",l:"Punti catena media",v:30,min:5,max:200,st:5},
  {k:"b3",l:"Punti catena difficile",v:50,min:5,max:200,st:5},
  {k:"bl",l:"Costo di ogni lettera",v:5,min:0,max:50,st:5},
  {g:"L’intesa vincente"},
  {k:"t3",l:"Secondi per squadra",v:60,min:20,max:180,st:10},
  {k:"p3",l:"Punti a parola",v:10,min:5,max:50,st:5},
  {k:"d3",l:"Parole (0 miste, 1-3 difficoltà)",v:0,min:0,max:3,st:1},
  {g:"Finalissima"},
  {k:"n4",l:"Catene da completare",v:3,min:1,max:8,st:1},
  {k:"pen",l:"Costo di un errore",v:50,min:0,max:300,st:10},
  {k:"ca",l:"Costo di un aiuto",v:10,min:0,max:100,st:5},
  {g:"Duello finale (uno contro uno)"},
  {k:"d4",l:"Punti a parola",v:60,min:10,max:300,st:10},
  {k:"dp",l:"Costo di un errore",v:20,min:0,max:200,st:5}
];
var MANCHE = [
  {n:"Come, Dove, Quando, Perché",r:["Quattro indizi, una sola soluzione.","Prima rispondete, più punti prendete.","Se sbagliate, la parola passa agli altri."]},
  {n:"Una tira l’altra",r:["Ogni parola è legata a quella prima e a quella dopo.","Trovate l’anello che manca.","Potete chiedere una lettera, ma vale meno punti."]},
  {n:"L’intesa vincente",r:["Uno suggerisce, l’altro indovina.","Un solo suggerimento, di una sola parola: niente gesti e niente frasi.","Se il suggerimento somiglia troppo alla parola, non vale."]},
  {n:"Finalissima",r:["Gioca solo la squadra in testa, con i suoi punti come montepremi.","Completate le catene scegliendo tra tre parole.","Ogni errore e ogni aiuto fanno scendere il montepremi."]}
];
// Regole che cambiano quando si gioca uno contro uno o contro il computer
var DUELLO = {
  0:["Quattro indizi, una sola soluzione.","Un tentativo a testa, poi si scopre il prossimo indizio.","Prima indovini, più punti prendi."],
  1:["Trova l’anello che manca nella catena.","Un tentativo a testa, poi arriva una lettera in regalo.","Ogni lettera fa scendere i punti."],
  2:["Il gioco suggerisce, tu indovini: una parola alla volta, contro il tempo.","Se non basta, chiedi il secondo suggerimento o passa.","Chi è indietro comincia."],
  3:["Il duello decisivo: si completano le catene una parola a testa.","Se sbagli perdi punti, e la parola passa all’altro.","Comincia chi è indietro. Vince chi ha più punti alla fine."]
};
var DOMANDE = ["Come?","Dove?","Quando?","Perché?"];

var G = null, UNDO = [], TEND = 0, WAITT = null, IRONIC = 0;
var onChange = function(){}, onFx = function(){};   // agganciati da app.js

function cfg0(){var c={mod:'sq'};REGOLE.forEach(function(r){if(r.k)c[r.k]=r.v;});return c;}
function nuovo(){
  var old=null;try{old=JSON.parse(localStorage.getItem('rac_prefs'));}catch(e){}
  G={v:1,scr:'setup',man:0,cfg:Object.assign(cfg0(),old&&old.cfg||{}),turn:0,pause:false,wait:null,tm:null,
     t:(old&&old.t||[{n:'',m:['','','']},{n:'',m:['','','']}]).map(function(x){return {n:x.n,m:x.m.slice(),p:0};})};
  if(G.cfg.mod==='pc')G.cfg.cond=false;
  UNDO=[];
}
function duello(){return G.cfg.mod!=='sq';}
function cpu(i){return G.cfg.mod==='pc'&&i===1;}
function regoleManche(m){return duello()?DUELLO[m]:MANCHE[m].r;}
function nome(i){if(cpu(i))return 'Computer';return G.t[i].n.trim()||(duello()?(G.cfg.mod==='pc'?'Tu':'Giocatore '+(i+1)):(i?'Squadra Blu':'Squadra Arancio'));}
function membri(i){return duello()?[]:G.t[i].m.map(function(x){return x.trim();}).filter(Boolean);}
function mischia(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(il|lo|la|i|gli|le|un|uno|una)\s+|^(l|un)['’]\s*/,'').replace(/[^a-z0-9]/g,'');}
function dist(a,b){var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var q=[i];for(j=1;j<=b.length;j++)q[j]=Math.min(q[j-1]+1,p[j]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}return p[b.length];}
function uguale(x,sol){x=norm(x);return !!x&&sol.some(function(s){s=norm(s);return x===s||(s.length>=5&&x[0]===s[0]&&dist(x,s)<=1);});}

// ── Archivio: non ripete finché non ha usato tutto ──
var USATI={e:[],c:[],p:[],f:[]};
try{USATI=Object.assign(USATI,JSON.parse(localStorage.getItem('rac_usati')||'{}'));}catch(e){}
function segna(k,id){if(USATI[k].indexOf(id)<0)USATI[k].push(id);try{localStorage.setItem('rac_usati',JSON.stringify(USATI));}catch(e){}}
function pesca(k,lista,n){           // n elementi, divisi tra le difficoltà, dal più facile
  n=Math.min(n,lista.length);
  var out=[],ds=[[1],[1,2],[3]][(G.cfg.dif||2)-1].filter(function(d){return lista.some(function(x){return (x.d||1)===d;});});
  ds.forEach(function(d,i){
    var q=Math.floor(n/ds.length)+(i>=ds.length-n%ds.length?1:0),tutti=[];
    lista.forEach(function(x,ix){if((x.d||1)===d)tutti.push(ix);});
    var nuovi=mischia(tutti.filter(function(ix){return USATI[k].indexOf(ix)<0;}));
    if(nuovi.length<q){USATI[k]=USATI[k].filter(function(ix){return tutti.indexOf(ix)<0;});nuovi=nuovi.concat(mischia(tutti.filter(function(ix){return nuovi.indexOf(ix)<0;})));}
    out=out.concat(nuovi.slice(0,q));
  });
  for(var i=0;out.length<n&&i<lista.length;i++)if(out.indexOf(i)<0)out.push(i);
  return out.sort(function(a,b){return (lista[a].d||1)-(lista[b].d||1);});
}

// ── Timer ──
function tmStart(sec){G.tm={len:sec,left:sec,run:true};TEND=Date.now()+sec*1000;}
function tmHold(){if(G.tm&&G.tm.run){G.tm.left=Math.max(0,(TEND-Date.now())/1000);G.tm.run=false;}}
function tmGo(){if(G.tm&&!G.tm.run&&G.tm.left>0){G.tm.run=true;TEND=Date.now()+G.tm.left*1000;}}
function tmLeft(){return !G||!G.tm?0:G.tm.run?Math.max(0,(TEND-Date.now())/1000):G.tm.left;}
function tmCheck(){if(G&&G.tm&&G.tm.run&&tmLeft()<=0){G.tm.left=0;G.tm.run=false;scaduto();cambia();}}

function punti(t,n){G.t[t].p=Math.max(0,G.t[t].p+n);}
function cambia(){if(G.tm&&G.tm.run)G.tm.left=tmLeft();salva();onChange();pensa();}
function salva(){try{if(G&&G.scr!=='setup')localStorage.setItem('rac_partita',JSON.stringify(G));}catch(e){}}
function salvata(){try{var g=JSON.parse(localStorage.getItem('rac_partita'));return g&&g.v===1&&g.scr!=='end'?g:null;}catch(e){return null;}}
function riprendi(g){G=g;G.cfg=Object.assign(cfg0(),G.cfg);G.wait=null;if(G.tm){G.tm.run=false;}G.pause=true;UNDO=[];}
function attesa(ms,fn){           // suspense: i comandi restano fermi finché non arriva il verdetto
  if(!G.cfg.sus){fn();return;}
  tmHold();G.wait='sus';onFx('suspense',ms);
  WAITT=setTimeout(function(){WAITT=null;G.wait=null;fn();cambia();},ms);
}

// ── Avvio delle manche ──
function vaiManche(m){
  G.man=m;G.scr='intro';G.tm=null;G.sol=null;G.err=null;G.tie=false;
  G.x=null;G.iv=null;G.f=null;onFx('sigla');
}
function avviaManche(){
  var m=G.man;G.scr='gioco';onFx('via');
  if(m===0){G.x={l:pesca('e',ENIGMI,G.cfg.n1),i:0};apriEnigma();}
  if(m===1){G.x={l:pesca('c',CATENE,G.cfg.n2),i:0};apriCatena();}
  if(m===2){var p=G.t[0].p<=G.t[1].p?0:1;G.iv={ord:[p,1-p],k:0,st:'pronti',log:[[],[]],w:null,s:0,usate:[],raf:duello()};G.turn=p;}
  if(m===3&&duello()){var q=G.t[0].p<=G.t[1].p?0:1;G.f={duello:true,primo:q,n:0,t:q,pot:0,ini:0,l:pesca('f',FINALI,G.cfg.n4),i:0,err:0};G.turn=q;apriFinale();}
  else if(m===3){var t=G.t[0].p>=G.t[1].p?0:1;G.turn=t;G.f={t:t,pot:G.t[t].p,ini:G.t[t].p,l:pesca('f',FINALI,G.cfg.n4),i:0,err:0};apriFinale();}
}
// Turni sempre alternati: tocca a chi non ha giocato per ultimo
function prossimo(){return G.ult===0||G.ult===1?1-G.ult:0;}
function apriEnigma(){segna('e',G.x.l[G.x.i]);G.open=duello()?1:0;G.prov=[];G.sol=null;G.err=null;G.turn=prossimo();G.sc=0;G.tm=null;if(G.open)tmRisposta();}
function apriCatena(){segna('c',G.x.l[G.x.i]);G.lett=0;G.sol=null;G.err=null;G.prov=[];G.turn=G.tie?(G.cfg.cond&&!duello()?-1:prossimo()):prossimo();G.sc=0;tmRisposta();}
function tmRisposta(){if(G.cfg.tr&&!G.sol)tmStart(G.cfg.tr);else G.tm=null;}
function apriFinale(){var f=G.f;segna('f',f.l[f.i]);f.step=0;f.st='attesa';f.aiuti=0;f.out=[];f.sel=null;f.ok=[];f.sb=0;mescolaOpzioni();G.tm=null;}
function mescolaOpzioni(){var f=G.f,F=FINALI[f.l[f.i]],h=F.h[f.step];f.libera=G.cfg.dif>1||!h[0];f.opz=f.libera?[]:mischia([F.c[f.step+1],h[0],h[1]]);}

function valore(){
  if(G.man===0&&!G.tie)return G.open?G.cfg['a'+G.open]:0;
  var c=CATENE[G.x.l[G.x.i]];return Math.max(5,G.cfg['b'+c.d]-G.lett*G.cfg.bl);
}
function soluzione(){
  if(G.scr!=='gioco'&&G.scr!=='spareggio')return null;
  if((G.man===0)&&!G.tie){var e=ENIGMI[G.x.l[G.x.i]];return {s:e.s,alt:[e.s].concat(e.alt||[])};}
  if(G.man===1||G.tie){var c=CATENE[G.x.l[G.x.i]];return {s:c.c[c.h],alt:[c.c[c.h]],n:c.n};}
  if(G.man===2&&G.iv&&G.iv.raf&&G.iv.w)return {s:G.iv.w,alt:[G.iv.w]};
  if(G.man===3&&G.f&&G.f.st==='scelta'){var w=FINALI[G.f.l[G.f.i]].c[G.f.step+1];return {s:w,alt:[w]};}
  return null;
}
function parolaNuova(){
  if(G.iv.raf){
    var v=G.iv,T=SUGGERIMENTI.filter(function(x){return v.usate.indexOf(x[0])<0;}),M=T.filter(function(x){return USATI.p.indexOf('s_'+x[0])<0;});
    if(!M.length){USATI.p=USATI.p.filter(function(x){return x.indexOf('s_')!==0;});M=T.length?T:SUGGERIMENTI;}
    var y=M[Math.floor(Math.random()*M.length)];v.w=y[0];v.sg=[y[1],y[2]];v.ns=1;v.usate.push(y[0]);segna('p','s_'+y[0]);return;
  }
  var iv=G.iv,seq=[1,1,2,1,2,3],d=G.cfg.d3||seq[iv.usate.length%seq.length];
  function libere(x){return PAROLE[x].filter(function(w){return iv.usate.indexOf(w)<0;});}
  var L=libere(d);if(!L.length)L=libere(1).concat(libere(2),libere(3));
  if(!L.length)L=PAROLE[d];
  var N=L.filter(function(w){return USATI.p.indexOf(w)<0;});
  if(!N.length){USATI.p=USATI.p.filter(function(w){return L.indexOf(w)<0;});N=L;}
  iv.w=N[Math.floor(Math.random()*N.length)];iv.usate.push(iv.w);segna('p',iv.w);
}
function fineManche(){G.scr='recap';G.tm=null;G.sol=null;onFx('fanfara');}
function scaduto(){
  onFx('gong');
  if((G.man<2&&G.scr==='gioco'||G.scr==='spareggio')&&!G.sol){       // tempo di risposta finito: vale come un errore
    var t=G.turn;G.tm=null;G.err={t:t,tempo:true};if(t>=0)G.ult=t;
    if(duello()){tentato(t);tmRisposta();return;}
    G.sc=(G.sc||0)+1;
    if(t>=0&&(G.cfg.passa||G.tie)){G.turn=1-t;if(G.sc<2)tmRisposta();}   // scaduto per tutti e due: decide il conduttore
    return;
  }
  if(G.man===2&&G.iv.st==='gioco'){chiudiIntesa();}
  else if(G.man===3&&G.f&&G.f.duello)erroreFinale(true);
  else if(G.man===3&&G.f){G.f.pot=Math.max(0,G.f.pot-G.cfg.pen);G.f.err++;G.err={fin:true,tempo:true};G.tm=null;}
}
function chiudiIntesa(){var iv=G.iv;if(iv.w)iv.log[iv.ord[iv.k]].push({w:iv.w,r:'tempo'});iv.w=null;iv.st='fine';G.tm=null;}

// ── Comandi ──
var CMD = {
  set:function(v){                                   // v = {p:'t.0.n', x:'valore'}
    var k=v.p.split('.'),o=G;
    if(k[0]==='t'){o=G.t[+k[1]];if(k[2]==='n')o.n=String(v.x).slice(0,18);else o.m[+k[3]]=String(v.x).slice(0,16);}
    prefs();
  },
  regola:function(v){var r=REGOLE.filter(function(x){return x.k===v.k;})[0];if(!r)return;
    G.cfg[r.k]=typeof r.v==='boolean'?!G.cfg[r.k]:Math.min(r.max,Math.max(r.min,G.cfg[r.k]+v.d*r.st));prefs();},
  modo:function(m){if(['sq','uno','pc'].indexOf(m)<0)return;G.cfg.mod=m;G.cfg.cond=m==='sq';prefs();},
  livello:function(v){G.cfg[v.k]=v.n;prefs();},
  regoleBase:function(){var m=G.cfg.mod,c=G.cfg.cond;G.cfg=cfg0();G.cfg.mod=m;G.cfg.cond=c;prefs();},
  comincia:function(){G.ult=null;G.t.forEach(function(t){t.p=0;});vaiManche(0);},
  avvia:function(){avviaManche();},
  indizio:function(){if(G.sol||G.open>=4)return;G.open++;G.err=null;G.sc=0;tmRisposta();onFx('indizio');},
  lettera:function(){var s=soluzione();if(!s||G.sol)return;if(G.lett<s.s.length-1){G.lett++;G.sc=0;if(!G.tm)tmRisposta();onFx('indizio');}},
  giusto:function(v){
    if(G.man===3&&G.f&&G.scr==='gioco'){esitoFinale(true,soluzione()?soluzione().s:'');return;}
    if(G.sol||(G.man===0&&!G.tie&&!G.open))return;
    var t=v===0||v===1?v:G.turn;if(t<0)return;G.turn=t;G.err=null;
    attesa(1500,function(){var p=valore();punti(t,p);G.sol={t:t,p:p};G.ult=t;G.tm=null;onFx('giusto');});
  },
  sbagliato:function(x){
    if(G.man===3&&G.f&&G.scr==='gioco'){esitoFinale(false,x||'');return;}
    if(G.sol||(G.man===0&&!G.tie&&!G.open))return;
    var t=G.turn;attesa(900,function(){G.err={t:t};if(t>=0)G.ult=t;if(duello()){onFx('sbagliato');tentato(t);}else if(G.tie&&t>=0)G.turn=1-t;else if(G.cfg.passa&&t>=0)G.turn=1-t;if(!duello())onFx('sbagliato');G.sc=0;tmRisposta();});
  },
  passo:function(){if(G.sol||!duello()||G.man>1&&!G.tie)return;G.err=null;onFx('passo');tentato(G.turn);tmRisposta();},
  suggerisci:function(){var iv=G.iv;if(iv&&iv.raf&&iv.st==='gioco'&&iv.ns<2){iv.ns=2;onFx('indizio');}},
  prova:function(x){var s=soluzione();if(!s||!norm(String(x)))return;x=String(x).slice(0,24);var si=uguale(x,s.alt);
    if(G.man===2&&G.scr==='gioco'){if(si)segnaIv('ok');else{G.iv.no=x;onFx('passo');}return;}
    G.detto=x;if(si)CMD.giusto();else CMD.sbagliato(x);},
  rivela:function(){if(G.sol)return;G.err=null;G.tm=null;if(!duello()&&G.turn>=0)G.ult=G.turn;G.sol={t:-1,p:0};onFx('rivela');},
  avanti:function(){
    if(G.scr==='recap'){
      if(G.man===2&&!duello()&&G.t[0].p===G.t[1].p){G.tie=true;G.scr='spareggio';G.x={l:pesca('c',CATENE,1),i:0};apriCatena();onFx('via');return;}
      if(G.man<3)vaiManche(G.man+1);return;
    }
    if(G.tie&&G.sol){if(G.sol.t<0){G.x={l:pesca('c',CATENE,1),i:0};apriCatena();}else if(G.f){G.tie=false;fineGara();}else{G.tie=false;vaiManche(3);}return;}
    if((G.man===0||G.man===1)&&G.x){if(G.x.i+1<G.x.l.length){G.x.i++;if(G.man===0)apriEnigma();else apriCatena();onFx('via');}else fineManche();}
  },
  // Intesa vincente
  ivVia:function(){var iv=G.iv;if(iv.st!=='pronti')return;iv.st='gioco';parolaNuova();tmStart(cpu(iv.ord[iv.k])?Math.round(G.cfg.t3/3):G.cfg.t3);onFx('via');},
  ivOk:function(){segnaIv('ok');},ivPasso:function(){segnaIv('passo');},ivNo:function(){segnaIv('no');},
  ivCorreggi:function(i){var iv=G.iv,t=iv.ord[iv.k],r=iv.log[t][i];if(!r)return;if(r.r==='ok'){r.r='no';punti(t,-G.cfg.p3);}else{r.r='ok';punti(t,G.cfg.p3);}},
  ivRuoli:function(){G.iv.s++;},
  ivStop:function(){if(G.iv.st==='gioco'){chiudiIntesa();onFx('gong');}},
  ivAvanti:function(){var iv=G.iv;if(iv.k===0){iv.k=1;iv.st='pronti';iv.s=0;G.turn=iv.ord[1];onFx('via');}else fineManche();},
  // Finalissima
  fVia:function(){var f=G.f;if(f.st!=='attesa')return;f.st='scelta';G.err=null;if(G.cfg.tr)tmStart(G.cfg.tr);onFx('indizio');},
  fScegli:function(w){
    var f=G.f;if(f.st!=='scelta'||f.out.indexOf(w)>=0||f.opz.indexOf(w)<0)return;
    if(f.duello){esitoFinale(w===FINALI[f.l[f.i]].c[f.step+1],w);return;}
    f.sel=w;G.err=null;var giusta=FINALI[f.l[f.i]].c[f.step+1];
    attesa(2200,function(){
      f.sel=null;
      if(w===giusta){anello(true);onFx('giusto');}
      else{f.out.push(w);f.pot=Math.max(0,f.pot-G.cfg.pen);f.err++;G.err={fin:true};onFx('sbagliato');
        if(f.out.length>=2)anello(false);else if(G.cfg.tr)tmStart(G.cfg.tr);}
    });
  },
  fAiuto:function(){var f=G.f;if(f.st!=='scelta'||f.aiuti>=3)return;f.aiuti++;if(f.duello)punti(G.turn,-G.cfg.ca);else f.pot=Math.max(0,f.pot-G.cfg.ca);onFx('indizio');},
  fAvanti:function(){var f=G.f;if(f.st!=='catena')return;
    if(f.i+1<f.l.length){f.i++;apriFinale();onFx('via');}
    else if(f.duello){if(G.t[0].p===G.t[1].p){G.tie=true;G.scr='spareggio';G.x={l:pesca('c',CATENE,1),i:0};apriCatena();onFx('via');}else fineGara();}
    else{G.t[f.t].p=f.pot;G.scr='end';G.tm=null;onFx('vittoria');}},
  // Regia
  pausa:function(){G.pause=!G.pause;if(G.pause){G.era=!!(G.tm&&G.tm.run);tmHold();}else if(G.tm)tmGo();},
  punti:function(v){if(G.f&&!G.f.duello&&G.scr==='gioco'&&G.man===3&&v.t===G.f.t){G.f.pot=Math.max(0,G.f.pot+v.n);}else punti(v.t,v.n);},
  turno:function(){if(G.turn>=0&&G.man<2)G.turn=1-G.turn;},
  manche:function(m){G.pause=false;vaiManche(m);},
  annulla:function(){},
  nuova:function(){var c=G.t.map(function(t){return {n:t.n,m:t.m,p:0};}),r=G.cfg;nuovo();G.t=c;G.cfg=r;try{localStorage.removeItem('rac_partita');}catch(e){}}
};
// Un tentativo a testa: quando hanno provato tutti e due si va avanti da soli
function tentato(t){
  G.prov=(G.prov||[]).concat(t);G.ult=t;G.turn=1-t;
  if(G.prov.length<2)return;
  G.prov=[];
  if(G.man===0&&!G.tie){if(G.open<4){G.open++;onFx('indizio');}else CMD.rivela();}
  else if(G.lett<Math.min(3,soluzione().s.length-2)){G.lett++;onFx('indizio');}else CMD.rivela();
}
function esitoFinale(ok,w){          // risposta data a voce o scritta, senza scelta multipla
  var f=G.f;if(f.st!=='scelta')return;f.sel=w||' ';G.err=null;
  attesa(2000,function(){f.sel=null;
    if(ok){if(f.duello)punti(G.turn,G.cfg.d4);f.chi=G.turn;anello(true);onFx('giusto');}
    else{onFx('sbagliato');erroreFinale(false,w);}});
}
function erroreFinale(tempo,w){
  var f=G.f;f.err++;f.sb=(f.sb||0)+1;G.err={fin:true,tempo:tempo};G.tm=null;
  if(w&&f.opz.indexOf(w)>=0)f.out.push(w);
  if(f.duello)punti(G.turn,-G.cfg.dp);else f.pot=Math.max(0,f.pot-G.cfg.pen);
  if(f.sb>=2){anello(false);return;}
  if(f.duello)G.turn=1-G.turn;
  if(G.cfg.tr)tmStart(G.cfg.tr);
}
function fineGara(){
  var t=G.t[0].p>G.t[1].p?0:1;G.f.t=t;G.f.pot=G.t[t].p;G.scr='end';G.tm=null;G.sol=null;
  onFx(cpu(t)?'fanfara':'vittoria');
}
function anello(bravi){
  var f=G.f;G.tm=null;f.ok[f.step]=bravi?1:0;f.sb=0;
  if(f.duello){f.n++;G.ult=G.turn;G.turn=1-G.turn;}
  if(f.step<2){f.step++;f.out=[];f.aiuti=0;f.st='attesa';mescolaOpzioni();}else f.st='catena';
}
function segnaIv(r){
  var iv=G.iv;if(!iv||iv.st!=='gioco'||!iv.w)return;var t=iv.ord[iv.k];
  iv.log[t].push({w:iv.w,r:r});if(r==='ok'){punti(t,G.cfg.p3);onFx('ok');}else onFx(r==='no'?'no':'passo');iv.no=null;
  parolaNuova();
}
function prefs(){try{localStorage.setItem('rac_prefs',JSON.stringify({cfg:G.cfg,t:G.t.map(function(t){return {n:t.n,m:t.m};})}));}catch(e){}}

var SENZA_ANNULLA=['modo','livello','set','regola','regoleBase','pausa','annulla'],SEMPRE=['pausa','annulla','punti','turno','manche','regola','regoleBase','nuova','modo','livello'];
function act(a,v){
  if(!G||!CMD[a])return;
  if(a==='annulla'){
    if(!UNDO.length)return;if(WAITT){clearTimeout(WAITT);WAITT=null;}
    var tm=G.tm&&{len:G.tm.len,left:tmLeft(),run:G.tm.run},era=G.scr+G.man+(G.iv?G.iv.st+G.iv.k:'')+(G.f?G.f.i+'/'+G.f.step+G.f.st:''),ps=G.pause;
    G=JSON.parse(UNDO.pop());G.wait=null;G.pause=ps;
    var ora=G.scr+G.man+(G.iv?G.iv.st+G.iv.k:'')+(G.f?G.f.i+'/'+G.f.step+G.f.st:'');
    if(era===ora&&tm)G.tm=tm;else if(G.tm&&G.tm.run){TEND=Date.now()+G.tm.left*1000;}
    if(ps)tmHold();
    onFx('annulla');cambia();return;
  }
  if(G.wait&&a!=='set')return;
  if(G.pause&&SEMPRE.indexOf(a)<0)return;
  if(SENZA_ANNULLA.indexOf(a)<0){if(G.tm)G.tm.left=tmLeft();UNDO.push(JSON.stringify(G));if(UNDO.length>60)UNDO.shift();}
  G.detto=null;CMD[a](v);cambia();
}
