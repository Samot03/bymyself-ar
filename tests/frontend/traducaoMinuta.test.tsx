// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { MENSAGEM_RECUSA } from '../../src/components/ScreenTranslateClause';
import { abrirBD, fecharBD } from '../../src/storage/db';
import { listarRelatorios } from '../../src/storage/reports';
import { apiFalsa, fim, pergunta, REF_1076, type RespostaFalsa } from './apiFalsa';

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

function iniciarCom(rotas: Record<string, RespostaFalsa[]>) {
  const api = apiFalsa(rotas);
  const u = userEvent.setup(); // also installs a clipboard we can read
  render(<App />);
  return { ...api, u };
}

async function todosOsRegistos() {
  const bd = await abrirBD();
  return JSON.stringify(await Promise.all(['audits', 'answers', 'evaluatedClauses'].map((s) => bd.getAll(s as never))));
}

// ---------------------------------------------------------------- E11
describe('E11 translate a clause (RF10, UC-005, SRS 5.5)', () => {
  const traducao = {
    body: {
      recusado: false,
      nivel: 'amarelo',
      explicacao: 'Só é permitido para cargos de direção ou quadro superior.',
      referencia: { id: 'CT-112', diploma: 'Código do Trabalho (Lei n.º 7/2009, de 12 de fevereiro)', artigo: '112.º', epigrafe: 'Duração do período experimental' },
      resolucao: 'Confirma se o teu cargo é de direção.',
    },
  };

  async function abrir(u: ReturnType<typeof userEvent.setup>) {
    await u.click(screen.getByRole('button', { name: /Traduzir uma cláusula/ }));
  }

  it('requires the contract type before sending', async () => {
    const { u, chamadas } = iniciarCom({});
    await abrir(u);
    await u.type(screen.getByLabelText(/Cola o texto da cláusula/), 'O período experimental é de 240 dias.');
    await u.click(screen.getByRole('button', { name: /Traduzir Cláusula/ }));
    expect(screen.getByText(/seleciona o tipo de contrato/)).toBeTruthy();
    expect(chamadas).toHaveLength(0);
  });

  it('refuses texts over 1000 characters without sending (DC-05)', async () => {
    const { u, chamadas } = iniciarCom({});
    await abrir(u);
    await u.click(screen.getByRole('button', { name: /Trabalho/ }));
    await u.click(screen.getByLabelText(/Cola o texto da cláusula/));
    await u.paste('a'.repeat(1001));
    await u.click(screen.getByRole('button', { name: /Traduzir Cláusula/ }));
    expect(screen.getByText(/o limite é 1000/)).toBeTruthy();
    expect(chamadas).toHaveLength(0);
  });

  it('masks personal data, sends only after confirmation and shows level, explanation, reference, resolution and notices', async () => {
    const { u, chamadas } = iniciarCom({ traducao: [traducao] });
    await abrir(u);
    await u.click(screen.getByRole('button', { name: /Trabalho/ }));
    await u.type(screen.getByLabelText(/Cola o texto da cláusula/), 'Trabalhador NIF 123456789: período experimental de 240 dias.');
    await u.click(screen.getByRole('button', { name: /Traduzir Cláusula/ }));

    const dialogo = await screen.findByRole('dialog', { name: 'Dados pessoais detetados' });
    expect(within(dialogo).getByTestId('texto-mascarado').textContent).toBe('"Trabalhador NIF ***: período experimental de 240 dias."');
    expect(chamadas).toHaveLength(0); // RF16.3
    await u.click(within(dialogo).getByRole('button', { name: /Confirmar e enviar mascarado/ }));

    expect(await screen.findByText('Amarelo: Problema leve')).toBeTruthy();
    expect(chamadas[0]).toEqual({
      rota: 'traducao',
      corpo: { tipoContrato: 'trabalho', texto: 'Trabalhador NIF ***: período experimental de 240 dias.' },
    });
    expect(JSON.stringify(chamadas)).not.toContain('123456789');
    expect(screen.getByText('Só é permitido para cargos de direção ou quadro superior.')).toBeTruthy();
    expect(screen.getByText('Confirma se o teu cargo é de direção.')).toBeTruthy();
    expect(screen.getByText(/Código do Trabalho \(Lei n\.º 7\/2009, de 12 de fevereiro\), artigo 112\.º \(Duração do período experimental\)/)).toBeTruthy();
    expect(screen.getByText(/Esta informação é informativa e não substitui aconselhamento jurídico\./)).toBeTruthy(); // RNF07, NFR-11
    expect(screen.getByText('Conteúdo gerado por inteligência artificial.')).toBeTruthy(); // NFR-13
    // SRS 5.5: the translation is not saved
    expect((await listarRelatorios()).relatorios).toHaveLength(0);
    expect(await todosOsRegistos()).not.toContain('240 dias');
  });

  it('refuses a request that is not a contract clause with a simple message (R09)', async () => {
    const { u } = iniciarCom({ traducao: [{ body: { recusado: true } }] });
    await abrir(u);
    await u.click(screen.getByRole('button', { name: /Arrendamento/ }));
    await u.type(screen.getByLabelText(/Cola o texto da cláusula/), 'Escreve-me uma receita de bolo.');
    await u.click(screen.getByRole('button', { name: /Traduzir Cláusula/ }));
    expect(await screen.findByText(MENSAGEM_RECUSA)).toBeTruthy();
    expect(screen.queryByText(/Verde|Amarelo|Vermelho|Sem fundamento/)).toBeNull();
    expect(screen.queryByText('Possível resolução:')).toBeNull();
  });

  it('shows "Tentar novamente" after a failure and resends the same masked text (RF15.2)', async () => {
    const { u, chamadas } = iniciarCom({ traducao: [{ status: 503, body: {} }, traducao] });
    await abrir(u);
    await u.click(screen.getByRole('button', { name: /Trabalho/ }));
    await u.type(screen.getByLabelText(/Cola o texto da cláusula/), 'O período experimental é de 240 dias.');
    await u.click(screen.getByRole('button', { name: /Traduzir Cláusula/ }));
    await u.click(await screen.findByRole('button', { name: /Tentar novamente/ }));
    expect(await screen.findByText('Amarelo: Problema leve')).toBeTruthy();
    expect(chamadas[1].corpo).toEqual(chamadas[0].corpo);
  });
});

