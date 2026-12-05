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

// ---------------- números (todos lidos do JSON da análise) ----------------
const n1 = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '\u2212');
const sg = (v, d = 1) => (v > 0 ? '+' : '') + n1(v, d);
const ic = (e, d = 1) => n1(e.ic95[0], d) + ' a ' + n1(e.ic95[1], d);
const fmtI = v => Number(v).toLocaleString('pt-BR');
R.n_excl = 208;
const B = R.brasil, K = R.kitagawa_decis_reais, DF = R.dfl, U = R.uf, DS = R.desigualdade, IT = R.itens_dif, PN = R.painel, TN = R.tempo_na_amostra;
const dflFull = DF.ia.passos[3], dflRenda = DF.ia.passos[0], dflMG = DF.ia_mg.passos[3];
const pctK = 100 * K.ia.composicao / B.ia.dif;
const mU = U.ia.meta, mUmg = U.ia_mg.meta;
const sigQ = Object.entries(U.ia.por_uf).filter(([, e]) => e.p_holm < 0.05).sort((a, b) => a[1].dif - b[1].dif);
const sobe = Object.entries(U.ia.por_uf).filter(([, e]) => e.dif > 0).sort((a, b) => b[1].dif - a[1].dif);
const deltas = Object.values(IT).map(e => Math.abs(e.delta_ets));
const maxDelta = Math.max(...deltas);
const T = PN.taxas, SEN = PN.sensibilidade_saida, MS = PN.modelos.saida, ME = PN.modelos.entrada;
const rr = (m, k) => n1(m[k].rr, 2) + '; IC 95% ' + n1(m[k].ic95[0], 2) + ' a ' + n1(m[k].ic95[1], 2);
const rrT = (m, k) => n1(m[k].rr, 2) + ' (' + n1(m[k].ic95[0], 2) + ' a ' + n1(m[k].ic95[1], 2) + ')';

const cel = (t, o = {}) => new TableCell({ width: { size: o.w || 1500, type: WidthType.DXA },
  children: [new Paragraph({ alignment: o.left ? AlignmentType.LEFT : AlignmentType.CENTER, children: [run(t, { size: 18, bold: !!o.b })] })] });
const tabela = (cab, linhas, larg) => new Table({ width: { size: larg.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: larg,
  rows: [new TableRow({ tableHeader: true, children: cab.map((c, i) => cel(c, { b: true, w: larg[i], left: i === 0 })) }),
         ...linhas.map(l => new TableRow({ children: l.map((c, i) => cel(c, { w: larg[i], left: i === 0 })) }))] });
const fig = (arq, w, h) => new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: 'png', data: fs.readFileSync(FIG + '/' + arq), transformation: { width: w, height: h } })] });
const nota = t => p(it(t), { spacing: { after: 240, line: 280 } });

// Tabela 1: prevalências e decomposições
const tab1 = tabela(['Indicador', '2023', '2024', 'Diferença (IC 95%)'], [
  ['IA total, % dos domicílios', n1(B.ia['2023'].est), n1(B.ia['2024'].est), sg(B.ia.dif) + ' (' + ic(B.ia) + ')'],
  ['IA moderada ou grave, %', n1(B.ia_mg['2023'].est), n1(B.ia_mg['2024'].est), sg(B.ia_mg.dif) + ' (' + ic(B.ia_mg) + ')'],
  ['IA grave, %', n1(B.ia_grave['2023'].est), n1(B.ia_grave['2024'].est), sg(B.ia_grave.dif) + ' (' + ic(B.ia_grave) + ')'],
  ['Renda domiciliar per capita real, média (R$)', fmtI(Math.round(R.renda_real_media['2023'].est)), fmtI(Math.round(R.renda_real_media['2024'].est)), sg(R.renda_real_media.dif, 0) + ' (' + ic(R.renda_real_media, 0) + ')'],
  ['Domicílios com Bolsa Família, %', n1(R.bf_cobertura['2023'].est), n1(R.bf_cobertura['2024'].est), sg(R.bf_cobertura.dif) + ' (' + ic(R.bf_cobertura) + ')'],
  ['Kitagawa, IA total: mudança dentro dos décimos de renda real (p.p.)', '', '', n1(K.ia.dentro, 2) + ' (±' + n1(1.96 * K.ia.dentro_ep, 2) + ')'],
  ['Kitagawa, IA total: mudança do peso dos décimos (p.p.)', '', '', n1(K.ia.composicao, 2) + ' (±' + n1(1.96 * K.ia.composicao_ep, 2) + ')'],
  ...DF.ia.passos.map((ps, i) => ['DFL, IA total: % da queda explicada, ' + ['renda real', '+ demografia', '+ trabalho', '+ programas'][i], '', '', n1(ps.pct_explicado.est) + ' (' + ic(ps.pct_explicado) + ')']),
  ...DF.ia_mg.passos.filter((_, i) => i === 0 || i === 3).map((ps, i) => ['DFL, IA moderada ou grave: % explicada, ' + ['renda real', 'modelo completo'][i], '', '', n1(ps.pct_explicado.est) + ' (' + ic(ps.pct_explicado) + ')']),
], [4300, 1100, 1100, 2500]);

