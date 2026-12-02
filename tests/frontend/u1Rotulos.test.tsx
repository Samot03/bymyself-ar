// @vitest-environment jsdom
// Presentation fixes: U1 "more clauses?" question, E01 privacy text, one label per level on every screen.
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { PERGUNTA_MAIS_CLAUSULAS } from '../../src/components/ScreenE04InterviewChat';
import { ScreenE01Home } from '../../src/components/ScreenE01Home';
import { ScreenE06RiskReport } from '../../src/components/ScreenE06RiskReport';
import { ScreenE07ClauseDetail } from '../../src/components/ScreenE07ClauseDetail';
import { ScreenE10MyReports } from '../../src/components/ScreenE10MyReports';
import { ScreenTranslateClause } from '../../src/components/ScreenTranslateClause';
import { fecharBD } from '../../src/storage/db';
import type { Clause, ContractReport } from '../../src/types';
import { apiFalsa, fim, pergunta, relatorio, REF_1076, type RespostaFalsa } from './apiFalsa';

beforeEach(async () => {
  await fecharBD();
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
  Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// ---------------------------------------------------------------- U1
async function entrevista(rotas: Record<string, RespostaFalsa[]>) {
  const api = apiFalsa(rotas);
  const u = userEvent.setup();
  render(<App />);
  await u.click(screen.getByRole('button', { name: /Iniciar nova análise/ }));
  await u.click(screen.getByRole('button', { name: /Arrendamento de Habitação/ }));
  await u.click(screen.getByRole('button', { name: /Continuar/ }));
  await u.click(screen.getByRole('button', { name: /Compreendi, iniciar entrevista/ }));
  return { ...api, u };
}

async function responder(u: ReturnType<typeof userEvent.setup>, texto: string) {
  const campo = await screen.findByRole('textbox', { name: 'A tua resposta' });
  await waitFor(() => expect((campo as HTMLInputElement).disabled).toBe(false));
  await u.type(campo, texto);
  await u.click(screen.getByRole('button', { name: 'Enviar resposta' }));
}

const relatorioUm = { body: { clausulas: [relatorio.body.clausulas[0]] } };

describe('U1: "Há mais alguma cláusula que queiras incluir?" before the report', () => {
  it('asks the question with only "Sim" and "Não" (no free text); "Não" generates the report', async () => {
    const { u, chamadas } = await entrevista({
      'entrevista/pergunta': [pergunta('Antecipação de rendas', 'Quantas rendas pediram adiantadas?'), fim],
      relatorio: [relatorioUm],
    });
    await responder(u, '4 rendas');

    expect(await screen.findByText(PERGUNTA_MAIS_CLAUSULAS)).toBeTruthy();
    const grupo = screen.getByRole('group', { name: PERGUNTA_MAIS_CLAUSULAS });
    expect(within(grupo).getAllByRole('button').map((b) => b.textContent)).toEqual(['Sim', 'Não']);
    expect(screen.queryByRole('textbox', { name: 'A tua resposta' })).toBeNull(); // no free text
    expect(chamadas.some((c) => c.rota === 'relatorio')).toBe(false); // not yet

    await u.click(within(grupo).getByRole('button', { name: 'Não' }));
    expect(await screen.findByText('Relatório de Risco do Contrato')).toBeTruthy();
    expect(chamadas.filter((c) => c.rota === 'entrevista/pergunta').every((c) => !('continuar' in c.corpo))).toBe(true);
  });

  it('"Sim" continues the interview with continuar=true, and asks again when the AI has enough again', async () => {
    const { u, chamadas } = await entrevista({
      'entrevista/pergunta': [pergunta('Antecipação de rendas', 'Quantas rendas pediram adiantadas?'), fim, pergunta('Obras', 'Quem paga as obras?'), fim],
      relatorio: [{ body: { clausulas: [relatorio.body.clausulas[0], { ...relatorio.body.clausulas[0], titulo: 'Obras' }] } }],
    });
    await responder(u, '4 rendas');
    await u.click(await screen.findByRole('button', { name: 'Sim' }));

    expect(await screen.findByText('Quem paga as obras?')).toBeTruthy();
    expect(screen.getByText('Pergunta 2 de 12')).toBeTruthy();
    const pedidos = chamadas.filter((c) => c.rota === 'entrevista/pergunta');
    expect(pedidos[2].corpo).toMatchObject({ continuar: true, respostas: [{ clausula: 'Antecipação de rendas', resposta: '4 rendas' }] });

    await responder(u, 'O inquilino');
    expect(await screen.findAllByText(PERGUNTA_MAIS_CLAUSULAS)).toHaveLength(2); // asked again
    await u.click(screen.getByRole('button', { name: 'Não' }));
    expect(await screen.findByText('Relatório de Risco do Contrato')).toBeTruthy();
    expect(chamadas.find((c) => c.rota === 'relatorio')!.corpo.clausulas).toHaveLength(2);
  });

  it('"Tentar novamente" after "Sim" repeats the request with continuar=true (RF15.2)', async () => {
    const { u, chamadas } = await entrevista({
      'entrevista/pergunta': [pergunta('Caução', 'Quanto de caução?'), fim, { status: 503, body: {} }, pergunta('Obras', 'Quem paga as obras?')],
    });
    await responder(u, '2 rendas');
    await u.click(await screen.findByRole('button', { name: 'Sim' }));
    await u.click(await screen.findByRole('button', { name: /Tentar novamente/ }));
    expect(await screen.findByText('Quem paga as obras?')).toBeTruthy();
    const pedidos = chamadas.filter((c) => c.rota === 'entrevista/pergunta');
    expect(pedidos[3].corpo).toEqual(pedidos[2].corpo);
    expect(pedidos[3].corpo.continuar).toBe(true);
  });

  it('at 12 answers the report is generated without asking (RNF08, NFR-06)', async () => {
    const perguntas = Array.from({ length: 12 }, (_, i) => pergunta(`Cláusula ${i + 1}`, `Pergunta ${i + 1}?`));
    const { u, chamadas } = await entrevista({
      'entrevista/pergunta': perguntas,
      relatorio: [{ body: { clausulas: Array.from({ length: 12 }, (_, i) => ({ ...relatorio.body.clausulas[0], titulo: `Cláusula ${i + 1}` })) } }],
    });
    for (let i = 1; i <= 12; i++) {
      await screen.findByText(`Pergunta ${i}?`);
      await responder(u, `Resposta ${i}`);
    }
    expect(await screen.findByText('Relatório de Risco do Contrato')).toBeTruthy();
    expect(screen.queryByText(PERGUNTA_MAIS_CLAUSULAS)).toBeNull();
    expect(chamadas.filter((c) => c.rota === 'entrevista/pergunta')).toHaveLength(12); // no 13th request
  });
});

// ---------------------------------------------------------------- E01
describe('E01 privacy text', () => {
  it('says "Sem conta e guardado só no teu telemóvel" and no longer claims "100% Privado"', () => {
    render(<ScreenE01Home savedCount={0} onStartNew={() => {}} onViewSaved={() => {}} onTranslateClause={() => {}} />);
    expect(screen.getByText('Sem conta e guardado só no teu telemóvel.')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/100%\s*Privad/i);
  });
});

// ---------------------------------------------------------------- one label per level
const clausula = (id: string, nivel: Clause['riskLevel']): Clause => ({
  id,
  orderNumber: 1,
  title: `Cláusula ${nivel}`,
  userResponse: 'x',
  baseAnswers: [{ pergunta: 'p', resposta: 'x' }],
  riskLevel: nivel,
  riskLabel: '',
  explanation: 'Explicação.',
  legalReference: 'Ref',
  reference: nivel === 'sem_fundamento' ? null : REF_1076,
  reevaluationSuggestions: [],
  excluded: false,
});
const relatorioGuardado: ContractReport = {
  id: 'r1',
  contractType: 'arrendamento',
  title: 'Contrato de Arrendamento Habitacional',
  startDate: '2026-12-01T10:00:00.000Z',
  clauses: [clausula('c1', 'vermelho'), clausula('c2', 'amarelo')],
};

describe('The same label for red (and yellow) on every screen', () => {
  const nada = () => {};

  it('E06: badges and summary', () => {
    render(<ScreenE06RiskReport report={relatorioGuardado} onSelectClauseForDetail={nada} onProceedToDraft={nada} onGoHome={nada} />);
    expect(screen.getByText('Vermelho: Muito grave')).toBeTruthy();
    expect(screen.getByText('Amarelo: Problema leve')).toBeTruthy();
    expect(screen.getByText('Muito grave')).toBeTruthy(); // summary card
    expect(screen.getByText('Problema leve')).toBeTruthy();
  });

  it('E07: badges', () => {
    const { unmount } = render(<ScreenE07ClauseDetail clause={clausula('c1', 'vermelho')} contractType="arrendamento" onBack={nada} onUpdateClause={nada} />);
    expect(screen.getByText('Vermelho: Muito grave')).toBeTruthy();
    unmount();
    render(<ScreenE07ClauseDetail clause={clausula('c2', 'amarelo')} contractType="arrendamento" onBack={nada} onUpdateClause={nada} />);
    expect(screen.getByText('Amarelo: Problema leve')).toBeTruthy();
  });

  it('E10: counters', () => {
    render(<ScreenE10MyReports reports={[relatorioGuardado]} onOpenReport={nada} onDeleteReport={nada} onStartNew={nada} onBackToHome={nada} />);
    expect(screen.getByText(/Muito grave: 1/)).toBeTruthy();
    expect(screen.getByText(/Problema leve: 1/)).toBeTruthy();
  });

  it('E11: badge', async () => {
    apiFalsa({
      traducao: [{ body: { recusado: false, nivel: 'vermelho', explicacao: 'x', referencia: REF_1076, resolucao: 'y' } }],
    });
    const u = userEvent.setup();
    render(<ScreenTranslateClause onBack={nada} />);
    await u.click(screen.getByRole('button', { name: /Arrendamento/ }));
    await u.type(screen.getByLabelText(/Cola o texto da cláusula/), 'Quatro rendas adiantadas.');
    await u.click(screen.getByRole('button', { name: /Traduzir Cláusula/ }));
    expect(await screen.findByText('Vermelho: Muito grave')).toBeTruthy();
  });

  it('no screen uses the old red or yellow wording', () => {
    const { container } = render(
      <>
        <ScreenE06RiskReport report={relatorioGuardado} onSelectClauseForDetail={nada} onProceedToDraft={nada} onGoHome={nada} />
        <ScreenE07ClauseDetail clause={clausula('c1', 'vermelho')} contractType="arrendamento" onBack={nada} onUpdateClause={nada} />
        <ScreenE10MyReports reports={[relatorioGuardado]} onOpenReport={nada} onDeleteReport={nada} onStartNew={nada} onBackToHome={nada} />
      </>,
    );
    expect(container.textContent).not.toMatch(/Risco Grave|Problema Leve|\b1 grave\b|\b1 leve\b/);
  });
});
