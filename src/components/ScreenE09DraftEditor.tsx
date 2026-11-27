import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FolderHeart,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { GeneratedDraft } from '../types';

// DC-15, NFR-23: the draft only lives in memory while this screen is used; it is never saved or sent.
interface ScreenE09DraftEditorProps {
  draft: GeneratedDraft;
  onBack: () => void;
  onViewReports: () => void;
  onSaveEditedDraft: (content: string) => void;
}

export const ScreenE09DraftEditor: React.FC<ScreenE09DraftEditorProps> = ({
  draft,
  onBack,
  onViewReports,
  onSaveEditedDraft,
}) => {
  const initialContent = draft.content;
  const [content, setContent] = useState(initialContent);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = content;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleChange = (newVal: string) => {
    setContent(newVal);
    onSaveEditedDraft(newVal);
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
            <span>Voltar à Seleção</span>
          </button>
        </div>

        <h2 className="text-base font-bold text-slate-900">
          Minuta pronta a copiar
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Formato: {draft.format === 'email' ? 'Correio Eletrónico (Email)' : 'Mensagem Rápida (WhatsApp / SMS)'}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Anti-Send Security Note (RF12) */}
        <div className="p-3 bg-teal-50 border border-teal-200 rounded-2xl flex items-start gap-2.5 text-xs text-teal-900">
          <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px]">
            <strong>Regra de privacidade:</strong> A aplicação não envia emails ou mensagens diretamente. Copia a minuta abaixo e cola na tua aplicação preferida (Gmail, Outlook, WhatsApp ou SMS).
          </p>
        </div>

        {/* Copy Feedback Banner */}
        {copied && (
          <div className="p-3 bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md animate-in fade-in">
            <Check className="w-4 h-4" />
            <span>Minuta copiada com sucesso para a área de transferência!</span>
          </div>
        )}

        {/* Editable Textarea */}
        <div className="bg-white rounded-2xl border border-slate-300 p-3 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">Podes editar o texto livremente:</span>
            <span>{content.length} caracteres</span>
          </div>

          <textarea
            rows={12}
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 leading-relaxed font-sans focus:outline-none focus:ring-2 focus:ring-teal-600/30 resize-none"
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 px-1">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>A minuta não é guardada no dispositivo. Copia-a antes de sair deste ecrã.</span>
        </div>
      </div>

      {/* Footer with Actions: Strictly NO send button! (RF12) */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-2">
        <button
          type="button"
          onClick={handleCopy}
          className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-teal-700/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>✓ Copiado para a área de transferência!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copiar Minuta</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onViewReports}
          className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <FolderHeart className="w-4 h-4 text-teal-700" />
          <span>Ver "Os meus relatórios"</span>
        </button>
      </div>
    </div>
  );
};
