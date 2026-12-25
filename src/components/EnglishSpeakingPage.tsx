import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import TextareaAutosize from 'react-textarea-autosize';
import toast from 'react-hot-toast';
import { FormattedMessage, useIntl } from 'react-intl';
import { ShortConversationTab } from './ShortConversationTab';
import { DailyDialogueTab } from './DailyDialogueTab';
import { IeltsSpeakingTab } from './IeltsSpeakingTab';
import { VideoShadowTab } from './VideoShadowTab';
import { Selector } from './Selector';
import { speakText, stopSpeaking, preloadTts } from '../lib/tts';
import { useTtsSettings, KOKORO_VOICES, PIPER_VOICES } from '../hooks/useTtsSettings';
import { useScriptPlayer, type ScriptLine } from '../hooks/useScriptPlayer';
import { useVoiceSample } from '../hooks/useVoiceSample';
import { Icon } from '@iconify/react';
import { splitSentences } from '../lib/listeningRules';
import { phonemizeWords, type IpaAccent, type WordIpa } from '../lib/sentenceIpa';
import { addRecentRead, loadRecentReads, removeRecentRead, saveRecentReads, type RecentRead } from '../lib/readAloudRecents';
import { finishPlanTask } from '../hooks/useCourse';
import { scriptPath, speakingAddress, type SpeakingTab as Tab } from '../lib/speakingRoutes';

function hasSelection() {
  const sel = window.getSelection();
  return sel && sel.toString().trim().length >= 2;
}

