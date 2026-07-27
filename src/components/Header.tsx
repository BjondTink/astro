import React from 'react';
import { Sparkles, BarChart2, Radio, Calendar, Layers } from 'lucide-react';

interface HeaderProps {
  activeTab: 'daily' | 'feedback';
  setActiveTab: (tab: 'daily' | 'feedback') => void;
  learnedRulesCount: number;
  totalGenerated: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  learnedRulesCount,
  totalGenerated,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-indigo-900/40 px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Channel Metadata */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-amber-500 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-indigo-400 font-bold text-xl">
              ✨
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
                Astrocademy <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-900/60 text-indigo-300 font-medium border border-indigo-700/50">Command Center</span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              Daily YouTube Video Package Engine • US Audience Target
            </p>
          </div>
        </div>

        {/* Status Pills & Mode Toggle */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="hidden lg:flex items-center gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Packages Ready: <strong className="text-indigo-300">{totalGenerated}/12</strong></span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-2">
              <BarChart2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Learnings Active: <strong className="text-amber-300">{learnedRulesCount}</strong></span>
            </div>
          </div>

          {/* Mode Toggle Button Switch */}
          <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex items-center gap-1 shadow-inner">
            <button
              id="tab-daily-btn"
              onClick={() => setActiveTab('daily')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'daily'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Daily Generation
            </button>
            <button
              id="tab-feedback-btn"
              onClick={() => setActiveTab('feedback')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'feedback'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              Sunday Feedback
              {learnedRulesCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