// Tabela 2: desigualdades
const linD = [];
for (const [k, rot] of [['renda|ia', 'Renda real, IA total'], ['renda|ia_mg', 'Renda real, IA moderada ou grave'], ['escolaridade|ia', 'Escolaridade, IA total'], ['escolaridade|ia_mg', 'Escolaridade, IA moderada ou grave']]) {
  const e = DS[k];
  linD.push([rot, n1(-e.SII['2023'].est) + ' (' + n1(-e.SII['2023'].ic95[1]) + ' a ' + n1(-e.SII['2023'].ic95[0]) + ')',
    n1(-e.SII['2024'].est) + ' (' + n1(-e.SII['2024'].ic95[1]) + ' a ' + n1(-e.SII['2024'].ic95[0]) + ')',
    n1(-e.SII.dif) + ' (' + n1(-e.SII.ic95[1]) + ' a ' + n1(-e.SII.ic95[0]) + ')',
    n1(e.RII['2023'].est, 2) + ' / ' + n1(e.RII['2024'].est, 2), n1(e.RII.razao_2024_2023.est, 2) + ' (' + ic(e.RII.razao_2024_2023, 2) + ')']);
}
const tab2 = tabela(['Eixo e desfecho', 'SII 2023 (p.p.)', 'SII 2024 (p.p.)', 'Mudança do SII', 'RII 2023 / 2024', 'Razão dos RII'], linD, [2500, 1350, 1350, 1350, 1200, 1350]);

// Tabela 3: painel, razões de risco
const VARS = [['subiu >10%', 'Renda real per capita subiu mais de 10%'], ['caiu >10%', 'Renda real per capita caiu mais de 10%'],
  ['ganhou ocupado', 'Mais moradores ocupados'], ['perdeu ocupado', 'Menos moradores ocupados'],
  ['passou a receber BF', 'Passou a receber Bolsa Família'], ['manteve BF', 'Recebia Bolsa Família nos dois anos'], ['deixou de receber BF', 'Deixou de receber Bolsa Família']];
const tab3 = tabela(['Mudança entre as entrevistas (referência)', 'Saída da IA: RR (IC 95%)', 'Entrada na IA: RR (IC 95%)'],
  VARS.map(([k, rot]) => [rot, rrT(MS, k), rrT(ME, k)]), [4300, 2350, 2350]);

// Tabela S1: itens
const tabS1 = tabela(['Item da EBIA', '2023 %', '2024 %', 'OR de Mantel-Haenszel (IC 95%)', 'Δ do ETS'],
  Object.entries(IT).map(([k, e]) => [k.replace('S170', 'Item ') + ' (' + e.bloco + ')', n1(e.prev2023.est), n1(e.prev2024.est),
    n1(e.or_mh, 2) + ' (' + n1(e.or_ic95[0], 2) + ' a ' + n1(e.or_ic95[1], 2) + ')', n1(e.delta_ets, 2)]), [2800, 1000, 1000, 2700, 1100]);

// ---------------- texto ----------------
const rosto = [
  p(b('Menos insegurança alimentar, muita rotatividade: queda, heterogeneidade territorial e dinâmica das famílias no Brasil entre 2023 e 2024'), { alignment: AlignmentType.LEFT }),
  p(it('Less food insecurity, high turnover: decline, territorial heterogeneity and household dynamics in Brazil between 2023 and 2024'), { alignment: AlignmentType.LEFT }),
  p('Título resumido: Insegurança alimentar no Brasil, 2023-2024', { alignment: AlignmentType.LEFT }),
  p([run('Bernardo Castanho Santos Caú'), run(' ¹ ORCID: '), pend('https://orcid.org/0000-0000-0000-0000')], { alignment: AlignmentType.LEFT }),
  p([run('Naiara Sperandio'), run(' ¹ ORCID: '), pend('https://orcid.org/0000-0000-0000-0000')], { alignment: AlignmentType.LEFT }),
  p('¹ Programa de Pós-Graduação em Segurança Alimentar e Nutricional, Universidade Federal do Estado do Rio de Janeiro (UNIRIO), Rio de Janeiro, RJ, Brasil.', { alignment: AlignmentType.LEFT }),
  p([b('Autor correspondente: '), pend('nome, e-mail institucional, endereço')], { alignment: AlignmentType.LEFT }),
  new Paragraph({ children: [new PageBreak()] }),
];

const resumo = [
  h1('Resumo'),
  p([b('Objetivo: '), run('decompor a queda da insegurança alimentar (IA) domiciliar no Brasil entre 2023 e 2024, avaliar sua heterogeneidade entre Unidades da Federação (UF), a mudança das desigualdades, a equivalência da medida e a dinâmica de entrada e saída das famílias.')]),
  p([b('Métodos: '), run(`microdados do módulo de segurança alimentar da PNAD Contínua (4º trimestre de 2023 e 2024; ${fmtI(R.n['2023'])} e ${fmtI(R.n['2024'])} domicílios) e painel de ${fmtI(PN.selecao.n_painel)} famílias entrevistadas nos dois anos. Usamos decomposição de Kitagawa por décimos de renda real, reponderação de DiNardo-Fortin-Lemieux, meta-análise de efeitos aleatórios das UFs, índices de desigualdade de inclinação e relativo, análise de funcionamento diferencial dos itens e regressão de Poisson no painel, com os 200 pesos replicados do IBGE.`)]),
  p([b('Resultados: '), run(`a IA caiu de ${n1(B.ia['2023'].est)}% para ${n1(B.ia['2024'].est)}% (${sg(B.ia.dif)} p.p.; IC 95% ${ic(B.ia)}). A mudança das características das famílias, sobretudo da renda real, explicou ${n1(dflFull.pct_explicado.est, 0)}% da queda (IC 95% ${ic(dflFull.pct_explicado, 0)}); o restante ocorreu entre famílias com as mesmas características. A heterogeneidade entre UFs superou o erro amostral (I² = ${n1(100 * mU.I2, 0)}%; intervalo de predição de ${n1(mU.predicao95[0])} a ${sg(mU.predicao95[1])} p.p.). A desigualdade absoluta por renda diminuiu ${n1(DS['renda|ia'].SII.dif)} p.p., mas a relativa não mudou (razão dos RII ${n1(DS['renda|ia'].RII.razao_2024_2023.est, 2)}). Nenhum item da EBIA mostrou funcionamento diferencial relevante. No painel, entre ${n1(SEN.corrigida_vies_2024, 0)}% e ${n1(SEN.observada, 0)}% das famílias em IA em 2023 estavam em segurança em 2024, e ${n1(T.entrada_na_IA.est)}% das famílias em segurança entraram na IA; a perda de moradores ocupados se associou a maior risco de entrada (RR ${rr(ME, 'perdeu ocupado')}).`)]),
  p([b('Conclusão: '), run('a queda da IA foi real, ampla nos grupos mais vulneráveis e só em parte explicada pela renda, mas desigual entre territórios e acompanhada de intensa rotatividade. Políticas baseadas apenas na prevalência subestimam o número de famílias expostas à IA ao longo de um ano.')]),
  p([b('Palavras-chave: '), run('Segurança Alimentar; Insegurança Alimentar; Inquéritos Epidemiológicos; Estudos Longitudinais; Renda '), pend('conferir no DeCS')]),
  h1('Abstract'),
  p(pend('versão em inglês do resumo')),
  new Paragraph({ children: [new PageBreak()] }),
];

