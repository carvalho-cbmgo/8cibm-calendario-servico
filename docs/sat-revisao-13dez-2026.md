# Revisão da SAT — 13/12/2026

A solicitação substitui a escala de 21–23 e 28–30/12/2026 pelos serviços abaixo. O usuário esclareceu que **14–18/12 deve ser preservado na OS 421 (SEI 99354841)** e que o AC4 de BERTONCELLO em **21/12 é matutino, 4h/08h–12h**, corrigindo o rótulo inicial “Vespertino”. Os AC4 de Análise de Projetos de SELMO em **12 e 13/12**, ambos 12h/08h–20h na OS 438 (SEI 99631077), permanecem intactos.

| Data | Vistoria — AC4 | Protocolo — ordinário |
| --- | --- | --- |
| 21/12/2026 | BERTONCELLO · 4h · 08h–12h | ROBERTO · 08h–12h e 13h–18h |
| 22/12/2026 | BERTONCELLO · 4h · 08h–12h; BERTONCELLO · 5h · 13h–18h | ROBERTO · 08h–12h e 13h–18h |
| 23/12/2026 | BERTONCELLO · 5h · 13h–18h | ROBERTO · 08h–12h e 13h–18h |
| 28/12/2026 | BERTONCELLO · 4h · 08h–12h | VALÉRIA · 08h–12h e 13h–18h |
| 29/12/2026 | WANDERSON · 10h · 08h–18h; BERTONCELLO · 4h · 08h–12h | VALÉRIA · 08h–12h e 13h–18h |
| 30/12/2026 | WANDERSON · 10h · 08h–18h; BERTONCELLO · 4h · 08h–12h | VALÉRIA · 08h–12h e 13h–18h |

Em 22/12, os dois serviços de BERTONCELLO têm intervalos e identificadores próprios: **9h/R$ 270,00**, sem acrescentar a hora de intervalo. Em 29 e 30/12, WANDERSON mantém **um único serviço de 10h/R$ 300,00 por dia**, apresentado também como continuidade vespertina e contado uma vez na OS, na consulta e no ranking. Os ordinários do Protocolo têm dois intervalos explícitos, de 4h e 5h, sem custo de AC4.

| Referência | Serviços da relação | Horas | Valor |
| --- | --- | --- | --- |
| OS nº 441 · SEI 99759868 · período informado de 21 a 25/12 | 4 AC4 em 21–23/12 | 18h | R$ 540,00 |
| OS nº 442 · SEI 99759871 · período informado de 28/12 a 01/01/2027 | 5 AC4 em 28–30/12 | 32h | R$ 960,00 |
| Total | 9 AC4 | 50h | R$ 1.500,00 |

Não foram acrescentados serviços em 24, 25 ou 31/12 nem em 01/01, pois não constam da relação. A abrangência informada de cada OS não cria novos plantões. A SAT preservada de 14–18/12 mantém seus oito AC4/42h/R$ 1.350,00 na OS 421 e seus ordinários anteriores.

| Indicador de dezembro/2026 | Após a revisão |
| --- | --- |
| Cota | R$ 38.420,00 |
| Comprometido / previsto | R$ 28.482,00 |
| Operacional | R$ 21.882,00 |
| SAT | R$ 6.600,00 |
| Execução confirmada de AC4 | R$ 0,00 |
| Disponível | R$ 9.938,00 |
| Parcelas mensais / serviços iniciados no mês | 74 / 73 |
| Simulação na meta seis | 13 serviços / R$ 7.727,00 |
| Disponível após a simulação | R$ 2.211,00 |

O valor da nova relação é R$ 270,00 menor que o anterior. ROBERTO passa a **44h/R$ 1.440,00** mensais de AC4, BERTONCELLO a **80h/R$ 2.500,00**, WANDERSON conserva **79h/R$ 2.665,00** e SELMO, **24h/R$ 960,00**. As horas são apresentadas em relação ao limite mensal de 192h. Os ordinários não entram nos totais de AC4.

Todos os integrantes e serviços operacionais, trocas, alas, afastamentos, tarifas, cotas e confirmações anteriores do calendário foram preservados. A revisão da escala não presume execução nem pagamento de AC4. A cobertura, os ACAs e as simulações nas metas de quatro a oito permanecem iguais; os sete blocos de configuração e cadastros não mudaram.

`tests/sat-21a30dez.test.cjs` confere horas, valores, documentos, intervalos ordinários, ausência dos registros substituídos, preservação das demais datas por SHA-256, totais, consulta, ranking e simulação. `tests/sat-21a30dez.browser.cjs` confere calendário, continuidade, OS e cópia, filtros de período/documento, consulta e ranking, a preservação da OS 421 e de SELMO, em 1280/390/320 px. As expectativas financeiras e fotografias dos testes anteriores acompanham a revisão, conservando suas verificações de integridade.
