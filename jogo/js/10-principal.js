'use strict';
// ===== laço principal =====
function update(rdt){
  G.t+=rdt;
  if(G.fade>0)G.fade=Math.max(0,G.fade-rdt*1.6);if(G.flash>0)G.flash-=rdt*1.8;if(G.shake>0)G.shake=Math.max(0,G.shake-rdt*(14+G.shake*4));
  if(G.banner&&(G.banner.l-=rdt)<=0)G.banner=null;
  if(G.mode==='dying'){G.dieT+=rdt;stepFx(rdt*.35);if(G.dieT>2&&!UI.cur)UI.dead();return}
  if(G.mode!=='play')return;
  if(G.radio&&(G.radio.l-=rdt)<=0)G.radio=null;if(G.intro&&(G.intro.l-=rdt)<=0)G.intro=null;if(G.comboTxtL>0)G.comboTxtL-=rdt;
  readInput();
  if(took('pause')){UI.pause();return}
  if(G.stop>0){G.stop-=rdt;return}
  if(G.slowT>0){G.slowT-=rdt;if(G.slowT<=0)G.slow=1}
  const dt=rdt*(G.slowT>0?G.slow:1);
  if(RUN){RUN.time+=dt;G.fl.t+=dt;SV.stats.time+=rdt}
  updP(dt);if(G.mode!=='play')return;
  for(const t of tasks.slice()){t.t-=dt;if(t.t<=0&&!t.x){t.x=1;if(!(t.e&&t.e.dead))t.fn()}}tasks=tasks.filter(t=>!t.x);
  if(!W.hub){
    if((P.flT=(P.flT||0)-dt)<0){P.flT=.2;flow(P.x,P.y)}
    updEn(dt);updPB(dt);updEB(dt);updLasers(dt);
    for(const m of marks.slice()){m.t+=dt;if(m.t>=m.d&&!m.feito){m.feito=1;if(m.fn&&!(m.e&&m.e.dead))m.fn()}}marks=marks.filter(m=>!m.feito&&!(m.e&&m.e.dead));
    if(G.mode==='play')roomCheck(dt);
    if(G.comboT>0){const calm=!en.some(e=>!e.sleep);G.comboT-=dt*(calm?.45:1);if(G.comboT<=0){if(G.combo>=10)text(P.x,P.y-22,'combo ×'+G.combo+' encerrado','#c8b8d0',1);G.combo=0}}
    const heat=G.boss?1:en.filter(e=>!e.sleep).length?.72:.12;AU.heat=lerp(AU.heat,heat,dt*1.5);
  }
  updItems(dt);stepFx(dt);
  if(G.hint)tut(dt);
  if(!W.hub&&G.mode==='play'){const r=roomAt(P.x,P.y),calmo=!en.some(e=>!e.sleep)&&!G.boss;if(calmo&&(!r||r.clear)&&tileAt(P.x>>4,P.y>>4)===1){P.safe.x=P.x;P.safe.y=P.y}
    if((G.svT=(G.svT||0)+rdt)>20||W.salva){if(calmo){G.svT=0;W.salva=0;saveGame()}}}
  // câmera
  const sees=P.aiming?20:0,tx=P.x+Math.cos(P.aim)*sees+(P.mvx||0)*.14,ty=P.y+Math.sin(P.aim)*sees*.8+(P.mvy||0)*.14;const k=1-Math.exp(-rdt*6.5);G.cam.x=lerp(G.cam.x,tx,k);G.cam.y=lerp(G.cam.y,ty,k);
}
function stepFx(dt){
  for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=1-dt*3.4;p.vx*=f;p.vy*=f;if(p.gv)p.vy+=p.gv*dt}parts=parts.filter(p=>p.l>0);
  for(const r of rings){r.l-=dt;if(r.wave&&!r.done){const R1=r.max*(1-r.l/r.m),d=hyp(P.x-r.x,P.y-r.y);if(Math.abs(d-R1)<6&&P.dash<=0&&los(r.x,r.y,P.x,P.y)){if(hitP(r.dmg,r.x,r.y))r.done=1}}}rings=rings.filter(r=>r.l>0);
  for(const t of texts){t.l-=dt;t.y+=t.vy*dt;t.vy*=1-dt*4}texts=texts.filter(t=>t.l>0);
  for(const b of beams)b.l-=dt;beams=beams.filter(b=>b.l>0);
  if(G.comboPop>0)G.comboPop=Math.max(0,G.comboPop-dt*6);
}
function updP(dt){
  P.inv-=dt;P.hurtT-=dt;P.lowT-=dt;P.fireT-=dt;P.swing-=dt;P.rec=lerp(P.rec,0,Math.min(1,dt*16));P.orbA+=dt*4.4;
  if(P.dashC<ST.dashN){P.dashT-=dt;if(P.dashT<=0){P.dashC++;P.dashT=ST.dashCd}}
  if(ST.shield&&P.sh<ST.shield){P.shT-=dt;if(P.shT<=0){P.sh++;P.shT=5;ring(P.x,P.y,16,'#4fb8ff',.25,2)}}
  const sp=92*ST.spd*(P.furyT>0?1.2:1);let mx=IN.mx,my=IN.my;
  if(took('dash')&&P.dashC>0&&P.dash<=0){let a=mx||my?Math.atan2(my,mx):P.aim;if(P.dashC>=ST.dashN)P.dashT=ST.dashCd;P.dashC--;P.dash=.17;P.dashId=(P.dashId||0)+1;P.dvx=Math.cos(a)*355;P.dvy=Math.sin(a)*355;sfx('dash');vib(12);stat('dashes');for(let i=0;i<8;i++)part(P.x,P.y+5,-P.dvx*.2+rnd(-30,30),-P.dvy*.2+rnd(-30,30),.35,rnd(2,4),'#b8d8d8');
    if(ST.ghost&&!W.hub){const x=P.x,y=P.y;marks.push({k:'c',x,y,r:30,t:0,d:.5,c:'#5af0e0',fn(){boom(x,y,40,60,true)}})}}
  if(P.dash>0){P.dash-=dt;P.mvx=P.dvx;P.mvy=P.dvy;if(P.dash<=0)P.inv=Math.max(P.inv,.08)}
  else{const k=Math.min(1,dt*14);P.mvx=lerp(P.mvx||0,mx*sp,k);P.mvy=lerp(P.mvy||0,my*sp,k)}
  moveBox(P,(P.mvx+P.kx)*dt,(P.mvy+P.ky)*dt,4.5);const f=Math.exp(-dt*9);P.kx*=f;P.ky*=f;
  for(const t of things)if(t.solid){const w=t.k==='pod'?11:14,dx=P.x-t.x,dy=(P.y-t.y+2)*1.25,d=hyp(dx,dy);if(d<w&&d>0){moveBox(P,dx/d*(w-d),dy/d*(w-d),4.5)}}
  const mv=hyp(P.mvx,P.mvy);P.walk+=mv*dt*.105;if(mv>60&&Math.random()<dt*5)part(P.x,P.y+6,rnd(-8,8),-6,.35,2,'#8a8492');
  if(tileAt(P.x>>4,P.y>>4)===4&&P.dash<=0&&P.inv<=0)hitP(8*dmgMul(),P.x-P.mvx*.1,P.y-P.mvy*.1);
  // cachecol
  let px=P.x-(Math.cos(P.aim)>=0?1:-1)*3,py=P.y-1;for(let i=0;i<P.scarf.length;i++){const q=P.scarf[i];q.x+=Math.sin(G.t*7+i)*.16-P.mvx*dt*.08;q.y+=.16;const dx=q.x-px,dy=q.y-py,d=hyp(dx,dy),L=2.7;if(d>L){q.x=px+dx/d*L;q.y=py+dy/d*L}px=q.x;py=q.y}
  // mira
  const hub=W.hub;let want=false;P.aimT-=dt;
  if(hub){if(mx||my)P.aim=Math.atan2(my,mx);P.aiming=false}
  else{
    let best=null; // só os drones procuram alvo sozinhos
    if(ST.drones){let bd=230;for(const e of en){if(e.dead||e.immune||e.sleep)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<bd&&los(P.x,P.y,e.x,e.y)){bd=d;best=e}}}
    P.aiming=false;
    if(IN.mouse&&!IN.touch){P.aim=Math.atan2(IN.mouse.y/SX+G.vy-P.y,IN.mouse.x/SX+G.vx-P.x);want=IN.fire;P.aiming=true}
    else if(IN.R&&IN.aimMag){let ta=Math.atan2(IN.ay,IN.ax);
      if(SV.set.ajuda){let bb=null,ba=.15;for(const e of en){if(e.dead)continue;const a=Math.atan2(e.y-P.y,e.x-P.x),q=Math.abs(angD(ta,a));if(q<ba&&hyp(e.x-P.x,e.y-P.y)<220){ba=q;bb=a}}if(bb!==null)ta=bb}
      P.aim+=angD(P.aim,ta)*Math.min(1,dt*34);want=IN.aimMag>1;P.aiming=true;P.aimT=1.1}
    else if(P.aimT<=0&&(mx||my))P.aim+=angD(P.aim,Math.atan2(my,mx))*Math.min(1,dt*12);
    P.firing=want;if(want&&P.fireT<=0&&P.dash<=0)fire();
    if(took('swap')&&P.weps.length>1){P.cur=(P.cur+1)%P.weps.length;sfx('reload');P.fireT=Math.max(P.fireT,.12);text(P.x,P.y-20,WEP[P.weps[P.cur].id].n,RAR[P.weps[P.cur].rar].c,1);vib(10)}
    if(took('fury')&&P.fury>=100){P.fury=0;P.furyT=ST.furyT;sfx('fury');stat('furies');shake(8);vib([40,30,80]);ring(P.x,P.y,110,'#ff3a5e',.5,9);G.flash=.4;G.flashC='#ff3a2a';slowmo(.25,.5);for(const e of en)if(hyp(e.x-P.x,e.y-P.y)<100)hurt(e,20,{ang:Math.atan2(e.y-P.y,e.x-P.x),kb:240,noproc:1});eb=eb.filter(b=>hyp(b.x-P.x,b.y-P.y)>110)}
    if(P.furyT>0){P.furyT-=dt;if(Math.random()<.6)part(P.x+rnd(-6,6),P.y+rnd(-4,8),0,-40,.4,rnd(2,4),pick(['#ff3a3a','#ff8a2e','#ffe27a']))}
    // lâminas e drones
    if(ST.orbs)for(const o of orbPos()){for(const e of en)if(!e.dead&&hyp(e.x-o.x,e.y-o.y)<e.r+6&&(e.ot||0)<G.t){e.ot=G.t+.34;hurt(e,12+SV.char.lvl*.9,{ang:Math.atan2(e.y-P.y,e.x-P.x),kb:50,noproc:1,pass:1})}if(ST.solar)for(const b of eb)if(hyp(b.x-o.x,b.y-o.y)<9){b.l=0;part(b.x,b.y,0,0,.15,4,'#fff')}}
    for(let i=0;i<ST.drones;i++){P.drT[i]=(P.drT[i]===undefined?i*.25:P.drT[i])-dt;if(P.drT[i]<0&&best){const d=dronePos(i),a=Math.atan2(best.y-d.y,best.x-d.x);P.drT[i]=.62;for(let k=0;k<(ST.hive?3:1);k++)shotP(d.x,d.y,a+(ST.hive?(k-1)*.16:0),{spd:300,dmg:9+SV.char.lvl*.7,r:2.5,col:'#7ae8ff',life:.9,kind:'b'});sfx('laser')}}
  }
  // interação
  let n=null,nd=30;for(const t of things){if(t.gone||!t.label||!t.use)continue;const d=hyp(t.x-P.x,t.y+(t.k==='ped'||t.solid?6:0)-P.y);if(d<nd+(t.solid?6:0)&&t.label()){nd=d;n=t}}P.near=n;
  if(took('use')&&n){n.use();things=things.filter(t=>!t.gone)}
}
function updItems(dt){
  const mag=ST.magnet;for(const i of items){
    if(i.vx!==undefined){const k=Math.exp(-dt*5);const nx=i.x+i.vx*dt,ny=i.y+i.vy*dt;if(!solid(nx,i.y))i.x=nx;else i.vx*=-.5;if(!solid(i.x,ny))i.y=ny;else i.vy*=-.5;i.vx*=k;i.vy*=k;i.t=(i.t||0)+dt}
    const d=hyp(i.x-P.x,i.y-P.y);
    if(i.k==='chest'){if(i.open){const was=i.open;i.open+=dt;if(was<.55&&i.open>=.55)loot(i);if(i.open>1.5){i.gone=1}}else if(d<17&&!P.dead){i.open=.01;sfx('open');vib(30);shake(2)}continue}
    const pull=i.k==='coin'||i.k==='xp'||i.k==='core'||(i.k==='hp'&&P.hp<ST.hp)||(i.k==='ammo'&&needAmmo());
    const free=(i.t===undefined||i.t>.35),rng=W.rooms.length&&!en.some(e=>!e.sleep)&&(i.k==='coin'||i.k==='xp'||i.k==='core')?mag+130:mag;
    if(pull&&free&&d<rng&&(d<mag||los(i.x,i.y,P.x,P.y))){i.sp=Math.min(420,(i.sp||60)+dt*760);const m=Math.min(d,i.sp*dt);i.x+=(P.x-i.x)/(d||1)*m;i.y+=(P.y-i.y)/(d||1)*m}
    if(d<11&&free){
      if(i.k==='coin'){const v=Math.max(1,Math.round(i.v*ST.coin*(Math.random()<.5?1:1.2)));SV.char.coins+=v;G.fl.coins+=v;stat('coins',v);AU.chain=G.t-(AU.ct||0)<.5?(AU.chain||0)+1:0;AU.ct=G.t;sfx('coin');i.gone=1;part(i.x,i.y,0,-30,.25,3,'#ffe27a')}
      else if(i.k==='xp'){gainXP(i.v);AU.xpc=G.t-(AU.xt||0)<.5?(AU.xpc||0)+1:0;AU.xt=G.t;sfx('xp');i.gone=1}
      else if(i.k==='core'){addCores(i.v||1);sfx('key');text(P.x,P.y-16,'+'+(i.v||1)+' núcleo','#ff9a4a',1.1);i.gone=1}
      else if(i.k==='hp'&&P.hp<ST.hp){heal(i.v);sfx('heal');i.gone=1}
      else if(i.k==='ammo'&&needAmmo()){refill((i.sm?.16:.35)*(1+(SV.char.perks.muni||0)*.3));sfx('reload');text(P.x,P.y-16,'munição','#ffd44a',1);i.gone=1}
      else if(i.k==='key'){i.gone=1;objStep('Cartão do elevador')}
      else if(i.k==='frag'){i.gone=1;W.gotFrag=true;if(!SV.frags.includes(i.i))SV.frags.push(i.i);save();sfx('frag');checkAch();saveGame();UI.frag(i.i)}
    }}
  items=items.filter(i=>!i.gone);
}
const needAmmo=()=>P.weps.some(w=>WEP[w.id].ammo!==Infinity&&w.ammo<maxAmmo(w));
function gainXP(v){const c=SV.char;c.xp+=v*ST.xp;while(c.xp>=xpNeed(c.lvl)){c.xp-=xpNeed(c.lvl);c.lvl++;c.pts+=2;if(c.lvl>SV.stats.levelMax)SV.stats.levelMax=c.lvl;
  ring(P.x,P.y,70,'#4af0c0',.5,7);burst(P.x,P.y,'#4af0c0',24,130);text(P.x,P.y-28,'NÍVEL '+c.lvl+'!','#7dffd8',1.7);text(P.x,P.y-14,'+2 pontos','#ffc83a',1.3);sfx('level');vib([20,20,40]);W.salva=1;if(!SV.seen.pts){SV.seen.pts=1;radio('Você subiu de nível. Abre a pausa quando quiser e gasta os pontos.')}}}
