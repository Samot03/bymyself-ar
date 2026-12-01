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
  // NFR-05: the written formats found unmasked in the Phase III check of 20 answers
  it.each([
    ['O contribuinte é 123456789.', 'O contribuinte é ***.'],
    ['NIF 123 456 789 do senhorio.', 'NIF *** do senhorio.'],
    ['NIF: 123456789, renda 500.', 'NIF: ***, renda 500.'],
    ['O NIF é PT123456789.', 'O NIF é ***.'],
    ['NIF PT 123 456 789', 'NIF ***'],
    ['contribuinte 123.456.789', 'contribuinte ***'],
    ['contribuinte 123-456-789', 'contribuinte ***'],
    ['nif123456789', 'nif***'],
    ['Pago para PT50000201231234567890154.', 'Pago para ***.'],
    ['IBAN PT50 0002 0123 1234 5678 9015 4', 'IBAN ***'],
    ['iban pt50 0002 0123 1234 5678 9015 4', 'iban ***'],
    ['PT50.0002.0123.12345678901.54', '***'],
    ['IBAN: PT50 0002 0123 12345678901 54', 'IBAN: ***'],
    ['ES91 2100 0418 4502 0005 1332 é a conta', '*** é a conta'],
    ['IBAN:PT50-0002-0123-1234-5678-9015-4', 'IBAN:***'],
    ['DE89.3704.0044.0532.0130.00 ok', '*** ok'],
    ['Escreve para teste@exemplo.pt.', 'Escreve para ***.'],
    ['o mail e joao.silva+casa@mail.exemplo.com', 'o mail e ***'],
    ['TESTE@EXEMPLO.PT', '***'],
    ['joão@exemplo.pt', '***'],
    ['teste@exemplo.pt, e o outro: a_b-c@dominio.co.uk', '***, e o outro: ***'],
  ])('masks "%s"', (texto, esperado) => {
    expect(checkAndMaskSensitiveData(texto).maskedText).toBe(esperado);
  });
  it.each([
    'A renda é de 500 euros, paga até ao dia 8.',
    'Artigo 1076.º do Código Civil, Lei n.º 7/2009.',
    'Assinado em 2026-11-30 por 12 meses.',
    'A caução é de 1.500,00 euros e a renda de 750.50.',
    'Referência 12345678 (8 dígitos) e processo 1234567890.',
    'São 45 horas por semana e 180 dias de período experimental.',
  ])('does not mask "%s"', (texto) => {
    expect(checkAndMaskSensitiveData(texto)).toEqual({ hasSensitiveData: false, maskedText: texto, detectedTypes: [] });
  });
  it('leaves ordinary text alone', () => {
    expect(checkAndMaskSensitiveData('Pediram 3 rendas de caução e 2 de adiantamento.')).toEqual({
      hasSensitiveData: false,
      maskedText: 'Pediram 3 rendas de caução e 2 de adiantamento.',
      detectedTypes: [],
    });
  });
});
