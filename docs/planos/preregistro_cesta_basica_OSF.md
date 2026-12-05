# Pré-registro OSF: a desoneração dos alimentos na reforma tributária, quem se beneficia, com que alimentos e o que o cashback muda (POF 2024-2025)

Versão 1, de 05/12/2026. **Ainda não enviado ao OSF.** Nenhuma estimativa de incidência foi calculada.
Modelo: pré-registro de análise de dados secundários (van den Akker et al., 2021).

## Contexto e lacuna

A Lei Complementar 214/2025, que regulamenta a reforma tributária sobre o consumo, criou cinco tratamentos para os
alimentos comprados pelas famílias. A versão consolidada no Planalto, com as alterações da LC 227/2026, foi lida
em 05/12/2026 (ref. 1):

| Tratamento | Base legal | Exemplos |
| --- | --- | --- |
| Alíquota zero (Cesta Básica Nacional) | art. 125 e Anexo I | arroz, feijões, leite, leite em pó, carnes, peixes (exceto nobres), café, farinhas de mandioca, milho e trigo, açúcar, massas, pão francês, manteiga, margarina, queijos listados, sal, mate |
| Alíquota zero (hortícolas, frutas e ovos) | art. 148 e Anexo XV | ovos, hortaliças, frutas frescas ou congeladas sem açúcar, raízes e tubérculos, cocos |
| Redução de 60% | art. 135 e Anexo VII; art. 137 | óleos vegetais, mel, pão de forma, extrato de tomate, sucos e polpas sem açúcar, iogurtes e bebidas lácteas, outras farinhas; produtos agropecuários *in natura* |
| Redução de 40% | arts. 273 e 275 | alimentação em bares, restaurantes e lanchonetes |
| Imposto Seletivo, além do IVA | art. 409 e Anexo XVII | bebidas açucaradas (NCM 2202.10.00); alíquota a ser fixada em lei ordinária (art. 422) |

O restante paga a alíquota-padrão do IVA dual (CBS e IBS). Em 2024, a estimativa do Ministério da Fazenda para essa
alíquota passou de 26,5% para cerca de 28% depois das mudanças feitas pela Câmara (ref. 2). Ela ainda não foi fixada.

Também há a devolução (cashback) para famílias do CadÚnico com renda per capita de até meio salário mínimo (art. 113).
Devolve-se 20% da CBS e 20% do IBS pagos no consumo em geral, e 100% da CBS e 20% do IBS no gás de cozinha (botijão de
até 13 kg), na energia, na água, no esgoto e nas telecomunicações (art. 118). A devolução é calculada sobre o consumo
registrado em nota fiscal com o CPF da família (art. 117) e exclui os bens sujeitos ao Imposto Seletivo (art. 117,
§ 2º, I, na redação da LC 227/2026).

**O que já se sabe.** Encontramos três estudos com dados da POF, todos com a POF 2017-2018 e anteriores à lista final:

- Vale et al. (Banco Mundial, 2023; ref. 3) simularam cenários com a cesta da Lei 10.925/2004. Concluíram que a
  isenção ampla beneficia os mais ricos em reais e que trocar parte dela por cashback focalizado reduz a regressividade.
- Barbosa e Carvalho (Ipea, TD 3228, 2026; ref. 4) estimaram um sistema de demanda QUAIDS. Concluíram que a desoneração
  reduz a pobreza, mas beneficia mais as famílias de renda alta.
- Da Silva et al. (SciELO Preprints, 2024; ref. 5) mostraram que os alimentos da cesta do Decreto 11.936/2024 eram
  84% das calorias adquiridas pelas famílias de baixa renda. Não trataram de tributos.

**Lacuna.** Até onde encontramos, nenhum estudo fez quatro coisas que este pretende fazer:

1. Usar a POF 2024-2025, divulgada em 27/11/2026.
2. Classificar cada item pelas listas efetivamente aprovadas, que se afastaram da cesta do decreto (a margarina e o
   requeijão, por exemplo, entraram no Anexo I).
3. Simular o cashback como a lei o define: percentuais, exclusão do Imposto Seletivo e exigência de nota fiscal.
4. Cruzar a incidência tributária com a classificação NOVA, para saber quanto do benefício fiscal vai para alimentos
   ultraprocessados.

**Relação com os outros trabalhos do autor.** Não há sobreposição:

