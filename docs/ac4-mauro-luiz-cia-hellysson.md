# Remanejamentos noturnos e TS CIA de HELLYSSON — 14/12/2026

Aplicadas as alterações consolidadas solicitadas pelo usuário:

| Início | Término | Militar anterior | Militar após a alteração | Jornada | Documento preservado | Valor do serviço |
| --- | --- | --- | --- | --- | --- | --- |
| 16/12/2026 · 20h | 17/12/2026 · 08h | 2º SGT MAURO | 2º SGT LUIZ ANTONIO | 12h | OS nº 437 (SEI 99566364) | R$ 381,00 |
| 17/12/2026 · 20h | 18/12/2026 · 08h | 2º SGT LUIZ ANTONIO | 2º SGT MAURO | 12h | OS a definir, como no registro anterior | R$ 411,00 |
| 21/12/2026 · 20h | 22/12/2026 · 08h | 2º SGT MAURO | 2º SGT LUIZ ANTONIO | 12h | OS a definir, como no registro anterior | R$ 381,00 |
| 22/12/2026 · 20h | 23/12/2026 · 08h | 2º SGT LUIZ ANTONIO | 2º SGT MAURO | 12h | OS a definir, como no registro anterior | R$ 381,00 |
| 23/12/2026 · 20h | 24/12/2026 · 08h | 2º SGT MAURO | 2º SGT LUIZ ANTONIO | 12h | OS a definir, como no registro anterior | R$ 381,00 |

Somente o militar e a antiguidade associada ao participante foram alterados nesses cinco registros. Identificadores dos serviços, OS/SEI, datas, horários, horas, observações, modalidade e estado previsto foram preservados. Os identificadores continuam vinculados aos registros originais, mesmo quando seu texto contém o nome anterior; o nome exibido e a contabilização usam o participante atual. Nenhuma referência de OS foi transferida de uma data para outra.

| Militar | AC4 no mês | Horas | Total | Horas restantes no limite de 192h |
| --- | --- | --- | --- | --- |
| 2º SGT MAURO | 7 | 84h | R$ 2.697,00 | 108h |
| 2º SGT LUIZ ANTONIO | 9 | 108h | R$ 3.489,00 | 84h |

A soma dos dois militares permanece em **192h/R$ 6.186,00**. O valor de cada serviço continua associado à data e às tarifas já existentes, inclusive a passagem da noite de 17/12 para a manhã de sexta-feira, 18/12.

O documento **Hellysson.pdf**, código verificador/SEI **99821126**, informa a seguinte troca com a companhia:

| Militar | Movimento | Data | Ala | Jornada |
| --- | --- | --- | --- | --- |
| 1º SGT HELLYSSON | Dispensa | 17/12/2026 | BRAVO | 24h · 08h–08h de 18/12 |
| 1º SGT HELLYSSON | Pagamento | 22/12/2026 | CHARLIE | 24h · 08h–08h de 23/12 |

A jornada de 24h consta do documento; os horários seguem o padrão ordinário do calendário. O cadastro e a antiguidade de HELLYSSON foram mantidos. Cada movimentação tem o SEI e as datas recíprocas no badge e na ES. O pagamento entra como serviço **ORDINÁRIO** na consulta, sem gerar AC4; a dispensa retira a disponibilidade de 17/12. Não foi criado número de TS entre militares para essa autorização da companhia.

Em 17/12, a cobertura passa de cinco para **quatro recursos contínuos de 24h**, com quatro militares no diurno e cinco no noturno. Conforme confirmação expressa do usuário, **2º SGT WANDERSON é o ACA das 24h**, de 08h de 17/12 a 08h de 18/12. Sua disponibilidade integral decorre do pagamento da TS CIA já registrada; MAURO permanece somente no AC4 noturno, de 20h a 08h. A designação foi registrada nos campos existentes de chefia confirmada, preservando a antiguidade de ambos. O início operacional está explicitado às 08h. Essa confirmação da chefia não confirma a escala do dia nem a execução dos AC4.

Em 22/12, a cobertura passa a **seis recursos contínuos de 24h**, com seis no diurno e sete no noturno, mantendo **ST OSVALDIR como ACA**. As demais chefias e coberturas permanecem iguais.

O total real de dezembro conserva **R$ 28.722,00**, sendo **R$ 21.882,00 operacionais** e **R$ 6.840,00 SAT**, com **R$ 9.698,00 disponíveis** na cota de **R$ 38.420,00**. A execução confirmada continua em zero. A confirmação anterior da escala de 16/12 foi preservada e não foi convertida em confirmação de pagamento de AC4.

Na meta de seis, a simulação prevê **dois reforços em 17/12** e **nenhum em 22/12**. O mês mantém **13 serviços simulados**, mas o custo passa de R$ 7.727,00 para **R$ 8.138,00**, variação de **R$ 411,00** decorrente dos horários de cobertura e das tarifas existentes. Real e simulado somam **R$ 36.860,00**, deixando **R$ 1.560,00** disponíveis. A simulação continua virtual e não altera a escala cadastrada nem o ranking real de AC4.

`tests/ac4-mauro-luiz-cia-hellysson.test.cjs` confere os cinco participantes, preservação integral dos eventos e documentos por data, reciprocidade da TS CIA, consulta, ranking, valores por serviço, cotas, confirmações, SAT, integridade do calendário anterior por SHA-256, cobertura e simulação. `tests/ac4-mauro-luiz-cia-hellysson.browser.cjs` confere calendário, ES/OS e cópia, SEI, jornadas noturnas, consulta e ranking e simulação em 1280/390/320 px. As expectativas das regressões anteriores acompanham os remanejamentos e a nova cobertura; os demais registros e configurações permanecem preservados.

Validação concluída: **330 testes de regras e 55 testes de navegador aprovados**. Após a confirmação expressa da chefia, foram repetidas as verificações afetadas, incluindo o badge ACA de WANDERSON nas 24h de 17/12 e sua função CHEFE DE ALA na ES e na cópia para o SEI. A integridade dos demais registros e dos cálculos financeiros foi conferida contra o calendário anterior.

O PDF original, motivo pessoal da solicitação, contatos e demais dados internos não foram incluídos no repositório. Os cadastros fictícios dos testes existem somente na sessão descartável do navegador.
