# Pré-registro OSF (versão 2): curvas de Engel na POF 2017-2018 e 2024-2025

Versão 2, de 05/12/2026, que substitui a versão de 30/11/2026 (nunca enviada ao OSF). **Ainda não enviado.**
Modelo: pré-registro de análise de dados secundários (van den Akker et al., 2021).

## Por que a versão 1 foi abandonada

1. Usava só o Engel **agregado** (razão de totais: soma do gasto com alimentos sobre soma da despesa). Essa medida é
   "plutocrática": cada família pesa na proporção do seu gasto, de modo que os 10% mais ricos dominam o resultado. A
   estabilidade dela (15,3% e 15,2%) não diz nada sobre a família típica.
2. Não tinha teoria. A lei de Engel prevê que, com renda real maior, a parcela com alimentos cai. Se a renda real subiu
   entre 2018 e 2025 e o Engel não caiu, a explicação candidata é o aumento do preço relativo dos alimentos, que desloca
   a curva para cima quando a demanda por alimentos é inelástica a preço. Isso é testável, e a versão 1 não testava.
3. As decomposições propostas eram contábeis (numerador e denominador), sem modelo de comportamento.

## Pergunta e estimandos

**Pergunta:** a parcela do orçamento destinada à alimentação mudou entre as POFs? A mudança decorre do deslocamento
**ao longo** da curva de Engel (mais renda real, mudança demográfica) ou do deslocamento **da** curva (preços relativos,
hábitos, medição)?

Estimandos primários, todos com IC 95%:

| Código | Estimando | Definição |
| --- | --- | --- |
| E1 | Engel "democrático" | Média ponderada das parcelas de cada família (w_i = alimentos_i / despesa de consumo_i), por edição, e a diferença |
| E2 | Engel agregado ("plutocrático") | Razão de totais, por edição, e a diferença |
| E3 | Carga alimentar elevada | % de famílias com w_i ≥ 30% e ≥ 40% |
| E4 | Inclinação da curva de Engel | β do modelo de Working-Leser em cada edição; elasticidade-renda dos alimentos η = 1 + β / w̄ |
| E5 | Decomposição de Oaxaca-Blinder da mudança de E1 | Parte "ao longo da curva" (características) e parte "deslocamento da curva" (coeficientes) |
| E6 | Heterogeneidade entre UFs | τ², I² e intervalo de predição da mudança de E1 nas 27 UFs (meta-análise de efeitos aleatórios) |

## Modelo

Curva de Engel de Working-Leser, com termo quadrático (Banks, Blundell e Lewbel, 1997), estimada separadamente em cada
edição, com o peso amostral:

```
w_i = α + β ln(x_i / n_i) + λ [ln(x_i / n_i)]² + γ ln(n_i) + δ' Z_i + u_i
```

- x_i: despesa de consumo da família em reais de 2024-2025 (IPCA geral); n_i: moradores;
- Z_i: composição etária (proporções de menores de 5, 5 a 17 e 60 anos ou mais), região, urbano ou rural, sexo e idade
  da pessoa de referência;
- **Endogeneidade:** ln x contém o próprio gasto com alimentos e tem erro de medida (registro de 7 dias para alimentos).
  Por isso ln x é instrumentado pelo ln do rendimento per capita (e seu quadrado), em mínimos quadrados em dois estágios,
  procedimento padrão nessa literatura. O teste de Hausman é relatado.

**Decomposição (E5):** Δw̄ = (Z̄₂₅ − Z̄₁₈)'b₁₈ [ao longo da curva] + Z̄₂₅'(b₂₅ − b₁₈) [deslocamento da curva], com a versão
de referência inversa e a de Neumark como sensibilidade. A parte "ao longo da curva" é subdividida em renda real,
tamanho e composição da família e território.

**Preços relativos:** variação acumulada do IPCA de alimentação e bebidas e do IPCA geral entre as datas de referência
das duas POFs (IBGE, SIDRA). O sinal esperado do deslocamento da curva é derivado dessa variação.

## Hipóteses

