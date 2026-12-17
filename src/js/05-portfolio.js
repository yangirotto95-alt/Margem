// Equity, multiplicadores de CAPEX, emissões, agregados do jogador
// ===================== Portfólio =====================
const eqShare = () => (0.25 - tf('eq')) + (esgAlert()?0.05:0);
const capexMult = () => (1 - tf('capex'))*(G.fx>0 && !tf('hedge')?1.12:1);
const debtMult = () => 1 - tf('debt');
// fator de capacidade com os talentos de geração, que valem também para as usinas prontas
const fcOf = p => p.fc*(1 + (p.tech==='solar'?tf('genS'):p.tech==='wind'?tf('genW'):0));
const isOp = p => p.left<=0;
const ops = () => G.projects.filter(isOp);
function mwOf(p){ return p.mw + (p.hb||0) + (p.hs||0); }
const fleetMW = () => ops().reduce((a,p)=>a+mwOf(p),0);
const buildMW = () => G.projects.filter(p=>!isOp(p)).reduce((a,p)=>a+mwOf(p),0);
function co2(p){ if (p.tech!=='gas') return 0; return 1.25*(p.ups.cc?0.62:1)*(p.ups.bio?0.8:1)*(1 - tf('gasCo2')); } // kt/MW.ano
function emissions(){ return ops().reduce((a,p)=>a+co2(p)*p.mw*p.share,0)/1000; } // Mt/ano
function esgAlert(){ return G && emissions()>1.5; }
// potência firme que o ativo entrega na ponta (MW)
function firmMW(p){
  let f = 0;
  if (p.tech==='wind') f += p.mw*0.08;
  if (p.tech==='bess') f += p.mw*(p.ups.h6?1.05:0.9)*(p.ups.gf?1.05:1);
  if (p.hb) f += p.hb*0.9;
  if (p.tech==='gas') f += p.mw*0.95;
  return f*(1 + tf('firm'));
}
function playerAgg(){
  const a = {windNE:0, solarNE:0, bessNE:0, bessE:0, firm:0};
  ops().forEach(p=>{
    const ne = SUB[SUBOF[p.se]].ne;
    if (p.tech==='wind') a.windNE += p.mw*ne/1000;
    if (p.tech==='solar') a.solarNE += p.mw*ne/1000;
    if (p.hs) a.solarNE += p.hs*ne/1000;
    if (p.tech==='bess'){ const h = p.ups.h6?6:4; a.bessNE += p.mw*ne/1000; a.bessE += p.mw*ne*h/1000; }
    if (p.hb){ a.bessNE += p.hb*ne/1000; a.bessE += p.hb*ne*4/1000; }
    a.firm += firmMW(p);
  });
  a.firm /= 1000; return a;
}

