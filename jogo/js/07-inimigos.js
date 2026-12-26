'use strict';
// ===== comportamento dos inimigos e chefes =====
function wake(e){if(!e.sleep)return;e.sleep=0;text(e.x,e.y-e.r-8,'!','#ffe04a',1.6);for(const q of en)if(q.sleep&&hyp(q.x-e.x,q.y-e.y)<70)after(.15,()=>wake(q),q)}
function steer(e,dx,dy,s,dt){const k=Math.min(1,dt*8);e.vx=lerp(e.vx,dx*s,k);e.vy=lerp(e.vy,dy*s,k)}
function toP(e,dt,s=e.spd){
  if((e.hx||e.hy)&&e.seen){e.hx=e.hy=0;e.dv=G.t+.8} // bateu em caixa ou canto: contorna
  if(e.seen&&!(e.dv>G.t)){const d=e.pd||1;steer(e,(P.x-e.x)/d,(P.y-e.y)/d,s,dt)}
  else{const f=flowDir(e);if(f)steer(e,f[0],f[1],s,dt);else steer(e,0,0,0,dt)}
}
function strafe(e,dt,min,max,s=e.spd){const d=e.pd||1,ux=(P.x-e.x)/d,uy=(P.y-e.y)/d;if(!e.seen)return toP(e,dt,s);const k=d<min?-1:d>max?1:0;e.sd=e.sd||(Math.random()<.5?1:-1);if(Math.random()<dt*.4)e.sd*=-1;steer(e,ux*k-uy*e.sd*.7,uy*k+ux*e.sd*.7,s,dt)}
const aimP=(e,lead=0)=>Math.atan2(P.y+(P.mvy||0)*lead-e.y,P.x+(P.mvx||0)*lead-e.x);

