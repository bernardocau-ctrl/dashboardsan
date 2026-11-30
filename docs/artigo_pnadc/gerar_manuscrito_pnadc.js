// Gera o manuscrito do artigo PNAD Continua 2023-2024 (inseguranca alimentar), com resultados lidos do JSON da analise.
// Uso: node gerar_manuscrito_pnadc.js <pnadc_2023_2024.json> <pasta_figuras> <saida.docx>
// Uso: node gerar_manuscrito.js <saida.docx>
// Trechos em amarelo = a preencher depois das analises confirmatorias (ver pre-registro do dia D no OSF).
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat, Footer, PageNumber,
  ExternalHyperlink, PageBreak, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle } = require('docx');

const [RES, FIG, OUT] = process.argv.slice(2);
const R = JSON.parse(fs.readFileSync(RES, 'utf8'));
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

// ---- números da análise ----
const n1 = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const sg = (v, d = 1) => (v > 0 ? '+' : '') + n1(v, d);
const ic = (e, d = 1) => n1(e.ic95[0], d) + ' a ' + n1(e.ic95[1], d);
const B = R.brasil, G = R.grupos, D = R.decomposicao;
const ufs = Object.entries(G.uf);
const sigQ = ufs.filter(([, e]) => e.ia.p_holm < 0.05 && e.ia.dif < 0).sort((a, b) => a[1].ia.dif - b[1].ia.dif);
const sigMG = ufs.filter(([, e]) => e.ia_mg.p_holm < 0.05 && e.ia_mg.dif < 0);
const sobe = ufs.filter(([, e]) => e.ia.dif > 0).sort((a, b) => b[1].ia.dif - a[1].ia.dif);
const dr = D.renda.ia, dmg = D.renda.ia_mg;
const pctDentro = 100 * dr.dentro.est / B.ia.dif;
const reg = D.regiao.ia.grupos;

const cel = (t, o = {}) => new TableCell({ width: { size: o.w || 1500, type: WidthType.DXA },
  children: [new Paragraph({ alignment: o.left ? AlignmentType.LEFT : AlignmentType.CENTER, children: [run(t, { size: 18, bold: !!o.b })] })] });
const tabela = (cab, linhas, larg) => new Table({ width: { size: larg.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: larg,
  rows: [new TableRow({ tableHeader: true, children: cab.map((c, i) => cel(c, { b: true, w: larg[i], left: i === 0 })) }),
         ...linhas.map(l => new TableRow({ children: l.map((c, i) => cel(c, { w: larg[i], left: i === 0 })) }))] });
const fig = (arq, w, h) => new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: 'png', data: fs.readFileSync(FIG + '/' + arq), transformation: { width: w, height: h } })] });

const NIV = [['ia', 'Insegurança alimentar total'], ['ia_leve', 'Leve'], ['ia_mod', 'Moderada'], ['ia_grave', 'Grave'], ['ia_mg', 'Moderada ou grave']];
const tab1 = tabela(['Situação', '2023 % (IC 95%)', '2024 % (IC 95%)', 'Diferença p.p. (IC 95%)'],
  NIV.map(([k, r]) => [r, n1(B[k]['2023'].est) + ' (' + ic(B[k]['2023']) + ')', n1(B[k]['2024'].est) + ' (' + ic(B[k]['2024']) + ')', sg(B[k].dif) + ' (' + ic(B[k]) + ')']),
  [2600, 2100, 2100, 2200]);
const MARC = [['regiao', 'Região', ['Norte', 'Nordeste', 'Sudeste', 'Sul', 'Centro-Oeste']], ['sexo', 'Sexo da pessoa responsável', ['Homem', 'Mulher']],
  ['cor_raca', 'Cor ou raça da pessoa responsável', ['Branca', 'Preta', 'Parda']], ['menor18', 'Moradores menores de 18 anos', ['Com menor de 18', 'Sem menor de 18']],
  ['crianca5', 'Crianças menores de 5 anos', ['Com criança <5', 'Sem criança <5']], ['situacao', 'Situação do domicílio', ['Urbana', 'Rural']],
  ['renda', 'Rendimento domiciliar per capita', ['Até 1/4 SM', '1/4 a 1/2 SM', '1/2 a 1 SM', '1 a 2 SM', '2 a 3 SM', '3 a 5 SM', 'Mais de 5 SM']]];
