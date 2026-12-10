# Margem

Jogo de estratégia sobre investir em geração e armazenamento no setor elétrico brasileiro.

- **Jogar:** abra `index.html` no navegador.
- **Contexto completo para o Claude Code:** `CLAUDE.md`.

## Comandos do projeto

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor local em http://localhost:3000 |
| `npm run build` | Gera `dist/margem-artifact.html` (arquivo único para o claude.ai) |
| `npm run planilha` | Regenera a planilha mestre a partir do código |
| `npm run equilibrio` | Robô joga partidas e mede a dificuldade de cada nível |
| `npm run og` | Regera `og.png`, a imagem de prévia do link (LinkedIn, WhatsApp) |

## Publicação

O jogo é servido pelo GitHub Pages direto do branch `main`, em https://yangirotto95-alt.github.io/Margem/. As tags Open Graph no `index.html` apontam para esse endereço; se o repositório mudar de nome, atualize `og:url` e `og:image`. Para conferir a prévia antes do post, cole o link no [Post Inspector do LinkedIn](https://www.linkedin.com/post-inspector/).

Para a planilha e o robô, uma vez só:

```
pip install openpyxl playwright
python -m playwright install chromium
```

---

# Guia de git para o Yan

Pense no git como o **histórico de revisões de um projeto de engenharia**. Cada *commit* é uma revisão emitida (Rev. 0, Rev. A, Rev. B…), com data, autor e uma descrição do que mudou. Você pode comparar revisões e voltar a qualquer uma, e nada se perde.

## 1. Instalar (uma vez)

- **Git**
  - Windows: https://git-scm.com/download/win (aceite as opções padrão). Ele instala o "Git Bash", um terminal.
  - Mac: abra o Terminal e digite `git --version`; o Mac oferece instalar.
- **Node.js** (LTS): https://nodejs.org
- **Claude Code:** siga https://docs.claude.com/en/docs/claude-code/overview

Depois diga ao git quem você é. O nome e o e-mail aparecem em cada revisão:

```
git config --global user.name "Yan Girotto"
git config --global user.email "seu-email@exemplo.com"
```

## 2. Criar o repositório (uma vez)

Descompacte o `margem.zip`, abra o terminal **dentro da pasta** e rode:

```
cd caminho/para/margem
git init                      # cria o "livro de revisões" (pasta oculta .git)
git add .                     # marca todos os arquivos para a próxima revisão
git commit -m "Rev. 0: jogo dividido em módulos"
```

Pronto: a Rev. 0 está registrada.

## 3. O ciclo do dia a dia

O ciclo é sempre o mesmo: **mudar → ver o que mudou → registrar**.

```
git status                    # quais arquivos mudaram?
git diff                      # o que exatamente mudou (linhas - saíram, + entraram)
git add .                     # separa as mudanças para registrar
git commit -m "Eólica 5% mais barata no Normal"
git log --oneline             # lista das revisões, da mais nova para a mais velha
```

Uma boa mensagem diz **o que mudou no jogo**, não "ajustes". Daqui a três meses, "Rivais do LRCAP mais agressivos no Brutal" vai te salvar.

## 4. Desfazer (a parte que vale o git)

| Situação | Comando |
|---|---|
| Estraguei um arquivo e ainda não registrei | `git restore src/js/02-regras.js` |
| Quero jogar fora TODAS as mudanças não registradas | `git restore .` |
| Uma revisão registrada deu errado | `git revert <código>` (cria uma revisão nova que desfaz a antiga, sem apagar o histórico) |
| Só quero ver como o jogo era numa revisão antiga | `git switch --detach <código>`, olhe, depois `git switch main` |

O `<código>` é o número curto que aparece no `git log --oneline` (ex.: `a1b2c3d`).

## 5. Ramos para experimentar sem medo

Um *branch* é uma cópia paralela do projeto, como uma "alternativa de estudo".

```
git switch -c minigame-gas    # cria o ramo e entra nele
# ...mexe à vontade, faz commits...
git switch main               # volta para a versão oficial, intacta
git merge minigame-gas        # gostou? traz o experimento para a oficial
git branch -d minigame-gas    # apaga o ramo depois de juntar
```

Se o experimento não deu certo: `git switch main` e `git branch -D minigame-gas`. Ele some sem tocar na versão oficial.

## 6. GitHub: backup na nuvem e site público

1. Crie uma conta em https://github.com e um repositório novo chamado `margem`, vazio e sem README.
2. Conecte e envie (o GitHub mostra esses comandos com o seu usuário):
   ```
   git remote add origin https://github.com/SEU-USUARIO/margem.git
   git branch -M main
   git push -u origin main
   ```
3. Daí em diante, depois de cada commit: `git push`.
4. **Site público para o LinkedIn:** no repositório, vá em Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)` → Save. Em um ou dois minutos o jogo fica em `https://SEU-USUARIO.github.io/margem/`.

O repositório pode ser privado se você não quiser mostrar o código. Nesse caso, o GitHub Pages pode exigir plano pago; a Vercel (https://vercel.com) publica de graça a partir de um repositório privado.

## 7. Git com o Claude Code

O Claude Code sabe usar git. Você pode pedir em português:

- "o que mudou desde o último commit?"
- "faz um commit disso com uma mensagem boa"
- "cria um branch para testar o minigame de térmicas"
- "volta o arquivo de regras para como estava ontem"
- "publica no GitHub"

Antes de mudanças grandes, peça para ele criar um branch. Se der errado, é só voltar para o `main`.

## Cola rápida

```
git status            o que mudou?
git diff              mostrar as mudanças
git add .             separar tudo para registrar
git commit -m "..."   registrar uma revisão
git log --oneline     histórico
git restore <arq>     desfazer mudança não registrada
git revert <código>   desfazer uma revisão registrada
git switch -c <nome>  novo ramo de experimento
git switch main       voltar para a versão oficial
git push              enviar para o GitHub
```
