# Casos de uso, regras de negócio e critérios de aceitação

ByMyself · Fase III · versão consolidada do relatório final (secções 2.3 a 2.7).

## 1. Regras de negócio

| **ID** | **Regra**                                                                                                                                                               |
|--------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| RN01   | Se a entrevista termina com informação suficiente, o relatório é sempre gerado.                                                                                         |
| RN02   | O sistema não guarda dados identificativos do utilizador. O relatório fica apenas no dispositivo.                                                                       |
| RN03   | O utilizador indica sempre o tipo de contrato antes de iniciar qualquer processo.                                                                                       |
| RN04   | A análise baseia-se exclusivamente na legislação carregada. Nenhuma classificação é apresentada sem referência legal válida.                                            |
| RN05   | O relatório é informativo e não substitui aconselhamento jurídico.                                                                                                      |
| RN06   | O nível de risco tem três valores: verde (seguro), amarelo (problema leve ou informação por confirmar) e vermelho (muito grave).                                        |
| RN07   | Uma auditoria abandonada não é guardada. Uma análise marcada "não usar" fica guardada com essa marca, não conta no relatório nem entra na minuta, e pode ser reativada. |

As regras de integridade dos dados (RD-01 a RD-08) estão em domain-model.md. Na interface, o amarelo aparece ainda com o texto "Problema leve".

## 2. Catálogo de exceções

| **ID** | **Situação**                                            | **Resposta do sistema**                                                                                                               |
|--------|---------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------|
| FE1    | Dados insuficientes ("não sei" ou descrição incompleta) | Se um artigo trata o assunto, amarelo com o que confirmar; se nenhum trata, "sem fundamento suficiente". O utilizador pode reavaliar. |
| FE2    | Sem ligação à internet                                  | Avisa, mantém as respostas e permite repetir. Os relatórios guardados continuam disponíveis.                                          |
| FE3    | Falha ou demora da IAG (mais de 20 s)                   | Indicador de progresso, depois erro e "Tentar novamente". Não mostra resultados incompletos.                                          |
| FE4    | Abandono a meio                                         | Pede confirmação, descarta o estado, nada é guardado.                                                                                 |
| FE5    | Resposta duvidosa ou contestada                         | Mostra a descrição usada e a referência; permite reavaliar ou não usar.                                                               |
| FE6    | Tipo de contrato não suportado                          | Não ocorre: só são oferecidos os dois tipos suportados.                                                                               |
| FE7    | Base legal indisponível                                 | Não ocorre em execução: a base é incluída no servidor.                                                                                |
| FE8    | Limite de 12 perguntas atingido                         | A entrevista termina e gera o relatório. O aviso do que ficou por analisar não foi implementado.                                      |
| FE9    | Saída da IAG inválida                                   | Nova tentativa; se persistir, FE3. Classificação sem referência válida passa a "sem fundamento suficiente".                           |
| FE10   | Texto acima de 1000 caracteres                          | Recusa e pede para dividir o texto.                                                                                                   |
| FE11   | Nenhuma cláusula selecionada ou elegível para a minuta  | Geração desativada, com explicação.                                                                                                   |
| FE12   | Sem relatórios guardados                                | Mensagem e atalho para iniciar uma auditoria.                                                                                         |
| FE13   | Relatório guardado ilegível                             | Avisa e permite eliminar.                                                                                                             |

## 3. Diagrama de casos de uso

<img src="media/use-cases/media/image3.png" style="width:5.35444in;height:3.99001in" alt="Diagrama de casos de uso do MVP" />

Figura 3. Diagrama de casos de uso do MVP

UC-001 inclui UC-002, UC-003 e UC-004, passos obrigatórios da auditoria. UC-005 é independente e inclui UC-002. UC-006 estende UC-004, porque a minuta é opcional e exige um relatório. A reavaliação é um fluxo alternativo de UC-004.

## 4. Especificação dos casos de uso

### UC-001: Realizar auditoria de contrato

