'use strict';
// ===== dados do jogo: armas, melhorias, setores, conquistas =====
const RAR=[{n:'Comum',c:'#b9c4cc',m:1},{n:'Raro',c:'#4fb8ff',m:1.35},{n:'Épico',c:'#d36bff',m:1.8},{n:'Lendário',c:'#ffb52e',m:2.5}];
const WEP={
  pistola:{n:'Pistola de serviço',d:'Munição infinita. Nunca te abandona.',dmg:11,rate:4.6,spd:330,spread:.04,cnt:1,ammo:Infinity,kind:'b',snd:'pistola',col:'#ffe27a',rec:2,sh:.6,cost:0},
  smg:{n:'Vespa',d:'Uma nuvem de chumbo.',dmg:7,rate:12.5,spd:350,spread:.13,cnt:1,ammo:260,kind:'b',snd:'smg',col:'#ffd44a',rec:1.4,sh:.5,cost:25},
  escopeta:{n:'Trovão',d:'De perto, resolve qualquer conversa.',dmg:9,rate:1.7,spd:320,spread:.3,cnt:8,ammo:56,kind:'b',life:.42,snd:'escopeta',col:'#ffb04a',rec:6,sh:3,cost:25},
  rifle:{n:'Veredito',d:'Firme, preciso, confiável.',dmg:15,rate:7.4,spd:420,spread:.035,cnt:1,ammo:190,kind:'b',pierce:1,snd:'rifle',col:'#9dffb0',rec:2.4,sh:1,cost:35},
  magnum:{n:'Juiz',d:'Cada bala atravessa a fila inteira.',dmg:58,rate:2.1,spd:520,spread:.01,cnt:1,ammo:54,kind:'b',pierce:4,r:4,snd:'magnum',col:'#ff7a5c',rec:6,sh:4,cost:40},
  granada:{n:'Pipoca',d:'Granadas que estouram ao encostar.',dmg:46,rate:1.7,spd:210,spread:.05,cnt:1,ammo:44,kind:'b',aoe:42,r:4,grenade:1,snd:'lob',col:'#a8ff4a',rec:4,sh:2,cost:45},
  serra:{n:'Ricochete',d:'Discos que quicam pelas paredes.',dmg:24,rate:2.6,spd:250,spread:.03,cnt:1,ammo:80,kind:'b',bounce:6,pierce:99,r:5,life:3,disc:1,snd:'serra',col:'#e6f3ff',rec:2,sh:1,cost:45},
  chama:{n:'Bafo de dragão',d:'Curto alcance, incêndio garantido.',dmg:5,rate:24,spd:170,spread:.2,cnt:1,ammo:420,kind:'b',flame:1,pierce:99,r:5,life:.46,burn:1,snd:'chama',col:'#ff8a2e',rec:.4,sh:.3,cost:50},
  arco:{n:'Tempestade',d:'O raio salta de bicho em bicho.',dmg:17,rate:5,ammo:170,kind:'arc',range:125,jumps:4,snd:'arco',col:'#7ae8ff',rec:1,sh:.8,cost:60},
  laser:{n:'Prisma',d:'Feixe contínuo que atravessa tudo.',dmg:5.6,rate:20,ammo:460,kind:'beam',range:230,snd:'laser',col:'#ff5ad0',rec:.2,sh:.3,cost:60},
  missil:{n:'Enxame',d:'Três mísseis que sabem o caminho.',dmg:20,rate:1.7,spd:200,spread:.5,cnt:3,ammo:75,kind:'b',aoe:26,homing:5,missile:1,life:2.4,snd:'missil',col:'#ffd0a0',rec:3,sh:2,cost:70},
  lamina:{n:'Lâmina de luz',d:'Corta e devolve os tiros do inimigo.',dmg:34,rate:2.8,ammo:Infinity,kind:'melee',range:44,snd:'lamina',col:'#8affea',rec:-3,sh:1.5,cost:80},
  rail:{n:'Agulha',d:'Uma linha reta de silêncio.',dmg:150,rate:1.05,ammo:32,kind:'rail',range:400,snd:'rail',col:'#8fb4ff',rec:9,sh:6,cost:90},
  buraco:{n:'Singularidade',d:'Engole a sala.',dmg:11,rate:.62,spd:75,spread:0,cnt:1,ammo:16,kind:'b',hole:1,r:7,life:2.6,pierce:999,snd:'buraco',col:'#b48cff',rec:7,sh:4,cost:120}
};
for(const k in WEP)WEP[k].id=k;
const WPOOL=Object.keys(WEP).filter(k=>k!=='pistola');

