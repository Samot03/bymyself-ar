import { SensitiveDataCheckResult } from '../types';

/**
 * RF16.2, DC-06: detects NIF, IBAN and email on the device and replaces each with *** before anything is sent.
 * - IBAN: any country (2 letters, 2 check digits, then groups of up to 4 letters or digits), and Portuguese
 *   IBANs (PT and 23 digits) in any grouping. Groups may be separated by a space, dot or hyphen.
 * - Email: name@domain.tld, including accented letters.
 * - NIF: 9 digits, together or as 3 groups of 3 (space, dot or hyphen), with or without the PT prefix, also
 *   when glued to a word. Other 9-digit numbers (e.g. phones) are masked too, on purpose.
 * Not detected: text written to avoid detection (e.g. "nome (arroba) dominio") and names of people.
 */
// First alternative: a Portuguese IBAN is exactly 23 digits after "PT", however they are grouped.
// Second: after the first group (which may be a letter-only bank code, e.g. GB29 NWBK ...), every group must
// contain a digit, so a word that follows the IBAN ("... 1332 casa") is not swallowed.
const IBAN =
  /(?<![A-Z0-9])PT(?:[ .-]?\d){23}(?!\d)|\b[A-Z]{2}\d{2}[ .-]?[A-Z0-9]{4}(?:[ .-]?(?=[A-Z]{0,3}\d)[A-Z0-9]{4}){1,6}(?:[ .-]?(?=[A-Z]{0,3}\d)[A-Z0-9]{1,4})?\b/gi;
const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}(?![\p{L}\p{N}])/gu;
// Digit boundaries instead of word boundaries, so "nif123456789" is found and longer numbers are left alone.
const NIF = /(?:(?<![A-Z])PT[ .-]?)?(?<!\d)\d{3}[ .-]?\d{3}[ .-]?\d{3}(?!\d)/gi;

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
