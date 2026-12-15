// Trilha sonora gerada com Web Audio
// ===================== Trilha sonora (Web Audio, gerada no navegador) =====================
const AU = {ctx:null, music:true, sfx:true, step:0, next:0, bar:0, timer:null};
try{ const pr = JSON.parse(localStorage.getItem('margem-audio')||'{}'); if (pr.music===false) AU.music=false; if (pr.sfx===false) AU.sfx=false; }catch(e){}
function auSave(){ try{ localStorage.setItem('margem-audio', JSON.stringify({music:AU.music, sfx:AU.sfx})); }catch(e){} }
const mf = m => 440*Math.pow(2,(m-69)/12);
function auInit(){
  if (AU.ctx){ if (AU.ctx.state==='suspended') AU.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const ctx = AU.ctx = new C();
  const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
  AU.master = ctx.createGain(); AU.master.gain.value = 0.55; AU.master.connect(comp);
  AU.mus = ctx.createGain(); AU.mus.gain.value = AU.music ? 0.34 : 0; AU.mus.connect(AU.master);
  AU.fx = ctx.createGain(); AU.fx.gain.value = AU.sfx ? 0.6 : 0; AU.fx.connect(AU.master);
  AU.lp = ctx.createBiquadFilter(); AU.lp.type='lowpass'; AU.lp.frequency.value = 9000; AU.lp.connect(AU.mus);
  const dl = ctx.createDelay(1); dl.delayTime.value = 0.27; const fb = ctx.createGain(); fb.gain.value = 0.28; const wet = ctx.createGain(); wet.gain.value = 0.3;
  dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(AU.lp); AU.delay = dl;
  const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = nb.getChannelData(0); for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1; AU.noise = nb;
  AU.next = ctx.currentTime + 0.1;
  AU.timer = setInterval(auSched, 25);
}
function tone(t, f, dur, type, g, dest, att=0.005, f2){
  const c = AU.ctx, o = c.createOscillator(), v = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t+dur);
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t+att); v.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(v); v.connect(dest); o.start(t); o.stop(t+dur+0.05); return v;
}
function noise(t, dur, g, type, freq, dest){
  const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain();
  s.buffer = AU.noise; f.type = type; f.frequency.value = freq;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  s.connect(f); f.connect(v); v.connect(dest); s.start(t); s.stop(t+dur+0.02);
}
const PROG = [ {b:36, ch:[60,64,67], mel:[72,74,76,79,81,84]}, {b:43, ch:[59,62,67], mel:[71,74,76,79,83,86]},
               {b:45, ch:[57,60,64], mel:[69,72,76,79,81,84]}, {b:41, ch:[57,60,65], mel:[69,72,74,77,81,84]} ];
