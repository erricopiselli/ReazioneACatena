// ═══ SUONI ═══ tutto sintetizzato: nessun file da scaricare
var SND=true;try{SND=localStorage.getItem('rac_snd')!=='0';}catch(e){}
var AC=null,NOISE=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state!=='running'&&AC.state!=='closed'){try{AC.resume();}catch(e){}}return AC;}
function tone(fq,d,type,vol,when){if(!SND)return;var a=ac();if(!a)return;var t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=fq;g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05);}
function tac(when,vol,freq){
  if(!SND)return;var a=ac();if(!a)return;
  if(!NOISE){NOISE=a.createBuffer(1,Math.floor(a.sampleRate*.03),a.sampleRate);var d=NOISE.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,4);}
  var t=a.currentTime+(when||0),src=a.createBufferSource(),bp=a.createBiquadFilter(),g=a.createGain();
  src.buffer=NOISE;bp.type='bandpass';bp.frequency.value=freq||1800;bp.Q.value=1.1;g.gain.value=vol||.22;
  src.connect(bp);bp.connect(g);g.connect(a.destination);src.start(t);
}
function thud(when,vol){
  if(!SND)return;var a=ac();if(!a)return;
  if(!NOISE)tac(0,0);
  var t=a.currentTime+(when||0),src=a.createBufferSource(),lp=a.createBiquadFilter(),g=a.createGain();
  src.buffer=NOISE;lp.type='lowpass';lp.frequency.value=900;g.gain.value=vol||.5;
  src.connect(lp);lp.connect(g);g.connect(a.destination);src.start(t);
  var o=a.createOscillator(),og=a.createGain();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(70,t+.08);
  og.gain.setValueAtTime((vol||.5)*.7,t);og.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(og);og.connect(a.destination);o.start(t);o.stop(t+.12);
  tac(when+.005,(vol||.5)*.35,3200);
}
var MUS=null,MNOISE=null;
function musicStop(){if(!MUS)return;var m=MUS;MUS=null;clearInterval(m.iv);try{var t=m.a.currentTime;m.out.gain.cancelScheduledValues(t);m.out.gain.setValueAtTime(m.out.gain.value,t);m.out.gain.linearRampToValueAtTime(0,t+.15);m.oscs.forEach(function(o){o.stop(t+.3);});}catch(e){}}
function musicStart(dur){
  musicStop();if(!SND)return;var a=ac();if(!a)return;
  if(!MNOISE){MNOISE=a.createBuffer(1,Math.floor(a.sampleRate*.05),a.sampleRate);var d=MNOISE.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,6);}
  var out=a.createGain();out.gain.setValueAtTime(0,a.currentTime);out.gain.linearRampToValueAtTime(dur?1:.45,a.currentTime+.4);out.connect(a.destination);
  var lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;lp.Q.value=5;lp.connect(out);
  var dg=a.createGain();dg.gain.value=.03;dg.connect(lp);
  var oscs=[55,55.6,82.6].map(function(f){var o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(dg);o.start();return o;});
  MUS={a:a,out:out,lp:lp,oscs:oscs,dur:dur,t0:a.currentTime,next:a.currentTime+.08,beat:0};
  MUS.iv=setInterval(musTick,40);
}
function mNote(m,t,f,d,type,vol){var a=m.a,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(m.out);o.start(t);o.stop(t+d+.05);}
function mKick(m,t,vol){var a=m.a,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(m.out);o.start(t);o.stop(t+.35);}
function mTick(m,t,vol){var a=m.a,s=a.createBufferSource(),h=a.createBiquadFilter(),g=a.createGain();s.buffer=MNOISE;h.type='highpass';h.frequency.value=6000;g.gain.value=vol;s.connect(h);h.connect(g);g.connect(m.out);s.start(t);}
function musTick(){
  var m=MUS;if(!m)return;var now=m.a.currentTime,p=m.dur?Math.min(1,Math.max(0,(now-m.t0)/m.dur)):.3+.15*Math.sin((now-m.t0)/6); // senza timer: tensione costante che ondeggia
  m.lp.frequency.setTargetAtTime(260+p*2200,now,.25);
  while(m.next<now+.15){var t=m.next,b=m.beat,iv=.34-.24*Math.pow(p,1.4);
    if(b%2===0)mKick(m,t,.5);mTick(m,t,b%2?.1:.05);
    if(b%8===0)mNote(m,t,b%16?110:116.5,iv*6,'triangle',.07);
    if(p>.75)mNote(m,t,b%2?1760:1318.5,.06,'square',.03);
    m.next+=iv;m.beat++;}
}
// sblocca l'audio al primo tasto o tocco (le TV lo tengono spento finché non si preme qualcosa)
// iPhone: i suoni partono solo dopo un tocco vero (touchend/click) e, col tasto silenzioso attivo,
// vengono zittiti. Diciamo al sistema che è "riproduzione" (come la musica) e teniamo acceso un audio muto.
var UNLOCKED=false,SILENT=null;
function silentWav(){var n=800,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=function(o,t){for(var i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i);};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);for(var i=0;i<n;i++)b[44+i]=128;
  var s='';for(var j=0;j<b.length;j++)s+=String.fromCharCode(b[j]);return 'data:audio/wav;base64,'+btoa(s);}
