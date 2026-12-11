// Sorteio com semente, formatação, recorde local
// ===================== Utilidades =====================
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng = Math.random;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const AF = (r,n) => n<=0 ? 0 : (1-Math.pow(1+r,-n))/r;
const U = (a,b) => a + rng()*(b-a);
const pick = a => a[Math.floor(rng()*a.length)];
const fmt = (n,d=0) => Number(n).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const money = v => Math.abs(v)>=1000 ? `R$ ${fmt(v/1000,2)} bi` : `R$ ${fmt(v)} mi`;
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const semName = t => `${t%2?'2º':'1º'} sem ${2027+Math.floor(t/2)}`;
const RM_REDUCED = typeof matchMedia!=='undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function loadRec(){try{return JSON.parse(localStorage.getItem('margem-v4')||'{}')}catch(e){return {}}}
function saveRec(r){try{localStorage.setItem('margem-v4',JSON.stringify(r))}catch(e){}}
// Preferência do jogador: parar o relógio no início de cada semestre (padrão ligado)
let PLAN_ON = (()=>{try{return localStorage.getItem('margem-plan')!=='0'}catch(e){return true}})();
function setPlanOn(v){ PLAN_ON = v; try{localStorage.setItem('margem-plan', v?'1':'0')}catch(e){} }

