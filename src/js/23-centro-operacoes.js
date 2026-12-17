// Centro de Operações (aba Mercado): sala de controle em tela cheia, com operação do sistema e finanças da empresa
// ===================== Centro de Operações =====================
let COI_V = 'ceo', COI_PEEK = false, COI_MSG = '';   // vista no celular, mapa só para olhar e aviso do último investimento
const COI_VIEWS = [['ceo','Visão geral'],['op','Operação'],['fin','Finanças']];
const coiOpen = () => !!G && PANEL_OPEN && TAB==='mkt' && !COI_PEEK;
const coiPeek = () => !!G && PANEL_OPEN && TAB==='mkt' && COI_PEEK;

// ---------- Números da empresa ----------
function coiNums(){
  const t = Math.min(G.t,15), E = env(t), F = semFlows(t), S = {rev:0, om:0, tax:0, carbon:0, ds:0, firm:0, debt:0};
  ops().forEach(p=>{
    const on = !!(p.contract && p.contract.yrs>0), f = yearFlows(p,E,on), k = p.share/2;
    S.rev += f.rev*k; S.om += f.om*k; S.tax += f.tax*k; S.carbon += f.carbon*k; S.ds += f.ds*k;
    if (on || p.ppa) S.firm += f.rev*k;   // receita com preço já combinado: PPA ou LRCAP
  });
  // saldo devedor: valor presente das parcelas que faltam
  G.projects.forEach(p=>{ const T = TECH[p.tech], left = isOp(p) ? Math.max(0, T.dy-(G.t-p.cod)/2) : T.dy; S.debt += p.debt*AF(T.r,left)/AF(T.r,T.dy)*p.share; });
  S.assets = G.projects.reduce((a,p)=>a+assetValue(p,E),0);
  S.net = F.net; S.extra = F.net-(S.rev-S.om-S.tax-S.carbon-S.ds); S.byTech = F.byTech;
  S.cover = S.ds>0 ? (S.rev-S.om-S.tax-S.carbon)/S.ds : null;
  S.worth = G.cash+S.assets; S.E = E;
  return S;
}
// Estado do sistema, com os nomes que a operação usa
function coiState(){
  const r = Math.max(G.meters.risk, G.over||G.t>=15 ? 0 : riskAhead(1).risk), c = G.meters.curt;
  return r>=100||c>=90 ? ['red','Emergência'] : r>=CROWN.risk||c>=CROWN.cut ? ['amb','Em alerta'] : ['ok','Operação normal'];
}

