// Gráficos (curva do pato, medidores, energia e caixa por semestre)
// ===================== Gráficos =====================
// Regras de desenho: um eixo por gráfico, rótulos diretos nas linhas, grade discreta,
// texto grande o bastante para o celular e um leitor (toque ou arraste) que mostra os valores.
let CHS = {sem:null, you:true};          // estado dos botões da curva do pato
const CHD = {};                           // dados de cada gráfico para o leitor
const CF = 'font-family="Nunito,sans-serif" font-weight="800"';
const TX = (x,y,t,o={}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${CF} font-size="${o.fs||12}" fill="${o.fill||'#9fb8d4'}" text-anchor="${o.a||'start'}"${o.stroke?` paint-order="stroke" stroke="#0b1f3a" stroke-width="3.5" stroke-linejoin="round"`:''}>${t}</text>`;
const PTS = (arr, X, Y) => arr.map((v,i)=>`${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L');
function niceStep(range, n){ const r = range/n, p = Math.pow(10, Math.floor(Math.log10(r))), m = r/p; return (m<=1.5?1:m<=3?2:m<=7?5:10)*p; }
function chartFrame(id, W, H, body, label){
  return `<div class="chwrap"><svg viewBox="0 0 ${W} ${H}" data-chart="${id}" role="img" aria-label="${esc(label)}">${body}<line class="xh" x1="0" x2="0" y1="0" y2="0" visibility="hidden"/></svg><div class="chtip" hidden></div></div>`;
}

// ---------- Curva do pato ----------
function duckSVG(M, M0){
  const W=360, H=236, ml=30, mr=74, mt=14, mb=24, Hs = M.H;
  const top = Hs.map(o=>o.B+o.W+o.S+o.dis);
  const ymax0 = Math.max(...top, ...Hs.map(o=>o.A)), ymin0 = Math.min(0, ...Hs.map(o=>o.net));
  const st = niceStep(ymax0-ymin0, 4), ymax = Math.ceil(ymax0/st)*st, ymin = Math.floor(ymin0/st)*st;
  const X = h => ml + h/23*(W-ml-mr), Y = v => mt + (ymax-v)/(ymax-ymin)*(H-mt-mb);
  const area = (lo, hi, fill, extra='') => `<path d="M${Hs.map((o,i)=>`${X(i).toFixed(1)} ${Y(hi(o)).toFixed(1)}`).join('L')}L${[...Hs].reverse().map((o,j)=>`${X(23-j).toFixed(1)} ${Y(lo(o)).toFixed(1)}`).join('L')}Z" fill="${fill}" ${extra}/>`;
  const line = (f, col, w, extra='') => `<path d="M${Hs.map((o,i)=>`${X(i).toFixed(1)} ${Y(f(o)).toFixed(1)}`).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  let s = '';
  for (let v=ymin; v<=ymax+1e-9; v+=st){ s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===0?'#5d7899':'#1b3657'}" stroke-width="${v===0?1.5:1}"/>` + TX(ml-5, Y(v)+4, fmt(v), {a:'end'}); }
  [0,6,12,18,23].forEach(h=> s += TX(X(h), H-7, `${String(h).padStart(2,'0')}h`, {a:'middle'}));
  const sep = 'stroke="#0b1f3a" stroke-width="1.2" stroke-linejoin="round"';
  s += area(o=>0, o=>o.B, '#6f7f95', sep);
  s += area(o=>o.B, o=>o.B+o.W, 'var(--c-wind)', sep);
  s += area(o=>o.B+o.W, o=>o.B+o.W+o.S, 'var(--c-solar)', sep);
  s += area(o=>o.B+o.W+o.S, o=>o.B+o.W+o.S+o.dis, 'var(--c-bessline)', sep);
  s += area(o=>Math.min(o.A, o.B+o.W+o.S), o=>Math.min(o.B+o.W+o.S, o.A+o.ch), 'url(#dkCharge)');
  s += area(o=>o.A+o.ch, o=>Math.max(o.A+o.ch, o.B+o.W+o.S), 'url(#dkHatch)');
  if (M0) s += line(o=>o.net, '#ffffff', 1.6, 'stroke-dasharray="4 4" opacity=".75"');
  s += line(o=>o.A, '#cfe0f3', 1.4, 'stroke-dasharray="2 4"');
  s += line(o=>o.L, '#0b1f3a', 5) + line(o=>o.L, '#ffffff', 2.4);
  s += line(o=>o.net, '#0b1f3a', 6) + line(o=>o.net, '#ff9f1a', 3.2);
  // rótulos diretos no fim das linhas, afastados para não colidir
  const ends = [[Hs[23].L,'Carga','#fff'],[Hs[23].net,'Carga líquida','#ffb347'],[Hs[23].A,'+ exportação','#cfe0f3']];
  if (M0) ends.push([M0.H[23].net,'sem você','#fff']);
  ends.sort((a,b)=>b[0]-a[0]); let last = -1e9;
  ends.forEach(e=>{ let y = Y(e[0])+4; if (y < last+14) y = last+14; last = y; s += TX(W-mr+5, y, e[1], {fill:e[2], fs:11.5}); });
  // anotações didáticas: barriga e pescoço do pato
  const iMin = Hs.reduce((b,o,i)=>o.net<Hs[b].net?i:b,0);
  s += TX(X(iMin), Y(Hs[iMin].net)+18, 'barriga', {a:'middle', fill:'#ffcf3f', fs:13, stroke:1});
  let iR = 12, best = -1e9; for (let h=12; h<21; h++){ const d = Hs[h+3].net-Hs[h].net; if (d>best){ best=d; iR=h; } }
  s += TX(X(iR+1.5)-6, Y(Hs[iR+2].net)+4, 'rampa ↗', {a:'end', fill:'#ffcf3f', fs:13, stroke:1});
  const defs = `<defs><pattern id="dkHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="rgba(239,74,60,.35)"/><line x1="0" y1="0" x2="0" y2="6" stroke="#ef4a3c" stroke-width="3"/></pattern>
    <pattern id="dkCharge" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="rgba(102,224,90,.35)"/><line x1="0" y1="0" x2="0" y2="6" stroke="#66e05a" stroke-width="2.4"/></pattern></defs>`;
  CHD.duck = {x:Hs.map((o,i)=>X(i)), y0:mt, y1:H-mb, rows:Hs.map((o,i)=>({h:`${String(i).padStart(2,'0')}h`, v:[
    ['Carga', o.L, '#fff'], ['Eólica', o.W, 'var(--c-wind)'], ['Solar', o.S, 'var(--c-solar)'],
    [o.dis>0.01?'Baterias entregando':'Baterias carregando', o.dis>0.01?o.dis:o.ch, 'var(--c-bessline)'],
    ['Vertido', o.cut, '#ef4a3c'], ['Carga líquida', o.net, '#ff9f1a'], ...(M0?[['sem você', M0.H[i].net, '#cfe0f3']]:[])]}))};
  return chartFrame('duck', W, H, defs+s, 'Curva do pato do Nordeste: carga, geração por fonte, carga líquida e vertimento por hora');
}
function duckBox(){
  const t = G.over ? Math.min(G.t,15) : G.t, y0 = t - t%2;
  const sem = CHS.sem===null ? t%2 : CHS.sem;
  const M = neModel(y0+sem, sem), hasAssets = ops().length>0;
  const M0 = CHS.you && hasAssets ? null : hasAssets ? neModel(y0+sem, sem, {noPlayer:true}) : null;
  const d = (a,b,u,dig=0) => M0 ? `<em class="${a-b>0?'up':'dn'}">${a-b>=0?'+':'−'}${fmt(Math.abs(a-b),dig)}${u} sem você</em>` : '';
  return `<div class="box dark chart"><span class="ribbon">Um dia no Nordeste · ${2027+Math.floor(t/2)}</span>
    <p class="chsub">Quanto se consome e de onde vem a energia, hora a hora (GW). Toque no gráfico para ler os valores.</p>
    <div class="row chctl"><div class="seg dk" role="group" aria-label="Estação">${[[0,'1º sem · seco'],[1,'2º sem · ventos']].map(([v,l])=>`<button data-chsem="${v}" aria-pressed="${sem===v}">${l}</button>`).join('')}</div>
    ${hasAssets?`<div class="seg dk" role="group" aria-label="Comparar">${[[true,'Hoje'],[false,'Sem você']].map(([v,l])=>`<button data-chyou="${v}" aria-pressed="${CHS.you===v}">${l}</button>`).join('')}</div>`:''}</div>
    ${duckSVG(M, M0)}
    <div class="legend"><span><i style="background:#6f7f95"></i>Hidro mín.</span><span><i style="background:var(--c-wind)"></i>Eólica</span><span><i style="background:var(--c-solar)"></i>Solar</span><span><i style="background:var(--c-bessline)"></i>Baterias</span><span><i style="background:repeating-linear-gradient(45deg,#ef4a3c 0 2px,transparent 2px 5px)"></i>Vertido</span></div>
    <div class="callouts"><div>Vertido no dia<b>${fmt(M.share*100,1)}%</b>${d(M.share*100, M0?M0.share*100:0,' p.p.',1)}</div><div>Rampa da tarde<b>+${fmt(M.ramp,1)} GW em 3 h</b>${d(M.ramp, M0?M0.ramp:0,' GW',1)}</div><div>Solar / eólica no NE<b>${fmt(M.scap,0)} / ${fmt(M.wcap,0)} GW</b></div><div>Exportação máxima<b>${fmt(M.exp,1)} GW</b></div></div>
    ${M0?`<p class="chnote">A linha tracejada branca é a carga líquida sem os seus ativos. A diferença é o seu impacto no sistema.</p>`:''}</div>`;
}

// ---------- Medidores ao longo da partida ----------
function metersSVG(){
  const W=360, H=190, ml=34, mr=88, mt=12, mb=24, n=16;
  const mh = (G.mh||[]).filter(m=>m.t<16);
  const X = i => ml + i/(n-1)*(W-ml-mr), Y = v => mt + (100-v)/100*(H-mt-mb);
  let s = `<rect x="${ml}" y="${Y(100)}" width="${W-ml-mr}" height="${Y(85)-Y(100)}" fill="rgba(239,74,60,.18)"/>` + TX(ml+4, Y(100)+11, 'zona de perigo', {fill:'#ff8f80', fs:10.5});
  [0,50,100].forEach(v=> s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===100?'#ef4a3c':'#1b3657'}" stroke-width="${v===100?1.5:1}" ${v===100?'stroke-dasharray="5 4"':''}/>` + TX(ml-5, Y(v)+4, v+'%', {a:'end'}));
  [0,4,8,12].forEach(i=> s += TX(X(i), H-7, `${2027+i/2}`, {a:'middle'}));
  const series = [['curt','Vertim.','#ef4a3c'],['risk','Apagão','#ffcf3f']];
  const lbl = [];
  series.forEach(([k,n0,col])=>{
    if (!mh.length) return;
    const P = mh.map(m=>`${X(m.t).toFixed(1)} ${Y(m[k]).toFixed(1)}`).join('L');
    s += `<path d="M${P}" fill="none" stroke="#0b1f3a" stroke-width="5.5" stroke-linejoin="round"/><path d="M${P}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += mh.map(m=>`<circle cx="${X(m.t)}" cy="${Y(m[k])}" r="3.6" fill="${col}" stroke="#0b1f3a" stroke-width="1.5"/>`).join('');
    const lm = mh[mh.length-1]; lbl.push([Y(lm[k])+4, `${n0} ${fmt(lm[k])}%`, col, X(lm.t)]);
  });
  // projeção do apagão para o fim do semestre
  let proj = null;
  if (!G.over && G.t<15 && mh.length){ proj = riskAhead(1); const lm = mh[mh.length-1];
    s += `<path d="M${X(lm.t)} ${Y(lm.risk)}L${X(G.t+1)} ${Y(proj.risk)}" stroke="#ffcf3f" stroke-width="2.2" stroke-dasharray="4 4" fill="none"/><circle cx="${X(G.t+1)}" cy="${Y(proj.risk)}" r="4.5" fill="#0b1f3a" stroke="#ffcf3f" stroke-width="2.2"/>`;
    lbl.push([Y(proj.risk)+4, `→ ${fmt(proj.risk)}% previsto`, '#ffcf3f', X(G.t+1)]); }
  lbl.sort((a,b)=>a[0]-b[0]); let last=-1e9;
  lbl.forEach(l=>{ let y = Math.max(l[0], last+13); last = y; s += TX(W-mr+5, y, l[1], {fill:l[2], fs:10.5}); });
  CHD.meters = {x:mh.map(m=>X(m.t)), y0:mt, y1:H-mb, rows:mh.map(m=>({h:semName(m.t), v:[['Vertimento', m.curt, '#ef4a3c', '%'], ['Apagão', m.risk, '#ffcf3f', '%'], ['Reserva', m.RM, '#cfe0f3', ' GW']]}))};
  return chartFrame('meters', W, H, s, 'Vertimento e risco de apagão a cada semestre, com a previsão para o fim do semestre atual');
}
function metersBox(){
  return `<div class="box dark chart"><span class="ribbon red">Medidores da partida</span>
    <p class="chsub">Você perde se um deles chega a 100%. O ponto vazado é onde o apagão vai parar no fim deste semestre, sem contar eventos novos.</p>
    ${metersSVG()}</div>`;
}

// ---------- Energia e caixa por semestre (barras) ----------
function barsSVG(id, vals, opts){
  const W=360, H=170, ml=40, mr=10, mt=12, mb=24, n=16;
  const tot = vals.map(v=>v.parts.reduce((a,p)=>a+Math.max(0,p[1]),0)), neg = vals.map(v=>v.parts.reduce((a,p)=>a+Math.min(0,p[1]),0));
  const vmax0 = Math.max(opts.min||1, ...tot), vmin0 = Math.min(0, ...neg);
  const st = niceStep(vmax0-vmin0, 3), vmax = Math.ceil(vmax0/st)*st, vmin = Math.floor(vmin0/st)*st;
  const bw = (W-ml-mr)/n, X = i => ml + i*bw, Y = v => mt + (vmax-v)/(vmax-vmin)*(H-mt-mb);
  let s = '';
  for (let v=vmin; v<=vmax+1e-9; v+=st) s += `<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<1e-9?'#5d7899':'#1b3657'}"/>` + TX(ml-5, Y(v)+4, opts.tick(v), {a:'end'});
  [0,4,8,12].forEach(i=> s += TX(X(i)+bw, H-7, `${2027+i/2}`, {a:'middle'}));
  vals.forEach((v,i)=>{ let up=0, dn=0; v.parts.forEach(([k,val,col])=>{ if (!val) return;
    const a = val>0 ? up : dn, b = a+val; if (val>0) up=b; else dn=b;
    const y = Y(Math.max(a,b)), h = Math.max(1, Math.abs(Y(a)-Y(b)));
    s += `<rect x="${(X(i)+bw*0.18).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw*0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${col}" stroke="#0b1f3a" stroke-width="1.2"/>`; }); });
  CHD[id] = {x:vals.map((v,i)=>X(i)+bw/2), y0:mt, y1:H-mb, band:bw, rows:vals.map(v=>({h:v.h, v:v.parts.filter(p=>p[1]).map(p=>[p[0],p[1],p[2],opts.unit]).concat(v.extra||[])}))};
  return chartFrame(id, W, H, s, opts.label);
}
function energyBox(){
  const hs = G.hist||[];
  if (!hs.length) return '';
  const K = [['wind','Eólica'],['solar','Solar'],['bess','Baterias'],['gas','Térmicas']];
  const vals = hs.map(h=>({h:semName(h.t), parts:K.map(([k,n])=>[n, h.gen[k]/1000, `var(--c-${k})`])}));
  return `<div class="box dark chart"><span class="ribbon blue">Sua energia por semestre</span>
    <p class="chsub">TWh entregues pelos seus ativos, por fonte.</p>
    ${barsSVG('energy', vals, {min:0.5, unit:' TWh', tick:v=>fmt(v,v<2?1:0), label:'Energia entregue por fonte a cada semestre'})}
    <div class="legend">${K.map(([k,n])=>`<span><i style="background:var(--c-${k})"></i>${n}</span>`).join('')}</div></div>`;
}
function cashBox(){
  const hs = G.hist||[];
  if (!hs.length) return '';
  const vals = hs.map(h=>({h:semName(h.t), parts:[['Caixa do semestre', h.net, h.net>=0?'#6fd23c':'#ef4a3c']], extra:[['Caixa acumulado', h.cash, '#cfe0f3', '']]}));
  return `<div class="box dark chart"><span class="ribbon green">Caixa por semestre</span>
    <p class="chsub">Quanto a carteira gerou (ou queimou) em cada semestre, em R$ mi.</p>
    ${barsSVG('cash', vals, {min:10, unit:'', tick:v=>fmt(v), label:'Caixa gerado a cada semestre'})}</div>`;
}

// ---------- Leitor (toque/arraste) ----------
function bindCharts(){
  document.querySelectorAll('[data-chsem]').forEach(b=>b.onclick=()=>{ CHS.sem=+b.dataset.chsem; renderSide(); });
  document.querySelectorAll('[data-chyou]').forEach(b=>b.onclick=()=>{ CHS.you = b.dataset.chyou==='true'; renderSide(); });
  document.querySelectorAll('svg[data-chart]').forEach(svg=>{
    const D = CHD[svg.dataset.chart]; if (!D || !D.x.length) return;
    const wrap = svg.parentNode, tip = wrap.querySelector('.chtip'), xh = svg.querySelector('.xh');
    const show = e=>{
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      let i = 0; D.x.forEach((x,j)=>{ if (Math.abs(x-p.x) < Math.abs(D.x[i]-p.x)) i=j; });
      xh.setAttribute('x1', D.x[i]); xh.setAttribute('x2', D.x[i]); xh.setAttribute('y1', D.y0); xh.setAttribute('y2', D.y1); xh.setAttribute('visibility','visible');
      const r = D.rows[i]; tip.textContent = '';
      const hd = document.createElement('b'); hd.textContent = r.h; tip.appendChild(hd);
      r.v.forEach(([n,v,col,u])=>{ const row = document.createElement('div'), k = document.createElement('i'), val = document.createElement('strong'), lab = document.createElement('span');
        k.style.background = col; val.textContent = (u===''?money(v):fmt(v, Math.abs(v)<10?1:0)+(u===undefined?' GW':u)); lab.textContent = n;
        row.append(k, val, lab); tip.appendChild(row); });
      tip.hidden = false;
      // o quadro fica no canto oposto ao do leitor, para não cobrir o ponto lido
      const right = D.x[i]/svg.viewBox.baseVal.width < 0.5;
      tip.style.left = right ? '' : '4px'; tip.style.right = right ? '4px' : '';
    };
    const hide = ()=>{ tip.hidden = true; xh.setAttribute('visibility','hidden'); };
    svg.onpointerdown = e=>{ show(e); };
    svg.onpointermove = e=>{ if (e.pointerType==='mouse' || e.buttons) show(e); };
    svg.onpointerleave = e=>{ if (e.pointerType==='mouse') hide(); };
    svg.onpointerup = e=>{ if (e.pointerType!=='mouse') setTimeout(hide, 1800); };
  });
}
