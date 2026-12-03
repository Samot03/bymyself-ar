// Saved reports on the device (RF13, RF14.1, RF14.2, RF09.1, RF09.2; DR-02, DR-04, DR-05, DR-07 to DR-11, DR-15 to DR-17).
// No account and nothing on the server (RNF03, RN02). The draft is never stored here (DC-15).
import type { Clause, ContractReport, ContractType, RiskLevel } from '../types';
import { ROTULO_NIVEL } from '../api/client';
import { checkAndMaskSensitiveData } from '../utils/maskSensitiveData';
import { abrirBD, TIPOS_CONTRATO, type AnswerRecord, type AuditRecord, type EvaluatedClauseRecord } from './db';
import { obterReferenciaLocal, referenciaLocalValida } from './referencias';

const NIVEIS: readonly RiskLevel[] = ['verde', 'amarelo', 'vermelho', 'sem_fundamento'];
const TIPOS_DADOS = ['NIF', 'IBAN', 'email'];
const MAX_RESPOSTAS = 12;

/** Aborts a transaction without leaving its "done" promise rejected and unhandled. */
function abortar(tx: { done: Promise<void>; abort(): void }): void {
  tx.done.catch(() => undefined);
  tx.abort();
}

export interface RegistosRelatorio {
  audit: AuditRecord;
  answers: AnswerRecord[];
  clauses: EvaluatedClauseRecord[];
}

/** A report that breaks the data rules; the message says which rule (never any user content). */
export class ErroDados extends Error {}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const texto = (v: unknown, min: number, max: number) => typeof v === 'string' && v.trim().length >= min && v.length <= max;

function exigir(condicao: boolean, regra: string): void {
  if (!condicao) throw new ErroDados(regra);
}

function validarClausula(c: EvaluatedClauseRecord, tipo: ContractType): void {
  exigir(texto(c.id, 1, 64), 'EvaluatedClause.id');
  exigir(texto(c.title, 1, 100), 'EvaluatedClause.title (1 a 100)');
  exigir(NIVEIS.includes(c.level), 'DC-08: nível inválido');
  exigir(texto(c.explanation, 1, Infinity), 'EvaluatedClause.explanation vazia');
  exigir(typeof c.doNotUse === 'boolean', 'EvaluatedClause.doNotUse');
  if (c.level === 'sem_fundamento') {
    exigir(c.legalExcerptId === undefined, 'RD-04, DC-10: sem fundamento não tem referência');
  } else {
    exigir(referenciaLocalValida(c.legalExcerptId, tipo), 'RD-04, RD-08, DC-09: referência inexistente ou de outro tipo');
  }
  if (c.addedInformation !== undefined) {
    exigir(texto(c.addedInformation, 1, 1000), 'EvaluatedClause.addedInformation (1 a 1000)');
    exigir(!checkAndMaskSensitiveData(c.addedInformation).hasSensitiveData, 'RD-03: dados pessoais na informação acrescentada');
    exigir(typeof c.reevaluationDate === 'string' && ISO.test(c.reevaluationDate), 'reevaluationDate obrigatória');
  }
  exigir(
    Array.isArray(c.reevaluationSuggestions) &&
      c.reevaluationSuggestions.length <= 3 &&
      c.reevaluationSuggestions.every((s) => texto(s, 1, 120)),
    'EvaluatedClause.reevaluationSuggestions (0 a 3, 1 a 120)',
  );
}

