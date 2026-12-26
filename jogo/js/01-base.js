'use strict';
// ===== utilidades, salvamento, som e controles =====
const TAU=Math.PI*2,T=16;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const hyp=Math.hypot;
const angD=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const wpick=(arr,w)=>{let s=0;for(const x of arr)s+=w(x);let r=Math.random()*s;for(const x of arr){r-=w(x);if(r<=0)return x}return arr[arr.length-1]};
const $=id=>document.getElementById(id);
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const fmtT=s=>{s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

// ----- salvamento -----
// três jogos salvos, cada um com seu personagem
const CHAVE='casulo41';let SLOT=1;
const novoChar=()=>({lvl:1,xp:0,pts:0,perks:{},coins:0,weps:[{id:'pistola',rar:0,ammo:0}],cur:0,fury:0,hp:0});
const novoSave=()=>({v:2,cores:0,meta:{},arsenal:{pistola:0},zoneMax:0,frags:[],ach:{},char:novoChar(),pos:{z:0,f:0},where:'camp',floors:{},done:{},abis:null,when:0,
  stats:{kills:0,deaths:0,coins:0,bosses:0,chests:0,secrets:0,dashes:0,comboMax:0,levelMax:0,crits:0,time:0,floors:0,elites:0,furies:0,shrines:0,legend:0,depth:0},
  contracts:[],unit:41,endings:{},seen:{},hard:false,
  set:{music:.6,sfx:.8,vib:true,shake:1,num:true,ajuda:false,lay:{},bs:1}});
let SV=novoSave();
const slotKey=n=>n===1?CHAVE:CHAVE+'_'+n;
function arruma(s){ // completa campos e converte o jogo salvo da primeira versão
  const d=novoSave(),n=Object.assign(novoSave(),s);n.stats=Object.assign(d.stats,s.stats);n.set=Object.assign(d.set,s.set);n.char=Object.assign(d.char,s.char);
  if(s.v<2){const r=s.run,c=n.char;c.lvl=Math.max(1,(s.stats||{}).levelMax||1,r?r.lvl:1);c.pts=2*(c.lvl-1)+2*((s.meta||{}).perk||0);if(r){c.coins=r.coins||0;if(r.weps)c.weps=r.weps}
    n.arsenal={pistola:0};for(const k in s.arsenal||{})n.arsenal[k]=0;for(const k in s.seen||{})if(k.startsWith('w_'))n.arsenal[k.slice(2)]=0;for(const w of c.weps)n.arsenal[w.id]=Math.max(n.arsenal[w.id]||0,w.rar);
    n.pos=r&&!r.depth?{z:r.zone,f:r.floor}:{z:n.zoneMax,f:0};for(let i=0;i<n.pos.z*3+n.pos.f;i++)n.done[i]=1;n.where=n.seen.intro?'hub':'camp';n.v=2;n.novidade=1;delete n.run}
  return n;
}
function lerSlot(n){try{const s=JSON.parse(localStorage.getItem(slotKey(n)));return s&&s.v?arruma(s):null}catch(e){return null}}
function loadSave(n){if(n)SLOT=n;else try{SLOT=+localStorage.getItem(CHAVE+'_slot')||1}catch(e){}
  SV=lerSlot(SLOT)||novoSave();try{localStorage.setItem(CHAVE+'_slot',SLOT)}catch(e){}}
function save(){try{const t=JSON.stringify(SV);localStorage.setItem(slotKey(SLOT),t);if(typeof NUV!=='undefined')NUV.marca();return localStorage.getItem(slotKey(SLOT))===t}catch(e){return false}}
loadSave();
function vib(p){if(SV.set.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}

// ----- som -----
const AU={ctx:null,last:{},zone:-1,step:0,next:0,heat:0,on:false};
function auInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{
    const c=AU.ctx=new C();
    AU.master=c.createDynamicsCompressor();AU.master.threshold.value=-16;AU.master.ratio.value=6;AU.master.connect(c.destination);
    AU.sfx=c.createGain();AU.mus=c.createGain();AU.lp=c.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=9000;
    AU.sfx.connect(AU.master);AU.mus.connect(AU.lp);AU.lp.connect(AU.master);auVol();
    const n=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=n;
    // eco simples
    const dl=c.createDelay(1),fb=c.createGain();dl.delayTime.value=.33;fb.gain.value=.35;AU.echo=c.createGain();AU.echo.gain.value=.35;
    AU.echo.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(AU.mus);
    AU.next=c.currentTime+.1;setInterval(auSeq,50);
  }catch(e){AU.ctx=null}
}
function auVol(){if(AU.ctx){AU.sfx.gain.value=SV.set.sfx*.55;AU.mus.gain.value=SV.set.music*.42}}
function tone(o){ // f,f2,d,t,v,type,dl,out
  const c=AU.ctx,t=(o.at||c.currentTime)+(o.dl||0),s=c.createOscillator(),g=c.createGain();
  s.type=o.type||'square';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+o.d);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(o.v||.2,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0008,t+o.d);
  s.connect(g);g.connect(o.out||AU.sfx);if(o.echo)g.connect(AU.echo);s.start(t);s.stop(t+o.d+.03);
}
function nois(o){
  const c=AU.ctx,t=(o.at||c.currentTime)+(o.dl||0),s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();
  s.buffer=AU.noise;s.loop=true;f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.f||2000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(Math.max(30,o.f2),t+o.d);f.Q.value=o.q||.7;
  g.gain.setValueAtTime(o.v||.3,t);g.gain.exponentialRampToValueAtTime(.0008,t+o.d);
  s.connect(f);f.connect(g);g.connect(o.out||AU.sfx);s.start(t,Math.random()*.8);s.stop(t+o.d+.03);
}
const SFX={
  pistola(){nois({f:3800,f2:500,d:.09,v:.35});tone({f:520,f2:110,d:.08,v:.16})},
  smg(){nois({f:5200,f2:900,d:.05,v:.24});tone({f:700,f2:200,d:.045,v:.09})},
  escopeta(){nois({f:3200,f2:160,d:.24,v:.7});tone({f:210,f2:45,d:.2,v:.3,type:'sawtooth'})},
  rifle(){nois({f:4200,f2:500,d:.08,v:.36});tone({f:420,f2:90,d:.07,v:.15,type:'sawtooth'})},
  magnum(){nois({f:2600,f2:120,d:.28,v:.75});tone({f:300,f2:38,d:.26,v:.4})},
  lob(){tone({f:190,f2:420,d:.11,v:.3,type:'triangle'});nois({f:900,d:.06,v:.25})},
  laser(){tone({f:900+rnd(200),f2:640,d:.07,v:.05,type:'sawtooth'})},
  arco(){nois({ft:'highpass',f:3500,d:.07,v:.2});tone({f:1300,f2:180,d:.09,v:.1,type:'sawtooth'})},
  chama(){nois({f:900+rnd(500),f2:300,d:.12,v:.16})},
  serra(){tone({f:760,f2:1500,d:.12,v:.1,type:'sawtooth'});nois({ft:'highpass',f:4000,d:.08,v:.14})},
  rail(){tone({f:1900,f2:60,d:.4,v:.3,type:'sawtooth'});nois({f:7000,f2:200,d:.34,v:.5})},
  missil(){nois({f:600,f2:2600,d:.28,v:.3});tone({f:120,f2:320,d:.2,v:.16,type:'sawtooth'})},
  buraco(){tone({f:70,f2:260,d:.6,v:.4,type:'sine'});tone({f:75,f2:240,d:.6,v:.2,type:'sawtooth'})},
  lamina(){nois({ft:'bandpass',f:1200,f2:5200,d:.13,v:.4,q:2});tone({f:880,f2:440,d:.1,v:.07,type:'triangle'})},
  hit(){tone({f:240,f2:120,d:.045,v:.09});},
  crit(){tone({f:900,f2:1500,d:.07,v:.12});nois({f:5000,d:.04,v:.12})},
  die(){nois({f:1500,f2:140,d:.17,v:.34});tone({f:300,f2:50,d:.16,v:.18})},
  boom(){nois({f:1700,f2:50,d:.55,v:.95});tone({f:120,f2:26,d:.5,v:.55,type:'sine'})},
  hurt(){tone({f:190,f2:60,d:.22,v:.35,type:'sawtooth'});nois({f:1200,d:.12,v:.35})},
  dash(){nois({ft:'bandpass',f:700,f2:3600,d:.17,v:.36,q:1.4})},
  coin(){const b=1180+Math.min(AU.chain||0,14)*55;tone({f:b,d:.05,v:.08});tone({f:b*1.5,d:.09,v:.08,dl:.04})},
  xp(){const b=520*Math.pow(1.0595,Math.min(AU.xpc||0,20));tone({f:b,d:.07,v:.06,type:'triangle'})},
  heal(){[523,659,784].forEach((f,i)=>tone({f,d:.16,v:.12,dl:i*.06,type:'triangle'}))},
  level(){[392,523,659,784,1046].forEach((f,i)=>tone({f,d:.24,v:.15,dl:i*.065}));},
  chest(){[262,330,392,523,659,784,1046,1318].forEach((f,i)=>tone({f,d:.18,v:.12,dl:.03+i*.055,type:'triangle'}))},
  legend(){[262,392,523,659,784,1046,1318,1568].forEach((f,i)=>{tone({f,d:.55,v:.13,dl:i*.085});tone({f:f*1.005,d:.6,v:.08,dl:i*.085,type:'sawtooth'})})},
  combo(){const n=AU.cl||1;tone({f:330*Math.pow(1.122,n),d:.12,v:.15});tone({f:495*Math.pow(1.122,n),d:.2,v:.15,dl:.07})},
  door(){nois({f:700,f2:120,d:.28,v:.5});tone({f:85,f2:48,d:.25,v:.32})},
  open(){tone({f:180,f2:420,d:.28,v:.16,type:'triangle'});nois({f:1400,d:.2,v:.18})},
  clear(){[523,784,1046].forEach((f,i)=>tone({f,d:.3,v:.13,dl:i*.1}))},
  key(){[784,988,1175,1568].forEach((f,i)=>tone({f,d:.3,v:.12,dl:i*.09,type:'triangle'}))},
  frag(){[440,554,659,880,1108].forEach((f,i)=>tone({f,d:1,v:.1,dl:i*.16,type:'sine'}))},
  ui(){tone({f:680,d:.045,v:.09});},
  no(){tone({f:160,d:.12,v:.16});tone({f:120,d:.16,v:.16,dl:.09})},
  buy(){tone({f:700,d:.06,v:.12});tone({f:1050,d:.14,v:.14,dl:.06})},
  type(){tone({f:300+rnd(90),d:.02,v:.028})},
  warn(){tone({f:440,d:.13,v:.14});tone({f:440,d:.13,v:.14,dl:.2})},
  eshot(){tone({f:360,f2:210,d:.08,v:.06,type:'triangle'})},
  slam(){tone({f:95,f2:28,d:.4,v:.6,type:'sine'});nois({f:500,f2:60,d:.3,v:.6})},
  roar(){tone({f:130,f2:42,d:1.1,v:.42,type:'sawtooth'});tone({f:137,f2:46,d:1.1,v:.32,type:'square'});nois({f:900,f2:110,d:1,v:.45})},
  fury(){tone({f:110,f2:880,d:.5,v:.3,type:'sawtooth'});nois({f:300,f2:7000,d:.5,v:.4});tone({f:880,d:.4,v:.16,dl:.45})},
  beam(){tone({f:62,f2:58,d:.16,v:.18,type:'sawtooth'})},
  tele(){tone({f:1200,f2:200,d:.16,v:.13,type:'sine'})},
  reload(){tone({f:240,d:.03,v:.13});tone({f:380,d:.04,v:.13,dl:.08})},
  empty(){tone({f:190,d:.04,v:.12})},
  dead(){tone({f:330,f2:40,d:1.7,v:.36,type:'sawtooth'});nois({f:1500,f2:40,d:1.4,v:.55})},
  ach(){[659,784,988,1318].forEach((f,i)=>tone({f,d:.26,v:.13,dl:i*.08}))},
  tick(){tone({f:1500,d:.025,v:.06})}
};
function sfx(n){if(!AU.ctx||AU.ctx.state!=='running'||SV.set.sfx<=0)return;const t=AU.ctx.currentTime;if(t-(AU.last[n]||0)<.035)return;AU.last[n]=t;SFX[n]&&SFX[n]()}
// música gerada por passos; "heat" sobe no combate
const MUS=[
  {bpm:92, root:55,  sc:[0,3,5,7,10],bass:[0,-1,-1,0,-1,-1,3,-1,0,-1,-1,0,-1,5,-1,-1],arp:[0,2,4,2,5,4,2,1],w:'triangle'},
  {bpm:104,root:49,  sc:[0,2,3,7,8], bass:[0,-1,0,-1,-1,3,-1,-1,0,-1,0,-1,8,-1,7,-1],arp:[0,4,2,5,1,4,3,6],w:'triangle'},
  {bpm:118,root:41.2,sc:[0,1,5,7,8], bass:[0,0,-1,0,0,-1,0,-1,1,1,-1,0,0,-1,5,-1],arp:[0,2,0,3,0,4,0,5],w:'square'},
  {bpm:84, root:46.2,sc:[0,2,3,7,9], bass:[0,-1,-1,-1,-1,-1,7,-1,3,-1,-1,-1,-1,-1,2,-1],arp:[4,2,5,1,6,3,7,2],w:'sine'},
  {bpm:126,root:36.7,sc:[0,1,3,6,8], bass:[0,-1,0,0,-1,0,-1,0,1,-1,1,1,-1,3,-1,6],arp:[0,3,1,4,2,5,3,6],w:'sawtooth'},
  {bpm:76, root:55,  sc:[0,4,7,9,11],bass:[0,-1,-1,-1,-1,-1,-1,-1,7,-1,-1,-1,-1,-1,-1,-1],arp:[0,2,4,3,1,3,4,2],w:'sine'}
];
function music(z){AU.zone=z;AU.step=0}
function auSeq(){
  const c=AU.ctx;if(!c||c.state!=='running')return;if(AU.next<c.currentTime-.3)AU.next=c.currentTime+.05;
  while(AU.next<c.currentTime+.18){
    const m=MUS[AU.zone];
    if(m&&SV.set.music>0){
      const s=AU.step%16,bar=Math.floor(AU.step/16),t=AU.next,h=AU.heat,o=AU.mus,st=60/m.bpm/4,N=(d,oc)=>m.root*Math.pow(2,(m.sc[((d%5)+5)%5]+12*Math.floor(d/5))/12+oc);
      const b=m.bass[s];if(b>=0&&(h>.2||s%8===0))tone({at:t,f:m.root*Math.pow(2,b/12)*(m.root<48?2:1),d:st*2.4,v:.26+.12*h,type:h>.5?'sawtooth':'triangle',out:o});
      if(s===0&&bar%2===0){[0,2,4].forEach(k=>tone({at:t,f:N(k+(bar%8>=4?1:0),2),d:st*30,v:.045,a:st*8,type:m.w==='square'?'triangle':m.w,out:o,echo:1}))}
      if(h>.35){if(s%8===0||(h>.8&&s===10))tone({at:t,f:150,f2:38,d:.17,v:.6,type:'sine',out:o});if(s%8===4)nois({at:t,f:2600,d:.13,v:.26,out:o,ft:'bandpass'});if(s%2===0||h>.8)nois({at:t,ft:'highpass',f:7500,d:.035,v:.09,out:o})}
      if((h>.55||bar%4>=2)&&s%2===0)tone({at:t,f:N(m.arp[(s/2+bar*3)%8],h>.7?3:2),d:st*2.2,v:.05+.03*h,type:m.w,out:o,echo:1});
    }
    AU.next+=60/(m?m.bpm:100)/4;AU.step++;
  }
}
addEventListener('visibilitychange',()=>{if(AU.ctx)document.hidden?AU.ctx.suspend():AU.ctx.resume()});