- O artigo submetido à Global Food Security é uma correlação ecológica por UF entre ultraprocessados e insegurança
  alimentar.
- O Estudo 2 (https://osf.io/m2gz6) trata de insegurança alimentar e dieta individual na POF 2017-2018.
- O artigo de Engel trata da parcela do orçamento destinada à alimentação.

Este estudo usa a mesma base do Engel (`pof2025/base_familias.py`), mas faz outra pergunta. Os dois outros serão
citados na discussão.

## Pergunta e estimandos

**Pergunta:** no regime pleno da reforma, como se distribuem entre as famílias o benefício fiscal implícito nos
alimentos e o cashback? Quanto desse benefício recai sobre alimentos *in natura* ou minimamente processados, e quanto
sobre ultraprocessados? Uma alternativa de mesmo custo, com mais cashback e menos alíquota reduzida, distribuiria melhor?

Definições: τ é a alíquota-padrão; τᵢ é a alíquota efetiva do item i (0, 0,4τ, 0,6τ ou τ); xₕᵢ é o gasto monetário
anual da família h com o item i, pela caderneta coletiva e pela despesa individual (alimentação fora de casa).

| Código | Estimando | Definição |
| --- | --- | --- |
| E1 | Benefício fiscal implícito por família | Bₕ = Σᵢ [xₕᵢ/(1+τᵢ)]·(τ − τᵢ): imposto que a família deixa de pagar em relação a um IVA uniforme sobre os alimentos |
| E2 | Distribuição do benefício | Bₕ médio em R$ e em % da renda, por décimo de renda per capita; parcela do benefício total que chega aos 40% mais pobres; índice de concentração de B |
| E3 | Progressividade do IVA sobre alimentos | Índice de Kakwani (ref. 6): concentração do imposto pago menos Gini da renda, com e sem as reduções, e com e sem o cashback |
| E4 | Cashback | Valor anual devolvido às famílias elegíveis (proxy na POF) e carga líquida (imposto menos devolução) em % da renda, por décimo |
| E5 | Composição do benefício pela NOVA | Parcela de B que recai sobre os grupos 1+2, 3 e 4 da NOVA (ref. 7), no total e por décimo; parcela de ultraprocessados dentro do Anexo I |
| E6 | Alternativa de mesmo custo | Tributar todos os alimentos à alíquota-padrão e devolver a mesma receita (a soma de B na amostra) às famílias elegíveis: (a) como valor fixo por pessoa; (b) como cashback maior. Compara-se a carga líquida por décimo com E4 |
| E7 | Imposto Seletivo sobre bebidas açucaradas | Carga em R$ e em % da renda por décimo, nos cenários de alíquota de 10% e 20%, lembrando que ele não entra no cashback |

O benefício fiscal é medido **em relação a um IVA uniforme**, e não em relação aos tributos de hoje (PIS/Cofins, ICMS).
Medir o conteúdo tributário atual exigiria um modelo de insumo-produto, fora do escopo do estudo. O texto deixará claro
que E1 não é "quanto a cesta vai ficar mais barata".

## Classificação dos itens (feita antes de olhar qualquer valor)

1. **Universo.** São os códigos V9001 de alimentos e bebidas da caderneta coletiva, mais a alimentação fora de casa
   da despesa individual. Um levantamento de viabilidade (05/12/2026) mostrou 5.026 códigos com gasto monetário; 802
   cobrem 90% do gasto e 1.267 cobrem 95%. Os itens não alimentares da caderneta (sabão, ração) ficam fora. Os produtos
   de higiene do Anexo VIII entram apenas numa análise secundária.
2. **Regime tributário.** Dois codificadores, o autor e um segundo nutricionista, classificam cada código
   independentemente, sem ver o gasto. Cada um atribui o regime (zero, 60%, 40%, padrão, Seletivo) pela NCM provável e
   pelo texto dos Anexos. Itens ambíguos recebem uma classificação "menor carga" e uma "maior carga". Exemplos: "pão"
   sem especificação (francês, de forma ou doce), "suco" (natural ou néctar adoçado), "queijo" sem tipo, "refrigerante
   diet" (o NCM 2202.10.00 inclui bebidas com edulcorantes).
3. **NOVA.** Os mesmos codificadores classificam cada código pela NOVA, seguindo as boas práticas de Martinez-Steele
   et al. (ref. 7). Itens ambíguos recebem uma classificação alternativa.
4. **Concordância.** Calcula-se o kappa de Cohen, simples e ponderado pelo gasto. Meta: kappa ≥ 0,80 antes do
   consenso. As divergências são resolvidas por consenso, com registro do motivo, e publicadas.
5. **Ordem.** O dicionário código → regime → NOVA é congelado e depositado no OSF antes de ser ligado aos valores.

## Elegibilidade ao cashback na POF

A POF não identifica a inscrição no CadÚnico. A proxy principal é a renda per capita da família de até meio salário
mínimo na data de referência da POF (a conferir na documentação). Sensibilidade: (a) receber Bolsa Família; (b) as
duas condições juntas.

A exigência de nota fiscal com CPF não é observável. O cashback é simulado com taxas de formalização φ de 100%, 70% e
50% do consumo elegível, e o texto apresentará esse número como a principal incerteza do cashback.

A divisão de τ entre CBS e IBS ainda não está fixada. A parcela da CBS α é tratada como parâmetro: 0,30, 0,35 e 0,40.

## Parâmetros e cenários

| Parâmetro | Principal | Sensibilidade |
| --- | --- | --- |
| Alíquota-padrão τ | 28% | 26,5% |
| Repasse ao preço | 100% | 70% e 50% (escala os valores em R$, não as parcelas) |
| Formalização φ (cashback) | 70% | 100% e 50% |
| Parcela CBS α | 0,35 | 0,30 e 0,40 |
| Imposto Seletivo (bebidas açucaradas) | 20% | 10% |
| Classificação ambígua | consenso | limites "menor" e "maior carga" |

O modelo é estático: as quantidades compradas não mudam com os preços. Para mudanças pequenas de preço, o valor obtido
é uma aproximação de primeira ordem da variação de bem-estar. A resposta da demanda foi estimada por Barbosa e
Carvalho (ref. 4) e é discutida, não reestimada.

## Hipóteses

- **H1.** O benefício implícito em reais (E1) cresce ao longo dos décimos de renda, mas, em % da renda, é maior nos
  décimos inferiores. Teste: diferença D10 − D1 em R$ (> 0) e em % da renda (< 0), com IC 95%.
- **H2.** Menos de 40% do benefício total chega aos 40% mais pobres. Teste: IC 95% da parcela inteiramente abaixo de 40%.
- **H3.** A alternativa de mesmo custo (E6) produz carga líquida menor nos dois décimos inferiores do que o desenho da
  lei. Teste: diferença por décimo, IC 95%, nos cenários de φ. Esperamos que H3 dependa de φ, e esse resultado
  condicional será relatado como tal.
- **H4 (exploratória, sem direção prevista).** A parcela do benefício que recai sobre ultraprocessados difere entre
  décimos de renda.
- **H5.** A carga do Imposto Seletivo em % da renda é maior nos décimos inferiores (regressiva em termos relativos).

## Inferência

Todas as estimativas usam o peso final da POF e os 200 pesos de replicação bootstrap do IBGE (REP_POF_1 a 200), com
erro-padrão igual ao desvio-padrão das réplicas em torno da estimativa (`pof2025/estimativas.py`). Os décimos são
recalculados em cada réplica. As diferenças entre décimos e entre cenários usam as mesmas réplicas, o que preserva a
covariância. Índices de concentração e de Kakwani usam a fórmula da covariância ponderada.

Os resultados por décimo têm 10 comparações por estimando. As hipóteses H1 a H5 são testes pré-especificados e não
serão corrigidas. Todo o resto (regiões, cor ou raça, presença de crianças) é exploratório e será apresentado só com
IC 95%.

## Robustez

1. Ordenação das famílias pela despesa total per capita, em vez da renda: a despesa aproxima melhor a renda permanente.
2. Escala de equivalência da OCDE modificada, em vez da renda per capita.
3. Inclusão das aquisições não monetárias. Elas não pagam imposto, mas mudam o denominador. Representam cerca de 3% do
   valor da caderneta.
4. Exclusão da alimentação fora de casa.
5. Os limites de classificação ambígua (regime e NOVA).
6. Todos os cenários da tabela de parâmetros.

## Validação antes de qualquer resultado

- Reproduzir o gasto médio mensal com alimentação no domicílio e fora dele da Tabela 1.1.7 do IBGE. Isso já é feito
  para o painel em `pof2025/conferir_composicao.py`.
- Reproduzir a renda per capita média por décimo das tabelas de rendimento.
- Publicar o dicionário de classificação e o kappa.

## Conhecimento prévio dos dados

O autor já publicou no painel (v75) o gasto médio por 57 subgrupos de alimentos, o coeficiente de Engel e o valor
médio da cesta básica recebida. Ele não calculou nenhuma medida de incidência tributária, nem classificou itens por
regime tributário ou pela NOVA na POF 2024-2025. O levantamento de viabilidade de 05/12/2026 contou apenas quantos
códigos cobrem o gasto e quais são os 25 maiores. Para reduzir o risco de decisões guiadas pelos dados, o dicionário
de classificação é feito às cegas quanto aos valores e congelado antes da análise.

## Limitações declaradas desde já

- Incidência estática, sem reação da demanda nem dos preços relativos entre setores.
- Comparação com um IVA uniforme, e não com o sistema atual.
- Cashback simulado com proxies de elegibilidade e de formalização.
- A "neutralidade" de E6 vale dentro da amostra da POF, que não cobre o consumo do governo nem o das empresas.
- A alíquota do Imposto Seletivo ainda não existe e entra apenas por cenários.

## Produto e cronograma

Cronograma:

1. Pré-registro e dicionário de classificação no OSF.
2. Análise, cerca de 2 semanas depois.
3. Preprint no SciELO Preprints.

Revistas candidatas, a decidir com a orientadora: Cadernos de Saúde Pública, Revista de Saúde Pública ou Public
Health Nutrition. Código previsto: `pof2025/cesta_tributos.py` (ainda não escrito).

## Referências

1. Brasil. Lei Complementar nº 214, de 16 de janeiro de 2025 (texto compilado, com a LC 227/2026). https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm
2. CNN Brasil. Alterações feitas pela Câmara elevam para 28% alíquota geral da reforma tributária, diz estudo da Fazenda. 23 ago. 2024. https://www.cnnbrasil.com.br/economia/macroeconomia/alteracoes-feitas-pela-camara-elevam-para-28-aliquota-geral-da-reforma-tributaria-diz-estudo-da-fazenda/ (substituir pela nota técnica original da Fazenda no manuscrito)
3. Vale R, Lara Ibarra G, Fleury E, Trzcinski K. Impactos distributivos da reforma tributária no Brasil: cenários relativos à isenção da Cesta Básica. Banco Mundial; out. 2023. https://openknowledge.worldbank.org/bitstreams/609e1a28-ad38-4238-becf-dcfe99b6403e/download
4. Barbosa ALNH, Carvalho SS. A desoneração da cesta básica nacional: efeitos distributivos e sobre o bem-estar das famílias brasileiras. Brasília: Ipea; 2026. (Texto para Discussão, 3228). https://dx.doi.org/10.38116/td3228-port
5. Silva MAL, Rodrigues LB, Brito SA, Lage LG, Louzada MLC. Aquisição de alimentos que compõem a nova cesta básica pelas famílias brasileiras de baixa renda em 2017-18: distribuição socioeconômica e demográfica. SciELO Preprints; 2024. https://doi.org/10.1590/SciELOPreprints.9349
6. Kakwani NC. Measurement of tax progressivity: an international comparison. Econ J. 1977;87(345):71-80. https://ideas.repec.org/a/ecj/econjl/v87y1977i345p71-80.html
7. Martinez-Steele E, Khandpur N, Batis C, et al. Best practices for applying the Nova food classification system. Nat Food. 2023;4(6):445-448. https://doi.org/10.1038/s43016-023-00779-w
8. Louzada MLC, et al. Classificação de alimentos Nova: uma contribuição da epidemiologia brasileira. Rev Bras Epidemiol. 2025;28:e250027. https://www.scielo.br/j/rbepid/a/YMWL7H4pxvswkJSsb8qYtGQ/?lang=pt (cita o Decreto 11.936/2024 e a cesta sem ultraprocessados)
9. van den Akker OR, et al. Preregistration of secondary data analysis: a template and tutorial. Meta-Psychology. 2021;5. https://doi.org/10.15626/MP.2020.2625
