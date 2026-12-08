# Confirmação das escalas de 01 a 16/12/2026

Solicitação de **08/12/2026**, com intervalo inclusivo e escopo de **calendário**.

- **01–02/12:** preservadas as confirmações de 28/11/2026.
- **03–09/12:** preservadas as confirmações de 04/12/2026.
- **10–16/12:** sete novas confirmações, datadas de 08/12/2026, com origem no pedido do usuário.
- **17–31/12:** continuam como previsão, com todos os serviços já registrados.

As confirmações mantêm os serviços ordinários, AC4, SAT, TS/TS CIA, documentos, horas, cobertura e chefias. Não confirmam execução ou pagamento dos AC4. Dezembro permanece com **75 parcelas / 74 serviços iniciados no mês**, **R$ 28.092,00 previstos**, **R$ 10.328,00 disponíveis** e cota de **R$ 38.420,00**; a execução confirmada permanece em R$ 0,00.

Dias confirmados não recebem reforços virtuais, mesmo que a cobertura real seja inferior à meta escolhida. Na meta geral de seis, deixam de ser simulados os quatro reforços diurnos de 12h dos dias **10, 14, 15 e 16/12**, totalizando R$ 1.440,00. A simulação mensal passa de 17 para **13 serviços virtuais**, de R$ 9.167,00 para **R$ 7.727,00**. Com o cenário ativo, o total combinado é R$ 35.819,00 e o saldo projetado R$ 2.601,00. A partir de 17/12, a simulação conserva os serviços e custos anteriores para a mesma meta.

`tests/confirmacao-16dez.test.cjs` verifica limites, histórico, integridade por SHA-256, finanças, consulta, cobertura, chefias e exclusão da simulação nas metas de quatro a oito. `tests/confirmacao-16dez.browser.cjs` verifica marcações, detalhes, metas, vagas e preservação dos registros em computador e celular. Cenários que reabrem uma data para testar hipóteses usam somente cópias descartáveis.
