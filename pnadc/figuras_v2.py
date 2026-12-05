"""Figuras do artigo PNAD Contínua (versão 2). Uso: python3 -I figuras_v2.py <pnadc_v2.json> <pasta_saida>"""
import json
import sys

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402

r = json.load(open(sys.argv[1], encoding='utf8'))
out = sys.argv[2]
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9})
AZUL, CINZA, OCRE, VERDE, VERM = '#2F5D8A', '#9AA3AD', '#B4833B', '#4E7D5B', '#A23B3B'
br = lambda v, n=1: f'{v:.{n}f}'.replace('.', ',')
limpa = lambda ax: [ax.spines[s].set_visible(False) for s in ('top', 'right')]

# Figura 1: decomposição da queda (Kitagawa por décimos reais; DFL por blocos acumulados)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(7.2, 3.4), dpi=200, gridspec_kw={'width_ratios': [1.5, 1]})
k = r['kitagawa_decis_reais']['ia']['grupos']
dec = [str(i) for i in range(1, 11)]
x = np.arange(10)
a1.bar(x - 0.2, [k[d]['dentro'] for d in dec], 0.4, color=AZUL, label='Mudança dentro do décimo')
a1.bar(x + 0.2, [k[d]['composicao'] for d in dec], 0.4, color=OCRE, label='Mudança do peso do décimo')
a1.axhline(0, color='black', lw=0.7)
a1.set_xticks(x, [f'D{d}' for d in dec])
a1.set_xlabel('Décimos de renda per capita real (limites de 2023)')
a1.set_ylabel('Contribuição para a variação nacional (p.p.)')
kt = r['kitagawa_decis_reais']['ia']
a1.set_title(f"A. Kitagawa: dentro {br(kt['dentro'], 2)}; composição {br(kt['composicao'], 2)}", loc='left', fontsize=9)
a1.legend(frameon=False, fontsize=7.5, loc='lower right')
limpa(a1)
ps = r['dfl']['ia']['passos']
rot = ['Renda real', '+ demografia', '+ trabalho', '+ programas']
y = np.arange(len(ps))[::-1]
for yi, p_ in zip(y, ps):
    e = p_['pct_explicado']
    a2.plot(e['ic95'], [yi, yi], color=AZUL, lw=1.6)
    a2.plot(e['est'], yi, 'o', color=AZUL, ms=5)
    a2.text(e['ic95'][1] + 1.5, yi, br(e['est'], 0) + '%', va='center', fontsize=8)
a2.set_yticks(y, rot)
a2.set_xlim(0, 70)
a2.set_xlabel('% da queda explicada')
a2.set_title('B. Reponderação DFL (IC 95%)', loc='left', fontsize=9)
limpa(a2)
fig.tight_layout()
fig.savefig(f'{out}/fig1_decomposicao.png')

# Figura 2: UFs, estimativas diretas e de Bayes empírico, com intervalo de predição
u = r['uf']['ia']
pu = u['por_uf']
ordem = sorted(pu, key=lambda s: pu[s]['eb'])
fig, ax = plt.subplots(figsize=(6.3, 7.4), dpi=200)
for i, s in enumerate(ordem):
    e = pu[s]
    ax.plot(e['ic95'], [i + 0.15] * 2, color=CINZA, lw=1.2)
    ax.plot(e['dif'], i + 0.15, 'o', mfc='white', mec=CINZA, ms=4)
    lo, hi = e['eb'] - 1.96 * e['eb_ep'], e['eb'] + 1.96 * e['eb_ep']
    cor = AZUL if e['p_holm'] < 0.05 else '#6F8FB0'
    ax.plot([lo, hi], [i - 0.15] * 2, color=cor, lw=1.8)
    ax.plot(e['eb'], i - 0.15, 'o', color=cor, ms=4.5)
m = u['meta']
ax.axvspan(m['predicao95'][0], m['predicao95'][1], color='#E9EEF4', zorder=0)
ax.axvline(m['mu'], color=OCRE, lw=1, ls='--')
ax.axvline(0, color='black', lw=0.7)
ax.set_yticks(range(len(ordem)), ordem)
ax.set_ylim(-1, len(ordem))
ax.set_xlabel('Diferença 2024 menos 2023 (pontos percentuais)')
ax.set_title('Mudança da insegurança alimentar total por UF\n'
             f"cinza: estimativa direta; azul: Bayes empírico (escuro = Holm < 0,05); faixa: predição 95%\n"
             f"I² = {br(100 * m['I2'], 0)}%, τ = {br(m['tau_REML'], 1)} p.p., Q = {br(m['Q'], 0)} (p < 0,001)",
             loc='left', fontsize=8.5)
limpa(ax)
fig.tight_layout()
fig.savefig(f'{out}/fig2_ufs.png')

# Figura 3: painel, destino em 2024 segundo a situação em 2023
t = r['painel']['transicao']
niv = ['Segurança', 'IA leve', 'IA moderada', 'IA grave']
cores = [VERDE, '#D9B44A', OCRE, VERM]
fig, ax = plt.subplots(figsize=(6.3, 3.0), dpi=200)
for i, ini in enumerate(['1', '2', '3', '4']):
    left = 0
    for j, fim in enumerate(['1', '2', '3', '4']):
        v = t[ini][fim]['est']
        ax.barh(3 - i, v, left=left, color=cores[j], edgecolor='white', lw=0.6)
        if v >= 6:
            ax.text(left + v / 2, 3 - i, br(v, 0), ha='center', va='center', color='white', fontsize=8, fontweight='bold')
        left += v
ax.set_yticks([3, 2, 1, 0], [f'{n} em 2023' for n in niv])
ax.set_xlim(0, 100)
ax.set_xlabel('Situação em 2024 (% das famílias de cada linha)')
handles = [plt.Rectangle((0, 0), 1, 1, color=c) for c in cores]
ax.legend(handles, niv, ncol=4, frameon=False, fontsize=7.5, loc='upper center', bbox_to_anchor=(0.45, -0.25))
s = r['painel']['sensibilidade_saida']
ax.set_title(f"Mesmas famílias no 4º trimestre de 2023 e de 2024 (n = {r['painel']['selecao']['n_painel']:,})".replace(',', '.') +
             f"\nsaída da IA: {br(s['observada'], 0)}% observada; {br(s['corrigida_vies_2024'], 0)}% a {br(s['corrigida_vies_medio'], 0)}% corrigida pelo viés da 5ª entrevista",
             loc='left', fontsize=8.5)
limpa(ax)
fig.tight_layout()
fig.savefig(f'{out}/fig3_transicoes.png')
print('ok')
