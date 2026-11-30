"""Figuras do artigo PNAD Contínua 2023-2024. Uso: python3 -I figuras_pnadc.py <resultados.json> <pasta_saida>"""
import json
import sys

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402

r = json.load(open(sys.argv[1], encoding='utf8'))
out = sys.argv[2]
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9})
AZUL, CINZA, OCRE = '#2F5D8A', '#9AA3AD', '#B4833B'
br = lambda v, n=1: f'{v:.{n}f}'.replace('.', ',')

# Figura 1: mudança da IA total por UF, IC95%, destaque para Holm < 0,05
u = r['grupos']['uf']
lin = sorted(u.items(), key=lambda kv: kv[1]['ia']['dif'], reverse=True)
fig, ax = plt.subplots(figsize=(6.3, 7.2), dpi=200)
for i, (k, e) in enumerate(lin):
    s = e['ia']
    cor = AZUL if s['p_holm'] < 0.05 else CINZA
    ax.plot(s['ic95'], [i, i], color=cor, lw=1.6)
    ax.plot(s['dif'], i, 'o', color=cor, ms=4.5)
b = r['brasil']['ia']
ax.axvline(0, color='black', lw=0.8)
ax.axvline(b['dif'], color=OCRE, lw=1, ls='--')
ax.text(b['dif'] - 0.3, -1.2, 'Brasil ' + br(b['dif']), color=OCRE, ha='right', va='center', fontsize=8)
ax.set_ylim(-1.8, len(lin) - 0.4)
ax.set_yticks(range(len(lin)), [k for k, _ in lin])
ax.set_xlabel('Diferença 2024 menos 2023 (pontos percentuais), IC 95%')
ax.set_title('Insegurança alimentar total: mudança por UF\nazul = diferença significativa após correção de Holm', fontsize=9.5, loc='left')
for s in ['top', 'right']:
    ax.spines[s].set_visible(False)
fig.tight_layout()
fig.savefig(f'{out}/fig1_uf.png')

# Figura 2: decomposição por faixa de renda per capita
d = r['decomposicao']['renda']['ia']
ordem = ['Até 1/4 SM', '1/4 a 1/2 SM', '1/2 a 1 SM', '1 a 2 SM', '2 a 3 SM', '3 a 5 SM', 'Mais de 5 SM']
g = d['grupos']
fig, ax = plt.subplots(figsize=(6.3, 3.5), dpi=200)
x = range(len(ordem))
ax.bar([i - 0.2 for i in x], [g[k]['dentro'] for k in ordem], 0.4, color=AZUL, label='Queda dentro da faixa')
ax.bar([i + 0.2 for i in x], [g[k]['composicao'] for k in ordem], 0.4, color=OCRE, label='Mudança no peso da faixa')
ax.axhline(0, color='black', lw=0.8)
ax.set_xticks(list(x), [k.replace(' SM', '\nSM') for k in ordem], fontsize=8)
ax.set_ylabel('Contribuição para a mudança\nnacional (p.p.)')
ax.set_title('Queda da insegurança alimentar total, por faixa de renda per capita\n'
             f"dentro das faixas: {br(d['dentro']['est'], 2)} p.p.; mudança no peso das faixas: {br(d['composicao']['est'], 2)} p.p.",
             fontsize=9, loc='left')
ax.legend(frameon=False, fontsize=8, loc='lower right')
for s in ['top', 'right']:
    ax.spines[s].set_visible(False)
fig.tight_layout()
fig.savefig(f'{out}/fig2_decomposicao_renda.png')
print('ok')
