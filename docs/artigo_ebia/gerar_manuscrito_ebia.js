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
  p([b('Métodos: '), run('estudo transversal repetido com os microdados das duas POFs. A IA foi medida pela Escala Brasileira de Insegurança Alimentar (EBIA), com as mesmas 14 perguntas nas duas edições. O coeficiente de Engel, o gasto com alimentação per capita e o recebimento de Bolsa Família foram estimados por nível de IA. Testamos a invariância dos itens entre edições (Mantel-Haenszel), decompusemos a mudança por reponderação contrafactual e analisamos o orçamento condicionado à renda real. A variância usou os pesos replicados do IBGE (2024-2025) e réplicas de Rao-Wu (2017-2018). O plano foi pré-registrado.')]),
  p([b('Resultados: '), pend('prevalências de IA total e moderada ou grave nas duas edições e diferença com IC 95%; Engel na IA grave e na segurança alimentar; contraste regional')]),
  p([b('Conclusão: '), pend('uma ou duas frases, sem linguagem causal')]),
  p([b('Palavras-chave: '), run('Segurança Alimentar; Insegurança Alimentar; Pesquisa de Orçamentos Familiares; Renda; Inquéritos Epidemiológicos '), pend('conferir os descritores no DeCS')]),
  h1('Abstract'),
  p(pend('versão em inglês do resumo, a fazer depois dos resultados')),
  new Paragraph({ children: [new PageBreak()] }),
];

const intro = [
  h1('Introdução'),
  p('A insegurança alimentar (IA) domiciliar, medida no Brasil pela Escala Brasileira de Insegurança Alimentar (EBIA), aumentou entre 2013 e 2018 (1,2) e voltou a cair depois da pandemia de COVID-19 (3). A Pesquisa de Orçamentos Familiares (POF) 2017-2018 foi a primeira edição da pesquisa a incluir a EBIA (4), e a POF 2024-2025 repetiu o instrumento com as mesmas 14 perguntas e o mesmo fluxo de aplicação (5).'),
  p('Comparar prevalências entre duas pesquisas pressupõe que a escala meça o mesmo construto nos dois momentos. Itens idênticos no papel podem funcionar de modo diferente quando mudam o contexto, as equipes de campo ou a interpretação das perguntas. A EBIA tem propriedades psicométricas bem estabelecidas (6,7), mas a invariância entre edições de uma mesma pesquisa nacional raramente é testada, e há evidência de invariância apenas parcial entre territórios (8).'),
  p('A POF é o único inquérito nacional que mede, na mesma família, a experiência de IA e o orçamento completo. Isso permite perguntas que a prevalência sozinha não responde. Quanto da mudança da IA acompanha a mudança da renda real e da composição das famílias? E, para a mesma renda real, famílias em IA destinam parcela maior do orçamento aos alimentos? Mostrar apenas que famílias em IA têm menos renda é pouco informativo; a pergunta relevante é condicional à renda.'),
  p('Este estudo testa a invariância da EBIA entre a POF 2017-2018 e a POF 2024-2025, estima a mudança da IA com inferência baseada no plano amostral, decompõe essa mudança por reponderação contrafactual e analisa a relação entre IA e orçamento condicionada à renda real.'),
];

const metodos = [
  h1('Métodos'),
  h2('Dados e medida'),
  p('Microdados públicos das POF 2017-2018 e 2024-2025, do Instituto Brasileiro de Geografia e Estatística (IBGE) (9). A EBIA é respondida pela pessoa de referência de cada unidade de consumo, com referência aos três meses anteriores à entrevista. A pontuação soma as respostas afirmativas aos 14 itens (8 itens quando não há moradores menores de 18 anos). Com menores: 0 ponto, segurança; 1 a 5, IA leve; 6 a 9, moderada; 10 a 14, grave. Sem menores: 0; 1 a 3; 4 a 5; 6 a 8. A presença de menores foi definida pelas idades no registro de moradores. O código reproduziu a prevalência de IA da POF 2017-2018: 36,73% (IC 95% 35,96 a 37,51), contra 36,7% (35,9 a 37,5) publicada (4).'),
  h2('Invariância entre edições'),
  p('Para cada item, estimamos a razão de chances de Mantel-Haenszel de resposta afirmativa em 2024-2025 em relação a 2017-2018, estratificada pelo escore dos demais itens do mesmo bloco (8 itens gerais; 6 itens de menores, restritos a domicílios com menores) (10). O funcionamento diferencial foi classificado pelos critérios do Educational Testing Service, com Δ = −2,35 ln(OR). Itens de categoria C seriam retirados numa análise de sensibilidade.'),
  h2('Decomposição da mudança'),
  p('Pela reponderação de DiNardo, Fortin e Lemieux (11), estimamos a prevalência de IA que as famílias de 2017-2018 teriam com a distribuição de características de 2024-2025, em blocos acumulados em ordem pré-fixada: renda real per capita; demografia e território; inserção no trabalho; programas sociais. A diferença entre o contrafactual e o observado em 2017-2018 é a parte associada à mudança dessas características; o restante corresponde a mudanças da IA para famílias com as mesmas características.'),
  h2('IA e orçamento condicionados à renda'),
  p('Em 2024-2025, modelamos a parcela do orçamento destinada a alimentos e o gasto alimentar per capita segundo o nível de IA, com regressão fracionária e linear ajustadas por décimos de renda real, tamanho e composição da família e território.'),
  h2('Inferência'),
  p(['Na POF 2024-2025, os erros-padrão usaram os 200 pesos replicados do IBGE; na POF 2017-2018, 200 réplicas construídas pelo bootstrap de Rao e Wu (12), cujo erro-padrão para a prevalência de IA (0,397 ponto percentual) coincidiu com o da linearização de Taylor (0,395). As edições foram tratadas como independentes. Na reponderação, o modelo logístico foi reestimado em cada réplica. As diferenças entre Unidades da Federação foram corrigidas pelo método de Holm. O plano foi pré-registrado no Open Science Framework antes da liberação da EBIA da POF 2024-2025 ', pend('link e data'), '.']),
];

