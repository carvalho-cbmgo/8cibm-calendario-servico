# Trocas registradas em 07/12/2026

Os quatro PDFs fornecidos foram conferidos pelo conteúdo das tabelas. Todos os serviços abaixo são ordinários de **24h, das 08h às 08h do dia seguinte**; as trocas não criam AC4.

| Documento | Data | Militar substituído | Militar que presta o serviço | Ala |
|---|---|---|---|---|
| TS 186 — SEI 99373556 | 14/12/2026 | 1º SGT NIKHOLAS | 2º SGT GEYDSON | CHARLIE |
| TS 186 — SEI 99373556 | 15/12/2026 | 2º SGT GEYDSON | 1º SGT NIKHOLAS | DELTA |
| TS 187 — SEI 99373685 | 19/12/2026 | 2º SGT GEYDSON | CB RABELO | DELTA |
| TS 187 — SEI 99373685 | 20/12/2026 | CB RABELO | 2º SGT GEYDSON | ALPHA |
| TS 190 — SEI 99441036 | 14/12/2026 | SD HUGO | 2º SGT DIEGO | CHARLIE |
| TS 190 — SEI 99441036 | 17/12/2026 | 2º SGT DIEGO | SD HUGO | BRAVO |

Na **TS 186**, o PDF escreve “quarta-feira” ao lado de **14/12/2026**. Foi mantida a data numérica, que corresponde à segunda-feira, é compatível com o serviço de NIKHOLAS e consta no nome do arquivo. A divergência também foi anotada no registro de GEYDSON desse dia; não foi criado serviço em 16/12.

A **TS CIA de HAMILTON — SEI 99449008** tem duas movimentações: **pagamento em 12/12/2026, ALPHA**, e **dispensa em 19/12/2026, DELTA**. O pagamento entra na consulta como ordinário; a dispensa fica identificada no calendário e na ES, sem contar como serviço prestado ou cobertura.

Com essa movimentação, **12/12 passa a seis recursos de 24h**, mantendo AUGUSTO como ACA, conforme a designação já existente. **19/12 passa a três recursos de 24h**, mantendo PASSOS como ACA; a dispensa anterior de WANDERSON e o AC4 de CARVALHO como Oficial de Dia permanecem preservados. Na simulação com meta de seis, 12/12 deixa de receber um reforço e 19/12 passa de dois a três. O total mensal continua em **19 reforços/R$ 11.097,00**.

Todos os AC4, horas e valores individuais, documentos anteriores, cotas, afastamentos, lotação permanente, chefias e confirmações foram preservados. Dezembro mantém **R$ 26.162,00 previstos**, **R$ 12.258,00 disponíveis** e cota de **R$ 38.420,00**. Os PDFs e dados de contato permanecem fora do repositório.

`tests/trocas-07dez.test.cjs` verifica reciprocidade, datas, ausência de duplicações, horas ordinárias, integridade do calendário anterior por SHA-256, finanças, chefias, cobertura e simulação. `tests/trocas-07dez.browser.cjs` verifica calendário, dicas, SEI, ES/cópia, consulta e vagas em computador e celular.
