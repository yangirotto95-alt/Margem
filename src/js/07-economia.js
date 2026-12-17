// Fluxo anual, valor do ativo (VPL) e fluxo semestral
// ===================== Economia de cada projeto =====================
function lossOf(p, E){ const f = SUB[SUBOF[p.se]].f; return clamp(E.share*f*(p.tech==='solar'?1.25:0.85)*(1 - tf('loss')), 0, 0.6); }
function yearFlows(p, E, contractOn){
  const s = SE[p.se], T = TECH[p.tech];
  let rev=0, om=T.om*p.mw, carbon=0;
  const merchMul = 1 + tf('merch');
  const bessMerch = (mw,hours) => mw*365*hours*0.85*E.spread/1e6*(SUB[SUBOF[p.se]].ne?1:0.8)*merchMul;
  const ppa = p.ppa + (E.year>=2029 ? tf('carb') : 0);
  if (p.tech==='solar'){
    let loss = lossOf(p,E); if (p.hb) loss *= Math.max(0.35, 1 - p.hb/p.mw*1.2);
    rev = p.mw*fcOf(p)*8760*(1-loss)*ppa/1e6;
    if (p.hb){ rev += bessMerch(p.hb,4)*0.6; om += 0.25*p.hb; }
  } else if (p.tech==='wind'){
    const loss = lossOf(p,E);
    rev = p.mw*fcOf(p)*8760*(1-loss)*ppa/1e6;
    if (p.hs){ const fcs = s.ghi*0.047; rev += p.hs*fcs*8760*(1-loss*0.8)*ppa/1e6; om += 0.05*p.hs; }
  } else if (p.tech==='bess'){
    const h = p.ups.h6?6:4;
    rev = contractOn ? p.contract.price/1000*p.mw*(p.avail||1) : bessMerch(p.mw,h);
    if (p.omMW!=null) om = p.omMW*p.mw;
    if (contractOn && p.ups.h6) rev += bessMerch(p.mw,2)*0.5;
    rev += p.mw*((p.ups.gf?0.12:0) + tf('anc') + G.ancAdd);
  } else {
    const cvu = p.ups.cc?380:520;
    const disp = 1500*Math.max(0, E.pldPeak-cvu)/1e6*merchMul;
    rev = contractOn ? p.contract.price/1000*p.mw + disp*0.3*p.mw : disp*p.mw;
    om = T.om*p.mw*(1 - tf('gasOm')) + (p.ups.bio?0.05*p.mw:0);
    const hours = contractOn ? 1 : clamp(disp/1.0,0.2,1);
    carbon = co2(p)*p.mw*hours*E.carbon/1000;
  }
  if (p.embargo) rev *= 0.5;
  const tax = 0.09*rev;
  const ds = p.debt/AF(T.r,T.dy)*debtMult();
  return {rev, om, tax, carbon, ds, net0:rev-om-tax-carbon};
}
function assetValue(p, E, opts={}){
  const T = TECH[p.tech];
  const age = opts.fresh ? 0 : Math.max(0, (G.t - p.cod)/2);
  const life = T.life - age, dLeft = Math.max(0, T.dy - age), cLeft = p.contract ? p.contract.yrs : 0;
  const fC = p.contract ? yearFlows(p,E,true) : null, fM = yearFlows(p,E,false);
  let v = 0;
  for (let y=1; y<=Math.round(life); y++){
    const f = (y<=cLeft) ? fC : fM;
    v += (f.net0 - (y<=dLeft ? f.ds : 0))/Math.pow(1.10,y);
  }
  const wait = opts.fresh ? p.left/2 : Math.max(0,p.left)/2;
  return v*p.share/Math.pow(1.10,wait);
}
// Energia entregue no semestre por fonte (GWh), sem descontar a participação vendida
function genSem(p, E, on){
  const g = {solar:0, wind:0, bess:0, gas:0};
  if (p.tech==='solar'||p.tech==='wind'){ const loss=lossOf(p,E); g[p.tech] += p.mw*fcOf(p)*4380*(1-loss)/1000; if (p.hs) g.solar += p.hs*SE[p.se].ghi*0.047*4380*(1-loss)/1000; }
  if (p.tech==='bess') g.bess += p.mw*365/2*(p.ups.h6?6:4)*0.85/1000;
  if (p.hb) g.bess += p.hb*365/2*4*0.85/1000;
  if (p.tech==='gas') g.gas += p.mw*(on?1000:Math.min(1500, 1500*clamp((E.pldPeak-(p.ups.cc?380:520))/600,0,1)))/1000;
  return g;
}
function semFlows(t){
  const E = env(t); const out = {rev:0, cost:0, net:0, byTech:{solar:0,wind:0,bess:0,gas:0}, gen:{solar:0,wind:0,bess:0,gas:0}};
  ops().forEach(p=>{
    const on = !!(p.contract && p.contract.yrs>0);
    const f = yearFlows(p,E,on);
    const net = (f.net0 - f.ds)*p.share/2;
    out.rev += f.rev*p.share/2; out.cost += (f.om+f.tax+f.carbon+f.ds)*p.share/2; out.net += net; out.byTech[p.tech] += net;
    const g = genSem(p,E,on); for (const k in g) out.gen[k] += g[k];
  });
  out.net += tf('tes') + (emissions()<1.5 ? tf('green') : 0);
  return out;
}

