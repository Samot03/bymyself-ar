import React from 'react';
import { Check, ShieldAlert } from 'lucide-react';
import { useDialog } from '../utils/useDialog';

interface MaskedTextConfirmModalProps {
  maskedText: string;
  detectedTypes: string[];
  onConfirm: () => void;
  onEdit: () => void;
}

/** RF16.3: shows the masked text and sends it only after the user confirms (used in E04 and E07). */
export const MaskedTextConfirmModal: React.FC<MaskedTextConfirmModalProps> = ({
  maskedText,
  detectedTypes,
  onConfirm,
  onEdit,
}) => {
  const ref = useDialog(onEdit);
  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-dados-pessoais"
      className="w-full max-w-xs bg-white rounded-2xl shadow-2xl p-4 border border-slate-200"
    >
      <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-2.5">
        <ShieldAlert className="w-5 h-5" />
      </div>

      <h3 id="titulo-dados-pessoais" className="text-sm font-bold text-slate-900 text-center mb-1">
        Dados pessoais detetados
      </h3>

      <p className="text-[11px] text-slate-600 text-center mb-3 leading-relaxed">
        Detetámos: <strong className="text-amber-800">{detectedTypes.join(', ')}</strong>. Por segurança, o sistema mascarou a tua mensagem para:
      </p>

      <div
        data-testid="texto-mascarado"
        className="p-3 bg-slate-100 rounded-xl text-xs font-mono text-slate-800 break-all mb-4 border border-slate-200"
      >
        "{maskedText}"
      </div>

      <p className="text-[10px] text-slate-500 text-center mb-3">
        Confirmas o envio da resposta com os dados confidenciais protegidos?
      </p>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Check className="w-4 h-4" />
          <span>Confirmar e enviar mascarado</span>
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
        >
          Editar texto original
        </button>
      </div>
    </div>
  </div>
  );
};
