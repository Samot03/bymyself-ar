/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Clause, ContractReport, ContractType, ScreenId } from './types';
import { getSavedReports, saveReport, deleteReport } from './utils/storage';
import {
  evaluateLeaseResponses,
  evaluateWorkResponses,
  generateDraftContent,
} from './data/contractsData';

// Components
import { PhoneFrame } from './components/PhoneFrame';
import { ScreenE01Home } from './components/ScreenE01Home';
import { ScreenE02ContractType } from './components/ScreenE02ContractType';
import { ScreenE03PrivacyWarning } from './components/ScreenE03PrivacyWarning';
import { ScreenE04InterviewChat } from './components/ScreenE04InterviewChat';
import { ScreenE05Analyzing } from './components/ScreenE05Analyzing';
import { ScreenE06RiskReport } from './components/ScreenE06RiskReport';
import { ScreenE07ClauseDetail } from './components/ScreenE07ClauseDetail';
import { ScreenE08DraftSelection } from './components/ScreenE08DraftSelection';
import { ScreenE09DraftEditor } from './components/ScreenE09DraftEditor';
import { ScreenE10MyReports } from './components/ScreenE10MyReports';
import { ScreenTranslateClause } from './components/ScreenTranslateClause';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { TestCriteriaModal } from './components/TestCriteriaModal';

