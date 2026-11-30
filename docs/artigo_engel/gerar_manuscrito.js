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
  p(b('Média estável, territórios em sentidos opostos: o peso da alimentação no orçamento das famílias brasileiras entre a POF 2017-2018 e a POF 2024-2025'), { alignment: AlignmentType.LEFT }),
  p(it('Stable mean, diverging territories: the share of food in Brazilian household budgets between the 2017-2018 and 2024-2025 Household Budget Surveys'), { alignment: AlignmentType.LEFT }),
  p('Título resumido: Engel nas POFs 2017-2018 e 2024-2025', { alignment: AlignmentType.LEFT }),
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
  p([b('Objetivo: '), run('estimar a variação do coeficiente de Engel (parcela da despesa corrente destinada à alimentação) das famílias brasileiras entre as Pesquisas de Orçamentos Familiares (POF) 2017-2018 e 2024-2025, por Unidade da Federação (UF) e décimo de renda, e identificar se a variação decorre do gasto com alimentos ou da despesa total.')]),
  p([b('Métodos: '), run('estudo transversal repetido com os microdados das duas edições da POF. O Engel foi estimado como razão de totais ponderados, com variância pelo plano amostral (pesos replicados bootstrap em 2024-2025; linearização de Taylor em 2017-2018). As diferenças entre edições foram testadas com correção de Holm. A variação foi decomposta em componentes de numerador e denominador e em componentes dentro e entre UFs. O plano de análise foi pré-registrado.')]),
  p([b('Resultados: '), pend('Engel nacional nas duas edições e diferença com IC 95%; número de UFs com queda e com alta significativas; parcela do denominador; contraste entre décimos; termos da decomposição')]),
  p([b('Conclusão: '), pend('uma ou duas frases, sem linguagem causal')]),
  p([b('Palavras-chave: '), run('Lei de Engel; Pesquisa de Orçamentos Familiares; Segurança Alimentar e Nutricional; Renda; Desigualdade Regional '), pend('conferir os descritores no DeCS')]),
  h1('Abstract'),
  p(pend('versão em inglês do resumo, a fazer depois dos resultados')),
  new Paragraph({ children: [new PageBreak()] }),
];

const intro = [
  h1('Introdução'),
  p('A lei de Engel estabelece que, à medida que a renda aumenta, a demanda das famílias por alimentos cresce menos que proporcionalmente, de modo que a parcela do orçamento destinada à alimentação diminui (1). Por isso, essa parcela, o coeficiente de Engel, é usada como indicador da pressão que o acesso aos alimentos exerce sobre o orçamento familiar: quanto maior o coeficiente, menor a margem para outras necessidades e maior a exposição a choques de preço dos alimentos.'),
  p('No Brasil, a Pesquisa de Orçamentos Familiares (POF), do Instituto Brasileiro de Geografia e Estatística (IBGE), é a principal fonte sobre despesas e aquisição de alimentos das famílias (2). Com os dados da POF 2017-2018, Vaz e Hoffmann (3) mostraram a forte concentração da despesa com alimentos segundo a renda: a alimentação no domicílio representava 32,6% da renda do décimo mais pobre e 4,1% da do décimo mais rico. Estimativas de elasticidade-renda das despesas com alimentos com POFs anteriores seguem a mesma direção (4).'),
  p('Entre as duas últimas edições da POF, o país passou por mudanças que afetam os dois lados da razão de Engel. A insegurança alimentar domiciliar aumentou entre 2013 e 2018 (5), e o custo real de uma cesta de alimentos saudável e sustentável subiu a partir de 2018, inclusive em relação à renda média per capita (6). Não se sabe, porém, como essas mudanças se refletiram no peso da alimentação no orçamento das famílias, nem se esse reflexo foi homogêneo entre os territórios.'),
  p('Os estudos disponíveis com a POF descrevem o Engel para o país como um todo, sem estimar a incerteza amostral das diferenças entre edições e sem separar o papel do gasto com alimentos do papel da despesa total (3,4). Uma média nacional estável pode, contudo, resultar de movimentos opostos entre as Unidades da Federação ou entre as faixas de renda, com implicações distintas para as políticas de segurança alimentar e nutricional.'),
  p('Este estudo estima a variação do coeficiente de Engel entre a POF 2017-2018 e a POF 2024-2025 para o Brasil, as regiões, as 27 UFs e os décimos de renda per capita, com inferência baseada no plano amostral, e decompõe essa variação em seus componentes de numerador e denominador e em seus componentes dentro e entre UFs.'),
];

