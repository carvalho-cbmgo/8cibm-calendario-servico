# OS e AC4 de janeiro/2027 — 01/01/2027

Atendimento à solicitação do responsável para vincular as OS informadas aos AC4 já previstos e registrar os reforços operacionais restantes. As respostas de esclarecimento definiram **MAURO com 12h, das 20h às 08h do dia seguinte**, em 11 e 13/01, **SEI 100376140 para a OS nº 9**, e **DA SILVA somente em 04/01**, das 08h às 08h seguintes.

## Vínculos da SAT

Os **24 serviços existentes, 135h/R$ 4.380,00**, receberam as referências abaixo. Integrantes, atividades, jornadas, valores e registros de Licença Especial foram preservados.

| Período | Serviços | OS | SEI |
| --- | ---: | ---: | --- |
| 04 a 08/01/2027 | 11 | 3 | 100375919 |
| 11 a 15/01/2027 | 13 | 4 | 100375922 |

## Operacional

Os sete AC4 já existentes receberam as OS correspondentes. Foram incluídos os seis serviços indicados como novos, sem duplicar os anteriores. Todas as jornadas terminam às 08h do dia seguinte.

| Início | Militar | Jornada | OS | SEI | Valor | Ação |
| --- | --- | --- | ---: | --- | ---: | --- |
| 02/01 | ST PASSOS | 24h, 08h–08h | 1 | 100375817 | R$ 995,00 | Vínculo |
| 02/01 | 2º SGT GEYDSON | 24h, 08h–08h | 1 | 100375817 | R$ 995,00 | Vínculo |
| 04/01 | ST DA SILVA | 24h, 08h–08h | 2 | 100375918 | R$ 741,00 | Vínculo |
| 07/01 | 2º SGT SCHUSSLER | 24h, 08h–08h | 5 | 100376104 | R$ 771,00 | Vínculo |
| 07/01 | 2º SGT CÉSAR VIEIRA | 24h, 08h–08h | 5 | 100376104 | R$ 771,00 | Vínculo |
| 08/01 | 1º SGT NIKHOLAS | 24h, 08h–08h | 6 | 100376122 | R$ 995,00 | Vínculo |
| 08/01 | 3º SGT JORGE | 24h, 08h–08h | 6 | 100376122 | R$ 995,00 | Vínculo |
| 09/01 | 2º SGT DIEGO | 24h, 08h–08h | 7 | 100376109 | R$ 995,00 | Novo |
| 10/01 | ST AISLAN | 24h, 08h–08h | 8 | 100376129 | R$ 965,00 | Novo |
| 10/01 | SD MARTINS | 24h, 08h–08h | 8 | 100376129 | R$ 965,00 | Novo |
| 11/01 | 2º SGT MAURO | 12h, 20h–08h | 9 | 100376140 | R$ 381,00 | Novo |
| 12/01 | SD HUGO | 24h, 08h–08h | 10 | 100376156 | R$ 741,00 | Novo |
| 13/01 | 2º SGT MAURO | 12h, 20h–08h | 11 | 100376159 | R$ 381,00 | Novo |

As seis inclusões somam **120h/R$ 4.428,00**. DA SILVA conserva o ordinário de 05/01 e não recebe AC4 em 05–08/01. Os demais serviços, inclusive o AC4 de BESSA em 09/01 e sua referência ainda a definir, continuam preservados.

## Financeiro e cobertura

Janeiro passa de R$ 14.908,00 para **R$ 19.336,00 previstos**, com **527h**, 41 serviços iniciados no mês e 42 registros financeiros, incluindo a parcela recebida de dezembro. O Operacional soma **R$ 14.956,00**; a SAT permanece em **R$ 4.380,00**. A cota continua **R$ 38.000,00**, com **R$ 18.664,00 disponíveis**. A execução dos AC4 permanece não confirmada.

A cobertura derivada passa a **6 recursos em 09/01, 7 em 10/01 e 5 em 12/01**. Os dois noturnos de MAURO acrescem um recurso somente das 20h às 08h. As chefias e confirmações existentes permanecem preservadas. Na simulação com meta de seis, continuam **15 reforços/R$ 12.669,00**, totalizando **R$ 32.005,00** com os serviços cadastrados e **R$ 5.995,00 disponíveis** após a simulação.

Dezembro e os demais meses, cotas, tarifas, trocas e ordinários não receberam alterações. Somente o bloco `calendar-data` foi alterado no HTML; código, apresentação e demais configurações foram preservados.

## Verificação

A verificação específica cobre os 24 vínculos da SAT, os sete vínculos operacionais, as seis inclusões, a duração de MAURO, o SEI corrigido, a restrição de DA SILVA, custos, consulta, ranking, ausência de sobreposição, limite de 192h, cobertura, chefias e confirmações. A reversão dessas alterações recupera integralmente os dados da base `ff0d26c`.

No navegador, os mesmos registros foram conferidos em **1280, 390 e 320 pixels**, incluindo a cópia de SEI, as tabelas ES/OS, o filtro das OS 3/4, a consulta e o ranking. Os testes históricos tiveram seus totais, contagens e resumos de integridade atualizados para a nova base de janeiro.

Resultado: **396 testes de regras aprovados**, considerando a rodada completa de `npm.cmd test` e a reexecução do arquivo após a última atualização do resumo de integridade; **65 roteiros de navegador aprovados**, considerando a execução de todos os roteiros e as reexecuções dos afetados. Um carregamento excedeu 15 segundos durante a execução concorrente; o roteiro passou na repetição isolada. Não houve mudança no código da aplicação para essa repetição. A comparação do HTML confirmou igualdade byte a byte fora de `calendar-data`.
