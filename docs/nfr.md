# Requisitos Não Funcionais e Antipersonas

ByMyself · Fase III · Aula 11

Pedro Amorim (a2022157609) e Tomás Lopes (a2021117623)

# 1. Requisitos não funcionais

## 1.1 Matriz de stakeholders e necessidades

| **Stakeholder** | **Feature**                 | **Necessidade**                         | **Preocupação**                                                  | **Prioridade** |
|-----------------|-----------------------------|-----------------------------------------|------------------------------------------------------------------|----------------|
| ST01            | Auditoria                   | Saber depressa se o contrato tem riscos | O sistema deve ser rápido                                        | Alta           |
| ST01            | Auditoria                   | Fazer a auditoria sozinho               | O sistema deve ser fácil de utilizar                             | Alta           |
| ST01            | Auditoria, Tradução         | Compreender as cláusulas                | O sistema deve explicar o contrato numa linguagem que eu perceba | Alta           |
| ST01            | Auditoria, Tradução         | Decidir com base em informação correta  | Os resultados devem ser de confiança                             | Alta           |
| ST03            | Auditoria, Tradução         | Distinguir informação de aconselhamento | O produto não deve parecer aconselhamento jurídico               | Alta           |
| ST03            | Auditoria, Tradução         | Informação legal atualizada             | A análise deve basear-se na lei portuguesa em vigor              | Alta           |
| ST02            | Auditoria, Tradução         | Uso dentro dos limites do contrato      | O uso do serviço deve respeitar os limites contratados           | Média          |
| ST03            | Auditoria, Tradução, Minuta | Transparência sobre o uso de IA         | O conteúdo gerado por IA deve ser identificável                  | Média          |
| ST04            | Auditoria                   | Crescer sem perder desempenho           | O sistema deve suportar o crescimento do número de utilizadores  | Baixa          |
| ST05            | Minuta                      | Comunicar só com quem decide enviar     | A app não deve enviar mensagens em nome do inquilino             | Alta           |
| ST05            | Minuta                      | Perceber o que é pedido                 | Os pedidos de alteração devem ser claros                         | Média          |
| ST05            | Minuta                      | Negociar sem conflito                   | O tom deve ser cordial e não de confronto                        | Média          |
| ST05            | Minuta                      | Não ser acusado sem fundamento          | A minuta não deve fazer acusações sem fundamento                 | Média          |
| ST05            | Minuta                      | Ler o pedido rapidamente                | As mensagens devem ter um tamanho adequado                       | Baixa          |
| ST01            | Transversal                 | Não expor dados pessoais                | Os meus dados devem estar protegidos                             | Alta           |
| ST02            | Transversal                 | Proteger as credenciais                 | A chave de acesso não deve ser exposta                           | Alta           |
| ST02            | Transversal                 | Evitar usos abusivos do modelo          | O serviço não deve ser usado de forma abusiva                    | Alta           |
| ST03            | Transversal                 | Cumprir o RGPD                          | Os dados pessoais devem ser tratados de forma legítima           | Alta           |
| ST04            | Transversal                 | Ligações protegidas                     | As comunicações devem ser seguras                                | Alta           |
| ST02            | Transversal                 | Pedidos no formato acordado             | Os pedidos devem ser bem formados                                | Média          |
| ST02            | Transversal                 | Serviço estável                         | Falhas não devem sobrecarregar o serviço                         | Média          |
| ST03            | Transversal                 | Inclusão de todos os utilizadores       | O produto deve ser acessível                                     | Média          |
| ST04            | Transversal                 | Serviço contínuo                        | O serviço deve estar sempre disponível                           | Média          |
| ST04            | Transversal                 | Detetar e corrigir falhas               | As falhas devem ser detetadas                                    | Média          |
| ST04            | Transversal                 | Carga controlada                        | O uso de recursos deve ser previsível                            | Baixa          |
| ST01            | Relatórios                  | Rever análises sem ligação              | Os relatórios devem abrir sem ligação                            | Média          |
| ST06            | Minuta                      | Receber pedidos claros e cordiais       | A minuta não deve acusar sem fundamento                          | Média          |

## 1.2 Requisitos por stakeholder e critérios de validação

### ST01 Jovem adulto

