# Pré-registro OSF: Engel na POF 2024-2025

Cópia do documento https://claude.ai/artifact/KAzT6Bshu6CkUwHa1XJVMB em 30/11/2026. Texto para o modelo de
pré-registro de dados secundários do OSF; os trechos entre colchetes precisam ser preenchidos. **Ainda não enviado.**

## Como enviar

1. Crie uma conta em https://osf.io e vincule o seu ORCID (a orientadora faz o mesmo).
2. Crie um projeto "Engel POF 2024-2025" e adicione a orientadora como colaboradora.
3. Em Registries, escolha o modelo de pré-registro de dados secundários (van den Akker et al. 2021).
4. Cole cada seção abaixo no campo correspondente. Anexe o PDF deste documento como material suplementar.
5. Na privacidade, escolha embargo (até 4 anos; a data de envio fica gravada). Libere no dia do preprint.
6. Os administradores do projeto aprovam o registro por e-mail. Só depois disso ele vale.

Regra de ouro: as análises confirmatórias não podem ser rodadas antes de o registro ser enviado.

## Título, autores e descrição

**Título:** Média estável, territórios em sentidos opostos: o peso da alimentação no orçamento das famílias brasileiras
entre a POF 2017-2018 e a POF 2024-2025 (análise de dados secundários).

**Autores:** Bernardo Castanho Santos Caú [ORCID], PPGSAN, UNIRIO; Naiara Sperandio [ORCID], mesma afiliação.

**Descrição:** O coeficiente de Engel, a parcela da despesa familiar destinada à alimentação, é um indicador clássico de
vulnerabilidade econômica no acesso aos alimentos. Este estudo compara o Engel das famílias brasileiras nas POF
2017-2018 e 2024-2025, para o Brasil, as 5 regiões, as 27 UFs e os décimos de renda per capita, e separa quanto da
mudança decorre do gasto com alimentos e quanto decorre da despesa total. A inferência considera o plano amostral das
duas pesquisas.

## Perguntas e hipóteses

**Pergunta:** o peso da alimentação na despesa corrente das famílias mudou entre 2017-2018 e 2024-2025? Em que
territórios e faixas de renda, e por variação do gasto com alimentos ou da despesa total?

- **H1 (descritiva, parcialmente já observada).** A diferença nacional do Engel entre as POFs é pequena (IC 95% da
  diferença contido em ±1 ponto percentual), enquanto pelo menos 5 UFs apresentam diferenças significativas após
  correção de Holm, em sentidos opostos.
- **H2 (confirmatória).** Nas UFs com queda significativa do Engel, mais de 50% da variação logarítmica do Engel vem do
  aumento real da despesa corrente média por família, e não da redução real do gasto com alimentação.
- **H3 (confirmatória).** A queda do Engel é maior nos décimos inferiores de renda per capita real: a média das
  diferenças dos décimos 1 a 3 é menor que a dos décimos 8 a 10.
- **H4 (confirmatória).** Na decomposição da variação nacional, o componente "dentro das UFs" é negativo e o componente
  "entre UFs" (mudança no peso de cada UF na despesa nacional) é positivo.

Resultados contrários a H2, H3 ou H4 serão relatados com o mesmo destaque que os favoráveis.

## Dados

| Item | POF 2017-2018 | POF 2024-2025 |
| --- | --- | --- |
| Acesso | Público, FTP do IBGE | Público, FTP do IBGE |
| Versão usada | Dados de 13/07/2023 (ver `dados/baixar_microdados.sh`) | Arquivos de 27/11/2026 |
| Amostra | Cerca de 58 mil domicílios, dois estágios | [conferir na documentação] |
| Desenho | Estratos e UPAs (sem pesos replicados) | Estratos, UPAs e 200 pesos replicados bootstrap |
| Peso | PESO_FINAL | PESO_FINAL e REP_POF_1 a REP_POF_200 |

## Variáveis e unidade de análise

Unidade: a unidade de consumo (família). Não há variável manipulada.

| Variável | Definição | Papel |
| --- | --- | --- |
| Gasto com alimentação | Despesa monetária e não monetária com alimentação no domicílio e fora, pelo tradutor de alimentação | Numerador |
| Despesa corrente | Consumo mais outras despesas correntes, pelo tradutor de despesa geral | Denominador principal |
| Rendimento total | Monetário e não monetário, sem variação patrimonial | Denominador alternativo |
| Coeficiente de Engel | Razão de totais ponderados, em % | Desfecho |
| Renda per capita real | Rendimento total / moradores, a preços de 2024-2025 pelo IPCA | Define os décimos |
| UF e região | Código da UF | Recorte |
| Programas sociais | Bolsa Família (ou Auxílio Brasil), auxílio-gás, auxílio-alimentação | Recorte exploratório |

A construção só é aceita se reproduzir as tabelas do IBGE de cada edição com diferença de até 0,1 p.p. no Engel
nacional e por UF.

## Conhecimento prévio dos dados

Já visto (não confirmatório): Engel 2024-2025 com IC para Brasil, regiões, 27 UFs e 9 fatores (painel v75); o mesmo
entre famílias com Bolsa Família; valores de 2017-2018 por UF das tabelas do IBGE, sem erro-padrão (comparação
informal: Engel nacional estável, 15,3% e 15,2%, quedas em várias UFs do Norte e Nordeste). Por isso a H1 é descritiva.

Não visto (confirmatório): erro-padrão de 2017-2018; testes formais das diferenças; décimos de renda real; as
decomposições. Observação: os microdados de 2017-2018 foram baixados em 30/11/2026 apenas para validar a EBIA (outro
estudo); nenhuma despesa ou Engel de 2017-2018 foi calculado a partir deles.

## Plano de análise

- **Estimador:** E = 100 × Σ wA / Σ wD por grupo e edição.
- **Variância:** 2024-2025 pelas 200 réplicas (EP = raiz da soma dos quadrados dos desvios / 200); 2017-2018 por
  linearização de Taylor com estrato e UPA.
- **H1:** diferença entre edições independentes, EP pela raiz da soma das variâncias; Holm nas 27 UFs (α = 0,05).
- **H2:** Δln E = Δln A − Δln D (A e D médios por família, IPCA geral); apoiada se −Δln D / Δln E > 0,5 com IC 95%
  acima de 0,5 (método delta) na maioria das UFs com queda significativa.
- **H3:** contraste C = média de ΔE nos décimos 1 a 3 menos média nos décimos 8 a 10; apoiada se o IC 95% ficar abaixo de zero.
- **H4:** ΔE = Σ s̄ ΔE_g + Σ Ē_g Δs (s = parcela da UF na despesa nacional); apoiada se o primeiro termo for negativo e
  o segundo positivo, ambos com IC sem o zero.
- **Regras:** bicaudal, α = 0,05; células com n < 30 suprimidas; alerta se CV > 15%; sem exclusão de famílias.
- **Robustez:** rendimento como denominador; sem parcela não monetária; só alimentação no domicílio; IPCA de alimentos
  para A; divisor 199.
- **Exploratórias:** Engel por Bolsa Família, auxílio-gás e auxílio-alimentação dentro do décimo; % fora do domicílio;
  Engel por EBIA, se liberada.

## Declaração

Os autores declaram que preencheram este registro de forma verdadeira e que não existe outro pré-registro com estas
hipóteses e dados. Dados públicos e não identificáveis; dispensa de CEP pela Res. CNS 510/2016, art. 1º, parágrafo
único, II e III.
