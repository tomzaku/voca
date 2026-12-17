import { cleanMarkdown } from './cleanMarkdown';
import { bareIpa, kokoroPhonemes, splitIntoChunks } from './speechChunks';
import { getTtsEngine, getTtsVoice, getTtsSpeed, getPiperVoice, getCloudVoice, demoteAutoEngine, PIPER_VOICES, type TtsEngine } from '../hooks/useTtsSettings';
import { classifyDevice, readDeviceSignals, isSafariBrowser, hasWebGPU } from './deviceTier';
import { KOKORO_MODEL_ID } from './ttsModel';
import { isModelCached } from './modelCache';
import type { SpeechVoice } from './speechApi';
import { getClip, prefetchClip, warmClip, RECORDED, type Clip } from './speechCache';
import type { WorkerInMsg, WorkerOutMsg } from './ttsWorker';
import toast from 'react-hot-toast';
import { t } from '../i18n';
import { createPauseGate } from './speechPause';
import { startNativeRead, type NativeRead } from './nativeRead';
import { prepareClip, preparedKey, takePrepared } from './preparedSpeech';

type KokoroTTSInstance = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  generate(text: string, options: { voice: any; speed: number; phonemes?: string }): Promise<{ toBlob(): Blob }>;
};

type PiperTTSModule = {
  predict(config: { text: string; voiceId: string }): Promise<Blob>;
};

// Exported for the benchmark page (src/lib/ttsBenchmark.ts), which loads its
// own isolated KokoroTTS instance rather than sharing this module's worker.
export const MODEL_ID = KOKORO_MODEL_ID;
const TAG = '[tts]';
const MAX_TTS_CHARS = 5000;

const lowPower = classifyDevice(readDeviceSignals()) === 'low';

let sessionStart = 0;
function elapsed(): string {
  return `+${((performance.now() - sessionStart) / 1000).toFixed(2)}s`;
}
function log(...args: unknown[]) {
  console.log(TAG, elapsed(), ...args);
}

let kokoroUnavailable = isSafariBrowser();

/**
 * Whether this browser can run the Kokoro AI voice model. Kokoro loads on WASM
 * or WebGPU everywhere except Safari (which we blocklist). Used to decide the
 * default voice engine during onboarding.
 */
export function isKokoroSupported(): boolean {
  return typeof navigator !== 'undefined' && !isSafariBrowser();
}

// Re-exported for the benchmark page, which needs to know (and report) which
// device a fresh Kokoro load would pick before it picks it.
export { hasWebGPU };

// ─── Auto engine safety net ────────────────────────────────────────
//
// Auto picks an engine from device signals (deviceTier.ts), but signals can
// flatter a machine. If its pick fails to load, or keeps synthesising slower
// than the audio plays, step Auto down for good on this device — Piper runs
// on the main thread, so a slow synth there is a frozen page, not just a wait.
// A hand-picked engine is never changed (demoteAutoEngine returns null).

const ENGINE_NAME_ID: Record<TtsEngine, string> = {
  native: 'settings.engineNative',
  cloud: 'settings.engineCloud',
  piper: 'settings.enginePiper',
  kokoro: 'settings.engineKokoro',
};

function demote(from: TtsEngine) {
  const next = demoteAutoEngine(from);
  if (!next) return;
  log(`auto: ${from} too heavy here, now ${next}`);
  if (from === 'kokoro') shutdownKokoro();
  toast(t('settings.ttsDemoted', { engine: t(ENGINE_NAME_ID[next]) }), { id: 'tts-demoted', duration: 4000 });
}

// Roughly 15 characters of English per second of speech.
const MS_PER_CHAR = 65;
// Short texts are dominated by fixed overhead, so they can't show a trend.
const MIN_JUDGED_CHARS = 40;
const SLOW_RTF = 1.2;
const STRIKES_TO_DEMOTE = 2;
const warmed = new Set<string>();
let strikes = 0;

/**
 * Report one synthesis. The first per engine+voice is skipped — it carries
 * shader compilation (WebGPU) or the voice download (Piper) — and it takes
 * two slow ones in a row to demote, so one hiccup in a busy tab doesn't.
 */
