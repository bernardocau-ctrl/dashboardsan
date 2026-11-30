// Gera o manuscrito-base do artigo EBIA x orcamento, POF 2017-2018 e 2024-2025, para o preprint (SciELO Preprints).
// Uso: node gerar_manuscrito.js <saida.docx>
// Trechos em amarelo = a preencher depois das analises confirmatorias (ver pre-registro do dia D no OSF).
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat, Footer, PageNumber,
  ExternalHyperlink, PageBreak } = require('docx');

const OUT = process.argv[2] || 'manuscrito_ebia_preprint.docx';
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
  p(b('Insegurança alimentar e orçamento das famílias brasileiras: mudança entre a POF 2017-2018 e a POF 2024-2025'), { alignment: AlignmentType.LEFT }),
  p(it('Food insecurity and household budgets in Brazil: change between the 2017-2018 and 2024-2025 Household Budget Surveys'), { alignment: AlignmentType.LEFT }),
  p('Título resumido: Insegurança alimentar e orçamento nas POFs', { alignment: AlignmentType.LEFT }),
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
  p([b('Objetivo: '), run('estimar a mudança da insegurança alimentar (IA) domiciliar entre as Pesquisas de Orçamentos Familiares (POF) 2017-2018 e 2024-2025 e descrever o orçamento das famílias segundo o nível de IA em 2024-2025.')]),
  p([b('Métodos: '), run('estudo transversal repetido com os microdados das duas POFs. A IA foi medida pela Escala Brasileira de Insegurança Alimentar (EBIA), com as mesmas 14 perguntas nas duas edições. O coeficiente de Engel, o gasto com alimentação per capita e o recebimento de Bolsa Família foram estimados por nível de IA. A variância considerou o plano amostral (pesos replicados bootstrap em 2024-2025; linearização de Taylor em 2017-2018). Hipóteses e análises foram pré-registradas.')]),
  p([b('Resultados: '), pend('prevalências de IA total e moderada ou grave nas duas edições e diferença com IC 95%; Engel na IA grave e na segurança alimentar; contraste regional')]),
  p([b('Conclusão: '), pend('uma ou duas frases, sem linguagem causal')]),
  p([b('Palavras-chave: '), run('Segurança Alimentar; Insegurança Alimentar; Pesquisa de Orçamentos Familiares; Renda; Inquéritos Epidemiológicos '), pend('conferir os descritores no DeCS')]),
  h1('Abstract'),
  p(pend('versão em inglês do resumo, a fazer depois dos resultados')),
  new Paragraph({ children: [new PageBreak()] }),
];

const intro = [
  h1('Introdução'),
  p('A insegurança alimentar (IA) domiciliar expressa a falta de acesso regular a alimentos em quantidade e qualidade suficientes. No Brasil, ela é medida pela Escala Brasileira de Insegurança Alimentar (EBIA), validada e usada em inquéritos nacionais desde 2004 (1). Entre 2013 e 2018, a proporção de domicílios em segurança alimentar caiu de forma expressiva, revertendo a melhora observada na década anterior (2).'),
  p('A POF 2017-2018 foi a primeira edição da pesquisa a incluir a EBIA (3). Ela estimou que 36,7% das famílias brasileiras estavam em algum grau de IA (3), com prevalências maiores em domicílios chefiados por mulheres negras e com crianças (3,4). Por medir na mesma família a experiência de IA e o orçamento completo, a POF permite ir além da prevalência: com os dados de 2017-2018, famílias em IA tinham gasto com alimentos per capita cerca de um terço menor que as famílias em segurança alimentar (5).'),
  p('A POF 2024-2025 repetiu a EBIA com as mesmas 14 perguntas, a mesma redação e o mesmo fluxo de aplicação (6). Isso permite, pela primeira vez, comparar a IA entre duas POFs e relacioná-la ao orçamento das famílias depois da pandemia de COVID-19 e das mudanças nos programas de transferência de renda.'),
  p('Este estudo estima a mudança da IA entre a POF 2017-2018 e a POF 2024-2025, para o Brasil, as regiões e as Unidades da Federação, e descreve o coeficiente de Engel, o gasto com alimentação e o recebimento de Bolsa Família segundo o nível de IA em 2024-2025.'),
];

