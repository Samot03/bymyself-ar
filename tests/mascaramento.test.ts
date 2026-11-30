import { describe, expect, it } from 'vitest';
import { checkAndMaskSensitiveData } from '../src/utils/maskSensitiveData.ts';

describe('Client-side masking (RF16.2, DC-06)', () => {
  it('masks a NIF, together or in groups of 3', () => {
    expect(checkAndMaskSensitiveData('O meu NIF é 123456789.')).toEqual({
      hasSensitiveData: true,
      maskedText: 'O meu NIF é ***.',
      detectedTypes: ['NIF'],
    });
    expect(checkAndMaskSensitiveData('NIF 123 456 789').maskedText).toBe('NIF ***');
  });
  it('masks IBANs of any country, with or without spaces, without eating the next words', () => {
    expect(checkAndMaskSensitiveData('IBAN PT50 0002 0123 1234 5678 9015 5 para a renda').maskedText).toBe(
      'IBAN *** para a renda',
    );
    expect(checkAndMaskSensitiveData('PT50000201231234567890155').maskedText).toBe('***');
    expect(checkAndMaskSensitiveData('conta ES9121000418450200051332 casa').maskedText).toBe('conta *** casa');
    expect(checkAndMaskSensitiveData('DE89 3704 0044 0532 0130 00').maskedText).toBe('***');
    expect(checkAndMaskSensitiveData('GB29 NWBK 6016 1331 9268 19 ok').maskedText).toBe('*** ok');
  });
  it('masks an email', () => {
    expect(checkAndMaskSensitiveData('Escreve para joao.silva@exemplo.pt amanhã').maskedText).toBe('Escreve para *** amanhã');
  });
  it('masks several types at once and lists each type', () => {
    const r = checkAndMaskSensitiveData('NIF 123456789, IBAN PT50000201231234567890155, mail a@b.pt');
    expect(r.maskedText).toBe('NIF ***, IBAN ***, mail ***');
    expect(r.detectedTypes).toEqual(['IBAN', 'email', 'NIF']);
  });
  it('leaves ordinary text alone', () => {
    expect(checkAndMaskSensitiveData('Pediram 3 rendas de caução e 2 de adiantamento.')).toEqual({
      hasSensitiveData: false,
      maskedText: 'Pediram 3 rendas de caução e 2 de adiantamento.',
      detectedTypes: [],
    });
  });
});
