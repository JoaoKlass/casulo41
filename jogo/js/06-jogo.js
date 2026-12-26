'use strict';
// ===== regras do jogo =====
let RUN=null,P=null,ST=null;
const G={mode:'title',t:0,stop:0,slow:1,slowT:0,shake:0,flash:0,flashC:'#fff',cam:{x:0,y:0},combo:0,comboT:0,comboPop:0,comboTxt:'',msg:null,radio:null,hint:null,choice:null,banner:null};
let en=[],pb=[],eb=[],items=[],things=[],parts=[],rings=[],texts=[],beams=[],marks=[],lasers=[],tasks=[],pools=[];
const after=(t,fn,e)=>tasks.push({t,fn,e});

// ---------- atributos ----------
const mk0=()=>({dmg:1,rate:1,hp:100,hpM:1,spd:1,crit:.05,critD:2,multi:0,pierce:0,bounce:0,magnet:36,ammo:1,xp:1,kb:1,burn:0,freeze:0,chain:0,shield:0,dashN:1,dashDmg:0,dashCd:1.35,orbs:0,luck:1,coin:1,fury:1,furyT:6,leech:0,explode:0,drones:0,homing:0,thorns:0,rage:0,revive:0,nova:0,echo:0,slots:2});
function calc(){
  const s=mk0(),m=SV.meta,g=k=>m[k]||0;s.hp+=10*g('hp');s.dmg+=.06*g('dmg');s.spd+=.04*g('spd');s.crit+=.04*g('crit');s.luck+=.15*g('luck');s.coin+=.15*g('coin');s.dashCd*=1-.1*g('dash');s.slots+=g('pocket');s.revive+=g('revive');
  s.xp+=.1*g('reroll');for(const k in SV.char.perks)PK[k]&&PK[k].f(s,SV.char.perks[k]);
  s.hp=Math.round(s.hp*s.hpM);ST=s;return s;
}
function heal(n){if(!P)return;const a=Math.min(n,ST.hp-P.hp);if(a>0){P.hp+=a;if(a>=3)text(P.x,P.y-14,'+'+Math.round(a),'#7dffb0',1)}}
function refill(f){for(const w of P?P.weps:[])if(WEP[w.id].ammo!==Infinity)w.ammo=Math.min(maxAmmo(w),w.ammo+Math.ceil(maxAmmo(w)*f))}
const maxAmmo=w=>Math.round(WEP[w.id].ammo*ST.ammo);
const lowAmmo=()=>P.weps.some(w=>WEP[w.id].ammo!==Infinity&&w.ammo<maxAmmo(w)*.3);
const mkWep=(id,rar=0)=>{const w={id,rar,ammo:0};w.ammo=WEP[id].ammo===Infinity?0:maxAmmo(w);return w};
const xpNeed=l=>Math.round(9+(l-1)*6.5+(l>12?(l-12)*6:0)+(l>25?(l-25)**2*1.2:0));
const levelIdx=()=>RUN.depth?5+RUN.depth*1.25:RUN.zone*3+RUN.floor;
const deep=k=>RUN.depth>8?Math.pow(k,RUN.depth-8):1;
const hpMul=()=>{const L=levelIdx();return deep(1.09)*(1+L*.3+L*L*.018)*(SV.hard?1.45:1)};
const dmgMul=()=>deep(1.05)*(1+levelIdx()*.055)*(SV.hard?1.4:1);
function stat(k,n=1){SV.stats[k]=(SV.stats[k]||0)+n;for(const c of SV.contracts)if(c.id===k&&!c.done){c.p+=n;if(c.p>=c.n){c.done=true;toast('Contrato cumprido',CONTR.find(q=>q.id===c.id).t(c.n),'ui')}}}

