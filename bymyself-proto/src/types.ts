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

export interface Clause {
  id: string;
  orderNumber: number;
  title: string;
  userResponse: string;
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
  excluded: boolean; // "Não usar esta análise"
  reevaluated?: boolean;
  originalRiskLevel?: RiskLevel;
  reevaluationNote?: string;
}

export interface Question {
  id: string;
  number: number;
  text: string;
  helpExplanation: string;
  helpExample: string;
  quickOptions: string[];
  clauseId: string;
  clauseTitle: string;
  demoScenarioAnswer: string;
}

export interface DraftFormat {
  type: 'email' | 'mensagem';
  label: string;
  description: string;
}

export interface GeneratedDraft {
  format: 'email' | 'mensagem';
  content: string;
  selectedClauseIds: string[];
  createdAt: string;
}

export interface ContractReport {
  id: string;
  contractType: ContractType;
  title: string;
  createdAt: string;
  clauses: Clause[];
  draft?: GeneratedDraft;
  userAnswersRecord: Record<string, string>;
}

export interface SensitiveDataCheckResult {
  hasSensitiveData: boolean;
  maskedText: string;
  detectedTypes: string[];
}