// ---------- Decisões: o que pede atenção agora, em ordem de urgência ----------
function coiDecisions(N){
  if (G.over) return [{c:'ok', t:'Mandato encerrado', d:'Toque em FIM para ver o resultado.'}];
  const out = [], L = LV[LVL], r1 = G.t<15 ? riskAhead(1) : null, r2 = G.t<14 ? riskAhead(2) : null;
  const when = n => semName(G.t+n-1).replace(/^(1º|2º) sem/, m=>m.startsWith('1')?'jun':'dez');
  const bess = G.cards.find(c=>c.tech==='bess');
  if (r1 && r1.risk>=100) out.push({c:'red', t:`Apagão em ${when(1)} se nada mudar`, d:`Faltam uns ${fmt(bessNeeded(r1.RM))} MW de bateria. Obra nova não chega a tempo: hibridize uma usina.`, b:['Carteira','go:local']});
  else if (r2 && r2.risk>=100) out.push({c:'red', t:`Apagão previsto para ${when(2)}`, d:`Faltam uns ${fmt(bessNeeded(r2.RM))} MW de bateria. Comece a obra neste semestre.`, b:bess?['Testar bateria','sim:'+bess.id]:['Ver cartas','go:opp']});
  else if (r1 && r1.risk>=CROWN.risk && G.meters.risk<CROWN.risk) out.push({c:'amb', t:'Coroa Sistema seguro em risco', d:`O apagão fecha ${when(1)} em ${fmt(r1.risk)}%. O limite da coroa é ${CROWN.risk}%.`, b:['Carteira','go:local']});
  const lr = lrNow();
  if (lr && !G.lrBid && lrEligible(lr.type).length) out.push({c:'amb', t:`Leilão de ${lr.type==='bess'?'baterias':'térmicas'} em dezembro`, d:'Você tem projeto elegível e ainda não deu lance. São 15 anos de receita fixa.', b:['Dar lance','go:opp']});
  if (N.net<0 && G.cash+N.net*3<0) out.push({c:'red', t:'Caixa no limite', d:`Neste ritmo o caixa zera em ${Math.max(1,Math.ceil(Math.max(0,G.cash)/-N.net))} semestre(s). Vender 49% de um ativo traz dinheiro na hora.`, b:['Carteira','go:local']});
  if (G.meters.curt>=55) out.push({c:G.meters.curt>=CROWN.cut?'red':'amb', t:`Vertido em ${fmt(G.meters.share*100,1)}%`, d:'Em 22% vem a moratória. Evite mais solar no Nordeste e guarde a sobra do meio-dia em baterias.', b:bess?['Testar bateria','sim:'+bess.id]:['Ver cartas','go:opp']});
  if (G.actions>=1){
    const best = G.cards.map(c=>({c, s:cardStats(c)})).filter(o=>o.s.p.equity<=G.cash && (L.showNpv?o.s.npv:o.s.cashY)>0).sort((a,b)=>L.showNpv?b.s.npv-a.s.npv:b.s.cashY-a.s.cashY)[0];
    if (best) out.push({c:'ok', t:`Melhor carta: ${TNAME[best.c.tech]} ${best.c.mw} MW`, d:`${SE[best.c.se].n}. Pede ${money(best.s.p.equity)} do caixa e ${L.showNpv?`cria ${money(best.s.npv)} de valor`:`gera ${money(best.s.cashY/2)} por semestre`}.`, b:['Testar','sim:'+best.c.id]});
  }
  const gap = L.goal-fleetMW()-buildMW(), left = 16-G.t;
  if (gap>0) out.push({c:(fleetMW()+buildMW())/L.goal < G.t/16 ? 'amb':'ok', t:`Faltam ${fmt(gap/1000,2)} GW para a meta`, d:`Dá uns ${fmt(Math.ceil(gap/left/10)*10)} MW por semestre até dez/2034, já contando o que está em obra.`, b:['Ver cartas','go:opp']});
  else out.push({c:'ok', t:'Meta de GW contratada', d:`${fmt((fleetMW()+buildMW())/1000,2)} GW entre operação e obra. Agora o foco é patrimônio e segurança.`});
  if (G.pts>=3) out.push({c:'ok', t:`${G.pts} pontos de talento parados`, d:'Ligar um talento agora rende por mais tempo.', b:['Talentos','go:tal']});
  const ord = {red:0, amb:1, ok:2}; return out.sort((a,b)=>ord[a.c]-ord[b.c]).slice(0,4);
}

