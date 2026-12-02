// @vitest-environment jsdom
// WCAG 2.2 AA keyboard behaviour (NFR-15) and AI-generated content labels (NFR-13, RNF07).
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { fecharBD } from '../../src/storage/db';
import { apiFalsa, fim, pergunta, relatorio, type RespostaFalsa } from './apiFalsa';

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

function iniciar(rotas: Record<string, RespostaFalsa[]>) {
  const api = apiFalsa(rotas);
  const u = userEvent.setup();
  render(<App />);
  return { ...api, u };
}

/** U1: answer "Não" to "Há mais alguma cláusula que queiras incluir?", so the report is generated. */
async function semMaisClausulas(u: { click: (e: Element) => Promise<void> }) {
  await u.click(await screen.findByRole('button', { name: 'Não' }));
}
async function ateEntrevista(u: ReturnType<typeof userEvent.setup>) {
  await u.click(screen.getByRole('button', { name: /Iniciar nova análise/ }));
  await u.click(screen.getByRole('button', { name: /Arrendamento de Habitação/ }));
  await u.click(screen.getByRole('button', { name: /Continuar/ }));
  await u.click(screen.getByRole('button', { name: /Compreendi, iniciar entrevista/ }));
  await screen.findByText('Quanto pediram de caução?');
}

describe('Dialogs: focus, Tab, Escape (WCAG 2.1.1, 2.1.2, 2.4.3)', () => {
  it('"Sair" dialog: focus starts on the safe option, Tab stays inside, Escape cancels and focus returns', async () => {
    const { u } = iniciar({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?')] });
    await ateEntrevista(u);
    const sair = screen.getByRole('button', { name: 'Sair' });
    await u.click(sair);

    const dialogo = screen.getByRole('dialog', { name: 'Queres sair da entrevista?' });
    expect(document.activeElement?.textContent).toBe('Continuar entrevista');
    await u.tab();
    expect(dialogo.contains(document.activeElement)).toBe(true);
    await u.tab();
    await u.tab();
    expect(dialogo.contains(document.activeElement)).toBe(true); // focus never leaves the dialog

    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Quanto pediram de caução?')).toBeTruthy(); // still in the interview (nothing lost)
    expect(document.activeElement).toBe(sair);
  });

  it('"Não percebi" dialog closes with Escape', async () => {
    const { u } = iniciar({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?')] });
    await ateEntrevista(u);
    await u.click(screen.getByRole('button', { name: /Não percebi/ }));
    expect(screen.getByRole('dialog', { name: 'Explicação da pergunta' })).toBeTruthy();
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('masked-text dialog: Escape returns to editing and sends nothing (RF16.3)', async () => {
    const { u, chamadas } = iniciar({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?')] });
    await ateEntrevista(u);
    const campo = screen.getByRole('textbox', { name: 'A tua resposta' });
    await waitFor(() => expect((campo as HTMLInputElement).disabled).toBe(false));
    await u.type(campo, 'NIF 123456789');
    await u.click(screen.getByRole('button', { name: 'Enviar resposta' }));
    await screen.findByRole('dialog', { name: 'Dados pessoais detetados' });
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(chamadas).toHaveLength(1);
    expect((screen.getByRole('textbox', { name: 'A tua resposta' }) as HTMLInputElement).value).toBe('NIF 123456789');
  });

  it('E08 clauses can be ticked with the keyboard (Space)', async () => {
    const { u } = iniciar({
      'entrevista/pergunta': [pergunta('Antecipação de rendas', 'Quantas rendas adiantadas?'), fim],
      relatorio: [{ body: { clausulas: [relatorio.body.clausulas[0]] } }],
    });
    await u.click(screen.getByRole('button', { name: /Iniciar nova análise/ }));
    await u.click(screen.getByRole('button', { name: /Arrendamento de Habitação/ }));
    await u.click(screen.getByRole('button', { name: /Continuar/ }));
    await u.click(screen.getByRole('button', { name: /Compreendi, iniciar entrevista/ }));
    const campo = await screen.findByRole('textbox', { name: 'A tua resposta' });
    await waitFor(() => expect((campo as HTMLInputElement).disabled).toBe(false));
    await u.type(campo, '4 rendas{Enter}');
    await semMaisClausulas(u);
    await screen.findByText('Relatório de Risco do Contrato');
    await u.click(screen.getByRole('button', { name: /Gerar Minuta de Negociação/ }));
    const caixa = screen.getByRole('checkbox', { name: 'Antecipação de rendas' });
    caixa.focus();
    await u.keyboard(' ');
    expect(caixa.getAttribute('aria-checked')).toBe('false');
    await u.keyboard('{Enter}');
    expect(caixa.getAttribute('aria-checked')).toBe('true');
  });
});

describe('AI-generated content is labelled (NFR-13) and results carry the notice (RNF07)', () => {
  async function relatorioGerado(extra: Record<string, RespostaFalsa[]> = {}) {
    const t = iniciar({
      'entrevista/pergunta': [pergunta('Antecipação de rendas', 'Quantas rendas adiantadas?'), fim],
      relatorio: [{ body: { clausulas: [relatorio.body.clausulas[0]] } }],
      ...extra,
    });
    await t.u.click(screen.getByRole('button', { name: /Iniciar nova análise/ }));
    await t.u.click(screen.getByRole('button', { name: /Arrendamento de Habitação/ }));
    await t.u.click(screen.getByRole('button', { name: /Continuar/ }));
    await t.u.click(screen.getByRole('button', { name: /Compreendi, iniciar entrevista/ }));
    expect(await screen.findAllByText('Assistente ByMyself (IA)')).not.toHaveLength(0); // E04
    const campo = await screen.findByRole('textbox', { name: 'A tua resposta' });
    await waitFor(() => expect((campo as HTMLInputElement).disabled).toBe(false));
    await t.u.type(campo, '4 rendas{Enter}');
    await semMaisClausulas(t.u);
    await screen.findByText('Relatório de Risco do Contrato');
    return t;
  }

  it('E07 shows the legal notice and the AI line; its switch is announced as a switch', async () => {
    const { u } = await relatorioGerado();
    await u.click(screen.getByText('Antecipação de rendas').closest('[role="button"]') as HTMLElement);
    expect(screen.getByText(/Este relatório é informativo e não substitui aconselhamento jurídico\./)).toBeTruthy();
    expect(screen.getByText('Conteúdo gerado por inteligência artificial.')).toBeTruthy();
    const interruptor = screen.getByRole('switch', { name: 'Não usar esta análise' });
    expect(interruptor.getAttribute('aria-checked')).toBe('false');
    await u.click(interruptor);
    expect(screen.getByRole('switch', { name: 'Não usar esta análise' }).getAttribute('aria-checked')).toBe('true');
  });

  it('E09 says the draft is AI-generated', async () => {
    const { u } = await relatorioGerado({
      minuta: [{ body: { formato: 'email', assunto: 'Pedido', corpo: 'Olá [nome], artigo 1076.º do Código Civil.' } }],
    });
    await u.click(screen.getByRole('button', { name: /Gerar Minuta de Negociação/ }));
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(1 pontos\)/ }));
    await screen.findByRole('textbox', { name: 'Assunto' });
    expect(screen.getByText('Conteúdo gerado por inteligência artificial.')).toBeTruthy();
  });
});