function judgeSpeed(engine: TtsEngine, voice: string, text: string, ms: number) {
  const key = `${engine}:${voice}`;
  if (!warmed.has(key)) { warmed.add(key); return; }
  if (text.length < MIN_JUDGED_CHARS) return;
  const rtf = ms / (text.length * MS_PER_CHAR);
  if (rtf <= SLOW_RTF) { strikes = 0; return; }
  log(`slow ${engine} synth: rtf≈${rtf.toFixed(2)}`);
  if (++strikes >= STRIKES_TO_DEMOTE) { strikes = 0; demote(engine); }
}

// Kokoro itself runs inside this worker (see ttsWorker.ts) so model loading
// and every generate() call happen off the main thread — that's what stops
// the page from freezing while a clip is produced. This wrapper just proxies
// generate() calls to the worker and turns its postMessage replies back into
// promises, so the rest of this file can keep treating it as a plain
// KokoroTTSInstance.
let ttsWorker: Worker | null = null;
let workerReadyPromise: Promise<void> | null = null;
let genCounter = 0;
const pendingGenerations = new Map<number, { resolve: (blob: Blob) => void; reject: (err: unknown) => void }>();

function send(msg: WorkerInMsg) {
  ttsWorker!.postMessage(msg);
}

function startWorker(device: 'webgpu' | 'wasm', dtype: string): Promise<void> {
  const worker = new Worker(new URL('./ttsWorker.ts', import.meta.url), { type: 'module' });
  ttsWorker = worker;

  const ready = new Promise<void>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<WorkerOutMsg>) => {
      const msg = e.data;
      switch (msg.type) {
        case 'progress':
          // The model itself: its small config files each run to 100% too.
          if (typeof msg.progress === 'number' && msg.file?.endsWith('.onnx')) {
            for (const listener of voiceProgress) listener(msg.progress);
          }
          if (typeof msg.progress === 'number' && msg.progress > 0 && msg.progress % 10 < 1) {
            toast.loading(t('settings.ttsLoadingProgress', { engine: 'Kokoro AI', percent: Math.round(msg.progress) }), { id: 'tts-loading' });
          }
          break;
        case 'ready':
          toast.success(t('settings.ttsReady', { engine: 'Kokoro AI' }), { id: 'tts-loading', duration: 2000 });
          resolve();
          break;
        case 'load-error':
          kokoroUnavailable = true;
          demote('kokoro');
          toast.error(t('settings.ttsFailed', { engine: 'Kokoro AI' }), { id: 'tts-loading', duration: 3000 });
          reject(new Error(msg.error));
          break;
        case 'generated': {
          const pending = pendingGenerations.get(msg.id);
          if (pending) { pendingGenerations.delete(msg.id); pending.resolve(msg.blob); }
          break;
        }
        case 'generate-error': {
          const pending = pendingGenerations.get(msg.id);
          if (pending) { pendingGenerations.delete(msg.id); pending.reject(new Error(msg.error)); }
          break;
        }
      }
    };
    worker.onerror = (err) => {
      kokoroUnavailable = true;
      reject(err.error ?? new Error(err.message));
    };
  });

  ready.catch(() => {
    // Let a later call retry from scratch instead of being stuck on a
    // rejected promise forever.
    workerReadyPromise = null;
    worker.terminate();
    if (ttsWorker === worker) ttsWorker = null;
  });

  send({ type: 'load', device, dtype });
  return ready;
}

/** Free the model's memory; anything mid-generation fails rather than hangs. */
function shutdownKokoro() {
  ttsWorker?.terminate();
  ttsWorker = null;
  workerReadyPromise = null;
  for (const p of pendingGenerations.values()) p.reject(new Error('kokoro shut down'));
  pendingGenerations.clear();
}

export async function getKokoroTTS(): Promise<KokoroTTSInstance> {
  if (!workerReadyPromise) {
    const useGPU = await hasWebGPU();
    const device = useGPU ? 'webgpu' : 'wasm';
    const dtype = useGPU ? 'fp32' : 'q8';
    log(`starting model download... device=${device} dtype=${dtype}`);
    toast.loading(t('settings.ttsLoading', { engine: 'Kokoro AI' }), { id: 'tts-loading' });
    workerReadyPromise = startWorker(device, dtype);
  }

  await workerReadyPromise;

  return {
    generate(text, options) {
      return new Promise((resolve, reject) => {
        const id = ++genCounter;
        pendingGenerations.set(id, { resolve: (blob) => resolve({ toBlob: () => blob }), reject });
        send({ type: 'generate', id, text, voice: options.voice, speed: options.speed, phonemes: options.phonemes });
      });
    },
  };
}