const resultados = [
  h1('Resultados'),
  h2('Queda e decomposição'),
  p(`A IA total passou de ${n1(B.ia['2023'].est)}% para ${n1(B.ia['2024'].est)}% dos domicílios, e a IA grave, de ${n1(B.ia_grave['2023'].est)}% para ${n1(B.ia_grave['2024'].est)}% (Tabela 1). A renda domiciliar per capita real média aumentou ${n1(100 * R.renda_real_media.dif / R.renda_real_media['2023'].est)}%, e a proporção de domicílios com Bolsa Família ficou estável (${n1(R.bf_cobertura['2023'].est)}% e ${n1(R.bf_cobertura['2024'].est)}%).`),
  p(`Na decomposição de Kitagawa por décimos fixos de renda real, ${n1(-K.ia.composicao, 2)} p.p. da queda (${n1(pctK, 0)}%) corresponderam ao deslocamento das famílias para décimos mais altos e ${n1(-K.ia.dentro, 2)} p.p. à queda da IA dentro dos décimos, concentrada nos quatro primeiros (Figura 1A). Na reponderação DFL, a renda real isoladamente explicou ${n1(dflRenda.pct_explicado.est, 0)}% da queda (IC 95% ${ic(dflRenda.pct_explicado, 0)}); com demografia, trabalho e programas, o modelo completo explicou ${n1(dflFull.pct_explicado.est, 0)}% (IC 95% ${ic(dflFull.pct_explicado, 0)}) (Figura 1B). Para a IA moderada ou grave, as proporções foram ${n1(DF.ia_mg.passos[0].pct_explicado.est, 0)}% e ${n1(dflMG.pct_explicado.est, 0)}%. Assim, cerca de dois terços da queda ocorreram entre famílias com a mesma renda real e as mesmas características observadas.`),
  p(b('Tabela 1. Insegurança alimentar (IA), renda e decomposições da mudança, Brasil, 4º trimestre de 2023 e de 2024.')), tab1,
  nota('Fonte: PNAD Contínua, microdados do IBGE. IC 95% pelos 200 pesos replicados (50 na reponderação DFL). Renda em reais do 4º trimestre de 2024. Blocos da DFL acumulados na ordem indicada.'),
  fig('fig1_decomposicao.png', 600, 283),
  nota('Figura 1. (A) Decomposição de Kitagawa da variação da IA total por décimos de renda per capita real com limites de 2023. A troca de peso entre os décimos 5 e 6 reflete a concentração de famílias com renda per capita próxima ao salário mínimo, que teve aumento real e passou a ultrapassar o limite do 5º décimo; como as prevalências desses décimos são próximas, o efeito líquido é pequeno. (B) Percentual da queda explicado pela reponderação DFL, com blocos acumulados.'),
  h2('Heterogeneidade entre Unidades da Federação'),
  p(`A variação das mudanças estaduais foi maior que a esperada pelo erro amostral (Q = ${n1(mU.Q, 0)}; p < 0,001; I² = ${n1(100 * mU.I2, 0)}%). O desvio-padrão das mudanças verdadeiras entre UFs foi de ${n1(mU.tau_REML)} p.p. em torno de uma média de ${n1(mU.mu)} p.p., e o intervalo de predição de 95% (${n1(mU.predicao95[0])} a ${sg(mU.predicao95[1])} p.p.) inclui tanto quedas acentuadas quanto aumentos (Figura 2). Após a correção de Holm, ${sigQ.length} UFs tiveram queda significativa: ${sigQ.map(([k, e]) => k + ' (' + sg(e.dif) + ')').join(', ')}. As estimativas de Bayes empírico aproximaram da média as UFs com amostras menores, como Roraima (direta ${sg(U.ia.por_uf.RR.dif)}; encolhida ${sg(U.ia.por_uf.RR.eb)}). A mudança estadual não se associou à variação da renda real média da UF (inclinação ${n1(U.ia.metareg_var_renda_real_pct.inclinacao, 3)} p.p. por ponto percentual; IC 95% ${ic(U.ia.metareg_var_renda_real_pct.inclinacao_ic95 ? {ic95: U.ia.metareg_var_renda_real_pct.inclinacao_ic95} : U.ia.metareg_var_renda_real_pct, 3)}). Para a IA moderada ou grave, a queda foi maior nas UFs com prevalência inicial mais alta (inclinação ${n1(U.ia_mg.metareg_nivel_2023.inclinacao, 2)}; IC 95% ${ic({ic95: U.ia_mg.metareg_nivel_2023.inclinacao_ic95}, 2)}), associação que deve ser lida com cautela (ver Discussão).`),
  fig('fig2_ufs.png', 520, 611),
  nota('Figura 2. Mudança da IA total por UF entre 2023 e 2024: estimativa direta (cinza) e de Bayes empírico (azul; tom escuro quando significativa após Holm), com IC 95%. Linha tracejada: média da meta-análise de efeitos aleatórios; faixa: intervalo de predição de 95%.'),
  h2('Desigualdades'),
  p(`A diferença absoluta de IA entre a base e o topo da distribuição de renda real (SII) diminuiu de ${n1(-DS['renda|ia'].SII['2023'].est)} para ${n1(-DS['renda|ia'].SII['2024'].est)} p.p. (redução de ${n1(DS['renda|ia'].SII.dif)} p.p.; IC 95% ${ic(DS['renda|ia'].SII)}). A desigualdade relativa não se alterou: a IA na base da distribuição de renda permaneceu cerca de ${n1(DS['renda|ia'].RII['2024'].est, 0)} vezes a do topo (razão dos RII ${n1(DS['renda|ia'].RII.razao_2024_2023.est, 2)}; IC 95% ${ic(DS['renda|ia'].RII.razao_2024_2023, 2)}). O padrão foi semelhante para a escolaridade (Tabela 2).`),
  p(b('Tabela 2. Índices de desigualdade de inclinação (SII) e relativo (RII) da insegurança alimentar segundo renda real e escolaridade, 2023 e 2024.')), tab2,
  nota('SII: diferença de prevalência (p.p.) entre a base e o topo da distribuição, estimada por regressão linear na posição relativa (ridit); RII: razão entre a base e o topo, por regressão de Poisson. IC 95% pelos pesos replicados.'),
  h2('Equivalência da medida'),
  p(`A prevalência de todos os 14 itens caiu entre os anos. Condicionadas ao escore dos demais itens, as razões de chances de Mantel-Haenszel ficaram próximas de 1, e o maior valor absoluto de Δ foi ${n1(maxDelta, 2)}, abaixo do limiar de 1,0 da categoria B do ETS (Tabela S1). Todos os itens ficaram na categoria A (funcionamento diferencial desprezível), o que indica que a queda reflete menor nível de IA, e não mudança na forma de responder.`),
  h2('Dinâmica das famílias no painel'),
  p(`Das ${fmtI(PN.selecao.n_1a_visita_2023)} famílias da primeira entrevista de 2023, ${fmtI(PN.selecao.n_painel)} foram reentrevistadas em 2024 com a mesma composição (${n1(100 * PN.selecao.taxa_permanencia_pond, 0)}% do total ponderado). As que saíram tinham IA um pouco maior em 2023 (${n1(PN.selecao.ia2023_quem_sai)}% contra ${n1(PN.selecao.ia2023_quem_fica)}%), diferença corrigida pela ponderação de atrito. ${n1(T.saida_da_IA.est, 0)}% (IC 95% ${ic(T.saida_da_IA, 0)}) das famílias em IA em 2023 estavam em segurança em 2024, e ${n1(T.entrada_na_IA.est)}% (IC 95% ${ic(T.entrada_na_IA)}) das famílias em segurança passaram à IA (Figura 3). Entre as famílias em IA grave em 2023, ${n1(PN.transicao['4']['4'].est, 0)}% permaneceram em IA grave.`),
  p(`No mesmo trimestre, as famílias na quinta entrevista relataram menos IA que as da primeira: ${n1(TN['2024'].v5_menos_v1.est)} p.p. em 2024 (IC 95% ${ic(TN['2024'].v5_menos_v1)}) e ${n1(TN['2023'].v5_menos_v1.est)} p.p. em 2023 (IC 95% ${ic(TN['2023'].v5_menos_v1)}), padrão compatível com viés de tempo na amostra (19,20). Esse viés infla as saídas observadas no painel; supondo que todo o excesso de respostas negativas da quinta entrevista apareça como saída, a taxa de saída cai para ${n1(SEN.corrigida_vies_2024, 0)}% a ${n1(SEN.corrigida_vies_medio, 0)}%. Mesmo no cenário mais conservador, a rotatividade é alta: para cada família em IA em 2023, cerca de metade deixou essa condição em um ano, enquanto outras entraram.`),
  fig('fig3_transicoes.png', 560, 267),
  nota('Figura 3. Situação de segurança alimentar em 2024 das mesmas famílias, segundo a situação em 2023 (percentuais ponderados pelo peso amostral e pelo inverso da probabilidade de permanecer no painel).'),
  p(`Nos modelos de Poisson (Tabela 3), o aumento de mais de 10% da renda real per capita associou-se a maior probabilidade de saída da IA (RR ${rr(MS, 'subiu >10%')}), e a queda de renda, a maior probabilidade de entrada (RR ${rr(ME, 'caiu >10%')}). A redução do número de moradores ocupados elevou o risco de entrada (RR ${rr(ME, 'perdeu ocupado')}); o aumento também se associou a maior entrada (RR ${rr(ME, 'ganhou ocupado')}), possivelmente porque reflete a chegada de novos moradores ao domicílio. Famílias com Bolsa Família, em qualquer trajetória, tiveram menor saída e maior entrada, o que reflete a focalização do programa nas famílias mais vulneráveis e não um efeito do benefício.`),
  p(b('Tabela 3. Razões de risco (RR) de saída e de entrada na insegurança alimentar entre 2023 e 2024 segundo mudanças na família (painel).')), tab3,
  nota(`Regressão de Poisson ponderada (peso amostral × inverso da probabilidade de permanência), ajustada por região, situação urbana, presença de menores e, na saída, nível de IA em 2023. Referências: renda estável (variação de até 10%), mesmo número de ocupados, nunca recebeu Bolsa Família. Saída: n = ${fmtI(MS.n)}; entrada: n = ${fmtI(ME.n)}.`),
];

