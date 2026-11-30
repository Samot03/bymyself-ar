import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, Copy, FolderHeart, Info, ShieldCheck } from 'lucide-react';
import { GeneratedDraft } from '../types';

/** NFR-25, DC-14: limits of the generated text, shown as guidance while editing (decision C). */
export const LIMITE_MINUTA = { email: 2000, mensagem: 700 } as const;

/** Decision B: one copy for subject and body together. */
export function textoParaCopiar(draft: Pick<GeneratedDraft, 'format' | 'subject' | 'content'>): string {
  return draft.format === 'email' && draft.subject?.trim()
    ? `Assunto: ${draft.subject.trim()}\n\n${draft.content}`
    : draft.content;
}

// E09 — RF12.2, RF12.3. DC-15, NFR-23: the draft only lives in memory while this screen is used;
// the app never saves or sends it. The user copies it and sends it themselves.
interface ScreenE09DraftEditorProps {
  draft: GeneratedDraft;
  onBack: () => void;
  onViewReports: () => void;
  onEditDraft: (changes: Partial<Pick<GeneratedDraft, 'subject' | 'content'>>) => void;
}

export const ScreenE09DraftEditor: React.FC<ScreenE09DraftEditorProps> = ({ draft, onBack, onViewReports, onEditDraft }) => {
  const [subject, setSubject] = useState(draft.subject ?? '');
  const [content, setContent] = useState(draft.content);
  const [copied, setCopied] = useState(false);
  const limite = LIMITE_MINUTA[draft.format];
  const isEmail = draft.format === 'email';

  const handleCopy = async () => {
    const texto = textoParaCopiar({ format: draft.format, subject, content });
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      // Fallback for browsers without the Clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = texto;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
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

        <h2 className="text-base font-bold text-slate-900">Minuta pronta a copiar</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Formato: {isEmail ? 'Correio Eletrónico (Email)' : 'Mensagem Rápida (WhatsApp / SMS)'}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* NFR-23: the app never sends */}
        <div className="p-3 bg-teal-50 border border-teal-200 rounded-2xl flex items-start gap-2.5 text-xs text-teal-900">
          <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px]">
            <strong>Regra de privacidade:</strong> A aplicação não envia emails ou mensagens diretamente. Copia a minuta abaixo e cola na tua aplicação preferida (Gmail, Outlook, WhatsApp ou SMS).
          </p>
        </div>

        {/* NFR-13: the draft is AI-generated */}
        <p className="text-[11px] font-medium text-slate-700 px-1">Conteúdo gerado por inteligência artificial.</p>

        {/* Decision E: placeholders instead of personal data */}
        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-[11px] text-amber-900">
          <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          <span>Substitui os campos entre [ ] antes de enviar.</span>
        </div>

        {copied && (
          <div role="status" className="p-3 bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md animate-in fade-in">
            <Check className="w-4 h-4" />
            <span>Minuta copiada com sucesso para a área de transferência!</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-300 p-3 shadow-xs space-y-2">
          <span className="block text-[11px] font-semibold text-slate-700">Podes editar o texto livremente:</span>

          {/* Decision B: editable subject for emails */}
          {isEmail && (
            <div className="space-y-1">
              <label htmlFor="assunto-minuta" className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                Assunto
              </label>
              <input
                id="assunto-minuta"
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  onEditDraft({ subject: e.target.value });
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="corpo-minuta" className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                {isEmail ? 'Mensagem do email' : 'Mensagem'}
              </label>
              <span className={`text-[11px] ${content.length > limite ? 'text-amber-800 font-bold' : 'text-slate-500'}`}>
                {content.length} / {limite} carateres
              </span>
            </div>
            <textarea
              id="corpo-minuta"
              rows={12}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                onEditDraft({ content: e.target.value });
              }}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 leading-relaxed font-sans focus:outline-none focus:ring-2 focus:ring-teal-600/30 resize-none"
            />
            {/* Decision C: a gentle warning, the user is not blocked */}
            {content.length > limite && (
              <p className="text-[11px] text-amber-800 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                O texto está mais longo do que o recomendado ({limite} carateres). Uma mensagem curta é mais fácil de ler.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 px-1">
          <Info className="w-3.5 h-3.5 text-slate-500" />
          <span>A minuta não é guardada no dispositivo. Copia-a antes de sair deste ecrã.</span>
        </div>
      </div>

      {/* Footer: no send button (NFR-23) */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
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