// Melhorias de nível: r = raridade, m = máximo de cópias, f altera os atributos
const PERKS=[
  {id:'dano',n:'Pólvora quente',d:'+18% de dano',r:0,m:8,i:'dmg',f:(s,k)=>s.dmg+=.18*k},
  {id:'cad',n:'Dedo nervoso',d:'+14% de cadência',r:0,m:8,i:'rate',f:(s,k)=>s.rate+=.14*k},
  {id:'vida',n:'Casca grossa',d:'+25 de vida máxima',r:0,m:8,i:'hp',f:(s,k)=>s.hp+=25*k},
  {id:'vel',n:'Bota leve',d:'+9% de velocidade',r:0,m:5,i:'spd',f:(s,k)=>s.spd+=.09*k},
  {id:'crit',n:'Ponto fraco',d:'+9% de chance de crítico',r:0,m:7,i:'crit',f:(s,k)=>s.crit+=.09*k},
  {id:'ima',n:'Ímã de bolso',d:'Coleta de bem mais longe',r:0,m:3,i:'mag',f:(s,k)=>s.magnet+=34*k},
  {id:'muni',n:'Bolso fundo',d:'+35% de munição e cada caixa rende mais',r:0,m:4,i:'ammo',f:(s,k)=>s.ammo+=.35*k},
  {id:'xp',n:'Aluno aplicado',d:'+20% de experiência',r:0,m:4,i:'xp',f:(s,k)=>s.xp+=.2*k},
  {id:'coice',n:'Coice de mula',d:'+60% de empurrão e +8% de dano',r:0,m:3,i:'kb',f:(s,k)=>{s.kb+=.6*k;s.dmg+=.08*k}},
  {id:'multi',n:'Tiro duplo',d:'+1 projétil, um pouco mais espalhado',r:1,m:4,i:'multi',f:(s,k)=>s.multi+=k},
  {id:'fura',n:'Bala teimosa',d:'Tiros atravessam +1 inimigo',r:1,m:4,i:'pierce',f:(s,k)=>s.pierce+=k},
  {id:'quica',n:'Borracha',d:'Tiros quicam +1 vez na parede',r:1,m:3,i:'bounce',f:(s,k)=>s.bounce+=k},
  {id:'critd',n:'Crueldade',d:'Críticos causam +60% de dano',r:1,m:5,i:'crit',f:(s,k)=>s.critD+=.6*k},
  {id:'fogo',n:'Fósforo branco',d:'20% de chance de incendiar',r:1,m:4,i:'burn',f:(s,k)=>s.burn+=.2*k},
  {id:'gelo',n:'Sopro frio',d:'14% de chance de congelar',r:1,m:4,i:'ice',f:(s,k)=>s.freeze+=.14*k},
  {id:'raio',n:'Fio solto',d:'16% de chance de soltar um raio em cadeia',r:1,m:4,i:'bolt',f:(s,k)=>s.chain+=.16*k},
  {id:'escudo',n:'Campo de força',d:'+1 escudo que recarrega sozinho',r:1,m:4,i:'shield',f:(s,k)=>s.shield+=k},
  {id:'dashn',n:'Esquiva dupla',d:'+1 esquiva seguida, sem esperar recarregar',r:1,m:2,i:'dash',f:(s,k)=>s.dashN+=k},
  {id:'dashd',n:'Aríete',d:'A esquiva atropela e fere',r:1,m:3,i:'dash',f:(s,k)=>s.dashDmg+=45*k},
  {id:'orb',n:'Lua de serra',d:'+1 lâmina girando ao seu redor',r:1,m:5,i:'orb',f:(s,k)=>s.orbs+=k},
  {id:'sorte',n:'Pé de coelho',d:'Muito mais sorte nos baús',r:1,m:3,i:'luck',f:(s,k)=>s.luck+=.35*k},
  {id:'furia',n:'Pavio curto',d:'A Fúria carrega 40% mais rápido e dura mais',r:1,m:3,i:'fury',f:(s,k)=>{s.fury+=.4*k;s.furyT+=1.5*k}},
  {id:'vamp',n:'Sanguessuga',d:'Abates curam 1,5 de vida',r:2,m:4,i:'leech',f:(s,k)=>s.leech+=1.5*k},
  {id:'explo',n:'Efeito dominó',d:'25% dos mortos explodem',r:2,m:3,i:'boom',f:(s,k)=>s.explode+=.25*k},
  {id:'drone',n:'Vaga-lume',d:'+1 drone que atira por conta própria',r:2,m:3,i:'drone',f:(s,k)=>s.drones+=k},
  {id:'guia',n:'Bala inteligente',d:'Seus tiros curvam até o alvo',r:2,m:2,i:'home',f:(s,k)=>s.homing+=2.6*k},
  {id:'espinho',n:'Porco-espinho',d:'Ao ser ferido, dispara 16 espinhos',r:2,m:2,i:'thorn',f:(s,k)=>s.thorns+=k},
  {id:'furor',n:'Sangue no olho',d:'Quanto menos vida, mais dano (até +90%)',r:2,m:2,i:'rage',f:(s,k)=>s.rage+=.9*k},
  {id:'reviver',n:'Hoje não',d:'Uma vez por andar, volta da morte com metade da vida',r:3,m:1,i:'heart',f:(s,k)=>s.revive+=k},
  {id:'vidro',n:'Canhão de vidro',d:'+90% de dano, metade da vida máxima',r:3,m:1,i:'glass',f:(s,k)=>{s.dmg+=.9;s.hpM*=.5}},
  {id:'nova',n:'Supernova',d:'Cada 12º abate solta uma onda de choque enorme',r:3,m:1,i:'nova',f:(s,k)=>s.nova=1},
  {id:'eco',n:'Eco',d:'35% de chance de cada disparo sair de novo, de graça',r:3,m:1,i:'echo',f:(s,k)=>s.echo+=.35},
  // combinações: só aparecem quando você tem os dois ingredientes
  {id:'c_termo',n:'Choque térmico',d:'Fogo em alvo congelado causa uma explosão tripla',r:3,m:1,i:'combo',need:['fogo','gelo'],f:s=>s.thermo=1},
  {id:'c_orbita',n:'Sistema solar',d:'Lâminas giram em órbita dupla e cortam tiros',r:3,m:1,i:'combo',need:['orb','raio'],f:s=>{s.solar=1;s.orbs+=2}},
  {id:'c_fantasma',n:'Fantasma',d:'Esquivar deixa um clone que explode',r:3,m:1,i:'combo',need:['dashd','dashn'],f:s=>s.ghost=1},
  {id:'c_ceifa',n:'Ceifador',d:'Críticos executam inimigos com menos de 25% de vida',r:3,m:1,i:'combo',need:['crit','critd'],f:s=>s.reap=1},
  {id:'c_colmeia',n:'Colmeia aliada',d:'Seus drones disparam em trio',r:3,m:1,i:'combo',need:['drone','multi'],f:s=>s.hive=1}
];
const CUSTO=p=>p.need?4:[1,2,3,5][p.r],PEDE=p=>p.need?8:[1,3,6,10][p.r]; // pontos e nível exigido
const PK={};PERKS.forEach(p=>PK[p.id]=p);

