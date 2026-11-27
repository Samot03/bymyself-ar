/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Clause, ContractReport, ContractType, GeneratedDraft, InterviewAnswer, ScreenId } from './types';
import { prepararArmazenamento } from './storage/db';
import {
  atualizarClausula,
  camposAtualizaveis,
  eliminarRelatorio,
  guardarRelatorio,
  lerRelatorio,
  listarRelatorios,
  type RelatorioIlegivel,
} from './storage/reports';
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
  const [auditStartDate, setAuditStartDate] = useState<string | null>(null);
  const [interviewAnswers, setInterviewAnswers] = useState<InterviewAnswer[]>([]);
  const [currentReport, setCurrentReport] = useState<ContractReport | null>(null);
  const [selectedClause, setSelectedClause] = useState<Clause | null>(null);

  // Persistence on the device (IndexedDB): RF13, RF14.1, RNF02
  const [savedReports, setSavedReports] = useState<ContractReport[]>([]);
  const [unreadableReports, setUnreadableReports] = useState<RelatorioIlegivel[]>([]);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);

  // The draft only lives in memory (DC-15, NFR-23)
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);

  // Modals & Controls
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isExpandedView, setIsExpandedView] = useState(false);

  const refreshReports = useCallback(async () => {
    try {
      const { relatorios, ilegiveis } = await listarRelatorios();
      setSavedReports(relatorios);
      setUnreadableReports(ilegiveis);
    } catch {
      setSavedReports([]);
      setUnreadableReports([]);
    }
  }, []);

  useEffect(() => {
    void prepararArmazenamento().then(refreshReports);
  }, [refreshReports]);

  const handleStartNewAnalysis = () => {
    setCurrentAuditId(null);
    setInterviewAnswers([]);
    setCurrentReport(null);
    setSelectedClause(null);
    setDraft(null);
    setCurrentScreen('E02');
  };

  // RF01, RN03: the contract type is chosen before anything else
  const handleSelectContractType = (type: ContractType) => {
    setSelectedContractType(type);
    setCurrentScreen('E03');
  };

  const handleProceedFromPrivacy = () => {
    setCurrentAuditId(newAuditId());
    setAuditStartDate(new Date().toISOString()); // decision D: the audit starts on E03
    setInterviewAnswers([]);
    setCurrentScreen('E04');
  };

  const handleInterviewCompleted = useCallback((answers: InterviewAnswer[]) => {
    setInterviewAnswers(answers);
    setCurrentScreen('E05');
  }, []);

  // RF13, DR-11, DC-11: the report is saved automatically, once, when it is generated
  const handleAnalysisFinished = useCallback(
    async (clauses: ClausulaRelatorio[]) => {
      const { registos, relatorio } = buildReport(
        {
          id: currentAuditId ?? newAuditId(),
          contractType: selectedContractType,
          startDate: auditStartDate ?? new Date().toISOString(),
        },
        interviewAnswers,
        clauses,
      );
      try {
        await guardarRelatorio(registos);
        setSaveWarning(null);
      } catch {
        setSaveWarning('Não foi possível guardar este relatório no dispositivo.');
      }
      setCurrentReport(relatorio);
      setCurrentScreen('E06');
      void refreshReports();
    },
    [currentAuditId, selectedContractType, auditStartDate, interviewAnswers, refreshReports],
  );

  const handleSelectClause = (clause: Clause) => {
    setSelectedClause(clause);
    setCurrentScreen('E07');
  };

  // RF09.1, RF09.2, DR-09, DR-10: the updated clause replaces the previous one in the same saved report
  const handleUpdateClause = (updatedClause: Clause) => {
    if (!currentReport) return;
    const reportId = currentReport.id;
    setCurrentReport({
      ...currentReport,
      clauses: currentReport.clauses.map((c) => (c.id === updatedClause.id ? updatedClause : c)),
    });
    setSelectedClause(updatedClause);
    atualizarClausula(reportId, updatedClause.id, camposAtualizaveis(updatedClause))
      .then(refreshReports)
      .catch(() => setSaveWarning('Não foi possível guardar a alteração no dispositivo.'));
  };

  const handleProceedToDraft = () => {
    if (!currentReport) return;
    setCurrentScreen('E08');
  };

  // E08/E09 still use the simulated draft until /api/minuta is connected (UC-006).
  // The draft is kept in memory only and never saved (DC-15).
  const handleGenerateDraft = (format: 'email' | 'mensagem', selectedIds: string[]) => {
    if (!currentReport) return;
    const selectedClauses = currentReport.clauses.filter((c) => selectedIds.includes(c.id));
    const content = generateDraftContent(currentReport.contractType, selectedClauses, format);
    setDraft({ format, content, selectedClauseIds: selectedIds, createdAt: new Date().toISOString() });
    setCurrentScreen('E09');
  };

  const handleEditDraft = (newContent: string) => {
    setDraft((d) => (d ? { ...d, content: newContent } : d));
  };

  // RF14.1, DR-16, SRS 5.7: read the report from the device (works offline, RNF02)
  const handleOpenReport = async (report: ContractReport) => {
    let aberto: ContractReport | null;
    try {
      aberto = await lerRelatorio(report.id);
    } catch {
      aberto = null;
    }
    if (!aberto) {
      void refreshReports(); // it became unreadable or was removed: the list shows it
      return;
    }
    setCurrentReport(aberto);
    setSelectedContractType(aberto.contractType);
    setSaveWarning(null);
    setDraft(null);
    setCurrentScreen('E06');
  };

  // RF14.2, DR-17, RN-06: delete the audit with its answers and clauses (confirmation in E10)
  const handleDeleteReport = async (id: string) => {
    try {
      await eliminarRelatorio(id);
    } catch {
      /* the list is refreshed below and still shows the report */
    }
    if (currentReport?.id === id) setCurrentReport(null);
    await refreshReports();
  };

  // FE4, RN07: leaving midway discards the state and saves nothing
  const handleConfirmExit = () => {
    setIsExitModalOpen(false);
    setCurrentAuditId(null);
    setAuditStartDate(null);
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
            onAnalysisComplete={(c) => void handleAnalysisFinished(c)}
            onCancel={requestExit}
          />
        )}

        {currentScreen === 'E06' && currentReport && (
          <ScreenE06RiskReport
            report={currentReport}
            saveWarning={saveWarning}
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

        {currentScreen === 'E09' && draft && (
          <ScreenE09DraftEditor
            draft={draft}
            onBack={() => setCurrentScreen('E08')}
            onViewReports={() => {
              setDraft(null);
              setCurrentScreen('E10');
            }}
            onSaveEditedDraft={handleEditDraft}
          />
        )}

        {currentScreen === 'E10' && (
          <ScreenE10MyReports
            reports={savedReports}
            unreadable={unreadableReports}
            onOpenReport={(r) => void handleOpenReport(r)}
            onDeleteReport={(id) => void handleDeleteReport(id)}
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