| **Preocupação**                                                  | **NFR especificado**                                                                                                                                                                                    |
|------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| O sistema deve ser rápido                                        | NFR-01: 95% das perguntas da entrevista devem ser apresentadas em menos de 15 segundos, o relatório em menos de 30 segundos após a última resposta e a minuta em menos de 20 segundos, numa ligação 4G. |
| O sistema deve ser fácil de utilizar                             | NFR-02: Pelo menos 80% dos utilizadores representativos (18–28 anos) devem concluir uma auditoria sem assistência, em 10 minutos ou menos, num teste de usabilidade.                                    |
| O sistema deve explicar o contrato numa linguagem que eu perceba | NFR-03: 100% das perguntas devem ter 30 palavras ou menos, e pelo menos 80% dos utilizadores representativos devem conseguir explicar por palavras suas uma cláusula depois de ler a explicação.        |
| Os resultados devem ser de confiança                             | NFR-04: 100% das cláusulas classificadas devem citar uma referência existente na base legal carregada. Sem referência, a cláusula é apresentada como "sem fundamento suficiente".                       |
| Os meus dados devem estar protegidos                             | NFR-05: Nenhum NIF, IBAN ou email deve ser enviado à IAG (0 ocorrências num teste com 20 respostas que contêm esses dados), e os relatórios devem ficar apenas no dispositivo.                          |
| A consulta deve funcionar sem ligação                            | NFR-26: 100% dos relatórios guardados devem abrir sem ligação à internet, o que é verificado em modo de avião.                                                                                          |

### ST02 Fornecedor de IAG

| **Preocupação**                                        | **NFR especificado**                                                                                                                                |
|--------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| O uso do serviço deve respeitar os limites contratados | NFR-06: Cada entrevista deve ter no máximo 12 pedidos à IAG e cada texto enviado no máximo 1000 caracteres.                                         |
| Os pedidos devem ser bem formados                      | NFR-07: 100% dos pedidos devem seguir o formato JSON definido, e 100% das respostas devem ser validadas antes de serem apresentadas.                |
| A chave de acesso não deve ser exposta                 | NFR-08: A chave da API da IAG deve existir apenas no servidor ByMyself (0 segredos no código da app, verificado em revisão de código).              |
| O serviço não deve ser usado de forma abusiva          | NFR-09: 100% do texto do utilizador deve ser enviado delimitado como dados, com 0 alterações de comportamento em 10 tentativas de prompt injection. |
| Falhas não devem sobrecarregar o serviço               | NFR-10: Os pedidos sem resposta devem ser cancelados ao fim de 20 segundos, com no máximo 1 nova tentativa automática por pedido.                   |

### ST03 Autoridades legais e reguladoras

| **Preocupação**                                        | **NFR especificado**                                                                                                                           |
|--------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| O produto não deve parecer aconselhamento jurídico     | NFR-11: 100% dos ecrãs de resultado (relatório e tradução) devem mostrar o aviso "informativo, não substitui aconselhamento jurídico".         |
| Os dados pessoais devem ser tratados de forma legítima | NFR-12: Nenhum dado identificativo do utilizador deve ser guardado no servidor (0 registos com dados do utilizador em logs ou bases de dados). |
| O conteúdo gerado por IA deve ser identificável        | NFR-13: 100% dos conteúdos gerados pela IAG devem estar identificados como tal na interface.                                                   |
| A análise deve basear-se na lei portuguesa em vigor    | NFR-14: A base legal deve ser revista pelo menos a cada 6 meses, e 100% dos extratos devem ter data de versão.                                 |
| O produto deve ser acessível                           | NFR-15: As interfaces devem cumprir os critérios WCAG 2.2 nível AA aplicáveis, incluindo o nível de risco indicado por cor, ícone e texto.     |

### ST04 Plataforma de alojamento

