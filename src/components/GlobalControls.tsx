import React from 'react';
import { Calendar, Compass, Play, Download, RefreshCw, FileText, Sparkles, Volume2, Archive } from 'lucide-react';
import { THEME_PRESETS } from '../data/zodiac';

interface GlobalControlsProps {
  date: string;
  setDate: (d: string) => void;
  theme: string;
  setTheme: (t: string) => void;
  onGenerateAll: () => void;
  isGenerating: boolean;
  onSynthesizeAllAssets: () => void;
  isSynthesizingAll: boolean;
  onDownloadZip: () => void;
  hasAssetsToZip: boolean;
  onLoadSamples: () => void;
  onExportMarkdown: () => void;
  onExportJSON: () => void;
  totalGenerated: number;
}

export const GlobalControls: React.FC<GlobalControlsProps> = ({
  date,
  setDate,
  theme,
  setTheme,
  onGenerateAll,
  isGenerating,
  onSynthesizeAllAssets,
  isSynthesizingAll,
  onDownloadZip,
  hasAssetsToZip,
  onLoadSamples,
  onExportMarkdown,
  onExportJSON,
  totalGenerated,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Date Selector & Planetary Transit Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full lg:w-7/12">
          {/* Date Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              Target Broadcast Date
            </label>
            <input
              id="global-date-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          {/* Theme Input */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              Planetary Transit / Daily Core Theme
            </label>
            <div className="relative">
              <input
                id="global-theme-input"
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="e.g., Full Moon Shift / Unexpected Financial News..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Master Primary Action Buttons */}
        <div className="w-full lg:w-5/12 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            id="generate-all-btn"
            onClick={onGenerateAll}
            disabled={isGenerating || isSynthesizingAll}
            className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
              isGenerating
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-600/25 hover:scale-[1.01]'
            }`}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-300" />
                Generating Scripts...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Generate 12 Scripts
              </>
            )}
          </button>

          {/* Master Synthesize Engine Button */}
          <button
            id="synthesize-all-btn"
            onClick={onSynthesizeAllAssets}
            disabled={isGenerating || isSynthesizingAll || totalGenerated === 0}
            className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
              isSynthesizingAll
                ? 'bg-slate-800 text-amber-300 cursor-not-allowed border border-amber-600/40'
                : 'bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white shadow-amber-600/25 hover:scale-[1.01]'
            }`}
          >
            {isSynthesizingAll ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                Batch Synthesizing...
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-amber-200" />
                Synthesize All 12 Packages
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preset Chips & Export Controls */}
      <div className="pt-2 border-t border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-500 font-medium">Presets:</span>
          {THEME_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => setTheme(preset)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                theme === preset
                  ? 'bg-indigo-950 text-indigo-300 border-indigo-700 font-semibold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {preset.split('/')[0]}
            </button>
          ))}
        </div>

        {/* Master Batch Downloads & Exports */}
        <div className="flex flex-wrap items-center gap-2 self-end md:self-auto">
          {hasAssetsToZip && (
            <button
              id="download-zip-btn"
              onClick={onDownloadZip}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all animate-bounce"
            >
              <Archive className="w-3.5 h-3.5 text-emerald-200" />
              Download All Assets (Zip)
            </button>
          )}

          <button
            id="load-samples-btn"
            onClick={onLoadSamples}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 transition-all"
            title="Preload 12 Sign Package for instant demo view"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            Reload Demo Data
          </button>

          <button
            id="export-md-btn"
            onClick={onExportMarkdown}
            disabled={totalGenerated === 0}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 disabled:opacity-50 transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            Export Markdown
          </button>

          <button
            id="export-json-btn"
            onClick={onExportJSON}
            disabled={totalGenerated === 0}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 disabled:opacity-50 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Export JSON
          </button>
        </div>
      </div>
    </div>
  );
};
