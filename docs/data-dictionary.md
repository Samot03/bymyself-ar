# Data Dictionary

ByMyself

Pedro Amorim (a2022157609) e Tomás Lopes (a2021117623)

# Entidade / Classe: TipoContrato

Descrição: Tipo de contrato que pode ser auditado.  
Requisitos funcionais associados: RF01, RF02

| **Atributo** | **Descrição**                   | **Tipo de dados** | **Obrigatório (Sim/Não)** | **Restrições / Regras de validação**        |
|--------------|---------------------------------|-------------------|---------------------------|---------------------------------------------|
| codigo       | Código do tipo de contrato.     | String            | Sim                       | PK; único; valores: arrendamento, trabalho. |
| nome         | Nome apresentado ao utilizador. | String            | Sim                       | 1 a 50 caracteres.                          |

# Entidade / Classe: Auditoria

Descrição: Análise de um contrato feita pelo utilizador; corresponde ao relatório de risco guardado no dispositivo.  
Requisitos funcionais associados: RF01, RF13, RF14.1, RF14.2

| **Atributo** | **Descrição**                              | **Tipo de dados** | **Obrigatório (Sim/Não)** | **Restrições / Regras de validação**           |
|--------------|--------------------------------------------|-------------------|---------------------------|------------------------------------------------|
| id           | Identificador da auditoria e do relatório. | UUID              | Sim                       | PK; único; gerado no início da auditoria.      |
| tipoContrato | Tipo de contrato auditado.                 | String            | Sim                       | FK → TipoContrato.codigo.                      |
| titulo       | Título apresentado na lista de relatórios. | String            | Sim                       | 1 a 100 caracteres; sem dados identificativos. |
| dataInicio   | Data e hora de início da auditoria.        | DateTime          | Sim                       | Formato ISO 8601; não pode ser futura.         |

# Entidade / Classe: Resposta

Descrição: Resposta do utilizador a uma pergunta da entrevista, guardada já mascarada.  
Requisitos funcionais associados: RF03.1, RF08, RF16.2

| **Atributo**        | **Descrição**                         | **Tipo de dados** | **Obrigatório (Sim/Não)** | **Restrições / Regras de validação**                                    |
|---------------------|---------------------------------------|-------------------|---------------------------|-------------------------------------------------------------------------|
| id                  | Identificador da resposta.            | UUID              | Sim                       | PK; único.                                                              |
| auditoriaId         | Auditoria a que a resposta pertence.  | UUID              | Sim                       | FK → Auditoria.id.                                                      |
| clausulaId          | Cláusula a que a resposta se refere.  | UUID              | Sim                       | FK → ClausulaAvaliada.id; da mesma auditoria.                           |
| texto               | Resposta do utilizador, já mascarada. | String            | Sim                       | 1 a 1000 caracteres; sem NIF, IBAN nem email (substituídos por \*\*\*). |
| dataHora            | Data e hora da resposta.              | DateTime          | Sim                       | Formato ISO 8601.                                                       |
| tiposDadosDetetados | Tipos de dados pessoais mascarados.   | String \[0..\*\]  | Não                       | Valores: NIF, IBAN, email.                                              |

# Entidade / Classe: ClausulaAvaliada

Descrição: Cláusula do contrato com a sua classificação de risco, explicação e eventual reavaliação.  
Requisitos funcionais associados: RF04, RF05, RF06, RF07, RF08, RF09.1, RF09.2, RF11.1

| **Atributo**           | **Descrição**                                         | **Tipo de dados** | **Obrigatório (Sim/Não)** | **Restrições / Regras de validação**                                                          |
|------------------------|-------------------------------------------------------|-------------------|---------------------------|-----------------------------------------------------------------------------------------------|
| id                     | Identificador da cláusula avaliada.                   | UUID              | Sim                       | PK; único.                                                                                    |
| auditoriaId            | Auditoria a que a cláusula pertence.                  | UUID              | Sim                       | FK → Auditoria.id.                                                                            |
| extratoLegalId         | Extrato legal em que a classificação se baseia.       | String            | Não                       | FK → ExtratoLegal.id; obrigatório se nivel ≠ sem_fundamento; vazio se nivel = sem_fundamento. |
| titulo                 | Nome da cláusula (ex.: caução).                       | String            | Sim                       | 1 a 100 caracteres.                                                                           |
| nivel                  | Nível de risco da cláusula.                           | String            | Sim                       | Valores: verde, amarelo, vermelho, sem_fundamento.                                            |
| explicacao             | Explicação em linguagem simples.                      | String            | Sim                       | Não pode ser vazia.                                                                           |
| naoUsar                | Indica que o utilizador optou por não usar a análise. | Boolean           | Sim                       | Por omissão: falso.                                                                           |
| informacaoAcrescentada | Informação dada pelo utilizador na reavaliação.       | String            | Não                       | 1 a 1000 caracteres; mascarada como as respostas.                                             |
| dataReavaliacao        | Data e hora da última reavaliação.                    | DateTime          | Não                       | Obrigatória se existir informacaoAcrescentada.                                                |
| sugestoesReavaliacao   | Informação sugerida pela IAG para reavaliar.          | String \[0..3\]   | Não                       | No máximo 3, com 1 a 120 caracteres; só em amarelo ou vermelho.                               |