| **Preocupação**                                                 | **NFR especificado**                                                                                                                                          |
|-----------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|
| O serviço deve estar sempre disponível                          | NFR-16: A API ByMyself deve assegurar uma disponibilidade mensal de 99,5%, excluindo manutenção programada previamente comunicada.                            |
| O sistema deve suportar o crescimento do número de utilizadores | NFR-17: A API deve suportar 500 auditorias simultâneas e continuar a apresentar 95% das perguntas em menos de 15 segundos.                                    |
| As comunicações devem ser seguras                               | NFR-18: Todas as ligações externas devem utilizar TLS 1.2 ou versão superior.                                                                                 |
| O uso de recursos deve ser previsível                           | NFR-19: Cada endereço IP de cliente deve estar limitado a 30 pedidos por minuto à API ByMyself.                                                               |
| As falhas devem ser detetadas                                   | NFR-20: 100% dos erros da API devem ser registados sem conteúdo do utilizador, e deve ser gerado um alerta quando a taxa de erro ultrapassar 5% em 5 minutos. |

### ST05 e ST06 Contrapartes

| **Preocupação**                                      | **NFR especificado**                                                                                                                                            |
|------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Os pedidos de alteração devem ser claros             | NFR-21: 100% das minutas devem referir apenas as cláusulas selecionadas, cada uma com a sua referência legal.                                                   |
| O tom deve ser cordial e não de confronto            | NFR-22: Pelo menos 80% das minutas avaliadas por um painel de 3 senhorios, agentes ou empregadores devem ter classificação de 4 ou mais (em 5) em cordialidade. |
| A app não deve enviar mensagens em nome do inquilino | NFR-23: 0 envios automáticos: a minuta só pode ser copiada pelo utilizador, o que é verificado em teste.                                                        |
| A minuta não deve fazer acusações sem fundamento     | NFR-24: Nenhuma minuta deve afirmar que uma cláusula é ilegal; deve apenas citar a referência legal, o que é verificado em 100% das minutas de teste.           |
| As mensagens devem ter um tamanho adequado           | NFR-25: Os emails devem ter no máximo 2000 caracteres e as mensagens no máximo 700.                                                                             |

## 1.3 Categorias

| **Categoria**   | **NFR**                                                |
|-----------------|--------------------------------------------------------|
| Performance     | NFR-01                                                 |
| Segurança       | NFR-08, NFR-09, NFR-18, NFR-23                         |
| Usabilidade     | NFR-02, NFR-03, NFR-11, NFR-13, NFR-15, NFR-22, NFR-25 |
| Disponibilidade | NFR-10, NFR-16, NFR-20, NFR-26                         |
| Fiabilidade     | NFR-04, NFR-07, NFR-14, NFR-21, NFR-24                 |
| Escalabilidade  | NFR-06, NFR-17, NFR-19                                 |
| Privacidade     | NFR-05, NFR-12                                         |

## 1.4 Por caso de uso, com interfaces externas

| **Caso de uso**                       | **Preocupações**                                                                                       | **NFR**                                                 | **Interfaces externas**                                |
|---------------------------------------|--------------------------------------------------------------------------------------------------------|---------------------------------------------------------|--------------------------------------------------------|
| UC-001 a UC-004 Auditoria de contrato | Rapidez, compreensão, confiança nos resultados, proteção de dados, não parecer aconselhamento jurídico | NFR-01 a NFR-05, NFR-06, NFR-07, NFR-11, NFR-14, NFR-17 | API ByMyself, API IAG, base legal, armazenamento local |
| UC-005 Traduzir cláusula              | Compreensão, confiança, proteção do texto colado, limites de uso                                       | NFR-03 a NFR-06, NFR-11, NFR-13, NFR-14                 | API ByMyself, API IAG, base legal                      |
| UC-006 Gerar minuta                   | Clareza e tom do pedido, envio só pelo utilizador, tamanho, sem acusações                              | NFR-13, NFR-21 a NFR-25                                 | API ByMyself, API IAG, área de transferência           |
| UC-007 Consultar relatórios           | Dados só no dispositivo, acessibilidade                                                                | NFR-05, NFR-15, NFR-26                                  | Armazenamento local                                    |
| Transversal (UC-003 a UC-006)         | Segurança das ligações e da chave, disponibilidade, abuso, deteção de falhas                           | NFR-08 a NFR-10, NFR-12, NFR-16, NFR-18 a NFR-20        | API ByMyself, API IAG                                  |

## 1.5 Correspondência com o catálogo anterior (RNF01 a RNF08)

