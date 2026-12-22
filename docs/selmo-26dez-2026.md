# AC4 de SELMO em 26/12/2026 — OS 461

Registrado conforme solicitação expressa do responsável:

| Campo | Registro |
|---|---|
| Militar | 1º TEN QOA 2603 SELMO PEREIRA DA SILVA |
| Área / atividade | SAT — Análise de Projetos |
| Data | 26/12/2026 |
| Início / término | 08h00–19h00 do mesmo dia |
| Duração | 11h contínuas |
| Referência | OS nº 461 (SEI 100185847) |
| Estado | Previsto, sem confirmação de execução ou pagamento |
| Identificador | `ac4-analise-projetos-selmo-2026-12-26-08h` |

As 11h do sábado são integralmente **diurnas vermelhas**, pela tarifa existente de **R$ 40,00/h**, totalizando **R$ 440,00**. A apresentação nos períodos da manhã e da tarde corresponde ao mesmo serviço: consulta, ranking e OS contabilizam uma única jornada, sem descontar intervalo não informado.

A identificação já publicada de SELMO foi reutilizada. O cadastro público continua sem CPF ou contatos. Não foram acrescentados dados pessoais ao Git, nem criados ordinários, vínculo de ala ou antiguidade não informados.

## Efeito financeiro

| Indicador de dezembro/2026 | Antes | Depois |
|---|---|---|
| AC4 SAT | R$ 6.840,00 | **R$ 7.280,00** |
| AC4 Operacional | R$ 31.140,00 | **R$ 31.140,00** |
| Total previsto | R$ 37.980,00 | **R$ 38.420,00** |
| Cota mensal | R$ 38.420,00 | **R$ 38.420,00** |
| Disponível | R$ 440,00 | **R$ 0,00** |

Dezembro passa a **90 parcelas por competência / 89 serviços iniciados**, com **1.074h**. SELMO acumula **35h/R$ 1.400,00 em três AC4**, preservando as duas jornadas de 12h dos dias 12 e 13/12. Restam **157h** no limite mensal de 192h.

O corte anterior de **22/12/2026 às 12h30** permanece em **70 serviços/parcelas, 813h/R$ 29.472,00**. O novo serviço é posterior ao corte. Acumulados anteriores a 26/12, novembro, janeiro, cotas e tarifas permanecem iguais.

## Preservação

Somente a SAT de 26/12 foi acrescentada no JSON `calendar-data`. O Operacional mantém seus seis recursos de 24h e HAMILTON na chefia. Todos os ordinários, trocas, afastamentos, confirmações e os demais AC4 permanecem iguais. O serviço de Análise de Projetos não fornece cobertura operacional nem cria reforço simulado.

O HTML de apresentação, o CSS, os motores de cálculo e os demais blocos JSON foram preservados. Um teste reverte exclusivamente a SAT de 26/12 e recupera o calendário integral da base `99f6a40`.

## Validação

Os seis casos de `tests/selmo-26dez.test.cjs` verificam identidade e unicidade do serviço, horários, atividade, preço, estado previsto, OS/SEI, cotas, consulta, ranking, filtro de oficiais, limite de horas, corte temporal e preservação da base anterior.

`tests/selmo-26dez.browser.cjs` verifica calendário, continuidade manhã/tarde sem duplicação, cópia do SEI, OS SAT e cópia das linhas, identificação já publicada sem importação, consulta por RG, ranking e totais, em **1280/390/320 px**. Evidências e logs permanecem locais, fora do Git.

Resultado: **364/364 testes de regras aprovados**. No navegador, **60/60 casos distintos aprovados em etapas separadas**: a rodada teve 57 aprovações e três expectativas antigas, corrigidas e retestadas. Os retestes verificaram o percentual SAT de 18,95%, a inclusão da OS 461 no período SAT de 21–30/12 e o efeito de R$ 440,00 no saldo do cenário de virada. Não houve mudança no código de apresentação ou cálculo para satisfazer os testes.