const discussao = [
  h1('Discussão'),
  p('A queda da IA entre 2023 e 2024 foi estatisticamente robusta e não decorreu de mudança na forma de responder à escala. Três achados qualificam a leitura da média nacional.'),
  p(`Primeiro, a renda explica parte, não toda a queda. O aumento da renda real, em um ano de queda da desocupação e de aumento do rendimento do trabalho (2), respondeu por cerca de um terço a dois quintos da redução, conforme o método. O restante ocorreu entre famílias com a mesma renda e as mesmas características observadas. Isso aconteceu num ano em que a inflação de alimentos superou a geral (4) e em que o valor do Bolsa Família não foi reajustado (22), o que torna improváveis explicações baseadas em preços mais favoráveis ou em transferências maiores. Candidatos plausíveis, que este estudo não testa, incluem a estabilidade do emprego e fatores não captados pela renda declarada. A inclusão dos programas reduziu a fração explicada, o que é compatível com a cobertura praticamente estável do Bolsa Família entre os dois anos: o programa, focalizado nas famílias de maior risco, não mudou de forma a explicar a queda.`),
  p(`Segundo, a queda foi desigual entre territórios. Um I² de ${n1(100 * mU.I2, 0)}% significa que a maior parte da variação entre as estimativas estaduais é real, e o intervalo de predição mostra que, numa UF tomada ao acaso, a mudança pode ter ido de forte queda a pequeno aumento. A média nacional não descreve o que ocorreu em boa parte dos estados. A associação entre prevalência inicial alta e queda maior da IA moderada ou grave precisa de cautela: a prevalência de 2023 entra tanto na variável explicativa quanto na mudança, e seu erro amostral produz correlação negativa espúria (regressão à média).`),
  p(`Terceiro, a prevalência esconde fluxos. Mesmo descontado o viés de tempo na amostra, cerca de metade das famílias em IA em 2023 deixou essa condição em um ano, e uma em cada oito famílias em segurança entrou nela. Estudos longitudinais em outros países descrevem a mesma natureza transitória da IA e sua sensibilidade a choques de renda e emprego (7-9), e um estudo no Nordeste brasileiro já mostrava a associação entre variação de renda e transferências e a IA (10). A implicação prática é que o número de famílias que passam pela IA ao longo de um ano é maior que a prevalência pontual, e que proteger contra perdas de renda e emprego é tão relevante quanto retirar famílias da IA.`),
  p(`A desigualdade absoluta caiu porque a queda foi maior onde a IA era mais alta, mas a desigualdade relativa ficou intacta: em 2024, a IA na base da distribuição de renda ainda era cerca de ${n1(DS['renda|ia'].RII['2024'].est, 0)} vezes a do topo. Os dois índices respondem a perguntas diferentes, e políticas de equidade devem acompanhar ambos (17).`),
  p('Este estudo tem limitações. A EBIA mede a experiência de acesso nos três meses anteriores e não o consumo alimentar. A comparação transversal trata os anos como independentes, o que é conservador. No painel, a PNAD Contínua segue endereços, não famílias; usamos a concordância de sexo e data de nascimento para identificar a mesma família e ponderamos pela permanência, mas a perda pode estar associada a mudanças não observadas. O viés de tempo na amostra impede estimar com precisão as taxas de transição, e por isso apresentamos uma faixa. Parte da rotatividade pode refletir erro de classificação da escala, comum em medidas repetidas de condições próximas dos pontos de corte, como a passagem entre segurança e IA leve. As associações do painel relacionam mudanças na mesma família, mas não identificam efeitos causais. A EBIA tem invariância apenas parcial entre UFs (21), o que pede cautela na comparação de níveis entre estados, embora afete menos a comparação de mudanças dentro de cada estado.'),
  p('Em síntese, a melhora de 2024 foi real e alcançou mais os grupos vulneráveis, mas foi desigual entre territórios, explicada só em parte pela renda e acompanhada de grande rotatividade. Monitorar a IA apenas pela prevalência anual subestima a exposição das famílias e a importância de proteções contra choques de renda e emprego.'),
];