// ---------- fluxo ----------
function resetEnts(){en=[];pb=[];eb=[];items=[];things=[];parts=[];rings=[];texts=[];beams=[];marks=[];lasers=[];tasks=[];pools=[]}
// Os labirintos nascem de uma semente fixa: cada andar é sempre o mesmo lugar.
const SEMENTE=41041;
function seeded(n,f){const o=Math.random;let a=n>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=o}}
const fk=(z,f)=>z*3+f;
function mkRun(o){RUN=Object.assign({zone:0,floor:0,depth:0,time:0,kills:0,comboBest:0,revives:0,seed:SEMENTE},o);calc()}
function playFloor(z,f,novo){mkRun({zone:z,floor:f});if(novo)delete SV.floors[fk(z,f)];SV.pos={z,f};SV.where='camp';startFloor(SV.floors[fk(z,f)])}
function playAbyss(){SV.where='abis';if(SV.abis){mkRun(SV.abis.run);startFloor(SV.abis.snap)}else{mkRun({depth:1,zone:ri(0,4),seed:ri(1,1e9)});startFloor()}}
function continuar(){if(!SV.seen.intro){if(NUV.st==='abrindo'&&!NUV.semEspera)return UI.espera();return UI.first()}if(SV.where==='camp')playFloor(SV.pos.z,SV.pos.f);else if(SV.where==='abis')playAbyss();else goHub()}
function syncChar(){if(!P)return;const c=SV.char;c.weps=P.weps;c.cur=P.cur;c.fury=P.fury;c.hp=P.dead?0:P.hp}
// guarda o andar do jeito que está; uma sala em plena luta volta ao começo dela
function snapshot(morte){
  const d=[],rd=n=>Math.round(n),ruim=r=>r.active&&!r.clear;
  for(let i=0;i<W.g.length;i++){let v=W.g[i];if(v===8)v=1;if(v!==W.g0[i])d.push(i,v)}
  return{d,r:W.rooms.map(r=>(r.seen?1:0)|(r.clear?2:0)|(r.known?4:0)),c:W.corr.map(c=>c.seen?1:0),got:W.got,gf:W.gotFrag?1:0,
    it:items.filter(i=>!i.gone&&!(i.open>=.55)).map(i=>({k:i.k,x:rd(i.x),y:rd(i.y),v:i.v,tier:i.tier,i:i.i,sm:i.sm})),
    t:things.filter(t=>t.id&&!t.gone).map(t=>{const r=t.room||roomAt(t.x,t.y),z=r&&ruim(r);return{id:t.id,u:t.used&&!z?1:0,on:t.on?1:0,s:t.s?Object.assign({},t.s,{sold:t.s.sold}):undefined,w:t.k==='gun'?t.w:undefined}}),
    g:things.filter(t=>t.k==='gun'&&!t.id&&!t.gone).map(t=>({x:rd(t.x),y:rd(t.y),w:t.w})),
    e:en.filter(e=>!e.dead&&!e.room&&!e.d.boss).map(e=>[e.id,rd(e.x),rd(e.y),+(e.hp/e.max).toFixed(2)]),
    p:morte?[rd(W.start.cx),rd(W.start.cy)]:[rd(P.safe.x),rd(P.safe.y)],rv:morte?0:RUN.revives,fl:G.fl};
}
function restore(s){
  const mud=[];for(let i=0;i<s.d.length;i+=2){W.g[s.d[i]]=s.d[i+1];delete W.props[s.d[i]];mud.push(s.d[i])}for(const i of mud)repaint(i%W.w,i/W.w|0);
  W.rooms.forEach((r,i)=>{const b=s.r[i]|0;r.seen=!!(b&1);if(b&2)r.clear=true;r.known=!!(b&4)});W.corr.forEach((c,i)=>c.seen=!!s.c[i]);W.got=s.got;W.gotFrag=!!s.gf;
  items=s.it.map(i=>Object.assign({},i));
  things=things.filter(t=>!t.id||s.t.some(q=>q.id===t.id));
  for(const q of s.t){const t=things.find(t=>t.id===q.id);if(!t)continue;if(q.s&&t.k==='ped'){t.s=q.s;if(q.s.sold)t.label=null}if(q.w)t.w=q.w;if(q.u){t.used=1;t.label=null}if(q.on)t.on=1}
  for(const g of s.g)things.push(gunFrom(g.w,g.x,g.y));
  en=[];for(const[id,x,y,h]of s.e){const e=addEn(id,x,y,{sleep:1});e.hp=e.max*h}
  P.x=s.p[0];P.y=s.p[1];P.safe={x:P.x,y:P.y};RUN.revives=s.rv||0;G.fl=Object.assign(G.fl,s.fl);
  if(W.boss&&W.exit.clear)placeExit(W.exit);
}
function saveGame(morte){
  if(P&&(!P.dead||morte)&&G.mode!=='title'&&!(W&&W.mudo)){syncChar();
    if(RUN&&W&&!W.hub&&!W.over){if(!W.noSave){const s=snapshot(morte);if(RUN.depth)SV.abis={run:Object.assign({},RUN),snap:s};else SV.floors[fk(RUN.zone,RUN.floor)]=s}}}
  SV.when=Date.now();return save();
}
function mkPlayer(){const c=SV.char;calc();P={x:0,y:0,r:5,hp:c.hp>0?Math.min(c.hp,ST.hp):ST.hp,sh:ST.shield,shT:0,dashC:ST.dashN,dashT:0,dash:0,dvx:0,dvy:0,inv:0,aim:0,aimT:0,fireT:0,fury:c.fury||0,furyT:0,walk:0,face:1,weps:c.weps,cur:Math.min(c.cur||0,c.weps.length-1),kx:0,ky:0,rec:0,novaK:0,scarf:[],orbA:0,drT:[],hurtT:0,swing:0,safe:{x:0,y:0}}}
function startFloor(snap){
  const sem=RUN.seed+RUN.zone*977+RUN.floor*131+RUN.depth*7919;
  resetEnts();seeded(sem,()=>genFloor(RUN.zone,RUN.floor,RUN.depth));mkPlayer();
  P.x=W.start.cx;P.y=W.start.cy;G.combo=0;G.comboT=0;G.boss=null;G.intro=null;G.radio=null;G.slowT=0;G.fl={t:0,k:0,hit:0,combo:0,coins:0};
  things.push({k:'spawn',x:P.x,y:P.y+4,deco:1});
  for(const r of W.rooms){const n=things.length;seeded(sem+r.id*31337,()=>populate(r));things.slice(n).forEach((t,i)=>t.id=r.id+'_'+i)}
  W.g0=W.g.slice();P.safe={x:P.x,y:P.y};W.start.seen=true;
  if(snap)restore(snap);
  if(!(SV.char.hp>0))for(const w of P.weps)if(WEP[w.id].ammo!==Infinity)w.ammo=Math.max(w.ammo,Math.ceil(maxAmmo(w)*.5));
  P.scarf=Array.from({length:6},()=>({x:P.x,y:P.y}));G.cam.x=P.x;G.cam.y=P.y;flow(P.x,P.y);W.mmDirty=true;
  G.mode='play';G.fade=1;music(RUN.zone);AU.heat=.1;saveGame();
  const z=ZONES[RUN.zone];banner(RUN.depth?'Profundidade '+RUN.depth:z.n,snap?'Continuando de onde você parou':W.boss?'Alguma coisa respira aqui':RUN.depth?z.n:z.s+' · andar '+(RUN.floor+1));
  UI.show(null);
  if(!RUN.depth&&RUN.floor===0)story('z'+RUN.zone);
  if(!snap&&!W.boss&&!RUN.depth&&Math.random()<.8)after(rnd(16,30),()=>radio(pick(DLG.radio[RUN.zone])));
  G.hint=!SV.seen.tut2&&!RUN.depth?{s:0,t:0}:null;
}
function goHub(first){
  RUN=null;SV.where='hub';SV.char.hp=0;calc();resetEnts();genHub();mkPlayer();refill(1);P.x=W.start.cx;P.y=W.start.cy;P.scarf=Array.from({length:6},()=>({x:P.x,y:P.y}));G.cam.x=P.x;G.cam.y=P.y;G.mode='play';G.fade=1;G.boss=null;G.hint=null;G.combo=0;music(5);AU.heat=0;
  const t=(k,x,y,label,use,extra)=>things.push(Object.assign({k,x:x*T,y:y*T,label:()=>label,use,solid:1},extra));
  t('term',7,6.2,'Terminal do corpo',()=>UI.meta());t('locker',11,6.4,'Armário de armas',()=>UI.arsenal());t('board',15,6,'Contratos e conquistas',()=>UI.board());t('shelf',19,6.4,'Memórias',()=>UI.memories());
  t('lift',13,12.6,'Descer',()=>UI.zones(),{solid:0});
  for(let i=0;i<5;i++)things.push({k:'pod',b:i<3?1:0,x:(4.9)*T,y:(8+i*1.7)*T,deco:1});for(let i=0;i<5;i++)things.push({k:'pod',b:i<4?0:1,x:21.2*T,y:(8+i*1.7)*T,deco:1});
  rollContracts();UI.show(null);SV.when=Date.now();save();
  const d=SV.stats.deaths;if(first||!SV.seen.hub)story('hub');else if(d>=1&&!SV.seen.death1)story('death1');else if(d>=3&&!SV.seen.death3)story('death3');else if(d>=7&&!SV.seen.death7)story('death7');
}
function rollContracts(){while(SV.contracts.length<3){const c=pick(CONTR.filter(q=>!SV.contracts.some(z=>z.id===q.id))),i=ri(0,1);SV.contracts.push({id:c.id,n:c.n[i],r:c.r[i],p:0,done:false})}}
function story(k){if(!DLG[k]||SV.seen[k])return false;SV.seen[k]=1;save();UI.dialog(DLG[k]);return true}
function radio(t){G.radio={t,l:5.5};sfx('type')}
function banner(a,b){G.banner={a,b,l:2.8}}
function toast(a,b,ic){UI.toast(a,b,ic)}

