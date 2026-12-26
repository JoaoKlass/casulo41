# Casulo 41

Jogo de tiro visto de cima, em labirintos. Funciona sem internet e guarda o progresso na conta Google de quem joga.

## Como atualizar o jogo

Qualquer mudança salva na branch `main` vai para todos os jogadores sozinha, em poucos minutos. Ninguém precisa instalar nada de novo.

1. Edite um arquivo da pasta `jogo/` (pelo site do GitHub ou no computador).
2. Aumente o número em `VERSAO` e escreva as novidades em `NOVIDADES`, no começo de `jogo/js/11-conta.js`.
3. Salve (commit) na `main`. Acompanhe na aba **Actions**: ficou verde, está no ar.

Se você não aumentar o número da versão, a mudança entra no ar do mesmo jeito, mas não fica guardada para voltar depois.

Se um arquivo tiver erro de escrita, a publicação para (fica vermelha em **Actions**) e quem joga continua na versão anterior.

## Fez besteira? Volte uma versão

Cada versão fica guardada em **Releases**, com o nome `Versão 4`, `Versão 5`...

1. Abra a aba **Actions**.
2. Escolha **Voltar para uma versão antiga** e toque em **Run workflow**.
3. Escreva só o número da versão e confirme.

Em poucos minutos todos recebem o jogo daquela versão como se fosse uma atualização. O progresso de quem joga continua. Nada é apagado: dá para voltar de novo para a mais nova do mesmo jeito.

## Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `jogo/js/02-dados.js` | Armas, melhorias, preços, setores e conquistas |
| `jogo/js/03-historia.js` | Falas, memórias e finais (contém spoilers) |
| `jogo/js/04-arte.js` | Desenhos |
| `jogo/js/05-mundo.js` | Labirintos |
| `jogo/js/06-jogo.js` | Combate, salas, salvamento |
| `jogo/js/07-inimigos.js` | Inimigos e chefes |
| `jogo/js/08-desenho.js` | Tela, luz e botões |
| `jogo/js/09-telas.js` | Menus |
| `jogo/js/11-conta.js` | Login, sincronização e atualização |
| `servidor/firestore.rules` | Regra de segurança do banco |
| `app/` | A casca Android |

## Testar no computador

```
python3 ferramentas/publicar.py
python3 -m http.server 8000 -d site
```

Abra http://localhost:8000. Teclas: WASD, mouse, Espaço, Q, E, F e Esc.

## Quando é preciso um APK novo

Quase nunca: só para mudar ícone, nome ou permissões. O APK leva uma cópia do jogo dentro, usada quando o site não responde. Use `ferramentas/montar-apk.sh` com a `chave.jks`. Essa chave **não fica aqui**. Sem ela, o Android obriga a desinstalar para atualizar.

## Contas

Painel: https://console.firebase.google.com/project/casulo-41
