# Ordem de Serviço na virada do mês

Atualização solicitada em **23/12/2026**. As jornadas de AC4 de 24h que atravessam a competência de dezembro/2026 ou uma competência posterior passam a aparecer na tabela de **Ordem de Serviço** somente pelas horas correspondentes a cada mês. A regra vale para o Operacional, a SAT e a cópia das linhas para o SEI.

Para o serviço de HELLYSSON iniciado em 31/12/2026 às 08h, com término em 01/01/2027 às 08h:

| Documento consultado | Início da parcela | Término da parcela | Horas | Referência |
|---|---|---|---|---|
| 31/12/2026 | 31/12/2026, 08h | 01/01/2027, 00h | **16h** | OS 459, SEI 100169310 |
| 01/01/2027 | 01/01/2027, 00h | 01/01/2027, 08h | **8h** | OS 459, SEI 100169310 |

O término às 00h é registrado com a data efetiva do primeiro dia do mês seguinte, que corresponde ao encerramento do último dia do mês de origem. Não são usados horários de 23h59 ou 00h01: as duas parcelas se encontram exatamente à meia-noite, sem perda ou duplicação de minutos.

O serviço continua cadastrado **uma única vez, por 24h**, com os mesmos identificador, militar, documento, estado e valor. O fracionamento é uma projeção para a OS; não altera a Escala de Serviço, a jornada original, o efetivo, a chefia, a consulta, o ranking, os valores ou as cotas. A ES de 31/12 continua apresentando o serviço integral de 24h.

A OS do primeiro dia encontra também as parcelas recebidas de serviços cadastrados no mês anterior, mesmo que não haja um novo serviço desse militar no dia. Isso inclui CAVALCANTE em **01/12/2026, 00h–08h**, pela **OS 397 (SEI 98894435)**. A parcela correspondente no documento de 30/11 passa a 16h, conservando 24h e R$ 741,00 entre os dois documentos.

## Referências da OS 463 em 01/01/2027

Os três serviços iniciados em **01/01/2027 às 08h**, com término em **02/01/2027 às 08h**, foram vinculados à **OS nº 463 (SEI 100217080)**:

- SD SANTOS: 24h/R$ 995,00;
- 1º SGT HELLYSSON: 24h/R$ 995,00;
- 2º SGT WANDERSON: 24h/R$ 995,00, mantendo a Licença Especial para os ordinários.

São **72h/R$ 2.985,00** nesses três serviços. A referência anterior da jornada de HELLYSSON em 01/01, OS 460, foi substituída pela OS 463 conforme a nova solicitação. A OS 459 do serviço iniciado em 31/12 permanece intacta.

No documento de 01/01, a opção **Todos os AC4 do dia** apresenta quatro linhas: as 8h recebidas de HELLYSSON pela OS 459 e os três serviços de 24h da OS 463. O seletor de documento permite copiar somente a parcela da OS 459 ou somente os três serviços da OS 463.

## Funcionamento nos próximos meses

A projeção utiliza os intervalos e as parcelas já calculados pelo motor financeiro. Não depende de uma lista fixa de dias de virada: funciona nos próximos meses, em fevereiro de 28 ou 29 dias e na mudança de ano. Não cria serviços previstos adicionais. Serviços cancelados e reforços virtuais da simulação ficam fora da OS; revisões e continuidades são resolvidas sem duplicação.

Na SAT, o intervalo de datas pode reunir as duas competências. Nesse caso, a tabela e a cópia apresentam duas linhas do mesmo serviço, com as respectivas 16h e 8h, mantendo o total de 24h. Registros inválidos continuam sinalizados para conferência, sem gerar parcelas fictícias.

## Preservação e verificação

Dezembro permanece em **R$ 38.420,00, com saldo zero**. Janeiro permanece em **R$ 3.270,00**, sem cota informada, incluindo a parcela real de **8h/R$ 285,00** recebida do AC4 de HELLYSSON em 31/12. O serviço integral da OS 459 conserva **24h/R$ 771,00**: R$ 486,00 em dezembro e R$ 285,00 em janeiro.

Nos dados, somente os três campos de documento dos AC4 de 01/01 foram alterados. A nova projeção não modifica o cadastro nem o motor de preços. Foram preservados os demais documentos, as confirmações, a SAT, os afastamentos e as trocas, inclusive a pendência da TS 178.

Os testes de `tests/os-virada-mes.test.cjs` verificam parcelas, datas efetivas, referências, conservação das horas e valores, revisões, cancelamentos, registros inválidos, SAT, meses futuros e ano bissexto. O teste de navegador correspondente verifica tabelas, filtros e cópia para o SEI em **1280/390/320 px**, além da preservação da ES e da exclusão de simulações. Dados de teste e cadastros fictícios ficam somente em sessões descartáveis.

Resultado final: **379/379 testes de regras aprovados** e **62 casos distintos de navegador aprovados entre a rodada completa e os retestes**. A rodada de navegador teve 61 aprovações e uma expectativa antiga do AC4 de CAVALCANTE, ajustada para a parcela de 16h. Foram retestados esse caso, o período SAT e a nova virada, também após preservar a ordenação de horários informados sem zero inicial. Não houve mudança de preços ou dados financeiros para satisfazer os testes.
