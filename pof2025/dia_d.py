"""Dia D da EBIA na POF 2024-2025: roda todo o plano pré-registrado assim que o IBGE liberar o módulo.

Passos (cada um falha com mensagem clara se algo não bater):
  1. Lê do programa de leitura R do IBGE o layout de CONDICOES_VIDA (fwf_widths).
  2. Acha no dicionário as 14 perguntas da EBIA ("Nos últimos três meses ..."), na ordem.
  3. Classifica cada unidade de consumo (ebia.classificar) e junta à base de famílias (base_uc.pkl).
  4. Estima, com os 200 pesos bootstrap: níveis de IA no Brasil, regiões, UFs e nos 9 fatores do painel;
     Engel, gasto com alimentação per capita, % fora do domicílio e % com Bolsa Família por nível de IA.
  5. Compara com a POF 2017-2018 (Taylor, ebia.validar): diferenças com IC95% e Holm nas UFs.
  6. Grava resultados/ebia_diaD.json.

Uso:
  python3 -I dia_d.py <Dados.zip 2024-2025 com CONDICOES_VIDA> <Leitura R 2024-2025> <Dicionario 2024-2025.xls>
                      <base_uc.pkl> <pasta POF 2017-2018 com CONDICOES_VIDA.txt e MORADOR.txt> <saida.json>
"""
import io
import json
import os
import re
import sys
import zipfile

import numpy as np
import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ebia import NIVEIS, classificar, validar  # noqa: E402
from estimativas import diferenca, estimar  # noqa: E402
from leitura import CHAVE_UC, ler  # noqa: E402

FATORES = ['sexo', 'idade_ref', 'crianca5', 'idoso60', 'tam_dom', 'sit_dom', 'capital', 'faixa_renda', 'ocupacao']


def layout_r(script, arquivo='CONDICOES_VIDA'):
    """Larguras e nomes do bloco read_fwf(... fwf_widths(widths = c(...), col_names = c(...))) do IBGE."""
    txt = open(script, encoding='latin1').read()
    m = re.search(arquivo + r'\s*=\s*read_fwf\((.*?)\)\s*,\s*col_types', txt, re.S)
    if not m:
        raise SystemExit(f'{arquivo} não está no programa de leitura: o IBGE ainda não liberou o módulo?')
    bloco = m.group(1)
    larg = [int(x) for x in re.findall(r'\d+', re.search(r'widths\s*=\s*c\((.*?)\)', bloco, re.S).group(1))]
    nomes = re.findall(r'"([^"]+)"', re.search(r'col_names\s*=\s*c\((.*?)\)', bloco, re.S).group(1))
    if len(larg) != len(nomes):
        raise SystemExit(f'layout inconsistente: {len(larg)} larguras e {len(nomes)} nomes')
    return larg, nomes


def itens_dicionario(xls):
    """Os 14 códigos da EBIA, na ordem do questionário: 8 gerais e 6 de menores de 18 anos."""
    abas = pd.read_excel(xls, sheet_name=None, header=None)
    aba = next((v for k, v in abas.items() if 'condi' in k.lower() and 'vida' in k.lower()), None)
    if aba is None:
        raise SystemExit('dicionário sem a aba de Condições de Vida')
    cod = []
    for _, r in aba.fillna('').astype(str).iterrows():
        cel = [c.strip() for c in r]
        for j, c in enumerate(cel):
            if c.lower().startswith('nos últimos três meses') and j > 0 and re.fullmatch(r'V\w+', cel[j - 1]):
                cod.append(cel[j - 1])
    if len(cod) != 14:
        raise SystemExit(f'esperava 14 perguntas da EBIA no dicionário, achei {len(cod)}: {cod}')
    return {'gerais': cod[:8], 'menores': cod[8:]}


def ler_cv(zip_dados, larg, nomes):
    with zipfile.ZipFile(zip_dados) as z:
        nome = next(n for n in z.namelist() if n.upper().endswith('CONDICOES_VIDA.TXT'))
        raw = z.read(nome).decode('latin1')
    return pd.read_fwf(io.StringIO(raw), widths=larg, names=nomes, header=None)


def holm(p):
    p = np.asarray(p, float)
    o = np.argsort(p)
    adj = np.empty_like(p)
    m = len(p)
    run = 0.0
    for k, i in enumerate(o):
        run = max(run, min(1.0, (m - k) * p[i]))
        adj[i] = run
    return adj


def p_normal(z):
    from math import erf, sqrt
    return float(2 * (1 - 0.5 * (1 + erf(abs(z) / sqrt(2)))))


