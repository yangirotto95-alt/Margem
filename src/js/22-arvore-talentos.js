// Árvore de talentos em diagrama unifilar: tela cheia, zoom, arraste e ficha do talento
// ===================== Unifilar =====================
const TCOR = {d:{c:'#ff7a55',l:'#ffc2ad',bg:'#c9452a'}, m:{c:'#45c4ff',l:'#b5e8ff',bg:'#1c7fc0'}, c:{c:'#ffc63d',l:'#ffe6a0',bg:'#b97800'}};
// Ícones em traço, 24 x 24
const TIC = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 18.5h7"/>',
  pin:'<path d="M12 21s-6.5-6.5-6.5-11.5a6.5 6.5 0 0 1 13 0C18.5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.3"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/><circle cx="12" cy="12" r="6.2"/>',
  plug:'<path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4"/>',
  hyb:'<path d="M3 15l2.5-8h7L11 15zM7.5 7L7 15M4.2 11h7.6"/><rect x="14" y="10" width="7" height="10" rx="1.5"/><path d="M16 10V8h3v2M17.5 12.8v4.4M15.7 15h3.6"/>',
  crane:'<path d="M7 21V4M4 21h6M4 7h17M7 4l11 3M17 7v5M15 12h4v3.5h-4z"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.5"/>',
  shield:'<path d="M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6zM8.5 12l2.5 2.5 4.5-5"/>',
  cards:'<rect x="4" y="6" width="9" height="14" rx="1.8"/><path d="M9 3.5h9a2 2 0 0 1 2 2V17"/><path d="M8.5 10.5v5M6 13h5"/>',
  deal:'<path d="M6 3h9l4 4v14H6zM9 10h7M9 14h4"/><circle cx="15.5" cy="17" r="1.6"/>',
  leaf:'<path d="M5 19C4 10 9 4.5 20 4c.5 10-4.5 15.5-13 13.5M5 20c1.5-5 4.5-8.5 9-10.5"/>',
  spill:'<circle cx="12" cy="8" r="3.5"/><path d="M3 15.5c3-2 4.5 2 7.5 0s4.5 2 7.5 0 3 0 3 0M3 20c3-2 4.5 2 7.5 0s4.5 2 7.5 0 3 0 3 0"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-7M16.5 4.5V7.5h3"/>',
  gavel:'<path d="M8 10l6-6 5 5-6 6zM10.5 12.5L4 19M13 21h8"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  chart:'<path d="M3 20h18M4.5 15.5l5-5.5 4 3.5L20 6M15.5 6H20v4.5"/>',
  wave:'<path d="M2.5 12c2.5-9 5-9 7 0s4.5 9 7 0c1-3.5 2.5-5 5-5"/>',
  flame:'<path d="M12 3c1 4 6 6 6 11.5a6 6 0 0 1-12 0C6 11.5 8 10.5 8.5 8c1.5 1 2 2 2 3.5C12 10 12.5 6.5 12 3z"/>',
  bolt:'<path d="M13 3L5 13.5h6L10 21l9-11h-6.5z"/>',
  percent:'<path d="M18.5 5.5l-13 13"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
  bank:'<path d="M3.5 9.5L12 4l8.5 5.5zM5.5 10v7M10 10v7M14 10v7M18.5 10v7M3.5 20h17"/>',
  stack:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v6c0 1.5 3 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3 2.8 7 2.8s7-1.3 7-2.8v-6"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  rocket:'<path d="M12 3c4 2.5 4.5 7 3.5 12h-7C7.5 10 8 5.5 12 3zM8.5 11L5 15v3l3.5-2M15.5 11l3.5 4v3l-3.5-2M12 18v3"/><circle cx="12" cy="9" r="1.5"/>',
  recycle:'<path d="M5 12a7 7 0 0 1 12-5l2 2M19 4.5V9h-4.5M19 12a7 7 0 0 1-12 5l-2-2M5 19.5V15h4.5"/>',
  people:'<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c0-4 2.5-6 5.5-6s5.5 2 5.5 6M14.5 14c3.5-1 7 1 7 5"/>'
};
const SKY_U = 110;   // tamanho de um passo da malha
TREE.forEach(b=>b.nodes.forEach(o=>{ const T = TAL[o.id]; T.X = o.x*SKY_U; T.Y = o.y*SKY_U; }));
const SKYBOX = (()=>{ const X = Object.values(TAL).map(t=>t.X), Y = Object.values(TAL).map(t=>t.Y); return {x0:Math.min(...X)-48, x1:Math.max(...X)+48, y0:Math.min(...Y)-48, y1:Math.max(...Y)+62}; })();
let SKY = {x:0, y:0, k:1}, SKY_HOME = true, SKY_SEL = null, SKY_ANIM = 0;   // x,y = centro da vista; k = pixels por unidade
const skyOpen = () => !!G && PANEL_OPEN && TAB==='tal';
const skyEl = () => document.getElementById('sky');
const talState = id => has(id) ? 'own' : !talOpen(id) ? 'lock' : G.pts>=TAL[id].c && !G.over ? 'can' : 'near';

