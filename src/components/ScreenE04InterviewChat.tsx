import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, HelpCircle, Send, Sparkles, X } from 'lucide-react';
import { ContractType, InterviewAnswer } from '../types';
import { ErroApi, pedirPergunta, type RespostaPergunta } from '../api/client';
import { checkAndMaskSensitiveData } from '../utils/maskSensitiveData';
import { MaskedTextConfirmModal } from './MaskedTextConfirmModal';
import { useDialog } from '../utils/useDialog';
import { RequestErrorBox } from './RequestErrorBox';

export const MAX_PERGUNTAS = 12; // RNF08, NFR-06
export const MAX_CARATERES_RESPOSTA = 1000; // RF03.1, DC-05
/** Usability test U1 (SRS 5.2 note): asked before the report while there is room for more questions. */
export const PERGUNTA_MAIS_CLAUSULAS = 'Há mais alguma cláusula que queiras incluir?';

type PerguntaAtual = Extract<RespostaPergunta, { informacaoSuficiente: false }>;

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  questionNumber?: number;
}

interface ScreenE04InterviewChatProps {
  contractType: ContractType;
  onComplete: (answers: InterviewAnswer[]) => void;
  onRequestExit: () => void;
}

// UC-003 (SRS 5.1, 5.2): RF02, RF03.1, RF03.2, RF15.1, RF15.2, RF16.2, RF16.3
export const ScreenE04InterviewChat: React.FC<ScreenE04InterviewChatProps> = ({
  contractType,
  onComplete,
  onRequestExit,
}) => {
  const [answers, setAnswers] = useState<InterviewAnswer[]>([]);
  const [question, setQuestion] = useState<PerguntaAtual | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [pendingMasked, setPendingMasked] = useState<{
    original: string;
    masked: string;
    detectedTypes: string[];
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: `Olá! Sou o assistente ByMyself. Vou guiar-te passo a passo pelo teu contrato de ${
        contractType === 'arrendamento' ? 'arrendamento' : 'trabalho'
      }. Lembra-te: podes responder por palavras tuas ou escolher as opções rápidas.`,
    },
  ]);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);
  const continuarRef = useRef(false); // repeated by "Tentar novamente"
  const [askMore, setAskMore] = useState(false);
  const questionNumber = answers.length + 1;

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, isLoading, requestError]);

  // Asks the API for the next question, based on all previous (masked) answers (RF02).
  const requestQuestion = useCallback(
    async (current: InterviewAnswer[], continuar = false) => {
      if (current.length >= MAX_PERGUNTAS) {
        onComplete(current); // RNF08: at 12 answers the report is generated without asking
        return;
      }
      continuarRef.current = continuar;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsLoading(true);
      setRequestError(null);
      try {
        const r = await pedirPergunta(contractType, current, controller.signal, continuar);
        if (controller.signal.aborted) return;
        if (r.informacaoSuficiente) {
          // U1: confirm there are no more clauses before generating the report
          setAskMore(true);
          setMessages((prev) => [
            ...prev,
            { id: `msg_mais_${current.length}_${prev.length}`, sender: 'ai', text: PERGUNTA_MAIS_CLAUSULAS },
          ]);
          return;
        }
        setQuestion(r);
        setMessages((prev) => [
          ...prev,
          { id: `msg_q_${current.length + 1}`, sender: 'ai', text: r.pergunta, questionNumber: current.length + 1 },
        ]);
      } catch (e) {
        if (controller.signal.aborted) return;
        // RF15.2: the answers stay in state; "Tentar novamente" repeats the same request
        setRequestError(e instanceof ErroApi ? e.message : new ErroApi('interno').message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    },
    [contractType, onComplete],
  );

  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      void requestQuestion([]);
    }
  }, [requestQuestion]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const sendAnswer = (finalText: string, detectedTypes: string[]) => {
    if (!question) return;
    const answer: InterviewAnswer = {
      clausula: question.clausula,
      pergunta: question.pergunta,
      resposta: finalText,
      dateTime: new Date().toISOString(),
      ...(detectedTypes.length ? { detectedDataTypes: detectedTypes } : {}),
    };
    const updated = [...answers, answer];
    setAnswers(updated);
    setMessages((prev) => [...prev, { id: `user_${updated.length}`, sender: 'user', text: finalText }]);
    setInputText('');
    setQuestion(null);
    void requestQuestion(updated);
  };

  // U1: "Sim" continues the interview (continuar=true), "Não" generates the report
  const answerMore = (sim: boolean) => {
    setAskMore(false);
    setMessages((prev) => [...prev, { id: `user_mais_${prev.length}`, sender: 'user', text: sim ? 'Sim' : 'Não' }]);
    if (sim) void requestQuestion(answers, true);
    else onComplete(answers);
  };

  const submitAnswer = (textToSubmit: string) => {
    const trimmed = textToSubmit.trim();
    if (!trimmed) {
      setErrorMessage('Por favor escreve ou seleciona uma resposta antes de continuar.');
      return;
    }
    if (trimmed.length > MAX_CARATERES_RESPOSTA) {
      setErrorMessage(`A resposta tem ${trimmed.length} carateres. O limite é ${MAX_CARATERES_RESPOSTA}.`);
      return;
    }
    setErrorMessage(null);
    // RF16.2 / RF16.3: mask on the device and ask for confirmation before sending
    const check = checkAndMaskSensitiveData(trimmed);
    if (check.hasSensitiveData) {
      setPendingMasked({ original: trimmed, masked: check.maskedText, detectedTypes: check.detectedTypes });
      return;
    }
    sendAnswer(trimmed, []);
  };

  const canAnswer = !!question && !isLoading && !requestError;

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Top Bar with Progress (RF02, RF15.1) */}
      <div className="p-3 bg-white border-b border-slate-200 shrink-0 shadow-xs z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRequestExit}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Sair
            </button>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span className="text-xs font-bold text-teal-800">
              Pergunta {Math.min(questionNumber, MAX_PERGUNTAS)} de {MAX_PERGUNTAS}
            </span>
          </div>
        </div>

        <div
          className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden"
          role="progressbar"
          aria-label="Progresso da entrevista"
          aria-valuemin={0}
          aria-valuemax={MAX_PERGUNTAS}
          aria-valuenow={answers.length}
        >
          <div
            className="bg-teal-600 h-full rounded-full transition-all duration-300"
            style={{ width: `${(Math.min(questionNumber, MAX_PERGUNTAS) / MAX_PERGUNTAS) * 100}%` }}
          />
        </div>
      </div>

      {/* Chat Messages Flow */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex justify-end animate-in fade-in slide-in-from-bottom-2">
                <div className="max-w-[85%] bg-teal-700 text-white rounded-2xl rounded-tr-xs px-3.5 py-2.5 shadow-xs text-xs leading-relaxed">
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex flex-col items-start gap-1 max-w-[90%] animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center gap-1.5 pl-1">
                <div className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[9px] font-bold">
                  BM
                </div>
                <span className="text-[10px] font-semibold text-slate-500">Assistente ByMyself (IA)</span>
                {msg.questionNumber && (
                  <span className="text-[10px] text-teal-700 font-bold bg-teal-50 px-1.5 rounded border border-teal-200">
                    {msg.questionNumber}/{MAX_PERGUNTAS}
                  </span>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-3.5 shadow-xs text-xs text-slate-800 leading-relaxed space-y-2">
                <p>{msg.text}</p>

                {/* "Não percebi" on the active question (RF03.2) */}
                {msg.questionNumber === questionNumber && canAnswer && (
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHelp(true)}
                      className="text-[11px] font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Não percebi</span>
                    </button>
                    <span className="text-[10px] text-slate-500">Explicação simples e exemplo</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Progress indicator while the API answers (RF15.1) */}
        {isLoading && (
          <div
            role="status"
            className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200 max-w-[70%] animate-pulse"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-spin" />
            <span>A analisar resposta com base legal…</span>
          </div>
        )}

        {/* Failure or timeout (RF15.2) */}
        {requestError && (
          <RequestErrorBox message={requestError} onRetry={() => void requestQuestion(answers, continuarRef.current)} />
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* U1: "Sim" / "Não" buttons only, no free text */}
      {askMore && !requestError && (
        <div className="p-3 bg-white border-t border-slate-200 shrink-0">
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={PERGUNTA_MAIS_CLAUSULAS}>
            <button
              type="button"
              onClick={() => answerMore(true)}
              className="py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => answerMore(false)}
              className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold cursor-pointer"
            >
              Não
            </button>
          </div>
        </div>
      )}

      {/* Input area & Quick options (RF03.1) */}
      {!requestError && !askMore && (
        <div className="p-3 bg-white border-t border-slate-200 shrink-0">
          {errorMessage && (
            <div className="mb-2 p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-1.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {canAnswer && question.respostasRapidas.length > 0 && (
            <div className="mb-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Respostas rápidas (ou escreve abaixo):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {question.respostasRapidas.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => submitAnswer(opt)}
                    className="text-left text-xs bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 text-slate-800 hover:text-teal-900 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer font-medium active:scale-95"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitAnswer(inputText);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              maxLength={MAX_CARATERES_RESPOSTA}
              aria-label="A tua resposta"
              onChange={(e) => {
                setInputText(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={!canAnswer}
              placeholder="Escreve por palavras tuas..."
              className="flex-1 min-h-[42px] px-3.5 bg-slate-100 rounded-xl text-xs text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30 border border-transparent focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={!canAnswer}
              className="w-10 h-10 rounded-xl bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center shrink-0 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              aria-label="Enviar resposta"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[10px] text-slate-500 text-right mt-1">
            {inputText.length}/{MAX_CARATERES_RESPOSTA} carateres
          </p>
        </div>
      )}

      {/* "Não percebi": explanation and example from the API (RF03.2) */}
      {showHelp && question && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <HelpDialog onClose={() => setShowHelp(false)} className="w-full max-w-xs bg-white rounded-2xl shadow-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-teal-800 font-bold text-xs">
                <HelpCircle className="w-4 h-4 text-teal-600" />
                <span>Explicação da Pergunta {questionNumber}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Fechar"
                className="p-1 rounded-md text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 mb-4">
              <p className="leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <strong>O que significa:</strong> {question.ajuda}
              </p>
              <p className="leading-relaxed bg-teal-50/70 p-2.5 rounded-xl border border-teal-100 text-teal-900">
                <strong>Exemplo prático:</strong> {question.exemplo}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="w-full py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Percebido! Voltar à resposta
            </button>
          </HelpDialog>
        </div>
      )}

      {/* Masked text confirmation (RF16.3) */}
      {pendingMasked && (
        <MaskedTextConfirmModal
          maskedText={pendingMasked.masked}
          detectedTypes={pendingMasked.detectedTypes}
          onConfirm={() => {
            const { masked, detectedTypes } = pendingMasked;
            setPendingMasked(null);
            sendAnswer(masked, detectedTypes);
          }}
          onEdit={() => {
            setInputText(pendingMasked.original);
            setPendingMasked(null);
          }}
        />
      )}
    </div>
  );
};

/** RF03.2 "Não percebi" dialog with the shared keyboard behaviour (Escape closes). */
const HelpDialog: React.FC<{ onClose: () => void; className: string; children: React.ReactNode }> = ({
  onClose,
  className,
  children,
}) => {
  const ref = useDialog(onClose);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="Explicação da pergunta" className={className}>
      {children}
    </div>
  );
};
