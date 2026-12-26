from playwright.sync_api import sync_playwright
import base64,os
D={'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}
JS="""([n,kind])=>{const c=cv(108,108),g=c.getContext('2d');
if(kind!=='f'){for(let y=0;y<108;y++)R(g,mix('#8a2236','#2a0c1c',y/108),0,y,108,1);for(let i=0;i<9;i++)R(g,'rgba(20,4,14,.28)',i*13,0,7,108);blob(g,54,50,34,34,ramp('#8a6a68'),-.08);blob(g,54,50,28,28,ramp('#6a4c54'),-.14);for(let k=0;k<12;k++){const a=k/12*TAU;blob(g,54+Math.cos(a)*31,50+Math.sin(a)*31,2,2,'#e8b090')}}
if(kind!=='b'){g.imageSmoothingEnabled=false;const s=S.hero[0],k=3;g.lineCap='round';for(const[cc,l]of[['#8a3018',8],['#ff7a3a',5]]){g.strokeStyle=cc;g.lineWidth=l;g.beginPath();g.moveTo(45,59);g.quadraticCurveTo(34,66,26,58);g.stroke()}g.drawImage(s,30,27,s.width*k,s.height*k);const w=S.g.rifle;g.save();g.translate(48,66);g.rotate(-.25);g.drawImage(w,0,-8,w.width*2,w.height*2);g.restore()}
const o=cv(n,n),q=o.getContext('2d');q.imageSmoothingEnabled=n>=108;q.imageSmoothingQuality='high';if(kind==='i'){q.beginPath();q.roundRect(0,0,n,n,n*.2);q.clip();q.drawImage(c,18,18,72,72,0,0,n,n)}else q.drawImage(c,0,0,n,n);return o.toDataURL().split(',')[1]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page();g.goto('file:///home/claude/jogo/index.html');g.wait_for_timeout(900)
    for d,n in D.items():
        os.makedirs(f'res/mipmap-{d}',exist_ok=True)
        for k,f,m in[('i','icone',n),('b','ic_fundo',n*108//48),('f','ic_frente',n*108//48)]:
            open(f'res/mipmap-{d}/{f}.png','wb').write(base64.b64decode(g.evaluate(JS,[m,k])))
    open('/home/claude/teste/icone.png','wb').write(base64.b64decode(g.evaluate(JS,[432,'i'])));b.close()