// ---------- povoar ----------
const spawnPool=()=>{const z=ZONES[RUN.zone].en,n=RUN.floor===0&&!RUN.depth?3+(RUN.zone>0?2:0):z.length;return z.slice(0,Math.max(3,n))};
function populate(r){
  const L=levelIdx(),c={x:r.cx,y:r.cy};if(['chest','shop','shrine','maze'].includes(r.type))r.clear=true;
  if(r.type==='chest'){clearAround(c.x,c.y);items.push({k:'chest',x:c.x,y:c.y,tier:chestTier(1)})}
  if(r.type==='secret'){stat;items.push({k:'chest',x:c.x,y:c.y,tier:chestTier(2)});for(let i=0;i<5;i++)items.push({k:'coin',x:c.x+rnd(-20,20),y:c.y+rnd(-14,20),v:3});if(Math.random()<.5)items.push({k:'core',x:c.x,y:c.y+22,v:2})}
  if(r.type==='shop'){things.push({k:'loja',x:c.x,y:c.y-22,solid:1,deco:1});shopStock().forEach((s,i)=>things.push({k:'ped',s,x:c.x-44+i*44,y:c.y+16,label(){return this.s.n+'  ·  '+this.s.price+' sucata'},use(){buy(this)}}))}
  if(r.type==='shrine')things.push({k:'altar',x:c.x,y:c.y,solid:1,label:()=>'Tocar no altar',use(){altar(this)}});
  if(r.type==='gen')things.push({k:'gen',x:c.x,y:c.y,solid:1,room:r,label:()=>'Ligar o gerador',use(){if(r.active||r.clear)return;this.used=1;this.label=null;lock(r);sfx('open');radio('Isso fez barulho. Aí vêm eles!')}});
  if(r.type==='exit')things.push({k:'lift',x:c.x,y:c.y,exit:1,label:()=>W.got>=W.need?'Entrar no elevador':W.obj==='key'?'Trancado: falta o cartão':W.obj==='nest'?'Trancado: destrua os ninhos':'Sem energia: ligue os geradores',use(){if(W.got>=W.need)finishFloor();else{sfx('no');text(this.x,this.y-20,'TRANCADO','#ff5a5a',1.2)}}});
  if(r.type==='maze'){const n=3+Math.min(4,L>>1);for(let i=0;i<n;i++){const s=freeSpot(r,40,0);if(hyp(s.x-W.start.cx,s.y-W.start.cy)>120)addEn(pick(spawnPool()),s.x,s.y,{sleep:1})}for(let i=0;i<4;i++){const s=freeSpot(r,40,0);items.push({k:'coin',x:s.x,y:s.y,v:3})}
    if(Math.random()<.6&&!r.fr){const s=freeSpot(r,40,0);items.push({k:'chest',x:s.x,y:s.y,tier:chestTier(0)})}}
  if(r===W.start&&!W.boss&&!RUN.depth&&RUN.zone===0&&RUN.floor===0&&P.weps.length<2)things.push(gunThing('rifle',0,c.x+40,c.y));
  if(r===W.exit&&!W.boss&&!RUN.depth){const fi=RUN.zone*2+RUN.floor;if(!SV.frags.includes(fi)){const h=W.rooms.find(q=>q.type==='maze')||W.rooms.find(q=>q.type==='chest');seeded(RUN.seed+fi,()=>{const s=freeSpot(h,40,0);items.push({k:'frag',x:s.x,y:s.y,i:fi})});W.hasFrag=true}}
  if(r===W.exit)for(const co of W.corr)if(Math.random()<.3&&co.a!==W.start&&co.b!==W.start&&!W.boss){const m=pick(co.tiles.filter(([x,y])=>tileAt(x,y)===1));if(m)addEn(pick(spawnPool().filter(q=>EN[q].hp<60)),m[0]*T+8,m[1]*T+8,{sleep:1})}
}
const chestTier=b=>{const l=ST.luck;const q=Math.random()*(1+b*.18*l+.22*l);return q>1.35?3:q>1.02?2:q>.6?1:0};
const rollRar=(min=0)=>Math.max(min,wpick([0,1,2,3],i=>[54,30*ST.luck,(9+RUN.zone*2.5)*ST.luck,(2+RUN.zone*.8)*ST.luck][i]));
const rollWep=(min)=>{const own=P.weps.map(w=>w.id);return{id:wpick(WPOOL,k=>own.includes(k)?3:140-WEP[k].cost+RUN.zone*12),rar:rollRar(min)}};
function gunThing(id,rar,x,y,ammo){if(rar===3)stat('legend');const w=mkWep(id,rar);if(ammo!==undefined)w.ammo=ammo;return gunFrom(w,x,y)}
const gunFrom=(w,x,y)=>({k:'gun',x,y,w,label(){return'Pegar '+WEP[this.w.id].n},use(){takeGun(this)}});
function takeGun(t){
  if(!(SV.arsenal[t.w.id]>=t.w.rar))SV.arsenal[t.w.id]=t.w.rar;sfx('reload');vib(20);const nonP=P.weps.length;
  if(nonP<ST.slots+1){P.weps.push(t.w);P.cur=P.weps.length-1}
  else{let i=P.cur;if(P.weps[i].id==='pistola')i=1;const o=P.weps[i];P.weps[i]=t.w;P.cur=i;things.push(gunThing(o.id,o.rar===3?3:o.rar,t.x,t.y,o.ammo));if(o.rar===3)SV.stats.legend--}
  t.gone=1;text(P.x,P.y-20,WEP[t.w.id].n,RAR[t.w.rar].c,1.2);burst(t.x,t.y,RAR[t.w.rar].c,14,80);
}
function ponto(n){SV.char.pts+=n;sfx('level');text(P.x,P.y-24,'+'+n+(n>1?' PONTOS':' PONTO'),'#ffc83a',1.6);burst(P.x,P.y,'#ffc83a',18,110)}
function shopStock(){const pm=1+RUN.zone*.28+(RUN.depth||0)*.05,w=rollWep(1);const a=[{t:'w',w,n:WEP[w.id].n,price:Math.round([0,45,80,130][w.rar]*pm)}],o=shuffle([{t:'hp',n:'Kit médico (+50 de vida)',price:Math.round(28*pm)},{t:'perk',n:'1 ponto de melhoria',price:Math.round(70*pm)},{t:'ammo',n:'Munição completa',price:Math.round(22*pm)},{t:'chest',n:'Baú surpresa',price:Math.round(48*pm)}]);a.push(o[0],o[1]);return shuffle(a)}
function buy(t){const s=t.s;if(s.sold)return;if(SV.char.coins<s.price){sfx('no');text(t.x,t.y-24,'Falta sucata','#ff6a6a',1);return}SV.char.coins-=s.price;s.sold=1;t.label=null;sfx('buy');vib(25);burst(t.x,t.y-8,'#ffe27a',18,90);
  if(s.t==='w')things.push(gunThing(s.w.id,s.w.rar,t.x,t.y+22));if(s.t==='hp')heal(50);if(s.t==='perk')ponto(1);if(s.t==='ammo'){refill(1);text(P.x,P.y-14,'Munição cheia','#ffd44a',1)}if(s.t==='chest')items.push({k:'chest',x:t.x,y:t.y+26,tier:chestTier(2)})}
function altar(t){
  const done=()=>{t.used=1;t.label=null;stat('shrines');burst(t.x,t.y-10,'#d36bff',30,120);sfx('fury')};
  UI.choice('Altar','A máscara de pedra abre os olhos. Ela quer uma troca.',[
    {n:'Sangue',d:'Perde 35 de vida. Ganha 3 pontos de melhoria.',c:'#ff5a6a',ok:P.hp>36,f(){P.hp-=35;done();ponto(3)}},
    {n:'Aposta',d:`Joga toda a sucata (${SV.char.coins}): metade das vezes dobra, metade some.`,c:'#ffd44a',ok:SV.char.coins>=10,f(){done();if(Math.random()<.5){SV.char.coins*=2;sfx('legend');text(P.x,P.y-20,'DOBROU!','#ffd44a',1.8)}else{SV.char.coins=0;sfx('no');text(P.x,P.y-20,'Perdeu tudo…','#ff6a6a',1.4)}}},
    {n:'Desafio',d:'Acorda uma horda agora. Quem sobrar abre um baú dourado.',c:'#d36bff',ok:true,f(){done();const r=roomAt(t.x,t.y);r.clear=false;r.type='horde';lock(r)}}
  ]);
}

