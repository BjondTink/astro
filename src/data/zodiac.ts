import { ZodiacSignInfo, ThumbnailPalette, SignPackage, SundayFeedback } from '../types';

export const PALETTES: Record<string, ThumbnailPalette> = {
  P1: {
    id: 'P1',
    name: 'P1: Deep Cosmic',
    colors: ['#6b21a8', '#1e1b4b', '#cbd5e1'],
    bgGradient: 'from-purple-950 via-indigo-950 to-slate-900',
    badgeBg: 'bg-purple-900/50 text-purple-300 border-purple-700/50',
    borderClass: 'border-purple-500/40 hover:border-purple-400',
    textAccent: 'text-purple-400',
  },
  P2: {
    id: 'P2',
    name: 'P2: Solar Abundance',
    colors: ['#d97706', '#991b1b', '#f59e0b'],
    bgGradient: 'from-amber-950 via-red-950 to-neutral-900',
    badgeBg: 'bg-amber-900/50 text-amber-300 border-amber-700/50',
    borderClass: 'border-amber-500/40 hover:border-amber-400',
    textAccent: 'text-amber-400',
  },
  P3: {
    id: 'P3',
    name: 'P3: Lunar Mystical',
    colors: ['#0f766e', '#059669', '#e2e8f0'],
    bgGradient: 'from-teal-950 via-emerald-950 to-slate-900',
    badgeBg: 'bg-teal-900/50 text-teal-300 border-teal-700/50',
    borderClass: 'border-teal-500/40 hover:border-teal-400',
    textAccent: 'text-teal-400',
  },
  P4: {
    id: 'P4',
    name: 'P4: Action / Intensity',
    colors: ['#ea580c', '#881337', '#1f2937'],
    bgGradient: 'from-orange-950 via-rose-950 to-zinc-900',
    badgeBg: 'bg-orange-900/50 text-orange-300 border-orange-700/50',
    borderClass: 'border-orange-500/40 hover:border-orange-400',
    textAccent: 'text-orange-400',
  },
};

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    id: 'aries',
    name: 'Aries',
    symbol: '♈',
    element: 'Fire',
    dates: 'Mar 21 - Apr 19',
    rulingPlanet: 'Mars',
    palette: PALETTES.P1,
    emotionalTrigger: 'Urgent Warning',
  },
  {
    id: 'taurus',
    name: 'Taurus',
    symbol: '♉',
    element: 'Earth',
    dates: 'Apr 20 - May 20',
    rulingPlanet: 'Venus',
    palette: PALETTES.P2,
    emotionalTrigger: 'Financial Opportunity',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    symbol: '♊',
    element: 'Air',
    dates: 'May 21 - Jun 20',
    rulingPlanet: 'Mercury',
    palette: PALETTES.P3,
    emotionalTrigger: 'Intense Love/Passion',
  },
  {
    id: 'cancer',
    name: 'Cancer',
    symbol: '♋',
    element: 'Water',
    dates: 'Jun 21 - Jul 22',
    rulingPlanet: 'Moon',
    palette: PALETTES.P4,
    emotionalTrigger: 'Power & Victory',
  },
  {
    id: 'leo',
    name: 'Leo',
    symbol: '♌',
    element: 'Fire',
    dates: 'Jul 23 - Aug 22',
    rulingPlanet: 'Sun',
    palette: PALETTES.P1,
    emotionalTrigger: 'Power & Victory',
  },
  {
    id: 'virgo',
    name: 'Virgo',
    symbol: '♍',
    element: 'Earth',
    dates: 'Aug 23 - Sep 22',
    rulingPlanet: 'Mercury',
    palette: PALETTES.P2,
    emotionalTrigger: 'Urgent Warning',
  },
  {
    id: 'libra',
    name: 'Libra',
    symbol: '♎',
    element: 'Air',
    dates: 'Sep 23 - Oct 22',
    rulingPlanet: 'Venus',
    palette: PALETTES.P3,
    emotionalTrigger: 'Intense Love/Passion',
  },
  {
    id: 'scorpio',
    name: 'Scorpio',
    symbol: '♏',
    element: 'Water',
    dates: 'Oct 23 - Nov 21',
    rulingPlanet: 'Pluto',
    palette: PALETTES.P4,
    emotionalTrigger: 'Urgent Warning',
  },
  {
    id: 'sagittarius',
    name: 'Sagittarius',
    symbol: '♐',
    element: 'Fire',
    dates: 'Nov 22 - Dec 21',
    rulingPlanet: 'Jupiter',
    palette: PALETTES.P1,
    emotionalTrigger: 'Financial Opportunity',
  },
  {
    id: 'capricorn',
    name: 'Capricorn',
    symbol: '♑',
    element: 'Earth',
    dates: 'Dec 22 - Jan 19',
    rulingPlanet: 'Saturn',
    palette: PALETTES.P2,
    emotionalTrigger: 'Financial Opportunity',
  },
  {
    id: 'aquarius',
    name: 'Aquarius',
    symbol: '♒',
    element: 'Air',
    dates: 'Jan 20 - Feb 18',
    rulingPlanet: 'Uranus',
    palette: PALETTES.P3,
    emotionalTrigger: 'Power & Victory',
  },
  {
    id: 'pisces',
    name: 'Pisces',
    symbol: '♓',
    element: 'Water',
    dates: 'Feb 19 - Mar 20',
    rulingPlanet: 'Neptune',
    palette: PALETTES.P4,
    emotionalTrigger: 'Intense Love/Passion',
  },
];

