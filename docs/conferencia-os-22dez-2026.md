# Correções de AC4 conforme as OS — 22/12/2026

Conferência documental autorizada para o período de **01/12/2026, 00h00, até 22/12/2026, 12h30**, no horário de São Paulo. Fontes: o conjunto de ordens de dezembro, suas erratas e as OS 397 e 398 fornecidas separadamente. Os PDFs, a planilha financeira, os relatórios com dados originais e as evidências do navegador permanecem locais e fora do repositório.

## Serviços da OS 444/2026 — SEI 99915989

| Militar | Previsão corrigida | Valor |
|---|---|---|
| ST DA SILVA | Inclusão de 24h: 17/12, 08h, até 18/12, 08h | R$ 771,00 |
| 2º SGT LUIZ ANTONIO | O noturno de 17/12, 20h, até 18/12, 08h, passa de MAURO para LUIZ ANTONIO, com a OS 444 | R$ 411,00 |
| CB RABELO | Retificação para 12h: 17/12, 08h–20h; término no próprio dia | R$ 360,00 |

Os identificadores dos serviços existentes foram preservados. A inclusão de DA SILVA tem identificador próprio, sem duplicação. Os três AC4 permanecem **previstos**. A cobertura derivada do dia 17 passa a **seis recursos de 24h**; WANDERSON conserva a chefia expressamente confirmada anteriormente. Ordinários, trocas, afastamentos e confirmações da escala permanecem iguais.

## Referências documentais

| Serviço | OS / SEI corretos |
|---|---|
| LUIZ ANTONIO, 03/12, 20h–08h de 04/12 | 411 / 99233754 |
| ROBERTO, 09/12, 08h–12h | 420 / 99351607 |
| BERTONCELLO, 09/12, 13h–18h | 420 / 99351607 |
| CARVALHO, 19/12, 08h–08h de 20/12 | 445 / 99916265, com a errata SEI 100099475 |
| LUIZ ANTONIO, 21/12, 20h–08h de 22/12 | 447 / 99916863 |
| MARTINS, 21/12, 08h–20h | 447 / 99916863 |

Os quatro serviços operacionais de 09/12 conservam a OS 418. A correção dos dois serviços SAT não transfere a OS 420 aos serviços operacionais. A errata da OS 403 já estava refletida nas 5h de WANDERSON em 04/12 e foi preservada.

As OS 397 e 398 confirmam integralmente os três lançamentos antes pendentes: CAVALCANTE na virada de novembro/dezembro, AISLAN em 01/12, 08h–20h, e LUIZ ANTONIO em 01/12, 20h–08h de 02/12. Na competência dezembro entram somente **8h/R$ 255,00** de CAVALCANTE; o serviço integral da OS 397 continua de 30/11, 08h, até 01/12, 08h.

## Valores após as correções

| Recorte | Horas | AC4 |
|---|---|---|
| Serviços/parcelas encerrados até 22/12 às 12h30 | **813h** | **R$ 29.472,00** |
| Dezembro completo, incluindo as previsões posteriores ao corte | **1.063h** | **R$ 37.980,00** |

O corte reúne **70 serviços/parcelas**, todos conferidos com as 26 OS fornecidas, aplicadas as erratas. As quatro classes de horas coincidem com a planilha: **295h diurnas azuis, 324h diurnas vermelhas, 89h noturnas azuis e 105h noturnas vermelhas**. O AC4 de BERTONCELLO de 22/12, 08h–12h, está incluído; o de 13h–18h e o noturno de MAURO de 22/12 estão fora desse corte.

No mês completo, o Operacional passa a **R$ 31.140,00** e a SAT conserva **R$ 6.840,00**. A cota permanece em **R$ 38.420,00**, deixando **R$ 440,00 disponíveis**. A diferença mensal é de **12h/R$ 360,00**. LUIZ ANTONIO acumula **108h/R$ 3.519,00**, MAURO **84h/R$ 2.667,00**, RABELO **24h/R$ 720,00** e DA SILVA **24h/R$ 771,00**. A execução confirmada de dezembro continua em zero; não houve confirmação de pagamento.

O HTML de apresentação, o CSS, os motores de cálculo e todos os outros blocos JSON foram preservados. Somente o JSON `calendar-data` mudou, nas datas **03, 09, 17, 19 e 21/12**. Os serviços posteriores ao corte, os demais meses e as regras de simulação permanecem iguais; dezembro confirmado não gera reforço virtual.

## Validação

- Base anterior: **351/351 testes de regras** aprovados antes das alterações.
- Código final: **358/358 testes de regras** aprovados; inclui sete novos casos documentais, corte temporal, quatro classes de horas, ranking, consulta e preservação integral da base anterior após reverter exclusivamente as correções autorizadas.
- Navegador: **59/59 testes distintos aprovados em etapas separadas**. A rodada anterior de 58 casos teve 43 aprovações e 15 falhas de expectativas antigas. Os 15 casos afetados e o caso novo foram corrigidos e retestados, incluindo o seletor SAT desabilitado quando existe somente a OS 420 no período. Não se apresenta essa validação como uma rodada única sem falhas.
- Conferência privada de todas as **70 parcelas**, com igualdade de militar, início, término, duração, valor e OS/SEI: **zero divergências**.
- O teste de navegador novo confere a OS 444, cópia dos SEI, ES/OS e cópia das tabelas, seis referências corrigidas, consulta, ranking, totais e navegação em **1280/390/320 px**, com identificação fictícia apenas na sessão descartável.

As regressões históricas tiveram suas expectativas de valores, horas, referências e snapshots atualizadas para os dados corrigidos. O teste novo comprova a restauração exata da base `c361913` ao reverter somente estas correções; não foram alteradas regras de produção para satisfazer expectativas antigas.
