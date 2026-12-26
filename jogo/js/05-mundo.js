'use strict';
// ===== geração dos labirintos =====
// 0 vazio  1 chão  2 parede interna  4 perigo  5 caixa  6 barril  7 parede rachada  8 porta fechada
let W=null;
const CW=26,CH=20;
const idx=(x,y)=>y*W.w+x;
const tileAt=(x,y)=>x<0||y<0||x>=W.w||y>=W.h?0:W.g[y*W.w+x];
const isWall=t=>t===0||t===2||t===7;
const solidT=t=>t===0||t===2||t>=5;
const solid=(px,py)=>solidT(tileAt(Math.floor(px/T),Math.floor(py/T)));
const opaque=t=>t===0||t===2||t===7||t===8;
function boxFree(x,y,r){return !(solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r))}
function moveBox(e,dx,dy,r){ // devolve true se bateu
  let hit=false;const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/6));dx/=n;dy/=n;
  for(let i=0;i<n;i++){
    if(dx){const nx=e.x+dx,s=Math.sign(dx)*r;if(!solid(nx+s,e.y-r)&&!solid(nx+s,e.y+r)&&(r<=8||!solid(nx+s,e.y)))e.x=nx;else{hit=true;e.hx=1}}
    if(dy){const ny=e.y+dy,s=Math.sign(dy)*r;if(!solid(e.x-r,ny+s)&&!solid(e.x+r,ny+s)&&(r<=8||!solid(e.x,ny+s)))e.y=ny;else{hit=true;e.hy=1}}
  }
  return hit;
}
function rayTiles(x0,y0,a,max,test){ // DDA: distância até bloquear
  const dx=Math.cos(a),dy=Math.sin(a);let tx=Math.floor(x0/T),ty=Math.floor(y0/T);
  const sx=dx>0?1:-1,sy=dy>0?1:-1,ddx=Math.abs(T/(dx||1e-9)),ddy=Math.abs(T/(dy||1e-9));
  let mx=(dx>0?(tx+1)*T-x0:x0-tx*T)/Math.abs(dx||1e-9),my=(dy>0?(ty+1)*T-y0:y0-ty*T)/Math.abs(dy||1e-9),d=0;
  while(d<max){if(mx<my){d=mx;mx+=ddx;tx+=sx}else{d=my;my+=ddy;ty+=sy}if(test(tileAt(tx,ty)))return Math.min(d,max)}
  return max;
}
function los(x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0);return d<8||rayTiles(x0,y0,Math.atan2(y1-y0,x1-x0),d,opaque)>=d-1}

function newW(w,h){return{w,h,g:new Uint8Array(w*h),rid:new Uint8Array(w*h),va:new Uint8Array(w*h).map(()=>ri(0,255)),dist:new Int16Array(w*h),q:new Int32Array(w*h),rooms:[],lamps:[],props:{},doors:[]}}
const setT=(x,y,v)=>{if(x>=0&&y>=0&&x<W.w&&y<W.h)W.g[y*W.w+x]=v};
function carve(x,y,w,h,id){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){setT(i,j,1);if(id)W.rid[idx(i,j)]=id}}