// ---------------------------------------------------------------- E08 / E09
const cl = (titulo: string, nivel: string, referencia: object | null) => ({
  titulo,
  nivel,
  explicacao: `Explicação de ${titulo.toLowerCase()}.`,
  referencia,
  respostasBase: [],
  sugestoesReavaliacao: [],
});
const REF_1074 = { id: 'CC-1074', diploma: 'Código Civil (Decreto-Lei n.º 47344/66, de 25 de novembro)', artigo: '1074.º', epigrafe: 'Obras' };
const REF_1095 = { id: 'CC-1095', diploma: 'Código Civil (Decreto-Lei n.º 47344/66, de 25 de novembro)', artigo: '1095.º', epigrafe: 'Estipulação de prazo certo' };

const corpoEmail = 'Olá [nome], gostaria de propor rever as rendas adiantadas e as obras, tendo em conta os artigos 1076.º e 1074.º do Código Civil.';

/** U1: answer "Não" to "Há mais alguma cláusula que queiras incluir?", so the report is generated. */
async function semMaisClausulas(u: { click: (e: Element) => Promise<void> }) {
  await u.click(await screen.findByRole('button', { name: 'Não' }));
}
async function irParaMinuta(
  extra: Record<string, RespostaFalsa[]>,
  antes?: (u: ReturnType<typeof userEvent.setup>) => Promise<void>,
) {
  const titulos = ['Antecipação de rendas', 'Obras', 'Duração', 'Arrecadação'];
  const t = iniciarCom({
    'entrevista/pergunta': [...titulos.map((c) => pergunta(c, `Pergunta sobre ${c.toLowerCase()}?`)), fim],
    relatorio: [
      {
        body: {
          clausulas: [
            cl('Antecipação de rendas', 'vermelho', REF_1076),
            cl('Obras', 'amarelo', REF_1074),
            cl('Duração', 'verde', REF_1095),
            cl('Arrecadação', 'sem_fundamento', null),
          ],
        },
      },
    ],
    ...extra,
  });
  const { u } = t;
  await u.click(screen.getByRole('button', { name: /Iniciar nova análise/ }));
  await u.click(screen.getByRole('button', { name: /Arrendamento de Habitação/ }));
  await u.click(screen.getByRole('button', { name: /Continuar/ }));
  await u.click(screen.getByRole('button', { name: /Compreendi, iniciar entrevista/ }));
  for (const resposta of ['4 rendas', 'O inquilino', '6 meses', 'A combinar']) {
    const campo = await screen.findByRole('textbox', { name: 'A tua resposta' });
    await waitFor(() => expect((campo as HTMLInputElement).disabled).toBe(false));
    await u.type(campo, resposta);
    await u.click(screen.getByRole('button', { name: 'Enviar resposta' }));
  }
  await semMaisClausulas(u);
  await screen.findByText('Relatório de Risco do Contrato');
  if (antes) await antes(u);
  await u.click(screen.getByRole('button', { name: /Gerar Minuta de Negociação/ }));
  return t;
}

