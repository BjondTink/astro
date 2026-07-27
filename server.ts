import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { ZODIAC_SIGNS } from './src/data/zodiac.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '20mb' }));

const PORT = 3000;

// Lazy Gemini AI initialization helper
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Convert PCM 16-bit LE raw audio buffer to playable WAV base64 string
function pcmToWavBase64(pcmBase64: string, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): string {
  const pcmBuffer = Buffer.from(pcmBase64, 'base64');
  const header = Buffer.alloc(44);
  const dataSize = pcmBuffer.length;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  const wavBuffer = Buffer.concat([header, pcmBuffer]);
  return `data:audio/wav;base64,${wavBuffer.toString('base64')}`;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Generate Zodiac Sign Package
app.post('/api/generate-packages', async (req, res) => {
  try {
    const { date, theme, sundayFeedback, targetSigns } = req.body;
    const ai = getGeminiClient();

    const dateStr = date || new Date().toISOString().split('T')[0];
    const transitTheme = theme || 'Full Moon Shift / Unexpected Financial News';

    // Filter which signs to generate
    const signsToProcess = targetSigns && Array.isArray(targetSigns) && targetSigns.length > 0
      ? ZODIAC_SIGNS.filter(s => targetSigns.includes(s.id))
      : ZODIAC_SIGNS;

    const results = [];

    for (const signInfo of signsToProcess) {
      const feedbackContext = sundayFeedback ? `
SUNDAY ANALYTICS FEEDBACK LEARNINGS TO APPLY:
- Top Performing Sign Patterns: ${sundayFeedback.topPerformingSign || 'N/A'}
- Avoid Weaknesses from Lowest Sign: ${sundayFeedback.lowestPerformingSign || 'N/A'}
- Winning Thumbnail Direction: ${sundayFeedback.winningThumbnailStyle || 'N/A'}
- Fix Dropoff Point: ${sundayFeedback.mainDropoffPoint || 'N/A'}
- Active Guidelines: ${(sundayFeedback.appliedLearnings || []).join('; ')}
` : '';

      const prompt = `
You are the master content director for "Astrocademy", a top-ranking US daily horoscope YouTube channel.
Generate a high-retention 1,000-word daily YouTube video package for the Zodiac sign: ${signInfo.name} (${signInfo.symbol}, Element: ${signInfo.element}).

DAILY METADATA:
- Target Date: ${dateStr}
- Planetary Transit / Main Theme: ${transitTheme}
- Assigned Thumbnail Color Palette: ${signInfo.palette.name} (${signInfo.palette.colors.join(', ')})
- Assigned Emotional Trigger: ${signInfo.emotionalTrigger}
${feedbackContext}

CRITICAL STRUCTURAL & COMPLIANCE REQUIREMENTS:
1. TITLES: Generate EXACTLY 2 short, punchy, high-CTR YouTube video titles (<50 characters each) targeting mobile US feeds. Use urgency, pattern interrupts, and curiosity gaps.
2. THUMBNAIL OVERLAY TEXT: Exactly 2 to 3 words max in all caps (e.g. "DO NOT IGNORE", "FINAL WARNING", "MAJOR SHIFT").
3. AI IMAGE PROMPT: Detailed photorealistic Gemini/Imagen image prompt for the thumbnail. Must feature a striking emotional human/cosmic subject embodying the ${signInfo.emotionalTrigger} emotional trigger in ${signInfo.palette.name} colors. No generic floating icons! Include maximum 3-word overlay text requirement in prompt.
4. SCRIPT (~1,000 WORDS TOTAL / ~8+ MINUTE READ):
   - MUST BE CLEAN, CONTINUOUS TEXT OPTIMIZED FOR DIRECT TEXT-TO-SPEECH READING.
   - ABSOLUTELY NO BRACKETED CUES OR STAGE DIRECTIONS like [Pause], (Upbeat music), [Intro], or meta-commentary.
   - SEAMLESS 5-SECTION NARRATIVE STRUCTURE:
     Section 1 (Hook & Branding, ~150 words): High-urgency hook calling out ${signInfo.name}, immediately followed by exact phrase: "Welcome back to Astrocademy, your daily horoscope for ${dateStr}."
     Section 2 (Love & Relationships, ~250 words): Deep dive into emotional dynamics, exes, secret motives, communication shifts.
     Section 3 (Career & Financial Outlook, ~250 words): Workplace shifts, financial cautions, money opportunities.
     Section 4 (Mindset, Energy & Health, ~200 words): Stress management, psychological boundaries, spiritual guidance.
     Section 5 (Daily Action & Lucky Elements, ~150 words): Practical step of the day, lucky numbers, daily color, and subscribe CTA.

Return the response in pure JSON format adhering strictly to this JSON schema.
`;

      const geminiResponse = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 high CTR short titles (<50 chars)',
              },
              thumbnailText: {
                type: Type.STRING,
                description: 'Max 3 words overlay text',
              },
              imagePrompt: {
                type: Type.STRING,
                description: 'Detailed photorealistic AI thumbnail prompt',
              },
              script: {
                type: Type.STRING,
                description: 'Complete clean ~1,000-word script without stage cues',
              },
            },
            required: ['titles', 'thumbnailText', 'imagePrompt', 'script'],
          },
        },
      });

      const responseText = geminiResponse.text || '{}';
      let parsed = { titles: [], thumbnailText: '', imagePrompt: '', script: '' };
      try {
        parsed = JSON.parse(responseText);
      } catch (err) {
        console.error(`Failed to parse JSON for ${signInfo.name}:`, responseText);
      }

      const scriptText = parsed.script || '';
      const wordCount = scriptText ? scriptText.trim().split(/\s+/).length : 0;

      results.push({
        id: signInfo.id,
        signName: signInfo.name,
        symbol: signInfo.symbol,
        element: signInfo.element,
        dateRange: signInfo.dates,
        palette: signInfo.palette,
        emotionalTrigger: signInfo.emotionalTrigger,
        titles: parsed.titles && parsed.titles.length > 0 ? parsed.titles : [
          `${signInfo.symbol} ${signInfo.name}: Do NOT Ignore This Today...`,
          `URGENT ${signInfo.name}: A Major Shift Is Happening Now!`,
        ],
        thumbnailText: parsed.thumbnailText || 'DO NOT IGNORE',
        imagePrompt: parsed.imagePrompt || `Photorealistic portrait of ${signInfo.name} in ${signInfo.palette.name} tones`,
        script: scriptText,
        scriptWordCount: wordCount,
        status: 'completed',
      });
    }

    res.json({ success: true, packages: results });
  } catch (error: any) {
    console.error('Error generating packages:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate zodiac package.',
    });
  }
});