function unlockAudio(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
  var a=ac();if(!a)return;
  if(!UNLOCKED){try{var src=a.createBufferSource();src.buffer=a.createBuffer(1,1,22050);src.connect(a.destination);src.start(0);}catch(e){}}
  if(SND&&!SILENT){try{SILENT=new Audio(silentWav());SILENT.loop=true;SILENT.setAttribute('playsinline','');var pp=SILENT.play();if(pp&&pp.catch)pp.catch(function(){SILENT=null;});}catch(e){SILENT=null;}}
  if(a.state==='running')UNLOCKED=true;
}
['pointerdown','pointerup','touchstart','touchend','click','keydown'].forEach(function(ev){document.addEventListener(ev,unlockAudio,{passive:true,capture:true});});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&AC)ac();});
function ottoni(note,dur,vol,when){note.forEach(function(f){tone(f,dur,'sawtooth',vol||.045,when);tone(f*1.004,dur,'sawtooth',(vol||.045)*.7,when);});}
function rullo(ms){if(!SND)return;var n=ms/45;for(var i=0;i<n;i++){thud(i*.045,.06+.3*(i/n));}tone(58,ms/1000,'sine',.12);}
function sfx(n,x){
  if(!SND)return;
  if(n==='ok'){tone(880,.22,'sine',.18);tone(1320,.3,'sine',.12,.07);}
  else if(n==='giusto'){[523,659,784,1047].forEach(function(f,i){tone(f,.4,'triangle',.18,i*.07);});ottoni([523,659,784],.7,.04,.28);tone(110,.5,'sine',.25,.28);}
  else if(n==='sbagliato'||n==='no'){tone(160,.35,'sawtooth',.13);tone(113,.6,'sawtooth',.13,.16);}
  else if(n==='passo'){tone(500,.1,'triangle',.12);tone(380,.14,'triangle',.1,.08);}
  else if(n==='indizio'){for(var i=0;i<6;i++)tone(700+i*160,.07,'square',.025,i*.035);tone(1760,.35,'sine',.1,.2);tone(82,.3,'sine',.25,.2);}
  else if(n==='rivela'){tone(392,.4,'triangle',.14);tone(311,.6,'triangle',.13,.18);}
  else if(n==='via'){tone(660,.12,'triangle',.14);tone(990,.22,'triangle',.13,.1);}
  else if(n==='annulla'){tone(600,.1,'sine',.1);tone(450,.14,'sine',.1,.08);}
  else if(n==='suspense')rullo(x||1500);
  else if(n==='gong'){[[98,.24,3.2],[146,.12,2.6],[196,.1,2.2],[261,.07,1.8]].forEach(function(y){tone(y[0],y[2],'sine',y[1]);});}
  else if(n==='bip'){tone(1100,.07,'square',.05);}
  else if(n==='sigla'){[[262,330,392],[294,370,440],[330,415,494],[392,494,587]].forEach(function(c,i){ottoni(c,.28,.04,i*.2);thud(i*.2,.5);});ottoni([523,659,784],1.1,.045,.85);tone(65,1.2,'sine',.25,.85);}
  else if(n==='fanfara'){ottoni([392,494,587],.18,.045,0);ottoni([392,494,587],.18,.045,.22);ottoni([523,659,784],.9,.05,.44);thud(.44,.6);}
  else if(n==='vittoria'){[0,.16,.32].forEach(function(t){ottoni([392,494,587],.13,.045,t);thud(t,.4);});ottoni([523,659,784],.45,.05,.5);ottoni([587,740,880],.45,.05,.95);ottoni([784,988,1175],1.8,.05,1.4);[1047,1319,1568,2093].forEach(function(f,i){tone(f,.6,'triangle',.1,1.5+i*.12);});tone(65,2,'sine',.25,1.4);}
}
function setSnd(v){SND=v;try{localStorage.setItem('rac_snd',v?'1':'0');}catch(e){}if(v)sfx('ok');else{musicStop();if(SILENT){try{SILENT.pause();}catch(e){}SILENT=null;}}}