export function preloadTts() {
  if (lowPower) return;
  const engine = getTtsEngine();
  if (engine === 'piper') { preloadPiper(); return; }
  if (engine !== 'kokoro') return;
  if (kokoroUnavailable) return;
  sessionStart = performance.now();
  getKokoroTTS().catch((err) => {
    console.warn(TAG, 'preload failed:', err);
  });
}

/** The voice model's own progress, 0..100, while loadVoiceModel waits on it. */
const voiceProgress = new Set<(percent: number) => void>();

/** What the chosen on-device voice downloads, in MB; 0 for a voice with nothing to download
 *  (the cloud's, the system's). */
export async function voiceModelMb(engine: TtsEngine): Promise<number> {
  if (engine === 'piper') return 63;
  if (engine !== 'kokoro' || kokoroUnavailable) return 0;
  return (await hasWebGPU()) ? 326 : 92;
}

/** Whether `engine`'s voice was downloaded on this device already. */
export async function voiceModelCached(engine: TtsEngine): Promise<boolean> {
  if (engine === 'kokoro') return isModelCached(MODEL_ID);
  if (engine !== 'piper') return false;
  const { stored } = await import('@mintplex-labs/piper-tts-web');
  return stored().then((voices) => voices.includes(getPiperVoice()), () => false);
}

/** Downloads the chosen on-device voice now rather than on first use. False: it has nothing to
 *  download. */
export async function loadVoiceModel(onProgress?: (percent: number) => void): Promise<boolean> {
  const engine = getTtsEngine();
  if (engine === 'kokoro' && !kokoroUnavailable) {
    if (onProgress) voiceProgress.add(onProgress);
    try { await getKokoroTTS(); } finally { if (onProgress) voiceProgress.delete(onProgress); }
    return true;
  }
  if (engine === 'piper') {
    // Loading Piper fetches only its code; the voice itself comes with the first thing it reads.
    const [{ download }] = await Promise.all([import('@mintplex-labs/piper-tts-web'), getPiperTTS()]);
    if (!(await voiceModelCached('piper'))) {
      await download(getPiperVoice(), (p) => { if (p.total) onProgress?.((p.loaded / p.total) * 100); });
    }
    return true;
  }
  return false;
}

// ─── Piper TTS ─────────────────────────────────────────────────────

let piperModule: PiperTTSModule | null = null;
let piperPromise: Promise<PiperTTSModule> | null = null;

async function getPiperTTS(): Promise<PiperTTSModule> {
  if (piperModule) return piperModule;
  if (piperPromise) return piperPromise;

  toast.loading(t('settings.ttsLoading', { engine: 'Piper AI' }), { id: 'tts-loading' });
  piperPromise = import('@mintplex-labs/piper-tts-web').then((mod) => {
    // The library keeps one session and, asked for another voice, only
    // relabels it — the first voice's model keeps speaking. Drop the session
    // when the voice changes so the next one loads that voice's model (cached
    // in the browser after its first download).
    let loaded: string | null = null;
    piperModule = {
      predict(config) {
        if (loaded !== config.voiceId) {
          (mod.TtsSession as unknown as { _instance: unknown })._instance = null;
          loaded = config.voiceId;
        }
        return mod.predict(config);
      },
    };
    toast.success(t('settings.ttsReady', { engine: 'Piper AI' }), { id: 'tts-loading', duration: 2000 });
    return piperModule;
  }).catch((err) => {
    piperPromise = null;
    toast.error(t('settings.ttsFailed', { engine: 'Piper AI' }), { id: 'tts-loading', duration: 3000 });
    demote('piper');
    throw err;
  });

  return piperPromise;
}

export function preloadPiper() {
  if (getTtsEngine() !== 'piper') return;
  sessionStart = performance.now();
  getPiperTTS().catch((err) => {
    console.warn(TAG, 'Piper preload failed:', err);
  });
}

