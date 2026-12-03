import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Mail,
  MessageSquare,
  Sparkles,
  Square,
} from 'lucide-react';
import { Clause, ContractReport, GeneratedDraft } from '../types';
import { ErroApi, pedirMinuta } from '../api/client';
import { RequestErrorBox } from './RequestErrorBox';

interface ScreenE08DraftSelectionProps {
  report: ContractReport;
  onBack: () => void;
  onDraftGenerated: (draft: GeneratedDraft) => void;
}

export const ScreenE08DraftSelection: React.FC<ScreenE08DraftSelectionProps> = ({
  report,
  onBack,
  onDraftGenerated,
}) => {
  // RF11.1, RD-05, DC-13: only red and yellow clauses can enter the draft; they come pre-selected (PRD 7).
  // Green clauses have nothing to change; sem_fundamento clauses have no legal reference to cite (NFR-21).
  const activeClauses = report.clauses.filter((c) => !c.excluded);
  const isUnavailable = (clause: Clause) => clause.riskLevel !== 'vermelho' && clause.riskLevel !== 'amarelo';
  const eligibleIds = activeClauses.filter((c) => !isUnavailable(c)).map((c) => c.id);
  const [selectedIds, setSelectedIds] = useState<string[]>(eligibleIds);

  const [format, setFormat] = useState<'email' | 'mensagem'>('email');

  const toggleClause = (id: string) => {
    const clause = activeClauses.find((c) => c.id === id);
    if (!clause || isUnavailable(clause)) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  // UC-006 (SRS 5.6), RF12.1: only the selected clauses and the format are sent (NFR-21)
  const handleProceed = async () => {
    const selected = activeClauses.filter((c) => selectedIds.includes(c.id) && c.reference);
    if (selected.length === 0) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);
    setRequestError(null);
    try {
      const r = await pedirMinuta(
        {
          tipoContrato: report.contractType,
          formato: format,
          clausulas: selected.map((c) => ({
            titulo: c.title,
            nivel: c.riskLevel,
            explicacao: c.explanation,
            referenciaId: c.reference!.id,
          })),
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      onDraftGenerated({
        format: r.formato,
        subject: r.assunto,
        content: r.corpo,
        selectedClauseIds: selected.map((c) => c.id),
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      if (controller.signal.aborted) return;
      setRequestError(e instanceof ErroApi ? e.message : new ErroApi('interno').message); // RF15.2
    } finally {
      if (!controller.signal.aborted) setIsGenerating(false);
    }
  };

  const counterpart = report.contractType === 'arrendamento' ? 'senhorio' : 'empregador';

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
          Escolhe os pontos que queres propor ao {counterpart} e o formato da comunicação.
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Step 1: Select clauses */}
        <div>
          <span className="text-xs font-bold text-slate-800 block mb-2">
            1. Seleciona as cláusulas a negociar ({selectedIds.length} selecionadas):
          </span>

          {eligibleIds.length === 0 && (
            <p role="status" className="mb-2 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Não há cláusulas a vermelho ou amarelo para incluir numa minuta.
            </p>
          )}

          <div className="space-y-2">
            {activeClauses.map((clause: Clause) => {
              const isChecked = selectedIds.includes(clause.id);
              const unavailable = isUnavailable(clause);

              return (
                <div
                  key={clause.id}
                  onClick={() => toggleClause(clause.id)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleClause(clause.id);
                    }
                  }}
                  role="checkbox"
                  aria-checked={isChecked}
                  aria-label={clause.title}
                  tabIndex={unavailable ? -1 : 0}
                  aria-disabled={unavailable || undefined}
                  className={`p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                    unavailable
                      ? 'bg-slate-100 border-slate-200 cursor-not-allowed'
                      : isChecked
                        ? 'bg-teal-50/60 border-teal-500 shadow-xs cursor-pointer'
                        : 'bg-white border-slate-200 hover:border-slate-300 cursor-pointer'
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
                    <p className={`text-xs font-bold leading-snug ${unavailable ? 'text-slate-600' : 'text-slate-900'}`}>
                      {clause.title}
                    </p>
                    {unavailable ? (
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {clause.riskLevel === 'verde'
                          ? 'Verde: não entra na minuta porque não há alterações a pedir.'
                          : 'Sem fundamento suficiente: não pode entrar na minuta porque não tem referência legal.'}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {clause.explanation}
                      </p>
                    )}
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
      <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-2">
        {requestError && <RequestErrorBox message={requestError} onRetry={() => void handleProceed()} />}
        <button
          type="button"
          disabled={selectedIds.length === 0 || isGenerating}
          onClick={() => void handleProceed()}
          className={`w-full py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            selectedIds.length > 0 && !isGenerating
              ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-md shadow-teal-700/20 active:scale-[0.99]'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          {isGenerating ? (
            <span role="status" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin" />
              A gerar a minuta…
            </span>
          ) : (
            <>
              <span>Gerar Minuta ({selectedIds.length} pontos)</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
