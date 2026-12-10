// Desbloqueio de áudio no iOS/Android
// ----- áudio no celular (iOS/Android exigem desbloqueio por toque) -----
function silentWav(){
  const n = 4000, b = new ArrayBuffer(44+n), v = new DataView(b), w = (o,s)=>{ for (let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); };
  w(0,'RIFF'); v.setUint32(4,36+n,true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,8000,true); v.setUint32(28,8000,true); v.setUint16(32,1,true); v.setUint16(34,8,true); w(36,'data'); v.setUint32(40,n,true);
  for (let i=0;i<n;i++) v.setUint8(44+i,128);
  return new Blob([b],{type:'audio/wav'});
}
function auUnlock(){
  try{ if (navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){}
  auInit(); if (!AU.ctx) return;
  if (AU.ctx.state !== 'running') AU.ctx.resume().catch(()=>{});
  try{ const b = AU.ctx.createBuffer(1,1,22050), s = AU.ctx.createBufferSource(); s.buffer = b; s.connect(AU.ctx.destination); s.start(0); }catch(e){}
  if (!AU.silent){ try{ AU.silent = new Audio(URL.createObjectURL(silentWav())); AU.silent.loop = true; AU.silent.setAttribute('playsinline',''); AU.silent.play().catch(()=>{}); }catch(e){} }
}
['touchend','click','keydown'].forEach(ev=>addEventListener(ev, ()=>{ if (!AU.ctx || AU.ctx.state!=='running') auUnlock(); }, {capture:true, passive:true}));

