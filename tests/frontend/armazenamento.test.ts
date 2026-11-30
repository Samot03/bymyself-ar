// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ClausulaRelatorio } from '../../src/api/client';
import referenciasApp from '../../src/data/referenciasLegais.json';
import { abrirBD, CHAVE_ANTIGA, fecharBD, prepararArmazenamento } from '../../src/storage/db';
import {
  atualizarClausula,
  eliminarRelatorio,
  ErroDados,
  guardarRelatorio,
  lerRelatorio,
  listarRelatorios,
  type RegistosRelatorio,
} from '../../src/storage/reports';
import { buildReport } from '../../src/utils/report';
import { projetarReferencias } from '../../scripts/gerarReferencias';
import type { InterviewAnswer } from '../../src/types';

beforeEach(async () => {
  await fecharBD();
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
});

const AGORA = '2026-11-27T10:00:00.000Z';
const respostas: InterviewAnswer[] = [
  { clausula: 'Antecipação de rendas', pergunta: 'Quantas rendas adiantadas?', resposta: 'Pediram 4 rendas', dateTime: AGORA },
  { clausula: 'Obras', pergunta: 'Quem paga as obras?', resposta: 'O inquilino', dateTime: AGORA },
  { clausula: 'Antecipação de rendas', pergunta: 'Por escrito?', resposta: 'NIF ***', dateTime: AGORA, detectedDataTypes: ['NIF'] },
];
const clausulasApi: ClausulaRelatorio[] = [
  {
    titulo: 'Antecipação de rendas',
    nivel: 'vermelho',
    explicacao: 'No máximo duas rendas.',
    referencia: { id: 'CC-1076', diploma: 'x', artigo: '1076.º', epigrafe: 'x' },
    respostasBase: [],
    sugestoesReavaliacao: ['O senhorio aceitou 2 rendas'],
  },
  { titulo: 'Obras', nivel: 'sem_fundamento', explicacao: 'Não coberto.', referencia: null, respostasBase: [], sugestoesReavaliacao: [] },
];

function novoRelatorio(id = 'audit-1', startDate = AGORA, tipo: 'arrendamento' | 'trabalho' = 'arrendamento') {
  return buildReport({ id, contractType: tipo, startDate }, respostas, clausulasApi);
}

async function contar(store: 'audits' | 'answers' | 'evaluatedClauses') {
  return (await abrirBD()).count(store);
}

describe('Saving and reading (RF13, DR-11, DR-16)', () => {
  it('saves the report and reads it back with references from the bundled legal base', async () => {
    const { registos } = novoRelatorio();
    await guardarRelatorio(registos);
    const r = (await lerRelatorio('audit-1'))!;
    expect(r).toMatchObject({ id: 'audit-1', contractType: 'arrendamento', title: 'Contrato de Arrendamento Habitacional', startDate: AGORA });
    expect(r.clauses.map((c) => c.title)).toEqual(['Antecipação de rendas', 'Obras']); // report order kept
    expect(r.clauses[0]).toMatchObject({
      riskLevel: 'vermelho',
      reference: {
        id: 'CC-1076',
        diploma: 'Código Civil (Decreto-Lei n.º 47344/66, de 25 de novembro)',
        artigo: '1076.º',
        epigrafe: 'Antecipação de rendas',
      },
      legalReference: 'Código Civil (Decreto-Lei n.º 47344/66, de 25 de novembro), artigo 1076.º (Antecipação de rendas)',
      reevaluationSuggestions: ['O senhorio aceitou 2 rendas'],
      excluded: false,
      reevaluated: false,
    });
    // RN-07: each answer is linked to its clause; RF08 shows them
    expect(r.clauses[0].baseAnswers!.map((a) => a.resposta)).toEqual(['Pediram 4 rendas', 'NIF ***']);
    expect(r.clauses[1]).toMatchObject({ riskLevel: 'sem_fundamento', reference: null, baseAnswers: [{ resposta: 'O inquilino' }] });
    expect(await contar('answers')).toBe(3);
  });

  it('stores the records of the data dictionary, with no draft and no derived fields (DC-15, decision C)', async () => {
    const { registos } = novoRelatorio();
    await guardarRelatorio(registos);
    const bd = await abrirBD();
    expect([...bd.objectStoreNames].sort()).toEqual(['answers', 'audits', 'contractTypes', 'evaluatedClauses']);
    expect(Object.keys((await bd.getAll('audits'))[0]).sort()).toEqual(['contractType', 'id', 'startDate', 'title']);
    const [clausula] = await bd.getAll('evaluatedClauses');
    for (const derivado of ['reevaluated', 'originalRiskLevel', 'riskLabel', 'userResponse', 'draft']) {
      expect(clausula).not.toHaveProperty(derivado);
    }
    const resposta = (await bd.getAll('answers')).find((a) => a.detectedDataTypes)!;
    expect(resposta).toMatchObject({ text: 'NIF ***', detectedDataTypes: ['NIF'] });
    expect(await bd.getAll('contractTypes')).toEqual([
      { code: 'arrendamento', name: 'Arrendamento' },
      { code: 'trabalho', name: 'Trabalho' },
    ]); // DR-01
  });

  it('survives closing the database, as after a page reload or closing the browser', async () => {
    await guardarRelatorio(novoRelatorio().registos);
    await fecharBD();
    const r = await lerRelatorio('audit-1');
    expect(r?.clauses).toHaveLength(2);
    // after a reload the question text is not stored (data dictionary), so the clause title stands in
    expect(r?.clauses[1].baseAnswers).toEqual([{ pergunta: 'Obras', resposta: 'O inquilino' }]);
  });

  it('lists the saved reports newest first (DR-15)', async () => {
    await guardarRelatorio(novoRelatorio('antigo', '2026-11-01T10:00:00.000Z').registos);
    await guardarRelatorio(novoRelatorio('recente', '2026-11-20T10:00:00.000Z').registos);
    const { relatorios, ilegiveis } = await listarRelatorios();
    expect(relatorios.map((r) => r.id)).toEqual(['recente', 'antigo']);
    expect(ilegiveis).toEqual([]);
  });

  it('each audit produces a single report (DC-11)', async () => {
    await guardarRelatorio(novoRelatorio().registos);
    await expect(guardarRelatorio(novoRelatorio().registos)).rejects.toBeInstanceOf(ErroDados);
  });
});

