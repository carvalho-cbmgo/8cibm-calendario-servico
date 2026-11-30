# Transferência de DIEGO e previsão até dezembro de 2027

Solicitação registrada em **30/11/2026**: o **2º SGT DIEGO** deixa a **ALA ALPHA** e passa à **ALA BRAVO** a partir de **01/12/2026**.

A composição anterior permanece no cadastro de referência, com uma transferência datada em `ala-rosters.transfers`. Assim, novembro continua apresentando DIEGO na Alpha, e dezembro/2026 em diante o apresentam na Bravo, inclusive nas dicas das alas. A antiguidade 13 é preservada.

Em **01/12/2026**, há **um único serviço ordinário de 6h, das 08h às 14h**. Nos plantões seguintes da Bravo, a jornada ordinária é de **24h, das 08h às 08h do dia seguinte**. Os serviços de DIEGO na Alpha de dezembro e janeiro foram retirados e substituídos pelos plantões da Bravo. Não foi criado AC4.

No dia 01/12, a cobertura tem sete militares entre 08h e 14h e seis nos demais horários do serviço. Permanecem seis recursos contínuos de 24h, ST TAVARES como ACA e a confirmação já cadastrada da escala. Os horários parciais aparecem na ES, em sua cópia e na consulta por militar.

O calendário passa a disponibilizar **novembro/2026 a dezembro/2027: 14 meses e 426 dias**. As novas competências, de fevereiro a dezembro/2027, são geradas localmente a partir de `calendar-forecast-config`, usando o rodízio contínuo **Alpha → Bravo → Charlie → Delta**, ancorado em **30/11/2026, Alpha**. A rotina `ServiceRoster.extend` não sobrescreve meses cadastrados e mantém as previsões identificadas como tal.

A geração respeita a composição vigente em cada data, a antiguidade e os afastamentos informados. O Oficial de Dia continua seguindo a alternância semanal configurada. As novas datas permanecem sem confirmação, sem AC4 designado e sem cota presumida. A SAT e novas definições específicas dependem de registro próprio.

Novembro, as trocas TS/TS CIA, os afastamentos e todos os AC4 já cadastrados foram preservados. Os totais reais continuam em **R$ 45.830,00 em novembro** e **R$ 9.161,00 em dezembro**, com as mesmas horas, documentos e estados de execução. As cotas permanecem em R$ 45.840,00 e R$ 38.000,00, respectivamente. A distribuição da cobertura e dos reforços simulados é recalculada pela nova lotação; na meta padrão de seis, dezembro tem 29 reforços simulados/R$ 18.253,00. As tarifas e os cálculos financeiros permanecem preservados.

`tests/diego-bravo-2027.test.cjs` verifica a composição por data, o ordinário parcial, a restauração integral do calendário anterior por SHA-256, os 426 dias, a ausência de duplicações e de novos compromissos financeiros, os afastamentos e a geração idempotente. `tests/diego-bravo-2027.browser.cjs` confere dicas das alas, calendário, ES/cópia, consulta, preservação das TS, navegação até dezembro/2027 e o limite da previsão em computador e celular.