export default function App() {
  // Navigation state
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('E01');
  const [selectedContractType, setSelectedContractType] = useState<ContractType>('arrendamento');

  // Active analysis data & Audit Unique Identifier
  const [currentAuditId, setCurrentAuditId] = useState<string | null>(null);
  const [interviewAnswers, setInterviewAnswers] = useState<Record<string, string>>({});
  const [currentReport, setCurrentReport] = useState<ContractReport | null>(null);
  const [selectedClause, setSelectedClause] = useState<Clause | null>(null);

  // Persistence
  const [savedReports, setSavedReports] = useState<ContractReport[]>([]);

  // Modals & Controls
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isTestCriteriaOpen, setIsTestCriteriaOpen] = useState(false);
  const [isExpandedView, setIsExpandedView] = useState(false);

  // Demo simulation flags
  const [simulateFailureInInterview, setSimulateFailureInInterview] = useState(false);

  // Load saved reports on mount
  useEffect(() => {
    const list = getSavedReports();
    setSavedReports(list);
  }, []);

  // Quick Demo: Preenche o cenário completo do Tiago (CA01)
  const handleQuickDemoLease = () => {
    const auditId = 'audit_demo_tiago';
    const answers: Record<string, string> = {
      q1_caucao: 'Pediram-me 3 rendas de caução',
      q2_animais: 'Proibição total de qualquer animal',
      q3_obras: 'Obras de conservação ficam todas a cargo do inquilino',
      q4_pagamento: 'Renda paga até ao dia 8 de cada mês',
      q5_arrecadacao: 'Uso de arrecadação "a combinar verbalmente"',
    };

    setSelectedContractType('arrendamento');
    setInterviewAnswers(answers);
    setCurrentAuditId(auditId);

    const clauses = evaluateLeaseResponses(answers);
    const newReport: ContractReport = {
      id: auditId,
      contractType: 'arrendamento',
      title: 'Contrato de Arrendamento - Apartamento Tiago',
      createdAt: new Date().toISOString(),
      clauses,
      userAnswersRecord: answers,
    };

    saveReport(newReport);
    setCurrentReport(newReport);
    setSavedReports(getSavedReports());
    setCurrentScreen('E06');
  };

  // Triggers interview with NIF / Sensitive data test preset (CA05)
  const handleTestMaskingShortcut = () => {
    setSelectedContractType('arrendamento');
    setCurrentScreen('E04');
  };

  // Triggers interview with Failure simulation enabled (CA06)
  const handleTestFailureShortcut = () => {
    setSelectedContractType('arrendamento');
    setSimulateFailureInInterview(true);
    setCurrentScreen('E04');
  };

  // Navigation handlers
  const handleStartNewAnalysis = () => {
    setCurrentAuditId(null);
    setInterviewAnswers({});
    setCurrentReport(null);
    setSelectedClause(null);
    setCurrentScreen('E02');
  };

  const handleSelectContractType = (type: ContractType) => {
    setSelectedContractType(type);
    setCurrentScreen('E03');
  };

  const handleProceedFromPrivacy = () => {
    setCurrentScreen('E04');
  };

  // Interview completed -> Unique Audit Identifier created here
  const handleInterviewCompleted = (answers: Record<string, string>) => {
    // 1. Cada auditoria tem um identificador único, criado quando a entrevista termina
    const uniqueAuditId = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    setCurrentAuditId(uniqueAuditId);
    setInterviewAnswers(answers);
    setCurrentScreen('E05');
  };

  // Analyzing completed -> Generate report once
  const handleAnalysisFinished = () => {
    const auditId = currentAuditId || `audit_${Date.now()}`;

    // 2. O relatório é guardado uma só vez, quando é gerado pela primeira vez
    const existing = getSavedReports().find((r) => r.id === auditId);
    if (existing) {
      setCurrentReport(existing);
      setCurrentScreen('E06');
      return;
    }

    const clauses =
      selectedContractType === 'arrendamento'
        ? evaluateLeaseResponses(interviewAnswers)
        : evaluateWorkResponses(interviewAnswers);

    const report: ContractReport = {
      id: auditId,
      contractType: selectedContractType,
      title:
        selectedContractType === 'arrendamento'
          ? 'Contrato de Arrendamento Habitacional'
          : 'Contrato Individual de Trabalho',
      createdAt: new Date().toISOString(),
      clauses,
      userAnswersRecord: interviewAnswers,
    };

    // 4. Antes de guardar, verifica se já existe um relatório com esse identificador. Se existir, substitui-o.
    saveReport(report);
    setCurrentReport(report);
    setSavedReports(getSavedReports());
    setCurrentScreen('E06');
  };

  // Clause detail selection (E06 -> E07)
  const handleSelectClause = (clause: Clause) => {
    setSelectedClause(clause);
    setCurrentScreen('E07');
  };

  // Update clause after reevaluation (RF09, CA04)
  const handleUpdateClause = (updatedClause: Clause) => {
    if (!currentReport) return;

    const updatedClauses = currentReport.clauses.map((c) =>
      c.id === updatedClause.id ? updatedClause : c
    );

    const updatedReport: ContractReport = {
      ...currentReport,
      clauses: updatedClauses,
    };

    saveReport(updatedReport);
    setCurrentReport(updatedReport);
    setSelectedClause(updatedClause);
    setSavedReports(getSavedReports());
  };

  // Proceed to draft selection (E06 -> E08)
  const handleProceedToDraft = () => {
    if (!currentReport) return;
    setCurrentScreen('E08');
  };

  // Generate Draft (E08 -> E09)
  const handleGenerateDraft = (format: 'email' | 'mensagem', selectedIds: string[]) => {
    if (!currentReport) return;

    const selectedClauses = currentReport.clauses.filter((c) => selectedIds.includes(c.id));
    const content = generateDraftContent(currentReport.contractType, selectedClauses, format);

    const updatedReport: ContractReport = {
      ...currentReport,
      draft: {
        format,
        content,
        selectedClauseIds: selectedIds,
        createdAt: new Date().toISOString(),
      },
    };

    saveReport(updatedReport);
    setCurrentReport(updatedReport);
    setSavedReports(getSavedReports());
    setCurrentScreen('E09');
  };

  // Save edited draft in E09
  const handleSaveEditedDraft = (newContent: string) => {
    if (!currentReport || !currentReport.draft) return;

    const updatedReport: ContractReport = {
      ...currentReport,
      draft: {
        ...currentReport.draft,
        content: newContent,
      },
    };

    saveReport(updatedReport);
    setCurrentReport(updatedReport);
  };

  // Open existing saved report (E10 -> E06)
  const handleOpenReport = (report: ContractReport) => {
    setCurrentReport(report);
    setSelectedContractType(report.contractType);
    setCurrentScreen('E06');
  };

  // Delete report (E10)
  const handleDeleteReport = (id: string) => {
    deleteReport(id);
    const updated = getSavedReports();
    setSavedReports(updated);
    if (currentReport?.id === id) {
      setCurrentReport(null);
    }
  };

  // Exit interview halfway confirmation (RN07)
  const handleConfirmExit = () => {
    setIsExitModalOpen(false);
    setCurrentAuditId(null);
    setInterviewAnswers({});
    setCurrentReport(null);
    setCurrentScreen('E01');
  };

  return (
    <>
      <PhoneFrame
        currentScreenId={currentScreen}
        onOpenTestCriteria={() => setIsTestCriteriaOpen(true)}
        onQuickDemo={handleQuickDemoLease}
        isExpandedView={isExpandedView}
        onToggleView={() => setIsExpandedView((prev) => !prev)}
      >
        {/* Screen E01: Início */}
        {currentScreen === 'E01' && (
          <ScreenE01Home
            savedCount={savedReports.length}
            onStartNew={handleStartNewAnalysis}
            onViewSaved={() => setCurrentScreen('E10')}
            onQuickDemo={handleQuickDemoLease}
            onTranslateClause={() => setCurrentScreen('translate_clause')}
          />
        )}

        {/* Traduzir uma cláusula */}
        {currentScreen === 'translate_clause' && (
          <ScreenTranslateClause onBack={() => setCurrentScreen('E01')} />
        )}

        {/* Screen E02: Tipo de Contrato */}
        {currentScreen === 'E02' && (
          <ScreenE02ContractType
            onBack={() => setCurrentScreen('E01')}
            onSelectType={handleSelectContractType}
          />
        )}

        {/* Screen E03: Aviso de Privacidade */}
        {currentScreen === 'E03' && (
          <ScreenE03PrivacyWarning
            onBack={() => setCurrentScreen('E02')}
            onProceed={handleProceedFromPrivacy}
          />
        )}

        {/* Screen E04: Entrevista Chat */}
        {currentScreen === 'E04' && (
          <ScreenE04InterviewChat
            contractType={selectedContractType}
            onComplete={handleInterviewCompleted}
            onRequestExit={() => setIsExitModalOpen(true)}
            initialSimulateFailure={simulateFailureInInterview}
          />
        )}

        {/* Screen E05: A analisar */}
        {currentScreen === 'E05' && (
          <ScreenE05Analyzing onAnalysisComplete={handleAnalysisFinished} />
        )}

        {/* Screen E06: Relatório de Risco */}
        {currentScreen === 'E06' && currentReport && (
          <ScreenE06RiskReport
            report={currentReport}
            onSelectClauseForDetail={handleSelectClause}
            onProceedToDraft={handleProceedToDraft}
            onGoHome={() => setCurrentScreen('E01')}
          />
        )}

        {/* Screen E07: Detalhe e Reavaliação de Cláusula */}
        {currentScreen === 'E07' && selectedClause && (
          <ScreenE07ClauseDetail
            clause={selectedClause}
            onBack={() => setCurrentScreen('E06')}
            onUpdateClause={handleUpdateClause}
          />
        )}

        {/* Screen E08: Seleção de Cláusulas e Formato */}
        {currentScreen === 'E08' && currentReport && (
          <ScreenE08DraftSelection
            report={currentReport}
            onBack={() => setCurrentScreen('E06')}
            onGenerateDraft={handleGenerateDraft}
          />
        )}

        {/* Screen E09: Minuta Editável */}
        {currentScreen === 'E09' && currentReport && (
          <ScreenE09DraftEditor
            report={currentReport}
            onBack={() => setCurrentScreen('E08')}
            onViewReports={() => setCurrentScreen('E10')}
            onSaveEditedDraft={handleSaveEditedDraft}
          />
        )}

        {/* Screen E10: Os Meus Relatórios */}
        {currentScreen === 'E10' && (
          <ScreenE10MyReports
            reports={savedReports}
            onOpenReport={handleOpenReport}
            onDeleteReport={handleDeleteReport}
            onStartNew={handleStartNewAnalysis}
            onBackToHome={() => setCurrentScreen('E01')}
          />
        )}
      </PhoneFrame>

      {/* Modal RN07: Confirmação de saída a meio da entrevista */}
      <ExitConfirmModal
        isOpen={isExitModalOpen}
        onConfirm={handleConfirmExit}
        onCancel={() => setIsExitModalOpen(false)}
      />

      {/* Modal CA01-CA07: Matriz interativa de critérios de aceitação */}
      <TestCriteriaModal
        isOpen={isTestCriteriaOpen}
        onClose={() => setIsTestCriteriaOpen(false)}
        onFillDemoLease={handleQuickDemoLease}
        onTestMasking={handleTestMaskingShortcut}
        onTestFailure={handleTestFailureShortcut}
      />
    </>
  );
}
