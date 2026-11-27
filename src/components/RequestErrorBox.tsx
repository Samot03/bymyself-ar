import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface RequestErrorBoxProps {
  message: string;
  onRetry: () => void;
  onCancel?: () => void;
}

/** RF15.2: error message and "Tentar novamente"; the answers are kept by the screen that shows it. */
export const RequestErrorBox: React.FC<RequestErrorBoxProps> = ({ message, onRetry, onCancel }) => (
  <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl animate-in zoom-in-95 text-left">
    <div className="flex items-start gap-2.5">
      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-xs font-bold text-rose-900">Não foi possível continuar</p>
        <p className="text-[11px] text-rose-700 mt-0.5 leading-relaxed">{message}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tentar novamente</span>
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="py-1.5 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);