const AI={
  chase(e,dt){e.t-=dt;if(e.st===1){if(e.t<0){e.st=0;e.t=rnd(.9,1.7)}return}
    if(e.pd<44&&e.t<0&&e.seen){e.st=1;e.t=.3;const a=aimP(e);e.vx=Math.cos(a)*175;e.vy=Math.sin(a)*175;return}toP(e,dt)},
  swarm(e,dt){e.a+=dt*7;const d=e.pd||1;if(e.seen){const w=Math.sin(e.a)*.9,ux=(P.x-e.x)/d,uy=(P.y-e.y)/d;steer(e,ux-uy*w,uy+ux*w,e.spd,dt)}else toP(e,dt)},
  spit(e,dt){strafe(e,dt,70,115);e.t-=dt;if(e.t<.3)e.chg=1;if(e.t<0&&e.seen){e.chg=0;const L=levelIdx();fan(e,aimP(e),L>7?5:L>2?3:1,.7,88,{c:1});e.t=rnd(1.7,2.6);const a=aimP(e);e.kx-=Math.cos(a)*50;e.ky-=Math.sin(a)*50}},
  bomb(e,dt){if(e.st===1){e.t-=dt;steer(e,0,0,0,dt);e.fl=(Math.floor(e.t*16)%2)?.05:0;if(e.t<0){e.det=1;hurt(e,1e6,{nocrit:1,dot:1});boom(e.x,e.y,40,e.dmg*2.1)}return}
    toP(e,dt);if(e.pd<28&&e.seen){e.st=1;e.t=.5;sfx('warn')}},
  charge(e,dt){e.t-=dt;
    if(e.st===0){toP(e,dt);if(e.t<0&&e.seen&&e.pd<150){e.st=1;e.t=.62;e.a=aimP(e);marks.push({k:'aim',e,a:e.a,len:rayTiles(e.x,e.y,e.a,230,solidT),w:e.r*2,t:0,d:.62});sfx('tele')}}
    else if(e.st===1){steer(e,-Math.cos(e.a),-Math.sin(e.a),16,dt);if(e.t<0){e.st=2;e.t=1.1;e.hx=e.hy=0;sfx('dash')}}
    else if(e.st===2){e.vx=Math.cos(e.a)*250;e.vy=Math.sin(e.a)*250;if(Math.random()<.5)part(e.x,e.y+5,0,-10,.4,3,'#8a8088');if(e.hx||e.hy||e.t<0){if(e.hx||e.hy){shake(4);sfx('slam');if(levelIdx()>5)radial(e,8,80,0,{c:0});const tx=(e.x+Math.cos(e.a)*(e.r+8))>>4,ty=(e.y+Math.sin(e.a)*(e.r+8))>>4;hitTile(tx,ty,99)}e.st=3;e.t=.95}}
    else{steer(e,0,0,0,dt);e.stun=1;if(e.t<0){e.st=0;e.stun=0;e.t=rnd(.7,1.4)}}},
  turret(e,dt){e.t-=dt;e.a+=dt*.9;if(!e.seen&&e.pd>150)return;if(e.t<0){const m=e.m=((e.m||0)+1)%3;if(m)radial(e,levelIdx()>8?8:6,62,e.a,{w:.45*(m===1?1:-1),l:4,c:2});else fan(e,aimP(e),3,.4,100,{c:2});e.t=rnd(1.1,1.5)}},
  orbit(e,dt){strafe(e,dt,58,96);e.t-=dt;if(e.t<0&&e.seen){for(let i=0;i<3;i++)after(i*.13,()=>{if(!e.dead)fan(e,aimP(e,.15),1,0,118,{c:1})},e);e.t=rnd(1.8,2.8)}},
  shield(e,dt){e.a+=clamp(angD(e.a,aimP(e)),-1.1*dt,1.1*dt);e.t-=dt;if(e.st===1){if(e.t<0){e.st=0;e.t=rnd(1.4,2.2)}return}toP(e,dt);if(e.t<0&&e.pd<62&&e.seen){e.st=1;e.t=.34;e.vx=Math.cos(e.a)*190;e.vy=Math.sin(e.a)*190;sfx('dash')}},
  mortar(e,dt){e.t-=dt;if(e.pd>150||!e.seen)toP(e,dt);else steer(e,0,0,0,dt);if(e.t<0&&e.pd<210){const n=levelIdx()>8?3:2;for(let i=0;i<n;i++)after(i*.28,()=>{if(!e.dead){circ(P.x+(P.mvx||0)*.3*i+rnd(-14,14),P.y+(P.mvy||0)*.3*i+rnd(-14,14),23,1,e.dmg);burst(e.x,e.y-8,'#ffb04a',5,60);sfx('lob')}},e);e.t=rnd(2.4,3.4)}},
  brute(e,dt){e.t-=dt;if(e.st===1){steer(e,0,0,0,dt);if(e.t<0){e.st=0;e.t=rnd(1.6,2.4);sfx('slam');shake(6);if(hyp(P.x-e.x,P.y-e.y)<46)hitP(e.dmg,e.x,e.y);wave360(e.x,e.y,150,e.dmg*.7,125);scorch(e.x,e.y,20)}return}
    toP(e,dt);if(e.t<0&&e.pd<78&&e.seen){e.st=1;e.t=.65;marks.push({k:'c',x:e.x,y:e.y,r:44,t:0,d:.65,fn(){}});sfx('warn')}},
  ghost(e,dt){e.t-=dt;e.al=lerp(e.al===undefined?1:e.al,e.st===0?.22:1,dt*6);
    if(e.st===0){strafe(e,dt,62,96);if(e.t<0&&e.seen){const a=aimP(e)+Math.PI+rnd(-.8,.8),x=P.x+Math.cos(a)*-34,y=P.y+Math.sin(a)*-34;burst(e.x,e.y,'#9fd4f0',8,50);if(boxFree(x,y,e.r)){e.x=x;e.y=y}e.st=1;e.t=.42;e.vx=e.vy=0;sfx('tele');burst(e.x,e.y,'#ffffff',8,50)}}
    else if(e.st===1){steer(e,0,0,0,dt);if(e.t<0){const a=aimP(e);e.vx=Math.cos(a)*260;e.vy=Math.sin(a)*260;e.st=2;e.t=.26;sfx('dash')}}
    else if(e.t<0){e.st=0;e.t=rnd(1.8,3)}},
  sniper(e,dt){e.t-=dt;if(e.st===1){steer(e,0,0,0,dt);if(e.t>.28)e.a=aimP(e,.1);if(e.t<0){e.st=0;e.t=rnd(1.8,2.6);sfx('rail');shoot(e.x,e.y-3,e.a,430,e.dmg,{c:3,r:3.6});e.kx-=Math.cos(e.a)*90;e.ky-=Math.sin(e.a)*90}return}
    strafe(e,dt,110,170);if(e.t<0&&e.seen){e.st=1;e.t=1.05;marks.push({k:'snipe',e,t:0,d:1.05});sfx('tele')}},
  soldier(e,dt){strafe(e,dt,60,110);e.a=aimP(e);e.t-=dt;e.t2-=dt;
    if(e.t2<0&&e.seen){for(const b of pb)if(hyp(b.x-e.x,b.y-e.y)<34){const a=Math.atan2(b.vy,b.vx)+Math.PI/2*(Math.random()<.5?1:-1);e.kx+=Math.cos(a)*230;e.ky+=Math.sin(a)*230;e.t2=1.9;sfx('dash');burst(e.x,e.y,'#ff4a4a',5,40);break}}
    if(e.t<0&&e.seen){const m=ri(0,2);if(m===0)fan(e,e.a,5,.7,115,{c:1});else for(let i=0;i<5;i++)after(i*.1,()=>{if(!e.dead)fan(e,aimP(e)+rnd(-.1,.1),1,0,140,{c:1})},e);e.t=rnd(1.5,2.3)}},
  healer(e,dt){e.t-=dt;let b=null,bd=170;for(const q of en)if(q!==e&&!q.dead&&q.hp<q.max&&q.id!=='curandeiro'){const d=hyp(q.x-e.x,q.y-e.y);if(d<bd){bd=d;b=q}}e.tg=b;
    if(b){if(bd>50)steer(e,(b.x-e.x)/bd,(b.y-e.y)/bd,e.spd,dt);else strafe(e,dt,90,140);if(bd<95)b.hp=Math.min(b.max,b.hp+b.max*.09*dt)}else strafe(e,dt,90,140);
    if(e.t<0&&e.seen){radial(e,6,58,rnd(TAU),{c:1});e.t=rnd(2.6,3.6)}},
  mother(e,dt){e.t-=dt;if(e.pd>80)toP(e,dt);else steer(e,0,0,0,dt);if(e.t<0&&en.length<34){e.t=rnd(3,4.2);sfx('die');for(let i=0;i<2;i++){const k=addEn(Math.random()<.5?'larva':'enxame',e.x+rnd(-6,6),e.y+rnd(-6,6),{room:e.room});k.kx=rnd(-140,140);k.ky=rnd(-140,140)}}},
  nest(e,dt){e.t-=dt;if(e.t<0){let n=0;for(const q of en)if(q.room===e.room&&!q.dead)n++;if(n<9){const s=freeSpot(e.room,20,1);spawnTele(spawnPool()[ri(0,2)],s.x,s.y,{room:e.room})}radial(e,8,58,rnd(TAU),{c:0});e.t=rnd(2.6,3.4)}},

  // ---- chefes ----
  b_mat(e,dt){const ph=e.hp<e.max*.5?2:1;e.t-=dt;
    if(e.st===2){e.vx=Math.cos(e.a)*(ph>1?290:240);e.vy=Math.sin(e.a)*(ph>1?290:240);if(e.hx||e.hy||e.t<0){e.st=0;e.t=1.1;shake(8);sfx('slam');wave360(e.x,e.y,190,e.dmg*.7);radial(e,ph>1?18:12,85,rnd(TAU))}return}
    if(e.st===1){steer(e,0,0,0,dt);if(e.t<0){e.st=2;e.t=1.3;e.hx=e.hy=0;sfx('roar')}return}
    toP(e,dt,e.pd>50?e.spd*(ph>1?1.4:1):0);
    if(e.t<0){const m=nextAtk(e,4);
      if(m===0){for(let k=0;k<(ph>1?4:3);k++)after(k*.36,()=>!e.dead&&radial(e,16+k*2,74,k*.2),e);e.t=2}
      if(m===1){e.st=1;e.t=.75;e.a=aimP(e);marks.push({k:'aim',e,a:e.a,len:rayTiles(e.x,e.y,e.a,480,solidT),w:38,t:0,d:.75});sfx('warn')}
      if(m===2){sfx('die');const n=en.length<14?(ph>1?6:4):0;for(let i=0;i<n;i++){const k=addEn(ph>1&&i%3===0?'bomba':'larva',e.x,e.y,{room:e.room});k.kx=rnd(-190,190);k.ky=rnd(-190,190)}e.t=1.9}
      if(m===3){for(let i=0;i<(ph>1?9:6);i++)after(i*.13,()=>circ(P.x+rnd(-52,52),P.y+rnd(-52,52),21,.85,e.dmg*.8),e);e.t=2}}},
  b_flo(e,dt){const ph=e.hp<e.max*.5?2:1;e.t-=dt;e.a+=dt*(ph>1?1.7:1.15);e.vx=e.vy=0;
    if(e.st===1){e.sc=Math.max(.05,(e.sc||1)-dt*2.4);e.immune=1;if(e.t<0){const s=freeSpot(e.room,40,4);e.x=s.x;e.y=s.y;e.st=2;e.t=.7;circ(e.x,e.y,36,.7,e.dmg)}return}
    if(e.st===2){if(e.t<0){e.sc=Math.min(1,e.sc+dt*4);if(e.sc>=1){e.st=0;e.immune=0;e.t=.6;radial(e,22,78,0,{c:2})}}return}
    if(e.spin>0){e.spin-=dt;e.sp=(e.sp||0)-dt;if(e.sp<0){e.sp=ph>1?.1:.13;const n=ph>1?4:3;for(let i=0;i<n;i++)shoot(e.x,e.y,e.a*e.dir+i/n*TAU,78,e.dmg,{c:2,l:4.5});sfx('eshot')}return}
    if(e.t<0){const m=nextAtk(e,5);
      if(m===0){e.spin=3.2;e.dir=Math.random()<.5?1:-1;e.t=1}
      if(m===1){for(let k=0;k<4;k++)after(k*.4,()=>!e.dead&&fan(e,aimP(e),ph>1?9:7,1.3,104,{c:2}),e);e.t=2.3}
      if(m===2){for(let k=0;k<(ph>1?7:5);k++)after(k*.24,()=>{const a=rnd(TAU);lineAt(P.x-Math.cos(a)*170,P.y-Math.sin(a)*170,a,340,15,.8,e.dmg)},e);e.t=2.6}
      if(m===3){e.st=1;e.t=.5;sfx('open')}
      if(m===4){for(let k=0;k<3;k++)after(k*.5,()=>!e.dead&&radial(e,20,56,k*.15,{c:2,w:k%2?.35:-.35,l:5.5}),e);if(ph>1&&en.length<5)for(let i=0;i<2;i++){const s=freeSpot(e.room,40,3);spawnTele('flor',s.x,s.y,{room:e.room})}e.t=2.4}}},
  b_big(e,dt){const ph=e.hp<e.max*.5?2:1;e.t-=dt;
    if(e.st===2){e.vx=Math.cos(e.a)*270;e.vy=Math.sin(e.a)*270;if(e.hx||e.hy||e.t<0){e.st=0;e.t=.9;shake(9);sfx('slam');radial(e,20,95);wave360(e.x,e.y,210,e.dmg*.7,150)}return}
    if(e.st===1){steer(e,0,0,0,dt);if(e.t<0){e.st=2;e.t=1.5;e.hx=e.hy=0;sfx('roar')}return}
    if(e.las>0){e.las-=dt;steer(e,0,0,0,dt);if(e.las<=0){lasers=lasers.filter(l=>l.e!==e);e.t=.8}return}
    strafe(e,dt,70,130);
    if(e.t<0){const m=nextAtk(e,4);
      if(m===0){e.las=4.4;const n=ph>1?4:2,a0=aimP(e)+Math.PI/n*.9,dr=Math.random()<.5?1:-1;for(let i=0;i<n;i++)lasers.push({e,a:a0+i/n*TAU,va:dr*(ph>1?.5:.62),l:4.4,warm:.85,dmg:e.dmg*.8});sfx('warn')}
      if(m===1){for(let i=0;i<(ph>1?14:9);i++)after(i*.16,()=>{sfx('lob');circ(P.x+(P.mvx||0)*.45+rnd(-26,26),P.y+(P.mvy||0)*.45+rnd(-26,26),24,.95,e.dmg*.8)},e);e.t=2.9}
      if(m===2){e.st=1;e.t=.7;e.a=aimP(e);marks.push({k:'aim',e,a:e.a,len:rayTiles(e.x,e.y,e.a,480,solidT),w:44,t:0,d:.7});sfx('warn')}
      if(m===3){for(let i=0;i<(ph>1?26:18);i++)after(i*.085,()=>!e.dead&&fan(e,aimP(e)+Math.sin(i*.55)*.42,1,0,150,{c:3}),e);e.t=2.7;if(ph>1&&en.length<4)for(let i=0;i<2;i++){const s=freeSpot(e.room,40,3);spawnTele('drone',s.x,s.y,{room:e.room})}}}},
  b_cor(e,dt){const g=e.grp,al=g.filter(q=>!q.dead),n=al.length,i=al.indexOf(e),rage=4-n;e.t-=dt;
    if(e.st===2){if(e.hx||e.hy||e.t<0){e.st=0;e.t=1.6/rage;radial(e,10,86)}return}
    if(e.st===1){steer(e,0,0,0,dt);if(e.t<0){e.st=2;e.t=.7;e.hx=e.hy=0;e.vx=Math.cos(e.a)*320;e.vy=Math.sin(e.a)*320;sfx('dash')}return}
    const a=G.t*(.45+.18*rage)+i/n*TAU,R0=n>1?92:70,tx=clamp(e.room.cx+(P.x-e.room.cx)*.35+Math.cos(a)*R0*1.3,e.room.x*T+30,(e.room.x+e.room.w)*T-30),ty=clamp(e.room.cy+(P.y-e.room.cy)*.35+Math.sin(a)*R0,e.room.y*T+30,(e.room.y+e.room.h)*T-30),d=hyp(tx-e.x,ty-e.y)||1;
    steer(e,(tx-e.x)/d,(ty-e.y)/d,Math.min(120,d*3),dt);
    if(e.t<0){e.t=rnd(1.5,2.3)*(1-.17*(rage-1));const m=Math.random();
      if(e.mi===0){if(m<.6)for(let k=0;k<3;k++)after(k*.2,()=>!e.dead&&fan(e,aimP(e,.2),3,.36,122,{c:3}),e);else for(let k=0;k<4;k++)after(k*.2,()=>circ(P.x+rnd(-34,34),P.y+rnd(-34,34),22,.9,e.dmg),e)}
      if(e.mi===1){if(m<.6)radial(e,rage>1?20:14,62,rnd(TAU),{c:3,w:Math.random()<.5?.25:-.25});else for(let k=0;k<3;k++){const b=rnd(TAU);lineAt(P.x-Math.cos(b)*180,P.y-Math.sin(b)*180,b,360,14,.9,e.dmg)}}
      if(e.mi===2){if(m<.65){e.st=1;e.t=.55;e.a=aimP(e,.15);marks.push({k:'aim',e,a:e.a,len:rayTiles(e.x,e.y,e.a,240,solidT),w:26,t:0,d:.55})}else fan(e,aimP(e),7+rage*2,1.5,92,{c:0})}}},
  b_pri(e,dt){const ph=e.hp<e.max*.45?2:1;e.t-=dt;e.t2-=dt;
    if(e.st===2){if(Math.random()<.7)part(e.x,e.y,0,0,.3,5,'#ff2e48');if(e.t<0||e.hx||e.hy){e.st=0;e.t=.35;radial(e,ph>1?14:8,105,rnd(TAU))}return}
    if(e.st===1){steer(e,0,0,0,dt);if(e.t<0){e.st=2;e.t=.36;e.hx=e.hy=0;e.vx=Math.cos(e.a)*400;e.vy=Math.sin(e.a)*400;sfx('dash')}return}
    strafe(e,dt,62,120);
    if(e.t2<0)for(const b of pb)if(hyp(b.x-e.x,b.y-e.y)<30){const a=Math.atan2(b.vy,b.vx)+Math.PI/2*(Math.random()<.5?1:-1);e.vx+=Math.cos(a)*300;e.vy+=Math.sin(a)*300;e.t2=ph>1?2.4:3.4;sfx('dash');burst(e.x,e.y,'#ff2e48',8,60);break}
    if(e.t<0){const m=nextAtk(e,ph>1?6:4);
      if(m===0){for(let k=0;k<3;k++)after(k*.42,()=>{if(!e.dead){fan(e,aimP(e),8,.85,132,{c:0});sfx('escopeta')}},e);e.t=1.9}
      if(m===1){for(let i=0;i<20;i++)after(i*.07,()=>!e.dead&&fan(e,aimP(e,.12)+rnd(-.16,.16),1,0,172,{c:3}),e);e.t=2}
      if(m===2){const n=ph>1?4:3;for(let k=0;k<n;k++)after(k*.72,()=>{if(e.dead)return;e.st=1;e.t=.36;e.a=aimP(e,.1);marks.push({k:'aim',e,a:e.a,len:150,w:20,t:0,d:.36})},e);e.t=.9*n}
      if(m===3){for(let i=0;i<6;i++)after(i*.2,()=>{sfx('lob');circ(P.x+(P.mvx||0)*.4+rnd(-20,20),P.y+(P.mvy||0)*.4+rnd(-20,20),26,.9,e.dmg)},e);e.t=2}
      if(m===4){for(let k=0;k<6;k++)after(k*.2,()=>{const a=rnd(TAU);lineAt(P.x-Math.cos(a)*180,P.y-Math.sin(a)*180,a,360,15,.8,e.dmg)},e);e.t=2.1}
      if(m===5){if(en.length<4){for(let i=0;i<2;i++){const s=freeSpot(e.room,40,3);spawnTele('clone',s.x,s.y,{room:e.room})}}for(let k=0;k<3;k++)after(k*.45,()=>!e.dead&&radial(e,18,82,k*.17),e);e.t=2}}},
  b_cora(e,dt){const ph=e.hp<e.max*.33?3:e.hp<e.max*.66?2:1;e.t-=dt;e.a+=dt*1.3;e.vx=e.vy=0;
    if(e.ph!==ph){e.ph=ph;if(ph>1){eb=[];sfx('roar');shake(10);ring(e.x,e.y,240,'#ff3a5e',.8,9);for(let i=0;i<ph;i++){const s=freeSpot(e.room,40,3);spawnTele(pick(['clone','mae','fantasma']),s.x,s.y,{room:e.room})}items.push({k:'hp',x:e.x+rnd(-90,90),y:e.y+75,v:25})}}
    if(e.spin>0){e.spin-=dt;e.sp=(e.sp||0)-dt;if(e.sp<0){e.sp=.12;const n=2+ph;for(let i=0;i<n;i++){shoot(e.x,e.y,e.a+i/n*TAU,74,e.dmg,{c:0,l:5});if(ph===3)shoot(e.x,e.y,-e.a*.8+i/n*TAU,58,e.dmg,{c:3,l:5})}sfx('eshot')}return}
    if(e.las>0){e.las-=dt;if(e.las<=0)lasers=lasers.filter(l=>l.e!==e);e.sp=(e.sp||0)-dt;if(e.sp<0){e.sp=.8;fan(e,aimP(e),5,.7,95)}return}
    if(e.t<0){const m=nextAtk(e,5);
      if(m===0){e.spin=3.4;e.t=1}
      if(m===1){for(let k=0;k<6+ph*2;k++)after(k*.2,()=>{const a=rnd(TAU);lineAt(P.x-Math.cos(a)*200,P.y-Math.sin(a)*200,a,400,16,.85,e.dmg)},e);e.t=3}
      if(m===2){e.las=5;const n=2+ph,dr=Math.random()<.5?1:-1,a0=aimP(e)+Math.PI/n;for(let i=0;i<n;i++)lasers.push({e,a:a0+i/n*TAU,va:dr*.42,l:5,warm:.95,dmg:e.dmg*.8});e.t=1.2;sfx('warn')}
      if(m===3){for(let k=0;k<3;k++)after(k*.6,()=>{if(!e.dead){wave360(e.x,e.y,280,e.dmg*.8,115);sfx('slam');radial(e,12+ph*2,88,k*.2)}},e);e.t=2.8}
      if(m===4){for(let i=0;i<8+ph*3;i++)after(i*.14,()=>circ(P.x+rnd(-70,70),P.y+rnd(-70,70),24,.9,e.dmg),e);e.t=2.8}}}
};
function nextAtk(e,n){let m;do m=ri(0,n-1);while(m===e.lastA);e.lastA=m;e.hx=e.hy=0;return m}

