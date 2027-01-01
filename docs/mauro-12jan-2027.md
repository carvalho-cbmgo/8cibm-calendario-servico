# AC4 de MAURO em 12/01/2027

Por solicitação do responsável em 01/01/2027, foi incluído no Operacional o AC4 de **2º SGT MAURO**, de **12 horas**, com início em **12/01/2027 às 20h** e término em **13/01/2027 às 08h**, vinculado à **OS nº 10 (SEI 100376156)**.

O serviço foi registrado como previsto, com identificador `ac4-operacional-mauro-2027-01-12-20h`, no valor de **R$ 381,00**, calculado pelas tarifas existentes. Os AC4 de MAURO em 11 e 13/01 permanecem iguais. A OS 10 também conserva o AC4 de 24h de HUGO em 12/01.

| Indicador de janeiro/2027 | Valor após a inclusão |
| --- | ---: |
| MAURO | 3 serviços / 36h / R$ 1.143,00 |
| Total de horas financeiras | 539h |
| Operacional | R$ 15.337,00 |
| SAT | R$ 4.380,00 |
| Total previsto | R$ 19.717,00 |
| Cota | R$ 38.000,00 |
| Disponível | R$ 18.283,00 |

Janeiro passa a ter 42 serviços iniciados no mês e 43 registros financeiros, incluindo a parcela recebida de dezembro. Não há confirmação de execução ou pagamento do novo AC4.

A cobertura de 12/01 mantém cinco recursos durante as 24h e ganha um sexto recurso no período noturno, das 20h às 08h. HAMILTON permanece na chefia. A confirmação da escala, o ordinário, as trocas, os afastamentos, os dados da SAT e os demais dias permanecem preservados. Somente um integrante com um evento foi acrescentado ao bloco `calendar-data`; código, apresentação, cotas e tarifas não foram alterados.

A simulação na meta de seis permanece com 15 reforços/R$ 12.669,00. O total com a simulação passa a R$ 32.386,00, com R$ 5.614,00 disponíveis. O dia 12/01 já estava confirmado e não gera reforço virtual.

A verificação específica confere horário, término no dia seguinte, OS/SEI, custo, consulta, ranking, ausência de sobreposição com os demais serviços de MAURO, limite de 192h e preservação de HUGO. Remover somente o novo registro recupera integralmente os dados da base `785ae6d`.

Validação: **397 testes aprovados em `npm.cmd test`**, após atualizar os resumos de integridade e totais da base de janeiro. Foram executados e aprovados **cinco roteiros de navegador**: OS de janeiro, AC4 de janeiro, dica financeira de comprometido, simulação na virada do mês e horas do ranking. A conferência de OS, consulta e ranking incluiu as larguras **1280, 390 e 320 pixels**. A comparação dos dados confirmou que a única alteração no calendário foi a inclusão do novo integrante/evento em 12/01; o HTML fora de `calendar-data` permaneceu idêntico.
