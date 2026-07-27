import React, { useState } from 'react';
import JSZip from 'jszip';
import { Header } from './components/Header';
import { GlobalControls } from './components/GlobalControls';
import { SundayFeedbackDrawer } from './components/SundayFeedbackDrawer';
import { ZodiacCard } from './components/ZodiacCard';
import { ScriptModal } from './components/ScriptModal';
import { BatchProgressModal } from './components/BatchProgressModal';
import { SAMPLE_PACKAGES, INITIAL_SUNDAY_FEEDBACK, ZODIAC_SIGNS } from './data/zodiac';
import { SignPackage, SundayFeedback, GenerationProgress } from './types';
import { Sparkles, CheckCircle2, AlertCircle, Info, FileText } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'daily' | 'feedback'>('daily');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [theme, setTheme] = useState<string>('Full Moon Shift / Unexpected Financial News');
  const [packages, setPackages] = useState<SignPackage[]>(SAMPLE_PACKAGES);
  const [sundayFeedback, setSundayFeedback] = useState<SundayFeedback>(INITIAL_SUNDAY_FEEDBACK);
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [isSynthesizingAll, setIsSynthesizingAll] = useState<boolean>(false);
  const [progress, setProgress] = useState<GenerationProgress | null>(null);
  const [activeScriptModal, setActiveScriptModal] = useState<SignPackage | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Generate All 12 Signs Package Scripts
  const handleGenerateAll = async () => {
    setIsGeneratingAll(true);
    setProgress({
      total: 12,
      completed: 0,
      statusMessage: 'Connecting to Gemini API...',
    });

    try {
      setPackages((prev) =>
        prev.map((p) => ({ ...p, status: 'generating' as const }))
      );

      const response = await fetch('/api/generate-packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          theme,
          sundayFeedback,
        }),
      });

      const data = await response.json();

      if (data.success && Array.isArray(data.packages)) {
        setPackages(data.packages);
        setProgress({
          total: 12,
          completed: 12,
          statusMessage: 'All 12 Zodiac Sign Packages Generated Successfully!',
        });
        showToast('✨ Generated 12 fresh Zodiac video packages for Astrocademy!');
      } else {
        throw new Error(data.error || 'Failed to generate packages');
      }
    } catch (err: any) {
      console.error('Error generating all packages:', err);
      showToast(`⚠️ Generation Error: ${err.message || 'Server error'}. Kept existing packages.`);
      setPackages((prev) =>
        prev.map((p) => ({ ...p, status: 'completed' as const }))
      );
    } finally {
      setTimeout(() => {
        setIsGeneratingAll(false);
        setProgress(null);
      }, 1000);
    }
  };

  // Batch Process Engine: Synthesize All 12 Signs sequentially (Imagen Thumbnail + 4-Chunk Gemini TTS)
  const handleSynthesizeAllAssets = async () => {
    if (packages.length === 0) return;

    setIsSynthesizingAll(true);
    const totalSigns = packages.length;

    setProgress({
      total: totalSigns,
      completed: 0,
      statusMessage: `Starting Batch Process Engine for ${totalSigns} signs...`,
    });

    for (let i = 0; i < totalSigns; i++) {
      const currentPkg = packages[i];
      const stepMsg = `Synthesizing ${currentPkg.signName} (Step ${i + 1}/${totalSigns}): Imagen & 4-Segment TTS...`;

      setProgress({
        total: totalSigns,
        completed: i,
        statusMessage: stepMsg,
      });

      // Mark current package as generating image & audio in card state
      setPackages((prev) =>
        prev.map((p, idx) =>
          idx === i ? { ...p, isGeneratingImage: true, isGeneratingAudio: true } : p
        )
      );

      let newThumbnailUrl = currentPkg.thumbnailImageUrl;
      let newAudioBase64 = currentPkg.audioBase64;

      // 1. Image Generation (Imagen / Fallback)
      try {
        const imgRes = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: currentPkg.imagePrompt, signId: currentPkg.id }),
        });
        const imgData = await imgRes.json();
        if (imgData.success && imgData.imageUrl) {
          newThumbnailUrl = imgData.imageUrl;
        }
      } catch (imgErr) {
        console.warn(`Batch image synth error for ${currentPkg.signName}:`, imgErr);
      }

      // 2. Chunked Native TTS Generation (4 equal ~250 word segments concatenated)
      try {
        const ttsRes = await fetch('/api/generate-tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ script: currentPkg.script, voiceName: currentPkg.voiceName }),
        });
        const ttsData = await ttsRes.json();
        if (ttsData.success && ttsData.audioBase64) {
          newAudioBase64 = ttsData.audioBase64;
        }
      } catch (ttsErr) {
        console.warn(`Batch TTS synth error for ${currentPkg.signName}:`, ttsErr);
      }

      // Update package state with synthesized assets
      setPackages((prev) =>
        prev.map((p, idx) =>
          idx === i
            ? {
                ...p,
                thumbnailImageUrl: newThumbnailUrl,
                audioBase64: newAudioBase64,
                isGeneratingImage: false,
                isGeneratingAudio: false,
              }
            : p
        )
      );
    }

    setProgress({
      total: totalSigns,
      completed: totalSigns,
      statusMessage: 'Batch Synthesis Complete! Download Zip Available.',
    });

    showToast('✨ Batch Synthesis completed for all 12 signs! Ready to download Zip.');

    setTimeout(() => {
      setIsSynthesizingAll(false);
      setProgress(null);
    }, 1200);
  };

  // Download All Assets into a single ZIP archive
  const handleDownloadZip = async () => {
    try {
      showToast('📦 Bundling all 12 sign assets into ZIP file...');
      const zip = new JSZip();

      const scriptsFolder = zip.folder('01_scripts');
      const audioFolder = zip.folder('02_audio_tracks');
      const thumbsFolder = zip.folder('03_thumbnails');

      packages.forEach((pkg, idx) => {
        const indexStr = String(idx + 1).padStart(2, '0');
        const filenamePrefix = `${indexStr}_${pkg.id.toLowerCase()}`;

        // 1. Script file
        const scriptContent = `================================================
ASTROCADEMY DAILY BROADCAST SCRIPT
SIGN: ${pkg.signName.toUpperCase()} (${pkg.symbol})
DATE: ${date}
VOICE ASSIGNED: ${pkg.voiceName}
ESTIMATED READ TIME: 8 Minutes (~1,000 words)
================================================

TITLE OPTIONS:
1. ${pkg.titles[0] || ''}
2. ${pkg.titles[1] || ''}

THUMBNAIL TEXT:
${pkg.thumbnailText}

IMAGE PROMPT:
${pkg.imagePrompt}

------------------------------------------------
TELEPROMPTER SCRIPT:
------------------------------------------------
${pkg.script}
`;
        scriptsFolder?.file(`${filenamePrefix}_script.txt`, scriptContent);

        // 2. Audio file
        if (pkg.audioBase64) {
          const rawBase64 = pkg.audioBase64.replace(/^data:audio\/[a-z]+;base64,/, '');
          audioFolder?.file(`${filenamePrefix}_voice_${pkg.voiceName.toLowerCase()}.wav`, rawBase64, {
            base64: true,
          });
        }

        // 3. Thumbnail image file
        if (pkg.thumbnailImageUrl) {
          if (pkg.thumbnailImageUrl.startsWith('data:image/')) {
            const rawImgBase64 = pkg.thumbnailImageUrl.replace(/^data:image\/[a-z]+;base64,/, '');
            thumbsFolder?.file(`${filenamePrefix}_thumbnail.jpg`, rawImgBase64, { base64: true });
          } else {
            thumbsFolder?.file(`${filenamePrefix}_thumbnail_link.txt`, pkg.thumbnailImageUrl);
          }
        }
      });

      // Manifest JSON
      zip.file(
        'ASTROCADEMY_BATCH_MANIFEST.json',
        JSON.stringify({ date, theme, sundayFeedback, packages }, null, 2)
      );

      // README
      zip.file(
        'README_BROADCAST_INSTRUCTIONS.txt',
        `ASTROCADEMY YOUTUBE CHANNEL BROADCAST BATCH
Target Date: ${date}
Theme: ${theme}

This archive contains:
- 01_scripts/: 12 full ~1,000-word teleprompter scripts.
- 02_audio_tracks/: Native Gemini TTS audio tracks (~140 WPM, ~8-minute reads).
- 03_thumbnails/: AI-generated 16:9 YouTube video thumbnail assets.
- ASTROCADEMY_BATCH_MANIFEST.json: Full structural metadata and analytics context.
`
      );

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Astrocademy_All_12_Signs_Assets_${date}.zip`;
      a.click();
      showToast('🎉 Downloaded complete 12 Signs Asset Zip package!');
    } catch (err: any) {
      console.error('Error creating zip:', err);
      showToast(`⚠️ Zip creation error: ${err.message}`);
    }
  };

  // Regenerate Single Sign
  const handleRegenerateSign = async (signId: string) => {
    const targetSign = ZODIAC_SIGNS.find((s) => s.id === signId);
    if (!targetSign) return;

    setPackages((prev) =>
      prev.map((p) => (p.id === signId ? { ...p, status: 'generating' as const } : p))
    );

    try {
      const response = await fetch('/api/generate-packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          theme,
          sundayFeedback,
          targetSigns: [signId],
        }),
      });

      const data = await response.json();
      if (data.success && data.packages && data.packages.length > 0) {
        const newPkg = data.packages[0];
        setPackages((prev) =>
          prev.map((p) => (p.id === signId ? newPkg : p))
        );
        showToast(`✨ Regenerated package for ${targetSign.name}!`);
      } else {
        throw new Error(data.error || 'Failed to regenerate sign');
      }
    } catch (err: any) {
      console.error(`Error regenerating sign ${signId}:`, err);
      showToast(`⚠️ Error regenerating ${targetSign.name}: ${err.message}`);
      setPackages((prev) =>
        prev.map((p) => (p.id === signId ? { ...p, status: 'completed' as const } : p))
      );
    }
  };

  // Generate AI Image Thumbnail
  const handleGenerateImage = async (signId: string, prompt: string) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === signId ? { ...p, isGeneratingImage: true } : p))
    );

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, signId }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        setPackages((prev) =>
          prev.map((p) =>
            p.id === signId
              ? { ...p, thumbnailImageUrl: data.imageUrl, isGeneratingImage: false }
              : p
          )
        );
        showToast(`🖼️ Generated AI thumbnail image preview!`);
      } else {
        throw new Error(data.error || 'Failed to generate image');
      }
    } catch (err: any) {
      console.error(`Error generating image for ${signId}:`, err);
      showToast(`⚠️ Image error: ${err.message}`);
      setPackages((prev) =>
        prev.map((p) => (p.id === signId ? { ...p, isGeneratingImage: false } : p))
      );
    }
  };

  // Generate Native TTS Audio Track (4-chunk segment synthesis)
  const handleGenerateAudio = async (signId: string, script: string, voiceName: string) => {
    setPackages((prev) =>
      prev.map((p) =>
        p.id === signId
          ? { ...p, isGeneratingAudio: true, audioError: undefined }
          : p
      )
    );

    try {
      const response = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script, voiceName }),
      });

      const data = await response.json();
      if (data.success && data.audioBase64) {
        setPackages((prev) =>
          prev.map((p) =>
            p.id === signId
              ? { ...p, audioBase64: data.audioBase64, isGeneratingAudio: false }
              : p
          )
        );
        showToast(`🎙️ Complete audio synthesized across 4 chunks with ${voiceName} voice!`);
      } else {
        throw new Error(data.error || 'Failed to generate audio');
      }
    } catch (err: any) {
      console.error(`Error generating TTS for ${signId}:`, err);
      setPackages((prev) =>
        prev.map((p) =>
          p.id === signId
            ? { ...p, isGeneratingAudio: false, audioError: err.message || 'TTS failed' }
            : p
        )
      );
      showToast(`⚠️ Audio error: ${err.message}. You can use local speech synthesizer fallback.`);
    }
  };

  // Export to Markdown
  const handleExportMarkdown = () => {
    let md = `# ASTROCADEMY DAILY VIDEO BATCH - ${date}\n`;
    md += `**Planetary Transit / Theme**: ${theme}\n\n`;

    packages.forEach((pkg, i) => {
      md += `--------------------------------------------------\n`;
      md += `## ${i + 1}. ${pkg.signName} (${pkg.symbol}) - ${pkg.element} Element\n`;
      md += `**Palette**: ${pkg.palette.name} (${pkg.palette.colors.join(', ')})\n`;
      md += `**Emotional Trigger**: ${pkg.emotionalTrigger}\n\n`;
      md += `### TITLES:\n1. ${pkg.titles[0] || 'N/A'}\n2. ${pkg.titles[1] || 'N/A'}\n\n`;
      md += `### THUMBNAIL OVERLAY TEXT (MAX 3 WORDS):\n${pkg.thumbnailText}\n\n`;
      md += `### AI THUMBNAIL PROMPT:\n${pkg.imagePrompt}\n\n`;
      md += `### TELEPROMPTER SCRIPT (${pkg.scriptWordCount} Words):\n${pkg.script}\n\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `astrocademy-daily-batch-${date}.md`;
    a.click();
    showToast('📄 Exported all 12 Zodiac packages to Markdown bundle!');
  };

  // Export to JSON
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(
      { date, theme, sundayFeedback, packages },
      null,
      2
    );
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `astrocademy-daily-batch-${date}.json`;
    a.click();
    showToast('💾 Exported full JSON package data!');
  };

  const completedCount = packages.filter((p) => p.status === 'completed').length;
  const hasAssetsToZip = packages.some((p) => p.audioBase64 || p.thumbnailImageUrl);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-600 selection:text-white pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-indigo-500/50 text-slate-100 text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-fadeIn border-l-4 border-l-amber-400">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        learnedRulesCount={sundayFeedback.appliedLearnings.length}
        totalGenerated={completedCount}
      />

      <main className="max-w-7xl mx-auto px-4 lg:px-8 pt-6 space-y-6">
        {/* Global Control Bar */}
        <GlobalControls
          date={date}
          setDate={setDate}
          theme={theme}
          setTheme={setTheme}
          onGenerateAll={handleGenerateAll}
          isGenerating={isGeneratingAll}
          onSynthesizeAllAssets={handleSynthesizeAllAssets}
          isSynthesizingAll={isSynthesizingAll}
          onDownloadZip={handleDownloadZip}
          hasAssetsToZip={hasAssetsToZip}
          onLoadSamples={() => {
            setPackages(SAMPLE_PACKAGES);
            showToast('🔄 Reloaded default sample 12-sign package!');
          }}
          onExportMarkdown={handleExportMarkdown}
          onExportJSON={handleExportJSON}
          totalGenerated={completedCount}
        />

        {/* Sunday Analytics Feedback Review Drawer Panel */}
        <SundayFeedbackDrawer
          feedback={sundayFeedback}
          onSaveFeedback={(newFb) => {
            setSundayFeedback(newFb);
            showToast('💾 Saved Sunday Analytics Learnings & updated Gemini prompt context!');
          }}
          isOpen={activeTab === 'feedback'}
        />

        {/* Output Grid Title & Overview */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-black text-slate-100 tracking-tight flex items-center gap-2">
              <span>Daily 12 Zodiac Sign Video Packages</span>
              <span className="text-xs font-mono font-normal px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                Target Date: {date}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Each package contains CTR titles, dynamic thumbnail prompts, ~1,000-word clean script, and native 4-segment Gemini TTS audio.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> 1,000-Word Teleprompter Ready
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> 4-Chunk Audio Track
            </span>
          </div>
        </div>

        {/* Output Grid: 12 Cards (Aries through Pisces) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <ZodiacCard
              key={pkg.id}
              pkg={pkg}
              onGenerateImage={handleGenerateImage}
              onGenerateAudio={handleGenerateAudio}
              onRegenerateSign={handleRegenerateSign}
              onOpenFullScript={(p) => setActiveScriptModal(p)}
            />
          ))}
        </div>
      </main>

      {/* Script Modal */}
      <ScriptModal
        pkg={activeScriptModal}
        onClose={() => setActiveScriptModal(null)}
        onGenerateAudio={handleGenerateAudio}
      />

      {/* Batch Progress Modal */}
      <BatchProgressModal progress={progress} isOpen={isGeneratingAll || isSynthesizingAll} />
    </div>
  );
}
