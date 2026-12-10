// Gráficos (curva do pato, geração, caixa)
// ===================== Gráficos =====================
function duckSVG(M){
  const W=460, H=250, ml=30, mr=8, mt=12, mb=26, H24 = M.H;
  const top = H24.map(o=>o.B+o.W+o.S+o.dis);
  const ymax = Math.ceil(Math.max(...top, ...H24.map(o=>o.A))/10)*10 + 5;
  const ymin = Math.min(0, Math.floor(Math.min(...H24.map(o=>o.net))/10)*10);
  const X = h => ml + h/23*(W-ml-mr), Y = v => mt + (ymax-v)/(ymax-ymin)*(H-mt-mb);
  const area = (lo, hi, col, op) => `<path d="M${H24.map((o,i)=>`${X(i).toFixed(1)} ${Y(hi(o)).toFixed(1)}`).join('L')}L${[...H24].reverse().map((o,j)=>`${X(23-j).toFixed(1)} ${Y(lo(o)).toFixed(1)}`).join('L')}Z" fill="${col}" opacity="${op}"/>`;
  const line = (f,col,w,dash='') => `<path d="M${H24.map((o,i)=>`${X(i).toFixed(1)} ${Y(f(o)).toFixed(1)}`).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  let s = '';
  for (let v=ymin; v<=ymax; v+=10){ s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1d3a62"/><text x="${ml-6}" y="${Y(v)+4}" text-anchor="end" fill="#9fb8d4" font-size="11" font-family="Nunito,sans-serif" font-weight="800">${v}</text>`; }
  if (ymin<0) s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(0)}" y2="${Y(0)}" stroke="#5d7899" stroke-width="1.5"/>`;
  [0,6,12,18,23].forEach(h=> s += `<text x="${X(h)}" y="${H-9}" text-anchor="middle" fill="#9fb8d4" font-size="11" font-family="Nunito,sans-serif" font-weight="800">${String(h).padStart(2,'0')}h</text>`);
  s += area(o=>0, o=>o.B, 'var(--c-base)', .8);
  s += area(o=>o.B, o=>o.B+o.W, 'var(--c-wind)', .8);
  s += area(o=>o.B+o.W, o=>o.B+o.W+o.S, 'var(--c-solar)', .85);
  s += area(o=>o.B+o.W+o.S, o=>o.B+o.W+o.S+o.dis, 'var(--c-bessline)', .95);
  s += area(o=>Math.min(o.A, o.B+o.W+o.S), o=>Math.min(o.B+o.W+o.S, o.A+o.ch), 'var(--c-bessline)', .75);
  s += area(o=>o.A+o.ch, o=>Math.max(o.A+o.ch, o.B+o.W+o.S), 'url(#hatch)', 1);
  s += line(o=>o.A, '#ffffff', 1.6, '6 5');
  s += line(o=>o.L, '#0b1f3a', 5) + line(o=>o.L, '#ffffff', 2.6);
  s += line(o=>o.net, '#0b1f3a', 6) + line(o=>o.net, '#ff9f1a', 3.4);
  const iMin = H24.reduce((b,o,i)=>o.net<H24[b].net?i:b,0);
  s += `<text x="${X(iMin)}" y="${Y(H24[iMin].net)+20}" text-anchor="middle" fill="#ffcf3f" font-size="15" font-family="Lilita One,sans-serif" paint-order="stroke" stroke="#0b1f3a" stroke-width="3">barriga do pato</text>`;
  let iR = 12, best = -1e9; for (let h=12; h<21; h++){ const d = H24[h+3].net-H24[h].net; if (d>best){ best=d; iR=h; } }
  s += `<text x="${X(iR+1.5)-10}" y="${Y(H24[iR+2].net)}" text-anchor="end" fill="#ffcf3f" font-size="15" font-family="Lilita One,sans-serif" paint-order="stroke" stroke="#0b1f3a" stroke-width="3">pescoço: rampa ↗</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva do pato do Nordeste: carga, geração por fonte, carga líquida e vertimento por hora">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="rgba(239,74,60,.35)"/><line x1="0" y1="0" x2="0" y2="6" stroke="#ef4a3c" stroke-width="3"/></pattern></defs>${s}</svg>`;
}
function duckBox(){
  const t = G.over ? Math.min(G.t,15) : G.t, M = neModel(t, t%2);
  return `<div class="box dark chart"><span class="ribbon">Curva do pato · ${semName(t)}</span>
    <p class="xs" style="margin:-2px 0 6px;color:#9fb8d4">Consumo e geração no Nordeste num dia típico${t%2?', safra dos ventos':''} · GW</p>
    ${duckSVG(M)}
    <div class="legend"><span><i style="background:var(--c-base)"></i>Hidro mín. + inflexível</span><span><i style="background:var(--c-wind)"></i>Eólica</span><span><i style="background:var(--c-solar)"></i>Solar</span><span><i style="background:var(--c-bessline)"></i>Baterias</span><span><i style="background:repeating-linear-gradient(45deg,#ef4a3c 0 2px,transparent 2px 5px)"></i>Vertido</span><span><i style="background:#fff"></i>Carga</span><span><i style="background:#ff9f1a"></i>Carga líquida</span><span><i style="background:none;border:1.5px dashed #fff"></i>Carga + exportação</span></div>
    <div class="callouts"><div>Vertido por dia<b>${fmt(M.curt,0)} GWh · ${fmt(M.share*100,1)}%</b></div><div>Rampa da tarde<b>+${fmt(M.ramp,1)} GW em 3 h</b></div><div>Solar / eólica no NE<b>${fmt(M.scap,0)} / ${fmt(M.wcap,0)} GW</b></div><div>Exportação máxima<b>${fmt(M.exp,1)} GW</b></div></div></div>`;
}
function histSVG(){
  const W=400, H=170, ml=32, mr=34, mt=12, mb=24, n=16;
  const mh = (G.mh||[]).filter(m=>m.t<16), hs = G.hist||[];
  const X = i => ml + (i+0.5)/n*(W-ml-mr), Y = v => mt + (100-v)/100*(H-mt-mb);
  const gmax = Math.max(50, ...hs.map(h=>h.gen.solar+h.gen.wind+h.gen.bess+h.gen.gas));
  const YG = v => mt + (1 - v/gmax)*(H-mt-mb);
  let s = '';
  [0,50,100].forEach(v=> s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1d3a62"/><text x="${ml-5}" y="${Y(v)+4}" text-anchor="end" fill="#9fb8d4" font-size="10.5" font-family="Nunito,sans-serif" font-weight="800">${v}%</text>`);
  s += `<text x="${W-mr+4}" y="${mt+5}" fill="#9fb8d4" font-size="10.5" font-family="Nunito,sans-serif" font-weight="800">${fmt(gmax/1000,1)}</text><text x="${W-mr+4}" y="${mt+16}" fill="#9fb8d4" font-size="10" font-family="Nunito,sans-serif" font-weight="800">TWh</text>`;
  const bw = (W-ml-mr)/n*0.62;
  hs.forEach((h,i)=>{ let acc=0; ['wind','solar','bess','gas'].forEach(k=>{ const v=h.gen[k]; if(!v) return; s += `<rect x="${X(i)-bw/2}" y="${YG(acc+v)}" width="${bw}" height="${YG(acc)-YG(acc+v)}" fill="var(--c-${k})" stroke="#0b1f3a" stroke-width=".8"/>`; acc+=v; }); });
  const path = (k,col) => mh.length ? `<path d="M${mh.map(m=>`${X(m.t).toFixed(1)} ${Y(m[k]).toFixed(1)}`).join('L')}" fill="none" stroke="#0b1f3a" stroke-width="5"/><path d="M${mh.map(m=>`${X(m.t).toFixed(1)} ${Y(m[k]).toFixed(1)}`).join('L')}" fill="none" stroke="${col}" stroke-width="2.6"/>` + mh.map(m=>`<circle cx="${X(m.t)}" cy="${Y(m[k])}" r="3" fill="${col}" stroke="#0b1f3a" stroke-width="1.2"/>`).join('') : '';
  s += path('curt','#ef4a3c') + path('risk','#ffffff');
  [0,4,8,12,15].forEach(i=> s += `<text x="${X(i)}" y="${H-8}" text-anchor="middle" fill="#9fb8d4" font-size="10.5" font-family="Nunito,sans-serif" font-weight="800">${2027+Math.floor(i/2)}${i%2?'.2':'.1'}</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Histórico de vertimento, risco de apagão e geração do seu portfólio">${s}</svg>`;
}