// ---------- Peças do painel ----------
const cbox = (view, ord, title, body, cls='') => `<section class="box dark cpan ${cls}" data-view="${view}" style="--o:${ord}"><h3><i></i>${title}</h3>${body}</section>`;
function spark(v, col){
  if (v.length<2) return '';
  const lo = Math.min(...v), hi = Math.max(...v), X = i => 2+i/(v.length-1)*76, Y = x => hi===lo ? 11 : 20-(x-lo)/(hi-lo)*18;
  const P = v.map((x,i)=>`${X(i).toFixed(1)} ${Y(x).toFixed(1)}`).join('L');
  return `<svg class="spark" viewBox="0 0 80 22" preserveAspectRatio="none" aria-hidden="true"><path d="M${P}L78 22L2 22Z" fill="${col}" opacity=".16"/><path d="M${P}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function coiKpis(N){
  const hs = G.hist||[], last = hs[hs.length-1], d = last ? N.worth-(last.cash+last.assets) : null;
  const pc = N.rev>0 ? N.firm/N.rev*100 : null;
  const k = (n,v,sub,cls='',sp='') => `<div class="kpi ${cls}"><small>${n}</small><b>${v}</b><em>${sub}</em>${sp}</div>`;
  return `<div class="kpis cpan" data-view="ceo" style="--o:0">
    ${k('Patrimônio', money(N.worth), d===null||Math.abs(d)<0.5?'caixa + ativos':`${d>0?'▲ +':'▼ −'}${money(Math.abs(d))} no semestre`, d>0.5?'up':d<-0.5?'dn':'', spark([...hs.map(h=>h.cash+h.assets),N.worth],'#ffcf3f'))}
    ${k('Caixa', money(G.cash), G.cash<0?'limite −R$ 300 mi':'livre para investir', G.cash<0?'dn':'', spark([...hs.map(h=>h.cash),G.cash],'#8fd0ff'))}
    ${k('Caixa por semestre', `${N.net>0?'+':''}${money(N.net)}`, N.rev>0?`sobra ${fmt(N.net/N.rev*100)}% da receita`:'sem usina operando', N.net>0.5?'up':N.net<-0.5?'dn':'', spark([...hs.map(h=>h.net),N.net],'#8bea62'))}
    ${k('Dívida', money(N.debt), N.worth>0&&N.debt>0?`${fmt(N.debt/N.worth,1)}× o patrimônio`:'sem dívida')}
    ${k('Cobertura da dívida', N.cover===null?'–':`${fmt(N.cover,2)}×`, N.cover===null?'sem parcela ainda':N.cover>=1.3?'saudável, acima de 1,3×':N.cover>=1?'apertada, ideal 1,3×':'não paga a parcela', N.cover===null?'':N.cover>=1.3?'up':N.cover>=1?'mid':'dn')}
    ${k('Receita contratada', pc===null?'–':`${fmt(pc)}%`, pc===null?'PPA e LRCAP':`${fmt(100-pc)}% exposta ao PLD`)}</div>`;
}
// Ponteiro de painel: meia-lua com limite da coroa e previsão
function gauge(k, pct, txt, sub, o={}){
  const A = v => Math.PI*(1-clamp(v,0,100)/100), P = (v,r) => `${(60+r*Math.cos(A(v))).toFixed(1)} ${(58-r*Math.sin(A(v))).toFixed(1)}`;
  const arc = (a,b,col,x='') => b-a<0.4 ? '' : `<path d="M${P(a,46)}A46 46 0 0 1 ${P(b,46)}" fill="none" stroke="${col}" stroke-width="11" ${x}/>`;
  const q = clamp(pct,0,100), col = o.good ? '#6fd23c' : q>=(o.red||85) ? '#ff5a48' : q>=(o.amb||55) ? '#ffb52e' : '#6fd23c';
  return `<div class="gauge"><svg class="dial" viewBox="0 0 120 66" role="img" aria-label="${MET[k].n}: ${txt}. ${sub}">${arc(0,100,'#22405f')}${o.next>q?arc(q,clamp(o.next,0,100),col,'opacity=".4"'):''}${arc(0,q,col)}
    ${o.mark?`<path d="M${P(o.mark,38)}L${P(o.mark,54)}" stroke="#fff" stroke-width="2.5"/>`:''}<path d="M60 58L${P(q,35)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="58" r="5" fill="#fff"/></svg>
    <span>${metIc(k)}${MET[k].n}</span><b>${txt}</b><small>${sub}</small></div>`;
}
function coiGauges(){
  const M = G.meters, em = emissions(), L = LV[LVL], mw = fleetMW(), r1 = G.over||G.t>=15 ? null : riskAhead(1);
  return cbox('ceo',2,'Instrumentos',`<div class="gauges">
    ${gauge('cut', M.curt, `${fmt(M.share*100,1)}%`, 'moratória em 22%', {mark:CROWN.cut, amb:55, red:85})}
    ${gauge('risk', M.risk, `${fmt(M.risk)}%`, r1?`vai a ${fmt(r1.risk)}% no fim`:'fim do período', {mark:CROWN.risk, next:r1?r1.risk:0, amb:60, red:85})}
    ${gauge('co2', em/1.5*100, `${fmt(em,2)} Mt`, 'limite 1,5 Mt/ano', {amb:60, red:90})}
    ${gauge('fleet', mw/L.goal*100, `${fmt(mw/1000,2)} GW`, `meta ${fmt(L.goal/1000,1)} GW`, {good:true, next:(mw+buildMW())/L.goal*100})}</div>
    <p class="chnote">Traço branco: limite da coroa. Faixa clara: para onde vai com o que já está em andamento.</p>`);
}
function coiTodo(N){
  return cbox('ceo',1,'Na sua mesa agora',`<div class="todo">${coiDecisions(N).map(d=>`<div class="${d.c}"><i></i><div><b>${esc(d.t)}</b><span>${esc(d.d)}</span></div>${d.b?`<button class="btn sm" data-coi="${d.b[1]}">${d.b[0]}</button>`:''}</div>`).join('')}</div>`);
}

// ---------- Barramento do Nordeste: balanço de energia na hora escolhida no gráfico ----------
function mimicSVG(M, h){
  const o = M.H[h], avail = o.B+o.W+o.S+o.dis-o.ch, imp = Math.max(0,o.L-avail), ex = Math.max(0,avail-o.cut-o.L);
  const src = [['Eólica',o.W,'#3fc6ff'],['Solar',o.S,'#ffc933'],['Hidro mínima',o.B,'#9fb1c8'],['Baterias',o.dis,'#66e05a'],['Vem do SIN',imp,'#cda6ff']];
  const dst = [['Carga',o.L,'#ffffff'],['Exportação',ex,'#cda6ff'],['Para baterias',o.ch,'#66e05a'],['Vertido',o.cut,'#ff5a48']];
  const w = v => clamp(1.5+v/3.2,2,12), Y = (i,n) => 16+i*(150/(n-1));
  const row = (a,left) => a.map(([nm,v,c],i)=>{ const y = Y(i,a.length), on = v>=0.05, x1 = left?112:186, x2 = left?174:248, tx = left?104:256, an = left?'end':'start';
    return `<g opacity="${on?1:.4}"><path d="M${x1} ${y}H${x2}" stroke="${on?c:'#5d7899'}" stroke-width="${on?w(v).toFixed(1):1.2}"/>${on?`<path d="M${x1} ${y}H${x2}" class="flow"/>`:''}${TX(tx,y-1,nm,{a:an,fs:11.5,fill:'#b9cde3'})}${TX(tx,y+13,`${fmt(v,1)} GW`,{a:an,fs:13,fill:'#fff'})}</g>`; }).join('');
  return `<svg viewBox="0 0 360 188" role="img" aria-label="Balanço do Nordeste às ${h} horas">${row(src,true)}${row(dst,false)}<rect x="174" y="4" width="12" height="176" rx="3" fill="#ffd75a"/></svg>`;
}
function mimicDraw(h){
  const el = document.getElementById('mimic'); if (!el || !CHD.duck) return;
  el.innerHTML = mimicSVG(CHD.duck.M, h); document.getElementById('mimich').textContent = `${String(h).padStart(2,'0')}h`;
}
function coiMimic(){
  return cbox('op',3,'Barramento Nordeste · <span id="mimich">18h</span>',`<div id="mimic" class="mimic"></div><input type="range" id="mimicr" min="0" max="23" step="1" value="${CHI.duck??18}" aria-label="Hora do dia"><p class="chnote">Arraste para andar no dia. É o mesmo dia e a mesma carta do teste.</p>`);
}

// ---------- Finanças ----------
function coiWorth(N){
  const vals = (G.hist||[]).map(h=>({h:`Fim do ${semName(h.t)}`, parts:[['Caixa',h.cash,'#8fd0ff'],['Ativos',h.assets,'#ffcf3f']], extra:[['Patrimônio',h.cash+h.assets,'#fff','']]}));
  if (!G.over) vals.push({h:'Agora', parts:[['Caixa',G.cash,'#8fd0ff'],['Ativos',N.assets,'#ffcf3f']], extra:[['Patrimônio',N.worth,'#fff','']]});
  return cbox('fin',1,'Patrimônio',`<p class="chsub">Caixa mais o valor dos ativos. É a base da sua pontuação.</p>${barsSVG('worth', vals, {min:10, unit:'', tick:v=>Math.abs(v)>=1000?`${fmt(v/1000,1)} bi`:fmt(v), label:'Patrimônio a cada semestre'})}`,'chart');
}
function coiResult(N){
  const R = [['Receita',N.rev,'#8fd0ff'],['Operação',-N.om,'#ff9d90'],['Tributos',-N.tax,'#ff9d90'],['Carbono',-N.carbon,'#ff9d90'],['Dívida',-N.ds,'#ffb52e'],['Talentos',N.extra,'#8bea62']].filter(r=>Math.abs(r[1])>0.05||r[0]==='Receita');
  let at = 0, lo0 = 0, hi0 = 1;
  const steps = R.map(([n,v,c])=>{ const a = at; at += v; lo0 = Math.min(lo0,at); hi0 = Math.max(hi0,at); return [n,v,c,Math.min(a,at),Math.max(a,at)]; });
  const pos = v => (v-lo0)/(hi0-lo0)*100;
  const bars = steps.map(([n,v,c,lo,hi])=>`<div><span>${n}</span><u><i style="left:${pos(lo).toFixed(1)}%;width:${Math.max(0.8,pos(hi)-pos(lo)).toFixed(1)}%;background:${c}"></i></u><b>${v<0?'−':''}${money(Math.abs(v)).replace('R$ ','')}</b></div>`).join('');
  return cbox('fin',2,'Resultado do semestre',`<div class="dre">${bars}<div class="tot"><span>Sobra no caixa</span><b class="${N.net>=0?'pos':'neg'}">${N.net>0?'+':''}${money(N.net)}</b></div></div>`);
}
function coiMix(N){
  const rows = Object.entries(TECH).map(([k,T])=>({k, n:T.n, mw:G.projects.filter(p=>p.tech===k).reduce((a,p)=>a+mwOf(p),0), v:N.byTech[k]})).filter(r=>r.mw);
  if (!rows.length) return cbox('fin',4,'Carteira por fonte','<p class="chsub" style="margin:0">Você ainda não tem ativos. O painel ganha vida com o primeiro investimento.</p>');
  const tot = rows.reduce((a,r)=>a+r.mw,0);
  return cbox('fin',4,'Carteira por fonte',`<div class="mix">${rows.map(r=>`<i style="flex:${r.mw};background:var(--c-${r.k})"></i>`).join('')}</div><table class="ctab"><tr><th>Fonte</th><th>MW</th><th>Parte</th><th>Caixa/sem</th></tr>${rows.map(r=>`<tr><td><i style="background:var(--c-${r.k})"></i>${r.n}</td><td>${fmt(r.mw)}</td><td>${fmt(r.mw/tot*100)}%</td><td class="${r.v>=0?'pos':'neg'}">${r.v>0?'+':''}${money(r.v).replace('R$ ','')}</td></tr>`).join('')}</table>`);
}
function coiPrices(E){
  const t = (n,v,u) => `<div><small>${n}</small><b>${v}</b><em>${u}</em></div>`;
  return cbox('op',5,'Preços e reserva',`<div class="ticks5">${t('PLD meio-dia',`R$ ${fmt(E.pldMid)}`,'por MWh, NE')}${t('PLD na ponta',`R$ ${fmt(E.pldPeak)}`,'por MWh')}${t('Spread bateria',`R$ ${fmt(E.spread)}`,'ponta − dia')}${t('Carbono',E.carbon?`R$ ${fmt(E.carbon)}`:'–',E.carbon?'por tonelada':'sem preço ainda')}${t('Reserva',`${E.RM>=0?'+':'−'}${fmt(Math.abs(E.RM),1)} GW`,'apagão em −5')}</div>`);
}
function coiLog(){
  const r = G.report, row = n => { const m = n.match(/^(\dº sem \d{4}): (.*)$/s); return `<div><time>${m?m[1].replace('º sem ','S'):''}</time><span>${esc(m?m[2]:n)}</span></div>`; };
  return cbox('ceo',7,'Registro de ocorrências',`<div class="clog">${G.news.slice(0,16).map(row).join('')}</div>`) +
    (r?`<details class="box dark cpan report" data-view="ceo" style="--o:8" id="rep" ${REP_OPEN?'open':''}><summary>${esc(r.title)}</summary><ul>${r.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></details>`:'');
}

// ---------- Tela ----------
function renderCoi(){
  const el = document.getElementById('coi'), was = !el.hidden;
  if (!G || !PANEL_OPEN || TAB!=='mkt') COI_PEEK = false;
  const on = coiOpen(); el.hidden = !on; renderPeek();
  if (!on){ el.innerHTML = ''; return; }
  const old = document.getElementById('coiscroll'), top = was && old ? old.scrollTop : 0;
  const N = coiNums(), st = coiState();
  const pan = (html,view,o,extra='') => html.replace('<div class="box dark chart">',`<div class="box dark chart cpan" data-view="${view}" style="--o:${o}">${extra}`);
  const msg = COI_MSG ? `<p class="coimsg" role="status">✓ ${esc(COI_MSG)}</p>` : ''; COI_MSG = '';
  el.innerHTML = `<header class="coihead"><div class="coit"><b>Centro de Operações</b><small>${semName(Math.min(G.t,15))} · ${LV[LVL].n}</small></div>
      <span class="coist ${st[0]}"><i></i>${st[1]}</span><span class="skystop"><i></i>Tempo parado</span>
      <button class="btn sm gray" id="coimap">${MAPI}Ver mapa</button><button class="closex" id="coiclose" aria-label="Fechar">✕</button></header>
    <div class="coiseg seg dk" role="group" aria-label="Telas do painel">${COI_VIEWS.map(([k,l])=>`<button data-coiv="${k}" aria-pressed="${COI_V===k}">${l}</button>`).join('')}</div>
    <div class="coiscroll" id="coiscroll" data-v="${COI_V}"><div class="coigrid">${coiKpis(N)}
      <div class="ccol">${coiTodo(N)}${coiResult(N)}${coiMix(N)}${coiPrices(N.E)}${pan(cashBox(),'fin',3)}${coiLog()}</div>
      <div class="ccol" id="coiduck">${pan(duckBox(),'op',1,msg)}${coiWorth(N)}${pan(energyBox(),'fin',5)}</div>
      <div class="ccol">${coiGauges()}${coiMimic()}${pan(metersBox(),'op',4)}</div>
      </div><p class="foot">Protótipo. Subestações reais com coordenadas aproximadas; rede e gasodutos esquemáticos. Irradiação e vento são valores típicos de cada região. CAPEX nas faixas do caderno de custos do PDE 2035; teto do LRCAP de baterias do edital Aneel 2026; térmicas com referência no LRCAP de potência de mar/2026. Curva do pato, PLD, eventos e rivais são simulação.</p></div>`;
  document.getElementById('coiscroll').scrollTop = top;
  document.getElementById('coiclose').onclick = closePanel;
  document.getElementById('coimap').onclick = ()=>{ sfx('click'); COI_PEEK = true; G.sel = null; renderSide(); renderNav(); drawDyn(); zoomTo(null); };
  el.querySelectorAll('[data-coiv]').forEach(b=>b.onclick=()=>{ sfx('click'); coiView(b.dataset.coiv); });
  el.querySelectorAll('[data-coi]').forEach(b=>b.onclick=()=>{ const [k,v] = b.dataset.coi.split(':'); sfx('click'); if (k==='go'){ if (v==='local'){ G.sel = null; drawDyn(); } openTab(v); } else coiTest(+v); });
  document.getElementById('mimicr').oninput = e=>{ CHI.duck = +e.target.value; if (CHD.duck.show) CHD.duck.show(CHI.duck); };
}
function coiView(v){
  COI_V = v; const sc = document.getElementById('coiscroll'); if (!sc) return;
  sc.dataset.v = v; sc.scrollTop = 0;
  document.querySelectorAll('[data-coiv]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.coiv===v));
}
// Abre o teste de uma carta na curva do pato, de qualquer lugar do jogo
function coiTest(id){ CHS.sim = id; COI_V = 'op'; openTab('mkt'); const d = document.querySelector('#coiduck .cpan'); if (d) d.scrollIntoView({block:'start'}); }

// ---------- Mapa só para olhar ----------
function renderPeek(){
  const el = document.getElementById('peek'), on = coiPeek(); el.hidden = !on;
  document.querySelector('.board').classList.toggle('inpeek', on);
  if (!on){ el.innerHTML = ''; return; }
  const s = G.sel && SE[G.sel], mine = s ? G.projects.filter(p=>p.se===s.id) : [];
  el.innerHTML = `${s?`<div class="peekcard"><button class="closex" id="peekx" aria-label="Fechar subestação">✕</button><b>${esc(s.n)}</b><small>${esc(SUB[SUBOF[s.id]].n)} · ${s.uf}</small>
      <dl><div><dt>Margem livre</dt><dd>${fmt(G.free[s.id])} MW</dd></div><div><dt>Sol</dt><dd>${fmt(s.ghi,1)} <i>kWh/m²/dia</i></dd></div><div><dt>Vento</dt><dd>${fmt(s.v,1)} <i>m/s</i></dd></div><div><dt>Gás</dt><dd>${s.gas?esc(s.pipe):'não chega'}</dd></div></dl>
      <p>${mine.length?`Seus ativos aqui: ${mine.map(p=>`${TNAME[p.tech]} ${mwOf(p)} MW${isOp(p)?'':' (em obra)'}`).join(', ')}.`:'Você não tem ativos aqui.'}</p></div>`:''}
    <div class="peekbar"><span><i></i>${s?'Só para consulta':'Toque numa subestação'}</span><button class="btn sm yellow" id="peekback">Voltar ao painel</button></div>`;
  document.getElementById('peekback').onclick = peekBack;
  const x = document.getElementById('peekx'); if (x) x.onclick = ()=>{ G.sel = null; drawDyn(); renderPeek(); };
}
function peekBack(){ sfx('click'); COI_PEEK = false; G.sel = null; renderSide(); renderNav(); drawDyn(); }
