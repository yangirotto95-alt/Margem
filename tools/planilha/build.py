# Gera dist/margem_planilha_mestre.xlsx a partir de params.json (rode antes: node tools/planilha/dump.mjs)
import json, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.utils import get_column_letter as CL

P = json.load(open(os.path.join(HERE,'params.json'),encoding='utf-8'))
wb = Workbook()
HDR = PatternFill('solid', fgColor='DCE6F2')
INP = Font(color='1F4E9A', bold=True)
TIT = Font(bold=True, size=14)
SEC = Font(bold=True, size=12)
WRAP = Alignment(wrap_text=True, vertical='top')
TBL = [0]

def sheet(name, first=False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = name
    return ws

def title(ws, r, text, sub=None):
    ws.cell(r, 1, text).font = TIT
    if sub: ws.cell(r+1, 1, sub).font = Font(italic=True, color='555555')
    return r + (3 if sub else 2)

def sec(ws, r, text):
    ws.cell(r, 1, text).font = SEC
    return r + 1

def table(ws, r, headers, rows, inputs=(), wraps=(), fmts=None, c0=1):
    for j, h in enumerate(headers):
        c = ws.cell(r, c0+j, h); c.fill = HDR; c.font = Font(bold=True); c.alignment = WRAP
    for i, row in enumerate(rows):
        for j, v in enumerate(row):
            c = ws.cell(r+1+i, c0+j, v)
            if j in inputs and not (isinstance(v, str) and v.startswith('=')): c.font = INP
            if j in wraps: c.alignment = WRAP
            if fmts and j in fmts and fmts[j]: c.number_format = fmts[j]
    TBL[0] += 1
    ref = f"{CL(c0)}{r}:{CL(c0+len(headers)-1)}{r+len(rows)}"
    t = Table(displayName=f"T{TBL[0]}", ref=ref)
    t.tableStyleInfo = TableStyleInfo(name='TableStyleLight9', showRowStripes=True)
    ws.add_table(t)
    return r + len(rows) + 2

def widths(ws, ws_):
    for k, v in ws_.items(): ws.column_dimensions[k].width = v

def kv(ws, r, rows, label_w=None):
    """bloco rótulo | valor | unidade | nota (valor azul se não for fórmula)"""
    for lab, val, unit, note in rows:
        ws.cell(r, 1, lab)
        c = ws.cell(r, 2, val)
        if not (isinstance(val, str) and str(val).startswith('=')): c.font = INP
        if unit: ws.cell(r, 3, unit)
        if note: ws.cell(r, 4, note).alignment = WRAP
        r += 1
    return r + 1

SUBN = {s['id']: s for s in P['SUBS']}
SUBOF = {sid: s['id'] for s in P['SUBS'] for sid in s['ses']}
TUSTB = {'pisf':9.2,'bac':8.6,'rec':7.2,'ce':9.6,'lne':9.9,'nmg':6.8,'nor':10.2,'spi':4.6,'spv':4.1,'rj':4.4,'sul':5.8,'ro':11}

# ======================= 1. Índice =======================
ws = sheet('Índice', True)
r = title(ws, 1, 'Margem · planilha mestre do jogo', 'Todas as regras, pesos, probabilidades e fluxos do script (versão publicada em 13/11/2026)')
r = sec(ws, r, 'Como ler')
for t in ['Números em azul são parâmetros do código (entradas): mude-os para simular o balanceamento. Números em preto são fórmulas.',
          'As probabilidades e pesos são calculados por fórmula a partir dos parâmetros, então refletem o que o script sorteia.',
          'Nomes entre crases no texto (ex.: progress, makeCard) são as funções do código onde a regra mora.']:
    ws.cell(r, 1, t); r += 1
r += 1
r = table(ws, r, ['Aba', 'O que tem'], [
    ['Loop e fluxos', 'Ordem de tudo que acontece a cada quadro, no fim de cada semestre e em cada ação do jogador, com origem e destino de cada efeito'],
    ['Variáveis de estado', 'Cada variável do jogo, valor inicial, quem altera e quem lê'],
    ['Níveis', 'Dificuldades: meta, caixa, ritmo do pato, faixa de corte do LRCAP, multiplicador'],
    ['Tecnologias', 'CAPEX, O&M, vida útil, dívida, prazo de obra, fator de capacidade, CO₂'],
    ['Subestações', '32 barras: recursos (sol, vento, gás), margem, β, TUST e o peso de cada uma no sorteio de cartas'],
    ['Subáreas', 'Exposição ao vertimento, peso no balanço do NE, TUST base, limite no leilão'],
    ['Sorteio de cartas', 'Probabilidade de cada tecnologia, etiquetas de risco, PPA e contratos sorteados'],
    ['Eventos', 'Os 12 eventos, peso, condição de elegibilidade, probabilidade e efeito'],
    ['Curva do pato', 'Modelo horário do Nordeste com fórmulas: carga, eólica, solar, exportação e vertimento'],
    ['Medidores e PLD', 'Margem de reserva, risco de apagão, PLD e spread, potência firme por tecnologia'],
    ['Economia', 'Fórmulas de receita e custo por tecnologia e uma calculadora de carta com VPL'],
    ['Melhorias', 'Upgrades por tecnologia: custo e efeito'],
    ['Talentos', 'Árvore de talentos: custo, efeito e onde age'],
    ['LRCAP', 'Calendário, preço de corte, minigame de baterias e regras das etapas inicial e contínua'],
    ['Fim e pontuação', 'Tempo, condições de derrota, pontuação, medalhas e coroas'],
], wraps=(1,))
widths(ws, {'A': 26, 'B': 110})

# ======================= 2. Loop e fluxos =======================
ws = sheet('Loop e fluxos')
r = title(ws, 1, 'Loop do jogo: de onde vem e para onde vai cada efeito', 'Tempo real: 1 semestre = 40 s em 1× (16 semestres, 2027 a 2034)')
H = ['Ordem', 'Quando', 'Etapa', 'De (origem)', 'Para (destino)', 'Regra', 'Função no código']
r = sec(ws, r, 'A cada quadro (~60 vezes por segundo, se não houver janela aberta nem pausa)')
r = table(ws, r, H, [
    [1, 'Quadro', 'Relógio do semestre', 'Tempo real × velocidade (1×, 2×, 3×)', 'G.frac (0 a 1)', 'frac += dt × velocidade / 40.000 ms', 'frame → progress'],
    [2, 'Quadro', 'Caixa entra aos poucos', 'Fluxo líquido do semestre (G.flow.net)', 'G.cash e G.semAcc', 'caixa += fluxo × fração do semestre que passou', 'progress'],
    [3, 'Quadro', 'Obras avançam', 'Tempo', 'p.left de cada obra (em semestres)', 'left −= fração; ao chegar a 0 a usina opera (cod = semestre atual)', 'progress'],
    [4, 'Quando uma obra termina', 'Usina entra em operação', 'Obra', 'Frota, curva do pato, margem de reserva, fluxo de caixa', 'Recalcula G.flow e os medidores; toca som e aviso', 'progress → render'],
    [5, 'A cada 200 ms', 'Interface viva', 'Estado', 'Caixa no topo, relógio, barras de obra, cartas liberadas', 'Só redesenha o que mudou', 'liveUI'],
], wraps=(2,3,4,5))
r = sec(ws, r, 'Fim de cada semestre (frac chega a 1, ou o jogador toca em PULAR)')
r = table(ws, r, H, [
    [6, '2º semestre', 'Resolve LRCAP', 'Lance do jogador / minigame', 'Contratos, pontos de talento, potência firme de rivais', 'Rivais levam (demanda − MW do jogador); entram 4 semestres depois, 85% na reserva; baterias rivais: 60% no NE', 'resolveLR'],
    [7, 'Sempre', 'Relatório de caixa', 'G.semAcc', 'Relatório do semestre', 'Mostra o caixa acumulado no semestre e zera', 'semesterEnd'],
    [8, 'Sempre', 'Contratos envelhecem', 'Tempo', 'p.contract.yrs', '−0,5 ano por semestre; zerou → vira merchant. Embargos de térmica zeram', 'semesterEnd'],
    [9, 'Sempre', 'Histórico', 'Geração do semestre', 'Gráfico da aba Mercado', 'Geração por fonte (GWh)', 'semFlows'],
    [10, 'Sempre', 'Efeitos que expiram', 'Eventos anteriores', 'fx, safra, seca', 'Câmbio dura 1 sem; safra só no 2º sem; seca 2 sem', 'semesterEnd'],
    [11, 'Sempre', 'Semestre avança', 'G.t', 'G.t + 1', 'Se t = 16 → fim de jogo por tempo', 'semesterEnd'],
    [12, 't = 10 (1º sem 2032)', 'Começa o SBCE', 'Calendário', 'G.carbon', 'Carbono passa a no mínimo R$ 50/t', 'semesterEnd'],
    [13, 'Sempre', 'Aplica o evento sorteado', 'G.nextEvent', 'Ver aba Eventos', 'Um evento por semestre, sorteado no fim do semestre anterior', 'EVENTS[].a'],
    [14, 'Sempre', 'Sorteia o próximo evento', 'Pesos da aba Eventos', 'G.nextEvent', 'Sorteio ponderado entre os eventos elegíveis', 'rollEvent'],
    [15, 'Sempre', 'Checa falência', 'G.cash', 'Fim de jogo (default)', 'Caixa < −R$ 300 mi', 'semesterEnd'],
    [16, 'Sempre', 'Medidores', 'Curva do pato + reserva', 'G.meters e histórico', 'Vertimento ≥ 100% → moratória; risco ≥ 100% → apagão', 'recordMeters'],
    [17, 'Sempre', 'Repõe recursos', 'Regras', 'Ações e pontos de talento', 'Ações = 2 (+1 com Canteiro paralelo); +1 ponto de talento', 'semesterEnd'],
    [18, 'Sempre', 'Novas cartas', 'Pesos da aba Sorteio de cartas', 'G.cards', '4 cartas (+1 Pipeline premium, +1 por caçador); as anteriores somem', 'dealCards'],
], wraps=(2,3,4,5))
r = sec(ws, r, 'Ações do jogador (o relógio continua, exceto com janela aberta)')
r = table(ws, r, H, [
    ['A', 'Investir numa carta', 'Projeto novo', 'Caixa (equity), margem da barra, 1 ação', 'Projeto em obra no mapa', 'equity = CAPEX × 25% (18% com Project finance; +5 p.p. com alerta ESG)', 'invest'],
    ['B', 'Melhorar ativo', 'Upgrade', 'Caixa (equity do upgrade), 1 ação', 'Dívida e CAPEX do projeto, efeito na receita', 'Híbridos não gastam ação com Mestre da hibridização', 'upgrade'],
    ['C', 'Vender 49%', 'Farm-down', '1 ação, participação do ativo', 'Caixa', 'recebe 0,49 × máx(equity, valor) × 1,05; fica com 51% do fluxo', 'farmDown'],
    ['D', 'Escolher talento', 'Árvore', 'Pontos de talento', 'Efeitos da aba Talentos', 'O outro talento do mesmo nível é bloqueado', 'pickTalent'],
    ['E', 'LRCAP de baterias', 'Minigame (pausa o relógio)', 'Barra, MW, contêineres, augmentation, lance', 'Projeto contratado e em obra, caixa (equity), margem, +1 ponto', 'Etapa inicial → contínua → ratificação (aba LRCAP)', 'openLrGame / lrFinish'],
    ['F', 'LRCAP de térmicas', 'Lance simples', 'Térmicas próprias sem contrato', 'Contrato de 15 anos', 'Resolve no fim do semestre contra um preço de corte sorteado', 'resolveLR'],
], wraps=(2,3,4,5))
widths(ws, {'A': 7, 'B': 22, 'C': 24, 'D': 32, 'E': 34, 'F': 52, 'G': 22})

# ======================= 3. Variáveis =======================
ws = sheet('Variáveis de estado')
r = title(ws, 1, 'Variáveis de estado', 'Tudo que o jogo guarda durante a partida (objeto G no código)')
r = table(ws, r, ['Variável', 'O que é', 'Valor inicial', 'Quem altera', 'Quem lê'], [
    ['G.t', 'Semestre atual (0 = 1º sem 2027, 15 = 2º sem 2034)', 0, 'semesterEnd', 'Tudo'],
    ['G.frac', 'Fração do semestre já corrida', 0, 'progress', 'Relógio, caixa, obras'],
    ['G.speed', 'Velocidade (0 pausa, 1, 2, 3)', 1, 'Botões do topo', 'frame, música'],
    ['G.cash', 'Caixa (R$ mi)', '=Níveis!C2', 'progress, invest, upgrade, farmDown, eventos, talentos, LRCAP', 'Cartas, fim de jogo'],
    ['G.actions', 'Ações no semestre', 2, 'invest, upgrade, farmDown; repõe no fim do semestre', 'Botões'],
    ['G.pts', 'Pontos de talento', 1, '+1 por semestre, +1 por LRCAP vencido; −custo do talento', 'Árvore'],
    ['G.free[barra]', 'Margem livre de cada subestação (MW)', 'Subestações!E', 'invest, LRCAP, Engenharia de conexão (+25%), evento data center (+100 Pecém)', 'Cartas, minigame'],
    ['G.projects', 'Lista de usinas (tecnologia, MW, dívida, equity, contrato, upgrades, participação)', 'vazia', 'invest, upgrade, farmDown, LRCAP', 'Física, economia, mapa'],
    ['G.expAdd', 'GW extras de exportação do NE', 0, 'Eventos lt (+2) e ltdelay (−1)', 'Curva do pato'],
    ['G.loadAdd', 'GW extras de carga no NE', 0, 'Evento dc (+0,5)', 'Curva do pato'],
    ['G.windBoost', 'Safra recorde no 2º semestre', 0, 'Evento safra', 'Curva do pato (eólica ×1,1)'],
    ['G.drought / droughtLeft', 'Seca: GW a menos na reserva e semestres restantes', 0, 'Evento seca (2 GW, 2 sem)', 'Margem de reserva'],
    ['G.fx', 'Semestres com câmbio alto', 0, 'Evento fx (1)', 'CAPEX ×1,12'],
    ['G.cellDisc', 'Multiplicador do custo de baterias', 1, 'Evento cell (×0,92 cumulativo)', 'Cartas e minigame de baterias'],
    ['G.carbon', 'Preço do carbono (R$/t)', 0, 'Evento sbce (+30), t = 10 (mín. 50)', 'Custo das térmicas'],
    ['G.ppaAdd', 'R$/MWh a mais nos PPAs novos', 0, 'Evento acl (+10)', 'Cartas solar e eólica'],
    ['G.ancAdd', 'R$ mi/MW.ano de ancilares para baterias', 0, 'Evento anc (0,05)', 'Receita das baterias'],
    ['G.rivalFirm', 'Potência firme contratada por rivais nos leilões', 'vazia', 'resolveLR', 'Margem de reserva (×0,85, 4 sem depois)'],
    ['G.rivalBessNE', 'GW de baterias rivais no NE', 0, 'resolveLR (60% do leilão de baterias)', 'Curva do pato (absorvem vertimento)'],
    ['G.tal', 'Talentos escolhidos', 'vazio', 'pickTalent', 'Várias regras (aba Talentos)'],
    ['G.cards', 'Cartas do semestre', '4 cartas', 'dealCards, invest', 'Aba Investir'],
    ['G.nextEvent', 'Evento do próximo semestre', 'sorteado', 'rollEvent', 'semesterEnd, talento Leitura do ONS'],
    ['G.lrRes', 'Resultado do minigame do LRCAP', 'vazio', 'lrFinish', 'resolveLR'],
], wraps=(1,3,4))
widths(ws, {'A': 24, 'B': 52, 'C': 14, 'D': 50, 'E': 34})

# ======================= 4. Níveis =======================
ws = sheet('Níveis')
r = 1
r = table(ws, r, ['Nível', 'Meta (MW em operação)', 'Caixa inicial (R$ mi)', 'Ritmo do pato e da reserva (lg)', 'Corte LRCAP mín. (deságio)', 'Corte LRCAP máx. (deságio)', 'Mostra VPL nas cartas', 'Multiplicador da pontuação', 'Corte baterias de (R$ mil/MW.ano)', 'Corte baterias até', 'Rivais no minigame (1.200 MW)'],
    [[l['n'], l['goal'], l['cash'], l['lg'], l['cut'][0], l['cut'][1], 'sim' if l['showNpv'] else 'não', l['mult'],
      f'=ROUND(LRCAP!$C$4*(1-F{i+2}),0)', f'=ROUND(LRCAP!$C$4*(1-E{i+2}),0)', f'=ROUND(1200/150*(2.3+0.3*{i}),0)'] for i, l in enumerate(P['LV'])],
    inputs=(1,2,3,4,5,7), fmts={4:'0%',5:'0%'})
ws.cell(r, 1, 'lg multiplica o crescimento de solar e eólica no NE (curva do pato) e a queda da margem de reserva por semestre.').alignment = WRAP
widths(ws, {'A': 12, 'B': 14, 'C': 14, 'D': 16, 'E': 14, 'F': 14, 'G': 12, 'H': 14, 'I': 16, 'J': 14, 'K': 16})

# ======================= 5. Tecnologias =======================
ws = sheet('Tecnologias')
r = 1
rows = []
fcs = {'solar': 'GHI × 0,047 (tracker)', 'wind': 'mín(0,56; máx(0,12; 0,1 × vento − 0,42))', 'bess': '4 h de descarga, 85% de eficiência', 'gas': 'Despacho por mérito: 1.500 h/ano se PLD ponta > CVU'}
co2 = {'solar': 0, 'wind': 0, 'bess': 0, 'gas': 1.25}
for i, (k, t) in enumerate(P['TECH'].items()):
    rr = i + 2
    rows.append([t['n'], k, t['cap'][0], t['cap'][1], f'=AVERAGE(C{rr}:D{rr})', t['om'], t['life'], t['dy'], t['r'], t['build'], co2[k], fcs[k],
                 f'=E{rr}*0.25', f'=PMT(I{rr},H{rr},-E{rr}*0.75)'])
r = table(ws, r, ['Tecnologia', 'Código', 'CAPEX mín. (R$ mi/MW)', 'CAPEX máx. (R$ mi/MW)', 'CAPEX médio', 'O&M (R$ mi/MW.ano)', 'Vida útil (anos)', 'Prazo da dívida (anos)', 'Juros reais da dívida', 'Obra (semestres)', 'CO₂ (kt/MW.ano)', 'Fator de capacidade / operação', 'Equity por MW (25%)', 'Parcela da dívida (R$ mi/MW.ano)'],
          rows, inputs=(2,3,5,6,7,8,9,10), wraps=(11,), fmts={2:'0.00',3:'0.00',4:'0.00',8:'0.0%',12:'0.00',13:'0.000'})
r = sec(ws, r, 'Observações')
for t in ['Bateria: O&M de 0,30 inclui TUST e augmentation médio. No minigame do LRCAP o custo vem da engenharia (aba LRCAP) e substitui esse valor.',
          'Térmica: O&M de 1,20 inclui custo fixo de gás (take-or-pay). Com o talento Gás competitivo cai 25%.',
          'CAPEX sorteado na carta: uniforme entre mín. e máx., × multiplicadores (BNDES −8%, Pipeline premium −10%, câmbio +12%, baterias × G.cellDisc).',
          'Faixas inspiradas no caderno de custos do PDE 2035 (solar 3–5,5; eólica 5–7; baterias 5–6 R$ mi/MW).']:
    ws.cell(r, 1, t); r += 1
widths(ws, {'A': 16, 'B': 8, 'C': 12, 'D': 12, 'E': 10, 'F': 12, 'G': 10, 'H': 10, 'I': 10, 'J': 10, 'K': 10, 'L': 40, 'M': 12, 'N': 14})

# ======================= 7. Subáreas (antes, para lookup) =======================
wsS = sheet('Subáreas')
rows = []
for i, s in enumerate(P['SUBS']):
    rr = i + 2
    rows.append([s['id'], s['n'], s['f'], s['ne'], TUSTB[s['id']], ', '.join(s['ses']), f'=COUNTIF(Subestações!$D$2:$D$33,A{rr})', f'=SUMIF(Subestações!$D$2:$D$33,A{rr},Subestações!$E$2:$E$33)', f'=ROUND(0.75*H{rr},0)'])
r = table(wsS, 1, ['ID', 'Subárea', 'Exposição ao vertimento (f)', 'Peso no balanço do NE', 'TUST base (R$/kW.mês)', 'Subestações', 'Nº de barras', 'Margem somada (MW)', 'Limite no LRCAP (75%)'],
          rows, inputs=(2,3,4), wraps=(5,))
r = sec(wsS, r, 'Como cada coluna age')
for t in ['f: perda de geração por vertimento = vertimento do NE × f × (1,25 solar | 0,85 eólica), limitada a 60%. Também aumenta o peso da barra no sorteio de cartas de bateria.',
          'Peso no balanço do NE: fração da sua usina que entra na curva do pato do Nordeste (1 = inteira; 0,5 no Norte de Minas; 0 fora do NE). Baterias fora do NE ganham 80% do spread.',
          'TUST: no minigame cada barra recebe TUST base ± R$ 1,1 sorteado, e custo de conexão entre R$ 22 e 62 mi.',
          'Limite no LRCAP: na etapa inicial a soma de MW na subárea não pode passar de 75% da margem somada das barras.']:
    wsS.cell(r, 1, t); r += 1
widths(wsS, {'A': 7, 'B': 20, 'C': 14, 'D': 12, 'E': 12, 'F': 44, 'G': 10, 'H': 12, 'I': 12})

# ======================= 6. Subestações =======================
ws = sheet('Subestações')
rows = []
for i, s in enumerate(P['SES']):
    rr = i + 2
    rows.append([s['id'], s['n'], s['uf'], SUBOF[s['id']], s['m'], s['ghi'], s['v'], s['gas'], s.get('pipe', ''), s['pop'], s['lat'], s['lon'],
                 f'=F{rr}*0.047', f'=MIN(0.56,MAX(0.12,0.1*G{rr}-0.42))',
                 f'=VLOOKUP(D{rr},Subáreas!$A$2:$E$13,3,FALSE)',
                 f'=IF(OR(C{rr}="AL",C{rr}="BA",C{rr}="CE",C{rr}="MG",C{rr}="PB",C{rr}="PE",C{rr}="PI",C{rr}="RN"),0.9,1)',
                 f'=VLOOKUP(D{rr},Subáreas!$A$2:$E$13,5,FALSE)',
                 f'=IF(AND(E{rr}>=50,F{rr}>=4.8),(F{rr}-4.4)^2.2,0)', f'=IF(SUM(R$2:R$33)=0,0,R{rr}/SUM(R$2:R$33))',
                 f'=IF(AND(E{rr}>=50,G{rr}>=6),(G{rr}-5.5)^2,0)', f'=IF(SUM(T$2:T$33)=0,0,T{rr}/SUM(T$2:T$33))',
                 f'=IF(E{rr}>=50,0.4+O{rr},0)', f'=IF(SUM(V$2:V$33)=0,0,V{rr}/SUM(V$2:V$33))',
                 f'=IF(AND(E{rr}>=50,H{rr}=1),1,0)', f'=IF(SUM(X$2:X$33)=0,0,X{rr}/SUM(X$2:X$33))'])
r = table(ws, 1, ['ID', 'Subestação', 'UF', 'Subárea', 'Margem inicial (MW)', 'Irradiação (kWh/m²/dia)', 'Vento a 120 m (m/s)', 'Gás (1 = tem)', 'Gasoduto', 'Poluição (0 baixa, 2 alta)', 'Latitude', 'Longitude',
                  'FC solar', 'FC eólica', 'Exposição f', 'β no leilão', 'TUST base', 'Peso carta solar', 'Prob. carta solar', 'Peso carta eólica', 'Prob. carta eólica', 'Peso carta bateria', 'Prob. carta bateria', 'Peso carta térmica', 'Prob. carta térmica'],
          rows, inputs=(4,5,6,7,9), fmts={12:'0.0%',13:'0.0%',17:'0.00',18:'0.0%',19:'0.00',20:'0.0%',21:'0.00',22:'0.0%',23:'0',24:'0.0%'})
r = sec(ws, r, 'Pesos do sorteio de local (makeCard)')
for t in ['Solar: só barras com margem ≥ 50 MW e irradiação ≥ 4,8; peso = (irradiação − 4,4)^2,2.',
          'Eólica: margem ≥ 50 MW e vento ≥ 6,0 m/s; peso = (vento − 5,5)^2.',
          'Bateria: margem ≥ 50 MW; peso = 0,4 + exposição ao vertimento da subárea.',
          'Térmica: margem ≥ 50 MW e gás disponível; peso igual (1) entre elas.',
          'As probabilidades valem para a margem inicial; durante a partida a margem livre muda (investimentos, leilões, talento Engenharia de conexão).',
          'β = 0,9 nos estados com sinal locacional (AL, BA, CE, MG, PB, PE, PI, RN): o lance conta 10% mais baixo para classificar no LRCAP.']:
    ws.cell(r, 1, t); r += 1
ws.freeze_panes = 'C2'
widths(ws, {'A': 11, 'B': 22, 'C': 5, 'D': 7, 'E': 10, 'F': 11, 'G': 10, 'H': 7, 'I': 30, 'J': 10, 'K': 9, 'L': 9, 'M': 9, 'N': 9, 'O': 10, 'P': 9, 'Q': 9, 'R': 10, 'S': 10, 'T': 10, 'U': 10, 'V': 10, 'W': 10, 'X': 10, 'Y': 10})
wb.move_sheet('Subáreas', offset=1)

# ======================= 8. Sorteio de cartas =======================
ws = sheet('Sorteio de cartas')
r = title(ws, 1, 'Sorteio de cartas (dealCards e makeCard)', 'A cada semestre: 4 sorteios de tecnologia + 1 com Pipeline premium; Caçador de irradiação/vento garante +1 carta solar/eólica. Cartas repetidas (mesma barra e tecnologia) são descartadas.')
r = sec(ws, r, '1. Tecnologia de cada carta (número aleatório r de 0 a 1)')
q = r + 1
r = table(ws, r, ['Tecnologia', 'r a partir de', 'r até', 'Probabilidade'], [
    ['Solar', 0, 0.30, f'=C{q}-B{q}'], ['Eólica', f'=C{q}', 0.58, f'=C{q+1}-B{q+1}'], ['Bateria', f'=C{q+1}', 0.83, f'=C{q+2}-B{q+2}'], ['Térmica', f'=C{q+2}', 1, f'=C{q+3}-B{q+3}']],
    inputs=(2,), fmts={1:'0.00',2:'0.00',3:'0%'})
r = sec(ws, r, '2. Etiqueta de risco da carta (um sorteio por carta)')
rt = r
r = table(ws, r, ['Etiqueta', 'r a partir de', 'r até', 'Probabilidade', 'Efeito', 'Vale para'], [
    ['Pendência fundiária', 0, 0.14, f'=C{rt+1}-B{rt+1}', '+1 semestre de obra', 'Todas'],
    ['LT de conexão própria de 30 km', f'=C{rt+1}', 0.26, f'=C{rt+2}-B{rt+2}', '+R$ 0,25 mi/MW no CAPEX', 'Todas'],
    ['Fornecedor com estoque', f'=C{rt+2}', 0.36, f'=C{rt+3}-B{rt+3}', '−5% no CAPEX', 'Todas'],
    ['Consulta prévia a comunidade', f'=C{rt+3}', 0.46, f'=C{rt+4}-B{rt+4}', '+1 semestre de obra', 'Solar, eólica, bateria (térmica cai em Licença)'],
    ['Licença prévia emitida', f'=C{rt+4}', 1, f'=C{rt+5}-B{rt+5}', 'Nenhum', 'Todas'],
    ['Região metropolitana (extra)', '—', '—', 'certo', '+1 semestre e risco de ação civil', 'Térmica em barra com poluição 2'],
], inputs=(2,), wraps=(4,5), fmts={1:'0.00',2:'0.00',3:'0%'})
r = sec(ws, r, '3. Preços e contratos sorteados')
r = table(ws, r, ['Tecnologia', 'Receita', 'Mínimo', 'Máximo', 'Média', 'Chance de vir com contrato', 'Arredondamento', 'Ajustes'], [
    ['Solar', 'PPA (R$/MWh)', 155, 200, f'=AVERAGE(C{r+1}:D{r+1})', 0, 5, '+ evento ACL (+10), + Mesa de comercialização (+15), + Créditos de carbono (+25 a partir de 2030)'],
    ['Eólica', 'PPA (R$/MWh)', 165, 215, f'=AVERAGE(C{r+2}:D{r+2})', 0, 5, 'Idem solar'],
    ['Bateria', 'CRCAP (R$ mil/MW.ano)', 1150, 1420, f'=AVERAGE(C{r+3}:D{r+3})', 0.25, 5, 'Sem contrato: vive do spread do PLD'],
    ['Térmica', 'Potência (R$ mil/MW.ano)', 1950, 2350, f'=AVERAGE(C{r+4}:D{r+4})', 0.30, 10, 'Sem contrato: só despacha com PLD de ponta acima do CVU'],
], inputs=(2,3,5,6), wraps=(7,), fmts={5:'0%'})
r = sec(ws, r, '4. Tamanho da carta')
for t in ['Opções de potência: 50, 100, 200 e 300 MW, limitadas à margem livre da barra; térmica a partir de 100 MW.',
          'Potência pré-selecionada: 200 MW se couber; senão a maior opção disponível.',
          'Fator de capacidade: ver Subestações (FC solar e eólica); +5% com Caçador de irradiação/vento.']:
    ws.cell(r, 1, t); r += 1
widths(ws, {'A': 30, 'B': 22, 'C': 10, 'D': 12, 'E': 26, 'F': 24, 'G': 12, 'H': 60})

# ======================= 9. Eventos =======================
ws = sheet('Eventos')
r = title(ws, 1, 'Eventos (um por semestre)', 'Sorteado no fim de cada semestre para o próximo, entre os elegíveis, com probabilidade = peso / soma dos pesos elegíveis. Marque 1/0 em "Elegível" para simular.')
dur = {'lt': 'Permanente', 'ltdelay': 'Permanente', 'safra': '2º semestre seguinte', 'seca': '2 semestres', 'fx': '1 semestre', 'cell': 'Permanente (cumulativo)', 'dc': 'Permanente', 'anc': 'Permanente (uma vez)', 'acl': 'Permanente (cumulativo)', 'sbce': 'Permanente (cumulativo)', 'acao': '1 semestre', 'atraso': 'Permanente'}
cond = {'lt': 'Sempre', 'ltdelay': 'Sempre', 'safra': 'Só sorteável no 1º semestre (efeito no 2º)', 'seca': 'Sempre', 'fx': 'Sempre (Hedge cambial anula)', 'cell': 'Sempre', 'dc': 'Sempre', 'anc': 'Só se ainda não aconteceu', 'acl': 'Sempre', 'sbce': 'A partir de t = 5 (2º sem 2029)', 'acao': 'Você tem térmica operando em barra com poluição ≥ 1', 'atraso': 'Você tem obra em andamento (Seguro de engenharia anula)'}
eff = {'lt': 'Exportação do NE +2 GW → menos vertimento', 'ltdelay': 'Exportação do NE −1 GW', 'safra': 'Eólica do NE ×1,1 no 2º semestre', 'seca': 'Margem de reserva −2 GW por 2 semestres', 'fx': 'CAPEX ×1,12 nas cartas e no minigame', 'cell': 'Custo de baterias ×0,92', 'dc': 'Carga do NE +0,5 GW; margem do Pecém +100 MW', 'anc': 'Baterias +R$ 50 mil/MW.ano', 'acl': 'PPAs novos +R$ 10/MWh', 'sbce': 'Carbono +R$ 30/t', 'acao': 'Uma térmica (a de maior poluição local) com receita −50% por 1 semestre', 'atraso': 'Uma obra sorteada +1 semestre'}
rows = []
for i, e in enumerate(P['EVENTS']):
    rr = r + 1 + i
    rows.append([e['k'], e['t'], e['w'], 1, f'=IF(D{rr}=1,C{rr}/SUMPRODUCT($C${r+1}:$C${r+12},$D${r+1}:$D${r+12}),0)', f'=IF(D{rr}=1,1-(1-E{rr})^16,0)', cond[e['k']], eff[e['k']], dur[e['k']]])
r = table(ws, r, ['Código', 'Notícia', 'Peso', 'Elegível (1/0)', 'Probabilidade no semestre', 'Chance de ocorrer ao menos 1 vez em 16 semestres', 'Condição', 'Efeito', 'Duração'],
          rows, inputs=(2,3), wraps=(1,6,7), fmts={4:'0.0%',5:'0%'})
ws.cell(r, 1, 'A coluna de 16 semestres supõe o evento sempre elegível com essa probabilidade; eventos condicionais (safra, sbce, acao, atraso, anc) ocorrem menos.').alignment = WRAP
widths(ws, {'A': 9, 'B': 52, 'C': 7, 'D': 10, 'E': 12, 'F': 14, 'G': 30, 'H': 38, 'I': 18})

# ======================= 10. Curva do pato =======================
ws = sheet('Curva do pato')
r = title(ws, 1, 'Curva do pato do Nordeste (neModel)', 'Dia típico, por hora, em GW. Mude t, o nível e a frota do jogador para ver o pato engordar.')
r0 = r
params = [
    ('Semestre t (0 a 15)', 0, '', '0 = 1º sem 2027'),
    ('Semestre do ano (0 = 1º, 1 = 2º)', f'=MOD(B{r0},2)', '', '2º semestre = safra dos ventos'),
    ('Anos decorridos y', f'=B{r0}/2', 'anos', ''),
    ('Ritmo do nível (lg)', 1, '', 'Normal 1; Difícil 1,12; Brutal 1,25'),
    ('Carga média base', 14.2, 'GW', ''),
    ('Crescimento da carga', 0.03, 'ao ano', ''),
    ('Carga extra (data centers)', 0, 'GW', 'Evento dc +0,5'),
    ('Eólica instalada base', 31, 'GW', ''),
    ('Crescimento da eólica', 1.5, 'GW/ano × lg', ''),
    ('Solar instalada base (centralizada + GD)', 26, 'GW', ''),
    ('Crescimento da solar', 3.0, 'GW/ano × lg', ''),
    ('Exportação máxima base', 12, 'GW', ''),
    ('Crescimento da exportação', 0.5, 'GW/ano', 'Eventos lt ±'),
    ('Exportação extra (eventos)', 0, 'GW', ''),
    ('FC eólico médio 1º semestre', 0.33, '', ''),
    ('FC eólico médio 2º semestre', 0.50, '', ''),
    ('Safra recorde (1 = sim)', 0, '', '×1,1 no 2º semestre'),
    ('Fator solar 1º / 2º semestre', 0.95, '', '2º semestre usa 1,05'),
    ('Base inflexível (hidro mínima + térmicas)', 3.4, 'GW', ''),
    ('Eólica do jogador no NE', 0, 'GW', 'Ponderada pelo peso da subárea'),
    ('Solar do jogador no NE', 0, 'GW', ''),
    ('Baterias no NE (jogador × 2 + rivais)', 0, 'GW', 'O jogo conta as do jogador em dobro'),
    ('Horas de armazenamento', 4, 'h', ''),
]
r = kv(ws, r, params)
R = {k: r0 + i for i, k in enumerate(['t','sem','y','lg','L0','Lg','Ladd','W0','Wg','S0','Sg','E0','Eg','Eadd','wfc1','wfc2','safra','sf','base','pW','pS','bP','bH'])}
B = lambda k: f'$B${R[k]}'
calc = [
    ('Carga média', f'={B("L0")}*(1+{B("Lg")})^{B("y")}+{B("Ladd")}', 'GW'),
    ('Eólica instalada', f'={B("W0")}+{B("Wg")}*{B("y")}*{B("lg")}+{B("pW")}', 'GW'),
    ('Solar instalada', f'={B("S0")}+{B("Sg")}*{B("y")}*{B("lg")}+{B("pS")}', 'GW'),
    ('Exportação máxima', f'={B("E0")}+{B("Eg")}*{B("y")}+{B("Eadd")}', 'GW'),
    ('FC eólico do semestre', f'=IF({B("sem")}=1,{B("wfc2")}*IF({B("safra")}=1,1.1,1),{B("wfc1")})', ''),
    ('Fator solar do semestre', f'=IF({B("sem")}=1,1.05,{B("sf")})', ''),
]
rc0 = r
r = sec(ws, r, 'Calculado')
for i, (lab, f, u) in enumerate(calc):
    ws.cell(r, 1, lab); ws.cell(r, 2, f).number_format = '0.00'; ws.cell(r, 3, u); r += 1
C = {k: rc0 + 1 + i for i, k in enumerate(['load','wcap','scap','exp','wfc','sfac'])}
CB = lambda k: f'$B${C[k]}'
r += 1
LS = [0.86,0.83,0.81,0.80,0.80,0.83,0.88,0.93,0.97,1.00,1.03,1.05,1.05,1.05,1.04,1.03,1.03,1.06,1.15,1.20,1.17,1.10,1.01,0.92]
WS = [1.18,1.2,1.2,1.18,1.15,1.1,1.0,0.88,0.78,0.72,0.70,0.72,0.76,0.82,0.88,0.94,1.0,1.06,1.12,1.16,1.18,1.2,1.2,1.19]
r = sec(ws, r, 'Dia típico (sem baterias; o jogo também tira o que as baterias carregam do vertimento)')
h0 = r + 1
rows = []
for h in range(24):
    rr = h0 + h
    rows.append([h, LS[h], f'=B{rr}/AVERAGE($B${h0}:$B${h0+23})', WS[h], f'=D{rr}/AVERAGE($D${h0}:$D${h0+23})',
                 f'=IF(OR(A{rr}<6,A{rr}>18),0,SIN(PI()*(A{rr}-6)/12)^1.15*0.8)',
                 f'={CB("load")}*C{rr}', f'={CB("wcap")}*{CB("wfc")}*E{rr}', f'={CB("scap")}*F{rr}*{CB("sfac")}', f'={B("base")}',
                 f'=G{rr}+{CB("exp")}', f'=H{rr}+I{rr}+J{rr}-K{rr}', f'=MAX(0,L{rr})', f'=G{rr}-H{rr}-I{rr}'])
r = table(ws, r, ['Hora', 'Forma da carga', 'Forma da carga (normalizada)', 'Forma do vento', 'Forma do vento (normalizada)', 'Fator solar', 'Carga (GW)', 'Eólica (GW)', 'Solar (GW)', 'Base inflexível (GW)', 'Carga + exportação (GW)', 'Excedente (GW)', 'Vertido (GW)', 'Carga líquida (GW)'],
          rows, inputs=(1,3), fmts={2:'0.00',4:'0.00',5:'0.00',6:'0.0',7:'0.0',8:'0.0',9:'0.0',10:'0.0',11:'0.0',12:'0.0',13:'0.0'})
h1 = h0 + 23
r = sec(ws, r, 'Resumo do dia')
summ = [('Vertido no dia', f'=SUM(M{h0}:M{h1})', 'GWh'),
        ('Energia eólica + solar no dia', f'=SUM(H{h0}:I{h1})', 'GWh'),
        ('Vertimento (% da eólica + solar)', f'=B{r}/B{r+1}', ''),
        ('Medidor de vertimento (100% = 22%)', f'=MIN(1,B{r+2}/0.22)', ''),
        ('Rampa máx. em 3 h da carga líquida', f'=MAX(N{h0+3}-N{h0},N{h0+4}-N{h0+1},N{h0+5}-N{h0+2},N{h0+6}-N{h0+3},N{h0+7}-N{h0+4},N{h0+8}-N{h0+5},N{h0+9}-N{h0+6},N{h0+10}-N{h0+7},N{h0+11}-N{h0+8},N{h0+12}-N{h0+9},N{h0+13}-N{h0+10},N{h0+14}-N{h0+11},N{h0+15}-N{h0+12},N{h0+16}-N{h0+13},N{h0+17}-N{h0+14},N{h0+18}-N{h0+15},N{h0+19}-N{h0+16},N{h0+20}-N{h0+17},N{h0+21}-N{h0+18},N{h0+22}-N{h0+19},N{h0+23}-N{h0+20})', 'GW'),
        ('Barriga do pato (menor carga líquida)', f'=MIN(N{h0}:N{h1})', 'GW')]
for i, (lab, f, u) in enumerate(summ):
    ws.cell(r, 1, lab); c = ws.cell(r, 2, f); c.number_format = '0.0%' if i in (2,3) else '0.0'; ws.cell(r, 3, u); r += 1
r += 1
for t in ['No jogo, o medidor usa a média do 1º e do 2º semestre do ano corrente (curtYear).',
          'Baterias: carregam nas horas de maior excedente até a potência e a energia (potência × horas), e devolvem 85% nas horas 17 a 22 de maior carga líquida.',
          'Exposição local: perda da usina = vertimento × f da subárea × 1,25 (solar) ou 0,85 (eólica), máx. 60%. Solar com bateria híbrida perde menos.']:
    ws.cell(r, 1, t); r += 1
widths(ws, {'A': 40, 'B': 12, 'C': 14, 'D': 12, 'E': 14, 'F': 10, 'G': 10, 'H': 10, 'I': 10, 'J': 11, 'K': 13, 'L': 11, 'M': 10, 'N': 12})

# ======================= 11. Medidores e PLD =======================
ws = sheet('Medidores e PLD')
r = title(ws, 1, 'Margem de reserva, risco de apagão e PLD (reserve, riskMeter, env)', 'Mude as entradas para ver quando o apagão chega.')
r0 = r
r = kv(ws, r, [
    ('Semestre t', 12, '', ''),
    ('Ritmo do nível (lg)', 1, '', ''),
    ('Margem de reserva inicial', 5, 'GW', ''),
    ('Queda por semestre', 1.15, 'GW × lg', 'Carga cresce e contratos antigos vencem'),
    ('Seca ativa', 0, 'GW', 'Evento seca: 2'),
    ('Potência firme contratada por rivais (já entregue)', 6, 'GW', 'Soma dos leilões com 4 semestres de atraso'),
    ('Peso dos rivais', 0.85, '', ''),
    ('Potência firme do jogador', 1, 'GW', 'Ver tabela abaixo'),
    ('Peso do jogador', 1.6, '', 'Sua potência conta 60% a mais (entra antes dos leilões)'),
    ('Vertimento do ano (% eólica + solar)', 0.07, '', 'Da aba Curva do pato'),
    ('Preço do carbono', 0, 'R$/t', 'SBCE: mín. R$ 50 a partir de t = 10; +30 por evento'),
])
b = lambda i: f'$B${r0+i}'
res = [
    ('Margem de reserva (RM)', f'={b(2)}-{b(3)}*{b(0)}*{b(1)}-{b(4)}+{b(5)}*{b(6)}+{b(7)}*{b(8)}', 'GW', '0.0'),
    ('Risco de apagão', f'=MIN(1,MAX(0,(6-B{r})/11))', '100% = apagão (RM = −5 GW)', '0%'),
    ('Medidor de vertimento', f'=MIN(1,MAX(0,{b(9)}/0.22))', '100% = moratória (22%)', '0%'),
    ('PLD na ponta', f'=MIN(1600,260+MAX(0,6-B{r})*95)', 'R$/MWh', '0'),
    ('PLD ao meio-dia (NE)', f'=IF({b(9)}>0.04,58,140)', 'R$/MWh (piso quando há vertimento)', '0'),
    ('Spread para baterias', f'=B{r+3}-B{r+4}', 'R$/MWh', '0'),
    ('Receita merchant de bateria 4 h no NE', f'=365*4*0.85*B{r+5}/1000000*1000', 'R$ mil/MW.ano', '0'),
    ('Margem de despacho de térmica (CVU 520)', f'=1500*MAX(0,B{r+3}-520)/1000', 'R$ mil/MW.ano', '0'),
]
rr0 = r
r = sec(ws, r-0, 'Resultados')
for lab, f, u, fm in res:
    pass
r = rr0 + 1
for i, (lab, f, u, fm) in enumerate(res):
    ws.cell(r, 1, lab)
    f2 = f.replace(f'B{rr0}', f'B{rr0+1}').replace(f'B{rr0+3}', f'B{rr0+4}').replace(f'B{rr0+4}', f'B{rr0+5}') if False else f
    r += 1
# reescreve com referências corretas (resultado começa em rr0+1)
s0 = rr0 + 1
fx = [
    f'={b(2)}-{b(3)}*{b(0)}*{b(1)}-{b(4)}+{b(5)}*{b(6)}+{b(7)}*{b(8)}',
    f'=MIN(1,MAX(0,(6-B{s0})/11))',
    f'=MIN(1,MAX(0,{b(9)}/0.22))',
    f'=MIN(1600,260+MAX(0,6-B{s0})*95)',
    f'=IF({b(9)}>0.04,58,140)',
    f'=B{s0+3}-B{s0+4}',
    f'=365*4*0.85*B{s0+5}/1000',
    f'=1500*MAX(0,B{s0+3}-520)/1000',
]
for i, (lab, _, u, fm) in enumerate(res):
    c = ws.cell(s0+i, 2, fx[i]); c.number_format = fm; ws.cell(s0+i, 3, u)
r = s0 + len(res) + 1
r = sec(ws, r, 'Potência firme por tecnologia (contribuição na ponta, por MW operando)')
r = table(ws, r, ['Tecnologia', 'Fator de potência firme', 'Observação'], [
    ['Bateria 4 h', 0.9, ''], ['Bateria 6 h (augmentation)', 1.05, ''], ['Inversor grid-forming', 1.05, 'Multiplica o fator da bateria'],
    ['Bateria híbrida (em solar)', 0.9, ''], ['Térmica a gás', 0.95, ''], ['Eólica', 0.08, 'Vento do NE à noite'], ['Solar', 0, 'Não gera na ponta'],
], inputs=(1,), fmts={1:'0.00'})
widths(ws, {'A': 46, 'B': 12, 'C': 34, 'D': 44})

# ======================= 12. Economia =======================
ws = sheet('Economia')
r = title(ws, 1, 'Economia dos projetos (yearFlows, assetValue)', 'Valores em R$ mi por ano; o caixa do jogo recebe metade por semestre, aos poucos.')
r = sec(ws, r, 'Parâmetros globais')
r = table(ws, r, ['Parâmetro', 'Valor', 'Onde age'], [
    ['Custo do capital próprio (desconto do VPL)', 0.10, 'Valor dos ativos, VPL das cartas, minigame'],
    ['Tributos sobre receita', 0.09, 'Todas as receitas'],
    ['Equity padrão', 0.25, 'Parte do CAPEX paga em caixa; o resto vira dívida'],
    ['Equity com Project finance 82%', 0.18, 'Talento c2b'],
    ['Acréscimo com alerta ESG (emissões > 1,5 Mt/ano)', 0.05, 'Soma ao equity; pontuação final −10%'],
    ['Juros reais solar e eólica (20 anos)', 0.06, 'Parcela = dívida / anuidade'],
    ['Juros reais bateria e térmica (15 anos)', 0.075, ''],
    ['Desconto na dívida com Debênture incentivada', 0.15, 'Talento c1a'],
    ['Eficiência da bateria (ciclo)', 0.85, 'Receita merchant e descarga na curva do pato'],
    ['Spread de bateria fora do NE', 0.8, 'Fração do spread'],
    ['CVU térmica ciclo aberto / combinado (R$/MWh)', '520 / 380', 'Despacho merchant'],
    ['Horas de despacho merchant da térmica', 1500, 'Por ano, se PLD de ponta > CVU'],
    ['Despacho extra da térmica contratada', 0.3, 'Fração da margem merchant somada ao contrato'],
    ['Perda máxima por vertimento', 0.6, ''],
    ['Venda de 49% (farm-down)', '0,49 × máx(equity, valor) × 1,05', 'Ação do jogador'],
], inputs=(1,), wraps=(0,2))
r = sec(ws, r, 'Receita e custo por tecnologia (por ano)')
r = table(ws, r, ['Tecnologia', 'Receita', 'Custos', 'Detalhes'], [
    ['Solar', 'MW × FC × 8.760 × (1 − perda) × PPA', 'O&M 0,05 × MW + tributos + parcela da dívida', 'Perda = vertimento × f × 1,25. Com bateria híbrida: perda × máx(0,35; 1 − 1,2 × MW bateria / MW solar) e + 60% da receita merchant da bateria (O&M +0,25/MW)'],
    ['Eólica', 'MW × FC × 8.760 × (1 − perda) × PPA', 'O&M 0,11 × MW + tributos + dívida', 'Perda = vertimento × f × 0,85. Solar híbrida: FC solar da barra, perda × 0,8, O&M +0,05/MW'],
    ['Bateria', 'Contrato: preço × MW × disponibilidade. Merchant: MW × 365 × horas × 0,85 × spread', 'O&M 0,30 × MW (ou o custo do minigame) + tributos + dívida', '+ ancilares: grid-forming 0,12, talento 0,10, evento 0,05 (R$ mi/MW.ano). 6 h com contrato: + metade do merchant de 2 h'],
    ['Térmica', 'Contrato: preço × MW + 30% da margem de despacho. Merchant: 1.500 h × (PLD ponta − CVU)', 'Custo fixo 1,20 × MW (−25% Gás competitivo, +0,05 biometano) + carbono + tributos + dívida', 'Carbono = 1,25 kt/MW.ano × (0,62 ciclo combinado) × (0,8 biometano) × preço. Embargo: receita −50%'],
], wraps=(1,2,3))
r = sec(ws, r, 'Calculadora de carta (mesma conta do VPL mostrado no jogo, simplificada)')
r0 = r
r = kv(ws, r, [
    ('Potência', 200, 'MW', ''),
    ('Fator de capacidade', 0.29, '', 'Solar: GHI × 0,047'),
    ('CAPEX', 3.2, 'R$ mi/MW', ''),
    ('PPA', 175, 'R$/MWh', ''),
    ('Perda por vertimento', 0.07, '', 'vertimento × f × 1,25'),
    ('O&M', 0.05, 'R$ mi/MW.ano', ''),
    ('Juros da dívida', 0.06, '', ''),
    ('Prazo da dívida', 20, 'anos', ''),
    ('Vida útil', 30, 'anos', ''),
    ('Obra', 2, 'semestres', ''),
    ('Equity', 0.25, '', ''),
])
b = lambda i: f'$B${r0+i}'
outs = [
    ('CAPEX total', f'={b(0)}*{b(2)}', 'R$ mi'),
    ('Seu equity', f'=B{r}*{b(10)}', 'R$ mi'),
    ('Energia vendida', f'={b(0)}*{b(1)}*8760*(1-{b(4)})/1000', 'GWh/ano'),
    ('Receita', f'=B{r+2}*{b(3)}/1000', 'R$ mi/ano'),
    ('O&M + tributos', f'={b(5)}*{b(0)}+0.09*B{r+3}', 'R$ mi/ano'),
    ('Parcela da dívida', f'=PMT({b(6)},{b(7)},-(B{r}-B{r+1}))', 'R$ mi/ano'),
    ('Caixa para o acionista', f'=B{r+3}-B{r+4}-B{r+5}', 'R$ mi/ano'),
    ('VPL (10%)', f'=(-B{r+1}*(1.1)^({b(9)}/2)+PV(0.1,{b(7)},-B{r+6})+PV(0.1,{b(8)}-{b(7)},-(B{r+6}+B{r+5}))/(1.1)^{b(7)})/(1.1)^({b(9)}/2)', 'R$ mi'),
]
for i, (lab, f, u) in enumerate(outs):
    ws.cell(r+i, 1, lab); ws.cell(r+i, 2, f).number_format = '0.0'; ws.cell(r+i, 3, u)
widths(ws, {'A': 44, 'B': 34, 'C': 40, 'D': 60})

# ======================= 13. Melhorias =======================
ws = sheet('Melhorias')
mel = {'hyb': ('Hibridizar com bateria', 2.7, 'Bateria = 50% da potência na mesma conexão (sem margem). Reduz perda por vertimento e ganha arbitragem', 'Sim (não com Mestre da hibridização, que também dá −40%)'),
       'trk': ('Tracker + bifacial', 0.35, 'FC × 1,12 (×1,18 com Repotenciação total)', 'Sim'),
       'hys': ('Hibridizar com solar', 1.98, 'Solar = 60% da potência eólica na mesma conexão', 'Sim (não com Mestre da hibridização)'),
       'rep': ('Repowering', 0.9, 'FC × 1,10 (×1,15 com Repotenciação total)', 'Sim'),
       'h6': ('Augmentation para 6 h', 1.6, 'Energia +50%: merchant 6 h, firmeza 1,05', 'Sim'),
       'gf': ('Inversor grid-forming', 0.25, '+R$ 120 mil/MW.ano; firmeza ×1,05', 'Sim'),
       'cc': ('Fechar ciclo combinado', 1.6, 'CO₂ ×0,62; CVU 520 → 380', 'Sim'),
       'bio': ('Blend biometano/H₂', 0.3, 'CO₂ ×0,8; custo fixo +R$ 50 mil/MW.ano', 'Sim')}
tn = {'solar': 'Solar', 'wind': 'Eólica', 'bess': 'Bateria', 'gas': 'Térmica'}
rows = []
for tech, ups in P['UPS'].items():
    for u in ups:
        m = mel[u['k']]; rr = len(rows) + 2
        rows.append([tn[tech], u['k'], m[0], m[1], f'=D{rr}*0.25', m[2], m[3]])
r = table(ws, 1, ['Tecnologia', 'Código', 'Melhoria', 'CAPEX (R$ mi por MW da usina)', 'Equity por MW (25%)', 'Efeito', 'Gasta ação?'], rows, inputs=(3,), wraps=(5,6), fmts={3:'0.00',4:'0.00'})
ws.cell(r, 1, 'CAPEX das melhorias também passa pelos multiplicadores (BNDES, Pipeline premium, câmbio). 75% vira dívida da usina.')
widths(ws, {'A': 11, 'B': 8, 'C': 26, 'D': 14, 'E': 12, 'F': 58, 'G': 32})

# ======================= 14. Talentos =======================
ws = sheet('Talentos')
r = title(ws, 1, 'Árvore de talentos', 'Em cada nível escolha um de dois; o outro fica bloqueado. O nível exige o anterior do mesmo ramo.')
code = {'d1a': 'makeCard, dealCards', 'd1b': 'makeCard, dealCards', 'd2a': 'G.free (+25% da margem original)', 'd2b': 'upgrade, upgradeCost', 'd3a': 'Ações por semestre', 'd3b': 'cardProject (obra −1)', 'd4a': 'upgrade (efeito ×1,5)', 'd4b': 'dealCards, capexMult',
        'm1a': 'makeCard (PPA)', 'm1b': 'yearFlows (merchant ×1,25)', 'm2a': 'LRCAP (lance ×0,92 na classificação)', 'm2b': 'Mostra G.nextEvent', 'm3a': 'yearFlows / minigame (+0,10)', 'm3b': 'LRCAP (preço vencido ×1,10)', 'm4a': 'yearFlows (+R$ 25/MWh)', 'm4b': 'yearFlows (custo fixo ×0,75)',
        'c1a': 'debtMult (×0,85)', 'c1b': 'capexMult (×0,92)', 'c2a': 'semFlows (+20/sem)', 'c2b': 'eqShare (18%)', 'c3a': 'capexMult ignora câmbio', 'c3b': 'Evento atraso anulado', 'c4a': 'G.cash +1.200', 'c4b': 'Pontuação ×1,2'}
rows = []
for b_ in P['TREE']:
    for i, tier in enumerate(b_['tiers']):
        for j, o in enumerate(tier):
            rows.append([b_['n'], i+1, P['TIER_COST'][i], 'A' if j == 0 else 'B', o['id'], o['n'], o['e'], code[o['id']]])
r = table(ws, r, ['Ramo', 'Nível', 'Custo (pontos)', 'Opção', 'Código', 'Talento', 'Efeito', 'Onde age no código'], rows, inputs=(2,), wraps=(6,7))
r = sec(ws, r, 'Orçamento de pontos')
r = kv(ws, r, [
    ('Pontos iniciais', 1, '', ''),
    ('Pontos por semestre', 1, '', 'Ganha no fim de cada um dos 15 semestres'),
    ('Pontos por LRCAP vencido', 1, '', ''),
    ('LRCAPs vencidos (suposição)', 2, '', ''),
    ('Total de pontos na partida', f'=B{r}+15*B{r+1}+B{r+2}*B{r+3}', '', ''),
    ('Custo de um ramo completo', '=SUMIFS(C:C,A:A,"Desenvolvimento",D:D,"A")', '', 'Níveis 1+2+3+3'),
    ('Ramos completos possíveis', f'=B{r+4}/B{r+5}', '', 'Não dá para completar os três (27 pontos)'),
])
widths(ws, {'A': 22, 'B': 8, 'C': 10, 'D': 8, 'E': 8, 'F': 26, 'G': 56, 'H': 34})

# ======================= 15. LRCAP =======================
ws = sheet('LRCAP')
r = title(ws, 1, 'Leilões de reserva de capacidade', 'Em dezembro (2º semestre): baterias nos anos ímpares, térmicas nos pares.')
ws.cell(3, 1, 'Teto baterias (R$ mil/MW.ano)'); ws.cell(4, 1, 'Teto bateria'); ws.cell(4, 3, 1580).font = INP; ws.cell(4, 2, 'baterias')
ws.cell(5, 1, 'Teto térmica'); ws.cell(5, 3, 2500).font = INP; ws.cell(5, 2, 'potência')
ws.cell(3, 3, 'R$ mil/MW.ano')
r = 7
r = sec(ws, r, 'Calendário')
rows = []
for y, v in P['LR'].items():
    rr = r + 1 + len(rows)
    rows.append([int(y), 'Baterias' if v['type'] == 'bess' else 'Potência (térmicas)', v['d'], 'Minigame completo' if v['type'] == 'bess' else 'Lance simples contra corte sorteado',
                 f'=IF(B{rr}="Baterias",ROUND({v["d"]}/150*(2.3+0.3*0),0),"—")'])
r = table(ws, r, ['Ano', 'Leilão', 'Demanda (MW)', 'Formato', 'Rivais (Normal)'], rows, inputs=(2,))
r = sec(ws, r, 'Térmicas: preço de corte sorteado')
for t in ['Corte = teto × (1 − U(deságio mín., deságio máx.) × 0,6), com o deságio do nível (aba Níveis). Ex.: Normal entre R$ 2.200 e 2.380.',
          'Você vence se lance × (0,92 com Sinal locacional) ≤ corte. Recebe o próprio lance (× 1,10 com Contratos de potência) por 15 anos e +1 ponto.']:
    ws.cell(r, 1, t); r += 1
r += 1
r = sec(ws, r, 'Baterias: minigame (engenharia)')
r = table(ws, r, ['Parâmetro', 'Valor', 'Unidade', 'Como age'], [
    ['Energia por contêiner', 5, 'MWh', ''],
    ['Custo do bloco DC', 0.95, 'R$ mi/MWh', '× G.cellDisc × multiplicadores de CAPEX'],
    ['Custo de PCS + BOP', 0.85, 'R$ mi/MW', ''],
    ['Eficiência de descarga (RTE de um lado)', 0.92, '', 'Contêineres mínimos = MW × 4 / 0,92 / 5'],
    ['Degradação', 0.022, 'ao ano', 'SOH = máx(0,55; 1 − 0,022 × idade)'],
    ['Queda do preço das células', 0.05, 'ao ano', 'Barateia o augmentation dos anos 5 e 10'],
    ['Custo de conexão da barra', '22 a 62', 'R$ mi', 'Sorteado por barra na partida'],
    ['TUST', 'base ± 1,1', 'R$/kW.mês', 'Custo anual = TUST × 0,012 × MW'],
    ['O&M', '0,025 × MW + 0,8% do CAPEX', 'R$ mi/ano', ''],
    ['Multa por falta de energia', 1.5, '× indisponibilidade', 'Receita × (1 − 1,5 × (1 − energia útil / exigida))'],
    ['Valor residual no ano 15', 0.08, 'do CAPEX', ''],
    ['Obra até o início do contrato', 1, 'ano', 'Fluxos descontados um ano a mais'],
    ['Lance de VPL zero', 'busca binária', 'R$ mil/MW.ano', 'Mostrado como "VPL zero"; linha vermelha na curva de oferta'],
], inputs=(1,), wraps=(3,), fmts={4:None})
r = sec(ws, r, 'Baterias: rivais')
r = table(ws, r, ['Regra', 'Valor'], [
    ['Quantidade', 'arredonda(demanda / 150 × (2,3 + 0,3 × nível)); nível 0 Normal, 1 Difícil, 2 Brutal'],
    ['Barra de cada rival', 'Sorteio entre barras com margem ≥ 50 MW, peso 3 com β 0,9 e 1 sem'],
    ['Potência', 'Uniforme entre 50 MW e mín(250, margem), arredondada a 10'],
    ['Piso (preço mínimo)', 'VPL zero do próprio projeto (sobra 4% a 14%, augmentation 5–12% e 6–14%) × U(0,93; 1,07) × (1 − 0,035 × nível)'],
    ['Lance inicial', 'mín(teto, piso × U(1,05; 1,16))'],
], wraps=(1,))
r = sec(ws, r, 'Baterias: etapas do leilão')
r = table(ws, r, ['Etapa', 'Regra'], [
    ['Classificação', 'Preço × β (0,9 nos estados com bônus) × 0,92 se você tem Sinal locacional; empate pelo menor MW'],
    ['Etapa inicial', 'Em ordem de preço, cada lance ocupa margem da barra e da subárea (75% da soma das barras). Quem não cabe sai'],
    ['Classificação contínua', 'Atende até completar a demanda. Se sobram ≥ 30 MW e o lance não cabe inteiro, é a marginal; sobra < 30 MW fica atendida inteira'],
    ['Preço corrente', 'Preço (com β) da última oferta atendida ou marginal; se a demanda não fecha, é o teto'],
    ['Rodada dos rivais', 'Não atendidos (e marginais com 50% de chance) baixam para (corrente − U(5, 25)) / β, nunca abaixo do piso; decremento mínimo R$ 5'],
    ['Sua rodada', 'Novo lance ≤ seu lance − 5, ou manter'],
    ['Fim', 'Rodada sem lances, ou 15 rodadas'],
    ['Ratificação', 'Se você é a marginal: aceita a parte que cabe (contêineres reduzidos na mesma proporção) ou sai'],
    ['Pagamento', 'Cada vencedor recebe o próprio lance (× 1,10 com Contratos de potência)'],
    ['Vitória', 'Paga o equity (CAPEX × 25%), cria a bateria em obra (2 semestres) com contrato de 15 anos, ocupa a margem, +1 ponto de talento'],
    ['Sem caixa para o equity', 'Perde a garantia: −R$ 0,06 mi/MW'],
    ['Derrota', 'Custo de desenvolvimento −R$ 2 mi'],
    ['Efeito no sistema', 'MW não vencidos por você vão para rivais: 85% na reserva e 60% como baterias no NE, 4 semestres depois'],
], wraps=(1,))
widths(ws, {'A': 30, 'B': 22, 'C': 16, 'D': 46, 'E': 14})

# ======================= 16. Fim e pontuação =======================
ws = sheet('Fim e pontuação')
r = title(ws, 1, 'Tempo, fim de jogo e pontuação')
r0 = r
r = kv(ws, r, [
    ('Duração de um semestre em 1×', 40, 's', ''),
    ('Semestres', 16, '', '2027 a 2034'),
    ('Partida em 1×', f'=B{r0}*B{r0+1}/60', 'min', 'Sem contar pausas e leilões'),
    ('Partida em 2×', f'=B{r0+2}/2', 'min', ''),
    ('Partida em 3×', f'=B{r0+2}/3', 'min', ''),
])
r = sec(ws, r, 'Condições de fim')
r = table(ws, r, ['Condição', 'Gatilho', 'Resultado'], [
    ['Moratória das renováveis', 'Medidor de vertimento ≥ 100% (22% de vertimento no ano)', 'Derrota'],
    ['Apagão na ponta', 'Risco de apagão ≥ 100% (margem de reserva ≤ −5 GW)', 'Derrota'],
    ['Default', 'Caixa < −R$ 300 mi no fim de um semestre', 'Derrota'],
    ['Tempo', 'Fim do 2º semestre de 2034', 'Vitória se frota em operação ≥ meta do nível'],
], wraps=(1,))
r = sec(ws, r, 'Pontuação')
for t in ['Patrimônio = caixa + soma do valor dos ativos (VPL a 10% do fluxo restante de cada usina, com contrato e depois merchant).',
          'Pontuação = patrimônio × 0,9 se alerta ESG × 1,2 com IPO no Novo Mercado × multiplicador do nível; × 0,5 se a missão não foi cumprida.',
          'Recorde salvo por nível no navegador, só em vitórias.']:
    ws.cell(r, 1, t); r += 1
r += 1
r = sec(ws, r, 'Coroas e medalhas')
r = table(ws, r, ['Tipo', 'Nome', 'Como ganha'], [
    ['Coroa', 'Meta de GW', 'Vencer a partida'], ['Coroa', 'Pato sob controle', 'Medidor de vertimento sempre < 70%'], ['Coroa', 'Sistema seguro', 'Risco de apagão sempre < 80%'],
    ['Medalha', 'Matriz completa', 'Operar as 4 tecnologias'], ['Medalha', 'LRCAPs vencidos', '2 ou mais'], ['Medalha', 'Portfólio limpo', 'Emissões < 0,3 Mt/ano'],
    ['Medalha', 'Hibridizou', 'Ao menos uma usina híbrida'], ['Medalha', 'Pato sob controle', 'Medidor de vertimento sempre < 70%'],
], wraps=(2,))
widths(ws, {'A': 34, 'B': 44, 'C': 46, 'D': 30})

for w in wb.worksheets:
    w.sheet_view.showGridLines = True
os.makedirs(os.path.join(HERE,'..','..','dist'),exist_ok=True)
wb.save(os.path.join(HERE,'..','..','dist','margem_planilha_mestre.xlsx'))
print('dist/margem_planilha_mestre.xlsx gerada')
print('ok', [w.title for w in wb.worksheets])
