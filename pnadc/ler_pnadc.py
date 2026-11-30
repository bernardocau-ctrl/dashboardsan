"""Base de domicílios da PNAD Contínua (4º trimestre de 2023 e 2024) com a segurança alimentar (EBIA).

Lê o arquivo de microdados anual do 4º trimestre (parte suplementar 17) direto do zip, linha a linha, e monta uma
linha por domicílio a partir da pessoa responsável (V2005 = 01), com o peso calibrado (V1028), os 200 pesos
replicados (V1028001 a V1028200) e os marcadores sociais. Idades de todos os moradores dão a presença de crianças
e idosos. As posições vêm do arquivo input_PNADC_trimestre4 do IBGE (formato SAS, @posição).

Uso: python3 -I ler_pnadc.py <input_PNADC_trimestre4.txt> <zip do ano> <saida.pkl>
"""
import re
import sys
import zipfile

import numpy as np
import pandas as pd

CAMPOS = ['Ano', 'UF', 'Capital', 'RM_RIDE', 'UPA', 'Estrato', 'V1008', 'V1014', 'V1022', 'V1028', 'V2001', 'V2005',
          'V2007', 'V2009', 'V2010', 'VD3004', 'VDI5011', 'VDI5012', 'SD17001']
REPS = [f'V1028{i:03d}' for i in range(1, 201)]


def posicoes(input_sas):
    txt = open(input_sas, encoding='latin1').read()
    pos = {}
    for m in re.finditer(r'@(\d+)\s+(\w+)\s+\$?(\d+)\.', txt):
        ini, nome, larg = int(m.group(1)) - 1, m.group(2), int(m.group(3))
        pos[nome] = (ini, ini + larg)
    falta = [c for c in CAMPOS + REPS if c not in pos]
    if falta:
        raise SystemExit(f'variáveis ausentes no input: {falta}')
    return pos


def ler(input_sas, zip_ano):
    pos = posicoes(input_sas)
    p = {c: pos[c] for c in CAMPOS}
    pr = [pos[c] for c in REPS]
    sk, sv = pos['V2005'], pos['V2009']
    ku, kd, kp = pos['UPA'], pos['V1008'], pos['V1014']
    resp, reps, idades = [], [], {}
    with zipfile.ZipFile(zip_ano) as z:
        nome = next(n for n in z.namelist() if n.lower().endswith('.txt'))
        with z.open(nome) as f:
            for raw in f:
                ln = raw.decode('latin1')
                chave = ln[ku[0]:ku[1]] + ln[kd[0]:kd[1]] + ln[kp[0]:kp[1]]
                idade = int(ln[sv[0]:sv[1]])
                a = idades.setdefault(chave, [0, 0, 0])   # <5 anos, <18 anos, 60+
                a[0] += idade < 5
                a[1] += idade < 18
                a[2] += idade >= 60
                if ln[sk[0]:sk[1]] == '01':
                    resp.append({c: ln[i:j].strip() for c, (i, j) in p.items()} | {'chave': chave})
                    reps.append([float(ln[i:j]) for i, j in pr])
    df = pd.DataFrame(resp)
    for c in ['Ano', 'UF', 'V1022', 'V2001', 'V2005', 'V2007', 'V2009', 'V2010', 'VD3004', 'VDI5012', 'SD17001']:
        df[c] = pd.to_numeric(df[c], errors='coerce')
    df['V1028'] = df['V1028'].astype(float)
    df['VDI5011'] = pd.to_numeric(df['VDI5011'], errors='coerce')
    ida = pd.DataFrame.from_dict(idades, orient='index', columns=['n_menor5', 'n_menor18', 'n_idoso60'])
    df = df.join(ida, on='chave')
    df = pd.concat([df, pd.DataFrame(np.array(reps), columns=REPS, index=df.index)], axis=1)
    return df


if __name__ == '__main__':
    d = ler(sys.argv[1], sys.argv[2])
    d.to_pickle(sys.argv[3])
    print(sys.argv[3], d.shape, 'com EBIA:', int(d['SD17001'].notna().sum()))
