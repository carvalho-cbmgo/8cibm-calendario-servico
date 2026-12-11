# Retificações de TS CIA e SAT — 11/12/2026

Registros aplicados conforme a solicitação e o conteúdo das tabelas dos dois documentos fornecidos. Os nomes dos arquivos estão invertidos em relação aos militares identificados no conteúdo:

| Arquivo de origem | Militar indicado no conteúdo | SEI | Dispensa | Pagamento |
| --- | --- | --- | --- | --- |
| TAVARES17.pdf | 2º SGT WANDERSON | 99712098 | 19/12/2026 · DELTA | 17/12/2026 · BRAVO |
| WANDERSON19.pdf | ST TAVARES | 99710669 | 17/12/2026 · BRAVO | 18/12/2026 · CHARLIE |

Cada movimento é de **24h**, com a jornada ordinária de **08h às 08h do dia seguinte**. Os documentos não informam outro horário. As dispensas e os pagamentos têm referências recíprocas na escala, nas dicas dos badges e na ES. Pagamentos constam como ordinários na consulta individual; dispensas não geram serviço prestado nem AC4. Não foi criado número de TS para essas autorizações da companhia.

As duas movimentações da antiga **TS CIA SEI 99241650**, que relacionava 18 e 19/12, foram removidas. Não há pagamento de WANDERSON em 18/12. O pagamento de TAVARES ocupa esse dia; a nova dispensa de WANDERSON permanece em 19/12.

O **AC4 SAT/Vistoria de WANDERSON em 17/12, 10h/08h–18h, OS 421 (SEI 99354841)** foi removido, reduzindo **R$ 300,00**. Os ordinários de ROBERTO em Vistoria e VALÉRIA em Protocolo, ambos de 13h às 18h, permanecem.

Foi acrescentado um AC4 previsto para **1º TEN QOA 2603 SELMO PEREIRA DA SILVA** em **13/12/2026**, na **SAT — Análise de Projetos**, **12h/08h–20h**, **OS nº 438 (SEI 99631077)**, no valor de **R$ 480,00**. O AC4 de 12/12 e sua identificação pública permanecem. Cada data gera um serviço canônico, sem duplicar a continuidade vespertina da apresentação. SELMO totaliza **24h/R$ 960,00** em dezembro, com 168h restantes no limite de 192h; não integra os recursos operacionais.

| Indicador de dezembro/2026 | Após a retificação |
| --- | --- |
| Cota | R$ 38.420,00 |
| Comprometido / previsto | R$ 28.752,00 |
| Operacional | R$ 21.882,00 |
| SAT | R$ 6.870,00 |
| Execução confirmada de AC4 | R$ 0,00 |
| Disponível | R$ 9.668,00 |
| Parcelas mensais / serviços iniciados no mês | 76 / 75 |
| Simulação na meta de seis | 13 serviços / R$ 7.727,00 |
| Disponível após a simulação | R$ 1.941,00 |

A variação financeira líquida é de **R$ 180,00**, integralmente na SAT. WANDERSON passa a **79h/R$ 2.665,00** mensais. Tarifas, cotas, demais AC4, seus estados de execução e confirmações do calendário permanecem preservados. A confirmação da escala até 16/12 não presume execução de AC4.

| Dia | Recursos contínuos de 24h | ACA após a retificação |
| --- | --- | --- |
| 13/12 | 6 | ST DA SILVA |
| 17/12 | 5 | 1º SGT HELLYSSON |
| 18/12 | 6 | ST PASSOS |
| 19/12 | 3 | ST PASSOS |

Em 17/12, a dispensa de TAVARES faz a seleção de ACA passar automaticamente para HELLYSSON, por antiguidade dos presentes. As duas trocas não alteram a cobertura contínua nem a quantidade ou os valores dos reforços simulados. As alas permanentes e os demais registros, inclusive a TS CIA de HAMILTON em 12 e 19/12, foram preservados.

`tests/trocas-sat-11dez.test.cjs` confere os quatro movimentos recíprocos, a ausência da referência cancelada, a preservação integral do calendário anterior ao reverter somente estas alterações, os demais sete blocos de dados, confirmações, custos, consulta, ranking, cobertura, ACA e simulação nas metas de quatro a oito. `tests/trocas-sat-11dez.browser.cjs` verifica calendário, dicas, ES/OS, cópia, período SAT, consulta e ranking em 1280/390/320 px. As expectativas dos testes anteriores acompanham os totais atuais e as datas retificadas, mantendo suas verificações de integridade.

Os PDFs originais e seus contatos institucionais permanecem fora do repositório. O cadastro fictício dos testes existe somente na sessão descartável do navegador.
