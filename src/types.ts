export type ContractType = 'arrendamento' | 'trabalho';

export type ScreenId =
  | 'E01' // Início
  | 'E02' // Tipo de contrato
  | 'E03' // Aviso de privacidade
  | 'E04' // Entrevista (chat)
  | 'E05' // A analisar
  | 'E06' // Relatório de risco
  | 'E07' // Detalhe da cláusula com reavaliação
  | 'E08' // Seleção de cláusulas e formato da minuta
  | 'E09' // Minuta editável
  | 'E10' // Os meus relatórios
  | 'translate_clause'; // Traduzir uma cláusula

export type RiskLevel = 'vermelho' | 'amarelo' | 'verde' | 'sem_fundamento';

/** Legal reference returned by the ByMyself API (RF06); always an article of data/base-legal.json. */
export interface LegalReference {
  id: string;
  diploma: string;
  artigo: string;
  epigrafe: string;
}

/** One interview answer, already masked (RF16.2, DC-06), linked to its clause (DR-04). */
export interface InterviewAnswer {
  clausula: string;
  pergunta: string;
  resposta: string;
  dateTime: string; // ISO 8601, when the answer was given (Answer.dateTime)
  detectedDataTypes?: string[]; // NIF, IBAN, email
}

export interface BaseAnswer {
  pergunta: string;
  resposta: string;
}

export interface Clause {
  id: string;
  orderNumber: number;
  title: string;
  userResponse: string; // answers the classification was based on, as one text (RF08)
  baseAnswers?: BaseAnswer[]; // RF08
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string; // reference as shown to the user
  reference?: LegalReference | null; // RF06; null when sem_fundamento (DC-10)
  reevaluationSuggestions?: string[]; // PRD 7: information the user could add (RF09.1)
  excluded: boolean; // "Não usar esta análise" (EvaluatedClause.doNotUse)
  reevaluated?: boolean; // derived from reevaluationDate, not stored
  reevaluationNote?: string; // EvaluatedClause.addedInformation
  reevaluationDate?: string;
}


export interface DraftFormat {
  type: 'email' | 'mensagem';
  label: string;
  description: string;
}

/** RF12: the draft from /api/minuta; kept in memory only, never saved or sent (DC-15, NFR-23). */
export interface GeneratedDraft {
  format: 'email' | 'mensagem';
  subject?: string; // email only
  content: string;
  selectedClauseIds: string[];
  createdAt: string;
}

/** A saved report as the screens use it (Audit with its EvaluatedClauses and Answers). The draft is never part of it (DC-15). */
export interface ContractReport {
  id: string;
  contractType: ContractType;
  title: string;
  startDate: string;
  clauses: Clause[];
}

export interface SensitiveDataCheckResult {
  hasSensitiveData: boolean;
  maskedText: string;
  detectedTypes: string[];
}