/** RD-01 to RD-04, RD-06 to RD-08 and DC-01 to DC-12, checked before saving and after reading. */
export function validarRegistos({ audit, answers, clauses }: RegistosRelatorio): void {
  exigir(TIPOS_CONTRATO.some((t) => t.code === audit.contractType), 'RD-01, DC-01: tipo de contrato');
  exigir(texto(audit.id, 1, 64), 'Audit.id');
  exigir(texto(audit.title, 1, 100), 'Audit.title (1 a 100)');
  exigir(ISO.test(audit.startDate) && Date.parse(audit.startDate) <= Date.now() + 60_000, 'Audit.startDate');
  exigir(answers.length <= MAX_RESPOSTAS, 'RD-02, DC-04: no máximo 12 respostas');
  exigir(clauses.length >= 1, 'Audit tem pelo menos uma cláusula');
  const idsClausulas = new Set(clauses.map((c) => c.id));
  for (const c of clauses) {
    exigir(c.auditId === audit.id, 'RD-07: cláusula de outra auditoria');
    validarClausula(c, audit.contractType);
  }
  for (const a of answers) {
    exigir(a.auditId === audit.id, 'RD-07: resposta de outra auditoria');
    exigir(idsClausulas.has(a.clauseId), 'RD-07: resposta sem cláusula da mesma auditoria');
    exigir(texto(a.text, 1, 1000), 'DC-05: resposta vazia ou com mais de 1000 carateres');
    exigir(!checkAndMaskSensitiveData(a.text).hasSensitiveData, 'RD-03, DC-06: resposta com NIF, IBAN ou email');
    exigir(ISO.test(a.dateTime), 'Answer.dateTime');
    exigir(
      a.detectedDataTypes === undefined || a.detectedDataTypes.every((t) => TIPOS_DADOS.includes(t)),
      'Answer.detectedDataTypes',
    );
  }
  for (const c of clauses) {
    exigir(answers.some((a) => a.clauseId === c.id), 'Cada cláusula baseia-se em pelo menos uma resposta');
  }
}

// ---------- Records <-> screens ----------

function paraClausula(c: EvaluatedClauseRecord, ordem: number, respostas: AnswerRecord[], perguntas?: Map<string, string>): Clause {
  const referencia = c.legalExcerptId ? obterReferenciaLocal(c.legalExcerptId) : null;
  const base = respostas
    .filter((a) => a.clauseId === c.id)
    .map((a) => ({ pergunta: perguntas?.get(a.id) ?? c.title, resposta: a.text }));
  return {
    id: c.id,
    orderNumber: ordem + 1,
    title: c.title,
    userResponse: base.map((b) => b.resposta).join(' · '),
    baseAnswers: base,
    riskLevel: c.level,
    riskLabel: ROTULO_NIVEL[c.level],
    explanation: c.explanation,
    reference: referencia,
    legalReference: referencia
      ? `${referencia.diploma}, artigo ${referencia.artigo} (${referencia.epigrafe})`
      : 'Sem referência na base legal',
    reevaluationSuggestions: c.reevaluationSuggestions,
    excluded: c.doNotUse,
    reevaluated: c.reevaluationDate !== undefined,
    reevaluationNote: c.addedInformation,
    reevaluationDate: c.reevaluationDate,
  };
}

/**
 * Builds the report for the screens. Records come sorted by id (UUIDv7 = creation order).
 * `perguntas` (answer id -> question text) is only known during the session; after a reload the
 * clause title stands in for the question, because the data dictionary does not store it.
 */
export function paraRelatorio({ audit, answers, clauses }: RegistosRelatorio, perguntas?: Map<string, string>): ContractReport {
  const ordenadas = [...clauses].sort((a, b) => (a.id < b.id ? -1 : 1));
  const respostas = [...answers].sort((a, b) => (a.id < b.id ? -1 : 1));
  return {
    id: audit.id,
    contractType: audit.contractType,
    title: audit.title,
    startDate: audit.startDate,
    clauses: ordenadas.map((c, i) => paraClausula(c, i, respostas, perguntas)),
  };
}

/** Only the fields a re-evaluation or "Não usar esta análise" may change (DR-09, DR-10). */
export function camposAtualizaveis(c: Clause): Partial<EvaluatedClauseRecord> {
  return {
    level: c.riskLevel,
    explanation: c.explanation,
    legalExcerptId: c.reference?.id ?? undefined,
    doNotUse: c.excluded,
    addedInformation: c.reevaluationNote,
    reevaluationDate: c.reevaluationDate,
  };
}

// ---------- Operations ----------

/** RF13, DR-11, DC-11: saves the whole report once, in one transaction. */
export async function guardarRelatorio(registos: RegistosRelatorio): Promise<void> {
  validarRegistos(registos);
  const bd = await abrirBD();
  const tx = bd.transaction(['audits', 'answers', 'evaluatedClauses'], 'readwrite');
  const existe = await tx.objectStore('audits').get(registos.audit.id);
  if (existe) {
    abortar(tx);
    throw new ErroDados('DC-11: cada auditoria tem um único relatório');
  }
  await Promise.all([
    tx.objectStore('audits').add(registos.audit),
    ...registos.clauses.map((c) => tx.objectStore('evaluatedClauses').add(c)),
    ...registos.answers.map((a) => tx.objectStore('answers').add(a)),
    tx.done,
  ]);
}