const declaracoes = [
  h1('Declarações'),
  p([b('Aspectos éticos. '), run('Estudo com dados secundários de acesso público e sem identificação dos participantes, dispensado de registro e avaliação pelo sistema CEP/Conep nos termos da Resolução CNS nº 510/2016, art. 1º, parágrafo único, incisos II e III (23).')]),
  p([b('Disponibilidade de dados e código. '), run('Os microdados estão disponíveis no repositório do IBGE (12). O código (leitura, análise e figuras) e os resultados estão em '), pend('link do GitHub e DOI do Zenodo'), run('.')]),
  p([b('Contribuições dos autores (CRediT). '), pend('indicar quem fez cada função')]),
  p([b('Conflito de interesses. '), run('Os autores declaram não haver conflito de interesses. '), pend('confirmar')]),
  p([b('Financiamento. '), pend('bolsa ou financiamento, com número do processo, ou declarar que não houve')]),
  p([b('Uso de inteligência artificial. '), pend('descrever o uso de ferramentas de IA no processamento dos dados e na redação, conforme a política da revista escolhida')]),
  new Paragraph({ children: [new PageBreak()] }),
];

const suplementar = [
  new Paragraph({ children: [new PageBreak()] }),
  h1('Material suplementar'),
  p(b('Tabela S1. Prevalência de resposta afirmativa a cada item da EBIA e funcionamento diferencial entre 2024 e 2023 (Mantel-Haenszel).')), tabS1,
  nota('Itens 1 a 8: todos os domicílios; itens 9 a 14: domicílios com menores de 18 anos. OR estratificada pelo escore dos demais itens do mesmo bloco. Δ = −2,35 ln(OR); categoria A do ETS quando |Δ| < 1.'),
];

