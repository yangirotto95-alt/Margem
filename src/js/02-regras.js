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
const TREE = [
 {k:'d', n:'Desenvolvimento', tiers:[
   [{id:'d1a',n:'Caçador de irradiação',e:'+1 carta solar por semestre e +5% de geração solar'},{id:'d1b',n:'Caçador de vento',e:'+1 carta eólica por semestre e +5% de geração eólica'}],
   [{id:'d2a',n:'Engenharia de conexão',e:'+25% de margem em todas as barras'},{id:'d2b',n:'Mestre da hibridização',e:'Hibridizar custa 40% menos e não gasta ação'}],
   [{id:'d3a',n:'Canteiro paralelo',e:'+1 ação por semestre'},{id:'d3b',n:'Obra enxuta',e:'Obras 1 semestre mais curtas'}],
   [{id:'d4a',n:'Repotenciação total',e:'Melhorias de geração rendem 50% mais'},{id:'d4b',n:'Pipeline premium',e:'+1 carta por semestre e CAPEX 10% menor'}]]},
 {k:'m', n:'Mercado e regulação', tiers:[
   [{id:'m1a',n:'Mesa de comercialização',e:'PPAs das cartas +R$ 15/MWh'},{id:'m1b',n:'Trader de PLD',e:'Receita merchant de baterias e térmicas +25%'}],
   [{id:'m2a',n:'Sinal locacional',e:'Lances no LRCAP 8% mais competitivos'},{id:'m2b',n:'Leitura do ONS',e:'Você vê o evento do próximo semestre antes'}],
   [{id:'m3a',n:'Serviços ancilares',e:'Baterias +R$ 100 mil/MW.ano'},{id:'m3b',n:'Contratos de potência',e:'+10% no preço de cada LRCAP vencido'}],
   [{id:'m4a',n:'Créditos de carbono',e:'Solar e eólica +R$ 25/MWh a partir de 2030'},{id:'m4b',n:'Gás competitivo',e:'Custo fixo das térmicas 25% menor'}]]},
 {k:'c', n:'Capital', tiers:[
   [{id:'c1a',n:'Debênture incentivada',e:'Serviço da dívida 15% menor'},{id:'c1b',n:'BNDES/Finame',e:'CAPEX 8% menor'}],
   [{id:'c2a',n:'Green bond',e:'+R$ 20 mi por semestre enquanto emitir menos de 1,5 Mt CO₂/ano'},{id:'c2b',n:'Project finance 82%',e:'Equity de cada projeto cai de 25% para 18%'}],
   [{id:'c3a',n:'Hedge cambial',e:'Imune a choques de câmbio'},{id:'c3b',n:'Seguro de engenharia',e:'Imune a atrasos e embargos de obra'}],
   [{id:'c4a',n:'Sócio estratégico',e:'Aporte de R$ 1,2 bi agora'},{id:'c4b',n:'IPO no Novo Mercado',e:'Pontuação final ×1,2'}]]}
];
const TIER_COST = [1,2,3,3];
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
