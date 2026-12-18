// Mapa com zoom, camadas e máscaras
// ===================== Mapa com zoom =====================
const VB0 = {x:0,y:0,w:600,h:600};
let VB = {...VB0}, redrawT = null;
const svgEl = () => document.getElementById('map');
function setVB(v){ VB = v; svgEl().setAttribute('viewBox',`${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`); clearTimeout(redrawT); redrawT = setTimeout(drawDyn, 110); }
function clampVB(v){ const w = clamp(v.w, 60, MAXW), h = w*VB0.h/VB0.w; return {w, h, x:clamp(v.x,-w*0.4,600-w*0.6), y:clamp(v.y,-h*0.4,VB0.h-h*0.6)}; }
function zoomAt(f, sx, sy){ AT_HOME = false; const w = clamp(VB.w*f,60,MAXW), k = w/VB.w; setVB(clampVB({x:sx-(sx-VB.x)*k, y:sy-(sy-VB.y)*k, w, h:w*VB0.h/VB0.w})); }
function animVB(to){
  const from = {...VB}, t0 = performance.now(), dur = RM_REDUCED?1:420;
  const st = now => { const k = clamp((now-t0)/dur,0,1), e = 1-Math.pow(1-k,3);
    setVB({x:from.x+(to.x-from.x)*e, y:from.y+(to.y-from.y)*e, w:from.w+(to.w-from.w)*e, h:from.h+(to.h-from.h)*e});
    if (k<1) requestAnimationFrame(st); };
  requestAnimationFrame(st);
}
// Vista do Brasil inteiro: cabe no espaço livre entre os medidores e o painel, em qualquer tela
let AT_HOME = true, MAXW = 640;
const BRBOX = (()=>{ const X = BR.map(p=>px(p[0])), Y = BR.map(p=>py(p[1])); return {x0:Math.min(...X), x1:Math.max(...X), y0:Math.min(...Y), y1:Math.max(...Y)}; })();
function homeVB(){
  const r = svgEl().getBoundingClientRect(), mt = document.getElementById('meters').offsetHeight;
  if (!r.width || !r.height) return {...VB0};
  const top = mt ? mt+18 : 12, bot = innerWidth<=980 && G && PANEL_OPEN ? (MASK==='none'?26:64) : 30, side = 14, B = BRBOX;
  const sc = Math.min((r.width-2*side)/(B.x1-B.x0), Math.max(60,r.height-top-bot)/(B.y1-B.y0));
  const w = Math.min(r.width,r.height)/sc; MAXW = Math.max(640,w);
  return {x:(B.x0+B.x1)/2-w/2, y:(B.y0+B.y1)/2-((top+r.height-bot)/2-r.height/2)/sc-w/2, w, h:w};
}
function zoomTo(se, keep){
  AT_HOME = !se;
  if (!se){ animVB(homeVB()); return; }
  const s = SE[se], w = keep && VB.w<200 ? VB.w : 140, h = w*VB0.h/VB0.w;
  const mobile = innerWidth<=980 && PANEL_OPEN;
  animVB(clampVB({x:px(s.lon)-w/2, y:py(s.lat)-h*(mobile?0.45:0.5), w, h}));
}
function toSvg(e){ const pt = svgEl().createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svgEl().getScreenCTM().inverse()); }
// Cores de tabuleiro por região (estilo War)
const REGUF = {N:'AC AM AP PA RO RR TO', NE:'AL BA CE MA PB PE PI RN SE', CO:'DF GO MS MT', SE:'ES MG RJ SP', S:'PR RS SC'};
const REGCOL = {N:'#7d9358', NE:'#c79e45', CO:'#b97a45', SE:'#a5554a', S:'#5a7894'};
const regOf = uf => Object.keys(REGUF).find(k=>REGUF[k].split(' ').includes(uf));
function initMap(){
  const svg = svgEl();
  const out = BR.map(([lo,la])=>`${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join(' ');
  let h = `<defs>
    <pattern id="tgrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#2a2116" stroke-opacity=".10" stroke-width="1"/></pattern>
    <pattern id="grass" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#86cf5a"/><circle cx="4" cy="5" r="1.1" fill="#9ade6c"/><circle cx="12" cy="12" r="1.1" fill="#78c24d"/></pattern>
    <radialGradient id="gHeat"><stop offset="0" stop-color="#ff3b2a" stop-opacity=".7"/><stop offset=".6" stop-color="#ff6a2a" stop-opacity=".3"/><stop offset="1" stop-color="#ff6a2a" stop-opacity="0"/></radialGradient></defs>`;
  h += `<rect x="-600" y="-600" width="1800" height="1800" fill="#9fb6b3"/><rect x="-600" y="-600" width="1800" height="1800" fill="url(#tgrid)"/>`;
  const land = STATES.map(st=>st.d).join('');
  h += `<clipPath id="brclip"><path d="${land}"/></clipPath>`;
  h += `<path d="${land}" fill="#3b3226" opacity=".55" transform="translate(0 6)"/>`;
  // tabuleiro: cada região com a sua cor, estados com divisa fina e o contorno do país grosso
  h += STATES.map(st=>`<path d="${st.d}" fill="${REGCOL[regOf(st.s)]}" stroke="#2a2116" stroke-opacity=".55" stroke-width=".9" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('');
  h += `<path d="${land}" fill="none" stroke="#2a2116" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  h += `<g id="mask"></g>`;
  h += `<g id="ufs" style="display:none">${STATES.map((st,i)=>`<path d="${st.d}" fill="${i%2?'rgba(255,255,255,.10)':'rgba(11,31,58,.08)'}" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="5 3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}<g id="uflab"></g></g>`;
  h += `<g id="reg"></g><g id="heat"></g>`;
  LINES.forEach(([a,b])=> h += `<line x1="${px(SE[a].lon)}" y1="${py(SE[a].lat)}" x2="${px(SE[b].lon)}" y2="${py(SE[b].lat)}" stroke="#1b3d66" stroke-width="2" stroke-linecap="round" opacity=".85" vector-effect="non-scaling-stroke"/>`);
  HVDC.forEach(([a,b])=> h += `<line x1="${px(SE[a].lon)}" y1="${py(SE[a].lat)}" x2="${px(SE[b].lon)}" y2="${py(SE[b].lat)}" stroke="#1b3d66" stroke-width="2" stroke-dasharray="6 5" opacity=".6" vector-effect="non-scaling-stroke"/>`);
  PIPES.forEach(pp=>{ const d = 'M'+pp.p.map(([lo,la])=>`${px(lo).toFixed(1)} ${py(la).toFixed(1)}`).join('L'); h += `<path d="${d}" fill="none" stroke="#0b1f3a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#ff8a2a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`; });
  h += `<g id="dyn"></g>`;
  svg.innerHTML = h;
  const ptrs = new Map(); let drag = null, pinch = null, moved = 0;
  svg.addEventListener('wheel', e=>{ e.preventDefault(); const p = toSvg(e); zoomAt(e.deltaY>0?1.15:1/1.15, p.x, p.y); }, {passive:false});
  svg.addEventListener('pointerdown', e=>{
    svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); moved = 0;
    if (ptrs.size===1) drag = {x:e.clientX, y:e.clientY, vb:{...VB}, tgt:e.target};
    if (ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch = {d:Math.hypot(a.x-b.x,a.y-b.y), w:VB.w}; drag = null; }
  });
  svg.addEventListener('pointermove', e=>{
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const ctm = svg.getScreenCTM(), k = ctm ? 1/ctm.a : 1;
    if (pinch && ptrs.size===2){ const [a,b]=[...ptrs.values()]; const d = Math.hypot(a.x-b.x,a.y-b.y); const p = toSvg({clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2}); zoomAt(clamp(pinch.w*pinch.d/d,60,MAXW)/VB.w, p.x, p.y); moved = 99; return; }
    if (drag){ const dx = e.clientX-drag.x, dy = e.clientY-drag.y; moved = Math.max(moved, Math.abs(dx)+Math.abs(dy)); if (moved>5){ AT_HOME = false; svg.classList.add('drag'); setVB(clampVB({x:drag.vb.x-dx*k, y:drag.vb.y-dy*k, w:drag.vb.w, h:drag.vb.h})); } }
  });
  const up = e=>{
    ptrs.delete(e.pointerId); svg.classList.remove('drag');
    if (drag && moved<=5){ const g = drag.tgt.closest && drag.tgt.closest('.se'); if (g) onSE(g.dataset.id); }
    if (ptrs.size<2) pinch = null; if (!ptrs.size) drag = null;
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('dblclick', e=>{ const p = toSvg(e); zoomAt(0.5, p.x, p.y); });
  svg.addEventListener('keydown', e=>{ const g = e.target.closest && e.target.closest('.se'); if (g && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); onSE(g.dataset.id); } });
  document.getElementById('zin').onclick = ()=>zoomAt(1/1.6, VB.x+VB.w/2, VB.y+VB.h/2);
  document.getElementById('zout').onclick = ()=>zoomAt(1.6, VB.x+VB.w/2, VB.y+VB.h/2);
  document.getElementById('zreset').onclick = ()=>zoomTo(null);
  // a área do mapa muda com a janela, o painel e os medidores: reenquadra o Brasil, ou só redesenha se o jogador deu zoom
  const ro = new ResizeObserver(()=>{ if (AT_HOME) setVB(homeVB()); else { clearTimeout(redrawT); redrawT = setTimeout(drawDyn,110); } });
  ro.observe(svg); ro.observe(document.getElementById('meters'));
}
function onSE(id){ if (!G || G.over) return; G.sel = id; if (coiPeek()){ sfx('click'); renderPeek(); } else openTab('local'); drawDyn(); if (VB.w>220) zoomTo(id); }
const SLOTS = [[13,-3],[-13,-3],[0,10],[14,10],[-14,10],[0,-15],[26,3],[-26,3],[13,22],[-13,22]];
function drawDyn(){
  const g = document.getElementById('dyn'), heat = document.getElementById('heat'), rg = document.getElementById('reg'); if (!g) return;
  const ctm = svgEl().getScreenCTM(), sc = ctm && ctm.a ? ctm.a : 1.08;
  const u = 30*Math.pow(sc/1.08,0.72)/(14*sc), tiny = clamp(0.4+0.6*sc,0.62,1), mr = 5*tiny/sc;   // em tela pequena os marcadores encolhem para não encobrir o mapa
  const ul = document.getElementById('uflab'); if (ul) ul.innerHTML = SHOW_UF ? STATES.map(st=>`<text x="${st.c[0]}" y="${st.c[1]}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-family="Zilla Slab,sans-serif" font-size="${(VB.w>300?15:13)/sc}" paint-order="stroke" stroke="#0b1f3a" stroke-width="${3/sc}" stroke-linejoin="round" opacity=".92">${st.s}</text>`).join('') : '';
  rg.innerHTML = VB.w>300 && !SHOW_UF ? REG.map(([n,lo,la])=>`<text x="${px(lo)}" y="${py(la)}" text-anchor="middle" fill="#2a2116" fill-opacity=".5" font-family="Zilla Slab,serif" font-weight="700" font-size="${18*tiny/sc}" letter-spacing=".3em">${n}</text>`).join('') : '';
  const E = G && !G.over ? env(G.t) : (G ? env(Math.min(G.t,15)) : null);
  heat.innerHTML = SUBS.filter(s=>s.f>=0.3).map(sb=>{
    const lvl = E ? clamp(E.share*sb.f/0.22,0,1) : 0.3;
    const xs = sb.ses.map(id=>px(SE[id].lon)), ys = sb.ses.map(id=>py(SE[id].lat));
    const cx = xs.reduce((a,b)=>a+b)/xs.length, cy = ys.reduce((a,b)=>a+b)/ys.length;
    const r = 24 + Math.max(...xs.map((x,i)=>Math.hypot(x-cx,ys[i]-cy)));
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gHeat)" opacity="${(0.1+lvl*0.9).toFixed(2)}"/>`;
  }).join('');
  let h = '';
  LNG.forEach(([lo,la,n])=>{ const x=px(lo), y=py(la), r=mr; h += `<polygon points="${x},${y-r} ${x+r},${y} ${x},${y+r} ${x-r},${y}" fill="#ff8a2a" stroke="#0b1f3a" stroke-width="${1.6/sc}"><title>Terminal de GNL ${esc(n)}</title></polygon>`; });
  const showLabels = VB.w <= 240, fs = 11.5/sc;
  // camada de sol ou vento: destaca os 6 melhores locais com margem e apaga os que não servem
  const rk = MASK==='none' ? null : prospRank(MASK==='sun'?'solar':'wind').map(s=>s.id), rkey = MASK==='sun'?'ghi':'v', put = [];
  SES.forEach(s=>{
    const x = px(s.lon), y = py(s.lat), sel = G && G.sel===s.id;
    const free = G ? G.free[s.id] : s.m, mine = G ? G.projects.filter(p=>p.se===s.id).length : 0;
    const pos = rk ? rk.indexOf(s.id) : -1, top = rk && pos>=0 && pos<6, col = rk ? (top?'#ffffff':pos>=0?'#3fc6ff':'#9aa9b8') : free>=50 ? '#3fc6ff' : '#9aa9b8';
    h += `<g class="se" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}, ${s.uf}: ${free} MW de margem livre" style="cursor:pointer">`;
    h += `<title>${esc(s.n)} (${s.uf}) · margem livre ${free} MW · irradiação ${fmt(s.ghi,1)} kWh/m²/dia · vento ${fmt(s.v,1)} m/s${s.gas?' · gás':''}</title>`;
    h += `<circle cx="${x}" cy="${y}" r="${mr*3.4}" fill="transparent"/>`;
    if (sel) h += `<circle cx="${x}" cy="${y}" r="${mr*2.6}" fill="rgba(255,207,63,.35)" stroke="#ffcf3f" stroke-width="${mr*0.5}"/>`;
    h += `<rect x="${x-mr}" y="${y-mr}" width="${mr*2}" height="${mr*2}" rx="${mr*0.3}" transform="rotate(45 ${x} ${y})" fill="${col}" stroke="#0b1f3a" stroke-width="${mr*0.45}"/>`;
    if (s.gas) h += `<circle cx="${x+mr*1.6}" cy="${y-mr*1.6}" r="${mr*0.65}" fill="#ff8a2a" stroke="#0b1f3a" stroke-width="${mr*0.3}"/>`;
    if (top) h += `<text x="${x}" y="${y+mr*0.62}" text-anchor="middle" font-size="${mr*1.9}" fill="#d98a00">★</text>`;
    if (top && !put.some(q=>Math.abs(q[0]-x)<24/sc && Math.abs(q[1]-y)<20/sc)) { put.push([x,y]); h += `<text x="${x}" y="${y-mr*1.9}" text-anchor="middle" fill="#fff" font-family="Zilla Slab,sans-serif" font-size="${11.5/sc}" paint-order="stroke" stroke="#0b1f3a" stroke-width="${3/sc}" stroke-linejoin="round">${fmt(s[rkey],1)}</text>`; }
    if (showLabels || sel || (mine && VB.w<=420)) h += `<text x="${x}" y="${y+mr*3.8}" text-anchor="middle" fill="#fff" font-family="Source Sans 3,sans-serif" font-weight="900" font-size="${fs}" paint-order="stroke" stroke="#0b1f3a" stroke-width="${fs*0.32}" stroke-linejoin="round">${esc(s.n)}${showLabels?` · ${free} MW`:''}</text>`;
    h += `</g>`;
  });
  if (G){
    G.projects.forEach(p=>{ const s0 = SE[p.se], sl = SLOTS[p.slot % SLOTS.length]; h += `<line x1="${px(s0.lon)}" y1="${py(s0.lat)}" x2="${px(s0.lon)+sl[0]*u}" y2="${py(s0.lat)+sl[1]*u}" stroke="#0b1f3a" stroke-width="1.6" stroke-dasharray="3 2" opacity=".7" vector-effect="non-scaling-stroke"/>`; });
    const items = G.projects.map(p=>{ const s = SE[p.se], sl = SLOTS[p.slot % SLOTS.length]; return {p, x:px(s.lon)+sl[0]*u, y:py(s.lat)+sl[1]*u}; }).sort((a,b)=>a.y-b.y);
    items.forEach(({p,x,y})=>{
      h += `<g class="se" data-id="${p.se}" style="cursor:pointer"><title>${esc(TECH[p.tech].n)} ${p.mw} MW · ${esc(SE[p.se].n)}${isOp(p)?'':' · em obra'}</title><ellipse cx="${x+2*u}" cy="${y+3*u}" rx="${7.5*u}" ry="${3.4*u}" fill="rgba(20,50,15,.3)"/>${spriteFor(p,x-3*u,y-1*u,u,u*sc>3.2)}</g>`;
    });
  }
  g.innerHTML = h;
}