// ---------- inimigos ----------
const EN={
  larva:{n:'Larva',hp:26,spd:50,r:6,dmg:9,xp:1,ai:'chase'},
  enxame:{n:'Enxame',hp:9,spd:82,r:4,dmg:6,xp:1,ai:'swarm',fly:1,group:4},
  cuspidor:{n:'Cuspidor',hp:34,spd:36,r:7,dmg:8,xp:2,ai:'spit'},
  bomba:{n:'Pavio',hp:24,spd:66,r:6,dmg:24,xp:2,ai:'bomb'},
  touro:{n:'Touro',hp:88,spd:40,r:8,dmg:18,xp:4,ai:'charge'},
  flor:{n:'Flor-cata-vento',hp:62,spd:0,r:9,dmg:9,xp:3,ai:'turret'},
  drone:{n:'Drone',hp:36,spd:62,r:7,dmg:9,xp:2,ai:'orbit',fly:1},
  escudeiro:{n:'Escudeiro',hp:78,spd:38,r:8,dmg:15,xp:4,ai:'shield'},
  morteiro:{n:'Morteiro',hp:70,spd:22,r:9,dmg:17,xp:4,ai:'mortar'},
  bruto:{n:'Bruto',hp:230,spd:34,r:11,dmg:22,xp:9,ai:'brute'},
  fantasma:{n:'Vulto',hp:48,spd:70,r:6,dmg:14,xp:3,ai:'ghost',fly:1},
  atirador:{n:'Mirante',hp:44,spd:34,r:6,dmg:20,xp:4,ai:'sniper'},
  clone:{n:'Unidade perdida',hp:72,spd:66,r:6,dmg:11,xp:4,ai:'soldier'},
  curandeiro:{n:'Água-viva',hp:52,spd:46,r:7,dmg:7,xp:4,ai:'healer',fly:1},
  mae:{n:'Chocadeira',hp:150,spd:24,r:10,dmg:14,xp:7,ai:'mother'},
  nest:{n:'Ninho',hp:210,spd:0,r:14,dmg:0,xp:10,ai:'nest',stat:1},
  matriarca:{n:'A Matriarca',t:'Ela ainda está servindo o jantar',hp:3000,spd:34,r:20,dmg:20,xp:30,ai:'b_mat',boss:1},
  florada:{n:'A Florada',t:'Pediram para ela nunca morrer',hp:5200,spd:0,r:20,dmg:18,xp:40,ai:'b_flo',boss:1,stat:1},
  bigorna:{n:'Bigorna-7',t:'Não deixe ninguém descer',hp:9000,spd:30,r:22,dmg:24,xp:50,ai:'b_big',boss:1},
  coro:{n:'O Coro',t:'Três vozes, uma lembrança',hp:4300,spd:60,r:13,dmg:18,xp:22,ai:'b_cor',boss:1,fly:1},
  primeiro:{n:'O Primeiro',t:'Ainda no turno',hp:14000,spd:78,r:9,dmg:20,xp:20,ai:'b_pri',boss:1},
  coracao:{n:'A Raiz',t:'Lembra de mim',hp:15000,spd:0,r:22,dmg:20,xp:80,ai:'b_cora',boss:1,stat:1}
};
const ELITE=[{n:'Veloz',c:'#7af0ff',f:e=>{e.spd*=1.45;e.haste=1.4}},{n:'Blindado',c:'#c8d2dc',f:e=>{e.hp=e.max*=1.7}},{n:'Explosivo',c:'#ff8a2e',f:e=>{e.xpl=1}},{n:'Vampiro',c:'#ff3a5e',f:e=>{e.regen=1}},{n:'Dourado',c:'#ffd44a',f:e=>{e.gold=1}}];
const BIG={touro:1.02,mae:1,bruto:1};
function addEn(id,x,y,o={}){
  const d=EN[id],boss=d.boss,k=boss?(RUN.depth?(.55+RUN.depth*.13)*deep(1.05):1)*(SV.hard?1.4:1):hpMul();
  const H0=(boss?bossHp(d.hp,id==='coro'?2.4:1):d.hp)*k;
  const e={id,d,x,y,r:d.r,hp:H0,max:H0,spd:d.spd*rnd(.92,1.08),dmg:d.dmg*(boss?1+(RUN.zone*.06):1)*dmgMulB(boss),t:rnd(.6,1.6),t2:0,st:0,a:rnd(TAU),vx:0,vy:0,kx:0,ky:0,fl:0,an:rnd(4),face:1,burn:0,frz:0,slow:0,seen:0,lt:rnd(.2),haste:1,sleep:o.sleep,room:o.room,born:.0};
  if(o.elite){const m=pick(ELITE);e.elite=m;e.hp=e.max*=2.6;e.r*=1.1;e.dmg*=1.2;e.sc=1.3;m.f(e)}
  en.push(e);return e;
}
// força do jogador, para o chefe nunca cair em dez segundos
const myPower=()=>Math.max(...P.weps.map(w=>{const d=WEP[w.id];return d.dmg*d.rate*(d.cnt||1)*RAR[w.rar].m*(d.hole?4:1)}))*ST.dmg*ST.rate*(1+Math.min(1,ST.crit)*(ST.critD-1))*(1+ST.multi*.5)*(1+ST.echo);
const bossHp=(b,n=1)=>Math.max(b,Math.min(b*3.2,myPower()*24/n));
const dmgMulB=b=>b?(SV.hard?1.4:1):dmgMul();
function spawnTele(id,x,y,o){ // aviso no chão antes de nascer
  marks.push({k:'spawn',x,y,r:9,t:0,d:.65,c:o&&o.elite?'#ffb52e':'#ff5a7a',fn(){const g=EN[id].group&&!(o&&o.elite)?EN[id].group:1;for(let i=0;i<g;i++)addEn(id,x+rnd(-4,4)*(g>1),y+rnd(-4,4)*(g>1),o);burst(x,y,'#ff5a7a',8,60)}});if(o&&o.room)o.room.wait=(o.room.wait||0)+1;const f=marks[marks.length-1].fn;marks[marks.length-1].fn=()=>{f();if(o&&o.room)o.room.wait--};
}
function lock(r){
  r.active=true;r.seen=true;sfx('door');shake(3);
  for(const d of r.doors)for(const[x,y]of d)if(tileAt(x,y)===1){setT(x,y,8);W.doorAnim=.25}
  // empurra quem ficou na porta
  r.wave=0;const L=levelIdx();
  r.waves=r.type==='horde'?3:r.type==='elite'?2:r.type==='nest'?1:r.type==='gen'?2:Math.random()<.35+L*.04?2:1;wave(r);
}
function wave(r){
  r.wave++;const L=levelIdx(),pool=spawnPool(),n=Math.round((r.type==='horde'?6:4)+Math.min(L*.42,6)+rnd(1.6)+(r.w*r.h>200?1:0));
  let budget=n*1.0;const spot=()=>{let s;for(let i=0;i<14;i++){s=freeSpot(r,30,1);if(hyp(s.x-P.x,s.y-P.y)>58)break}return s};
  if(r.type==='nest'&&r.wave===1){clearAround(r.cx,r.cy,1);addEn('nest',r.cx,r.cy,{room:r});}
  if(r.type==='elite'&&r.wave===r.waves){const s=spot();spawnTele(pick(ZONES[RUN.zone].elite),s.x,s.y,{room:r,elite:1});if(L>6){const q=spot();spawnTele(pick(ZONES[RUN.zone].elite),q.x,q.y,{room:r,elite:1})}budget*=.55}
  else if(L>1&&Math.random()<.1+L*.012){const s=spot();spawnTele(pick(ZONES[RUN.zone].elite),s.x,s.y,{room:r,elite:1});budget-=2}
  let big=0;while(budget>0){let id=pick(pool);const c=EN[id].hp>120?3:EN[id].hp>60?1.6:EN[id].group?1.6:1;if(c>=3&&big++>1)id=pool[0];const s=spot();spawnTele(id,s.x,s.y,{room:r});budget-=c}
}
function roomCheck(dt){
  for(const q of W.rooms)if(q.active&&!q.clear&&q.type!=='boss'&&!q.wait&&!en.some(e=>e.room===q&&!e.dead)){if(q.wave<q.waves)wave(q);else clearRoom(q)}
  const r=roomAt(P.x,P.y);
  if(r){if(!r.seen){r.seen=true;W.mmDirty=true;if(r.type==='secret'){stat('secrets');sfx('frag');text(P.x,P.y-24,'SALA SECRETA!','#ffe27a',1.6)}if(r.type==='shop'&&!SV.seen.shop){SV.seen.shop=1;radio('Uma máquina de vendas! E ainda aceita sucata.')}if(r.type==='shrine'&&!SV.seen.shr){SV.seen.shr=1;radio('Não gosto dessa máscara. Mas ela cumpre o que promete.')}}
    const m=14,ins=P.x>r.x*T+m&&P.x<(r.x+r.w)*T-m&&P.y>r.y*T+m&&P.y<(r.y+r.h)*T-m;
    if(ins&&!r.active&&!r.clear){if(['combat','elite','nest'].includes(r.type))lock(r);else if(r.type==='boss')bossIntro(r)}
  }
  else{const c=W.corr.find(c=>!c.seen&&c.tiles.some(([x,y])=>x===(P.x>>4)&&y===(P.y>>4)));if(c){c.seen=true;W.mmDirty=true}}
}
function openDoors(r){for(const d of r.doors)for(const[x,y]of d)if(tileAt(x,y)===8)setT(x,y,1)}
function clearRoom(r){
  r.clear=true;r.active=false;openDoors(r);sfx('clear');slowmo(.35,.5);W.mmDirty=true;W.salva=1;vib([20,40,20]);
  for(const b of eb){part(b.x,b.y,0,0,.3,2,'#fff')}eb=[];
  heal(5);const c=freeSpot(r,20,2);
  text(P.x,P.y-26,'SALA LIMPA','#7dffb0',1.5);
  if(r.type==='elite'&&W.obj==='key'){clearAround(r.cx,r.cy+10,1);items.push({k:'key',x:r.cx,y:r.cy,vy:0});items.push({k:'chest',x:r.cx,y:r.cy+22,tier:chestTier(2)})}
  else if(r.type==='nest'){objStep('Ninho destruído');items.push({k:'chest',x:c.x,y:c.y,tier:chestTier(1)})}
  else if(r.type==='gen'){const t=things.find(t=>t.k==='gen'&&t.room===r);if(t){t.on=1;burst(t.x,t.y-10,'#7dffb0',30,120)}objStep('Gerador ligado');items.push({k:'chest',x:c.x,y:c.y,tier:chestTier(1)})}
  else if(r.type==='horde')items.push({k:'chest',x:c.x,y:c.y,tier:3});
  else{const q=lowAmmo()?.5:Math.random();if(q<.34*Math.sqrt(ST.luck))items.push({k:'chest',x:c.x,y:c.y,tier:chestTier(0)});else if(q<.62)items.push({k:'ammo',x:c.x,y:c.y});else if(q<.86)items.push({k:'hp',x:c.x,y:c.y,v:18});else for(let i=0;i<8;i++)drop('coin',c.x,c.y,3)}
}
function objStep(t){W.got++;sfx('key');banner(t,W.got>=W.need?'O elevador está liberado':`Faltam ${W.need-W.got}`);if(W.got>=W.need){W.mmDirty=true;W.exit.known=true}}
function finishFloor(){
  if(G.mode!=='play')return;G.mode='result';W.over=true;syncChar();stat('floors');const f=G.fl;let sc=0;if(f.hit<15)sc+=2;else if(f.hit<60)sc+=1;if(f.combo>=25)sc+=2;else if(f.combo>=12)sc+=1;if(W.rooms.filter(r=>r.seen).length>=W.rooms.length-1)sc+=2;else if(f.t<200)sc+=1;
  const rank=['C','C','B','B','A','A','S'][sc],cor=2+RUN.zone+(RUN.depth?RUN.depth>>1:0)+{C:0,B:1,A:2,S:4}[rank];addCores(cor);sfx('clear');avancar();checkAch();SV.when=Date.now();save();
  UI.result({rank,cor,t:f.t,k:f.k,combo:f.combo,hit:Math.round(f.hit),rooms:W.rooms.filter(r=>r.seen).length+'/'+W.rooms.length});
}
function avancar(){ // já guarda o próximo andar, mesmo que o app feche agora
  SV.char.hp=Math.min(ST.hp,P.hp+Math.round(ST.hp*.2));
  if(RUN.depth){if(RUN.depth>SV.stats.depth)SV.stats.depth=RUN.depth;RUN.depth++;RUN.zone=(RUN.zone+ri(1,4))%5;RUN.revives=0;SV.abis={run:Object.assign({},RUN),snap:null};return}
  const k=fk(RUN.zone,RUN.floor);SV.done[k]=1;delete SV.floors[k];const n=Math.min(14,k+1);SV.pos={z:n/3|0,f:n%3};SV.zoneMax=Math.max(SV.zoneMax,SV.pos.z);
}
function nextFloor(){if(RUN.depth)playAbyss();else playFloor(SV.pos.z,SV.pos.f)}
function addCores(n){SV.cores+=n}
function checkAch(){for(const a of ACH)if(!SV.ach[a[0]]&&a[3](SV.stats)){SV.ach[a[0]]=1;SV.cores+=a[4];toast(a[1],a[2]+'  ·  +'+a[4]+' núcleos','ach');vib([30,40,60])}}

