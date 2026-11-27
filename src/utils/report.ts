// Builds the report shown in E06 from the API response (RF04 to RF08).
import { formatarReferencia, ROTULO_NIVEL, type ClausulaRelatorio } from '../api/client';
import type { Clause, ContractReport, ContractType, InterviewAnswer } from '../types';

export function toClause(c: ClausulaRelatorio, index: number): Clause {
  return {
    id: `c${index + 1}`,
    orderNumber: index + 1,
    title: c.titulo,
    userResponse: c.respostasBase.map((r) => r.resposta).join(' · '),
    baseAnswers: c.respostasBase,
    riskLevel: c.nivel,
    riskLabel: ROTULO_NIVEL[c.nivel],
    explanation: c.explicacao,
    reference: c.referencia,
    legalReference: formatarReferencia(c.referencia),
    reevaluationSuggestions: c.sugestoesReavaliacao,
    excluded: false,
  };
}

export const REPORT_TITLE: Record<ContractType, string> = {
  arrendamento: 'Contrato de Arrendamento Habitacional',
  trabalho: 'Contrato Individual de Trabalho',
};

export function newAuditId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `audit_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function buildReport(
  id: string,
  contractType: ContractType,
  answers: InterviewAnswer[],
  clauses: ClausulaRelatorio[],
): ContractReport {
  return {
    id,
    contractType,
    title: REPORT_TITLE[contractType],
    createdAt: new Date().toISOString(),
    clauses: clauses.map(toClause),
    answers,
  };
}
