# AC4 de ROBERTO no Protocolo — 14 e 17/12/2026

Incluídos em **13/12/2026**, conforme solicitação do usuário:

| Militar | Data | Atividade | Horário | Horas | OS nº | SEI | Valor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3º SGT ROBERTO | 14/12/2026 | SAT — Protocolo | 08h–12h | 4h | 421 | 99354841 | R$ 120,00 |
| 3º SGT ROBERTO | 17/12/2026 | SAT — Protocolo | 08h–12h | 4h | 421 | 99354841 | R$ 120,00 |

Os serviços foram registrados como **previstos**, com identificadores próprios. Cada data mantém um único cadastro de ROBERTO, com o novo AC4 matutino no Protocolo e o ordinário existente de **13h–18h na Vistoria**. O calendário apresenta as atividades e turnos separadamente; a consulta individual distingue AC4 e ordinário, e somente o AC4 entra nos valores e nas horas do ranking.

ROBERTO passa a **13 AC4/52h/R$ 1.680,00** em dezembro, com **140h restantes** em relação ao limite de 192h. Seus vinte serviços ordinários no mês permanecem iguais. A SAT de **14–18/12** passa a **dez AC4/50h/R$ 1.590,00**, todos na OS 421; a OS permite reunir as duas inclusões com os registros anteriores desse período.

| Indicador de dezembro/2026 | Após a inclusão |
| --- | --- |
| Cota | R$ 38.420,00 |
| Comprometido / previsto | R$ 28.722,00 |
| Operacional | R$ 21.882,00 |
| SAT | R$ 6.840,00 |
| Execução confirmada de AC4 | R$ 0,00 |
| Disponível | R$ 9.698,00 |
| Parcelas mensais / serviços iniciados no mês | 76 / 75 |
| Simulação na meta seis | 13 serviços / R$ 7.727,00 |
| Disponível após a simulação | R$ 1.971,00 |

O acréscimo é de **R$ 240,00**, integralmente na SAT. Tarifas, cotas, demais AC4 e estados de execução permanecem preservados. A confirmação anterior da escala de 14/12 foi mantida e não presume execução ou pagamento dos novos AC4; 17/12 continua previsto.

Os serviços operacionais, trocas, alas, afastamentos e confirmações não mudaram. Os dois dias mantêm **cinco recursos contínuos de 24h**, com **ST OSVALDIR** como ACA em 14/12 e **1º SGT HELLYSSON** em 17/12. SAT não compõe a cobertura operacional. A escala de 21–23 e 28–30/12 nas OS 441/442 e os serviços de SELMO em 12/13 permanecem iguais.

`tests/roberto-protocolo-14e17dez.test.cjs` confere os dois registros, horas, documentos, tarifas, preservação dos ordinários e de todo o calendário anterior por SHA-256, configuração, consulta, ranking, confirmações, recursos, chefia e simulação nas metas de quatro a oito. `tests/roberto-protocolo-14e17dez.browser.cjs` confere Protocolo e Vistoria no calendário, cópia do SEI e da OS individual e por período, consulta e ranking, finanças e simulação em **1280/390/320 px**. As expectativas dos testes anteriores acompanham os novos totais e registros da OS 421, mantendo as verificações de integridade. Os cadastros fictícios dos testes existem somente na sessão descartável do navegador.
