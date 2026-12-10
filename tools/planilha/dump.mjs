// Lê as regras direto do código do jogo e grava tools/planilha/params.json
// (a planilha mestre é gerada a partir desse arquivo, então nunca fica desatualizada)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const files = ['01-dados-mundo.js', '02-regras.js', '03-utilidades.js', '10-eventos.js'];
const ctx = { matchMedia: undefined, localStorage: undefined, console };
vm.createContext(ctx);
const code = files.map(f => fs.readFileSync(path.join(root, 'src/js', f), 'utf8')).join('\n')
  + '\n;globalThis.__out = {SES,SUBS,LV,LR,TETO,TIER_COST,TREE,TECH,UPS,EVENTS};';
vm.runInContext(code, ctx);
const o = ctx.__out;
const out = {
  SES: o.SES, SUBS: o.SUBS, LV: o.LV, LR: o.LR, TETO: o.TETO, TIER_COST: o.TIER_COST, TREE: o.TREE,
  TECH: Object.fromEntries(Object.entries(o.TECH).map(([k, v]) => [k, { ...v, fc: v.fc ? v.fc.toString() : null }])),
  UPS: Object.fromEntries(Object.entries(o.UPS).map(([k, v]) => [k, v.map(u => ({ ...u, capex: u.capex.toString() }))])),
  EVENTS: o.EVENTS.map(e => ({ k: e.k, w: e.w, once: !!e.once, t: e.t, cond: e.cond ? e.cond.toString() : '', a: e.a.toString() })),
};
fs.writeFileSync(path.join(root, 'tools/planilha/params.json'), JSON.stringify(out, null, 1));
console.log('tools/planilha/params.json atualizado');
