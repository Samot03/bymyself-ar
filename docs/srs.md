# Especificação de Requisitos de Software (SRS)

ByMyself · Fase III — Aula 09

Pedro Amorim (a2022157609) e Tomás Lopes (a2021117623)

# 1. Requisitos Funcionais (RF)

| **ID** | **Nome do Requisito**       | **Descrição Detalhada**                                                                                                                             | **Prioridade (MVP)** | **Caso de Uso**  |
|--------|-----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|----------------------|------------------|
| RF01   | Seleção do tipo de contrato | O sistema deve permitir selecionar o tipo de contrato (trabalho ou arrendamento) antes de iniciar qualquer análise.                                 | Alta                 | UC-002           |
| RF02   | Entrevista dinâmica         | O sistema deve conduzir uma entrevista em que a IAG formula perguntas adaptadas ao tipo de contrato e às respostas anteriores.                      | Alta                 | UC-003           |
| RF03.1 | Resposta em texto livre     | O utilizador deve poder responder às perguntas em texto livre.                                                                                      | Alta                 | UC-003           |
| RF03.2 | Pedido de explicação        | O utilizador deve poder indicar que não compreende uma pergunta e obter uma explicação.                                                             | Alta                 | UC-003           |
| RF04   | Nível de risco              | O sistema deve gerar um relatório de risco com o nível (verde, amarelo ou vermelho) de cada cláusula fundamentada.                                  | Alta                 | UC-004           |
| RF05   | Explicação simples          | O relatório deve apresentar, por cláusula, uma explicação em linguagem simples.                                                                     | Alta                 | UC-004           |
| RF06   | Referência legal            | O relatório deve apresentar, por cláusula classificada com nível (verde, amarelo ou vermelho), a referência legal em que a classificação se baseia. | Alta                 | UC-004           |
| RF07   | Sem fundamento suficiente   | Se a base legal não suportar uma classificação, o sistema deve indicar "sem fundamento suficiente" em vez de classificar.                           | Alta                 | UC-004           |
| RF08   | Descrição de base           | O relatório deve mostrar a descrição do utilizador (mascarada) em que cada classificação se baseou.                                                 | Média                | UC-004           |
| RF09.1 | Reavaliação de cláusula     | O utilizador deve poder pedir a reavaliação de uma cláusula com informação adicional (mascarada).                                                   | Média                | UC-004           |
| RF09.2 | Rejeição da análise         | O utilizador deve poder optar por não usar a análise de uma cláusula.                                                                               | Média                | UC-004           |
| RF10   | Tradução de cláusula        | O sistema deve traduzir uma cláusula isolada, indicando o nível de risco, a explicação simples e uma possível resolução.                            | Média                | UC-005           |
| RF11.1 | Seleção de cláusulas        | O utilizador deve poder selecionar as cláusulas do relatório elegíveis (vermelhas ou amarelas e não marcadas "não usar") a incluir na minuta.       | Média                | UC-006           |
| RF11.2 | Formato da minuta           | O utilizador deve poder escolher o formato da minuta (email ou mensagem).                                                                           | Média                | UC-006           |
| RF12.1 | Geração da minuta           | O sistema deve gerar uma minuta que peça a alteração das cláusulas selecionadas, sem a guardar no dispositivo.                                      | Média                | UC-006           |
| RF12.2 | Edição da minuta            | O utilizador deve poder editar a minuta gerada, sem a guardar no dispositivo.                                                                       | Média                | UC-006           |
| RF12.3 | Cópia da minuta             | O utilizador deve poder copiar a minuta para a enviar por si.                                                                                       | Média                | UC-006           |
| RF13   | Gravação local              | O sistema deve guardar o relatório localmente no dispositivo, sem conta de utilizador.                                                              | Média                | UC-004           |
| RF14.1 | Consulta de relatórios      | O utilizador deve poder consultar os relatórios guardados.                                                                                          | Média                | UC-007           |
| RF14.2 | Eliminação de relatórios    | O utilizador deve poder eliminar um relatório guardado.                                                                                             | Média                | UC-007           |
| RF15.1 | Indicador de progresso      | O sistema deve mostrar um indicador de progresso enquanto a IAG processa um pedido.                                                                 | Alta                 | UC-003 a 006     |
| RF15.2 | Repetição após falha        | O sistema deve permitir repetir um pedido à IAG que falhou.                                                                                         | Alta                 | UC-003 a 006     |
| RF16.1 | Aviso de dados pessoais     | O sistema deve avisar o utilizador para não incluir dados pessoais.                                                                                 | Média                | UC-002, 003, 005 |
| RF16.2 | Mascaramento de dados       | O sistema deve mascarar NIF, IBAN e email antes do envio à IAG.                                                                                     | Média                | UC-003, 004, 005 |
| RF16.3 | Confirmação do texto        | O sistema deve mostrar o texto mascarado e enviá-lo só após confirmação.                                                                            | Média                | UC-003, 004, 005 |

