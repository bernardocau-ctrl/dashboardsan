#!/usr/bin/env bash
# Baixa do IBGE todos os microdados usados no projeto e confere se são idênticos aos analisados (SHA-256).
# Uso: bash dados/baixar_microdados.sh [pasta_destino]   (padrão: ./microdados)
# Total: cerca de 750 MB. Os arquivos são públicos; o IBGE pode publicar versões novas com outra data no nome.
set -euo pipefail
DEST="${1:-microdados}"
F=https://ftp.ibge.gov.br
POF25=$F/Orcamentos_Familiares/Pesquisa_de_Orcamentos_Familiares_2024_2025/Microdados
POF18=$F/Orcamentos_Familiares/Pesquisa_de_Orcamentos_Familiares_2017_2018/Microdados
PNADC=$F/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Anual/Microdados/Trimestre/Trimestre_4

# sha256  pasta  url
LISTA="
35549c76fda61df1a516dc5b313440e921c6f42ac31375b3484bc5f94edfef01 pof2024_2025 $POF25/Dados_20261127.zip
9a7196e04e15b4e80cc0a8213e9ec951cf093910173739bb823fa71ceebdbaa4 pof2024_2025 $POF25/Documentacao_20261127.zip
8cc3b9f28ee43d4a67a0917ef107f503043edda0809ca202f597b35b372f7c9b pof2024_2025 $POF25/Memoria_de_Calculo_20261127.zip
4e7006278ae79e1d69d0d4cba4f3e367701b350433506d88605b7b270a35c0be pof2024_2025 $POF25/Programas_de_Leitura_20261127.zip
0188586be58fda811b70995b691d886814ab05e10121781ac26724a7c58430da pof2024_2025 $POF25/Tradutores_das_Tabelas.zip
519ce1faffed3ed94eeeb7a497c57df8e74a193b0079daf37344341b4242fd6b pof2024_2025 $POF25/Cadastro_de_Produtos.zip
f5b71f85452345e6e82caee15c70578c948981d8a8e5f99bd90ec60fac5b7932 pof2017_2018 $POF18/Dados_20230713.zip
cbb075d2a8b986f0ddbe4800b09f972139d1d757dc3f3d373c76e9432048d755 pof2017_2018 $POF18/Documentacao_20230713.zip
9238957618b83177612c0d0ab0d8a88e2b392982042940141d37f9cc23a1004a pof2017_2018 $POF18/Memoria_de_Calculo_20230929.zip
5449c6c85c6294d85173ae56557cf3e171e1379a35525b9a6ed3767c57d9a080 pof2017_2018 $POF18/Programas_de_Leitura_20230713.zip
7589e60701db494e70af87a98459904df7f70adef8d3be1de05ed54b0610d430 pof2017_2018 $POF18/Tradutores_20230713.zip
6120aa546ddaf0ad57fad4737634b657c6e7039432a6daf4ae1c729dfb85d007 pnadc_trim4 $PNADC/Dados/PNADC_2023_trimestre4_20251010.zip
ca78f0644bfe32533525e02c71bf7263d8d553e2909cfe1509f3d19be5d1a5f7 pnadc_trim4 $PNADC/Dados/PNADC_2024_trimestre4_20251014.zip
a6df7c593c9a37256bff6cf520f2d0c5409efb69631e818d960cbedabb60430b pnadc_trim4 $PNADC/Documentacao/dicionario_PNADC_microdados_trimestre4_20260702.xls
441f27d663d0f5599c8b7b3a00035c4809f750da98be1c4751e730e78c4ce034 pnadc_trim4 $PNADC/Documentacao/input_PNADC_trimestre4_20251010.txt
"
ok=0; falha=0
while read -r sha pasta url; do
  [ -z "${sha:-}" ] && continue
  mkdir -p "$DEST/$pasta"; arq="$DEST/$pasta/$(basename "$url")"
  if [ ! -f "$arq" ]; then echo "baixando $(basename "$url")"; curl -fsSL --retry 4 -o "$arq" "$url"; fi
  if echo "$sha  $arq" | sha256sum -c --quiet - 2>/dev/null; then ok=$((ok+1)); else echo "DIFERENTE: $arq (o IBGE pode ter atualizado o arquivo)"; falha=$((falha+1)); fi
done <<< "$LISTA"
echo "conferidos: $ok iguais, $falha diferentes"