const linhas2 = [];
for (const [g, rot, cats] of MARC) {
  linhas2.push([rot, '', '', '', '']);
  for (const c of cats) { const e = G[g][c]; linhas2.push(['   ' + c, n1(e.ia['2023'].est), n1(e.ia['2024'].est), sg(e.ia.dif) + ' (' + ic(e.ia) + ')', sg(e.ia_mg.dif) + ' (' + ic(e.ia_mg) + ')']); }
}
const tab2 = tabela(['Grupo', 'IA total 2023 %', 'IA total 2024 %', 'Diferença IA total (IC 95%)', 'Diferença IA moderada ou grave (IC 95%)'], linhas2, [2900, 1200, 1200, 1900, 1900]);

const rosto = [
  p(b('Onde e para quem caiu a insegurança alimentar no Brasil entre 2023 e 2024: inferência por Unidade da Federação e decomposição por renda'), { alignment: AlignmentType.LEFT }),
  p(it('Where and for whom food insecurity declined in Brazil between 2023 and 2024: state-level inference and decomposition by income'), { alignment: AlignmentType.LEFT }),
  p('Título resumido: Queda da insegurança alimentar, 2023-2024', { alignment: AlignmentType.LEFT }),
  p([run('Bernardo Castanho Santos Caú'), run(' ¹ ORCID: '), pend('https://orcid.org/0000-0000-0000-0000')], { alignment: AlignmentType.LEFT }),
  p([run('Naiara Sperandio'), run(' ¹ ORCID: '), pend('https://orcid.org/0000-0000-0000-0000')], { alignment: AlignmentType.LEFT }),
  p([run('¹ Programa de Pós-Graduação em Segurança Alimentar e Nutricional, Universidade Federal do Estado do Rio de Janeiro (UNIRIO), Rio de Janeiro, RJ, Brasil.')], { alignment: AlignmentType.LEFT }),
  p([b('Autor correspondente: '), pend('nome, e-mail institucional, endereço')], { alignment: AlignmentType.LEFT }),
  new Paragraph({ children: [new PageBreak()] }),
];

const resumo = [
  h1('Resumo'),
  p([b('Objetivo: '), run('identificar em quais Unidades da Federação (UF) e grupos sociais a insegurança alimentar (IA) domiciliar caiu entre 2023 e 2024 e quanto da queda acompanhou a mudança da distribuição de renda.')]),
  p([b('Métodos: '), run(`estudo transversal repetido com os microdados do módulo de segurança alimentar da PNAD Contínua (4º trimestre de 2023 e 2024; ${R.n['2023'].toLocaleString('pt-BR')} e ${R.n['2024'].toLocaleString('pt-BR')} domicílios). A IA foi medida pela Escala Brasileira de Insegurança Alimentar. Os intervalos de confiança usaram os 200 pesos replicados do IBGE; as diferenças entre UFs foram corrigidas pelo método de Holm. A variação nacional foi decomposta em queda dentro das faixas de renda per capita e mudança no peso de cada faixa.`)]),
  p([b('Resultados: '), run(`a IA total passou de ${n1(B.ia['2023'].est)}% para ${n1(B.ia['2024'].est)}% dos domicílios (${sg(B.ia.dif)} pontos percentuais; IC 95% ${ic(B.ia)}), e a IA moderada ou grave, de ${n1(B.ia_mg['2023'].est)}% para ${n1(B.ia_mg['2024'].est)}%. Só ${sigQ.length} das 27 UFs tiveram queda significativa após a correção. As quedas foram maiores nos domicílios com até 1/4 de salário mínimo per capita (${sg(G.renda['Até 1/4 SM'].ia.dif)} p.p.), com crianças menores de 5 anos (${sg(G.crianca5['Com criança <5'].ia.dif)} p.p.) e chefiados por pessoas pardas (${sg(G.cor_raca['Parda'].ia.dif)} p.p.). Cerca de ${n1(pctDentro, 0)}% da queda nacional ocorreu dentro das mesmas faixas de renda (${n1(dr.dentro.est, 2)} p.p.; IC 95% ${ic(dr.dentro, 2)}) e o restante acompanhou a passagem de domicílios para faixas de renda mais altas (${n1(dr.composicao.est, 2)} p.p.; IC 95% ${ic(dr.composicao, 2)}).`)]),
  p([b('Conclusão: '), run('a queda da IA entre 2023 e 2024 foi ampla nos grupos mais vulneráveis, mas não homogênea entre os territórios: em mais da metade das UFs não é possível afirmar que houve redução. A maior parte da queda não se explica apenas pela mudança de faixa de renda das famílias.')]),
  p([b('Palavras-chave: '), run('Segurança Alimentar; Insegurança Alimentar; Inquéritos Epidemiológicos; Renda; Disparidades Socioeconômicas em Saúde '), pend('conferir no DeCS')]),
  h1('Abstract'),
  p(pend('versão em inglês do resumo')),
  new Paragraph({ children: [new PageBreak()] }),
];

