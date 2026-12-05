# Planos dos artigos e pré-registros

Índice atualizado em 05/12/2026. **Os pré-registros e manuscritos foram refeitos (versão 2)**: os arquivos deste repositório são a versão válida; os documentos do claude.ai ficaram como histórico da versão 1.

| Trabalho | Situação | Plano / pré-registro | Código | Manuscrito |
| --- | --- | --- | --- | --- |
| Engel, POF 2017-2018 a 2024-2025 | Versão 2: curvas de Engel, Engel médio e agregado, Oaxaca-Blinder, preços relativos; pré-registro não enviado | `plano_publicacao_engel.md`, `preregistro_engel_OSF.md` | `pof2025/` (2024-2025 pronto; falta o lado 2017-2018) | `docs/artigo_engel/manuscrito_engel_preprint.docx` |
| EBIA da POF 2024-2025 (dia D) | Versão 2: invariância (DIF), reponderação DFL, orçamento condicionado à renda; aguarda o IBGE | `preregistro_ebia_diaD_OSF.md` | `pof2025/ebia.py`, `pof2025/dia_d.py` | `docs/artigo_ebia/manuscrito_ebia_preprint.docx` |
| Queda da IA, PNAD Contínua 2023-2024 | Versão 2: painel de domicílios (transições), renda real, DFL, meta-análise entre UFs, SII/RII, DIF | (sem pré-registro: estudo descritivo) | `pnadc/analise2_pnadc.py` | `docs/artigo_pnadc/manuscrito_pnadc_preprint.docx` |
| Cesta básica e cashback na reforma tributária (LC 214/2025), POF 2024-2025 | Versão 1: benefício fiscal implícito por décimo, Kakwani, cashback como na lei, NOVA, alternativa de mesmo custo, Imposto Seletivo; pré-registro não enviado | `preregistro_cesta_basica_OSF.md` | `pof2025/cesta_tributos.py` (a escrever, depois do dicionário de classificação) | (depois da análise) |
| Estudo 2: EBIA e dieta individual, POF 2017-2018 | Pré-registrado em 12/10/2026 | https://osf.io/m2gz6 | fora deste repositório | dissertação |
| Ultraprocessados na aquisição e IA por UF | Submetido à Global Food Security em 09/2026 | (segundo o registro m2gz6) | fora deste repositório | fora deste repositório |

Documentos originais no claude.ai (editáveis, com comentários):

- Plano de publicação do Engel: https://claude.ai/artifact/RtSZwpLuqu85Vb8u6rNpw8
- Pré-registro do Engel: https://claude.ai/artifact/KAzT6Bshu6CkUwHa1XJVMB
- Dia D da EBIA: https://claude.ai/artifact/XhUhcY777cg28KCZxZfYr1

Réplicas bootstrap de Rao-Wu para a POF 2017-2018: `pof2025/replicas_raowu.py`.
Microdados: `dados/baixar_microdados.sh` baixa e confere os 15 arquivos do IBGE.
Memória do projeto para as próximas sessões: `CLAUDE.md` na raiz.
