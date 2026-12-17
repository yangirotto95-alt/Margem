// Mede quanto cada talento pesa no jogo. Um robô joga as mesmas partidas com e sem o talento.
// Uso: npm run talentos            (120 partidas por talento, nível Normal)
//      npm run talentos -- 300 1   (300 partidas, nível Difícil)
// Não precisa de navegador: roda só as regras (arquivos 01 a 13).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.env.MARGEM_RAIZ || path.resolve(import.meta.dirname, '..');
const N = +(process.argv[2] || 120), NIVEL = +(process.argv[3] || 0);
const dir = path.join(root, 'src/js');
const files = fs.readdirSync(dir).filter(f => /^(0\d|1[0-3])-/.test(f)).sort();
const stub = 'var render=()=>{},toast=()=>{},zoomTo=()=>{},sfx=()=>{},setMask=()=>{},PANEL_OPEN=false;\n';
const bot = `
;globalThis.LISTA = TREE.flatMap(b => (b.nodes || b.tiers.flatMap((t,i) => t.map(o => ({...o, c:TIER_COST[i]})))).map(o => ({id:o.id, n:o.n, c:o.c, ramo:b.n})));
// dá o talento sem cobrar pontos nem exigir caminho
function dar(id){ if (TREE[0].nodes) return grantTalent(id);
  G.tal[id] = true;
  if (id==='d2a') SES.forEach(s=>{ if (s.m>0) G.free[s.id] += Math.round(s.m*0.25/10)*10; });
  if (id==='d3a') G.actions++;
  if (id==='c4a') G.cash += 1200; }
// compra talentos ao acaso com os pontos que tem, seguindo as regras da árvore
function comprar(r, ramo){ for (let k=0;k<30;k++){ const ids = LISTA.filter(o=>!G.tal[o.id] && o.c<=G.pts && (!ramo || o.ramo===ramo)).map(o=>o.id); if (!ids.length) return; const n=Object.keys(G.tal).length; pickTalent(ids[Math.floor(r()*ids.length)]); if (Object.keys(G.tal).length===n && k>12) return; } }
globalThis.jogar = (seed, lvl, plano, modo) => {
  Math.random = mulberry32(seed); LVL = lvl; newGame();
  const r = mulberry32(seed+77), feito = new Set();
  while (!G.over){
    for (const [t,id] of plano) if (G.t>=t && !feito.has(id)){ feito.add(id); dar(id); }
    if (modo) comprar(r, modo==='livre' ? '' : modo);
    let guard = 0;
    while (G.actions>0 && guard++<12){
      const perigo = G.t<14 && riskAhead(Math.min(4,15-G.t)).risk >= 75;
      const op = G.cards.map(c=>{ const s=cardStats(c), f=firmMW(s.p); return {c, s, v:s.npv + (perigo?f*2.2:0)}; })
        .filter(o=>o.v>0 && o.s.p.equity<=G.cash && G.free[o.c.se]>=o.c.mw).sort((a,b)=>b.v-a.v)[0];
      if (op){ const a=G.actions; invest(op.c.id); if (G.actions<a) continue; }
      const up = G.projects.flatMap(p=>UPS[p.tech].filter(u=>!p.ups[u.k] && (u.hyb||u.k==='h6'||u.k==='trk')).map(u=>({p,u,c:upgradeCost(p,u)*eqShare()}))).filter(o=>o.c<=G.cash).sort((a,b)=>b.p.mw-a.p.mw)[0];
      if (up){ const a=G.actions; upgrade(up.p.id, up.u.k); if (G.actions<a || up.p.ups[up.u.k]) continue; }
      const fd = G.cash<250 && ops().filter(p=>p.share===1).sort((a,b)=>farmValue(b)-farmValue(a))[0];
      if (fd){ const a=G.actions; farmDown(fd.id); if (fd.share<1) continue; }
      break;
    }
    const lr = lrNow(); if (lr){ const ids = lrEligible(lr.type).map(p=>p.id); G.lrBid = ids.length ? {ids, price:Math.round(TETO[lr.type]*(1-(LV[LVL].cut[0]+LV[LVL].cut[1])/2*(lr.type==='gas'?0.6:1)))} : null; }
    G.modal = null; progress(1 - G.frac);
  }
  const o = G.over; return {win:o.win, why:o.why, t:G.t, mw:o.mw/1000, pat:(G.cash+o.assets)/1000, sc:o.sc/1000, tal:Object.keys(G.tal).length, pts:G.pts, lr:G.lrWins};
};`;
const ctx = vm.createContext({ console, matchMedia: undefined, localStorage: undefined, setTimeout: () => 0, clearTimeout: () => 0, document: { getElementById: () => ({}) } });
vm.runInContext(stub + files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + bot, ctx);

const media = (a, k) => a.reduce((s, x) => s + +x[k], 0) / a.length;
const serie = (plano, modo) => Array.from({ length: N }, (_, i) => ctx.jogar(1000 + i * 37, NIVEL, plano, modo));
const linha = (n, r, b) => {
  const d = (k, c) => { const v = media(r, k) - (b ? media(b, k) : 0); return (b && v >= 0 ? '+' : '') + v.toFixed(c); };
  const ap = a => a.filter(x => x.why === 'apagao').length / a.length * 100;
  console.log(n.padEnd(44), (d('win', 3)).padStart(8), d('mw', 2).padStart(8), d('pat', 2).padStart(8), ((b && ap(r) - ap(b) >= 0 ? '+' : '') + (ap(r) - (b ? ap(b) : 0)).toFixed(0) + '%').padStart(8));
};
console.log(`${N} partidas por linha, nível ${['Normal', 'Difícil', 'Brutal'][NIVEL]}\n`);
console.log(''.padEnd(44), 'vitória'.padStart(8), 'GW'.padStart(8), 'R$ bi'.padStart(8), 'apagão'.padStart(8));
const base = serie([]);
linha('Sem talentos', base);
const livre = serie([], 'livre');
linha('Comprando talentos ao acaso', livre);
console.log(`  (em média ${media(livre, 'tal').toFixed(1)} talentos e ${media(livre, 'lr').toFixed(1)} LRCAPs vencidos por partida)`);
for (const ramo of new Set(ctx.LISTA.map(o => o.ramo))) linha(`Só o ramo ${ramo}`, serie([], ramo));
if (process.argv[4] !== 'resumo') {
  console.log('\nDiferença que cada talento faz, recebido no 2º semestre de 2028:');
  let ramo = '';
  for (const o of ctx.LISTA) { if (o.ramo !== ramo) console.log('\n' + (ramo = o.ramo)); linha(`  ${o.c} pt  ${o.n}`, serie([[3, o.id]]), base); }
}
