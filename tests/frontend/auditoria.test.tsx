// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { abrirBD, fecharBD } from '../../src/storage/db';
import { listarRelatorios } from '../../src/storage/reports';
import { apiFalsa, fim, pergunta, relatorio, type RespostaFalsa } from './apiFalsa';

/** U1: answer "Não" to "Há mais alguma cláusula que queiras incluir?", so the report is generated. */
async function semMaisClausulas(u: { click: (e: Element) => Promise<void> }) {
  await u.click(await screen.findByRole('button', { name: 'Não' }));
}
type Utilizador = ReturnType<typeof userEvent.setup>;

beforeEach(async () => {
  await fecharBD();
  globalThis.indexedDB = new IDBFactory(); // empty database for each test
  localStorage.clear();
  Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** E01 -> E02 (lease, RF01) -> E03 (warning, RF16.1) -> E04 */
async function iniciarEntrevista(u: Utilizador) {
  await u.click(screen.getByRole('button', { name: /Iniciar nova análise/ }));
  expect((screen.getByRole('button', { name: /Continuar/ }) as HTMLButtonElement).disabled).toBe(true); // RF01: type first
  await u.click(screen.getByRole('button', { name: /Arrendamento de Habitação/ }));
  await u.click(screen.getByRole('button', { name: /Continuar/ }));
  expect(screen.getByText(/Filtro de segurança e mascaramento automático/)).toBeTruthy(); // RF16.1
  await u.click(screen.getByRole('button', { name: /Compreendi, iniciar entrevista/ }));
}

async function responder(u: Utilizador, texto: string) {
  const campo = await screen.findByRole('textbox', { name: 'A tua resposta' });
  await waitFor(() => expect((campo as HTMLInputElement).disabled).toBe(false));
  await u.type(campo, texto);
  await u.click(screen.getByRole('button', { name: 'Enviar resposta' }));
}

function iniciarCom(rotas: Record<string, RespostaFalsa[]>) {
  const api = apiFalsa(rotas);
  const u = userEvent.setup();
  render(<App />);
  return { ...api, u };
}

describe('RF04 scenario 1 (SRS 3): report generated successfully', () => {
  it('Given lease and all questions answered, When the interview ends, Then level, explanation, reference and notice per clause', async () => {
    const { u, chamadas } = iniciarCom({
      'entrevista/pergunta': [
        pergunta('Antecipação de rendas', 'Quantas rendas pediram adiantadas?'),
        pergunta('Arrecadação', 'Tens arrecadação?'),
        fim,
      ],
      relatorio: [relatorio],
    });
    await iniciarEntrevista(u);

    expect(await screen.findByText('Quantas rendas pediram adiantadas?')).toBeTruthy(); // RF02
    expect(screen.getByText('Pergunta 1 de 12')).toBeTruthy();
    await responder(u, 'Pediram 4 rendas');
    expect(await screen.findByText('Tens arrecadação?')).toBeTruthy();
    expect(screen.getByText('Pergunta 2 de 12')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Não sei' })); // quick reply
    await semMaisClausulas(u); // U1

    expect(await screen.findByText('Relatório de Risco do Contrato')).toBeTruthy();
    // each question was asked with all previous answers, each linked to its clause (RF02, DR-04)
    expect(chamadas[1].corpo).toEqual({
      tipoContrato: 'arrendamento',
      respostas: [{ clausula: 'Antecipação de rendas', pergunta: 'Quantas rendas pediram adiantadas?', resposta: 'Pediram 4 rendas' }],
    });
    // the report request has the answers grouped by clause (SRS 5.3)
    expect(chamadas[3]).toEqual({
      rota: 'relatorio',
      corpo: {
        tipoContrato: 'arrendamento',
        clausulas: [
          { clausula: 'Antecipação de rendas', respostas: [{ pergunta: 'Quantas rendas pediram adiantadas?', resposta: 'Pediram 4 rendas' }] },
          { clausula: 'Arrecadação', respostas: [{ pergunta: 'Tens arrecadação?', resposta: 'Não sei' }] },
        ],
      },
    });

    const cartao = screen.getByText('Antecipação de rendas').closest('[role="button"]') as HTMLElement;
    expect(within(cartao).getByText('Vermelho: Muito grave')).toBeTruthy(); // RF04, RNF05
    expect(within(cartao).getByText('Só podem ser pedidas até duas rendas adiantadas.')).toBeTruthy(); // RF05
    expect(
      within(cartao).getByText(/Código Civil \(Decreto-Lei n\.º 47344\/66, de 25 de novembro\), artigo 1076\.º \(Antecipação de rendas\)/),
    ).toBeTruthy(); // RF06
    expect(within(cartao).getByText('"Pediram 4 rendas"')).toBeTruthy(); // RF08
    expect(screen.getByText(/Este relatório é informativo e não substitui aconselhamento jurídico\./)).toBeTruthy(); // RNF07
    expect(screen.getByText('Conteúdo gerado por inteligência artificial.')).toBeTruthy(); // RNF07, NFR-13
    // RF13: saved on the device
    await waitFor(async () => expect((await listarRelatorios()).relatorios).toHaveLength(1));
  });

  it('"Não percebi" shows the explanation and the example from the API (RF03.2)', async () => {
    const { u } = iniciarCom({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?')] });
    await iniciarEntrevista(u);
    await u.click(await screen.findByRole('button', { name: /Não percebi/ }));
    const dialogo = screen.getByRole('dialog', { name: 'Explicação da pergunta' });
    expect(within(dialogo).getByText('Explicação simples sobre caução.')).toBeTruthy();
    expect(within(dialogo).getByText('Exemplo sobre caução.')).toBeTruthy();
  });

  it('answers have at most 1000 characters (RF03.1, DC-05)', async () => {
    const { u } = iniciarCom({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?')] });
    await iniciarEntrevista(u);
    const campo = await screen.findByRole('textbox', { name: 'A tua resposta' });
    expect(campo.getAttribute('maxLength')).toBe('1000');
  });
});

describe('RF04 scenario 2 (SRS 3): GenAI unavailable', () => {
  it('Given the interview finished, When the GenAI does not answer, Then error and "Tentar novamente" without losing the answers', async () => {
    const { u, chamadas } = iniciarCom({
      'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?'), fim],
      relatorio: [{ status: 503, body: { erro: 'GENAI_UNAVAILABLE' } }, relatorio],
    });
    await iniciarEntrevista(u);
    await responder(u, 'Pediram 3 rendas');
    await semMaisClausulas(u);

    expect(await screen.findByText(/Não foi possível obter uma resposta\. As tuas respostas estão guardadas/)).toBeTruthy();
    await u.click(screen.getByRole('button', { name: /Tentar novamente/ }));
    expect(await screen.findByText('Relatório de Risco do Contrato')).toBeTruthy();
    const pedidosRelatorio = chamadas.filter((c) => c.rota === 'relatorio');
    expect(pedidosRelatorio).toHaveLength(2);
    expect(pedidosRelatorio[1].corpo).toEqual(pedidosRelatorio[0].corpo); // same answers sent again
  });

  it('a failed question can be retried and keeps the previous answers (RF15.2)', async () => {
    const { u, chamadas } = iniciarCom({
      'entrevista/pergunta': [
        pergunta('Caução', 'Quanto pediram de caução?'),
        { status: 503, body: {} },
        pergunta('Obras', 'Quem paga as obras?'),
      ],
    });
    await iniciarEntrevista(u);
    await responder(u, 'Pediram 3 rendas');
    await u.click(await screen.findByRole('button', { name: /Tentar novamente/ }));
    expect(await screen.findByText('Quem paga as obras?')).toBeTruthy();
    expect(chamadas[2].corpo).toEqual(chamadas[1].corpo);
    expect(chamadas[2].corpo.respostas).toHaveLength(1);
  });

  it('"Cancelar" on E05 asks for confirmation, returns home and saves nothing (FE3, RN07)', async () => {
    const { u } = iniciarCom({
      'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?'), fim],
      relatorio: [{ status: 503, body: {} }],
    });
    await iniciarEntrevista(u);
    await responder(u, 'Pediram 3 rendas');
    await semMaisClausulas(u);
    await u.click(await screen.findByRole('button', { name: 'Cancelar' }));
    await u.click(screen.getByRole('button', { name: 'Sim, quero sair' }));
    expect(screen.getByRole('button', { name: /Iniciar nova análise/ })).toBeTruthy();
    expect((await listarRelatorios()).relatorios).toHaveLength(0);
  });
});

describe('Network failure during the interview (presentation demo, FE2, RF15.2)', () => {
  it('going offline while a question is pending shows the error and "Tentar novamente" immediately', async () => {
    const { u } = iniciarCom({
      'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?'), 'pendurar', pergunta('Obras', 'Quem paga as obras?')],
    });
    await iniciarEntrevista(u);
    await responder(u, 'Pediram 3 rendas');
    expect(await screen.findByRole('status')).toBeTruthy(); // progress indicator (RF15.1)

    const inicio = Date.now();
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    window.dispatchEvent(new Event('offline'));
    expect(await screen.findByText(/Sem ligação à internet/, {}, { timeout: 500 })).toBeTruthy();
    expect(Date.now() - inicio).toBeLessThan(500); // not after the 45 s client limit
    expect(screen.getByRole('button', { name: /Tentar novamente/ })).toBeTruthy();

    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
    await u.click(screen.getByRole('button', { name: /Tentar novamente/ }));
    expect(await screen.findByText('Quem paga as obras?')).toBeTruthy();
  });

  it('a request that fails at network level shows the error at once', async () => {
    const { u } = iniciarCom({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?'), 'rede'] });
    await iniciarEntrevista(u);
    await responder(u, 'Pediram 3 rendas');
    expect(await screen.findByText(/Sem ligação à internet/, {}, { timeout: 500 })).toBeTruthy();
  });

  it('when already offline nothing is sent and the error appears at once', async () => {
    const { u, fetchFalso } = iniciarCom({ 'entrevista/pergunta': [pergunta('Caução', 'Quanto pediram de caução?')] });
    await iniciarEntrevista(u);
    await screen.findByText('Quanto pediram de caução?');
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    await responder(u, 'Pediram 3 rendas');
    expect(await screen.findByText(/Sem ligação à internet/, {}, { timeout: 500 })).toBeTruthy();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });
});

describe('RF16.3 scenario 1 (SRS 3): NIF in the answer', () => {
  it('Given an answer with a NIF, When submitted, Then it shows the NIF as asterisks and sends only after confirmation', async () => {
    const { u, chamadas } = iniciarCom({
      'entrevista/pergunta': [pergunta('Identificação', 'Quem assina o contrato?'), pergunta('Caução', 'Quanto de caução?')],
    });
    await iniciarEntrevista(u);
    await responder(u, 'Sou eu, NIF 123456789');

    const dialogo = await screen.findByRole('dialog', { name: 'Dados pessoais detetados' });
    expect(within(dialogo).getByTestId('texto-mascarado').textContent).toBe('"Sou eu, NIF ***"');
    expect(chamadas).toHaveLength(1); // nothing sent yet

    await u.click(within(dialogo).getByRole('button', { name: /Confirmar e enviar mascarado/ }));
    expect(await screen.findByText('Quanto de caução?')).toBeTruthy();
    expect(chamadas[1].corpo.respostas[0].resposta).toBe('Sou eu, NIF ***');
    expect(JSON.stringify(chamadas)).not.toContain('123456789');
  });

  it('"Editar texto original" sends nothing and gives the text back to edit', async () => {
    const { u, chamadas } = iniciarCom({ 'entrevista/pergunta': [pergunta('Identificação', 'Quem assina o contrato?')] });
    await iniciarEntrevista(u);
    await responder(u, 'Email: ana@exemplo.pt');
    await u.click(await screen.findByRole('button', { name: 'Editar texto original' }));
    expect((screen.getByRole('textbox', { name: 'A tua resposta' }) as HTMLInputElement).value).toBe('Email: ana@exemplo.pt');
    expect(chamadas).toHaveLength(1);
  });
});

describe('RF07 scenario 1 (SRS 3): clause without legal basis', () => {
  it('Given a clause not covered, When the report is generated, Then "Sem fundamento suficiente" with no colour level', async () => {
    const { u } = iniciarCom({
      'entrevista/pergunta': [pergunta('Arrecadação', 'Tens arrecadação?'), fim],
      relatorio: [{ body: { clausulas: [relatorio.body.clausulas[1]] } }], // one clause per group of answers
    });
    await iniciarEntrevista(u);
    await responder(u, 'A combinar');
    await semMaisClausulas(u);
    await screen.findByText('Relatório de Risco do Contrato');

    const cartao = screen.getByText('Arrecadação').closest('[role="button"]') as HTMLElement;
    expect(within(cartao).getByText('Sem fundamento suficiente')).toBeTruthy();
    expect(within(cartao).getByText(/Sem referência na base legal/)).toBeTruthy();
    expect(within(cartao).queryByText(/Verde|Amarelo|Vermelho/)).toBeNull();
    expect(cartao.className).not.toMatch(/rose|amber|emerald/); // no risk colour
  });
});

describe('E07 re-evaluation (SRS 5.4; RF09.1, RF09.2)', () => {
  async function abrirClausula(rotas: Record<string, RespostaFalsa[]>) {
    const t = iniciarCom({
      'entrevista/pergunta': [pergunta('Antecipação de rendas', 'Quantas rendas pediram adiantadas?'), fim],
      relatorio: [{ body: { clausulas: [relatorio.body.clausulas[0]] } }], // one clause per group of answers
      ...rotas,
    });
    await iniciarEntrevista(t.u);
    await responder(t.u, 'Pediram 4 rendas');
    await semMaisClausulas(t.u);
    await t.u.click((await screen.findByText('Antecipação de rendas')).closest('[role="button"]') as HTMLElement);
    return t;
  }

  it('shows the suggestions from the report as quick options and re-evaluates with one', async () => {
    const { u, chamadas } = await abrirClausula({
      'relatorio/reavaliar': [
        { body: { titulo: 'Antecipação de rendas', nivel: 'verde', explicacao: 'Duas rendas está dentro do limite.', referencia: relatorio.body.clausulas[0].referencia } },
      ],
    });
    await u.click(screen.getByRole('button', { name: /O senhorio aceitou pedir só 2 rendas/ }));
    expect(await screen.findByText('Verde: Seguro')).toBeTruthy();
    expect(screen.getByText('Duas rendas está dentro do limite.')).toBeTruthy();
    expect(chamadas.at(-1)).toEqual({
      rota: 'relatorio/reavaliar',
      corpo: {
        tipoContrato: 'arrendamento',
        clausula: { titulo: 'Antecipação de rendas', nivel: 'vermelho', explicacao: 'Só podem ser pedidas até duas rendas adiantadas.' },
        respostasOriginais: [{ pergunta: 'Quantas rendas pediram adiantadas?', resposta: 'Pediram 4 rendas' }],
        informacaoAdicional: 'O senhorio aceitou pedir só 2 rendas',
      },
    });
    // green clauses do not show suggestions
    expect(screen.queryByText('Sugestões de informação a acrescentar:')).toBeNull();
    // the same report is updated on the device
    await waitFor(async () => {
      const [guardado] = (await listarRelatorios()).relatorios;
      expect(guardado.clauses[0]).toMatchObject({ riskLevel: 'verde', reevaluated: true });
    });
  });

  it('masks the added information and sends it only after confirmation (RF16.2, RF16.3)', async () => {
    const { u, chamadas } = await abrirClausula({
      'relatorio/reavaliar': [
        { body: { titulo: 'Antecipação de rendas', nivel: 'amarelo', explicacao: 'x', referencia: relatorio.body.clausulas[0].referencia } },
      ],
    });
    await u.type(screen.getByRole('textbox', { name: 'Nova informação para reavaliar' }), 'Falei com ele por ana@exemplo.pt');
    await u.click(screen.getByRole('button', { name: /Submeter nova informação/ }));
    const dialogo = await screen.findByRole('dialog', { name: 'Dados pessoais detetados' });
    expect(chamadas.some((c) => c.rota === 'relatorio/reavaliar')).toBe(false);
    await u.click(within(dialogo).getByRole('button', { name: /Confirmar e enviar mascarado/ }));
    await screen.findByText('Amarelo: Problema leve');
    expect(chamadas.at(-1)!.corpo.informacaoAdicional).toBe('Falei com ele por ***');
  });

  it('a failed re-evaluation shows "Tentar novamente" and keeps the clause as it was', async () => {
    const { u } = await abrirClausula({ 'relatorio/reavaliar': [{ status: 503, body: {} }] });
    await u.click(screen.getByRole('button', { name: /O senhorio aceitou pedir só 2 rendas/ }));
    expect(await screen.findByRole('button', { name: /Tentar novamente/ })).toBeTruthy();
    expect(screen.getByText('Vermelho: Muito grave')).toBeTruthy();
  });
});

describe('Saved reports in E10 (RF13, RF14.1, RF14.2, RNF02, DC-15)', () => {
  async function gerarRelatorio(extra: Record<string, RespostaFalsa[]> = {}) {
    const t = iniciarCom({
      'entrevista/pergunta': [pergunta('Antecipação de rendas', 'Quantas rendas pediram adiantadas?'), fim],
      relatorio: [{ body: { clausulas: [relatorio.body.clausulas[0]] } }],
      ...extra,
    });
    await iniciarEntrevista(t.u);
    await responder(t.u, 'Pediram 4 rendas');
    await semMaisClausulas(t.u);
    await screen.findByText('Relatório de Risco do Contrato');
    await waitFor(async () => expect((await listarRelatorios()).relatorios).toHaveLength(1));
    return t;
  }

  it('lists and opens a saved report without internet (RNF02)', async () => {
    const { u, fetchFalso } = await gerarRelatorio();
    await u.click(screen.getByRole('button', { name: /Início/ }));
    const pedidos = fetchFalso.mock.calls.length;
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    await u.click(screen.getByRole('button', { name: /Os meus relatórios/ }));
    const titulo = await screen.findByText('Contrato de Arrendamento Habitacional');
    const cartao = titulo.closest('.rounded-2xl') as HTMLElement;
    expect(cartao.textContent).toContain(String(new Date().getFullYear())); // date with the year (decision H)
    await u.click(screen.getByRole('button', { name: 'Abrir Relatório' }));
    expect(await screen.findByText('Vermelho: Muito grave')).toBeTruthy();
    expect(fetchFalso.mock.calls.length).toBe(pedidos); // no network calls (SRS 5.7)
  });

  it('deletes a report only after confirmation (RF14.2)', async () => {
    const { u } = await gerarRelatorio();
    await u.click(screen.getByRole('button', { name: /Início/ }));
    await u.click(screen.getByRole('button', { name: /Os meus relatórios/ }));
    await u.click(await screen.findByRole('button', { name: /Eliminar relatório Contrato de Arrendamento/ }));
    const dialogo = screen.getByRole('dialog', { name: 'Eliminar relatório?' });
    await u.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect((await listarRelatorios()).relatorios).toHaveLength(1);

    await u.click(screen.getByRole('button', { name: /Eliminar relatório Contrato de Arrendamento/ }));
    await u.click(within(screen.getByRole('dialog', { name: 'Eliminar relatório?' })).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByText('Ainda não tens relatórios guardados')).toBeTruthy();
    expect((await listarRelatorios()).relatorios).toHaveLength(0);
  });

  it('"Não usar esta análise" is saved (RF09.2)', async () => {
    const { u } = await gerarRelatorio();
    await u.click(screen.getByText('Antecipação de rendas').closest('[role="button"]') as HTMLElement);
    await u.click(screen.getByTitle('Excluir da análise'));
    await waitFor(async () => expect((await listarRelatorios()).relatorios[0].clauses[0].excluded).toBe(true));
  });

  it('never saves the draft (DC-15)', async () => {
    const { u } = await gerarRelatorio({
      minuta: [{ body: { formato: 'email', assunto: 'Pedido de alteração', corpo: 'Olá [nome], proponho rever as rendas adiantadas, artigo 1076.º do Código Civil.' } }],
    });
    await u.click(screen.getByRole('button', { name: /Gerar Minuta de Negociação/ }));
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(1 pontos\)/ }));
    const texto = (await screen.findByRole('textbox', { name: 'Mensagem do email' })) as HTMLTextAreaElement;
    expect(texto.value.length).toBeGreaterThan(0);
    const bd = await abrirBD();
    const tudo = JSON.stringify(await Promise.all(['audits', 'answers', 'evaluatedClauses'].map((s) => bd.getAll(s as never))));
    expect(tudo).not.toContain(texto.value.slice(0, 30));
    expect(tudo).not.toMatch(/draft|minuta/i);
  });
});