describe('Data rules checked before saving (RN-01 to RN-04, RN-07)', () => {
  const alterar = (f: (r: RegistosRelatorio) => void) => {
    const { registos } = novoRelatorio();
    f(registos);
    return guardarRelatorio(registos);
  };
  it.each<[string, (r: RegistosRelatorio) => void]>([
    ['RN-01: unknown contract type', (r) => ((r.audit as { contractType: string }).contractType = 'lease')],
    ['RN-02: more than 12 answers', (r) => (r.answers = Array.from({ length: 13 }, (_, i) => ({ ...r.answers[0], id: `a${i}` })))],
    ['RN-03: an answer with a NIF', (r) => (r.answers[0].text = 'O meu NIF é 123456789')],
    ['RN-03: an answer with an email', (r) => (r.answers[0].text = 'ana@exemplo.pt')],
    ['RN-04: a red clause without reference', (r) => delete r.clauses[0].legalExcerptId],
    ['RN-04: a reference that does not exist', (r) => (r.clauses[0].legalExcerptId = 'CC-9999')],
    ['RN-08: a reference of the other contract type', (r) => (r.clauses[0].legalExcerptId = 'CT-111')],
    ['DC-10: sem_fundamento with a reference', (r) => (r.clauses[1].legalExcerptId = 'CC-1074')],
    ['DC-08: an invalid level', (r) => ((r.clauses[0] as { level: string }).level = 'laranja')],
    ['RN-07: an answer linked to a clause of another audit', (r) => (r.answers[0].clauseId = 'outra')],
    ['DC-05: an empty answer', (r) => (r.answers[0].text = '  ')],
    ['title over 100 characters', (r) => (r.clauses[0].title = 'x'.repeat(101))],
    ['more than 3 suggestions', (r) => (r.clauses[0].reevaluationSuggestions = ['a', 'b', 'c', 'd'])],
  ])('rejects %s and saves nothing', async (_, f) => {
    await expect(alterar(f)).rejects.toBeInstanceOf(ErroDados);
    expect(await contar('audits')).toBe(0);
    expect(await contar('answers')).toBe(0);
    expect(await contar('evaluatedClauses')).toBe(0);
  });
});