const metodos = [
  h1('Métodos'),
  h2('Delineamento e fonte de dados'),
  p('Estudo transversal repetido com os microdados públicos das POF 2017-2018 e 2024-2025, obtidos no repositório do IBGE (7). As duas edições usam amostra probabilística de domicílios particulares permanentes, estratificada e em dois estágios, com coleta distribuída ao longo de 12 meses. A unidade de análise é a unidade de consumo (família), como nas tabelas oficiais.'),
  h2('Variáveis'),
  p('O gasto com alimentação reúne as despesas monetárias e não monetárias com alimentação no domicílio e fora dele, construídas pelas regras do tradutor de alimentação do IBGE. A despesa corrente reúne as despesas de consumo e as outras despesas correntes, pelas regras do tradutor de despesa geral. Os valores foram levados a base mensal pelos fatores de anualização e deflatores fornecidos pelo IBGE, conforme a memória de cálculo de cada edição. A renda per capita é o rendimento total da família, sem variação patrimonial, dividido pelo número de moradores. Para comparações em termos reais, os valores de 2017-2018 foram levados a preços de 2024-2025 pelo Índice Nacional de Preços ao Consumidor Amplo (IPCA).'),
  p(['A mesma regra de construção foi aplicada às duas edições. Como validação, as estimativas pontuais reproduziram as tabelas publicadas pelo IBGE em cada edição. ', pend('relatar a maior diferença encontrada, nacional e por UF, e a tabela de harmonização no material suplementar')]),
  h2('Estimação e inferência'),
  p('Para cada grupo g e edição t, o coeficiente de Engel foi estimado como razão de totais ponderados:'),
  eq('E(g,t) = 100 × Σ wᵢ Aᵢ / Σ wᵢ Dᵢ'),
  p('em que A é o gasto com alimentação, D a despesa corrente e w o peso amostral final da família. Em 2024-2025, a variância foi estimada pelos 200 pesos replicados bootstrap fornecidos pelo IBGE. Em 2017-2018, por linearização de Taylor do estimador de razão, considerando estratos e unidades primárias de amostragem. As edições foram tratadas como amostras independentes. Nas 27 UFs, os valores de p das diferenças foram corrigidos pelo método de Holm. Células com menos de 30 famílias na amostra foram suprimidas.'),
  h2('Decomposições'),
  p('A variação do logaritmo do Engel em cada UF foi decomposta em variação real do gasto médio com alimentos e variação real da despesa corrente média (Δln E = Δln A − Δln D). A variação nacional foi decomposta em um componente dentro das UFs, ponderado pela participação média de cada UF na despesa nacional, e um componente entre UFs, que reflete a mudança dessas participações (ΔE = Σ s̄ ΔE_g + Σ Ē_g Δs). Os décimos de renda per capita real foram definidos dentro de cada edição.'),
  h2('Análises de sensibilidade e exploratórias'),
  p('Foram repetidas as estimativas com o rendimento total como denominador, sem a parcela não monetária, apenas com alimentação no domicílio e com o IPCA de alimentos e bebidas para deflacionar o gasto com alimentação. Como análise exploratória, comparou-se o Engel de famílias com e sem recebimento de Bolsa Família, auxílio-gás e auxílio-alimentação dentro do mesmo décimo de renda.'),
  p(['As análises foram feitas em ', pend('Python e R, com versões e pacotes'), '. Hipóteses, variáveis e critérios de inferência foram pré-registrados no Open Science Framework antes das análises confirmatórias ', pend('link e data do registro'), '; desvios do plano estão descritos no material suplementar.']),
];

