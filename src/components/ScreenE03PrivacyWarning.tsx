import React from 'react';
import { ArrowLeft, ArrowRight, EyeOff, Lock, ShieldAlert } from 'lucide-react';

interface ScreenE03PrivacyWarningProps {
  onBack: () => void;
  onProceed: () => void;
}

export const ScreenE03PrivacyWarning: React.FC<ScreenE03PrivacyWarningProps> = ({
  onBack,
  onProceed,
}) => {
  return (
    <div className="flex flex-col h-full justify-between p-5 overflow-y-auto">
      <div>
        {/* Top Header */}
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

        {/* Shield Icon */}
        <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
          Antes de começarmos: Protege os teus dados pessoais
        </h2>

        <p className="text-xs text-slate-600 leading-relaxed mb-5">
          Para analisarmos o equilíbrio do teu contrato, precisamos apenas de compreender as regras, valores e prazos negociados. <strong>Não necessitamos de nenhum dado que te identifique.</strong>
        </p>

        {/* Highlighted Rules (RF16) */}
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
            <EyeOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-900">
                Não partilhes nomes, NIF, IBAN ou e-mails
              </p>
              <p className="text-[11px] text-amber-800/90 mt-0.5 leading-relaxed">
                Nunca introduzas dados de identificação teus ou do senhorio nas respostas.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-teal-50/80 border border-teal-200/70 flex items-start gap-3">
            <Lock className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-teal-900">
                Filtro de segurança e mascaramento automático
              </p>
              <p className="text-[11px] text-teal-800/90 mt-0.5 leading-relaxed">
                Se detetarmos acidentalmente algo com o formato de NIF (9 dígitos), IBAN português (PT50...) ou endereço de e-mail, o sistema substituirá os dígitos por <code className="bg-teal-200/60 px-1 rounded text-teal-950 font-bold">***</code> e pedirá confirmação antes do envio.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Button */}
      <div className="pt-6 pb-2">
        <button
          type="button"
          onClick={onProceed}
          className="w-full min-h-[48px] bg-teal-700 hover:bg-teal-800 text-white rounded-2xl font-bold text-sm shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
        >
          <span>Compreendi, iniciar entrevista</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
