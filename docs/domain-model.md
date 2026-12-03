# Domain Model

ByMyself

Pedro Amorim (a2022157609) e Tomás Lopes (a2021117623)

**Objetivo do modelo:  
**O ByMyself ajuda jovens adultos a compreender os seus contratos de arrendamento e de trabalho. O utilizador realiza uma auditoria a um contrato, respondendo a uma entrevista; cada resposta serve de base à avaliação das cláusulas, que são classificadas com base em extratos da base legal. A partir das cláusulas avaliadas com nível vermelho ou amarelo, o utilizador pode gerar uma minuta para pedir alterações. Não há contas de utilizador: as auditorias ficam guardadas no dispositivo.  
**Requisitos funcionais abrangidos:** RF01, RF02, RF03.1, RF04, RF05, RF06, RF07, RF08, RF09.1, RF09.2, RF11.1, RF11.2, RF12.1, RF12.2, RF13, RF14.1, RF14.2, RF16.2  
**Data Requirements associados:** DR-01 a DR-17

# Identificação das Classes

| **ID** | **Nome da Classe** | **Descrição / Responsabilidade**                                                                         | **Requisitos associados**                                        |
|--------|--------------------|----------------------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| C-01   | TipoContrato       | Tipo de contrato que pode ser auditado (arrendamento ou trabalho).                                       | RF01 / DR-01, DR-02, DR-03                                       |
| C-02   | Auditoria          | Análise de um contrato feita pelo utilizador; corresponde ao relatório de risco guardado no dispositivo. | RF01, RF13, RF14.1, RF14.2 / DR-02, DR-11, DR-15, DR-16, DR-17   |
| C-03   | Resposta           | Resposta do utilizador a uma pergunta da entrevista, guardada já mascarada.                              | RF03.1, RF08, RF16.2 / DR-04, DR-05, DR-06, DR-08                |
| C-04   | ClausulaAvaliada   | Cláusula do contrato com a sua classificação de risco, explicação e eventual reavaliação.                | RF04 a RF07, RF09.1, RF09.2, RF11.1 / DR-07, DR-09, DR-10, DR-12 |
| C-05   | ExtratoLegal       | Extrato da base legal usado como referência de uma classificação.                                        | RF02, RF06 / DR-03, DR-07                                        |
| C-06   | Minuta             | Texto gerado para pedir a alteração de cláusulas; não é guardado no dispositivo.                         | RF11.2, RF12.1, RF12.2 / DR-13, DR-14                            |

# Definição dos atributos das classes

| **Classe**       | **Atributo**           | **Tipo de dados** | **Obrigatório** | **Identificador?** | **Descrição**                                                          |
|------------------|------------------------|-------------------|-----------------|--------------------|------------------------------------------------------------------------|
| TipoContrato     | codigo                 | String            | Sim             | Sim                | Código do tipo: "arrendamento" ou "trabalho".                          |
| TipoContrato     | nome                   | String            | Sim             | Não                | Nome apresentado ao utilizador.                                        |
| Auditoria        | id                     | UUID              | Sim             | Sim                | Identificador único da auditoria e do relatório.                       |
| Auditoria        | titulo                 | String            | Sim             | Não                | Título apresentado na lista de relatórios (sem dados identificativos). |
| Auditoria        | dataInicio             | DateTime          | Sim             | Não                | Data e hora de início da auditoria.                                    |
| Resposta         | id                     | UUID              | Sim             | Sim                | Identificador da resposta.                                             |
| Resposta         | texto                  | String            | Sim             | Não                | Resposta do utilizador, já mascarada.                                  |
| Resposta         | dataHora               | DateTime          | Sim             | Não                | Data e hora da resposta.                                               |
| Resposta         | tiposDadosDetetados    | String \[0..\*\]  | Não             | Não                | Tipos de dados pessoais mascarados (NIF, IBAN, email).                 |
| ClausulaAvaliada | id                     | UUID              | Sim             | Sim                | Identificador da cláusula avaliada.                                    |
| ClausulaAvaliada | titulo                 | String            | Sim             | Não                | Nome da cláusula (ex.: caução).                                        |
| ClausulaAvaliada | nivel                  | String            | Sim             | Não                | Nível de risco: verde, amarelo, vermelho ou sem fundamento.            |
| ClausulaAvaliada | explicacao             | String            | Sim             | Não                | Explicação em linguagem simples.                                       |
| ClausulaAvaliada | naoUsar                | Boolean           | Sim             | Não                | Indica que o utilizador optou por não usar a análise.                  |
| ClausulaAvaliada | informacaoAcrescentada | String            | Não             | Não                | Informação dada pelo utilizador na reavaliação, já mascarada.          |
| ClausulaAvaliada | dataReavaliacao        | DateTime          | Não             | Não                | Data e hora da última reavaliação.                                     |
| ClausulaAvaliada | sugestoesReavaliacao   | String \[0..3\]   | Não             | Não                | Informação sugerida pela IAG para reavaliar a cláusula.                |
| ExtratoLegal     | id                     | String            | Sim             | Sim                | Identificador do extrato na base legal.                                |
| ExtratoLegal     | texto                  | String            | Sim             | Não                | Texto do extrato legal.                                                |
| ExtratoLegal     | dataVersao             | Date              | Sim             | Não                | Data da versão do extrato.                                             |
| ExtratoLegal     | diploma                | String            | Sim             | Não                | Diploma do artigo.                                                     |
| ExtratoLegal     | artigo                 | String            | Sim             | Não                | Número do artigo.                                                      |
| ExtratoLegal     | epigrafe               | String            | Sim             | Não                | Epígrafe do artigo.                                                    |
| ExtratoLegal     | fonte                  | String            | Sim             | Não                | Fonte, versão consolidada e data de consulta.                          |
| Minuta           | formato                | String            | Sim             | Não                | Formato da minuta: email ou mensagem.                                  |
| Minuta           | assunto                | String            | Não             | Não                | Assunto, só no formato email.                                          |
| Minuta           | texto                  | String            | Sim             | Não                | Texto da minuta, editável pelo utilizador.                             |
| Minuta           | clausulas              | UUID \[1..\*\]    | Sim             | Não                | Identificadores das cláusulas avaliadas incluídas na minuta.           |

