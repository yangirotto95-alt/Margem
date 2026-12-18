# Margem — jogo do investidor do setor elétrico

Jogo de estratégia em navegador sobre investir em geração e armazenamento no Sistema Interligado Nacional (SIN), com dados reais de subestações, linhas e gasodutos. Autor: Yan Girotto, engenheiro eletricista especialista em projetos BESS e LRCAP. O objetivo é postar no LinkedIn para profissionais do setor jogarem, então o jogo precisa ser divertido, rodar bem no celular e ter números críveis para quem é do mercado.

## Como rodar

- Abrir `index.html` direto no navegador já funciona (sem build, sem dependências).
- `npm run dev` sobe um servidor local em http://localhost:3000 (útil para testar no celular pela rede de casa: http://IP-DO-PC:3000).
- `npm run build` gera `dist/margem-artifact.html`, arquivo único para publicar como artifact no claude.ai.
- `npm run planilha` regenera a planilha mestre (`dist/margem_planilha_mestre.xlsx`) a partir do código.
- `npm run talentos` mede, com um robô que joga sozinho só com Node, quanto cada talento muda vitória, GW, patrimônio e apagão (`npm run talentos -- 150 0 resumo`).
- `npm run equilibrio` roda o robô que joga partidas sozinho e mede a taxa de vitória por nível.

## Arquitetura

JavaScript puro, sem framework e sem bundler. Os módulos em `src/js/` são scripts clássicos carregados em ordem pelo `index.html` e compartilham o escopo global (`const`/`let`/funções de nível superior ficam visíveis entre arquivos). Por isso:

- A ORDEM dos `<script>` no `index.html` importa. Um arquivo só pode executar código no carregamento que dependa de arquivos anteriores; dentro de funções pode chamar qualquer coisa.
- Ao criar um módulo novo, adicione a tag `<script>` no `index.html` na posição certa. O `tools/build.mjs` lê a lista de lá.
- Não converter para ES modules/bundler sem pedir ao Yan: a simplicidade (abrir o arquivo e jogar) é intencional.

| Arquivo | Conteúdo |
|---|---|
| 01-dados-mundo.js | 32 subestações (SES) com margem, irradiação, vento, gás, população; subáreas (SUBS); linhas, HVDC, gasodutos, terminais de GNL, contorno do Brasil; projeção `px/py` |
| 02-regras.js | **Parâmetros de equilíbrio**: TECH (CAPEX, O&M, vida, dívida, obra), LV (níveis), LR (cronograma do LRCAP), TETO, TREE (talentos), UPS (melhorias) |
| 03-utilidades.js | RNG com semente (mulberry32), `AF`, formatação pt-BR, recorde em localStorage |
| 04-estado.js | Objeto de estado `G` e `newGame()` |
| 05-portfolio.js | Equity, multiplicadores de CAPEX/dívida, emissões, agregados do jogador no NE |
| 06-curva-do-pato.js | `neModel` (modelo horário do Nordeste), vertimento, margem de reserva, PLD |
| 07-economia.js | `yearFlows`, `assetValue` (VPL a 10%), `semFlows` |
| 08-cartas.js | Sorteio das cartas de oportunidade e `cardStats` |
| 09-acoes.js | invest, upgrade, farmDown, pickTalent |
| 10-eventos.js | EVENTS (pesos, condições, efeitos) e `rollEvent` |
| 11-leilao.js | Resolução dos leilões de dezembro |
| 12-tempo-real.js | `progress(df)`, `semesterEnd()`, SEM_MS = 40 s por semestre |
| 13-fim.js | Vitória, derrota, pontuação e medalhas |
| 14-sprites.js | Sprites isométricos SVG com animações SMIL |
| 15-icones.js | Ícones |
| 16-mapa.js | Mapa SVG com zoom/pan/pinça, camadas Terreno/Sol/Vento/Estados |
| 17-graficos.js | Gráficos (curva do pato etc.) |
| 18-interface.js | Painéis, abas (Investir, Carteira, Talentos, Mercado), modais, `render()` |
| 19-audio.js | Trilha procedural com Web Audio |
| 20-minigame-lrcap.js | Minigame do LRCAP de baterias: barramento (margem e TUST), containers de 5 MWh, augmentation, CAPEX, equity, lance, etapas inicial e contínua, rivais |
| 21-audio-celular.js | Desbloqueio de áudio no iOS/Android (WAV silencioso + buffer vazio) |
| 22-arvore-talentos.js | Árvore de talentos em diagrama unifilar: tela cheia, zoom, arraste e ficha do talento |
| 23-centro-operacoes.js | Aba Mercado em tela cheia: KPIs, instrumentos, decisões, barramento, finanças e mapa só para olhar |
| 24-inicio.js | Inicialização |

## Regras do domínio (não "corrigir" sem perguntar)

- Moeda em R$ mi; potência em MW; preço do LRCAP em R$ mil/MW.ano. Textos da interface em português do Brasil.
- Equity padrão 25% do CAPEX; serviço da dívida = dívida / AF(taxa, anos). Desconto do VPL 10%.
- Margem de reserva: RM = 5 − 1,15·t·lg − seca + 0,85·rivais + 1,6·firme. Risco = (6 − RM)/11.
- LRCAP: β = 0,9 para AL, BA, CE, MG, PB, PE, PI, RN; margens aninhadas (barramento → subárea → área); pay-as-bid; etapa inicial (lance selado) e etapa contínua; tetos bess R$ 1.580 e gás R$ 2.500 mil/MW.ano.
- Cronograma LRCAP: 2027 bess 1200 MW, 2028 gás 1500, 2029 bess 1500, 2030 gás 1500, 2031 bess 1800, 2032 gás 1800, 2033 bess 2000, 2034 gás 1800.
- Minigame: container 5 MWh, DC R$ 0,95 mi/MWh, PCS R$ 0,85 mi/MW, rendimento por sentido 0,92, degradação 2,2%/ano, penalidade de indisponibilidade 1,5×.