/** Floating popup on text selection to read it aloud */
function SelectionSpeaker({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) {
  const intl = useIntl();
  const [popup, setPopup] = useState<{ x: number; y: number; text: string } | null>(null);
  const [state, setState] = useState<'idle' | 'done' | 'loading' | 'playing'>('idle');
  const mountedRef = useRef(true);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseUp = () => {
      requestAnimationFrame(() => {
        const sel = window.getSelection();
        const text = sel?.toString().trim();
        if (!text || text.length < 2) {
          if (state !== 'loading' && state !== 'playing') setPopup(null);
          return;
        }
        const range = sel!.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        setState('idle');
        setPopup({
          x: rect.left + rect.width / 2 - containerRect.left,
          y: rect.top - containerRect.top - 8,
          text,
        });
      });
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (popupRef.current?.contains(e.target as Node)) return;
      if (state !== 'loading' && state !== 'playing') {
        setPopup(null);
        setState('idle');
      }
    };

    container.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      container.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [containerRef, state]);

  const play = useCallback(async () => {
    if (!popup) return;
    stopSpeaking();
    setState('loading');
    try {
      await speakText(popup.text, {
        onStart: () => { if (mountedRef.current) setState('playing'); },
        onEnd: () => { if (mountedRef.current) setState(hasSelection() ? 'done' : 'idle'); },
      });
    } catch {
      if (mountedRef.current) setState(hasSelection() ? 'done' : 'idle');
    }
  }, [popup]);

  const stop = useCallback(() => {
    stopSpeaking();
    setState(hasSelection() ? 'done' : 'idle');
  }, []);

  if (!popup) return null;

  const isActive = state === 'loading' || state === 'playing';
  const isDone = state === 'done';

  return (
    <div
      ref={popupRef}
      className="absolute z-50 flex items-center rounded-lg shadow-lg border bg-bg-card border-border -translate-x-1/2 -translate-y-full"
      style={{ left: popup.x, top: popup.y }}
    >
      <button
        onClick={isActive ? stop : play}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 transition-all cursor-pointer ${
          isActive ? 'text-accent-cyan' : isDone ? 'text-accent-green hover:text-accent-cyan' : 'text-text-secondary hover:text-accent-cyan'
        } ${isActive || isDone ? 'rounded-l-lg' : 'rounded-lg'}`}
      >
        {state === 'loading' ? (
          <svg width="12" height="12" viewBox="0 0 24 24" className="animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2a10 10 0 0 1 10 10" />
          </svg>
        ) : state === 'playing' ? (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <rect x="0" y="0" width="10" height="10" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
        )}
        <span className="text-xs font-medium">
          {intl.formatMessage({ id: state === 'playing' ? 'speaking.stop' : state === 'loading' ? 'speaking.loading' : 'speaking.listen' })}
        </span>
      </button>
      {(isActive || isDone) && (
        <button
          onClick={play}
          className="flex items-center gap-1 px-2 py-1.5 rounded-r-lg border-l border-border text-text-muted hover:text-accent-green transition-all cursor-pointer"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          <span className="text-[11px] font-medium"><FormattedMessage id="speaking.repeat" /></span>
        </button>
      )}
    </div>
  );
}

/* ─── Speaker-specific read-aloud button (IELTS + dialogues) ─── */
export function ReadAloudVoice({ text, voice, tone, voiceLabel }: {
  text: string;
  voice: string;
  tone: 'orange' | 'cyan';
  voiceLabel: string;
}) {
  const intl = useIntl();
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; stopSpeaking(); };
  }, []);

  useEffect(() => { stopSpeaking(); setState('idle'); }, [text]);

  const speak = useCallback(async () => {
    if (state === 'loading' || state === 'playing') {
      stopSpeaking();
      setState('idle');
      return;
    }
    setState('loading');
    try {
      await speakText(text, {
        voice,
        onStart: () => { if (mountedRef.current) setState('playing'); },
        onEnd: () => { if (mountedRef.current) setState('idle'); },
      });
    } catch { /* ignore */ } finally {
      if (mountedRef.current) setState('idle');
    }
  }, [text, state, voice]);

  const colorClass = tone === 'orange'
    ? { active: 'bg-accent-orange/10 text-accent-orange border-accent-orange/20', loading: 'bg-accent-orange/5 text-accent-orange/60 border-accent-orange/10', idle: 'bg-bg-tertiary text-text-muted border-border hover:text-accent-orange hover:border-accent-orange/30' }
    : { active: 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20', loading: 'bg-accent-cyan/5 text-accent-cyan/60 border-accent-cyan/10', idle: 'bg-bg-tertiary text-text-muted border-border hover:text-accent-cyan hover:border-accent-cyan/30' };

  return (
    <button
      onClick={speak}
      className={`w-7 h-7 rounded-md flex items-center justify-center border transition-all cursor-pointer ${
        state === 'playing' ? colorClass.active : state === 'loading' ? colorClass.loading : colorClass.idle
      }`}
      title={intl.formatMessage({ id: state === 'playing' ? 'speaking.stopVoice' : 'speaking.listenVoice' }, { voice: voiceLabel })}
    >
      {state === 'loading' ? (
        <svg width="12" height="12" viewBox="0 0 24 24" className="animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 2a10 10 0 0 1 10 10" />
        </svg>
      ) : state === 'playing' ? (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <rect x="0" y="0" width="10" height="10" rx="1" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </button>
  );
}

/* ─── Play a multi-voice conversation line by line ───────────── */
export function PlaySequence({ lines, tone = 'cyan' }: {
  lines: { text: string; voice: string }[];
  tone?: 'green' | 'cyan';
}) {
  const intl = useIntl();
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [currentIndex, setCurrentIndex] = useState(-1);
  const mountedRef = useRef(true);
  const cancelledRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; stopSpeaking(); };
  }, []);

  useEffect(() => {
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(() => preloadTts(), { timeout: 3000 });
      return () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(() => preloadTts(), 3000);
      return () => clearTimeout(id);
    }
  }, []);

  const playAll = useCallback(async () => {
    if (state === 'loading' || state === 'playing') {
      stopSpeaking();
      cancelledRef.current = true;
      setState('idle');
      setCurrentIndex(-1);
      return;
    }

    cancelledRef.current = false;
    setState('loading');

    for (let i = 0; i < lines.length; i++) {
      if (cancelledRef.current || !mountedRef.current) break;
      const line = lines[i];
      if (mountedRef.current) setCurrentIndex(i);
      await new Promise<void>((resolve) => {
        speakText(line.text, {
          voice: line.voice,
          onStart: () => { if (mountedRef.current && i === 0) setState('playing'); },
          onEnd: () => resolve(),
        }).catch(() => resolve());
      });
    }

    if (mountedRef.current) { setState('idle'); setCurrentIndex(-1); }
  }, [state, lines]);

  return (
    <div className="flex items-center gap-2">
      {state === 'playing' && currentIndex >= 0 && (
        <span className="text-[10px] text-text-muted">{currentIndex + 1}/{lines.length}</span>
      )}
      <button
        onClick={playAll}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border transition-all cursor-pointer text-xs font-medium ${
          tone === 'green'
            ? state === 'playing'
              ? 'bg-accent-green/10 text-accent-green border-accent-green/20'
              : state === 'loading'
                ? 'bg-accent-green/5 text-accent-green/60 border-accent-green/10'
                : 'bg-bg-tertiary text-text-muted border-border hover:text-accent-green hover:border-accent-green/30'
            : state === 'playing'
              ? 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20'
              : state === 'loading'
                ? 'bg-accent-cyan/5 text-accent-cyan/60 border-accent-cyan/10'
                : 'bg-bg-tertiary text-text-muted border-border hover:text-accent-cyan hover:border-accent-cyan/30'
        }`}
        title={intl.formatMessage({ id: state === 'playing' ? 'speaking.stopConversation' : 'speaking.playConversationTitle' })}
      >
        {state === 'loading' ? (
          <svg width="12" height="12" viewBox="0 0 24 24" className="animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2a10 10 0 0 1 10 10" />
          </svg>
        ) : state === 'playing' ? (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <rect x="0" y="0" width="10" height="10" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        )}
        {intl.formatMessage({ id: state === 'playing' ? 'speaking.stop' : state === 'loading' ? 'speaking.loading' : 'speaking.playAll' })}
      </button>
    </div>
  );
}

