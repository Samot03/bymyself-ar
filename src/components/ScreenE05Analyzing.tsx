import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Scale, ShieldCheck } from 'lucide-react';
import { ContractType, InterviewAnswer } from '../types';
import { ErroApi, pedirRelatorio, type ClausulaRelatorio } from '../api/client';
import { RequestErrorBox } from './RequestErrorBox';

interface ScreenE05AnalyzingProps {
  contractType: ContractType;
  answers: InterviewAnswer[];
  onAnalysisComplete: (clauses: ClausulaRelatorio[]) => void;
  onCancel: () => void;
}

const STEPS = [
  'A processar as tuas respostas da entrevista…',
  'A confrontar com a base legal…',
  'A calcular o nível de risco de cada cláusula…',
  'A gerar explicações e semáforo de risco…',
];

// UC-004 (SRS 5.3): RF04, RF15.1, RF15.2; UC-001 FE3 (retry or cancel)
export const ScreenE05Analyzing: React.FC<ScreenE05AnalyzingProps> = ({
  contractType,
  answers,
  onAnalysisComplete,
  onCancel,
}) => {
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);

  const requestReport = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setStep(0);
    try {
      const r = await pedirRelatorio(contractType, answers, controller.signal);
      if (!controller.signal.aborted) onAnalysisComplete(r.clausulas);
    } catch (e) {
      if (controller.signal.aborted) return;
      // the answers are kept by the parent; "Tentar novamente" sends them again (RF15.2)
      setError(e instanceof ErroApi ? e.message : new ErroApi('interno').message);
    }
  }, [contractType, answers, onAnalysisComplete]);

  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      void requestReport();
    }
  }, [requestReport]);
  useEffect(() => () => abortRef.current?.abort(), []);

  // Progress indicator while waiting (RF15.1); the last step stays active until the report arrives.
  useEffect(() => {
    if (error) return;
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1500);
    return () => clearInterval(timer);
  }, [error]);

  return (
    <div className="flex flex-col h-full items-center justify-center p-6 bg-slate-50 text-center">
      <div className="w-16 h-16 rounded-3xl bg-teal-600 text-white flex items-center justify-center shadow-lg shadow-teal-600/30 mb-6 relative">
        <Scale className="w-8 h-8 animate-pulse" />
        <div className="absolute -inset-1 rounded-3xl border-2 border-teal-400/40 animate-ping" />
      </div>

      <h2 className="text-lg font-bold text-slate-900 mb-1">A analisar o teu contrato…</h2>

      <p className="text-xs text-slate-500 mb-8 max-w-xs leading-relaxed">
        Estamos a avaliar cada cláusula apenas com base naquilo que descreveste e na base legal.
      </p>

      {error ? (
        <div className="w-full max-w-xs">
          <RequestErrorBox message={error} onRetry={() => void requestReport()} onCancel={onCancel} />
        </div>
      ) : (
        <div className="w-full max-w-xs space-y-3 text-left" role="status" aria-label="A gerar o relatório">
          {STEPS.map((text, idx) => {
            const isDone = step > idx;
            const isCurrent = step === idx;
            return (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all text-xs ${
                  isDone
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                    : isCurrent
                    ? 'bg-white border-teal-300 text-teal-900 shadow-xs'
                    : 'bg-slate-100/60 border-slate-200 text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-teal-600 shrink-0 animate-spin" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                )}
                <span className={`font-medium ${isCurrent ? 'font-bold' : ''}`}>{text}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
        <span>Garantia de privacidade: nenhum documento foi transferido</span>
      </div>
    </div>
  );
};