describe('Updating a saved clause (RF09.1, RF09.2, DR-09, DR-10)', () => {
  async function guardado() {
    await guardarRelatorio(novoRelatorio().registos);
    return (await lerRelatorio('audit-1'))!;
  }

  it('a re-evaluation saves the new level, explanation, reference, added information and date', async () => {
    const r = await guardado();
    const c = r.clauses[0];
    await atualizarClausula(r.id, c.id, {
      level: 'verde',
      explanation: 'Duas rendas estão dentro do limite.',
      legalExcerptId: 'CC-1076',
      addedInformation: 'O senhorio aceitou 2 rendas',
      reevaluationDate: '2026-11-27T11:00:00.000Z',
    });
    await fecharBD(); // reload
    const depois = (await lerRelatorio(r.id))!.clauses[0];
    expect(depois).toMatchObject({
      riskLevel: 'verde',
      explanation: 'Duas rendas estão dentro do limite.',
      reevaluated: true,
      reevaluationNote: 'O senhorio aceitou 2 rendas',
      reevaluationDate: '2026-11-27T11:00:00.000Z',
      reevaluationSuggestions: [], // only yellow and red clauses keep suggestions
    });
  });

  it('a re-evaluation to sem_fundamento removes the reference (DC-10)', async () => {
    const r = await guardado();
    await atualizarClausula(r.id, r.clauses[0].id, { level: 'sem_fundamento', explanation: 'x', legalExcerptId: undefined });
    expect((await lerRelatorio(r.id))!.clauses[0]).toMatchObject({ riskLevel: 'sem_fundamento', reference: null });
  });

  it('"Não usar esta análise" is saved, and can be undone', async () => {
    const r = await guardado();
    await atualizarClausula(r.id, r.clauses[1].id, { doNotUse: true });
    expect((await lerRelatorio(r.id))!.clauses[1].excluded).toBe(true);
    await atualizarClausula(r.id, r.clauses[1].id, { doNotUse: false });
    expect((await lerRelatorio(r.id))!.clauses[1].excluded).toBe(false);
  });

  it.each<[string, object]>([
    ['RN-04: a level without reference', { level: 'amarelo', legalExcerptId: undefined }],
    ['RN-08: a reference of the other type', { legalExcerptId: 'CT-112' }],
    ['RN-03: added information with personal data', { addedInformation: 'IBAN PT50000201231234567890155', reevaluationDate: AGORA }],
    ['added information without a date', { addedInformation: 'Algo novo' }],
  ])('rejects %s and keeps the saved clause', async (_, campos) => {
    const r = await guardado();
    await expect(atualizarClausula(r.id, r.clauses[0].id, campos)).rejects.toBeInstanceOf(ErroDados);
    expect((await lerRelatorio(r.id))!.clauses[0]).toMatchObject({ riskLevel: 'vermelho', reference: { id: 'CC-1076' } });
  });
});

describe('Deleting (RF14.2, DR-17, RN-06, DC-16)', () => {
  it('deletes the audit with all its answers and clauses, and only those', async () => {
    await guardarRelatorio(novoRelatorio('apagar').registos);
    await guardarRelatorio(novoRelatorio('manter').registos);
    await eliminarRelatorio('apagar');
    expect(await lerRelatorio('apagar')).toBeNull();
    const bd = await abrirBD();
    expect(await bd.getAllFromIndex('answers', 'auditId', 'apagar')).toEqual([]);
    expect(await bd.getAllFromIndex('evaluatedClauses', 'auditId', 'apagar')).toEqual([]);
    expect(await contar('answers')).toBe(3);
    expect(await contar('evaluatedClauses')).toBe(2);
    expect((await lerRelatorio('manter'))?.clauses).toHaveLength(2);
  });
});

describe('Unreadable reports (SRS 5.7)', () => {
  it('are listed apart and can be deleted', async () => {
    await guardarRelatorio(novoRelatorio('bom').registos);
    await guardarRelatorio(novoRelatorio('estragado').registos);
    const bd = await abrirBD();
    const [clausula] = await bd.getAllFromIndex('evaluatedClauses', 'auditId', 'estragado');
    await bd.put('evaluatedClauses', { ...clausula, level: 'laranja' as never });

    const { relatorios, ilegiveis } = await listarRelatorios();
    expect(relatorios.map((r) => r.id)).toEqual(['bom']);
    expect(ilegiveis).toEqual([{ id: 'estragado', title: 'Contrato de Arrendamento Habitacional' }]);
    await expect(lerRelatorio('estragado')).rejects.toBeInstanceOf(ErroDados);

    await eliminarRelatorio('estragado');
    expect((await listarRelatorios()).ilegiveis).toEqual([]);
  });
});

describe('First start and bundled references (decisions A, E)', () => {
  it('removes the old prototype data', async () => {
    localStorage.setItem(CHAVE_ANTIGA, '[{"id":"velho"}]');
    await prepararArmazenamento();
    expect(localStorage.getItem(CHAVE_ANTIGA)).toBeNull();
  });

  it('the app references match data/base-legal.json and carry no article text', () => {
    const base = JSON.parse(readFileSync('data/base-legal.json', 'utf-8'));
    expect(referenciasApp).toEqual(projetarReferencias(base));
    expect(JSON.stringify(referenciasApp)).not.toContain('"text"');
  });
});
