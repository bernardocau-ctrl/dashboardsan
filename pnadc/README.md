# PNAD Contínua 2023-2024: insegurança alimentar

Código do artigo "Onde e para quem caiu a insegurança alimentar no Brasil entre 2023 e 2024".

1. `ler_pnadc.py`: lê os microdados anuais do 4º trimestre (parte suplementar de segurança alimentar) direto do zip
   do IBGE e monta uma linha por domicílio (pessoa responsável), com peso calibrado, 200 pesos replicados e marcadores.
2. `analise_pnadc.py`: prevalências, mudança 2023-2024 com IC 95% (pesos replicados), Holm nas 27 UFs e decomposição
   exata da variação nacional (dentro dos grupos e composição) por faixa de renda, UF, região e cor ou raça.
3. `figuras_pnadc.py`: figuras 1 (UFs) e 2 (decomposição por renda).

Validação: as prevalências nacionais reproduzem as do IBGE (IA total 27,6% em 2023 e 24,2% em 2024; grave 4,1% e
3,2%). Resultados em `resultados/pnadc_2023_2024.json`; manuscrito em `docs/artigo_pnadc/`.

Dados: https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Anual/Microdados/Trimestre/Trimestre_4/
(PNADC_2023_trimestre4_20251010.zip, PNADC_2024_trimestre4_20251014.zip, input_PNADC_trimestre4_20251010.txt).