# 2. Requisitos Não Funcionais (RNF)

| **ID** | **Categoria**           | **Descrição**                                                                                                | **Métrica / Critério de Medição**                             |
|--------|-------------------------|--------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------|
| RNF01  | Desempenho              | Cada pergunta é apresentada em menos de 15 s e o relatório em menos de 30 s após a última resposta.          | 95% dos pedidos dentro do tempo, em ligação 4G                |
| RNF02  | Disponibilidade         | A consulta de relatórios guardados funciona sem ligação à internet.                                          | 100% dos relatórios abrem em modo de avião                    |
| RNF03  | Privacidade / Segurança | Sem conta de utilizador, relatório só no dispositivo, minuta não guardada e comunicações com a IAG cifradas. | 0 dados do utilizador no servidor; 100% dos pedidos em HTTPS  |
| RNF04  | Usabilidade             | Linguagem simples em português europeu, com perguntas curtas e exemplos.                                     | 100% das perguntas com 30 palavras ou menos                   |
| RNF05  | Acessibilidade          | O nível de risco é indicado por cor e por ícone ou texto.                                                    | 100% dos níveis com ícone e texto                             |
| RNF06  | Fiabilidade             | Toda a classificação com nível (verde, amarelo ou vermelho) cita uma referência da base legal.               | 100% das classificações com referência existente              |
| RNF07  | Transparência           | Aviso visível de que o resultado é informativo e gerado por IA.                                              | 100% dos ecrãs de resultado com aviso                         |
| RNF08  | Custos                  | Limites ao tamanho das respostas e ao número de perguntas.                                                   | ≤ 12 perguntas por entrevista; ≤ 1000 caracteres por resposta |

# 3. Critérios de Aceitação (Formato BDD - Given/When/Then)

**RF04 - Nível de risco**

*Cenário 1: Sucesso na geração do relatório  
*Dado que o utilizador escolheu arrendamento e respondeu a todas as perguntas;  
Quando termina a entrevista;  
Então o sistema apresenta em menos de 30 s o relatório, com nível, explicação e referência legal por cláusula e o aviso "Este relatório é informativo e não substitui aconselhamento jurídico".

*Cenário 2: IAG indisponível  
*Dado que o utilizador terminou a entrevista;  
Quando a IAG não responde em 20 s;  
Então o sistema mostra uma mensagem de erro e a opção "Tentar novamente", sem perder as respostas.

**RF07 - Sem fundamento suficiente**

*Cenário 1: Cláusula sem base legal  
*Dado que o utilizador descreveu uma cláusula que a base legal não cobre;  
Quando o relatório é gerado;  
Então a cláusula aparece como "Sem fundamento suficiente", sem nível de cor e sem referência legal.

**RF09.1 - Reavaliação de cláusula**

*Cenário 1: Reavaliação com nova informação  
*Dado que a caução está a vermelho com base em "3 rendas";  
Quando o utilizador acrescenta "o senhorio aceitou 2 rendas" e pede a reavaliação;  
Então a cláusula passa a verde no mesmo relatório.

**RF16.3 - Confirmação do texto**

*Cenário 1: NIF na resposta  
*Dado que o utilizador escreve uma resposta com um NIF;  
Quando envia a resposta;  
Então o sistema mostra o texto com o NIF substituído por asteriscos e só o envia depois da confirmação.

# 4. Especificação de Requisitos da Inteligência Artificial Generativa (IAG)

