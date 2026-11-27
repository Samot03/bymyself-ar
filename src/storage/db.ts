// On-device database (RF13, RNF02, RNF03): one IndexedDB store per class of docs/domain-model.md.
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ContractType, RiskLevel } from '../types';

export const NOME_BD = 'bymyself';
export const VERSAO_BD = 1;
/** Prototype data in the old simulated format, removed on first start (decision E). */
export const CHAVE_ANTIGA = 'bymyself_reports_v1';

// ---------- Records (docs/data-dictionary.md) ----------
export interface ContractTypeRecord {
  code: ContractType;
  name: string;
}

export interface AuditRecord {
  id: string; // UUID
  contractType: ContractType;
  title: string;
  startDate: string; // ISO 8601, set on E03 (decision D)
}

export interface AnswerRecord {
  id: string; // UUID
  auditId: string;
  clauseId: string;
  text: string; // already masked (DC-06)
  dateTime: string;
  detectedDataTypes?: string[];
}

export interface EvaluatedClauseRecord {
  id: string; // UUID
  auditId: string;
  legalExcerptId?: string; // absent when level = sem_fundamento (DC-10)
  title: string;
  level: RiskLevel; // verde, amarelo, vermelho, sem_fundamento (= green, yellow, red, no_basis)
  explanation: string;
  doNotUse: boolean;
  addedInformation?: string;
  reevaluationDate?: string;
  reevaluationSuggestions: string[];
}

export const TIPOS_CONTRATO: ContractTypeRecord[] = [
  { code: 'arrendamento', name: 'Arrendamento' },
  { code: 'trabalho', name: 'Trabalho' },
];

interface EsquemaBD extends DBSchema {
  contractTypes: { key: string; value: ContractTypeRecord };
  audits: { key: string; value: AuditRecord };
  answers: { key: string; value: AnswerRecord; indexes: { auditId: string; clauseId: string } };
  evaluatedClauses: { key: string; value: EvaluatedClauseRecord; indexes: { auditId: string } };
}

export type BD = IDBPDatabase<EsquemaBD>;

let ligacao: Promise<BD> | null = null;

export function abrirBD(): Promise<BD> {
  ligacao ??= openDB<EsquemaBD>(NOME_BD, VERSAO_BD, {
    upgrade(db, _antiga, _nova, tx) {
      db.createObjectStore('contractTypes', { keyPath: 'code' });
      db.createObjectStore('audits', { keyPath: 'id' });
      const respostas = db.createObjectStore('answers', { keyPath: 'id' });
      respostas.createIndex('auditId', 'auditId');
      respostas.createIndex('clauseId', 'clauseId');
      const clausulas = db.createObjectStore('evaluatedClauses', { keyPath: 'id' });
      clausulas.createIndex('auditId', 'auditId');
      for (const t of TIPOS_CONTRATO) void tx.objectStore('contractTypes').put(t); // DR-01
    },
  }).catch((e) => {
    ligacao = null;
    throw e;
  });
  return ligacao;
}

/** Closes the connection (used by tests to simulate a reload). */
export async function fecharBD(): Promise<void> {
  if (!ligacao) return;
  const bd = await ligacao.catch(() => null);
  bd?.close();
  ligacao = null;
}

/** First start: drop the old prototype data and ask the browser to keep this site's data (decisions E, G). */
export async function prepararArmazenamento(): Promise<void> {
  try {
    localStorage.removeItem(CHAVE_ANTIGA);
  } catch {
    /* storage not available: nothing to remove */
  }
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* not supported: data still persists, it may just be evicted under storage pressure */
  }
}
