'use strict';
// ===== história =====  (spoilers! não leia antes de jogar)
const FRAGS=[
  ['Turno 3','“Me deram o turno da noite porque eu não reclamo. Cabo Duarte, porta sete. Oito horas olhando uma parede. A doutora Íris passa às duas da manhã com café para nós dois. É a melhor parte.”'],
  ['Bilhete dobrado','“Duarte: a parede que você vigia não é parede. É casca. Tem alguma coisa crescendo do outro lado e ela responde quando a gente fala perto. Não conte a ninguém que eu te contei. — Í.”'],
  ['Relatório botânico','“O organismo não come carne nem luz. Come lembrança. As plantas da estufa que encostaram nele cresceram no formato da antiga casa da jardineira.”'],
  ['Desenho infantil','Um boneco de capacete segurando uma porta fechada. Atrás da porta, o papel foi todo pintado de vermelho. Embaixo, em letra torta: “meu pai trabalha segurando o monstro”.'],
  ['Ordem de serviço 88','“Em caso de brecha, a porta sete não pode ser travada por fora. Alguém terá de permanecer do lado de dentro.” Há uma assinatura só. C. Duarte.'],
  ['Registro da fundição','“Onze dias depois da brecha. A Raiz não passou da porta. Não entendemos por quê. Os sensores marcam um batimento cardíaco lá dentro. Humano. Setenta por minuto.”'],
  ['Etiqueta de tanque','UNIDADE 01 a 40: DESCARTADAS. Motivo: “Todas descem. Nenhuma volta. Todas perguntam o nome da doutora.”'],
  ['Última gravação','“Aqui é a doutora Íris Montenegro. Eu não vou durar até a porta abrir. Deixei minha voz no sistema para que ele não fique sozinho no rádio. Se você tem o rosto dele… leve-o para casa.”'],
  ['Pele de raiz','A raiz se abriu na sua mão. Dentro, uma lembrança que é sua e não é: dois copos de café. Ela ri de alguma coisa que você disse. Você queria muito saber o quê.'],
  ['Placa de metal','Uma plaqueta de identificação, gasta de tanto ser segurada. CAIO DUARTE. No verso, riscado à faca: “ainda no turno”.']
];
const HERO=()=>'UNIDADE '+SV.unit;
const DLG={
  intro:[['?','…ouve? Se está ouvindo, mexe a mão. Isso. Devagar.'],['ÍRIS','Meu nome é Íris. Sou a voz no seu capacete. Você dormiu bastante.'],['ÍRIS','O complexo caiu. Tem bicho nos corredores, e o elevador para a superfície só responde a um lugar: lá embaixo, no fundo.'],['EU','Quem sou eu?'],['ÍRIS','…Unidade 41. Por enquanto serve. Pega a arma.']],
  hub:[['ÍRIS','Esta sala é segura. Chamo de Vestiário. O terminal melhora seu corpo, o armário guarda as armas.'],['ÍRIS','Quando estiver pronto, o elevador desce. Se der errado, você acorda de novo.'],['EU','“Se der errado” quer dizer o quê?'],['ÍRIS','Quer dizer que eu acordo você. Sempre.']],
  death1:[['ÍRIS','Respira. Unidade 42, está me ouvindo?'],['EU','Você disse quarenta e um.'],['ÍRIS','Disse. Tudo o que você aprendeu continua aí. Só o corpo é novo.']],
  death3:[['EU','Eu lembro de cair. Lembro de como doeu.'],['ÍRIS','Eu sei. Eu queria que essa parte não viesse junto.']],
  death7:[['ÍRIS','Sabe o que eu gosto em você? Você nunca pergunta se vale a pena. Só pergunta para que lado.'],['EU','Para que lado?'],['ÍRIS','Viu?']],
  z0:[['ÍRIS','Alojamentos. Moravam duzentas pessoas aqui. Procura a saída, e atira no que rastejar.']],
  b0:[['ÍRIS','Tem uma coisa enorme no refeitório. Ela… está chocando.']],
  a0:[['EU','Quando ela caiu, eu ouvi uma mulher cantando.'],['ÍRIS','É assim com eles. Guardam pedaços de quem esteve aqui.'],['EU','Quem era?'],['ÍRIS','A cozinheira. Fazia um arroz horrível. Segue descendo.']],
  z1:[['ÍRIS','A estufa. Alimentava todo mundo. Agora se alimenta sozinha. Não encosta nas flores.']],
  b1:[['ÍRIS','Alguém plantou uma muda no centro do jardim e pediu para ela nunca morrer. Ela obedeceu.']],
  a1:[['EU','Íris, tem um desenho na parede. Um soldado segurando uma porta.'],['ÍRIS','…Eu sei. Já vi.'],['EU','O capacete dele é igual ao meu.'],['ÍRIS','É um modelo comum.']],
  z2:[['ÍRIS','Fundição. As máquinas ficaram ligadas esse tempo todo, fazendo peças para ninguém. Cuidado com o chão quente.']],
  b2:[['ÍRIS','Bigorna-7. Guarda o acesso ao Arquivo. Não é bicho, é ordem mal dada: “não deixe ninguém descer”.'],['EU','Quem deu a ordem?'],['ÍRIS','Eu.']],
  a2:[['EU','Você mandou aquilo me parar.'],['ÍRIS','Mandei parar os outros. Quarenta vezes eu vi alguém com a sua voz descer e não voltar.'],['EU','Quarenta… outros?'],['ÍRIS','No próximo andar você vai ver os tanques. Eu queria contar antes. Não consegui.']],
  z3:[['EU','São… são todos eu.'],['ÍRIS','São todos ele. O nome estava nos arquivos, mas eu só posso dizer se você perguntar o certo.'],['ÍRIS','Alguns saíram dos tanques sozinhos. Não vão te reconhecer. Desculpa.']],
  b3:[['ÍRIS','O Coro. Três vozes que não conseguem parar de se lembrar ao mesmo tempo. Dá silêncio a elas.']],
  a3:[['EU','Íris. O que você é?'],['ÍRIS','Uma gravação muito teimosa. A mulher que falava com esta voz morreu no primeiro inverno.'],['EU','E ele?'],['ÍRIS','Ele entrou por uma porta para que duzentas pessoas pudessem sair. E a porta nunca mais abriu.'],['ÍRIS','Ele ainda está segurando.']],
  z4:[['ÍRIS','Daqui em diante é ela. A Raiz. Vai tentar te mostrar coisas boas. São as piores.'],['EU','Setenta batimentos por minuto.'],['ÍRIS','Você também está ouvindo?']],
  b4:[['???','Troca de turno?'],['EU','…'],['???','Não. Você é só mais um que ela fez com a minha cara. Ninguém passa. NINGUÉM PASSA.'],['ÍRIS','Caio. Caio, sou eu. …Ele não me ouve. Unidade, sinto muito. Vai ter que ser do jeito difícil.']],
  low:['Você está sangrando. Procura um canto.','Sai daí! Vida baixa!','Não me faz contar mais um número.'],
  radio:[
    ['Escuta: caixa vermelha explode. Eles também não sabem disso.','Parede rachada costuma esconder coisa. Atira nela.','Segura o combo. Quanto mais rápido, mais sucata cai.'],
    ['Essas flores giram o tiro. Anda no mesmo sentido.','Bicho com aura é elite. Bate mais, mas larga coisa boa.','Já teve borboleta aqui. Ela era do tamanho de um prato.'],
    ['Escudo na frente? Dá a volta.','Círculo no chão quer dizer: sai do círculo.','Eu gostava do barulho daqui. Parecia chuva.'],
    ['Linha fina e clara é mira. Quando ficar grossa, esquiva.','O que trouxe eles dos tanques foi a mesma coisa que trouxe você.','Está frio? Eu guardei a palavra, mas não a sensação.'],
    ['Não responde se ela te chamar pelo nome.','Falta pouco. Eu falo isso para mim também.','Se eu ficar muda, continua descendo.']
  ]
};
const ENDS={
  desligar:{n:'Final: Silêncio',btn:'Cortar a Raiz',sub:'Tudo se apaga. Inclusive a voz.',t:['Você corta a Raiz no lugar onde ela segura o peito dele.','O batimento diminui. Sessenta. Quarenta. Doze.','“Fim do turno, Caio”, diz o rádio, com uma voz que não treme. “Pode ir.”','As luzes do complexo se apagam andar por andar, de baixo para cima, como alguém saindo de casa.','O elevador sobe. Na metade do caminho, o rádio chia uma última vez e fica quieto.','Lá em cima está amanhecendo. Você não sabe o próprio nome.','Você tem o dia inteiro para escolher um.']},
  ficar:{n:'Final: Troca de turno',btn:'Tomar o lugar dele',sub:'Alguém precisa segurar a porta.',t:['Você apoia as mãos na porta, bem ao lado das dele.','“Pode soltar”, você diz. “Eu seguro.”','Ele olha para você por um tempo enorme. Depois solta um dedo. Depois outro.','Caio Duarte dorme antes de chegar ao chão.','A Raiz encosta na sua nuca, curiosa. Você mostra a ela um copo de café.','Às duas da manhã, o rádio liga.','“Boa noite, porta sete”, diz Íris. “Como está o turno?”']},
  casa:{n:'Final: Casa',btn:'Devolver as memórias',sub:'Você se lembra de tudo. Ele também pode lembrar.',t:['Você não levanta a arma. Você põe a plaqueta na mão dele.','“Duzentas pessoas saíram, Caio. Todas. Você segurou o suficiente.”','Você conta do café. Do desenho. Da piada que a fez rir, porque agora você sabe qual foi.','A Raiz, que só queria lembrar de alguma coisa, para de crescer.','Pela primeira vez em onze anos, a porta sete abre pelo lado de dentro.','Dois homens com o mesmo rosto entram no elevador. O rádio vai no ombro do mais novo.','“O que tem lá em cima?”, pergunta ele.','“Sol”, diz Íris. “Eu guardei a palavra. Me contem como é.”']}
};