**4.1 Dados Enviados ao Modelo (Payload/Contexto):  
**Tipo de contrato, respostas do utilizador já mascaradas e extratos da base legal com identificador. Na tradução, o texto da cláusula mascarado. Na minuta, as cláusulas selecionadas (nível vermelho ou amarelo, explicação, referência) e o formato. Nunca é enviado o contrato nem dados que identifiquem o utilizador.

**4.2 Validação dos Resultados Esperados:  
**A resposta deve ser recebida em formato JSON estruturado (Cláusula, Nível, Explicação, Referência). O nível tem de ser verde, amarelo, vermelho ou sem fundamento, e a referência tem de existir na base legal para os níveis verde, amarelo e vermelho. A estrutura é validada antes da apresentação na interface.

**4.3 Tratamento de Exceções, Falhas e Alucinações:  
**Em caso de timeout (\> 20 s) ou erro, o sistema interrompe a chamada e mostra a opção "Tentar novamente", mantendo as respostas. Se a resposta vier em formato inválido, é pedida uma nova geração. Se a referência legal não existir na base legal (alucinação), a cláusula é apresentada como "sem fundamento suficiente".

# 5. Diagramas de Sequência

<img src="media/srs/media/image1.png" style="width:6.3in;height:4.50347in" />

*Figura 1. DS1: tipo de contrato e primeira pergunta (UC-002, UC-003)*

<img src="media/srs/media/image2.png" style="width:5.58392in;height:8in" />

*Figura 2. DS2: entrevista, mascaramento, explicação, falha, limite e abandono (UC-003)*

*Alteração após o teste de usabilidade (U1): quando a IAG indica informação suficiente com menos de 12 respostas, a aplicação pergunta "Há mais alguma cláusula que queiras incluir?" (Sim/Não). "Sim" continua a entrevista; "Não" gera o relatório.*

<img src="media/srs/media/image3.png" style="width:6.3in;height:4.17057in" />

*Figura 3. DS3: relatório, validação e falha na gravação (UC-004)*

<img src="media/srs/media/image4.png" style="width:6.3in;height:5.05217in" />

*Figura 4. DS4: reavaliação e rejeição da análise (UC-004)*

<img src="media/srs/media/image5.png" style="width:6.3in;height:6.22008in" />

*Figura 5. DS5: tradução, recusa e falha (UC-005)*

<img src="media/srs/media/image6.png" style="width:6.3in;height:5.21294in" />

*Figura 6. DS6: minuta (UC-006)*

<img src="media/srs/media/image7.png" style="width:6.3in;height:7.02427in" />

*Figura 7. DS7: consulta e eliminação, sem ligação (UC-007)*

# 6. Interface com o Utilizador

Ecrãs da versão final do protótipo funcional, com os requisitos que implementam.

| <img src="media/srs/media/image8.jpg" style="width:1.9in;height:4.06512in" /> | <img src="media/srs/media/image9.jpg" style="width:1.9in;height:4.06512in" /> | <img src="media/srs/media/image10.jpg" style="width:1.9in;height:4.06134in" /> |
|-------------------------------------------------------------------------------|-------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| *Figura 8. E01: início*                                                       | *Figura 9. E04: confirmação do texto mascarado (RF16.2, RF16.3)*              | *Figura 10. E04: falha da IAG com respostas guardadas (RF15.2)*                |

| <img src="media/srs/media/image11.jpg" style="width:1.9in;height:4.06134in" /> | <img src="media/srs/media/image12.jpg" style="width:1.9in;height:4.06134in" /> | <img src="media/srs/media/image13.jpg" style="width:1.9in;height:4.06134in" /> |
|--------------------------------------------------------------------------------|--------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| *Figura 11. E06: relatório de risco (RF04 a RF08)*                             | *Figura 12. E08: só cláusulas vermelhas e amarelas entram na minuta (RF11.1)*  | *Figura 13. E09: minuta editável, sem envio (RF12.2, RF12.3)*                  |

# 7. Outras Interfaces

| **Interface** | **Descrição**                                                                                                                 |
|---------------|-------------------------------------------------------------------------------------------------------------------------------|
| Hardware      | Smartphone Android ou iOS.                                                                                                    |
| Software      | API ByMyself (REST/JSON), que consulta a base legal e chama a API IAG; armazenamento local do dispositivo para os relatórios. |
| Comunicações  | HTTPS (TLS 1.2 ou superior) entre a app, a API ByMyself e a API IAG.                                                          |