async function lerRegistos(id: string): Promise<RegistosRelatorio | null> {
  const bd = await abrirBD();
  const tx = bd.transaction(['audits', 'answers', 'evaluatedClauses'], 'readonly');
  const [audit, answers, clauses] = await Promise.all([
    tx.objectStore('audits').get(id),
    tx.objectStore('answers').index('auditId').getAll(id),
    tx.objectStore('evaluatedClauses').index('auditId').getAll(id),
  ]);
  await tx.done;
  return audit ? { audit, answers, clauses } : null;
}

/** DR-16: a full report, checked against the data rules. Throws ErroDados when it cannot be read. */
export async function lerRelatorio(id: string): Promise<ContractReport | null> {
  const registos = await lerRegistos(id);
  if (!registos) return null;
  validarRegistos(registos);
  return paraRelatorio(registos);
}

export interface RelatorioIlegivel {
  id: string;
  title: string;
}

/** RF14.1, DR-15, SRS 5.7: saved reports, newest first; the ones that cannot be read are listed apart. */
export async function listarRelatorios(): Promise<{ relatorios: ContractReport[]; ilegiveis: RelatorioIlegivel[] }> {
  const bd = await abrirBD();
  const audits = await bd.getAll('audits');
  const relatorios: ContractReport[] = [];
  const ilegiveis: RelatorioIlegivel[] = [];
  for (const a of audits) {
    try {
      const r = await lerRelatorio(a.id);
      if (r) relatorios.push(r);
    } catch {
      ilegiveis.push({ id: a.id, title: typeof a.title === 'string' && a.title ? a.title : 'Relatório' });
    }
  }
  relatorios.sort((x, y) => (x.startDate < y.startDate ? 1 : x.startDate > y.startDate ? -1 : 0));
  return { relatorios, ilegiveis };
}

/** RF09.1, RF09.2, DR-09, DR-10: updates one clause of a saved report, checked against the data rules. */
export async function atualizarClausula(
  auditId: string,
  clauseId: string,
  campos: Partial<EvaluatedClauseRecord>,
): Promise<void> {
  const bd = await abrirBD();
  const tx = bd.transaction(['audits', 'evaluatedClauses'], 'readwrite');
  const [audit, atual] = await Promise.all([
    tx.objectStore('audits').get(auditId),
    tx.objectStore('evaluatedClauses').get(clauseId),
  ]);
  if (!audit || !atual || atual.auditId !== auditId) {
    abortar(tx);
    throw new ErroDados('Cláusula inexistente');
  }
  const novo: EvaluatedClauseRecord = { ...atual };
  for (const [k, v] of Object.entries(campos) as [keyof EvaluatedClauseRecord, unknown][]) {
    if (k === 'id' || k === 'auditId') continue;
    if (v === undefined) delete novo[k];
    else (novo as unknown as Record<string, unknown>)[k] = v;
  }
  // suggestions only for amarelo and vermelho (data dictionary)
  if (novo.level !== 'amarelo' && novo.level !== 'vermelho') novo.reevaluationSuggestions = [];
  try {
    validarClausula(novo, audit.contractType);
  } catch (e) {
    abortar(tx);
    throw e;
  }
  await Promise.all([tx.objectStore('evaluatedClauses').put(novo), tx.done]);
}

/** RF14.2, DR-17, RD-06, DC-16: deletes the audit with its answers and evaluated clauses, in one transaction. */
export async function eliminarRelatorio(id: string): Promise<void> {
  const bd = await abrirBD();
  const tx = bd.transaction(['audits', 'answers', 'evaluatedClauses'], 'readwrite');
  const [idsRespostas, idsClausulas] = await Promise.all([
    tx.objectStore('answers').index('auditId').getAllKeys(id),
    tx.objectStore('evaluatedClauses').index('auditId').getAllKeys(id),
  ]);
  await Promise.all([
    tx.objectStore('audits').delete(id),
    ...idsRespostas.map((k) => tx.objectStore('answers').delete(k)),
    ...idsClausulas.map((k) => tx.objectStore('evaluatedClauses').delete(k)),
    tx.done,
  ]);
}
