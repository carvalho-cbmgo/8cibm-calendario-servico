# TS 188 — PASSOS e DA SILVA

Registrada em **14/12/2026**, conforme a tabela de permuta do documento **PASSOS.pdf**, Troca de Serviço nº **188/2026**, código verificador/SEI **99375711**:

| Data do serviço | Ala | Militar substituído | Militar substituto | Jornada | Data recíproca |
| --- | --- | --- | --- | --- | --- |
| 01/01/2027 | ALPHA | ST DA SILVA | ST PASSOS | 24h · 08h–08h de 02/01 | 25/02/2027 |
| 25/02/2027 | DELTA | ST PASSOS | ST DA SILVA | 24h · 08h–08h de 26/02 | 01/01/2027 |

O documento informa 24h e não estabelece horário diferente. Foi mantida a jornada ordinária adotada pelo calendário, das 08h às 08h seguintes. Cada data apresenta somente o substituto, com o badge TS, o militar substituído, número, SEI e a data recíproca. Na consulta individual, a movimentação conta como um serviço **ORDINÁRIO**, sem gerar AC4.

Em **01/01**, PASSOS (antiguidade 6) assume como **ACA**, mantendo **seis recursos contínuos de 24h**. O AC4 operacional de 24h de **SD SANTOS**, de 01 para 02/01, permanece intacto, com seu valor de **R$ 995,00**, horários, identificador e estado previsto anteriores. Em **25/02**, DA SILVA (antiguidade 5) assume como **ACA**, mantendo **cinco recursos de 24h**. A lotação permanente de DA SILVA na ALPHA e de PASSOS na DELTA não foi alterada.

A data de 25/02 estava no período gerado automaticamente pela previsão. Para registrar a troca sem perder os outros dias, **fevereiro/2027 foi materializado integralmente no bloco de dados**, com a marcação de previsão e seus **28 dias**. O conteúdo foi produzido pelo mesmo gerador existente, antes da aplicação dos Oficiais de Dia; somente o integrante de 25/02 foi substituído. A geração dos meses seguintes e a designação semanal dos oficiais continuam iguais. Não houve mudança nos algoritmos de escala ou financeiros.

O calendário preserva **14 meses/426 dias**, de novembro/2026 a dezembro/2027. Comparar a previsão anterior com a nova, revertendo somente os dois integrantes da TS 188, recupera integralmente todas as demais escalas. Confirmações, demais trocas, afastamentos, SAT, AC4 e configurações permanecem iguais. Os dois serviços da TS continuam previstos.

Dezembro conserva **R$ 28.722,00 previstos**, **R$ 9.698,00 disponíveis** e cota de **R$ 38.420,00**. Janeiro mantém o AC4 de SANTOS de **R$ 995,00**, sem cota mensal informada. Fevereiro mantém **zero AC4 cadastrado** e cota não informada; o registro do mês não cria despesas nem define orçamento. Horas, valores, ranking e reforços simulados permanecem preservados.

`tests/ts188-passos-da-silva.test.cjs` confere reciprocidade, número/SEI, jornadas ordinárias, 28 dias de fevereiro e preservação dos 426 dias da previsão, lotações permanentes, consulta, AC4, valores, configurações, confirmações, chefias, recursos e simulações nas metas de quatro a oito. As expectativas dos testes anteriores acompanham as novas substituições, a chefia de 01/01 e o mês previsto materializado, mantendo suas verificações de integridade.

`tests/ts188-passos-da-silva.browser.cjs` confere as duas datas, navegação entre meses, badges e dicas, ES e cópia, consulta individual, ACAs, recursos, preservação do AC4 de SANTOS e retorno à composição ordinária nos dias seguintes, em **1280/390/320 px**. Os cadastros fictícios existem somente na sessão descartável do navegador. O PDF original, contatos e demais informações internas permanecem fora do Git.
