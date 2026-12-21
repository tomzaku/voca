import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { FormattedMessage, useIntl } from 'react-intl';
import { comprehensionClips, dictationSentences } from '../../data/englishListening';
import { gradeDictation, scoreAnswers, type DictationGrade } from '../../lib/listeningRules';
import { shuffle } from '../../lib/learnRules';
import { speakText, stopSpeaking } from '../../lib/tts';
import { playCorrect, playSelect, playWrong } from '../../lib/sfx';
import { HudCenter, HudSlot, HudTop, PixelButton, PixelChip } from './pixel';
import { MediaBar } from './pixel/MediaBar';
import { ChatAnswers, ChatCaption, ChatReply, KeeperChat } from './KeeperChat';

// The Listening building — Duyệt Thị Đường, the royal theatre. Two of the
// Listen page's drills, on the same sentences and clips and graded by the
// same rules (lib/listeningRules): Dictation, where Ông Sáu says a
// sentence and you type it, and Comprehension, where a clip plays and its
// questions sit on hotkeys 1–4. Switch between them in the top bar. Both
// are a chat with the keeper (KeeperChat): the clip is theirs, the answer yours.

export type Mode = 'dictation' | 'comprehension';

export function DragonBoat({ initialMode = 'dictation' }: { initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [score, setScore] = useState<ReactNode>(null);

  useEffect(() => () => stopSpeaking(), []);

  const switchTo = (m: Mode) => { stopSpeaking(); setScore(null); setMode(m); };

  const top = (
    <HudTop>
      <div className="flex items-center gap-2">
        <PixelChip on={mode === 'dictation'} onClick={() => switchTo('dictation')}>
          <FormattedMessage id="listening.tabDictation" />
        </PixelChip>
        <PixelChip on={mode === 'comprehension'} onClick={() => switchTo('comprehension')}>
          <FormattedMessage id="listening.tabComprehension" />
        </PixelChip>
        <span className="flex-1" />
        {score && <span className="px-num text-[18px] text-[var(--px-gold)]">{score}</span>}
      </div>
    </HudTop>
  );

  return (
    <>
      {top}
      {mode === 'dictation' ? <Dictation onScore={setScore} /> : <Comprehension onScore={setScore} />}
    </>
  );
}

/** Play/stop for a line of speech, tracking whether it's playing. */
function useSpeech() {
  // Loading (the voice is being fetched or synthesised) is kept apart from
  // speaking, so the media bar's estimate starts when the voice does.
  type State = 'idle' | 'loading' | 'speaking';
  const [state, setState] = useState<State>('idle');
  // Heard to the end (not stopped): the media bar fills up.
  const [finished, setFinished] = useState(false);
  // Which play this is: a stopped one finishing late mustn't reset the next.
  const run = useRef(0);
  const stop = () => { run.current++; stopSpeaking(); setState('idle'); };
  const toggle = (text: string) => {
    if (state !== 'idle') { stop(); return; }
    const mine = ++run.current;
    const set = (s: State) => { if (run.current === mine) setState(s); };
    setState('loading');
    setFinished(false);
    void speakText(text, { onStart: () => set('speaking'), onEnd: () => { if (run.current === mine) setFinished(true); set('idle'); } })
      .catch(() => {})
      .finally(() => set('idle'));
  };
  return { playing: state !== 'idle', loading: state === 'loading', finished, toggle, stop };
}

// ── Dictation ──
function Dictation({ onScore }: { onScore: (n: ReactNode) => void }) {
  const intl = useIntl();
  const order = useMemo(() => shuffle(dictationSentences), []);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [grade, setGrade] = useState<DictationGrade | null>(null);
  const [showTyped, setShowTyped] = useState(false);
  const [tally, setTally] = useState({ passed: 0, attempted: 0 });
  const speech = useSpeech();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const current = order[index % order.length];

  // Ông Sáu says each new sentence as it comes up.
  useEffect(() => {
    speech.toggle(current.text);
    inputRef.current?.focus();
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const check = () => {
    if (!typed.trim() || grade) return;
    speech.stop();
    const g = gradeDictation(current.text, typed);
    setGrade(g);
    (g.passed ? playCorrect : playWrong)();
    const next = { passed: tally.passed + (g.passed ? 1 : 0), attempted: tally.attempted + 1 };
    setTally(next);
    onScore(intl.formatMessage({ id: 'world.boatPassed' }, next));
  };
  const next = () => {
    playSelect();
    setTyped('');
    setGrade(null);
    setShowTyped(false);
    setIndex((i) => i + 1);
  };

  return (
    <KeeperChat
      key={current.id}
      skill="listening"
      caption={<ChatCaption label={<FormattedMessage id="world.boatSays" />} aside={`${current.level} · ${current.topic}`} />}
      shows={(
        <>
          <MediaBar
            playing={speech.playing}
            loading={speech.loading}
            onToggle={() => speech.toggle(current.text)}
            progress={{ kind: 'estimate', text: current.text, done: speech.finished }}
            hotkey={false}
          />
          {grade && <p className="mt-3 text-[17px] leading-snug">{current.text}</p>}
        </>
      )}
      reply={(
        <ChatReply>
        {/* Once graded, the input gives way to the result: the graded words,
            or — on the toggle — what was typed in their place. Only Next is
            left to press. */}
        {grade && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className={`px-title ${grade.passed ? 'text-[var(--px-good)]' : 'text-[var(--px-bad)]'}`}>
                <FormattedMessage id="listening.wordAccuracy" values={{ accuracy: grade.accuracy / 100 }} />
              </p>
              <PixelChip on={showTyped} onClick={() => setShowTyped((v) => !v)}>
                <FormattedMessage id={showTyped ? 'listening.showAnswer' : 'listening.youTyped'} />
              </PixelChip>
            </div>
            {showTyped ? (
              <p className="px-inset px-notch px-3 py-2.5 text-[18px] font-bold leading-snug whitespace-pre-wrap break-words text-[var(--px-text)]">{typed}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {grade.words.map((w, i) => (
                  <button
                    key={i}
                    onClick={() => void speakText(w.word)}
                    className="px-notch px-2 py-0.5 text-[15px] font-bold cursor-pointer hover:brightness-125"
                    style={{
                      background: w.ok ? '#1f4a25' : '#4d1a16',
                      boxShadow: `inset 0 0 0 2px var(--px-ink), inset 0 0 0 3px ${w.ok ? 'var(--px-good)' : 'var(--px-bad)'}`,
                    }}
                  >
                    {w.word}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {grade ? (
          <div className="flex justify-end">
            <PixelButton tone="red" autoFocus onClick={next}>
              <FormattedMessage id="flashcard.next" /> <span className="max-sm:hidden">↵</span>
            </PixelButton>
          </div>
        ) : (
          <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); check(); }}>
            {/* Grows a line at a time so the whole sentence stays in view.
                Enter checks; Shift+Enter breaks the line. */}
            <TextareaAutosize
              ref={inputRef}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  check();
                }
              }}
              placeholder={intl.formatMessage({ id: 'listening.typeWhatYouHear' })}
              minRows={1}
              maxRows={8}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="px-inset px-notch flex-1 min-w-0 px-3 py-2.5 text-[18px] font-bold leading-snug text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none resize-none break-words"
            />
            <PixelButton type="submit" tone="jade" disabled={!typed.trim()}>
              <FormattedMessage id="listening.check" />
            </PixelButton>
          </form>
        )}
        </ChatReply>
      )}
    />
  );
}

// ── Comprehension ──
function Comprehension({ onScore }: { onScore: (n: ReactNode) => void }) {
  const intl = useIntl();
  const order = useMemo(() => shuffle(comprehensionClips), []);
  const [index, setIndex] = useState(0);
  const clip = order[index % order.length];
  const [answers, setAnswers] = useState<(number | null)[]>(() => clip.questions.map(() => null));
  const [q, setQ] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [transcript, setTranscript] = useState(false);
  const speech = useSpeech();
  const done = q >= clip.questions.length;
  const question = clip.questions[q];

  useEffect(() => () => stopSpeaking(), []);

  const pick = (i: number) => {
    if (picked !== null || done) return;
    playSelect();
    setPicked(i);
    (i === question.correctIndex ? playCorrect : playWrong)();
    const nextAnswers = answers.map((a, k) => (k === q ? i : a));
    setAnswers(nextAnswers);
    // Let the right/wrong show before the next question.
    setTimeout(() => {
      setPicked(null);
      setQ((n) => n + 1);
      if (q + 1 >= clip.questions.length) {
        speech.stop();
        onScore(intl.formatMessage({ id: 'listening.scoreCorrect' }, { score: scoreAnswers(clip.questions, nextAnswers), total: clip.questions.length }));
      }
    }, 900);
  };

  const nextClip = () => {
    const c = order[(index + 1) % order.length];
    speech.stop();
    setIndex((i) => i + 1);
    setAnswers(c.questions.map(() => null));
    setQ(0);
    setTranscript(false);
  };

  // Answers on hotkeys 1–4; Enter for the next clip at the end.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done && e.key === 'Enter') { e.preventDefault(); nextClip(); return; }
      const n = Number(e.key) - 1;
      if (!done && question && n >= 0 && n < question.options.length) { e.preventDefault(); pick(n); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const player = (
    <MediaBar
      playing={speech.playing}
      loading={speech.loading}
      onToggle={() => speech.toggle(clip.script)}
      progress={{ kind: 'estimate', text: clip.script, done: speech.finished }}
      hotkey={false}
    />
  );

  if (done) {
    const score = scoreAnswers(clip.questions, answers);
    return (
      <HudCenter wide>
        <p className="px-title text-[var(--px-accent)]">{clip.title}</p>
        <p className={`px-num text-[40px] leading-none mt-2 ${score === clip.questions.length ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>
          {score} / {clip.questions.length}
        </p>
        <div className="mt-4">{player}</div>
        <div className="flex flex-wrap gap-2 mt-3">
          <PixelButton tone={transcript ? 'jade' : 'paper'} onClick={() => setTranscript((v) => !v)}>
            <FormattedMessage id={transcript ? 'listening.hideTranscript' : 'listening.showTranscript'} />
          </PixelButton>
        </div>
        {transcript && <p className="mt-3 text-[15px] leading-relaxed text-[var(--px-muted)]">{clip.script}</p>}
        <PixelButton tone="red" block className="mt-5" onClick={nextClip}>
          <FormattedMessage id="world.boatNextClip" /> <span className="max-sm:hidden">↵</span>
        </PixelButton>
      </HudCenter>
    );
  }

  return (
    <KeeperChat
      key={`${clip.id}-${q}`}
      skill="listening"
      caption={<ChatCaption label={clip.title} aside={`${q + 1} / ${clip.questions.length} · ${clip.level}`} />}
      line={question.question}
      shows={player}
      reply={(
        <ChatAnswers>
          {question.options.map((opt, i) => {
            const state = picked === null ? 'idle' : i === question.correctIndex ? 'good' : i === picked ? 'bad' : 'dim';
            return <HudSlot key={opt} hotkey={String(i + 1)} state={state} onClick={() => pick(i)}>{opt}</HudSlot>;
          })}
        </ChatAnswers>
      )}
    />
  );
}
