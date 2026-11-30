// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { agruparPorClausula, ErroApi, LIMITE_CLIENTE_MS, pedirPergunta } from '../../src/api/client';
import { apiFalsa } from './apiFalsa';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('API client', () => {
  it('gives up after the 45 s client limit with the "Tentar novamente" message (decision E)', async () => {
    vi.useFakeTimers();
    apiFalsa({ 'entrevista/pergunta': ['pendurar'] });
    const pedido = pedirPergunta('trabalho', []);
    const verificacao = expect(pedido).rejects.toMatchObject({ tipo: 'iag' });
    await vi.advanceTimersByTimeAsync(LIMITE_CLIENTE_MS);
    await verificacao;
    expect(LIMITE_CLIENTE_MS).toBe(45_000);
  });

  it.each([
    [503, 'iag'],
    [429, 'limite'],
    [400, 'pedido'],
    [500, 'interno'],
  ])('maps HTTP %i to %s', async (status, tipo) => {
    apiFalsa({ 'entrevista/pergunta': [{ status, body: {} }] });
    const erro = await pedirPergunta('trabalho', []).catch((e) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro.tipo).toBe(tipo);
  });

  it('sends only the masked text, not the detected data types', async () => {
    const { chamadas } = apiFalsa({ 'entrevista/pergunta': [{ body: {} }] });
    await pedirPergunta('arrendamento', [{ clausula: 'C', pergunta: 'P', resposta: 'NIF ***', detectedDataTypes: ['NIF'] }]);
    expect(chamadas[0].corpo.respostas).toEqual([{ clausula: 'C', pergunta: 'P', resposta: 'NIF ***' }]);
  });

  it('groups answers by clause, ignoring case (SRS 5.3)', () => {
    expect(
      agruparPorClausula([
        { clausula: 'Caução', pergunta: 'a', resposta: '1' },
        { clausula: 'Obras', pergunta: 'b', resposta: '2' },
        { clausula: 'caução', pergunta: 'c', resposta: '3' },
      ]),
    ).toEqual([
      { clausula: 'Caução', respostas: [{ pergunta: 'a', resposta: '1' }, { pergunta: 'c', resposta: '3' }] },
      { clausula: 'Obras', respostas: [{ pergunta: 'b', resposta: '2' }] },
    ]);
  });
});
