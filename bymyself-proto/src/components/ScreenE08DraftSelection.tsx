import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Mail,
  MessageSquare,
  Square,
} from 'lucide-react';
import { Clause, ContractReport } from '../types';

interface ScreenE08DraftSelectionProps {
  report: ContractReport;
  onBack: () => void;
  onGenerateDraft: (format: 'email' | 'mensagem', selectedClauseIds: string[]) => void;
}

export const ScreenE08DraftSelection: React.FC<ScreenE08DraftSelectionProps> = ({
  report,
  onBack,
  onGenerateDraft,
}) => {
  // Pre-select red and yellow clauses, or all non-excluded
  const activeClauses = report.clauses.filter((c) => !c.excluded);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    activeClauses
      .filter((c) => c.riskLevel === 'vermelho' || c.riskLevel === 'amarelo' || c.riskLevel === 'sem_fundamento')
      .map((c) => c.id)
  );

  const [format, setFormat] = useState<'email' | 'mensagem'>('email');

  const toggleClause = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProceed = () => {
    if (selectedIds.length === 0) return;
    onGenerateDraft(format, selectedIds);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-white border-b border-slate-200 shrink-0 shadow-xs">
        <div className="flex items-center justify-start mb-2">
          <button
            type="button"
            onClick={onBack}
            className="p-1 -ml-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Relatório</span>
          </button>
        </div>

        <h2 className="text-base font-bold text-slate-900">
          Gerar Minuta de Negociação
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Escolhe os pontos que queres propor ao senhorio e o tom da comunicação.
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Step 1: Select clauses */}
        <div>
          <span className="text-xs font-bold text-slate-800 block mb-2">
            1. Seleciona as cláusulas a negociar ({selectedIds.length} selecionadas):
          </span>

          <div className="space-y-2">
            {activeClauses.map((clause: Clause) => {
              const isChecked = selectedIds.includes(clause.id);

              return (
                <div
                  key={clause.id}
                  onClick={() => toggleClause(clause.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isChecked
                      ? 'bg-teal-50/60 border-teal-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="pt-0.5 text-teal-700">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-teal-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 leading-snug">
                      {clause.title}
                    </p>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {clause.explanation}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Choose format (RF11) */}
        <div>
          <span className="text-xs font-bold text-slate-800 block mb-2">
            2. Escolhe o formato da comunicação:
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setFormat('email')}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                format === 'email'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <Mail className={`w-5 h-5 mb-2 ${format === 'email' ? 'text-teal-200' : 'text-teal-700'}`} />
              <p className="text-xs font-bold leading-tight">Correio Eletrónico</p>
              <p className={`text-[10px] mt-1 ${format === 'email' ? 'text-teal-100' : 'text-slate-500'}`}>
                Email formal, estruturado e com assunto claro.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setFormat('mensagem')}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                format === 'mensagem'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <MessageSquare className={`w-5 h-5 mb-2 ${format === 'mensagem' ? 'text-teal-200' : 'text-teal-700'}`} />
              <p className="text-xs font-bold leading-tight">Mensagem Rápida</p>
              <p className={`text-[10px] mt-1 ${format === 'mensagem' ? 'text-teal-100' : 'text-slate-500'}`}>
                WhatsApp ou SMS cordial, direto e amigável.
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <button
          type="button"
          disabled={selectedIds.length === 0}
          onClick={handleProceed}
          className={`w-full py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            selectedIds.length > 0
              ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-md shadow-teal-700/20 active:scale-[0.99]'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>Gerar Minuta ({selectedIds.length} pontos)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
