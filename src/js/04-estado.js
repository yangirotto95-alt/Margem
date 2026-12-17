// Estado da partida (G) e newGame()
// ===================== Estado =====================
let G = null, LVL = 0, TAB = 'opp';
const has = id => !!(G && G.tal[id]);
// Soma dos efeitos dos talentos ativos para uma chave (ver f em TREE)
const tf = k => (G && G.tsum[k]) || 0;

function newGame(){
  const seed = Math.floor(Math.random()*9e4)+1e4;
  rng = mulberry32(seed);
  const L = LV[LVL];
  G = {seed, t:0, cash:L.cash, actions:2, pts:4, tal:{}, tsum:{}, projects:[], seq:1, slots:{},
    free:Object.fromEntries(SES.map(s=>[s.id,s.m])),
    expAdd:0, loadAdd:0, drought:0, fx:0, cellDisc:1, windBoost:0, carbon:0, ppaAdd:0, ancAdd:0,
    rivalFirm:[], rivalBessNE:0, lrBid:null, lrHist:[], news:[], hist:[], report:null, nextEvent:null, cards:[], sel:null, over:null, modal:null, lrWins:0, frac:0, speed:1, prosp:0, semAcc:0, flow:null, codLines:[]};
  G.nextEvent = rollEvent();
  dealCards();
  pushNews(`${semName(0)}: o Nordeste tem mais de 30 GW de eólica e 25 GW de solar, e exporta no limite das linhas.`);
  TAB = 'opp';
  recordMeters();
  render(); zoomTo(null);
}

