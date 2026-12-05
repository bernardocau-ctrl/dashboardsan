// Gera o manuscrito-base do artigo Engel POF 2024-2025 para o preprint (SciELO Preprints).
// Uso: node gerar_manuscrito.js <saida.docx>
// Trechos em amarelo = a preencher depois das analises confirmatorias (ver pre-registro no OSF).
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat, Footer, PageNumber,
  ExternalHyperlink, PageBreak } = require('docx');

const OUT = process.argv[2] || 'manuscrito_engel_preprint.docx';
const FONT = 'Times New Roman';
const SZ = 24; // 12 pt

const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: SZ, ...o });
const pend = t => run('[' + t + ']', { highlight: 'yellow' });
const kids = x => (Array.isArray(x) ? x : [x]).map(t => typeof t === 'string' ? run(t) : t);
const p = (x, o = {}) => new Paragraph({ spacing: { after: 160, line: 360 }, alignment: AlignmentType.JUSTIFIED, ...o, children: kids(x) });
const h1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 160 }, children: [run(t, { bold: true, size: 26 })] });
const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 120 }, children: [run(t, { bold: true, italics: true })] });
const b = t => run(t, { bold: true });
const it = t => run(t, { italics: true });
const item = x => new Paragraph({ numbering: { reference: 'mk', level: 0 }, spacing: { after: 80, line: 340 }, children: kids(x) });
const link = (t, url) => new ExternalHyperlink({ link: url, children: [run(t, { style: 'Hyperlink' })] });
const eq = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [run(t, { italics: true })] });
const ref = (n, partes) => new Paragraph({ spacing: { after: 100, line: 300 }, indent: { left: 360, hanging: 360 },
  children: [run(n + '. '), ...kids(partes)] });

const rosto = [
  p(b('Renda real, preços relativos e o peso da alimentação no orçamento das famílias brasileiras: curvas de Engel na POF 2017-2018 e 2024-2025'), { alignment: AlignmentType.LEFT }),
  p(it('Real income, relative prices and the food budget share of Brazilian households: Engel curves in the 2017-2018 and 2024-2025 Household Budget Surveys'), { alignment: AlignmentType.LEFT }),
  p('Título resumido: Curvas de Engel nas POFs', { alignment: AlignmentType.LEFT }),
  p([run('Bernardo Castanho Santos Caú'), run(' ¹ ORCID: '), pend('https://orcid.org/0000-0000-0000-0000')], { alignment: AlignmentType.LEFT }),
  p([run('Naiara Sperandio'), run(' ¹ ORCID: '), pend('https://orcid.org/0000-0000-0000-0000')], { alignment: AlignmentType.LEFT }),
  p([run('¹ Programa de Pós-Graduação em Segurança Alimentar e Nutricional, Universidade Federal do Estado do Rio de Janeiro (UNIRIO), Rio de Janeiro, RJ, Brasil.')], { alignment: AlignmentType.LEFT }),
  p([b('Autor correspondente: '), pend('nome, e-mail institucional, endereço')], { alignment: AlignmentType.LEFT }),
  p([b('Pré-registro: '), pend('link do registro no OSF, liberado no dia do preprint')], { alignment: AlignmentType.LEFT }),
  p([b('Contagem: '), pend('palavras do texto principal, número de tabelas e figuras')], { alignment: AlignmentType.LEFT }),
  new Paragraph({ children: [new PageBreak()] }),
];