const intro = [
  h1('Introdução'),
  p('A insegurança alimentar (IA) domiciliar, medida no Brasil pela Escala Brasileira de Insegurança Alimentar (EBIA), voltou a cair depois do pico observado durante a pandemia de COVID-19 (2). Segundo o Instituto Brasileiro de Geografia e Estatística (IBGE), a proporção de domicílios em IA passou de 27,6% em 2023 para 24,2% em 2024, e a IA grave, de 4,1% para 3,2% (3).'),
  p('A divulgação oficial apresenta estimativas pontuais para o país, as regiões e alguns grupos sociais. Os estudos acadêmicos com a PNAD Contínua publicados até o momento analisaram a edição de 2023, com foco nas desigualdades de sexo e cor ou raça (4) e na associação com escolaridade, desemprego e renda (5). Não encontramos análise da mudança entre 2023 e 2024 que considere a incerteza amostral nas Unidades da Federação (UF), onde a amostra é menor e as diferenças entre anos podem não ser distinguíveis do erro amostral.'),
  p('Duas perguntas permanecem abertas. A primeira é territorial: a queda nacional ocorreu em todas as UFs ou se concentrou em algumas? A segunda é sobre a renda: a queda reflete apenas famílias que passaram para faixas de renda mais altas, ou a IA também diminuiu entre famílias com a mesma faixa de renda?'),
  p('Este estudo estima a mudança da IA entre 2023 e 2024 por UF e por grupos sociais, com inferência baseada no plano amostral e correção para comparações múltiplas, e decompõe a queda nacional em um componente dentro das faixas de renda per capita e outro devido à mudança no peso de cada faixa.'),
];