// Melhorias permanentes no terminal
const META=[
  {id:'hp',n:'Tecido denso',d:'+10 de vida inicial',m:8,c:k=>8+k*7,i:'hp'},
  {id:'dmg',n:'Calibragem',d:'+6% de dano',m:8,c:k=>10+k*9,i:'dmg'},
  {id:'spd',n:'Reflexos',d:'+4% de velocidade',m:4,c:k=>12+k*12,i:'spd'},
  {id:'crit',n:'Olho clínico',d:'+4% de crítico',m:5,c:k=>12+k*11,i:'crit'},
  {id:'luck',n:'Boa estrela',d:'+15% de sorte',m:5,c:k=>14+k*12,i:'luck'},
  {id:'coin',n:'Catador',d:'+15% de sucata',m:5,c:k=>8+k*8,i:'mag'},
  {id:'perk',n:'Memória muscular',d:'Ganha 2 pontos de melhoria na hora',m:3,c:k=>25+k*35,i:'xp'},
  {id:'reroll',n:'Boa memória',d:'+10% de experiência',m:4,c:k=>12+k*14,i:'xp'},
  {id:'dash',n:'Molas novas',d:'Esquiva recarrega 10% mais rápido',m:4,c:k=>12+k*12,i:'dash'},
  {id:'pocket',n:'Coldre extra',d:'+1 espaço de arma',m:1,c:()=>60,i:'ammo'},
  {id:'revive',n:'Batida reserva',d:'Uma ressurreição por andar',m:1,c:()=>150,i:'heart'}
];

