# TS 191 e 193 — HUGO e DIEGO

Registradas em **11/12/2026**, conforme as tabelas de permuta dos arquivos fornecidos pelo usuário:

| Documento | TS nº | SEI | Data | Ala | Militar substituído | Militar substituto |
| --- | --- | --- | --- | --- | --- | --- |
| HUGO22.pdf | 191 | 99530048 | 22/12/2026 | CHARLIE | SD HUGO | 2º SGT DIEGO |
| HUGO22.pdf | 191 | 99530048 | 29/12/2026 | BRAVO | 2º SGT DIEGO | SD HUGO |
| HUGO26.pdf | 193 | 99530552 | 26/12/2026 | CHARLIE | SD HUGO | 2º SGT DIEGO |
| HUGO26.pdf | 193 | 99530552 | 02/01/2027 | BRAVO | 2º SGT DIEGO | SD HUGO |

Cada substituição tem **24h**, com início às **08h** e término às **08h do dia seguinte**, conforme a jornada ordinária adotada no calendário. Os documentos informam 24h e não fixam outro horário. A TS 193 mantém a reciprocidade entre dezembro/2026 e janeiro/2027.

Cada data contém somente o substituto, identificado pelo badge TS e pelo nome de guerra do substituído. Número, SEI, data atendida e data recíproca constam nos metadados. As observações da ES mostram a referência documental; a consulta individual apresenta um único serviço **ORDINÁRIO** para quem efetivamente o cumprirá, sem criar AC4. As antiguidades cadastrais de DIEGO (13) e HUGO (30) permanecem preservadas.

As quatro alterações são pontuais. A transferência permanente de DIEGO para BRAVO desde 01/12 permanece, assim como os demais ordinários, as TS anteriores entre os mesmos militares e a previsão até dezembro/2027. SAT, confirmações, afastamentos, cadastros e os outros sete blocos de dados não foram alterados.

| Data | Recursos contínuos de 24h | ACA |
| --- | --- | --- |
| 22/12/2026 | 5 | ST OSVALDIR |
| 26/12/2026 | 6 | ST OSVALDIR |
| 29/12/2026 | 5 | ST TAVARES |
| 02/01/2027 | 5 | ST TAVARES |

Todos os AC4, tarifas, cotas, valores, horas, estados de execução e rankings permanecem iguais. Dezembro mantém **R$ 28.752,00 previstos**, sendo **R$ 21.882,00 operacionais** e **R$ 6.870,00 SAT**, com **R$ 9.668,00 disponíveis** na cota de **R$ 38.420,00**. A simulação na meta seis permanece em **13 serviços/R$ 7.727,00**, com saldo de **R$ 1.941,00** após os reforços simulados. Chefias, cobertura e simulação nas metas de quatro a oito permanecem preservadas em todos os meses cadastrados.

`tests/ts191-193-hugo-diego.test.cjs` confere as quatro substituições, reciprocidade, virada do ano, consulta sem duplicação e comparação integral dos dados anteriores ao reverter somente estas trocas. Também verifica a igualdade das finanças, ranking, confirmações, SAT, recursos, ACAs e simulação. As fotografias dos testes anteriores foram atualizadas para incorporar estas quatro substituições, preservando suas verificações de integridade; as expectativas da consulta de DIEGO acompanham as novas datas sem alterar a sua lotação permanente.

`tests/ts191-193-hugo-diego.browser.cjs` confere calendário, dicas dos documentos, ES e cópia, consulta, chefia, recursos, navegação entre dezembro e janeiro e retorno da previsão ordinária em 06/01, em telas de **1280/390/320 px**. Os cadastros fictícios existem somente na sessão descartável do navegador. Os PDFs, contatos e demais dados internos dos documentos permanecem fora do Git.