- **H1.** A renda real (despesa de consumo real per capita) cresceu entre as POFs, e a parte "ao longo da curva" de E5 é
  negativa (IC 95% abaixo de zero).
- **H2.** Se o preço relativo dos alimentos subiu entre as datas de referência, a parte "deslocamento da curva" é
  positiva (IC 95% acima de zero). Se não subiu, H2 é declarada não testável, sem mudar a análise.
- **H3.** E1 e E2 divergem: a diferença entre as mudanças de E1 e de E2 tem IC 95% sem o zero. Isso mostraria que a
  estabilidade do Engel agregado esconde mudanças na família típica.
- **H4.** A mudança de E1 varia entre UFs além do erro amostral: τ² > 0, com teste Q de Cochran p < 0,05 e I² > 50%.

Resultados contrários são relatados com o mesmo destaque.

## Inferência

- 2024-2025: os 200 pesos replicados bootstrap do IBGE.
- 2017-2018: o IBGE não fornece pesos replicados. **Construímos 200 réplicas pelo bootstrap de reescalonamento de Rao e
  Wu (1988)**, reamostrando UPAs dentro dos estratos, com o mesmo número de réplicas de 2024-2025. Isso dá o mesmo
  tratamento de variância às duas edições e permite propagar a incerteza nas decomposições.
- Edições independentes: a variância de uma diferença é a soma das variâncias.
- Holm nas 27 UFs; meta-análise de efeitos aleatórios (DerSimonian e Laird, 1986; REML como sensibilidade; I² de
  Higgins e Thompson, 2002) e estimativas empíricas de Bayes para as UFs.

## Robustez

1. Despesa total (com outras despesas correntes) no lugar da despesa de consumo.
2. Sem a parcela não monetária (produção própria, doações).
3. Só alimentação no domicílio.
4. Sem o aluguel estimado de quem mora em casa própria.
5. Curva sem instrumento (MQO), para mostrar o tamanho do viés.
6. Exclusão de famílias com gasto alimentar zero no período de registro (o registro de 7 dias gera zeros por
   infrequência de compra); e modelo de Tobit como alternativa.

## Validação antes de qualquer resultado

As estimativas pontuais de E2 por UF precisam reproduzir as tabelas publicadas pelo IBGE em cada edição (diferença de
até 0,1 p.p.). Em 2024-2025 isso já foi verificado (painel v75).

## Conhecimento prévio

Já visto: E2 de 2024-2025 por UF e fatores (painel v75); E2 de 2017-2018 por UF nas tabelas do IBGE. Não visto: E1, E3,
E4 e E5 em qualquer edição; qualquer cálculo com os microdados de despesa de 2017-2018 (esses microdados foram baixados
em 30/11/2026 apenas para validar a EBIA, em outro estudo).

## Referências do desenho

- Working H. Statistical laws of family expenditure. J Am Stat Assoc. 1943;38:43-56.
- Leser CEV. Forms of Engel functions. Econometrica. 1963;31:694-703.
- Banks J, Blundell R, Lewbel A. Quadratic Engel curves and consumer demand. Rev Econ Stat. 1997;79(4):527-539.
- Oaxaca R. Male-female wage differentials in urban labor markets. Int Econ Rev. 1973.
- Blinder AS. Wage discrimination: reduced form and structural estimates. J Hum Resour. 1973.
- Rao JNK, Wu CFJ. Resampling inference with complex survey data. J Am Stat Assoc. 1988;83:231-241.
- DerSimonian R, Laird N. Meta-analysis in clinical trials. Control Clin Trials. 1986;7:177-188. doi:10.1016/0197-2456(86)90046-2
- Higgins JPT, Thompson SG. Quantifying heterogeneity in a meta-analysis. Stat Med. 2002;21:1539-1558. doi:10.1002/sim.1186
- Vaz DV, Hoffmann R. Elasticidade-renda e concentração das despesas com alimentos no Brasil. Rev Econ. 2020;41(75). doi:10.5380/re.v41i75.70940
- van den Akker OR et al. Preregistration of secondary data analysis: a template and tutorial. Meta-Psychology. 2021.
