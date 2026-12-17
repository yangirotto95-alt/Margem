// Laço em tempo real e fim de semestre
// ===================== Tempo real =====================
const SEM_MS = 40000; // 40 s por semestre em 1×
function progress(df){
  if (!G || G.over) return;
  df = Math.min(df, 1 - G.frac); if (df<=0) return;
  if (!G.flow) G.flow = semFlows(G.t);
  const d = G.flow.net*df; G.cash += d; G.semAcc += d;
  const done = [];
  G.projects.forEach(p=>{ if (p.left>0){ p.left -= df; if (p.left<=1e-6){ p.left=0; p.cod=G.t; done.push(p); } } });
  G.frac += df;
  if (done.length){
    done.forEach(p=>{ const m=`${TECH[p.tech].n} de ${p.mw} MW entrou em operação em ${SE[p.se].n}.`; G.codLines.push(m); pushNews(`${semName(G.t)}: ${m}`); });
    G.flow = null; render(); sfx('build');
    toast(done.length>1?`${done.length} obras prontas!`:`${({solar:'Solar',wind:'Eólica',bess:'Bateria',gas:'Térmica'})[done[0].tech]} operando!`, SE[done[0].se].n);
  }
  if (G.frac >= 1-1e-9){ G.frac = 0; semesterEnd(); }
}
function semesterEnd(){
  const lines = [];
  const lrMsg = resolveLR(); if (lrMsg){ lines.push(lrMsg); pushNews(`${semName(G.t)}: ${lrMsg}`); }
  const F = semFlows(G.t), acc = G.semAcc;
  lines.push(`Caixa gerado no semestre: ${acc>=0?'+':''}${money(acc)}.`);
  lines.push(...G.codLines); G.codLines = [];
  G.projects.forEach(p=>{ if (p.embargo) p.embargo=0; if (p.contract && isOp(p)) p.contract.yrs -= 0.5; if (p.contract && p.contract.yrs<=0) p.contract=null; });
  G.hist.push({t:G.t, gen:F.gen, cash:G.cash, net:acc, assets:G.projects.reduce((a,p)=>a+assetValue(p,env(G.t)),0)});
  G.semAcc = 0;
  if (G.fx>0) G.fx--; if (G.windBoost && G.t%2===1) G.windBoost=0;
  if (G.droughtLeft>0){ G.droughtLeft--; if (!G.droughtLeft) G.drought=0; }
  G.t++;
  (G.rivalBessNEq||[]).forEach(r=>{ if (r.t===G.t) G.rivalBessNE += r.gw; });
  if (G.t===10) { G.carbon = Math.max(G.carbon, 50); pushNews(`${semName(G.t)}: começa a fase de preço do SBCE: carbono a R$ ${G.carbon}/t.`); }
  if (G.t>=16){ recordMeters(); return endGame('time'); }
  const ev = EVENTS.find(e=>e.k===G.nextEvent);
  G.lastEvent = null;
  if (ev && (ev.once || !ev.cond || ev.cond())){ const extra = ev.a() || ''; lines.push(ev.t+extra); G.lastEvent = ev.k; pushNews(`${semName(G.t)}: ${ev.t}${extra}`); }
  G.nextEvent = rollEvent();
  if (G.cash < -300) return endGame('default');
  recordMeters();
  if (curtMeter(G.t)>=100) return endGame('cut');
  if (riskMeter(G.t)>=100) return endGame('apagao');
  G.actions = 2 + tf('act'); G.pts++;
  dealCards();
  if (G.t<15){ const r1 = riskAhead(1); if (r1.risk>=100) lines.unshift(`⚠ Apagão previsto para o fim deste semestre (reserva ${fmt(r1.RM,1)} GW). Veja o alerta na aba Investir.`); }
  if (G.crownMsg){ lines.unshift(G.crownMsg); }
  G.report = {title:`Relatório do ${semName(G.t-1)}`, lines};
  G.prosp = 0;
  G.flow = null;
  render();
  if (G.crownMsg) toast('Coroa perdida', G.crownMsg.replace(/^Coroa (.*) perdida: /,'$1: '));
  else toast(`${acc>=0?'+':''}${money(acc)}`, `${semName(G.t)} · novas cartas`);
  G.crownMsg = null;
}
function advance(){ if (G && !G.over && !G.modal) progress(1 - G.frac); }
// O relógio corre sempre, menos com Talentos ou Mercado abertos: são as abas de ler e pensar
const held = () => !!G && !G.over && PANEL_OPEN && (TAB==='tal' || TAB==='mkt');
const stopped = () => held() || (!!G && !G.over && !G.speed);   // parado por uma aba ou pelo botão de pausa
function recordMeters(){
  const had = crownList();
  G.meters = {curt:curtMeter(G.t), risk:riskMeter(G.t), RM:reserve(G.t), share:curtYear(G.t)};
  const y0 = G.t - G.t%2, M = neModel(y0,0);
  (G.mh=G.mh||[]).push({t:G.t, ...G.meters, mw:fleetMW(), P:reserveParts(G.t), ne:{scap:M.scap, wcap:M.wcap, exp:M.exp, bP:M.bP}});
  crownList().forEach((c,i)=>{ if (c.lost && !had[i].lost){ G.crownMsg = `Coroa ${c.n} perdida: ${c.k==='cut'?'Vertido':'Apagão'} chegou a ${c.now}.`; pushNews(`${semName(Math.min(G.t,15))}: ${G.crownMsg}`); } });
}
function pushNews(t){ G.news.unshift(t); G.news = G.news.slice(0,40); }

