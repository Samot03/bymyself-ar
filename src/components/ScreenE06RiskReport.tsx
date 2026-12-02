import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileEdit,
  HelpCircle,
  Home,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { Clause, ContractReport, RiskLevel } from '../types';

interface ScreenE06RiskReportProps {
  report: ContractReport;
  saveWarning?: string | null; // RF13: the report could not be saved on the device
  onSelectClauseForDetail: (clause: Clause) => void;
  onProceedToDraft: () => void;
  onGoHome: () => void;
}

export const ScreenE06RiskReport: React.FC<ScreenE06RiskReportProps> = ({
  report,
  saveWarning,
  onSelectClauseForDetail,
  onProceedToDraft,
  onGoHome,
}) => {
  // Counts for the traffic light summary
  const redCount = report.clauses.filter((c) => !c.excluded && c.riskLevel === 'vermelho').length;
  const yellowCount = report.clauses.filter((c) => !c.excluded && c.riskLevel === 'amarelo').length;
  const greenCount = report.clauses.filter((c) => !c.excluded && c.riskLevel === 'verde').length;
  const noFundCount = report.clauses.filter(
    (c) => !c.excluded && c.riskLevel === 'sem_fundamento'
  ).length;

  const renderRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case 'vermelho':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
            <span>Vermelho: Muito grave</span>
          </span>
        );
      case 'amarelo':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Amarelo: Problema leve</span>
          </span>
        );
      case 'verde':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verde: Seguro</span>
          </span>
        );
      case 'sem_fundamento':
      default:
        // CA03 / RF07: Cinzento, sem cor de risco
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>Sem fundamento suficiente</span>
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Sticky Header */}
      <div className="p-4 bg-white border-b border-slate-200 shrink-0 shadow-xs z-10">
        <div className="flex items-center justify-start mb-1">
          <button
            type="button"
            onClick={onGoHome}
            className="text-xs font-medium text-slate-500 hover:text-teal-700 flex items-center gap-1 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Início</span>
          </button>
        </div>

        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          Relatório de Risco do Contrato
        </h2>
        <p className="text-[11px] text-slate-500">
          {report.contractType === 'arrendamento' ? 'Arrendamento Habitacional' : 'Contrato de Trabalho'} · {report.clauses.length} cláusulas avaliadas
        </p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* RN05: Aviso sempre visível no relatório */}
        <div className="p-3 bg-amber-50 border border-amber-200/90 rounded-2xl flex items-start gap-2.5 shadow-xs">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-amber-900 leading-snug">
            <strong>Aviso legal:</strong> Este relatório é informativo e não substitui aconselhamento jurídico.
            <span className="block mt-1">Conteúdo gerado por inteligência artificial.</span>
          </p>
        </div>

        {saveWarning && (
          <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-900">
            {saveWarning}
          </div>
        )}

        {/* Traffic Light Summary Cards (RN06) */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
            Semáforo de Risco Geral
          </span>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="p-2 rounded-xl bg-rose-50 border border-rose-200">
              <span className="text-base font-black text-rose-700 block leading-tight">
                {redCount}
              </span>
              <span className="text-[9px] font-bold text-rose-800 uppercase">Muito grave</span>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-base font-black text-amber-700 block leading-tight">
                {yellowCount}
              </span>
              <span className="text-[9px] font-bold text-amber-800 uppercase">Problema leve</span>
            </div>
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-base font-black text-emerald-700 block leading-tight">
                {greenCount}
              </span>
              <span className="text-[9px] font-bold text-emerald-800 uppercase">Seguro</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-base font-black text-slate-700 block leading-tight">
                {noFundCount}
              </span>
              <span className="text-[9px] font-bold text-slate-600 uppercase">Sem Base</span>
            </div>
          </div>
        </div>

        {/* Clauses List (CA02, CA03, RF05, RF06, RF07, RF08) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Cláusulas Analisadas
            </span>
            <span className="text-[10px] text-slate-500">
              Clica para ver detalhes ou reavaliar
            </span>
          </div>

          {report.clauses.map((clause) => {
            const isExcluded = clause.excluded;

            return (
              <div
                key={clause.id}
                onClick={() => onSelectClauseForDetail(clause)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectClauseForDetail(clause);
                  }
                }}
                role="button"
                tabIndex={0}
                className={`bg-white rounded-2xl border p-4 transition-all shadow-xs hover:border-teal-400 cursor-pointer ${
                  isExcluded
                    ? 'opacity-50 border-slate-200 bg-slate-50/70'
                    : clause.riskLevel === 'vermelho'
                    ? 'border-rose-200'
                    : clause.riskLevel === 'amarelo'
                    ? 'border-amber-200'
                    : clause.riskLevel === 'verde'
                    ? 'border-emerald-200'
                    : 'border-slate-300'
                }`}
              >
                {/* Header of Clause card */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-slate-900 leading-snug">
                      {clause.title}
                    </span>
                    {clause.reevaluated && (
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 inline-block w-fit">
                        ✓ Reavaliada com novos dados
                      </span>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                </div>

                {/* Risk Level Badge (RN06, CA02, CA03) */}
                <div className="mb-2.5">
                  {isExcluded ? (
                    <span className="text-xs font-bold text-slate-600 italic bg-slate-100 px-2 py-0.5 rounded">
                      Análise não utilizada (excluída)
                    </span>
                  ) : (
                    renderRiskBadge(clause.riskLevel)
                  )}
                </div>

                {/* Com base no que disseste */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 mb-2">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                    Com base no que disseste:
                  </p>
                  {clause.baseAnswers?.length ? (
                    clause.baseAnswers.map((a, i) => (
                      <p key={i} className="italic text-slate-800 mt-0.5">
                        "{a.resposta}"
                      </p>
                    ))
                  ) : (
                    <p className="italic text-slate-800 mt-0.5">"{clause.userResponse}"</p>
                  )}
                  {clause.reevaluated && clause.reevaluationNote && (
                    <div className="mt-2 pt-2 border-t border-slate-200">
                      <p className="text-[10px] font-bold text-teal-800 uppercase tracking-wide">
                        Informação acrescentada na reavaliação:
                      </p>
                      <p className="italic text-teal-950 mt-0.5">
                        "{clause.reevaluationNote}"
                      </p>
                    </div>
                  )}
                </div>

                {/* RF05: Explicação em linguagem simples */}
                <p className="text-xs text-slate-700 leading-relaxed mb-2.5">
                  {clause.explanation}
                </p>

                {/* RF06, RN04: Referência legal */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-50/80 px-2.5 py-1.5 rounded-lg border border-slate-100">
                  <Info className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="font-medium text-slate-600">
                    Ref: {clause.legalReference}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-2">
        <button
          type="button"
          onClick={onProceedToDraft}
          className="w-full min-h-[46px] bg-teal-700 hover:bg-teal-800 text-white rounded-2xl font-bold text-xs shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <FileEdit className="w-4 h-4" />
          <span>Gerar Minuta de Negociação</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-[10px] text-center text-slate-500">
          Guardado no teu dispositivo, sem necessidade de conta.
        </p>
      </div>
    </div>
  );
};