const metodos = [
  h1('Métodos'),
  h2('Delineamento e fonte de dados'),
  p('Estudo transversal repetido com os microdados públicos das POF 2017-2018 e 2024-2025, do Instituto Brasileiro de Geografia e Estatística (IBGE) (7). As duas edições usam amostra probabilística de domicílios particulares permanentes, estratificada e em dois estágios, com coleta distribuída ao longo de 12 meses. A unidade de análise é a unidade de consumo (família), em que a EBIA é respondida pela pessoa de referência.'),
  h2('Insegurança alimentar'),
  p('A EBIA reúne 14 perguntas sobre os três meses anteriores à entrevista, 6 delas aplicadas apenas quando há morador com menos de 18 anos. A pontuação é a soma das respostas afirmativas. Em famílias com menores de 18 anos: 0 ponto, segurança alimentar; 1 a 5, IA leve; 6 a 9, IA moderada; 10 a 14, IA grave. Sem menores: 0; 1 a 3; 4 a 5; 6 a 8. A presença de menores foi definida pelas idades no registro de moradores.'),
  p(['Como validação, o código reproduziu a prevalência de IA da POF 2017-2018 publicada na literatura: 36,73% (IC 95% 35,96 a 37,51), contra 36,7% (35,9 a 37,5) (3). ', pend('relatar a conferência da prevalência de 2024-2025 com a tabela do IBGE')]),
  h2('Orçamento familiar'),
  p('O gasto com alimentação (no domicílio e fora dele) e a despesa corrente foram construídos pelas regras dos tradutores e da memória de cálculo do IBGE, em valores mensais deflacionados. O coeficiente de Engel é a razão entre os totais ponderados desses dois gastos. O recebimento de Bolsa Família foi identificado pelos códigos de rendimento de programas sociais.'),
  h2('Análise'),
  p('Prevalências foram estimadas como proporções ponderadas de famílias; o Engel, como razão de totais ponderados. Em 2024-2025, a variância foi estimada pelos 200 pesos replicados bootstrap do IBGE; em 2017-2018, por linearização de Taylor com estratos e unidades primárias de amostragem. As edições foram tratadas como amostras independentes. Na comparação entre Unidades da Federação, os valores de p foram corrigidos pelo método de Holm. Células com menos de 30 famílias na amostra foram suprimidas.'),
  p(['As hipóteses e análises foram pré-registradas no Open Science Framework antes da liberação dos dados de IA da POF 2024-2025 ', pend('link e data'), '. As análises foram feitas em ', pend('Python, com versões'), '; o código está disponível em ', pend('link do repositório e DOI'), '.']),
];

const resultados = [
  h1('Resultados'),
  p(pend('Tabela 1: prevalência dos níveis de IA em 2017-2018 e 2024-2025, Brasil e regiões, com IC 95% e diferença (H1)')),
  p(pend('Figura 1: mudança da IA moderada ou grave por UF, com IC 95% e Holm (exploratória)')),
  p(pend('Tabela 2: Engel, gasto com alimentação per capita, % fora do domicílio e % com Bolsa Família por nível de IA, 2024-2025 (H2)')),
  p(pend('Texto: um parágrafo por hipótese (H1 a H3), depois as análises exploratórias, rotuladas como tais')),
  h1('Discussão'),
  p(pend('Achado principal; comparação com a PNAD Contínua 2024 e com a POF 2017-2018 (2,3)')),
  p(pend('O orçamento das famílias em IA: o que o Engel e o gasto per capita acrescentam à prevalência (5)')),
  p(pend('Limitações: transversal repetido; EBIA mede experiência de acesso, não consumo; período de referência de 3 meses; sem causalidade para programas')),
  p(pend('Implicações para as políticas de segurança alimentar e nutricional')),
];