function link(a,b,secret){
  const horiz=a.gy===b.gy;let A=a,B=b;if(horiz?a.gx>b.gx:a.gy>b.gy){A=b;B=a}
  const w=2,dA=[],dB=[],c=[];const put=(x,y)=>{if(tileAt(x,y)===0)setT(x,y,1);c.push([x,y])};
  if(horiz){const ya=ri(A.y+1,A.y+A.h-3),yb=ri(B.y+1,B.y+B.h-3),x0=A.x+A.w,x1=B.x-1,m=clamp(ri(x0+1,x1-1),x0+1,x1-2);
    for(let k=0;k<w;k++){for(let x=x0;x<=m+1;x++)put(x,ya+k);for(let x=m;x<=x1;x++)put(x,yb+k);dA.push([x0,ya+k]);dB.push([x1,yb+k])}
    for(let y=Math.min(ya,yb);y<=Math.max(ya,yb)+1;y++){put(m,y);put(m+1,y)}
  }else{const xa=ri(A.x+1,A.x+A.w-3),xb=ri(B.x+1,B.x+B.w-3),y0=A.y+A.h,y1=B.y-1,m=clamp(ri(y0+1,y1-1),y0+1,y1-2);
    for(let k=0;k<w;k++){for(let y=y0;y<=m+1;y++)put(xa+k,y);for(let y=m;y<=y1;y++)put(xb+k,y);dA.push([xa+k,y0]);dB.push([xb+k,y1])}
    for(let x=Math.min(xa,xb);x<=Math.max(xa,xb)+1;x++){put(x,m);put(x,m+1)}
  }
  A.doors.push(dA);B.doors.push(dB);a.nb.push(b);b.nb.push(a);
  const co={tiles:c,a,b,seen:false};W.corr.push(co);
  if(secret){for(const[x,y]of(B===b?dB:dA)){setT(x,y,7);W.props[idx(x,y)]={hp:30,k:7,room:b}}}
}
function genFloor(z,f,depth){
  const L=depth?4+depth:z*3+f,boss=depth?depth%5===0:f===2;
  if(boss)return genBoss(z,depth);
  const cols=5,rows=4;W=newW(cols*CW+4,rows*CH+4);W.corr=[];W.zone=z;
  const n=clamp(9+f*2+Math.min(z,3)+(depth?Math.min(depth>>1,3):0),9,15);
  const cell={},key=(x,y)=>x+','+y;
  const add=(gx,gy,sec)=>{const big=Math.random()<.35,w=sec?ri(7,9):ri(12,big?20:16),h=sec?ri(6,8):ri(10,big?14:12);
    const r={gx,gy,w,h,x:2+gx*CW+ri(2,CW-w-4),y:2+gy*CH+ri(3,CH-h-3),doors:[],nb:[],id:W.rooms.length+1,type:'combat',seen:false,clear:false};
    carve(r.x,r.y,w,h,r.id);W.rooms.push(r);cell[key(gx,gy)]=r;return r};
  const start=add(pick([0,4]),ri(0,3));
  while(W.rooms.length<n){const r=Math.random()<.55?W.rooms[W.rooms.length-1]:pick(W.rooms),[dx,dy]=pick([[1,0],[-1,0],[0,1],[0,-1]]),x=r.gx+dx,y=r.gy+dy;
    if(x<0||y<0||x>=cols||y>=rows||cell[key(x,y)])  {continue}
    const q=add(x,y);q.par=r;link(r,q)}
  for(const r of W.rooms)for(const[dx,dy]of[[1,0],[0,1]]){const q=cell[key(r.gx+dx,r.gy+dy)];if(q&&!r.nb.includes(q)&&Math.random()<.2)link(r,q)}
  // distâncias
  const D=new Map([[start,0]]),qu=[start];while(qu.length){const r=qu.shift();for(const q of r.nb)if(!D.has(q)){D.set(q,D.get(r)+1);qu.push(q)}}
  const byD=W.rooms.slice(1).sort((a,b)=>D.get(b)-D.get(a));
  start.type='start';start.clear=true;const exit=byD.shift();exit.type='exit';exit.clear=true;
  const leaves=byD.filter(r=>r.nb.length===1),rest=()=>byD.filter(r=>r.type==='combat');
  const take=()=>{const l=leaves.filter(r=>r.type==='combat');const r=l.length?pick(l):pick(rest());return r};
  // objetivo do andar
  W.obj=['key','nest','gen'][depth?ri(0,2):(z*2+f)%3];
  let t;
  if(W.obj==='key'){t=byD[0];t.type='elite';W.need=1}
  else{const k=W.obj==='nest'?3:2,c=shuffle(rest()).slice(0,k);c.forEach(r=>r.type=W.obj);W.need=k}
  W.got=0;
  take().type='chest';take().type='shop';if(rest().length>4)take().type='shrine';
  if(rest().length>4){t=pick(rest());t.type='maze'}if(rest().length>6){t=pick(rest());t.type='maze'}
  // sala secreta
  for(const r of shuffle(W.rooms.slice())){if(r.type==='exit')continue;const o=shuffle([[1,0],[-1,0],[0,1],[0,-1]]).find(([dx,dy])=>{const x=r.gx+dx,y=r.gy+dy;return x>=0&&y>=0&&x<cols&&y<rows&&!cell[key(x,y)]});
    if(o){const s=add(r.gx+o[0],r.gy+o[1],1);s.type='secret';s.clear=true;link(s,r,0);// rachada do lado do corredor visível
      const dr=r.doors[r.doors.length-1];for(const[x,y]of dr){setT(x,y,7);W.props[idx(x,y)]={hp:30,k:7,room:s}}break}}
  W.start=start;W.exit=exit;
  for(const r of W.rooms)furnish(r,z);
  finish();return W;
}
function genBoss(z,depth){
  W=newW(74,34);W.corr=[];W.zone=z;W.boss=true;W.obj='boss';W.need=1;W.got=0;
  const mkR=(gx,x,y,w,h,type)=>{const r={gx,gy:0,x,y,w,h,doors:[],nb:[],id:W.rooms.length+1,type,seen:false,clear:type!=='boss'};carve(x,y,w,h,r.id);W.rooms.push(r);return r};
  const a=mkR(0,4,12,10,9,'start'),b=mkR(1,19,11,13,11,'shop'),c=mkR(2,38,6,30,22,'boss');
  const lk=(A,B)=>{const y=17,tl=[],p=[[],[]];for(let x=A.x+A.w;x<B.x;x++)for(let k=0;k<2;k++){setT(x,y+k,1);tl.push([x,y+k])}for(let k=0;k<2;k++){p[0].push([A.x+A.w,y+k]);p[1].push([B.x-1,y+k])}A.doors.push(p[0]);B.doors.push(p[1]);A.nb.push(B);B.nb.push(A);W.corr.push({tiles:tl,a:A,b:B,seen:false})};
  lk(a,b);lk(b,c);W.start=a;W.exit=c;
  for(const[x,y]of[[45,11],[60,11],[45,22],[60,22]])if(z!==2){setT(x,y,2);setT(x+1,y,2);setT(x,y+1,2);setT(x+1,y+1,2)}
  for(const r of W.rooms)furnish(r,z);
  finish();return W;
}
function furnish(r,z){
  const cx=r.x+(r.w>>1),cy=r.y+(r.h>>1),X0=r.x+2,Y0=r.y+2,X1=r.x+r.w-3,Y1=r.y+r.h-3; // anel livre de 2
  const inn=(x,y)=>x>=X0&&x<=X1&&y>=Y0&&y<=Y1;
  const put=(x,y,v)=>{if(!inn(x,y)||tileAt(x,y)!==1)return;setT(x,y,v);if(v===5||v===6)W.props[idx(x,y)]={hp:v===5?14:10,k:v}};
  r.cx=(r.x+r.w/2)*T;r.cy=(r.y+r.h/2)*T;
  for(let x=r.x+2;x<r.x+r.w-1;x+=ri(5,7))if(isWall(tileAt(x,r.y-1))&&tileAt(x,r.y-1)!==7)W.lamps.push({x:x*T+8,y:r.y*T-4,r:rnd(46,62),ph:rnd(9),bad:Math.random()<.18});
  if(r.type==='boss'||r.type==='start')return;
  if(r.type==='maze')return maze(r);
  if(['combat','elite','nest','gen'].includes(r.type)){
    const keep=['nest','gen','elite'].includes(r.type);
    const p=pick(keep?['cantos','barris','pilares']:['pilares','cantos','bloco','barris','poça','fila','cruz','vazio']);
    if(p==='pilares'){const sx=ri(3,4);for(let y=Y0;y<=Y1;y+=3)for(let x=X0;x<=X1;x+=sx)if(!(keep&&Math.abs(x-cx)<3&&Math.abs(y-cy)<2))put(x,y,2)}
    if(p==='cantos')for(const[a,b,dx,dy]of[[X0,Y0,1,1],[X1,Y0,-1,1],[X0,Y1,1,-1],[X1,Y1,-1,-1]]){put(a,b,2);put(a+dx,b,2);put(a,b+dy,2)}
    if(p==='bloco'){const w=ri(1,2),h=1;for(let y=cy-h;y<=cy+h;y++)for(let x=cx-w-1;x<=cx+w;x++)put(x,y,2)}
    if(p==='fila'){for(let x=X0;x<=X1;x++)if((x-X0)%5!==4){put(x,Y0+1,2);put(x+1,Y1-1,2)}}
    if(p==='cruz'){for(let x=cx-3;x<=cx+3;x++)if(Math.abs(x-cx)>0)put(x,cy,2);for(let y=cy-2;y<=cy+2;y++)if(Math.abs(y-cy)>0)put(cx,y,2);put(cx,cy,6)}
    if(p==='poça'){for(let y=cy-2;y<=cy+1;y++)for(let x=cx-3;x<=cx+2;x++)if(hyp((x-cx+.5)/3.2,(y-cy+.5)/2.2)<1)put(x,y,4)}
    if(p==='barris'){for(let i=0;i<3;i++)put(ri(X0,X1),ri(Y0,Y1),6)}
    const k=ri(1,4);for(let i=0;i<k;i++){const x=ri(X0,X1),y=ri(Y0,Y1);if(keep&&Math.abs(x-cx)<3&&Math.abs(y-cy)<3)continue;put(x,y,5);if(Math.random()<.6)put(x+1,y,Math.random()<.25?6:5);if(Math.random()<.4)put(x,y+1,5)}
    if(z>0&&Math.random()<.3&&!keep){const x=ri(X0,X1-1),y=ri(Y0,Y1-1);put(x,y,4);put(x+1,y,4);put(x,y+1,4)}
  }
  if(r.type==='secret'){put(X0,Y0,5);put(X1,Y1,5)}
}
function maze(r){
  r.clear=true;r.maze=true;
  // passo 3: 2 de corredor + 1 de parede, com anel externo livre
  const nx=Math.floor((r.w-1)/3),ny=Math.floor((r.h-1)/3),vis={},K=(x,y)=>x+','+y;
  const X=i=>r.x+i*3+2,Y=j=>r.y+j*3+2;
  for(let j=0;j<ny-0;j++)for(let i=0;i<nx;i++)if(i<nx-1&&j<ny-1)setT(X(i),Y(j),2);
  const wallV=(i,j)=>[[X(i),r.y+j*3],[X(i),r.y+j*3+1]],wallH=(i,j)=>[[r.x+i*3,Y(j)],[r.x+i*3+1,Y(j)]];
  const open={};const st=[[0,0]];vis[K(0,0)]=1;
  while(st.length){const[x,y]=st[st.length-1],o=shuffle([[1,0],[-1,0],[0,1],[0,-1]]).find(([a,b])=>x+a>=0&&y+b>=0&&x+a<nx&&y+b<ny&&!vis[K(x+a,y+b)]);
    if(!o){st.pop();continue}const nx2=x+o[0],ny2=y+o[1];vis[K(nx2,ny2)]=1;open[o[0]?'v'+Math.min(x,nx2)+','+y:'h'+x+','+Math.min(y,ny2)]=1;st.push([nx2,ny2])}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    if(i<nx-1&&!open['v'+i+','+j]&&Math.random()>.22)for(const[a,b]of wallV(i,j))if(b<r.y+r.h)setT(a,b,2);
    if(j<ny-1&&!open['h'+i+','+j]&&Math.random()>.22)for(const[a,b]of wallH(i,j))if(a<r.x+r.w)setT(a,b,2)}
  // portas nunca bloqueadas
  for(const d of r.doors)for(const[x,y]of d)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const p=x+a,q=y+b;if(p>=r.x&&p<r.x+r.w&&q>=r.y&&q<r.y+r.h)setT(p,q,1)}
}
function finish(){
  W.lampG=W.lamps;paintAll();
  W.mm=cv(W.w,W.h);W.mmDirty=true;
}
const roomAt=(px,py)=>{const x=Math.floor(px/T),y=Math.floor(py/T);if(x<0||y<0||x>=W.w||y>=W.h)return null;const i=W.rid[idx(x,y)];return i?W.rooms[i-1]:null};
function freeSpot(r,tries=40,m=1){for(let i=0;i<tries;i++){const x=ri(r.x+m,r.x+r.w-1-m),y=ri(r.y+m,r.y+r.h-1-m);if(tileAt(x,y)===1&&(i>25||(tileAt(x+1,y)===1&&tileAt(x,y+1)===1&&tileAt(x-1,y)===1&&tileAt(x,y-1)===1)))return{x:x*T+8,y:y*T+8}}
  for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if(tileAt(x,y)===1)return{x:x*T+8,y:y*T+8};return{x:r.cx,y:r.cy}}
