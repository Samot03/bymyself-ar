import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ExitConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * RN07: Se o utilizador sair a meio ou descartar a análise, nada é guardado.
 * Pede-se confirmação antes de sair.
 */
export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-xs bg-white rounded-2xl shadow-2xl p-5 border border-slate-200">
        <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-slate-900 text-center mb-1">
          Queres sair da entrevista?
        </h3>

        <p className="text-xs text-slate-600 text-center mb-5 leading-relaxed">
          Se saíres a meio, nenhuma das respostas ou relatórios será guardada. Terás de recomeçar a análise mais tarde.
        </p>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Sim, quero sair
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
          >
            Continuar entrevista
          </button>
        </div>
      </div>
    </div>
  );
};
