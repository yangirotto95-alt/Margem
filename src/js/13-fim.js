// Condições de vitória e derrota, pontuação
// ===================== Fim =====================
function endGame(why){
  const L = LV[LVL], E = env(Math.min(G.t,15)), mw = fleetMW();
  const assets = G.projects.reduce((a,p)=>a+assetValue(p,E),0);
  const win = why==='time' && mw>=L.goal;
  let sc = (G.cash + assets)*(esgAlert()?0.9:1)*(has('c4b')?1.2:1)*L.mult;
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
  if (Math.max(...(G.mh||[{curt:0}]).map(m=>m.curt))<70) badges.push('Pato sob controle');
  const T = {cut:'Moratória das renováveis', apagao:'Apagão na ponta', default:'Default', time: win?'Missão cumprida':'Meta não atingida'};
  const D = {
    cut:'O vertimento no Nordeste passou de 22% da energia renovável. O governo suspende novas outorgas e o setor para.',
    apagao:'A margem de reserva ficou 5 GW negativa no fim da tarde. O ONS corta carga na ponta e o país entra em racionamento.',
    default:'O caixa passou de −R$ 300 mi e os bancos executaram as garantias.',
    time: win ? `Dez/2034: ${fmt(mw/1000,2)} GW em operação e o sistema de pé.` : `Dez/2034: ${fmt(mw/1000,2)} GW em operação, abaixo da meta de ${fmt(L.goal/1000,1)} GW.`
  };
  G.over = {why, win, sc, prev, isRec, badges, t:T[why], d:D[why], mw, assets};
  G.modal = {type:'end'};
  render();
}