function loot(c){
  const r=RAR[c.tier];stat('chests');sfx(c.tier===3?'legend':'chest');vib([30,30,60]);burst(c.x,c.y,r.c,26+c.tier*14,150);ring(c.x,c.y,50+c.tier*22,r.c,.5,6);if(c.tier>1){slowmo(.3,.6);shake(4)}G.flash=.12+c.tier*.08;G.flashC=r.c;
  for(let i=0;i<5+c.tier*5;i++)drop('coin',c.x,c.y,1+c.tier);
  const put=t=>{things.push(t)};const q=Math.random();
  let sy=c.y+24;if(solid(c.x,sy))sy=c.y-20;
  if(c.tier>=1||q<.45){const w=rollWep(Math.max(0,c.tier-(Math.random()<.4?1:0)));put(gunThing(w.id,w.rar,c.x,sy))}
  else if(q<.7){items.push({k:'hp',x:c.x-10,y:sy,v:20});items.push({k:'ammo',x:c.x+10,y:sy})}
  else for(let i=0;i<4;i++)drop('xp',c.x,c.y,5);
  if(c.tier>=2)for(let i=0;i<c.tier-1;i++)drop('core',c.x,c.y,1);if(c.tier===3)ponto(1)
}
function tut(dt){const h=G.hint;h.t+=dt;const nx=()=>{h.s++;h.t=0;sfx('coin');if(h.s>4){G.hint=null;SV.seen.tut2=1;save()}};
  if(h.s===0&&hyp(P.mvx,P.mvy)>40&&h.t>1.2)nx();else if(h.s===1&&P.aiming&&h.t>1.4)nx();else if(h.s===2&&P.firing&&h.t>1.2)nx();else if(h.s===3&&(P.dash>0||h.t>14))nx();else if(h.s===4&&h.t>6)nx()}

