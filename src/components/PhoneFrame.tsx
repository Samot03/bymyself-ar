import React from 'react';
import { Battery, CheckCircle, Smartphone, Wifi } from 'lucide-react';
import { ScreenId } from '../types';

interface PhoneFrameProps {
  currentScreenId?: ScreenId;
  children: React.ReactNode;
  onOpenTestCriteria: () => void;
  onQuickDemo: () => void;
  isExpandedView: boolean;
  onToggleView: () => void;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  onOpenTestCriteria,
  onQuickDemo,
  isExpandedView,
  onToggleView,
}) => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-start p-2 sm:p-4 selection:bg-teal-500 selection:text-white font-sans">
      {/* Top Testing & Demonstration Control Bar */}
      <header className="w-full max-w-4xl py-2.5 px-4 mb-3 bg-slate-800/80 border border-slate-700/80 rounded-2xl backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-teal-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
            BM
          </div>
          <div>
            <span className="text-xs font-bold text-white tracking-wide block">
              ByMyself Prototype
            </span>
            <p className="text-[10px] text-slate-400">
              Protótipo vertical de telemóvel (~390px) · Português europeu
            </p>
          </div>
        </div>

        {/* Action Controls for Assessors & Testers */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenTestCriteria}
            className="text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 px-3 py-1.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle className="w-3.5 h-3.5 text-teal-200" />
            <span>Critérios CA01–CA07</span>
          </button>

          <button
            type="button"
            onClick={onQuickDemo}
            className="text-xs font-semibold text-slate-200 hover:text-white bg-slate-700/80 hover:bg-slate-700 px-2.5 py-1.5 rounded-xl border border-slate-600 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Preencher automaticamente o cenário de arrendamento do Tiago"
          >
            <span>⚡ Demo Tiago</span>
          </button>

          <button
            type="button"
            onClick={onToggleView}
            className="text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-xl border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
            title="Alternar entre largura telemóvel (~390px) e largura expandida"
          >
            <Smartphone className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">
              {isExpandedView ? 'Vista 390px' : 'Vista Expandida'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Container / Smartphone Bezel */}
      <main
        className={`w-full transition-all duration-300 flex justify-center items-center my-auto ${
          isExpandedView ? 'max-w-2xl' : 'max-w-[400px]'
        }`}
      >
        <div
          className={`w-full bg-slate-950 rounded-[44px] p-2.5 sm:p-3 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border-4 border-slate-700/70 relative transition-all ${
            isExpandedView ? 'max-w-xl' : 'max-w-[390px]'
          }`}
        >
          {/* Smartphone Screen Inner */}
          <div className="w-full h-[780px] max-h-[88vh] bg-white text-slate-900 rounded-[34px] overflow-hidden flex flex-col relative shadow-inner">
            {/* Status Bar */}
            <div className="h-10 bg-white shrink-0 px-6 flex items-center justify-between text-xs text-slate-800 font-semibold select-none border-b border-slate-100 z-20">
              <span className="font-mono text-[11px] tracking-tight">09:41</span>
              {/* Dynamic Island / Speaker Pill */}
              <div className="w-20 h-4 bg-slate-900 rounded-full flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-950/80 mr-4" />
                <div className="w-2 h-2 rounded-full bg-teal-900/60" />
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Wifi className="w-3.5 h-3.5" />
                <Battery className="w-4 h-4" />
              </div>
            </div>

            {/* Application Screen Viewport */}
            <div className="flex-1 overflow-hidden flex flex-col relative">
              {children}
            </div>

            {/* Bottom Home Indicator Bar */}
            <div className="h-4 bg-white shrink-0 flex items-center justify-center select-none pb-1">
              <div className="w-28 h-1 bg-slate-300 rounded-full" />
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Footer Note */}
      <footer className="mt-3 text-center text-[11px] text-slate-400">
        ByMyself © 2026 · Projeto focado em jovens adultos (18–28 anos) · Base legal de demonstração
      </footer>
    </div>
  );
};
