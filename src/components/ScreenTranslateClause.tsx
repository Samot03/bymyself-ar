import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  HelpCircle,
  Home,
  Info,
  Languages,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ContractType, RiskLevel } from '../types';
import { ErroApi, formatarReferencia, pedirTraducao, type RespostaTraducao } from '../api/client';
import { checkAndMaskSensitiveData } from '../utils/maskSensitiveData';
import { MaskedTextConfirmModal } from './MaskedTextConfirmModal';
import { RequestErrorBox } from './RequestErrorBox';

const MAX_CARATERES = 1000; // DC-05, NFR-06

/** R09, decision A: shown when the text is not a contract clause. */
export const MENSAGEM_RECUSA =
  'Só consigo analisar cláusulas de contratos de arrendamento ou de trabalho. Cola o texto de uma cláusula.';

interface ScreenTranslateClauseProps {
  onBack: () => void;
}

type Resultado = Extract<RespostaTraducao, { recusado: false }>;

// E11 — UC-005 (SRS 5.5): RF10, RF15.1, RF15.2, RF16.1 to RF16.3, RNF07, NFR-13. The result is never saved.
export const ScreenTranslateClause: React.FC<ScreenTranslateClauseProps> = ({ onBack }) => {
  const [contractType, setContractType] = useState<ContractType | null>(null);
  const [clauseText, setClauseText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Resultado | null>(null);
  const [refused, setRefused] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<{ tipo: ContractType; texto: string } | null>(null);
  const [pendingMasked, setPendingMasked] = useState<{
    original: string;
    masked: string;
    detectedTypes: string[];
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const translate = async (tipo: ContractType, texto: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsAnalyzing(true);
    setResult(null);
    setRefused(false);
    setRequestError(null);
    setLastSent({ tipo, texto });
    try {
      const r = await pedirTraducao(tipo, texto, controller.signal);
      if (controller.signal.aborted) return;
      if (r.recusado) setRefused(true);
      else setResult(r);
    } catch (e) {
      if (controller.signal.aborted) return;
      setRequestError(e instanceof ErroApi ? e.message : new ErroApi('interno').message);
    } finally {
      if (!controller.signal.aborted) setIsAnalyzing(false);
    }
  };

  const handleStartTranslate = () => {
    const text = clauseText.trim();
    if (!contractType) {
      setErrorMessage('Por favor seleciona o tipo de contrato antes de traduzir.');
      return;
    }
    if (!text) {
      setErrorMessage('Por favor cola ou escreve o texto da cláusula que queres traduzir.');
      return;
    }
    if (text.length > MAX_CARATERES) {
      setErrorMessage(
        `O texto tem ${text.length} carateres (o limite é ${MAX_CARATERES}). Por favor divide o texto e analisa uma cláusula de cada vez.`,
      );
      return;
    }
    setErrorMessage(null);
    // RF16.2, RF16.3: mask on the device and send only after confirmation
    const check = checkAndMaskSensitiveData(text);
    if (check.hasSensitiveData) {
      setPendingMasked({ original: text, masked: check.maskedText, detectedTypes: check.detectedTypes });
      return;
    }
    void translate(contractType, text);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setResult(null);
    setRefused(false);
    setRequestError(null);
    setIsAnalyzing(false);
    setClauseText('');
    setErrorMessage(null);
  };

  const renderBadge = (level: RiskLevel) => {
    switch (level) {
      case 'vermelho':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <AlertOctagon className="w-4 h-4 text-rose-600" />
            <span>Vermelho: Muito grave</span>
          </span>
        );
      case 'amarelo':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Amarelo: Problema leve</span>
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

  const typeButton = (type: ContractType, label: string, sub: string, Icon: typeof Home) => (
    <button
      type="button"
      aria-pressed={contractType === type}
      onClick={() => {
        setContractType(type);
        if (errorMessage) setErrorMessage(null);
      }}
      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
        contractType === type
          ? 'border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-600/20'
          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
      }`}
    >
      <Icon className={`w-4 h-4 ${contractType === type ? 'text-teal-700' : 'text-slate-400'}`} />
      <div className="min-w-0">
        <p className="text-xs font-bold leading-tight">{label}</p>
        <p className="text-[10px] text-slate-500 mt-0.5">{sub}</p>
      </div>
    </button>
  );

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
            <span>Início</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
            <Languages className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Traduzir uma Cláusula</h2>
            <p className="text-[11px] text-slate-500">Análise rápida de uma cláusula isolada (não guardada em relatórios)</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Step 1: contract type (required, SRS 5.5 validateText) */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-900 block mb-2">1. Escolhe o tipo de contrato (obrigatório):</span>
          <div className="grid grid-cols-2 gap-2">
            {typeButton('arrendamento', 'Arrendamento', 'Habitação', Home)}
            {typeButton('trabalho', 'Trabalho', 'Emprego', Briefcase)}
          </div>
        </div>

        {/* Step 2: clause text */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="texto-clausula" className="text-xs font-bold text-slate-900">
              2. Cola o texto da cláusula:
            </label>
            <span
              className={`text-[10px] font-mono ${
                clauseText.length > MAX_CARATERES ? 'text-rose-600 font-bold' : 'text-slate-500'
              }`}
            >
              {clauseText.length}/{MAX_CARATERES} carateres
            </span>
          </div>

          <textarea
            id="texto-clausula"
            rows={4}
            value={clauseText}
            onChange={(e) => {
              setClauseText(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            disabled={isAnalyzing}
            placeholder="Exemplo: 'O inquilino entrega a quantia de 3 meses de renda a título de caução...'"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600/30 resize-none leading-relaxed"
          />

          {/* RF16.1: personal data warning */}
          <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-2 text-[11px] text-slate-500">
            <ShieldAlert className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
            <span>Não incluas dados pessoais como NIF, IBAN ou e-mails. Se detetados, serão mascarados antes de analisar.</span>
          </div>

          {errorMessage && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleStartTranslate}
            className="w-full min-h-[44px] bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-teal-200" />
                <span>A analisar…</span>
              </>
            ) : (
              <>
                <Languages className="w-4 h-4" />
                <span>Traduzir Cláusula</span>
              </>
            )}
          </button>
        </div>

        {/* RF15.1: progress indicator */}
        {isAnalyzing && (
          <div role="status" className="p-6 bg-white border border-teal-200 rounded-2xl shadow-xs text-center space-y-2 animate-in fade-in">
            <Sparkles className="w-6 h-6 text-teal-600 animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-800">A analisar…</p>
            <p className="text-[11px] text-slate-500">A confrontar o texto da cláusula com a base legal.</p>
          </div>
        )}

        {/* RF15.2: failure or timeout; the text stays in the field */}
        {requestError && lastSent && (
          <RequestErrorBox message={requestError} onRetry={() => void translate(lastSent.tipo, lastSent.texto)} />
        )}

        {/* R09: not a contract clause */}
        {refused && (
          <div role="alert" className="p-3.5 bg-slate-100 border border-slate-300 rounded-2xl flex items-start gap-2.5">
            <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-800 leading-relaxed">{MENSAGEM_RECUSA}</p>
          </div>
        )}

        {/* RF10: result (not saved) */}
        {result && !isAnalyzing && (
          <div className="bg-white p-4 rounded-2xl border border-teal-200 shadow-md space-y-3.5 animate-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Resultado da Tradução</span>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-teal-700 hover:text-teal-900 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Traduzir outra</span>
              </button>
            </div>

            {/* RNF07, NFR-11, NFR-13 */}
            <div className="p-2.5 bg-amber-50 border border-amber-200/90 rounded-xl flex items-start gap-2 shadow-xs">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[11px] font-medium text-amber-900 leading-snug">
                <strong>Aviso legal:</strong> Esta informação é informativa e não substitui aconselhamento jurídico.
                <span className="block mt-1">Conteúdo gerado por inteligência artificial.</span>
              </p>
            </div>

            <div>{renderBadge(result.nivel)}</div>

            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">
                Explicação em linguagem simples:
              </span>
              <p className="text-xs text-slate-800 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                {result.explicacao}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wide block mb-1">Possível resolução:</span>
              <p className="text-xs text-teal-950 leading-relaxed bg-teal-50/70 p-2.5 rounded-xl border border-teal-100">
                {result.resolucao}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 pt-1 border-t border-slate-100">
              <Info className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>Ref: {formatarReferencia(result.referencia)}</span>
            </div>
          </div>
        )}
      </div>

      {/* RF16.3: masked text confirmation */}
      {pendingMasked && contractType && (
        <MaskedTextConfirmModal
          maskedText={pendingMasked.masked}
          detectedTypes={pendingMasked.detectedTypes}
          onConfirm={() => {
            const masked = pendingMasked.masked;
            setClauseText(masked);
            setPendingMasked(null);
            void translate(contractType, masked);
          }}
          onEdit={() => setPendingMasked(null)}
        />
      )}
    </div>
  );
};
