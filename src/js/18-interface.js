// Painéis, abas, modais e renderização
// ===================== Interface =====================
let PANEL_OPEN = true;
const TABS = [['opp','Investir','cards'],['local','Local','pin'],['adv','',''],['tal','Talentos','tree'],['mkt','Mercado','chart']];
const TITLES = {opp:'Investir', local:'Local', tal:'Talentos', mkt:'Mercado'};
function openTab(k){ TAB = k; PANEL_OPEN = true; renderSide(); renderNav(); }
function renderTop(){
  const sh = document.getElementById('shield'), rs = document.getElementById('res'), mt = document.getElementById('meters');
  document.getElementById('menuBtn').innerHTML = IC.menu;
  if (!G){ sh.innerHTML = `<div class="badge">M</div><div class="who"><b>Margem</b><span>investidor do SIN</span></div>`; rs.innerHTML=''; mt.innerHTML=''; return; }
  const L = LV[LVL], F = G.flow || (G.flow = semFlows(Math.min(G.t,15))), M = G.meters, em = emissions();
  const maxA = 2+(has('d3a')?1:0);
  sh.innerHTML = `<div class="badge">${Math.min(G.t+1,16)}</div><div class="who"><b>${semName(Math.min(G.t,15))}</b><span>${L.n} · semestre ${Math.min(G.t+1,16)}/16</span></div>`;
  rs.innerHTML = `<div class="pill" id="pcash" title="Caixa">${IC.coin}<span id="pcashv">${money(G.cash).replace('R$ ','')}</span></div>
    <div class="pill" title="Ações neste semestre">${IC.drop}${G.actions}/${maxA}</div>
    <div class="pill" title="Pontos de talento">${IC.gem}${G.pts}</div>
    <div class="pill" title="Fluxo previsto do semestre" style="padding-left:12px;margin-left:0;font-size:15px;color:${F.net>=0?'#9dff6e':'#ff8f80'}">${F.net>=0?'+':''}${money(F.net).replace('R$ ','')}/sem</div>
    <div class="speed" role="group" aria-label="Velocidade">${[[0,'❚❚'],[1,'1×'],[2,'2×'],[3,'3×']].map(([v,l])=>`<button data-spd="${v}" aria-pressed="${G.speed===v}" aria-label="${v?'Velocidade '+l:'Pausar'}">${l}</button>`).join('')}</div>`;
  rs.querySelectorAll('[data-spd]').forEach(b=>b.onclick=()=>{ G.speed=+b.dataset.spd; renderTop(); renderNav(); });
  const mw = fleetMW(), bmw = buildMW();
  const bar = (ic,bg,pct,col,label,val,sub,extra='') => `<div class="mtr"><div class="ic" style="background:${bg}">${ic}</div><div class="bar">${extra}<i style="width:${clamp(pct,0,100)}%;background:${col}"></i><span><b class="disp" style="font-weight:400">${label}</b><em>${val}</em></span></div><div class="sub">${sub}</div></div>`;
  mt.innerHTML =
    bar(IC.spill,'linear-gradient(#ff8a6b,#e0402a)',M.curt,'linear-gradient(#ff8a6b,#e0402a)','Vertimento',`${fmt(M.share*100,1)}%`,'moratória em 22%') +
    bar(IC.bolt,'linear-gradient(#ffe36b,#f0a400)',M.risk,'linear-gradient(#ffd23f,#ff7a1a)','Apagão',`${fmt(M.risk)}%`,`reserva ${M.RM>=0?'+':''}${fmt(M.RM,1)} GW`) +
    bar(IC.cloud,'linear-gradient(#b6c2cf,#6d7c8d)',em/1.5*100,'linear-gradient(#b6c2cf,#6d7c8d)','CO₂',`${fmt(em,2)} Mt`,em>1.5?'alerta ESG!':'limite 1,5 Mt/ano') +
    bar(IC.fleet,'linear-gradient(#7af0a0,#1ea85a)',mw/L.goal*100,'linear-gradient(#8be25a,#43a51e)','Frota',`${fmt(mw/1000,2)}/${fmt(L.goal/1000,1)} GW`,bmw?`+${fmt(bmw)} MW em obra`:'em operação',`<s style="width:${clamp((mw+bmw)/L.goal*100,0,100)}%"></s>`);
}
function renderNav(){
  const nav = document.getElementById('nav');
  if (!G){ nav.innerHTML = ''; return; }
  const lrN = lrNow() && !G.lrBid ? 1 : 0;
  const counts = {opp:G.over?0:G.cards.length+lrN, tal:G.pts, local:0, mkt:0};
  nav.innerHTML = TABS.map(([k,l,ic])=> k==='adv'
    ? `<button class="adv" id="advance" ${G.modal?'disabled':''} aria-label="${G.over?'Ver resultado':'Pular para o próximo semestre'}"><b>${G.over?'FIM':G.speed?'PULAR ▶▶':'PAUSADO'}</b><small id="advTime">${G.over?'veja o resultado':timeLeft()}</small>${G.over?'':`<i class="fillbg"></i><i class="fill" id="advFill" style="width:calc(${(G.frac*100).toFixed(1)}% - 8px*${G.frac.toFixed(3)})"></i>`}</button>`
    : `<button class="tab" data-tab="${k}" aria-selected="${PANEL_OPEN&&TAB===k}">${IC[ic]}<span>${l}</span>${counts[k]?`<i class="dot">${counts[k]}</i>`:''}</button>`).join('');
  nav.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
    const k = b.dataset.tab;
    sfx('click');
    if (PANEL_OPEN && TAB===k){ PANEL_OPEN=false; renderSide(); renderNav(); return; }
    openTab(k);
  });
  const adv = document.getElementById('advance');
  adv.onclick = ()=>{ if (G.over){ G.modal={type:'end'}; render(); return; } if (!G.speed){ G.speed=1; renderTop(); } advance(); };
}
function timeLeft(){ if (!G) return ''; const sec = Math.ceil((1-G.frac)*SEM_MS/1000/Math.max(1,G.speed)); return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}${G.speed?'':' · pausado'}`; }
function toast(main, sub){
  const tt = document.getElementById('toast');
  tt.innerHTML = `${esc(main)}<small>${esc(sub||'')}</small>`;
  tt.classList.remove('show'); void tt.offsetWidth; tt.classList.add('show');
  const pc = document.getElementById('pcash'); if (pc){ pc.classList.remove('flash'); void pc.offsetWidth; pc.classList.add('flash'); }
}
let LASTF = 0, UIT = 0, SIDESIG = '';
function frame(now){
  const dt = Math.min(250, LASTF ? now-LASTF : 0); LASTF = now;
  if (G && !G.over && !G.modal && G.speed>0 && !document.hidden) progress(dt*G.speed/SEM_MS);
  UIT += dt;
  if (UIT>=200){ UIT = 0; liveUI(); }
  requestAnimationFrame(frame);
}
function liveUI(){
  if (!G || G.over) return;
  const cv = document.getElementById('pcashv'); if (cv) cv.textContent = money(G.cash).replace('R$ ','');
  const at = document.getElementById('advTime'); if (at) at.textContent = timeLeft();
  const af = document.getElementById('advFill'); if (af) af.style.width = `calc(${(G.frac*100).toFixed(2)}% - ${(8*G.frac).toFixed(2)}px)`;
  const ct = document.getElementById('cardTimer'); if (ct) ct.textContent = timeLeft().split(' ')[0];
  document.querySelectorAll('[data-pb]').forEach(r=>{ const p = G.projects.find(x=>x.id===+r.dataset.pb); if (p){ const tot = Math.max(p.total||1,p.left); r.setAttribute('width', (+r.dataset.w)*clamp(1-p.left/tot,0.03,0.99)); } });
  const stg = G.projects.filter(p=>!isOp(p)).map(p=>p.id+':'+Math.floor(specOf(p,false).prog*12)).join(',');
  if (stg !== G._stg){ G._stg = stg; drawDyn(); if (TAB==='local' && PANEL_OPEN){ const sc0 = document.getElementById('side'), tp = sc0.scrollTop; renderSide(); sc0.scrollTop = tp; } }
  const sig = (TAB==='opp'||TAB==='local') ? G.cards.map(c=>G.cash>=cardProject(c).equity?1:0).join('')+'|'+Math.floor(G.cash/40) : '';
  if (PANEL_OPEN && sig !== SIDESIG){ SIDESIG = sig; const sc = document.getElementById('side'), top = sc.scrollTop; renderSide(); sc.scrollTop = top; }
}
function cardArt(tech, mw, cost){
  return `<div class="cardart ${TCOL[tech]}"><div class="art">${techIcon(tech)}</div><div class="nm">${({solar:'Solar',wind:'Eólica',bess:'Bateria',gas:'Térmica'})[tech]}</div>${cost!==null?`<div class="cost">${IC.drop}<b>${cost}</b></div>`:''}${mw?`<div class="lvl">${mw} MW</div>`:''}</div>`;
}
function oppCard(c){
  const s = SE[c.se], st = cardStats(c), L = LV[LVL];
  const okCash = G.cash >= st.p.equity, okAct = G.actions>=1;
  let res = '';
  if (c.tech==='solar') res = `<div>Irradiação <b>${fmt(s.ghi,1)} kWh/m²/dia</b></div><div>Fator de capacidade <b>${fmt(c.fc*100,1)}%</b> · gera das 6h às 18h</div>`;
  if (c.tech==='wind') res = `<div>Vento <b>${fmt(s.v,1)} m/s</b> a 120 m</div><div>Fator de capacidade <b>${fmt(c.fc*100,1)}%</b> · forte à noite e no 2º sem</div>`;
  if (c.tech==='bess') res = `<div>Vertimento local <b>${SUB[SUBOF[c.se]].f>=0.9?'alto':SUB[SUBOF[c.se]].f>=0.5?'médio':'baixo'}</b> (${esc(SUB[SUBOF[c.se]].n)})</div><div>Carrega ao meio-dia, entrega na ponta · 4 h</div>`;
  if (c.tech==='gas') res = `<div>Gás <b>${esc(s.pipe)}</b></div><div>Poluição local <b>${['baixa','média','alta'][s.pop]}</b> · 1,25 kt CO₂/MW.ano</div>`;
  const revTxt = c.tech==='solar'||c.tech==='wind' ? `PPA R$ ${fmt(c.ppa)}/MWh` : c.contract ? `R$ ${fmt(c.contract.price)} mil/MW.ano` : 'merchant (PLD)';
  const fx = c.tech==='solar'?[['vertimento ↑','up']]:c.tech==='wind'?[['vertimento ↑','up'],['firmeza leve','down']]:c.tech==='bess'?[['vertimento ↓','down'],['apagão ↓','down']]:[['apagão ↓↓','down'],['CO₂ ↑','up']];
  const v = L.showNpv ? st.npv : st.cashY;
  return `<div class="box"><div class="opp">${cardArt(c.tech, c.mw, 1)}
    <div style="min-width:0"><button class="loc" data-goto="${c.se}">${esc(s.n)} · ${s.uf}</button>
      <div class="res-lines">${res}</div>
      <div class="stats4"><div class="stat"><small>Seu equity</small><b class="${okCash?'':'neg'}">${money(st.p.equity)}</b></div><div class="stat"><small>${L.showNpv?'VPL':'Caixa/ano'}</small><b class="${v>=0?'pos':'neg'}">${v>=0?'+':''}${money(v)}</b></div><div class="stat"><small>CAPEX</small><b>${money(st.p.capex)}</b></div><div class="stat"><small>${st.gen!==null?'Geração':'Receita'}</small><b>${st.gen!==null?fmt(st.gen,0)+' GWh/ano':revTxt}</b></div></div>
    </div></div>
    <div class="chips" style="margin-top:12px">${st.gen!==null?`<span class="chip">${revTxt}</span>`:''}<span class="chip">obra ${Math.max(1,c.build-(has('d3b')?1:0))} sem</span>${fx.map(([t,k])=>`<span class="chip ${k}">${t}</span>`).join('')}${c.tags.map(g=>`<span class="chip ${g.k}">${esc(g.t)}</span>`).join('')}</div>
    <div class="row" style="justify-content:space-between"><div class="seg" role="group" aria-label="Potência em MW">${c.opts.map(m=>`<button data-mw="${c.id}:${m}" aria-pressed="${m===c.mw}">${m}</button>`).join('')}</div>
    <button class="btn" data-inv="${c.id}" ${okCash&&okAct?'':'disabled'}>${!okAct?'Sem ações':!okCash?'Sem caixa':'Investir'}</button></div></div>`;
}
function lrBox(){
  const lr = lrNow(); if (!lr) return '';
  if (lr.type==='bess'){
    const done = G.lrRes && G.lrRes.year===lr.year;
    return `<div class="box" style="background:linear-gradient(#fff8d8,#ffe28a)"><span class="ribbon red">Evento · dezembro</span>
    <div class="opp"><div class="cardart f-lr"><div class="art">${techIcon('bess')}</div><div class="nm">LRCAP ${lr.year}</div><div class="lvl">${fmt(lr.d)} MW</div></div>
    <div><h3>Leilão de baterias</h3><p class="small" style="margin:4px 0">${done?esc(G.lrRes.msg):`Projete uma bateria nova: escolha o ponto de conexão, dimensione contêineres e augmentation e dispute as etapas inicial e contínua. Teto R$ ${fmt(TETO.bess)} mil/MW.ano, 15 anos. O tempo para enquanto você joga.`}</p></div></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn yellow" id="lropen" ${done?'disabled':''}>${done?'Leilão encerrado':'Entrar no leilão'}</button></div></div>`;
  }
  const el = lrEligible(lr.type), b = G.lrBid;
  return `<div class="box" style="background:linear-gradient(#fff8d8,#ffe28a)"><span class="ribbon red">Evento · dezembro</span>
    <div class="opp"><div class="cardart f-lr"><div class="art">${techIcon(lr.type)}</div><div class="nm">LRCAP ${lr.year}</div><div class="lvl">${fmt(lr.d)} MW</div></div>
    <div><h3>Leilão de ${lr.type==='bess'?'baterias':'potência (térmicas)'}</h3><p class="small" style="margin:4px 0">Teto R$ ${fmt(TETO[lr.type])} mil/MW.ano · 15 anos de receita fixa. Entram ${lr.type==='bess'?'baterias':'térmicas'} suas sem contrato. Não gasta ação.</p>
    ${b?`<p class="small" style="margin:0;color:#8a5a00">Lance: ${fmt(b.ids.reduce((a,id)=>a+G.projects.find(p=>p.id===id).mw,0))} MW a R$ ${fmt(b.price)}</p>`:''}</div></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><span class="xs muted" style="margin-right:auto">${el.length?`${el.length} projeto(s) elegível(is)`:`Sem ${lr.type==='bess'?'baterias':'térmicas'} livres de contrato`}</span><button class="btn yellow" id="lropen" ${el.length?'':'disabled'}>${b?'Mudar lance':'Dar lance'}</button></div></div>`;
}
function oppTab(){
  if (G.over) return `<div class="box"><p>Fim de jogo. Toque em FIM para ver o resultado.</p></div>`;
  const r = G.report;
  return `${r?`<div class="box report"><span class="ribbon blue">${esc(r.title)}</span><ul>${r.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`:''}
    ${has('m2b')?`<div class="box"><span class="ribbon purple">Leitura do ONS</span><p class="small" style="margin:0">Próximo semestre: ${esc(EVENTS.find(e=>e.k===G.nextEvent).t)}</p></div>`:''}
    <div class="row" style="justify-content:space-between"><span class="ribbon red" style="margin:0">Cartas somem em <span id="cardTimer">${timeLeft().split(' ')[0]}</span></span><span class="xs" style="color:#fff;text-shadow:0 1px 0 var(--ink)">${G.actions} ação(ões) restante(s)</span></div>
    ${lrBox()}
    ${G.cards.length?G.cards.map(oppCard).join(''):'<div class="empty">Sem cartas neste semestre. Melhore seus ativos ou avance.</div>'}`;
}
function localTab(){
  if (!G.sel) return `<div class="empty">Toque numa subestação ou numa construção no mapa.</div>`;
  const s = SE[G.sel], sb = SUB[SUBOF[s.id]], E = env(Math.min(G.t,15));
  const mine = G.projects.filter(p=>p.se===s.id);
  return `<div class="box"><span class="ribbon blue">${esc(sb.n)} · ${s.uf}</span><h3 style="font-size:24px">${esc(s.n)}</h3>
    <dl class="kv"><dt>Margem livre</dt><dd>${G.free[s.id]} MW</dd><dt>Irradiação</dt><dd>${fmt(s.ghi,1)} kWh/m²/dia · FC ${fmt(s.ghi*4.7,1)}%</dd><dt>Vento a 120 m</dt><dd>${fmt(s.v,1)} m/s · FC ${fmt(TECH.wind.fc(s)*100,0)}%</dd>
    <dt>Gás natural</dt><dd>${s.gas?esc(s.pipe):'sem gasoduto'}</dd><dt>Poluição local</dt><dd>${['baixa','média','alta'][s.pop]}</dd><dt>Perda por vertimento</dt><dd>solar ${fmt(clamp(E.share*sb.f*1.25,0,.6)*100,1)}% · eólica ${fmt(clamp(E.share*sb.f*0.85,0,.6)*100,1)}%</dd></dl></div>
    ${mine.length?mine.map(assetCard).join(''):'<div class="empty">Você ainda não tem ativos aqui. Procure uma carta deste local na aba Investir.</div>'}`;
}
function assetCard(p){
  const E = env(Math.min(G.t,15)), on = !!(p.contract && p.contract.yrs>0), f = yearFlows(p,E,on);
  const net = (f.net0-f.ds)*p.share, v = assetValue(p,E);
  const ups = UPS[p.tech].map(u=>{
    const own = p.ups[u.k], c = upgradeCost(p,u)*eqShare(), free = u.hyb && has('d2b');
    const can = !G.over && !own && G.cash>=c && (free || G.actions>=1);
    return `<div class="upg"><div><b>${u.n}</b><div class="xs muted">${esc(u.d)}</div></div>${own?'<span class="tag on">FEITO</span>':`<button class="btn sm yellow" data-up="${p.id}:${u.k}" ${can?'':'disabled'}>${money(c)}${free?'':' · 1'+mini('drop')}</button>`}</div>`;
  }).join('');
  const canFarm = !G.over && isOp(p) && p.share===1 && G.actions>=1;
  return `<div class="box"><div class="dio">${dioramaSVG(p)}<span class="dio-name">${TECH[p.tech].n} · ${mwOf(p)} MW</span>${!isOp(p)?`<span class="dio-prog"><i style="width:${(specOf(p,true).prog*100).toFixed(0)}%"></i></span>`:''}</div><div style="min-width:0;margin-top:10px">
    <div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="tag ${isOp(p)?'on':'wip'}">${isOp(p)?'OPERANDO':`OBRA · ${p.left} SEM`}</span>${p.contract?'<span class="chip down">contratado</span>':''}</div>
    <div class="stats4"><div class="stat"><small>Receita/ano</small><b>${money(f.rev*p.share)}</b></div><div class="stat"><small>Caixa/ano</small><b class="${net>=0?'pos':'neg'}">${money(net)}</b></div><div class="stat"><small>Valor</small><b>${money(v)}</b></div><div class="stat"><small>Sua parte</small><b>${fmt(p.share*100)}%</b></div></div>
    <div class="xs muted">${p.ppa?`PPA R$ ${fmt(p.ppa)}/MWh · FC ${fmt(p.fc*100,1)}%`:''}${p.contract?`Contrato R$ ${fmt(p.contract.price)} mil/MW.ano · ${fmt(p.contract.yrs,1)} anos`:(p.tech==='bess'||p.tech==='gas')?'Sem contrato: vive do PLD':''}${p.hb?` · +${p.hb} MW bateria`:''}${p.hs?` · +${p.hs} MW solar`:''}</div></div>
    ${ups}
    <div class="upg"><div><b>Vender 49%</b><div class="xs muted">Farm-down: recebe agora e fica com 51% do fluxo.</div></div>${p.share<1?'<span class="tag on">VENDIDO</span>':`<button class="btn sm blue" data-farm="${p.id}" ${canFarm?'':'disabled'}>${isOp(p)?'+'+money(farmValue(p))+' · 1'+mini('drop'):'só operando'}</button>`}</div></div>`;
}
function talTab(){
  return `<div class="box"><p class="small" style="margin:0">Cada nível tem dois talentos: escolha <b>um</b> e o outro fica bloqueado para sempre. Níveis custam 1, 2, 3 e 3 ${mini('gem')}. Você ganha 1 ${mini('gem')} por semestre e 1 por LRCAP vencido.</p></div>
  ${TREE.map(b=>`<div><div class="branchh"><h3>${b.n}</h3></div>${b.tiers.map((tier,i)=>{
    const taken = tier.find(x=>has(x.id)), prevOk = i===0 || b.tiers[i-1].some(x=>has(x.id));
    const btn = o=>{ const own = has(o.id), no = taken && !own, can = !G.over && !taken && prevOk && G.pts>=TIER_COST[i];
      const cls = own?'own':no?'no':!prevOk?'lock':can?'can':'';
      return `<button class="tal ${cls}" data-tal="${o.id}" ${own||no||!prevOk?'aria-disabled="true"':''}><span class="nm">${esc(o.n)}</span><span class="ef">${esc(o.e)}</span><span class="ct">${own?'✓':no?'✕':!prevOk?'bloq.':TIER_COST[i]+' '+mini('gem')}</span></button>`; };
    return `<div class="tier">${btn(tier[0])}<span class="or">ou</span>${btn(tier[1])}</div>`;}).join('')}</div>`).join('')}`;
}
function mktTab(){
  const E = env(Math.min(G.t,15)), F = semFlows(Math.min(G.t,15));
  const rows = Object.entries(TECH).map(([k,T])=>{ const mw = G.projects.filter(p=>p.tech===k).reduce((a,p)=>a+mwOf(p),0); return mw?`<dt><span style="color:var(--c-${k})">■</span> ${T.n}</dt><dd>${fmt(mw)} MW · ${F.byTech[k]>=0?'+':''}${money(F.byTech[k])}/sem</dd>`:''; }).join('');
  return `${duckBox()}
  <div class="box dark chart"><span class="ribbon blue">Histórico</span>${histSVG()}
    <div class="legend"><span><i style="background:#ef4a3c"></i>Vertimento</span><span><i style="background:#fff"></i>Risco de apagão</span>${['wind','solar','bess','gas'].map(k=>`<span><i style="background:var(--c-${k})"></i>${TECH[k].n}</span>`).join('')}</div></div>
  <div class="box"><span class="ribbon green">Mercado agora</span><dl class="kv">
    <dt>PLD ao meio-dia (NE)</dt><dd>R$ ${fmt(E.pldMid)}/MWh</dd><dt>PLD na ponta</dt><dd>R$ ${fmt(E.pldPeak)}/MWh</dd><dt>Spread das baterias</dt><dd>R$ ${fmt(E.spread)}/MWh</dd>
    <dt>Carbono (SBCE)</dt><dd>${E.carbon?`R$ ${fmt(E.carbon)}/t`:'sem preço ainda'}</dd><dt>Margem de reserva</dt><dd>${fmt(E.RM,1)} GW</dd></dl>
    ${rows?`<span class="ribbon" style="margin-top:8px">Seu portfólio</span><dl class="kv">${rows}</dl>`:''}</div>
  <div class="box"><span class="ribbon purple">Notícias</span><div class="feed">${G.news.slice(0,16).map(n=>`<div>${esc(n)}</div>`).join('')}</div></div>
  <p class="foot" style="color:#d7e8fb">Protótipo. Subestações reais com coordenadas aproximadas; rede e gasodutos esquemáticos. Irradiação e vento são valores típicos de cada região. CAPEX nas faixas do caderno de custos do PDE 2035; teto do LRCAP de baterias do edital Aneel 2026; térmicas com referência no LRCAP de potência de mar/2026. Curva do pato, PLD, eventos e rivais são simulação.</p>`;
}
function renderSide(){
  const panel = document.getElementById('panel'), side = document.getElementById('side');
  document.querySelector('.board').classList.toggle('nogame', !G);
  if (!G){ panel.classList.add('closed'); side.innerHTML = ''; return; }
  panel.classList.toggle('closed', !PANEL_OPEN);
  const bd = document.querySelector('.board'), was = bd.classList.contains('pclosed'); bd.classList.toggle('pclosed', !PANEL_OPEN); if (was === PANEL_OPEN) setTimeout(drawDyn, 60);
  document.getElementById('ptitle').textContent = TITLES[TAB];
  side.innerHTML = TAB==='opp'?oppTab():TAB==='local'?localTab():TAB==='tal'?talTab():mktTab();
  bindSide();
}
function startModal(){
  const rec = loadRec();
  return `<div class="overlay"><div class="modal">
    <div class="logo">MARGEM</div><p>O jogo do investidor do setor elétrico</p>
    <div class="box" style="margin-bottom:12px"><p class="small" style="margin:0 0 6px">De 2027 a 2034, a cada semestre aparecem cartas de investimento em subestações reais: <b>solar</b> onde o sol é forte, <b>eólica</b> onde venta, <b>baterias</b> onde a energia é vertida e <b>térmicas</b> onde chega gás.</p>
    <p class="small" style="margin:0">Cuidado com o pato: cada GW de solar no Nordeste afunda a barriga da curva. Sem potência firme na rampa da tarde, vem o <b>apagão</b>. Bata a meta de GW com o maior patrimônio.</p></div>
    <div class="arenas">${LV.map((l,i)=>`<button class="arena" data-lv="${i}" aria-pressed="${i===LVL}"><b>${l.n}</b><small>${esc(l.d)}</small><span class="rec">${rec[i]!==undefined?'recorde '+money(rec[i]):'sem recorde'}</span></button>`).join('')}</div>
    <div class="row" style="justify-content:center"><button class="btn yellow" id="start" style="font-size:24px;padding:12px 36px">JOGAR</button></div></div></div>`;
}
function menuModal(){
  return `<div class="overlay"><div class="modal" style="width:min(380px,100%)"><button class="closex" id="mclose" aria-label="Fechar">✕</button><h2>Menu</h2>
    <div style="display:grid;gap:12px"><button class="btn ${AU.music?'green':'gray'}" id="mmus">Música: ${AU.music?'ligada':'desligada'}</button><button class="btn ${AU.sfx?'green':'gray'}" id="msfx">Efeitos: ${AU.sfx?'ligados':'desligados'}</button><button class="btn blue" id="mrules">Como jogar</button><button class="btn yellow" id="mnew">Nova partida</button><button class="btn red" id="mquit">Sair para o início</button></div></div></div>`;
}
function rulesModal(){
  return `<div class="overlay"><div class="modal"><button class="closex" id="mclose" aria-label="Fechar">✕</button><h2>Como jogar</h2><div class="box"><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:6px">
    <li><b>2 ações ${mini('drop')} por semestre:</b> investir numa carta, melhorar um ativo ou vender 49% de um ativo operando.</li>
    <li><b>Cartas</b> mostram o recurso do local (sol, vento, gás), CAPEX, seu equity e o VPL. Somem no fim do semestre.</li>
    <li><b>Talentos ${mini('gem')}:</b> em cada nível, escolha um de dois. O outro fica bloqueado.</li>
    <li><b>LRCAP em dezembro:</b> baterias nos anos ímpares, térmicas nos pares. Contrato de 15 anos com receita fixa.</li>
    <li><b>Perde</b> se o risco de apagão ou o vertimento chegarem a 100%, ou se o caixa passar de −R$ 300 mi.</li>
    <li><b>Mapa:</b> role ou pince para dar zoom, arraste para mover, toque numa subestação para ver o local.</li></ul></div></div></div>`;
}
function modalView(){
  if (!G) return startModal();
  if (!G.modal) return '';
  const M = G.modal, L = LV[LVL];
  if (M.type==='menu') return menuModal();
  if (M.type==='rules') return rulesModal();
  if (M.type==='lrgame') return lrGameView(M);
  if (M.type==='lr'){
    const lr = lrNow(), el = lrEligible(lr.type), teto = TETO[lr.type];
    const mw = el.filter(p=>M.ids.includes(p.id)).reduce((a,p)=>a+p.mw,0);
    return `<div class="overlay"><div class="modal"><button class="closex" id="lrclose" aria-label="Fechar">✕</button><h2>LRCAP ${lr.year}</h2>
      <div class="box"><p class="small">Demanda de ${fmt(lr.d)} MW. Vence quem fica abaixo do preço de corte, revelado só depois. Lance alto perde; lance baixo ganha um contrato ruim por 15 anos.</p>
      ${L.n==='Normal'?`<p class="small" style="color:#1f6fc5">Analista: o corte costuma ficar entre R$ ${fmt(Math.round(teto*(1-L.cut[1]*(lr.type==='gas'?0.6:1))))} e R$ ${fmt(Math.round(teto*(1-L.cut[0]*(lr.type==='gas'?0.6:1))))}.</p>`:''}
      ${el.map(p=>`<label class="pick"><input type="checkbox" data-lrp="${p.id}" ${M.ids.includes(p.id)?'checked':''}> ${esc(SE[p.se].n)} · ${p.mw} MW${isOp(p)?'':' (obra)'}<span class="xs muted" style="margin-left:auto">VPL zero: R$ ${fmt(breakevenPrice(p))}</span></label>`).join('')}
      <label class="small" for="lrbid" style="display:block;margin-top:10px">Preço: <b id="lrbv">R$ ${fmt(M.price)}</b> mil/MW.ano · ${fmt(mw)} MW</label>
      <input type="range" id="lrbid" min="${Math.round(teto*0.55/5)*5}" max="${teto}" step="5" value="${M.price}"></div>
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn yellow" id="lrok" ${mw?'':'disabled'}>Registrar lance</button>${G.lrBid?'<button class="btn red" id="lrclear">Retirar</button>':''}</div></div></div>`;
  }
  if (M.type==='end'){
    const O = G.over, mh = G.mh||[];
    const c2 = Math.max(...mh.map(m=>m.curt)) < 70, c3 = Math.max(...mh.map(m=>m.risk)) < 80;
    const crowns = [O.win, c2, c3];
    const share = `Margem · ${L.n}: ${O.win?'missão cumprida':'missão falhou'} com ${crowns.filter(Boolean).length} coroas, ${fmt(O.mw/1000,2)} GW de solar, eólica, baterias e térmicas e ${money(O.sc)} de patrimônio. Quem domestica melhor a curva do pato?`;
    return `<div class="overlay"><div class="modal">
      <h2 style="font-size:40px;color:${O.win?'#ffcf3f':'#ff8f80'}">${O.win?'VITÓRIA!':'DERROTA'}</h2>
      <div class="crowns">${crowns.map(c=>`<span class="${c?'':'off'}">${IC.crown.replace('<svg','<svg class="'+(c?'':'off')+'"')}</span>`).join('')}</div>
      <p class="xs" style="text-align:center;color:#fff;text-shadow:0 1px 0 var(--ink)">Meta de GW · Pato sob controle · Sistema seguro</p>
      <div class="box" style="text-align:center"><h3>${esc(O.t)}</h3><p class="small" style="margin:4px auto 6px">${esc(O.d)}</p><div class="bignum">${money(O.sc)}</div>
      <p class="xs muted" style="margin:4px auto 0">Caixa ${money(G.cash)} + ativos ${money(O.assets)}${esgAlert()?' − 10% ESG':''}${has('c4b')?' × 1,2 IPO':''} × ${fmt(L.mult,1)} da dificuldade${O.win?'':' × 0,5 (missão não cumprida)'}. ${O.isRec?'<b class="pos">Novo recorde!</b>':O.prev!==undefined?`Recorde: ${money(O.prev)}.`:''}</p></div>
      ${O.badges.length?`<div class="badges">${O.badges.map(b=>`<span class="badge">${esc(b)}</span>`).join('')}</div>`:''}
      <div class="box" style="margin-top:8px"><p class="small" id="share" style="margin:0">${esc(share)}</p></div>
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn yellow" id="again">Jogar de novo</button><button class="btn blue" id="copy">Copiar</button><button class="btn gray" id="seemap">Ver mapa</button></div>
      <p class="small" id="copied" aria-live="polite" style="text-align:center;color:#fff;margin:8px 0 0"></p></div></div>`;
  }
  return '';
}
function breakevenPrice(p){
  const E = env(G.t); let lo=300, hi=4000;
  for (let i=0;i<30;i++){ const mid=(lo+hi)/2; const q = {...p, contract:{price:mid, yrs:15}}; (assetValue(q,E,{fresh:!isOp(p)}) > p.equity) ? hi=mid : lo=mid; }
  return Math.round(hi/5)*5;
}
function render(){
  if (G && !G.over){ G.flow = semFlows(G.t); G.meters = {curt:curtMeter(G.t), risk:riskMeter(G.t), RM:reserve(G.t), share:curtYear(G.t)}; }
  renderTop(); renderSide(); renderNav(); drawDyn();
  document.getElementById('ov').innerHTML = modalView(); bindModal();
}
function bindSide(){
  document.querySelectorAll('[data-mw]').forEach(b=>b.onclick=()=>{ const [id,m]=b.dataset.mw.split(':').map(Number); const c=G.cards.find(x=>x.id===id); c.mw=m; renderSide(); });
  document.querySelectorAll('[data-inv]').forEach(b=>b.onclick=()=>invest(+b.dataset.inv));
  document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{ G.sel=b.dataset.goto; drawDyn(); zoomTo(b.dataset.goto); });
  document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{ const [id,k]=b.dataset.up.split(':'); upgrade(+id,k); });
  document.querySelectorAll('[data-farm]').forEach(b=>b.onclick=()=>farmDown(+b.dataset.farm));
  document.querySelectorAll('[data-tal]').forEach(b=>b.onclick=()=>pickTalent(b.dataset.tal));
  const lo = document.getElementById('lropen');
  if (lo) lo.onclick = ()=>{ const lr=lrNow(); if (lr.type==='bess'){ sfx('coin'); openLrGame(); return; } const el=lrEligible(lr.type); G.modal={type:'lr', ids:G.lrBid?[...G.lrBid.ids]:el.map(p=>p.id), price:G.lrBid?G.lrBid.price:Math.round(TETO[lr.type]*0.85/5)*5}; render(); };
}
function bindModal(){
  const $ = id=>document.getElementById(id);
  if (G && G.modal && G.modal.type==='lrgame') bindLrGame(G.modal);
  document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{LVL=+b.dataset.lv; render();});
  if ($('start')) $('start').onclick = ()=>{ auInit(); sfx('coin'); PANEL_OPEN = innerWidth>980 || true; newGame(); };
  document.querySelectorAll('[data-lrp]').forEach(i=>i.onchange=()=>{ const id=+i.dataset.lrp, s=G.modal.ids; i.checked ? s.push(id) : s.splice(s.indexOf(id),1); render(); });
  if ($('lrbid')) $('lrbid').oninput = e=>{ G.modal.price=+e.target.value; $('lrbv').textContent='R$ '+fmt(G.modal.price); };
  if ($('lrok')) $('lrok').onclick = ()=>{ G.lrBid={ids:[...G.modal.ids], price:G.modal.price}; G.modal=null; render(); };
  if ($('lrclear')) $('lrclear').onclick = ()=>{ G.lrBid=null; G.modal=null; render(); };
  if ($('lrclose')) $('lrclose').onclick = ()=>{ G.modal=null; render(); };
  if ($('mclose')) $('mclose').onclick = ()=>{ G.modal=null; render(); };
  if ($('mmus')) $('mmus').onclick = ()=>{ auInit(); setMusic(!AU.music); render(); };
  if ($('msfx')) $('msfx').onclick = ()=>{ auInit(); setSfx(!AU.sfx); sfx('click'); render(); };
  if ($('mrules')) $('mrules').onclick = ()=>{ G.modal={type:'rules'}; render(); };
  if ($('mnew')) $('mnew').onclick = ()=>{ newGame(); };
  if ($('mquit')) $('mquit').onclick = ()=>{ G=null; render(); zoomTo(null); };
  if ($('again')) $('again').onclick = newGame;
  if ($('seemap')) $('seemap').onclick = ()=>{ G.modal=null; render(); };
  if ($('copy')) $('copy').onclick = ()=>{
    const done=m=>{$('copied').textContent=m;}, sel=()=>{const r=document.createRange(); r.selectNodeContents($('share')); const s=getSelection(); s.removeAllRanges(); s.addRange(r);};
    try{ navigator.clipboard.writeText($('share').textContent).then(()=>done('Copiado!'),()=>{sel();done('Texto selecionado: copie com Ctrl+C.');}); }catch(e){ sel(); done('Texto selecionado: copie com Ctrl+C.'); }
  };
}
document.getElementById('menuBtn').onclick = ()=>{ if (!G) return; if (G.over){ G.modal={type:'end'}; } else G.modal={type:'menu'}; render(); };
document.getElementById('pclose').onclick = ()=>{ PANEL_OPEN=false; renderSide(); renderNav(); };