const metodos = [
  h1('Métodos'),
  h2('Dados'),
  p(`Estudo transversal repetido com os microdados públicos da PNAD Contínua do 4º trimestre de 2023 e de 2024, que trazem a parte suplementar de segurança alimentar (6). A PNAD Contínua usa amostra probabilística de domicílios, estratificada e por conglomerados. A unidade de análise é o domicílio, representado pela pessoa responsável, com o peso calibrado do IBGE. Foram analisados ${R.n['2023'].toLocaleString('pt-BR')} domicílios em 2023 e ${R.n['2024'].toLocaleString('pt-BR')} em 2024.`),
  h2('Variáveis'),
  p('A situação de segurança alimentar é a variável derivada pelo IBGE a partir das 14 perguntas da EBIA (segurança, IA leve, moderada ou grave). Os grupos sociais foram: região e UF; sexo, cor ou raça, idade e escolaridade da pessoa responsável; presença de moradores menores de 5 e de 18 anos e de 60 anos ou mais; situação urbana ou rural; capital; e faixa de rendimento domiciliar per capita em salários mínimos (SM), na variável derivada do IBGE que soma o rendimento habitual do trabalho e o efetivo de outras fontes.'),
  h2('Análise'),
  p('Prevalências foram estimadas como proporções ponderadas de domicílios. Os erros-padrão usaram os 200 pesos replicados bootstrap fornecidos pelo IBGE (raiz da soma dos quadrados dos desvios das réplicas dividida por 200). As edições foram tratadas como amostras independentes. Nas 27 UFs, os valores de p das diferenças foram corrigidos pelo método de Holm, com nível de 5%.'),
  p('A variação nacional (ΔP) foi decomposta de forma exata em ΔP = Σ w̄ ΔPg + Σ P̄g Δw, em que g são as faixas de renda, Pg a prevalência na faixa, w a proporção de domicílios na faixa e as barras indicam a média dos dois anos. O primeiro termo é a queda dentro das faixas; o segundo, a parte que acompanhou a mudança do peso das faixas. O erro-padrão de cada termo combinou as variâncias das réplicas dos dois anos. A mesma decomposição foi feita por UF e por região. Por usar faixas definidas pelo salário mínimo de cada ano, o componente de composição mede a mudança da renda per capita em relação ao salário mínimo.'),
  p([run('Como validação, as prevalências nacionais reproduziram as publicadas pelo IBGE (3) com diferença inferior a 0,05 ponto percentual em todos os níveis. As análises foram feitas em Python; o código e os resultados estão em '), pend('link do repositório e DOI do Zenodo'), run('. As estimativas de 2023 e 2024 já eram exibidas, sem as decomposições, no painel da dissertação dos autores; por isso, este estudo é descritivo e não foi pré-registrado.')]),
];

const resultados = [
  h1('Resultados'),
  p(`Entre 2023 e 2024, a IA total caiu ${n1(-B.ia.dif)} pontos percentuais (p.p.) e todos os níveis de IA diminuíram (Tabela 1). A IA grave passou de ${n1(B.ia_grave['2023'].est)}% para ${n1(B.ia_grave['2024'].est)}% (${sg(B.ia_grave.dif)} p.p.; IC 95% ${ic(B.ia_grave)}).`),
  p(b('Tabela 1. Situação de segurança alimentar dos domicílios, Brasil, 2023 e 2024.')), tab1,
  p(it('Fonte: PNAD Contínua, 4º trimestre, microdados do IBGE. IC 95% pelos 200 pesos replicados.')),
  p(`A queda não foi homogênea entre as UFs (Figura 1). Após a correção de Holm, ${sigQ.length} UFs tiveram redução significativa da IA total: ${sigQ.map(([k, e]) => k + ' (' + sg(e.ia.dif) + ')').join(', ')}. Para a IA moderada ou grave, foram ${sigMG.length}. Em ${27 - sigQ.length} UFs não é possível distinguir a mudança do erro amostral, e em ${sobe.length} a estimativa pontual subiu (${sobe.map(([k, e]) => k + ' ' + sg(e.ia.dif)).join('; ')}), sem significância após a correção. Na decomposição por região, o Sudeste (${n1(reg['Sudeste'].dentro, 2)} p.p.) e o Nordeste (${n1(reg['Nordeste'].dentro, 2)} p.p.) responderam pela maior parte da queda nacional.`),
  fig('fig1_uf.png', 520, 594),
  p(b('Figura 1. Diferença da prevalência de insegurança alimentar total entre 2024 e 2023 por Unidade da Federação, com IC 95%.')),
  p(`As quedas foram maiores nos grupos com prevalências mais altas em 2023 (Tabela 2): domicílios com até 1/4 de SM per capita (${sg(G.renda['Até 1/4 SM'].ia.dif)} p.p.), com crianças menores de 5 anos (${sg(G.crianca5['Com criança <5'].ia.dif)} p.p.), chefiados por pessoas pardas (${sg(G.cor_raca['Parda'].ia.dif)} p.p.) e pretas (${sg(G.cor_raca['Preta'].ia.dif)} p.p.) e por mulheres (${sg(G.sexo['Mulher'].ia.dif)} p.p.). Nas faixas acima de 2 SM per capita, as diferenças não foram significativas. Ainda assim, as desigualdades persistiram em 2024: a IA total foi de ${n1(G.cor_raca['Parda'].ia['2024'].est)}% nos domicílios chefiados por pessoas pardas e de ${n1(G.cor_raca['Branca'].ia['2024'].est)}% nos chefiados por pessoas brancas.`),
  p(b('Tabela 2. Prevalência de insegurança alimentar (IA) total em 2023 e 2024 e diferenças, segundo grupos sociais, Brasil.')), tab2,
  p(it('Fonte: PNAD Contínua, 4º trimestre, microdados do IBGE. SM: salário mínimo. p.p.: pontos percentuais.')),
  p(`Na decomposição por faixa de renda per capita (Figura 2), ${n1(dr.dentro.est, 2)} p.p. da queda da IA total ocorreram dentro das faixas (IC 95% ${ic(dr.dentro, 2)}), cerca de ${n1(pctDentro, 0)}% do total, e ${n1(dr.composicao.est, 2)} p.p. acompanharam a mudança do peso das faixas (IC 95% ${ic(dr.composicao, 2)}). A proporção de domicílios com até 1/4 de SM per capita caiu de ${n1(100 * dr.grupos['Até 1/4 SM'].peso_2023)}% para ${n1(100 * dr.grupos['Até 1/4 SM'].peso_2024)}%. Para a IA moderada ou grave, os componentes foram ${n1(dmg.dentro.est, 2)} p.p. e ${n1(dmg.composicao.est, 2)} p.p. A mudança da composição por UF, região ou cor ou raça praticamente não contribuiu para a queda.`),
  fig('fig2_decomposicao_renda.png', 560, 311),
  p(b('Figura 2. Decomposição da variação da insegurança alimentar total entre 2023 e 2024 por faixa de rendimento domiciliar per capita.')),
];