/* ─── Tab: Read Aloud — paste your own text, pick a voice, practice ── */
const MAX_READ_TEXT = 4000;
const READ_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

// IPA under each sentence, US or UK, or none. Kept on this device so the
// reader opens the way it was left.
type IpaChoice = 'off' | IpaAccent;
const IPA_KEY = 'voca.readAloud.ipa';
function loadIpaChoice(): IpaChoice {
  try {
    const v = localStorage.getItem(IPA_KEY);
    return v === 'us' || v === 'uk' ? v : 'off';
  } catch { return 'off'; }
}

/** Each sentence's words with their IPA, filled in top to bottom as eSpeak
 *  gets to them — the first lines show while a long text is still being
 *  worked through. */
function useSentenceIpa(sentences: string[], accent: IpaChoice): (WordIpa[] | null)[] {
  // Tagged with what it was made for, so a new text or accent reads as empty
  // straight away instead of showing the old transcription.
  const [got, setGot] = useState<{ for: string[]; accent: IpaChoice; ipa: (WordIpa[] | null)[] }>(
    { for: [], accent: 'off', ipa: [] },
  );
  useEffect(() => {
    if (accent === 'off' || !sentences.length) return;
    let alive = true;
    void (async () => {
      const out: (WordIpa[] | null)[] = [];
      for (const s of sentences) {
        out.push(await phonemizeWords(s, accent).catch(() => null));
        if (!alive) return;
        setGot({ for: sentences, accent, ipa: [...out] });
      }
    })();
    return () => { alive = false; };
  }, [sentences, accent]);
  return got.for === sentences && got.accent === accent ? got.ipa : [];
}