// ---------- efeitos ----------
const shake=n=>{G.shake=Math.min(12,Math.max(G.shake,n*SV.set.shake))};
const slowmo=(f,t)=>{G.slow=f;G.slowT=t};
function part(x,y,vx,vy,l,s,c,o){if(parts.length>420)parts.shift();parts.push(Object.assign({x,y,vx,vy,l,m:l,s,c},o))}
function burst(x,y,c,n,v,o){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(v*.2,v);part(x,y,Math.cos(a)*s,Math.sin(a)*s,rnd(.2,.55),rnd(1,3),c,o)}}
const ring=(x,y,max,c,l=.35,w=3)=>rings.push({x,y,max,c,l,m:l,w});
function text(x,y,t,c,s=1,o){if(texts.length>46)texts.shift();texts.push(Object.assign({x:x+rnd(-4,4),y,t,c,s,l:s>1.1?1.1:.65,m:s>1.1?1.1:.65,vy:-34},o))}
function boom(x,y,r,dmg,own){ // explosão; own: do jogador
  sfx('boom');shake(clamp(r/11,2,7));ring(x,y,r*1.15,'#ffd08a',.32,5);scorch(x,y,r*.7);beams.push({k:'flash',x,y,r,l:.12,m:.12});
  for(let i=0;i<14;i++){const a=rnd(TAU),s=rnd(20,r*3.4);part(x,y,Math.cos(a)*s,Math.sin(a)*s,rnd(.25,.6),rnd(2,5),pick(['#ffe27a','#ff8a2e','#ff5a3a','#5a4a52']))}
  for(const e of en)if(!e.dead&&hyp(e.x-x,e.y-y)<r+e.r)hurt(e,dmg*(own?1:.8),{ang:Math.atan2(e.y-y,e.x-x),kb:120,src:'boom'});
  if(!own&&hyp(P.x-x,P.y-y)<r+P.r-2)hitP(Math.min(26,dmg*.45),x,y);
  const R0=Math.ceil(r/T);for(let j=-R0;j<=R0;j++)for(let i=-R0;i<=R0;i++){const tx=(x>>4)+i,ty=(y>>4)+j;if(tileAt(tx,ty)>=5&&tileAt(tx,ty)<8&&hyp(tx*T+8-x,ty*T+8-y)<r+6)hitTile(tx,ty,99)}
}
function hitTile(tx,ty,d){
  const i=idx(tx,ty),p=W.props[i];if(!p)return false;p.hp-=d;p.sh=.12;const x=tx*T+8,y=ty*T+8;if(p.k===7)burst(x,y,ZONES[W.zone].wc,3,50);if(p.hp>0)return true;
  delete W.props[i];setT(tx,ty,1);repaint(tx,ty);
  if(p.k===6)after(.07,()=>boom(x,y,46,60));
  else if(p.k===5){sfx('hit');burst(x,y,'#b08454',12,90);const q=Math.random();if(q<.32)drop('coin',x,y,ri(1,3));else if(q<.38)items.push({k:'hp',x,y,v:10});else if(q<.44)items.push({k:'ammo',x,y})}
  else{sfx('boom');shake(4);burst(x,y,ZONES[W.zone].wc,20,100);W.mmDirty=true;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=idx(tx+a,ty+b);if(W.props[j]&&W.props[j].k===7)hitTile(tx+a,ty+b,99)}}
  return true;
}
function drop(k,x,y,v=1){if(items.length>170)return;const a=rnd(TAU),s=rnd(30,95);items.push({k,x,y,v,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0})}

