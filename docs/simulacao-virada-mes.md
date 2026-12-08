# Simulação de AC4 na virada do mês

Solicitação de 08/12/2026: aplicar o rateio por competência também aos **PREVISTO AC4** do último plantão do mês, apresentando as parcelas em **Virada de mês** e incluindo o restante na cota seguinte.

O cálculo do mês de origem já usava a parcela correta; faltavam a exibição dos simulados na virada e a parcela recebida pelo mês seguinte. A correção conserva o preço da jornada integral e usa o mesmo rateio de `AC4Finance.allocations` dos serviços reais. Nenhuma tarifa, cota ou informação operacional cadastrada foi alterada.

## Corte temporal

Cada competência cobre o intervalo entre **00h00 do primeiro dia, inclusive, e 00h00 do mês seguinte, exclusive**. O minuto iniciado às 23h59 pertence ao mês que termina; o iniciado às 00h00 já pertence ao mês que começa. Não há lacuna de 00h00 a 00h01 nem sobreposição entre as cotas. Se o serviço termina exatamente à meia-noite, não há parcela posterior.

A noite mantém sua classificação tarifária pelo dia inicial; os trechos diurnos seguem suas próprias datas. Rateio e arredondamento conservam todos os minutos e centavos da jornada completa.

| Exemplo de serviço simulado | Cota inicial | Cota seguinte | Jornada completa |
|---|---|---|---|
| 30/11/2026 08h a 01/12/2026 08h | 16h / R$ 486,00 | 8h / R$ 255,00 | 24h / R$ 741,00 |
| 31/12/2026 08h a 01/01/2027 08h | 16h / R$ 486,00 | 8h / R$ 285,00 | 24h / R$ 771,00 |
| 31/12/2026 20h a 01/01/2027 08h | 4h / R$ 126,00 | 8h / R$ 285,00 | 12h / R$ 411,00 |

Se a lacuna do último plantão começar apenas às 00h do dia seguinte, o reforço pertence integralmente à próxima cota. O quadro do último dia informa o serviço e a cota seguinte, com total zero na cota de origem; não cria uma parcela vazia artificial.

## Cenário, finanças e interface

`ServiceSimulation.plan` calcula os reforços do mês exibido e somente o último plantão do mês anterior, usando as mesmas metas geral e personalizadas. O resumo mensal virtual inclui a parcela recebida, com sua data no primeiro dia do mês. A origem continua sendo o plantão anterior: a parcela não acrescenta outra vaga, pessoa, recurso ou serviço à escala do primeiro dia.

As parcelas alimentam cabeçalhos, saldo, acumulados diários e contabilização semanal da simulação. Navegar diretamente ao mês seguinte produz o mesmo resultado que navegar a partir do anterior; revisitas não acumulam nem duplicam valores. Alterar a meta ou confirmar o último plantão recalcula a virada. A confirmação do primeiro dia, isoladamente, não apaga uma parcela financeira do plantão anterior.

**Virada de mês** continua recolhida por padrão, com sua seta dinâmica. Os simulados aparecem como **PREVISTO AC4**, em magenta, junto aos serviços reais quando existirem. Cada item mostra jornada/valor completos, parcelas, destaque para a cota exibida e total da virada nessa cota. O aviso do cenário informa valores recebidos e destinados ao mês seguinte.

Desconsiderar a simulação retira seus custos e seus itens da virada, preservando os itens reais. Os simulados permanecem fora de consulta por militar, ranking, histórico, documentos ES/OS e dados operacionais. As vagas WhatsApp continuam oferecendo somente reforços iniciados no plantão selecionado, sem reapresentar a parcela do mês anterior como outra vaga.

## Conferência do cadastro vigente

Na meta seis, sem personalizações:

- **Dezembro/2026:** 13 serviços simulados / R$ 7.727,00 atribuídos à cota de dezembro; R$ 285,00 destinados a janeiro. Com os R$ 28.092,00 reais previstos, o cenário mantém R$ 35.819,00 e saldo R$ 2.601,00 sobre a cota R$ 38.420,00.
- **Janeiro/2027:** 23 novos serviços simulados e a parcela recebida de dezembro. O adicional na competência passa de R$ 19.492,00 para **R$ 19.777,00**. Somado aos R$ 995,00 reais previstos, resulta em R$ 20.772,00 no cenário. A cota de janeiro continua **não informada**, portanto nenhum saldo é presumido.

## Validação

`tests/simulation-month-turn.test.cjs` verifica virada de mês/ano, fevereiro bissexto, início às 23h59, complemento noturno, metas personalizadas, confirmações, horários inválidos, falta de dados anteriores, reforço integralmente posterior à meia-noite, conservação de horas/centavos e ausência de alterações no cadastro.

`tests/simulation-month-turn.browser.cjs` verifica o quadro recolhível nos dois meses, seus valores/cores, cotas, saldos, semanas, navegação repetida, mudança/desativação do cenário e exclusão dos simulados de ranking/ES/OS, em 1280, 390 e 320px. Os testes de previsão de janeiro foram atualizados para a parcela adicional de R$ 285,00.
