# Errata de 04/12/2026 e AC4 de WANDERSON em 01/01/2027

Atualização solicitada em **23/12/2026**, a partir da versão publicada correspondente ao commit `bb2e219`. As correções documentais e financeiras de 22/12 e o AC4 de SELMO em 26/12 foram preservados.

## Errata à Escala de Serviço nº 353/2026

A tabela **LEIA-SE** da errata **SEI 100218890**, referente à ES original **SEI 99300168** e à Parte Diária nº 343/2026 **SEI 99378451**, identifica o serviço de JORGE em 04/12 como **TRANSPORTE SGT LEIDE**, das **08h às 14h**, pela **OS nº 423 (SEI 99373422)**.

O AC4 de seis horas já existia no calendário. Foram retificados somente sua identificação e enquadramento:

- Modalidade, função e observação: **TRANSPORTE SGT LEIDE**.
- Referência da errata e da Parte Diária registrada nas observações da ES e nos detalhes.
- O transporte não compõe a cobertura de reforço operacional, seguindo o tratamento já existente para o transporte de JORGE em 02/12.

O identificador `ac4-operacional-jorge-2026-12-04-08h`, a OS 423, seu SEI, os horários, as **6h/R$ 240,00** e o estado previsto foram preservados. O badge continua copiando o SEI da OS, **99373422**. A errata da ES é apresentada separadamente, sem identificá-la como errata à OS 423. Não foi criado outro lançamento.

JORGE continua com **dois AC4/12h/R$ 420,00** em dezembro. A ala mantém cinco recursos de 24h e DA SILVA como ACA; o transporte não acrescenta cobertura parcial entre 08h e 14h. Os demais integrantes, a TS 185 e a confirmação de 04/12 permanecem iguais.

## WANDERSON em 01/01/2027

| Campo | Registro |
|---|---|
| Militar | 2º SGT WANDERSON |
| Área | Operacional |
| Início | 01/01/2027, 08h |
| Término | 02/01/2027, 08h |
| Duração / valor | **24h/R$ 995,00** |
| Documento | **OS a definir; número e SEI não informados** |
| Estado | Previsto, sem confirmação de execução ou pagamento |
| Identificador | `ac4-operacional-wanderson-2027-01-01-08h` |

O responsável confirmou expressamente o registro do AC4 durante a Licença Especial. O afastamento de **01/01 a 31/03/2027 permanece integralmente mantido para os serviços ordinários**. Não foram alterados o período de licença nem os ordinários do trimestre. A TS 178 de 07/01 continua pendente, com WANDERSON indisponível para aquela substituição ordinária; o primeiro ordinário previsto após o afastamento continua em 02/04.

O AC4 integra a cobertura operacional em 01/01, que passa de cinco para **seis recursos de 24h**, mantendo PASSOS como ACA. Consulta e ranking apresentam um único AC4 de WANDERSON em janeiro: **24h/R$ 995,00**. Os ordinários do trimestre continuam excluídos.

## Finanças e preservação

Dezembro mantém **R$ 38.420,00 comprometidos**, sendo **R$ 31.140,00 operacionais** e **R$ 7.280,00 SAT**, com **saldo zero**. O corte de 22/12 às 12h20 continua em **70 parcelas/813h/R$ 29.472,00**. As 31 escalas confirmadas e os estados de execução dos AC4 permanecem iguais.

Janeiro passa de **R$ 2.275,00 para R$ 3.270,00 reais**, com cota e saldo não informados. A parcela de HELLYSSON recebida de 31/12, **8h/R$ 285,00**, permanece intacta. Na meta de seis, o AC4 de WANDERSON substitui uma vaga virtual: janeiro passa a **30 reforços/R$ 25.308,00**, preservando o total real e simulado de **R$ 28.578,00**. Dezembro confirmado continua sem reforços virtuais.

Somente o JSON `calendar-data` foi alterado na aplicação, nas datas **04/12/2026 e 01/01/2027**. HTML de apresentação, CSS, motores de cálculo, demais blocos de dados e todas as outras escalas permanecem iguais. O PDF, seus CPFs, contatos e identificações internas não foram incluídos no repositório.

## Verificação

Os seis testes de `tests/errata-04dez-wanderson-01jan.test.cjs` verificam os registros, a licença mantida, a TS 178 pendente, preços, horas, cobertura, chefias, ranking, consulta, simulação e restauração exata da base anterior ao reverter exclusivamente os dois pedidos. O teste de navegador correspondente verifica calendário, detalhes, ES/OS e cópia, SEI, consulta, ranking e valores em **1280/390/320 px**, com cadastro fictício somente na sessão descartável.

Resultado: **370/370 testes de regras e 61/61 testes de navegador aprovados**. A suíte completa de navegador passou em uma única rodada após a atualização das expectativas afetadas pelos novos registros. A base anterior também foi validada, com 364/364 testes de regras. Logs e evidências permanecem locais, fora do Git.
