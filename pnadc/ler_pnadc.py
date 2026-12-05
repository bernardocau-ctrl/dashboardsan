"""Base de domicílios da PNAD Contínua (4º trimestre de 2023 e 2024) com a segurança alimentar (EBIA).

Lê o arquivo anual do 4º trimestre (parte suplementar 17) direto do zip do IBGE, linha a linha, e monta uma linha por
domicílio a partir da pessoa responsável (V2005 = 01): peso calibrado (V1028), 200 pesos replicados, as 14 perguntas da
EBIA e a classificação do IBGE (SD17001), número da entrevista (V1016, para o painel), marcadores sociais e agregados dos
moradores (idades, ocupados, Bolsa Família). Também grava a "assinatura" do domicílio (sexo e data de nascimento de
cada morador), usada para confirmar que a família entrevistada em 2023 é a mesma de 2024.

Uso: python3 -I ler_pnadc.py <input_PNADC_trimestre4.txt> <zip do ano> <saida.pkl>
"""
import re
import sys
import zipfile

import numpy as np
import pandas as pd

RESP = ['Ano', 'Trimestre', 'UF', 'Capital', 'RM_RIDE', 'UPA', 'Estrato', 'V1008', 'V1014', 'V1016', 'V1022', 'V1023',
        'V1028', 'V2001', 'V2005', 'V2007', 'V2009', 'V2010', 'VD3004', 'VD4002', 'VD4009', 'VDI5011', 'VDI5012',
        'SD17001'] + [f'S170{i:02d}' for i in range(1, 15)]
PESSOA = ['V2003', 'V2005', 'V2007', 'V2008', 'V20081', 'V20082', 'V2009', 'VD4002', 'VI5002A', 'VI5001A']
REPS = [f'V1028{i:03d}' for i in range(1, 201)]


def posicoes(input_sas):
    txt = open(input_sas, encoding='latin1').read()
    pos = {}
    for m in re.finditer(r'@(\d+)\s+(\w+)\s+\$?(\d+)\.', txt):
        ini, nome, larg = int(m.group(1)) - 1, m.group(2), int(m.group(3))
        pos[nome] = (ini, ini + larg)
    falta = [c for c in RESP + PESSOA + REPS if c not in pos]
    if falta:
        raise SystemExit(f'variáveis ausentes no input: {falta}')
    return pos


def ler(input_sas, zip_ano):
    pos = posicoes(input_sas)
    pr_ = {c: pos[c] for c in RESP}
    pp = {c: pos[c] for c in PESSOA}
    rep = [pos[c] for c in REPS]
    ku, kd, kp = pos['UPA'], pos['V1008'], pos['V1014']
    resp, reps, agg = [], [], {}
    with zipfile.ZipFile(zip_ano) as z:
        nome = next(n for n in z.namelist() if n.lower().endswith('.txt'))
        with z.open(nome) as f:
            for raw in f:
                ln = raw.decode('latin1')
                chave = ln[ku[0]:ku[1]] + ln[kd[0]:kd[1]] + ln[kp[0]:kp[1]]
                p = {c: ln[i:j].strip() for c, (i, j) in pp.items()}
                idade = int(p['V2009'])
                a = agg.setdefault(chave, {'n_menor5': 0, 'n_menor18': 0, 'n_idoso60': 0, 'n_ocup': 0, 'n_14mais': 0,
                                           'bf': 0, 'bpc': 0, 'assin': []})
                a['n_menor5'] += idade < 5
                a['n_menor18'] += idade < 18
                a['n_idoso60'] += idade >= 60
                a['n_14mais'] += idade >= 14
                a['n_ocup'] += p['VD4002'] == '1'
                a['bf'] |= p['VI5002A'] == '1'
                a['bpc'] |= p['VI5001A'] == '1'
                a['assin'].append(f"{p['V2007']}-{p['V20082']}{p['V20081']}{p['V2008']}")
                if p['V2005'] == '01':
                    resp.append({c: ln[i:j].strip() for c, (i, j) in pr_.items()} | {'chave': chave})
                    reps.append([float(ln[i:j]) for i, j in rep])
    df = pd.DataFrame(resp)
    num = ['Ano', 'Trimestre', 'UF', 'V1016', 'V1022', 'V1023', 'V2001', 'V2005', 'V2007', 'V2009', 'V2010', 'VD3004',
           'VD4002', 'VD4009', 'VDI5011', 'VDI5012', 'SD17001'] + [f'S170{i:02d}' for i in range(1, 15)]
    for c in num:
        df[c] = pd.to_numeric(df[c], errors='coerce')
    df['V1028'] = df['V1028'].astype(float)
    ag = pd.DataFrame.from_dict(agg, orient='index')
    ag['assin'] = ag['assin'].map(lambda v: '|'.join(sorted(v)))
    df = df.join(ag, on='chave')
    df = pd.concat([df, pd.DataFrame(np.array(reps), columns=REPS, index=df.index)], axis=1)
    return df


if __name__ == '__main__':
    d = ler(sys.argv[1], sys.argv[2])
    d.to_pickle(sys.argv[3])
    print(sys.argv[3], d.shape, 'entrevistas:', d['V1016'].value_counts().sort_index().to_dict())
