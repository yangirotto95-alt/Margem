// Minigame do leilão de baterias (barramento, containers, augmentation, lance)
// ===================== Minigame do LRCAP de baterias =====================
const BONUS_UF = ['AL','BA','CE','MG','PB','PE','PI','RN'];
const CONT_MWH = 5, DC_COST = 0.95, PCS_COST = 0.85, RTE1 = 0.92, DEG = 0.022;
const betaOf = id => BONUS_UF.includes(SE[id].uf) ? 0.9 : 1;
function tustOf(id){
  if (!G.tust){ G.tust = {}; const base = {pisf:9.2,bac:8.6,rec:7.2,ce:9.6,lne:9.9,nmg:6.8,nor:10.2,spi:4.6,spv:4.1,rj:4.4,sul:5.8,ro:11}; SES.forEach(s=>{ G.tust[s.id] = Math.round((base[SUBOF[s.id]]+U(-1.1,1.1))*10)/10; G.conn = G.conn||{}; G.conn[s.id] = Math.round(U(22,62)); }); }
  return G.tust[id];
}
const connOf = id => { tustOf(id); return G.conn[id]; };
const sohAt = a => a<0 ? 0 : Math.max(0.55, 1 - DEG*a);
function lrDesign(M){
  const mw = M.mw, req = mw*4, nMin = Math.ceil(req/RTE1/CONT_MWH);
  const E = []; for (let y=1;y<=15;y++){ const a = y-0.5; E.push((M.n0*sohAt(a) + (y>5?M.n5*sohAt(a-5):0) + (y>10?M.n10*sohAt(a-10):0))*CONT_MWH*RTE1); }
  const avail = E.map(e=>Math.min(1,e/req)), cd = G.cellDisc*capexMult();
  const capex = M.n0*CONT_MWH*DC_COST*cd + mw*PCS_COST*capexMult() + connOf(M.se);
  const aug5 = M.n5*CONT_MWH*DC_COST*cd*Math.pow(0.95,5), aug10 = M.n10*CONT_MWH*DC_COST*cd*Math.pow(0.95,10);
  const equity = capex*eqShare(), debt = capex-equity, ds = debt/AF(0.075,15)*debtMult();
  const om = mw*0.025 + capex*0.008, tust = tustOf(M.se)*0.012*mw;
  return {req, nMin, E, avail, capex, aug5, aug10, equity, debt, ds, om, tust, minAvail:Math.min(...avail), avgAvail:avail.reduce((a,b)=>a+b)/15};
}
function lrNPV(M, bid, D){
  D = D || lrDesign(M); let v = -D.equity;
  for (let y=1;y<=15;y++){
    const pen = 1 - Math.min(1, 1.5*(1-D.avail[y-1]));
    const rev = bid/1000*M.mw*Math.max(0,pen) + M.mw*(has('m3a')?0.10:0);
    const cf = rev - D.om - D.tust - 0.09*rev - D.ds - (y===5?D.aug5:0) - (y===10?D.aug10:0) + (y===15?0.08*D.capex:0);
    v += cf/Math.pow(1.10, y+1);
  }
  return v;
}
function lrFloor(M, D){ D = D || lrDesign(M); let lo=300, hi=5000; for (let i=0;i<34;i++){ const m=(lo+hi)/2; lrNPV(M,m,D)>0 ? hi=m : lo=m; } return Math.ceil(hi/5)*5; }
function subLim(sub){ return Math.round(SUB[sub].ses.reduce((a,id)=>a+G.free[id],0)*0.75); }
function openLrGame(){
  const lr = lrNow(); if (!lr || lr.type!=='bess') return;
  const L = LV[LVL], cands = SES.filter(s=>G.free[s.id]>=30).sort((a,b)=>betaOf(a.id)-betaOf(b.id) || G.free[b.id]-G.free[a.id]).slice(0,10).map(s=>s.id);
  if (!cands.length){ G.modal = {type:'lrgame', step:'res', ok:false, msg:'Nenhum barramento com margem de 30 MW ou mais.'}; render(); return; }
  const rivals = [], nR = Math.round(lr.d/150*(2.3+0.3*LVL));
  const pool = SES.filter(s=>G.free[s.id]>=50);
  for (let i=0;i<nR;i++){
    const tot = pool.reduce((a,s)=>a+(betaOf(s.id)<1?3:1),0); let r = rng()*tot, s = pool[0];
    for (const q of pool){ r -= betaOf(q.id)<1?3:1; if (r<=0){ s=q; break; } }
    const rmw = Math.max(30,Math.round(U(50,Math.min(250,G.free[s.id]))/10)*10), rn0 = Math.ceil(rmw*4/RTE1/CONT_MWH*U(1.04,1.14));
    const floor = Math.min(TETO.bess-20, Math.round(lrFloor({se:s.id, mw:rmw, n0:rn0, n5:Math.round(rn0*U(0.05,0.12)), n10:Math.round(rn0*U(0.06,0.14))})*U(0.93,1.07)*(1-0.035*LVL)/5)*5);
    rivals.push({id:'r'+i, owner:RIVALS_N[i%RIVALS_N.length], se:s.id, mw:rmw, floor, price:Math.min(TETO.bess, Math.round(floor*U(1.05,1.16)/5)*5), rival:true});
  }
  const se = cands[0], mw = Math.min(100, Math.floor(G.free[se]/10)*10);
  const M = {type:'lrgame', step:'eng', year:lr.year, d:lr.d, cands, se, mw, n0:0, n5:0, n10:0, rivals, log:[], round:0, idle:0};
  M.n0 = Math.ceil(mw*4/RTE1/CONT_MWH*1.08); M.n5 = Math.round(M.n0*0.08); M.n10 = Math.round(M.n0*0.1);
  M.bid = Math.min(TETO.bess, Math.ceil(lrFloor(M)*1.08/5)*5);
  G.modal = M; render();
}
const RIVALS_N = ['Atlas Storage','Caatinga Power','Volt Brasil','Serra Azul','Lítio Capital','Mandacaru BESS','Aurora Armaz.','Sertão Energia','Rio Vivo','Brisa Norte'];
function lrSetBus(M, id){
  M.se = id; M.mw = Math.min(M.mw, Math.floor(G.free[id]/10)*10);
  const nMin = Math.ceil(M.mw*4/RTE1/CONT_MWH); M.n0 = Math.max(M.n0, nMin);
}
function dispatchSVG(M){
  const W=300, H=132, ml=26, mr=6, mt=10, mb=20, mx = M.mw*1.15;
  const X = h => ml + (h+0.5)/24*(W-ml-mr), Y = v => mt + (mx - v)/(2*mx)*(H-mt-mb), bw = (W-ml-mr)/24*0.72;
  let s = `<line x1="${ml}" x2="${W-mr}" y1="${Y(0)}" y2="${Y(0)}" stroke="#5d7899"/>`;
  [M.mw,-M.mw/RTE1].forEach(v=> s += `<text x="${ml-4}" y="${Y(v)+3}" text-anchor="end" fill="#9fb8d4" font-size="9" font-family="Nunito" font-weight="800">${v>0?'+':'−'}${fmt(Math.abs(v))}</text>`);
  let soc = 0, pts = [];
  for (let h=0;h<24;h++){
    let p = 0; if (h>=10 && h<14) p = -M.mw/RTE1; if (h>=18 && h<22) p = M.mw;
    if (p) s += `<rect x="${X(h)-bw/2}" y="${Math.min(Y(0),Y(p))}" width="${bw}" height="${Math.abs(Y(p)-Y(0))}" rx="1.5" fill="${p>0?'#66e05a':'#a35bff'}" stroke="#0b1f3a" stroke-width=".8"/>`;
    soc = clamp(soc + (p<0?25:p>0?-25:0),0,100); pts.push(`${X(h).toFixed(1)} ${(mt+(100-soc)/100*(H-mt-mb)).toFixed(1)}`);
  }
  s += `<path d="M${pts.join('L')}" fill="none" stroke="#ffcf3f" stroke-width="2" stroke-dasharray="4 3"/>`;
  [0,6,12,18,23].forEach(h=> s += `<text x="${X(h)}" y="${H-6}" text-anchor="middle" fill="#9fb8d4" font-size="9" font-family="Nunito" font-weight="800">${h}h</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Despacho diário: carga ao meio-dia e descarga na ponta">${s}</svg>`;
}
function energySVG(M, D){
  const W=300, H=132, ml=30, mr=6, mt=10, mb=20, mx = Math.max(...D.E, D.req)*1.08;
  const X = y => ml + (y-0.5)/15*(W-ml-mr), Y = v => mt + (1-v/mx)*(H-mt-mb), bw = (W-ml-mr)/15*0.7;
  let s = '';
  D.E.forEach((e,i)=>{ const y=i+1, ok = e>=D.req-0.01; s += `<rect x="${X(y)-bw/2}" y="${Y(e)}" width="${bw}" height="${Y(0)-Y(e)}" rx="1.5" fill="${ok?'#3fc6ff':'#ef4a3c'}" stroke="#0b1f3a" stroke-width=".8"/>`; });
  [[6,M.n5],[11,M.n10]].forEach(([y,n])=>{ if (n>0) s += `<text x="${X(y)}" y="${Y(D.E[y-1])-4}" text-anchor="middle" fill="#ffcf3f" font-size="9.5" font-family="Lilita One">+${n}</text>`; });
  s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(D.req)}" y2="${Y(D.req)}" stroke="#fff" stroke-width="2" stroke-dasharray="5 3"/><text x="${W-mr}" y="${Y(D.req)-4}" text-anchor="end" fill="#fff" font-size="9.5" font-family="Nunito" font-weight="900">exigido ${fmt(D.req)} MWh</text>`;
  [1,5,10,15].forEach(y=> s += `<text x="${X(y)}" y="${H-6}" text-anchor="middle" fill="#9fb8d4" font-size="9" font-family="Nunito" font-weight="800">ano ${y}</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Energia útil por ano contra a energia exigida pelo contrato">${s}</svg>`;
}
function lrRight(M){
  const D = lrDesign(M), fl = lrFloor(M,D), npv = lrNPV(M,M.bid,D), ok = G.cash >= D.equity;
  const myRiv = M.rivals.filter(r=>SUBOF[r.se]===SUBOF[M.se]).reduce((a,r)=>a+r.mw,0), lim = subLim(SUBOF[M.se]);
  return `<div class="box dark" style="padding:10px"><span class="ribbon green" style="font-size:13px">Despacho diário</span>${dispatchSVG(M)}
      <div class="legend" style="margin-top:2px"><span><i style="background:#a35bff"></i>Carga (meio-dia)</span><span><i style="background:#66e05a"></i>Descarga ${M.mw} MW × 4 h</span><span><i style="background:#ffcf3f"></i>Estado de carga</span></div></div>
    <div class="box dark" style="padding:10px"><span class="ribbon blue" style="font-size:13px">Energia útil × exigida (15 anos)</span>${energySVG(M,D)}
      <div class="legend" style="margin-top:2px"><span><i style="background:#3fc6ff"></i>Atende</span><span><i style="background:#ef4a3c"></i>Falta energia: multa</span><span>Degradação ${fmt(DEG*100,1)}%/ano</span></div></div>
    <div class="stats4" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="stat"><small>CAPEX</small><b>${money(D.capex)}</b></div>
      <div class="stat"><small>Seu equity</small><b class="${ok?'':'neg'}">${money(D.equity)}</b></div>
      <div class="stat"><small>Augmentation</small><b>${money(D.aug5+D.aug10)}</b></div>
      <div class="stat"><small>O&M + TUST/ano</small><b>${money(D.om+D.tust)}</b></div>
      <div class="stat"><small>Disponib. mín.</small><b class="${D.minAvail>=0.999?'pos':'neg'}">${fmt(D.minAvail*100,0)}%</b></div>
      <div class="stat"><small>Energia/ano</small><b>${fmt(M.mw*4*300/1000,0)} GWh</b></div>
    </div>
    <div class="box" style="background:linear-gradient(#fff8d8,#ffe28a);padding:10px">
      <div class="row" style="justify-content:space-between"><span class="small">VPL zero em <b>R$ ${fmt(fl)}</b></span><span class="small">com β: <b>R$ ${fmt(fl*betaOf(M.se))}</b></span></div>
      <label class="small" for="lgbid" style="display:block;margin-top:6px">Lance inicial: <b id="lgbidv">R$ ${fmt(M.bid)}</b> mil/MW.ano · teto ${fmt(TETO.bess)}</label>
      <input type="range" id="lgbid" min="${Math.round(TETO.bess*0.5/5)*5}" max="${TETO.bess}" step="5" value="${M.bid}">
      <div class="row" style="justify-content:space-between"><span class="small">VPL no lance: <b class="${npv>=0?'pos':'neg'}">${npv>=0?'+':''}${money(npv)}</b></span><span class="xs muted">Subárea: ${fmt(myRiv+M.mw)} MW disputando ${fmt(lim)} MW</span></div>
    </div>
    ${!ok?`<p class="small neg" style="margin:0">Caixa insuficiente para o equity (${money(G.cash)}). Reduza a potência ou os contêineres.</p>`:''}
    <div class="row" style="justify-content:center"><button class="btn yellow" id="lgreg" ${ok?'':'disabled'}>Registrar lance ▶ etapa inicial</button></div>`;
}
function lrEngView(M){
  const D = lrDesign(M);
  const bus = id => { const s = SE[id], b = betaOf(id)<1, riv = M.rivals.filter(r=>r.se===id).length;
    return `<button class="bus ${M.se===id?'on':''}" data-bus="${id}"><b>${esc(s.n)} · ${s.uf}</b><span>${G.free[id]} MW · TUST R$ ${fmt(tustOf(id),1)}/kW.mês · conexão ${money(connOf(id))}</span><span>${b?'<em class="bonus">β 0,9</em>':'<em>sem bônus</em>'} · ${riv} rival(is) · subárea ${esc(SUB[SUBOF[id]].n)}</span></button>`; };
  return `<div class="lrg"><div class="lrcol">
      <div class="box" style="padding:10px"><span class="ribbon" style="font-size:13px">1 · Ponto de conexão</span><div class="buses">${M.cands.map(bus).join('')}</div></div>
      <div class="box" style="padding:10px"><span class="ribbon purple" style="font-size:13px">2 · Dimensionamento</span>
        <label class="small" for="lgmw">Potência contratada: <b id="lgmwv">${M.mw} MW</b> (${M.mw*4} MWh exigidos)</label>
        <input type="range" id="lgmw" min="30" max="${Math.max(30,Math.min(400,Math.floor(G.free[M.se]/10)*10))}" step="10" value="${M.mw}">
        <label class="small" for="lgn0">Contêineres iniciais de ${CONT_MWH} MWh: <b id="lgn0v">${M.n0}</b> <span class="xs muted" id="lgn0x">(mínimo ${D.nMin}, ${M.n0>=D.nMin?'+'+fmt((M.n0/D.nMin-1)*100,0)+'% de sobra':'abaixo do mínimo'})</span></label>
        <input type="range" id="lgn0" min="${Math.ceil(D.nMin*0.85)}" max="${Math.ceil(D.nMin*1.45)}" step="1" value="${M.n0}">
        <label class="small" for="lgn5">Augmentation no ano 5: <b id="lgn5v">+${M.n5}</b> contêineres</label>
        <input type="range" id="lgn5" min="0" max="${Math.ceil(D.nMin*0.35)}" step="1" value="${M.n5}">
        <label class="small" for="lgn10">Augmentation no ano 10: <b id="lgn10v">+${M.n10}</b> contêineres</label>
        <input type="range" id="lgn10" min="0" max="${Math.ceil(D.nMin*0.35)}" step="1" value="${M.n10}">
        <p class="xs muted" style="margin:6px 0 0">Sobra inicial custa CAPEX agora e pesa no equity. Augmentation sai mais barato no futuro (células −5%/ano), mas falta de energia gera multa de 1,5× a indisponibilidade.</p>
      </div></div>
    <div class="lrcol" id="lgright">${lrRight(M)}</div></div>`;
}
// ----- etapas do leilão -----
function lrKey(o){ return o.price*betaOf(o.se)*(o.me && has('m2a') ? 0.92 : 1); }
function lrInitial(M){
  const D = lrDesign(M);
  M.me = {id:'me', me:true, owner:'Você', se:M.se, mw:M.mw, price:M.bid, floor:lrFloor(M,D)};
  M.offers = [...M.rivals.map(r=>({...r})), M.me];
  const ub = {}, us = {};
  M.offers.forEach(o=>{ o.key = lrKey(o); o.active = true; o.status = null; });
  [...M.offers].sort((a,b)=>a.key-b.key || a.mw-b.mw).forEach(o=>{
    const sb = SUBOF[o.se], rb = G.free[o.se]-(ub[o.se]||0), rs = subLim(sb)-(us[sb]||0);
    if (rb>=o.mw && rs>=o.mw){ ub[o.se]=(ub[o.se]||0)+o.mw; us[sb]=(us[sb]||0)+o.mw; }
    else { o.active=false; o.status='fora'; o.why = rb<o.mw ? `barramento ${SE[o.se].n} sem margem` : `subárea ${SUB[sb].n} cheia`; }
  });
  lrClassify(M);
  const out = M.offers.filter(o=>!o.active).length;
  M.log.unshift(`Etapa inicial: ${M.offers.length} lances, ${out} sem capacidade remanescente. Preço corrente R$ ${fmt(lrCur(M))}.`);
  if (!M.me.active) M.log.unshift(`Seu projeto saiu: ${M.me.why}.`);
  M.step = 'init';
}
function lrClassify(M){
  M.offers.forEach(o=>{ o.key = lrKey(o); });
  let rem = M.d, ref = null;
  [...M.offers.filter(o=>o.active)].sort((a,b)=>a.key-b.key || a.mw-b.mw).forEach(o=>{
    o.part = null;
    if (rem<=0){ o.status='nao'; return; }
    if (o.mw<=rem || o.mw-rem<30){ o.status='atendida'; rem -= Math.min(o.mw,rem); ref=o.key; }
    else if (rem>=30){ o.status='marginal'; o.part = rem; rem = 0; ref=o.key; }
    else o.status='nao';
  });
  M.ref = rem>0 ? null : ref;
}
const lrCur = M => M.ref ?? TETO.bess;
function lrRound(M, newBid){
  M.round++; let moved = 0;
  if (newBid && newBid <= M.me.price-5){ M.me.price = newBid; moved++; M.log.unshift(`R${M.round} · você baixou para R$ ${fmt(newBid)}.`); }
  lrClassify(M);
  const ref = lrCur(M);
  M.offers.filter(o=>o.active && !o.me && o.status!=='atendida').forEach(o=>{
    if (o.status==='marginal' && rng()<0.5) return;
    let np = Math.max(o.floor, Math.round(((ref - U(5,25))/betaOf(o.se))/5)*5);
    if (np > o.price-5) np = o.price-5;
    if (np >= o.floor){ o.price = np; moved++; }
  });
  lrClassify(M);
  M.log.unshift(`R${M.round} · ${moved} lance(s) · preço corrente R$ ${fmt(lrCur(M))}.`);
  if (!moved || M.round>=15) lrClose(M);
}
function lrClose(M){
  M.log.unshift(`Etapa contínua encerrada na rodada ${M.round}.`);
  const me = M.me;
  if (me.active && me.status==='marginal'){ M.step = 'rat'; return; }
  lrFinish(M, me.active && me.status==='atendida');
}
function lrFinish(M, won){
  const lr = lrNow(), served = M.offers.filter(o=>o.active && (o.status==='atendida'||o.status==='marginal'));
  const cut = Math.round(Math.max(...served.map(o=>o.price), 0));
  let msg;
  if (won){
    const price = Math.round(M.me.price*(has('m3b')?1.10:1));
    const D = lrDesign(M), npv = lrNPV(M, price, D);
    if (G.cash < D.equity){ M.ok=false; M.msg=`Você venceu, mas não tinha caixa para o equity de ${money(D.equity)}. O contrato foi executado e a garantia perdida.`; G.cash -= 0.06*M.mw; finishRec(M, lr, cut, 0); return; }
    G.cash -= D.equity;
    const p = {id:G.seq++, tech:'bess', se:M.se, mw:M.mw, fc:0, ppa:0, contract:{price, yrs:15}, capex:D.capex, debt:D.debt, equity:D.equity,
      left:Math.max(1, 2-(has('d3b')?1:0)), cod:G.t+2, ups:{}, share:1, hb:0, hs:0,
      omMW:(D.om + D.tust + (D.aug5/Math.pow(1.1,5) + D.aug10/Math.pow(1.1,10))/AF(0.10,15))/M.mw, avail:Math.max(0,1-1.5*(1-D.avgAvail))};
    p.total = p.left; p.slot = (G.slots[M.se] = (G.slots[M.se]||0)+1) - 1;
    G.projects.push(p); G.free[M.se] -= M.mw; G.lrWins++; G.pts++;
    M.ok = true; M.price = price; M.npv = npv;
    M.msg = `Você contratou ${M.mw} MW em ${SE[M.se].n} a R$ ${fmt(price)} mil/MW.ano por 15 anos. A obra começa agora.`;
    finishRec(M, lr, cut, M.mw);
    sfx('win');
  } else {
    M.ok = false; G.cash -= 2;
    M.msg = M.me.active ? `O preço de corte ficou em R$ ${fmt(cut)} e seu lance de R$ ${fmt(M.me.price)} ficou de fora.` : `Seu projeto saiu na etapa inicial: ${M.me.why}.`;
    finishRec(M, lr, cut, 0);
    sfx('lose');
  }
}
function finishRec(M, lr, cut, won){
  M.step = 'res'; M.cut = cut;
  G.lrRes = {year:lr.year, won, cut, msg: won ? `LRCAP ${lr.year} de baterias: você contratou ${won} MW a R$ ${fmt(M.price)} mil/MW.ano (corte R$ ${fmt(cut)}).` : `LRCAP ${lr.year} de baterias: corte a R$ ${fmt(cut)} mil/MW.ano, sem contrato para você.`};
  pushNews(`${semName(G.t)}: ${G.lrRes.msg}`);
}
function supplySVG(M){
  const offs = M.offers.filter(o=>o.active).sort((a,b)=>a.key-b.key || a.mw-b.mw);
  const W=300, H=150, ml=34, mr=6, mt=10, mb=20, tot = offs.reduce((a,o)=>a+o.mw,0), xm = Math.max(tot, M.d*1.1);
  const ks = offs.map(o=>o.key), lo = Math.floor((Math.min(...ks, M.me.floor*betaOf(M.se))-60)/100)*100, hi = Math.ceil((Math.max(...ks)+30)/100)*100;
  const X = v => ml + v/xm*(W-ml-mr), Y = v => mt + (hi-v)/(hi-lo)*(H-mt-mb);
  let s = '', c = 0;
  for (let v=lo; v<=hi; v+=100) s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1d3a62"/><text x="${ml-4}" y="${Y(v)+3}" text-anchor="end" fill="#9fb8d4" font-size="9" font-family="Nunito" font-weight="800">${fmt(v)}</text>`;
  offs.forEach(o=>{ const x0 = X(c), x1 = X(c+o.mw); c += o.mw; const col = o.me ? '#ffcf3f' : o.status==='atendida' ? '#3fc6ff' : o.status==='marginal' ? '#a35bff' : '#4b6584';
    s += `<rect x="${x0}" y="${Y(o.key)}" width="${Math.max(1,x1-x0-0.8)}" height="${Y(lo)-Y(o.key)}" fill="${col}" stroke="#0b1f3a" stroke-width=".8"><title>${esc(o.owner)} · ${esc(SE[o.se].n)} · ${o.mw} MW · R$ ${fmt(o.price)}</title></rect>`; });
  s += `<line x1="${X(M.d)}" x2="${X(M.d)}" y1="${mt}" y2="${H-mb}" stroke="#fff" stroke-width="2" stroke-dasharray="5 3"/><text x="${X(M.d)-3}" y="${mt+9}" text-anchor="end" fill="#fff" font-size="9.5" font-family="Nunito" font-weight="900">demanda ${fmt(M.d)} MW</text>`;
  const fy = Y(M.me.floor*betaOf(M.se)); s += `<line x1="${ml}" x2="${W-mr}" y1="${fy}" y2="${fy}" stroke="#ef4a3c" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${ml+3}" y="${fy-3}" fill="#ff8f80" font-size="9" font-family="Nunito" font-weight="900">seu VPL zero</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de oferta do leilão por preço com β">${s}</svg>`;
}
const STLR = {atendida:'ATENDIDA', marginal:'MARGINAL', nao:'NÃO ATENDIDA', fora:'FORA'};
function lrAuctionView(M){
  const me = M.me, cur = lrCur(M), st = me.active ? me.status : 'fora';
  const col = {atendida:'green', marginal:'purple', nao:'red', fora:'red'}[st];
  const cover = Math.max(300, Math.round(((cur-5)/betaOf(M.se)/(has('m2a')?0.92:1))/5)*5);
  return `<div class="lrg"><div class="lrcol">
      <div class="box dark" style="padding:10px"><span class="ribbon" style="font-size:13px">Preço corrente · rodada ${M.round}</span>
        <div class="callouts"><div>Preço corrente (com β)<b>R$ ${fmt(cur)}</b></div><div>Demanda<b>${fmt(M.d)} MW</b></div><div>Seu lance<b>R$ ${fmt(me.price)}</b></div><div>Seu VPL zero<b>R$ ${fmt(me.floor)}</b></div></div>
        <div style="margin-top:8px"><span class="ribbon ${col}" style="margin:0">${STLR[st]}${st==='marginal'?` · ${me.part} MW`:''}</span></div></div>
      ${M.step==='init' ? `<div class="box" style="padding:10px"><p class="small" style="margin:0 0 8px">${me.active?'Seu projeto garantiu margem no barramento e na subárea. Agora começa a disputa de preço por rodadas.':'Seu projeto não coube na capacidade remanescente.'}</p><div class="row" style="justify-content:center">${me.active?'<button class="btn yellow" id="lgcont">Abrir etapa contínua</button>':'<button class="btn red" id="lgend">Ver resultado</button>'}</div></div>` : ''}
      ${M.step==='cont' ? `<div class="box" style="padding:10px">
        <label class="small" for="lgnb">Novo lance (até R$ ${fmt(me.price-5)}):</label>
        <div class="row"><input type="number" id="lgnb" step="5" value="${st==='atendida'?me.price:Math.min(me.price-5,cover)}" style="flex:1;min-width:0;padding:7px;border:2.5px solid var(--ink);border-radius:8px;font-family:var(--f-disp);font-size:16px"><button class="btn sm" id="lgsend">Lançar</button></div>
        <div class="row" style="margin-top:8px"><button class="btn sm blue" id="lgcover" ${st==='atendida'?'disabled':''}>Cobrir: R$ ${fmt(cover)}${betaOf(M.se)<1?` (R$ ${fmt(cover*betaOf(M.se))} com β)`:''}</button><button class="btn sm gray" id="lghold">Manter</button></div>
        ${Math.min(me.price-5,cover) < me.floor && st!=='atendida' ? `<p class="xs neg" style="margin:6px 0 0">Cobrir agora fica abaixo do seu VPL zero.</p>`:''}</div>` : ''}
      ${M.step==='rat' ? `<div class="box" style="padding:10px"><p class="small">Você é a oferta marginal: cabem só <b>${me.part} MW</b> de ${me.mw} MW. Ratificar reduz o projeto proporcionalmente.</p><div class="row" style="justify-content:center"><button class="btn" id="lgraty">Ratificar ${me.part} MW</button><button class="btn red" id="lgratn">Recusar</button></div></div>`:''}
    </div><div class="lrcol">
      <div class="box dark" style="padding:10px"><span class="ribbon blue" style="font-size:13px">Curva de oferta</span>${supplySVG(M)}
        <div class="legend"><span><i style="background:#ffcf3f"></i>Você</span><span><i style="background:#3fc6ff"></i>Atendida</span><span><i style="background:#a35bff"></i>Marginal</span><span><i style="background:#4b6584"></i>Não atendida</span></div></div>
      <div class="box" style="padding:10px"><span class="ribbon purple" style="font-size:13px">Sala do leilão</span><div class="feed" style="max-height:140px">${M.log.slice(0,14).map(l=>`<div>${esc(l)}</div>`).join('')}</div></div>
    </div></div>`;
}
function lrResView(M){
  return `<div class="box" style="text-align:center"><h3 style="font-size:26px;color:${M.ok?'#2f8f12':'#d3291b'}">${M.ok?'Contrato fechado!':'Sem contrato desta vez'}</h3><p class="small" style="margin:6px auto">${esc(M.msg||'')}</p>
    ${M.ok?`<div class="bignum" style="font-size:34px">R$ ${fmt(M.price)}</div><p class="xs muted">mil/MW.ano · VPL estimado ${M.npv>=0?'+':''}${money(M.npv)} · +1 ponto de talento</p>`:''}
    ${M.cut?`<p class="xs muted">Preço de corte do leilão: R$ ${fmt(M.cut)}</p>`:''}</div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn yellow" id="lgdone">Voltar ao jogo</button></div>`;
}
function lrGameView(M){
  const steps = [['eng','Engenharia'],['init','Etapa inicial'],['cont','Etapa contínua'],['res','Resultado']];
  const idx = {eng:0, init:1, cont:2, rat:2, res:3}[M.step];
  const body = M.step==='eng' ? lrEngView(M) : M.step==='res' ? lrResView(M) : lrAuctionView(M);
  return `<div class="overlay"><div class="modal wide">${M.step==='eng'||M.step==='res'?'<button class="closex" id="lgclose" aria-label="Fechar">✕</button>':''}
    <h2>LRCAP ${M.year||''} · baterias</h2>
    <div class="steps">${steps.map(([k,l],i)=>`<span class="${i===idx?'on':i<idx?'done':''}">${i+1}. ${l}</span>`).join('')}</div>
    ${body}</div></div>`;
}
function bindLrGame(M){
  const $ = id=>document.getElementById(id);
  const refresh = ()=>{ const r = $('lgright'); if (r){ r.innerHTML = lrRight(M); bindLrRight(M); } };
  const sync = ()=>{ const D = lrDesign(M); $('lgmwv').textContent = `${M.mw} MW`; $('lgn0v').textContent = M.n0; $('lgn0x').textContent = `(mínimo ${D.nMin}, ${M.n0>=D.nMin?'+'+fmt((M.n0/D.nMin-1)*100,0)+'% de sobra':'abaixo do mínimo'})`; $('lgn5v').textContent = '+'+M.n5; $('lgn10v').textContent = '+'+M.n10; refresh(); };
  document.querySelectorAll('[data-bus]').forEach(b=>b.onclick=()=>{ lrSetBus(M, b.dataset.bus); sfx('click'); G.sel = M.se; drawDyn(); render(); });
  if ($('lgmw')) $('lgmw').oninput = e=>{ const old = M.mw; M.mw = +e.target.value; M.n0 = Math.max(Math.round(M.n0*M.mw/old), Math.ceil(M.mw*4/RTE1/CONT_MWH*0.85)); M.n5 = Math.round(M.n5*M.mw/old); M.n10 = Math.round(M.n10*M.mw/old); sync(); };
  if ($('lgmw')) $('lgmw').onchange = ()=>render();
  if ($('lgn0')) $('lgn0').oninput = e=>{ M.n0 = +e.target.value; sync(); };
  if ($('lgn5')) $('lgn5').oninput = e=>{ M.n5 = +e.target.value; sync(); };
  if ($('lgn10')) $('lgn10').oninput = e=>{ M.n10 = +e.target.value; sync(); };
  bindLrRight(M);
  if ($('lgcont')) $('lgcont').onclick = ()=>{ M.step='cont'; M.log.unshift('Etapa contínua aberta.'); render(); };
  if ($('lgend')) $('lgend').onclick = ()=>{ lrFinish(M,false); render(); };
  const go = v=>{ lrRound(M, v); sfx(M.me.status==='atendida'?'coin':'click'); render(); };
  if ($('lgsend')) $('lgsend').onclick = ()=>{ const v = Math.round((+$('lgnb').value||0)/5)*5; if (v>M.me.price-5 || v<300){ sfx('err'); return; } go(v); };
  if ($('lgcover')) $('lgcover').onclick = ()=>{ const cur = lrCur(M); go(Math.min(M.me.price-5, Math.max(300, Math.round(((cur-5)/betaOf(M.se)/(has('m2a')?0.92:1))/5)*5))); };
  if ($('lghold')) $('lghold').onclick = ()=>go(null);
  if ($('lgraty')) $('lgraty').onclick = ()=>{ const f = M.me.part/M.mw; M.mw = M.me.part; M.n0 = Math.ceil(M.n0*f); M.n5 = Math.round(M.n5*f); M.n10 = Math.round(M.n10*f); M.me.mw = M.mw; M.me.status='atendida'; M.log.unshift(`Você ratificou ${M.mw} MW.`); lrFinish(M,true); render(); };
  if ($('lgratn')) $('lgratn').onclick = ()=>{ M.me.active=false; M.me.why='não ratificou'; lrFinish(M,false); render(); };
  if ($('lgdone')) $('lgdone').onclick = ()=>{ G.modal = null; TAB = M.ok ? 'local' : 'opp'; if (M.ok){ G.sel = M.se; zoomTo(M.se); } render(); };
  if ($('lgclose')) $('lgclose').onclick = ()=>{ G.modal = null; render(); };
}
function bindLrRight(M){
  const $ = id=>document.getElementById(id);
  if ($('lgbid')) $('lgbid').oninput = e=>{ M.bid = +e.target.value; $('lgbidv').textContent = 'R$ '+fmt(M.bid); };
  if ($('lgbid')) $('lgbid').onchange = ()=>{ const r = $('lgright'); r.innerHTML = lrRight(M); bindLrRight(M); };
  if ($('lgreg')) $('lgreg').onclick = ()=>{ lrInitial(M); sfx('coin'); render(); };
}

