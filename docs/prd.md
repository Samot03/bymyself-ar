# Product Requirements Document (PRD)

ByMyself · MVP · Versão 1.0 · Novembro de 2026

Pedro Amorim (a2022157609) e Tomás Lopes (a2021117623)

# 1. Visão geral

| **Problema**        | Os jovens adultos assinam os primeiros contratos sem perceber as cláusulas e sem coragem para pedir alterações.                                                                                           |
|---------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Solução**         | Uma app que, através de uma entrevista guiada por IA generativa, classifica o risco de cada cláusula com base na lei portuguesa, explica-a em linguagem simples e ajuda a redigir um pedido de alteração. |
| **Objetivo do MVP** | Demonstrar a auditoria de um contrato de arrendamento ou de trabalho, do início ao relatório de risco, com tradução de cláusulas, minuta e relatórios guardados.                                          |

# 2. Utilizadores

| **Perfil**                   | **Descrição**                                                                                                                       |
|------------------------------|-------------------------------------------------------------------------------------------------------------------------------------|
| Persona primária: Tiago      | 23 anos, vai arrendar o primeiro apartamento e tem 2 dias para decidir.                                                             |
| Persona secundária: Marta    | 22 anos, recebeu o primeiro contrato de trabalho.                                                                                   |
| Antipersona AP1: Rui Matos   | Utilizador apressado com pouca literacia digital e legal: dá respostas vagas, cola dados pessoais e confia demais no semáforo.      |
| Antipersona AP2: Bruno Faria | Utilizador malicioso ou abusivo: tenta manipular a IAG, automatizar pedidos e usar a IA para fins que nada têm a ver com contratos. |

# 3. Objetivos e métricas de sucesso

| **ID** | **Objetivo**                            | **Métrica**                                                             |
|--------|-----------------------------------------|-------------------------------------------------------------------------|
| OBJ01  | Ajudar a identificar cláusulas de risco | Relatório com nível por cláusula em menos de 30 s (NFR-01)              |
| OBJ02  | Tornar o contrato compreensível         | ≥ 80% dos utilizadores explicam uma cláusula por palavras suas (NFR-03) |
| OBJ03  | Apoiar a comunicação de contestação     | Minuta gerada em menos de 20 s, com tom avaliado ≥ 4/5 (NFR-22)         |
| OBJ04  | Fundamentar a análise na lei            | 100% das classificações com referência legal existente (NFR-04)         |
| OBJ05  | Minimizar a retenção de dados           | 0 dados do utilizador no servidor (NFR-05, NFR-12)                      |

# 4. Âmbito

| **Incluído no MVP** | F01 Tipo de contrato, F02 Entrevista dinâmica, F03 Relatório em semáforo, F04 Fundamentação legal, F05 Reavaliar cláusula, F06 Traduzir cláusula, F07 Minuta de comunicação, F08 Relatórios guardados. |
|---------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Fora do MVP**     | Simulador de conversas (F09), carregamento do contrato, contas de utilizador, envio da minuta pela app, outros tipos de contrato.                                                                      |

# 5. Requisitos funcionais e tarefas

| **Feature**           | **Pedido do utilizador**                                                                 | **Tarefas (requisitos)**                                                       | **Prioridade** |
|-----------------------|------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|----------------|
| Auditoria de contrato | Como jovem, quero ser guiado por perguntas para perceber os riscos do meu contrato.      | RF01, RF02, RF03.1, RF03.2, RF04 a RF08, RF13, RF15.1, RF15.2, RF16.1 a RF16.3 | Alta           |
| Reavaliação           | Como jovem, quero corrigir uma classificação quando a minha descrição estava incompleta. | RF09.1, RF09.2                                                                 | Média          |
| Tradução de cláusula  | Como jovem, quero perceber uma cláusula sem fazer a auditoria completa.                  | RF10                                                                           | Média          |
| Minuta                | Como jovem, quero um texto pronto para pedir alterações ao senhorio ou ao empregador.    | RF11.1, RF11.2, RF12.1 a RF12.3                                                | Média          |
| Relatórios guardados  | Como jovem, quero voltar a consultar uma análise anterior.                               | RF14.1, RF14.2                                                                 | Média          |

*A descrição de cada requisito está no SRS (Aula 09).*

# 6. Requisitos não funcionais

| **Categoria**   | **Principais NFR**                                                                                                                                  |
|-----------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| Performance     | Pergunta em menos de 15 s, relatório em menos de 30 s e minuta em menos de 20 s, em 95% dos pedidos (NFR-01).                                       |
| Segurança       | Chave da IAG só no servidor, TLS 1.2 ou superior, proteção contra prompt injection, minuta nunca enviada pela app (NFR-08, NFR-09, NFR-18, NFR-23). |
| Usabilidade     | ≥ 80% concluem sem ajuda em 10 min; aviso legal e IA identificada; WCAG 2.2 AA (NFR-02, NFR-03, NFR-11, NFR-13, NFR-15).                            |
| Disponibilidade | 99,5% por mês; timeout de 20 s; alertas de falha; relatórios abrem sem ligação (NFR-10, NFR-16, NFR-20, NFR-26).                                    |
| Fiabilidade     | 100% das classificações com referência legal; respostas validadas; base legal revista a cada 6 meses (NFR-04, NFR-07, NFR-14).                      |
| Escalabilidade  | 500 auditorias simultâneas; 12 pedidos por entrevista; 30 pedidos por minuto por endereço IP (NFR-06, NFR-17, NFR-19).                              |
| Privacidade     | 0 NIF, IBAN ou email enviados à IAG; 0 dados do utilizador no servidor (NFR-05, NFR-12).                                                            |