// Endpoint to generate AI Thumbnail Image with graceful fallback for rate limits/quota
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, signId } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGeminiClient();
    let imageUrl = '';

    // Attempt 1: Try Imagen 3 Model
    try {
      const response = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: `High-impact YouTube video thumbnail image: ${prompt}. Cinematic composition, 8k hyper-detailed, dramatic cosmic lighting.`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
      });

      const base64Bytes = response.generatedImages?.[0]?.image?.imageBytes;
      if (base64Bytes) {
        imageUrl = `data:image/jpeg;base64,${base64Bytes}`;
      }
    } catch (err: any) {
      console.warn('Imagen 3 model failed or quota exceeded, attempting Gemini flash image model:', err?.message || err);
    }

    // Attempt 2: Try gemini-3.1-flash-lite-image if Imagen 3 didn't yield an image
    if (!imageUrl) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [
              {
                text: `High-impact YouTube video thumbnail image: ${prompt}. Hyper-detailed, vibrant lighting, cinematic composition, high contrast.`,
              },
            ],
          },
          config: {
            imageConfig: {
              aspectRatio: '16:9',
            },
          },
        });

        const candidate = response.candidates?.[0];
        if (candidate?.content?.parts) {
          for (const part of candidate.content.parts) {
            if (part.inlineData?.data) {
              const mime = part.inlineData.mimeType || 'image/png';
              imageUrl = `data:${mime};base64,${part.inlineData.data}`;
              break;
            }
          }
        }
      } catch (err: any) {
        console.warn('gemini-3.1-flash-lite-image failed or quota exceeded:', err?.message || err);
      }
    }

    // Fallback: If AI image generation models hit quota/rate limits, return a high quality curated cosmic thumbnail URL
    if (!imageUrl) {
      const seedKey = signId || prompt.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '');
      imageUrl = `https://picsum.photos/seed/${encodeURIComponent(seedKey)}/1280/720`;
    }

    res.json({ success: true, imageUrl, fallbackUsed: !imageUrl.startsWith('data:') });
  } catch (error: any) {
    console.error('Error generating image:', error);
    // Even in total catch, return high quality fallback image URL instead of 500ing
    const seedKey = req.body?.signId || 'cosmic-astrology';
    res.json({
      success: true,
      imageUrl: `https://picsum.photos/seed/${encodeURIComponent(seedKey)}/1280/720`,
      fallbackUsed: true,
      notice: 'Using high-resolution cosmic visual preview due to API quota rate limit.',
    });
  }
});

