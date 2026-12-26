'use strict';
// ===== conta: o progresso fica guardado na conta de quem joga =====
const VERSAO=4,NOVIDADES=['Entre com sua conta do Google em Minha conta. Seu progresso vai junto para qualquer celular.','As próximas atualizações entram sozinhas, sem instalar nada de novo.','O jogo funciona sem internet e envia o progresso quando ela volta.'];
const PROV=window.claude&&window.claude.use?'claude':window.firebase&&FIREBASE?'google':'';
const NATIVO=window.App||null; // presente só dentro do app instalado
const NUV={st:PROV==='claude'?'abrindo':PROV==='google'?'fora':'sem',nome:'',email:'',ok:false,em:0,sujo:{},indo:false,tm:0,briga:[],
  base(){try{const b=JSON.parse(localStorage.getItem(CHAVE+'_nuvem'))||{};return b.id===this.id?b:{id:this.id}}catch(e){return{id:this.id}}},
  marcaBase(n,w){const b=this.base();if(w)b[n]=w;else delete b[n];try{localStorage.setItem(CHAVE+'_nuvem',JSON.stringify(b))}catch(e){}},
  async abrir(){
    if(!PROV)return;if(PROV==='google')return GOOGLE.abrir();
    try{const[db,us]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!us)throw 0;this.id=await us.id();if(!this.id)throw 0;this.db=db;await this.sincroniza()}
    catch(e){this.st='falhou';avisaConta()}
  },
  pasta(){return PROV==='google'?'jogadores/'+this.id+'/jogos':'data/users/'+this.id},
  doc(n){return this.db.doc(this.pasta()+'/jogo'+n)},
  // lê a conta e decide, jogo por jogo, quem está mais novo
  async sincroniza(){
    if(!this.db)return PROV==='google'?undefined:this.abrir();if(this.lendo)return;this.lendo=true;
    try{let s=null;for(let i=0;i<6;i++){s=await this.db.collection(this.pasta()).get();if(!(s.metadata&&s.metadata.fromCache))break;await new Promise(r=>setTimeout(r,1500));s=null}
      if(!s)throw 0;const la={};s.docs.forEach(d=>{const v=d.data();if(v&&v.json)la[v.n]=v});
      const b=this.base();this.briga=[];
      for(const n of[1,2,3]){const c=la[n],l=n===SLOT?SV:lerSlot(n),tem=l&&l.seen.intro,w=b[n]||0;
        if(c&&(!tem||(c.when>w&&(l.when||0)<=w)))this.trazer(n,c);
        else if(tem&&(!c||(c.when<=w&&(l.when||0)>w)))this.sujo[n]=1;
        else if(c&&tem&&c.when!==l.when&&c.when>w)this.briga.push({n,c});
        else if(c&&tem)this.marcaBase(n,c.when)}
      this.ok=true;this.st='certo';this.em=Date.now();
    }catch(e){this.st='falhou'}
    this.lendo=false;this.envia();avisaConta();
  },
  trazer(n,c){let s;try{s=arruma(JSON.parse(c.json))}catch(e){return}
    if(n===SLOT&&G.mode!=='title'){this.briga.push({n,c});return} // está jogando: resolve na tela inicial
    try{localStorage.setItem(slotKey(n),JSON.stringify(s))}catch(e){}if(n===SLOT){SV=s;calc();auVol()}this.marcaBase(n,c.when)},
  marca(){if(!PROV)return;this.sujo[SLOT]=1;clearTimeout(this.tm);this.tm=setTimeout(()=>this.envia(),2500)},
  async envia(){ // um envio por vez
    if(!this.ok||this.indo)return false;this.indo=true;let certo=true;
    for(const n of[1,2,3]){if(!this.sujo[n]||this.briga.some(b=>b.n===n))continue;const l=n===SLOT?SV:lerSlot(n);if(!l||!l.seen.intro)continue;delete this.sujo[n];const w=l.when||Date.now();
      try{await this.doc(n).set({n,when:w,lvl:l.char.lvl,json:JSON.stringify(l)});this.marcaBase(n,w);this.em=Date.now();this.st='certo'}catch(e){this.sujo[n]=1;this.st='falhou';certo=false}}
    this.indo=false;if(!certo){clearTimeout(this.tm);this.tm=setTimeout(()=>this.envia(),15000)}else if(Object.keys(this.sujo).some(n=>!this.briga.some(b=>b.n==n))){clearTimeout(this.tm);this.tm=setTimeout(()=>this.envia(),2500)}
    avisaConta();return certo;
  },
  async apaga(n){delete this.sujo[n];this.marcaBase(n,0);this.briga=this.briga.filter(b=>b.n!==n);if(this.db)try{await this.doc(n).delete()}catch(e){}},
  escolhe(daConta){const b=this.briga.shift();if(daConta)this.trazer(b.n,b.c);else{this.marcaBase(b.n,b.c.when);this.sujo[b.n]=1;this.envia()}}
};
// ---------- login com Google ----------
const GOOGLE={
  abrir(){ // o login fica lembrado no aparelho, inclusive sem internet
    if(!this.auth){firebase.initializeApp(FIREBASE);this.auth=firebase.auth();this.auth.languageCode='pt-BR';this.auth.onAuthStateChanged(u=>this.mudou(u))}
  },
  mudou(u){this.u=u;
    if(!u){Object.assign(NUV,{st:'fora',ok:false,db:null,id:null,nome:'',email:'',briga:[]});return avisaConta()}
    Object.assign(NUV,{st:'abrindo',id:u.uid,nome:u.displayName||'',email:u.email||'',db:this.banco()});avisaConta();NUV.sincroniza();
  },
  // banco de dados pela API direta: leve e sem biblioteca extra
  banco(){const raiz=`https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/`;
    const pede=async(cam,o={})=>{const ab=new AbortController(),t=setTimeout(()=>ab.abort(),15000);try{const r=await fetch(raiz+cam,Object.assign({signal:ab.signal,headers:{Authorization:'Bearer '+await this.u.getIdToken(),'Content-Type':'application/json'}},o));if(!r.ok&&r.status!==404)throw Error('conta '+r.status);return r.status===404||r.status===204?{}:await r.json()}finally{clearTimeout(t)}};
    const le=f=>{const o={};for(const k in f||{})o[k]=f[k].integerValue!==undefined?+f[k].integerValue:f[k].stringValue;return o};
    return{collection:c=>({get:async()=>({metadata:{},docs:((await pede(c)).documents||[]).map(d=>({data:()=>le(d.fields)}))})}),
      doc:d=>({set:v=>pede(d,{method:'PATCH',body:JSON.stringify({fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,typeof x==='number'?{integerValue:String(Math.round(x))}:{stringValue:x}]))})}),delete:()=>pede(d,{method:'DELETE'})})}},
  async entrar(){
    if(NATIVO){const r=await fetch('entrar.html',{cache:'no-store'}).catch(()=>{throw{code:'network'}});if(!r.ok)throw{code:'fora-do-ar'};NATIVO.entrar();return} // o Google não aceita login dentro do app: abre o navegador e volta
    const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await this.auth.signInWithPopup(p);
  },
  token(t){this.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t)).then(()=>UI.conta(),()=>{UI.conta('Não deu para entrar. Tente de novo.')})},
  async sair(){ // o progresso já está na conta; este aparelho fica limpo para outra pessoa
    for(const n of[1,2,3]){try{localStorage.removeItem(slotKey(n))}catch(e){}}try{localStorage.removeItem(CHAVE+'_nuvem')}catch(e){}NUV.sujo={};clearTimeout(NUV.tm);loadSave(1);calc();await this.auth.signOut();
  },
  async apagar(){const u=this.u;await u.getIdToken(true);for(const n of[1,2,3])await NUV.doc(n).delete();await u.delete();NUV.sujo={};clearTimeout(NUV.tm);NUV.marcaBase(1,0)}
};
window.recebeToken=t=>GOOGLE.token(t);
const fraseConta=()=>({sem:'Salvo só neste aparelho',fora:'Entre na conta para guardar seu progresso',abrindo:'Procurando seu progresso na conta…',certo:SV.seen.intro?'Progresso guardado na sua conta':'Conta ligada, nenhum jogo salvo ainda',falhou:'Sem internet: salvando aqui, a conta recebe depois'})[NUV.st];
function avisaConta(){
  const e=$('conta');if(e)e.textContent=fraseConta();
  if(G.mode==='title'&&UI.cur==='titulo'){if(NUV.briga.length)UI.briga();else UI.title()}
  else if(UI.cur==='espera'){if(NUV.briga.length)UI.briga();else UI.title()}
}
Object.assign(UI,{
  briga(){const{n,c}=NUV.briga[0],l=n===SLOT?SV:lerSlot(n);let v;try{v=arruma(JSON.parse(c.json))}catch(e){NUV.escolhe(false);return UI.title()}
    if(!l||!l.seen.intro){NUV.escolhe(true);return UI.title()}
    this.on({c(){NUV.escolhe(true);UI.title()},l(){NUV.escolhe(false);UI.title()}});
    this.show(`<div class="painel"><h2>Qual progresso vale?</h2><p>O jogo ${n} está diferente na conta e neste aparelho. O outro será substituído.</p><button class="b opcao" data-a="c" style="--c:#ffc83a"><b>O da conta</b><small>${onde(v)}${v.when?' · salvo '+quando(v.when):''}</small></button><button class="b opcao" data-a="l" style="--c:#ff7a3a"><b>O deste aparelho</b><small>${onde(l)}${l.when?' · salvo '+quando(l.when):''}</small></button></div>`,'briga')},
  espera(){this.on({n(){NUV.semEspera=1;continuar()},v(){UI.title()}});this.show('<div class="painel"><h2>Um instante</h2><p>Estou procurando seu progresso na conta. Se você já jogou antes, espere aparecer.</p><div class="lado"><button class="b fino" data-a="v">Voltar</button><button class="b fino" data-a="n">Começar do zero</button></div></div>','espera')},
  conta(aviso){const g=PROV==='google',on=!!NUV.id;G.mode='title';
    this.on({v(){UI.title()},cod(){UI.codigo()},conv(){convidar()},
      async e(v,b){b.textContent='Abrindo o Google…';try{await GOOGLE.entrar();if(!NATIVO)UI.conta()}catch(e){UI.conta(/closed|cancel/.test(e.code)?'':/network/.test(e.code)?'Sem internet para entrar agora.':e.code==='fora-do-ar'?'O login ainda não está no ar. Seu jogo continua salvo neste aparelho.':'Não deu para entrar. Tente de novo.')}},
      async s(v,b){b.textContent='Sincronizando…';await NUV.sincroniza();if(NUV.briga.length)return UI.briga();if(UI.cur==='conta')UI.conta()},
      async o(v,b){b.textContent='Guardando…';const ok=NUV.ok&&!NUV.briga.length&&await NUV.envia()&&!Object.keys(NUV.sujo).length;if(!ok&&UI.sure!=='o'){UI.sure='o';b.textContent='Há progresso não enviado. Sair mesmo assim?';return}UI.sure=0;await GOOGLE.sair();UI.conta()},
      async x(v,b){if(UI.sure!=='x'){UI.sure='x';b.textContent='Apagar conta e progresso? Toque de novo';return}UI.sure=0;b.textContent='Apagando…';try{await GOOGLE.apagar();UI.conta('Conta apagada. O jogo deste aparelho continua aqui.')}catch(e){UI.conta(/recent/.test(e.code)?'Por segurança, saia, entre de novo e repita.':'Não deu para apagar agora.')}}});
    this.show(`<div class="painel"><h2>Minha conta</h2>${aviso?`<p class="alerta">${esc(aviso)}</p>`:''}${g&&on?`<p><b>${esc(NUV.nome||NUV.email)}</b>${NUV.nome?'<br>'+esc(NUV.email):''}</p>`:''}<p>${!PROV?'Esta versão guarda o progresso só neste aparelho.':g&&!on?'Entre com o Google para guardar seu progresso. Em outro celular, entre com a mesma conta e continue de onde parou. Guardamos só seu nome, e-mail e o progresso do jogo.':g?'Entre com esta mesma conta em qualquer celular para continuar daqui.':'Você entra com a sua conta do Claude. Abra o jogo com a mesma conta em qualquer aparelho e o progresso vem junto.'}</p>
      ${g&&!on?'<button class="b forte" data-a="e">Entrar com Google</button>':PROV?`<p><span id="conta">${fraseConta()}</span>${NUV.em?' · '+quando(NUV.em):''}</p><button class="b" data-a="s">Sincronizar agora</button>`:''}
      ${g?'<button class="b fino" data-a="conv">Mandar o jogo para alguém</button>':''}${g&&on?'<div class="lado"><button class="b fino" data-a="o">Sair da conta</button><button class="b fino" data-a="x">Apagar conta</button></div>':'<button class="b fino" data-a="cod">Trazer ou levar jogo por código</button>'}<button class="b ${g&&!on?'fino':'forte'}" data-a="v">Voltar</button></div>`,'conta')},
  novidades(){this.on({v(){UI.title()}});this.show(`<div class="painel"><h2>Atualizado: versão ${VERSAO}</h2><ul class="lista">${NOVIDADES.map(n=>`<li>${n}</li>`).join('')}</ul><button class="b forte" data-a="v">Jogar</button></div>`,'nov')}
});
function telaCheia(){const d=document,e=d.documentElement;if(d.fullscreenElement){d.exitFullscreen();return}
  Promise.resolve(e.requestFullscreen({navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}
function convidar(){const u=location.origin+location.pathname.replace(/[^/]*$/,'')+'baixar.html',t='Joga Casulo 41 comigo';if(NATIVO)NATIVO.compartilhar(t+': '+u);else if(navigator.share)navigator.share({title:'Casulo 41',text:t,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>UI.conta('Link copiado.'))}
// progresso do app antigo: passa uma vez para o app novo
function herdar(){if(!NATIVO)return;let d;try{d=JSON.parse(NATIVO.antigo()||'null')}catch(e){}if(!d)return;
  for(const k in d)if(/^casulo41(_[23]|_slot)?$/.test(k)&&!localStorage.getItem(k))localStorage.setItem(k,d[k]);NATIVO.herdado();loadSave();calc()}
// ---------- atualização automática e instalação ----------
const ATU={
  abrir(){if(PROV==='claude'||!('serviceWorker'in navigator)||!/^http/.test(location.protocol))return;
    const tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&!this.foi){this.foi=1;location.reload()}});
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{this.r=r;const ve=()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed')this.pronta()})};r.addEventListener('updatefound',ve);if(r.waiting)this.pronta()}).catch(()=>{})},
  pronta(){if(!this.r.waiting||!navigator.serviceWorker.controller)return;this.tem=1;if(G.mode==='title')this.aplica();else toast('Atualização pronta','Entra quando você voltar à tela inicial')},
  aplica(){if(this.tem&&this.r.waiting){this.tem=0;this.r.waiting.postMessage('troca')}},
  busca(){if(this.r)this.r.update().catch(()=>{})}
};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ATU.convite=e;if(G.mode==='title'&&UI.cur==='titulo')UI.title()});
addEventListener('appinstalled',()=>{ATU.convite=null;if(UI.cur==='titulo')UI.title()});
function abreConta(){
  const velho=SV.seen.intro;herdar();if(!velho&&SV.seen.intro)UI.title();ATU.abrir();
  let v=0;try{v=+localStorage.getItem(CHAVE+'_versao')||0;localStorage.setItem(CHAVE+'_versao',VERSAO)}catch(e){}
  if(v<VERSAO&&SV.seen.intro&&!SV.novidade)UI.novidades();
  try{const h=window.claude&&window.claude.hot;h&&h.snapshot&&h.snapshot(()=>{if(G.mode!=='title')saveGame();return{}})}catch(e){}
  NUV.abrir();
}
addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(NUV.tm);NUV.envia()}else{ATU.busca();if(NUV.ok&&G.mode==='title')NUV.sincroniza()}});
addEventListener('online',()=>{NUV.sincroniza();ATU.busca()});
