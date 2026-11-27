import React, { useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Check,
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
import { checkAndMaskSensitiveData } from '../utils/maskSensitiveData';

interface ScreenTranslateClauseProps {
  onBack: () => void;
}

interface TranslationResult {
  riskLevel: RiskLevel;
  riskLabel: string;
  explanation: string;
  legalReference: string;
  resolution: string;
}

export const ScreenTranslateClause: React.FC<ScreenTranslateClauseProps> = ({ onBack }) => {
  const [contractType, setContractType] = useState<ContractType | null>(null);
  const [clauseText, setClauseText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Analyzing indicator
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Result
  const [result, setResult] = useState<TranslationResult | null>(null);

  // Sensitive data detection modal
  const [pendingMaskedSubmission, setPendingMaskedSubmission] = useState<{
    original: string;
    masked: string;
    detectedTypes: string[];
  } | null>(null);

  const handleStartTranslate = (textToUse?: string) => {
    const text = (textToUse !== undefined ? textToUse : clauseText).trim();

    // 1. Validação de tipo de contrato obrigatório
    if (!contractType) {
      setErrorMessage('Por favor seleciona o tipo de contrato antes de traduzir.');
      return;
    }

    // 2. Validação de texto vazio
    if (!text) {
      setErrorMessage('Por favor cola ou escreve o texto da cláusula que queres traduzir.');
      return;
    }

    // 3. Validação de mais de 1000 caracteres
    if (text.length > 1000) {
      setErrorMessage(
        `O texto tem ${text.length} caracteres (o limite é 1000). Por favor divide o texto e analisa uma cláusula de cada vez.`
      );
      return;
    }

    setErrorMessage(null);

    // 4. Mascaramento de dados pessoais
    const check = checkAndMaskSensitiveData(text);
    if (check.hasSensitiveData) {
      setPendingMaskedSubmission({
        original: text,
        masked: check.maskedText,
        detectedTypes: check.detectedTypes,
      });
      return;
    }

    processTranslation(text);
  };

  const processTranslation = (finalText: string) => {
    setIsAnalyzing(true);
    setResult(null);

    // Simulação com atraso de 1.2 segundos
    setTimeout(() => {
      setIsAnalyzing(false);
      const lower = finalText.toLowerCase();

      let translated: TranslationResult;

      if (contractType === 'arrendamento') {
        if (lower.includes('caução') || lower.includes('caucao')) {
          translated = {
            riskLevel: 'vermelho',
            riskLabel: 'Muito grave',
            explanation:
              'Segundo a base legal de demonstração, este valor de caução está acima do recomendado para o início do contrato.',
            legalReference: 'Referência de demonstração A1',
            resolution:
              'Propor ao senhorio a redução do montante para um valor mais moderado, em linha com o recomendado pela base legal de demonstração.',
          };
        } else if (lower.includes('animais') || lower.includes('animal') || lower.includes('cão') || lower.includes('gato')) {
          translated = {
            riskLevel: 'amarelo',
            riskLabel: 'Problema leve',
            explanation:
              'Segundo a base legal de demonstração, proibições genéricas e absolutas não são recomendadas, devendo prever-se a salvaguarda de uma posse responsável.',
            legalReference: 'Referência de demonstração A2',
            resolution:
              'Pedir para incluir uma autorização expressa para a permanência de animais de companhia, assumindo compromisso de respeito pelas normas de sossego e higiene.',
          };
        } else {
          translated = {
            riskLevel: 'sem_fundamento',
            riskLabel: 'Sem fundamento suficiente',
            explanation:
              'A base legal de demonstração não cobre os termos específicos desta cláusula.',
            legalReference: 'Sem referência disponível na base legal de demonstração',
            resolution:
              'Pedir ao senhorio uma clarificação por escrito sobre o significado prático desta regra antes de assinar o contrato.',
          };
        }
      } else {
        // Contrato de trabalho
        if (lower.includes('horário') || lower.includes('horario') || lower.includes('isenção') || lower.includes('isencao')) {
          translated = {
            riskLevel: 'vermelho',
            riskLabel: 'Muito grave',
            explanation:
              'Segundo a base legal de demonstração, a prestação de trabalho com isenção de horário sem compensação associada está em desconformidade com o recomendado.',
            legalReference: 'Referência de demonstração T2',
            resolution:
              'Solicitar que seja discriminado no contrato de trabalho o valor correspondente ao suplemento por isenção de horário.',
          };
        } else if (lower.includes('concorrência') || lower.includes('concorrencia') || lower.includes('competir')) {
          translated = {
            riskLevel: 'vermelho',
            riskLabel: 'Muito grave',
            explanation:
              'Segundo a base legal de demonstração, a restrição de atividade profissional sem compensação correspondente não cumpre os requisitos recomendados.',
            legalReference: 'Referência de demonstração T3',
            resolution:
              'Propor a eliminação do pacto de não-concorrência ou a inclusão de uma compensação financeira durante todo o período da restrição.',
          };
        } else {
          translated = {
            riskLevel: 'sem_fundamento',
            riskLabel: 'Sem fundamento suficiente',
            explanation:
              'A base legal de demonstração não cobre os termos específicos desta cláusula.',
            legalReference: 'Sem referência disponível na base legal de demonstração',
            resolution:
              'Pedir ao departamento de recursos humanos ou empregador um esclarecimento por escrito sobre a interpretação desta regra.',
          };
        }
      }

      setResult(translated);
    }, 1200);
  };

  const handleReset = () => {
    setResult(null);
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
            <h2 className="text-base font-bold text-slate-900">
              Traduzir uma Cláusula
            </h2>
            <p className="text-[11px] text-slate-500">
              Análise rápida de uma cláusula isolada (não guardada em relatórios)
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Step 1: Tipo de Contrato (Obrigatório) */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-900 block mb-2">
            1. Escolhe o tipo de contrato (obrigatório):
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setContractType('arrendamento');
                if (errorMessage) setErrorMessage(null);
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                contractType === 'arrendamento'
                  ? 'border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Home className={`w-4 h-4 ${contractType === 'arrendamento' ? 'text-teal-700' : 'text-slate-400'}`} />
              <div className="min-w-0">
                <p className="text-xs font-bold leading-tight">Arrendamento</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Habitação</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setContractType('trabalho');
                if (errorMessage) setErrorMessage(null);
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                contractType === 'trabalho'
                  ? 'border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Briefcase className={`w-4 h-4 ${contractType === 'trabalho' ? 'text-teal-700' : 'text-slate-400'}`} />
              <div className="min-w-0">
                <p className="text-xs font-bold leading-tight">Trabalho</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Emprego</p>
              </div>
            </button>
          </div>
        </div>

        {/* Step 2: Inserção do texto da cláusula */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              2. Cola o texto da cláusula:
            </span>
            <span
              className={`text-[10px] font-mono ${
                clauseText.length > 1000 ? 'text-rose-600 font-bold' : 'text-slate-400'
              }`}
            >
              {clauseText.length}/1000 carateres
            </span>
          </div>

          <textarea
            rows={4}
            value={clauseText}
            onChange={(e) => {
              setClauseText(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            disabled={isAnalyzing}
            placeholder="Exemplo: 'O inquilino entrega a quantia de 3 meses de renda a título de caução...' ou 'É vedada a permanência de animais de estimação...'"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 resize-none leading-relaxed"
          />

          {/* Privacy reminder */}
          <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-2 text-[11px] text-slate-500">
            <ShieldAlert className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
            <span>Não incluas dados pessoais como NIF, IBAN ou e-mails. Se detetados, serão mascarados antes de analisar.</span>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action button */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => handleStartTranslate()}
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

        {/* Loading state indicator */}
        {isAnalyzing && (
          <div className="p-6 bg-white border border-teal-200 rounded-2xl shadow-xs text-center space-y-2 animate-in fade-in">
            <Sparkles className="w-6 h-6 text-teal-600 animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-800">A analisar…</p>
            <p className="text-[11px] text-slate-500">
              A confrontar o texto da cláusula com a base legal de demonstração.
            </p>
          </div>
        )}

        {/* Translation Result */}
        {result && !isAnalyzing && (
          <div className="bg-white p-4 rounded-2xl border border-teal-200 shadow-md space-y-3.5 animate-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Resultado da Tradução
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-teal-700 hover:text-teal-900 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Traduzir outra</span>
              </button>
            </div>

            {/* Aviso legal junto ao resultado */}
            <div className="p-2.5 bg-amber-50 border border-amber-200/90 rounded-xl flex items-start gap-2 shadow-xs">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[11px] font-medium text-amber-900 leading-snug">
                <strong>Aviso legal:</strong> Esta informação é informativa e não substitui aconselhamento jurídico.
              </p>
            </div>

            {/* Risk badge */}
            <div>{renderBadge(result.riskLevel)}</div>

            {/* Explanation */}
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">
                Explicação em linguagem simples:
              </span>
              <p className="text-xs text-slate-800 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                {result.explanation}
              </p>
            </div>

            {/* Resolution */}
            <div>
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wide block mb-1">
                Possível resolução:
              </span>
              <p className="text-xs text-teal-950 leading-relaxed bg-teal-50/70 p-2.5 rounded-xl border border-teal-100">
                {result.resolution}
              </p>
            </div>

            {/* Legal reference */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              <Info className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>Ref: {result.legalReference}</span>
            </div>
          </div>
        )}
      </div>

      {/* Sensitive Data Confirmation Modal */}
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
              Detetámos: <strong className="text-amber-800">{pendingMaskedSubmission.detectedTypes.join(', ')}</strong>. Por segurança, o texto foi mascarado para:
            </p>

            <div className="p-2.5 bg-slate-100 rounded-xl text-xs font-mono text-slate-800 break-all mb-4 border border-slate-200">
              "{pendingMaskedSubmission.masked}"
            </div>

            <p className="text-[10px] text-slate-500 text-center mb-3">
              Confirmas a tradução com os dados confidenciais protegidos?
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const masked = pendingMaskedSubmission.masked;
                  setClauseText(masked);
                  setPendingMaskedSubmission(null);
                  processTranslation(masked);
                }}
                className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Confirmar e traduzir mascarado</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPendingMaskedSubmission(null);
                }}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
              >
                Voltar e editar texto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