*A lista completa, com os stakeholders de origem, está no documento de Requisitos Não Funcionais (Lab 11).*

# 7. Princípios de UX

| **Princípio**                       | **Como se reflete no ByMyself**                                                                                                |
|-------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| Experimentar sem registo            | Não há contas: a auditoria começa no ecrã inicial e os relatórios ficam no dispositivo.                                        |
| Personalização em tempo real        | A entrevista adapta as perguntas ao tipo de contrato e às respostas anteriores.                                                |
| Ações sugeridas por IA              | Respostas rápidas em cada pergunta, sugestões de informação para a reavaliação e uma possível resolução na tradução.           |
| Interfaces preditivas               | Na minuta, as cláusulas vermelhas e amarelas vêm já selecionadas; só estas podem entrar na minuta.                             |
| Ajuda sempre disponível             | O botão "Não percebi" explica cada pergunta com um exemplo.                                                                    |
| Recolher feedback                   | Em cada cláusula e na minuta, a pergunta "Esta explicação foi útil?" (sim/não). Ainda não existe no protótipo.                 |
| Transparência e controlo sobre a IA | Cada classificação mostra a referência legal e a resposta em que se baseou; o utilizador pode reavaliar ou não usar a análise. |

# 8. Riscos

| **ID** | **Risco**                                             | **Probabilidade** | **Impacto** | **Mitigação**                                                 |
|--------|-------------------------------------------------------|-------------------|-------------|---------------------------------------------------------------|
| R01    | Exposição de dados pessoais à IAG (AP1)               | Alta              | Alto        | Mascaramento com confirmação                                  |
| R02    | Classificação errada por respostas vagas (AP1)        | Alta              | Médio       | Amarelo com o que confirmar (ou sem fundamento) e reavaliação |
| R03    | Decisão errada por confiar demais no resultado (AP1)  | Média             | Alto        | Aviso legal em todos os resultados                            |
| R06    | Respostas manipuladas por prompt injection (AP2)      | Média             | Alto        | Texto como dados e saída validada                             |
| R07    | Custos e indisponibilidade por pedidos em massa (AP2) | Média             | Alto        | Limite de pedidos por minuto                                  |
| R08    | Uso indevido da chave da IAG (AP2)                    | Média             | Alto        | Chave só no servidor                                          |

*A análise completa (R01 a R09) está no documento de Requisitos Não Funcionais.*

# 9. Critérios de aceitação e validação

- Auditoria: dado que o utilizador respondeu a todas as perguntas, quando termina a entrevista, então vê em menos de 30 s o relatório com nível, explicação, referência legal e aviso.

- Sem fundamento: dado que a base legal não cobre uma cláusula, quando o relatório é gerado, então a cláusula aparece como "Sem fundamento suficiente", sem cor.

- Privacidade: dado que uma resposta tem um NIF, quando é enviada, então o sistema mostra o texto mascarado e só o envia após confirmação.

- Minuta: dado que há cláusulas selecionadas, quando o utilizador gera a minuta, então recebe um texto editável que a app não envia.

**Validação:**

| **Método**                                   | **O que valida**                          |
|----------------------------------------------|-------------------------------------------|
| Testes de aceitação no protótipo (T01 a T29) | Requisitos funcionais e regras de negócio |
| Teste de usabilidade com 5 participantes     | NFR-02, NFR-03 e princípios de UX         |
| Teste com 20 respostas com dados pessoais    | NFR-05                                    |
| Revisão de código                            | NFR-08, NFR-09                            |
| Painel de 3 senhorios ou agentes             | NFR-22                                    |

# 10. Questões em aberto e propostas de resolução

| **Questão**                                                | **Proposta**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
|------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Fonte, formato e atualização da base legal                 | Usar a legislação consolidada publicada no Diário da República (regime do arrendamento urbano e Código do Trabalho). Guardar um extrato por artigo, com identificador, tipo de contrato, texto, data de versão e ligação à fonte. A curadoria é feita pela equipa e revista por um jurista parceiro (por exemplo, de uma faculdade de Direito ou associação de estudantes). A revisão é semestral (NFR-14) ou quando houver alteração legislativa, e cada relatório regista a versão da base legal usada. |
| Tratamento de dados exigido pelo RGPD além do mascaramento | Acordo de tratamento de dados com o fornecedor da IAG, com servidores na UE e sem retenção nem uso dos pedidos para treino. Aviso de privacidade no primeiro uso. Deteção também de nomes próprios, para proteger terceiros (senhorio, empregador). Avaliação de impacto simplificada, por haver IA e informação contratual. Os relatórios locais podem ser eliminados a qualquer momento (RF14.2).                                                                                                       |
| Modelo de IAG a usar e custo por auditoria                 | Decidido na implementação: Gemini 3.5 Flash-Lite, com o nome do modelo fixo (nunca um alias "-latest"). O Gemini 3.8 Flash foi testado e rejeitado por indisponibilidade por sobrecarga. Custo por auditoria = cerca de 13 pedidos (12 perguntas e o relatório) × tokens por pedido × preço do modelo. A chamada à IAG está isolada na API ByMyself, o que permite trocar de fornecedor.                                                                                                                  |

O limite de 12 perguntas por entrevista fica decidido (NFR-06).