## Decisões de design já tomadas

- Estilo de jogo mobile tipo Clash Royale: painéis fixos, barra de recursos no topo, navegação inferior. Fontes Zilla Slab + Source Sans 3. Visual único claro, sem tema escuro, por escolha.
- Mapa de tabuleiro, estilo War (pedido do Yan em 18/12/2026: tirar a cara de cartoon): cores por região em `REGCOL` (16-mapa.js), divisas escuras, mar sóbrio quadriculado, letras Zilla Slab e Source Sans 3. As miniaturas das usinas e os menus brancos ficam, por escolha dele.
- Visual leve (pedido do Yan em dez/2026: o anterior estava grosseiro e escondia a tela): superfícies brancas, contorno fino, sombra suave, sem contorno preto no texto. No celular o painel divide a tela com o mapa, que sempre mostra o Brasil inteiro; a seta ou o arraste do cabeçalho amplia o painel. Ao criar telas novas, manter esse padrão compacto.
- O relógio corre sozinho (40 s por semestre em 1×) e para só com as abas Talentos ou Mercado abertas, na pausa e no minigame do LRCAP (`held()` em 12-tempo-real.js). Escolha do Yan em 15/12/2026; substituiu a fase de planejamento com botão COMEÇAR.
- Tempo parado precisa ser visto e ouvido (pedido do Yan em 15/12/2026): mapa cinza com animações congeladas, selo "Tempo parado", som ao parar e ao voltar, música abafada sem bateria (`syncStop()` em 18-interface.js, `stopped()` em 12-tempo-real.js).
- Gráficos e camadas precisam servir a uma decisão (o Yan não achava função neles): no Mercado dá para testar uma carta na curva do pato antes de investir; nas camadas Sol e Vento dá para prospectar um local (uma vez por semestre, R$ 5 mi, `PROSP`) e receber uma carta nele. A leitura dos gráficos fica numa faixa embaixo, nunca sobre o desenho.
- Apagão e vertimento nunca podem surpreender: o medidor mostra a previsão do fim do semestre e a derrota explica a causa parcela por parcela.
- Carta de oportunidade com ícones e números, quase sem texto (pedido do Yan em 17/12/2026): moeda = equity, capacete = obra, e uma faixa com os mesmos quatro medidores do topo (`MET` em 15-icones.js, fonte única de ícone, cor e nome). O técnico (CAPEX, PPA, fator de capacidade, avisos) fica no botão "i".
- Talentos em diagrama unifilar (pedido do Yan em 17/12/2026: a versão em constelação parecia horóscopo, ele quer cara de setor elétrico): papel de projeto em tela cheia, gerador trifásico no centro, subestações, disjuntores e linhas que energizam, zoom e arraste livres, toque abre a ficha. Única tela escura do jogo. Um talento abre quando um vizinho está ativo (não há mais "um de dois"); a partida começa com 4 pontos. Os efeitos são números em `f` no `TREE`, somados por `tf(chave)`: para mexer no equilíbrio, mude só lá.
- Três coroas (o Yan não entendeu como ganhar a terceira, 17/12/2026): a regra fica em `crownList()` (13-fim.js), com `CROWN`. A tela final e o menu mostram regra, pico e semestre; a barra do medidor tem o risco do limite; perder uma coroa gera aviso na hora.
- Mercado é um Centro de Operações em tela cheia (pedido do Yan em 17/12/2026): sala de controle (COI) com BI financeiro, para o jogador se sentir o CEO. A lista "Na sua mesa agora" (`coiDecisions`) diz o que decidir e leva até lá. No celular são três telas (Visão geral, Operação, Finanças); no computador, tudo numa parede só. "Ver mapa" é só consulta: não investe nem prospecta.
- Cartas aparecem em painel para o jogador pensar (nada de "bolhas" de dinheiro para clicar).
- Feedback do Yan: técnico demais fica chato. Manter lúdico, com a engenharia no minigame.
- Recorde pessoal em localStorage, sem ranking online.
- Três níveis: Normal (meta 2,5 GW), Difícil (3,5 GW), Brutal (4,5 GW, sem VPL nas cartas).

## Fluxo de trabalho

- Depois de mudar regras/parâmetros: rodar `npm run equilibrio` e comparar a taxa de vitória antes e depois; rodar `npm run planilha` para manter a planilha mestre em dia.
- Testar sempre na largura de celular (390 px) além do desktop. Nada pode rolar na horizontal.
- Commits pequenos, com mensagem em português dizendo o que mudou no jogo.

## Ideias em aberto

- Levar o minigame de engenharia para o LRCAP de térmicas (gás).
- Publicar no GitHub Pages/Vercel com imagem de prévia (Open Graph) para o post no LinkedIn.
- Robô de equilíbrio mais esperto (dar lance no LRCAP, escolher talentos) para calibrar o Difícil e o Brutal.