const resultados = [
  h1('Resultados'),
  p(pend('Tabela 1: Engel em 2017-2018 e 2024-2025, diferença e IC 95%, para Brasil, regiões e UFs')),
  p(pend('Figura 1: diferença do Engel por UF com IC 95% ajustado, ordenada da maior queda à maior alta')),
  p(pend('Tabela 2: decomposição numerador e denominador por UF, e termos dentro e entre UFs')),
  p(pend('Figura 2: Engel por décimo de renda per capita real nas duas edições')),
  p(pend('Texto: um parágrafo por hipótese, na ordem H1 a H4, com estimativa e IC; depois as análises de sensibilidade e exploratórias, rotuladas como tais')),
  h1('Discussão'),
  p(pend('Achado principal em uma frase')),
  p(pend('Comparação com Vaz e Hoffmann (3) e com as tabelas do IBGE: o que a inferência por UF e as decomposições acrescentam')),
  p(pend('Interpretação: papel da renda e dos preços; ligação com a insegurança alimentar (5) e com o custo da cesta saudável (6); sem atribuição causal a programas')),
  p(pend('Limitações: transversal repetido; mudanças de questionário e tradutor entre edições; Engel não mede quantidade nem qualidade da dieta; ausência, até o momento, do módulo de segurança alimentar da POF 2024-2025')),
  p(pend('Implicações para políticas de segurança alimentar e nutricional')),
];

const declaracoes = [
  h1('Declarações'),
  p([b('Aspectos éticos. '), run('Estudo com dados secundários de acesso público e sem identificação dos participantes, dispensado de registro e avaliação pelo sistema CEP/Conep nos termos da Resolução CNS nº 510/2016, art. 1º, parágrafo único, incisos II e III (8).')]),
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
  ref(1, ['Cirera X, Masset E. Income distribution trends and future food demand. Philos Trans R Soc Lond B Biol Sci. 2010. ', link('doi:10.1098/rstb.2010.0164', 'https://doi.org/10.1098/rstb.2010.0164'), run(' '), pend('conferir volume e páginas')]),
  ref(2, ['Sichieri R. Importance of national data on food consumption and changes in the diet of Brazilians from 2008 to 2018. Rev Saúde Pública. 2021;55(Supl 1). ', link('doi:10.11606/s1518-8787.2021055supl1ap', 'https://doi.org/10.11606/s1518-8787.2021055supl1ap')]),
  ref(3, ['Vaz DV, Hoffmann R. Elasticidade-renda e concentração das despesas com alimentos no Brasil: uma análise dos dados das POF de 2002-2003, 2008-2009 e 2017-2018. Rev Econ. 2020;41(75). ', link('doi:10.5380/re.v41i75.70940', 'https://doi.org/10.5380/re.v41i75.70940')]),
  ref(4, ['Hoffmann R. Elasticidades-renda das despesas e do consumo de alimentos no Brasil em 2002-2003. In: Silveira FG et al., organizadores. Gasto e consumo das famílias brasileiras contemporâneas. Brasília: Ipea; 2007. ', link('Repositório do Ipea', 'https://repositorio.ipea.gov.br/entities/publication/ef8eb6db-87b4-4177-b364-3b0d19961b12'), run(' '), pend('conferir volume, páginas e organizadores')]),
  ref(5, ['Salles-Costa R, Ferreira AA, Mattos RA, Reichenheim ME, Pérez-Escamilla R, Segall-Corrêa AM. Food insecurity increases in Brazil from 2004 to 2018: analysis of national surveys. Curr Dev Nutr. 2022. ', link('doi:10.1093/cdn/nzac034', 'https://doi.org/10.1093/cdn/nzac034'), run(' '), pend('conferir volume e número')]),
  ref(6, ['Verly Junior E, Marchioni DML, Domene SMA, Ribeiro IA, Sarti FM. Cost of a healthy and sustainable basic food basket in Brazil between 2009 and 2024. Rev Saúde Pública. 2026. ', link('doi:10.11606/s1518-8787.2026060006878', 'https://doi.org/10.11606/s1518-8787.2026060006878')]),
  ref(7, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa de Orçamentos Familiares 2017-2018 e 2024-2025: microdados e documentação. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br/Orcamentos_Familiares', 'https://ftp.ibge.gov.br/Orcamentos_Familiares/')]),
  ref(8, ['Brasil. Conselho Nacional de Saúde. Resolução nº 510, de 7 de abril de 2016. ', link('gov.br/conselho-nacional-de-saude', 'https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf')]),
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
