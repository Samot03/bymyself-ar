import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  Bug,
  HelpCircle,
  Send,
  ShieldAlert,
  Sparkles,
  X,
  Check,
  RefreshCw,
} from 'lucide-react';
import { ContractType, Question } from '../types';
import { LEASE_QUESTIONS, WORK_QUESTIONS } from '../data/contractsData';
import { checkAndMaskSensitiveData } from '../utils/maskSensitiveData';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  questionNumber?: number;
}

interface ScreenE04InterviewChatProps {
  contractType: ContractType;
  onComplete: (answers: Record<string, string>) => void;
  onRequestExit: () => void;
  initialSimulateFailure?: boolean;
}

export const ScreenE04InterviewChat: React.FC<ScreenE04InterviewChatProps> = ({
  contractType,
  onComplete,
  onRequestExit,
  initialSimulateFailure = false,
}) => {
  const questions: Question[] = contractType === 'arrendamento' ? LEASE_QUESTIONS : WORK_QUESTIONS;
  const totalQuestions = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [inputText, setInputText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Help modal for "Não percebi" (RF03)
  const [showHelp, setShowHelp] = useState(false);

  // Sensitive data confirmation modal (RF16, CA05)
  const [pendingMaskedSubmission, setPendingMaskedSubmission] = useState<{
    original: string;
    masked: string;
    detectedTypes: string[];
  } | null>(null);

  // IAG typing simulation (RF15)
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Failure simulation (RF15, CA06)
  const [simulateFailureNext, setSimulateFailureNext] = useState(initialSimulateFailure);
  const [hasFailed, setHasFailed] = useState(false);

  // Chat message history
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const currentQuestion = questions[currentIndex];

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiThinking, hasFailed]);

  // Initial greeting and first question
  useEffect(() => {
    const firstQ = questions[0];
    setMessages([
      {
        id: 'msg_welcome',
        sender: 'ai',
        text: `Olá! Sou o assistente ByMyself. Vou guiar-te passo a passo pelo teu contrato de ${
          contractType === 'arrendamento' ? 'arrendamento' : 'trabalho'
        }. Lembra-te: podes responder por palavras tuas ou escolher as opções rápidas.`,
      },
      {
        id: `msg_q_${firstQ.id}`,
        sender: 'ai',
        text: firstQ.text,
        questionNumber: 1,
      },
    ]);
  }, [contractType]);

  // Submits an answer after validation & privacy check
  const submitAnswer = (textToSubmit: string) => {
    const trimmed = textToSubmit.trim();

    // CA07: Validação de resposta vazia
    if (!trimmed) {
      setErrorMessage('Por favor escreve ou seleciona uma resposta antes de continuar.');
      return;
    }
    setErrorMessage(null);

    // RF16 / CA05: Verificação de dados sensíveis (NIF, IBAN, email)
    const check = checkAndMaskSensitiveData(trimmed);
    if (check.hasSensitiveData) {
      setPendingMaskedSubmission({
        original: trimmed,
        masked: check.maskedText,
        detectedTypes: check.detectedTypes,
      });
      return;
    }

    processValidAnswer(trimmed);
  };

  const processValidAnswer = (finalText: string) => {
    // Add user message to chat
    const userMsgId = `user_${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: finalText,
      },
    ]);

    const updatedAnswers = {
      ...answers,
      [currentQuestion.id]: finalText,
    };
    setAnswers(updatedAnswers);
    setInputText('');

    // Check for failure simulation (RF15, CA06)
    if (simulateFailureNext) {
      setIsAiThinking(true);
      setTimeout(() => {
        setIsAiThinking(false);
        setHasFailed(true);
      }, 1200);
      return;
    }

    // Normal AI simulation progression
    setIsAiThinking(true);
    setTimeout(() => {
      setIsAiThinking(false);

      if (currentIndex + 1 < totalQuestions) {
        const nextQ = questions[currentIndex + 1];
        setCurrentIndex(currentIndex + 1);
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_ack_${Date.now()}`,
            sender: 'ai',
            text: 'Compreendido. Vamos à pergunta seguinte:',
          },
          {
            id: `msg_q_${nextQ.id}`,
            sender: 'ai',
            text: nextQ.text,
            questionNumber: currentIndex + 2,
          },
        ]);
      } else {
        // Complete interview
        onComplete(updatedAnswers);
      }
    }, 1200);
  };

  // Retry after failure (CA06)
  const handleRetryAfterFailure = () => {
    setHasFailed(false);
    setSimulateFailureNext(false);
    setIsAiThinking(true);

    setTimeout(() => {
      setIsAiThinking(false);
      if (currentIndex + 1 < totalQuestions) {
        const nextQ = questions[currentIndex + 1];
        setCurrentIndex(currentIndex + 1);
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_ack_recovered_${Date.now()}`,
            sender: 'ai',
            text: 'Ligação restabelecida com sucesso! Vamos prosseguir com a entrevista:',
          },
          {
            id: `msg_q_${nextQ.id}`,
            sender: 'ai',
            text: nextQ.text,
            questionNumber: currentIndex + 2,
          },
        ]);
      } else {
        onComplete(answers);
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Top Bar with Progress (RF02) & Screen Code */}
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
            <span className="text-slate-300">|</span>
            <span className="text-xs font-bold text-teal-800">
              Pergunta {currentIndex + 1} de {totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Simulation Failure demo button (RF15, CA06) */}
            <button
              type="button"
              onClick={() => setSimulateFailureNext((prev) => !prev)}
              title="Ativar/desativar teste de falha"
              className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors flex items-center gap-1 cursor-pointer ${
                simulateFailureNext
                  ? 'bg-rose-100 border-rose-300 text-rose-800'
                  : 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
            >
              <Bug className="w-3 h-3" />
              <span>Simular falha {simulateFailureNext ? '(Ativo)' : ''}</span>
            </button>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-teal-600 h-full rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Chat Messages Flow */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
                <span className="text-[10px] font-semibold text-slate-500">
                  Assistente ByMyself
                </span>
                {msg.questionNumber && (
                  <span className="text-[10px] text-teal-700 font-bold bg-teal-50 px-1.5 rounded border border-teal-200">
                    {msg.questionNumber}/{totalQuestions}
                  </span>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-3.5 shadow-xs text-xs text-slate-800 leading-relaxed space-y-2">
                <p>{msg.text}</p>

                {/* If this is the current active question, show "Não percebi" button (RF03) */}
                {msg.questionNumber === currentIndex + 1 && !hasFailed && (
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHelp(true)}
                      className="text-[11px] font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Não percebi</span>
                    </button>
                    <span className="text-[10px] text-slate-400">
                      Explicação simples e exemplo
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* AI Typing Simulator Indicator */}
        {isAiThinking && (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200 max-w-[70%] animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-spin" />
            <span>A analisar resposta com base legal…</span>
          </div>
        )}

        {/* Simulated Failure State (RF15, CA06) */}
        {hasFailed && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl animate-in zoom-in-95">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-bold text-rose-900">
                  Falha de comunicação temporária (Demonstração)
                </p>
                <p className="text-[11px] text-rose-700 mt-0.5 leading-relaxed">
                  Não foi possível processar a última resposta. As tuas respostas anteriores estão seguras e preservadas.
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRetryAfterFailure}
                    className="py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Tentar novamente</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input area & Quick options (RF03) */}
      {!hasFailed && (
        <div className="p-3 bg-white border-t border-slate-200 shrink-0">
          {/* Empty response error message (CA07) */}
          {errorMessage && (
            <div className="mb-2 p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-1.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Quick options for the active question */}
          {currentQuestion && !isAiThinking && (
            <div className="mb-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Respostas rápidas (ou escreve abaixo):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentQuestion.quickOptions.map((opt, i) => (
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

          {/* Free text input form */}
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
              onChange={(e) => {
                setInputText(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={isAiThinking}
              placeholder="Escreve por palavras tuas..."
              className="flex-1 min-h-[42px] px-3.5 bg-slate-100 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 border border-transparent focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={isAiThinking}
              className="w-10 h-10 rounded-xl bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center shrink-0 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              aria-label="Enviar resposta"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Modal: "Não percebi" (RF03) */}
      {showHelp && currentQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-xs bg-white rounded-2xl shadow-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-teal-800 font-bold text-xs">
                <HelpCircle className="w-4 h-4 text-teal-600" />
                <span>Explicação da Pergunta {currentIndex + 1}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 mb-4">
              <p className="leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <strong>O que significa:</strong> {currentQuestion.helpExplanation}
              </p>
              <p className="leading-relaxed bg-teal-50/70 p-2.5 rounded-xl border border-teal-100 text-teal-900">
                <strong>Exemplo prático:</strong> {currentQuestion.helpExample}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="w-full py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Percebido! Voltar à resposta
            </button>
          </div>
        </div>
      )}

      {/* Modal: Sensitive Data Masking Confirmation (RF16, CA05) */}
      {pendingMaskedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-xs bg-white rounded-2xl shadow-2xl p-4 border border-slate-200">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-2.5">
              <ShieldAlert className="w-5 h-5" />
            </div>

            <h3 className="text-sm font-bold text-slate-900 text-center mb-1">
              Dados pessoais detetados
            </h3>

            <p className="text-[11px] text-slate-600 text-center mb-3 leading-relaxed">
              Detetámos: <strong className="text-amber-800">{pendingMaskedSubmission.detectedTypes.join(', ')}</strong>. Por segurança, o sistema mascarou a tua mensagem para:
            </p>

            <div className="p-3 bg-slate-100 rounded-xl text-xs font-mono text-slate-800 break-all mb-4 border border-slate-200">
              "{pendingMaskedSubmission.masked}"
            </div>

            <p className="text-[10px] text-slate-500 text-center mb-3">
              Confirmas o envio da resposta com os dados confidenciais protegidos?
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const maskedText = pendingMaskedSubmission.masked;
                  setPendingMaskedSubmission(null);
                  processValidAnswer(maskedText);
                }}
                className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Confirmar e enviar mascarado</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setInputText(pendingMaskedSubmission.original);
                  setPendingMaskedSubmission(null);
                }}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
              >
                Editar texto original
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