# Identificação das relações entre classes

| **Classe A**     | **Classe B**     | **Multiplicidade (A — B)** | **Tipo / Descrição**                                                                               |
|------------------|------------------|----------------------------|----------------------------------------------------------------------------------------------------|
| TipoContrato     | Auditoria        | 1 — 0..\*                  | Associação: cada auditoria tem exatamente um tipo de contrato.                                     |
| TipoContrato     | ExtratoLegal     | 1 — 1..\*                  | Associação: a base legal tem extratos para cada tipo de contrato.                                  |
| Auditoria        | Resposta         | 1 — 0..12                  | Composição: as respostas pertencem à auditoria e são eliminadas com ela.                           |
| Auditoria        | ClausulaAvaliada | 1 — 1..\*                  | Composição: as cláusulas avaliadas pertencem à auditoria e são eliminadas com ela.                 |
| ClausulaAvaliada | Resposta         | 1 — 1..\*                  | Associação: cada cláusula baseia-se em uma ou mais respostas.                                      |
| ClausulaAvaliada | ExtratoLegal     | 0..\* — 0..1               | Associação: uma cláusula classificada referencia um extrato; sem fundamento não referencia nenhum. |
| Minuta           | ClausulaAvaliada | 0..\* — 1..\*              | Associação: a minuta inclui uma ou mais cláusulas avaliadas elegíveis.                             |

# Diagrama UML

<img src="media/domain-model/media/image1.png" style="width:6.3in;height:2.89105in" />

# Regras de Integridade associadas ao Modelo

| **ID** | **Regra de Negócio**                                                                                                              | **Classes envolvidas**                    | **Requisito associado** |
|--------|-----------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------|-------------------------|
| RD-01  | Cada auditoria tem exatamente um tipo de contrato.                                                                                | Auditoria, TipoContrato                   | RF01                    |
| RD-02  | Uma auditoria tem no máximo 12 respostas.                                                                                         | Auditoria, Resposta                       | DR-04                   |
| RD-03  | Nenhuma resposta ou informação adicional contém NIF, IBAN nem email.                                                              | Resposta, ClausulaAvaliada                | RF16.2                  |
| RD-04  | Uma cláusula verde, amarela ou vermelha referencia um extrato legal existente; uma cláusula sem fundamento não referencia nenhum. | ClausulaAvaliada, ExtratoLegal            | RF06, RF07              |
| RD-05  | Uma minuta inclui pelo menos uma cláusula, todas da mesma auditoria, com nível vermelho ou amarelo e nenhuma marcada "não usar".  | Minuta, ClausulaAvaliada                  | RF11.1                  |
| RD-06  | Eliminar uma auditoria elimina as suas respostas e cláusulas avaliadas.                                                           | Auditoria, Resposta, ClausulaAvaliada     | RF14.2                  |
| RD-07  | Uma resposta e a cláusula a que se refere pertencem à mesma auditoria.                                                            | Resposta, ClausulaAvaliada, Auditoria     | RF08                    |
| RD-08  | O extrato legal referenciado por uma cláusula é do mesmo tipo de contrato que a auditoria.                                        | ClausulaAvaliada, ExtratoLegal, Auditoria | RF02, RF06              |
