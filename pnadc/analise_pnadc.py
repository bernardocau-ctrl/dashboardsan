"""Insegurança alimentar na PNAD Contínua 2023 e 2024: prevalências, mudança e decomposição da queda.

Unidade: domicílio (linha da pessoa responsável), peso calibrado V1028. Variância pelos 200 pesos replicados
(bootstrap do IBGE): EP = raiz(soma((t_r - t)^2) / 200). Anos tratados como amostras independentes.

Decomposição da mudança nacional por grupos g (UF, faixa de renda etc.), exata, com barras = média dos dois anos:
  ΔP = Σ_g w̄_g ΔP_g  (dentro dos grupos)  +  Σ_g P̄_g Δw_g  (composição: mudança do peso de cada grupo)
EP de cada termo: variância da parte de 2024 (réplicas de 2024, 2023 fixo) + a de 2023 (réplicas de 2023).

Uso: python3 -I analise_pnadc.py <dom_2023.pkl> <dom_2024.pkl> <saida.json>
"""
import json
import sys
from math import erf, sqrt

import numpy as np
import pandas as pd

REPS = [f'V1028{i:03d}' for i in range(1, 201)]
W = ['V1028'] + REPS
UF_SIGLA = {11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN',
            25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC',
            43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF'}
REGIAO = {1: 'Norte', 2: 'Nordeste', 3: 'Sudeste', 4: 'Sul', 5: 'Centro-Oeste'}


def preparar(d):
    d = d[d['SD17001'].notna()].copy()
    d['ia'] = (d['SD17001'] > 1).astype(float)
    d['ia_mg'] = (d['SD17001'] >= 3).astype(float)
    d['ia_grave'] = (d['SD17001'] == 4).astype(float)
    d['ia_leve'] = (d['SD17001'] == 2).astype(float)
    d['ia_mod'] = (d['SD17001'] == 3).astype(float)
    d['uf'] = d['UF'].map(UF_SIGLA)
    d['regiao'] = (d['UF'] // 10).map(REGIAO)
    d['sexo'] = d['V2007'].map({1: 'Homem', 2: 'Mulher'})
    d['cor_raca'] = d['V2010'].map({1: 'Branca', 2: 'Preta', 4: 'Parda', 3: 'Amarela', 5: 'Indígena'})
    d['idade'] = pd.cut(d['V2009'], [0, 30, 45, 60, 200], right=False, labels=['Até 29', '30 a 44', '45 a 59', '60 ou mais']).astype(str)
    d['crianca5'] = np.where(d['n_menor5'] > 0, 'Com criança <5', 'Sem criança <5')
    d['menor18'] = np.where(d['n_menor18'] > 0, 'Com menor de 18', 'Sem menor de 18')
    d['idoso60'] = np.where(d['n_idoso60'] > 0, 'Com idoso ≥60', 'Sem idoso ≥60')
    d['situacao'] = d['V1022'].map({1: 'Urbana', 2: 'Rural'})
    d['instrucao'] = d['VD3004'].map({1: 'Sem instrução', 2: 'Fundamental incompleto', 3: 'Fundamental completo',
                                      4: 'Médio incompleto', 5: 'Médio completo', 6: 'Superior incompleto', 7: 'Superior completo'})
    d['renda'] = d['VDI5012'].map({1: 'Até 1/4 SM', 2: '1/4 a 1/2 SM', 3: '1/2 a 1 SM', 4: '1 a 2 SM', 5: '2 a 3 SM',
                                   6: '3 a 5 SM', 7: 'Mais de 5 SM'})
    d['capital'] = np.where(d['Capital'].str.strip() != '', 'Capital', 'Fora da capital')
    return d


def props(d, v):
    """Proporção (%) com os 201 pesos (pleno + réplicas)."""
    X = d[W].to_numpy(float)
    return 100 * (d[v].to_numpy(float)[:, None] * X).sum(0) / X.sum(0)


def resumo(t):
    ep = float(np.sqrt(((t[1:] - t[0]) ** 2).sum() / 200))
    return {'est': float(t[0]), 'ep': ep, 'ic95': [float(t[0] - 1.96 * ep), float(t[0] + 1.96 * ep)]}


def pval(z):
    return float(2 * (1 - 0.5 * (1 + erf(abs(z) / sqrt(2)))))


def holm(ps):
    ps = np.asarray(ps, float)
    o = np.argsort(ps)
    out, run = np.empty_like(ps), 0.0
    for k, i in enumerate(o):
        run = max(run, min(1.0, (len(ps) - k) * ps[i]))
        out[i] = run
    return out


def mudanca(a, b, v):
    t23, t24 = props(a, v), props(b, v)
    e23, e24 = resumo(t23), resumo(t24)
    dif = e24['est'] - e23['est']
    ep = sqrt(e23['ep'] ** 2 + e24['ep'] ** 2)
    return {'2023': e23, '2024': e24, 'dif': dif, 'ep': ep, 'ic95': [dif - 1.96 * ep, dif + 1.96 * ep],
            'p': pval(dif / ep), 'n2023': int(len(a)), 'n2024': int(len(b))}


def decompor(a, b, grupo, v):
    """Decomposição exata da mudança nacional em dentro e composição, com EP e contribuição de cada grupo."""
    gs = sorted(set(a[grupo].dropna()) & set(b[grupo].dropna()))

    def partes(d):
        X = d[W].to_numpy(float)
        tot = X.sum(0)
        P, w = [], []
        for g in gs:
            m = (d[grupo] == g).to_numpy()
            Xg = X[m]
            P.append(100 * (d[v].to_numpy(float)[m][:, None] * Xg).sum(0) / Xg.sum(0))
            w.append(Xg.sum(0) / tot)
        return np.array(P), np.array(w)   # grupos x 201

    P3, w3 = partes(a)
    P4, w4 = partes(b)

    def termos(p3, w3_, p4, w4_):
        wb, pb = (w3_ + w4_) / 2, (p3 + p4) / 2
        return (wb * (p4 - p3)), (pb * (w4_ - w3_))

    d0, c0 = termos(P3[:, 0], w3[:, 0], P4[:, 0], w4[:, 0])
    r4 = [termos(P3[:, 0], w3[:, 0], P4[:, r], w4[:, r]) for r in range(1, 201)]
    r3 = [termos(P3[:, r], w3[:, r], P4[:, 0], w4[:, 0]) for r in range(1, 201)]

    def ep(f):
        v4 = sum((f(x) - f((d0, c0))) ** 2 for x in r4) / 200
        v3 = sum((f(x) - f((d0, c0))) ** 2 for x in r3) / 200
        return float(np.sqrt(v4 + v3))

    out = {'dentro': {'est': float(d0.sum()), 'ep': ep(lambda x: x[0].sum())},
           'composicao': {'est': float(c0.sum()), 'ep': ep(lambda x: x[1].sum())},
           'grupos': {}}
    for i, g in enumerate(gs):
        out['grupos'][str(g)] = {'dentro': float(d0[i]), 'dentro_ep': ep(lambda x, i=i: x[0][i]),
                                 'composicao': float(c0[i]), 'peso_2023': float(w3[i, 0]), 'peso_2024': float(w4[i, 0]),
                                 'P2023': float(P3[i, 0]), 'P2024': float(P4[i, 0])}
    for k in ['dentro', 'composicao']:
        e = out[k]
        e['ic95'] = [e['est'] - 1.96 * e['ep'], e['est'] + 1.96 * e['ep']]
    return out


def main(p23, p24, saida):
    a, b = preparar(pd.read_pickle(p23)), preparar(pd.read_pickle(p24))
    res = {'n': {'2023': int(len(a)), '2024': int(len(b))}, 'brasil': {}, 'grupos': {}, 'decomposicao': {}}
    for v in ['ia', 'ia_leve', 'ia_mod', 'ia_grave', 'ia_mg']:
        res['brasil'][v] = mudanca(a, b, v)
    marcadores = ['regiao', 'uf', 'sexo', 'cor_raca', 'idade', 'crianca5', 'menor18', 'idoso60', 'situacao', 'capital',
                  'instrucao', 'renda']
    for g in marcadores:
        res['grupos'][g] = {}
        for c in sorted(set(a[g].dropna()) & set(b[g].dropna())):
            sa, sb = a[a[g] == c], b[b[g] == c]
            if min(len(sa), len(sb)) >= 30:
                res['grupos'][g][str(c)] = {v: mudanca(sa, sb, v) for v in ['ia', 'ia_mg']}
    for v in ['ia', 'ia_mg']:   # Holm nas 27 UFs
        ks = list(res['grupos']['uf'])
        for k, pa in zip(ks, holm([res['grupos']['uf'][k][v]['p'] for k in ks])):
            res['grupos']['uf'][k][v]['p_holm'] = float(pa)
    for g in ['uf', 'renda', 'regiao', 'cor_raca']:
        res['decomposicao'][g] = {v: decompor(a, b, g, v) for v in ['ia', 'ia_mg']}
    with open(saida, 'w', encoding='utf8') as f:
        json.dump(res, f, ensure_ascii=False, indent=1)
    return res


if __name__ == '__main__':
    r = main(*sys.argv[1:4])
    for v, e in r['brasil'].items():
        print(f"{v:9s} 2023 {e['2023']['est']:5.2f}  2024 {e['2024']['est']:5.2f}  dif {e['dif']:+.2f} ({e['ic95'][0]:+.2f} a {e['ic95'][1]:+.2f})")
