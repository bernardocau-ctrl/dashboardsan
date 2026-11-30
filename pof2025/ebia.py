"""Escala Brasileira de Insegurança Alimentar (EBIA) nas POFs: leitura, classificação e estimativas.

Preparado para o "dia D": quando o IBGE liberar o módulo de condições de vida da POF 2024-2025, basta
conferir no dicionário os nomes das 14 perguntas e ajustar ITENS_2025 e LAYOUT_2025 abaixo.

Classificação (pontos de corte usados pelo IBGE na POF 2017-2018 e na PNAD Contínua):
  com morador < 18 anos (14 itens): 0 segurança; 1-5 leve; 6-9 moderada; 10-14 grave
  sem morador < 18 anos (8 itens):  0 segurança; 1-3 leve; 4-5 moderada; 6-8 grave
A presença de menor de 18 anos vem do registro de moradores (idade), não do padrão de respostas.

Variância na POF 2017-2018 (sem pesos replicados): linearização de Taylor com estratos (ESTRATO_POF) e
UPAs (COD_UPA), aproximação de seleção com reposição das UPAs, como no pacote survey do R.

Uso (validação com a POF 2017-2018):
  python ebia.py validar <pasta_com_CONDICOES_VIDA_e_MORADOR_2018>
"""
import sys
import json
import numpy as np
import pandas as pd

ID = ['UF', 'ESTRATO_POF', 'TIPO_SITUACAO_REG', 'COD_UPA', 'NUM_DOM', 'NUM_UC']
NIVEIS = ['Segurança', 'IA leve', 'IA moderada', 'IA grave']

# ---- POF 2017-2018 (layout do programa de leitura do IBGE, 13/07/2023) ----
W_CV_2018 = [2, 4, 1, 9, 2, 1, 2, 1, 6, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
             1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 14, 14, 10]
N_CV_2018 = ID + ['COD_INFORMANTE', 'V6101', 'V6102', 'V6103', 'V61041', 'V61042', 'V61043', 'V61044', 'V61045',
                  'V61046', 'V61051', 'V61052', 'V61053', 'V61054', 'V61055', 'V61056', 'V61057', 'V61058',
                  'V61061', 'V61062', 'V61063', 'V61064', 'V61065', 'V61066', 'V61067', 'V61068', 'V61069',
                  'V610610', 'V610611', 'V61071', 'V61072', 'V61073', 'V6108', 'V6109', 'V6110', 'V6111',
                  'V6112', 'V6113', 'V6114', 'V6115', 'V6116', 'V6117', 'V6118', 'V6119', 'V6120', 'V6121',
                  'PESO', 'PESO_FINAL', 'RENDA_TOTAL']
ITENS_2018 = {'gerais': ['V6108', 'V6109', 'V6110', 'V6111', 'V6112', 'V6113', 'V6114', 'V6115'],
              'menores': ['V6116', 'V6117', 'V6118', 'V6119', 'V6120', 'V6121']}

# ---- POF 2024-2025: preencher no dia da liberação, a partir do dicionário ----
ITENS_2025 = None
LAYOUT_2025 = None


def classificar(df, itens, tem_menor):
    """Pontuação (respostas 'sim' = 1) e nível de IA por unidade de consumo.

    `tem_menor`: série booleana alinhada a df (há morador com menos de 18 anos na UC)."""
    g = (df[itens['gerais']] == 1).sum(1)
    m = (df[itens['menores']] == 1).sum(1)
    pont = g + m.where(tem_menor, 0)
    com = tem_menor.to_numpy()
    p = pont.to_numpy()
    nivel = np.where(p == 0, 0,
             np.where(com, np.select([p <= 5, p <= 9], [1, 2], 3),
                           np.select([p <= 3, p <= 5], [1, 2], 3)))
    sem_resp = df[itens['gerais'][:4]].isna().all(1).to_numpy()   # questionário não respondido
    out = pd.Series(pd.Categorical.from_codes(nivel, NIVEIS), index=df.index)
    out[sem_resp] = np.nan
    return pont, out


def taylor(df, y, x=None, peso='PESO_FINAL', estrato='ESTRATO_POF', upa='COD_UPA'):
    """Razão sum(w*y)/sum(w*x) (ou média se x é None) com EP por linearização de Taylor."""
    w = df[peso].to_numpy(float)
    Y = df[y].to_numpy(float)
    X = np.ones_like(Y) if x is None else df[x].to_numpy(float)
    ty, tx = (w * Y).sum(), (w * X).sum()
    r = ty / tx
    z = w * (Y - r * X) / tx                                       # variável linearizada
    d = pd.DataFrame({'h': df[estrato].to_numpy(), 'u': df[upa].to_numpy(), 'z': z})
    zu = d.groupby(['h', 'u'], sort=False)['z'].sum().reset_index()
    v = 0.0
    for _, gr in zu.groupby('h'):
        n = len(gr)
        if n > 1:
            v += n / (n - 1) * ((gr['z'] - gr['z'].mean()) ** 2).sum()
    ep = float(np.sqrt(v))
    return {'est': float(r), 'ep': ep, 'ic95': [float(r - 1.96 * ep), float(r + 1.96 * ep)], 'n': int(len(df))}


def ler_2018(pasta):
    cv = pd.read_fwf(f'{pasta}/CONDICOES_VIDA.txt', widths=W_CV_2018, names=N_CV_2018, header=None,
                     dtype={'COD_UPA': str, 'ESTRATO_POF': str})
    # idade dos moradores: MORADOR.txt, posições do programa de leitura do IBGE (V0403 = idade em anos)
    mor = pd.read_fwf(f'{pasta}/MORADOR.txt', colspecs=[(0, 2), (2, 6), (6, 7), (7, 16), (16, 18), (18, 19), (19, 21), (21, 23), (32, 35)],
                      names=ID + ['COD_INFORMANTE', 'V0306', 'V0403'], header=None, dtype={'COD_UPA': str, 'ESTRATO_POF': str})
    return cv, mor


def validar(pasta):
    cv, mor = ler_2018(pasta)
    menor = mor.assign(m=mor['V0403'] < 18).groupby(ID)['m'].any().rename('tem_menor').reset_index()
    cv = cv.merge(menor, on=ID, how='left')
    cv['tem_menor'] = cv['tem_menor'].fillna(False).astype(bool)
    cv['pont'], cv['nivel'] = classificar(cv, ITENS_2018, cv['tem_menor'])
    base = cv.dropna(subset=['nivel'])
    res = {'n_uc': int(len(cv)), 'n_classificadas': int(len(base)),
           'familias_expandidas': float(base['PESO_FINAL'].sum())}
    for i, nv in enumerate(NIVEIS):
        base[f'n{i}'] = (base['nivel'] == nv).astype(float)
        res[nv] = taylor(base, f'n{i}')
    base['ia'] = (base['nivel'] != 'Segurança').astype(float)
    base['ia_mg'] = base['nivel'].isin(['IA moderada', 'IA grave']).astype(float)
    res['IA total'] = taylor(base, 'ia')
    res['IA moderada ou grave'] = taylor(base, 'ia_mg')
    return res, base


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'validar':
        res, _ = validar(sys.argv[2])
        for k, v in res.items():
            if isinstance(v, dict):
                print(f"{k:22s} {100*v['est']:6.2f}%  IC95% {100*v['ic95'][0]:6.2f} a {100*v['ic95'][1]:6.2f}  (n={v['n']})")
            else:
                print(k, v)
