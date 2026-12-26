# monta a pasta do site e o arquivo que faz o jogo funcionar sem internet
import os,shutil,hashlib,json
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));J=RAIZ+'/jogo';S=RAIZ+'/site'
os.makedirs(S,exist_ok=True)
for n in os.listdir(S):
    if n!='.git':(shutil.rmtree if os.path.isdir(f'{S}/{n}') else os.remove)(f'{S}/{n}')
shutil.copytree(J,S,dirs_exist_ok=True);open(S+'/.nojekyll','w').close()
apk=RAIZ+'/app/Casulo41.apk'
arq=[];h=hashlib.sha256()
for d,_,f in sorted(os.walk(J)):
    for n in sorted(f):
        p=os.path.relpath(os.path.join(d,n),J)
        if p in('baixar.html','entrar.html'):continue
        arq.append(p)
for p in sorted(arq):h.update(p.encode()+open(f'{J}/{p}','rb').read())
v=h.hexdigest()[:12]
open(S+'/sw.js','w').write("""const V='casulo41-%s',A=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('casulo41-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='troca')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\\/(baixar|entrar)\\.html$|\\.apk$/.test(u.pathname))return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
"""%(v,json.dumps(['./']+[a for a in sorted(arq) if a!='index.html'])))
if os.path.exists(apk):shutil.copy(apk,S+'/Casulo41.apk')
print(v,len(arq))
