# AC4 de SELMO e identificações na ES/OS de 12/12/2026

Solicitação de 09/12/2026: registrar o AC4 SAT de SELMO e apresentar todos os dados de identificação fornecidos para os quatro militares externos do Operacional de 12/12.

## SAT — Análise de Projetos

- Militar: **1º TEN QOA 2603 SELMO PEREIRA DA SILVA**; nome de guerra **SELMO**.
- Jornada: **12/12/2026, das 08h00 às 20h00**, um único AC4 de **12h/R$ 480,00**.
- Documento: **OS nº 438 (SEI 99631077)**.
- Estado: previsto, sem confirmação de execução ou pagamento.
- Classificação: SAT, atividade **Análise de Projetos**, sem participação na cobertura operacional ou designação como Oficial de Dia/ACA.

A continuação visual na coluna vespertina aponta para o mesmo serviço. Consulta e ranking contabilizam uma jornada de 12h; o filtro de oficiais reconhece o posto de Tenente. Não foram criados ordinários, lotação em ala, antiguidade ou vínculo de unidade não informados.

## Operacional — OS nº 431 (SEI 99558274)

As quatro jornadas de 24h já existentes continuam com os mesmos identificadores, períodos, valores e documentos. A identificação completa agora está disponível nas colunas de militar da ES e OS, inclusive no HTML e texto copiados para o SEI:

| Graduação e quadro | RG textual | Nome completo | Nome de guerra em negrito |
|---|---|---|---|
| 1º SGT QP/COMBATENTE | 1903 | ÉDER AUGUSTO DA SILVA | AUGUSTO |
| 1º SGT QP/COMBATENTE | 2727 | RAFAEL PEREIRA FERNANDES | FERNANDES |
| 2º SGT QP/COMBATENTE | 03693 | MAKRINY RENNER DOS REIS SANTANA | RENNER |
| SD 1ª CL QP/COMBATENTE | 4688 | LEONARDO REZENDE FILHO | LEONARDO |

O quinto AC4 operacional é de PICCINI e permanece preservado. AUGUSTO continua sendo o ACA expressamente confirmado; a cobertura permanece em **seis recursos de 24h**. A confirmação do calendário de 12/12 permanece com seus metadados originais.

## Identificação e privacidade

Os dados fornecidos expressamente para publicação ficam limitados a **nome da escala, graduação/quadro, RG, nome completo e nome de guerra** dessas cinco pessoas. Não há CPF, telefone, endereço, contato ou documento interno no cadastro público. RGs são texto: `03693` não vira `3693`.

`ServiceDirectory` usa essas identificações como referência para apresentação e pesquisa, sem exigir importação para essas cinco pessoas. Uma importação local não substitui os campos expressamente corrigidos; CPF mascarado e ORD de uma importação só são associados quando o RG corresponde à mesma pessoa. Limpar o cadastro local mantém as referências publicadas. Os demais militares continuam utilizando a importação local existente para seus dados completos; copiar a ES/OS inteira exige completar as identificações desses outros participantes.

Na OS SAT de SELMO, a identificação está completa para cópia sem importação; o CPF não informado permanece em branco, como aviso e sem invenção. Não foram acrescentados CPFs, contatos ou arquivos internos ao Git.

## Finanças e verificações

Dezembro passa a **76 parcelas por competência/75 AC4 iniciados** e **R$ 28.572,00 previstos**, sendo **R$ 21.882,00 operacionais** e **R$ 6.690,00 SAT**. A cota permanece em **R$ 38.420,00**, com saldo **R$ 9.848,00** e execução confirmada **R$ 0,00**. O acréscimo de R$ 480,00 ocorre a partir de 12/12, sem alterar acumulados anteriores, novembro ou janeiro.

A simulação de meta seis mantém **13 reforços/R$ 7.727,00**; com os serviços reais, apresenta **R$ 36.299,00**, com saldo **R$ 2.121,00**. A virada mantém a parcela de R$ 285,00 destinada a janeiro.

Os testes `selmo-identificacoes-12dez.test.cjs` e `selmo-identificacoes-12dez.browser.cjs` verificam registro, preço, classificação, preservação dos demais serviços, cobertura/chefia, filtros de oficiais, consulta e ranking, formatação e cópia ES/OS, RG com zero inicial, uso sem importação, manutenção após importar/limpar cadastro e telas de 1280/390/320px. As referências de regressão existentes foram atualizadas para o novo total SAT e os cinco cadastros expressamente informados.