const resultados = [
  h1('Resultados'),
  p(pend('Tabela 1: prevalências por nível de IA nas duas edições, diferença e IC 95% (H1)')),
  p(pend('Tabela 2: invariância dos 14 itens, OR de Mantel-Haenszel e categoria ETS (H2)')),
  p(pend('Figura 1: decomposição DFL da mudança, por bloco acumulado')),
  p(pend('Tabela 3: parcela do orçamento com alimentos e gasto per capita por nível de IA, condicionados à renda real (H3)')),
  p(pend('Comparação com a PNAD Contínua do 4º trimestre de 2024')),
  h1('Discussão'),
  p(pend('Achado principal; invariância; o que a renda explica e o que não explica; IA e orçamento para a mesma renda; limitações: período de referência de 3 meses, unidade de consumo, comparabilidade com a PNAD Contínua')),
];

const declaracoes = [
  h1('Declarações'),
  p([b('Aspectos éticos. '), run('Estudo com dados secundários de acesso público e sem identificação dos participantes, dispensado de registro e avaliação pelo sistema CEP/Conep nos termos da Resolução CNS nº 510/2016, art. 1º, parágrafo único, incisos II e III (13).')]),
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
  ref(1, ['Salles-Costa R, Ferreira AA, Mattos RA, Reichenheim ME, Pérez-Escamilla R, Segall-Corrêa AM. Food insecurity increases in Brazil from 2004 to 2018: analysis of national surveys. Curr Dev Nutr. 2022. ', link('doi:10.1093/cdn/nzac034', 'https://doi.org/10.1093/cdn/nzac034')]),
  ref(2, ['Santos LA, Pérez-Escamilla R, Cherol CCS, Ferreira AA, Salles-Costa R. Gender, skin color, and household composition explain inequities in household food insecurity in Brazil. PLOS Glob Public Health. 2023. ', link('doi:10.1371/journal.pgph.0002324', 'https://doi.org/10.1371/journal.pgph.0002324')]),
  ref(3, ['Instituto Brasileiro de Geografia e Estatística. Mais de dois milhões de lares saem da insegurança alimentar em 2024. Agência de Notícias IBGE; 2025. ', link('agenciadenoticias.ibge.gov.br', 'https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/44728-mais-de-dois-milhoes-de-lares-saem-da-inseguranca-alimentar-em-2024')]),
  ref(4, ['Miguel IDVC, Valente Junior AT, Costa BPBM, et al. Food insecurity in households with children and adolescents under the intersectionality between gender and race/skin color. Cad Saúde Pública. 2025. ', link('doi:10.1590/0102-311XEN076325', 'https://doi.org/10.1590/0102-311XEN076325')]),
  ref(5, ['Instituto Brasileiro de Geografia e Estatística. POF 2024-2025: Manual do Agente de Pesquisa, POF 6, Quadro 02. Rio de Janeiro: IBGE; 2026. ', link('ftp.ibge.gov.br', 'https://ftp.ibge.gov.br/Orcamentos_Familiares/')]),
  ref(6, ['Hackett M, Melgar-Quiñonez H, Pérez-Escamilla R, Segall-Corrêa AM. Gender of respondent does not affect the psychometric properties of the Brazilian Household Food Security Scale. Int J Epidemiol. 2008. ', link('doi:10.1093/ije/dyn084', 'https://doi.org/10.1093/ije/dyn084')]),
  ref(7, ['Sperandio N, Morais DC, Priore SE. [Perception scales of validated food insecurity: the experience of the countries in Latin America and the Caribbean]. Ciênc Saúde Coletiva. 2018. ', link('doi:10.1590/1413-81232018232.08562016', 'https://doi.org/10.1590/1413-81232018232.08562016'), run(' '), pend('título original em português')]),
  ref(8, ['Cezimbra VG, Bastos JL, Reichenheim ME. [Invariance of the Brazilian Food Insecurity Scale: analysis of demographic groups based on the Brazilian National Household Sample Survey]. Cad Saúde Pública. 2026. ', link('doi:10.1590/0102-311XPT115125', 'https://doi.org/10.1590/0102-311XPT115125'), run(' '), pend('título original em português')]),
  ref(9, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa de Orçamentos Familiares 2017-2018 e 2024-2025: microdados e documentação. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br/Orcamentos_Familiares', 'https://ftp.ibge.gov.br/Orcamentos_Familiares/')]),
  ref(10, ['Holland PW, Thayer DT. Differential item performance and the Mantel-Haenszel procedure. In: Wainer H, Braun HI, editors. Test validity. Hillsdale: Lawrence Erlbaum; 1988. p. 129-145.']),
  ref(11, ['DiNardo J, Fortin NM, Lemieux T. Labor market institutions and the distribution of wages, 1973-1992: a semiparametric approach. Econometrica. 1996;64(5):1001-1044.']),
  ref(12, ['Rao JNK, Wu CFJ. Resampling inference with complex survey data. J Am Stat Assoc. 1988;83:231-241.']),
  ref(13, ['Brasil. Conselho Nacional de Saúde. Resolução nº 510, de 7 de abril de 2016. ', link('gov.br/conselho-nacional-de-saude', 'https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf')]),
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