// Every read takes a ticket; starting another read or stopping hands out a
// new one, and a read whose ticket is no longer current goes quiet. A single
// shared "cancelled" flag couldn't do this: the next read reset it, so an
// earlier read still generating audio (React's dev double-mount, or two
// callers asking at once) carried on and played too — every word read twice.
let session = 0;
const stale = (ticket: number) => ticket !== session;
const pauseGate = createPauseGate();
/** The device voice's read in progress, so it can be paused, resumed or stopped. */
let nativeRead: NativeRead | null = null;

// ─── Playback ──────────────────────────────────────────────────────
//
// One <audio> element for every clip, unlocked on the first tap. iOS only lets
// a page start audio from inside a tap, and a clip here usually starts after an
// await (a model generating it, or the cloud fetching it) — by then the tap is
// over and a fresh `new Audio().play()` is refused, silently. An element that
// has played once from a tap may play again later, so play a moment of silence
// on the first tap anywhere and reuse that element from then on.

let sharedAudio: HTMLAudioElement | null = null;
let silentUrl: string | null = null;
/** What's loaded right now, so stopping can revoke a blob URL we made. */
let currentUrl: string | null = null;
let ownsUrl = false;

function audioEl(): HTMLAudioElement {
  return sharedAudio ??= new Audio();
}

/** 0.1s of silence as a WAV — built here rather than shipped as a file. */
function silence(): string {
  if (silentUrl) return silentUrl;
  const samples = 800;
  const buf = new ArrayBuffer(44 + samples * 2);
  const v = new DataView(buf);
  const str = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + samples * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, samples * 2, true);
  return silentUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

if (typeof document !== 'undefined') {
  const events = ['pointerdown', 'touchend', 'keydown'] as const;
  const unlock = () => {
    events.forEach((e) => document.removeEventListener(e, unlock, true));
    const a = audioEl();
    // A clip already loaded (auto-speak on arrival) was likely refused for want
    // of a tap — this is one, so start it now; that unlocks the element too.
    // Not a paused one, though: any tap would otherwise resume it.
    if (currentUrl) { if (!pauseGate.isPaused()) a.play().catch(() => {}); return; }
    const s = silence();
    a.src = s;
    // Only pause the silence: a real clip may have been loaded meanwhile.
    a.play().then(() => { if (a.src === s) a.pause(); }).catch(() => {});
  };
  events.forEach((e) => document.addEventListener(e, unlock, { capture: true, passive: true }));
}

