// Sprites isométricos animados dos ativos
// ===================== Sprites isométricos (detalhados) =====================
function iso(cx,cy,u){ const f = (x,y,z=0)=>[cx+(x-y)*0.866*u, cy+(x+y)*0.5*u - z*u]; f.u = u; return f; }
const P = pts => pts.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' ');
const ANIMOK = () => !RM_REDUCED;
const OL = I => ` stroke="rgba(11,31,58,.5)" stroke-width="${(0.05*I.u).toFixed(3)}" stroke-linejoin="round"`;
function shade(hex,p){ const n = parseInt(hex.slice(1),16); const f = v=>clamp(Math.round(v*(100+p)/100),0,255); return '#'+[n>>16,(n>>8)&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join(''); }
function poly(I, pts, fill, extra=''){ return `<polygon points="${P(pts.map(q=>I(...q)))}" fill="${fill}"${extra}/>`; }
function seg(I,a,b,col,w,extra=''){ const A = I(...a), B = I(...b); return `<line x1="${A[0].toFixed(2)}" y1="${A[1].toFixed(2)}" x2="${B[0].toFixed(2)}" y2="${B[1].toFixed(2)}" stroke="${col}" stroke-width="${(w*I.u).toFixed(3)}" stroke-linecap="round"${extra}/>`; }
function box(I,x,y,w,d,h,top,lft,rgt,extra='',z0=0){
  const o = OL(I)+extra, z1 = z0+h;
  return poly(I,[[x,y+d,z1],[x+w,y+d,z1],[x+w,y+d,z0],[x,y+d,z0]],lft,o)+
         poly(I,[[x+w,y,z1],[x+w,y+d,z1],[x+w,y+d,z0],[x+w,y,z0]],rgt,o)+
         poly(I,[[x,y,z1],[x+w,y,z1],[x+w,y+d,z1],[x,y+d,z1]],top,o);
}
function pad(I,w,d,col){ return box(I,-0.6,-0.6,w+1.2,d+1.2,0.28,col,shade(col,-16),shade(col,-30),'',-0.28); }
function fence(I,w,d){
  const c = [[-0.45,-0.45],[w+0.45,-0.45],[w+0.45,d+0.45],[-0.45,d+0.45],[-0.45,-0.45]], u = I.u; let s = '';
  for (let i=0;i<4;i++){
    s += seg(I,[...c[i],0.5],[...c[i+1],0.5],'#7d8a8f',0.04,` stroke-dasharray="${(0.12*u).toFixed(2)} ${(0.1*u).toFixed(2)}"`);
    const L = Math.hypot(c[i+1][0]-c[i][0], c[i+1][1]-c[i][1]), n = Math.max(1,Math.round(L/1.6));
    for (let k=0;k<n;k++){ const f=k/n, x=c[i][0]+(c[i+1][0]-c[i][0])*f, y=c[i][1]+(c[i+1][1]-c[i][1])*f; s += seg(I,[x,y,0],[x,y,0.55],'#6d7a7f',0.05); }
  }
  return s;
}
function xfmr(I,x,y,D){
  let s = box(I,x,y,1.0,0.8,0.85,'#8f9ca1','#6e7a7f','#58646a');
  if (D){
    for (let k=0;k<3;k++) s += seg(I,[x+0.2+0.3*k,y+0.4,0.85],[x+0.2+0.3*k,y+0.4,1.4],'#c8834a',0.09) + seg(I,[x+0.2+0.3*k,y+0.4,1.38],[x+0.2+0.3*k,y+0.4,1.42],'#f0e2cf',0.16);
    for (let k=0;k<3;k++) s += seg(I,[x+1.0,y+0.15+0.25*k,0.12],[x+1.0,y+0.15+0.25*k,0.72],'#3f4a4f',0.05);
  }
  return s;
}
function flow(I,a,b,live,col='#66e05a'){
  const A = I(...a), B = I(...b), u = I.u;
  return `<line x1="${A[0].toFixed(2)}" y1="${A[1].toFixed(2)}" x2="${B[0].toFixed(2)}" y2="${B[1].toFixed(2)}" stroke="#0b1f3a" stroke-width="${(0.26*u).toFixed(2)}" stroke-linecap="round" opacity=".55"/><line x1="${A[0].toFixed(2)}" y1="${A[1].toFixed(2)}" x2="${B[0].toFixed(2)}" y2="${B[1].toFixed(2)}" stroke="${col}" stroke-width="${(0.15*u).toFixed(2)}" stroke-dasharray="${(0.35*u).toFixed(2)} ${(0.45*u).toFixed(2)}" stroke-linecap="round">${live&&ANIMOK()?`<animate attributeName="stroke-dashoffset" from="${(1.6*u).toFixed(2)}" to="0" dur="0.7s" repeatCount="indefinite"/>`:''}</line>`;
}
function container(I,x,y,h,o,k){
  const w = 1.8, d = 1.0; let s = box(I,x,y,w,d,h,'#f2f6f7','#cfd8dc','#a5b1b6');
  if (o.stripe) s += poly(I,[[x,y+d,h*0.86],[x+w,y+d,h*0.86],[x+w,y+d,h*0.74],[x,y+d,h*0.74]],o.stripe);
  if (!o.D) return s;
  s += seg(I,[x+0.12,y+d,0.08],[x+0.12,y+d,h-0.1],'#98a5aa',0.035)+seg(I,[x+w-0.12,y+d,0.08],[x+w-0.12,y+d,h-0.1],'#98a5aa',0.035)+seg(I,[x+1.15,y+d,0.08],[x+1.15,y+d,h-0.1],'#b3bec2',0.03);
  const gx = x+0.32, gw = 0.24, z0 = 0.16, zh = h-0.4;
  s += poly(I,[[gx,y+d,z0],[gx+gw,y+d,z0],[gx+gw,y+d,z0+zh],[gx,y+d,z0+zh]],'#1f2c33');
  const lvl = f => P([[gx+0.04,y+d,z0+0.03],[gx+gw-0.04,y+d,z0+0.03],[gx+gw-0.04,y+d,z0+0.03+(zh-0.06)*f],[gx+0.04,y+d,z0+0.03+(zh-0.06)*f]].map(q=>I(...q)));
  const ph = ((k*0.37)%1)*8;
  s += `<polygon points="${lvl(0.6)}" fill="#66e05a">${o.live&&ANIMOK()?`<animate attributeName="points" values="${lvl(0.12)};${lvl(0.95)};${lvl(0.95)};${lvl(0.12)};${lvl(0.12)}" keyTimes="0;0.42;0.5;0.92;1" dur="8s" begin="-${ph.toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="fill" values="#66e05a;#66e05a;#ffcf3f;#ffcf3f;#66e05a" keyTimes="0;0.45;0.5;0.95;1" dur="8s" begin="-${ph.toFixed(2)}s" repeatCount="indefinite"/>`:''}</polygon>`;
  const L = I(x+w-0.32,y+d,h-0.22);
  s += `<circle cx="${L[0].toFixed(2)}" cy="${L[1].toFixed(2)}" r="${(0.09*I.u).toFixed(2)}" fill="#3cff7a">${o.live&&ANIMOK()?`<animate attributeName="opacity" values="1;.15;1" dur="${(1.1+k*0.17).toFixed(2)}s" repeatCount="indefinite"/>`:''}</circle>`;
  const c = I(x+w, y+0.5, h*0.55);
  s += poly(I,[[x+w,y+0.18,h*0.22],[x+w,y+0.82,h*0.22],[x+w,y+0.82,h*0.88],[x+w,y+0.18,h*0.88]],'#7b888d');
  s += `<g><ellipse cx="${c[0].toFixed(2)}" cy="${c[1].toFixed(2)}" rx="${(0.2*I.u).toFixed(2)}" ry="${(0.26*I.u).toFixed(2)}" fill="#46525a"/><line x1="${(c[0]-0.17*I.u).toFixed(2)}" y1="${c[1].toFixed(2)}" x2="${(c[0]+0.17*I.u).toFixed(2)}" y2="${c[1].toFixed(2)}" stroke="#aab6bb" stroke-width="${(0.05*I.u).toFixed(2)}">${o.live&&ANIMOK()?`<animateTransform attributeName="transform" type="rotate" from="0 ${c[0].toFixed(2)} ${c[1].toFixed(2)}" to="360 ${c[0].toFixed(2)} ${c[1].toFixed(2)}" dur="0.6s" repeatCount="indefinite"/>`:''}</line></g>`;
  return s;
}
function crane(I,x,y,H,anim,load){
  const u = I.u, [bx,by] = I(x,y,0), [tx,ty] = I(x,y,H), w = 0.28*u;
  let s = `<line x1="${bx-w}" y1="${by}" x2="${tx-w}" y2="${ty}" stroke="#e8a400" stroke-width="${0.12*u}"/><line x1="${bx+w}" y1="${by}" x2="${tx+w}" y2="${ty}" stroke="#e8a400" stroke-width="${0.12*u}"/>`;
  const n = Math.max(3, Math.round(H/1.2));
  for (let i=0;i<n;i++){ const y0 = by+(ty-by)*i/n, y1 = by+(ty-by)*(i+1)/n; s += `<line x1="${bx-w}" y1="${y0}" x2="${bx+w}" y2="${y1}" stroke="#ffcf3f" stroke-width="${0.07*u}"/>`; }
  let jib = `<line x1="${tx-2.4*u}" y1="${ty}" x2="${tx+6.5*u}" y2="${ty}" stroke="#e8a400" stroke-width="${0.22*u}"/><line x1="${tx}" y1="${ty-1.6*u}" x2="${tx+6.5*u}" y2="${ty}" stroke="#e8a400" stroke-width="${0.06*u}"/><line x1="${tx}" y1="${ty-1.6*u}" x2="${tx-2.4*u}" y2="${ty}" stroke="#e8a400" stroke-width="${0.06*u}"/><rect x="${tx-2.6*u}" y="${ty}" width="${0.9*u}" height="${0.7*u}" fill="#5d6a70"/><rect x="${tx-0.5*u}" y="${ty-0.2*u}" width="${0.8*u}" height="${0.65*u}" rx="${0.1*u}" fill="#3f86d6" stroke="#0b1f3a" stroke-width="${0.05*u}"/>`;
  const hx = tx+4.6*u, hy = ty+H*0.42*u;
  jib += `<line x1="${hx}" y1="${ty}" x2="${hx}" y2="${hy}" stroke="#2b3a40" stroke-width="${0.05*u}"/>`;
  if (load==='container') jib += `<rect x="${hx-0.9*u}" y="${hy}" width="${1.8*u}" height="${0.9*u}" fill="#f2f6f7" stroke="#0b1f3a" stroke-width="${0.06*u}"/><rect x="${hx-0.9*u}" y="${hy+0.15*u}" width="${1.8*u}" height="${0.15*u}" fill="#a35bff"/>`;
  else if (load==='blade') jib += `<polygon points="${hx-3*u},${hy+0.2*u} ${hx+3*u},${hy} ${hx+3*u},${hy+0.35*u} ${hx-3*u},${hy+0.4*u}" fill="#f4f8f9" stroke="#0b1f3a" stroke-width="${0.05*u}"/>`;
  else jib += `<rect x="${hx-0.6*u}" y="${hy}" width="${1.2*u}" height="${0.7*u}" fill="#9aa3a6" stroke="#0b1f3a" stroke-width="${0.05*u}"/>`;
  s += `<g>${jib}${anim?`<animateTransform attributeName="transform" type="rotate" values="-7 ${tx} ${ty};9 ${tx} ${ty};-7 ${tx} ${ty}" dur="9s" repeatCount="indefinite"/>`:''}</g>`;
  return s;
}
function truck(I,a,b,anim){
  const u = I.u, A = I(...a), B = I(...b);
  const body = `<rect x="${A[0]-1.0*u}" y="${A[1]-0.9*u}" width="${1.4*u}" height="${0.75*u}" rx="${0.08*u}" fill="#ff8a2a" stroke="#0b1f3a" stroke-width="${0.05*u}"/><rect x="${A[0]+0.4*u}" y="${A[1]-0.8*u}" width="${0.6*u}" height="${0.65*u}" rx="${0.1*u}" fill="#3f86d6" stroke="#0b1f3a" stroke-width="${0.05*u}"/><circle cx="${A[0]-0.6*u}" cy="${A[1]-0.1*u}" r="${0.2*u}" fill="#1b2a30"/><circle cx="${A[0]+0.6*u}" cy="${A[1]-0.1*u}" r="${0.2*u}" fill="#1b2a30"/>`;
  return `<g>${body}${anim?`<animateTransform attributeName="transform" type="translate" values="0 0;${(B[0]-A[0]).toFixed(1)} ${(B[1]-A[1]).toFixed(1)};0 0" dur="11s" repeatCount="indefinite"/>`:''}</g>`;
}
function spriteSolar(I,o){
  const rows = clamp(Math.round(o.mw/50)+1,2,7), L = 7.5, pitch = 1.35, dd = rows*pitch, ext = o.hb ? 3.6 : 0;
  const W = L+1.8+ext, Dp = dd+0.4, u = I.u;
  let s = pad(I, W, Dp, o.prog<1 ? '#cfae74' : '#c8c79a');
  s += poly(I,[[-0.6,Dp+0.05,0.01],[W+0.6,Dp+0.05,0.01],[W+0.6,Dp+0.55,0.01],[-0.6,Dp+0.55,0.01]],'#e3d8b4');
  if (o.D) s += fence(I,W,Dp);
  const built = o.prog>=1 ? rows : Math.floor(o.prog*rows*1.08);
  const quad = (y,a) => { const cy = y+0.5, cz = 0.85, dy = 0.52*Math.cos(a), dz = 0.52*Math.sin(a); return [[0,cy-dy,cz-dz],[L,cy-dy,cz-dz],[L,cy+dy,cz+dz],[0,cy+dy,cz+dz]]; };
  for (let j=0;j<rows;j++){
    const y = j*pitch;
    if (j<built){
      if (o.D) [0.5,L/2,L-0.5].forEach(x0=> s += seg(I,[x0,y+0.5,0],[x0,y+0.5,0.85],'#56636a',0.08));
      const a0 = o.trk ? 0 : 0.6, q = quad(y,a0);
      if (o.trk && o.live && ANIMOK()){
        const pts = a => P(quad(y,a).map(v=>I(...v)));
        s += `<polygon points="${pts(0)}" fill="url(#gPanel)"${OL(I)}><animate attributeName="points" values="${pts(-0.75)};${pts(0)};${pts(0.75)};${pts(0)};${pts(-0.75)}" dur="14s" begin="-${(j*0.2).toFixed(1)}s" repeatCount="indefinite"/></polygon>`;
        if (o.D) s += seg(I,[0,y+0.5,0.85],[L,y+0.5,0.85],'#56636a',0.09);
      } else {
        s += poly(I,q,'url(#gPanel)',OL(I));
        if (o.D){
          for (let k=1;k<6;k++){ const x = k*L/6; s += seg(I,[x,q[0][1],q[0][2]],[x,q[3][1],q[3][2]],'#a9d2ff',0.03); }
          s += seg(I,[0,(q[0][1]+q[3][1])/2,(q[0][2]+q[3][2])/2],[L,(q[0][1]+q[3][1])/2,(q[0][2]+q[3][2])/2],'#a9d2ff',0.025);
        }
        if (o.live && o.D && ANIMOK()) s += `<polygon points="${P(q.map(v=>I(...v)))}" fill="#ffffff" opacity="0"><animate attributeName="opacity" values="0;0;.5;0;0" keyTimes="0;0.45;0.5;0.55;1" dur="6s" begin="${(j*0.25).toFixed(2)}s" repeatCount="indefinite"/></polygon>`;
      }
    } else if (j===built && o.prog<1){
      for (let k=0;k<5;k++){ const x0 = 0.5+k*(L-1)/4; s += seg(I,[x0,y+0.5,0],[x0,y+0.5,0.6],'#56636a',0.09); }
      s += box(I,L-1.6,y+0.9,1.2,0.6,0.45,'#c79a5a','#a77b40','#8a6431') + box(I,L-1.5,y+0.95,1.0,0.5,0.3,'#3a5f9a','#2d4b7a','#233b60','',0.45);
    }
  }
  const ix = L+0.4;
  s += box(I,ix,0.2,1.1,0.9,0.95,'#f2f6f7','#cfd8dc','#a5b1b6');
  if (o.D) s += seg(I,[ix+0.3,1.1,0.1],[ix+0.3,1.1,0.8],'#7b878c',0.04) + seg(I,[ix+0.8,1.1,0.1],[ix+0.8,1.1,0.8],'#7b878c',0.04);
  s += xfmr(I,ix,1.6,o.D);
  if (o.hb){
    const nC = clamp(Math.round(o.hb/40),1,4);
    for (let k=0;k<nC;k++){ const cx = L+1.9 + (k%2)*0.0, cy = 0.1 + k*1.35; s += container(I,cx,cy,1.0,{live:o.live,D:o.D,stripe:'#a35bff'},k); }
    if (o.live && o.D) s += flow(I,[L+1.9,0.6,0.5],[ix+1.1,0.6,0.5],o.live,'#c38bff');
  }
  if (o.prog<1 && o.D) s += truck(I,[-0.2,Dp+0.3,0],[W-0.6,Dp+0.3,0],ANIMOK());
  return {s, w:W, d:Dp, h:o.hb?2:1.6};
}
function turbine(I,x,y,o,k,part){
  const u = I.u, H = o.rep ? 11.5 : 10, R = o.rep ? 6.2 : 5.3;
  const [bx,by] = I(x,y,0), [hx,hy] = I(x,y,H*part);
  let s = `<ellipse cx="${bx.toFixed(2)}" cy="${by.toFixed(2)}" rx="${(1.15*u).toFixed(2)}" ry="${(0.58*u).toFixed(2)}" fill="#a4adb0" stroke="rgba(11,31,58,.5)" stroke-width="${(0.05*u).toFixed(2)}"/>`;
  const wb = 0.36*u, wt = 0.14*u + 0.22*u*(1-part);
  s += `<polygon points="${P([[bx-wb,by],[bx,by],[hx,hy],[hx-wt,hy]])}" fill="#f6f9fa"/><polygon points="${P([[bx,by],[bx+wb,by],[hx+wt,hy],[hx,hy]])}" fill="#cbd6da"/>`;
  if (o.D) for (let q=1;q<4;q++){ const f = q/4*part; const ax = bx+(hx-bx)*f, ay = by+(hy-by)*f, ww = wb+(wt-wb)*(f/Math.max(part,0.01)); s += `<line x1="${(ax-ww).toFixed(2)}" y1="${ay.toFixed(2)}" x2="${(ax+ww).toFixed(2)}" y2="${ay.toFixed(2)}" stroke="#9fb0b6" stroke-width="${(0.04*u).toFixed(2)}"/>`; }
  if (o.D) s += poly(I,[[x-0.2,y+0.36,0.15],[x+0.05,y+0.36,0.15],[x+0.05,y+0.36,0.85],[x-0.2,y+0.36,0.85]],'#8a979c');
  if (part<1) return s;
  s += box(I,x-1.0,y-0.32,1.7,0.64,0.7,'#f0f4f5','#d2dbdf','#aab6bb','',H-0.32);
  const [cx,cy] = I(x+0.75,y,H+0.02);
  const blade = a => `<polygon points="${P([[cx+Math.cos(a+1.57)*0.28*u,cy+Math.sin(a+1.57)*0.28*u],[cx+Math.cos(a)*R*0.35*u+Math.cos(a+1.57)*0.34*u, cy+Math.sin(a)*R*0.35*u+Math.sin(a+1.57)*0.34*u],[cx+Math.cos(a)*R*u, cy+Math.sin(a)*R*u],[cx+Math.cos(a-1.57)*0.12*u,cy+Math.sin(a-1.57)*0.12*u]])}" fill="#f7fafb" stroke="rgba(11,31,58,.45)" stroke-width="${(0.04*u).toFixed(2)}"/>`;
  const rot = o.live && ANIMOK() ? `<animateTransform attributeName="transform" type="rotate" from="0 ${cx.toFixed(2)} ${cy.toFixed(2)}" to="360 ${cx.toFixed(2)} ${cy.toFixed(2)}" dur="${(2.8+k*0.33).toFixed(2)}s" repeatCount="indefinite"/>` : '';
  s += `<g>${blade(-1.57)+blade(0.52)+blade(2.62)}${rot}</g><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(0.32*u).toFixed(2)}" fill="#dfe6e8" stroke="rgba(11,31,58,.5)" stroke-width="${(0.04*u).toFixed(2)}"/>`;
  if (o.D){ const [lx,ly] = I(x-0.6,y,H+0.5); s += `<circle cx="${lx.toFixed(2)}" cy="${ly.toFixed(2)}" r="${(0.13*u).toFixed(2)}" fill="#ff3b2a">${o.live&&ANIMOK()?`<animate attributeName="opacity" values="1;1;.1;.1;1" dur="2s" begin="${(k*0.4).toFixed(1)}s" repeatCount="indefinite"/>`:''}</circle>`; }
  return s;
}
function spriteWind(I,o){
  const n = clamp(Math.round(o.mw/60),1,5), yo = o.hs ? 2.6 : 0;
  const W = 1.6+n*2.6, Dp = 5.6+yo;
  let s = '';
  s += poly(I,[[-0.4,yo+4.9,0.01],[W,yo+4.9-n*1.0,0.01],[W,yo+5.4-n*1.0,0.01],[-0.4,yo+5.4,0.01]],'#e3d8b4');
  if (o.hs){
    s += pad(I,7,2.2,'#c8c79a');
    for (let j=0;j<2;j++){ const y=j*1.15; s += poly(I,[[0.3,y+0.1,0.35],[6.7,y+0.1,0.35],[6.7,y+0.9,0.95],[0.3,y+0.9,0.95]],'url(#gPanel)',OL(I)); }
    if (o.D) s += xfmr(I,7.2,0.3,o.D);
  }
  const built = o.prog>=1 ? n : Math.floor(o.prog*n);
  const T = [];
  for (let k=0;k<n;k++){ const x = 1+k*2.6, y = yo+4.6-k*1.0; T.push([x,y,k]); }
  T.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  T.forEach(([x,y,k])=>{
    if (k<built) s += turbine(I,x,y,o,k,1);
    else if (k===built && o.prog<1){
      const part = clamp(o.prog*n - built, 0.1, 1);
      s += turbine(I,x,y,o,k,Math.min(part*1.15,0.98));
      if (o.D) for (let b=0;b<3;b++) s += poly(I,[[x+0.8,y+0.6+b*0.35,0.05],[x+5.5,y+0.4+b*0.35,0.05],[x+5.5,y+0.55+b*0.35,0.05],[x+0.8,y+0.85+b*0.35,0.05]],'#f4f8f9',OL(I));
      s += crane(I,x-1.4,y+0.6,13,ANIMOK(),part>0.8?'blade':'nacelle');
    }
  });
  if (o.prog<1 && o.D) s += truck(I,[-0.2,yo+5.2,0],[W-0.4,yo+5.2-n*1.0,0],ANIMOK());
  return {s, w:W, d:Dp, h:17};
}
function spriteBess(I,o){
  const n = clamp(Math.round(o.mw/35),1,9), aug = o.h6 ? clamp(Math.round(n/2),1,4) : 0, cols = 3, tot = n+aug;
  const rowsN = Math.ceil(tot/cols), W = cols*2.2+1.8, Dp = rowsN*1.5+0.6, h = 1.05;
  let s = pad(I,W,Dp,'#aeb8bc');
  if (o.D) s += fence(I,W,Dp);
  const placed = o.prog>=1 ? tot : Math.floor(o.prog*n*1.05);
  for (let k=0;k<tot;k++){
    const x = (k%cols)*2.2, y = Math.floor(k/cols)*1.5;
    if (k<placed) s += container(I,x,y,h,{live:o.live,D:o.D,stripe:k>=n?'#3fc6ff':'#a35bff'},k);
    else if (o.D) s += poly(I,[[x,y,0.02],[x+1.8,y,0.02],[x+1.8,y+1,0.02],[x,y+1,0.02]],'#8f999d');
  }
  const px0 = cols*2.2-0.1;
  s += box(I,px0,0.15,1.3,0.9,1.15,'#56636a','#3f4b52','#323d43');
  if (o.D) for (let k=0;k<3;k++) s += seg(I,[px0+0.2+0.3*k,1.05,0.3],[px0+0.2+0.3*k,1.05,0.9],'#7d8a90',0.04);
  s += xfmr(I,px0+0.1,1.5,o.D);
  if (o.gf){ s += box(I,px0+0.2,2.7,0.7,0.6,0.9,'#c38bff','#9a5ae6','#7e40c9'); const L = I(px0+0.55,3.3,0.7); s += `<circle cx="${L[0].toFixed(2)}" cy="${L[1].toFixed(2)}" r="${(0.1*I.u).toFixed(2)}" fill="#4fc3ff">${o.live&&ANIMOK()?'<animate attributeName="opacity" values="1;.2;1" dur="0.9s" repeatCount="indefinite"/>':''}</circle>`; }
  if (o.live && o.D) for (let r=0;r<Math.min(rowsN,3);r++) s += flow(I,[cols*2.2-0.4,r*1.5+0.5,0.35],[px0,0.6,0.35],o.live);
  if (o.prog<1) s += crane(I,-1.2,Dp-0.2,9,ANIMOK(),'container');
  return {s, w:W, d:Dp, h:o.prog<1?11:2.5};
}
function spriteGas(I,o){
  const k = clamp(o.mw/200,0.75,1.4), W = 6.6*k+(o.cc?3.2:0)+(o.bio?1.6:0), Dp = 5.6, u = I.u;
  const hp = o.prog>=1 ? 1 : clamp(o.prog*1.2,0.06,1), sp = o.prog>=1 ? 1 : clamp(o.prog*1.4,0.08,1);
  let s = pad(I,W,Dp,'#9ea6a9');
  if (o.D) s += fence(I,W,Dp);
  s += seg(I,[-0.8,4.7,0.3],[1.3,4.7,0.3],'#0b1f3a',0.42) + seg(I,[-0.8,4.7,0.3],[1.3,4.7,0.3],'#ff8a2a',0.3);
  if (o.D) s += box(I,0.1,4.45,0.5,0.5,0.55,'#ffb36b','#e8892e','#c76e1c');
  const [sx,sy] = I(0.9,0.6,0), [tx,ty] = I(0.9,0.6,8.5*sp), rw = 0.55*u;
  s += `<rect x="${(sx-rw).toFixed(2)}" y="${ty.toFixed(2)}" width="${(2*rw).toFixed(2)}" height="${(sy-ty).toFixed(2)}" fill="#d3d9db" stroke="rgba(11,31,58,.5)" stroke-width="${(0.05*u).toFixed(2)}"/><rect x="${sx.toFixed(2)}" y="${ty.toFixed(2)}" width="${rw.toFixed(2)}" height="${(sy-ty).toFixed(2)}" fill="#b4bec1"/>`;
  if (sp>=1) for (let b=0;b<2;b++) s += `<rect x="${(sx-rw).toFixed(2)}" y="${(ty+(0.4+b*0.9)*u).toFixed(2)}" width="${(2*rw).toFixed(2)}" height="${(0.45*u).toFixed(2)}" fill="#e0533a"/>`;
  s += `<ellipse cx="${sx.toFixed(2)}" cy="${ty.toFixed(2)}" rx="${rw.toFixed(2)}" ry="${(0.24*u).toFixed(2)}" fill="#6f787b"/>`;
  s += box(I,1.6,1.4,4.4*k,3.0,2.5*hp,'#bcc4c7','#9aa4a8','#7f8a8e');
  if (hp>=1 && o.D){
    for (let r=1;r<4;r++) s += seg(I,[1.6,1.4+r*0.75,2.5],[1.6+4.4*k,1.4+r*0.75,2.5],'#a1abaf',0.04);
    for (let w=0;w<Math.floor(4.4*k/0.7);w++){ const x = 1.85+w*0.7; s += poly(I,[[x,4.4,1.3],[x+0.4,4.4,1.3],[x+0.4,4.4,1.8],[x,4.4,1.8]],'#5bb3f0'); }
    s += box(I,1.9,1.6,1.3,1.2,0.7,'#d8dee0','#b6bfc2','#98a3a7','',2.5);
  }
  if (o.cc){
    const cx0 = 6.4*k;
    s += box(I,cx0,1.8,1.5,2.4,3.0*hp,'#c9d0d2','#a7b0b3','#8c969a');
    const [bx,by] = I(cx0+2.2,1.6,0), Ht = 5.5*hp*u, b0 = 1.15*u, wst = 0.75*u, t0 = 0.9*u;
    s += `<path d="M${bx-b0} ${by} Q${bx-wst} ${by-Ht*0.6} ${bx-t0} ${by-Ht} L${bx+t0} ${by-Ht} Q${bx+wst} ${by-Ht*0.6} ${bx+b0} ${by} Z" fill="#e2e7e9" stroke="rgba(11,31,58,.5)" stroke-width="${(0.05*u).toFixed(2)}"/><path d="M${bx} ${by} L${bx} ${by-Ht} L${bx+t0} ${by-Ht} Q${bx+wst} ${by-Ht*0.6} ${bx+b0} ${by} Z" fill="#c4ccd0"/><ellipse cx="${bx}" cy="${by-Ht}" rx="${t0}" ry="${0.3*u}" fill="#8d979b"/>`;
    if (o.live && hp>=1) for (let j=0;j<3;j++) s += `<circle cx="${bx+j*0.4*u}" cy="${by-Ht-u}" r="${(1.0+j*0.3)*u}" fill="#ffffff" opacity=".7">${ANIMOK()?`<animate attributeName="cy" from="${by-Ht-0.5*u}" to="${by-Ht-5*u}" dur="4s" begin="${j*1.3}s" repeatCount="indefinite"/><animate attributeName="r" from="${0.8*u}" to="${2.4*u}" dur="4s" begin="${j*1.3}s" repeatCount="indefinite"/><animate attributeName="opacity" from=".8" to="0" dur="4s" begin="${j*1.3}s" repeatCount="indefinite"/>`:''}</circle>`;
  }
  if (o.bio){ const bx0 = W-1.6; for (let j=0;j<2;j++){ const [cx,cy] = I(bx0+0.6,0.6+j*1.6,0.75); s += `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(0.75*u).toFixed(2)}" fill="#7ccf5a" stroke="rgba(11,31,58,.5)" stroke-width="${(0.05*u).toFixed(2)}"/><circle cx="${(cx-0.25*u).toFixed(2)}" cy="${(cy-0.25*u).toFixed(2)}" r="${(0.22*u).toFixed(2)}" fill="#d8f5c8"/>`; } }
  s += xfmr(I,W-1.4,4.3,o.D);
  if (o.live && sp>=1) for (let j=0;j<3;j++){
    const anim = ANIMOK() ? `<animate attributeName="cy" from="${ty-u}" to="${ty-7*u}" dur="3s" begin="${j}s" repeatCount="indefinite"/><animate attributeName="r" from="${0.6*u}" to="${2.3*u}" dur="3s" begin="${j}s" repeatCount="indefinite"/><animate attributeName="opacity" from=".6" to="0" dur="3s" begin="${j}s" repeatCount="indefinite"/>` : '';
    s += `<circle cx="${sx+j*0.6*u}" cy="${ty-(1+j*2)*u}" r="${(0.8+j*0.5)*u}" fill="${o.cc?'#c9d0d3':'#9da6a9'}" opacity="${0.5-j*0.15}">${anim}</circle>`;
  }
  if (o.prog<1){ s += crane(I,W+0.4,2.5,11,ANIMOK(),'box'); if (o.D) s += truck(I,[-0.4,Dp+0.3,0],[W-0.4,Dp+0.3,0],ANIMOK()); }
  return {s, w:W, d:Dp, h:12};
}
const SPRITE = {solar:spriteSolar, wind:spriteWind, bess:spriteBess, gas:spriteGas};
function specOf(p, D){
  const prog = isOp(p) ? 1 : clamp(1 - p.left/Math.max(p.total||TECH[p.tech].build, p.left), 0, 0.99);
  return {tech:p.tech, mw:p.mw, prog, live:isOp(p) && !p.embargo, D, trk:p.ups.trk, hb:p.hb, hs:p.hs, rep:p.ups.rep, h6:p.ups.h6, gf:p.ups.gf, cc:p.ups.cc, bio:p.ups.bio};
}
function spriteFor(p,cx,cy,u,D){
  const I = iso(cx,cy,u), o = specOf(p, D), r = SPRITE[p.tech](I,o);
  if (isOp(p)) return r.s;
  const [bx,by] = I(r.w/2, r.d+1.2);
  return `${r.s}<rect x="${bx-4*u}" y="${by}" width="${8*u}" height="${0.9*u}" rx="${0.4*u}" fill="#0b1f3a" stroke="#ffcf3f" stroke-width="${0.15*u}"/><rect data-pb="${p.id}" data-w="${8*u}" x="${bx-4*u}" y="${by}" width="${8*u*o.prog}" height="${0.9*u}" rx="${0.4*u}" fill="#ffcf3f"/>`;
}
function sceneSVG(o, W, H, m=4){
  const r0 = SPRITE[o.tech](iso(0,0,1), {...o, live:false});
  const span = r0.w+r0.d+1.2;
  const u = Math.min((W-2*m)/(span*0.866), (H-2*m)/(span*0.5 + r0.h));
  const cx = W/2 - (r0.w-r0.d)*0.433*u, cy = H - m - span*0.5*u + 0.6*u;
  return SPRITE[o.tech](iso(cx,cy,u), o).s;
}
function techIcon(tech){
  const o = {tech, mw:tech==='gas'?200:tech==='wind'?60:120, prog:1, live:false, D:true};
  return `<svg viewBox="0 0 96 84" aria-hidden="true">${sceneSVG(o,96,84,3)}</svg>`;
}
function dioramaSVG(p){
  const o = specOf(p, true), W = 320, H = 180;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(TECH[p.tech].n)} em ${esc(SE[p.se].n)}${isOp(p)?'':', em obra'}"><defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd6ff"/><stop offset="1" stop-color="#e3f4ff"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#dsky)"/><ellipse cx="${W/2}" cy="${H-8}" rx="${W*0.62}" ry="62" fill="#86cf5a"/><ellipse cx="${W/2}" cy="${H-8}" rx="${W*0.62}" ry="62" fill="none" stroke="#6cb944" stroke-width="3"/>
    <circle cx="${W-34}" cy="30" r="14" fill="#ffe46b" opacity="${p.tech==='solar'||p.hs?1:.6}"/>
    ${sceneSVG(o, W, H-6, 10)}</svg>`;
}