const declaracoes = [
  h1('Declarações'),
  p([b('Aspectos éticos. '), run('Estudo com dados secundários de acesso público e sem identificação dos participantes, dispensado de registro e avaliação pelo sistema CEP/Conep nos termos da Resolução CNS nº 510/2016, art. 1º, parágrafo único, incisos II e III (8).')]),
  p([b('Disponibilidade de dados e código. '), run('Os microdados estão disponíveis no repositório do IBGE (7). O código está disponível em '), pend('link do GitHub e DOI do Zenodo'), run('.')]),
  p([b('Pré-registro. '), pend('link do OSF')]),
  p([b('Contribuições dos autores (CRediT). '), pend('indicar quem fez cada função')]),
  p([b('Conflito de interesses. '), run('Os autores declaram não haver conflito de interesses. '), pend('confirmar')]),
  p([b('Financiamento. '), pend('bolsa ou financiamento, com número do processo, ou declarar que não houve')]),
  p([b('Uso de inteligência artificial. '), pend('descrever o uso de ferramentas de IA no processamento dos dados e na redação, conforme a política da revista escolhida')]),
  new Paragraph({ children: [new PageBreak()] }),
];

const refs = [
  h1('Referências'),
  ref(1, ['Santos LA, Pérez-Escamilla R, Cherol CCS, Ferreira AA, Salles-Costa R. Gender, skin color, and household composition explain inequities in household food insecurity in Brazil. PLOS Glob Public Health. 2023. ', link('doi:10.1371/journal.pgph.0002324', 'https://doi.org/10.1371/journal.pgph.0002324')]),
  ref(2, ['Salles-Costa R, Ferreira AA, Mattos RA, Reichenheim ME, Pérez-Escamilla R, Segall-Corrêa AM. Food insecurity increases in Brazil from 2004 to 2018: analysis of national surveys. Curr Dev Nutr. 2022. ', link('doi:10.1093/cdn/nzac034', 'https://doi.org/10.1093/cdn/nzac034'), run(' '), pend('conferir volume e número')]),
  ref(3, ['Miguel IDVC, Valente Junior AT, Costa BPBM, et al. Food insecurity in households with children and adolescents under the intersectionality between gender and race/skin color. Cad Saúde Pública. 2025. ', link('doi:10.1590/0102-311XEN076325', 'https://doi.org/10.1590/0102-311XEN076325')]),
  ref(4, ['Santos LA, Ferreira AA, Pérez-Escamilla R, Sabino LL, Oliveira LG, Salles-Costa R. [Gender and skin color/race intersections in food insecurity across Brazilian households]. Cad Saúde Pública. 2023. ', link('doi:10.1590/0102-311XPT130422', 'https://doi.org/10.1590/0102-311XPT130422'), run(' '), pend('usar o título original em português')]),
  ref(5, ['De Carli E, Ferreira MA, Moura LA, Baltar VT, Marchioni DML. EAT-Lancet diet components acquisition according to food insecurity and poverty status in Brazil: an analysis of National Household Budget Survey 2017-2018. Int J Environ Res Public Health. 2025;22(5):808. ', link('doi:10.3390/ijerph22050808', 'https://doi.org/10.3390/ijerph22050808')]),
  ref(6, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa de Orçamentos Familiares 2024-2025: Manual do Agente de Pesquisa, POF 6, Quadro 02. Rio de Janeiro: IBGE; 2026. ', link('ftp.ibge.gov.br/Orcamentos_Familiares', 'https://ftp.ibge.gov.br/Orcamentos_Familiares/')]),
  ref(7, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa de Orçamentos Familiares 2017-2018 e 2024-2025: microdados e documentação. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br/Orcamentos_Familiares', 'https://ftp.ibge.gov.br/Orcamentos_Familiares/')]),
  ref(8, ['Brasil. Conselho Nacional de Saúde. Resolução nº 510, de 7 de abril de 2016. ', link('gov.br/conselho-nacional-de-saude', 'https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf')]),
];

const doc = new Document({
  creator: 'PPGSAN/UNIRIO', title: 'EBIA e orcamento nas POFs: manuscrito-base',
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
