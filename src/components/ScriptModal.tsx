import React, { useState } from 'react';
import { X, Copy, Check, FileText, Volume2, Sparkles, Clock, Download } from 'lucide-react';
import { SignPackage } from '../types';

interface ScriptModalProps {
  pkg: SignPackage | null;
  onClose: () => void;
  onGenerateAudio: (signId: string, script: string, voiceName: string) => void;
}

export const ScriptModal: React.FC<ScriptModalProps> = ({ pkg, onClose, onGenerateAudio }) => {
  if (!pkg) return null;

  const [copied, setCopied] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Kore');

  const handleCopy = () => {
    navigator.clipboard.writeText(pkg.script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl relative overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pkg.palette.bgGradient} flex items-center justify-center text-xl font-bold border border-slate-700`}
            >
              {pkg.symbol}
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
                {pkg.signName} — Full Teleprompter YouTube Script
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-2 font-mono">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                {pkg.scriptWordCount} Words (~8.5 Minutes Target Duration)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Script Content */}
        <div className="p-6 overflow-y-auto space-y-4 font-sans text-slate-200 leading-relaxed text-sm max-h-[60vh] custom-scrollbar selection:bg-indigo-600 selection:text-white">
          <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 whitespace-pre-line text-slate-200 font-sans tracking-wide">
            {pkg.script}
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2"
            >
              <option value="Kore">Voice: Kore (Authoritative)</option>
              <option value="Zephyr">Voice: Zephyr (Engaging)</option>
              <option value="Puck">Voice: Puck (Energetic)</option>
              <option value="Charon">Voice: Charon (Deep Cosmic)</option>
            </select>

            <button
              onClick={() => onGenerateAudio(pkg.id, pkg.script, selectedVoice)}
              disabled={pkg.isGeneratingAudio}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Volume2 className="w-4 h-4" />
              {pkg.isGeneratingAudio ? 'Generating TTS...' : 'Generate Voice Track'}
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleCopy}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard!' : 'Copy Script for Teleprompter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