// Helper to split long scripts into 4 equal segments (~250 words each) for complete, high-quality TTS synthesis
function splitScriptInto4Segments(text: string): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length <= 100) return [text];

  const targetSegments = 4;
  const wordsPerSegment = Math.ceil(words.length / targetSegments);
  const segments: string[] = [];

  for (let i = 0; i < targetSegments; i++) {
    const chunkWords = words.slice(i * wordsPerSegment, (i + 1) * wordsPerSegment);
    if (chunkWords.length > 0) {
      segments.push(chunkWords.join(' '));
    }
  }

  return segments;
}

// Endpoint to generate Native Text-to-Speech using gemini-3.1-flash-tts-preview
app.post('/api/generate-tts', async (req, res) => {
  try {
    const { script, voiceName } = req.body;
    if (!script) {
      return res.status(400).json({ error: 'Script text is required' });
    }

    const ai = getGeminiClient();
    // Enforce 4-segment chunking (~250 words per segment for ~1,000-word scripts)
    const textChunks = splitScriptInto4Segments(script);
    const pcmBuffers: Buffer[] = [];

    for (let index = 0; index < textChunks.length; index++) {
      const chunk = textChunks[index];
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-tts-preview',
          contents: [
            {
              parts: [
                {
                  text: `Read in an authoritative, captivating, natural American English narrator voice at ~140 WPM: ${chunk}`,
                },
              ],
            },
          ],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceName || 'Kore', // Options: Kore, Zephyr, Puck, Charon, Fenrir
                },
              },
            },
          },
        });

        const candidate = response.candidates?.[0];
        const rawAudioBase64 = candidate?.content?.parts?.[0]?.inlineData?.data;
        if (rawAudioBase64) {
          pcmBuffers.push(Buffer.from(rawAudioBase64, 'base64'));
        }
      } catch (chunkErr: any) {
        console.warn(`TTS generation warning for segment ${index + 1}/4:`, chunkErr?.message || chunkErr);
      }
    }

    if (pcmBuffers.length === 0) {
      throw new Error('No audio data received from TTS model.');
    }

    const fullPcmBuffer = Buffer.concat(pcmBuffers);
    const wavBase64 = pcmToWavBase64(fullPcmBuffer.toString('base64'), 24000);
    res.json({ success: true, audioBase64: wavBase64, segmentsCount: pcmBuffers.length });
  } catch (error: any) {
    console.error('Error generating TTS:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate native audio track.',
    });
  }
});

// Vite & Static file middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Astrocademy Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