const resumo = [
  h1('Resumo'),
  p([b('Objetivo: '), run('estimar a mudança da parcela do orçamento das famílias brasileiras destinada à alimentação entre as Pesquisas de Orçamentos Familiares (POF) 2017-2018 e 2024-2025 e separar o deslocamento ao longo da curva de Engel (renda real, demografia) do deslocamento da curva (preços relativos e outros fatores).')]),
  p([b('Métodos: '), run('estudo transversal repetido com os microdados das duas POFs. Estimamos o Engel médio das famílias e o Engel agregado, curvas de Engel de Working-Leser quadráticas com a despesa instrumentada pela renda, e a decomposição de Oaxaca-Blinder da mudança. A inferência usou os 200 pesos replicados do IBGE em 2024-2025 e 200 réplicas de Rao-Wu em 2017-2018. A heterogeneidade entre Unidades da Federação foi avaliada por meta-análise de efeitos aleatórios. O plano foi pré-registrado.')]),
  p([b('Resultados: '), pend('Engel médio e agregado nas duas edições; elasticidades; componentes da decomposição; tau² e I²')]),
  p([b('Conclusão: '), pend('uma ou duas frases')]),
  p([b('Palavras-chave: '), run('Lei de Engel; Pesquisa de Orçamentos Familiares; Renda; Preços; Segurança Alimentar e Nutricional '), pend('conferir no DeCS')]),
  h1('Abstract'),
  p(pend('versão em inglês')),
  new Paragraph({ children: [new PageBreak()] }),
];

const intro = [
  h1('Introdução'),
  p('A lei de Engel estabelece que, à medida que a renda aumenta, a demanda por alimentos cresce menos que proporcionalmente, de modo que a parcela do orçamento destinada à alimentação diminui (1,2). Essa parcela, o coeficiente de Engel, é usada como indicador do esforço que o acesso aos alimentos impõe ao orçamento: quanto maior, menor a margem para outras necessidades e maior a exposição a aumentos de preço dos alimentos.'),
  p('Dois conceitos costumam ser confundidos. O Engel agregado, razão entre o gasto total com alimentos e a despesa total de todas as famílias, pondera cada família pelo seu gasto e é dominado pelas famílias de renda alta. O Engel médio das famílias, média das parcelas individuais, atribui o mesmo peso a cada família e descreve a situação da família típica. As tabelas oficiais da Pesquisa de Orçamentos Familiares (POF) e os estudos brasileiros sobre o tema usam o primeiro conceito (3), cuja estabilidade é compatível com mudanças importantes na base da distribuição.'),
  p('A comparação entre pesquisas também exige separar dois movimentos. Se a renda real aumenta, as famílias se deslocam ao longo da curva de Engel e a parcela com alimentos tende a cair. Se o preço relativo dos alimentos sobe e a demanda por alimentos é pouco sensível a preço, a própria curva se desloca para cima, e a parcela aumenta para a mesma renda real. Uma média estável pode resultar de dois efeitos opostos de magnitude semelhante. Esses movimentos são identificáveis com curvas de Engel estimadas em cada pesquisa e com a decomposição de Oaxaca-Blinder (4,5).'),
  p('Com os microdados da POF 2017-2018 e da POF 2024-2025, este estudo estima o Engel agregado e o Engel médio das famílias, a curva de Engel de cada edição e a decomposição da mudança em deslocamento ao longo da curva e deslocamento da curva, com inferência baseada no plano amostral das duas pesquisas e análise da heterogeneidade entre as Unidades da Federação (UF).'),
];

