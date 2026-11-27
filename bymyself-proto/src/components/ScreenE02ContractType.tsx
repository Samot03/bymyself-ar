import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Briefcase, Home, Info } from 'lucide-react';
import { ContractType } from '../types';

interface ScreenE02ContractTypeProps {
  onBack: () => void;
  onSelectType: (type: ContractType) => void;
}

export const ScreenE02ContractType: React.FC<ScreenE02ContractTypeProps> = ({
  onBack,
  onSelectType,
}) => {
  const [selected, setSelected] = useState<ContractType | null>(null);

  const handleContinue = () => {
    if (!selected) return;
    onSelectType(selected);
  };

  return (
    <div className="flex flex-col h-full justify-between p-5 overflow-y-auto">
      {/* Top bar with Screen code */}
      <div>
        <div className="flex items-center justify-start mb-4">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 -ml-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Que tipo de contrato queres analisar?
          </h2>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            A entrevista e a base legal de demonstração adaptam-se especificamente ao tipo de contrato escolhido.
          </p>
        </div>

        {/* Options (RF01, RN03) */}
        <div className="space-y-3.5">
          {/* Arrendamento */}
          <button
            type="button"
            onClick={() => setSelected('arrendamento')}
            className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
              selected === 'arrendamento'
                ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-2 ring-teal-600/20'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                selected === 'arrendamento'
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Home className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-bold text-slate-900">
                  Arrendamento de Habitação
                </span>
                <span className="text-[10px] font-semibold text-teal-800 bg-teal-100/80 px-2 py-0.5 rounded-full">
                  Fluxo Principal
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Analisa caução, animais de estimação, obras de conservação, data de pagamento e anexos.
              </p>
            </div>
          </button>

          {/* Contrato de Trabalho */}
          <button
            type="button"
            onClick={() => setSelected('trabalho')}
            className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
              selected === 'trabalho'
                ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-2 ring-teal-600/20'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                selected === 'trabalho'
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Briefcase className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-bold text-slate-900">
                  Contrato de Trabalho
                </span>
                <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  Demonstração curta
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Verifica período experimental, isenção de horário e pactos de não-concorrência.
              </p>
            </div>
          </button>
        </div>

        {/* Informative note */}
        <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2">
          <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Não é possível avançar sem selecionar uma opção. O fluxo completo da persona (Tiago) é o de Arrendamento.
          </p>
        </div>
      </div>

      {/* Bottom Button */}
      <div className="pt-6 pb-2">
        <button
          type="button"
          disabled={!selected}
          onClick={handleContinue}
          className={`w-full min-h-[48px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            selected
              ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-md shadow-teal-700/20 active:scale-[0.99]'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>Continuar</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