function skyDraw(){
  const svg = document.getElementById('skysvg'), r = svg.getBoundingClientRect(); if (!r.width) return;
  const w = r.width/SKY.k, h = r.height/SKY.k;
  svg.setAttribute('viewBox', `${(SKY.x-w/2).toFixed(2)} ${(SKY.y-h/2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
  skyEl().classList.toggle('near', SKY.k>=0.72);   // de perto aparecem os nomes
}
// Espaço livre para a árvore: no celular a ficha cobre a parte de baixo, no computador cobre a direita
function skyFree(){
  const r = document.getElementById('skysvg').getBoundingClientRect(), f = document.getElementById('skycard'), open = !f.hidden;
  const side = innerWidth>980;
  return {w:r.width-(open&&side?f.offsetWidth+16:0), h:r.height-(open&&!side?f.offsetHeight+8:0), W:r.width, H:r.height};
}
function skyFit(){
  const f = skyFree(), B = SKYBOX, top = 46, k = Math.min(f.w/(B.x1-B.x0), (f.h-top)/(B.y1-B.y0));
  return {k, x:(B.x0+B.x1)/2+(f.W-f.w)/2/k, y:(B.y0+B.y1)/2+(f.H-f.h-top)/2/k};
}
function skyGo(to){
  const from = {...SKY}, t0 = performance.now(), dur = RM_REDUCED?1:320, me = ++SKY_ANIM;
  const st = now => { if (me!==SKY_ANIM) return; const q = clamp((now-t0)/dur,0,1), e = 1-Math.pow(1-q,3);
    SKY = {x:from.x+(to.x-from.x)*e, y:from.y+(to.y-from.y)*e, k:from.k*Math.pow(to.k/from.k,e)}; skyDraw(); if (q<1) requestAnimationFrame(st); };
  requestAnimationFrame(st);
}
function skyClamp(v){ const k = clamp(v.k, Math.min(0.3, skyFit().k*0.8), 2.4), B = SKYBOX; return {k, x:clamp(v.x,B.x0,B.x1), y:clamp(v.y,B.y0,B.y1)}; }
// zoom mantendo parado o ponto da tela (cx, cy)
function skyZoom(f, cx, cy){
  SKY_HOME = false; SKY_ANIM++;
  const r = document.getElementById('skysvg').getBoundingClientRect(), dx = (cx??r.left+r.width/2)-r.left-r.width/2, dy = (cy??r.top+r.height/2)-r.top-r.height/2;
  const k0 = SKY.k, k = skyClamp({...SKY, k:k0*f}).k;
  SKY = skyClamp({k, x:SKY.x+dx/k0-dx/k, y:SKY.y+dy/k0-dy/k}); skyDraw();
}
function skySelect(id){
  SKY_SEL = id; sfx('click'); renderSky();
  if (!id) return;
  const f = skyFree(), k = Math.max(SKY.k, 0.85), T = TAL[id]; SKY_HOME = false;
  skyGo({k, x:T.X+(f.W-f.w)/2/k, y:T.Y+(f.H-f.h)/2/k-10/k});
}
// quebra o nome em até duas linhas
function talLabel(n){ const w = n.split(' '); if (w.length<2 || n.length<11) return [n]; let best = 1, bd = 99; for (let i=1;i<w.length;i++){ const d = Math.abs(w.slice(0,i).join(' ').length - w.slice(i).join(' ').length); if (d<bd){ bd = d; best = i; } } return [w.slice(0,best).join(' '), w.slice(best).join(' ')]; }
// Linha entre dois pontos como num unifilar: trechos retos e curvas de 45 graus
function talWire(x1,y1,x2,y2){
  const dx = x2-x1, dy = y2-y1, ax = Math.abs(dx), ay = Math.abs(dy), m = Math.min(ax,ay), sx = Math.sign(dx), sy = Math.sign(dy);
  const k = ay>=ax ? [x1, y1+sy*(ay-m)] : [x1+sx*m, y1+sy*m];   // na vertical anda reto primeiro; na horizontal, a diagonal vem antes
  return `M${x1} ${y1}L${k[0].toFixed(1)} ${k[1].toFixed(1)}L${x2} ${y2}`;
}
const TOWER = 'M-13 26L-4-12 0-30 4-12 13 26M-15-12H15M-11-20H11M-4-12L8 8-10 17M4-12L-8 8 10 17M-15-12v5M15-12v5M-11-20v4M11-20v4';
const OCT = r => { const c = r*0.42; return `M${-r+c} ${-r}H${r-c}L${r} ${-r+c}V${r-c}L${r-c} ${r}H${-r+c}L${-r} ${r-c}V${-r+c}z`; };
// Fundo: papel de projeto com o Brasil e as linhas reais do SIN bem apagados
const SKY_BG = (()=>{
  const g = LINES.concat(HVDC).map(([a,b])=>`M${px(SE[a].lon).toFixed(1)} ${py(SE[a].lat).toFixed(1)}L${px(SE[b].lon).toFixed(1)} ${py(SE[b].lat).toFixed(1)}`).join('');
  return `<defs><pattern id="pgrid" width="110" height="110" patternUnits="userSpaceOnUse"><path d="M0 22H110M0 44H110M0 66H110M0 88H110M22 0V110M44 0V110M66 0V110M88 0V110" class="g1"/><path d="M0 0H110M0 0V110" class="g2"/></pattern></defs>
    <rect x="-3300" y="-3300" width="6600" height="6600" fill="url(#pgrid)"/>
    <g class="sinbg" transform="translate(-650 -640) scale(2.15)"><path d="${STATES.map(st=>st.d).join('')}" class="br"/><path d="${g}" class="lt"/></g>`;
})();
function skyScene(){
  let off = '', on = '', towers = '', nodes = '';
  const link = (x1,y1,x2,y2,b,live,half) => { const d = talWire(x1,y1,x2,y2), st = `style="--c:${TCOR[b].c};--l:${TCOR[b].l}"`;
    if (live) on += `<path d="${d}" class="on" ${st}/><path d="${d}" class="flow"/>`; else off += `<path d="${d}" class="${half?'half':''}" ${st}/>`; };
  Object.values(TAL).forEach(o=>{
    if (!o.r) link(0,0,o.X,o.Y,o.b,has(o.id),true);
    else o.r.forEach(q=>{ const p = TAL[q]; link(p.X,p.Y,o.X,o.Y,o.b,has(o.id)&&has(q),has(o.id)||has(q)); });
    const st = talState(o.id), R = o.ic?27:11, lab = talLabel(o.n), sel = SKY_SEL===o.id, sh = r => o.ic ? OCT(r) : `M${-r} ${-r}H${r}V${r}H${-r}z`;
    nodes += `<g class="tn ${st} ${o.ic?'big':'small'} ${sel?'sel':''}" data-t="${o.id}" transform="translate(${o.X.toFixed(1)} ${o.Y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(o.n)}: ${{own:'energizado',can:'disponível',near:'faltam pontos',lock:'sem tensão'}[st]}" style="--c:${TCOR[o.b].c};--l:${TCOR[o.b].l};--bg:${TCOR[o.b].bg}">
      ${sel?`<path class="ring" d="${sh(R+9)}"/>`:''}${st==='can'?`<path class="pulse" d="${sh(R+3)}"/>`:''}<path class="body" d="${sh(R)}"/>${o.ic?`<g class="gl" transform="translate(-16.8 -16.8) scale(1.4)">${TIC[o.ic]}</g>`:`<path class="sw" d="${st==='own'?'M0-6V6':'M-4.5 5L4.5-5'}"/>`}
      <text y="${R+15}">${lab.map((l,i)=>`<tspan x="0" dy="${i?13:0}">${esc(l)}</tspan>`).join('')}</text></g>`;
  });
  // torres de transmissão nas saídas do núcleo
  [['d',0,-88],['m',165,110],['c',-165,110]].forEach(([b,x,y])=>{ towers += `<path d="${TOWER}" transform="translate(${x} ${y})" class="${TREE.find(t=>t.k===b).nodes.some(o=>has(o.id))?'lit':''}" style="--l:${TCOR[b].l}"/>`; });
  // núcleo: gerador trifásico, uma fase por ramo, com a conta de talentos ligados
  const pt = (a,r) => { const q = a*Math.PI/180; return `${(r*Math.sin(q)).toFixed(1)} ${(-r*Math.cos(q)).toFixed(1)}`; };
  const core = [['d',0],['m',120],['c',240]].map(([b,a])=>{ const n = TREE.find(t=>t.k===b).nodes.filter(o=>has(o.id)).length, q = a*Math.PI/180;
    return `<path d="M${pt(a-57,54)}A54 54 0 0 1 ${pt(a+57,54)}L${pt(a+53,27)}A27 27 0 0 0 ${pt(a-53,27)}z" fill="${TCOR[b].bg}" stroke="${TCOR[b].l}" stroke-width="1.5"/><text class="cn" x="${(40.5*Math.sin(q)).toFixed(1)}" y="${(-40.5*Math.cos(q)+6).toFixed(1)}">${n}</text>`; }).join('');
  return SKY_BG + `<g class="links">${off}${on}</g><g class="towers">${towers}</g><g class="core"><circle r="60" class="rim"/>${core}<circle r="22" class="hub"/><path class="bolt" d="M3-15L-9 3h7L-4 15 9-4H2z"/></g>${nodes}`;
}
function talCard(){
  const o = TAL[SKY_SEL], st = talState(o.id), c = TCOR[o.b], miss = o.c-G.pts;
  let live = '';
  if (st!=='own' && !G.over){
    const p = talPreview(o.id), rows = [], add = (ic,txt,v,good) => rows.push(`<span>${ic}${txt}<b class="${good?'pos':'neg'}">${v}</b></span>`), sg = v => `${v>0?'+':'−'}${money(Math.abs(v))}`;
    if (o.f.cash) add(IC.coin,'No caixa agora',sg(o.f.cash),true);
    if (Math.abs(p.net)>=0.5) add(IC.coin,'Caixa por semestre',sg(p.net),p.net>0);
    if (Math.abs(p.eq)>=0.5) add(IC.coin,'Equity das cartas na mesa',sg(p.eq),p.eq<0);
    if (Math.abs(p.npv)>=1 && LV[LVL].showNpv) add(IC.cards,'VPL das cartas na mesa',sg(p.npv),p.npv>0);
    if (Math.abs(p.risk)>=0.05) add(metIc('risk'),'Risco de apagão',`${p.risk>0?'+':'−'}${fmt(Math.abs(p.risk),1)}%`,p.risk<0);
    live = `<div class="tlive"><small>Na sua partida, hoje</small>${rows.join('')||'<em>Ainda não muda nada: o efeito aparece conforme você joga.</em>'}</div>`;
  }
  const need = st==='lock' ? `<p class="tneed">Energize antes: ${o.r.map(q=>`<button data-t="${q}">${esc(TAL[q].n)}</button>`).join(' ou ')}</p>` : '';
  const btn = st==='own' ? '<button class="btn" disabled>Energizado ✓</button>' : st==='lock' ? '<button class="btn" disabled>Sem tensão: falta ligar o caminho</button>'
    : G.over ? '<button class="btn" disabled>Fim de jogo</button>' : st==='near' ? `<button class="btn" disabled>${miss>1?'Faltam':'Falta'} ${miss} ${mini('gem')}</button>` : `<button class="btn yellow" id="talbuy">Energizar por ${o.c} ${mini('gem')}</button>`;
  return `<button class="closex" id="talx" aria-label="Fechar ficha">✕</button>
    <div class="thead"><span class="tbadge" style="--c:${c.c};--bg:${c.bg}"><svg viewBox="0 0 24 24" aria-hidden="true">${o.ic?TIC[o.ic]:'<path d="M12 2v5M12 17v5M7 7h10v10H7zM12 9.5v5"/>'}</svg></span><div><b>${esc(o.n)}</b><small>${o.bn} · ${o.c} ${o.c>1?'pontos':'ponto'}</small></div></div>
    <p class="teff">${esc(o.e)}</p><p class="tdesc">${esc(o.d)}</p>${live}${need}${btn}`;
}
// Desenha a tela da árvore quando a aba Talentos está aberta
function renderSky(){
  const el = skyEl(), on = skyOpen(), was = !el.hidden; el.hidden = !on;
  document.querySelector('.board').classList.toggle('insky', on);
  if (!on){ SKY_SEL = null; return; }
  const own = Object.keys(G.tal).length;
  document.getElementById('skypts').innerHTML = `${IC.gem}<b>${G.pts}</b><small>${G.pts===1?'ponto':'pontos'} · ${own} de ${Object.keys(TAL).length} ligados</small>`;
  document.getElementById('skysvg').innerHTML = skyScene();
  const f = document.getElementById('skycard'); f.hidden = !SKY_SEL;
  if (SKY_SEL){ f.innerHTML = talCard(); f.scrollTop = 0;
    document.getElementById('talx').onclick = ()=>skySelect(null);
    f.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>skySelect(b.dataset.t));
    const b = document.getElementById('talbuy'); if (b) b.onclick = ()=>pickTalent(SKY_SEL); }
  if (!was){ SKY_HOME = true; SKY = skyFit(); }
  skyDraw();
}
function initSky(){
  const svg = document.getElementById('skysvg'), ptrs = new Map(); let last = null, moved = 0, multi = false;
  const mid = () => { const a = [...ptrs.values()]; return a.length>1 ? {x:(a[0].x+a[1].x)/2, y:(a[0].y+a[1].y)/2, d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)} : {...a[0], d:0}; };
  svg.addEventListener('wheel', e=>{ e.preventDefault(); skyZoom(Math.pow(1.0016,-clamp(e.deltaY,-240,240)), e.clientX, e.clientY); }, {passive:false});
  svg.addEventListener('pointerdown', e=>{ svg.setPointerCapture(e.pointerId); if (!ptrs.size){ moved = 0; multi = false; } ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); if (ptrs.size>1) multi = true; last = mid(); SKY_ANIM++; });
  svg.addEventListener('pointermove', e=>{
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const m = mid(); moved += Math.hypot(m.x-last.x, m.y-last.y);
    if (moved>6 || multi){ SKY_HOME = false; svg.classList.add('drag'); SKY = skyClamp({...SKY, x:SKY.x-(m.x-last.x)/SKY.k, y:SKY.y-(m.y-last.y)/SKY.k}); if (m.d && last.d) skyZoom(m.d/last.d, m.x, m.y); else skyDraw(); }
    last = m;
  });
  const up = e=>{
    if (!ptrs.delete(e.pointerId)) return; svg.classList.remove('drag');
    if (ptrs.size){ last = mid(); return; }
    if (multi || moved>6 || e.type==='pointercancel') return;
    // toque: pega o nó mais perto do dedo, mesmo com a árvore pequena
    const r = svg.getBoundingClientRect(), x = SKY.x+(e.clientX-r.left-r.width/2)/SKY.k, y = SKY.y+(e.clientY-r.top-r.height/2)/SKY.k;
    const near = Object.values(TAL).map(o=>({id:o.id, d:Math.max(0,Math.hypot(o.X-x,o.Y-y)-(o.ic?27:10))*SKY.k})).sort((a,b)=>a.d-b.d)[0];
    if (near.d<=18) skySelect(near.id); else if (SKY_SEL) skySelect(null);
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('keydown', e=>{ const g = e.target.closest && e.target.closest('.tn'); if (g && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); skySelect(g.dataset.t); } });
  document.getElementById('skyin').onclick = ()=>skyZoom(1.5); document.getElementById('skyout').onclick = ()=>skyZoom(1/1.5);
  document.getElementById('skyfit').onclick = ()=>{ SKY_HOME = true; skyGo(skyFit()); };
  document.getElementById('skyclose').onclick = ()=>{ PANEL_OPEN = false; sfx('click'); renderSide(); renderNav(); };
  new ResizeObserver(()=>{ if (!skyOpen()) return; if (SKY_HOME) SKY = skyFit(); skyDraw(); }).observe(svg);
}
