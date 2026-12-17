// Leilões de dezembro (resolução)
// ===================== Leilão (dezembro) =====================
function lrNow(){ return G.t%2===1 ? {...LR[2027+Math.floor(G.t/2)], year:2027+Math.floor(G.t/2)} : null; }
function lrEligible(type){ return G.projects.filter(p=>p.tech===type && !p.contract && p.share===1); }
function resolveLR(){
  const lr = lrNow(); if (!lr) return null;
  if (G.lrRes && G.lrRes.year===lr.year){ const r = G.lrRes, rv = Math.max(0, lr.d - r.won); G.rivalFirm.push({t:G.t+4, gw:rv/1000}); G.rivalBessNEq = (G.rivalBessNEq||[]).concat([{t:G.t+4, gw:rv*0.6/1000}]); G.lrHist.push({year:lr.year, type:lr.type, cut:r.cut, won:r.won}); G.lrBid = null; return r.msg; }
  const L = LV[LVL];
  const cut = Math.round(TETO[lr.type]*(1-U(L.cut[0],L.cut[1])*(lr.type==='gas'?0.6:1))/5)*5;
  let won = 0, msg;
  const b = G.lrBid;
  if (b && b.ids.length){
    const eff = b.price*(1 - tf('lrBid'));
    if (eff <= cut){
      const price = Math.round(b.price*(1 + tf('lrPrice')));
      b.ids.forEach(id=>{ const p = G.projects.find(x=>x.id===id); if (p && !p.contract){ p.contract = {price, yrs:15}; won += p.mw; } });
      G.lrWins++; G.pts += 1 + tf('lrPts');
      msg = `LRCAP ${lr.year} de ${lr.type==='bess'?'baterias':'potência'}: você contratou ${fmt(won)} MW a R$ ${fmt(price)} mil/MW.ano (corte R$ ${fmt(cut)}). +${1+tf('lrPts')} ponto${tf('lrPts')?'s':''} de talento.`;
    } else msg = `LRCAP ${lr.year}: corte a R$ ${fmt(cut)} mil/MW.ano. Seu lance${tf('lrBid')?' com talento':''} de R$ ${fmt(eff)} ficou acima.`;
  } else msg = `LRCAP ${lr.year} de ${lr.type==='bess'?'baterias':'potência'} fechou a R$ ${fmt(cut)} mil/MW.ano sem você.`;
  const rivalMW = Math.max(0, lr.d - won);
  G.rivalFirm.push({t:G.t+4, gw:rivalMW/1000});
  if (lr.type==='bess') G.rivalBessNEq = (G.rivalBessNEq||[]).concat([{t:G.t+4, gw:rivalMW*0.6/1000}]);
  G.lrHist.push({year:lr.year, type:lr.type, cut, won});
  G.lrBid = null;
  return msg;
}