function updEn(dt){
  const N=en.length;
  for(let i=0;i<N;i++){const e=en[i];if(e.dead)continue;
    e.pd=hyp(P.x-e.x,P.y-e.y);e.fl-=dt;
    if(e.sleep){if(e.pd<140&&(e.lt-=dt)<0){e.lt=.25;if(los(e.x,e.y,P.x,P.y))wake(e)}continue}
    if(e.pd>420&&!e.d.boss)continue;
    if((e.lt-=dt)<0){e.lt=.16+rnd(.06);e.seen=los(e.x,e.y,P.x,P.y);
      // preso atrás de um obstáculo: reaparece perto
      if(e.room&&!e.d.stat&&!e.d.boss){if(e.seen||hyp(e.x-(e.ox||0),e.y-(e.oy||0))>20){e.us=0;e.ox=e.x;e.oy=e.y}else if((e.us=(e.us||0)+.19)>4.5){const s=freeSpot(e.room,20,1);burst(e.x,e.y,'#ff5a7a',6,50);e.x=s.x;e.y=s.y;e.us=0;burst(e.x,e.y,'#ff5a7a',8,60)}}}
    if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)-dt;if(Math.random()<dt*14)part(e.x+rnd(-e.r,e.r),e.y,0,-30,.4,rnd(1,3),pick(['#ff8a2e','#ffe27a']));if(e.bt<0){e.bt=.4;hurt(e,5+levelIdx()*1.1,{dot:1,nocrit:1,noproc:1,pass:1});if(e.dead)continue}}
    if(e.regen&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.025*dt);
    let d2=dt*(e.haste||1);
    if(e.frz>0){e.frz-=dt;if(!e.d.boss){e.vx=e.vy=0;d2=0}else d2*=.4}
    if(d2>0&&!(P.dead)){AI[e.d.ai](e,d2)}else if(P.dead){e.vx*=.9;e.vy*=.9}
    if(e.dead)continue;
    // separação
    if(!e.d.stat)for(let j=i+1;j<N;j++){const q=en[j];if(q.dead||q.sleep)continue;const dx=q.x-e.x,dy=q.y-e.y,r=(e.r+q.r)*.9;if(dx<r&&dx>-r&&dy<r&&dy>-r){const d=hyp(dx,dy)||.1;if(d<r){const k=(r-d)*4;if(!q.d.stat){q.kx+=dx/d*k*2;q.ky+=dy/d*k*2}e.kx-=dx/d*k*2;e.ky-=dy/d*k*2}}}
    if(!e.d.stat){const mx=(e.vx+e.kx)*dt,my=(e.vy+e.ky)*dt;moveBox(e,mx,my,Math.min(e.r,e.d.boss?14:10));const f=Math.exp(-dt*7);e.kx*=f;e.ky*=f;
      if(tileAt(e.x>>4,e.y>>4)===4&&!e.d.fly&&!e.d.boss&&(e.hz=(e.hz||0)-dt)<0){e.hz=.5;hurt(e,8,{dot:1,nocrit:1,noproc:1,pass:1});if(e.dead)continue}}
    e.an+=dt*(e.frz>0?0:4+hyp(e.vx,e.vy)*.07);if(Math.abs(P.x-e.x)>3)e.face=P.x>e.x?1:-1;
    // contato
    if(e.dmg&&e.pd<e.r+P.r-1&&P.dash<=0&&!e.immune&&!(e.st===1&&e.id==='bomba')){if(P.inv<=0&&hitP(e.dmg*.8,e.x,e.y)){const a=Math.atan2(e.y-P.y,e.x-P.x);e.kx+=Math.cos(a)*120;e.ky+=Math.sin(a)*120}}
    if(P.dash>0&&ST.dashDmg&&e.pd<e.r+P.r+5&&e.dh!==P.dashId){e.dh=P.dashId;hurt(e,ST.dashDmg,{ang:Math.atan2(P.dvy,P.dvx),kb:200,pass:1})}
  }
  if(en.some(e=>e.dead))en=en.filter(e=>!e.dead);
}
// ---------- chefes: entrada e queda ----------
const BOSSES=['matriarca','florada','bigorna','coro','primeiro'];
function bossIntro(r){
  r.active=true;r.seen=true;W.mmDirty=true;const id=RUN.depth?pick(BOSSES):BOSSES[RUN.zone];
  const go=()=>{for(const d of r.doors)for(const[x,y]of d)if(tileAt(x,y)===1)setT(x,y,8);sfx('door');
    if(id==='coro'){const g=[];for(let i=0;i<3;i++){const e=addEn('coro',r.cx+(i-1)*60,r.cy-30,{room:r});e.mi=i;e.grp=g;g.push(e)}G.boss={id,g,max:g.reduce((s,e)=>s+e.max,0),n:EN.coro.n,hit:0,room:r}}
    else{const e=addEn(id,r.cx+60,r.cy,{room:r});G.boss={id,g:[e],max:e.max,n:EN[id].n,hit:0,room:r}}
    for(const e of G.boss.g){e.t=2.1;e.lt=0}
    G.intro={n:EN[id].n,t:EN[id].t,l:2.3};sfx('roar');shake(9);vib([60,40,120]);AU.heat=1;music(RUN.zone)};
  if(!RUN.depth&&!SV.seen['b'+RUN.zone]){SV.seen['b'+RUN.zone]=1;UI.dialog(DLG['b'+RUN.zone],go)}else go();
}
function placeExit(r,s){
  if(RUN.zone===4&&!RUN.depth)things.push({k:'porta7',x:r.cx,y:r.y*T+18,solid:0,label:()=>'Porta sete',use:()=>UI.ending()});
  else things.push({k:'lift',x:r.cx,y:r.cy+(s&&Math.abs(s.y-r.cy)<30?60:0),exit:1,label:()=>'Entrar no elevador',use:finishFloor});
}
function bossDown(e){
  const B=G.boss;if(!B)return;if(B.g.some(q=>!q.dead)){slowmo(.3,.5);return}
  lasers=[];eb=[];marks=[];tasks=[];
  slowmo(.15,1.5);shake(12);sfx('boom');vib([80,50,80,50,200]);G.flash=.9;G.flashC='#ffffff';
  for(let i=0;i<9;i++)after(i*.12,()=>{const x=e.x+rnd(-30,30),y=e.y+rnd(-26,26);ring(x,y,34,'#ffd08a',.3,5);burst(x,y,pick(['#ffe27a','#ff8a2e','#ffffff']),10,140);sfx('boom');shake(6)});
  if(e.id==='primeiro'&&!RUN.depth){ // segunda forma
    after(1.5,()=>{for(const q of en)if(!q.dead){q.dead=true;burst(q.x,q.y,'#ff3a5e',10,80)}const r=B.room,h=addEn('coracao',r.cx,r.cy,{room:r});clearAround(r.cx,r.cy,2);h.t=2.6;h.lt=0;G.boss={id:'coracao',g:[h],max:h.max,n:EN.coracao.n,hit:B.hit,room:r};G.intro={n:EN.coracao.n,t:EN.coracao.t,l:2.4};sfx('roar');shake(12);ring(r.cx,r.cy,260,'#ff3a5e',1,10);if(hyp(P.x-r.cx,P.y-r.cy)<50){P.kx=-300}heal(40);refill(.6)});G.boss=null;return}
  G.boss=null;AU.heat=.05;stat('bosses');if(SV.hard)SV.stats.hardBoss=(SV.stats.hardBoss||0)+1;if(!B.hit)SV.stats.flawless=(SV.stats.flawless||0)+1;
  if(!B.hit)after(1.4,()=>text(P.x,P.y-30,'INTOCADO!','#ffe27a',2));
  for(const q of en)if(!q.dead&&q!==e){after(rnd(.1,.8),()=>{if(!q.dead)hurt(q,1e6,{nocrit:1,dot:1})})}
  const r=B.room;r.clear=true;r.active=false;W.got=1;W.noSave=true;
  after(1.7,()=>{openDoors(r);sfx('clear');W.mmDirty=true;const nc=8+RUN.zone*3+(SV.hard?6:0);for(let i=0;i<nc;i++)drop('core',e.x,e.y,1);
    const s=boxFree(e.x,e.y,8)?e:{x:r.cx,y:r.cy};items.push({k:'chest',x:s.x,y:s.y,tier:Math.random()<.35*ST.luck?3:2});heal(30);
    placeExit(r,s);if(RUN.zone===4&&!RUN.depth)banner('Silêncio','Alguém ainda segura a porta');W.noSave=false;W.salva=1;
    checkAch();save();if(!RUN.depth)after(1.6,()=>story('a'+RUN.zone))});
}
function updLasers(dt){
  for(const l of lasers){if(l.e.dead){l.l=0;continue}l.l-=dt;if(l.warm>0){l.warm-=dt;continue}l.a+=l.va*dt;l.d=rayTiles(l.e.x,l.e.y,l.a,420,t=>t===0||t===2);sfx('beam');const x=l.e.x+Math.cos(l.a)*l.d,y=l.e.y+Math.sin(l.a)*l.d;part(x,y,rnd(-60,60),rnd(-60,60),.25,3,'#ffb04a');
    const dx=P.x-l.e.x,dy=P.y-l.e.y,u=dx*Math.cos(l.a)+dy*Math.sin(l.a),v=Math.abs(-dx*Math.sin(l.a)+dy*Math.cos(l.a));if(u>8&&u<l.d&&v<6)hitP(l.dmg,P.x-Math.cos(l.a+Math.PI/2)*4,P.y-Math.sin(l.a+Math.PI/2)*4)}
  lasers=lasers.filter(l=>l.l>0);
}