export const THEME_PRESETS = [
  'Full Moon Shift / Unexpected Financial News',
  'Pluto Retrograde Direct / Hidden Truth Revealed',
  'Venus Conjunction / Sudden Romance & Ex Returns',
  'Solar Eclipse Portal / Career Breakthrough & Warning',
  'Mercury Direct in Fire Sign / Contract & Money Boom',
  'Mars Square Saturn / Karma Catching Up Fast',
];

export const INITIAL_SUNDAY_FEEDBACK: SundayFeedback = {
  topPerformingSign: 'Scorpio & Aries (High CTR on Urgent Warnings)',
  lowestPerformingSign: 'Virgo (Low AVD on financial detail section)',
  winningThumbnailStyle: 'High-contrast emotional human faces with fiery cosmic aura & 2-3 word bold warnings',
  mainDropoffPoint: 'Generic opening intros before 20-second mark',
  savedAt: '2026-07-20',
  appliedLearnings: [
    'Lead immediately with sign callout & punchy hook before minute 1.',
    'Emphasize high-urgency pattern interrupts for Scorpio, Aries, Leo.',
    'Maintain high narrative tension in career section without dense jargon.',
    'Avoid dull muted gray backgrounds in thumbnails; use Deep Cosmic (P1) or Action/Intensity (P4).',
  ],
};

export const SAMPLE_PACKAGES: SignPackage[] = ZODIAC_SIGNS.map((sign) => {
  const dateStr = new Date().toISOString().split('T')[0];
  const sampleScriptText = `Aries, what is about to unfold in your life over the next twenty-four hours is not a coincidence, and it is something you simply cannot afford to ignore. Welcome back to Astrocademy, your daily horoscope for ${dateStr}. Today, the planetary energy surrounding Mars creates an intense gravitational shift that demands your immediate attention, forcing you to step up and claim the personal authority you have deferred for far too long.

Let us begin with your Love and Relationships. Today, an emotional atmosphere of raw transparency settles over your closest bonds. If you have felt a distance growing between you and a partner, or if an unresolved conflict from your past has been lingering silently in the background, expect an unexpected conversation to erupt. Venus forms a precise trine with Pluto in your relationship sphere, pulling hidden motives and unspoken desires directly into the light. An ex or a former close confidant may reach out with a message that carries a double meaning. Do not react out of impulse or anger. Listen carefully to what is left unsaid, because their true intention will become glaringly obvious within the first few sentences. For single Aries, a magnetic encounter is highly likely in an environment tied to learning, travel, or sudden schedule changes. Someone is observing your confidence from afar, drawn to your unyielding energy, but they are waiting for you to drop your guard just enough to let them in.

Moving into your Career and Financial Outlook, the cosmic landscape presents a high-stakes turning point. Mercury aligns with your sector of ambition, triggering an urgent workplace message, contract update, or financial proposition that requires swift discernment. You may discover that a project or agreement you thought was finalized actually holds a hidden clause or a major financial opportunity that was previously overlooked. Keep your financial documents organized and pay close attention to numerical details. A supervisor or business peer is quietly evaluating your leadership capacity under pressure. If you stand firm on your worth and present your ideas with unwavering clarity, a doors-opening advancement or financial reward will materialize sooner than anticipated. Do not let self-doubt persuade you to settle for less than what you have rightfully earned.

When we examine your Mindset, Energy, and Health, your fiery vitality is at a peak, but it must be channeled with deliberate control. The tension between Mars and Saturn can create a feeling of internal restlessness, as if you are pressing the accelerator while the emergency brake is engaged. This psychological pressure is urging you to establish firmer emotional boundaries. Stop over-extending your personal energy to solve problems that belong to other people. Take time today to reset your nervous system through physical movement, heavy hydration, and intentional breathwork. Protect your sleep environment tonight by disconnecting from screens early, allowing your intuitive mind to process the energetic shifts taking place.

For your Daily Action and Lucky Elements, your single most vital task today is to finalize one decision you have been procrastinating on. Take that step with complete conviction. Your lucky numbers for today are seven, fourteen, twenty-two, and thirty-nine. Your power color for maximum aura protection and attraction is Crimson Gold. Remember to click the subscribe button and turn on notifications so you never miss your daily cosmic guidance. May the stars align in your favor.`;

  return {
    id: sign.id,
    signName: sign.name,
    symbol: sign.symbol,
    element: sign.element,
    dateRange: sign.dates,
    palette: sign.palette,
    emotionalTrigger: sign.emotionalTrigger,
    titles: [
      `${sign.symbol} ${sign.name}: Do NOT Ignore This Today...`,
      `URGENT ${sign.name}: A Major Shift Is Happening Now!`,
    ],
    thumbnailText: 'DO NOT IGNORE',
    imagePrompt: `Photorealistic close-up portrait of a powerful ${sign.name} figure with glowing ${sign.palette.colors[0]} cosmic aura, expression of intense realization and urgency, hyper-detailed starry nebula backdrop with high contrast light rim, cinematic 8k, rule of thirds, dramatic lighting, max 3-word overlay: DO NOT IGNORE`,
    script: sampleScriptText,
    scriptWordCount: sampleScriptText.split(/\s+/).length,
    status: 'completed',
  };
});
