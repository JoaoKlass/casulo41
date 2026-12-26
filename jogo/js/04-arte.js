'use strict';
// ===== toda a arte é desenhada aqui, pixel a pixel =====
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
const rgba=(h,a)=>{h=hex(h);return `rgba(${h[0]},${h[1]},${h[2]},${a})`};
const ramp=c=>[mix(c,'#120a1c',.62),mix(c,'#1c1230',.32),c,mix(c,'#fff3d0',.32),mix(c,'#ffffff',.66)];
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const BAY=[[0,.5],[.75,.25]];
function blob(g,cx,cy,rx,ry,c,o=0){ // esfera sombreada com pontilhado
  const p=Array.isArray(c)?c:ramp(c);
  for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
    const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;if(d>1)continue;
    const l=(-nx*.5-ny*.72+Math.sqrt(1-d)*.55)*.5+.42+o+(BAY[y&1][x&1]-.37)*.12;
    g.fillStyle=p[clamp(Math.floor(l*4.4),0,4)];g.fillRect(x,y,1,1);
  }
}
function line(g,c,x0,y0,x1,y1,w=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)),w,w)}
function outline(c,col='#0a0710'){
  const o=cv(c.width+2,c.height+2),g=o.getContext('2d');
  for(const[a,b]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(c,a,b);
  g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);
  g.globalCompositeOperation='source-over';g.drawImage(c,1,1);return o;
}
function tint(c,col){const o=cv(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o}
function mk(w,h,f,ol){const c=cv(w,h);f(c.getContext('2d'));const o=ol===0?c:outline(c,ol);o.white=tint(o,'#ffffff');o.ice=tint(o,'#a8ecff');return o}
const frames=(n,w,h,f,ol)=>Array.from({length:n},(_,i)=>mk(w,h,g=>f(g,i),ol));
const S={},ICON={},GLOW={};

function soldier(g,i,back,c){
  const L=[0,1,0,-1][i],bob=i%2;
  const y=bob?0:1;
  R(g,c.boot,4,14-(L>0?1:0),3,3-(L>0?1:0)+0);R(g,c.boot,8,14-(L<0?1:0),3,3-(L<0?1:0));
  R(g,c.d,4,12,3,2);R(g,c.d,8,12,3,2);
  R(g,c.m,3,8+y,9,5);R(g,c.l,3,8+y,9,1);R(g,c.d,3,12,9,1);R(g,c.belt,3,11+y,9,1);
  if(back){R(g,c.d,4,7+y,7,5);R(g,c.m,5,8+y,5,3);R(g,c.vis,6,9+y,1,1);R(g,c.vis,8,9+y,1,1)}
  else{R(g,c.belt,5,9+y,2,2);R(g,c.l,9,9+y,2,1)}
  blob(g,7.5,4.6+y,5.4,4.9,c.helm);
  if(!back){R(g,'#10131c',6,3+y,7,4);R(g,c.vis,7,4+y,6,2);R(g,c.vis2,10,4+y,2,1);if(c.crack){line(g,'#10131c',8,3+y,10,6+y)}}
  else{R(g,mix(c.helmC,'#000000',.45),4,5+y,7,1)}
  if(c.root){line(g,c.root,1,12,4,7);line(g,c.root,13,13,11,8);line(g,c.root,3,2+y,6,0+y)}
}
const SOLD=(m,h,v,b,ex)=>Object.assign({m,d:mix(m,'#0a0a18',.45),l:mix(m,'#ffffff',.25),helm:ramp(h),helmC:h,vis:v,vis2:'#ffffff',belt:b,boot:'#2a2230'},ex);

function buildArt(){
  const hero=SOLD('#4f7a63','#7d9a86','#5af0e0','#e2843a');
  S.hero=frames(4,15,17,(g,i)=>soldier(g,i,false,hero));S.heroB=frames(4,15,17,(g,i)=>soldier(g,i,true,hero));
  const cl=SOLD('#6b5560','#8f8a90','#ff4a4a','#3a3038',{crack:1});
  S.clone=frames(4,15,17,(g,i)=>soldier(g,i,false,cl));S.cloneB=frames(4,15,17,(g,i)=>soldier(g,i,true,cl));
  // --- bichos ---
  const vA=ramp('#7fae3e'),vB=ramp('#5a8a3a');
  S.larva=frames(4,18,13,(g,i)=>{const s=[0,1,2,1][i];blob(g,4,8-s*.5,3.6,3.8,vB);blob(g,8,7+s*.6,4.2,4.6,vA);blob(g,12.4,7-s*.3,4.6,4.8,vA,.05);
    R(g,'#ffe04a',13,5,2,2);R(g,'#1a0a10',14,6,1,1);R(g,'#ffe04a',16,6,1,2);R(g,'#f3ead0',15,10,1,2);R(g,'#f3ead0',12,10+(i%2),1,2);for(let k=0;k<4;k++)R(g,'#33491f',3+k*3,11+((k+i)%2),1,1)});
  S.cuspidor=frames(4,18,18,(g,i)=>{const s=[0,1,1,0][i];R(g,'#4a2a5a',4,14,2,3-(i%2));R(g,'#4a2a5a',12,14,2,2+(i%2));blob(g,9,10-s*.4,7.6,6.6+s*.4,'#9a5ab8');blob(g,9,3,2.8,3,'#c884e0');R(g,'#2a0f30',8,1,2,2);
    blob(g,4.5,11,2.2,2.2,'#b8ff5a',.1);blob(g,13.5,11,2.2,2.2,'#b8ff5a',.1);R(g,'#fff',6,7,2,2);R(g,'#fff',10,7,2,2);R(g,'#180818',7,8,1,1);R(g,'#180818',10,8,1,1)});
  S.enxame=frames(2,11,9,(g,i)=>{g.globalAlpha=.75;if(i){R(g,'#e8f6ff',1,0,3,3);R(g,'#e8f6ff',7,0,3,3)}else{R(g,'#e8f6ff',0,3,4,1);R(g,'#e8f6ff',7,3,4,1)}g.globalAlpha=1;blob(g,5.5,5.5,3,3,'#e0783a');R(g,'#ffef8a',6,4,1,2);R(g,'#ffef8a',8,4,1,2);R(g,'#5a2412',4,6,1,2)});
  S.bomba=frames(4,17,17,(g,i)=>{const s=[0,1,2,1][i];R(g,'#5a2030',4,14,2,3-(i%2));R(g,'#5a2030',10,14,2,2+(i%2));blob(g,8.5,9,6.6+s*.35,6.4+s*.35,'#e0483a');blob(g,8.5,9.6,3+s*.5,2.8+s*.5,'#ffd24a',.25);R(g,'#ffe',4,4,2,2);R(g,'#ffe',11,4,2,2);R(g,'#200',5,5,1,1);R(g,'#200',11,5,1,1);line(g,'#8a5a3a',8,3,10,0)});
  S.touro=frames(4,26,19,(g,i)=>{const L=i%2;for(const x of[4,10,16])R(g,'#2c2436',x,14+((x+i)%2),3,4);blob(g,10,9,9.4,7,'#58608a');R(g,'#20223a',9,2,1,13);R(g,'#20223a',3,8,13,1);blob(g,19,10,5,5,'#7078a4');R(g,'#ff5a3a',20,8,2,2);R(g,'#ffd0a0',21,8,1,1);line(g,'#f3e6c4',22,7,25,2+L,2);line(g,'#f3e6c4',19,5,21,1,1)});
  S.flor=frames(4,24,24,(g,i)=>{const a0=i*.2;for(let k=0;k<7;k++){const a=a0+k/7*TAU;blob(g,12+Math.cos(a)*7.4,12+Math.sin(a)*7.2,3.9,3.9,k%2?'#e84a94':'#c43a86')}blob(g,12,12,5.6,5.6,'#4a1f4a');blob(g,12,12,3.6,3.6,'#ffe27a',.1);R(g,'#2a0a20',11,11,2,3)});
  S.drone=frames(2,19,14,(g,i)=>{R(g,'#9aa6b4',i?0:2,1,i?19:15,1);R(g,'#5a6472',9,1,1,4);blob(g,9.5,8,7.4,4.8,'#7c8794');R(g,'#2a303a',4,8,11,3);R(g,'#ff4030',8,8,4,3);R(g,'#ffd0c0',9,8,1,1);R(g,'#d8892e',2,6,2,2);R(g,'#d8892e',15,6,2,2)});
  S.escudeiro=frames(4,19,21,(g,i)=>{const L=i%2;R(g,'#2a2226',4,16-L,4,5);R(g,'#2a2226',11,15+L,4,5);R(g,'#8a5a3a',3,7,13,10);R(g,'#b07a4a',3,7,13,2);R(g,'#5e3a28',3,14,13,3);R(g,'#ffb040',8,10,3,3);blob(g,9.5,4,4.6,4,'#a0714e');R(g,'#1a1010',7,3,7,2);R(g,'#ffcf4a',11,3,2,2)});
  S.escudo=mk(6,20,g=>{R(g,'#c8d2dc',1,0,4,20);R(g,'#8894a2',1,2,2,16);R(g,'#ffb040',3,8,2,4);R(g,'#5a6472',0,4,1,12)});
  S.morteiro=frames(2,22,19,(g,i)=>{for(let k=0;k<5;k++)R(g,k%2^i?'#1c181c':'#3a3238',1+k*4,14,4,5);R(g,'#7a4a38',2,8,18,7);R(g,'#a0664a',2,8,18,2);blob(g,11,7,6,5,'#945640');R(g,'#2a1c1c',9,0,5,6);R(g,'#ff8038',10,0,3,2);R(g,'#ffcf4a',15,9,2,2)});
  S.bruto=frames(4,31,29,(g,i)=>{const L=[0,1,0,-1][i];R(g,'#2a1420',8,22-(L>0),5,6);R(g,'#2a1420',18,22-(L<0),5,6);blob(g,15.5,13,10.4,10,'#9a3a4e');blob(g,4.8,15+L,4.6,6.6,'#b04a5a');blob(g,26.2,15-L,4.6,6.6,'#b04a5a');blob(g,5,21+L,4,3.6,'#5a2434');blob(g,26,21-L,4,3.6,'#5a2434');blob(g,15.5,7,5.6,5,'#c0606a');R(g,'#ffe04a',13,6,2,2);R(g,'#ffe04a',17,6,2,2);R(g,'#2a0a12',13,10,6,1);for(let k=0;k<3;k++)R(g,'#ff9a7a',11+k*4,15,2,2)});
  S.fantasma=frames(4,17,21,(g,i)=>{blob(g,8.5,7,6.6,6.6,'#9fd4f0');for(let y=8;y<20;y++){const w=6.4-(y-8)*.28,o=Math.sin(y*.6+i*TAU/4)*1.4;g.globalAlpha=1-(y-8)/15;R(g,y%3?'#7ab6dc':'#5a92c0',Math.round(8.5-w+o),y,Math.round(w*2),1)}g.globalAlpha=1;R(g,'#0a1430',4,6,3,4);R(g,'#0a1430',10,6,3,4);R(g,'#ff6a8a',5,7,1,2);R(g,'#ff6a8a',11,7,1,2);R(g,'#0a1430',7,12,3,2)},'#122238');
  S.atirador=frames(4,17,23,(g,i)=>{const L=i%2;line(g,'#3a4a62',8,13,2,22-L);line(g,'#3a4a62',9,13,14,21+L);line(g,'#2a3850',8,13,8,22);blob(g,8.5,8,5.4,6,'#5f82a8');R(g,'#0f1a2a',4,5,11,5);R(g,'#ff3a5a',9,6,4,3);R(g,'#ffd0d8',11,6,1,1);R(g,'#b8d8f0',5,1,2,3)});
  S.curandeiro=frames(4,18,20,(g,i)=>{blob(g,9,7,8,6.6,'#6ae0c0');for(let k=0;k<5;k++)line(g,'#3aa890',3+k*3,12,3+k*3+Math.round(Math.sin(i*TAU/4+k)*1.4),18);R(g,'#f0fff8',8,3,2,8);R(g,'#f0fff8',5,6,8,2)});
  S.mae=frames(4,28,24,(g,i)=>{const s=[0,.6,1,.6][i];for(const x of[4,10,17,22])R(g,'#3a1a2a',x,19+((x+i)%2),2,4);blob(g,14,12,12.6+s*.5,9.6+s*.4,'#c0586a');for(const[x,y]of[[8,9],[14,7],[19,11],[11,15],[17,16]])blob(g,x,y,2.6+s*.4,2.6+s*.4,'#ffd88a',.1);R(g,'#1a0810',22,8,3,3);R(g,'#fff06a',23,9,1,1)});
  // --- chefes ---
  S.matriarca=frames(4,66,50,(g,i)=>{const s=[0,1,2,1][i]*.8;for(let k=0;k<5;k++){const y=40+((k+i)%2)*2;R(g,'#2f4420',14+k*8,y,3,7)}
    blob(g,16,25-s*.4,15,17,'#5a7a34');blob(g,31,24+s*.5,16,19,'#6e9440');blob(g,45,25-s*.3,13,16,'#84ac48');
    for(const[x,y,r]of[[12,18,4],[20,30,5],[29,14,5],[34,30,5.5],[25,24,3],[43,16,4]])blob(g,x,y,r+s*.25,r+s*.25,'#ffcf6a',.12);
    blob(g,55,27,9.6,10,'#a4c85a');R(g,'#fff27a',56,21,4,4);R(g,'#fff27a',61,23,3,4);R(g,'#200a10',58,23,2,2);R(g,'#200a10',62,25,1,2);R(g,'#3a1020',55,31,9,3);for(let k=0;k<4;k++)R(g,'#f8efd0',55+k*2,31+(k%2),1,3);
    for(let k=0;k<5;k++)R(g,'#e2643a',49+k*3,16-(k%2)*3,2,4)});
  S.petala=mk(20,36,g=>{blob(g,10,16,9,16,'#e0468e');R(g,'#ffb0d4',9,6,2,22);R(g,'#8a1f5a',9,28,2,7)});
  S.florada=frames(4,46,46,(g,i)=>{const s=[0,1,2,1][i]*.5;blob(g,23,23,21,21,'#5a2460');for(let k=0;k<14;k++){const a=k/14*TAU+i*.05;blob(g,23+Math.cos(a)*17,23+Math.sin(a)*17,3,3,'#ffd24a')}blob(g,23,23,12+s,12+s,'#ffe9b0');blob(g,23,23,7+s,8+s,'#c02a6a');R(g,'#1a0412',21,17,4,12);R(g,'#fff',19,18,2,3)});
  S.bigorna=frames(2,62,48,(g,i)=>{for(const x of[2,46]){R(g,'#1c1618',x,8,14,38);for(let k=0;k<7;k++)R(g,(k+i)%2?'#3e3236':'#584a4e',x+1,9+k*5,12,4)}R(g,'#8a4a34',12,6,38,36);R(g,'#b8684a',12,6,38,4);R(g,'#5a2e24',12,36,38,6);R(g,'#ffc02e',14,12,34,3);for(let k=0;k<6;k++)R(g,'#2a1814',15+k*6,12,3,3);blob(g,31,25,12,11,'#a05a40');R(g,'#2a1814',18,38,26,3);for(const x of[16,44])for(const y of[18,32])R(g,'#ffd89a',x,y,2,2)});
  S.bigolho=mk(18,18,g=>{blob(g,9,9,8.6,8.6,'#4a3034');blob(g,9,9,5.4,5.4,'#ff7a2e',.15);R(g,'#fff4c0',10,7,3,4)});
  const masc=(c,f)=>mk(28,34,g=>{blob(g,14,15,13,14.6,c);for(let y=24;y<34;y++){const w=10-(y-24);R(g,mix(c,'#101830',.5),14-w,y,w*2,1)}f(g)});
  S.coro=[masc('#e8f2fa',g=>{R(g,'#101830',5,11,6,4);R(g,'#101830',17,11,6,4);R(g,'#7af0ff',7,12,2,2);R(g,'#7af0ff',19,12,2,2);R(g,'#101830',8,22,12,2);R(g,'#101830',7,20,2,2);R(g,'#101830',19,20,2,2)}),
    masc('#b8c8f0',g=>{R(g,'#101830',5,12,6,3);R(g,'#101830',17,12,6,3);R(g,'#8a9aff',6,13,2,1);R(g,'#8a9aff',20,13,2,1);R(g,'#5a7aff',7,15,2,9);R(g,'#5a7aff',19,15,2,9);blob(g,14,23,3.4,4,'#101830')}),
    masc('#f0c8d0',g=>{line(g,'#101830',4,9,11,13,2);line(g,'#101830',23,9,17,13,2);R(g,'#ff4a5a',7,13,4,3);R(g,'#ff4a5a',17,13,4,3);R(g,'#101830',7,20,14,5);for(let k=0;k<5;k++)R(g,'#fff',8+k*3,20,1,3)})];
  const first=SOLD('#5a2434','#6a5058','#ff2e48','#2a1018',{root:'#ff5070',crack:1});
  const big=(f)=>{const c=cv(f.width*1.5|0,f.height*1.5|0),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(f,0,0,c.width,c.height);c.white=tint(c,'#fff');c.ice=c;return c};
  S.primeiro=frames(4,15,17,(g,i)=>soldier(g,i,false,first)).map(big);S.primeiroB=frames(4,15,17,(g,i)=>soldier(g,i,true,first)).map(big);
  S.coracao=frames(4,60,60,(g,i)=>{const s=[0,1.6,.6,0][i];for(let k=0;k<12;k++){const a=k/12*TAU;line(g,k%2?'#7a1a34':'#a02a48',30+Math.cos(a)*18,30+Math.sin(a)*18,30+Math.cos(a+.3)*29,30+Math.sin(a+.3)*29,2)}blob(g,30,30,21+s,21+s,'#c02244');blob(g,22,24,9+s*.6,9+s*.6,'#e8486a');blob(g,38,24,9+s*.6,9+s*.6,'#e8486a');blob(g,30,34,7+s,8+s,'#ffd8b0',.15);line(g,'#6a0f28',30,12,30,24,2);line(g,'#6a0f28',30,44,24,50,2)});
  // --- armas ---
  const gun=(w,h,f)=>mk(w,h,f);
  S.g={
    pistola:gun(9,6,g=>{R(g,'#aab4c0',0,1,9,2);R(g,'#5a6472',0,3,8,1);R(g,'#6a4a3a',1,3,3,3)}),
    smg:gun(13,7,g=>{R(g,'#58606e',0,1,11,3);R(g,'#8a94a4',0,1,11,1);R(g,'#2e323c',11,2,2,1);R(g,'#ffd44a',4,2,3,1);R(g,'#2e323c',6,4,2,3);R(g,'#3c3038',1,4,2,3)}),
    escopeta:gun(16,6,g=>{R(g,'#7a828e',5,0,11,2);R(g,'#4a505a',5,2,10,1);R(g,'#9a5a32',0,1,5,3);R(g,'#b8743e',8,3,5,2);R(g,'#6a3a20',0,3,3,3)}),
    rifle:gun(17,7,g=>{R(g,'#4a6a54',0,1,10,3);R(g,'#7a9a80',0,1,10,1);R(g,'#aab4c0',10,2,7,1);R(g,'#2e3a34',5,4,2,3);R(g,'#2e3a34',1,4,2,2);R(g,'#9dffb0',5,0,4,1)}),
    magnum:gun(14,8,g=>{R(g,'#d0d6de',3,1,11,3);R(g,'#8a92a0',3,3,10,1);R(g,'#5a4a4a',3,2,4,4);R(g,'#ff7a5c',12,0,1,1);R(g,'#7a3a2a',0,3,3,5)}),
    granada:gun(15,8,g=>{R(g,'#5a7a3a',4,0,11,5);R(g,'#8ab05a',4,0,11,2);R(g,'#22301a',14,1,1,3);blob(g,6,5,3.4,3,'#7a8a4a');R(g,'#4a3a2a',0,2,4,4)}),
    serra:gun(16,9,g=>{R(g,'#7a7f8a',0,3,9,3);R(g,'#4a3a3a',1,6,3,3);blob(g,11,4.5,4.4,4.4,'#cfe0ee');R(g,'#4a5a6a',10,4,2,2)}),
    chama:gun(17,8,g=>{R(g,'#8a3a2a',0,2,9,4);R(g,'#c85a3a',0,2,9,1);R(g,'#5a5a62',9,3,7,2);R(g,'#ffb040',16,2,1,4);blob(g,4,6,3,2,'#ffb040')}),
    arco:gun(16,8,g=>{R(g,'#3a4a62',0,2,9,4);R(g,'#7ae8ff',2,3,5,1);R(g,'#c8d8e8',9,1,6,1);R(g,'#c8d8e8',9,6,6,1);R(g,'#7ae8ff',11,3,2,2);R(g,'#7ae8ff',15,1,1,6)}),
    laser:gun(17,7,g=>{R(g,'#e8e0f0',0,1,11,3);R(g,'#a088b8',0,3,11,2);R(g,'#ff5ad0',3,2,6,1);R(g,'#ff5ad0',11,2,6,1);R(g,'#5a4a6a',1,5,3,2)}),
    missil:gun(18,9,g=>{R(g,'#6a7a4a',0,1,16,6);R(g,'#92a468',0,1,16,2);R(g,'#2a301c',15,1,2,6);R(g,'#ff6a4a',13,2,2,1);R(g,'#ff6a4a',13,5,2,1);R(g,'#3a3a2a',5,7,3,2)}),
    lamina:gun(18,5,g=>{R(g,'#4a5a62',0,1,5,3);R(g,'#ffffff',5,2,12,1);R(g,'#8affea',5,1,11,1);R(g,'#3ad0b8',5,3,11,1)}),
    rail:gun(21,7,g=>{R(g,'#dfe8f4',0,1,9,4);R(g,'#8fb4ff',9,1,12,1);R(g,'#8fb4ff',9,4,12,1);R(g,'#5a6a8a',9,2,10,2);R(g,'#3a4a6a',2,5,3,2)}),
    buraco:gun(17,11,g=>{R(g,'#4a3a6a',0,3,8,5);R(g,'#7a62a8',0,3,8,2);blob(g,11.5,5.5,5,5,'#2a1448');blob(g,11.5,5.5,2.4,2.4,'#d8b8ff',.3);R(g,'#c0a0f0',15,1,2,2);R(g,'#c0a0f0',15,8,2,2)})
  };
  // --- objetos ---
  S.coin=frames(4,7,7,(g,i)=>{const w=[3,2.2,1,2.2][i];blob(g,3.5,3.5,w,3,'#ffc83a',.08)});
  S.gem=mk(6,8,g=>{for(let y=0;y<8;y++){const w=y<4?y+.5:7.5-y;R(g,y<3?'#d8fff4':y<6?'#4af0c0':'#1a9a80',Math.round(3-w/1.4),y,Math.max(1,Math.round(w*1.4)),1)}});
  S.heartP=mk(11,10,g=>{blob(g,3.4,3.4,3.2,3.2,'#ff4a5e');blob(g,7.6,3.4,3.2,3.2,'#ff4a5e');for(let y=4;y<10;y++)R(g,'#d02a48',y-3.5|0,y,11-2*(y-3.5|0),1);R(g,'#ffd0d4',2,2,2,1)});
  S.ammo=mk(12,10,g=>{R(g,'#5a7a3a',0,2,12,8);R(g,'#86a858',0,2,12,2);R(g,'#ffd44a',3,5,1,4);R(g,'#ffd44a',5,5,1,4);R(g,'#ffd44a',7,5,1,4);R(g,'#33451f',3,0,6,2)});
  S.core=frames(4,12,14,(g,i)=>{const s=[0,.5,1,.5][i];for(let y=0;y<14;y++){const w=y<7?y*.8+.8:(14-y)*.8;R(g,y<5?'#fff0b8':y<9?'#ff8a3a':'#c0402a',Math.round(6-w),y,Math.round(w*2),1)}blob(g,6,7,2+s,2.4+s,'#ffffff')});
  const chest=(c,op)=>mk(20,17,g=>{const p=ramp(c);if(op){R(g,p[1],1,0,18,5);R(g,'#1a0f14',2,4,16,5);R(g,p[2],1,8,18,9)}else{R(g,p[2],1,3,18,14);R(g,p[3],1,3,18,3);R(g,p[1],1,8,18,1)}R(g,p[0],1,15,18,2);R(g,'#3a2a1a',4,op?8:3,2,op?9:14);R(g,'#3a2a1a',14,op?8:3,2,op?9:14);if(!op){R(g,'#ffe9a0',8,7,4,5);R(g,'#3a2010',9,9,2,2)}});
  S.chest=RAR.map((r,i)=>[chest(['#9a6a42','#3a7ac0','#8a42b8','#e09a24'][i],0),chest(['#9a6a42','#3a7ac0','#8a42b8','#e09a24'][i],1)]);
  S.crate=mk(16,16,g=>{R(g,'#8a6440',0,0,16,16);R(g,'#b08454',0,0,16,3);R(g,'#5e4028',0,13,16,3);R(g,'#5e4028',0,3,2,10);R(g,'#5e4028',14,3,2,10);line(g,'#6e4c30',3,4,12,12);line(g,'#6e4c30',12,4,3,12)},0);
  S.barrel=mk(14,18,g=>{blob(g,7,4,6.6,3.6,'#e85a4a');R(g,'#c0342e',0,4,14,11);R(g,'#e85a4a',2,4,3,11);R(g,'#7a1a1e',11,4,3,11);blob(g,7,14,6.6,3.6,'#a82a28',-.1);R(g,'#ffd23a',3,7,8,5);R(g,'#2a0a0a',6,8,2,2);R(g,'#2a0a0a',6,11,2,1)});
  S.key=mk(14,9,g=>{blob(g,4,4.5,4,4,'#ffd84a');R(g,'#6a4a10',3,4,2,2);R(g,'#ffd84a',7,4,7,2);R(g,'#ffd84a',10,6,1,2);R(g,'#ffd84a',12,6,1,3)});
  S.frag=frames(4,11,13,(g,i)=>{R(g,'#f4ead0',1,1,9,11);R(g,'#c8b48a',1,10,9,2);for(let k=0;k<3;k++)R(g,'#8a6a5a',3,3+k*2,[5,4,5,3][(k+i)%4],1);R(g,'#ff9ab8',7,8,2,2)},'#4a2a4a');
  S.nest=frames(4,34,28,(g,i)=>{const s=[0,.8,1.4,.8][i];blob(g,17,20,16,8,'#3a2a34');blob(g,17,14,11+s,11+s*.6,'#a03a5a');for(const[x,y]of[[11,12],[20,9],[22,17],[14,19]])blob(g,x,y,3+s*.4,3+s*.4,'#ffb86a',.15);R(g,'#1a0610',15,12,4,6)});
  const gen=on=>mk(24,30,g=>{R(g,'#3a4454',1,22,22,8);R(g,'#5a6678',1,22,22,2);R(g,'#4a5668',4,6,16,17);R(g,'#7a8698',4,6,16,2);R(g,on?'#7dffb0':'#5a2a2a',7,10,10,9);R(g,on?'#e8fff0':'#ff5a4a',10,13,4,3);R(g,'#c8a03a',9,0,2,6);R(g,'#c8a03a',13,0,2,6);if(on)R(g,'#d8fff0',8,1,8,1)});
  S.gen=[gen(0),gen(1)];
  S.altar=mk(26,30,g=>{R(g,'#4a4258',3,20,20,10);R(g,'#6e6484',3,20,20,2);R(g,'#5a5070',6,14,14,7);blob(g,13,9,7.6,8,'#8a62c0');R(g,'#ffe27a',10,7,2,3);R(g,'#ffe27a',14,7,2,3);R(g,'#2a1438',10,12,6,2)});
  S.loja=mk(30,38,g=>{R(g,'#c0483a',0,2,30,34);R(g,'#e87a5a',0,2,30,3);R(g,'#7a2a2a',0,32,30,6);R(g,'#1a2a3a',3,8,17,20);for(let y=0;y<3;y++)for(let x=0;x<3;x++)R(g,['#ffd44a','#7af0ff','#a8ff5a','#ff8ac4'][(x+y*2)%4],5+x*5,10+y*6,3,4);R(g,'#ffe9b0',22,9,6,5);R(g,'#2a1a1a',23,17,4,1);R(g,'#3a1a1a',4,29,14,2)});
  S.ped=mk(20,12,g=>{R(g,'#4a5264',1,3,18,9);R(g,'#76819a',1,3,18,2);R(g,'#333a4a',1,10,18,2);R(g,'#5a6478',4,0,12,3)});
  S.lift=mk(44,40,g=>{R(g,'#2a303c',0,0,44,40);R(g,'#4a5464',2,2,40,36);R(g,'#333a48',5,5,34,30);for(let k=0;k<11;k++)R(g,k%2?'#ffc83a':'#1a1c22',k*4,0,4,2),R(g,k%2?'#ffc83a':'#1a1c22',k*4,38,4,2);line(g,'#6a7688',10,20,33,20,2);line(g,'#6a7688',21,9,21,31,2)});
  S.pod=[0,1].map(b=>mk(20,32,g=>{R(g,'#4a5a6e',1,0,18,32);R(g,'#76889e',1,0,18,2);R(g,b?'#1a2028':'#2a6a72',4,4,12,22);if(!b){R(g,'#4ab0b0',4,4,3,22);g.globalAlpha=.85;blob(g,10,10,3.6,3.6,'#7d9a86');R(g,'#4f7a63',7,13,6,9);g.globalAlpha=1}else{line(g,'#a8c0d0',5,6,10,15);line(g,'#a8c0d0',14,9,10,15)}R(g,b?'#ff4a4a':'#7dffb0',9,28,2,2)}));
  S.term=mk(26,28,g=>{R(g,'#3a4556',1,14,24,14);R(g,'#5a6a80',1,14,24,2);R(g,'#2a323e',2,0,22,15);R(g,'#0f3a3a',4,2,18,10);for(let k=0;k<4;k++)R(g,'#5affd0',5,3+k*2,[12,8,14,6][k],1)});
  S.locker=mk(34,34,g=>{for(let k=0;k<3;k++){R(g,'#56705e',k*11+1,0,10,34);R(g,'#7d9a86',k*11+1,0,10,2);R(g,'#33453a',k*11+3,5,6,1);R(g,'#33453a',k*11+3,7,6,1);R(g,'#ffd44a',k*11+8,17,2,3)}});
  S.board=mk(34,26,g=>{R(g,'#6a4a34',0,0,34,26);R(g,'#c09a6a',2,2,30,20);R(g,'#f4ead0',4,4,8,10);R(g,'#f4ead0',14,5,7,8);R(g,'#ffd0a0',23,4,7,11);R(g,'#e2483a',7,3,2,2);R(g,'#e2483a',17,4,2,2);R(g,'#e2483a',26,3,2,2);for(let k=0;k<3;k++)R(g,'#8a7a6a',5,7+k*2,6,1)});
  S.shelf=mk(30,34,g=>{R(g,'#5a3f34',0,0,30,34);for(let y=0;y<3;y++){R(g,'#241814',2,2+y*11,26,9);for(let x=0;x<8;x++)R(g,['#c04a4a','#4a8ac0','#d8b04a','#6ab07a','#a870c0'][(x*3+y)%5],3+x*3,4+y*11+(x+y)%2,2,7-(x+y)%2)}});
  S.lamp=mk(6,9,g=>{R(g,'#4a5464',1,0,4,3);R(g,'#fff0c8',1,3,4,4);R(g,'#ffb45a',2,7,2,2)});
  S.corpse=mk(16,9,g=>{blob(g,3.5,4.5,3.4,3.4,'#7d8a86');R(g,'#3f5a4e',6,3,8,4);R(g,'#2a2230',13,3,3,2);R(g,'#2a2230',13,6,3,2)});
  for(let k=0;k<4;k++)S['debris'+k]=mk(10,7,g=>{for(let n=0;n<4;n++)R(g,['#5a6472','#7a828e','#3e4652'][n%3],ri(0,7),ri(0,4),ri(1,3),ri(1,2))},0);
  S.moss=frames(3,14,10,(g,i)=>{for(let n=0;n<16;n++)R(g,pick(['#4a8a4a','#6ab058','#357040']),ri(0,12),ri(0,8),2,1);if(i)R(g,'#ff8ac4',ri(3,9),ri(2,6),2,2)},0);
  S.bola=mk(9,9,g=>blob(g,4.5,4.5,4,4,'#ff5a8a',.1),'#3a0418');
  buildIcons();buildGlow();
}
function buildGlow(){
  for(const c of ['#ffe27a','#ff5a7a','#7ae8ff','#ff8a2e','#a8ff4a','#d36bff','#ffffff','#4fb8ff','#ffb52e','#7dffb0','#ff3a5e','#b9c4cc','#ff5ad0','#b48cff']){GLOW[c]=glow(c)}
}
function glow(c,n=64){if(GLOW[c]&&n===64)return GLOW[c];const o=cv(n,n),g=o.getContext('2d'),r=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);r.addColorStop(0,rgba(c,1));r.addColorStop(.25,rgba(c,.5));r.addColorStop(.6,rgba(c,.13));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,n,n);if(n===64)GLOW[c]=o;return o}
function buildIcons(){
  const I=(id,f)=>{const c=mk(14,14,f);ICON[id]=c},C=Math.cos,Z=Math.sin;
  I('dmg',g=>{blob(g,7,8,5,5,'#ff8a3a');R(g,'#fff',5,5,2,2);line(g,'#ffd44a',9,3,12,0)});
  I('rate',g=>{for(let k=0;k<3;k++){R(g,'#ffd44a',1+k*4,4,3,7);R(g,'#fff0b0',1+k*4,2,3,3);R(g,'#a8702a',1+k*4,10,3,2)}});
  I('hp',g=>g.drawImage(S.heartP,1,2));I('ammo',g=>g.drawImage(S.ammo,0,1));I('xp',g=>{g.drawImage(S.gem,3,2)});
  I('spd',g=>{for(let k=0;k<3;k++){line(g,'#7af0ff',1+k*4,2,5+k*4,7,2);line(g,'#7af0ff',5+k*4,7,1+k*4,12,2)}});
  I('crit',g=>{for(let k=0;k<8;k++)line(g,'#ff4a5e',7,7,7+C(k*TAU/8)*(k%2?4:6),7+Z(k*TAU/8)*(k%2?4:6));R(g,'#fff',6,6,2,2)});
  I('mag',g=>{line(g,'#ff4a5e',2,2,2,8,3);line(g,'#ff4a5e',9,2,9,8,3);R(g,'#ff4a5e',2,8,10,4);R(g,'#fff',2,1,3,3);R(g,'#fff',9,1,3,3)});
  I('kb',g=>{blob(g,9,7,4.6,5.4,'#c89a6a');R(g,'#7af0ff',0,3,4,1);R(g,'#7af0ff',0,7,3,1);R(g,'#7af0ff',0,11,4,1)});
  I('multi',g=>{line(g,'#ffd44a',1,12,12,2,2);line(g,'#ffd44a',1,7,8,1,2);line(g,'#ffd44a',6,13,13,8,2)});
  I('pierce',g=>{R(g,'#8a92a0',5,1,3,12);R(g,'#ffe27a',0,6,14,2);R(g,'#fff',11,5,2,4)});
  I('bounce',g=>{line(g,'#a8ff4a',1,2,7,11,2);line(g,'#a8ff4a',7,11,12,3,2);R(g,'#8a92a0',0,13,14,1)});
  I('burn',g=>{blob(g,7,9,5,4.6,'#ff6a2a');blob(g,7,5,2.8,4.6,'#ff8a2e');blob(g,7,10,2.6,2.8,'#ffe27a',.3)});
  I('ice',g=>{for(let k=0;k<3;k++)line(g,'#a8ecff',7-C(k*TAU/6)*6,7-Z(k*TAU/6)*6,7+C(k*TAU/6)*6,7+Z(k*TAU/6)*6,1);R(g,'#fff',6,6,2,2)});
  I('bolt',g=>{line(g,'#7ae8ff',8,0,4,7,3);line(g,'#ffffff',4,7,9,6,2);line(g,'#7ae8ff',8,6,4,13,2)});
  I('shield',g=>{for(let y=0;y<13;y++){const w=y<6?6:6-(y-6)*.85;R(g,'#4fb8ff',Math.round(7-w),y,Math.round(w*2),1)}R(g,'#d0f0ff',3,2,2,6)});
  I('dash',g=>{R(g,'#5af0e0',5,3,6,2);R(g,'#5af0e0',1,6,11,2);R(g,'#5af0e0',4,9,7,2);R(g,'#fff',11,4,2,6)});
  I('orb',g=>{for(let k=0;k<20;k++)R(g,'#5a6a8a',Math.round(6.5+C(k*TAU/20)*6),Math.round(6.5+Z(k*TAU/20)*6),1,1);blob(g,11,4,3,3,'#e6f3ff');blob(g,6.5,6.5,2,2,'#ffd44a')});
  I('luck',g=>{for(const[x,y]of[[4,4],[10,4],[4,9],[10,9]])blob(g,x,y,3,3,'#5ad06a');line(g,'#2a7a3a',7,7,9,13)});
  I('fury',g=>{blob(g,7,7,6,6,'#ff3a3a');R(g,'#ffe04a',3,5,3,2);R(g,'#ffe04a',8,5,3,2);R(g,'#2a0408',4,9,6,2)});
  I('leech',g=>{line(g,'#ff2a4a',7,0,3,8,2);line(g,'#ff2a4a',7,0,10,8,2);blob(g,7,9,4.4,4.4,'#e01a3a')});
  I('boom',g=>{for(let k=0;k<10;k++)line(g,'#ff8a2e',7,7,7+C(k*TAU/10)*6,7+Z(k*TAU/10)*6,1);blob(g,7,7,3.6,3.6,'#ffe27a',.2)});
  I('drone',g=>{const d=S.drone[0];g.drawImage(d,0,0,d.width,d.height,0,2,14,10)});
  I('home',g=>{for(let k=0;k<14;k++)R(g,'#ffd0a0',Math.round(2+k*.5),Math.round(12-k*.2-Math.sin(k/14*3)*5),2,2);blob(g,11,4,2.6,2.6,'#ff4a5e')});
  I('thorn',g=>{for(let k=0;k<8;k++)line(g,'#d8f0a0',7+C(k*TAU/8)*3,7+Z(k*TAU/8)*3,7+C(k*TAU/8)*7,7+Z(k*TAU/8)*7,1);blob(g,7,7,3.6,3.6,'#5a8a3a')});
  I('rage',g=>{blob(g,7,7,6,4.4,'#ffffff');blob(g,7,7,3,3,'#ff2a3a');R(g,'#200',6,6,2,2);line(g,'#ff2a3a',1,5,4,6)});
  I('heart',g=>{g.drawImage(S.heartP,1,1);R(g,'#ffe27a',6,4,2,6);R(g,'#ffe27a',4,6,6,2)});
  I('glass',g=>{for(let y=0;y<12;y++)R(g,y%3?'#bfe8ff':'#ffffff',3+(y>>2),y,8-(y>>1)+(y>>2)*0,1);line(g,'#4a6a8a',5,1,8,8)});
  I('nova',g=>{for(let k=0;k<28;k++)R(g,'#d36bff',Math.round(6.5+C(k*TAU/28)*6),Math.round(6.5+Z(k*TAU/28)*6),1,1);blob(g,7,7,3.6,3.6,'#ffffff',.2)});
  I('echo',g=>{for(let n=0;n<3;n++){g.globalAlpha=1-n*.3;R(g,'#ffe27a',9-n*4,4,4,6)}g.globalAlpha=1});
  I('combo',g=>{blob(g,5,7,4.6,4.6,'#ff5a9c');blob(g,9.4,7,4.2,4.2,'#4fb8ff');R(g,'#fff',6,5,2,4)});
}
const url=c=>c.url||(c.url=c.toDataURL());
