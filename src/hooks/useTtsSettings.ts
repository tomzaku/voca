import { create } from 'zustand';
import { ENGINE_WEIGHT, hasWebGPU, readDeviceSignals, recommendEngine } from '../lib/deviceTier';
import { KOKORO_VOICES, PIPER_VOICES } from '../lib/ttsVoices';

/** `cloud` is synthesized server-side (speech edge function) and streamed as MP3. */
export type TtsEngine = 'kokoro' | 'piper' | 'cloud' | 'native';
/** What the user picked: an engine, or `auto` to let the device decide. */
export type TtsEnginePref = TtsEngine | 'auto';

export { KOKORO_VOICES, PIPER_VOICES, type TtsVoice } from '../lib/ttsVoices';

const ENGINE_KEY = 'voca-tts-engine';
const VOICE_KEY = 'voca-tts-voice';
const PIPER_VOICE_KEY = 'voca-tts-piper-voice';
const SPEED_KEY = 'voca-tts-speed';
/** A Google voice id from GET /speech/voices; absent means the server's default. */
const CLOUD_VOICE_KEY = 'voca-tts-cloud-voice';
/** Heaviest engine Auto may use here, set when a heavier one proved too slow. */
const AUTO_CAP_KEY = 'voca-tts-auto-cap';

// No stored choice means Auto — including everyone who never opened Settings,
// who used to get native by default.
function getStoredEnginePref(): TtsEnginePref {
  try {
    const v = localStorage.getItem(ENGINE_KEY);
    if (v === 'kokoro' || v === 'piper' || v === 'cloud' || v === 'native' || v === 'auto') return v;
  } catch { /* ignore */ }
  return 'auto';
}

function getAutoCap(): TtsEngine | null {
  try {
    const v = localStorage.getItem(AUTO_CAP_KEY);
    if (v === 'kokoro' || v === 'piper' || v === 'cloud' || v === 'native') return v;
  } catch { /* ignore */ }
  return null;
}

// WebGPU needs an async probe, so Auto starts from a guess without it — which
// can only land on native or Piper — and upgrades once the probe answers.
let webgpu = false;

/** What Auto picks on this device right now. */
export function autoEngine(): TtsEngine {
  return recommendEngine(readDeviceSignals(webgpu), getAutoCap());
}

function resolve(pref: TtsEnginePref): TtsEngine {
  return pref === 'auto' ? autoEngine() : pref;
}

function getStoredVoice(): string {
  try {
    const v = localStorage.getItem(VOICE_KEY);
    if (v && KOKORO_VOICES.some((voice) => voice.id === v)) return v;
  } catch { /* ignore */ }
  return 'af_heart';
}

function getStoredPiperVoice(): string {
  try {
    const v = localStorage.getItem(PIPER_VOICE_KEY);
    if (v && PIPER_VOICES.some((voice) => voice.id === v)) return v;
  } catch { /* ignore */ }
  return 'en_US-hfc_female-medium';
}

function getStoredCloudVoice(): string {
  try { return localStorage.getItem(CLOUD_VOICE_KEY) ?? ''; } catch { return ''; }
}

function getStoredSpeed(): number {
  try {
    const v = parseFloat(localStorage.getItem(SPEED_KEY) ?? '');
    if (v >= 0.5 && v <= 2) return v;
  } catch { /* ignore */ }
  return 1;
}

interface TtsSettingsState {
  /** The user's choice, possibly `auto`. Highlight this in pickers. */
  enginePref: TtsEnginePref;
  /** The engine actually speaking — `enginePref` with Auto resolved. */
  engine: TtsEngine;
  /** What Auto would pick here; pickers flag anything heavier. */
  recommended: TtsEngine;
  voice: string;
  piperVoice: string;
  /** Google voice id, or '' for the server's default. */
  cloudVoice: string;
  speed: number;
  setEngine: (e: TtsEnginePref) => void;
  setVoice: (v: string) => void;
  setPiperVoice: (v: string) => void;
  setCloudVoice: (v: string) => void;
  setSpeed: (s: number) => void;
}

// One store rather than per-component state: the header's quick picker and
// the Settings page can both be on screen, and must agree on the voice.
// localStorage stays the source tts.ts reads at speak time.
const initialPref = getStoredEnginePref();

export const useTtsSettings = create<TtsSettingsState>((set) => ({
  enginePref: initialPref,
  engine: resolve(initialPref),
  recommended: autoEngine(),
  voice: getStoredVoice(),
  piperVoice: getStoredPiperVoice(),
  cloudVoice: getStoredCloudVoice(),
  speed: getStoredSpeed(),
  setEngine: (e) => {
    try {
      localStorage.setItem(ENGINE_KEY, e);
      // Choosing Auto is the way to ask for a fresh look at this device, so
      // forget any step-down from an earlier slow run.
      if (e === 'auto') localStorage.removeItem(AUTO_CAP_KEY);
    } catch { /* ignore */ }
    set({ enginePref: e, engine: resolve(e), recommended: autoEngine() });
  },
  setVoice: (v) => {
    try { localStorage.setItem(VOICE_KEY, v); } catch { /* ignore */ }
    set({ voice: v });
  },
  setPiperVoice: (v) => {
    try { localStorage.setItem(PIPER_VOICE_KEY, v); } catch { /* ignore */ }
    set({ piperVoice: v });
  },
  setCloudVoice: (v) => {
    try {
      if (v) localStorage.setItem(CLOUD_VOICE_KEY, v);
      else localStorage.removeItem(CLOUD_VOICE_KEY);
    } catch { /* ignore */ }
    set({ cloudVoice: v });
  },
  setSpeed: (sp) => {
    try { localStorage.setItem(SPEED_KEY, String(sp)); } catch { /* ignore */ }
    set({ speed: sp });
  },
}));

/** Re-resolve Auto after something it depends on changed. */
function refreshAuto() {
  const { enginePref } = useTtsSettings.getState();
  useTtsSettings.setState({ engine: resolve(enginePref), recommended: autoEngine() });
}

if (typeof window !== 'undefined') {
  hasWebGPU().then((ok) => {
    webgpu = ok;
    if (ok) refreshAuto();
  });
}

/**
 * Called by tts.ts when the engine Auto chose failed or ran slower than
 * real time: cap Auto one step lighter on this device for good, and return
 * the engine it now uses — or null when the user picked the engine by hand
 * (their choice isn't second-guessed) or there's nothing lighter.
 */
export function demoteAutoEngine(from: TtsEngine): TtsEngine | null {
  const { enginePref, engine } = useTtsSettings.getState();
  if (enginePref !== 'auto' || engine !== from) return null;
  const lighter = ENGINE_WEIGHT[ENGINE_WEIGHT.indexOf(from) - 1];
  if (!lighter) return null;
  try { localStorage.setItem(AUTO_CAP_KEY, lighter); } catch { /* ignore */ }
  refreshAuto();
  return useTtsSettings.getState().engine;
}

export function getTtsEngine(): TtsEngine { return useTtsSettings.getState().engine; }
export function getTtsVoice(): string { return getStoredVoice(); }

export function setTtsEngine(e: TtsEnginePref): void { useTtsSettings.getState().setEngine(e); }
export function setTtsVoice(v: string): void { useTtsSettings.getState().setVoice(v); }
export function getPiperVoice(): string { return getStoredPiperVoice(); }
export function getTtsSpeed(): number { return getStoredSpeed(); }
export function getCloudVoice(): string { return getStoredCloudVoice(); }