// ----- controles -----
const IN={mx:0,my:0,ax:0,ay:0,aimMag:0,fire:false,L:null,R:null,keys:{},mouse:null,touch:false,press:{}};
let BTN=[]; // {id,x,y,r} preenchido pelo HUD, em px de tela
let INSET={l:0,r:0,t:0,b:0};
let ROT=false,SW=800,SH=400; // tela sempre deitada: se o aparelho estiver em pé, o jogo gira
function inputSetup(el){
  const pos=e=>ROT?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
  el.addEventListener('pointerdown',e=>{
    e.preventDefault();auInit();const [x,y]=pos(e);
    if(G.mode==='edit'){const b=BTN.filter(b=>b.id!=='pause').sort((a,c)=>hyp(a.x-x,a.y-y)-hyp(c.x-x,c.y-y))[0];if(b&&hyp(b.x-x,b.y-y)<b.r*1.6)IN.drag={b:b.id,dx:b.x-x,dy:b.y-y};try{el.setPointerCapture(e.pointerId)}catch(_){}return}
    if(e.pointerType==='mouse'){const b=hitBtn(x,y);if(b){IN.press[b.id]=true;return}IN.mouse={x,y};IN.fire=true;return}
    IN.touch=true;IN.mouse=null;try{el.setPointerCapture(e.pointerId)}catch(_){}
    const b=hitBtn(x,y);if(b){IN.press[b.id]=true;b.down=e.pointerId;vib(8);return}
    if(x<SW*.45){if(!IN.L)IN.L={id:e.pointerId,x0:x,y0:y,x,y}}
    else if(!IN.R){IN.R={id:e.pointerId,x0:x,y0:y,x,y};}
  });
  const mv=e=>{const [x,y]=pos(e);if(IN.drag){moverBtn(IN.drag.b,x+IN.drag.dx,y+IN.drag.dy);return}
    if(e.pointerType==='mouse'){IN.mouse={x,y};return}
    for(const k of['L','R']){const s=IN[k];if(s&&s.id===e.pointerId){s.x=x;s.y=y;const d=hyp(x-s.x0,y-s.y0),m=k==='R'?60:52;if(d>m){s.x0=x-(x-s.x0)/d*m;s.y0=y-(y-s.y0)/d*m}}}};
  el.addEventListener('pointermove',mv);
  const up=e=>{IN.drag=null;if(e.pointerType==='mouse')IN.fire=false;for(const k of['L','R'])if(IN[k]&&IN[k].id===e.pointerId)IN[k]=null;for(const b of BTN)if(b.down===e.pointerId)b.down=null};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{auInit();if(e.repeat)return;IN.keys[e.code]=true;const m={Space:'dash',KeyQ:'swap',KeyF:'fury',KeyE:'use',Escape:'pause',KeyP:'pause'}[e.code];if(m){IN.press[m]=true;if(e.code==='Space')e.preventDefault()}});
  addEventListener('keyup',e=>{IN.keys[e.code]=false});addEventListener('blur',()=>{IN.keys={};IN.fire=false;IN.L=IN.R=null});
}
function hitBtn(x,y){for(const b of BTN)if(!(b.id==='use'&&b.hide)&&!(W&&W.hub&&(b.id==='swap'||b.id==='fury'))&&hyp(x-b.x,y-b.y)<b.r*1.15)return b;return null}
const TIRO=30; // puxou menos que isso só mira; mais que isso atira
function readInput(){
  let mx=0,my=0;const k=IN.keys;
  if(k.KeyA||k.ArrowLeft)mx--;if(k.KeyD||k.ArrowRight)mx++;if(k.KeyW||k.ArrowUp)my--;if(k.KeyS||k.ArrowDown)my++;
  if(mx&&my){mx*=.707;my*=.707}
  if(IN.L){const dx=IN.L.x-IN.L.x0,dy=IN.L.y-IN.L.y0,d=hyp(dx,dy);if(d>6){const m=Math.min(1,d/38);mx=dx/d*m;my=dy/d*m}}
  IN.mx=mx;IN.my=my;IN.aimMag=0;
  if(IN.R){const dx=IN.R.x-IN.R.x0,dy=IN.R.y-IN.R.y0,d=hyp(dx,dy);if(d>9){IN.ax=dx/d;IN.ay=dy/d;IN.aimMag=d>=TIRO?2:1}}
}
const took=id=>{const v=IN.press[id];IN.press[id]=false;return v};
