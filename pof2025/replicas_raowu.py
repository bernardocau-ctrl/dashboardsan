"""Pesos replicados bootstrap de Rao e Wu (1988) para a POF 2017-2018, que não traz réplicas oficiais.

Em cada réplica e em cada estrato h com n_h UPAs, sorteiam-se n_h - 1 UPAs com reposição; o peso de cada domicílio da
UPA i passa a ser w x n_h / (n_h - 1) x (número de vezes que a UPA i foi sorteada). Com m_h = n_h - 1 o fator de
reescalonamento é 1, e a variância é sum((t_r - t)^2) / R, a mesma fórmula usada com as réplicas do IBGE na POF
2024-2025 e na PNAD Contínua. Estratos com uma só UPA ficam com o peso original (não contribuem para a variância).

Uso como módulo: replicas(df, 'ESTRATO_POF', 'COD_UPA', 'PESO_FINAL', R=200, semente=20261205) devolve uma matriz
n x R. A semente é fixa para que as réplicas sejam reproduzíveis.
"""
import numpy as np
import pandas as pd


def replicas(df, estrato, upa, peso, R=200, semente=20261205):
    rng = np.random.default_rng(semente)
    upas = df[[estrato, upa]].drop_duplicates().reset_index(drop=True)
    upas['idx'] = np.arange(len(upas))
    idx = df[[estrato, upa]].merge(upas, on=[estrato, upa], how='left')['idx'].to_numpy()
    mult = np.ones((len(upas), R))
    for h, g in upas.groupby(estrato):
        n = len(g)
        if n < 2:
            continue
        sorteio = rng.integers(0, n, size=(n - 1, R))              # n_h - 1 sorteios com reposição, por réplica
        cont = np.zeros((n, R))
        for r in range(R):
            cont[:, r] = np.bincount(sorteio[:, r], minlength=n)
        mult[g['idx'].to_numpy()] = cont * n / (n - 1)
    return df[peso].to_numpy(float)[:, None] * mult[idx]


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '.')
    from ebia import validar
    _, base = validar(sys.argv[1])
    Wr = replicas(base, 'ESTRATO_POF', 'COD_UPA', 'PESO_FINAL')
    w = base['PESO_FINAL'].to_numpy(float)
    for v in ['ia', 'ia_mg']:
        y = base[v].to_numpy(float)
        t = 100 * (y * w).sum() / w.sum()
        tr = 100 * (y[:, None] * Wr).sum(0) / Wr.sum(0)
        print(f'{v}: {t:.2f}%  EP Rao-Wu {np.sqrt(((tr - t) ** 2).mean()):.3f}')