| **Campo**           | **Descrição**                                                                                                                                                                                                                                                                                                                                                       |
|---------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Atores e prioridade | Utilizador (principal); API de IAG (secundário). Essencial, uso ocasional.                                                                                                                                                                                                                                                                                          |
| Pré-condições       | Acesso à aplicação, contrato à mão, ligação à internet.                                                                                                                                                                                                                                                                                                             |
| Fluxo principal     | 1\. Inicia a auditoria. 2. UC-002. 3. UC-003; antes do relatório, o utilizador confirma que não há mais cláusulas a incluir e, se houver, a entrevista continua até 12 perguntas (teste de usabilidade U1). 4. UC-004. 5. O sistema apresenta e guarda o relatório. 6. O utilizador consulta o detalhe das cláusulas. Ponto de extensão EP1 após o passo 5: UC-006. |
| Alternativos        | FA1 reavaliar (UC-004). FA2 gerar minuta (UC-006).                                                                                                                                                                                                                                                                                                                  |
| Exceções e regras   | FE1 a FE5. RN01 a RN05.                                                                                                                                                                                                                                                                                                                                             |
| Pós-condições       | Sucesso: relatório apresentado e guardado localmente. Falha ou cancelamento: nada é guardado.                                                                                                                                                                                                                                                                       |
| Requisitos          | RF01 a RF09, RF13, RF15.                                                                                                                                                                                                                                                                                                                                            |
| Aceitação           | Só avança com tipo escolhido; relatório até 30 s após a última resposta; cancelar não guarda; falha de ligação não perde respostas.                                                                                                                                                                                                                                 |

### UC-002: Selecionar tipo de contrato

| **Campo**                     | **Descrição**                                                                                                                                   |
|-------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| Atores e prioridade           | Utilizador. Essencial.                                                                                                                          |
| Pré-condições e pós-condições | Aplicação aberta. O tipo fica definido para a sessão; nada é guardado.                                                                          |
| Fluxo principal               | 1\. O sistema apresenta arrendamento e trabalho, com descrição. 2. O utilizador escolhe. 3. O sistema devolve o controlo ao caso que o invocou. |
| Alternativos e exceções       | FA1 voltar atrás e alterar. FE6, FE7.                                                                                                           |
| Requisitos e regras           | RF01. RN03.                                                                                                                                     |
| Aceitação                     | Só tipos suportados; não avança sem escolha.                                                                                                    |

### UC-003: Realizar entrevista dinâmica

| **Campo**           | **Descrição**                                                                                                                                                                                                                                                                                                                                                                |
|---------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Atores e prioridade | Utilizador; API de IAG. Essencial.                                                                                                                                                                                                                                                                                                                                           |
| Pré-condições       | Tipo selecionado e ligação à internet.                                                                                                                                                                                                                                                                                                                                       |
| Fluxo principal     | 1\. Aviso para não incluir dados pessoais. 2. A API envia à IAG o tipo, os extratos do tipo e as respostas anteriores. 3. A IAG formula a pergunta. 4. O sistema apresenta-a, com progresso. 5. O utilizador responde. 6. O sistema mascara dados e pede confirmação se detetar algum. 7. A IAG decide se há informação suficiente; se não, repete. 8. A entrevista termina. |
| Alternativos        | FA1: o utilizador indica que não percebe e vê a explicação e o exemplo da pergunta.                                                                                                                                                                                                                                                                                          |
| Exceções e regras   | FE1 a FE4, FE8. RN01, RN02, RN04.                                                                                                                                                                                                                                                                                                                                            |
| Requisitos          | RF02, RF03, RF15, RF16.                                                                                                                                                                                                                                                                                                                                                      |
| Aceitação           | Primeira pergunta em menos de 15 s; perguntas adaptadas; no máximo 12.                                                                                                                                                                                                                                                                                                       |

### UC-004: Gerar relatório de risco

| **Campo**           | **Descrição**                                                                                                                                                                                                                                   |
|---------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Atores e prioridade | Utilizador; API de IAG. Essencial.                                                                                                                                                                                                              |
| Pré-condições       | Entrevista terminada.                                                                                                                                                                                                                           |
| Fluxo principal     | 1\. A API envia tipo, respostas mascaradas e extratos. 2. A IAG classifica, explica e cita. 3. A API valida formato, níveis e referências. 4. O sistema apresenta nível por cor, ícone e texto, com a descrição de base. 5. Guarda o relatório. |
| Alternativos        | FA1 reavaliar uma cláusula; o resultado substitui o anterior. FA2 não usar a análise de uma cláusula, ou eliminar o relatório. FA3 sem fundamento suficiente.                                                                                   |
| Exceções e regras   | FE2, FE3, FE5, FE9. RN01, RN02, RN04 a RN07.                                                                                                                                                                                                    |
| Requisitos          | RF04 a RF09, RF13, RF15.                                                                                                                                                                                                                        |
| Aceitação           | Cada cláusula com nível, explicação e referência, ou sem fundamento; aviso legal; disponível nos relatórios guardados.                                                                                                                          |

