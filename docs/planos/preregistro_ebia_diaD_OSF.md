# Dia D da EBIA: pré-registro e roteiro (POF 2024-2025)

Cópia do documento https://claude.ai/artifact/XhUhcY777cg28KCZxZfYr1 em 30/11/2026. **Ainda não enviado ao OSF.**
O IBGE ainda não liberou a EBIA da POF 2024-2025 (o arquivo de condições de vida não está nos microdados de 27/11/2026).

## Onde estamos

| Peça | Estado | Evidência |
| --- | --- | --- |
| Mesma escala nas duas POFs | Confirmado | Manual do agente da POF 2024-2025, POF 6, Quadro 02: mesmas 14 perguntas, redação e fluxo de 2017-2018 |
| `pof2025/ebia.py` | Validado | Na POF 2017-2018 reproduz a IA total de 36,73% (IC 95% 35,96 a 37,51); publicado: 36,7% (35,9 a 37,5), Miguel et al. 2025 |
| `pof2025/dia_d.py` | Testado | Acha sozinho as 14 perguntas no dicionário; roda tudo em ~12 s (teste com dados sintéticos, números descartados) |
| Base de famílias 2024-2025 | Pronta | Conferida com as tabelas do IBGE |
| Manuscrito-base | Pronto | `docs/artigo_ebia/manuscrito_ebia_preprint.docx` |

## Roteiro

Antes da liberação: orientadora revisa; enviar ao OSF com embargo; ORCID e conta no SciELO Preprints; revisar
introdução e métodos.

Dia 0: baixar Dados, Programas de Leitura e Documentação novos; rodar
`python3 -I pof2025/dia_d.py <Dados.zip> <Leitura.R> <Dicionario.xls> <base_uc.pkl> <pasta POF 2017-2018> <saida.json>`;
conferir a prevalência nacional com a tabela do IBGE (até 0,1 p.p. de diferença).
Dias 1 a 3: tabelas, figuras, manuscrito, painel. Dias 4 e 5: revisão. Dia 6 ou 7: liberar o OSF, PDF, SciELO
Preprints e revista.

## Hipóteses

**Título:** Insegurança alimentar e orçamento das famílias brasileiras: mudança entre a POF 2017-2018 e a POF 2024-2025.

- **H1 (confirmatória).** IA total e IA moderada ou grave menores em 2024-2025 que em 2017-2018 (IC 95% da diferença
  abaixo de zero).
- **H2 (confirmatória).** Em 2024-2025, o Engel cresce com a gravidade da IA: IA grave menos segurança > 0 (IC 95%,
  mesmas réplicas) e ordem crescente dos quatro níveis.
- **H3 (confirmatória).** A queda da IA moderada ou grave (p.p.) é maior em Norte+Nordeste que em Sul+Sudeste
  (IC 95% do contraste abaixo de zero).

## Dados, variáveis e conhecimento prévio

Microdados públicos: POF 2017-2018 (13/07/2023) e POF 2024-2025 (orçamento 27/11/2026; condições de vida na data da
liberação). Unidade: unidade de consumo. Classificação da EBIA: com menores de 18 anos, 0 / 1-5 / 6-9 / 10-14; sem
menores, 0 / 1-3 / 4-5 / 6-8; presença de menores pelas idades dos moradores. Engel = alimentação / despesa corrente
(razão de totais). Recortes: região, UF e 9 fatores do painel.

Já visto: prevalências nacionais de 2017-2018 (validação); orçamento de 2024-2025 sem EBIA; PNAD Contínua 2023 e 2024
(sugerem queda e motivaram a direção de H1; ver `pnadc/`). Não visto: qualquer EBIA da POF 2024-2025; prevalências de
2017-2018 por região e UF calculadas pelos autores.

## Plano de análise

Proporções ponderadas; Engel como razão de totais. Variância: 200 réplicas em 2024-2025; Taylor (estrato e UPA) em
2017-2018. H1: diferença entre edições independentes. H2: contraste com as mesmas réplicas. H3: contraste entre as
diferenças regionais. Exploratórias: UFs com Holm; 9 fatores; gasto per capita, % fora do domicílio e % com Bolsa
Família por nível de IA; comparação com a PNAD Contínua 2024. Regras: n < 30 suprimido; alerta se CV > 15%.
Robustez: presença de menores pelo padrão de respostas; divisor 199.

Declaração de veracidade e dispensa de CEP (Res. CNS 510/2016) como no pré-registro do Engel.