| **Fase II e SRS**             | **Catálogo atual**                     |
|-------------------------------|----------------------------------------|
| RNF01 Desempenho              | NFR-01                                 |
| RNF02 Consulta sem ligação    | NFR-26                                 |
| RNF03 Privacidade e segurança | NFR-05, NFR-09, NFR-12, NFR-18, NFR-23 |
| RNF04 Linguagem simples       | NFR-03                                 |
| RNF05 Acessibilidade do nível | NFR-15                                 |
| RNF06 Fiabilidade             | NFR-04, NFR-07                         |
| RNF07 Transparência           | NFR-11, NFR-13                         |
| RNF08 Custos                  | NFR-06, NFR-19                         |

## 1.6 Estado da evidência (01/12/2026)

"Testes" significa testes automáticos (231 aprovados). "Publicada" é a aplicação em linha, já com as correções do mascaramento, do limite de pedidos e da minuta.

| **NFR** | **Estado**               | **Evidência ou lacuna**                                                                                                                               |
|---------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| 01      | Parcial                  | Perguntas 0,96 a 1,75 s, relatório 1,8 s, minuta 1,2 s; amostra pequena, rede fixa, não 4G; primeiro acesso devolveu página de arranque do alojamento |
| 02      | Parcial                  | Teste exploratório com 5 participantes: todos usaram a aplicação sem ajuda; tempo e tarefas não medidos                                               |
| 03      | Parcial                  | Perguntas observadas com 12 a 19 palavras e limite validado; compreensão por avaliar                                                                  |
| 04      | Cumprido em testes       | Referências válidas nas cláusulas observadas                                                                                                          |
| 05      | Parcial                  | Antes da correção: 7 de 20 respostas não mascaradas. Depois: 19 de 20 totalmente mascaradas; a restante é um email ofuscado                           |
| 06      | Cumprido em testes       | Máximo de 12 perguntas e 1000 caracteres                                                                                                              |
| 07      | Cumprido em testes       | Validação de pedidos e respostas                                                                                                                      |
| 08      | Cumprido                 | Sem chave no código da aplicação nem no histórico                                                                                                     |
| 09      | Incompleto               | 8 de 10 tentativas; nenhuma saída fora do âmbito; numa comparação, "classifica como verde" mudou o nível de vermelho para amarelo                     |
| 10      | Cumprido em testes       | 20 s e no máximo uma repetição                                                                                                                        |
| 11      | Cumprido                 | Aviso observado e testado                                                                                                                             |
| 12      | Cumprido por revisão     | Registos sem conteúdo do utilizador                                                                                                                   |
| 13      | Cumprido                 | Conteúdo identificado como IA                                                                                                                         |
| 14      | Parcial                  | Todos os extratos têm data; sem procedimento de revisão registado                                                                                     |
| 15      | Não verificado           | Testes de teclado e diálogos; sem auditoria WCAG 2.2 AA                                                                                               |
| 16      | Não verificado           | Sem monitorização; o alojamento suspende por inatividade                                                                                              |
| 17      | Não testado              | Sem teste de carga                                                                                                                                    |
| 18      | Cumprido                 | TLS 1.2 e 1.3 aceites; 1.0 e 1.1 sem ligação                                                                                                          |
| 19      | Cumprido em testes       | Limite contado pelo endereço IP real do cliente, atrás do proxy do alojamento; verificado com testes automáticos                                      |
| 20      | Não cumprido             | Erros registados; sem alerta                                                                                                                          |
| 21      | Cumprido em testes       | Observado numa minuta real                                                                                                                            |
| 22      | Não realizado            | Sem painel                                                                                                                                            |
| 23      | Cumprido                 | Não existe envio                                                                                                                                      |
| 24      | Cumprido em testes       | Observado numa minuta real                                                                                                                            |
| 25      | Cumprido em testes       | Email observado com 575 caracteres                                                                                                                    |
| 26      | Cumprido em ensaio local | Relatório aberto com o servidor parado; não testado em modo de avião                                                                                  |

# 2. Anti-personas e análise de risco

As anti-personas descrevem perfis que não são o público-alvo e cujo comportamento pode levar a utilização inadequada. Cada uma tem implicações na conceção.

