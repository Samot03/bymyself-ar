import React from 'react';
import { ArrowRight, FileCheck2, FolderHeart, Languages, Sparkles, Shield, UserCheck } from 'lucide-react';

interface ScreenE01HomeProps {
  savedCount: number;
  onStartNew: () => void;
  onViewSaved: () => void;
  onQuickDemo: () => void;
  onTranslateClause: () => void;
}

export const ScreenE01Home: React.FC<ScreenE01HomeProps> = ({
  savedCount,
  onStartNew,
  onViewSaved,
  onQuickDemo,
  onTranslateClause,
}) => {
  return (
    <div className="flex flex-col h-full justify-between p-5 overflow-y-auto">
      {/* Top Brand & Introduction */}
      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20 font-black text-lg">
              BM
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">
                ByMyself
              </h1>
              <p className="text-[11px] text-teal-700 font-medium mt-0.5">
                O teu primeiro contrato descomplicado
              </p>
            </div>
          </div>
        </div>

        {/* Hero Card */}
        <div className="bg-gradient-to-br from-teal-700 to-teal-900 text-white p-5 rounded-3xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-28 h-28 bg-teal-500/20 rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center gap-1.5 text-xs text-teal-200 font-medium mb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Guia simples para jovens dos 18 aos 28 anos</span>
          </div>

          <h2 className="text-lg font-bold leading-snug mb-2">
            Compreende e negocia o teu contrato sem medos.
          </h2>

          <p className="text-xs text-teal-100/90 leading-relaxed mb-4">
            Responde a perguntas simples no chat. Identificamos cláusulas arriscadas, explicamos a lei em português claro e preparamos uma minuta educada para pedires alterações.
          </p>

          <div className="bg-teal-950/40 rounded-2xl p-3 border border-teal-500/30 flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
            <p className="text-[11px] text-teal-100 leading-tight">
              <strong className="text-white font-semibold">100% Privado:</strong> Nunca carregues documentos ou fotos. A análise baseia-se apenas no que descreves.
            </p>
          </div>
        </div>

        {/* Persona context card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">Cenário predefinido: Tiago, 23 anos</p>
              <p className="text-[11px] text-slate-500">Vai arrendar o primeiro apartamento e recebeu uma minuta com 5 cláusulas.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-6 pb-2">
        <button
          type="button"
          onClick={onStartNew}
          className="w-full min-h-[50px] bg-teal-700 hover:bg-teal-800 text-white rounded-2xl font-bold text-sm shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
        >
          <FileCheck2 className="w-5 h-5" />
          <span>Iniciar nova análise</span>
          <ArrowRight className="w-4 h-4 ml-1 opacity-80" />
        </button>

        <button
          type="button"
          onClick={onTranslateClause}
          className="w-full min-h-[46px] bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-2xl font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Languages className="w-4 h-4 text-teal-700" />
          <span>Traduzir uma cláusula</span>
        </button>

        <button
          type="button"
          onClick={onViewSaved}
          className="w-full min-h-[46px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <FolderHeart className="w-4 h-4 text-teal-600" />
          <span>Os meus relatórios</span>
          {savedCount > 0 && (
            <span className="bg-teal-100 text-teal-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {savedCount}
            </span>
          )}
        </button>

        {/* Quick demo shortcut */}
        <button
          type="button"
          onClick={onQuickDemo}
          className="w-full text-center py-2 text-[11px] text-teal-800 font-medium hover:underline flex items-center justify-center gap-1 cursor-pointer"
        >
          ⚡ Demonstração rápida: carregar cenário de arrendamento
        </button>
      </div>
    </div>
  );
};