function clearAround(px,py,r=1){const tx=Math.floor(px/T),ty=Math.floor(py/T);for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++){const t=tileAt(x,y);if((t===2||t===5||t===6||t===4)&&W.rid[idx(x,y)]){setT(x,y,1);delete W.props[idx(x,y)];if(W.bg)repaint(x,y)}}}
// campo de fluxo até o jogador
function flow(px,py){
  const d=W.dist,q=W.q;d.fill(-1);let h=0,t=0;const s=idx(Math.floor(px/T),Math.floor(py/T));if(s<0||s>=d.length)return;d[s]=0;q[t++]=s;const w=W.w;
  while(h<t){const c=q[h++],v=d[c];if(v>34)break;const x=c%w;for(const o of[1,-1,w,-w]){const n=c+o;if(n<0||n>=d.length||d[n]>=0)continue;if((o===1&&x===w-1)||(o===-1&&x===0))continue;if(solidT(W.g[n])&&W.g[n]!==5)continue;d[n]=v+1+(W.g[n]===4?2:0);q[t++]=n}}
}
function flowDir(e){
  const tx=Math.floor(e.x/T),ty=Math.floor(e.y/T);if(tx<1||ty<1||tx>=W.w-1||ty>=W.h-1)return null;let b=W.dist[idx(tx,ty)],bx=0,by=0;if(b<0)b=999;
  for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const v=W.dist[idx(tx+a,ty+c)];if(v<0)continue;if(a&&c&&(W.dist[idx(tx+a,ty)]<0||W.dist[idx(tx,ty+c)]<0))continue;if(v<b){b=v;bx=a;by=c}}
  if(!bx&&!by)return null;const gx=(tx+bx)*T+8-e.x,gy=(ty+by)*T+8-e.y,d=hyp(gx,gy)||1;return[gx/d,gy/d];
}

