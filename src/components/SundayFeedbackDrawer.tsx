import React, { useState } from 'react';
import { BarChart2, Save, CheckCircle2, AlertTriangle, ShieldCheck, Zap, Trash2, ArrowRight } from 'lucide-react';
import { SundayFeedback } from '../types';

interface SundayFeedbackDrawerProps {
  feedback: SundayFeedback;
  onSaveFeedback: (newFeedback: SundayFeedback) => void;
  isOpen: boolean;
  onClose?: () => void;
}

export const SundayFeedbackDrawer: React.FC<SundayFeedbackDrawerProps> = ({
  feedback,
  onSaveFeedback,
  isOpen,
  onClose,
}) => {
  const [topSign, setTopSign] = useState(feedback.topPerformingSign);
  const [lowestSign, setLowestSign] = useState(feedback.lowestPerformingSign);
  const [winningStyle, setWinningStyle] = useState(feedback.winningThumbnailStyle);
  const [dropoffPoint, setDropoffPoint] = useState(feedback.mainDropoffPoint);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newLearnings: string[] = [];

    if (topSign) {
      newLearnings.push(`Emulate high-retention emotional triggers of top performers: ${topSign}`);
    }
    if (lowestSign) {
      newLearnings.push(`Eliminate pacing/phrasing flaws from lowest performer: ${lowestSign}`);
    }
    if (winningStyle) {
      newLearnings.push(`Enforce winning thumbnail visual style: ${winningStyle}`);
    }
    if (dropoffPoint) {
      newLearnings.push(`Fix audience retention dropoff before key mark: ${dropoffPoint}`);
    }

    const updated: SundayFeedback = {
      topPerformingSign: topSign,
      lowestPerformingSign: lowestSign,
      winningThumbnailStyle: winningStyle,
      mainDropoffPoint: dropoffPoint,
      savedAt: new Date().toISOString().split('T')[0],
      appliedLearnings: newLearnings,
    };

    onSaveFeedback(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="bg-slate-900 border-2 border-amber-600/40 rounded-2xl p-6 shadow-2xl relative space-y-6 animate-fadeIn">
      {/* Drawer Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-600/40 flex items-center justify-center text-amber-400">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Sunday Analytics Feedback Review
              <span className="text-xs px-2 py-0.5 rounded-md bg-amber-900/40 text-amber-300 border border-amber-700/50 font-mono">
                Weekly Learning Loop
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Submit last Sunday's YouTube performance analytics to adjust prompt parameters for next week.
            </p>
          </div>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-3 py-1.5 rounded-lg animate-bounce">
            <CheckCircle2 className="w-4 h-4" />
            Learnings Saved & Applied to Gemini Context!
          </div>
        )}
      </div>

      {/* Form Inputs */}
      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Performing Sign */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            Top Performing Sign (High CTR / High AVD)
          </label>
          <input
            id="input-top-sign"
            type="text"
            value={topSign}
            onChange={(e) => setTopSign(e.target.value)}
            placeholder="e.g., Scorpio & Aries (Urgent warning hooks)"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {/* Lowest Performing Sign */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            Lowest Performing Sign (Low Retention / Low CTR)
          </label>
          <input
            id="input-lowest-sign"
            type="text"
            value={lowestSign}
            onChange={(e) => setLowestSign(e.target.value)}
            placeholder="e.g., Virgo (Muted intro & dull financial detail)"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
          />
        </div>

        {/* Winning Thumbnail Style */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            Winning Thumbnail Style & Palette
          </label>
          <input
            id="input-winning-style"
            type="text"
            value={winningStyle}
            onChange={(e) => setWinningStyle(e.target.value)}
            placeholder="e.g., High-contrast faces with Deep Cosmic aura & 2-3 word bold warnings"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Main Dropoff Point */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <BarChart2 className="w-3.5 h-3.5 text-orange-400" />
            Main Audience Dropoff Point
          </label>
          <input
            id="input-dropoff-point"
            type="text"
            value={dropoffPoint}
            onChange={(e) => setDropoffPoint(e.target.value)}
            placeholder="e.g., Generic introductory filler before 20-second mark"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {/* Save Action */}
        <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
          <button
            id="save-feedback-btn"
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-sm shadow-lg shadow-amber-600/25 flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            Save & Apply Learnings to Model Context
          </button>
        </div>
      </form>

      {/* Applied Learnings Card Display */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-200">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            Active Gemini System Context Guidelines:
          </span>
          {feedback.savedAt && (
            <span className="text-slate-500 font-mono">Last Updated: {feedback.savedAt}</span>
          )}
        </div>

        <ul className="space-y-1.5 text-xs text-slate-300">
          {feedback.appliedLearnings.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
              <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
