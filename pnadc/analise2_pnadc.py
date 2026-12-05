"""Insegurança alimentar (IA) na PNAD Contínua 2023-2024: análise completa do artigo (versão 2).

Blocos (todos com erro-padrão pelos 200 pesos replicados bootstrap do IBGE, EP = raiz(soma((t_r - t)^2)/200)):
  1. Prevalências e mudança 2023-2024 (domicílios).
  2. Decomposição de Kitagawa por décimos FIXOS de renda per capita REAL (limites da distribuição de 2023, renda de
     2023 levada a preços do 4º tri/2024 pelo deflator do IBGE): separa mudança da distribuição de renda real
     (composição) de mudança da IA dentro do mesmo nível de renda real.
  3. Reponderação de DiNardo-Fortin-Lemieux (DFL), sequencial: prevalência contrafactual de 2023 se as famílias de 2023
     tivessem a distribuição de características de 2024 (renda real; + demografia; + trabalho; + programas).
  4. Heterogeneidade entre UFs: meta-análise de efeitos aleatórios das 27 mudanças (Q de Cochran, I², tau² por
     DerSimonian-Laird e por REML, intervalo de predição) e estimativas empíricas de Bayes (encolhidas).
  5. Desigualdade: índice de desigualdade de inclinação (SII, absoluto) e relativo (RII) segundo a posição na
     distribuição de renda real e de escolaridade, em cada ano, e sua mudança.
  6. Itens da EBIA: prevalência de cada experiência e funcionamento diferencial entre anos (DIF) por Mantel-Haenszel,
     estratificado pelo escore dos demais itens (verifica se a escala mede o mesmo construto nos dois anos).
  7. Painel: domicílios entrevistados na 1ª visita do 4º tri/2023 e na 5ª visita do 4º tri/2024 com a mesma família
     (concordância de sexo e data de nascimento dos moradores). Matriz de transição, entrada e saída da IA, com
     ponderação pelo inverso da probabilidade de permanecer no painel (atrito).
  8. Painel: razões de risco de sair (e de entrar) na IA segundo variações de renda real, de ocupados e do Bolsa
     Família entre as entrevistas (Poisson log-linear ponderado; associações, não efeitos causais).

Uso: python3 -I analise2_pnadc.py <dom2_2023.pkl> <dom2_2024.pkl> <deflator_PNADC_2024_trimestre4.xls> <saida.json>
"""
import json
import sys
import warnings
from math import erf, sqrt

import numpy as np
import pandas as pd
from scipy import optimize
from sklearn.linear_model import LogisticRegression
import statsmodels.api as sm

