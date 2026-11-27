// Turns the API report into the records saved on the device (RF13) and into the report shown in E06.
import { agruparPorClausula, type ClausulaRelatorio } from '../api/client';
import type { AnswerRecord, EvaluatedClauseRecord } from '../storage/db';
import { paraRelatorio, type RegistosRelatorio } from '../storage/reports';
import { uuidv7 } from '../storage/uuid';
import type { ContractReport, ContractType, InterviewAnswer } from '../types';

export const REPORT_TITLE: Record<ContractType, string> = {
  arrendamento: 'Contrato de Arrendamento Habitacional',
  trabalho: 'Contrato Individual de Trabalho',
};

export function newAuditId(): string {
  return uuidv7();
}

/**
 * The API returns one clause per group of answers, in the order of agruparPorClausula (SRS 5.3), so
 * clause i is based on group i. Each answer is linked to its clause (RN-07, Answer.clauseId).
 */
export function buildReport(
  audit: { id: string; contractType: ContractType; startDate: string },
  answers: InterviewAnswer[],
  apiClauses: ClausulaRelatorio[],
): { registos: RegistosRelatorio; relatorio: ContractReport } {
  const grupos = agruparPorClausula(answers).map((g) => g.clausula.toLowerCase());
  const agora = Date.now();
  const clauses: EvaluatedClauseRecord[] = apiClauses.map((c, i) => ({
    id: uuidv7(agora + i), // increasing ids keep the report order
    auditId: audit.id,
    ...(c.referencia ? { legalExcerptId: c.referencia.id } : {}),
    title: c.titulo,
    level: c.nivel,
    explanation: c.explicacao,
    doNotUse: false,
    reevaluationSuggestions: c.sugestoesReavaliacao ?? [],
  }));
  const perguntas = new Map<string, string>();
  const answerRecords: AnswerRecord[] = answers.map((a, i) => {
    const grupo = grupos.indexOf(a.clausula.trim().toLowerCase());
    const id = uuidv7(agora + i);
    perguntas.set(id, a.pergunta);
    return {
      id,
      auditId: audit.id,
      clauseId: clauses[grupo]?.id ?? '',
      text: a.resposta,
      dateTime: a.dateTime,
      ...(a.detectedDataTypes?.length ? { detectedDataTypes: a.detectedDataTypes } : {}),
    };
  });
  const registos: RegistosRelatorio = {
    audit: { id: audit.id, contractType: audit.contractType, title: REPORT_TITLE[audit.contractType], startDate: audit.startDate },
    answers: answerRecords,
    clauses,
  };
  return { registos, relatorio: paraRelatorio(registos, perguntas) };
}
