import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  HelpCircle,
  Info,
  RefreshCw,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ShieldAlert,
} from 'lucide-react';
import { Clause, ContractType, RiskLevel } from '../types';
import { ErroApi, formatarReferencia, pedirReavaliacao, ROTULO_NIVEL } from '../api/client';
import { checkAndMaskSensitiveData } from '../utils/maskSensitiveData';
import { MaskedTextConfirmModal } from './MaskedTextConfirmModal';
import { RequestErrorBox } from './RequestErrorBox';

const MAX_CARATERES = 1000; // DC-05

interface ScreenE07ClauseDetailProps {
  clause: Clause;
  contractType: ContractType;
  onBack: () => void;
  onUpdateClause: (updated: Clause) => void;
}

// UC-004 FA1 (SRS 5.4): RF09.1 re-evaluation with masking and confirmation (RF16.2, RF16.3); RF09.2
export const ScreenE07ClauseDetail: React.FC<ScreenE07ClauseDetailProps> = ({
  clause,
  contractType,
  onBack,
  onUpdateClause,
}) => {
  const [currentClause, setCurrentClause] = useState<Clause>(clause);
  const [additionalText, setAdditionalText] = useState('');
  const [isReevaluating, setIsReevaluating] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [lastInfo, setLastInfo] = useState<string | null>(null);
  const [pendingMasked, setPendingMasked] = useState<{
    original: string;
    masked: string;
    detectedTypes: string[];
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const counterpart = contractType === 'arrendamento' ? 'senhorio' : 'empregador';

  // PRD 7 "AI-suggested actions": suggestions from the report, only for amarelo and vermelho
  const quickSuggestions =
    currentClause.riskLevel === 'amarelo' || currentClause.riskLevel === 'vermelho'
      ? currentClause.reevaluationSuggestions ?? []
      : [];

  const sendReevaluation = async (info: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsReevaluating(true);
    setRequestError(null);
    setLastInfo(info);
    try {
      const r = await pedirReavaliacao(
        {
          tipoContrato: contractType,
          clausula: { titulo: currentClause.title, nivel: currentClause.riskLevel, explicacao: currentClause.explanation },
          respostasOriginais: currentClause.baseAnswers?.length
            ? currentClause.baseAnswers
            : [{ pergunta: currentClause.title, resposta: currentClause.userResponse }],
          informacaoAdicional: info,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const updated: Clause = {
        ...currentClause,
        riskLevel: r.nivel,
        riskLabel: ROTULO_NIVEL[r.nivel],
        explanation: r.explicacao,
        reference: r.referencia,
        legalReference: formatarReferencia(r.referencia),
        reevaluated: true,
        reevaluationNote: info,
        reevaluationDate: new Date().toISOString(),
      };
      setCurrentClause(updated);
      onUpdateClause(updated); // RF09.1: replaces the previous result in the same report
      setAdditionalText('');
      setLastInfo(null);
      setSuccessToast('Cláusula reavaliada com sucesso!');
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (e) {
      if (controller.signal.aborted) return;
      setRequestError(e instanceof ErroApi ? e.message : new ErroApi('interno').message);
    } finally {
      if (!controller.signal.aborted) setIsReevaluating(false);
    }
  };

  const handleReevaluate = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_CARATERES) {
      setInputError(`O texto tem ${trimmed.length} carateres. O limite é ${MAX_CARATERES}.`);
      return;
    }
    setInputError(null);
    const check = checkAndMaskSensitiveData(trimmed);
    if (check.hasSensitiveData) {
      setPendingMasked({ original: trimmed, masked: check.maskedText, detectedTypes: check.detectedTypes });
      return;
    }
    void sendReevaluation(trimmed);
  };

  const handleToggleExclude = () => {
    const updated = {
      ...currentClause,
      excluded: !currentClause.excluded,
    };
    setCurrentClause(updated);
    onUpdateClause(updated);
    setSuccessToast(
      updated.excluded
        ? 'Cláusula marcada como não utilizada.'
        : 'Cláusula reativada para a análise.'
    );
    setTimeout(() => setSuccessToast(null), 2500);
  };

  const renderBadge = (level: RiskLevel) => {
    switch (level) {
      case 'vermelho':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <AlertOctagon className="w-4 h-4 text-rose-600" />
            <span>Vermelho: Risco Grave</span>
          </span>
        );
      case 'amarelo':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Amarelo: Problema Leve</span>
          </span>
        );
      case 'verde':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Verde: Seguro</span>
          </span>
        );
      case 'sem_fundamento':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <HelpCircle className="w-4 h-4 text-slate-500" />
            <span>Sem fundamento suficiente</span>
          </span>
        );
    }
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

        <h2 className="text-base font-bold text-slate-900 leading-snug">
          {currentClause.title}
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Success toast notification */}
        {successToast && (
          <div className="p-3 bg-teal-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md animate-in fade-in">
            <Check className="w-4 h-4 text-teal-200" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Current status card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Nível Atual
            </span>
            {currentClause.reevaluated && (
              <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                ✓ Atualizado
              </span>
            )}
          </div>

          <div>{renderBadge(currentClause.riskLevel)}</div>

          {/* User quote */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-0.5">
              Com base no que disseste:
            </span>
            {currentClause.baseAnswers?.length ? (
              currentClause.baseAnswers.map((a, i) => (
                <p key={i} className="italic text-slate-800">
                  "{a.resposta}"
                </p>
              ))
            ) : (
              <p className="italic text-slate-800">"{currentClause.userResponse}"</p>
            )}
            {currentClause.reevaluated && currentClause.reevaluationNote && (
              <div className="mt-2 pt-2 border-t border-slate-200">
                <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wide block mb-0.5">
                  Informação acrescentada na reavaliação:
                </span>
                <p className="italic text-teal-950 mt-0.5">"{currentClause.reevaluationNote}"</p>
              </div>
            )}
          </div>

          {/* Explanation */}
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Explicação em linguagem simples
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              {currentClause.explanation}
            </p>
          </div>

          {/* Legal reference */}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2 text-xs text-slate-600">
            <Info className="w-4 h-4 text-teal-600 shrink-0" />
            <span>Ref: {currentClause.legalReference}</span>
          </div>
        </div>

        {/* RNF07, NFR-11, NFR-13: the classification on this screen is an AI result */}
        <div className="p-3 bg-amber-50 border border-amber-200/90 rounded-2xl flex items-start gap-2.5 shadow-xs">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-amber-900 leading-snug">
            <strong>Aviso legal:</strong> Este relatório é informativo e não substitui aconselhamento jurídico.
            <span className="block mt-1">Conteúdo gerado por inteligência artificial.</span>
          </p>
        </div>

        {/* Pedir Reavaliação Section */}
        <div className="bg-white p-4 rounded-2xl border border-teal-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-teal-900 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>Pedir Reavaliação</span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Acrescenta novos factos ou esclarecimentos dados pelo {counterpart}. A IAG atualizará a classificação e fundamentação.
          </p>

          {/* Quick suggestions */}
          {quickSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Sugestões de informação a acrescentar:
              </span>
              <div className="flex flex-col gap-1.5">
                {quickSuggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleReevaluate(sug)}
                    disabled={isReevaluating}
                    className="text-left text-xs bg-teal-50 hover:bg-teal-100 text-teal-900 p-2.5 rounded-xl border border-teal-200 transition-colors font-medium flex items-center justify-between cursor-pointer"
                  >
                    <span>+ "{sug}"</span>
                    <RefreshCw className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Failure or timeout (RF15.2): the text typed is kept */}
          {requestError && lastInfo && (
            <RequestErrorBox message={requestError} onRetry={() => void sendReevaluation(lastInfo)} />
          )}

          {inputError && <p className="text-[11px] text-amber-800">{inputError}</p>}

          {/* Custom text reevaluation input */}
          <div className="space-y-2 pt-1">
            <textarea
              rows={2}
              value={additionalText}
              onChange={(e) => setAdditionalText(e.target.value)}
              placeholder={`Ou escreve aqui nova informação do ${counterpart}...`}
              maxLength={MAX_CARATERES}
              aria-label="Nova informação para reavaliar"
              disabled={isReevaluating}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            <button
              type="button"
              disabled={isReevaluating || !additionalText.trim()}
              onClick={() => handleReevaluate(additionalText)}
              className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isReevaluating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>A reavaliar com base legal…</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Submeter nova informação</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RF09: Opção "Não usar esta análise" */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="max-w-[75%]">
            <p className="text-xs font-bold text-slate-800">
              Não usar esta análise
            </p>
            <p className="text-[11px] text-slate-500 leading-snug">
              Desativa esta cláusula do relatório e da geração de minutas.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleExclude}
            role="switch"
            aria-checked={currentClause.excluded}
            aria-label="Não usar esta análise"
            className="p-1 text-slate-600 hover:text-teal-700 transition-colors cursor-pointer"
            title={currentClause.excluded ? 'Reativar análise' : 'Excluir da análise'}
          >
            {currentClause.excluded ? (
              <ToggleLeft className="w-8 h-8 text-slate-400" />
            ) : (
              <ToggleRight className="w-8 h-8 text-teal-700" />
            )}
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-2xl text-xs font-bold transition-colors cursor-pointer"
        >
          Guardar e Voltar ao Relatório
        </button>
      </div>

      {pendingMasked && (
        <MaskedTextConfirmModal
          maskedText={pendingMasked.masked}
          detectedTypes={pendingMasked.detectedTypes}
          onConfirm={() => {
            const masked = pendingMasked.masked;
            setPendingMasked(null);
            void sendReevaluation(masked);
          }}
          onEdit={() => {
            setAdditionalText(pendingMasked.original);
            setPendingMasked(null);
          }}
        />
      )}
    </div>
  );
};
