import React, { useState } from 'react';
import {
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  Download,
  Image as ImageIcon,
  Sparkles,
  Volume2,
  RefreshCw,
  Clock,
  FileText,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { SignPackage } from '../types';

interface ZodiacCardProps {
  pkg: SignPackage;
  onGenerateImage: (signId: string, prompt: string) => void;
  onGenerateAudio: (signId: string, script: string, voiceName: string) => void;
  onRegenerateSign: (signId: string) => void;
  onOpenFullScript: (pkg: SignPackage) => void;
}

export const ZodiacCard: React.FC<ZodiacCardProps> = ({
  pkg,
  onGenerateImage,
  onGenerateAudio,
  onRegenerateSign,
  onOpenFullScript,
}) => {
  const [copiedTitleIdx, setCopiedTitleIdx] = useState<number | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [isScriptExpanded, setIsScriptExpanded] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const handleCopy = (text: string, type: 'title0' | 'title1' | 'prompt' | 'script') => {
    navigator.clipboard.writeText(text);
    if (type === 'title0') {
      setCopiedTitleIdx(0);
      setTimeout(() => setCopiedTitleIdx(null), 2000);
    } else if (type === 'title1') {
      setCopiedTitleIdx(1);
      setTimeout(() => setCopiedTitleIdx(null), 2000);
    } else if (type === 'prompt') {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } else if (type === 'script') {
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    }
  };

  const handleTogglePlayAudio = () => {
    if (!pkg.audioBase64) return;
    if (isPlayingAudio && audioElement) {
      audioElement.pause();
      setIsPlayingAudio(false);
    } else {
      const audio = new Audio(pkg.audioBase64);
      setAudioElement(audio);
      audio.play().catch((err) => console.error('Audio playback error:', err));
      setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
    }
  };

  // Browser Speech Synthesis fallback trigger if desired
  const handleBrowserSpeechFallback = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(pkg.script);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsPlayingAudio(false);
    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  const elementBadgeColor: Record<string, string> = {
    Fire: 'bg-rose-950/80 text-rose-300 border-rose-800',
    Earth: 'bg-emerald-950/80 text-emerald-300 border-emerald-800',
    Air: 'bg-sky-950/80 text-sky-300 border-sky-800',
    Water: 'bg-indigo-950/80 text-indigo-300 border-indigo-800',
  };

  return (
    <div
      id={`zodiac-card-${pkg.id}`}
      className={`bg-slate-900 rounded-2xl border-2 ${pkg.palette.borderClass} p-5 shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4 hover:shadow-2xl relative overflow-hidden group`}
    >
      {/* Top Banner & Header */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${pkg.palette.bgGradient} flex items-center justify-center text-2xl font-bold border border-slate-700/50 shadow-inner`}
            >
              {pkg.symbol}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-100 tracking-wide">{pkg.signName}</h3>
                <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full border ${elementBadgeColor[pkg.element]}`}>
                  {pkg.element}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{pkg.dateRange}</p>
            </div>
          </div>

          {/* Regenerate Single Sign Button */}
          <button
            onClick={() => onRegenerateSign(pkg.id)}
            disabled={pkg.status === 'generating'}
            className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all disabled:opacity-50"
            title="Regenerate package for this sign"
          >
            <RefreshCw className={`w-4 h-4 ${pkg.status === 'generating' ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
        </div>

        {/* Palette & Emotional Trigger Badges */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className={`px-2.5 py-1 rounded-md border font-medium ${pkg.palette.badgeBg}`}>
            {pkg.palette.name}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber-950/60 text-amber-300 border border-amber-800/50 font-medium flex items-center gap-1">
            🔥 {pkg.emotionalTrigger}
          </span>
        </div>
      </div>

      {/* 1. Title Suggestions */}
      <div className="space-y-2">
        <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider">
          CTR Title Suggestions (&lt;50 Chars)
        </label>
        <div className="space-y-1.5">
          {pkg.titles.map((title, idx) => (
            <div
              key={idx}
              className="bg-slate-950 border border-slate-800/90 rounded-xl p-2.5 flex items-center justify-between gap-2 group/title hover:border-slate-700 transition-all"
            >
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-200 leading-snug">{title}</p>
                <span className="text-[10px] text-slate-500 font-mono">{title.length}/50 chars</span>
              </div>
              <button
                onClick={() => handleCopy(title, idx === 0 ? 'title0' : 'title1')}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-all shrink-0"
                title="Copy title"
              >
                {copiedTitleIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Dynamic Thumbnail Overlay Text */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
        <div>
          <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Thumbnail Bold Overlay (Max 3 Words)</span>
          <span className="text-sm font-black text-amber-400 tracking-widest uppercase">{pkg.thumbnailText || 'DO NOT IGNORE'}</span>
        </div>
        <div className="flex gap-1">
          {pkg.palette.colors.map((c, i) => (
            <div key={i} className="w-3 h-3 rounded-full border border-slate-700" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>

      {/* 3. AI Image Prompt Box & Generation */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
            AI Image Prompt
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(pkg.imagePrompt, 'prompt')}
              className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              {copiedPrompt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copiedPrompt ? 'Copied' : 'Copy Prompt'}
            </button>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 font-mono leading-relaxed max-h-24 overflow-y-auto custom-scrollbar">
          {pkg.imagePrompt}
        </div>

        {/* Thumbnail Image Display or Generate Button */}
        {pkg.thumbnailImageUrl ? (
          <div className="relative rounded-xl overflow-hidden border border-slate-700 group/img">
            <img src={pkg.thumbnailImageUrl} alt={`${pkg.signName} thumbnail`} referrerPolicy="no-referrer" className="w-full h-36 object-cover" />
            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/img:opacity-100 transition-all flex items-center justify-center gap-2">
              <a
                href={pkg.thumbnailImageUrl}
                download={`astrocademy-${pkg.id}-thumbnail.png`}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </a>
              <button
                onClick={() => onGenerateImage(pkg.id, pkg.imagePrompt)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onGenerateImage(pkg.id, pkg.imagePrompt)}
            disabled={pkg.isGeneratingImage}
            className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {pkg.isGeneratingImage ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                Generating AI Thumbnail...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Generate AI Thumbnail Preview
              </>
            )}
          </button>
        )}
      </div>

      {/* 4. Full Script Area (Collapsible) */}
      <div className="space-y-2 border-t border-slate-800/80 pt-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              1,000-Word YouTube Script
            </label>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-800/60">
              {pkg.scriptWordCount} words (~8 min read)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenFullScript(pkg)}
              className="text-[11px] font-semibold text-slate-400 hover:text-white flex items-center gap-1"
              title="Open full script modal"
            >
              <ExternalLink className="w-3 h-3" />
              Full View
            </button>
            <button
              onClick={() => handleCopy(pkg.script, 'script')}
              className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copiedScript ? 'Copied' : 'Copy Script'}
            </button>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2 text-xs text-slate-300 leading-relaxed">
          <div className={`overflow-hidden transition-all ${isScriptExpanded ? 'max-h-none' : 'max-h-36'}`}>
            <p className="whitespace-pre-line text-slate-300 font-sans">{pkg.script}</p>
          </div>

          <button
            onClick={() => setIsScriptExpanded(!isScriptExpanded)}
            className="w-full py-1 text-center text-indigo-400 hover:text-indigo-300 font-semibold text-[11px] flex items-center justify-center gap-1 pt-1 border-t border-slate-900"
          >
            {isScriptExpanded ? (
              <>
                Show Less <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Read Full Script ({pkg.scriptWordCount} words) <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* 5. Native Text-To-Speech (TTS) Voice Track */}
      <div className="space-y-2 border-t border-slate-800/80 pt-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            Gemini Native TTS Voice Track
          </label>
          <div className="flex items-center gap-1.5">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-[11px] text-slate-300 rounded-lg px-2 py-1 focus:outline-none focus:border-amber-500"
            >
              <option value="Kore">Kore (Authoritative)</option>
              <option value="Zephyr">Zephyr (Engaging)</option>
              <option value="Puck">Puck (Energetic)</option>
              <option value="Charon">Charon (Deep Cosmic)</option>
              <option value="Fenrir">Fenrir (Intense)</option>
            </select>
          </div>
        </div>

        {pkg.audioBase64 ? (
          <div className="bg-slate-950 border border-amber-900/40 rounded-xl p-3 flex items-center justify-between gap-3">
            <button
              onClick={handleTogglePlayAudio}
              className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center justify-center shrink-0 transition-all shadow-md shadow-amber-500/20"
            >
              {isPlayingAudio ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
            </button>

            <div className="flex-1">
              <span className="block text-xs font-bold text-amber-300">Native Gemini Voice Track</span>
              <span className="text-[10px] text-slate-400 font-mono">24kHz WAV Audio • {selectedVoice} Voice</span>
            </div>

            <a
              href={pkg.audioBase64}
              download={`astrocademy-${pkg.id}-voicetrack.wav`}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-800 transition-all"
              title="Download audio file"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => onGenerateAudio(pkg.id, pkg.script, selectedVoice)}
              disabled={pkg.isGeneratingAudio}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-950/80 to-purple-950/80 hover:from-amber-900 hover:to-purple-900 border border-amber-800/50 text-amber-300 font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md"
            >
              {pkg.isGeneratingAudio ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  Synthesizing Voice Track with Gemini TTS...
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                  Synthesize Voice Track ({selectedVoice})
                </>
              )}
            </button>

            <button
              onClick={handleBrowserSpeechFallback}
              className="text-[10px] text-slate-500 hover:text-slate-300 underline text-center"
            >
              Or listen via local browser speech synthesizer
            </button>
          </div>
        )}

        {pkg.audioError && (
          <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" /> {pkg.audioError}
          </p>
        )}
      </div>
    </div>
  );
};
