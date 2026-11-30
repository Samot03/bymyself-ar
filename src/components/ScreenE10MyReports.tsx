import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  FileText,
  FolderOpen,
  HelpCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { ContractReport } from '../types';
import type { RelatorioIlegivel } from '../storage/reports';
import { useDialog } from '../utils/useDialog';

interface ScreenE10MyReportsProps {
  reports: ContractReport[];
  unreadable?: RelatorioIlegivel[]; // SRS 5.7: reports that cannot be read
  onOpenReport: (report: ContractReport) => void;
  onDeleteReport: (id: string) => void;
  onStartNew: () => void;
  onBackToHome: () => void;
}

export const ScreenE10MyReports: React.FC<ScreenE10MyReportsProps> = ({
  reports,
  unreadable = [],
  onOpenReport,
  onDeleteReport,
  onStartNew,
  onBackToHome,
}) => {
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-white border-b border-slate-200 shrink-0 shadow-xs">
        <div className="flex items-center justify-start mb-2">
          <button
            type="button"
            onClick={onBackToHome}
            className="p-1 -ml-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Início</span>
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Os Meus Relatórios
            </h2>
            <p className="text-[11px] text-slate-500">
              Guardados localmente no teu dispositivo
            </p>
          </div>

          <button
            type="button"
            onClick={onStartNew}
            className="p-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Novo</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {reports.length === 0 && unreadable.length === 0 ? (
          /* Empty State (Feedback sem resultados) */
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-6 bg-white rounded-2xl border border-dashed border-slate-200">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
              <FolderOpen className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Ainda não tens relatórios guardados
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mb-5 leading-relaxed">
              Faz a tua primeira análise sobre um contrato de arrendamento ou de trabalho para consultares aqui o relatório de risco a qualquer altura, mesmo sem internet.
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Criar o primeiro relatório</span>
            </button>
          </div>
        ) : (
          /* Reports List */
          <div className="space-y-3">
            {/* SRS 5.7: unreadable report -> warning and option to delete it */}
            {unreadable.map((rep) => (
              <div
                key={rep.id}
                role="alert"
                className="bg-amber-50 rounded-2xl border border-amber-200 p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-900">{rep.title}</p>
                    <p className="text-[11px] text-amber-800 leading-snug">
                      Não foi possível ler este relatório. Podes eliminá-lo.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReportToDelete(rep.id)}
                  aria-label="Eliminar relatório ilegível"
                  className="p-1.5 text-amber-800 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {reports.map((rep) => {
              const red = rep.clauses.filter((c) => !c.excluded && c.riskLevel === 'vermelho').length;
              const yellow = rep.clauses.filter((c) => !c.excluded && c.riskLevel === 'amarelo').length;
              const green = rep.clauses.filter((c) => !c.excluded && c.riskLevel === 'verde').length;
              const noBase = rep.clauses.filter((c) => !c.excluded && c.riskLevel === 'sem_fundamento').length;

              return (
                <div
                  key={rep.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-teal-300 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-teal-700 shrink-0" />
                        <span className="text-xs font-bold text-slate-900">
                          {rep.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(rep.startDate).toLocaleDateString('pt-PT', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 mb-2.5">
                      Tipo: {rep.contractType === 'arrendamento' ? 'Arrendamento Habitacional' : 'Contrato de Trabalho'} · {rep.clauses.length} cláusulas
                    </p>

                    {/* Risk counters chips */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {red > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                          <AlertOctagon className="w-3 h-3" />
                          {red} grave{red > 1 ? 's' : ''}
                        </span>
                      )}
                      {yellow > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          <AlertTriangle className="w-3 h-3" />
                          {yellow} leve{yellow > 1 ? 's' : ''}
                        </span>
                      )}
                      {green > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3 h-3" />
                          {green} seguro{green > 1 ? 's' : ''}
                        </span>
                      )}
                      {noBase > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                          <HelpCircle className="w-3 h-3" />
                          {noBase} sem base
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions on this report */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onOpenReport(rep)}
                      className="text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-xl border border-teal-200 transition-colors cursor-pointer"
                    >
                      Abrir Relatório
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportToDelete(rep.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Eliminar relatório"
                      aria-label={`Eliminar relatório ${rep.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {reportToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <DeleteDialog onClose={() => setReportToDelete(null)}
            className="w-full max-w-xs bg-white rounded-2xl shadow-xl p-4 border border-slate-200"
          >
            <h4 id="titulo-eliminar" className="text-sm font-bold text-slate-900 mb-1">
              Eliminar relatório?
            </h4>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Tens a certeza de que desejas apagar este relatório do dispositivo? As respostas e as cláusulas avaliadas também são apagadas. Esta ação não pode ser desfeita.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportToDelete(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteReport(reportToDelete);
                  setReportToDelete(null);
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs"
              >
                Eliminar
              </button>
            </div>
          </DeleteDialog>
        </div>
      )}
    </div>
  );
};

/** RF14.2 delete confirmation with the shared keyboard behaviour (Escape cancels). */
const DeleteDialog: React.FC<{ onClose: () => void; className: string; children: React.ReactNode }> = ({
  onClose,
  className,
  children,
}) => {
  const ref = useDialog(onClose);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="titulo-eliminar" className={className}>
      {children}
    </div>
  );
};
