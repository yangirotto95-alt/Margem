// Modelo horário do Nordeste, vertimento, margem de reserva e PLD
// ===================== Física: curva do pato do Nordeste =====================
const LS = (()=>{ const r=[0.86,0.83,0.81,0.80,0.80,0.83,0.88,0.93,0.97,1.00,1.03,1.05,1.05,1.05,1.04,1.03,1.03,1.06,1.15,1.20,1.17,1.10,1.01,0.92]; const m=r.reduce((a,b)=>a+b)/24; return r.map(v=>v/m); })();
const WS = (()=>{ const r=[1.18,1.2,1.2,1.18,1.15,1.1,1.0,0.88,0.78,0.72,0.70,0.72,0.76,0.82,0.88,0.94,1.0,1.06,1.12,1.16,1.18,1.2,1.2,1.19]; const m=r.reduce((a,b)=>a+b)/24; return r.map(v=>v/m); })();
const SOL = h => (h<6||h>18) ? 0 : Math.pow(Math.sin(Math.PI*(h-6)/12),1.15)*0.80;
function neModel(t, sem, o={}){
  const L = LV[LVL], y = t/2, a = o.noPlayer ? {windNE:0, solarNE:0, bessNE:0, bessE:0, firm:0} : playerAgg(); // noPlayer: o sistema sem os seus ativos, para comparar
  const load = 14.2*Math.pow(1.03,y) + G.loadAdd;
  const wcap = 31 + 1.5*y*L.lg + a.windNE;
  const scap = 26 + 3.0*y*L.lg + a.solarNE;
  const exp = 12 + 0.5*y + G.expAdd;
  const wfc = (sem ? 0.50 : 0.33) * (G.windBoost && sem===t%2 ? 1.1 : 1);
  const bP = a.bessNE*2.0 + G.rivalBessNE;           // GW (efeito de rede do armazenamento)
  let bE = a.bessE*2.0 + G.rivalBessNE*4;            // GWh
  const base = 3.4, H = [];
  for (let h=0; h<24; h++){
    const Lh = load*LS[h], Wh = wcap*wfc*WS[h], Sh = scap*SOL(h)*(sem?1.05:0.95);
    H.push({h, L:Lh, W:Wh, S:Sh, B:base, A:Lh+exp, ex:Wh+Sh+base-(Lh+exp), ch:0, dis:0});
  }
  [...H].sort((p,q)=>q.ex-p.ex).forEach(o=>{ if (o.ex>0 && bE>0){ o.ch = Math.min(bP, o.ex, bE); bE -= o.ch; } });
  let store = H.reduce((s,o)=>s+o.ch,0)*0.85;
  H.filter(o=>o.h>=17&&o.h<=22).sort((p,q)=>(q.L-q.W-q.S)-(p.L-p.W-p.S)).forEach(o=>{ const d=Math.min(bP,store); o.dis=d; store-=d; });
  let curt=0, ren=0, ramp=0;
  H.forEach(o=>{ o.cut = Math.max(0, o.ex - o.ch); curt += o.cut; ren += o.W+o.S; o.net = o.L-o.W-o.S; });
  for (let h=0; h<21; h++) ramp = Math.max(ramp, H[h+3].net - H[h].net);
  return {H, share: curt/ren, curt, ren, ramp, exp, load, wcap, scap, bP};
}
function curtYear(t){ const y0 = t - t%2; return (neModel(y0,0).share + neModel(y0+1,1).share)/2; }
// Margem de reserva decomposta: RM = 5 − 1,15·t·lg − seca + 0,85·rivais + 1,6·firme
function reserveParts(t, o={}){
  const L = LV[LVL];
  const rival = G.rivalFirm.filter(r=>r.t<=t).reduce((a,r)=>a+r.gw,0);
  const P = {base:5, load:-1.15*t*L.lg, drought:-(o.drought ?? G.drought), rival:rival*0.85, player:(playerAgg().firm + (o.extraFirm||0))*1.6, demand:tf('rm')};
  P.RM = P.base + P.load + P.drought + P.rival + P.player + P.demand;
  return P;
}
function reserve(t){ return reserveParts(t).RM; }
const riskOf = RM => clamp((6 - RM)/11*100, 0, 100);
// Projeção do risco n semestres à frente: conta as obras que ficam prontas até lá e a seca que já é conhecida.
// Não conta eventos novos (uma seca nova tira mais 2 GW).
function riskAhead(n){
  const lim = n - G.frac + 1e-9;
  const extraFirm = G.projects.filter(p=>!isOp(p) && p.left<=lim).reduce((a,p)=>a+firmMW(p),0)/1000;
  const drought = (G.droughtLeft||0) > n ? G.drought : 0;
  const P = reserveParts(G.t+n, {extraFirm, drought});
  return {risk:riskOf(P.RM), RM:P.RM, P};
}
// MW de bateria 4 h que faltam para o risco ficar abaixo de 100% (com folga de 0,3 GW)
function bessNeeded(RM){ const gap = (-5 + 0.3) - RM; return gap>0 ? Math.ceil(gap/1.6/0.9*1000/50)*50 : 0; }
const curtMeter = t => clamp(curtYear(t)/0.22*100, 0, 100);
const riskMeter = t => riskOf(reserve(t));
function env(t){
  const share = curtYear(t), RM = reserve(t);
  const pldPeak = Math.min(1600, 260 + Math.max(0, 6-RM)*95);
  const pldMid = share>0.04 ? 58 : 140;
  return {share, RM, pldPeak, pldMid, spread:pldPeak-pldMid, carbon:G.carbon, year:2027+Math.floor(t/2)};
}