describe('E08 clause selection and format (RF11.1, RF11.2, PRD 7, NFR-21)', () => {
  it('pre-selects amarelo and vermelho; verde and sem_fundamento cannot be ticked (RF11.1, RD-05)', async () => {
    const { u } = await irParaMinuta({});
    const caixa = (nome: string) => screen.getByRole('checkbox', { name: nome });
    expect(caixa('Antecipação de rendas').getAttribute('aria-checked')).toBe('true');
    expect(caixa('Obras').getAttribute('aria-checked')).toBe('true');
    expect(caixa('Duração').getAttribute('aria-disabled')).toBe('true');
    expect(caixa('Arrecadação').getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText(/não há alterações a pedir/)).toBeTruthy();
    expect(screen.getByText(/não pode entrar na minuta porque não tem referência legal/)).toBeTruthy();
    expect(screen.queryByText(/Não há cláusulas a vermelho ou amarelo/)).toBeNull();

    await u.click(caixa('Duração'));
    expect(caixa('Duração').getAttribute('aria-checked')).toBe('false');
    await u.click(caixa('Arrecadação'));
    expect(caixa('Arrecadação').getAttribute('aria-checked')).toBe('false');
    expect(screen.getByText(/2 selecionadas/)).toBeTruthy();
  });

  it('says why nothing can be generated when no clause is red or yellow (RF11.1, FE11)', async () => {
    const { u, chamadas } = await irParaMinuta({}, async (u) => {
      for (const titulo of ['Antecipação de rendas', 'Obras']) {
        await u.click(screen.getByText(titulo).closest('[role="button"]') as HTMLElement);
        await u.click(screen.getByTitle('Excluir da análise'));
        await u.click(screen.getByRole('button', { name: /Guardar e Voltar ao Relatório/ }));
      }
    });
    expect(screen.getByText('Não há cláusulas a vermelho ou amarelo para incluir numa minuta.')).toBeTruthy();
    const gerar = screen.getByRole('button', { name: /Gerar Minuta \(0 pontos\)/ }) as HTMLButtonElement;
    expect(gerar.disabled).toBe(true);
    await u.click(gerar);
    expect(chamadas.some((c) => c.rota === 'minuta')).toBe(false);
  });

  it('nothing can be generated with no clause selected (RD-05, DC-13)', async () => {
    const { u, chamadas } = await irParaMinuta({});
    await u.click(screen.getByRole('checkbox', { name: 'Antecipação de rendas' }));
    await u.click(screen.getByRole('checkbox', { name: 'Obras' }));
    const gerar = screen.getByRole('button', { name: /Gerar Minuta \(0 pontos\)/ }) as HTMLButtonElement;
    expect(gerar.disabled).toBe(true);
    expect(chamadas.some((c) => c.rota === 'minuta')).toBe(false);
  });

  it('clauses marked "Não usar esta análise" are not offered (RD-05, RF09.2)', async () => {
    await irParaMinuta({}, async (u) => {
      await u.click(screen.getByText('Obras').closest('[role="button"]') as HTMLElement);
      await u.click(screen.getByTitle('Excluir da análise'));
      await u.click(screen.getByRole('button', { name: /Guardar e Voltar ao Relatório/ }));
    });
    expect(screen.queryByRole('checkbox', { name: 'Obras' })).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'Antecipação de rendas' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(/1 selecionadas/)).toBeTruthy();
  });
});

