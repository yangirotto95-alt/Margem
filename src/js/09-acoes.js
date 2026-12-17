// Investir, melhorar, vender participação, escolher talento
// ===================== Ações =====================
function invest(cardId){
  const c = G.cards.find(x=>x.id===cardId); if (!c || G.actions<1) return;
  const p = cardProject(c);
  if (G.cash < p.equity || G.free[c.se] < c.mw) return;
  G.cash -= p.equity; G.free[c.se] -= c.mw; G.actions--;
  p.id = G.seq++; p.total = p.left; p.slot = (G.slots[c.se] = (G.slots[c.se]||0)+1) - 1;
  G.projects.push(p);
  G.cards = G.cards.filter(x=>x.id!==cardId);
  pushNews(`${semName(G.t)}: você iniciou ${TECH[c.tech].n.toLowerCase()} de ${c.mw} MW em ${SE[c.se].n}.`);
  G.sel = c.se; render(); zoomTo(c.se, 1.0);
}
const prospLeft = () => 1 + tf('prosp') - G.prosp;
const prospCost = () => tf('prospFree') ? 0 : PROSP.cost;
function prospect(tech, se){
  if (G.over || prospLeft()<1 || G.cash<prospCost() || G.cards.some(c=>c.se===se && c.tech===tech)) return;
  const c = makeCard(tech, se); if (!c) return;
  G.cash -= prospCost(); G.prosp++;
  c.mine = true; c.tags.unshift({t:'Prospectada por você',k:'down'}); G.cards.unshift(c);
  pushNews(`${semName(G.t)}: seu estudo de ${tech==='solar'?'irradiação':'vento'} em ${SE[se].n} virou uma oportunidade.`);
  TAB = 'opp'; sfx('coin'); setMask('none'); render(); document.getElementById('side').scrollTop = 0;
  toast('Carta nova!', SE[se].n);
}
function upgradeCost(p,u){ return u.capex(p)*capexMult()*(1 - tf('upC') - (u.hyb?tf('hybC'):0)); }
function upgrade(pid, k){
  const p = G.projects.find(x=>x.id===pid), u = UPS[p.tech].find(x=>x.k===k);
  const free = u.hyb && tf('hybFree');
  if (!p || p.ups[k] || (!free && G.actions<1)) return;
  const capex = upgradeCost(p,u), eq = capex*eqShare();
  if (G.cash < eq) return;
  G.cash -= eq; p.debt += capex-eq; p.capex += capex; p.equity += eq; if (!free) G.actions--;
  p.ups[k] = true;
  const boost = 1 + tf('upB');
  if (k==='trk') p.fc *= 1+0.12*boost;
  if (k==='rep') p.fc *= 1+0.10*boost;
  if (k==='hyb') p.hb = Math.round(p.mw*0.5);
  if (k==='hys') p.hs = Math.round(p.mw*0.6);
  pushNews(`${semName(G.t)}: ${u.n.toLowerCase()} em ${SE[p.se].n}.`);
  render();
}
function farmDown(pid){
  const p = G.projects.find(x=>x.id===pid); if (!p || !isOp(p) || p.share<1 || (!tf('farmFree') && G.actions<1)) return;
  const v = farmValue(p);
  G.cash += v; p.share = 0.51; if (!tf('farmFree')) G.actions--;
  pushNews(`${semName(G.t)}: você vendeu 49% de ${SE[p.se].n} (${TECH[p.tech].n}) por ${money(v)}.`);
  render();
}
function farmValue(p){ return 0.49*Math.max(p.equity, assetValue({...p,share:1},env(G.t)))*(1.05 + tf('farm')); }
// Estado de um talento: ativo, livre (caminho aberto) ou fechado
const talOpen = id => !TAL[id].r || TAL[id].r.some(has);
function talSum(){ G.tsum = {}; Object.keys(G.tal).forEach(id=>{ for (const [k,v] of Object.entries(TAL[id].f)) G.tsum[k] = (G.tsum[k]||0) + v; }); }
// Liga o talento e aplica o que vale na hora
function grantTalent(id){
  const f = TAL[id].f; G.tal[id] = true; talSum(); G.flow = null;
  if (f.free) SES.forEach(s=>{ if (s.m>0) G.free[s.id] += Math.round(s.m*f.free/10)*10; });
  if (f.act) G.actions += f.act;
  if (f.cash) G.cash += f.cash;
  G.meters = {curt:curtMeter(G.t), risk:riskMeter(G.t), RM:reserve(G.t), share:curtYear(G.t)};
}
function pickTalent(id){
  const o = TAL[id]; if (!o || G.over || has(id) || !talOpen(id) || G.pts < o.c) return;
  G.pts -= o.c; grantTalent(id);
  pushNews(`${semName(G.t)}: talento ${o.n}.`);
  render();
}
// O que muda hoje, na sua partida, se este talento for ligado
function talPreview(id){
  const read = () => ({net:semFlows(Math.min(G.t,15)).net, eq:G.cards.reduce((a,c)=>a+cardProject(c).equity,0), npv:G.cards.reduce((a,c)=>a+cardStats(c).npv,0), risk:riskMeter(G.t)});
  const a = read(); G.tal[id] = true; talSum();
  try { const b = read(); return {net:b.net-a.net, eq:b.eq-a.eq, npv:b.npv-a.npv, risk:b.risk-a.risk}; } finally { delete G.tal[id]; talSum(); }
}
