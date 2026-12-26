'use strict';
// ===== desenho do mundo, luz e painel =====
let CW0,C,Lc,Lx,HC,H,VW=400,VH=224,Q=2,SX=1,DPR=1,VIG;
function resize(){
  ROT=innerHeight>innerWidth;const w=SW=ROT?innerHeight:innerWidth,h=SH=ROT?innerWidth:innerHeight,ar=w/h,sh=ar<1.45?270:216;
  const pc=$('palco');pc.className=(ROT?'gira ':'')+(h<480?'baixo':'');pc.style.width=w+'px';pc.style.height=h+'px';pc.style.transform=ROT?`translateX(${h}px) rotate(90deg)`:'';pc.style.setProperty('--sh',h+'px');pc.style.setProperty('--sw',w+'px');
  const k=Math.min(w,h)/sh;VW=Math.ceil(w/k);VH=Math.ceil(h/k);SX=k;
  CW0=$('mundo');CW0.width=VW*Q;CW0.height=VH*Q;C=CW0.getContext('2d',{alpha:false});
  Lc=cv(Math.ceil(VW/2),Math.ceil(VH/2));Lx=Lc.getContext('2d');
  DPR=Math.min(devicePixelRatio||1,2.5);HC=$('painel');HC.width=w*DPR;HC.height=h*DPR;H=HC.getContext('2d');
  VIG=cv(64,64);const g=VIG.getContext('2d'),r=g.createRadialGradient(32,32,18,32,32,46);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.62)');g.fillStyle=r;g.fillRect(0,0,64,64);
  const m=getComputedStyle($('margens'));const t=parseFloat(m.paddingTop)||0,r2=parseFloat(m.paddingRight)||0,b=parseFloat(m.paddingBottom)||0,l=parseFloat(m.paddingLeft)||0;INSET=ROT?{l:t,r:b,t:r2,b:l}:{t,r:r2,b,l};pc.style.setProperty('--m',`${Math.max(10,INSET.t)}px ${Math.max(14,INSET.r)}px ${Math.max(10,INSET.b)}px ${Math.max(14,INSET.l)}px`);
}
addEventListener('resize',()=>{resize();layoutBtns()});
function sprite(s,x,y,o={}){ // x,y = pés/centro
  const w=s.width,h=s.height,sx=(o.fx||1)*(o.sx||1),sy=o.sy||1;
  C.save();C.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(o.rot)C.rotate(o.rot);C.scale(sx,sy);if(o.al!==undefined)C.globalAlpha=o.al;
  const img=o.w?s.white:o.ice?s.ice:s;C.drawImage(s,-w/2,o.c?-h/2:-h);if(img!==s){if(o.ice)C.globalAlpha=.6;else if(o.wa)C.globalAlpha=o.wa;C.drawImage(img,-w/2,o.c?-h/2:-h)}C.restore();
}
const shadow=(x,y,r)=>{C.fillStyle='rgba(0,0,0,.36)';C.beginPath();C.ellipse(x,y,r,r*.42,0,0,TAU);C.fill()};
const EB=[['#ff4a7a','#ffd0e0'],['#ff7a3a','#ffe9c0'],['#e85aff','#ffe0ff'],['#ff3a3a','#ffffff']];
function drawWorld(){
  const cam=G.cam,sx=G.shake>0?rnd(-G.shake,G.shake)*.55:0,sy=G.shake>0?rnd(-G.shake,G.shake)*.55:0;
  const vx=Math.round((cam.x-VW/2+sx)*2)/2,vy=Math.round((cam.y-VH/2+sy)*2)/2;G.vx=vx;G.vy=vy;
  C.setTransform(Q,0,0,Q,0,0);C.imageSmoothingEnabled=false;C.globalCompositeOperation='source-over';C.globalAlpha=1;
  C.fillStyle='#05040a';C.fillRect(0,0,VW,VH);
  C.translate(-vx,-vy);
  const x0=Math.max(0,Math.floor(vx)),y0=Math.max(0,Math.floor(vy)),x1=Math.min(W.bg.width,Math.ceil(vx+VW)+1),y1=Math.min(W.bg.height,Math.ceil(vy+VH)+1);
  if(x1>x0&&y1>y0)C.drawImage(W.bg,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);
  const vis=(x,y,m=40)=>x>vx-m&&x<vx+VW+m&&y>vy-m&&y<vy+VH+m;
  const tx0=Math.max(0,vx>>4),tx1=Math.min(W.w-1,(vx+VW>>4)+1),ty0=Math.max(0,vy>>4),ty1=Math.min(W.h-1,(vy+VH>>4)+2);
  // perigos borbulhando, portas
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const t=W.g[y*W.w+x];
    if(t===4){const v=W.va[y*W.w+x],p=(G.t*.8+v/40)%1;C.fillStyle=mix(ZONES[W.zone].haz,'#ffffff',.45);C.globalAlpha=.75*(1-p);const r=1+p*3;C.fillRect(x*T+3+v%9-r/2,y*T+6+(v>>4)%6-r/2,r,r);C.globalAlpha=1}
    if(t===8){const z=ZONES[W.zone],p=.6+.4*Math.sin(G.t*6);C.fillStyle='#14121c';C.fillRect(x*T,y*T-4,T,T+4);C.fillStyle=mix(z.ac,'#000000',.45);C.fillRect(x*T+1,y*T-3,14,4);C.fillStyle=z.ac;for(let k=0;k<3;k++)C.fillRect(x*T+2+k*5,y*T+2,2,13);C.fillStyle=`rgba(255,70,70,${p})`;C.fillRect(x*T+6,y*T-2,4,2)}}
  // marcas no chão
  for(const m of marks){const p=clamp(m.t/m.d,0,1);
    if(m.k==='c'||m.k==='spawn'){C.fillStyle=m.k==='spawn'?rgba(m.c,.16+.2*p):`rgba(255,50,80,${.13+.2*p})`;C.beginPath();C.arc(m.x,m.y,m.r,0,TAU);C.fill();C.fillStyle=m.k==='spawn'?rgba(m.c,.5):'rgba(255,80,90,.38)';C.beginPath();C.arc(m.x,m.y,m.r*p,0,TAU);C.fill();C.strokeStyle=m.c||'#ff6a7a';C.lineWidth=1.5;C.beginPath();C.arc(m.x,m.y,m.r,0,TAU);C.stroke()}
    if(m.k==='aim'||m.k==='l'){const x=m.e?m.e.x:m.x,y=m.e?m.e.y:m.y;C.save();C.translate(x,y);C.rotate(m.a);C.fillStyle=`rgba(255,50,80,${.14+.18*p})`;C.fillRect(0,-m.w/2,m.len,m.w);C.fillStyle='rgba(255,90,100,.38)';C.fillRect(0,-m.w/2*p,m.len,m.w*p);C.restore()}
    if(m.k==='snipe'&&!m.e.dead){const a=m.e.a,d=rayTiles(m.e.x,m.e.y,a,420,isWall),lk=m.t>m.d-.28;C.strokeStyle=lk?'#ffffff':'rgba(255,60,90,.75)';C.lineWidth=lk?2.5:1;C.beginPath();C.moveTo(m.e.x,m.e.y-3);C.lineTo(m.e.x+Math.cos(a)*d,m.e.y-3+Math.sin(a)*d);C.stroke()}}
  // lista ordenada por y
  const L=[];
  for(const t of things)if(vis(t.x,t.y,60))L.push([t.k==='lift'||t.k==='spawn'?-1e6:t.y,()=>drawThing(t)]);
  for(const i of items)if(vis(i.x,i.y))L.push([i.y,()=>drawItem(i)]);
  for(const e of en)if(vis(e.x,e.y,60))L.push([e.y+(e.d.boss?6:0),()=>drawEn(e)]);
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const t=W.g[y*W.w+x];if(t===5||t===6){const p=W.props[y*W.w+x];L.push([y*T+14,()=>{const j=p&&p.sh>0?rnd(-1,1):0;if(p&&p.sh>0)p.sh-=.016;shadow(x*T+8,y*T+15,8);C.drawImage(t===5?S.crate:S.barrel,x*T+(t===5?0:0)+j,y*T+(t===5?-3:-4))}])}}
  if(!P.dead)L.push([P.y,drawP]);
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  // tiros do jogador
  for(const b of pb){if(!vis(b.x,b.y))continue;
    if(b.w.flame){const p=clamp(b.l/.46,0,1);C.globalAlpha=.25+p*.6;C.fillStyle=p>.7?'#fff3b0':p>.4?'#ffb03a':p>.2?'#ff6a2a':'#6a4048';const r=b.r*.8;C.fillRect(b.x-r,b.y-r,r*2,r*2);C.globalAlpha=1;continue}
    if(b.w.hole){const r=14+Math.sin(G.t*20)*1.6;C.fillStyle='#b48cff';C.beginPath();C.arc(b.x,b.y,r,0,TAU);C.fill();C.fillStyle='#08020f';C.beginPath();C.arc(b.x,b.y,r-3,0,TAU);C.fill();C.strokeStyle='rgba(210,180,255,.6)';C.lineWidth=1.5;for(let k=0;k<3;k++){C.beginPath();C.ellipse(b.x,b.y,r+7+k*7,(r+7+k*7)*.5,G.t*5+k,0,4);C.stroke()}continue}
    const a=Math.atan2(b.vy,b.vx);C.save();C.translate(b.x,b.y);
    if(b.w.disc){C.rotate(G.t*30);C.fillStyle='#8fa4b8';C.fillRect(-5,-5,10,10);C.rotate(.78);C.fillStyle='#f4faff';C.fillRect(-4.5,-4.5,9,9);C.fillStyle='#3a4a5a';C.fillRect(-1.5,-1.5,3,3)}
    else{C.rotate(a);if(b.w.grenade){C.fillStyle='#22301a';C.fillRect(-4,-4,8,8);C.fillStyle=b.col;C.fillRect(-3,-3,6,6);C.fillStyle='#fff';C.fillRect(0,-2,2,2)}
      else if(b.w.missile){C.fillStyle='#e8e0d8';C.fillRect(-4,-2,8,4);C.fillStyle='#ff4a3a';C.fillRect(3,-2,2,4)}
      else{const n=b.r>3?13:10;C.fillStyle=b.col;C.fillRect(-n,-b.r*.55,n+3,b.r*1.1);C.fillStyle='#fff';C.fillRect(-3,-b.r*.4,6,b.r*.8)}}C.restore()}
  for(const p of parts){if(!vis(p.x,p.y,8))continue;const k=p.l/p.m;C.globalAlpha=Math.min(1,k*1.6);C.fillStyle=p.c;const s=p.s*(.45+k*.55);C.fillRect(p.x-s/2,p.y-s/2,s,s)}C.globalAlpha=1;
  drawLight(vx,vy);
  // brilho por cima da escuridão
  C.setTransform(Q,0,0,Q,-vx*Q,-vy*Q);C.globalCompositeOperation='lighter';
  const gl=(c,x,y,r,a)=>{C.globalAlpha=a;C.drawImage(GLOW[c]||glow(c),x-r,y-r,r*2,r*2)};
  for(const b of pb)if(vis(b.x,b.y))gl(b.col,b.x,b.y,b.w.flame?b.r*2.2:b.w.hole?48:13,b.w.flame?.28:.5);
  for(const i of items)if(vis(i.x,i.y)){if(i.k==='coin')gl('#ffd44a',i.x,i.y-2,9,.32);else if(i.k==='xp')gl('#7dffb0',i.x,i.y-2,i.v>1?14:9,.38);else if(i.k==='chest')gl(RAR[i.tier].c,i.x,i.y-6,26+Math.sin(G.t*3)*3,.42);else if(i.k==='key'||i.k==='core')gl('#ffb52e',i.x,i.y-4,20,.5);else if(i.k==='frag')gl('#d36bff',i.x,i.y-6,24,.55)}
  for(const t of things)if(t.k==='gun'&&!t.gone&&vis(t.x,t.y)){gl(RAR[t.w.rar].c,t.x,t.y-4,22,.42);if(t.w.rar>1){C.globalAlpha=.3;C.fillStyle=RAR[t.w.rar].c;C.fillRect(t.x-3,t.y-70,6,68);C.globalAlpha=.4;C.fillRect(t.x-1,t.y-90,2,88)}}
  for(const e of en)if(e.elite&&vis(e.x,e.y))gl(e.elite.c,e.x,e.y-4,e.r*3.4,.32+.1*Math.sin(G.t*6));
  if(P.furyT>0)gl('#ff3a5e',P.x,P.y-4,46+Math.sin(G.t*18)*5,.5);
  C.globalAlpha=1;
  for(const b of beams){const k=b.l/b.m;
    if(b.k==='flash'){gl('#ffe27a',b.x,b.y,b.r*1.7,k)}
    if(b.k==='muz'){gl(b.c,b.x,b.y,20,.9);C.globalAlpha=1;C.save();C.translate(b.x,b.y);C.rotate(b.a);C.fillStyle='#fff';C.fillRect(0,-3,9,6);C.fillStyle=b.c;C.fillRect(3,-5,5,10);C.restore()}
    if(b.k==='arc'){for(let q=0;q<2;q++){C.globalAlpha=k*(q?1:.6);C.strokeStyle=q?'#ffffff':b.c;C.lineWidth=q?1:3.5;C.beginPath();C.moveTo(b.x0,b.y0);const n=6;for(let i=1;i<n;i++)C.lineTo(lerp(b.x0,b.x1,i/n)+rnd(-6,6),lerp(b.y0,b.y1,i/n)+rnd(-6,6));C.lineTo(b.x1,b.y1);C.stroke()}gl(b.c,b.x1,b.y1,18,k)}
    if(b.k==='beam'||b.k==='rail'||b.k==='root'){const w=b.k==='rail'?7*k+1:b.k==='root'?b.w*k:4.5;C.lineCap='round';for(const[c,ww,al]of[[b.c,w*2,.35],[b.c,w,.8],['#ffffff',w*.4,1]]){C.globalAlpha=al*(b.k==='beam'?1:k);C.strokeStyle=c;C.lineWidth=ww;C.beginPath();C.moveTo(b.x0,b.y0);C.lineTo(b.x1,b.y1);C.stroke()}gl(b.c,b.x1,b.y1,18,.7*k)}
    if(b.k==='slash'){const p=1-k;C.globalAlpha=k;C.strokeStyle=b.c;C.lineCap='round';C.lineWidth=11*k+2;const a0=b.a-1.3*b.s,a1=b.a+1.3*b.s,m=lerp(a0,a1,Math.min(1,p*1.7));C.beginPath();C.arc(b.x,b.y,b.r*.8,a0,m,b.s<0);C.stroke();C.strokeStyle='#fff';C.lineWidth=3*k+1;C.beginPath();C.arc(b.x,b.y,b.r*.88,a0,m,b.s<0);C.stroke()}}
  for(const l of lasers){const w=l.warm>0,d=w?rayTiles(l.e.x,l.e.y,l.a,420,t=>t===0||t===2):l.d||0,x=l.e.x+Math.cos(l.a)*d,y=l.e.y+Math.sin(l.a)*d;C.lineCap='round';for(const[c,ww,al]of w?[['#ff5a3a',1.5,.7]]:[['#ff3a1e',17+Math.sin(G.t*40)*2,.32],['#ff8a3a',9,.8],['#fff4d0',4,1]]){C.globalAlpha=al;C.strokeStyle=c;C.lineWidth=ww;C.beginPath();C.moveTo(l.e.x,l.e.y);C.lineTo(x,y);C.stroke()}if(!w)gl('#ff8a2e',x,y,26,.9)}
  for(const r of rings){const p=1-r.l/r.m,R1=r.wave?r.max*p:r.max*(1-Math.pow(1-p,3));C.globalAlpha=r.wave?.9:1-p;C.strokeStyle=r.c;C.lineWidth=r.wave?5:Math.max(.5,r.w*(1-p));C.beginPath();C.arc(r.x,r.y,Math.max(0,R1),0,TAU);C.stroke()}
  C.globalAlpha=1;C.globalCompositeOperation='source-over';
  // tiros inimigos sempre legíveis, por cima de tudo
  for(const b of eb)if(vis(b.x,b.y)){const c=EB[b.c||0],r=b.r;C.fillStyle='#1a0210';C.beginPath();C.arc(b.x,b.y,r+1.5,0,TAU);C.fill();C.fillStyle=c[0];C.beginPath();C.arc(b.x,b.y,r+.4,0,TAU);C.fill();C.fillStyle=c[1];C.beginPath();C.arc(b.x,b.y,r*.55,0,TAU);C.fill()}
  // mira manual: linha até o primeiro obstáculo ou inimigo
  if(!P.dead&&P.aiming&&!W.hub){const ca=Math.cos(P.aim),sa=Math.sin(P.aim);let d=rayTiles(P.x,P.y,P.aim,240,t=>solidT(t)),al=null;for(const e of en){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,m=dx*ca+dy*sa,v=Math.abs(-dx*sa+dy*ca);if(m>0&&m<d&&v<e.r+3){d=m;al=e}}
    const g=C.createLinearGradient(P.x,P.y,P.x+ca*d,P.y+sa*d);g.addColorStop(0,'rgba(255,240,210,.1)');g.addColorStop(1,al?'rgba(255,90,90,.95)':'rgba(255,240,210,.7)');C.strokeStyle=g;C.lineWidth=al?1.8:1.2;C.beginPath();C.moveTo(P.x+ca*15,P.y-1+sa*15);C.lineTo(P.x+ca*d,P.y+sa*d);C.stroke();
    const x=al?al.x:P.x+ca*d,y=al?al.y:P.y+sa*d,r=al?al.r+5:4;C.strokeStyle=al?'#ff5a5a':'#fff0d2';C.lineWidth=1.5;C.beginPath();C.arc(x,y,r,0,TAU);C.stroke()}
  C.setTransform(1,0,0,1,0,0);
  C.imageSmoothingEnabled=true;C.drawImage(VIG,0,0,CW0.width,CW0.height);
  if(P.hurtT>0||(P.hp<ST.hp*.28&&!P.dead&&!W.hub)){const a=Math.max(P.hurtT||0,(.16+.1*Math.sin(G.t*6)));const g=C.createRadialGradient(CW0.width/2,CW0.height/2,CW0.height*.35,CW0.width/2,CW0.height/2,CW0.width*.62);g.addColorStop(0,'rgba(255,0,40,0)');g.addColorStop(1,`rgba(255,0,40,${clamp(a,0,.6)})`);C.fillStyle=g;C.fillRect(0,0,CW0.width,CW0.height)}
  if(G.flash>0){C.globalAlpha=Math.min(.6,G.flash);C.fillStyle=G.flashC;C.fillRect(0,0,CW0.width,CW0.height);C.globalAlpha=1}
  if(G.fade>0){C.globalAlpha=G.fade;C.fillStyle='#05040a';C.fillRect(0,0,CW0.width,CW0.height);C.globalAlpha=1}
}
function drawLight(vx,vy){
  const z=ZONES[W.zone],g=Lx,w=Lc.width,h=Lc.height;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const am=W.hub?[132,138,158]:z.amb;g.fillStyle=`rgb(${am[0]},${am[1]},${am[2]})`;g.fillRect(0,0,w,h);
  g.setTransform(.5,0,0,.5,-vx*.5,-vy*.5);g.globalCompositeOperation='lighter';
  // campo de visão do jogador
  if(!P.dead){const R0=W.hub?250:215,n=132;g.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,d=Math.min(R0,rayTiles(P.x,P.y,a,R0,opaque)+13);g.lineTo(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d)}
    const rg=g.createRadialGradient(P.x,P.y,10,P.x,P.y,R0);rg.addColorStop(0,rgba2(z.pl,.95));rg.addColorStop(.5,rgba2(z.pl,.68));rg.addColorStop(1,rgba2(z.pl,0));g.fillStyle=rg;g.fill();
    if(P.aiming||P.furyT>0){g.save();g.clip();const cg=g.createRadialGradient(P.x,P.y,8,P.x,P.y,190);const cc=P.furyT>0?[255,90,90]:[255,240,210];cg.addColorStop(0,rgba2(cc,.5));cg.addColorStop(1,rgba2(cc,0));g.fillStyle=cg;g.beginPath();g.moveTo(P.x,P.y);g.arc(P.x,P.y,190,P.aim-.42,P.aim+.42);g.fill();g.restore()}}
  const gl=(c,x,y,r,a)=>{if(x<vx-r||x>vx+VW+r||y<vy-r||y>vy+VH+r)return;g.globalAlpha=a;g.drawImage(GLOW[c]||glow(c),x-r,y-r,r*2,r*2)};
  for(const l of W.lamps){let a=.8+.06*Math.sin(G.t*2+l.ph);if(l.bad&&Math.sin(G.t*9+l.ph*7)+Math.sin(G.t*23)>.7)a=.1;gl(z.lamp,l.x,l.y+16,l.r*1.5,a)}
  for(let i=0;i<Math.min(pb.length,40);i++){const b=pb[i];gl(b.col,b.x,b.y,b.w.hole?100:34,.4)}
  for(let i=0;i<Math.min(eb.length,50);i++){const b=eb[i];gl('#ff5a7a',b.x,b.y,22,.32)}
  for(const b of beams){const k=b.l/b.m;if(b.k==='flash')gl('#ffe27a',b.x,b.y,b.r*4,k);if(b.k==='muz')gl(b.c,b.x,b.y,80,.75);if(b.x1!==undefined){gl(b.c,b.x1,b.y1,60,.6*k);gl(b.c,(b.x0+b.x1)/2,(b.y0+b.y1)/2,80,.4*k)}}
  for(const i of items)if(i.k==='chest')gl(RAR[i.tier].c,i.x,i.y,46,.6);else if(i.k==='key'||i.k==='frag')gl('#ffb52e',i.x,i.y,50,.6);
  for(const t of things){if(t.k==='gun')gl(RAR[t.w.rar].c,t.x,t.y,40,.6);if(t.k==='loja')gl('#ffb52e',t.x,t.y+10,80,.7);if(t.k==='altar')gl('#d36bff',t.x,t.y,70,t.used?.2:.75);if(t.k==='lift')gl(W.hub||W.got>=W.need?'#7dffb0':'#ff5a7a',t.x,t.y,60,.6);if(t.k==='gen')gl(t.on?'#7dffb0':'#ff5a7a',t.x,t.y,60,.6);if(t.k==='porta7')gl('#ff5a7a',t.x,t.y,110,.9);if(t.k==='term')gl('#7dffb0',t.x,t.y,50,.6);if(t.k==='pod')gl(t.b?'#ff5a7a':'#7ae8ff',t.x,t.y,28,.45)}
  for(const e of en){if(e.d.boss)gl('#ff5a7a',e.x,e.y,120,.55);else if(e.burn>0)gl('#ff8a2e',e.x,e.y,44,.6)}
  for(let y=Math.max(0,vy>>4);y<=Math.min(W.h-1,vy+VH>>4);y++)for(let x=Math.max(0,vx>>4);x<=Math.min(W.w-1,vx+VW>>4);x++)if(W.g[y*W.w+x]===4&&((x+y)&1))gl(z.haz,x*T+8,y*T+8,36,.36);
  C.setTransform(1,0,0,1,0,0);C.globalAlpha=1;C.globalCompositeOperation='multiply';C.imageSmoothingEnabled=true;C.drawImage(Lc,0,0,VW*Q,VH*Q);C.imageSmoothingEnabled=false;C.globalCompositeOperation='source-over';
}
const rgba2=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
function drawP(){
  const back=Math.sin(P.aim)<-.5&&Math.abs(Math.cos(P.aim))<.86,mv=hyp(P.mvx||0,P.mvy||0)>12,f=mv?Math.floor(P.walk)%4:0,s=(back?S.heroB:S.hero)[f],fx=Math.cos(P.aim)>=0?1:-1;
  shadow(P.x,P.y+5,6.5);
  if(P.dash>0)for(let k=1;k<4;k++)sprite(s.white?s:s,P.x-P.dvx*.022*k,P.y+6-P.dvy*.022*k,{fx,al:.34-k*.08,w:1});
  // cachecol
  C.strokeStyle='#b8461f';C.lineWidth=3;C.lineCap='round';C.beginPath();C.moveTo(P.x-fx*2,P.y-1);for(const q of P.scarf)C.lineTo(q.x,q.y);C.stroke();C.strokeStyle='#ff7a3a';C.lineWidth=1.6;C.stroke();
  const g=P.weps[P.cur],gs=S.g[g.id],rc=P.rec*.9,behind=back;
  const gun=()=>{if(W.hub)return;C.save();C.translate(Math.round((P.x+Math.cos(P.aim)*(5-rc))*2)/2,Math.round((P.y+1+Math.sin(P.aim)*(4-rc))*2)/2);let a=P.aim;if(P.swing>0)a+=P.swS*(P.swing/.16-.5)*2.4;C.rotate(a);if(Math.cos(P.aim)<0)C.scale(1,-1);C.drawImage(gs,-3,-gs.height/2);C.restore()};
  if(behind)gun();
  const sq=P.dash>0?{sx:1.15,sy:.85}:{};
  if(!(P.inv>0&&P.dash<=0&&Math.floor(G.t*22)%2&&P.hurtT<=.35&&!P.dead))sprite(s,P.x,P.y+7,Object.assign({fx,w:P.hurtT>.42},sq));
  if(!behind)gun();
  if(ST.orbs)for(const o of orbPos()){C.save();C.translate(o.x,o.y);C.rotate(G.t*16);C.fillStyle='#7a94aa';C.fillRect(-5,-1.5,10,3);C.fillRect(-1.5,-5,3,10);C.fillStyle='#f0faff';C.fillRect(-3,-3,6,6);C.fillStyle='#4a5a6a';C.fillRect(-1,-1,2,2);C.restore()}
  for(let i=0;i<ST.drones;i++){const d=dronePos(i);shadow(d.x,d.y+14,3);C.fillStyle='#1a2030';C.fillRect(d.x-4,d.y-3,8,6);C.fillStyle='#8fe0ff';C.fillRect(d.x-3,d.y-2,6,4);C.fillStyle='#fff';C.fillRect(d.x-1,d.y-1,2,2);C.fillStyle='#5a6a80';C.fillRect(d.x-6,d.y-4,12,1)}
  if(P.sh>0){C.strokeStyle=`rgba(110,200,255,${.4+.16*Math.sin(G.t*4)})`;C.lineWidth=1.2;C.beginPath();C.arc(P.x,P.y-1,12,0,TAU);C.stroke()}
}
const orbPos=()=>{const n=ST.orbs,o=[];for(let i=0;i<n;i++){const two=ST.solar&&i%2,a=P.orbA*(two?-1.3:1)+i/n*TAU,r=two?46:29;o.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r})}return o};
const dronePos=i=>({x:P.x+Math.cos(G.t*1.5+i*TAU/3)*18,y:P.y-15+Math.sin(G.t*3+i)*3});
function drawEn(e){
  const d=e.d,wb=e.fl>0,ice=e.frz>0,jit=e.st===1&&e.id!=='larva'?rnd(-.7,.7):0,x=e.x+jit,y=e.y;let s,o={fx:e.face,w:wb,ice,wa:d.boss?.32:0};const k=e.sc||1;
  if(!d.fly)shadow(e.x,e.y+e.r*.72,e.r*1.12);else shadow(e.x,e.y+e.r+7,e.r*.8);
  if(e.elite){C.strokeStyle=e.elite.c;C.globalAlpha=.75;C.lineWidth=1.3;C.beginPath();C.ellipse(e.x,e.y+e.r*.7,e.r*1.7,e.r*.75,0,0,TAU);C.stroke();C.globalAlpha=1}
  const F=a=>a[Math.floor(e.an)%a.length];
  switch(e.id){
    case'matriarca':sprite(F(S.matriarca),x,y+24,o);break;
    case'florada':{const sc=k;if(e.st===1||e.st===2){C.fillStyle='#2a1420';C.beginPath();C.ellipse(e.x,e.y+12,26,11,0,0,TAU);C.fill()}for(let i=0;i<9;i++){const a=e.a*.35+i/9*TAU;C.save();C.translate(x,y);C.scale(sc,sc);C.rotate(a);C.translate(0,-28);C.drawImage(S.petala,-11,-19);C.restore()}sprite(F(S.florada),x,y,Object.assign(o,{c:1,sx:sc,sy:sc,fx:1}));break}
    case'bigorna':{sprite(F(S.bigorna),x,y+22,Object.assign(o,{fx:1}));const a=e.las>0&&lasers[0]?lasers[0].a:Math.atan2(P.y-e.y,P.x-e.x);sprite(S.bigolho,x+Math.cos(a)*4,y-3+Math.sin(a)*3,{c:1,rot:a,w:wb});break}
    case'coro':{const h=Math.sin(G.t*2.4+e.mi*2)*4;sprite(S.coro[e.mi],x,y+h,Object.assign(o,{c:1,fx:1,rot:e.st===2?e.vx*.001:Math.sin(G.t*1.6+e.mi)*.08}));break}
    case'primeiro':{const bk=P.y<e.y-20,ss=(bk?S.primeiroB:S.primeiro)[hyp(e.vx,e.vy)>15?Math.floor(e.an*1.4)%4:0];sprite(ss,x,y+12,o);const a=Math.atan2(P.y-e.y,P.x-e.x);C.save();C.translate(x+Math.cos(a)*9,y+2+Math.sin(a)*7);C.rotate(a);if(Math.cos(a)<0)C.scale(1,-1);C.scale(1.35,1.35);C.drawImage(S.g.rifle,-4,-4);C.restore();break}
    case'coracao':sprite(S.coracao[Math.floor(G.t*4.6)%4],x,y,Object.assign(o,{c:1,fx:1}));break;
    case'clone':{const ss=(P.y<e.y-20?S.cloneB:S.clone)[hyp(e.vx,e.vy)>12?Math.floor(e.an)%4:0];sprite(ss,x,y+7,Object.assign(o,{sx:k,sy:k}));C.save();C.translate(x+Math.cos(e.a)*5,y+1+Math.sin(e.a)*4);C.rotate(e.a);if(Math.cos(e.a)<0)C.scale(1,-1);C.drawImage(S.g.smg,-3,-4);C.restore();break}
    case'flor':sprite(F(S.flor),x,y,Object.assign(o,{c:1,rot:e.a,sx:k,sy:k}));break;
    case'nest':sprite(S.nest[Math.floor(G.t*4)%4],x,y+13,Object.assign(o,{fx:1}));break;
    case'atirador':sprite(F(S.atirador),x,y+9,Object.assign(o,{sx:k,sy:k}));break;
    case'fantasma':sprite(F(S.fantasma),x,y+8+Math.sin(e.an)*2,Object.assign(o,{al:e.al,sx:k,sy:k}));break;
    default:{const a=S[e.id],lift=d.fly?-5+Math.sin(G.t*5+e.a)*2:0;sprite(e.sleep?a[0]:F(a),x,y+a[0].height*.42+lift,Object.assign(o,{sx:k*(e.chg?1.12:1),sy:k*(e.chg?.9:1)}));
      if(e.id==='escudeiro'&&!e.nosh){C.save();C.translate(x+Math.cos(e.a)*11,y+Math.sin(e.a)*8);C.rotate(e.a);C.scale(k,k);C.drawImage(S.escudo,-4,-11);C.restore()}
      if(e.id==='curandeiro'&&e.tg&&!e.tg.dead&&hyp(e.tg.x-e.x,e.tg.y-e.y)<95){C.strokeStyle='rgba(120,255,200,.7)';C.lineWidth=1.5;C.setLineDash([3,3]);C.lineDashOffset=-G.t*30;C.beginPath();C.moveTo(e.x,e.y);C.lineTo(e.tg.x,e.tg.y);C.stroke();C.setLineDash([])}}
  }
  if(e.sleep){C.fillStyle='#c8d8ff';C.globalAlpha=.7;C.fillRect(e.x+5+Math.sin(G.t*2)*2,e.y-e.r-8-(G.t*4%5),3,1);C.globalAlpha=1}
  if(e.stun)for(let i=0;i<3;i++){const a=G.t*6+i*TAU/3;C.fillStyle='#ffe04a';C.fillRect(e.x+Math.cos(a)*8,e.y-e.r-7+Math.sin(a)*3,2,2)}
  if(!d.boss&&e.hp<e.max&&(e.r>7||e.elite)){const w=e.r*2.2;C.fillStyle='#12060e';C.fillRect(e.x-w/2-1,e.y-e.r-9,w+2,4);C.fillStyle=e.elite?e.elite.c:'#ff4a5e';C.fillRect(e.x-w/2,e.y-e.r-8,w*clamp(e.hp/e.max,0,1),2)}
}
function drawItem(i){
  const b=Math.sin(G.t*4+i.x)*1.5;
  if(i.k==='coin'){shadow(i.x,i.y+3,2.6);sprite(S.coin[Math.floor(G.t*9+i.x)%4],i.x,i.y,{c:1,sx:i.v>1?1.3:1,sy:i.v>1?1.3:1})}
  else if(i.k==='xp')sprite(S.gem,i.x,i.y-1+b*.6,{c:1,sx:i.v>1?1.5:1,sy:i.v>1?1.5:1});
  else if(i.k==='hp'){shadow(i.x,i.y+6,4);sprite(S.heartP,i.x,i.y+b,{c:1})}
  else if(i.k==='ammo'){shadow(i.x,i.y+6,5);sprite(S.ammo,i.x,i.y+b,{c:1,sx:i.sm?.8:1,sy:i.sm?.8:1})}
  else if(i.k==='key'){shadow(i.x,i.y+7,5);sprite(S.key,i.x,i.y-3+b*1.6,{c:1})}
  else if(i.k==='core'){shadow(i.x,i.y+7,4);sprite(S.core[Math.floor(G.t*6)%4],i.x,i.y-3+b,{c:1})}
  else if(i.k==='frag'){shadow(i.x,i.y+8,5);sprite(S.frag[Math.floor(G.t*5)%4],i.x,i.y-3+b*1.5,{c:1,rot:Math.sin(G.t*2)*.12})}
  else if(i.k==='chest'){shadow(i.x,i.y+7,11);const o=i.open;sprite(S.chest[i.tier][o>.55?1:0],i.x+(o&&o<.55?rnd(-1.6,1.6):0),i.y+8,o?{sx:1+Math.sin(o*30)*.07*(o<.55),sy:1-Math.sin(o*30)*.07*(o<.55)}:{})}
}
function drawThing(t){
  const at=(s,y=0)=>C.drawImage(s,Math.round(t.x-s.width/2),Math.round(t.y-s.height+y));
  if(t.k==='gun'){const w=S.g[t.w.id],b=Math.sin(G.t*3)*2;shadow(t.x,t.y+5,7);C.drawImage(w,Math.round(t.x-w.width/2),t.y-w.height/2-3+b);return}
  if(t.k==='lift'){C.drawImage(S.lift,t.x-23,t.y-21);const ok=W.hub||W.got>=W.need;if(ok){C.fillStyle=`rgba(125,255,176,${.2+.14*Math.sin(G.t*4)})`;C.fillRect(t.x-20,t.y-16,40,32);for(let k=0;k<3;k++){const p=(G.t*.7+k/3)%1;C.globalAlpha=(1-p)*.6;C.fillStyle='#7dffb0';C.fillRect(t.x-14+k*12,t.y+10-p*34,2,5);C.globalAlpha=1}}else{C.fillStyle='rgba(255,60,80,.16)';C.fillRect(t.x-20,t.y-16,40,32)}return}
  if(t.k==='spawn'){C.globalAlpha=.8;C.drawImage(S.lift,t.x-23,t.y-23);C.globalAlpha=1;return}
  if(t.k==='ped'){shadow(t.x,t.y+3,11);at(S.ped,4);if(!t.s.sold){const q=t.s,s=q.t==='w'?S.g[q.w.id]:q.t==='hp'?S.heartP:q.t==='ammo'?S.ammo:q.t==='chest'?S.chest[1][0]:ICON.xp;C.drawImage(s,Math.round(t.x-s.width/2),t.y-14-s.height/2+Math.sin(G.t*3+t.x)*1.6)}return}
  if(t.k==='gen'){shadow(t.x,t.y+13,13);at(S.gen[t.on?1:0],15);return}
  if(t.k==='altar'){shadow(t.x,t.y+13,13);if(t.used)C.globalAlpha=.55;at(S.altar,15);C.globalAlpha=1;return}
  if(t.k==='loja'){shadow(t.x,t.y+15,16);at(S.loja,16);return}
  if(t.k==='pod'){at(S.pod[t.b],16);return}
  if(t.k==='porta7'){const p=.5+.5*Math.sin(G.t*7.3);C.fillStyle='#2a1420';C.fillRect(t.x-26,t.y-34,52,36);C.fillStyle='#6a5058';C.fillRect(t.x-22,t.y-30,44,32);C.fillStyle='#4a3640';C.fillRect(t.x-1,t.y-30,2,32);C.fillStyle=`rgba(255,80,110,${.3+.5*p})`;C.fillRect(t.x-22,t.y-30,44,3);C.fillRect(t.x-3,t.y-20,6,14);C.drawImage(S.hero[0].white?S.heroB[0]:S.heroB[0],t.x-8,t.y-15);return}
  const m={term:S.term,locker:S.locker,board:S.board,shelf:S.shelf}[t.k];if(m){shadow(t.x,t.y+2,m.width*.5);at(m,3)}
}
// ---------- painel (HUD) ----------
function layoutBtns(){ // cada botão pode ser movido pelo jogador (Ajustes > Botões)
  const I=INSET,u=clamp(SH/390,.8,1.25),k=u*(SV.set.bs||1),bx=SW-I.r,by=SH-I.b;G.u=u;G.k=k;
  G.fs={x:bx-118*u,y:by-108*u};G.ms={x:I.l+118*u,y:by-108*u};
  const b0={dash:[-254,-52,37],use:[-262,-142,33],fury:[-192,-218,32],swap:[-88,-240,32]},old=BTN;
  BTN=Object.keys(b0).map(id=>{const d=b0[id],q=SV.set.lay[id]||d,r=d[2]*k;return{id,x:clamp(bx+q[0]*u,r,SW-r),y:clamp(by+q[1]*u,r,SH-r),r}});BTN.push({id:'pause',x:bx-30*u,y:I.t+32*u,r:22*u});
  for(const b of BTN){const o=old.find(q=>q.id===b.id);if(o)b.down=o.down}
}
function moverBtn(id,x,y){SV.set.lay[id]=[(x-(SW-INSET.r))/G.u,(y-(SH-INSET.b))/G.u];layoutBtns()}
function txt(s,x,y,sz,c='#fff',al='left',f='T',ol=1){H.font=(f==='T'?'':'700 ')+sz+'px '+(f==='T'?'Titulo':'Texto')+',sans-serif';H.textAlign=al;H.textBaseline='middle';if(ol){H.strokeStyle='rgba(8,4,14,.85)';H.lineWidth=sz*.2;H.lineJoin='round';H.strokeText(s,x,y)}H.fillStyle=c;H.fillText(s,x,y)}
const img=(s,x,y,k)=>H.drawImage(s,x-s.width*k/2,y-s.height*k/2,s.width*k,s.height*k);
function rr(x,y,w,h,r,c){H.fillStyle=c;H.beginPath();H.roundRect?H.roundRect(x,y,w,h,r):H.rect(x,y,w,h);H.fill()}
function drawHUD(){
  const w=SW,h=SH,I=INSET,u=G.u||1;H.setTransform(DPR,0,0,DPR,0,0);H.clearRect(0,0,w,h);H.imageSmoothingEnabled=false;
  if(G.mode==='title')return;
  const s2=(x,y)=>[(x-G.vx)*SX,(y-G.vy)*SX];
  for(const t of texts){const[x,y]=s2(t.x,t.y),k=t.l/t.m,pop=k>.8?1+(k-.8)*3:1;H.globalAlpha=Math.min(1,k*2.4);txt(t.t,x,y,15*u*t.s*pop,t.c,'center')}H.globalAlpha=1;
  // etiqueta do objeto próximo
  if(P.near&&G.mode==='play'){const t=P.near,l=t.label&&t.label();if(l){const[x,y]=s2(t.x,t.y-(t.k==='gun'?17:30));H.font='700 '+13*u+'px Texto';
    if(t.k==='gun'){const d=WEP[t.w.id],r=RAR[t.w.rar],bw=Math.max(170*u,H.measureText(d.d).width*.95+22),bx=clamp(x-bw/2,6+I.l,w-bw-6-I.r),yy=Math.max(y-62*u,I.t+70*u);rr(bx,yy,bw,60*u,7,'rgba(12,8,20,.88)');H.fillStyle=r.c;H.fillRect(bx,yy,bw,3);txt(d.n,bx+11,yy+16*u,21*u,r.c,'left','T',0);txt(r.n,bx+bw-10,yy+16*u,15*u,r.c,'right','T',0);txt(d.d,bx+11,yy+33*u,12*u,'#d8d0e0','left','X',0);
      const cu=P.weps[P.cur],dps=q=>{const z=WEP[q.id];return Math.round(z.dmg*z.rate*(z.cnt||1)*RAR[q.rar].m)},a=dps(t.w),b=dps(cu);txt('Poder '+a+(a>b?'  ▲':a<b?'  ▼':''),bx+11,yy+49*u,13*u,a>=b?'#7dffb0':'#ff8a8a','left','X',0)}
    else{const bw=H.measureText(l).width+24,bx=clamp(x-bw/2,6+I.l,w-bw-6-I.r);rr(bx,y-26*u,bw,25*u,6,'rgba(12,8,20,.86)');txt(l,bx+bw/2,y-13*u,13*u,'#ffe9c0','center','X',0)}}}
  if(W.hub){// base
    img(S.core[0],I.l+26,I.t+28,2);txt(SV.cores,I.l+46,I.t+29,30*u,'#ffb52e');txt('UNIDADE '+SV.unit,I.l+14,I.t+58*u,17*u,'#8fe0d4');
  }else{
    // vida
    const x=I.l+12,y=I.t+12,bw=Math.min(176*u,w*.42),hp=clamp(P.hp/ST.hp,0,1);G.hpv=G.hpv===undefined?hp:Math.max(hp,G.hpv-.006);if(G.hpv<hp)G.hpv=hp;
    rr(x-2,y-2,bw+4,22*u,5,'rgba(8,4,14,.8)');rr(x,y,bw*G.hpv,18*u,4,'#ffe0b0');rr(x,y,bw*hp,18*u,4,hp<.28?'#ff2a48':'#e8384f');H.fillStyle='rgba(255,255,255,.22)';H.fillRect(x+2,y+2,Math.max(0,bw*hp-4),4*u);
    txt(Math.ceil(P.hp)+' / '+ST.hp,x+bw/2,y+9.5*u,16*u,'#fff','center');
    for(let i=0;i<ST.shield;i++){rr(x+i*17*u,y+23*u,14*u,7*u,2,i<P.sh?'#4fb8ff':'rgba(80,120,160,.35)')}
    const y2=y+(ST.shield?35:25)*u,xp=SV.char.xp/xpNeed(SV.char.lvl);rr(x,y2,bw,7*u,3,'#24403e');rr(x+1,y2+1,(bw-2)*clamp(xp,0,1),5*u,2,'#4af0c0');txt('Nv '+SV.char.lvl,x+bw+8,y2+3*u,17*u,'#7dffd8');
    img(S.coin[0],x+8*u,y2+22*u,1.9*u);txt(SV.char.coins,x+20*u,y2+23*u,21*u,'#ffd44a');
    const cx=x+20*u+H.measureText(String(SV.char.coins)).width+22*u;img(S.core[0],cx,y2+22*u,1.25*u);txt(SV.cores,cx+11*u,y2+23*u,21*u,'#ff9a4a');
    // objetivo
    const O={key:'Ache o cartão com a elite',nest:'Destrua os ninhos',gen:'Ligue os geradores',boss:'Derrote o que está lá dentro'}[W.obj],ok=W.got>=W.need;
    txt(ok?'Vá até o elevador':O+(W.need>1?'  '+W.got+'/'+W.need:''),x,y2+44*u,13*u,ok?'#7dffb0':'#e8dcc8','left','X');
    if(W.hasFrag&&!W.gotFrag)txt('Há uma memória neste andar',x,y2+61*u,12*u,'#e0a8ff','left','X');
    minimap(w,I,u);
    // combo
    if(G.combo>=3){const cxx=w-I.r-184*u,cy=I.t+32*u,p=1+G.comboPop*.45,c=G.combo>=50?'#ff5ad0':G.combo>=20?'#ff7a3a':'#ffe27a';txt('×'+G.combo,cxx,cy,40*u*p,c,'right');rr(cxx-78*u,cy+22*u,78*u,5*u,2,'rgba(8,4,14,.7)');rr(cxx-78*u*clamp(G.comboT/3,0,1),cy+22*u,78*u*clamp(G.comboT/3,0,1),5*u,2,c)}
    if(G.comboTxtL>0){const k=G.comboTxtL/1.4,p=k>.85?1+(k-.85)*7:1;H.globalAlpha=Math.min(1,k*2.5);H.save();H.translate(w/2,h*.27);H.rotate(-.05);txt(G.comboTxt,0,0,50*u*p,'#ffd44a','center');H.restore();H.globalAlpha=1}
    // chefe
    if(G.boss){const B=G.boss,hpb=B.g.reduce((s,e)=>s+Math.max(0,e.dead?0:e.hp),0)/B.max,bw2=Math.min(w*.36,460),bx=w*.47-bw2/2,by=I.t+24*u;B.v=B.v===undefined?1:Math.max(hpb,B.v-.003);txt(B.n,bx+bw2/2,by-3*u,21*u,'#ffd0d8','center');rr(bx-3,by+9*u,bw2+6,15*u,4,'rgba(8,4,14,.85)');rr(bx,by+11*u,bw2*B.v,11*u,3,'#ffe0b0');rr(bx,by+11*u,bw2*hpb,11*u,3,'#d81e4a')}
    // seta para o elevador
    if(W.got>=W.need&&!W.boss){const t=things.find(t=>t.exit);if(t){const a=Math.atan2(t.y-P.y,t.x-P.x),d=hyp(t.x-P.x,t.y-P.y);if(d>70){const f=flowTo(t),b=f!==null?f:a,rx=w/2+Math.cos(b)*Math.min(w,h)*.2,ry=h/2+Math.sin(b)*Math.min(w,h)*.2;H.save();H.translate(rx,ry);H.rotate(b);H.globalAlpha=.6+.3*Math.sin(G.t*5);H.fillStyle='#7dffb0';H.beginPath();H.moveTo(13,0);H.lineTo(-8,-9);H.lineTo(-3,0);H.lineTo(-8,9);H.fill();H.restore();H.globalAlpha=1}}}
  }
  // controles
  if(G.mode==='play'||G.mode==='edit'){const ed=G.mode==='edit';
    const J=(b,s,c)=>{const x=s?s.x0:b.x,y=s?s.y0:b.y;H.globalAlpha=s?.5:.22;H.lineWidth=2.5;H.strokeStyle=c;H.beginPath();H.arc(x,y,56*u,0,TAU);H.stroke();let kx=x,ky=y;if(s){const d=hyp(s.x-x,s.y-y)||1,m=Math.min(d,56*u);kx=x+(s.x-x)/d*m;ky=y+(s.y-y)/d*m}H.globalAlpha=s?.8:.28;H.fillStyle=c;H.beginPath();H.arc(kx,ky,21*u,0,TAU);H.fill();H.globalAlpha=1};
    if(IN.touch||matchMedia('(pointer:coarse)').matches){J(G.ms,IN.L,'#dfeaf0');if(!W.hub||ed){const f=IN.aimMag>1;J(G.fs,IN.R,f?'#ff5a3a':'#ffb48a');const q=IN.R;H.globalAlpha=q?.55:.25;H.setLineDash([4,5]);H.strokeStyle='#ff5a3a';H.lineWidth=2;H.beginPath();H.arc(q?q.x0:G.fs.x,q?q.y0:G.fs.y,TIRO,0,TAU);H.stroke();H.setLineDash([]);H.globalAlpha=1;if(!q){H.globalAlpha=.7;txt('mirar',G.fs.x,G.fs.y,15*u,'#fff','center','T',0);H.globalAlpha=1}}}
    const u0=u;for(const b of BTN){const u=b.id==='pause'?u0:G.k;
      const p=!!b.down,B=(bg,al)=>{H.globalAlpha=al;H.fillStyle=bg;H.beginPath();H.arc(b.x,b.y,b.r*(p?.9:1),0,TAU);H.fill();H.globalAlpha=1};
      if(b.id==='pause'){B('#120c1c',.7);H.fillStyle='#fff';H.fillRect(b.x-6*u,b.y-7*u,4*u,14*u);H.fillRect(b.x+2*u,b.y-7*u,4*u,14*u);const n=SV.char.pts;if(n>0){const q=11*u+Math.sin(G.t*5)*1.2;H.fillStyle='#ffc83a';H.beginPath();H.arc(b.x+15*u,b.y+16*u,q,0,TAU);H.fill();txt(n>99?'99':n,b.x+15*u,b.y+16.5*u,16*u,'#2a1408','center','T',0)}}
      if(b.id==='dash'){B('#134a4a',.75);img(ICON.dash,b.x,b.y,2.2*u);const k=P.dashC>=ST.dashN?1:1-P.dashT/ST.dashCd;H.strokeStyle='#5af0e0';H.lineWidth=3.5;H.globalAlpha=P.dashC>0?1:.5;H.beginPath();H.arc(b.x,b.y,b.r,-Math.PI/2,-Math.PI/2+TAU*k);H.stroke();H.globalAlpha=1;if(ST.dashN>1)txt(P.dashC,b.x+b.r*.72,b.y-b.r*.7,18*u,'#5af0e0','center')}
      
      if(b.id==='swap'&&(!W.hub||ed)){const g=P.weps[P.cur],d=WEP[g.id],r=RAR[g.rar];B('#1a1428',.78);H.strokeStyle=r.c;H.lineWidth=2.5;H.beginPath();H.arc(b.x,b.y,b.r,0,TAU);H.stroke();img(S.g[g.id],b.x,b.y-3*u,1.9*u);const inf=d.ammo===Infinity||P.furyT>0,lowA=!inf&&g.ammo<maxAmmo(g)*.2;txt(inf?'∞':g.ammo,b.x,b.y+b.r*.72,17*u,lowA?'#ff6a5a':'#fff','center');
        P.weps.forEach((q,i)=>{H.fillStyle=i===P.cur?RAR[q.rar].c:'rgba(255,255,255,.3)';H.fillRect(b.x-(P.weps.length*8*u)/2+i*8*u,b.y-b.r-9*u,6*u,4*u)})}
      if(b.id==='fury'&&(!W.hub||ed)){const on=P.furyT>0,k=on?P.furyT/ST.furyT:P.fury/100,rd=P.fury>=100;B(rd||on?'#c01a30':'#2a1018',rd?.95:.7);if(rd){H.globalAlpha=.35+.3*Math.sin(G.t*8);H.fillStyle='#ff5a3a';H.beginPath();H.arc(b.x,b.y,b.r+7*u+3*Math.sin(G.t*8),0,TAU);H.fill();H.globalAlpha=1;B('#c01a30',1)}H.globalAlpha=rd||on?1:.55;img(ICON.fury,b.x,b.y,2.3*u);H.globalAlpha=1;H.strokeStyle='#ffb04a';H.lineWidth=4;H.beginPath();H.arc(b.x,b.y,b.r,-Math.PI/2,-Math.PI/2+TAU*k);H.stroke()}
      if(b.id==='use'){if(ed){B('#ffc83a',.9);txt('USAR',b.x,b.y,20*u,'#2a1408','center','T',0);continue}b.hide=!(P.near&&P.near.label&&P.near.label());if(!b.hide){const pu=1+.05*Math.sin(G.t*7);H.globalAlpha=.95;H.fillStyle='#ffc83a';H.beginPath();H.arc(b.x,b.y,b.r*pu*(p?.9:1),0,TAU);H.fill();H.globalAlpha=1;txt(P.near.k==='gun'?'PEGAR':P.near.k==='ped'?'COMPRAR':'USAR',b.x,b.y,(P.near.k==='ped'?16:20)*u,'#2a1408','center','T',0)}}
    }
  }
  // rádio
  if(G.radio&&G.mode==='play'){const r=G.radio,k=Math.min(1,r.l*2,(5.5-r.l)*4);H.globalAlpha=k;const mw=Math.min(w-24,430*u),yy=w<h?h-INSET.b-(G.hint?388:372)*u:h-I.b-46*u,sz=14*u;H.font='700 '+sz+'px Texto';const ls=wrap(r.t,mw-62*u),bh=ls.length*18*u+16*u,bw=Math.min(mw,Math.max(...ls.map(l=>H.measureText(l).width))+64*u),bx=(w-bw)/2,by=w<h?yy-bh:h-I.b-bh-8;if(w>=h&&bw>w-440*u){}rr(bx,by,bw,bh,8,'rgba(10,16,24,.86)');for(let i=0;i<5;i++){H.fillStyle='#5af0e0';const q=4+Math.abs(Math.sin(G.t*9+i*1.3))*13;H.fillRect(bx+14*u+i*6*u,by+bh/2-q/2,3.5*u,q)}ls.forEach((l,i)=>txt(l,bx+50*u,by+8*u+9*u+i*18*u,sz,'#dffaf6','left','X',0));H.globalAlpha=1}
  if(G.hint&&G.mode==='play'){const t=['Arraste o dedo do lado esquerdo para andar','Arraste um pouco do lado direito: a linha mostra para onde você mira','Puxe mais longe para atirar nessa direção','Botão azul esquiva. Durante a esquiva nada te acerta','Subiu de nível? Os pontos ficam guardados. Gaste no menu de pausa'][G.hint.s];if(t){H.globalAlpha=.75+.25*Math.sin(G.t*4);H.font='700 '+15*u+'px Texto';const ls=wrap(t,w*.36);ls.forEach((l,i)=>txt(l,w*.46,h*.7+i*20*u,15*u,'#ffe9a0','center','X'));H.globalAlpha=1}}
  if(G.banner){const b=G.banner,k=Math.min(1,b.l*2,(2.8-b.l)*5);H.globalAlpha=k;const y=h*(w<h?.25:.27);rr(0,y-34*u,w,72*u,0,'rgba(8,4,14,.5)');txt(b.a,w/2+(1-k)*-40,y-6*u,42*u,'#fff4dc','center');txt(b.b||'',w/2+(1-k)*40,y+23*u,15*u,'#ffb88a','center','X');H.globalAlpha=1}
  if(G.intro){const b=G.intro,k=Math.min(1,b.l*2.5,(2.3-b.l)*6);H.globalAlpha=k;H.fillStyle='#05040a';H.fillRect(0,0,w,h*.13*k);H.fillRect(0,h-h*.13*k,w,h*.13);const y=h*.42;H.save();H.translate(w/2,y);H.transform(1,0,-.14,1,0,0);rr(-w,-36*u,w*2,72*u,0,'rgba(190,20,50,.82)');H.restore();txt(b.n,w/2+(1-k)*120,y-6*u,54*u,'#fff','center');txt(b.t,w/2-(1-k)*120,y+25*u,15*u,'#ffd0d8','center','X');H.globalAlpha=1}
}
function wrap(t,mw){const o=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(H.measureText(n).width>mw&&l){o.push(l);l=p}else l=n}o.push(l);return o}
let FT={t:-9,a:null};
function flowTo(t){ // direção pelo labirinto até um alvo
  if(G.t-FT.t<.5&&FT.x===t.x)return FT.a;const d=new Int16Array(W.w*W.h).fill(-1),q=[idx(t.x>>4,t.y>>4)];d[q[0]]=0;for(let i=0;i<q.length;i++){const c=q[i];for(const o of[1,-1,W.w,-W.w]){const n=c+o;if(n<0||n>=d.length||d[n]>=0||(solidT(W.g[n])&&W.g[n]<5))continue;d[n]=d[c]+1;q.push(n)}}
  let c=idx(P.x>>4,P.y>>4);for(let k=0;k<5;k++){let b=c;for(const o of[1,-1,W.w,-W.w])if(d[c+o]>=0&&d[c+o]<d[b])b=c+o;c=b}
  FT={t:G.t,x:t.x,a:Math.atan2((c/W.w|0)*T+8-P.y,(c%W.w)*T+8-P.x)};return FT.a;
}
function paintMM(){
  const g=W.mm.getContext('2d');g.clearRect(0,0,W.w,W.h);
  for(const c of W.corr)if(c.seen||(c.a.clear&&c.a.seen&&c.b.seen)){g.fillStyle='#6a7488';for(const[x,y]of c.tiles)g.fillRect(x,y,1,1)}else if((c.a.seen||c.b.seen)&&!(c.a.type==='secret'||c.b.type==='secret')){g.fillStyle='#3e4658';const near=c.a.seen?c.a:c.b;for(const[x,y]of c.tiles)if(x>=near.x-3&&x<near.x+near.w+3&&y>=near.y-3&&y<near.y+near.h+3)g.fillRect(x,y,1,1)}
  for(const r of W.rooms)if(r.seen||r.known){g.fillStyle=!r.seen?'#39584a':r.clear?'#8a96ac':'#c05a5a';g.fillRect(r.x,r.y,r.w,r.h)}
}
const MI={shop:'#ffd44a',shrine:'#d36bff',chest:'#ffb04a',exit:'#7dffb0',elite:'#ff5a5a',nest:'#ff5a5a',gen:'#7af0ff',secret:'#ffffff',boss:'#ff3a5e'};
function minimap(w,I,u,big){
  if(W.mmDirty){W.mmDirty=false;paintMM()}
  const mw=big?Math.min(w*.8,420):112*u,mh=big?mw*.6:76*u,x=big?(w-mw)/2:w-I.r-mw-58*u,y=big?0:I.t+10*u,k=big?mw/W.w:1.9*u;
  H.save();H.globalAlpha=.86;rr(x,y,mw,mh,6,'rgba(10,8,18,.72)');H.beginPath();H.rect(x,y,mw,mh);H.clip();H.globalAlpha=1;
  const ox=big?x:x+mw/2-P.x/T*k,oy=big?y:y+mh/2-P.y/T*k;H.drawImage(W.mm,ox,oy,W.w*k,W.h*k);
  for(const r of W.rooms)if((r.seen||r.known)&&MI[r.type]){H.fillStyle=MI[r.type];const s=4.5*u;H.save();H.translate(ox+(r.x+r.w/2)*k,oy+(r.y+r.h/2)*k);H.rotate(.785);H.fillRect(-s/2,-s/2,s,s);H.restore()}
  for(const i of items)if((i.k==='chest'||i.k==='key'||i.k==='frag')&&(roomAt(i.x,i.y)||{}).seen){H.fillStyle=i.k==='frag'?'#e0a8ff':'#ffe27a';H.fillRect(ox+i.x/T*k-1.5,oy+i.y/T*k-1.5,3,3)}
  H.fillStyle='#fff';H.beginPath();H.arc(ox+P.x/T*k,oy+P.y/T*k,3*u,0,TAU);H.fill();H.fillStyle='#ff7a3a';H.beginPath();H.arc(ox+P.x/T*k,oy+P.y/T*k,1.8*u,0,TAU);H.fill();H.restore();
}