const discussao = [
  h1('Discussão'),
  p(`A queda da IA entre 2023 e 2024 foi estatisticamente robusta no país, mas concentrada: em ${27 - sigQ.length} das 27 UFs a variação não pode ser distinguida do erro amostral. A leitura de que a melhora foi geral, sugerida pela média nacional, não se sustenta no nível estadual. Esse resultado importa para o monitoramento, porque as políticas de segurança alimentar e nutricional são executadas também por estados e municípios.`),
  p('A queda foi maior justamente nos grupos com IA mais alta: famílias mais pobres, com crianças e chefiadas por pessoas pretas e pardas. Isso reduziu as distâncias absolutas entre os grupos, mas não eliminou as desigualdades já descritas para a POF 2017-2018 e para a PNAD Contínua 2023 (1,4).'),
  p('A decomposição mostra que a maior parte da queda ocorreu entre famílias da mesma faixa de renda per capita. A passagem de famílias para faixas mais altas explica menos de um terço. A decomposição é contábil e não identifica causas: a queda dentro das faixas é compatível com fatores além da renda medida em salários mínimos, como transferências não captadas na faixa, preços dos alimentos e acesso a programas, que este estudo não testa.'),
  p('Entre as limitações, a EBIA mostrou invariância apenas parcial entre UFs (7), o que pede cautela na comparação de níveis entre estados; a comparação ao longo do tempo dentro de cada UF é menos afetada. A correção de Holm é conservadora e pode ocultar mudanças reais de menor magnitude, como as altas pontuais em Roraima e no Distrito Federal, cujos intervalos sem correção não incluíam o zero. Por fim, o estudo é descritivo e não foi pré-registrado.'),
  p(pend('Parágrafo final: implicações para o monitoramento e as políticas de SAN, a revisar com a orientadora')),
];

