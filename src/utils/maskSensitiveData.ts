import { SensitiveDataCheckResult } from '../types';

/**
 * RF16.2, DC-06: detects NIF, IBAN and email on the device and replaces each with *** before anything is sent.
 * - IBAN: any country (2 letters, 2 check digits, then groups of up to 4 letters or digits, with or without spaces).
 * - Email: name@domain.tld.
 * - NIF: 9 digits, together or as 3 groups of 3. Other 9-digit numbers (e.g. phones) are masked too, on purpose.
 */
// After the first group (which may be a letter-only bank code, e.g. GB29 NWBK ...), every group must contain
// a digit, so a word that follows the IBAN ("... 1332 casa") is not swallowed.
const IBAN = /\b[A-Z]{2}\d{2} ?[A-Z0-9]{4}(?: ?(?=[A-Z]{0,3}\d)[A-Z0-9]{4}){1,6}(?: ?(?=[A-Z]{0,3}\d)[A-Z0-9]{1,4})?\b/gi;
const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const NIF = /\b\d{3} \d{3} \d{3}\b|\b\d{9}\b/g;

export const MASCARA = '***';

export function checkAndMaskSensitiveData(rawText: string): SensitiveDataCheckResult {
  let masked = rawText;
  const detectedTypes: string[] = [];
  for (const [tipo, regex] of [
    ['IBAN', IBAN],
    ['email', EMAIL],
    ['NIF', NIF],
  ] as const) {
    const substituido = masked.replace(regex, MASCARA);
    if (substituido !== masked) {
      detectedTypes.push(tipo);
      masked = substituido;
    }
  }
  return { hasSensitiveData: detectedTypes.length > 0, maskedText: masked, detectedTypes };
}