const metodos = [
  h1('Métodos'),
  h2('Dados'),
  p(['Microdados públicos da POF 2017-2018 e da POF 2024-2025, do Instituto Brasileiro de Geografia e Estatística (IBGE) (6). As duas edições usam amostra probabilística de domicílios, estratificada e em dois estágios, com coleta ao longo de 12 meses. A unidade de análise é a unidade de consumo (família). Os gastos foram construídos pelas regras dos tradutores e da memória de cálculo do IBGE de cada edição e levados a preços da data de referência de 2024-2025 pelo IPCA. Como validação, o Engel agregado por UF reproduziu as tabelas publicadas pelo IBGE ', pend('relatar a maior diferença')]),
  h2('Medidas'),
  p('Para cada família i, a parcela com alimentos é w_i = gasto com alimentação (no domicílio e fora) / despesa de consumo. O Engel médio é a média ponderada de w_i; o Engel agregado, a razão dos totais ponderados. A carga alimentar elevada é a proporção de famílias com w_i de pelo menos 30% e de pelo menos 40%.'),
  h2('Curva de Engel'),
  p('Em cada edição, estimamos a curva de Working-Leser com termo quadrático (1,2,4): w_i = α + β ln(x_i/n_i) + λ [ln(x_i/n_i)]² + γ ln n_i + δ\'Z_i + u_i, em que x_i é a despesa de consumo real, n_i o número de moradores e Z_i a composição etária, a região, a situação urbana ou rural e o sexo e a idade da pessoa de referência. Como ln x contém o próprio gasto com alimentos e tem erro de medida, foi instrumentado pelo logaritmo do rendimento per capita e seu quadrado, em mínimos quadrados em dois estágios. A elasticidade-renda dos alimentos é η = 1 + (β + 2λ ln(x/n))/w̄.'),
  h2('Decomposição e preços relativos'),
  p(['A mudança do Engel médio foi decomposta pelo método de Oaxaca-Blinder (5): Δw̄ = (Z̄₂₅ − Z̄₁₈)\'b₁₈ + Z̄₂₅\'(b₂₅ − b₁₈). O primeiro termo é o deslocamento ao longo da curva (renda real, tamanho e composição da família, território); o segundo, o deslocamento da curva. A variação acumulada do IPCA de alimentação e bebidas e do IPCA geral entre as datas de referência das duas pesquisas indica o sinal esperado do deslocamento da curva. ', pend('valores do IPCA, SIDRA')]),
  h2('Inferência'),
  p('Na POF 2024-2025, os erros-padrão usaram os 200 pesos replicados bootstrap do IBGE. Como a POF 2017-2018 não tem pesos replicados, construímos 200 réplicas pelo bootstrap de reescalonamento de Rao e Wu (7), reamostrando unidades primárias de amostragem dentro dos estratos; para a prevalência de insegurança alimentar dessa edição, o erro-padrão das réplicas (0,397 ponto percentual) coincidiu com o da linearização de Taylor (0,395). As edições foram tratadas como independentes. A heterogeneidade da mudança entre UFs foi avaliada por meta-análise de efeitos aleatórios (Q de Cochran, I², τ² e intervalo de predição) (8,9).'),
  p(['As hipóteses, os estimandos e as análises de robustez foram pré-registrados no Open Science Framework ', pend('link e data'), ' antes de qualquer cálculo com os microdados de despesa de 2017-2018.']),
];

const resultados = [
  h1('Resultados'),
  p(pend('Tabela 1: Engel médio, Engel agregado e carga alimentar elevada, 2017-2018 e 2024-2025, Brasil e regiões, com IC 95%')),
  p(pend('Figura 1: curvas de Engel das duas edições (parcela com alimentos segundo o logaritmo da despesa real per capita), com bandas de confiança')),
  p(pend('Tabela 2: decomposição de Oaxaca-Blinder da mudança do Engel médio (ao longo da curva, por bloco; deslocamento da curva)')),
  p(pend('Figura 2: mudança do Engel médio por UF, estimativas diretas e de Bayes empírico; τ² e I²')),
  p(pend('Texto: H1 a H4 na ordem do pré-registro; robustez; desvios do plano')),
  h1('Discussão'),
  p(pend('Achado principal; o que a distinção entre Engel médio e agregado revela; papel dos preços relativos; comparação com Vaz e Hoffmann (3); limitações: registro de 7 dias e zeros por infrequência de compra, diferenças entre tradutores das duas edições, preços relativos nacionais aplicados a todas as UFs')),
];