const PHR = { A:[0,-1,2,-1, 4,-1,2,3, -1,-1,1,-1, 0,-1,-1,-1], B:[2,-1,4,-1, 5,-1,4,2, -1,3,-1,2, 1,-1,0,-1], C:[4,-1,-1,3, 2,-1,0,-1, 1,-1,2,-1, 4,-1,5,-1] };
const FORM = ['A','A','B','A','B','B','C','A'];
function auSched(){
  const c = AU.ctx; if (!c) return;
  const spd = G && !G.over ? (G.speed||0) : 0;
  const bpm = spd>=3 ? 132 : spd===2 ? 122 : 112;
  const s16 = 60/bpm/4;
  const still = stopped(), calm = !G || G.over || still || G.modal;
  AU.lp.frequency.setTargetAtTime(still ? 520 : calm ? 1400 : 9000, c.currentTime, 0.3);
  while (AU.next < c.currentTime + 0.12){
    const t = AU.next, st = AU.step % 16, bar = AU.bar, ch = PROG[bar % 4], sec = Math.floor(bar/8) % 4;
    const D = AU.lp;
    // bateria e baixo param junto com o relógio: sobra só a harmonia abafada
    if (!still && (st===0 || st===8 || (st===10 && sec%2))) { tone(t, 150, 0.32, 'sine', 0.9, D, 0.002, 42); }
    if (!still && (st===4 || st===12)) noise(t, 0.16, 0.32, 'bandpass', 1800, D);
    if (!still && st%2===0) noise(t, 0.04, 0.08, 'highpass', 7000, D);
    if (st%4===3 && !calm) noise(t, 0.03, 0.05, 'highpass', 9000, D);
    // baixo
    if (!still && [0,3,6,8,11,14].includes(st)) tone(t, mf(ch.b + (st===14?7:0)), s16*1.8, 'triangle', 0.32, D, 0.004);
    // acordes em contratempo
    if (st===4 || st===12 || st===10) ch.ch.forEach(n=>tone(t, mf(n), s16*1.6, 'square', 0.035, D, 0.003));
    // melodia (pausa a cada 4º bloco)
    if (sec !== 3){ const i = PHR[FORM[bar%8]][st]; if (i>=0){ const n = ch.mel[i] + (sec===2?12:0); const v = tone(t, mf(n), s16*2.2, 'square', 0.075, D, 0.004); v.connect(AU.delay); } }
    else if (st%2===0) tone(t, mf(ch.ch[(st/2)%3]+12), s16*1.5, 'triangle', 0.08, D, 0.003);
    // camada de tensão quando o sistema está em risco
    if (G && !G.over && G.meters && (G.meters.risk>70 || G.meters.curt>70)){ const n = ch.ch[st%3] + 24; tone(t, mf(n), s16*0.9, 'sawtooth', 0.025, D, 0.002); }
    AU.next += s16; AU.step++; if (AU.step%16===0) AU.bar++;
  }
}
const SFX = {
  click:  [[1320,0.05,'square',0.12]],
  invest: [[523,0.09,'square',0.18],[659,0.09,'square',0.18,0.07],[784,0.09,'square',0.18,0.14],[1047,0.2,'square',0.2,0.21]],
  upgrade:[[784,0.08,'triangle',0.3],[988,0.08,'triangle',0.3,0.06],[1319,0.18,'triangle',0.3,0.12]],
  coin:   [[988,0.07,'square',0.18],[1319,0.22,'square',0.18,0.07]],
  build:  [[523,0.12,'triangle',0.35],[659,0.12,'triangle',0.35,0.1],[784,0.12,'triangle',0.35,0.2],[1047,0.35,'triangle',0.35,0.3]],
  talent: [[880,0.1,'sine',0.35],[1175,0.1,'sine',0.35,0.08],[1760,0.4,'sine',0.3,0.16]],
  chime:  [[1047,0.25,'sine',0.25],[1568,0.45,'sine',0.2,0.12]],
  stop:   [[660,0.42,'triangle',0.4,0,150],[330,0.42,'sine',0.3,0,75]],   // desliza para baixo, como um disco freando
  go:     [[220,0.26,'triangle',0.38,0,660],[880,0.2,'sine',0.25,0.22]],
  err:    [[180,0.18,'sawtooth',0.18],[140,0.25,'sawtooth',0.18,0.12]],
  win:    [[523,0.15,'square',0.2],[659,0.15,'square',0.2,0.15],[784,0.15,'square',0.2,0.3],[1047,0.15,'square',0.2,0.45],[784,0.12,'square',0.2,0.6],[1047,0.6,'square',0.22,0.72]],
  lose:   [[392,0.3,'square',0.18],[370,0.3,'square',0.18,0.3],[349,0.3,'square',0.18,0.6],[262,0.9,'square',0.2,0.9]]
};
function sfx(k){
  if (!AU.ctx || !AU.sfx) return;
  const t = AU.ctx.currentTime + 0.01;
  (SFX[k]||[]).forEach(([f,d,ty,g,o=0,f2])=>tone(t+o, f, d, ty, g, AU.fx, 0.004, f2));
  if (k==='coin' || k==='invest') noise(t, 0.08, 0.06, 'highpass', 6000, AU.fx);
}
function setMusic(on){ AU.music = on; auSave(); if (AU.mus) AU.mus.gain.setTargetAtTime(on?0.34:0, AU.ctx.currentTime, 0.1); renderSnd(); }
function setSfx(on){ AU.sfx = on; auSave(); if (AU.fx) AU.fx.gain.setTargetAtTime(on?0.6:0, AU.ctx.currentTime, 0.05); }
const SPK = on => `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff" stroke="#0b1f3a" stroke-width="1.6" stroke-linejoin="round"/>${on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>':'<path d="M16 9l5 6M21 9l-5 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`;
function renderSnd(){ const b = document.getElementById('sndBtn'); b.innerHTML = SPK(AU.music); b.classList.toggle('off', !AU.music); b.setAttribute('aria-label', AU.music?'Desligar música':'Ligar música'); }
document.getElementById('sndBtn').onclick = ()=>{ auInit(); setMusic(!AU.music); };
addEventListener('pointerdown', ()=>{ if (AU.ctx && AU.ctx.state==='suspended') AU.ctx.resume(); }, true);
document.addEventListener('visibilitychange', ()=>{ if (!AU.ctx) return; document.hidden ? AU.ctx.suspend() : AU.ctx.resume(); });
// ganchos de efeitos sonoros
{ const _i = invest; invest = function(id){ const n = G.projects.length; _i(id); sfx(G && G.projects.length>n ? 'invest' : 'err'); }; }
{ const _u = upgrade; upgrade = function(id,k){ const p = G.projects.find(x=>x.id===id), had = p && p.ups[k]; _u(id,k); sfx(p && p.ups[k] && !had ? 'upgrade' : 'err'); }; }
{ const _f = farmDown; farmDown = function(id){ const c = G.cash; _f(id); sfx(G.cash>c ? 'coin' : 'err'); }; }
{ const _t = pickTalent; pickTalent = function(id){ const had = has(id); _t(id); sfx(!had && has(id) ? 'talent' : 'err'); }; }
{ const _s = semesterEnd; semesterEnd = function(){ const w = G.lrWins; _s(); if (!G || G.over) return; sfx(G.lrWins>w ? 'win' : 'chime'); }; }
{ const _e = endGame; endGame = function(why){ _e(why); setTimeout(()=>sfx(G && G.over && G.over.win ? 'win' : 'lose'), 150); }; }