### UC-005: Traduzir cláusula

| **Campo**           | **Descrição**                                                                                                                                                                                                                        |
|---------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Atores e prioridade | Utilizador; API de IAG. Importante.                                                                                                                                                                                                  |
| Pré e pós-condições | Ligação à internet. O resultado é apresentado e não é guardado.                                                                                                                                                                      |
| Fluxo principal     | 1\. Abre a tradução. 2. UC-002. 3. Aviso e pedido do texto. 4. Escreve ou cola. 5. Mascaramento e confirmação. 6. Envio com os extratos. 7. A IAG devolve explicação, nível e resolução. 8. Validação e apresentação com referência. |
| Alternativos        | FA1 pedir outra tradução. Se o texto não for uma cláusula, o pedido é recusado.                                                                                                                                                      |
| Exceções e regras   | FE2, FE3, FE9, FE10. RN03 a RN06.                                                                                                                                                                                                    |
| Requisitos          | RF10, RF15, RF16.                                                                                                                                                                                                                    |
| Aceitação           | Resultado em menos de 15 s; explicação, nível, resolução e referência, ou sem fundamento.                                                                                                                                            |

### UC-006: Gerar minuta de comunicação

| **Campo**           | **Descrição**                                                                                                                                                                                                                |
|---------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Atores e prioridade | Utilizador; API de IAG. Importante.                                                                                                                                                                                          |
| Pré e pós-condições | Relatório apresentado. A minuta é editável e copiável; não é guardada nem enviada.                                                                                                                                           |
| Fluxo principal     | 1\. Seleciona cláusulas vermelhas ou amarelas não marcadas "não usar". 2. Escolhe email ou mensagem. 3. A API verifica níveis e referências. 4. A IAG redige em tom cordial. 5. A API valida. 6. O utilizador edita e copia. |
| Alternativos        | FA1 alterar a seleção e gerar de novo.                                                                                                                                                                                       |
| Exceções e regras   | FE2, FE3, FE9, FE11. RN04, RN05.                                                                                                                                                                                             |
| Requisitos          | RF11, RF12, RF15.                                                                                                                                                                                                            |
| Aceitação           | Só as cláusulas selecionadas, com referência; formato respeitado; a aplicação nunca envia.                                                                                                                                   |

### UC-007: Consultar relatórios guardados

| **Campo**               | **Descrição**                                                                                 |
|-------------------------|-----------------------------------------------------------------------------------------------|
| Atores e prioridade     | Utilizador. Importante.                                                                       |
| Pré e pós-condições     | Aplicação aberta, sem necessidade de ligação. O relatório é apresentado ou eliminado.         |
| Fluxo principal         | 1\. Abre os relatórios. 2. Lista por data com contagem por nível. 3. Seleciona. 4. Apresenta. |
| Alternativos e exceções | FA1 eliminar após confirmação. FE12, FE13.                                                    |
| Requisitos e regras     | RF13, RF14. RN02.                                                                             |
| Aceitação               | Funciona sem ligação; um relatório eliminado desaparece.                                      |

## 5. Critérios de aceitação em BDD

| **Requisito** | **Cenário (Dado, Quando, Então)**                                                                                                                                                  |
|---------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| RF04          | Dado que o utilizador escolheu arrendamento e respondeu à entrevista, quando ela termina, então vê em menos de 30 s o relatório com nível, explicação, referência e o aviso legal. |
| RF04          | Dado que a entrevista terminou, quando a IAG não responde em 20 s, então vê um erro e "Tentar novamente", sem perder respostas.                                                    |
| RF07          | Dado que descreveu uma cláusula que a base legal não cobre, quando o relatório é gerado, então a cláusula aparece "sem fundamento suficiente", sem cor e sem referência.           |
| RF09.1        | Dado que a caução está a vermelho por "3 rendas", quando acrescenta "o senhorio aceitou 2 rendas" e pede reavaliação, então a cláusula passa a verde no mesmo relatório.           |
| RF11.1        | Dado um relatório com cláusulas verdes e vermelhas, quando abre a minuta, então só as vermelhas e amarelas podem ser selecionadas.                                                 |
| RF16.3        | Dado que escreve uma resposta com um NIF, quando a envia, então vê o texto com asteriscos e só é enviado após confirmação.                                                         |

Para os restantes requisitos aplicam-se os critérios de aceitação do respetivo caso de uso.