const ZONES=[
  {n:'Casulo',s:'Setor 1 · Alojamentos',amb:[81,90,129],pl:[255,236,200],fl:['#2b3140','#313848','#272c3a'],wt:'#151924',wc:'#5a6a80',wf:['#3b4658','#333d4d','#2a3240'],ac:'#e2643a',lamp:'#ffb468',haz:'#7ce04a',goo:'#9fd84a',
    en:['larva','larva','cuspidor','enxame','bomba'],elite:['larva','cuspidor','touro']},
  {n:'Estufa',s:'Setor 2 · Jardins inferiores',amb:[63,108,93],pl:[226,255,210],fl:['#24372f','#294036','#1f3029'],wt:'#0f1b18',wc:'#5e9a6a',wf:['#35584a','#2d4c40','#254036'],ac:'#ff5a9c',lamp:'#ff8ac4',haz:'#c94aff',goo:'#ff5a9c',
    en:['larva','flor','enxame','touro','cuspidor','bomba','mae'],elite:['touro','flor','mae']},
  {n:'Fundição',s:'Setor 3 · Coração de ferro',amb:[126,75,66],pl:[255,224,180],fl:['#3a2b2a','#433130','#322524'],wt:'#1b1112',wc:'#a8604a',wf:['#5e4038','#523630','#452d28'],ac:'#ffc02e',lamp:'#ff8038',haz:'#ff7a1e',goo:'#ffb52e',
    en:['drone','escudeiro','touro','morteiro','bomba','drone'],elite:['escudeiro','morteiro','bruto']},
  {n:'Arquivo',s:'Setor 4 · Frio profundo',amb:[72,108,150],pl:[214,240,255],fl:['#2a3d54','#304660','#243549'],wt:'#0f1826',wc:'#a5d2ea',wf:['#4d7290','#43657f','#38556c'],ac:'#7af0ff',lamp:'#8fe0ff',haz:'#6ad0ff',goo:'#7ad8ff',
    en:['fantasma','atirador','clone','enxame','curandeiro','drone'],elite:['clone','fantasma','bruto']},
  {n:'Raiz',s:'Setor 5 · Onde tudo começou',amb:[123,60,90],pl:[255,214,214],fl:['#3a1e2c','#432333','#311925'],wt:'#17080f',wc:'#d0486a',wf:['#6a2a40','#5b2437','#4b1d2e'],ac:'#ffe9c9',lamp:'#ff5070',haz:'#ff2e58',goo:'#ff3a5e',
    en:['clone','mae','bruto','fantasma','morteiro','touro','flor','curandeiro'],elite:['bruto','clone','mae']}
];

