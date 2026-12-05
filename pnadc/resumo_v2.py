"""Imprime os números principais de resultados/pnadc_v2.json (conferência rápida). Uso: python3 resumo_v2.py <json>"""
import json
import sys

r = json.load(open(sys.argv[1], encoding='utf8'))
f = lambda e, d=2: f"{e['est']:.{d}f} [{e['ic95'][0]:.{d}f}; {e['ic95'][1]:.{d}f}]"
print('n', r['n'])
for v, e in r['brasil'].items():
    print(f"{v}: {e['2023']['est']:.2f} -> {e['2024']['est']:.2f}  dif {e['dif']:.2f} [{e['ic95'][0]:.2f}; {e['ic95'][1]:.2f}]")
print('renda real média', round(r['renda_real_media']['2023']['est']), '->', round(r['renda_real_media']['2024']['est']),
      'mediana', r['renda_real_mediana'], 'BF', round(r['bf_cobertura']['2023']['est'], 1), '->', round(r['bf_cobertura']['2024']['est'], 1))
for v, k in r['kitagawa_decis_reais'].items():
    print(f"Kitagawa {v}: dentro {k['dentro']:.2f} ±{1.96*k['dentro_ep']:.2f}  composição {k['composicao']:.2f} ±{1.96*k['composicao_ep']:.2f}")
for v, d in r['dfl'].items():
    for p in d['passos']:
        print(f"DFL {v} {p['conjunto']:35s} explicado {f(p['explicado'])}  % {f(p['pct_explicado'],1)}")
for v, u in r['uf'].items():
    m = u['meta']
    print(f"UF {v}: Q={m['Q']:.1f} p={m['Q_p']:.4f} I2={100*m['I2']:.0f}% tau={m['tau_REML']:.2f} mu={m['mu']:.2f} pred={[round(x,2) for x in m['predicao95']]}")
    print('   metareg nivel23', round(u['metareg_nivel_2023']['inclinacao'], 3), [round(x, 3) for x in u['metareg_nivel_2023']['inclinacao_ic95']],
          ' renda', round(u['metareg_var_renda_real_pct']['inclinacao'], 3), [round(x, 3) for x in u['metareg_var_renda_real_pct']['inclinacao_ic95']])
    sig = sorted([(k, round(e['dif'], 1), round(e['eb'], 1)) for k, e in u['por_uf'].items() if e['p_holm'] < 0.05], key=lambda x: x[1])
    print('   Holm sig', sig)
for k, e in r['desigualdade'].items():
    print(f"{k}: SII 2023 {f(e['SII']['2023'],1)} 2024 {f(e['SII']['2024'],1)} dif {e['SII']['dif']:.1f} [{e['SII']['ic95'][0]:.1f};{e['SII']['ic95'][1]:.1f}] | RII {f(e['RII']['2023'])} -> {f(e['RII']['2024'])} razão {f(e['RII']['razao_2024_2023'])}")
for k, e in r['itens_dif'].items():
    print(f"{k} {e['bloco']:8s} prev {e['prev2023']['est']:5.1f}->{e['prev2024']['est']:5.1f}  OR_MH {e['or_mh']:.2f} [{e['or_ic95'][0]:.2f};{e['or_ic95'][1]:.2f}] delta {e['delta_ets']:.2f}")
pn = r['painel']
print('painel', pn['selecao'])
for k, e in pn['taxas'].items():
    print(f"  {k}: {f(e,1)}")
print('  transição (linha 2023 -> colunas 2024, %):')
for i, lin in pn['transicao'].items():
    print('   ', i, [round(lin[j]['est'], 1) for j in ['1', '2', '3', '4']])
for nome, m in pn['modelos'].items():
    print(' modelo', nome, 'n', m['n'])
    for k, e in m.items():
        if isinstance(e, dict) and 'rr' in e:
            print(f"    {k:28s} RR {e['rr']:.2f} [{e['ic95'][0]:.2f};{e['ic95'][1]:.2f}] p={e['p']:.3f}")
print(' distribuição das mudanças entre famílias em IA 2023:', pn['distribuicao_mudancas_IA2023'])