# Entidade / Classe: ExtratoLegal

Descrição: Extrato da base legal usado como referência de uma classificação.  
Requisitos funcionais associados: RF02, RF06

| **Atributo** | **Descrição**                                 | **Tipo de dados** | **Obrigatório (Sim/Não)** | **Restrições / Regras de validação** |
|--------------|-----------------------------------------------|-------------------|---------------------------|--------------------------------------|
| id           | Identificador do extrato na base legal.       | String            | Sim                       | PK; único na base legal.             |
| tipoContrato | Tipo de contrato a que o extrato se aplica.   | String            | Sim                       | FK → TipoContrato.codigo.            |
| texto        | Texto do extrato legal.                       | String            | Sim                       | Não pode ser vazio.                  |
| dataVersao   | Data da versão do extrato.                    | Date              | Sim                       | Formato AAAA-MM-DD.                  |
| diploma      | Diploma do artigo.                            | String            | Sim                       | 1 a 100 caracteres.                  |
| artigo       | Número do artigo.                             | String            | Sim                       | Formato "N.º"; único no diploma.     |
| epigrafe     | Epígrafe do artigo.                           | String            | Sim                       | 1 a 150 caracteres.                  |
| fonte        | Fonte, versão consolidada e data de consulta. | String            | Sim                       | Não vazia.                           |

# Entidade / Classe: Minuta

Descrição: Texto gerado para pedir a alteração de cláusulas. Não é guardado no dispositivo, por isso não tem chave primária.  
Requisitos funcionais associados: RF11.2, RF12.1, RF12.2

| **Atributo** | **Descrição**                  | **Tipo de dados** | **Obrigatório (Sim/Não)** | **Restrições / Regras de validação**                                                           |
|--------------|--------------------------------|-------------------|---------------------------|------------------------------------------------------------------------------------------------|
| formato      | Formato da minuta.             | String            | Sim                       | Valores: email, mensagem.                                                                      |
| assunto      | Assunto da minuta.             | String            | Não                       | Só se formato = email; até 150 caracteres.                                                     |
| texto        | Texto da minuta, editável.     | String            | Sim                       | Até 2000 caracteres (email) ou 700 (mensagem).                                                 |
| clausulas    | Cláusulas incluídas na minuta. | UUID \[1..\*\]    | Sim                       | Ids de ClausulaAvaliada da mesma auditoria, com nivel = vermelho ou amarelo e naoUsar = falso. |

# Regras de Negócio e Integridade

| **ID** | **Regra**                                                                                                                         | **Entidades envolvidas**                  |
|--------|-----------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------|
| RD-01  | Cada auditoria tem exatamente um tipo de contrato.                                                                                | Auditoria, TipoContrato                   |
| RD-02  | Uma auditoria tem no máximo 12 respostas.                                                                                         | Auditoria, Resposta                       |
| RD-03  | Nenhuma resposta ou informação adicional contém NIF, IBAN nem email.                                                              | Resposta, ClausulaAvaliada                |
| RD-04  | Uma cláusula verde, amarela ou vermelha referencia um extrato legal existente; uma cláusula sem fundamento não referencia nenhum. | ClausulaAvaliada, ExtratoLegal            |
| RD-05  | Uma minuta inclui pelo menos uma cláusula, todas da mesma auditoria, com nível vermelho ou amarelo e nenhuma marcada "não usar".  | Minuta, ClausulaAvaliada                  |
| RD-06  | Eliminar uma auditoria elimina as suas respostas e cláusulas avaliadas.                                                           | Auditoria, Resposta, ClausulaAvaliada     |
| RD-07  | Uma resposta e a cláusula a que se refere pertencem à mesma auditoria.                                                            | Resposta, ClausulaAvaliada, Auditoria     |
| RD-08  | O extrato legal referenciado por uma cláusula é do mesmo tipo de contrato que a auditoria.                                        | ClausulaAvaliada, ExtratoLegal, Auditoria |

## Correspondência com o código

O código usa nomes em inglês para as coleções e os atributos. A correspondência é esta:

| Documento | Código (IndexedDB e `data/base-legal.json`) |
|---|---|
| TipoContrato (codigo, nome) | `contractTypes` (code, name) |
| Auditoria (id, tipoContrato, titulo, dataInicio) | `audits` (id, contractType, title, startDate) |
| Resposta (id, auditoriaId, clausulaId, texto, dataHora, tiposDadosDetetados) | `answers` (id, auditId, clauseId, text, dateTime, detectedDataTypes) |
| ClausulaAvaliada (id, auditoriaId, extratoLegalId, titulo, nivel, explicacao, naoUsar, informacaoAcrescentada, dataReavaliacao, sugestoesReavaliacao) | `evaluatedClauses` (id, auditId, legalExcerptId, title, level, explanation, doNotUse, addedInformation, reevaluationDate, reevaluationSuggestions) |
| ExtratoLegal (id, tipoContrato, texto, dataVersao, diploma, artigo, epigrafe, fonte) | `data/base-legal.json` (id, contractType, text, versionDate, diploma, artigo, epigrafe, source) |
| Minuta (formato, assunto, texto, clausulas) | Só em memória, nos ecrãs E08 e E09; nunca guardada (DC-15) |