// ---------- capa ----------
let TA=null;
function drawTitle(){
  C.setTransform(Q,0,0,Q,0,0);C.globalAlpha=1;C.globalCompositeOperation='source-over';C.imageSmoothingEnabled=false;const w=VW,h=VH,p=w<h;
  if(!TA||TA.w!==w||TA.h!==h){ // cena: a porta gigante, as raízes e o soldado
    const c=cv(w,h),g=c.getContext('2d'),dx=p?w*.5:w*.68,dy=p?h*.42:h*.44,r=p?w*.36:h*.36;
    for(let y=0;y<h;y+=2){const k=clamp(hyp(0,y-dy)/(h*.8),0,1);R(g,mix('#7a1e2e','#160a18',Math.min(1,k*1.25)),0,y,w,2)}
    for(let i=0;i<Math.ceil(w/22)+1;i++){const x=i*22,d=Math.abs(x+8-dx)/w;R(g,mix('#4a1826','#120814',clamp(d*1.7,0,1)),x,0,13,h);R(g,mix('#8a3040','#1a0c18',clamp(d*1.9,0,1)),x+(x<dx?12:0),0,1,h);for(let y=(i*17)%30;y<h;y+=34)R(g,'#0e0610',x,y,13,3)}
    const root=(x,y,a,l,t)=>{for(let k=0;k<l;k++){const f=1-k/l,q=Math.max(1,t*f);R(g,'#1c0812',x-q/2-1,y-q/2-1,q+2,q+2);R(g,mix('#5a1a30','#b03a54',f*.7),x-q/2,y-q/2,q,q);R(g,'#e06a7a',x-q/2,y-q/2,Math.max(1,q*.3),1);x+=Math.cos(a)*2;y+=Math.sin(a)*2;a+=rnd(-.17,.17);if(t>5&&k>14&&Math.random()<.035)root(x,y,a+rnd(-.9,.9),l*.45*f,q*.6)}};
    for(let i=0;i<19;i++){const a=i/19*TAU+rnd(.2);root(dx+Math.cos(a)*r*.9,dy+Math.sin(a)*r*.9,a,ri(50,110),rnd(7,15))}
    blob(g,dx,dy,r+7,r+7,ramp('#5a4650'),-.12);blob(g,dx,dy,r,r,ramp('#8a6a68'),-.1);blob(g,dx,dy,r*.84,r*.84,ramp('#6a4c54'),-.16);
    for(let k=0;k<16;k++){const a=k/16*TAU;blob(g,dx+Math.cos(a)*r*.92,dy+Math.sin(a)*r*.92,3.4,3.4,'#c89a80')}
    // o sete
    const u=r*.09;for(const[x,y,a,b]of[[-3,-4.6,6.4,1.7],[1.9,-3,1.6,2.2],[.9,-1,1.7,2.2],[0,1,1.7,2.2],[-.9,3,1.7,2.2]])R(g,'#e8c8a8',Math.round(dx+x*u),Math.round(dy+y*u),Math.round(a*u),Math.round(b*u));
    const fy=Math.round(p?h*.72:h*.83);for(let y=fy;y<h;y++)R(g,mix('#4a2430','#0c0610',clamp((y-fy)/(h-fy)*1.5,0,1)),0,y,w,1);R(g,'#c86a5a',0,fy,w,1);for(let x=0;x<w;x+=16)R(g,'#1a0a14',x,fy+3,14,2);
    TA={w,h,c,dx,dy,r,fy,m:[]}}
  C.drawImage(TA.c,0,0);const{dx,dy,r,fy}=TA,b=.5+.5*Math.pow(Math.abs(Math.sin(G.t*3.66)),3);
  C.globalCompositeOperation='lighter';C.globalAlpha=.22+.2*b;C.drawImage(glow('#ff3a5e'),dx-r*2.3,dy-r*2.3,r*4.6,r*4.6);C.globalAlpha=.55+.45*b;C.fillStyle='#ff6a6a';C.fillRect(dx-.7,dy-r*.84,1.6,r*.34);C.fillRect(dx-.7,dy+r*.5,1.6,r*.34);C.globalAlpha=1;
  if(TA.m.length<46&&Math.random()<.4)TA.m.push({x:rnd(w),y:h+4,v:rnd(8,24),s:rnd(1,2.4),q:rnd(9)});for(const m of TA.m){m.y-=m.v/60;m.x+=Math.sin(G.t+m.q)*.13;C.globalAlpha=.7;C.fillStyle=m.s>1.7?'#ffb070':'#ff5a6a';C.fillRect(m.x,m.y,m.s,m.s)}TA.m=TA.m.filter(m=>m.y>-5);C.globalAlpha=1;C.globalCompositeOperation='source-over';
  // soldado de costas
  const s=S.heroB[0],k=p?4:3.4,sx=p?dx:dx-r*.2,x=sx-s.width*k/2,y=fy+10-s.height*k;C.fillStyle='rgba(0,0,0,.5)';C.beginPath();C.ellipse(sx,fy+8,s.width*k*.5,5,0,0,TAU);C.fill();
  C.lineCap='round';for(const[c,l]of[['#8a3018',9],['#ff7a3a',5.5]]){C.strokeStyle=c;C.lineWidth=l;C.beginPath();C.moveTo(sx-6,y+9.6*k);for(let i=1;i<9;i++)C.lineTo(sx-6-i*7,y+9.6*k+Math.sin(G.t*2.4+i*.75)*(1+i*.75)+i*.9);C.stroke()}
  C.drawImage(s,x,y,s.width*k,s.height*k);C.save();C.translate(sx+5*k,y+11.5*k);C.rotate(1.05);C.drawImage(S.g.rifle,0,0,S.g.rifle.width*k*.8,S.g.rifle.height*k*.8);C.restore();
  C.setTransform(1,0,0,1,0,0);C.imageSmoothingEnabled=true;C.drawImage(VIG,0,0,CW0.width,CW0.height);
}
let last=0;
function frame(t){
  requestAnimationFrame(frame);const dt=Math.min(.034,(t-last)/1000||.016);last=t;if(document.hidden)return;
  tick(dt);
}
function tick(dt){update(dt);UI.avisar(dt);if(G.mode==='title')drawTitle();else if(W)drawWorld();if(W||G.mode==='title')drawHUD()}
function voltar(){ // botão voltar do Android
  if(G.mode==='play'){UI.pause();return true}if(UI.acts.v&&UI.cur!==null){UI.acts.v();return true}return G.mode!=='title'}
addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='play'&&!W.hub)UI.pause();else saveGame()}});
addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&(G.mode==='dlg'||G.mode==='ending')&&UI.tap)UI.tap()});
function boot(){toque($('tela'),()=>{if(UI.tap)UI.tap()});buildArt();resize();layoutBtns();inputSetup($('painel'));UI.title();abreConta();requestAnimationFrame(frame)}
(document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('20px Titulo'),document.fonts.load('700 14px Texto')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).catch(()=>{}).then(boot);