warnings.filterwarnings('ignore')
REPS = [f'V1028{i:03d}' for i in range(1, 201)]
W = ['V1028'] + REPS
R = 200
R_DFL = 50
UF_SIGLA = {11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN',
            25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC',
            43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF'}
REGIAO = {1: 'Norte', 2: 'Nordeste', 3: 'Sudeste', 4: 'Sul', 5: 'Centro-Oeste'}
ITENS = [f'S170{i:02d}' for i in range(1, 15)]


# ----------------------------------------------------------------------------------------------- utilitários
def ep_rep(t):
    t = np.asarray(t, float)
    return float(np.sqrt(((t[1:] - t[0]) ** 2).sum() / R))


def res(t, escala=1.0):
    t = np.asarray(t, float) * escala
    e = float(np.sqrt(((t[1:] - t[0]) ** 2).sum() / (len(t) - 1)))   # divisor = número de réplicas usadas
    return {'est': float(t[0]), 'ep': e, 'ic95': [float(t[0] - 1.96 * e), float(t[0] + 1.96 * e)]}


def pval(z):
    return float(2 * (1 - 0.5 * (1 + erf(abs(z) / sqrt(2)))))


def dif(t23, t24, escala=1.0):
    a, b = res(t23, escala), res(t24, escala)
    d = b['est'] - a['est']
    e = sqrt(a['ep'] ** 2 + b['ep'] ** 2)
    return {'2023': a, '2024': b, 'dif': d, 'ep': e, 'ic95': [d - 1.96 * e, d + 1.96 * e], 'p': pval(d / e) if e else None}


def holm(ps):
    ps = np.asarray(ps, float)
    o, out, run = np.argsort(ps), np.empty(len(ps)), 0.0
    for k, i in enumerate(o):
        run = max(run, min(1.0, (len(ps) - k) * ps[i]))
        out[i] = run
    return out


def wq(x, w, qs):
    o = np.argsort(x)
    cw = np.cumsum(w[o]) / w.sum()
    return np.interp(qs, cw, x[o])


def props(d, v):
    X = d[W].to_numpy(float)
    return (d[v].to_numpy(float)[:, None] * X).sum(0) / X.sum(0)


# ----------------------------------------------------------------------------------------------- preparação
def preparar(d, defl, ano):
    d = d[d['SD17001'].notna() & (d['VDI5011'] < 99999999) & (d['VDI5012'] != 9)].copy()   # exclui renda ignorada
    d['ia'] = (d['SD17001'] > 1).astype(float)
    d['ia_mg'] = (d['SD17001'] >= 3).astype(float)
    d['ia_grave'] = (d['SD17001'] == 4).astype(float)
    d['uf'] = d['UF'].map(UF_SIGLA)
    d['reg'] = (d['UF'] // 10).map(REGIAO)
    f = defl[(defl['Ano'] == ano) & (defl['trim'] == '10-11-12')].set_index('UF')['Habitual']
    d['renda_real'] = d['VDI5011'] * d['UF'].map(f)                      # R$ do 4º tri/2024, per capita
    d['lnr'] = np.log1p(d['renda_real'].clip(lower=0))
    d['urbano'] = (d['V1022'] == 1).astype(float)
    d['mulher'] = (d['V2007'] == 2).astype(float)
    d['negra'] = d['V2010'].isin([2, 4]).astype(float)
    d['idade_c'] = pd.cut(d['V2009'], [0, 30, 45, 60, 200], right=False, labels=False)
    d['esc'] = d['VD3004'].fillna(1).clip(1, 7)
    d['tam'] = d['V2001'].clip(upper=7)
    d['frac_ocup'] = np.where(d['n_14mais'] > 0, d['n_ocup'] / d['n_14mais'].clip(lower=1), 0)
    d['ref_ocup'] = (d['VD4002'] == 1).astype(float)
    d['bf'] = d['bf'].astype(float)
    d['bpc'] = d['bpc'].astype(float)
    d['com_menor5'] = (d['n_menor5'] > 0).astype(float)
    d['com_menor18'] = (d['n_menor18'] > 0).astype(float)
    d['com_idoso'] = (d['n_idoso60'] > 0).astype(float)
    d['ano'] = ano
    return d


# ----------------------------------------------------------------------------------------------- bloco 2: Kitagawa
def kitagawa(a, b, grupo, v):
    gs = sorted(set(a[grupo]) & set(b[grupo]))

    def partes(d):
        X = d[W].to_numpy(float)
        tot, y = X.sum(0), d[v].to_numpy(float)
        P = np.array([(y[(d[grupo] == g).to_numpy()][:, None] * X[(d[grupo] == g).to_numpy()]).sum(0) /
                      X[(d[grupo] == g).to_numpy()].sum(0) for g in gs])
        w = np.array([X[(d[grupo] == g).to_numpy()].sum(0) / tot for g in gs])
        return 100 * P, w

    P3, w3 = partes(a)
    P4, w4 = partes(b)

    def termos(p3, q3, p4, q4):
        return ((q3 + q4) / 2 * (p4 - p3)), ((p3 + p4) / 2 * (q4 - q3))

    d0, c0 = termos(P3[:, 0], w3[:, 0], P4[:, 0], w4[:, 0])
    vd = vc = 0.0
    vg = np.zeros(len(gs))
    for r in range(1, R + 1):
        for x in (termos(P3[:, 0], w3[:, 0], P4[:, r], w4[:, r]), termos(P3[:, r], w3[:, r], P4[:, 0], w4[:, 0])):
            vd += (x[0].sum() - d0.sum()) ** 2
            vc += (x[1].sum() - c0.sum()) ** 2
            vg += (x[0] - d0) ** 2
    out = {'dentro': float(d0.sum()), 'dentro_ep': float(np.sqrt(vd / R)), 'composicao': float(c0.sum()),
           'composicao_ep': float(np.sqrt(vc / R)), 'grupos': {}}
    for i, g in enumerate(gs):
        out['grupos'][str(g)] = {'P2023': float(P3[i, 0]), 'P2024': float(P4[i, 0]), 'peso2023': float(w3[i, 0]),
                                 'peso2024': float(w4[i, 0]), 'dentro': float(d0[i]), 'dentro_ep': float(np.sqrt(vg[i] / R)),
                                 'composicao': float(c0[i])}
    return out


# ----------------------------------------------------------------------------------------------- bloco 3: DFL
CONJ = {
    'renda': ['lnr', 'dec_d'],
    'demografia': ['reg_d', 'urbano', 'tam_d', 'com_menor5', 'com_menor18', 'com_idoso', 'mulher', 'negra', 'idade_d',
                   'esc_d'],
    'trabalho': ['frac_ocup', 'ref_ocup'],
    'programas': ['bf', 'bpc'],
}


def matriz(d, blocos):
    cols = []
    for b in blocos:
        for c in CONJ[b]:
            if c == 'dec_d':
                cols.append(pd.get_dummies(d['dec_real'], prefix='dec', drop_first=True, dtype=float))
            elif c == 'reg_d':
                cols.append(pd.get_dummies(d['reg'], prefix='reg', drop_first=True, dtype=float))
            elif c == 'tam_d':
                cols.append(pd.get_dummies(d['tam'], prefix='tam', drop_first=True, dtype=float))
            elif c == 'idade_d':
                cols.append(pd.get_dummies(d['idade_c'], prefix='id', drop_first=True, dtype=float))
            elif c == 'esc_d':
                cols.append(pd.get_dummies(d['esc'], prefix='esc', drop_first=True, dtype=float))
            else:
                cols.append(d[[c]].astype(float))
    return pd.concat(cols, axis=1).fillna(0).to_numpy()


def dfl(a, b, v, blocos):
    ab = pd.concat([a, b], ignore_index=True)
    X = matriz(ab, blocos)
    X = (X - X.mean(0)) / np.where(X.std(0) > 0, X.std(0), 1)
    z = (ab['ano'] == 2024).to_numpy().astype(int)
    n3 = len(a)
    y3 = a[v].to_numpy(float)
    Wab = ab[W].to_numpy(float)
    out = []
    for r in range(R_DFL + 1):     # o DFL reestima o modelo logístico em cada réplica: usa as 50 primeiras
        w = Wab[:, r]
        m = LogisticRegression(C=1e6, max_iter=500).fit(X, z, sample_weight=w / w.mean())
        p = m.predict_proba(X[:n3])[:, 1]
        pi4 = w[n3:].sum() / w.sum()
        psi = (p / (1 - p)) * ((1 - pi4) / pi4)
        w3 = w[:n3] * psi
        out.append(100 * (y3 * w3).sum() / w3.sum())
    return np.array(out)


# ----------------------------------------------------------------------------------------------- bloco 4: meta-análise
def meta(y, se):
    y, se = np.asarray(y, float), np.asarray(se, float)
    v = se ** 2
    w = 1 / v
    mu_f = (w * y).sum() / w.sum()
    Q = float((w * (y - mu_f) ** 2).sum())
    k = len(y)
    c = w.sum() - (w ** 2).sum() / w.sum()
    t2_dl = max(0.0, (Q - (k - 1)) / c)

    def nll(t2):
        ww = 1 / (v + t2)
        mu = (ww * y).sum() / ww.sum()
        return 0.5 * (np.log(v + t2).sum() + np.log(ww.sum()) + (ww * (y - mu) ** 2).sum())

    t2_reml = float(optimize.minimize_scalar(nll, bounds=(0, 1000), method='bounded').x)
    from scipy.stats import chi2, t as tdist
    ww = 1 / (v + t2_reml)
    mu = (ww * y).sum() / ww.sum()
    se_mu = sqrt(1 / ww.sum())
    tq = tdist.ppf(0.975, k - 2)
    pred = [mu - tq * sqrt(t2_reml + se_mu ** 2), mu + tq * sqrt(t2_reml + se_mu ** 2)]
    I2 = max(0.0, (Q - (k - 1)) / Q) if Q > 0 else 0.0
    shrink = t2_reml / (t2_reml + v)
    eb = mu + shrink * (y - mu)
    eb_se = np.sqrt(shrink * v + (1 - shrink) ** 2 * se_mu ** 2)
    return {'k': k, 'Q': Q, 'Q_p': float(1 - chi2.cdf(Q, k - 1)), 'I2': I2, 'tau2_DL': t2_dl, 'tau2_REML': t2_reml,
            'tau_REML': sqrt(t2_reml), 'mu': mu, 'mu_ep': se_mu, 'mu_ic95': [mu - 1.96 * se_mu, mu + 1.96 * se_mu],
            'predicao95': pred, 'eb': eb.tolist(), 'eb_ep': eb_se.tolist(), 'fator_encolhimento': shrink.tolist()}


def metareg(y, se, x):
    """Meta-regressão de efeitos aleatórios (tau² por método dos momentos), y = a + b x."""
    y, se, x = map(lambda z: np.asarray(z, float), (y, se, x))
    X = np.column_stack([np.ones_like(x), x])
    v = se ** 2
    W0 = np.diag(1 / v)
    B0 = np.linalg.solve(X.T @ W0 @ X, X.T @ W0 @ y)
    Qe = float(((y - X @ B0) ** 2 / v).sum())
    P = W0 - W0 @ X @ np.linalg.solve(X.T @ W0 @ X, X.T @ W0)
    t2 = max(0.0, (Qe - (len(y) - 2)) / np.trace(P))
    Wt = np.diag(1 / (v + t2))
    V = np.linalg.inv(X.T @ Wt @ X)
    B = V @ X.T @ Wt @ y
    se_b = np.sqrt(np.diag(V))
    return {'intercepto': float(B[0]), 'inclinacao': float(B[1]), 'inclinacao_ep': float(se_b[1]),
            'inclinacao_ic95': [float(B[1] - 1.96 * se_b[1]), float(B[1] + 1.96 * se_b[1])],
            'p': pval(B[1] / se_b[1]), 'tau2_residual': float(t2)}


# ----------------------------------------------------------------------------------------------- bloco 5: SII e RII
def ridit(d, col):
    """Posição relativa ponderada (0 a 1) na distribuição de `col`, com empates no ponto médio."""
    w = d['V1028'].to_numpy(float)
    x = d[col].to_numpy(float)
    df = pd.DataFrame({'x': x, 'w': w}).groupby('x')['w'].sum().sort_index()
    cum = df.cumsum() / df.sum()
    mid = cum - df / df.sum() / 2
    return d[col].map(mid).to_numpy(float)


def sii_rii(d, v, col):
    rk = ridit(d, col)
    y = d[v].to_numpy(float)
    X = np.column_stack([np.ones_like(rk), rk])
    out_s, out_r = [], []
    for c in W:
        w = d[c].to_numpy(float)
        WX = X * w[:, None]
        b = np.linalg.solve(X.T @ WX, WX.T @ y)
        out_s.append(100 * b[1])          # SII: diferença de prevalência (p.p.) entre o topo e a base
        g = sm.GLM(y, X, family=sm.families.Poisson(), var_weights=w / w.mean()).fit()
        out_r.append(np.exp(-g.params[1]))  # RII: base / topo
    return np.array(out_s), np.array(out_r)


# ----------------------------------------------------------------------------------------------- bloco 6: DIF por itens
def mh_dif(a, b):
    """Para cada item: prevalência nos dois anos e OR de Mantel-Haenszel 2024 vs 2023, estratificado pelo escore
    dos demais itens do mesmo bloco (adulto: 8 itens; menores: 6 itens, só domicílios com menor de 18)."""
    ab = pd.concat([a, b], ignore_index=True)
    for c in ITENS:
        ab[c + '_s'] = (ab[c] == 1).astype(float)
    out = {}
    for bloco, itens, filtro in [('geral', ITENS[:8], None), ('menores', ITENS[8:], 'com_menor18')]:
        sub = ab if filtro is None else ab[ab[filtro] == 1]
        S = sub[[c + '_s' for c in itens]].to_numpy()
        tot = S.sum(1)
        z = (sub['ano'] == 2024).to_numpy()
        for j, c in enumerate(itens):
            resto = tot - S[:, j]
            y = S[:, j]
            ors, prev = [], []
            for col in W:
                w = sub[col].to_numpy(float)
                num = den = 0.0
                for s in np.unique(resto):
                    m = resto == s
                    a11 = (w * m * z * y).sum(); a10 = (w * m * z * (1 - y)).sum()
                    a01 = (w * m * ~z * y).sum(); a00 = (w * m * ~z * (1 - y)).sum()
                    n = a11 + a10 + a01 + a00
                    if n > 0:
                        num += a11 * a00 / n
                        den += a10 * a01 / n
                ors.append(np.log(num / den))
                prev.append([100 * (w * y * ~z).sum() / (w * ~z).sum(), 100 * (w * y * z).sum() / (w * z).sum()])
            ors, prev = np.array(ors), np.array(prev)
            lor = res(ors)
            out[c] = {'bloco': bloco, 'prev2023': res(prev[:, 0]), 'prev2024': res(prev[:, 1]),
                      'ln_or_mh': lor, 'or_mh': float(np.exp(lor['est'])),
                      'or_ic95': [float(np.exp(lor['ic95'][0])), float(np.exp(lor['ic95'][1]))],
                      'delta_ets': float(-2.35 * lor['est'])}
    return out


# ----------------------------------------------------------------------------------------------- bloco 7 e 8: painel
def jaccard(x, y):
    X, Y = set(x.split('|')), set(y.split('|'))
    return len(X & Y) / len(X | Y) if X | Y else 0.0


def painel(a, b):
    a1 = a[a['V1016'] == 1].copy()
    b5 = b[b['V1016'] == 5][['chave', 'SD17001', 'ia', 'ia_mg', 'renda_real', 'lnr', 'n_ocup', 'n_14mais', 'bf',
                             'V2001', 'assin']]
    m = a1.merge(b5, on='chave', how='left', suffixes=('', '_24'))
    m['jac'] = [jaccard(x, y) if isinstance(y, str) else 0.0 for x, y in zip(m['assin'], m['assin_24'])]
    m['no_painel'] = ((m['jac'] >= 0.5) & m['SD17001_24'].notna()).astype(int)
    # atrito: probabilidade de permanecer (mesma família, respondeu em 2024) dadas as características de 2023
    Xa = matriz(m, ['renda', 'demografia', 'trabalho', 'programas'])
    Xa = np.column_stack([Xa, pd.get_dummies(m['SD17001'], prefix='ia', drop_first=True, dtype=float).to_numpy()])
    Xa = (Xa - Xa.mean(0)) / np.where(Xa.std(0) > 0, Xa.std(0), 1)
    lr = LogisticRegression(C=1e6, max_iter=1000).fit(Xa, m['no_painel'], sample_weight=m['V1028'] / m['V1028'].mean())
    m['p_fica'] = lr.predict_proba(Xa)[:, 1]
    sel = {'n_1a_visita_2023': int(len(m)), 'n_painel': int(m['no_painel'].sum()),
           'taxa_permanencia_pond': float((m['V1028'] * m['no_painel']).sum() / m['V1028'].sum()),
           'ia2023_quem_fica': float(100 * np.average(m.loc[m.no_painel == 1, 'ia'], weights=m.loc[m.no_painel == 1, 'V1028'])),
           'ia2023_quem_sai': float(100 * np.average(m.loc[m.no_painel == 0, 'ia'], weights=m.loc[m.no_painel == 0, 'V1028']))}
    p = m[m['no_painel'] == 1].copy()
    for c in W:
        p[c] = p[c] / p['p_fica']                                           # IPW do atrito
    # matriz de transição (linhas = 2023, colunas = 2024), em % da linha
    niv = [1, 2, 3, 4]
    trans = {}
    for i in niv:
        li = p[p['SD17001'] == i]
        trans[str(i)] = {str(j): res(props(li.assign(_y=(li['SD17001_24'] == j).astype(float)), '_y'), 100) for j in niv}
    p['sai'] = (p['SD17001_24'] == 1).astype(float)
    p['entra'] = (p['SD17001_24'] > 1).astype(float)
    p['entra_mg'] = (p['SD17001_24'] >= 3).astype(float)
    p['d_lnr'] = p['lnr_24'] - p['lnr']
    p['renda_var'] = pd.cut(p['renda_real_24'] / p['renda_real'].replace(0, np.nan), [-np.inf, 0.9, 1.1, np.inf],
                            labels=['caiu >10%', 'estável', 'subiu >10%']).astype(str)
    p['ocup_var'] = np.sign(p['n_ocup_24'] - p['n_ocup']).map({-1: 'perdeu ocupado', 0: 'igual', 1: 'ganhou ocupado'})
    p['bf_var'] = np.select([(p.bf == 1) & (p.bf_24 == 1), (p.bf == 0) & (p.bf_24 == 1), (p.bf == 1) & (p.bf_24 == 0)],
                            ['manteve BF', 'passou a receber BF', 'deixou de receber BF'], 'nunca BF')
    ia23, sa23 = p[p['ia'] == 1], p[p['ia'] == 0]
    mg23 = p[p['ia_mg'] == 1]
    taxas = {'saida_da_IA': res(props(ia23, 'sai'), 100), 'entrada_na_IA': res(props(sa23, 'entra'), 100),
             'saida_da_IA_mg': res(props(mg23.assign(_s=(mg23['SD17001_24'] <= 2).astype(float)), '_s'), 100),
             'entrada_na_IA_mg_vinda_de_SA': res(props(sa23, 'entra_mg'), 100),
             'prev_painel_2023': res(props(p, 'ia'), 100), 'prev_painel_2024': res(props(p.assign(_y=p['ia_24']), '_y'), 100)}
    modelos = {}
    for nome, base, y in [('saida', ia23, 'sai'), ('entrada', sa23, 'entra')]:
        base = base[base['renda_var'] != 'nan'].copy()
        X = pd.concat([
            pd.get_dummies(base['renda_var'], dtype=float).drop(columns='estável'),
            pd.get_dummies(base['ocup_var'], dtype=float).drop(columns='igual'),
            pd.get_dummies(base['bf_var'], dtype=float).drop(columns='nunca BF'),
            pd.get_dummies(base['SD17001'], prefix='nivel23', dtype=float).iloc[:, 1:] if nome == 'saida' else pd.DataFrame(index=base.index),
            pd.get_dummies(base['reg'], dtype=float).drop(columns='Sudeste'),
            base[['urbano', 'com_menor18']].astype(float)], axis=1)
        X = sm.add_constant(X)
        yv = base[y].to_numpy(float)
        coefs = []
        for c in W:
            w = base[c].to_numpy(float)
            g = sm.GLM(yv, X, family=sm.families.Poisson(), var_weights=w / w.mean()).fit()
            coefs.append(g.params.to_numpy())
        coefs = np.array(coefs)
        modelos[nome] = {'n': int(len(base))}
        for k, nm in enumerate(X.columns):
            if nm == 'const':
                continue
            rr = res(coefs[:, k])
            modelos[nome][nm] = {'rr': float(np.exp(rr['est'])), 'ic95': [float(np.exp(rr['ic95'][0])), float(np.exp(rr['ic95'][1]))],
                                 'p': pval(rr['est'] / rr['ep']) if rr['ep'] else None}
    distrib = {v: {str(k): float(x) for k, x in (ia23.groupby(v)['V1028'].sum() / ia23['V1028'].sum() * 100).items()}
               for v in ['renda_var', 'ocup_var', 'bf_var']}
    return {'selecao': sel, 'transicao': trans, 'taxas': taxas, 'modelos': modelos, 'distribuicao_mudancas_IA2023': distrib}


# ----------------------------------------------------------------------------------------------- principal
def main(p23, p24, pdefl, saida):
    import os
    defl = pd.read_excel(pdefl)
    a = preparar(pd.read_pickle(p23), defl, 2023)
    b = preparar(pd.read_pickle(p24), defl, 2024)
    cortes = wq(a['renda_real'].to_numpy(float), a['V1028'].to_numpy(float), np.arange(0.1, 1.0, 0.1))
    for d in (a, b):
        d['dec_real'] = np.searchsorted(cortes, d['renda_real'].to_numpy(float), side='right') + 1
    out = json.load(open(saida, encoding='utf8')) if os.path.exists(saida) else {}
    out['n'] = {'2023': len(a), '2024': len(b)}
    out['cortes_decis_reais_2023'] = cortes.tolist()

    def salva(nome):
        with open(saida, 'w', encoding='utf8') as f:
            json.dump(out, f, ensure_ascii=False, indent=1, default=float)
        print(nome, 'ok', flush=True)

    if 'brasil' not in out:
        out['brasil'] = {v: dif(props(a, v), props(b, v), 100) for v in ['ia', 'ia_mg', 'ia_grave']}
        out['renda_real_media'] = dif(props(a, 'renda_real'), props(b, 'renda_real'))
        out['renda_real_mediana'] = {'2023': float(wq(a.renda_real.values, a.V1028.values, [0.5])[0]),
                                     '2024': float(wq(b.renda_real.values, b.V1028.values, [0.5])[0])}
        out['bf_cobertura'] = dif(props(a, 'bf'), props(b, 'bf'), 100)
        salva('bloco 1')
    if 'kitagawa_decis_reais' not in out:
        out['kitagawa_decis_reais'] = {v: kitagawa(a, b, 'dec_real', v) for v in ['ia', 'ia_mg']}
        salva('bloco 2')
    if 'dfl' not in out:
        out['dfl'] = {}
        for v in ['ia', 'ia_mg']:
            o3, o4 = 100 * props(a, v), 100 * props(b, v)
            res_v = {'observado_2023': res(o3), 'observado_2024': res(o4), 'variacao_total': res(o4 - o3), 'passos': []}
            for bl in [['renda'], ['renda', 'demografia'], ['renda', 'demografia', 'trabalho'],
                       ['renda', 'demografia', 'trabalho', 'programas']]:
                cf = dfl(a, b, v, bl)
                k = R_DFL + 1
                res_v['passos'].append({'conjunto': '+'.join(bl), 'contrafactual_2023': res(cf),
                                        'explicado': res(cf - o3[:k]), 'nao_explicado': res(o4[:k] - cf),
                                        'pct_explicado': res(100 * (cf - o3[:k]) / (o4[:k] - o3[:k]))})
                print('  dfl', v, bl, round(cf[0] - o3[0], 2), 'de', round(o4[0] - o3[0], 2), flush=True)
            out['dfl'][v] = res_v
        salva('bloco 3')
    if 'uf' not in out:
        out['uf'] = {}
        for v in ['ia', 'ia_mg']:
            ufs = sorted(a['uf'].unique())
            dd = {u: dif(props(a[a.uf == u], v), props(b[b.uf == u], v), 100) for u in ufs}
            for u, ph in zip(ufs, holm([dd[u]['p'] for u in ufs])):
                dd[u]['p_holm'] = float(ph)
            y = [dd[u]['dif'] for u in ufs]
            se = [dd[u]['ep'] for u in ufs]
            mt = meta(y, se)
            for i, u in enumerate(ufs):
                dd[u]['eb'] = mt['eb'][i]
                dd[u]['eb_ep'] = mt['eb_ep'][i]
            base23 = [dd[u]['2023']['est'] for u in ufs]
            dlnr = [float(np.log(np.average(b[b.uf == u].renda_real, weights=b[b.uf == u].V1028) /
                                 np.average(a[a.uf == u].renda_real, weights=a[a.uf == u].V1028))) * 100 for u in ufs]
            out['uf'][v] = {'por_uf': dd, 'meta': {k: x for k, x in mt.items() if k not in ('eb', 'eb_ep', 'fator_encolhimento')},
                            'metareg_nivel_2023': metareg(y, se, base23), 'metareg_var_renda_real_pct': metareg(y, se, dlnr),
                            'var_renda_real_pct': dict(zip(ufs, dlnr))}
        salva('bloco 4')
    if 'desigualdade' not in out:
        out['desigualdade'] = {}
        for col, nome in [('renda_real', 'renda'), ('esc', 'escolaridade')]:
            for v in ['ia', 'ia_mg']:
                s3, r3 = sii_rii(a, v, col)
                s4, r4 = sii_rii(b, v, col)
                out['desigualdade'][f'{nome}|{v}'] = {'SII': dif(s3, s4), 'RII': {'2023': res(r3), '2024': res(r4),
                                                      'razao_2024_2023': res(r4 / r3)}}
        salva('bloco 5')
    if 'itens_dif' not in out:
        out['itens_dif'] = mh_dif(a, b)
        salva('bloco 6')
    if 'tempo_na_amostra' not in out:
        # viés de tempo na amostra (rotation group bias): prevalência por número da entrevista no mesmo trimestre
        tna = {}
        difs = []
        for ano, d in (('2023', a), ('2024', b)):
            tna[ano] = {str(v): res(props(d[d['V1016'] == v], 'ia'), 100) for v in [1, 2, 3, 4, 5]}
            dd = 100 * (props(d[d['V1016'] == 5], 'ia') - props(d[d['V1016'] == 1], 'ia'))
            tna[ano]['v5_menos_v1'] = res(dd)
            difs.append(dd)
        tna['v5_menos_v1_media_dos_anos'] = res((difs[0] + difs[1]) / 2)
        out['tempo_na_amostra'] = tna
        salva('bloco 9')
    out['painel'] = painel(a, b)
    # sensibilidade: desconta das saídas o excesso de respostas negativas na 5ª entrevista (viés em 2024)
    vies = -out['tempo_na_amostra']['2024']['v5_menos_v1']['est'] / 100        # fração de domicílios
    vies_med = -out['tempo_na_amostra']['v5_menos_v1_media_dos_anos']['est'] / 100
    p23 = out['painel']['taxas']['prev_painel_2023']['est'] / 100
    s0 = out['painel']['taxas']['saida_da_IA']['est']
    out['painel']['sensibilidade_saida'] = {
        'observada': s0,
        'corrigida_vies_2024': s0 - 100 * vies / p23,
        'corrigida_vies_medio': s0 - 100 * vies_med / p23,
        'nota': 'supõe que todo o excesso de respostas negativas da 5ª entrevista aparece como saída da IA (limite)'}
    salva('bloco 7-8')


if __name__ == '__main__':
    main(*sys.argv[1:5])
