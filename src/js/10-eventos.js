// Eventos de semestre com pesos e condições
// ===================== Eventos =====================
const EVENTS = [
 {k:'lt', w:1.1, t:'Nova LT de 500 kV liga o Nordeste ao Sudeste: +2 GW de exportação.', a:()=>{G.expAdd+=2;}},
 {k:'ltdelay', w:0.8, t:'Leilão de transmissão atrasa: a capacidade de exportação do NE estaciona.', a:()=>{G.expAdd-=1;}},
 {k:'safra', w:0.9, once:1, cond:()=>G.t%2===0, t:'Previsão de safra dos ventos recorde no 2º semestre: mais geração e mais vertimento.', a:()=>{G.windBoost=1;}},
 {k:'seca', w:0.8, t:'Seca no Sudeste: reservatórios baixos e margem de reserva −2 GW por um ano.', a:()=>{G.drought=2; G.droughtLeft=2;}},
 {k:'fx', w:0.8, t:'Câmbio dispara: CAPEX 12% maior por um semestre (sem hedge).', a:()=>{G.fx=1;}},
 {k:'cell', w:0.9, t:'Preço das células LFP cai 8%: baterias novas mais baratas.', a:()=>{G.cellDisc*=0.92;}},
 {k:'dc', w:0.7, t:'Data center de 500 MW anunciado no Pecém: +0,5 GW de carga no NE e +100 MW de margem.', a:()=>{G.loadAdd+=0.5; G.free.pecem+=100;}},
 {k:'anc', w:0.5, once:1, cond:()=>G.ancAdd===0, t:'Aneel regulamenta serviços ancilares por armazenamento: baterias +R$ 50 mil/MW.ano.', a:()=>{G.ancAdd=0.05;}},
 {k:'acl', w:0.6, t:'Abertura do mercado livre para a baixa tensão: PPAs novos +R$ 10/MWh.', a:()=>{G.ppaAdd+=10;}},
 {k:'sbce', w:0.9, once:1, cond:()=>G.t>=5, t:'SBCE: preço do carbono sobe R$ 30/t.', a:()=>{G.carbon+=30;}},
 {k:'acao', w:1.4, cond:()=>ops().some(p=>p.tech==='gas'&&SE[p.se].pop>=1), t:'Ação civil pública contra emissões de térmica: operação restrita por um semestre.', a:()=>{ const c=ops().filter(p=>p.tech==='gas'&&SE[p.se].pop>=1).sort((a,b)=>SE[b.se].pop-SE[a.se].pop)[0]; if (tf('ins')) return ' Seu seguro de engenharia cobriu: sem parada.'; c.embargo=1; return ` Afetada: ${SE[c.se].n}.`; }},
 {k:'atraso', w:1.0, cond:()=>G.projects.some(p=>!isOp(p)), t:'Atraso na entrega de transformadores: uma obra sua atrasa 1 semestre.', a:()=>{ if (tf('ins')) return ' Seu seguro de engenharia cobriu: sem atraso.'; const c=pick(G.projects.filter(p=>!isOp(p))); c.left++; c.cod++; return ` Afetada: ${SE[c.se].n}.`; }}
];
function rollEvent(){
  const pool = EVENTS.filter(e=>!e.cond||e.cond()); const tot = pool.reduce((a,e)=>a+e.w,0);
  let r = rng()*tot; for (const e of pool){ r-=e.w; if (r<=0) return e.k; } return pool[0].k;
}

