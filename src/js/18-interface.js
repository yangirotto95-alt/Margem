// Painéis, abas, modais e renderização
// ===================== Interface =====================
let PANEL_OPEN = true;
const TABS = [['opp','Investir','cards'],['local','Carteira','case'],['adv','',''],['tal','Talentos','tree'],['mkt','Mercado','chart']];
const TITLES = {opp:'Investir', local:'Carteira', tal:'Talentos', mkt:'Mercado'};
let CSORT = 'value';
let SHEET_FULL = false;   // celular: o painel ocupa metade do mapa ou quase toda a altura
let REP_OPEN = true;      // relatório do semestre aberto ou recolhido
const isMobile = () => innerWidth<=980;
function openTab(k){ TAB = k; PANEL_OPEN = true; renderSide(); renderNav(); document.getElementById('side').scrollTop = 0; }
function setSheet(full){ SHEET_FULL = full; renderSide(); }
function renderTop(){
  const sh = document.getElementById('shield'), rs = document.getElementById('res'), mt = document.getElementById('meters');
  document.getElementById('menuBtn').innerHTML = IC.menu;
  if (!G){ sh.innerHTML = `<div class="badge">M</div><div class="who"><b>Margem</b><span>investidor do SIN</span></div>`; rs.innerHTML=''; mt.innerHTML=''; return; }
  const L = LV[LVL], F = G.flow || (G.flow = semFlows(Math.min(G.t,15))), M = G.meters, em = emissions();
  const maxA = 2+(has('d3a')?1:0);
  sh.innerHTML = `<div class="badge">${Math.min(G.t+1,16)}</div><div class="who"><b>${semName(Math.min(G.t,15))}</b><span>${L.n} · ${Math.min(G.t+1,16)} de 16</span></div>`;
  rs.innerHTML = `<div class="pills"><div class="pill" id="pcash" title="Caixa">${IC.coin}<span id="pcashv">${money(G.cash).replace('R$ ','')}</span></div>
    <div class="pill" title="Ações neste semestre">${IC.drop}${G.actions}/${maxA}</div>
    <div class="pill" title="Pontos de talento">${IC.gem}${G.pts}</div>
    <div class="pill" title="Fluxo previsto do semestre" style="color:${F.net>=0?'#a9f58a':'#ffaa9e'}">${F.net>=0?'+':''}${money(F.net).replace('R$ ','')}/sem</div></div>
    <div class="speed" role="group" aria-label="Velocidade">${[[0,'❚❚'],[1,'1×'],[2,'2×'],[3,'3×']].map(([v,l])=>`<button data-spd="${v}" aria-pressed="${G.speed===v}" aria-label="${v?'Velocidade '+l:'Pausar'}">${l}</button>`).join('')}</div>`;
  rs.querySelectorAll('[data-spd]').forEach(b=>b.onclick=()=>{ G.speed=+b.dataset.spd; renderTop(); renderNav(); });
  const mw = fleetMW(), bmw = buildMW();
  const bar = (ic,bg,pct,col,label,val,sub,extra='') => `<div class="mtr"><div class="top"><span class="ic" style="background:${bg}">${ic}</span><b>${label}</b><em>${val}</em></div><div class="bar">${extra}<i style="width:${clamp(pct,0,100)}%;background:${col}"></i></div><div class="sub">${sub}</div></div>`;
  mt.innerHTML =
    bar(MET.cut.ic,MET.cut.bg,M.curt,'linear-gradient(#ff8a6b,#e0402a)',MET.cut.n,`${fmt(M.share*100,1)}%`,'moratória em 22%') +
    riskBar(bar, M) +
    bar(MET.co2.ic,MET.co2.bg,em/1.5*100,'linear-gradient(#b6c2cf,#6d7c8d)',MET.co2.n,`${fmt(em,2)} Mt`,em>1.5?'alerta ESG!':'limite 1,5 Mt/ano') +
    bar(MET.fleet.ic,MET.fleet.bg,mw/L.goal*100,'linear-gradient(#8be25a,#43a51e)',MET.fleet.n,`${fmt(mw/1000,2)}<small>/${fmt(L.goal/1000,1)} GW</small>`,bmw?`+${fmt(bmw)} MW em obra`:'em operação',`<s style="width:${clamp((mw+bmw)/L.goal*100,0,100)}%"></s>`);
}
// Medidor de apagão com a projeção para o fim do semestre (faixa clara) e alerta quando passa de 100%
function riskBar(bar, M){
  const r1 = G.t<15 ? riskAhead(1) : null, hot = r1 && r1.risk>=100, warm = r1 && r1.risk>=85;
  const mon = G.t%2 ? 'dez' : 'jun';
  const sub = r1 ? `${hot?'⚠ ':''}em ${mon} vai a ${fmt(r1.risk)}%` : `reserva ${M.RM>=0?'+':''}${fmt(M.RM,1)} GW`;
  const h = bar(MET.risk.ic,MET.risk.bg,M.risk,'linear-gradient(#ffd23f,#ff7a1a)',MET.risk.n,`${fmt(M.risk)}%${r1?`<small class="to" title="previsão para o fim do semestre"> → ${fmt(r1.risk)}%</small>`:''}`,sub, r1?`<s class="proj" style="width:${clamp(r1.risk,0,100)}%"></s>`:'');
  return hot ? h.replace('<div class="mtr">','<div class="mtr hot">') : warm ? h.replace('<div class="mtr">','<div class="mtr warm">') : h;
}
// Caixa de alerta do ONS na aba Investir
function riskAlert(){
  if (G.over || G.t>=15) return '';
  const r1 = riskAhead(1), r2 = G.t<14 ? riskAhead(2) : null;
  const when = n => semName(G.t+n-1).replace(/^(1º|2º) sem/, m=>m.startsWith('1')?'jun':'dez');
  if (r1.risk>=100){
    const mw = bessNeeded(r1.RM);
    return `<div class="box alert"><span class="ribbon red">Alerta do ONS</span><p class="small" style="margin:0 0 4px"><b>Apagão em ${when(1)} se nada mudar.</b> A reserva vai a ${fmt(r1.RM,1)} GW e o limite é −5 GW. Faltam uns <b>${fmt(mw)} MW</b> de bateria na ponta.</p>
      <p class="xs muted" style="margin:0">Obra nova não fica pronta a tempo. Ações que valem já: <b>hibridizar</b> uma solar com bateria ou fazer <b>augmentation</b> numa bateria (aba Carteira).</p></div>`;
  }
  if (r2 && r2.risk>=100){
    const mw = bessNeeded(r2.RM);
    return `<div class="box alert warm"><span class="ribbon">Aviso do ONS</span><p class="small" style="margin:0 0 4px">Em ${when(2)} o risco de apagão chega a <b>${fmt(r2.risk)}%</b>: a carga cresce ${fmt(1.15*LV[LVL].lg,2)} GW por semestre. Faltam uns <b>${fmt(mw)} MW</b> de bateria.</p>
      <p class="xs muted" style="margin:0">Bateria leva 2 semestres de obra e térmica 3: invista agora para ficar pronta.</p></div>`;
  }
  return '';
}
function renderNav(){
  const nav = document.getElementById('nav');
  if (!G){ nav.innerHTML = ''; return; }
  const lrN = lrNow() && !G.lrBid ? 1 : 0;
  const counts = {opp:G.over?0:G.cards.length+lrN, tal:G.pts, local:0, mkt:0};
  nav.innerHTML = TABS.map(([k,l,ic])=> k==='adv'
    ? held() ? `<button class="adv go" id="advance" ${G.modal?'disabled':''} aria-label="Fechar a aba e voltar ao jogo"><b>CONTINUAR</b><small>relógio parado</small></button>`
    : `<button class="adv" id="advance" ${G.modal?'disabled':''} aria-label="${G.over?'Ver resultado':G.speed?'Pular para o próximo semestre':'Continuar'}"><b>${G.over?'FIM':G.speed?'PULAR ▶▶':'CONTINUAR'}</b><small id="advTime">${G.over?'veja o resultado':timeLeft()}</small>${G.over?'':`<i class="fillbg"></i><i class="fill" id="advFill" style="width:${(G.frac*100).toFixed(1)}%"></i>`}</button>`
    : `<button class="tab" data-tab="${k}" aria-selected="${PANEL_OPEN&&TAB===k}">${IC[ic]}<span>${l}</span>${counts[k]?`<i class="dot">${counts[k]}</i>`:''}</button>`).join('');
  nav.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
    const k = b.dataset.tab;
    sfx('click');
    if (PANEL_OPEN && TAB===k && !(k==='local' && G.sel)){ PANEL_OPEN=false; renderSide(); renderNav(); return; }
    if (k==='local'){ G.sel = null; drawDyn(); }
    openTab(k);
  });
  const adv = document.getElementById('advance');
  adv.onclick = ()=>{ if (G.over){ G.modal={type:'end'}; render(); return; } if (held()){ if (!G.speed){ G.speed=1; renderTop(); } openTab('opp'); return; } if (!G.speed){ G.speed=1; renderTop(); renderNav(); return; } advance(); };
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
  if (G && !G.over && !G.modal && !held() && G.speed>0 && !document.hidden) progress(dt*G.speed/SEM_MS);
  syncStop();
  UIT += dt;
  if (UIT>=200){ UIT = 0; liveUI(); }
  requestAnimationFrame(frame);
}
// Tempo parado: o mapa perde a cor e as animações congelam, aparece o aviso e toca um som na mudança
let WAS_STOP = false;
function syncStop(){
  const on = stopped(), gm = document.querySelector('.game');
  gm.classList.toggle('frozen', on && MASK==='none');   // com a camada de sol ou vento ligada, as cores do mapa ficam
  if (on === WAS_STOP) return;
  WAS_STOP = on; gm.classList.toggle('stopped', on);
  if (on) svgEl().pauseAnimations(); else svgEl().unpauseAnimations();
  if (G && !G.over) sfx(on?'stop':'go');
}
function liveUI(){
  if (!G || G.over) return;
  const cv = document.getElementById('pcashv'); if (cv) cv.textContent = money(G.cash).replace('R$ ','');
  const at = document.getElementById('advTime'); if (at) at.textContent = timeLeft();
  const af = document.getElementById('advFill'); if (af) af.style.width = `${(G.frac*100).toFixed(2)}%`;
  document.querySelectorAll('.stopt').forEach(e=>e.textContent = timeLeft().split(' ')[0]);
  const ct = document.getElementById('cardTimer'); if (ct) ct.textContent = timeLeft().split(' ')[0];
  document.querySelectorAll('[data-pb]').forEach(r=>{ const p = G.projects.find(x=>x.id===+r.dataset.pb); if (p){ const tot = Math.max(p.total||1,p.left); r.setAttribute('width', (+r.dataset.w)*clamp(1-p.left/tot,0.03,0.99)); } });
  const stg = G.projects.filter(p=>!isOp(p)).map(p=>p.id+':'+Math.floor(specOf(p,false).prog*12)).join(',');
  if (stg !== G._stg){ G._stg = stg; drawDyn(); if (TAB==='local' && PANEL_OPEN){ const sc0 = document.getElementById('side'), tp = sc0.scrollTop; renderSide(); sc0.scrollTop = tp; } }
  const sig = (TAB==='opp'||TAB==='local') ? G.cards.map(c=>G.cash>=cardProject(c).equity?1:0).join('')+'|'+Math.floor(G.cash/40) : '';
  if (PANEL_OPEN && sig !== SIDESIG){ SIDESIG = sig; const sc = document.getElementById('side'), top = sc.scrollTop; renderSide(); sc.scrollTop = top; }
}
// Cabeçalho compacto das cartas: ícone, título, local e o número que decide à direita
function cardHead(art, cls, title, sub, right=''){
  return `<div class="chead"><div class="cicon ${cls}">${techIcon(art)}</div><div class="ctitle"><b>${title}</b>${sub}</div>${right}</div>`;
}
// Efeito da carta em cada medidor do topo, como se a obra já estivesse pronta
function cardFx(c){
  const read = () => ({cut:curtYear(G.t)*100, risk:riskMeter(G.t), co2:emissions(), fleet:fleetMW()/1000});
  const a = read(), b = withCard(c, read);
  return [['cut',2,'%',-1],['risk',1,'%',-1],['co2',2,' Mt',-1],['fleet',2,' GW',1]].map(([k,d,u,good])=>{ const x = b[k]-a[k], z = Math.abs(x) < 0.5/10**d; return {k, d:z?0:x, cls:z?'zero':x*good>0?'pos':'neg', txt:z?'–':`${x>0?'↑':'↓'}${fmt(Math.abs(x),d)}${u}`}; });
}
const CINFO = new Set();   // cartas com os detalhes abertos
// Frente da carta só com ícones e números; o que é técnico fica no botão "i"
function oppCard(c){
  const s = SE[c.se], st = cardStats(c), L = LV[LVL], open = CINFO.has(c.id), sub = SUB[SUBOF[c.se]];
  const okCash = G.cash >= st.p.equity, okAct = G.actions>=1, v = L.showNpv ? st.npv : st.cashY, perSem = st.cashY/2;
  const brl = x => money(x).replace('R$ ',''), sign = x => x>=0?'+':'';
  const it = (ic,txt,label,cls='') => `<span class="${cls}" title="${label}" aria-label="${label}: ${txt}">${ic}<b>${txt}</b></span>`;
  const res = c.tech==='solar' ? it(SUNI, fmt(s.ghi,1), 'Irradiação, kWh/m²/dia') : c.tech==='wind' ? it(WINDI, fmt(s.v,1), 'Vento, m/s')
    : it(IC.deal, c.contract?`${c.contract.yrs} anos`:'PLD', c.contract?'Contrato de receita fixa':'Receita de mercado, sem contrato');
  const fx = cardFx(c), warn = c.tags.some(g=>g.k==='warn'||g.k==='up');
  const rows = [['CAPEX',money(st.p.capex)], ['Seu equity',money(st.p.equity)], ['Caixa por ano',sign(st.cashY)+money(st.cashY)],
    ['Receita', c.ppa?`PPA R$ ${fmt(c.ppa)}/MWh`:c.contract?`R$ ${fmt(c.contract.price)} mil/MW.ano`:'merchant (PLD)'],
    ...(st.gen!==null?[['Geração',`${fmt(st.gen,0)} GWh/ano`],['Fator de capacidade',`${fmt(c.fc*100,1)}%`]]:[]),
    ...(c.tech==='solar'?[['Irradiação',`${fmt(s.ghi,1)} kWh/m²/dia`]]:c.tech==='wind'?[['Vento a 120 m',`${fmt(s.v,1)} m/s`]]
      :c.tech==='bess'?[['Duração','4 h'],['Vertimento local',sub.f>=0.9?'alto':sub.f>=0.5?'médio':'baixo']]:[['Gás',esc(s.pipe)],['Poluição local',['baixa','média','alta'][s.pop]]])];
  return `<div class="box card opp">${cardHead(c.tech, TCOL[c.tech], `${TNAME[c.tech]} ${c.mw} MW`, `<button class="loc" data-goto="${c.se}">${esc(s.n)} · ${s.uf}${c.mine?' ★':''}</button>`,
      `<div class="ckey"><small>${L.showNpv?'VPL':'Caixa/ano'}</small><b class="${v>=0?'pos':'neg'}">${sign(v)}${brl(v)}</b></div>`)}
    <div class="cmain">${it(IC.coin, brl(st.p.equity), 'Seu equity', okCash?'':'neg')}${it('', `${sign(perSem)}${brl(perSem)}/sem`, 'Caixa por semestre', perSem>=0?'pos':'neg')}${it(IC.crane, `${st.p.left} sem`, 'Obra')}${res}</div>
    <button class="cfx" data-sim="${c.id}" aria-label="Efeito nos medidores: ${fx.map(f=>`${MET[f.k].n} ${f.txt}`).join(', ')}. Testar na curva do pato">${fx.map(f=>`<span class="${f.cls}" title="${MET[f.k].n}">${metIc(f.k)}${f.txt}</span>`).join('')}<i aria-hidden="true">›</i></button>
    ${open?`<div class="cinfo"><dl class="kv">${rows.map(([k,x])=>`<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl><div class="chips">${c.tags.map(g=>`<span class="chip ${g.k}">${esc(g.t)}</span>`).join('')}</div></div>`:''}
    <div class="cfoot"><div class="seg" role="group" aria-label="Potência em MW">${c.opts.map(m=>`<button data-mw="${c.id}:${m}" aria-pressed="${m===c.mw}">${m}</button>`).join('')}</div>
    <button class="ibtn ${warn?'warn':''}" data-info="${c.id}" aria-expanded="${open}" aria-label="${warn?'Detalhes, com um aviso':'Detalhes'}">${warn?'!':'i'}</button>
    <button class="btn sm" data-inv="${c.id}" ${okCash&&okAct?'':'disabled'}>${!okAct?'Sem ações':!okCash?'Sem caixa':`Investir ${mini('drop')}`}</button></div></div>`;
}
function lrBox(){
  const lr = lrNow(); if (!lr) return '';
  if (lr.type==='bess'){
    const done = G.lrRes && G.lrRes.year===lr.year;
    return `<div class="box card event">${cardHead('bess','f-lr','Leilão de baterias',`<span class="xs muted">LRCAP ${lr.year} · dezembro · ${fmt(lr.d)} MW</span>`)}
    <p class="small" style="margin:0">${done?esc(G.lrRes.msg):`Projete uma bateria nova e dispute 15 anos de receita fixa. Teto R$ ${fmt(TETO.bess)} mil/MW.ano. O relógio para enquanto você joga.`}</p>
    <div class="cfoot"><button class="btn sm yellow" id="lropen" ${done?'disabled':''}>${done?'Leilão encerrado':'Entrar no leilão'}</button></div></div>`;
  }
  const el = lrEligible(lr.type), b = G.lrBid;
  return `<div class="box card event">${cardHead(lr.type,'f-lr',`Leilão de ${lr.type==='bess'?'baterias':'potência (térmicas)'}`,`<span class="xs muted">LRCAP ${lr.year} · dezembro · ${fmt(lr.d)} MW</span>`)}
    <p class="small" style="margin:0">Teto R$ ${fmt(TETO[lr.type])} mil/MW.ano · 15 anos de receita fixa. Entram ${lr.type==='bess'?'baterias':'térmicas'} suas sem contrato. Não gasta ação.</p>
    ${b?`<p class="small" style="margin:4px 0 0;color:#8a5a00">Lance: ${fmt(b.ids.reduce((a,id)=>a+G.projects.find(p=>p.id===id).mw,0))} MW a R$ ${fmt(b.price)}</p>`:''}
    <div class="cfoot"><span class="xs muted">${el.length?`${el.length} projeto(s) elegível(is)`:`Sem ${lr.type==='bess'?'baterias':'térmicas'} livres de contrato`}</span><button class="btn sm yellow" id="lropen" ${el.length?'':'disabled'}>${b?'Mudar lance':'Dar lance'}</button></div></div>`;
}
function oppTab(){
  if (G.over) return `<div class="box"><p>Fim de jogo. Toque em FIM para ver o resultado.</p></div>`;
  const pr = G.prosp ? `<div class="prosp"><span>Prospecção feita. Novo estudo no próximo semestre.</span></div>` : `<div class="prosp"><span><b>Escolha você o lugar</b>Abra o mapa e prospecte um ponto.</span><button class="btn sm gray" data-pmask="sun">${SUNI}Sol</button><button class="btn sm gray" data-pmask="wind">${WINDI}Vento</button></div>`;
  return `${riskAlert()}
    ${has('m2b')?`<div class="box"><span class="ribbon purple">Leitura do ONS</span><p class="small" style="margin:0">Próximo semestre: ${esc(EVENTS.find(e=>e.k===G.nextEvent).t)}</p></div>`:''}
    <div class="secthead"><b>Cartas somem em <span id="cardTimer">${timeLeft().split(' ')[0]}</span></b><span>${G.actions===1?'resta 1 ação':`restam ${G.actions} ações`}</span></div>
    ${pr}${lrBox()}
    ${G.cards.length?G.cards.map(oppCard).join(''):'<div class="empty">Sem cartas neste semestre. Melhore seus ativos ou avance.</div>'}`;
}
// Carteira: todos os ativos em lista, com números para decidir melhoria ou venda, e as ações na mesma linha
function portfolioTab(){
  if (!G.projects.length) return `<div class="empty">Você ainda não tem ativos. Invista numa carta na aba Investir.<br><br>Toque numa subestação no mapa para ver o local.</div>`;
  const E = env(Math.min(G.t,15));
  const rows = G.projects.map(p=>{
    const on = !!(p.contract && p.contract.yrs>0), f = yearFlows(p,E,on), g = genSem(p,E,on);
    return {p, gen:(g.solar+g.wind+g.bess+g.gas)*2*p.share, rev:f.rev*p.share, cash:(f.net0-f.ds)*p.share, val:assetValue(p,E), firm:firmMW(p)};
  });
  const key = {value:r=>r.val, cash:r=>r.cash, mw:r=>mwOf(r.p), firm:r=>r.firm}[CSORT];
  rows.sort((a,b)=>key(b)-key(a));
  const sum = k => rows.reduce((a,r)=>a+r[k],0), opMW = fleetMW(), bMW = buildMW();
  const upBtn = (p,u)=>{
    if (p.ups[u.k]) return `<span class="act done">✓ ${esc(u.s||u.n)}</span>`;
    const c = upgradeCost(p,u)*eqShare(), free = u.hyb && has('d2b');
    const can = !G.over && G.cash>=c && (free || G.actions>=1);
    return `<button class="act" data-up="${p.id}:${u.k}" ${can?'':'disabled'} title="${esc(u.n+': '+u.d)}"><b>${esc(u.s||u.n)}</b><small>${money(c)}${free?'':' · 1'+mini('drop')}</small></button>`;
  };
  const farmBtn = p=>{
    if (p.share<1) return `<span class="act done">✓ 49% vendido</span>`;
    if (!isOp(p)) return '';
    const can = !G.over && G.actions>=1;
    return `<button class="act sell" data-farm="${p.id}" ${can?'':'disabled'}><b>Vender 49%</b><small>+${money(farmValue(p))} · 1${mini('drop')}</small></button>`;
  };
  return `<div class="box"><span class="ribbon blue">Seu portfólio</span>
    <div class="anums"><div><small>Operando</small><b>${fmt(opMW)} MW</b></div><div><small>Em obra</small><b>${fmt(bMW)} MW</b></div><div><small>Caixa/ano</small><b class="${sum('cash')>=0?'pos':'neg'}">${money(sum('cash'))}</b></div><div><small>Valor</small><b>${money(sum('val'))}</b></div></div>
    <div class="row" style="justify-content:space-between;gap:6px"><span class="xs muted">Ordenar</span><div class="seg" role="group" aria-label="Ordenar carteira">${[['value','Valor'],['cash','Caixa'],['mw','MW'],['firm','Firme']].map(([k,l])=>`<button data-csort="${k}" aria-pressed="${CSORT===k}">${l}</button>`).join('')}</div></div></div>
    ${rows.map(r=>{ const p = r.p, s = SE[p.se];
      return `<div class="box asset"><div class="ahead"><span class="tdot" style="background:var(--c-${p.tech})"></span><button class="loc" data-asset="${p.se}">${TECH[p.tech].n} · ${mwOf(p)} MW</button><span class="tag ${isOp(p)?'on':'wip'}">${isOp(p)?(p.contract?'CONTRATO':'OPERANDO'):`OBRA · ${Math.ceil(p.left)} SEM`}</span></div>
        <div class="xs muted" style="margin:-2px 0 6px">${esc(s.n)} · ${s.uf}${p.contract?` · LRCAP R$ ${fmt(p.contract.price)} por ${fmt(p.contract.yrs,1)} anos`:p.ppa?` · PPA R$ ${fmt(p.ppa)}/MWh`:' · vive do PLD'}${p.share<1?' · sua parte 51%':''}</div>
        <div class="anums"><div><small>Energia/ano</small><b>${fmt(r.gen,0)} GWh</b></div><div><small>${r.firm?'Firme':'Receita/ano'}</small><b>${r.firm?fmt(r.firm,0)+' MW':money(r.rev)}</b></div><div><small>Caixa/ano</small><b class="${r.cash>=0?'pos':'neg'}">${money(r.cash)}</b></div><div><small>Valor</small><b>${money(r.val)}</b></div></div>
        <div class="acts">${UPS[p.tech].map(u=>upBtn(p,u)).join('')}${farmBtn(p)}</div></div>`; }).join('')}
    <p class="xs muted" style="margin:2px">Valor = VPL a 10% do fluxo que ainda falta. Vender 49% paga um prêmio de 5% sobre esse valor (ou sobre o equity, o que for maior), mas você perde metade do caixa futuro.</p>`;
}
function localTab(){
  if (!G.sel) return portfolioTab();
  const s = SE[G.sel], sb = SUB[SUBOF[s.id]], E = env(Math.min(G.t,15));
  const mine = G.projects.filter(p=>p.se===s.id);
  return `<button class="btn sm blue" id="backcart">← Toda a carteira</button>${MASK!=='none'?prospBox(s):''}<div class="box"><span class="ribbon blue">${esc(sb.n)} · ${s.uf}</span><h3>${esc(s.n)}</h3>
    <dl class="kv"><dt>Margem livre</dt><dd>${G.free[s.id]} MW</dd><dt>Irradiação</dt><dd>${fmt(s.ghi,1)} kWh/m²/dia · FC ${fmt(s.ghi*4.7,1)}%</dd><dt>Vento a 120 m</dt><dd>${fmt(s.v,1)} m/s · FC ${fmt(TECH.wind.fc(s)*100,0)}%</dd>
    <dt>Gás natural</dt><dd>${s.gas?esc(s.pipe):'sem gasoduto'}</dd><dt>Poluição local</dt><dd>${['baixa','média','alta'][s.pop]}</dd><dt>Perda por vertimento</dt><dd>solar ${fmt(clamp(E.share*sb.f*1.25,0,.6)*100,1)}% · eólica ${fmt(clamp(E.share*sb.f*0.85,0,.6)*100,1)}%</dd></dl></div>
    ${MASK==='none'?prospBox(s):''}
    ${mine.length?mine.map(assetCard).join(''):'<div class="empty">Você ainda não tem ativos aqui. Procure uma carta deste local na aba Investir.</div>'}`;
}
// Prospecção: transforma o mapa de sol e vento em decisão. Um estudo por semestre gera uma carta no local escolhido
function prospBox(s){
  if (G.over) return '';
  const line = (tech, v, min, un, fc)=>{
    const r = prospRank(tech), i = r.findIndex(x=>x.id===s.id), has1 = G.cards.some(c=>c.se===s.id && c.tech===tech);
    const why = v<min ? 'fraco aqui' : G.free[s.id]<50 ? 'sem margem' : has1 ? 'já tem carta' : G.prosp ? 'já usou' : G.cash<PROSP.cost ? 'sem caixa' : '';
    return `<div class="upg"><div><b>${tech==='solar'?'Sol':'Vento'}: ${fmt(v,1)} ${un}</b><div class="xs muted">FC ${fmt(fc*100,0)}%${i>=0?` · ${i+1}º melhor entre ${r.length} locais com margem`:''}</div></div><button class="btn sm yellow" data-prosp="${tech}" ${why?'disabled':''}>${why||'Prospectar'}</button></div>`;
  };
  return `<div class="box prospb"><span class="ribbon">Prospectar ${esc(s.n)}</span><p class="xs muted" style="margin:0">Um estudo por semestre, por ${money(PROSP.cost)}. Gera na hora uma carta para investir aqui.</p>
    ${line('solar', s.ghi, PROSP.sun, 'kWh/m²/dia', TECH.solar.fc(s))}${line('wind', s.v, PROSP.wind, 'm/s', TECH.wind.fc(s))}</div>`;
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
  const r = G.report;
  const E = env(Math.min(G.t,15)), F = semFlows(Math.min(G.t,15));
  const rows = Object.entries(TECH).map(([k,T])=>{ const mw = G.projects.filter(p=>p.tech===k).reduce((a,p)=>a+mwOf(p),0); return mw?`<dt><span style="color:var(--c-${k})">■</span> ${T.n}</dt><dd>${fmt(mw)} MW · ${F.byTech[k]>=0?'+':''}${money(F.byTech[k])}/sem</dd>`:''; }).join('');
  return `${duckBox()}
  ${metersBox()}
  ${energyBox()}
  ${cashBox()}
  <div class="box"><span class="ribbon green">Mercado agora</span><dl class="kv">
    <dt>PLD ao meio-dia (NE)</dt><dd>R$ ${fmt(E.pldMid)}/MWh</dd><dt>PLD na ponta</dt><dd>R$ ${fmt(E.pldPeak)}/MWh</dd><dt>Spread das baterias</dt><dd>R$ ${fmt(E.spread)}/MWh</dd>
    <dt>Carbono (SBCE)</dt><dd>${E.carbon?`R$ ${fmt(E.carbon)}/t`:'sem preço ainda'}</dd><dt>Margem de reserva</dt><dd>${fmt(E.RM,1)} GW</dd></dl>
    ${rows?`<span class="ribbon" style="margin-top:8px">Seu portfólio</span><dl class="kv">${rows}</dl>`:''}</div>
  <div class="box"><span class="ribbon purple">Notícias</span><div class="feed">${G.news.slice(0,16).map(n=>`<div>${esc(n)}</div>`).join('')}</div></div>
  ${r?`<details class="box report" id="rep" ${REP_OPEN?'open':''}><summary>${esc(r.title)}</summary><ul>${r.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></details>`:''}
  <p class="foot">Protótipo. Subestações reais com coordenadas aproximadas; rede e gasodutos esquemáticos. Irradiação e vento são valores típicos de cada região. CAPEX nas faixas do caderno de custos do PDE 2035; teto do LRCAP de baterias do edital Aneel 2026; térmicas com referência no LRCAP de potência de mar/2026. Curva do pato, PLD, eventos e rivais são simulação.</p>`;
}
function renderSide(){
  const panel = document.getElementById('panel'), side = document.getElementById('side');
  document.querySelector('.board').classList.toggle('nogame', !G);
  if (!G){ panel.classList.add('closed'); side.innerHTML = ''; return; }
  panel.classList.toggle('closed', !PANEL_OPEN); panel.classList.toggle('full', SHEET_FULL);
  const sz = document.getElementById('psize'); sz.setAttribute('aria-expanded', SHEET_FULL); sz.setAttribute('aria-label', SHEET_FULL?'Reduzir painel':'Ampliar painel');
  document.querySelector('.board').classList.toggle('pclosed', !PANEL_OPEN);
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
    <div class="row" style="justify-content:center"><button class="btn yellow" id="start" style="font-size:19px;padding:10px 34px">JOGAR</button></div></div></div>`;
}
function menuModal(){
  return `<div class="overlay"><div class="modal" style="width:min(290px,100%)"><button class="closex" id="mclose" aria-label="Fechar">✕</button><h2>Menu</h2>
    <div class="menu"><button class="btn ${AU.music?'green':'gray'}" id="mmus">Música: ${AU.music?'ligada':'desligada'}</button><button class="btn ${AU.sfx?'green':'gray'}" id="msfx">Efeitos: ${AU.sfx?'ligados':'desligados'}</button><button class="btn blue" id="mrules">Como jogar</button><button class="btn yellow" id="mnew">Nova partida</button><button class="btn red" id="mquit">Sair para o início</button></div></div></div>`;
}
function rulesModal(){
  return `<div class="overlay"><div class="modal"><button class="closex" id="mclose" aria-label="Fechar">✕</button><h2>Como jogar</h2><div class="box"><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:6px">
    <li><b>Tempo:</b> o relógio corre sozinho, 40 segundos por semestre. Ele para enquanto você está em <b>Talentos</b> ou <b>Mercado</b>, e no botão de pausa. Com o tempo parado, o mapa fica cinza e a música abafa.</li>
    <li><b>Mercado:</b> teste uma carta na curva do pato antes de investir e veja o efeito no vertimento e no apagão.</li>
    <li><b>Sol e Vento:</b> ligue a camada no mapa, toque num ponto e prospecte. Uma vez por semestre, você ganha uma carta no lugar que escolheu.</li>
    <li><b>2 ações ${mini('drop')} por semestre:</b> investir numa carta, melhorar um ativo ou vender 49% de um ativo operando.</li>
    <li><b>Cartas:</b> ${mini('coin')} é o que sai do seu caixa, com o ganho por semestre ao lado, e ${mini('crane')} é o tempo de obra. Embaixo, os mesmos ícones do topo mostram o efeito em cada medidor: ${['cut','risk','co2','fleet'].map(k=>`${metIc(k)} ${MET[k].n}`).join(', ')}. Verde ajuda, vermelho atrapalha. Toque nessa faixa para testar na curva do pato e no <b>i</b> para ver os detalhes. Elas somem no fim do semestre.</li>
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
    const share = `Margem · ${L.n}: ${O.win?'missão cumprida':'missão falhou'} com ${crowns.filter(Boolean).length} coroa${crowns.filter(Boolean).length===1?'':'s'}, ${fmt(O.mw/1000,2)} GW de solar, eólica, baterias e térmicas e ${money(O.sc)} de patrimônio. Quem domestica melhor a curva do pato?`;
    return `<div class="overlay"><div class="modal">
      <h2 class="endh ${O.win?'ok':'no'}">${O.win?'VITÓRIA!':'DERROTA'}</h2>
      <div class="crowns">${crowns.map(c=>`<span class="${c?'':'off'}">${IC.crown.replace('<svg','<svg class="'+(c?'':'off')+'"')}</span>`).join('')}</div>
      <p class="xs muted" style="text-align:center;margin:0 auto 8px">Meta de GW · Pato sob controle · Sistema seguro</p>
      <div class="box" style="text-align:center"><h3>${esc(O.t)}</h3><p class="small" style="margin:4px auto 6px">${esc(O.d)}</p><div class="bignum">${money(O.sc)}</div>
      <p class="xs muted" style="margin:4px auto 0">Caixa ${money(G.cash)} + ativos ${money(O.assets)}${esgAlert()?' − 10% ESG':''}${has('c4b')?' × 1,2 IPO':''} × ${fmt(L.mult,1)} da dificuldade${O.win?'':' × 0,5 (missão não cumprida)'}. ${O.isRec?'<b class="pos">Novo recorde!</b>':O.prev!==undefined?`Recorde: ${money(O.prev)}.`:''}</p></div>
      ${O.cause?`<div class="box cause"><span class="ribbon red">${esc(O.cause.title)}</span>
        <p class="small" style="margin:0 0 6px">Medidor: <b>${O.cause.from} → ${O.cause.to}</b>. ${esc(O.cause.lead)}</p>
        <dl class="kv">${O.cause.rows.map(([n,v,bad])=>`<dt>${esc(n)}</dt><dd class="${bad?'neg':'pos'}">${v}</dd>`).join('')}</dl>
        <p class="xs muted" style="margin:6px 0 0">${esc(O.cause.tip)}</p></div>`:''}
      ${O.badges.length?`<div class="badges">${O.badges.map(b=>`<span class="badge">${esc(b)}</span>`).join('')}</div>`:''}
      <div class="box" style="margin-top:8px"><p class="small" id="share" style="margin:0">${esc(share)}</p></div>
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn yellow" id="again">Jogar de novo</button><button class="btn blue" id="copy">Copiar</button><button class="btn gray" id="seemap">Ver mapa</button></div>
      <p class="small" id="copied" aria-live="polite" style="text-align:center;margin:8px auto 0"></p></div></div>`;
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
  document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{ G.sel=b.dataset.goto; if (SHEET_FULL) setSheet(false); drawDyn(); zoomTo(b.dataset.goto); });
  document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{ const [id,k]=b.dataset.up.split(':'); upgrade(+id,k); });
  document.querySelectorAll('[data-farm]').forEach(b=>b.onclick=()=>farmDown(+b.dataset.farm));
  document.querySelectorAll('[data-tal]').forEach(b=>b.onclick=()=>pickTalent(b.dataset.tal));
  bindCharts();
  document.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{ const id=+b.dataset.info, sc=document.getElementById('side'), tp=sc.scrollTop; CINFO.has(id)?CINFO.delete(id):CINFO.add(id); sfx('click'); renderSide(); sc.scrollTop=tp; });
  document.querySelectorAll('.cfx[data-sim]').forEach(b=>b.onclick=()=>{ CHS.sim = +b.dataset.sim; sfx('click'); openTab('mkt'); });
  document.querySelectorAll('[data-pmask]').forEach(b=>b.onclick=()=>{ if (SHEET_FULL) setSheet(false); setMask(b.dataset.pmask); zoomTo(null); });
  document.querySelectorAll('[data-prosp]').forEach(b=>b.onclick=()=>prospect(b.dataset.prosp, G.sel));
  const rp = document.getElementById('rep'); if (rp) rp.ontoggle = ()=>{ REP_OPEN = rp.open; };
  document.querySelectorAll('[data-csort]').forEach(b=>b.onclick=()=>{ CSORT=b.dataset.csort; renderSide(); });
  document.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>{ G.sel=b.dataset.asset; drawDyn(); zoomTo(b.dataset.asset); renderSide(); });
  const bc = document.getElementById('backcart'); if (bc) bc.onclick = ()=>{ G.sel=null; drawDyn(); renderSide(); };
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
function closePanel(){ PANEL_OPEN = false; renderSide(); renderNav(); }
document.getElementById('pclose').onclick = closePanel;
document.getElementById('psize').onclick = ()=>setSheet(!SHEET_FULL);
// Celular: arrastar o cabeçalho para cima amplia o painel; para baixo reduz e depois fecha
(()=>{
  const hd = document.getElementById('phead'); let y0 = null;
  hd.addEventListener('pointerdown', e=>{ y0 = isMobile() && !e.target.closest('button') ? e.clientY : null; if (y0!==null) hd.setPointerCapture(e.pointerId); });
  hd.addEventListener('pointerup', e=>{
    if (y0===null) return; const d = e.clientY - y0; y0 = null;
    if (Math.abs(d)<8) return setSheet(!SHEET_FULL);
    if (d<-24) setSheet(true); else if (d>24){ if (SHEET_FULL) setSheet(false); else closePanel(); }
  });
  hd.addEventListener('pointercancel', ()=>{ y0 = null; });
})();

