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
function prospect(tech, se){
  if (G.over || G.prosp || G.cash<PROSP.cost || G.cards.some(c=>c.se===se && c.tech===tech)) return;
  const c = makeCard(tech, se); if (!c) return;
  G.cash -= PROSP.cost; G.prosp = true;
  c.mine = true; c.tags.unshift({t:'Prospectada por você',k:'down'}); G.cards.unshift(c);
  pushNews(`${semName(G.t)}: seu estudo de ${tech==='solar'?'irradiação':'vento'} em ${SE[se].n} virou uma oportunidade.`);
  TAB = 'opp'; sfx('coin'); setMask('none'); render(); document.getElementById('side').scrollTop = 0;
  toast('Carta nova!', SE[se].n);
}
function upgradeCost(p,u){ let c = u.capex(p)*capexMult(); if (u.hyb && has('d2b')) c *= 0.6; return c; }
function upgrade(pid, k){
  const p = G.projects.find(x=>x.id===pid), u = UPS[p.tech].find(x=>x.k===k);
  const free = u.hyb && has('d2b');
  if (!p || p.ups[k] || (!free && G.actions<1)) return;
  const capex = upgradeCost(p,u), eq = capex*eqShare();
  if (G.cash < eq) return;
  G.cash -= eq; p.debt += capex-eq; p.capex += capex; p.equity += eq; if (!free) G.actions--;
  p.ups[k] = true;
  const boost = has('d4a')?1.5:1;
  if (k==='trk') p.fc *= 1+0.12*boost;
  if (k==='rep') p.fc *= 1+0.10*boost;
  if (k==='hyb') p.hb = Math.round(p.mw*0.5);
  if (k==='hys') p.hs = Math.round(p.mw*0.6);
  pushNews(`${semName(G.t)}: ${u.n.toLowerCase()} em ${SE[p.se].n}.`);
  render();
}
function farmDown(pid){
  const p = G.projects.find(x=>x.id===pid); if (!p || !isOp(p) || p.share<1 || G.actions<1) return;
  const v = farmValue(p);
  G.cash += v; p.share = 0.51; G.actions--;
  pushNews(`${semName(G.t)}: você vendeu 49% de ${SE[p.se].n} (${TECH[p.tech].n}) por ${money(v)}.`);
  render();
}
function farmValue(p){ return 0.49*Math.max(p.equity, assetValue({...p,share:1},env(G.t)))*1.05; }
function pickTalent(id){
  for (const b of TREE) b.tiers.forEach((tier,i)=>{
    const o = tier.find(x=>x.id===id); if (!o) return;
    if (tier.some(x=>has(x.id))) return;
    if (i>0 && !b.tiers[i-1].some(x=>has(x.id))) return;
    if (G.pts < TIER_COST[i]) return;
    G.pts -= TIER_COST[i]; G.tal[id] = true;
    if (id==='d2a') SES.forEach(s=>{ if (s.m>0) G.free[s.id] += Math.round(s.m*0.25/10)*10; });
    if (id==='d3a') G.actions++;
    if (id==='c4a') G.cash += 1200;
    pushNews(`${semName(G.t)}: talento ${o.n}.`);
  });
  render();
}

