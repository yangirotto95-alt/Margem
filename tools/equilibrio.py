"""Robô de equilíbrio: joga várias partidas sozinho e mede a dificuldade de cada nível.

Uso:  python3 tools/equilibrio.py            (30 partidas por nível)
      python3 tools/equilibrio.py --n 100    (mais partidas = resultado mais estável)

Estratégia do robô (simples de propósito): a cada semestre investe nas cartas de maior VPL
que cabem no caixa, sempre que o VPL é positivo. Não dá lance no LRCAP nem escolhe talentos.
Se você mudar um parâmetro em src/js/02-regras.js, rode de novo e compare as taxas de vitória.

Requer: pip install playwright && python -m playwright install chromium
"""
import argparse, json, pathlib, statistics
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
BOT = """
(n) => {
  // silencia o que só serve para a tela, para o robô rodar rápido
  render = () => {}; toast = () => {}; zoomTo = () => {}; sfx = () => {};
  const out = [];
  for (let lvl = 0; lvl < LV.length; lvl++) {
    for (let i = 0; i < n; i++) {
      LVL = lvl; newGame();
      while (!G.over) {
        let guard = 0;
        while (G.actions > 0 && guard++ < 10) {
          const best = G.cards.map(c => ({c, s: cardStats(c)}))
            .filter(o => o.s.npv > 0 && o.s.p.equity <= G.cash)
            .sort((a, b) => b.s.npv - a.s.npv)[0];
          if (!best) break;
          invest(best.c.id);
        }
        G.modal = null;
        progress(1 - G.frac);
      }
      out.push({lvl, why: G.over.why, win: G.over.win, sc: G.over.sc, mw: G.over.mw, t: G.t});
    }
  }
  return out;
}
"""

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--n', type=int, default=30); a = ap.parse_args()
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto((ROOT / 'index.html').as_uri()); pg.wait_for_timeout(500)
        res = pg.evaluate(BOT, a.n)
        b.close()
    if errs: print('ERROS NO JOGO:', *errs, sep='\n  ')
    nomes = ['Normal', 'Difícil', 'Brutal']
    print(f"{'Nível':9} {'vitórias':>9} {'GW médio':>9} {'pontos méd.':>12}   como terminou")
    for lvl in range(3):
        r = [x for x in res if x['lvl'] == lvl]
        wins = sum(x['win'] for x in r) / len(r) * 100
        gw = statistics.mean(x['mw'] for x in r) / 1000
        sc = statistics.mean(x['sc'] for x in r)
        fins = {}
        for x in r: fins[x['why']] = fins.get(x['why'], 0) + 1
        fim = ', '.join(f"{k} {v}" for k, v in sorted(fins.items(), key=lambda kv: -kv[1]))
        print(f"{nomes[lvl]:9} {wins:8.0f}% {gw:9.2f} {sc:12,.0f}   {fim}")

if __name__ == '__main__':
    main()