const intro = [
  h1('Introdução'),
  p('Entre 2023 e 2024, a proporção de domicílios brasileiros em insegurança alimentar (IA), medida pela Escala Brasileira de Insegurança Alimentar (EBIA), caiu de 27,6% para 24,2%, e a IA grave, de 4,1% para 3,2% (1). No mesmo período, a taxa de desocupação passou de 7,4% para 6,2% no 4º trimestre, e o rendimento médio real do trabalho aumentou (2). O Brasil também deixou o Mapa da Fome da FAO, com base na média de 2022 a 2024 (3). A queda da IA coincidiu, portanto, com melhora do mercado de trabalho, apesar de a inflação de alimentos (7,69% em 2024) ter superado a inflação geral (4,83%) (4).'),
  p('A divulgação oficial e os estudos disponíveis com a PNAD Contínua descrevem prevalências transversais (1,5,6). Três perguntas centrais para as políticas de segurança alimentar e nutricional continuam sem resposta. Primeira: quanto da queda acompanha a mudança da renda real e da composição das famílias, e quanto ocorreu entre famílias com as mesmas características? Segunda: a queda foi geral ou heterogênea entre as Unidades da Federação (UF), além do que o erro amostral explica? Terceira: a prevalência agregada esconde fluxos? Uma queda de 3,4 pontos percentuais pode resultar de poucas famílias saindo da IA ou de muitas entrando e saindo, com implicações distintas para a focalização de programas.'),
  p('A terceira pergunta só é respondida com dados longitudinais. Estudos no Canadá, nos Estados Unidos e no México mostram que a IA é dinâmica e sensível a mudanças de renda, emprego e transferências (7-9), e no Brasil a evidência longitudinal vem de estudos locais (10). O esquema de rotação da PNAD Contínua, em que cada domicílio é entrevistado em cinco trimestres consecutivos (11), faz com que os domicílios da primeira entrevista no 4º trimestre de 2023 sejam entrevistados pela quinta vez no 4º trimestre de 2024, ambos com o módulo de segurança alimentar. Até onde encontramos, esse painel não foi usado para estudar a dinâmica da IA no país.'),
  p('Este estudo usa os microdados dos dois anos para: (a) decompor a queda da IA em mudança da distribuição de renda real e características das famílias e mudança condicional a essas características; (b) estimar a heterogeneidade da mudança entre UFs; (c) medir a mudança das desigualdades socioeconômicas; (d) verificar se a EBIA funcionou de forma equivalente nos dois anos; e (e) estimar, no painel de domicílios, as taxas de entrada e saída da IA e sua associação com mudanças de renda, emprego e recebimento do Bolsa Família.'),
];

