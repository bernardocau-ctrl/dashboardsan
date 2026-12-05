# Pré-registro OSF (versão 2): insegurança alimentar e orçamento, POF 2017-2018 e 2024-2025

Versão 2, de 05/12/2026, que substitui a de 30/11/2026 (nunca enviada). **Ainda não enviado.** O IBGE ainda não liberou
o módulo de condições de vida (EBIA) da POF 2024-2025. Código pronto: `pof2025/ebia.py` (validado) e `pof2025/dia_d.py`.

## Por que a versão 1 foi abandonada

1. Comparava prevalências entre edições **sem testar se a escala mede o mesmo construto** nos dois momentos. Itens
   iguais no papel podem funcionar de modo diferente (mudança de contexto, de entrevistadores, de modo de coleta).
2. A ligação com o orçamento era descritiva (Engel por nível de IA). Uma família em IA grave tem, por definição, menos
   renda; mostrar que gasta proporcionalmente mais com comida, sem condicionar na renda, é quase uma tautologia.
3. Não separava o que a mudança da IA deve à mudança da renda real e da composição das famílias.

## Estimandos e hipóteses

| Código | Estimando | Hipótese pré-registrada |
| --- | --- | --- |
| E1 | Diferença 2025 menos 2018 na IA total e na IA moderada ou grave | H1: ambas negativas (IC 95% abaixo de zero) |
| E2 | Funcionamento diferencial dos 14 itens entre edições (Mantel-Haenszel, estratificado pelo escore dos demais itens; classificação A, B ou C do ETS) | H2: nenhum item com DIF de categoria C |
| E3 | Contrafactual de DiNardo-Fortin-Lemieux: IA de 2018 com a distribuição de renda real, demografia, trabalho e programas de 2025 | Sem hipótese direcional: relatar a fração explicada por bloco, em ordem pré-fixada |
| E4 | Associação entre nível de IA e parcela do orçamento com alimentos **dentro do mesmo décimo de renda real** (regressão fracionária com décimos, tamanho e composição da família e território) | H3: parcela maior na IA moderada ou grave que na segurança, condicional à renda (IC 95% acima de zero) |
| E5 | Gasto alimentar per capita por nível de IA, condicional à renda real | Sem hipótese direcional |
| E6 | Heterogeneidade da mudança da IA entre UFs (τ², I², intervalo de predição, Bayes empírico) | Sem hipótese direcional |

## Medida

EBIA de 14 itens, aplicada à pessoa de referência de cada unidade de consumo, com redação e fluxo idênticos nas duas
edições (manual do agente de 2024-2025, POF 6, Quadro 02). Classificação do IBGE: com menores de 18 anos, 0 / 1-5 / 6-9
/ 10-14; sem menores, 0 / 1-3 / 4-5 / 6-8. A presença de menores vem das idades no registro de moradores.

**Invariância (E2):** para cada item, razão de chances de Mantel-Haenszel entre edições, estratificada pelo escore dos
demais itens do mesmo bloco (8 itens gerais; 6 itens de menores, só domicílios com menores), com IC pelas réplicas.
Critério do ETS: categoria C se |Δ| ≥ 1,5 com Δ = −2,35 ln(OR) e diferença significativa. Se houver item C, a
comparação principal é refeita com o escore sem esse item, e as duas versões são relatadas.

## Inferência

- 2024-2025: 200 pesos replicados do IBGE.
- 2017-2018: 200 réplicas construídas pelo bootstrap de Rao e Wu (1988), reamostrando UPAs nos estratos.
- Edições independentes nas diferenças. Holm nas UFs; meta-análise de efeitos aleatórios (DerSimonian e Laird, 1986;
  REML como sensibilidade).
- DFL: modelo logístico da edição dadas as características, reestimado em cada réplica.

## Validações obrigatórias

1. Prevalência nacional de 2024-2025 igual à publicada pelo IBGE (diferença até 0,1 p.p.). Se diferir, parar.
2. Prevalência de 2017-2018 já reproduzida: 36,73% (IC 95% 35,96 a 37,51) contra 36,7% (35,9 a 37,5) publicada.
3. Comparação com a PNAD Contínua do 4º trimestre de 2024 (mesmo instrumento, outro desenho e período): a diferença
   entre as duas prevalências é relatada e discutida como efeito de desenho e de período, não como tendência.

## Conhecimento prévio

Já visto: prevalências nacionais de 2017-2018 (validação); orçamento de 2024-2025 sem EBIA; PNAD Contínua 2023 e 2024
com o artigo próprio (`pnadc/`), em que a renda real explica parte da queda de 2023 para 2024. Esse achado informa a
expectativa, mas E3 não tem hipótese direcional. Não visto: qualquer EBIA da POF 2024-2025.

## Roteiro do dia D

Antes: enviar este registro ao OSF com embargo; ORCID e conta no SciELO Preprints. Dia 0: baixar os arquivos novos,
rodar `pof2025/dia_d.py`, conferir com o IBGE. Dias 1 a 3: DIF, DFL, condicionais de orçamento, tabelas e figuras.
Dias 4 e 5: revisão. Dia 6 ou 7: preprint e submissão.

## Referências do desenho

- DiNardo J, Fortin NM, Lemieux T. Labor market institutions and the distribution of wages, 1973-1992: a semiparametric approach. Econometrica. 1996;64(5):1001-1044.
- Holland PW, Thayer DT. Differential item performance and the Mantel-Haenszel procedure. In: Wainer H, Braun HI, eds. Test validity. 1988. p. 129-145.
- Hackett M, Melgar-Quiñonez H, Pérez-Escamilla R, Segall-Corrêa AM. Gender of respondent does not affect the psychometric properties of the Brazilian Household Food Security Scale. Int J Epidemiol. 2008. doi:10.1093/ije/dyn084
- Sperandio N, Morais DC, Priore SE. [Perception scales of validated food insecurity: the experience of the countries in Latin America and the Caribbean]. Ciênc Saúde Coletiva. 2018. doi:10.1590/1413-81232018232.08562016
- Cezimbra VG, Bastos JL, Reichenheim ME. [Invariance of the Brazilian Food Insecurity Scale: analysis of demographic groups based on the Brazilian National Household Sample Survey]. Cad Saúde Pública. 2026. doi:10.1590/0102-311XPT115125
- Rao JNK, Wu CFJ. Resampling inference with complex survey data. J Am Stat Assoc. 1988;83:231-241.
- Miguel IDVC et al. Cad Saúde Pública. 2025. doi:10.1590/0102-311XEN076325
