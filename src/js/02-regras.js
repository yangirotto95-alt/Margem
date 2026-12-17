// Tecnologias, níveis, leilões LRCAP, árvore de talentos e melhorias: os parâmetros de equilíbrio
// ===================== Regras =====================
const TECH = {
 solar:{n:'Solar FV',  cap:[2.8,3.7], om:0.05, life:30, dy:20, r:0.06,  build:2, fc:s=>s.ghi*0.047},
 wind: {n:'Eólica',    cap:[4.8,6.2], om:0.11, life:25, dy:20, r:0.06,  build:3, fc:s=>clamp(0.1*s.v-0.42,0.12,0.56)},
 bess: {n:'Bateria 4 h',cap:[5.0,6.0], om:0.30, life:20, dy:15, r:0.075, build:2},
 gas:  {n:'Térmica a gás',cap:[3.7,4.5],om:1.20, life:25, dy:15, r:0.075, build:3}
};
const LV = [
 {n:'Normal', goal:2500, cash:1000, lg:1.00, cut:[0.08,0.20], showNpv:true, mult:1.0, d:'Meta de 2,5 GW em operação. VPL de cada carta visível.'},
 {n:'Difícil', goal:3500, cash:900, lg:1.12, cut:[0.12,0.24], showNpv:true, mult:1.5, d:'Meta de 3,5 GW. O pato fica gordo mais rápido e os rivais apertam o LRCAP.'},
 {n:'Brutal', goal:4500, cash:800, lg:1.25, cut:[0.16,0.28], showNpv:false, mult:2.2, d:'Meta de 4,5 GW. Sem VPL nas cartas: você é o analista.'}
];
const LR = { // leilões de dezembro (2º semestre)
 2027:{type:'bess',d:1200}, 2028:{type:'gas',d:1500}, 2029:{type:'bess',d:1500}, 2030:{type:'gas',d:1500},
 2031:{type:'bess',d:1800}, 2032:{type:'gas',d:1800}, 2033:{type:'bess',d:2000}, 2034:{type:'gas',d:1800}
};
const TETO = {bess:1580, gas:2500};
// Árvore de talentos em diagrama unifilar. Cada nó: c = custo em pontos, x/y = posição na malha (núcleo em 0,0),
// r = basta ter UM destes para liberar (sem r, sai do núcleo), f = efeito numérico que o jogo soma em tf(chave).
// Nós com "ic" são subestações; sem "ic", disjuntores no caminho. Depois de mexer em f ou c, rode `npm run talentos`.
const TREE = [
 {k:'d', n:'Desenvolvimento', nodes:[
  {id:'d0',n:'Equipe de campo',c:1,x:0,y:-1.3,f:{capex:0.03},e:'CAPEX 3% menor',d:'Gente boa no terreno erra menos fundação e refaz menos obra.'},
  {id:'d1',n:'Medição solar',c:1,x:-1,y:-2.3,r:['d0'],f:{genS:0.04},e:'+4% de geração solar',d:'Um ano de piranômetro no local antes de fechar o layout. Vale para todas as suas solares, inclusive as prontas.'},
  {id:'dS',ic:'sun',n:'Caçador de irradiação',c:2,x:-2.4,y:-2.3,r:['d1'],f:{cardS:1,genS:0.08},e:'+1 carta solar por semestre e +8% de geração solar',d:'Sua equipe chega antes nos melhores terrenos do sertão. Cuidado: mais sol no Nordeste também engorda a barriga do pato.'},
  {id:'d2',n:'Torre anemométrica',c:1,x:-1,y:-3.5,r:['d1'],f:{genW:0.04},e:'+4% de geração eólica',d:'Dados de vento a 120 m reduzem a incerteza do projeto. Vale para todas as suas eólicas.'},
  {id:'dW',ic:'wind',n:'Caçador de vento',c:2,x:-2.4,y:-3.5,r:['d2','dS'],f:{cardW:1,genW:0.08},e:'+1 carta eólica por semestre e +8% de geração eólica',d:'O vento do Nordeste sopra mais à noite e ajuda um pouco na ponta, quando o sol já foi embora.'},
  {id:'dG',ic:'pin',n:'Radar de recursos',c:2,x:-3.7,y:-2.9,r:['dS','dW'],f:{prosp:1,prospFree:1},e:'Prospecte de graça e duas vezes por semestre',d:'Ligue a camada Sol ou Vento no mapa e escolha o lugar. Com este talento são dois estudos por semestre, sem pagar os R$ 5 mi.'},
  {id:'dR',ic:'gear',n:'Repotenciação total',c:2,x:-1,y:-4.8,r:['d2','dW'],f:{upB:0.5,upC:0.2},e:'Melhorias custam 20% menos e as de geração rendem 50% mais',d:'Tracker passa de +12% para +18% e repowering de +10% para +15%. O desconto vale para qualquer melhoria da Carteira.'},
  {id:'d5',n:'Estudo de conexão',c:1,x:0,y:-2.3,r:['d0'],f:{free:0.10},e:'+10% de margem em todas as barras',d:'Fluxo de potência bem feito acha espaço onde o concorrente viu barra cheia.'},
  {id:'dX',ic:'plug',n:'Engenharia de conexão',c:2,x:0,y:-3.5,r:['d5'],f:{free:0.30,lt:1},e:'+30% de margem nas barras e LT própria sem custo extra',d:'Margem de escoamento é o que mais trava projeto. As cartas com linha de conexão de 30 km deixam de custar mais.'},
  {id:'dH',ic:'hyb',n:'Mestre da hibridização',c:3,x:0,y:-5.9,r:['dX','dR','dP'],f:{hybC:0.4,hybFree:1},e:'Hibridizar custa 40% menos e não gasta ação',d:'Bateria junto da solar ou solar junto da eólica, na mesma conexão e sem usar margem. É o jeito mais rápido de segurar o apagão, porque fica pronto na hora.'},
  {id:'d3',n:'Projeto padrão',c:1,x:1,y:-2.3,r:['d0'],f:{capex:0.03},e:'CAPEX 3% menor',d:'Mesmo desenho, mesmo fornecedor, menos surpresa.'},
  {id:'dC',ic:'crane',n:'Canteiro paralelo',c:3,x:2.4,y:-2.3,r:['d3'],f:{act:1},e:'+1 ação por semestre',d:'Três frentes de obra em vez de duas. Só compensa se você tiver caixa para usar a ação extra.'},
  {id:'d4',n:'Compra antecipada',c:1,x:1,y:-3.5,r:['d3'],f:{capex:0.03},e:'CAPEX 3% menor',d:'Trafo e disjuntor encomendados antes de todo mundo.'},
  {id:'dO',ic:'clock',n:'Obra enxuta',c:3,x:2.4,y:-3.5,r:['d4','dC'],f:{build:1,capex:0.04},e:'Obras 1 semestre mais curtas e CAPEX 4% menor',d:'A usina entra antes no caixa e na reserva do sistema. Vale para as cartas novas e para as baterias do leilão.'},
  {id:'dI',ic:'shield',n:'Seguro de engenharia',c:1,x:3.7,y:-2.9,r:['dC','dO'],f:{ins:1,capex:0.02},e:'Imune a atrasos e embargos de obra, e CAPEX 2% menor',d:'Transformador atrasou ou veio ação civil contra a térmica? A seguradora resolve. Com garantia, o fornecedor também cobra menos.'},
  {id:'dP',ic:'cards',n:'Pipeline premium',c:3,x:1,y:-4.8,r:['d4','dO'],f:{cards:1,capex:0.08},e:'+1 carta por semestre e CAPEX 8% menor',d:'Mais opções na mesa e poder de barganha com o fornecedor.'}]},
 {k:'m', n:'Mercado', nodes:[
  {id:'m0',n:'Mesa de análise',c:1,x:2.3,y:1,f:{ppa:5,merch:0.05},e:'PPAs novos +R$ 5/MWh e receita de PLD +5%',d:'Alguém olhando o preço todo dia já paga o próprio salário.'},
  {id:'m1',n:'Contraparte forte',c:1,x:3.15,y:1.85,r:['m0'],f:{ppa:10},e:'PPAs novos +R$ 10/MWh',d:'Comprador com bom rating aceita contrato longo e preço melhor.'},
  {id:'mP',ic:'deal',n:'Mesa de comercialização',c:2,x:4,y:2.7,r:['m1'],f:{ppa:25},e:'PPAs novos +R$ 25/MWh',d:'Vale para as usinas em que você investir daqui para a frente. PPA já assinado não muda.'},
  {id:'mC',ic:'leaf',n:'Créditos de carbono',c:2,x:4,y:4.1,r:['mP'],f:{carb:15},e:'Solar e eólica +R$ 15/MWh a partir de 2029',d:'Certificado de energia limpa vira receita em cima do PPA, inclusive nas usinas antigas.'},
  {id:'mR',ic:'spill',n:'Gestão de vertimento',c:2,x:3.15,y:4.8,r:['mL','mC'],f:{loss:0.50},e:'Suas usinas perdem metade com vertimento',d:'Previsão melhor e contrato bem escrito diminuem o corte das suas usinas. O medidor do sistema não muda.'},
  {id:'m2',n:'Estudo do edital',c:1,x:2.3,y:2.2,r:['m0'],f:{lrBid:0.04},e:'Lances no LRCAP 4% mais competitivos',d:'Quem lê o edital inteiro não perde leilão por documento.'},
  {id:'mL',ic:'target',n:'Sinal locacional',c:2,x:3.15,y:3.2,r:['m2'],f:{lrBid:0.10,lrPts:1},e:'Lances 10% mais competitivos e +1 ponto extra por LRCAP vencido',d:'O leilão premia quem está no lugar certo. Seu lance concorre como se fosse mais barato, mas você recebe o preço cheio.'},
  {id:'mK',ic:'gavel',n:'Contratos de potência',c:2,x:2.3,y:3.5,r:['m2','m4'],f:{lrPrice:0.15},e:'+15% no preço de cada LRCAP vencido',d:'Quinze anos de receita fixa, agora maior. Combina com Sinal locacional.'},
  {id:'mO',ic:'eye',n:'Leitura do ONS',c:1,x:2.3,y:6,r:['mK','mR','mD'],f:{peek:1,rm:0.25},e:'Veja o evento do próximo semestre e +0,25 GW de reserva',d:'Saber da seca ou do câmbio com seis meses de antecedência muda a carta que você escolhe. O aviso aparece na aba Investir.'},
  {id:'m3',n:'Arbitragem horária',c:1,x:1.45,y:1.85,r:['m0'],f:{merch:0.08},e:'Receita de PLD +8%',d:'Carregar no meio-dia barato e vender na ponta cara, com menos erro.'},
  {id:'mT',ic:'chart',n:'Trader de PLD',c:2,x:0.6,y:2.7,r:['m3'],f:{merch:0.18},e:'Receita de PLD de baterias e térmicas +18%',d:'Quanto mais apertada a reserva, mais cara a ponta e mais você ganha. Só vale para quem não tem contrato.'},
  {id:'m4',n:'Medição na ponta',c:1,x:1.45,y:2.9,r:['m3','m2'],f:{firm:0.10},e:'Suas usinas entregam 10% mais potência firme',d:'Bateria cheia na hora certa conta mais na reserva e derruba o risco de apagão.'},
  {id:'mA',ic:'wave',n:'Serviços ancilares',c:2,x:1.45,y:4.1,r:['m4','mT'],f:{anc:0.10},e:'Baterias +R$ 100 mil/MW.ano',d:'Controle de frequência e de tensão pagos à parte, com ou sem contrato.'},
  {id:'mG',ic:'flame',n:'Gás competitivo',c:2,x:0.6,y:4.1,r:['mT','mA'],f:{gasOm:0.30,gasCo2:0.15},e:'Custo fixo das térmicas 30% menor e CO₂ 15% menor',d:'Molécula direto da chamada pública e manutenção em contrato longo.'},
  {id:'mD',ic:'bolt',n:'Resposta da demanda',c:3,x:1.45,y:5.4,r:['mA','mK'],f:{rm:1.0},e:'+1 GW na margem de reserva do sistema',d:'Indústrias reduzem o consumo na ponta em troca de pagamento. Baixa o risco de apagão uns 9 pontos na hora.'}]},
 {k:'c', n:'Capital', nodes:[
  {id:'c0',n:'Relação com bancos',c:1,x:-2.3,y:1,f:{debt:0.04},e:'Serviço da dívida 4% menor',d:'Café com o gerente certo também é engenharia financeira.'},
  {id:'c1',n:'Rating corporativo',c:1,x:-3.15,y:1.85,r:['c0'],f:{debt:0.05},e:'Serviço da dívida 5% menor',d:'Balanço auditado e covenants em dia. Vale para toda a sua dívida, nova e antiga.'},
  {id:'cD',ic:'percent',n:'Debênture incentivada',c:2,x:-4,y:2.7,r:['c1'],f:{debt:0.10},e:'Serviço da dívida 10% menor',d:'Investidor pessoa física não paga imposto e aceita juro menor. Vale para toda a sua dívida.'},
  {id:'cN',ic:'bank',n:'BNDES/Finame',c:2,x:-4,y:1.3,r:['cD'],f:{capex:0.08},e:'CAPEX 8% menor',d:'Equipamento nacional com linha própria. Vale para cartas, melhorias e para o leilão.'},
  {id:'cP',ic:'stack',n:'Project finance 82%',c:3,x:-4,y:4.3,r:['cD','cG'],f:{eq:0.07},e:'Equity de cada projeto cai de 25% para 18%',d:'O banco coloca mais e você constrói mais com o mesmo caixa. A dívida maior come parte do fluxo depois.'},
  {id:'c2',n:'Tesouraria',c:1,x:-2.3,y:2.2,r:['c0'],f:{tes:12},e:'+R$ 12 mi por semestre',d:'Caixa parado rendendo, sem inventar moda.'},
  {id:'cG',ic:'leaf',n:'Green bond',c:2,x:-3.15,y:3.5,r:['c2'],f:{green:28},e:'+R$ 28 mi por semestre enquanto emitir menos de 1,5 Mt CO₂/ano',d:'O investidor paga pelo selo verde. Passou do limite no medidor de CO₂, o dinheiro para de entrar.'},
  {id:'cH',ic:'globe',n:'Hedge cambial',c:1,x:-2.3,y:3.6,r:['c2'],f:{hedge:1,capex:0.03},e:'Imune a choques de câmbio e CAPEX 3% menor',d:'Módulo e célula são em dólar. Travar o câmbio evita o salto de 12% no CAPEX e tira a gordura do orçamento.'},
  {id:'cI',ic:'rocket',n:'IPO no Novo Mercado',c:3,x:-2.3,y:5.4,r:['cG','cH','cE','cP'],f:{cash:450,score:0.15},e:'+R$ 450 mi agora e pontuação final ×1,15',d:'Sócio novo na bolsa, dinheiro no caixa e vitrine para o recorde.'},
  {id:'c3',n:'Data room',c:1,x:-1.45,y:1.85,r:['c0'],f:{farm:0.08},e:'Venda de 49% paga 8% a mais',d:'Documento organizado acelera a diligência e melhora o preço.'},
  {id:'cF',ic:'recycle',n:'Reciclagem de capital',c:2,x:-0.6,y:2.7,r:['c3'],f:{farm:0.12,farmFree:1},e:'Vender 49% não gasta ação e paga 12% a mais',d:'Constrói, vende metade, constrói de novo. É assim que portfólio pequeno vira grande.'},
  {id:'c4',n:'Governança',c:1,x:-1.45,y:2.9,r:['c3'],f:{tes:12},e:'+R$ 12 mi por semestre',d:'Conselho que funciona corta gasto que ninguém via.'},
  {id:'cE',ic:'people',n:'Sócio estratégico',c:3,x:-0.6,y:4.1,r:['cF','c4'],f:{cash:850},e:'Aporte de R$ 850 mi agora',d:'Uma petroleira quer entrar em renováveis e escolheu você. Quanto antes o dinheiro entra, mais tempo ele tem para render.'}]}
];
const TAL = Object.fromEntries(TREE.flatMap(b=>b.nodes.map(o=>[o.id,{...o,b:b.k,bn:b.n}])));
const UPS = {
 solar:[{k:'hyb',s:'+ Bateria',n:'Hibridizar com bateria',d:'Bateria de 50% da potência no mesmo ponto de conexão, sem usar margem. Carrega o que seria vertido.',capex:p=>0.5*p.mw*5.4,hyb:true},
        {k:'trk',s:'Tracker',n:'Tracker + módulo bifacial',d:'+12% de geração.',capex:p=>p.mw*0.35}],
 wind: [{k:'hys',s:'+ Solar',n:'Hibridizar com solar',d:'Solar de 60% da potência na mesma conexão. Gera de dia, quando o vento do NE cai.',capex:p=>0.6*p.mw*3.3,hyb:true},
        {k:'rep',s:'Repowering',n:'Repowering',d:'Rotores maiores: +10% de fator de capacidade.',capex:p=>p.mw*0.9}],
 bess: [{k:'h6',s:'6 horas',n:'Augmentation para 6 h',d:'+50% de energia: mais arbitragem e mais potência firme na ponta.',capex:p=>p.mw*1.6},
        {k:'gf',s:'Grid-forming',n:'Inversor grid-forming',d:'Presta serviços ancilares: +R$ 120 mil/MW.ano.',capex:p=>p.mw*0.25}],
 gas:  [{k:'cc',s:'Ciclo comb.',n:'Fechar ciclo combinado',d:'Turbina a vapor: CO₂ 38% menor e custo variável menor.',capex:p=>p.mw*1.6},
        {k:'bio',s:'Biometano',n:'Blend biometano/H₂',d:'CO₂ 20% menor; custo fixo +R$ 50 mil/MW.ano.',capex:p=>p.mw*0.3}]
};
// Prospecção: uma vez por semestre o jogador paga um estudo e recebe uma carta solar ou eólica no local que escolher no mapa
const PROSP = {cost:5, sun:4.8, wind:6.0}; // R$ mi; recurso mínimo em kWh/m²/dia e m/s