function releaseUrl() {
  if (currentUrl && ownsUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = null;
  ownsUrl = false;
}

/**
 * Play `src` and resolve when it ends, fails, or is refused. `rate` is for
 * clips that don't bake the speed in (cloud, Piper); Kokoro's are made at speed.
 * A clip cut off by the next one or by stopSpeaking() stays pending, as it
 * always has — callers check their ticket, not this promise.
 */
async function playSrc(src: string, ticket: number, rate = 1, owned = false): Promise<void> {
  // A read paused between clips holds the next one until it's resumed.
  await pauseGate.untilResumed();
  return new Promise<void>((resolve) => {
    if (stale(ticket)) { if (owned) URL.revokeObjectURL(src); resolve(); return; }
    const audio = audioEl();
    // Never two clips at once, whoever started the other one.
    audio.pause();
    releaseUrl();
    currentUrl = src;
    ownsUrl = owned;
    audio.src = src;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    const done = () => {
      if (currentUrl !== src) return; // replaced meanwhile
      audio.onended = audio.onerror = null;
      releaseUrl();
      resolve();
    };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
  });
}

function playBlob(blob: Blob, ticket: number, rate = 1): Promise<void> {
  return playSrc(URL.createObjectURL(blob), ticket, rate, true);
}

function piperVoiceId(voice?: string): string {
  const raw = voice ?? getPiperVoice();
  return PIPER_VOICES.some((v) => v.id === raw) ? raw : getPiperVoice();
}

// Piper bakes no speed into its clips, so a prepared one serves any speed.
const piperKey = (voice: string, text: string) => preparedKey({ engine: 'piper', voice, speed: 1, text });

// Piper's public API has no speed setting, so its clips play faster or slower
// instead — the way the cloud voice's do; browsers keep the pitch.
async function speakPiper(text: string, ticket: number, options?: { voice?: string; speed?: number; onStart?: () => void; onEnd?: () => void }): Promise<void> {
  const speed = options?.speed ?? getTtsSpeed();
  const piper = await getPiperTTS();
  if (stale(ticket)) return;
  const chunks = splitIntoChunks(text);
  const voiceId = piperVoiceId(options?.voice);
  const timedPredict = async (text: string) => {
    const start = performance.now();
    const blob = await piper.predict({ text, voiceId });
    judgeSpeed('piper', voiceId, text, performance.now() - start);
    return blob;
  };
  const ready = chunks.length === 1 ? takePrepared(piperKey(voiceId, chunks[0])) : null;
  let nextBlob: Blob | null = (ready && await ready) || await timedPredict(chunks[0]);
  if (!nextBlob || stale(ticket)) { options?.onEnd?.(); return; }
  options?.onStart?.();
  for (let i = 0; i < chunks.length; i++) {
    if (stale(ticket)) break;
    const currentBlob = nextBlob!;
    const nextPromise = (i + 1 < chunks.length)
      ? timedPredict(chunks[i + 1]).catch(() => null)
      : Promise.resolve(null);
    await playBlob(currentBlob, ticket, speed);
    nextBlob = await nextPromise;
    if (!nextBlob && i + 1 < chunks.length) break;
  }
}

// ─── Cloud (speech edge function) ──────────────────────────────────

/**
 * The cloud voice to ask for. A Google id (the Settings preview) goes as-is.
 * Callers that don't know the engine pass Kokoro/Piper ids (af_sarah,
 * am_michael, …_male-…): a male one is the dialogue's second speaker, so it
 * gets the server's male voice; anything else reads in the voice picked in
 * Settings, or the server's default.
 */
function cloudVoiceFor(voice?: string): SpeechVoice {
  if (voice && /^(en-[A-Z]{2}-|kokoro-)/.test(voice)) return voice;
  const picked = getCloudVoice();
  if (voice && (voice === 'male' || /^[ab]m_/.test(voice) || /(^|[-_])male\b/.test(voice))) {
    // A pre-recorded female pick keeps the dialogue's second speaker in the
    // same recorded family.
    return picked === KOKORO_CLOUD_FEMALE ? KOKORO_CLOUD_MALE : 'male';
  }
  return picked || 'female';
}

/** Mirrors RECORDED_VOICES in supabase/functions/speech/voices.ts. */
const KOKORO_CLOUD_FEMALE = 'kokoro-af_heart';
const KOKORO_CLOUD_MALE = 'kokoro-am_michael';

/**
 * The CDN folder of recordings in the voice this device reads with, or null
 * when it reads with another. The recordings (podcast episodes, for one) are
 * Kokoro's af_heart, the default voice, so they stand in for it on every
 * engine: the cloud default slot, the in-browser Kokoro's own af_heart — the
 * same voice, without the work — and Piper or the device voice, which they
 * simply sound better than. Only a different voice picked in Settings keeps
 * the device making its own audio.
 */
export function recordedFolder(): string | null {
  const engine = getTtsEngine();
  if (engine === 'kokoro' && getTtsVoice() !== 'af_heart') return null;
  if (engine === 'cloud') {
    const slot = cloudVoiceFor();
    return RECORDED[slot] ?? (slot === KOKORO_CLOUD_FEMALE ? RECORDED.female ?? null : null);
  }
  return RECORDED.female ?? null;
}

/**
 * Read `text` with server-made clips, a sentence at a time, fetching the next
 * while one plays. Resolves false when not even the first clip came back
 * (offline, unconfigured, over the limit) so the caller can use the native
 * voice instead; a failure part-way reads the rest natively.
 */
async function speakCloud(text: string, ticket: number, options?: { voice?: string; speed?: number; phonetics?: Record<string, string>; onStart?: () => void }): Promise<boolean> {
  const chunks = splitIntoChunks(text);
  const slot = cloudVoiceFor(options?.voice);
  // A pronunciation only makes sense for the word itself — one chunk.
  const ipa = chunks.length === 1 ? ipaFor(options?.phonetics, slot) : undefined;
  const speed = options?.speed ?? getTtsSpeed();
  // A clip that arrives after the read was stopped is never played; free it.
  const discard = (c: Clip | null) => { if (c?.owned) URL.revokeObjectURL(c.src); };
  let clip = await getClip(chunks[0], slot, ipa);
  if (stale(ticket)) { discard(clip); return true; }
  if (!clip) return false;
  options?.onStart?.();
  for (let i = 0; i < chunks.length; i++) {
    const next = i + 1 < chunks.length ? getClip(chunks[i + 1], slot) : null;
    await playSrc(clip.src, ticket, speed, clip.owned);
    if (stale(ticket) || !next) { void next?.then(discard); break; }
    const nextClip = await next;
    if (stale(ticket)) { discard(nextClip); break; }
    if (!nextClip) {
      await speakNative(chunks.slice(i + 1).join(' '), { speed });
      break;
    }
    clip = nextClip;
  }
  return true;
}

/**
 * Have the clips for `text` on the device before anyone taps — the flash card
 * calls this as a word appears. Cloud voice only, recordings only (see
 * prefetchClip); the other engines make audio on the device and have nothing
 * to fetch. Cut and voiced exactly as speakText would, or the clip fetched
 * wouldn't be the one played.
 */
export function prefetchSpeech(text: string, options?: { voice?: string; phonetics?: Record<string, string> }): void {
  if (getTtsEngine() !== 'cloud') return;
  const clean = cleanMarkdown(text);
  if (!clean) return;
  const chunks = splitIntoChunks(clean);
  const slot = cloudVoiceFor(options?.voice);
  const ipa = chunks.length === 1 ? ipaFor(options?.phonetics, slot) : undefined;
  for (const c of chunks) void prefetchClip(c, slot, ipa).catch(() => {});
}

/**
 * Fetch the clips for a line that's about to be read — the next lines of a
 * script while one plays — so it starts without a wait. Cloud voice only:
 * the device engines make their audio as they read. Unlike prefetchSpeech it
 * asks the server for text nobody recorded, so call it only for lines that
 * will be read.
 */
export function warmSpeech(text: string, options?: { voice?: string }): void {
  if (getTtsEngine() !== 'cloud') return;
  const clean = cleanMarkdown(text);
  if (!clean) return;
  const slot = cloudVoiceFor(options?.voice);
  for (const c of splitIntoChunks(clean)) void warmClip(c, slot).catch(() => {});
}

/**
 * Make the audio for a short text that's about to be read for certain — the
 * widget's word, said the moment an answer is picked — so it plays at once.
 * Cloud: fetches the clip (asking the server if nobody recorded it). Kokoro
 * and Piper: synthesises it now and keeps it for speakText. Cut, voiced and
 * pronounced exactly as speakText would, or the clip made isn't the one played.
 */
export function prepareSpeech(text: string, options?: { voice?: string; phonetics?: Record<string, string> }): void {
  const clean = cleanMarkdown(text);
  if (!clean) return;
  const chunks = splitIntoChunks(clean);
  const engine = getTtsEngine();
  if (engine === 'cloud') {
    const slot = cloudVoiceFor(options?.voice);
    const ipa = chunks.length === 1 ? ipaFor(options?.phonetics, slot) : undefined;
    for (const c of chunks) void warmClip(c, slot, ipa).catch(() => {});
    return;
  }
  // Longer text already overlaps synthesis with playback; a word is one chunk.
  if (engine === 'native' || chunks.length !== 1) return;
  const chunk = chunks[0];
  if (engine === 'piper' || kokoroUnavailable) {
    const voiceId = piperVoiceId(options?.voice);
    prepareClip(piperKey(voiceId, chunk), async () => (await getPiperTTS()).predict({ text: chunk, voiceId }));
    return;
  }
  const k = kokoroSpec(chunk, options);
  prepareClip(k.key, async () => {
    const tts = await getKokoroTTS();
    return (await tts.generate(chunk, { voice: k.voice, speed: k.speed, phonemes: k.phonemes })).toBlob();
  });
}

/** Kokoro's voice, speed and pronunciation for one chunk, and the key a clip made with them is kept under. */
function kokoroSpec(chunk: string, options?: { voice?: string; speed?: number; phonetics?: Record<string, string> }) {
  const voice = (options?.voice ?? getTtsVoice()) as 'af_heart';
  const speed = options?.speed ?? getTtsSpeed();
  const ipa = ipaFor(options?.phonetics, voice);
  const phonemes = ipa ? kokoroPhonemes(ipa) : undefined;
  return { voice, speed, phonemes, key: preparedKey({ engine: 'kokoro', voice, speed, text: chunk, phonemes }) };
}

async function speakNative(text: string, options?: { speed?: number; onStart?: () => void; onEnd?: () => void }): Promise<void> {
  const ticket = session;
  // The cloud voice falls back to this mid-read; a read paused then waits here.
  await pauseGate.untilResumed();
  if (stale(ticket)) return;
  nativeRead?.stop();
  speechSynthesis.cancel();
  const read = startNativeRead(speechSynthesis, (line) => new SpeechSynthesisUtterance(line), text, {
    rate: options?.speed ?? getTtsSpeed(),
    onStart: options?.onStart,
    onEnd: options?.onEnd,
  });
  nativeRead = read;
  await read.done;
  if (nativeRead === read) nativeRead = null;
}

export function stopSpeaking() {
  session++;
  pauseGate.stop();
  nativeRead?.stop();
  nativeRead = null;
  if (currentUrl) { sharedAudio?.pause(); releaseUrl(); }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

/** Pause the read in progress where it is; resumeSpeaking() carries on from there. */
export function pauseSpeaking() {
  pauseGate.pause();
  if (currentUrl) sharedAudio?.pause();
  nativeRead?.pause();
}

export function resumeSpeaking() {
  if (!pauseGate.isPaused()) return;
  pauseGate.resume();
  // Paused mid-clip: carry on with it. Paused between clips: the gate lets the next one start.
  if (currentUrl && sharedAudio?.paused) sharedAudio.play().catch(() => {});
  nativeRead?.resume();
}

export function isTtsPaused(): boolean {
  return pauseGate.isPaused();
}

export function isTtsPlaying(): boolean {
  return (currentUrl !== null && !!sharedAudio && !sharedAudio.paused) || speechSynthesis.speaking;
}

// ─── Conversation read-aloud (two voices) ──────────────────────────

export const CONV_VOICE_A = 'af_sarah';   // Speaker A (AI bubble)
export const CONV_VOICE_B = 'am_michael'; // Speaker B (user bubble)
/** Voices for a recording with any number of speakers (IELTS Listening),
 *  handed out in turn — see assignVoices in listeningRules. */
export const RECORDING_VOICES = [CONV_VOICE_A, CONV_VOICE_B, 'bf_emma', 'bm_george'] as const;

async function speakOnce(text: string, voice: string, ticket: number): Promise<void> {
  const clean = cleanMarkdown(text);
  if (!clean || stale(ticket)) return;

  const engine = getTtsEngine();

  if (engine === 'native') {
    return speakNative(clean, { speed: getTtsSpeed() });
  }

  if (engine === 'cloud') {
    if (!await speakCloud(clean, ticket, { voice }) && !stale(ticket)) {
      return speakNative(clean, { speed: getTtsSpeed() });
    }
    return;
  }

  if (engine === 'piper' || (kokoroUnavailable && engine === 'kokoro')) {
    return speakPiper(clean, ticket, { voice });
  }

  let tts: KokoroTTSInstance;
  try {
    tts = await getKokoroTTS();
  } catch {
    return speakNative(clean, { speed: getTtsSpeed() });
  }
  if (stale(ticket)) return;

  const start = performance.now();
  const result = await tts.generate(clean, { voice: voice as 'af_heart', speed: getTtsSpeed() });
  judgeSpeed('kokoro', voice, clean, performance.now() - start);
  if (stale(ticket)) return;
  const blob = result.toBlob();
  return playBlob(blob, ticket);
}

export async function speakConversation(
  messages: Array<{ text: string; role: 'ai' | 'user' }>,
  options?: { onStart?: () => void; onEnd?: () => void },
): Promise<void> {
  stopSpeaking();
  const ticket = session;
  sessionStart = performance.now();
  options?.onStart?.();

  for (const msg of messages) {
    if (stale(ticket)) break;
    const voice = msg.role === 'ai' ? CONV_VOICE_A : CONV_VOICE_B;
    await speakOnce(msg.text, voice, ticket);
  }

  options?.onEnd?.();
}

/**
 * The IPA to read a word with, in the accent of `voice` — British Kokoro
 * voices (bf_/bm_) and Google en-GB ids get en-GB, everything else en-US.
 */
function ipaFor(phonetics: Record<string, string> | undefined, voice: string): string | undefined {
  if (!phonetics) return undefined;
  const british = /^b[fm]_/.test(voice) || voice.startsWith('en-GB');
  const ipa = (british ? phonetics['en-GB'] : phonetics['en-US']) ?? phonetics['en-US'] ?? phonetics['en-GB'];
  return ipa ? bareIpa(ipa) || undefined : undefined;
}

/**
 * `phonetics` (IPA by locale) reads a single word the way its meaning says —
 * "live" the verb /lɪv/ rather than the /laɪv/ the spelling suggests. Kokoro
 * and the cloud voice honour it; Piper and the device voice can only read the
 * spelling.
 */
export async function speakText(
  text: string,
  options?: { voice?: string; speed?: number; phonetics?: Record<string, string>; onStart?: () => void; onEnd?: () => void },
): Promise<void> {
  stopSpeaking();
  const ticket = session;
  sessionStart = performance.now();

  let clean = cleanMarkdown(text);
  if (!clean) return;

  if (clean.length > MAX_TTS_CHARS) {
    const truncated = clean.slice(0, MAX_TTS_CHARS);
    const lastSentence = truncated.lastIndexOf('. ');
    clean = lastSentence > MAX_TTS_CHARS * 0.5 ? truncated.slice(0, lastSentence + 1) : truncated;
  }

  const engine = getTtsEngine();

  if (engine === 'native') {
    options?.onStart?.();
    await speakNative(clean, options);
    return;
  }

  if (engine === 'cloud') {
    if (await speakCloud(clean, ticket, options)) {
      if (!stale(ticket)) options?.onEnd?.();
      return;
    }
    if (stale(ticket)) return;
    options?.onStart?.();
    await speakNative(clean, options);
    return;
  }

  if (engine === 'piper' || (kokoroUnavailable && engine === 'kokoro')) {
    try {
      await speakPiper(clean, ticket, options);
      options?.onEnd?.();
    } catch (err) {
      if (stale(ticket)) return;
      console.warn(TAG, 'Piper failed, falling back to native:', err);
      options?.onStart?.();
      await speakNative(clean, options);
    }
    return;
  }

  let tts: KokoroTTSInstance;
  try {
    tts = await getKokoroTTS();
  } catch {
    if (stale(ticket)) return;
    options?.onStart?.();
    await speakNative(clean, options);
    return;
  }
  if (stale(ticket)) return;

  const chunks = splitIntoChunks(clean);
  const single = chunks.length === 1;
  const { voice, speed, phonemes, key } = kokoroSpec(chunks[0], { ...options, phonetics: single ? options?.phonetics : undefined });
  const ready = single ? takePrepared(key) : null;

  const generateChunk = async (i: number): Promise<Blob | null> => {
    if (stale(ticket) || i >= chunks.length) return null;
    const made = i === 0 && ready ? await ready : null;
    if (made) return stale(ticket) ? null : made;
    const start = performance.now();
    const result = await tts.generate(chunks[i], { voice, speed, phonemes });
    judgeSpeed('kokoro', voice, chunks[i], performance.now() - start);
    if (stale(ticket)) return null;
    return result.toBlob();
  };

  let currentBlob = await generateChunk(0).catch(() => null);
  if (!currentBlob || stale(ticket)) { options?.onEnd?.(); return; }

  options?.onStart?.();

  for (let i = 0; i < chunks.length; i++) {
    if (stale(ticket)) break;
    // A demotion mid-read shuts the worker down; end the read rather than hang.
    const nextPromise = (i + 1 < chunks.length) ? generateChunk(i + 1).catch(() => null) : null;
    await playBlob(currentBlob!, ticket);
    if (!nextPromise) break;
    currentBlob = await nextPromise;
    if (!currentBlob || stale(ticket)) break;
  }

  options?.onEnd?.();
}
