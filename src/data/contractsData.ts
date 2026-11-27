// Simulated draft text, still used by E08/E09 until /api/minuta is connected (UC-006).
import { Clause, ContractType } from '../types';

/**
 * Geração de minuta em formato Email ou Mensagem.
 */
export function generateDraftContent(
  contractType: ContractType,
  selectedClauses: Clause[],
  format: 'email' | 'mensagem'
): string {
  const clauseNegotiations: string[] = [];

  selectedClauses.forEach((c) => {
    if (c.id === 'c1' || c.title.toLowerCase().includes('caução')) {
      clauseNegotiations.push(
        '- Caução: Em relação ao montante de caução solicitado, gostaria de propor uma redução para um valor mais moderado, em linha com o recomendado pela base legal de demonstração.'
      );
    } else if (c.id === 'c2' || c.title.toLowerCase().includes('animais')) {
      clauseNegotiations.push(
        '- Animais de Estimação: Gostaria de propor a previsão de autorização para animais de companhia com posse responsável, assegurando o respeito pelo sossego do edifício, de acordo com o recomendado pela base legal de demonstração.'
      );
    } else if (c.id === 'c3' || c.title.toLowerCase().includes('obras')) {
      clauseNegotiations.push(
        '- Obras e Conservação: Solicito que fique clarificado no contrato que as obras de conservação estrutural cabem ao senhorio, ficando ao meu encargo apenas as pequenas reparações de uso diário, conforme recomendado pela base legal de demonstração.'
      );
    } else if (c.id === 'c5' || c.title.toLowerCase().includes('arrecadação')) {
      clauseNegotiations.push(
        '- Uso da Arrecadação: Para segurança e clareza de ambas as partes, gostaria que a utilização da arrecadação ficasse formalmente identificada e incluída no texto do contrato, conforme recomendado pela base legal de demonstração.'
      );
    } else {
      clauseNegotiations.push(
        `- ${c.title}: Proponho a revisão da cláusula para clarificar as condições e adequá-las ao equilíbrio mútuo das partes, segundo o recomendado pela base legal de demonstração.`
      );
    }
  });

  if (format === 'email') {
    return `Assunto: Proposta de Ajuste às Cláusulas do Contrato de Arrendamento

Exmo(a). Senhor(a),

Agradeço desde já a confiança e o envio da proposta para o arrendamento do imóvel, o qual é do meu maior interesse habitar.

Após leitura cuidada das condições propostas, gostaria de submeter à vossa consideração alguns pequenos ajustes contratuais, no intuito de assegurarmos um enquadramento equilibrado e em conformidade com as boas práticas recomendadas pela base legal de demonstração:

${clauseNegotiations.join('\n\n')}

Estou inteiramente disponível para esclarecer qualquer pormenor e proceder à assinatura do contrato com estas pequenas atualizações.

Com os melhores cumprimentos,
Tiago`;
  } else {
    return `Olá! Muito obrigado pela proposta de arrendamento do apartamento. Estou muito entusiasmado com a casa!

Revendo a minuta com calma, gostava de pedir apenas o vosso acordo para acertarmos estes pontos no texto final, de acordo com as boas práticas recomendadas pela base legal de demonstração:

${clauseNegotiations.join('\n\n')}

Acham que podemos afinar estas cláusulas antes de assinar? Muito obrigado pela compreensão e disponibilidade!`;
  }
}
