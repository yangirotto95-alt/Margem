// Condições de vitória e derrota, pontuação
// ===================== Fim =====================
// As três coroas: fonte única da regra, usada na tela final, no menu, nos medidores e nos avisos.
// Vertido e Apagão são conferidos no fechamento de cada semestre (medidor de 0 a 100; Vertido 100 = 22%)
const CROWN = {cut:70, risk:80};
function crownList(){
  const mh = G.mh||[], goal = LV[LVL].goal, mw = fleetMW();
  const worst = k => mh.reduce((a,m)=>!a||m[k]>a[k]?m:a, null), when = m => m.t>=16 ? 'dez 2034' : semName(m.t);
  const c = worst('curt'), r = worst('risk'), cv = CROWN.cut*0.22;
  return [
    {k:'fleet', n:'Meta de GW', rule:`Terminar dez/2034 com ${fmt(goal/1000,1)} GW ou mais em operação`, ok:G.over ? G.over.win : mw>=goal, lost:!!G.over && !G.over.win, now:`${fmt(mw/1000,2)} GW`, at:'em operação'},
    {k:'cut', n:'Pato sob controle', rule:`Vertido abaixo de ${fmt(cv,1)}% em todos os semestres`, ok:!c || c.curt<CROWN.cut, lost:!!c && c.curt>=CROWN.cut, now:c ? `${fmt(c.share*100,1)}%` : '0%', at:c ? `pico ${when(c)}` : ''},
    {k:'risk', n:'Sistema seguro', rule:`Apagão abaixo de ${CROWN.risk}% em todos os semestres`, ok:!r || r.risk<CROWN.risk, lost:!!r && r.risk>=CROWN.risk, now:r ? `${fmt(Math.floor(r.risk))}%` : '0%', at:r ? `pico ${when(r)}` : ''}
  ];
}
const crownRows = () => `<div class="crl">${crownList().map(c=>{ const st = c.lost?'no':c.ok?'ok':'wait'; return `<div class="${st}"><span class="cr">${IC.crown}</span><div><b>${c.n}</b><small>${c.rule}</small></div><em>${metIc(c.k)}<span>${c.now}<small>${c.at}</small></span><i>${{no:'✕',ok:'✓',wait:'…'}[st]}</i></em></div>`; }).join('')}</div>`;
function endGame(why){
  const L = LV[LVL], E = env(Math.min(G.t,15)), mw = fleetMW();
  const assets = G.projects.reduce((a,p)=>a+assetValue(p,E),0);
  const win = why==='time' && mw>=L.goal;
  let sc = (G.cash + assets)*(esgAlert()?0.9:1)*(1 + tf('score'))*L.mult;
  if (!win) sc *= 0.5;
  const rec = loadRec(), prev = rec[LVL], isRec = win && (prev===undefined || sc>prev);
  if (isRec){ rec[LVL]=sc; saveRec(rec); }
  const techs = new Set(ops().map(p=>p.tech));
  const badges = [];
  if (win) badges.push(`Meta de ${fmt(L.goal/1000,1)} GW`);
  if (techs.size===4) badges.push('Matriz completa');
  if (G.lrWins>=2) badges.push(`${G.lrWins} LRCAPs vencidos`);
  if (emissions()<0.3 && mw>0) badges.push('Portfólio limpo');
  if (G.projects.some(p=>p.hb||p.hs)) badges.push('Hibridizou');
  if (Math.max(...(G.mh||[{curt:0}]).map(m=>m.curt))<CROWN.cut) badges.push('Pato sob controle');
  const T = {cut:'Moratória das renováveis', apagao:'Apagão na ponta', default:'Default', time: win?'Missão cumprida':'Meta não atingida'};
  const D = {
    cut:'O vertimento no Nordeste passou de 22% da energia renovável. O governo suspende novas outorgas e o setor para.',
    apagao:'A margem de reserva ficou 5 GW negativa no fim da tarde. O ONS corta carga na ponta e o país entra em racionamento.',
    default:'O caixa passou de −R$ 300 mi e os bancos executaram as garantias.',
    time: win ? `Dez/2034: ${fmt(mw/1000,2)} GW em operação e o sistema de pé.` : `Dez/2034: ${fmt(mw/1000,2)} GW em operação, abaixo da meta de ${fmt(L.goal/1000,1)} GW.`
  };
  G.over = {why, win, sc, prev, isRec, badges, t:T[why], d:D[why], mw, assets, cause:causeOf(why)};
  G.modal = {type:'end'};
  render();
}


// "Por que perdi?": compara o semestre que causou a derrota com o anterior, parcela por parcela
function causeOf(why){
  const mh = G.mh||[], now = mh[mh.length-1], prev = mh[mh.length-2];
  if (!now || !prev) return null;
  const sg = v => `${v>=0?'+':'−'}${fmt(Math.abs(v),2)}`;
  if (why==='apagao'){
    const a = prev.P, b = now.P, rows = [];
    rows.push(['Crescimento da carga', b.load-a.load]);
    if (Math.abs(b.drought-a.drought)>1e-6) rows.push([b.drought<a.drought ? (G.lastEvent==='seca'?'Seca no Sudeste (evento deste semestre)':'Seca no Sudeste') : 'Fim da seca', b.drought-a.drought]);
    if (Math.abs(b.rival-a.rival)>1e-6) rows.push(['Usinas de rivais (LRCAP)', b.rival-a.rival]);
    if (Math.abs((b.demand||0)-(a.demand||0))>1e-6) rows.push(['Resposta da demanda', b.demand-a.demand]);
    if (Math.abs(b.player-a.player)>1e-6) rows.push(['Suas usinas firmes', b.player-a.player]);
    return {title:'Por que faltou energia', from:`${fmt(prev.risk)}%`, to:`${fmt(now.risk)}%`,
      lead:`A reserva foi de ${fmt(a.RM,2)} para ${fmt(b.RM,2)} GW num semestre. Abaixo de −5 GW, o ONS corta carga.`,
      rows:rows.map(([n,v])=>[n, sg(v)+' GW', v<0]),
      tip:`Cada semestre a carga tira ${fmt(1.15*LV[LVL].lg,2)} GW da reserva (cerca de ${fmt(1.15*LV[LVL].lg/11*100,0)} pontos no medidor). 100 MW de bateria 4 h devolvem 0,14 GW. A faixa listrada no medidor mostra onde o risco vai parar no fim do semestre.`};
  }
  if (why==='cut'){
    const a = prev.ne, b = now.ne, rows = [];
    rows.push(['Solar instalada no NE', b.scap-a.scap, 'GW', false]);
    rows.push(['Eólica instalada no NE', b.wcap-a.wcap, 'GW', false]);
    rows.push(['Exportação do NE', b.exp-a.exp, 'GW', true]);
    rows.push(['Baterias no NE', b.bP-a.bP, 'GW', true]);
    return {title:'Por que o vertimento estourou', from:`${fmt(prev.share*100,1)}%`, to:`${fmt(now.share*100,1)}%`,
      lead:'O vertimento médio do ano passou de 22% da energia solar e eólica do Nordeste.',
      rows:rows.filter(r=>Math.abs(r[1])>1e-6).map(([n,v,u,good])=>[n, sg(v)+' '+u, good ? v<0 : v>0]),
      tip:'Mais solar e eólica no NE aumentam o vertimento; baterias que carregam ao meio-dia e linhas de exportação reduzem.'};
  }
  return null;
}
