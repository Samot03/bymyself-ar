import { SensitiveDataCheckResult } from '../types';

/**
 * RF16 / CA05: Deteção e mascaramento de NIF (9 dígitos), IBAN (PT50...) e e-mails.
 * Retorna se encontrou dados sensíveis, o texto mascarado com *** e os tipos detetados.
 */
export function checkAndMaskSensitiveData(rawText: string): SensitiveDataCheckResult {
  let masked = rawText;
  const detectedTypes: string[] = [];

  // 1. Deteção de IBAN Português (PT50...)
  // Exemplo: PT50 0002 0123 1234 5678 9015 5 ou PT50000201231234567890155
  const ibanRegex = /\bPT50(?:\s*[0-9A-Za-z]){21}\b/gi;
  if (ibanRegex.test(masked)) {
    detectedTypes.push('IBAN (PT50...)');
    masked = masked.replace(ibanRegex, 'PT50********************');
  }

  // 2. Deteção de Email
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/gi;
  if (emailRegex.test(masked)) {
    detectedTypes.push('Endereço de e-mail');
    masked = masked.replace(emailRegex, '***@***');
  }

  // 3. Deteção de NIF Português (9 dígitos)
  // Aceita 9 dígitos consecutivos ou separados por espaço (ex: 123 456 789 ou 123456789)
  const nifRegex = /\b\d{9}\b|\b\d{3}\s\d{3}\s\d{3}\b/g;
  if (nifRegex.test(masked)) {
    detectedTypes.push('NIF (9 dígitos)');
    masked = masked.replace(nifRegex, '***');
  }

  return {
    hasSensitiveData: detectedTypes.length > 0,
    maskedText: masked,
    detectedTypes,
  };
}
