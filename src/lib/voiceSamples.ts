// A short pre-recorded clip per on-device voice, so a voice can be heard
// before it's picked. Saying a sample live means loading that engine's model
// first — tens of seconds on a cold device — which is no way to compare
// voices. scripts/voice-samples.mjs records these and uploads them to the
// audio bucket at voiceSampleKey; the app plays them from the CDN.
//
// No imports: the recording script loads this file straight into Node.
// Bump SAMPLE_VERSION whenever the text changes — the CDN serves the clips as
// immutable, so a new text needs new keys.

export const SAMPLE_VERSION = 'v1';

export type SampleEngine = 'kokoro' | 'piper';

export const sampleText = (name: string) =>
  `Hi, I'm ${name}. This is how I'll sound reading your text aloud.`;

export const voiceSampleKey = (engine: SampleEngine, voiceId: string) =>
  `samples/${SAMPLE_VERSION}/${engine}/${voiceId}.mp3`;