// ---------- dano ----------
function hurt(e,d,o={}){
  if(e.dead||e.immune)return;
  if(e.sleep)wake(e);
  if(e.id==='escudeiro'&&!e.nosh&&e.st!==1&&o.bx!==undefined&&!o.pass){if(Math.abs(angD(e.a,Math.atan2(o.by-e.y,o.bx-e.x)))<1&&e.frz<=0){sfx('hit');part(o.bx,o.by,rnd(-40,40),rnd(-40,40),.2,2,'#fff');e.gd=(e.gd===undefined?e.max*.55:e.gd)-d*ST.dmg;if(e.gd<=0){e.nosh=1;sfx('boom');shake(4);burst(o.bx,o.by,'#c8d2dc',18,130);text(e.x,e.y-16,'ESCUDO QUEBRADO','#ffe27a',1.2)}else text(e.x,e.y-14,'bloqueou','#c8d2dc',.8);return'block'}}
  let dm=d*ST.dmg;if(ST.rage)dm*=1+ST.rage*(1-P.hp/ST.hp);if(P.furyT>0)dm*=1.35;if(e.frz>0)dm*=1.15;
  let cr=o.nocrit?false:Math.random()<ST.crit;if(cr){dm*=ST.critD;stat('crits');if(ST.reap&&!e.d.boss&&e.hp-dm<e.max*.25)dm=e.hp+1}
  dm*=rnd(.9,1.1);e.hp-=dm;e.fl=.09;
  if(SV.set.num){const L=texts.find(t=>t.e===e&&t.l>t.m-.12&&!t.cr);if(L&&!cr){L.v+=dm;L.t=Math.round(L.v);L.l=L.m}else text(e.x,e.y-e.r-6,Math.max(1,Math.round(dm)),cr?'#ffe04a':'#ffffff',cr?1.45:.95,{e,v:dm,cr})}
  if(o.ang!==undefined&&!e.d.stat&&!e.d.boss){const k=(o.kb||40)*ST.kb*(e.r>9?.35:e.r>7?.65:1);e.kx+=Math.cos(o.ang)*k;e.ky+=Math.sin(o.ang)*k}
  sfx(cr?'crit':'hit');if(!o.dot){for(let i=0;i<(cr?5:2);i++)part(e.x,e.y,Math.cos((o.ang||rnd(TAU))+rnd(-.7,.7))*rnd(40,130),Math.sin((o.ang||rnd(TAU))+rnd(-.7,.7))*rnd(40,130),rnd(.15,.35),rnd(1,3),ZONES[W.zone].goo)}
  if(!o.dot&&!o.noproc){
    if(ST.burn&&Math.random()<ST.burn||o.burn)ignite(e);
    if(ST.freeze&&Math.random()<ST.freeze*(e.d.boss?.25:1)&&e.frz<=0){e.frz=e.d.boss?.5:1.5;sfx('tele')}
    if(ST.chain&&Math.random()<ST.chain)chain(e,9,3,true);
  }
  if(e.hp<=0)kill(e,o);
  return cr;
}
function ignite(e){if(e.frz>0&&ST.thermo){e.frz=0;after(0,()=>{boom(e.x,e.y,40,34,true)})}e.burn=2.6}
function chain(e,d,n,np){let c=e,hit=[e];for(let i=0;i<n;i++){let b=null,bd=82;for(const q of en)if(!q.dead&&!hit.includes(q)){const k=hyp(q.x-c.x,q.y-c.y);if(k<bd){bd=k;b=q}}if(!b)break;beams.push({k:'arc',x0:c.x,y0:c.y,x1:b.x,y1:b.y,l:.14,m:.14,c:'#7ae8ff'});hit.push(b);hurt(b,d,{noproc:np,ang:Math.atan2(b.y-c.y,b.x-c.x),kb:20});c=b}}
function kill(e,o={}){
  if(e.dead)return;e.dead=true;stat('kills');RUN.kills++;G.fl.k++;const z=ZONES[W.zone];
  G.combo++;G.comboT=2.8+Math.min(ST.luck*.2,.8);G.comboPop=1;if(G.combo>G.fl.combo)G.fl.combo=G.combo;if(G.combo>SV.stats.comboMax)SV.stats.comboMax=G.combo;if(G.combo>RUN.comboBest)RUN.comboBest=G.combo;
  const ci=COMBOS.findIndex(c=>c[0]===G.combo);if(ci>=0){G.comboTxt=COMBOS[ci][1];G.comboTxtL=1.4;AU.cl=ci+1;sfx('combo');vib(30);addFury(4)}
  sfx('die');splat(e.x,e.y+3,z.goo,8+e.r,e.r*1.7);burst(e.x,e.y,z.goo,8+e.r,110);burst(e.x,e.y,'#ffffff',4,70);ring(e.x,e.y,e.r*2.4,'#ffffff',.18,2);
  G.stop=Math.max(G.stop,e.d.boss?.18:e.elite?.07:e.r>9?.045:.018);shake(e.d.boss?10:e.r>9?3.5:1.3);
  addFury(e.elite?14:e.r>9?5:2.1);if(ST.leech)heal(ST.leech);
  const cm=1+Math.min(G.combo,60)/60;
  let x=e.d.xp*(e.elite?4:1);while(x>0){const v=x>=5?5:1;drop('xp',e.x,e.y,v);x-=v}
  let c=(e.d.boss?28:rnd(0,1.8)+(e.r>9?3:0)+(e.elite?8:0))*(e.gold?4:1)*cm;for(let i=0;i<Math.min(16,Math.round(c));i++)drop('coin',e.x,e.y,Math.max(1,Math.round(c/16)));
  const q=Math.random();if(!e.d.boss){if(q<.035)items.push({k:'hp',x:e.x,y:e.y,v:12});else if(q<(lowAmmo()?.15:.085))items.push({k:'ammo',x:e.x,y:e.y,sm:1})}
  if(e.elite){stat('elites');drop('core',e.x,e.y,1);if(Math.random()<.35)items.push({k:'chest',x:e.x,y:e.y,tier:chestTier(1)});text(e.x,e.y-18,'ELITE ABATIDO',e.elite.c,1.3)}
  if(e.xpl||(ST.explode&&Math.random()<ST.explode&&!e.d.boss))after(.09,()=>boom(e.x,e.y,e.xpl?44:34,e.xpl?40:24,!e.xpl));
  if(e.id==='bomba'&&!e.det)after(.05,()=>boom(e.x,e.y,38,46));
  if(e.id==='mae')for(let i=0;i<4;i++){const k=addEn('larva',e.x+rnd(-8,8),e.y+rnd(-8,8),{room:e.room});k.kx=rnd(-90,90);k.ky=rnd(-90,90)}
  if(ST.nova&&++P.novaK>=12){P.novaK=0;ring(P.x,P.y,130,'#d36bff',.5,8);sfx('slam');shake(5);for(const q of en)if(!q.dead&&hyp(q.x-P.x,q.y-P.y)<130)hurt(q,55,{ang:Math.atan2(q.y-P.y,q.x-P.x),kb:180,noproc:1});eb=eb.filter(b=>hyp(b.x-P.x,b.y-P.y)>130)}
  if(e.d.boss)bossDown(e);
}
function addFury(n){if(P.furyT>0||P.fury>=100)return;P.fury=Math.min(100,P.fury+n*ST.fury);if(P.fury>=100){text(P.x,P.y-24,'FÚRIA PRONTA!','#ff5a3a',1.5);sfx('warn');vib([30,30,30]);if(!SV.seen.fury){SV.seen.fury=1;radio('Seu pulso disparou. Aperta o botão da caveira!')}}}
function hitP(d,x,y,o={}){
  if(P.dead||G.mode!=='play'||P.inv>0||P.dash>0||W.hub)return false;
  if(P.furyT>0)d*=.5;d=Math.round(d);
  G.fl.hit+=d;if(G.boss)G.boss.hit=(G.boss.hit||0)+1;
  if(P.sh>0){P.sh--;P.shT=5;P.inv=.7;ring(P.x,P.y,22,'#4fb8ff',.3,4);sfx('crit');shake(3);vib(25);text(P.x,P.y-16,'escudo','#4fb8ff',1);return true}
  P.hp-=d;P.inv=.75;P.hurtT=.5;P.shT=5;sfx('hurt');vib(55);shake(5.5);G.stop=Math.max(G.stop,.06);G.flash=.3;G.flashC='#ff2040';text(P.x,P.y-16,'-'+d,'#ff5a6a',1.2);
  if(x!==undefined){const a=Math.atan2(P.y-y,P.x-x);P.kx=Math.cos(a)*130;P.ky=Math.sin(a)*130}
  if(ST.thorns)for(let i=0;i<16;i++){const a=i/16*TAU;shotP(P.x,P.y,a,{dmg:14*ST.thorns,spd:240,life:.7,pierce:2,r:3,col:'#d8f0a0',kind:'b'},1)}
  if(P.hp<=0){
    if(ST.revive>RUN.revives){RUN.revives++;P.hp=Math.round(ST.hp*.5);P.inv=2.5;eb=[];ring(P.x,P.y,140,'#ffb52e',.6,9);sfx('legend');text(P.x,P.y-26,'HOJE NÃO!','#ffb52e',2);for(const e of en)if(!e.d.boss&&hyp(e.x-P.x,e.y-P.y)<120)hurt(e,80,{ang:Math.atan2(e.y-P.y,e.x-P.x),kb:250});slowmo(.25,.8);return true}
    die(o)}
  else if(P.hp<ST.hp*.28&&!(P.lowT>0)){P.lowT=25;radio(pick(DLG.low))}
  return true;
}
function die(){
  P.dead=true;P.hp=0;G.mode='dying';G.dieT=0;sfx('dead');vib([100,60,200]);slowmo(.2,1.6);shake(9);burst(P.x,P.y,'#5af0e0',40,150);splat(P.x,P.y,'#c02a3a',26,16);AU.heat=0;AU.zone=-1;
  stat('deaths');SV.unit++;const ab=RUN.depth;saveGame(true);if(ab){if(ab-1>SV.stats.depth)SV.stats.depth=ab-1;SV.abis=null;SV.where='hub'}save();
}