// Paste, then Read aloud turns the box into the text itself, played the way
// a podcast script is: one sentence at a time (a whole paragraph sent as one
// read waited for all of it to be voiced before a sound came out), the
// sentence being said lit up, a tap on any sentence plays just that one, and
// Play carries on from where it stopped.
export function ReadAloudTab() {
  const intl = useIntl();
  const { engine, speed, setSpeed } = useTtsSettings();
  const voices = engine === 'piper' ? PIPER_VOICES : KOKORO_VOICES;
  const [text, setText] = useState('');
  const [voice, setVoice] = useState(voices[0].id);
  const [reading, setReading] = useState(false);

  // The voice list depends on the engine chosen in Settings — if it changes
  // out from under this tab, fall back to that engine's first voice rather
  // than keep a picked id that no longer belongs to either list.
  useEffect(() => {
    if (!voices.some((v) => v.id === voice)) setVoice(voices[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine]);

  // Paragraphs kept for layout, sentences numbered across all of them —
  // splitSentences cuts at newlines first, so the two agree.
  const paragraphs = useMemo(() => {
    if (!reading) return [];
    let n = 0;
    return text.split(/\n+/).map(splitSentences).filter((p) => p.length)
      .map((p) => p.map((s) => ({ text: s, i: n++ })));
  }, [text, reading]);
  const lines = useMemo<ScriptLine[]>(
    () => paragraphs.flat().map((s) => ({ speaker: 'a', text: s.text, voice })),
    [paragraphs, voice],
  );

  const [ipaChoice, setIpaChoice] = useState<IpaChoice>(loadIpaChoice);
  const pickIpa = (v: string) => {
    const next = v as IpaChoice;
    setIpaChoice(next);
    try { localStorage.setItem(IPA_KEY, next); } catch { /* private mode */ }
  };
  const sentenceTexts = useMemo(() => paragraphs.flat().map((s) => s.text), [paragraphs]);
  const ipa = useSentenceIpa(sentenceTexts, ipaChoice);
  const showIpa = ipaChoice !== 'off';
  const ipaPicker = (
    <Selector
      value={ipaChoice}
      options={[
        { value: 'off', label: intl.formatMessage({ id: 'speaking.ipaOff' }) },
        { value: 'us', label: 'IPA · US' },
        { value: 'uk', label: 'IPA · UK' },
      ]}
      onChange={pickIpa}
      ariaLabel={intl.formatMessage({ id: 'speaking.ipa' })}
    />
  );

  // Where Play starts: the sentence playing, or the one it stopped on.
  const [at, setAt] = useState(0);
  const player = useScriptPlayer(lines, null, () => { setAt(0); finishPlanTask('read-aloud'); });
  if (player.index >= 0 && player.index !== at) setAt(player.index);

  // A new voice is a new script, which stops the player; pick up again in
  // that voice from the same sentence.
  const resumeRef = useRef(false);
  useEffect(() => {
    if (resumeRef.current) { resumeRef.current = false; void player.playFrom(at); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines]);
  // Each voice in the menu has a recorded sample to listen to first. A sample
  // pauses the reading; it picks up again when the menu closes, in whichever
  // voice was chosen.
  const sample = useVoiceSample(engine === 'piper' ? 'piper' : 'kokoro');
  const pausedForSampleRef = useRef(false);
  const listen = (v: string) => {
    if (player.running) { pausedForSampleRef.current = true; player.stop(); }
    sample.toggle(v);
  };
  const pickVoice = (v: string) => {
    sample.stop();
    resumeRef.current = player.running || pausedForSampleRef.current;
    pausedForSampleRef.current = false;
    setVoice(v);
  };
  const closeVoiceMenu = () => {
    sample.stop();
    if (pausedForSampleRef.current) { pausedForSampleRef.current = false; void player.playFrom(at); }
  };
  // Speed is the app-wide reading speed (Settings shows the same one), read
  // as each sentence starts — so say the current sentence again at the new
  // speed rather than finish it at the old one.
  const pickSpeed = (v: string) => {
    setSpeed(parseFloat(v));
    if (player.running) void player.playFrom(at);
  };
  const speeds = READ_SPEEDS.includes(speed) ? READ_SPEEDS : [...READ_SPEEDS, speed].sort((a, b) => a - b);
  const speedPicker = (
    <Selector
      value={String(speed)}
      options={speeds.map((v) => ({ value: String(v), label: `${v}×` }))}
      onChange={pickSpeed}
      ariaLabel={intl.formatMessage({ id: 'speaking.speed' })}
    />
  );

  // The reader's own address is the deep link below, so the open text can be
  // copied from the address bar, bookmarked, or refreshed back into. Replace,
  // not push: Back would otherwise leave the URL and the reader disagreeing.
  const [searchParams, setSearchParams] = useSearchParams();
  // Texts read before, so one can be opened again without pasting it.
  const [recents, setRecents] = useState<RecentRead[]>(loadRecentReads);
  const keepRecents = (next: RecentRead[]) => { setRecents(next); saveRecentReads(next); };
  const start = (from = text, play = true) => {
    if (!from.trim()) return;
    setAt(0);
    setReading(true);
    resumeRef.current = play;
    keepRecents(addRecentRead(loadRecentReads(), from));
    setSearchParams({ text: from, autoAnswer: 'true' }, { replace: true });
  };

  // ── Deep link: ?text=…&autoAnswer=true ── the same shape as Improve
  // Writing's, so a bookmarklet or share action can send text here to be
  // read. With autoAnswer it opens the reader, whose address it stays (see
  // start); text alone only fills the box, and is stripped once read.
  // A page opened cold from outside may not play sound until it's tapped,
  // and a refused clip ends at once — the run would race through every
  // sentence in silence — so without a tap on this page yet, it opens the
  // reader paused and Play starts it.
  useEffect(() => {
    const urlText = searchParams.get('text');
    if (urlText === null) return;
    const seeded = urlText.slice(0, MAX_READ_TEXT);
    setText(seeded);
    if (searchParams.get('autoAnswer') === 'true') {
      start(seeded, navigator.userActivation?.hasBeenActive ?? false);
    } else {
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const edit = () => {
    player.stop();
    setReading(false);
    setSearchParams({}, { replace: true });
  };
  // Pause holds the sentence where it is; Play carries on mid-sentence.
  const toggle = () => {
    if (player.paused) player.unpause();
    else if (player.running) player.pause();
    else void player.playFrom(at);
  };
  const playing = player.running && !player.paused;

  const copy = async () => {
    if (!text.trim()) return;
    await navigator.clipboard.writeText(text);
    toast.success(intl.formatMessage({ id: 'speaking.copied' }));
  };

  // A link that opens this text in the reader — the deep link above.
  const shareLink = async () => {
    if (!text.trim()) return;
    const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
    const url = new URL(`${window.location.origin}${base}/speaking/read`);
    url.searchParams.set('text', text);
    url.searchParams.set('autoAnswer', 'true');
    try {
      await navigator.clipboard.writeText(url.toString());
      toast.success(intl.formatMessage({ id: 'speaking.linkCopied' }));
    } catch {
      toast.error(intl.formatMessage({ id: 'speaking.couldNotCopyLink' }));
    }
  };

  const shareButton = (
    <button
      onClick={shareLink}
      disabled={!text.trim()}
      title={intl.formatMessage({ id: 'speaking.shareLinkTitle' })}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-bg-tertiary text-text-secondary hover:text-text-primary disabled:opacity-50 transition-all cursor-pointer"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
      <FormattedMessage id="speaking.shareLink" />
    </button>
  );

  const copyButton = (
    <button
      onClick={copy}
      disabled={!text.trim()}
      title={intl.formatMessage({ id: 'speaking.copyText' })}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-bg-tertiary text-text-secondary hover:text-text-primary disabled:opacity-50 transition-all cursor-pointer"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      <FormattedMessage id="speaking.copy" />
    </button>
  );

  const voicePicker = engine === 'native' || engine === 'cloud' ? (
    <span className="text-xs text-text-muted">
      <FormattedMessage id={engine === 'cloud' ? 'speaking.cloudVoiceHint' : 'speaking.deviceVoiceHint'} />
    </span>
  ) : (
    <Selector
      value={voice}
      options={voices.map((v) => ({ value: v.id, label: `${v.name} · ${v.accent} ${v.gender}` }))}
      onChange={pickVoice}
      onClose={closeVoiceMenu}
      ariaLabel={intl.formatMessage({ id: 'speaking.voice' })}
      align="right"
      optionAction={(o) => {
        const on = sample.playing === o.value;
        const name = voices.find((v) => v.id === o.value)?.name ?? o.label;
        const label = intl.formatMessage({ id: on ? 'speaking.stopVoice' : 'speaking.listenVoice' }, { voice: name });
        return (
          <button
            type="button"
            onClick={() => listen(o.value)}
            title={label}
            aria-label={label}
            className={`shrink-0 w-8 h-8 mr-0.5 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              on ? 'bg-accent-orange text-bg-primary' : 'text-text-muted hover:bg-bg-tertiary hover:text-accent-orange'
            }`}
          >
            <Icon icon={on ? 'lucide:square' : 'lucide:play'} className="text-sm" />
          </button>
        );
      }}
    />
  );

  if (reading) {
    const playLabel = intl.formatMessage({ id: playing ? 'speaking.pause' : 'speaking.play' });
    return (
      <div>
        <div className="rounded-xl border-2 border-border bg-bg-card mb-4">
          <div className="px-4 py-3 flex flex-wrap items-center gap-3 border-b border-border">
            <button
              onClick={toggle}
              title={playLabel}
              aria-label={playLabel}
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer ${
                playing
                  ? 'bg-accent-orange/10 text-accent-orange border-accent-orange/30'
                  : 'bg-accent-orange text-bg-primary border-accent-orange hover:bg-accent-orange/90'
              }`}
            >
              {player.status === 'loading' && !player.paused ? (
                <svg width="16" height="16" viewBox="0 0 24 24" className="animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
              ) : playing ? (
                <svg width="14" height="14" viewBox="0 0 10 10" fill="currentColor"><rect x="1" y="0.5" width="3" height="9" rx="0.8" /><rect x="6" y="0.5" width="3" height="9" rx="0.8" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 10 10" fill="currentColor"><path d="M2 0.5v9l7.5-4.5z" /></svg>
              )}
            </button>
            <span className="text-xs tabular-nums text-text-muted">{Math.min(at + 1, lines.length)} / {lines.length}</span>
            <span className="flex-1" />
            {ipaPicker}
            {speedPicker}
            {voicePicker}
          </div>
          <div className="px-4 py-4 space-y-3 text-lg sm:text-xl text-text-secondary leading-relaxed">
            {paragraphs.map((para) => (
              <p key={para[0].i}>
                {para.map(({ text: sentence, i }) => (
                  <span
                    key={i}
                    role="button"
                    tabIndex={0}
                    onClick={() => { setAt(i); void player.playLine(i); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { setAt(i); void player.playLine(i); } }}
                    className={`cursor-pointer rounded px-0.5 transition-colors ${showIpa ? 'inline-flex flex-wrap items-start gap-x-2.5 gap-y-1 py-1 mr-2 ' : ''}${
                      player.index === i
                        ? 'bg-accent-orange/15 text-text-primary'
                        : !player.running && i === at
                          // Under the IPA an underline would run beneath both rows.
                          ? showIpa
                            ? 'bg-accent-orange/5 hover:text-text-primary'
                            : 'underline decoration-accent-orange/40 decoration-2 underline-offset-4 hover:text-text-primary'
                          : 'hover:text-text-primary'
                    }`}
                  >
                    {showIpa ? (
                      // Each word over its own IPA, so the two line up however
                      // the line wraps. Plain words until the IPA is ready.
                      (ipa[i] ?? sentence.split(/\s+/).filter(Boolean).map((word) => ({ word, ipa: '' }))).map((w, k) => (
                        <span key={k} className="inline-flex flex-col items-center">
                          <span>{w.word}</span>
                          <span className="font-ipa font-normal text-sm sm:text-base text-accent-cyan/90 leading-tight min-h-[1em]">
                            {w.ipa || (i < ipa.length ? '' : '·')}
                          </span>
                        </span>
                      ))
                    ) : <>{sentence}{' '}</>}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={edit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-bg-tertiary text-text-secondary hover:text-text-primary transition-all cursor-pointer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            <FormattedMessage id="speaking.editText" />
          </button>
          {copyButton}
          {shareButton}
          <span className="text-xs text-text-muted"><FormattedMessage id="speaking.tapSentenceHint" /></span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs text-text-muted mb-3">
        <FormattedMessage id="speaking.readAloudHint" />
      </p>

      <div className="rounded-xl border-2 border-border bg-bg-card p-4 mb-4">
        <TextareaAutosize
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_READ_TEXT))}
          placeholder={intl.formatMessage({ id: 'speaking.readAloudPlaceholder' })}
          minRows={4}
          rows={4}
          maxRows={16}
          className="w-full bg-transparent border-2 border-border rounded-xl px-4 py-3.5 text-base text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-orange/60 resize-none leading-relaxed"
        />
        <div className="flex items-center justify-between mt-2.5">
          <span className="text-xs text-text-muted">{text.length}/{MAX_READ_TEXT}</span>
          <div className="flex items-center gap-2">
            {copyButton}
            {shareButton}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => start()}
          disabled={!text.trim()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-accent-orange text-bg-primary border-accent-orange hover:bg-accent-orange/90"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <FormattedMessage id="speaking.readAloud" />
        </button>
      </div>

      {recents.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-wide text-text-muted mb-2">
            <FormattedMessage id="speaking.recentReads" />
          </h3>
          <ul className="space-y-2">
            {recents.map((r) => (
              <li key={r.text} className="group flex items-start gap-2 rounded-xl border-2 border-border bg-bg-card hover:border-accent-orange/40 transition-colors">
                <button
                  type="button"
                  onClick={() => { setText(r.text); start(r.text); }}
                  title={intl.formatMessage({ id: 'speaking.readAgain' })}
                  className="flex-1 min-w-0 text-left px-4 py-3 cursor-pointer"
                >
                  <span className="block text-sm text-text-secondary group-hover:text-text-primary line-clamp-2 whitespace-pre-line">{r.text}</span>
                  <span className="block text-[11px] text-text-muted mt-1">
                    {intl.formatDate(r.at, { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => keepRecents(removeRecentRead(recents, r.text))}
                  title={intl.formatMessage({ id: 'speaking.removeRecent' })}
                  aria-label={intl.formatMessage({ id: 'speaking.removeRecent' })}
                  className="shrink-0 m-2 w-7 h-7 rounded-md flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary cursor-pointer"
                >
                  <Icon icon="lucide:x" className="text-sm" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */
// Sub-page metadata — just enough to resolve `?tab=` and label the
// breadcrumb. Navigation between them is src/lib/navSections.ts, shown as
// tabs by SectionTabs.
const tabs: { key: Tab; labelId: string }[] = [
  { key: 'conversation', labelId: 'speaking.tabShortConversation' },
  { key: 'dialogue', labelId: 'speaking.tabDailyDialogue' },
  { key: 'ielts', labelId: 'speaking.tabIelts' },
  { key: 'read', labelId: 'speaking.readAloud' },
  { key: 'video', labelId: 'speaking.tabVideo' },
];

/** An address with no sub-page (`/speaking?tab=ielts`, the old shape) — sent to
 *  the equivalent path, keeping any other query params. */
export function SpeakingLegacyRedirect() {
  const [searchParams] = useSearchParams();
  const { pathname, search } = speakingAddress(undefined, undefined, searchParams);
  return <Navigate to={{ pathname, search }} replace />;
}

// Which sub-page this is — picked from the section's tab strip (SectionTabs).
// Anything but a proper address is canonicalized on load, so the tab strip's
// own active-link check (an exact path match) always agrees with what's showing.
function useSpeakingTab(): { tab: Tab; id?: string } {
  const { tab: rawTab, id } = useParams<{ tab: string; id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { tab, pathname, search } = speakingAddress(rawTab, id, searchParams);
  const wrong = rawTab !== tab || (id !== undefined && !pathname.endsWith(`/${encodeURIComponent(id)}`)) || search !== searchParams.toString();
  useEffect(() => {
    if (wrong) navigate({ pathname, search }, { replace: true });
  }, [wrong, pathname, search, navigate]);
  return { tab, id };
}

export function EnglishSpeakingPage() {
  const { tab: activeTab, id: scriptId } = useSpeakingTab();
  const activeMeta = tabs.find((t) => t.key === activeTab)!;
  const contentRef = useRef<HTMLDivElement>(null);
  // An open video adds its title to the trail, and its tab's name becomes the
  // way back to the list of videos.
  const [videoTitle, setVideoTitle] = useState<string | null>(null);
  const deeper = activeTab === 'video' && videoTitle !== null;
  return (
<div className="max-w-page mx-auto px-4 py-8 relative" ref={contentRef}>
      <SelectionSpeaker containerRef={contentRef} />

      {/* An open video carries its own title; the trail above it just leads back. */}
      {deeper ? (
        <nav className="flex items-center gap-1.5 mb-1 text-sm min-w-0">
          <Link to="/speaking/conversation" className="font-medium text-text-muted hover:text-text-secondary transition-colors">
            <FormattedMessage id="speaking.speak" />
          </Link>
          <span className="text-text-muted/50">/</span>
          <Link to="/speaking/video" className="font-medium text-text-muted hover:text-text-secondary transition-colors">
            <FormattedMessage id={activeMeta.labelId} />
          </Link>
        </nav>
      ) : (
        <h1 className="flex items-center gap-1.5 mb-6 text-base min-w-0">
          <Link to="/speaking/conversation" className="font-medium text-text-muted hover:text-text-secondary transition-colors">
            <FormattedMessage id="speaking.speak" />
          </Link>
          <span className="text-text-muted/50">/</span>
          {/* With a conversation open, its page's name leads back to the list. */}
          {scriptId && (activeTab === 'ielts' || activeTab === 'dialogue') ? (
            <Link to={scriptPath(activeTab)} className="font-bold text-text-primary hover:text-accent-cyan transition-colors">
              <FormattedMessage id={activeMeta.labelId} />
            </Link>
          ) : (
            <span className="font-bold text-text-primary"><FormattedMessage id={activeMeta.labelId} /></span>
          )}
        </h1>
      )}

      {activeTab === 'conversation' && <ShortConversationTab />}
      {activeTab === 'dialogue' && <DailyDialogueTab />}
      {activeTab === 'ielts' && <IeltsSpeakingTab />}
      {activeTab === 'read' && <ReadAloudTab />}
      {activeTab === 'video' && <VideoShadowTab onTitle={setVideoTitle} />}
    </div>
  );
}
