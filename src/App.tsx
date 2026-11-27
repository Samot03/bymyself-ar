/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Clause, ContractReport, ContractType, InterviewAnswer, ScreenId } from './types';
import { getSavedReports, saveReport, deleteReport } from './utils/storage';
import { generateDraftContent } from './data/contractsData';
import { buildReport, newAuditId } from './utils/report';
import type { ClausulaRelatorio } from './api/client';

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

export default function App() {
  // Navigation state
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('E01');
  const [selectedContractType, setSelectedContractType] = useState<ContractType>('arrendamento');

  // Active audit (kept in memory only until the report is generated: RN07, DC-07)
  const [currentAuditId, setCurrentAuditId] = useState<string | null>(null);
  const [interviewAnswers, setInterviewAnswers] = useState<InterviewAnswer[]>([]);
  const [currentReport, setCurrentReport] = useState<ContractReport | null>(null);
  const [selectedClause, setSelectedClause] = useState<Clause | null>(null);

  // Persistence
  const [savedReports, setSavedReports] = useState<ContractReport[]>([]);

  // Modals & Controls
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isExpandedView, setIsExpandedView] = useState(false);

  useEffect(() => {
    setSavedReports(getSavedReports());
  }, []);

  const handleStartNewAnalysis = () => {
    setCurrentAuditId(null);
    setInterviewAnswers([]);
    setCurrentReport(null);
    setSelectedClause(null);
    setCurrentScreen('E02');
  };

  // RF01, RN03: the contract type is chosen before anything else
  const handleSelectContractType = (type: ContractType) => {
    setSelectedContractType(type);
    setCurrentScreen('E03');
  };

  const handleProceedFromPrivacy = () => {
    setCurrentAuditId(newAuditId());
    setInterviewAnswers([]);
    setCurrentScreen('E04');
  };

  const handleInterviewCompleted = useCallback((answers: InterviewAnswer[]) => {
    setInterviewAnswers(answers);
    setCurrentScreen('E05');
  }, []);

  // RF13, DC-11: the report is saved once, when it is generated
  const handleAnalysisFinished = useCallback(
    (clauses: ClausulaRelatorio[]) => {
      const report = buildReport(currentAuditId ?? newAuditId(), selectedContractType, interviewAnswers, clauses);
      saveReport(report);
      setCurrentReport(report);
      setSavedReports(getSavedReports());
      setCurrentScreen('E06');
    },
    [currentAuditId, selectedContractType, interviewAnswers],
  );

  const handleSelectClause = (clause: Clause) => {
    setSelectedClause(clause);
    setCurrentScreen('E07');
  };

  // RF09.1, RF09.2: the updated clause replaces the previous one in the same report
  const handleUpdateClause = (updatedClause: Clause) => {
    if (!currentReport) return;
    const updatedReport: ContractReport = {
      ...currentReport,
      clauses: currentReport.clauses.map((c) => (c.id === updatedClause.id ? updatedClause : c)),
    };
    saveReport(updatedReport);
    setCurrentReport(updatedReport);
    setSelectedClause(updatedClause);
    setSavedReports(getSavedReports());
  };

  const handleProceedToDraft = () => {
    if (!currentReport) return;
    setCurrentScreen('E08');
  };

  // E08/E09 still use the simulated draft until /api/minuta is connected (UC-006)
  const handleGenerateDraft = (format: 'email' | 'mensagem', selectedIds: string[]) => {
    if (!currentReport) return;
    const selectedClauses = currentReport.clauses.filter((c) => selectedIds.includes(c.id));
    const content = generateDraftContent(currentReport.contractType, selectedClauses, format);
    const updatedReport: ContractReport = {
      ...currentReport,
      draft: { format, content, selectedClauseIds: selectedIds, createdAt: new Date().toISOString() },
    };
    saveReport(updatedReport);
    setCurrentReport(updatedReport);
    setSavedReports(getSavedReports());
    setCurrentScreen('E09');
  };

  const handleSaveEditedDraft = (newContent: string) => {
    if (!currentReport || !currentReport.draft) return;
    const updatedReport: ContractReport = {
      ...currentReport,
      draft: { ...currentReport.draft, content: newContent },
    };
    saveReport(updatedReport);
    setCurrentReport(updatedReport);
  };

  const handleOpenReport = (report: ContractReport) => {
    setCurrentReport(report);
    setSelectedContractType(report.contractType);
    setCurrentScreen('E06');
  };

  const handleDeleteReport = (id: string) => {
    deleteReport(id);
    setSavedReports(getSavedReports());
    if (currentReport?.id === id) setCurrentReport(null);
  };

  // FE4, RN07: leaving midway discards the state and saves nothing
  const handleConfirmExit = () => {
    setIsExitModalOpen(false);
    setCurrentAuditId(null);
    setInterviewAnswers([]);
    setCurrentReport(null);
    setCurrentScreen('E01');
  };

  const requestExit = useCallback(() => setIsExitModalOpen(true), []);

  return (
    <>
      <PhoneFrame
        currentScreenId={currentScreen}
        isExpandedView={isExpandedView}
        onToggleView={() => setIsExpandedView((prev) => !prev)}
      >
        {currentScreen === 'E01' && (
          <ScreenE01Home
            savedCount={savedReports.length}
            onStartNew={handleStartNewAnalysis}
            onViewSaved={() => setCurrentScreen('E10')}
            onTranslateClause={() => setCurrentScreen('translate_clause')}
          />
        )}

        {currentScreen === 'translate_clause' && <ScreenTranslateClause onBack={() => setCurrentScreen('E01')} />}

        {currentScreen === 'E02' && (
          <ScreenE02ContractType onBack={() => setCurrentScreen('E01')} onSelectType={handleSelectContractType} />
        )}

        {currentScreen === 'E03' && (
          <ScreenE03PrivacyWarning onBack={() => setCurrentScreen('E02')} onProceed={handleProceedFromPrivacy} />
        )}

        {currentScreen === 'E04' && (
          <ScreenE04InterviewChat
            key={currentAuditId ?? 'entrevista'}
            contractType={selectedContractType}
            onComplete={handleInterviewCompleted}
            onRequestExit={requestExit}
          />
        )}

        {currentScreen === 'E05' && (
          <ScreenE05Analyzing
            contractType={selectedContractType}
            answers={interviewAnswers}
            onAnalysisComplete={handleAnalysisFinished}
            onCancel={requestExit}
          />
        )}

        {currentScreen === 'E06' && currentReport && (
          <ScreenE06RiskReport
            report={currentReport}
            onSelectClauseForDetail={handleSelectClause}
            onProceedToDraft={handleProceedToDraft}
            onGoHome={() => setCurrentScreen('E01')}
          />
        )}

        {currentScreen === 'E07' && selectedClause && currentReport && (
          <ScreenE07ClauseDetail
            clause={selectedClause}
            contractType={currentReport.contractType}
            onBack={() => setCurrentScreen('E06')}
            onUpdateClause={handleUpdateClause}
          />
        )}

        {currentScreen === 'E08' && currentReport && (
          <ScreenE08DraftSelection
            report={currentReport}
            onBack={() => setCurrentScreen('E06')}
            onGenerateDraft={handleGenerateDraft}
          />
        )}

        {currentScreen === 'E09' && currentReport && (
          <ScreenE09DraftEditor
            report={currentReport}
            onBack={() => setCurrentScreen('E08')}
            onViewReports={() => setCurrentScreen('E10')}
            onSaveEditedDraft={handleSaveEditedDraft}
          />
        )}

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

      {/* RN07: exit confirmation midway through the audit (E04, and "Cancelar" on E05) */}
      <ExitConfirmModal
        isOpen={isExitModalOpen}
        onConfirm={handleConfirmExit}
        onCancel={() => setIsExitModalOpen(false)}
      />
    </>
  );
}