// ---------- tiros do jogador ----------
function shotP(x,y,a,w,m=1,o={}){pb.push(Object.assign({x,y,vx:Math.cos(a)*w.spd,vy:Math.sin(a)*w.spd,dmg:w.dmg*m,r:w.r||3,l:w.life||1.3,pierce:(w.pierce||0)+ST.pierce,bounce:(w.bounce||0)+ST.bounce,aoe:w.aoe||0,home:(w.homing||0)+(w.flame?0:ST.homing),w,col:w.col,hit:[]},o));if(pb.length>220)pb.shift()}
function fire(){
  const it=P.weps[P.cur],w=WEP[it.id],free=w.ammo===Infinity||P.furyT>0,rm=RAR[it.rar].m*(it.id==='pistola'?1+levelIdx()*.13:1);
  if(!free&&it.ammo<=0){sfx('empty');text(P.x,P.y-16,'Sem munição','#ffb04a',1);const n=P.weps.findIndex(q=>WEP[q.id].ammo===Infinity||q.ammo>0);if(n>=0)P.cur=n;P.fireT=.3;return}
  let rate=w.rate*ST.rate*(P.furyT>0?1.7:1);P.fireT=1/rate;if(!free&&!(ST.echo&&Math.random()<0))it.ammo--;
  doShot(w,rm);if(ST.echo&&Math.random()<ST.echo)after(.06,()=>{if(!P.dead)doShot(w,rm)});
}
function doShot(w,rm){
  const a=P.aim,gx=P.x+Math.cos(a)*11,gy=P.y-1+Math.sin(a)*11;sfx(w.snd);P.rec=w.rec;shake(w.sh*.55);
  P.kx-=Math.cos(a)*w.rec*5;P.ky-=Math.sin(a)*w.rec*5;
  if(!w.flame&&w.kind!=='melee')beams.push({k:'muz',x:gx,y:gy,a,l:.05,m:.05,c:w.col});
  const n=ST.multi;
  if(w.kind==='b'){
    const c=w.cnt+(w.hole?Math.min(1,n):n),sp=w.cnt>1?w.spread:Math.max(w.spread,n?.05*c:0);
    for(let i=0;i<c;i++){const off=c>1?(i/(c-1)-.5)*sp*2:0,j=rnd(-1,1)*(w.cnt>1?.06:w.spread);shotP(solid(gx,gy)?P.x:gx,solid(gx,gy)?P.y:gy,a+off+j,w,rm*(w.cnt===1&&n?.82:1),{vx:Math.cos(a+off+j)*w.spd*rnd(.94,1.06),vy:Math.sin(a+off+j)*w.spd*rnd(.94,1.06)})}
    if(!w.flame&&!w.disc)part(P.x,P.y,-Math.cos(a)*30+rnd(-20,20),-Math.sin(a)*30-40,.45,2,'#e0b040',{gv:160});
  }else if(w.kind==='arc'){
    let b=null,bd=w.range;for(const e of en){if(e.dead)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<bd+e.r&&Math.abs(angD(a,Math.atan2(e.y-P.y,e.x-P.x)))<.6&&los(P.x,P.y,e.x,e.y)){bd=d;b=e}}
    if(b){beams.push({k:'arc',x0:gx,y0:gy,x1:b.x,y1:b.y,l:.14,m:.14,c:w.col});hurt(b,w.dmg*rm,{ang:a,kb:30,pass:1});chain(b,w.dmg*rm*.75,w.jumps+n)}
    else{const d=rayTiles(P.x,P.y,a,70,isWall);beams.push({k:'arc',x0:gx,y0:gy,x1:P.x+Math.cos(a)*d,y1:P.y+Math.sin(a)*d,l:.1,m:.1,c:w.col});tileLine(a,d)}
  }else if(w.kind==='beam'||w.kind==='rail'){
    for(let k=0;k<=n;k++){const aa=a+(k?(k%2?1:-1)*Math.ceil(k/2)*.13:0),d=rayTiles(P.x,P.y,aa,w.range,isWall),hw=w.kind==='rail'?7:4;
      for(const e of en){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,u=dx*Math.cos(aa)+dy*Math.sin(aa),v=Math.abs(-dx*Math.sin(aa)+dy*Math.cos(aa));if(u>0&&u<d+e.r&&v<e.r+hw)hurt(e,w.dmg*rm*(k?.6:1),{ang:aa,kb:w.kind==='rail'?170:6,pass:1,nocrit:w.kind==='beam'&&Math.random()<.5})}
      beams.push({k:w.kind,x0:gx,y0:gy,x1:P.x+Math.cos(aa)*d,y1:P.y+Math.sin(aa)*d,l:w.kind==='rail'?.4:.07,m:w.kind==='rail'?.4:.07,c:w.col});part(P.x+Math.cos(aa)*d,P.y+Math.sin(aa)*d,rnd(-50,50),rnd(-50,50),.2,2,w.col);tileLine(aa,d,w.kind==='rail'?60:4)}
  }else if(w.kind==='melee'){
    P.swing=.16;P.swS=-(P.swS||1);const rg=w.range+n*7;beams.push({k:'slash',x:P.x,y:P.y,a,r:rg,l:.16,m:.16,s:P.swS,c:w.col});
    P.kx+=Math.cos(a)*70;P.ky+=Math.sin(a)*70;
    for(const e of en){if(e.dead)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<rg+e.r&&Math.abs(angD(a,Math.atan2(e.y-P.y,e.x-P.x)))<1.25&&los(P.x,P.y,e.x,e.y))hurt(e,w.dmg*rm*(1+n*.25),{ang:a,kb:130,pass:1})}
    for(const b of eb)if(!b.big&&hyp(b.x-P.x,b.y-P.y)<rg+6&&Math.abs(angD(a,Math.atan2(b.y-P.y,b.x-P.x)))<1.4){b.l=0;shotP(b.x,b.y,a+rnd(-.2,.2),{spd:300,dmg:22,r:3,col:w.col,life:1},rm);part(b.x,b.y,0,0,.15,4,'#fff')}
    tileLine(a,rg,20);
  }
}
function tileLine(a,d,dm=9){for(let s=8;s<=d+6;s+=6){const x=(P.x+Math.cos(a)*s)>>4,y=(P.y+Math.sin(a)*s)>>4,t=tileAt(x,y);if(t>=5&&t<8){hitTile(x,y,dm);break}}}
function updPB(dt){
  for(const b of pb){
    b.l-=dt;if(b.l<=0){if(b.w.hole)boom(b.x,b.y,52,60,true);else if(b.aoe&&!b.done)boom(b.x,b.y,b.aoe,b.dmg,true);b.done=1;continue}
    if(b.home){let t=b.tg;if(!t||t.dead||(b.ht=(b.ht||0)-dt)<0){t=null;b.ht=.2;let bd=120;const va=Math.atan2(b.vy,b.vx);for(const e of en)if(!e.dead&&!b.hit.includes(e)){const d=hyp(e.x-b.x,e.y-b.y);if(d<bd&&Math.abs(angD(va,Math.atan2(e.y-b.y,e.x-b.x)))<1.5){bd=d;t=e}}b.tg=t}
      if(t){const s=hyp(b.vx,b.vy),a=Math.atan2(b.vy,b.vx),na=a+clamp(angD(a,Math.atan2(t.y-b.y,t.x-b.x)),-b.home*dt,b.home*dt);b.vx=Math.cos(na)*s;b.vy=Math.sin(na)*s}}
    if(b.w.grenade){b.vx*=1-dt*.4;b.vy*=1-dt*.4}if(b.w.flame){b.vx*=1-dt*2.2;b.vy*=1-dt*2.2;b.r+=dt*9}
    if(b.w.hole){for(const e of en)if(!e.dead&&!e.d.stat&&!e.d.boss){const d=hyp(e.x-b.x,e.y-b.y);if(d<95){const k=(1-d/95)*520*dt;e.kx+=(b.x-e.x)/(d||1)*k*4;e.ky+=(b.y-e.y)/(d||1)*k*4}}b.tk=(b.tk||0)-dt;if(b.tk<0){b.tk=.16;for(const e of en)if(!e.dead&&hyp(e.x-b.x,e.y-b.y)<30+e.r)hurt(e,b.dmg,{noproc:1,pass:1})}for(const q of eb)if(hyp(q.x-b.x,q.y-b.y)<34)q.l=0}
    if(b.w.missile&&Math.random()<.6)part(b.x,b.y,rnd(-10,10),rnd(-10,10),.35,rnd(1,3),pick(['#ffb04a','#8a8088']));
    const sp=hyp(b.vx,b.vy)*dt,n=Math.max(1,Math.ceil(sp/7));
    for(let s=0;s<n&&!b.done;s++){
      const nx=b.x+b.vx*dt/n,ny=b.y+b.vy*dt/n,tx=nx>>4,ty=ny>>4,t=tileAt(tx,ty);
      if(solidT(t)){
        if(t>=5&&t<8&&!b.w.hole)hitTile(tx,ty,b.dmg*ST.dmg);
        if(b.w.hole){b.vx=b.vy=0;break}
        if(b.bounce>0&&!b.aoe&&!b.w.flame){b.bounce--;b.hit=[];const hx=solidT(tileAt(nx>>4,b.y>>4)),hy=solidT(tileAt(b.x>>4,ny>>4));if(hx||!hy)b.vx*=-1;if(hy||!hx)b.vy*=-1;part(b.x,b.y,0,0,.12,3,'#fff');if(b.w.disc)sfx('hit');continue}
        if(b.aoe)boom(b.x,b.y,b.aoe,b.dmg,true);else for(let i=0;i<(b.w.flame?0:3);i++)part(b.x,b.y,rnd(-60,60),rnd(-60,60),.2,rnd(1,2.4),b.col);
        b.done=1;break}
      b.x=nx;b.y=ny;
      if(!b.w.hole)for(const e of en){if(e.dead||b.hit.includes(e))continue;const d=hyp(e.x-b.x,e.y-b.y);if(d<e.r+b.r+2.5){
        if(b.aoe){boom(b.x,b.y,b.aoe,b.dmg,true);b.done=1;break}
        const r=hurt(e,b.dmg,{ang:Math.atan2(b.vy,b.vx),kb:b.w.flame?8:30+b.dmg*1.6,bx:b.x-b.vx*.04,by:b.y-b.vy*.04,burn:b.w.burn,pass:b.w.flame});b.hit.push(e);
        if(r==='block'){b.done=1;break}if(b.pierce--<=0){b.done=1;break}b.dmg*=b.w.flame||b.w.disc?1:.88}}
    }
  }
  pb=pb.filter(b=>!b.done);
}
// ---------- tiros inimigos ----------
function shoot(x,y,a,s,d,o){if(eb.length>420)return;eb.push(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:3.4,dmg:d,l:5,c:0},o))}
function fan(e,a,n,sp,s,o){for(let i=0;i<n;i++)shoot(e.x,e.y,a+(n>1?(i/(n-1)-.5)*sp:0),s,e.dmg,o);sfx('eshot')}
function radial(e,n,s,a0=0,o){for(let i=0;i<n;i++)shoot(e.x,e.y,a0+i/n*TAU,s,e.dmg,o);sfx('eshot')}
function updEB(dt){
  for(const b of eb){b.l-=dt;if(b.w){const c=Math.cos(b.w*dt),s=Math.sin(b.w*dt),v=b.vx;b.vx=v*c-b.vy*s;b.vy=v*s+b.vy*c}if(b.acc){b.vx*=1+b.acc*dt;b.vy*=1+b.acc*dt}
    b.x+=b.vx*dt;b.y+=b.vy*dt;const t=tileAt(b.x>>4,b.y>>4);if(solidT(t)){if(!b.gh||b.l<0){b.l=0;part(b.x,b.y,0,0,.12,3,'#ffc0d0')}if(t===5)hitTile(b.x>>4,b.y>>4,8)}
    if(b.l>0&&hyp(b.x-P.x,b.y-P.y)<b.r+P.r-2.4&&!(P.dash>0)){if(P.inv<=0)hitP(b.dmg,b.x-b.vx,b.y-b.vy);b.l=0}}
  eb=eb.filter(b=>b.l>0);
}
// ---------- marcas (golpes anunciados) ----------
function circ(x,y,r,d,dmg,fn){marks.push({k:'c',x,y,r,t:0,d,fn(){sfx('slam');shake(2.5);ring(x,y,r,'#ff5a7a',.25,4);burst(x,y,'#ff8a5a',10,110);if(hyp(P.x-x,P.y-y)<r+2)hitP(dmg,x,y);fn&&fn()}})}
function lineAt(x,y,a,len,w,d,dmg){marks.push({k:'l',x,y,a,len,w,t:0,d,fn(){sfx('slam');shake(2.5);beams.push({k:'root',x0:x,y0:y,x1:x+Math.cos(a)*len,y1:y+Math.sin(a)*len,w,l:.3,m:.3,c:'#ff3a5e'});const dx=P.x-x,dy=P.y-y,u=dx*Math.cos(a)+dy*Math.sin(a),v=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(u>-4&&u<len&&v<w/2+3)hitP(dmg,P.x-Math.sin(a),P.y+Math.cos(a))}})}
function wave360(x,y,max,dmg,spd=130){rings.push({x,y,max,c:'#ff5a7a',l:max/spd,m:max/spd,w:5,dmg,spd,wave:1})}
