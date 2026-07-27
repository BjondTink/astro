export type ZodiacElement = 'Fire' | 'Earth' | 'Air' | 'Water';

export interface ThumbnailPalette {
  id: string;
  name: string; // e.g., 'P1: Deep Cosmic', 'P2: Solar Abundance'
  colors: string[]; // e.g., ['#6b21a8', '#1e1b4b', '#cbd5e1']
  bgGradient: string;
  badgeBg: string;
  borderClass: string;
  textAccent: string;
}

export interface ZodiacSignInfo {
  id: string; // 'aries', 'taurus', etc.
  name: string; // 'Aries'
  symbol: string; // '♈'
  element: ZodiacElement;
  dates: string; // 'Mar 21 - Apr 19'
  rulingPlanet: string;
  palette: ThumbnailPalette;
  emotionalTrigger: 'Urgent Warning' | 'Intense Love/Passion' | 'Financial Opportunity' | 'Power & Victory';
}

export interface SignPackage {
  id: string; // 'aries'
  signName: string;
  symbol: string;
  element: ZodiacElement;
  dateRange: string;
  palette: ThumbnailPalette;
  emotionalTrigger: string;
  titles: string[]; // Exactly 2 short, punchy titles (<50 chars)
  thumbnailText: string; // Max 3 words overlay text
  imagePrompt: string; // Detailed photorealistic Gemini/Imagen prompt
  thumbnailImageUrl?: string;
  isGeneratingImage?: boolean;
  script: string; // Clean ~1,000-word script without bracketed cues
  scriptWordCount: number;
  audioBase64?: string; // WAV base64 string
  isGeneratingAudio?: boolean;
  audioError?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  errorMessage?: string;
}

export interface SundayFeedback {
  topPerformingSign: string;
  lowestPerformingSign: string;
  winningThumbnailStyle: string;
  mainDropoffPoint: string;
  savedAt?: string;
  appliedLearnings: string[];
}

export interface GenerationRequest {
  date: string;
  theme: string;
  sundayFeedback?: SundayFeedback;
  targetSigns?: string[]; // If omitted, generate all 12
}

export interface GenerationProgress {
  total: number;
  completed: number;
  currentSign?: string;
  statusMessage: string;
}