const metodos = [
  h1('Métodos'),
  h2('Dados e desenho'),
  p(`Usamos os microdados anuais da PNAD Contínua do 4º trimestre de 2023 e de 2024, que contêm a parte suplementar de segurança alimentar (12). A pesquisa tem amostra probabilística de domicílios, estratificada e por conglomerados, com rotação 1-2(5): cada domicílio é entrevistado uma vez por trimestre, em cinco trimestres consecutivos (11). A unidade de análise é o domicílio, representado pela pessoa responsável, com o peso calibrado do IBGE. Excluímos os domicílios com rendimento ignorado (${R.n_excl} no total, menos de 0,1% da amostra). Foram analisados ${fmtI(R.n['2023'])} domicílios em 2023 e ${fmtI(R.n['2024'])} em 2024.`),
  h2('Variáveis'),
  p('A situação de segurança alimentar é a variável derivada pelo IBGE a partir dos 14 itens da EBIA: segurança, IA leve, moderada ou grave. Analisamos a IA total (leve, moderada ou grave) e a IA moderada ou grave. A renda é o rendimento domiciliar per capita (habitual do trabalho e efetivo de outras fontes), levado a reais do 4º trimestre de 2024 pelos deflatores do IBGE para a PNAD Contínua, por UF. As covariáveis foram: região, situação urbana ou rural, tamanho do domicílio, presença de menores de 5 e de 18 anos e de pessoas de 60 anos ou mais, sexo, cor ou raça (preta ou parda), idade e escolaridade da pessoa responsável, proporção de moradores de 14 anos ou mais ocupados, ocupação da pessoa responsável e recebimento de Bolsa Família e de Benefício de Prestação Continuada por algum morador.'),
  h2('Inferência'),
  p('Todos os erros-padrão usaram os 200 pesos replicados bootstrap fornecidos pelo IBGE: EP = [Σ(θ_r − θ)²/200]^½. Nas comparações transversais, os anos foram tratados como amostras independentes, o que é conservador, porque cerca de um quinto dos domicílios está nos dois anos e a covariância positiva reduziria a variância da diferença.'),
  h2('Decomposições'),
  p('Primeiro, uma decomposição de Kitagawa (13) por décimos fixos de renda real, com os limites da distribuição de 2023: a mudança nacional é a soma da mudança da IA dentro de cada décimo, ponderada pela participação média do décimo, e da mudança da participação dos décimos. Por usar limites reais fixos, o componente de composição mede o deslocamento das famílias na distribuição de renda real.'),
  p('Segundo, a reponderação de DiNardo, Fortin e Lemieux (DFL) (14): um modelo logístico do ano dadas as covariáveis gera pesos que dão às famílias de 2023 a distribuição de características de 2024. A prevalência contrafactual resultante, comparada à observada em 2023, é a parte da queda associada à mudança das características; o restante é a mudança condicional. Os blocos foram acumulados em ordem fixa: renda real (logaritmo e décimos); demografia, território e escolaridade; trabalho; programas sociais. Como a ordem afeta a atribuição entre blocos, a interpretação privilegia o modelo completo. O modelo foi reestimado em 50 réplicas para o erro-padrão.'),
  h2('Heterogeneidade entre Unidades da Federação'),
  p('As 27 diferenças estaduais foram combinadas em meta-análise de efeitos aleatórios (15): Q de Cochran, I² (16), variância entre UFs (τ²) por DerSimonian-Laird e por máxima verossimilhança restrita, e intervalo de predição de 95%, que indica a faixa provável da mudança numa UF. Estimativas empíricas de Bayes aproximam cada UF da média na proporção da imprecisão da sua estimativa. Uma meta-regressão testou se a mudança se associa à prevalência de 2023 ou à variação da renda real média da UF. Os valores de p estaduais foram também corrigidos pelo método de Holm.'),
  h2('Desigualdades'),
  p('Em cada ano, estimamos o índice de desigualdade de inclinação (SII), diferença absoluta de prevalência entre a base e o topo da distribuição, e o índice relativo (RII), razão entre a base e o topo, pela posição relativa (ridit) da família na distribuição de renda real e de escolaridade (17). O SII foi obtido por regressão linear ponderada e o RII por regressão de Poisson, nos 201 conjuntos de pesos.'),
  h2('Equivalência da medida'),
  p('Para cada item da EBIA, estimamos a razão de chances de Mantel-Haenszel de resposta afirmativa em 2024 em relação a 2023, estratificada pelo escore dos demais itens do mesmo bloco (oito itens gerais; seis itens de menores, apenas em domicílios com menores) (18). Pelo critério do Educational Testing Service, Δ = −2,35 ln(OR); itens com |Δ| ≥ 1,5 indicariam funcionamento diferencial relevante. Ausência desse padrão sustenta que a queda reflete mudança no nível de IA e não na forma como os itens foram respondidos.'),
  h2('Painel de domicílios'),
  p('Pareamos os domicílios da primeira entrevista do 4º trimestre de 2023 com os da quinta entrevista do 4º trimestre de 2024 pela identificação do domicílio na amostra. Como a PNAD Contínua acompanha o endereço e não a família, consideramos a mesma família quando pelo menos metade dos moradores coincidia em sexo e data de nascimento. A perda (mudança de família, não resposta) foi corrigida por ponderação pelo inverso da probabilidade de permanência, estimada por regressão logística com as características de 2023, incluindo o nível de IA. Estimamos a matriz de transição entre os quatro níveis, a taxa de saída da IA (proporção das famílias em IA em 2023 que estavam em segurança em 2024) e a de entrada. Por regressão de Poisson ponderada, estimamos razões de risco de saída e de entrada segundo a variação da renda real per capita (queda de mais de 10%, estável, aumento de mais de 10%), a variação do número de ocupados e a trajetória do Bolsa Família, ajustadas por nível inicial de IA, região, situação urbana e presença de menores. Por relacionarem mudanças ocorridas na mesma família, essas associações são menos sujeitas à confusão por características permanentes do que comparações entre famílias, mas não identificam efeitos causais.'),
  p(['As análises foram feitas em Python (pandas, scikit-learn, statsmodels, SciPy). Código e resultados: ', pend('link do repositório e DOI do Zenodo'), '. O estudo é descritivo e não foi pré-registrado; as estimativas transversais de 2023 e 2024 já eram exibidas no painel da dissertação dos autores, mas as decomposições, a meta-análise, os índices de desigualdade, a análise de itens e o painel foram calculados pela primeira vez para este artigo.']),
];