const declaracoes = [
  h1('Declarações'),
  p([b('Aspectos éticos. '), run('Estudo com dados secundários de acesso público e sem identificação dos participantes, dispensado de registro e avaliação pelo sistema CEP/Conep nos termos da Resolução CNS nº 510/2016, art. 1º, parágrafo único, incisos II e III (10).')]),
  p([b('Disponibilidade de dados e código. '), run('Os microdados estão disponíveis no repositório do IBGE (7). O código de leitura, construção das variáveis e análise está disponível em '), pend('link do GitHub e DOI do Zenodo'), run('.')]),
  p([b('Pré-registro. '), pend('link do OSF')]),
  p([b('Contribuições dos autores (CRediT). '), pend('Conceituação, curadoria de dados, análise formal, metodologia, software, visualização, redação do manuscrito original, revisão e edição, supervisão: indicar quem fez o quê')]),
  p([b('Conflito de interesses. '), run('Os autores declaram não haver conflito de interesses. '), pend('confirmar')]),
  p([b('Financiamento. '), pend('bolsa ou financiamento, com número do processo, ou declarar que não houve')]),
  p([b('Uso de inteligência artificial. '), pend('descrever o uso de ferramentas de IA no processamento dos dados e na redação, conforme a política da revista escolhida')]),
  new Paragraph({ children: [new PageBreak()] }),
];

const refs = [
  h1('Referências'),
  ref(1, ['Working H. Statistical laws of family expenditure. J Am Stat Assoc. 1943;38:43-56.']),
  ref(2, ['Leser CEV. Forms of Engel functions. Econometrica. 1963;31:694-703.']),
  ref(3, ['Vaz DV, Hoffmann R. Elasticidade-renda e concentração das despesas com alimentos no Brasil: uma análise dos dados das POF de 2002-2003, 2008-2009 e 2017-2018. Rev Econ. 2020;41(75). ', link('doi:10.5380/re.v41i75.70940', 'https://doi.org/10.5380/re.v41i75.70940')]),
  ref(4, ['Banks J, Blundell R, Lewbel A. Quadratic Engel curves and consumer demand. Rev Econ Stat. 1997;79(4):527-539.']),
  ref(5, ['Oaxaca R. Male-female wage differentials in urban labor markets. Int Econ Rev. 1973. Blinder AS. Wage discrimination: reduced form and structural estimates. J Hum Resour. 1973. ', pend('separar em duas referências e conferir volume e páginas')]),
  ref(6, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa de Orçamentos Familiares 2017-2018 e 2024-2025: microdados e documentação. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br/Orcamentos_Familiares', 'https://ftp.ibge.gov.br/Orcamentos_Familiares/')]),
  ref(7, ['Rao JNK, Wu CFJ. Resampling inference with complex survey data. J Am Stat Assoc. 1988;83:231-241.']),
  ref(8, ['DerSimonian R, Laird N. Meta-analysis in clinical trials. Control Clin Trials. 1986;7:177-188. ', link('doi:10.1016/0197-2456(86)90046-2', 'https://doi.org/10.1016/0197-2456(86)90046-2')]),
  ref(9, ['Higgins JPT, Thompson SG. Quantifying heterogeneity in a meta-analysis. Stat Med. 2002;21:1539-1558. ', link('doi:10.1002/sim.1186', 'https://doi.org/10.1002/sim.1186')]),
  ref(10, ['Brasil. Conselho Nacional de Saúde. Resolução nº 510, de 7 de abril de 2016. ', link('gov.br/conselho-nacional-de-saude', 'https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf')]),
];

const doc = new Document({
  creator: 'PPGSAN/UNIRIO', title: 'Engel POF 2017-2018 e 2024-2025: manuscrito-base',
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  numbering: { config: [{ reference: 'mk', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
      pageNumbers: { start: 1 } }, lineNumbers: { countBy: 1, restart: 'continuous' } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
    children: [...rosto, ...resumo, ...intro, ...metodos, ...resultados, ...declaracoes, ...refs],
  }],
});

Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('ok', OUT, buf.length, 'bytes'); });