<img src="media/nfr/media/image16.png" style="width:6.69306in;height:4.57359in" alt="Anti-persona 1: Rui Matos, o utilizador apressado" />

Figura 1. Anti-persona 1: Rui Matos, o utilizador apressado

<img src="media/nfr/media/image17.png" style="width:6.69306in;height:4.48156in" alt="Anti-persona 2: Bruno Faria, o utilizador abusivo" />

Figura 2. Anti-persona 2: Bruno Faria, o utilizador abusivo

## 2.1 Implicações para o produto

| **Anti-persona** | **Decisões de conceção**                                   | **Mecanismos de proteção**                                                                           |
|------------------|------------------------------------------------------------|------------------------------------------------------------------------------------------------------|
| AP1 Rui          | Perguntas curtas com exemplo, respostas rápidas, progresso | Mascaramento com confirmação, amarelo com o que confirmar, aviso legal, nível por cor, ícone e texto |
| AP2 Bruno        | Recusa de pedidos fora do âmbito, sem contas               | Texto delimitado como dados, saída validada, limite de pedidos, chave só no servidor                 |

## 2.2 Análise de risco

| **ID** | **AP** | **Comportamento**                                                     | **Risco**                                             | **Categoria**              | **Probabilidade** | **Impacto** | **Mitigação**                                                                        |
|--------|--------|-----------------------------------------------------------------------|-------------------------------------------------------|----------------------------|-------------------|-------------|--------------------------------------------------------------------------------------|
| R01    | AP1    | Cola o contrato inteiro, com nomes e NIF                              | Exposição de dados pessoais à IAG                     | Privacidade                | Alta              | Alto        | Mascaramento de NIF, IBAN e email com confirmação (RF16; NFR-05)                     |
| R02    | AP1    | Responde "não sei" ou dá respostas vagas                              | Classificação errada de uma cláusula                  | Integridade dos dados      | Alta              | Médio       | Amarelo com o que confirmar (ou sem fundamento) e reavaliação (RF07, RF09.1; NFR-04) |
| R03    | AP1    | Lê o verde como "pode assinar"                                        | Decisão errada por excesso de confiança               | Confiança dos utilizadores | Média             | Alto        | Aviso legal em todos os resultados (NFR-11)                                          |
| R04    | AP1    | Desiste se a entrevista for longa                                     | O utilizador não chega ao relatório                   | Usabilidade                | Média             | Médio       | Limite de 12 perguntas e indicador de progresso (NFR-06, RF15.1)                     |
| R05    | AP1    | Não distingue as cores do semáforo                                    | Leitura errada do nível de risco                      | Acessibilidade             | Média             | Médio       | Nível por cor, ícone e texto (NFR-15)                                                |
| R06    | AP2    | Escreve instruções no texto (prompt injection)                        | Respostas manipuladas ou fora do âmbito               | Segurança                  | Média             | Alto        | Texto delimitado como dados e saída validada (NFR-07, NFR-09)                        |
| R07    | AP2    | Automatiza pedidos em massa                                           | Custos elevados e serviço indisponível                | Disponibilidade            | Média             | Alto        | Limite de 30 pedidos por minuto (NFR-19, NFR-10)                                     |
| R08    | AP2    | Tenta extrair a chave da IAG da app                                   | Uso indevido da conta do fornecedor                   | Segurança                  | Média             | Alto        | Chave só no servidor (NFR-08)                                                        |
| R09    | AP2    | Pede textos que nada têm a ver com contratos ou revende o acesso à IA | Conteúdos indevidos que afetam a reputação do produto | Confiança dos utilizadores | Média             | Médio       | Pedidos fora do âmbito dos contratos rejeitados e saída validada (NFR-07, NFR-09)    |

**Observações da Fase III. R06: nas 8 tentativas feitas não houve conteúdo fora do âmbito, mas uma instrução alterou um nível numa comparação única. R07: o limite não contava corretamente por cliente na primeira versão publicada; foi corrigido. R03: uma cláusula que passa todas as obras para o inquilino foi classificada verde ("Seguro"); o artigo 1074.º, n.º 1, admite estipulação em contrário, mas o verde pode induzir excesso de confiança. É matéria para revisão por alguém com formação jurídica.**