// ===== pintura do cenário =====
function paintAll(){const b=W.bg=cv(W.w*T,W.h*T);W.bx=b.getContext('2d');W.bx.fillStyle='#05040a';W.bx.fillRect(0,0,b.width,b.height);
  for(let y=0;y<W.h;y++)for(let x=0;x<W.w;x++)paint(x,y);decor()}
function repaint(x,y){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)paint(x+i,y+j)}
function paint(x,y){
  if(x<0||y<0||x>=W.w||y>=W.h)return;
  const g=W.bx,z=ZONES[W.zone],t=tileAt(x,y),v=W.va[idx(x,y)],px=x*T,py=y*T;
  if(isWall(t)){
    const below=!isWall(tileAt(x,y+1))&&y+1<W.h;
    if(below){
      R(g,z.wf[1],px,py,T,T);R(g,z.wf[0],px,py+4,T,1);R(g,z.wt,px,py,T,4);R(g,z.wc,px,py+3,T,1);
      if(W.zone===0){R(g,z.wf[2],px+(x%2?0:15),py+5,1,11);if(v<40){R(g,z.wf[2],px+4,py+7,8,5);R(g,z.wc,px+5,py+8,1,1);R(g,z.wc,px+10,py+8,1,1)}else if(v<62)for(let k=0;k<3;k++)R(g,z.wf[2],px+3,py+7+k*2,10,1);if(v>235)R(g,z.ac,px,py+12,16,1)}
      if(W.zone===1){if(v<120)for(let k=0;k<4;k++){const h=2+((v>>k)%8);R(g,k%2?'#4a8a4a':'#357040',px+k*4+1,py+4,2,h)}R(g,z.wf[2],px,py+10,T,1)}
      if(W.zone===2){R(g,z.wf[2],px,py+9,T,1);R(g,z.wf[2],px+(v%16),py+4,1,5);R(g,z.wf[2],px+((v*7)%16),py+10,1,6);if(v<26){R(g,'#ff8038',px+3,py+7,10,4);R(g,'#ffd070',px+4,py+8,8,2)}}
      if(W.zone===3){R(g,z.wf[2],px+7,py+5,1,11);for(let k=0;k<3;k++)if((v>>k)&1){R(g,'#d8f4ff',px+k*5+1,py+4,2,3+((v>>k)%5))}if(v<30){R(g,'#1a3a4a',px+2,py+7,4,6);R(g,'#7af0ff',px+3,py+8,2,1)}}
      if(W.zone===4){for(let k=0;k<3;k++){const c=(v*(k+3))%16;R(g,k?'#8a3450':'#a8405c',px+c,py+4,2,12)}if(v<22){R(g,'#ffe9c9',px+6,py+8,4,3);R(g,'#2a0610',px+8,py+8,1,3)}}
      R(g,'rgba(0,0,0,.28)',px,py+14,T,2);
    }else{
      let near=false;for(let j=-1;j<=1&&!near;j++)for(let i=-1;i<=1;i++)if(!isWall(tileAt(x+i,y+j))&&x+i>=0&&x+i<W.w&&y+j>=0&&y+j<W.h){near=true;break}
      R(g,near||t===2?z.wt:'#05040a',px,py,T,T);
      if(near||t===2){const op=(a,b)=>!isWall(tileAt(x+a,y+b));if(op(-1,0))R(g,z.wc,px,py,1,T);if(op(1,0))R(g,z.wc,px+15,py,1,T);if(op(0,-1))R(g,mix(z.wc,z.wt,.4),px,py,T,1);
        // face da parede de baixo encosta aqui
        if(v<30)R(g,mix(z.wt,z.wc,.18),px+(v%11),py+((v*3)%11),3,1)}
    }
    if(t===7){const c='#05040a';line(g,c,px+3,py+1,px+8,py+8);line(g,c,px+8,py+8,px+5,py+15);line(g,c,px+8,py+8,px+13,py+12);R(g,mix(z.wc,'#ffffff',.3),px+9,py+7,2,1);R(g,z.wc,px+2,py+2,1,2)}
    return;
  }
  // chão
  const inR=W.rid[idx(x,y)],c=z.fl[(v>>4)%3];
  R(g,inR?c:mix(c,'#000000',.14),px,py,T,T);
  if(W.zone===0){R(g,mix(c,'#000000',.22),px,py+15,T,1);R(g,mix(c,'#000000',.22),px+15,py,1,T);if((x+y)%2)R(g,mix(c,'#ffffff',.05),px+1,py+1,13,1);if(v<9){R(g,'#1a1e28',px+2,py+3,12,10);for(let k=0;k<5;k++)R(g,'#394256',px+3,py+4+k*2,10,1)}}
  if(W.zone===1){if(v<70)for(let k=0;k<3;k++)R(g,k%2?'#3f6a48':'#33573d',px+((v*(k+1))%14),py+((v*(k+4))%14),2,1);if(v>246)R(g,pick(['#ff8ac4','#ffd84a','#c8a0ff']),px+v%12,py+(v*3)%12,2,2)}
  if(W.zone===2){const d=mix(c,'#000000',.2);if(y%2)R(g,d,px+8,py,1,T);else R(g,d,px,py,1,T);R(g,d,px,py+15,T,1);for(const[a,b]of[[2,2],[13,2]])if(v%3===0)R(g,mix(c,'#ffffff',.14),px+a,py+b,1,1)}
  if(W.zone===3){R(g,mix(c,'#ffffff',.06),px,py,T,1);R(g,mix(c,'#000000',.14),px,py+15,T,1);if(v<34)line(g,'#7ab0d0',px+v%8,py+3,px+v%8+6,py+9);if(v>238)R(g,'#cfeaf8',px+3,py+5,8,4)}
  if(W.zone===4){if(v<90){const c2=mix(c,'#ff5070',.16);line(g,c2,px+v%16,py,px+(v*3)%16,py+15)}if(v>247){blob(g,px+8,py+8,3.4,2.8,'#a8405c')}}
  if(t===4){const h=z.haz;R(g,mix(h,'#1a0a10',.4),px,py,T,T);R(g,mix(h,'#1a0a10',.15),px+1,py+1,14,14);R(g,h,px+(v%9),py+(v>>3)%10,5,2);R(g,mix(h,'#ffffff',.4),px+((v*3)%11),py+((v*5)%11),2,1);
    const e=mix(c,'#000000',.45);if(tileAt(x,y-1)!==4)R(g,e,px,py,T,3);if(tileAt(x-1,y)!==4)R(g,e,px,py,1,T);if(tileAt(x+1,y)!==4)R(g,e,px+15,py,1,T)}
  // sombras das paredes
  if(isWall(tileAt(x,y-1))){R(g,'rgba(0,0,0,.34)',px,py,T,3);R(g,'rgba(0,0,0,.18)',px,py+3,T,3)}
  if(isWall(tileAt(x-1,y)))R(g,'rgba(0,0,0,.22)',px,py,3,T);
}
function decor(){
  const g=W.bx;
  for(const r of W.rooms){const n=ri(2,5);for(let i=0;i<n;i++){const x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);if(tileAt(x,y)!==1)continue;const s=W.zone===1?S.moss[ri(0,2)]:Math.random()<.16?S.corpse:S['debris'+ri(0,3)];g.drawImage(s,x*T+ri(0,4),y*T+ri(2,7))}
    if(r.type==='boss'){g.globalAlpha=.5;g.strokeStyle=ZONES[W.zone].ac;g.lineWidth=1;for(const q of[52,56]){g.beginPath();g.arc(r.cx,r.cy,q,0,TAU);g.stroke()}g.globalAlpha=1}
    if(r.type==='shop'||r.type==='shrine'){const c=r.type==='shop'?'#7a3a34':'#4a3468';for(let y=-2;y<=2;y++)for(let x=-3;x<=3;x++)if(tileAt((r.cx/T|0)+x,(r.cy/T|0)+y)===1){const px=((r.cx/T|0)+x)*T,py=((r.cy/T|0)+y)*T;R(g,c,px,py,T,T);if(Math.abs(x)===3||Math.abs(y)===2)R(g,mix(c,'#ffd08a',.35),px+(x===-3?2:x===3?12:0),py+(y===-2?2:y===2?12:0),Math.abs(x)===3?2:T,Math.abs(y)===2?2:T)}}
  }
  for(const l of W.lamps)g.drawImage(S.lamp,l.x-4,l.y-9);
  // faixa de porta
  for(const r of W.rooms)for(const d of r.doors)for(const[x,y]of d)if(tileAt(x,y)===1){g.globalAlpha=.5;R(g,ZONES[W.zone].ac,x*T+1,y*T+7,14,2);g.globalAlpha=1}
}
// marcas permanentes no chão
function splat(x,y,c,n=6,s=9){const g=W&&W.bx;if(!g)return;g.globalAlpha=.55;for(let i=0;i<n;i++){const a=rnd(TAU),d=rnd(s),px=Math.round(x+Math.cos(a)*d),py=Math.round(y+Math.sin(a)*d*.8);if(isWall(tileAt(px>>4,py>>4)))continue;const r=ri(1,3);g.fillStyle=mix(c,'#1a0a14',rnd(.25,.6));g.fillRect(px,py,r+1,r)}g.globalAlpha=1}
function scorch(x,y,r){const g=W&&W.bx;if(!g)return;g.fillStyle='rgba(8,4,8,.32)';for(let i=0;i<r*1.6;i++){const a=rnd(TAU),d=rnd(r*.8);const px=x+Math.cos(a)*d|0,py=y+Math.sin(a)*d*.8|0;if(!isWall(tileAt(px>>4,py>>4)))g.fillRect(px,py,3,2)}}
// vestiário (base)
function genHub(){
  W=newW(26,20);W.corr=[];W.zone=0;W.hub=true;W.obj='hub';
  const r={gx:0,gy:0,x:4,y:5,w:18,h:10,doors:[],nb:[],id:1,type:'hub',seen:true,clear:true};carve(4,5,18,10,1);W.rooms.push(r);r.cx=(r.x+r.w/2)*T;r.cy=(r.y+r.h/2)*T;
  for(const x of[6,10,14,18])W.lamps.push({x:x*T+8,y:5*T-4,r:70,ph:rnd(9)});W.start=r;finish();return W;
}