def rodar(zip_dados, script_r, dicionario, base_pkl, pasta_2018, saida, zip_mor=None):
    larg, nomes = layout_r(script_r)
    itens = itens_dicionario(dicionario)
    cv = ler_cv(zip_dados, larg, nomes)
    mor = ler('MORADOR', zip_mor or zip_dados, None)
    menor = mor.assign(m=mor['V010303'] < 18).groupby(CHAVE_UC)['m'].any().rename('tem_menor').reset_index()
    cv = cv.merge(menor, on=CHAVE_UC, how='left')
    cv['tem_menor'] = cv['tem_menor'].fillna(False).astype(bool)
    cv['pont'], cv['nivel'] = classificar(cv, itens, cv['tem_menor'])
    cv = cv.drop_duplicates(CHAVE_UC)

    base = pd.read_pickle(base_pkl).merge(cv[CHAVE_UC + ['pont', 'nivel']], on=CHAVE_UC, how='left')
    sem = int(base['nivel'].isna().sum())
    base = base.dropna(subset=['nivel']).copy()
    for i, nv in enumerate(NIVEIS):
        base[f'n{i}'] = (base['nivel'] == nv).astype(float)
    base['ia'] = (base['nivel'] != NIVEIS[0]).astype(float)
    base['ia_mg'] = base['nivel'].isin(NIVEIS[2:]).astype(float)
    base['alim_pc'] = base['alim_total'] / base['n_moradores'].clip(lower=1)
    base['bf'] = base['recebe_bolsa_familia'].astype(float)

    res = {'itens': itens, 'uc_sem_ebia': sem, 'n_uc': int(len(base)), 'prevalencia': {}, 'orcamento_por_nivel': {}}
    alvos = {f'n{i}': nv for i, nv in enumerate(NIVEIS)} | {'ia': 'IA total', 'ia_mg': 'IA moderada ou grave'}

    def prev(sub):
        return {rot: estimar(sub, 'prop', v) for v, rot in alvos.items()}

    res['prevalencia']['Brasil'] = prev(base)
    for g in ['regiao', 'UF'] + FATORES:
        for c in sorted(base[g].dropna().unique(), key=str):
            sub = base[base[g] == c]
            if len(sub) >= 30:
                res['prevalencia'][f'{g}={c}'] = prev(sub)
    for nv in NIVEIS:
        sub = base[base['nivel'] == nv]
        res['orcamento_por_nivel'][nv] = {
            'engel_desp': estimar(sub, 'razao', 'alim_total', 'despesa_corrente'),
            'alim_pc': estimar(sub, 'media', 'alim_pc'),
            'pct_fora': estimar(sub, 'razao', 'alim_fora', 'alim_total'),
            'pct_bolsa_familia': estimar(sub, 'prop', 'bf')}

    # comparação com 2017-2018 (Brasil, regiões, UFs)
    r18, b18 = validar(pasta_2018)
    from ebia import taylor
    b18['regiao'] = b18['UF'] // 10
    comp = {}
    for nome_, sub25, sub18 in ([('Brasil', base, b18)] +
                                [(f'regiao={r}', base[base['regiao'] == {1: 'N', 2: 'NE', 3: 'SE', 4: 'S', 5: 'CO'}[r]], b18[b18['regiao'] == r]) for r in range(1, 6)] +
                                [(f'UF={u}', base[base['UF'] == u], b18[b18['UF'] == u]) for u in sorted(b18['UF'].unique())]):
        for v in ['ia', 'ia_mg']:
            e25 = estimar(sub25, 'prop', v)
            e18 = taylor(sub18, v)
            d = e25['est'] - 100 * e18['est']
            ep = float(np.sqrt((e25['ep'] or np.nan) ** 2 + (100 * e18['ep']) ** 2))
            comp[f'{nome_}|{v}'] = {'2018': 100 * e18['est'], '2025': e25['est'], 'dif': d, 'ep': ep,
                                    'ic95': [d - 1.96 * ep, d + 1.96 * ep], 'p': p_normal(d / ep)}
    for v in ['ia', 'ia_mg']:
        ks = [k for k in comp if k.startswith('UF=') and k.endswith('|' + v)]
        for k, pa in zip(ks, holm([comp[k]['p'] for k in ks])):
            comp[k]['p_holm'] = float(pa)
    res['mudanca_2018_2025'] = comp

    # H1, H2 e H3 do pré-registro
    hip = {'H1': {v: comp[f'Brasil|{v}'] for v in ['ia', 'ia_mg']}}
    base['nivel_s'] = base['nivel'].astype(str)
    h2 = diferenca(base, 'nivel_s', NIVEIS[0], NIVEIS[3], 'razao', 'alim_total', 'despesa_corrente')
    ordem = [res['orcamento_por_nivel'][nv]['engel_desp']['est'] for nv in NIVEIS]
    hip['H2'] = {'grave_menos_seguranca': h2, 'engel_por_nivel': ordem,
                 'ordem_crescente': bool(all(b_ > a_ for a_, b_ in zip(ordem, ordem[1:])))}
    def mud(regs25, regs18):
        e25 = estimar(base[base['regiao'].isin(regs25)], 'prop', 'ia_mg')
        e18 = taylor(b18[b18['regiao'].isin(regs18)], 'ia_mg')
        return e25['est'] - 100 * e18['est'], e25['ep'] ** 2 + (100 * e18['ep']) ** 2
    dn, vn = mud(['N', 'NE'], [1, 2])
    ds, vs = mud(['S', 'SE'], [3, 4])
    c, ep = dn - ds, float(np.sqrt(vn + vs))
    hip['H3'] = {'dif_N_NE': dn, 'dif_S_SE': ds, 'contraste': c, 'ic95': [c - 1.96 * ep, c + 1.96 * ep]}
    res['hipoteses'] = hip
    with open(saida, 'w', encoding='utf8') as f:
        json.dump(res, f, ensure_ascii=False, indent=1, default=str)
    b = res['prevalencia']['Brasil']
    print(f"UCs com EBIA: {res['n_uc']} (sem EBIA: {sem})")
    for k in ['IA total', 'IA moderada ou grave']:
        print(f"{k}: {b[k]['est']:.2f}% IC95% {b[k]['ic95'][0]:.2f} a {b[k]['ic95'][1]:.2f}")
    print('gravado', saida)
    return res


if __name__ == '__main__':
    if len(sys.argv) < 7:
        raise SystemExit(__doc__)
    rodar(*sys.argv[1:7])
