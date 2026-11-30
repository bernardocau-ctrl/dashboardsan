# Microdados usados no projeto

Os microdados não ficam no repositório (são cerca de 750 MB e o GitHub recusa arquivos acima de 100 MB). São públicos
no FTP do IBGE. `baixar_microdados.sh` baixa os 15 arquivos e confere, pela impressão digital SHA-256, que são
exatamente os mesmos usados nas análises de 30/11/2026:

    bash dados/baixar_microdados.sh microdados

| Pasta | Conteúdo | Usado em |
| --- | --- | --- |
| pof2024_2025 | POF 2024-2025: dados, documentação, memória de cálculo, leitura, tradutores, cadastro (27/11/2026) | `pof2025/` |
| pof2017_2018 | POF 2017-2018: dados, documentação, memória de cálculo, leitura, tradutores (13/07/2023) | `pof2025/ebia.py` |
| pnadc_trim4 | PNAD Contínua, 4º trimestre de 2023 e 2024, com segurança alimentar; dicionário e input | `pnadc/` |

Se o IBGE publicar uma versão nova, o script avisa "DIFERENTE" e os resultados devem ser refeitos e conferidos.
