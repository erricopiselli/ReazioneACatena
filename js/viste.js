// ═══ SCHERMATE ═══ ogni funzione trasforma lo stato G in HTML
// VISTA.tipo: 'tv' (solo pubblico) · 'tel' (regia sul telefono) · 'solo' (tutto su un dispositivo)
var VISTA={tipo:'solo',menu:false,sbircia:false,ruolo:'regia'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function B(a,v,l,cls,dis){return '<button data-a="'+a+'"'+(v===null||v===undefined?'':" data-v='"+esc(JSON.stringify(v)).replace(/'/g,'&#39;')+"'")+' class="'+(cls||'')+'"'+(dis?' disabled':'')+'>'+l+'</button>';}
function pan(txt,cls,key){return '<div class="pan '+(cls||'')+'" data-an="'+esc(key||'')+'"><span><b class="tx">'+txt+'</b></span></div>';}
var ANELLO='<i class="lk"></i>',ANELLO_ON='<i class="lk on"></i>';
function celle(sol,n){return '<b class="cel">'+sol.split('').map(function(c,i){return c===' '?'<u class="sp"></u>':'<u'+(i<n?' class="v">'+esc(c):'>')+'</u>';}).join('')+'</b>';}

function logo(){return '<div class="logo" aria-label="Reazione a catena">'+pan('Reazione','w','l1')+ANELLO_ON+pan('a catena','oro','l2')+'</div>';}
function ring(){
  if(!G.tm)return '';
  return '<div class="ring" data-ring><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="p" cx="50" cy="50" r="44" pathLength="100"/></svg><b data-tm></b></div>';
}
function tabellone(){
  function sq(i){var on=G.scr==='gioco'&&!(G.sol)&&G.turn===i||G.scr==='spareggio'&&(G.turn<0||G.turn===i);
    var val=G.f&&!G.f.duello&&G.f.t===i&&G.scr==='gioco'&&G.man===3?G.f.pot:G.t[i].p;
    return '<div class="sq s'+i+(on?' on':'')+(G.f&&G.man===3&&(!G.f.duello||G.scr==='end')&&G.f.t!==i?' giu':'')+'"><em>'+esc(nome(i))+'</em><strong data-num="p'+i+'">'+val+'</strong></div>';}
  var tot=G.x&&G.scr==='gioco'?' · '+(G.x.i+1)+' di '+G.x.l.length:G.man===3&&G.f&&G.scr==='gioco'?' · catena '+(G.f.i+1)+' di '+G.f.l.length:'';
  return '<header class="tab">'+sq(0)+'<div class="mz"><small>'+(G.scr==='spareggio'?'Spareggio':G.scr==='end'?'Fine puntata':(G.man+1)+'ª manche')+'</small><span>'+esc(G.scr==='spareggio'?'La catena che decide':G.man===3&&duello()?'Il duello finale':MANCHE[G.man].n)+tot+'</span></div>'+sq(1)+'</header>';
}

// ── Parte pubblica: quello che vede tutta la famiglia ──
function pubblico(){
  switch(G.scr){
    case 'setup':return '<section class="st centro">'+logo()+'<div class="due">'+[0,1].map(function(i){return '<div class="card s'+i+'"><h2>'+esc(nome(i))+'</h2><p>'+(membri(i).map(esc).join(' · ')||(duello()?(cpu(i)?'🤖':'Pronto a giocare'):'In attesa dei concorrenti…'))+'</p></div>';}).join('')+'</div><p class="nota">Scrivete nomi e concorrenti dal telefono</p></section>';
    case 'intro':var m=MANCHE[G.man];
      return '<section class="st centro intro"><p class="num" data-an="n'+G.man+'">'+(G.man+1)+'ª manche</p><h1 data-an="h'+G.man+'">'+esc(G.man===3&&duello()?'Il duello finale':m.n)+'</h1><ul>'+regoleManche(G.man).map(function(r,i){return '<li data-an="r'+G.man+i+'" style="--i:'+(i+1)+'">'+esc(r)+'</li>';}).join('')+'</ul>'+
        (G.man===3&&!duello()?'<p class="fsq s'+(G.t[0].p>=G.t[1].p?0:1)+'">In gioco: <b>'+esc(nome(G.t[0].p>=G.t[1].p?0:1))+'</b></p>':'')+'</section>';
    case 'recap':var a=G.t[0].p,b=G.t[1].p;
      return '<section class="st centro"><p class="num">Fine '+(G.man+1)+'ª manche</p><h1>'+(a===b?'Parità perfetta!':esc(nome(a>b?0:1))+' in testa')+'</h1><div class="due">'+[0,1].map(function(i){return '<div class="card s'+i+(G.t[i].p>=G.t[1-i].p?' lead':'')+'"><h2>'+esc(nome(i))+'</h2><strong class="big" data-num="r'+i+'">'+G.t[i].p+'</strong></div>';}).join('')+'</div>'+
        (G.man===2&&duello()?'<p class="nota">Nel duello finale si può ancora ribaltare tutto.</p>':G.man===2?'<p class="nota">'+(a===b?'Serve uno spareggio: una catena, vince chi risponde per primo.':esc(nome(a>b?0:1))+' va in finalissima.')+'</p>':'')+'</section>';
    case 'end':var f=G.f;
      return '<section class="st centro fine s'+f.t+'"><p class="num">'+(duello()?'Vince la puntata':'Vincono la puntata')+'</p><h1 class="vinc" data-an="vv">'+esc(nome(f.t))+'</h1><p class="nomi">'+membri(f.t).map(esc).join(' · ')+'</p>'+pan('<b data-num="fin">'+f.pot+'</b> punti','oro w','fp')+
        '<p class="nota">'+(f.duello?(cpu(f.t)?'Stavolta è andata così. Rivincita?':'Complimenti!')+'<br>'+esc(nome(1-f.t))+': '+G.t[1-f.t].p+' punti</p></section>':'Montepremi di partenza '+f.ini+' · '+(f.err===0?'nessun errore!':f.err===1?'un errore':f.err+' errori')+'<br>'+esc(nome(1-f.t))+': '+G.t[1-f.t].p+' punti</p></section>');
    case 'spareggio':return pubCatena();
  }
  return [pubEnigma,pubCatena,pubIntesa,pubFinale][G.man]();
}
function esito(){
  if(G.wait==='sus')return '<p class="es sus">'+(G.detto?'«'+esc(G.detto)+'»… ':'')+'Vediamo…</p>';
  if(G.sol)return '<p class="es '+(G.sol.t>=0?'ok s'+G.sol.t:'')+'" data-an="es'+G.sol.t+G.x.i+'">'+(G.sol.t>=0?'Esatto! +'+G.sol.p+' a '+esc(nome(G.sol.t)):'Questa non l’ha presa nessuno')+'</p>';
  if(G.err)return '<p class="es ko" data-an="er'+G.x.i+'.'+G.turn+'.'+G.open+'">'+(G.err.tempo?'Tempo scaduto!':'No, non è questa!')+''+(duello()&&!(G.prov||[]).length?' Nuovo aiuto per tutti. ':'')+((G.cfg.passa||duello()||G.tie)&&G.turn>=0?' Tocca a '+esc(nome(G.turn)):' Riprovate')+'</p>';
  return '<p class="es">'+(G.turn>=0?'Tocca a <b class="t'+G.turn+'">'+esc(nome(G.turn))+'</b>':'Risponde chi è più veloce')+'</p>';
}
function risposta(){return G.tm&&!G.sol?'<div class="rt">'+ring()+esito()+'</div>':esito();}
function pubEnigma(){
  var e=ENIGMI[G.x.l[G.x.i]],k=G.x.l[G.x.i];
  return '<section class="st"><div class="ind">'+DOMANDE.map(function(q,i){var ap=i<G.open;
    return '<div class="ri'+(ap?' ap':G.sol?' dopo':'')+(i===G.open-1&&!G.sol?' ora':'')+'"><b>'+q+'</b><p>'+(ap||G.sol?'<span data-an="e'+k+i+'">'+esc(e.i[i])+'</span>':'')+'</p><em>'+G.cfg['a'+(i+1)]+'</em></div>';}).join('')+'</div>'+
    pan(G.sol?esc(e.s):G.wait?'?':'. . .',G.sol?(G.sol.t>=0?'ok':'oro'):'vuoto'+(G.wait?' batte':''),G.sol?'so'+k:'')+risposta()+'</section>';
}
function pubCatena(){
  var k=G.x.l[G.x.i],c=CATENE[k];
  return '<section class="st"><div class="cat l'+c.c.length+'">'+c.c.map(function(w,i){
    var h=i===c.h,on=G.sol&&(i===c.h||i===c.h+1),cl=h?(G.sol?(G.sol.t>=0?'ok':'oro'):'hid'+(G.wait?' batte':'')):'';
    return (i?(on?ANELLO_ON:ANELLO):'')+pan(h&&!G.sol?celle(w,G.lett):esc(w),cl,h&&G.sol?'cs'+k:'c'+k+'.'+i);}).join('')+'</div>'+
    (G.sol?'<p class="nota spi" data-an="sp'+k+'">'+esc(c.n)+'</p>':'<p class="nota">Vale <b class="val">'+valore()+'</b> punti</p>')+risposta()+'</section>';
}
function coppia(){var iv=G.iv,m=membri(iv.ord[iv.k]);if(m.length<2)return null;var n=m.length,ch=m[iv.s%n];return {ch:ch,altri:m.filter(function(x){return x!==ch;})};}
function pubIntesa(){
  var iv=G.iv,t=iv.ord[iv.k],L=iv.log[t],ok=L.filter(function(x){return x.r==='ok';}).length,c=coppia();
  var chi=c?'<p class="ruoli">Suggerisce <b>'+esc(c.ch)+'</b>, '+(c.altri.length>1?'indovinano':'indovina')+' <b>'+c.altri.map(esc).join(' e ')+'</b></p>':'';
  if(iv.raf)return pubRaffica(iv,t,L,ok);
  if(iv.st==='pronti')return '<section class="st centro"><p class="num">Tocca a</p><h1 class="t'+t+'">'+esc(nome(t))+'</h1>'+chi+'<p class="nota">'+(VISTA.tipo==='solo'?'Chi indovina si gira: la parola segreta comparirà sullo schermo.':'La parola segreta si vede solo sul telefono: datelo a chi suggerisce.')+'<br><b>'+G.cfg.t3+' secondi</b>, '+G.cfg.p3+' punti a parola</p></section>';
  var et={ok:'✓',passo:'↷',no:'✕',tempo:'⏱'};
  return '<section class="st centro inte">'+(iv.st==='gioco'?chi+ring():'<h1 class="t'+t+'">'+esc(nome(t))+'</h1>')+
    '<p class="conta"><strong data-num="iv'+iv.k+'">'+ok+'</strong> '+(ok===1?'parola indovinata':'parole indovinate')+'</p>'+
    '<div class="usate">'+L.map(function(x,i){return '<span class="u '+x.r+'" data-an="u'+iv.k+i+'">'+et[x.r]+' '+esc(x.w)+'</span>';}).join('')+'</div></section>';
}
function pubRaffica(iv,t,L,ok){
  var et={ok:'✓',passo:'↷',no:'✕',tempo:'⏱'};
  if(iv.st==='pronti')return '<section class="st centro"><p class="num">Tocca a</p><h1 class="t'+t+'">'+esc(nome(t))+'</h1><p class="nota">'+(cpu(t)?'Il computer pensa in fretta: ha un terzo del tempo.':'<b>'+G.cfg.t3+' secondi</b>, '+G.cfg.p3+' punti a parola. Il gioco suggerisce, tu indovini.')+'</p></section>';
  return '<section class="st centro inte raf">'+(iv.st==='gioco'?'<div class="raft">'+ring()+'<p class="conta"><strong data-num="iv'+iv.k+'">'+ok+'</strong> '+(ok===1?'indovinata':'indovinate')+'</p></div>'+
      '<div class="sugi">'+iv.sg.slice(0,iv.ns).map(function(s,i){return pan(esc(s),'','sg'+iv.usate.length+i);}).join('')+'</div>'+ANELLO+pan(celle(iv.w,G.cfg.dif>2&&iv.ns<2?0:1),'hid','')+(iv.no?'<p class="es ko">No, «'+esc(iv.no)+'» non è giusta</p>':'')
    :'<h1 class="t'+t+'">'+esc(nome(t))+'</h1><p class="conta"><strong>'+ok+'</strong> '+(ok===1?'parola indovinata':'parole indovinate')+'</p>')+
    '<div class="usate">'+(iv.st==='gioco'?L.slice(-4):L).map(function(x){return '<span class="u '+x.r+'">'+et[x.r]+' '+esc(x.w)+'</span>';}).join('')+'</div></section>';
}
function pubFinale(){
  var f=G.f,F=FINALI[f.l[f.i]],k=f.l[f.i],attive=VISTA.tipo!=='tv'&&f.st==='scelta'&&!G.wait&&!cpu(G.turn),h=F.h[f.step];
  var cat='<div class="cat l5">'+F.c.map(function(w,i){
    var fatto=i===0||i===4||(i-1)<f.step||f.st==='catena',ora=!fatto&&i-1===f.step,cl='';
    if(i>0&&i<4)cl=fatto?(f.ok[i-1]?'ok':'oro'):ora?'hid ora'+(G.wait?' batte':''):'vuoto';
    var acceso=i>0&&fatto&&(i<4||f.st==='catena');
    return (i?(acceso?ANELLO_ON:ANELLO):'')+pan(fatto?esc(w):ora?(f.sel&&f.sel.trim()?esc(f.sel):f.libera&&f.st==='scelta'?celle(w,f.aiuti>2?1:0):f.aiuti>2?esc(w[0])+' …':'?'):'',cl,fatto&&i>0&&i<4?'fs'+k+i:'f'+k+i);}).join('')+'</div>';
  var destra='';
  if(f.st==='catena')destra='<h2 class="chiusa" data-an="ch'+k+'">Catena chiusa!</h2><p class="nota">'+f.ok.reduce(function(a,b){return a+b;},0)+' su 3 indovinate</p>';
  else{
    if(f.st==='scelta')destra=(f.libera?(f.aiuti?'':'<p class="nota">Quale parola si lega a <b>'+esc(F.c[f.step])+'</b>?</p>'):'')+'<div class="opz">'+f.opz.map(function(w,i){var out=f.out.indexOf(w)>=0;
      var cl='op'+(out?' out':'')+(f.sel===w?' sel':'');return attive?B('fScegli',w,'<i>'+'ABC'[i]+'</i>'+esc(w),cl,out):'<div class="'+cl+'" data-an="o'+k+f.step+i+'"><i>'+'ABC'[i]+'</i>'+esc(w)+'</div>';}).join('')+'</div>'+
      (f.aiuti?'<div class="aiu"><p data-an="a1'+k+f.step+'">'+esc(h[2])+'</p>'+(f.aiuti>1?'<p data-an="a2'+k+f.step+'">«'+esc(h[3].replace(/_+/g,'…'))+'»</p>':'')+(f.aiuti>2?'<p data-an="a3'+k+f.step+'">Comincia con <b>'+esc(F.c[f.step+1][0])+'</b></p>':'')+'</div>':'');
    else destra='<p class="nota">'+(f.step===0?'Da <b>'+esc(F.c[0])+'</b> a <b>'+esc(F.c[4])+'</b>, un anello alla volta.':'Prossimo anello: cosa si lega a <b>'+esc(F.c[f.step])+'</b>?')+'</p>';
  }
  var msg=G.wait?'<p class="es sus">'+(f.sel&&f.sel.trim()?esc(f.sel)+'… s':'S')+'arà l’anello giusto?</p>':G.err?'<p class="es ko" data-an="fe'+f.err+'">'+(G.err.tempo?'Tempo scaduto!':'Risposta sbagliata!')+' −'+(f.duello?G.cfg.dp:G.cfg.pen)+'</p>':f.duello&&f.st!=='catena'?'<p class="es">Tocca a <b class="t'+G.turn+'">'+esc(nome(G.turn))+'</b></p>':'';
  return '<section class="st finale"><div class="col">'+cat+'</div><div class="col dx"><div class="pot">'+(f.duello?'<small>In palio</small><strong>'+G.cfg.d4+'</strong>':'<small>Montepremi</small><strong data-num="pot">'+f.pot+'</strong>')+ring()+'</div>'+destra+msg+'</div></section>';
}

// ── Comandi del conduttore ──
function carta(){           // la soluzione: sul telefono-regia sempre visibile, su un solo dispositivo da sbirciare
  var s=soluzione();if(!s||G.sol||!G.cfg.cond)return '';
  if(VISTA.tipo==='tel')return '<p class="sol"><small>Soluzione, la vedi solo tu</small>'+esc(s.s)+'</p>';
  return B('@sbircia',null,VISTA.sbircia?'🤫 '+esc(s.s):'👁 Sbircia','lieve'+(VISTA.sbircia?' ap':''));
}
function giudizio(pronto){
  if(!G.cfg.cond)return '<div class="scrivi" data-tieni><input data-in="prova" placeholder="Scrivi la risposta" autocomplete="off" autocapitalize="characters" enterkeyhint="done"'+(pronto?'':' disabled')+'>'+B('@prova',null,'Rispondi','pri',!pronto)+'</div>';
  if(G.turn<0&&G.scr==='spareggio')return B('giusto',0,'✓ '+esc(nome(0)),'s0 sq2')+B('giusto',1,'✓ '+esc(nome(1)),'s1 sq2')+B('sbagliato',null,'✕ Sbagliato','ko');
  return B('giusto',null,'✓ Giusto','ok',!pronto)+B('sbagliato',null,'✕ Sbagliato','ko',!pronto);
}
function comandi(){
  var d='',w=!!G.wait;
  if(cpu(G.turn)&&!G.sol&&(G.scr==='gioco'&&!(G.man===2&&G.iv.st==='fine')&&!(G.man===3&&G.f.st==='catena')||G.scr==='spareggio'))return '<nav class="dock"><p class="nota pensa">🤖 Il computer ci pensa…</p></nav>';
  switch(G.scr){
    case 'setup':return moduli();
    case 'intro':d=B('avvia',null,G.man===3?(duello()?'Via al duello!':'Via alla finalissima!'):'Via alla manche!','pri wide');break;
    case 'recap':d=B('avanti',null,G.man<2?'Manche successiva':duello()?'Al duello finale!':G.t[0].p===G.t[1].p?'Allo spareggio!':'Alla finalissima!','pri wide');break;
    case 'end':d=B('nuova',null,'Nuova puntata','pri wide');break;
    default:
      if(G.man===2&&G.scr==='gioco')d=cmdIntesa();
      else if(G.man===3&&G.scr==='gioco')d=cmdFinale();
      else{
        var ult=G.x.i+1>=G.x.l.length,en=G.man===0&&!G.tie;
        if(G.sol)d=B('avanti',null,G.tie?(G.sol.t<0?'Un’altra catena':G.f?'E il vincitore è…':'Alla finalissima!'):ult?'Fine manche':en?'Prossimo enigma':'Prossima catena','pri wide');
        else{
          var pr=en?G.open>0:true;
          var ind=duello()?B('passo',null,'↷ Passo','sec'):en?(G.open<4?B('indizio',null,DOMANDE[G.open]+' · vale '+G.cfg['a'+(G.open+1)],G.open?'sec':'pri wide'):''):B('lettera',null,'Una lettera · −'+G.cfg.bl,'sec',G.lett>=soluzione().s.length-1);
          var ca=carta(),tel=VISTA.tipo==='tel';d=(tel?ca:'')+(en&&!G.open?'':giudizio(pr))+ind+(tel?'':ca)+(pr&&!duello()?B('rivela',null,'Rivela a tutti','lieve'):'');
        }
      }
  }
  return '<nav class="dock'+(w?' ferma':'')+'">'+d+'</nav>';
}
function cmdIntesa(){
  var iv=G.iv,t=iv.ord[iv.k],c=coppia();
  if(iv.raf&&iv.st==='pronti')return B('ivVia',null,'Via al tempo!','pri wide');
  if(iv.raf&&iv.st==='gioco')return (G.cfg.cond?carta()+B('ivOk',null,'✓ Indovinata','ok'):giudizio(true))+B('suggerisci',null,'Altro suggerimento','sec',iv.ns>1)+B('ivPasso',null,'↷ Passo','lieve');
  if(iv.st==='pronti')return (c?B('ivRuoli',null,'Cambia suggeritore','lieve'):'')+B('ivVia',null,'Via al tempo!','pri wide');
  if(iv.st==='gioco')return '<div class="segreta" data-an="w'+iv.usate.length+'"><small>Parola segreta</small>'+esc(iv.w)+'</div>'+B('ivOk',null,'✓ Indovinata','ok')+B('ivPasso',null,'↷ Passo','sec')+B('ivNo',null,'Non valido','lieve')+B('ivStop',null,'Ferma il tempo','lieve');
  return '<p class="nota">Tocca una parola per correggere il verdetto</p><div class="corr">'+iv.log[t].map(function(x,i){return B('ivCorreggi',i,(x.r==='ok'?'✓ ':'✕ ')+esc(x.w),'mini '+(x.r==='ok'?'ok':'sec'));}).join('')+'</div>'+B('ivAvanti',null,iv.k===0?'Tocca a '+esc(nome(iv.ord[1])):'Fine manche','pri wide');
}
function cmdFinale(){
  var f=G.f,F=FINALI[f.l[f.i]];
  if(f.st==='catena')return B('fAvanti',null,f.i+1<f.l.length?'Prossima catena':f.duello&&G.t[0].p===G.t[1].p?'Parità: allo spareggio!':'E il vincitore è…','pri wide');
  if(f.st==='attesa')return B('fVia',null,f.libera?'Via alla prossima parola':'Mostra le tre parole','pri wide');
  if(f.libera){var car=carta();return (VISTA.tipo==='tel'?car:'')+giudizio(true)+cmdAiuto(f)+(VISTA.tipo==='tel'?'':car);}
  return (G.cfg.cond?(VISTA.tipo==='tel'?'<p class="sol"><small>Risposta giusta, la vedi solo tu</small>'+esc(F.c[f.step+1])+'</p>':''):'')+cmdAiuto(f);
}
function cmdAiuto(f){
  return B('fAiuto',null,f.aiuti>=3?'Aiuti finiti':'Aiuto '+(f.aiuti+1)+': '+['definizione','frase','iniziale'][f.aiuti]+' · −'+G.cfg.ca,'sec'+(f.libera?'':' wide'),f.aiuti>=3);
}
function scelta(k,val,voci){return '<div class="seg">'+voci.map(function(x){return B(k==='mod'?'modo':'livello',k==='mod'?x[0]:{k:k,n:x[0]},x[1],val===x[0]?'on':'');}).join('')+'</div>';}
function moduli(){
  var mod=G.cfg.mod;
  return '<section class="st setup">'+(VISTA.tipo==='solo'?logo():'')+scelta('mod',mod,[['sq','👥 A squadre'],['uno','⚔️ Uno contro uno'],['pc','🤖 Contro il computer']])+'<div class="due">'+[0,1].map(function(i){var t=G.t[i];
    if(cpu(i))return '<div class="card s1"><p class="lab">Bravura del computer</p>'+scelta('cpu',G.cfg.cpu,[[1,'Distratto'],[2,'Sveglio'],[3,'Campione']])+'</div>';
    if(mod!=='sq')return '<div class="card s'+i+'"><label>'+(mod==='pc'?'Il tuo nome':(i+1)+'° giocatore')+'<input data-p="t.'+i+'.n" value="'+esc(t.n)+'" placeholder="'+(mod==='pc'?'Tu':'Giocatore '+(i+1))+'" maxlength="18" autocomplete="off"></label></div>';
    return '<div class="card s'+i+'"><label>Nome della squadra<input data-p="t.'+i+'.n" value="'+esc(t.n)+'" placeholder="'+(i?'Squadra Blu':'Squadra Arancio')+'" maxlength="18" autocomplete="off"></label><p class="lab">Concorrenti (due o tre)</p>'+
      [0,1,2].map(function(j){return '<input data-p="t.'+i+'.m.'+j+'" value="'+esc(t.m[j])+'" placeholder="'+(j+1)+(j===2?'° (se c’è)':'° concorrente')+'" maxlength="16" autocomplete="off">';}).join('')+'</div>';}).join('')+'</div>'+
    '<div class="dif"><span>Difficoltà</span>'+scelta('dif',G.cfg.dif,[[1,'Facile'],[2,'Media'],[3,'Difficile']])+'</div><div class="dif"><span>Secondi per rispondere</span>'+scelta('tr',G.cfg.tr,[[0,'Senza'],[20,'20'],[30,'30'],[40,'40'],[60,'60']])+'</div><div class="row">'+(mod==='pc'?'':B('regola',{k:'cond',d:1},(G.cfg.cond?'🎙 Con conduttore':'⌨️ Senza conduttore')+'<small>'+(G.cfg.cond?'risposte a voce':'risposte scritte')+'</small>','sec'))+B('@regole',null,'⚙️ Regole<small>punti, tempi e durata</small>','sec')+'</div>'+B('comincia',null,'Comincia la puntata','pri wide gran')+'</section>';
}
function regole(){
  return '<div class="reg">'+REGOLE.map(function(r){
    if(r.g)return '<h3>'+esc(r.g)+'</h3>';
    var v=G.cfg[r.k];
    if(r.k==='cond'&&G.cfg.mod==='pc'||r.k==='cpu'&&G.cfg.mod!=='pc')return '';
    if(typeof r.v==='boolean')return '<div class="rg"><span>'+esc(r.l)+'</span>'+B('regola',{k:r.k,d:1},v?'Sì':'No','mini '+(v?'ok':'sec'))+'</div>';
    return '<div class="rg"><span>'+esc(r.l)+'</span>'+B('regola',{k:r.k,d:-1},'−','mini sec',v<=r.min)+'<b>'+v+'</b>'+B('regola',{k:r.k,d:1},'+','mini sec',v>=r.max)+'</div>';}).join('')+B('regoleBase',null,'Rimetti le regole di partenza','lieve wide')+'</div>';
}
function menu(){
  var m=VISTA.menu;if(!m)return '';
  var gioca=G.scr!=='setup',h='<div class="velo"><div class="menu" role="dialog" aria-label="Regia"><div class="mt"><h2>'+(m==='regole'?'Regole':'Regia')+'</h2>'+B('@chiudi',null,'Chiudi','sec mini')+'</div>';
  if(m!=='regole'){
    if(gioca)h+='<div class="row">'+B('pausa',null,G.pause?'▶ Riprendi':'⏸ Pausa','pri')+B('annulla',null,'↩ Annulla ultima mossa','sec')+'</div>'+
      '<h3>Punti a mano</h3>'+[0,1].map(function(i){var p=G.f&&G.man===3&&G.f.t===i?G.f.pot:G.t[i].p;return '<div class="rg s'+i+'"><span>'+esc(nome(i))+'</span>'+[-25,-5].map(function(n){return B('punti',{t:i,n:n},'−'+(-n),'mini sec');}).join('')+'<b>'+p+'</b>'+[5,25].map(function(n){return B('punti',{t:i,n:n},'+'+n,'mini sec');}).join('')+'</div>';}).join('')+
      (G.scr==='gioco'&&G.man<2&&!duello()?B('turno',null,'Passa il turno all’altra squadra','sec wide'):'')+
      '<h3>Vai alla manche</h3><div class="row q">'+MANCHE.map(function(x,i){return B('manche',i,(i+1)+'ª'+(i===G.man?' ↻':''),i===G.man?'pri mini':'sec mini');}).join('')+'</div>';
    h+='<h3>Altro</h3><div class="row">'+B('@suoni',null,SND?'🔊 Suoni accesi':'🔇 Suoni spenti','sec')+B('@regole',null,'⚙️ Regole','sec')+(VISTA.tipo!=='tel'?B('@schermo',null,'⛶ Schermo intero','sec'):'')+(gioca?B('nuova',null,'Chiudi la puntata','ko'):'')+'</div>';
  }else h+=regole();
  return h+'</div></div>';
}
function suggeritore(){
  var iv=G.iv,gioca=G.scr==='gioco'&&G.man===2&&iv.st==='gioco';
  return '<section class="st centro sugg">'+(gioca?ring()+'<div class="segreta mega" data-an="w'+iv.usate.length+'"><small>Fai indovinare con una sola parola</small>'+esc(iv.w)+'</div>':'<h1>Telefono di chi suggerisce</h1><p class="nota">Qui comparirà la parola segreta quando parte il tempo dell’Intesa vincente.</p>')+B('@ruolo',null,'Torna alla regia','lieve')+'</section>';
}
