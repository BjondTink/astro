import React from 'react';
import { Sparkles, RefreshCw, Layers } from 'lucide-react';
import { GenerationProgress } from '../types';

interface BatchProgressModalProps {
  progress: GenerationProgress | null;
  isOpen: boolean;
}

export const BatchProgressModal: React.FC<BatchProgressModalProps> = ({ progress, isOpen }) => {
  if (!isOpen || !progress) return null;

  const percentage = Math.round((progress.completed / progress.total) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-5 text-center relative overflow-hidden animate-fadeIn">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-amber-500 p-0.5 mx-auto shadow-lg shadow-indigo-500/30">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-amber-400 animate-pulse" />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-100">
            {progress.statusMessage.includes('Synthesizing')
              ? 'Astrocademy Asset Synthesis Engine'
              : 'Generating Astrocademy 12 Signs Package'}
          </h3>
          <p className="text-xs text-amber-300/90 mt-1 font-mono font-semibold">{progress.statusMessage}</p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-3 bg-slate-950 rounded-full border border-slate-800 overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400 font-mono">
            <span>Progress</span>
            <span className="text-amber-400 font-bold">{percentage}% ({progress.completed}/{progress.total})</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 pt-2 border-t border-slate-800/80">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
          Crafting CTR Titles, Image Prompts, &amp; 1,000-Word Scripts...
        </div>
      </div>
    </div>
  );
};