const ACH=[
  ['sangue','Primeiro sangue','Abata um inimigo',s=>s.kills>=1,3],
  ['kill100','Dedetizador','Abata 100 inimigos',s=>s.kills>=100,5],
  ['kill1000','Extinção','Abata 1.000 inimigos',s=>s.kills>=1000,15],
  ['kill5000','O silêncio','Abata 5.000 inimigos',s=>s.kills>=5000,50],
  ['combo20','Embalado','Combo de 20',s=>s.comboMax>=20,5],
  ['combo50','Imparável','Combo de 50',s=>s.comboMax>=50,10],
  ['combo100','Fora de si','Combo de 100',s=>s.comboMax>=100,30],
  ['boss1','Cabeça grande','Derrote um chefe',s=>s.bosses>=1,8],
  ['boss10','Caçador de reis','Derrote 10 chefes',s=>s.bosses>=10,30],
  ['z1','Descendo','Chegue ao setor 2',()=>SV.zoneMax>=1,8],
  ['z2','Mais fundo','Chegue ao setor 3',()=>SV.zoneMax>=2,10],
  ['z3','Sem sinal','Chegue ao setor 4',()=>SV.zoneMax>=3,12],
  ['z4','No osso','Chegue ao setor 5',()=>SV.zoneMax>=4,15],
  ['fim','Fim do turno','Termine a história',()=>Object.keys(SV.endings).length>=1,40],
  ['fims','Todas as portas','Veja os três finais',()=>Object.keys(SV.endings).length>=3,100],
  ['frag1','O que é isto?','Encontre uma memória',()=>SV.frags.length>=1,5],
  ['frag10','Lembrei','Encontre as 10 memórias',()=>SV.frags.length>=10,50],
  ['bau25','Mão no baú','Abra 25 baús',s=>s.chests>=25,10],
  ['bau150','Viciado em baú','Abra 150 baús',s=>s.chests>=150,30],
  ['legend','Dourado','Encontre uma arma lendária',s=>s.legend>=1,10],
  ['secret1','Parede oca','Ache uma sala secreta',s=>s.secrets>=1,8],
  ['secret10','Dedo no reboco','Ache 10 salas secretas',s=>s.secrets>=10,25],
  ['moeda','Bolso cheio','Junte 5.000 de sucata no total',s=>s.coins>=5000,15],
  ['nivel15','Veterano','Chegue ao nível 15',s=>s.levelMax>=15,12],
  ['nivel30','Lenda','Chegue ao nível 30',s=>s.levelMax>=30,35],
  ['furia10','Pavio curto','Ative a Fúria 10 vezes',s=>s.furies>=10,10],
  ['altar','Barganha','Use 5 altares',s=>s.shrines>=5,10],
  ['morte10','Persistente','Morra 10 vezes',s=>s.deaths>=10,20],
  ['intocado','Intocado','Vença um chefe sem levar dano',s=>s.flawless>=1,30],
  ['abismo5','Olhando para baixo','Chegue à profundidade 5 do Abismo',s=>s.depth>=5,25],
  ['abismo15','O abismo olha de volta','Chegue à profundidade 15 do Abismo',s=>s.depth>=15,80],
  ['pesadelo','Acordado','Vença um chefe no Pesadelo',s=>s.hardBoss>=1,40]
];
const CONTR=[
  {id:'kills',t:n=>`Abata ${n} inimigos`,n:[60,120,200],r:[6,10,15]},
  {id:'crits',t:n=>`Acerte ${n} críticos`,n:[80,200],r:[6,12]},
  {id:'chests',t:n=>`Abra ${n} baús`,n:[5,10],r:[7,13]},
  {id:'elites',t:n=>`Derrote ${n} inimigos de elite`,n:[3,7],r:[7,14]},
  {id:'floors',t:n=>`Conclua ${n} andares`,n:[2,4],r:[8,15]},
  {id:'coins',t:n=>`Junte ${n} de sucata`,n:[300,700],r:[6,12]},
  {id:'furies',t:n=>`Ative a Fúria ${n} vezes`,n:[3,6],r:[6,10]},
  {id:'bosses',t:n=>`Derrote ${n} chefe${n>1?'s':''}`,n:[1,2],r:[10,18]}
];
const COMBOS=[[5,'BOM!'],[10,'ÓTIMO!'],[20,'BRUTAL!'],[35,'MASSACRE!'],[50,'IMPARÁVEL!'],[75,'SOBRENATURAL!'],[100,'LENDÁRIO!'],[150,'DIVINO!']];