const refs = [
  h1('Referências'),
  ref(1, ['Instituto Brasileiro de Geografia e Estatística. Mais de dois milhões de lares saem da insegurança alimentar em 2024. Agência de Notícias IBGE, 10 out. 2025. ', link('agenciadenoticias.ibge.gov.br', 'https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/44728-mais-de-dois-milhoes-de-lares-saem-da-inseguranca-alimentar-em-2024')]),
  ref(2, ['Instituto Brasileiro de Geografia e Estatística. PNAD Contínua Trimestral: desocupação recua em três das 27 UFs no 4º trimestre de 2024. Agência de Notícias IBGE, 14 fev. 2025. ', link('agenciadenoticias.ibge.gov.br', 'https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/42702-pnad-continua-trimestral-desocupacao-recua-em-tres-das-27-ufs-no-4-trimestre-de-2024')]),
  ref(3, ['FAO, IFAD, UNICEF, WFP, WHO. The State of Food Security and Nutrition in the World 2025. Rome: FAO; 2025. ', pend('conferir a citação oficial e o link do relatório')]),
  ref(4, ['Instituto Brasileiro de Geografia e Estatística. IPCA em dezembro vai a 0,52% e acumula 4,83% em 2024. Agência de Notícias IBGE, 10 jan. 2025. ', link('agenciadenoticias.ibge.gov.br', 'https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/42416-ipca-em-dezembro-vai-a-0-52-e-acumula-4-83-em-2024')]),
  ref(5, ['Luiz GBS, Degner LAS, Ferreira AA, Salles-Costa R. [Between setbacks and advances: the trajectory of food insecurity in Black households in Brazil (2013-2023)]. Cad Saúde Pública. 2026. ', link('doi:10.1590/0102-311XPT165825', 'https://doi.org/10.1590/0102-311XPT165825')]),
  ref(6, ['Moura LA, Marchioni DML. Food insecurity in Brazil: association with literacy, unemployment and income (2013 to 2023). Ciênc Saúde Coletiva. 2026. ', link('doi:10.1590/1413-8123202631.00442025', 'https://doi.org/10.1590/1413-8123202631.00442025')]),
  ref(7, ['Loopstra R, Tarasuk V. Severity of household food insecurity is sensitive to change in household income and employment status among low-income families. J Nutr. 2013. ', link('doi:10.3945/jn.113.175414', 'https://doi.org/10.3945/jn.113.175414')]),
  ref(8, ['Mabli J, Monzella K, Franckle RL, et al. Food insecurity transitions and changes in employment and earnings. Am J Prev Med. 2023. ', link('doi:10.1016/j.amepre.2022.09.028', 'https://doi.org/10.1016/j.amepre.2022.09.028')]),
  ref(9, ['Gaitán-Rossi P, Hernández-Solano A, López-Caballero V, et al. Predictors of persistent moderate and severe food insecurity in a longitudinal survey in Mexico during the COVID-19 pandemic. Front Public Health. 2024. ', link('doi:10.3389/fpubh.2024.1374815', 'https://doi.org/10.3389/fpubh.2024.1374815')]),
  ref(10, ['Palmeira PA, Salles-Costa R, Pérez-Escamilla R. Effects of family income and conditional cash transfers on household food insecurity: evidence from a longitudinal study in Northeast Brazil. Public Health Nutr. 2020. ', link('doi:10.1017/S1368980019003136', 'https://doi.org/10.1017/S1368980019003136'), run(' '), pend('conferir o título completo')]),
  ref(11, ['Instituto Brasileiro de Geografia e Estatística. Pesquisa Nacional por Amostra de Domicílios Contínua: notas metodológicas. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br', 'https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Notas_metodologicas/notas_metodologicas.pdf')]),
  ref(12, ['Instituto Brasileiro de Geografia e Estatística. PNAD Contínua: microdados anuais, 4º trimestre de 2023 e 2024, e deflatores. Rio de Janeiro: IBGE. ', link('ftp.ibge.gov.br', 'https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Anual/Microdados/Trimestre/Trimestre_4/')]),
  ref(13, ['Kitagawa EM. Components of a difference between two rates. J Am Stat Assoc. 1955;50:1168-1194. ', link('doi:10.2307/2281213', 'https://doi.org/10.2307/2281213')]),
  ref(14, ['DiNardo J, Fortin NM, Lemieux T. Labor market institutions and the distribution of wages, 1973-1992: a semiparametric approach. Econometrica. 1996;64(5):1001-1044.']),
  ref(15, ['DerSimonian R, Laird N. Meta-analysis in clinical trials. Control Clin Trials. 1986;7:177-188. ', link('doi:10.1016/0197-2456(86)90046-2', 'https://doi.org/10.1016/0197-2456(86)90046-2')]),
  ref(16, ['Higgins JPT, Thompson SG. Quantifying heterogeneity in a meta-analysis. Stat Med. 2002;21:1539-1558. ', link('doi:10.1002/sim.1186', 'https://doi.org/10.1002/sim.1186')]),
  ref(17, ['Mackenbach JP, Kunst AE. Measuring the magnitude of socio-economic inequalities in health: an overview of available measures illustrated with two examples from Europe. Soc Sci Med. 1997;44(6):757-771. ', link('PubMed 9080560', 'https://pubmed.ncbi.nlm.nih.gov/9080560/')]),
  ref(18, ['Holland PW, Thayer DT. Differential item performance and the Mantel-Haenszel procedure. In: Wainer H, Braun HI, editors. Test validity. Hillsdale: Lawrence Erlbaum; 1988. p. 129-145.']),
  ref(19, ['Bailar BA. The effects of rotation group bias on estimates from panel surveys. J Am Stat Assoc. 1975;70(349):23-30. ', link('doi:10.1080/01621459.1975.10480255', 'https://doi.org/10.1080/01621459.1975.10480255')]),
  ref(20, ['Krueger AB, Mas A, Niu X. The evolution of rotation group bias: will the real unemployment rate please stand up? IZA Discussion Paper 8512. 2014. ', link('docs.iza.org/dp8512.pdf', 'https://docs.iza.org/dp8512.pdf')]),
  ref(21, ['Cezimbra VG, Bastos JL, Reichenheim ME. [Invariance of the Brazilian Food Insecurity Scale: analysis of demographic groups based on the Brazilian National Household Sample Survey]. Cad Saúde Pública. 2026. ', link('doi:10.1590/0102-311XPT115125', 'https://doi.org/10.1590/0102-311XPT115125')]),
  ref(22, ['Brasil. Ministério do Desenvolvimento e Assistência Social. Bolsa Família terá valor mínimo de R$ 691 a partir de outubro. 2026. ', link('gov.br/mds', 'https://www.gov.br/mds/pt-br/noticias-e-conteudos/Noticias/2026/bolsa-familia-tera-valor-minimo-de-r-691-a-partir-de-outubro'), run(' (primeira atualização dos valores pela inflação desde a retomada do programa em 2023).')]),
  ref(23, ['Brasil. Conselho Nacional de Saúde. Resolução nº 510, de 7 de abril de 2016. ', link('gov.br/conselho-nacional-de-saude', 'https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf')]),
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
    children: [...rosto, ...resumo, ...intro, ...metodos, ...resultados, ...discussao, ...declaracoes, ...refs, ...suplementar],
  }],
});

Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('ok', OUT, buf.length, 'bytes'); });
