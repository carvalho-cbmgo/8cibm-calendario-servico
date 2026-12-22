# Atualização da escala em 22/12/2026

## Oficial de Dia, alas e afastamento

- ASP OF CARVALHO é o Oficial de Dia Alcançável de **21 a 27/12/2026**, inclusive. A exceção semanal preserva o rodízio dos outros períodos.
- HAMILTON passa de DELTA para **CHARLIE em 03/01/2027**, por prazo indeterminado.
- SCHUSSLER passa de BRAVO para **DELTA em 04/01/2027**, por prazo indeterminado. As férias até 03/01 e as substituições pelas TS 167 e 169 em 05 e 09/01 permanecem registradas.
- WANDERSON fica em **Licença Especial de 01/01 a 31/03/2027**, inclusive: 90 dias. Não integra o efetivo disponível nesse intervalo; seu primeiro ordinário previsto no retorno é em **02/04/2027**, pela ALA DELTA.

As transferências são aplicadas nas datas exatas, inclusive na previsão gerada até dezembro/2027. As dicas dos botões das alas apresentam os intervalos de lotação dentro do mês, permitindo identificar as mudanças de 03 e 04/01 sem atribuí-las ao mês inteiro.

**Pendência da TS 178:** WANDERSON substituía HENRIQUE em 07/01/2027, durante o afastamento agora informado. A troca conserva seus dados e fica sinalizada como pendente de regularização. WANDERSON não conta no efetivo nem nos serviços considerados; não foi designado outro substituto sem orientação do usuário. A outra movimentação da TS 178, em 23/12, permanece igual.

## AC4 operacionais

Todas as jornadas da tabela são previstas. O término de uma jornada de 24h ocorre às 08h do dia seguinte; o noturno de 12h termina às 08h do dia seguinte.

| Data inicial | Militar | Jornada | OS | SEI | Alteração |
|---|---|---|---|---|---|
| 24/12/2026 | SANTOS | 24h, 08h–08h | 452 | 100168762 | Vinculação do registro existente |
| 25/12/2026 | SANTOS | 24h, 08h–08h | 453 | 100168802 | Vinculação do registro existente |
| 26/12/2026 | HAMILTON | 24h, 08h–08h | 454 | 100168929 | Inclusão |
| 26/12/2026 | SANTOS | 24h, 08h–08h | 454 | 100168929 | Inclusão |
| 28/12/2026 | MAURO | 12h, 20h–08h | 455 | 100168975 | Vinculação do registro existente |
| 29/12/2026 | LUIZ ANTONIO | 12h, 20h–08h | 457 | 100169231 | Vinculação do registro existente |
| 30/12/2026 | MARTINS | 24h, 08h–08h | 458 | 100169275 | Inclusão |
| 31/12/2026 | HELLYSSON | 24h, 08h–08h | 459 | 100169310 | Inclusão |
| 01/01/2027 | HELLYSSON | 24h, 08h–08h | 460 | Não informado | Inclusão |

Os cinco novos AC4 somam **120h/R$ 4.497,00**, considerando as jornadas completas e as tarifas já existentes. As quatro vinculações alteram somente o documento de referência, preservando identificadores, horários, horas e valores.

## Trocas com a companhia e retirada de ordinário

As três TS CIA têm movimentos recíprocos de **24h, 08h–08h**, como serviços ordinários, sem criar AC4.

| Militar | Dispensa | Pagamento | SEI |
|---|---|---|---|
| HENRIQUE | 26/12/2026 | 16/01/2027 | 99971763 |
| HAMILTON | 31/12/2026 | 24/12/2026 | 99865744 |
| MARTINS | 01/01/2027 | 16/01/2027 | Não informado |

As datas e os documentos de HENRIQUE e HAMILTON foram conferidos nas tabelas dos PDFs fornecidos. O SEI de MARTINS não foi presumido a partir dos outros documentos. Os PDFs e seus motivos pessoais permanecem fora do repositório.

CÉSAR VIEIRA foi retirado **somente do serviço de 01/01/2027**, preservando seus demais plantões.

## Contabilização

A cota de dezembro permanece em **R$ 38.420,00**. Tarifas, serviços anteriores, SAT, confirmações de escala e estados de execução não foram alterados.

| Competência | AC4 operacional | AC4 SAT | Total comprometido | Disponível |
|---|---|---|---|---|
| Dezembro/2026 | R$ 30.780,00 | R$ 6.840,00 | **R$ 37.620,00** | **R$ 800,00** |
| Janeiro/2027 | R$ 2.275,00 | R$ 0,00 | **R$ 2.275,00** | Cota não informada |

O AC4 de HELLYSSON iniciado em 31/12 mantém a jornada completa de **24h/R$ 771,00** nos detalhes e na OS. A competência financeira distribui **16h/R$ 486,00 em dezembro** e **8h/R$ 285,00 em janeiro**, sem duplicar horas ou valores. Em janeiro, HELLYSSON acumula essa parcela e seu serviço de 01/01: **32h/R$ 1.280,00**. SANTOS conserva seu AC4 de 01/01 com a referência anterior, sem receber a OS 460 de HELLYSSON.

Com a simulação na meta de seis recursos:

- Dezembro tem **cinco reforços/R$ 1.926,00**, total real e simulado de **R$ 39.546,00** e saldo de **−R$ 1.126,00**.
- Janeiro tem **31 reforços/R$ 26.588,00**, incluindo a parcela virtual recebida de dezembro; o total real e simulado é **R$ 28.863,00**, sem saldo calculado por falta de cota.

Os recursos e a chefia consideram somente militares disponíveis. Em 26/12 há seis recursos e HAMILTON é o ACA; em 30/12 há cinco recursos e NIKHOLAS é o ACA. Em 31/12 e 01/01 há cinco recursos, com PASSOS na chefia. As designações expressas de WANDERSON em 17/12 e NIKHOLAS em 22/12 permanecem preservadas.

## Verificação

Os testes específicos `tests/atualizacao-22dez.test.cjs` e `tests/atualizacao-22dez.browser.cjs` verificam os lançamentos, TS CIA, datas das transferências, afastamento, pendência, ES/OS e cópia, consulta por militar, ranking, cobertura, chefia e rateio financeiro. O teste de integridade reverte somente as alterações solicitadas e confere o calendário anterior completo, além dos demais blocos de dados. A verificação em navegador abrange 1280, 390 e 320 px.

Resultado da regressão: **351 testes de regras e 58 testes de navegador aprovados**, incluindo a reexecução dos testes cujas expectativas de efetivo, consultas e virada de mês foram atualizadas para os novos lançamentos. O HTML e o CSS de apresentação permanecem iguais; somente os três blocos de dados e as dicas de lotação temporal foram alterados na aplicação.

No Windows, execute `npm.cmd test` e `npm.cmd run test:browser`. Para a prévia local, execute `npm.cmd run preview` e abra `http://127.0.0.1:8000/`.