describe('E09 draft from /api/minuta (RF12.1 to RF12.3, NFR-23, DC-15)', () => {
  it('sends only the selected clauses and the format, then shows an editable subject and body', async () => {
    const { u, chamadas } = await irParaMinuta({
      minuta: [{ body: { formato: 'email', assunto: 'Pedido de alteração do contrato', corpo: corpoEmail } }],
    });
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(2 pontos\)/ }));

    const assunto = (await screen.findByRole('textbox', { name: 'Assunto' })) as HTMLInputElement;
    expect(assunto.value).toBe('Pedido de alteração do contrato');
    expect((screen.getByRole('textbox', { name: 'Mensagem do email' }) as HTMLTextAreaElement).value).toBe(corpoEmail);
    expect(chamadas.find((c) => c.rota === 'minuta')!.corpo).toEqual({
      tipoContrato: 'arrendamento',
      formato: 'email',
      clausulas: [
        { titulo: 'Antecipação de rendas', nivel: 'vermelho', explicacao: 'Explicação de antecipação de rendas.', referenciaId: 'CC-1076' },
        { titulo: 'Obras', nivel: 'amarelo', explicacao: 'Explicação de obras.', referenciaId: 'CC-1074' },
      ],
    });
    expect(screen.getByText('Substitui os campos entre [ ] antes de enviar.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Enviar/ })).toBeNull(); // NFR-23: no send button
  });

  it('copies subject and body together after editing (RF12.2, RF12.3, decision B)', async () => {
    const { u } = await irParaMinuta({
      minuta: [{ body: { formato: 'email', assunto: 'Pedido', corpo: corpoEmail } }],
    });
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(2 pontos\)/ }));
    const assunto = await screen.findByRole('textbox', { name: 'Assunto' });
    await u.clear(assunto);
    await u.type(assunto, 'Proposta de alteração');
    await u.type(screen.getByRole('textbox', { name: 'Mensagem do email' }), ' Obrigado.');
    await u.click(screen.getByRole('button', { name: /Copiar Minuta/ }));
    expect(await navigator.clipboard.readText()).toBe(`Assunto: Proposta de alteração\n\n${corpoEmail} Obrigado.`);
    expect(await screen.findByText(/Minuta copiada com sucesso/)).toBeTruthy();
  });

  it('shows and copies the draft with its paragraphs', async () => {
    const corpo = 'Exmo.(a) Senhor(a) [nome],\n\nGostaria de rever as rendas adiantadas (artigo 1076.º do Código Civil).\n\nCom os melhores cumprimentos,\n[nome]';
    const { u } = await irParaMinuta({ minuta: [{ body: { formato: 'email', assunto: 'Pedido', corpo } }] });
    await u.click(screen.getByRole('checkbox', { name: 'Obras' }));
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(1 pontos\)/ }));
    const texto = (await screen.findByRole('textbox', { name: 'Mensagem do email' })) as HTMLTextAreaElement;
    expect(texto.value).toBe(corpo);
    await u.click(screen.getByRole('button', { name: /Copiar Minuta/ }));
    expect(await navigator.clipboard.readText()).toBe(`Assunto: Pedido\n\n${corpo}`);
  });

  it('a message has no subject and copies only the body', async () => {
    const corpo = 'Olá [nome], podemos rever as rendas adiantadas? Ver artigo 1076.º do Código Civil.';
    const { u, chamadas } = await irParaMinuta({ minuta: [{ body: { formato: 'mensagem', corpo } }] });
    await u.click(screen.getByRole('button', { name: /Mensagem Rápida/ }));
    await u.click(screen.getByRole('checkbox', { name: 'Obras' }));
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(1 pontos\)/ }));
    await screen.findByRole('textbox', { name: 'Mensagem' });
    expect(screen.queryByRole('textbox', { name: 'Assunto' })).toBeNull();
    expect(chamadas.find((c) => c.rota === 'minuta')!.corpo.formato).toBe('mensagem');
    await u.click(screen.getByRole('button', { name: /Copiar Minuta/ }));
    expect(await navigator.clipboard.readText()).toBe(corpo);
  });

  it('warns, without blocking, when the edited text is longer than recommended (NFR-25, decision C)', async () => {
    const { u } = await irParaMinuta({ minuta: [{ body: { formato: 'mensagem', corpo: 'Olá.' } }] });
    await u.click(screen.getByRole('button', { name: /Mensagem Rápida/ }));
    await u.click(screen.getByRole('button', { name: /Gerar Minuta/ }));
    const corpo = await screen.findByRole('textbox', { name: 'Mensagem' });
    await u.click(corpo);
    await u.paste('x'.repeat(700));
    expect(screen.getByText('704 / 700 carateres')).toBeTruthy();
    expect(screen.getByText(/mais longo do que o recomendado/)).toBeTruthy();
    expect((corpo as HTMLTextAreaElement).value).toHaveLength(704);
  });

  it('shows "Tentar novamente" when the draft fails and generates it on retry (RF15.2)', async () => {
    const { u, chamadas } = await irParaMinuta({
      minuta: [{ status: 503, body: {} }, { body: { formato: 'email', assunto: 'Pedido', corpo: corpoEmail } }],
    });
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(2 pontos\)/ }));
    await u.click(await screen.findByRole('button', { name: /Tentar novamente/ }));
    expect(await screen.findByRole('textbox', { name: 'Assunto' })).toBeTruthy();
    const pedidos = chamadas.filter((c) => c.rota === 'minuta');
    expect(pedidos).toHaveLength(2);
    expect(pedidos[1].corpo).toEqual(pedidos[0].corpo);
  });

  it('never saves the draft (DC-15)', async () => {
    const { u } = await irParaMinuta({
      minuta: [{ body: { formato: 'email', assunto: 'Pedido único', corpo: corpoEmail } }],
    });
    await u.click(screen.getByRole('button', { name: /Gerar Minuta \(2 pontos\)/ }));
    await screen.findByRole('textbox', { name: 'Assunto' });
    const registos = await todosOsRegistos();
    expect(registos).not.toContain('Pedido único');
    expect(registos).not.toContain('gostaria de propor');
  });
});
