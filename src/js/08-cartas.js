// Sorteio e montagem das cartas de oportunidade
// ===================== Cartas de oportunidade =====================
function dealCards(){
  const n = 4 + (has('d4b')?1:0);
  const cards = [];
  const extra = []; if (has('d1a')) extra.push('solar'); if (has('d1b')) extra.push('wind');
  const want = [...extra];
  while (want.length < n + extra.length){ const r=rng(); want.push(r<0.30?'solar':r<0.58?'wind':r<0.83?'bess':'gas'); }
  want.forEach(tech=>{ const c = makeCard(tech); if (c && !cards.some(x=>x.se===c.se && x.tech===c.tech)) cards.push(c); });
  G.cards = cards;
}
// seId: local escolhido pelo jogador na prospecção; sem ele, o local é sorteado
function makeCard(tech, seId){
  let pool = SES.filter(s=>G.free[s.id]>=50);
  let w;
  if (tech==='solar'){ pool = pool.filter(s=>s.ghi>=PROSP.sun); w = s=>Math.pow(s.ghi-4.4,2.2); }
  else if (tech==='wind'){ pool = pool.filter(s=>s.v>=PROSP.wind); w = s=>Math.pow(s.v-5.5,2); }
  else if (tech==='bess'){ w = s=>0.4+SUB[SUBOF[s.id]].f; }
  else { pool = pool.filter(s=>s.gas); w = ()=>1; }
  if (seId) pool = pool.filter(s=>s.id===seId);
  if (!pool.length) return null;
  const tot = pool.reduce((a,s)=>a+w(s),0); let r = rng()*tot, s = pool[0];
  for (const q of pool){ r -= w(q); if (r<=0){ s=q; break; } }
  const T = TECH[tech];
  const c = {id:G.seq++, tech, se:s.id, capexMW:U(T.cap[0],T.cap[1]), build:T.build, tags:[], extra:0};
  if (tech==='solar'){ c.fc = T.fc(s)*(has('d1a')?1.05:1); c.ppa = Math.round(U(155,200)/5)*5 + G.ppaAdd + (has('m1a')?15:0); }
  if (tech==='wind'){ c.fc = T.fc(s)*(has('d1b')?1.05:1); c.ppa = Math.round(U(165,215)/5)*5 + G.ppaAdd + (has('m1a')?15:0); }
  if (tech==='bess'){ c.capexMW *= G.cellDisc; if (rng()<0.25){ c.contract = {price:Math.round(U(1150,1420)/5)*5, yrs:15}; c.tags.push({t:'Já tem CRCAP do LRCAP',k:'down'}); } }
  if (tech==='gas'){ if (rng()<0.30){ c.contract = {price:Math.round(U(1950,2350)/10)*10, yrs:15}; c.tags.push({t:'Já tem contrato de potência',k:'down'}); } }
  const rr = rng();
  if (rr<0.14){ c.build++; c.tags.push({t:'Pendência fundiária: +1 semestre',k:'warn'}); }
  else if (rr<0.26){ c.extra = 0.25; c.tags.push({t:'LT de conexão própria de 30 km',k:'warn'}); }
  else if (rr<0.36){ c.capexMW *= 0.95; c.tags.push({t:'Fornecedor com estoque: −5% CAPEX',k:'down'}); }
  else if (rr<0.46 && tech!=='gas'){ c.build++; c.tags.push({t:'Consulta prévia a comunidade: +1 semestre',k:'warn'}); }
  else c.tags.push({t:'Licença prévia emitida',k:''});
  if (tech==='gas' && s.pop===2){ c.build++; c.tags.push({t:'Região metropolitana: licenciamento mais lento e risco de ação civil',k:'up'}); }
  const opts = [50,100,200,300].filter(m=>m<=G.free[s.id] && (tech!=='gas'||m>=100));
  if (!opts.length) return null;
  c.opts = opts; c.mw = opts.includes(200)?200:opts[opts.length-1];
  return c;
}
function cardProject(c){
  const T = TECH[c.tech], capex = (c.capexMW*capexMult() + c.extra)*c.mw;
  const eq = capex*eqShare();
  return {id:0, tech:c.tech, se:c.se, mw:c.mw, fc:c.fc||0, ppa:c.ppa||0, contract:c.contract?{...c.contract}:null,
    capex, debt:capex-eq, equity:eq, left:Math.max(1,c.build-(has('d3b')?1:0)), cod:G.t+c.build, ups:{}, share:1, hb:0, hs:0};
}
function cardStats(c){
  const p = cardProject(c), E = env(G.t);
  const f = yearFlows(p,E,!!p.contract);
  const npv = assetValue(p,E,{fresh:true}) - p.equity;
  const gen = (c.tech==='solar'||c.tech==='wind') ? c.mw*c.fc*8760*(1-lossOf(p,E))/1000 : null;
  return {p, f, npv, gen, cashY:(f.net0-f.ds)};
}
// Locais bons para prospectar, do melhor para o pior: recurso suficiente e margem para pelo menos 50 MW
function prospRank(tech){
  const k = tech==='solar'?'ghi':'v', min = tech==='solar'?PROSP.sun:PROSP.wind;
  return SES.filter(s=>s[k]>=min && (G?G.free[s.id]:s.m)>=50).sort((a,b)=>b[k]-a[k]);
}