const declaracoes = [
  h1('Declarações'),
  p([b('Aspectos éticos. '), run('Estudo com dados secundários de acesso público e sem identificação dos participantes, dispensado de registro e avaliação pelo sistema CEP/Conep nos termos da Resolução CNS nº 510/2016, art. 1º, parágrafo único, incisos II e III (8).')]),
  p([b('Disponibilidade de dados e código. '), run('Os microdados estão disponíveis no repositório do IBGE (6). O código e os resultados estão disponíveis em '), pend('link do GitHub e DOI do Zenodo'), run('.')]),
  p([b('Contribuições dos autores (CRediT). '), pend('indicar quem fez cada função')]),
  p([b('Conflito de interesses. '), run('Os autores declaram não haver conflito de interesses. '), pend('confirmar')]),
  p([b('Financiamento. '), pend('bolsa ou financiamento, com número do processo, ou declarar que não houve')]),
  p([b('Uso de inteligência artificial. '), pend('descrever o uso de ferramentas de IA no processamento dos dados e na redação, conforme a política da revista escolhida')]),
  new Paragraph({ children: [new PageBreak()] }),
];

const refs = [
  h1('Referências'),
  ref(1, ['Santos LA, Pérez-Escamilla R, Cherol CCS, Ferreira AA, Salles-Costa R. Gender, skin color, and household composition explain inequities in household food insecurity in Brazil. PLOS Glob Public Health. 2023. ', link('doi:10.1371/journal.pgph.0002324', 'https://doi.org/10.1371/journal.pgph.0002324')]),
  ref(2, ['Salles-Costa R, Cherol CCS, Palmeira PA, Segall-Corrêa AM, Young SL, Pérez-Escamilla R, et al. Food insecurity and water insecurity measurement in Brazil: Sustainable Development Goals monitoring through experiential scales. Cad Saúde Pública. 2025. ', link('doi:10.1590/0102-311XEN153524', 'https://doi.org/10.1590/0102-311XEN153524')]),
  ref(3, ['Instituto Brasileiro de Geografia e Estatística. Mais de dois milhões de lares saem da insegurança alimentar em 2024. Agência de Notícias IBGE, 10 out. 2025. ', link('agenciadenoticias.ibge.gov.br', 'https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/44728-mais-de-dois-milhoes-de-lares-saem-da-inseguranca-alimentar-em-2024')]),
  ref(4, ['Luiz GBS, Degner LAS, Ferreira AA, Salles-Costa R. [Between setbacks and advances: the trajectory of food insecurity in Black households in Brazil (2013-2023)]. Cad Saúde Pública. 2026. ', link('doi:10.1590/0102-311XPT165825', 'https://doi.org/10.1590/0102-311XPT165825'), run(' '), pend('usar o título original em português')]),
  ref(5, ['Moura LA, Marchioni DML. Food insecurity in Brazil: association with literacy, unemployment and income (2013 to 2023). Ciênc Saúde Coletiva. 2026. ', link('doi:10.1590/1413-8123202631.00442025', 'https://doi.org/10.1590/1413-8123202631.00442025')]),
  ref(6, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa Nacional por Amostra de Domicílios Contínua: microdados anuais, 4º trimestre de 2023 e 2024. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br', 'https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Anual/Microdados/Trimestre/Trimestre_4/')]),
  ref(7, ['Cezimbra VG, Bastos JL, Reichenheim ME. [Invariance of the Brazilian Food Insecurity Scale: analysis of demographic groups based on the Brazilian National Household Sample Survey]. Cad Saúde Pública. 2026. ', link('doi:10.1590/0102-311XPT115125', 'https://doi.org/10.1590/0102-311XPT115125'), run(' '), pend('usar o título original em português')]),
  ref(8, ['Brasil. Conselho Nacional de Saúde. Resolução nº 510, de 7 de abril de 2016. ', link('gov.br/conselho-nacional-de-saude', 'https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf')]),
];

const doc = new Document({
  creator: 'PPGSAN/UNIRIO', title: 'Inseguranca alimentar PNAD Continua 2023-2024: manuscrito',
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  numbering: { config: [{ reference: 'mk', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
      pageNumbers: { start: 1 } }, lineNumbers: { countBy: 1, restart: 'continuous' } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
    children: [...rosto, ...resumo, ...intro, ...metodos, ...resultados, ...discussao, ...declaracoes, ...refs],
  }],
});

Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('ok', OUT, buf.length, 'bytes'); });
