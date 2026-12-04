import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import type { PracticeProgressStore } from '../../hooks/useListeningProgress';
import { isPracticed } from '../../hooks/useSpeakingProgress';
import { scoreAnswers } from '../../lib/listeningRules';
import { playCorrect, playWrong } from '../../lib/sfx';
import { preloadTts, speakText, stopSpeaking } from '../../lib/tts';
import { openInVoca } from './widgetBridge';
import type { QuizItem } from './pickQuizItem';
import { glass } from './widgetStyles';

// The card shape Comprehension and IELTS Listening share: one clip (or IELTS
// section) at a time — play it, answer its questions, check them all at once,
// as the Listen page does. Checking is what the page's bank records, so it is
// what counts here too.

export interface SpokenLine { text: string; voice?: string; speaker?: string }

/** Plays `lines` one after another, each in its own voice (PlaySequence's job, without its theme). */
function useLinesPlayer(lines: SpokenLine[]) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [at, setAt] = useState(-1);
  // Bumped by every stop, so a run that was stopped never touches state again.
  const run = useRef(0);
  useEffect(() => {
    const id = setTimeout(() => preloadTts(), 1500);
    const runs = run;
    return () => { clearTimeout(id); runs.current++; stopSpeaking(); };
  }, []);

  const stop = () => { run.current++; stopSpeaking(); setState('idle'); setAt(-1); };
  const play = async () => {
    const ticket = ++run.current;
    setState('loading');
    for (let i = 0; i < lines.length && run.current === ticket; i++) {
      setAt(i);
      await speakText(lines[i].text, {
        voice: lines[i].voice,
        onStart: () => { if (run.current === ticket) setState('playing'); },
      }).catch(() => undefined);
    }
    if (run.current === ticket) { setState('idle'); setAt(-1); }
  };
  return { state, at, toggle: () => (state === 'idle' ? void play() : stop()) };
}

export function ListeningQuiz({ item, store, meta, intro, lines, path, nextLabelId, onChecked, onNext }: {
  item: QuizItem;
  store: PracticeProgressStore;
  /** The line under the title: level or section, length, questions. */
  meta: ReactNode;
  intro?: string;
  lines: SpokenLine[];
  /** The Listen page's tab for this bank, for "Open in Voca". */
  path: string;
  nextLabelId: string;
  onChecked: () => void;
  onNext: () => void;
}) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const progress = store((s) => s.questions[item.id]);
  const markPracticed = store((s) => s.markPracticed);
  const done = isPracticed(progress);
  const player = useLinesPlayer(lines);
  const { questions } = item;
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const score = scoreAnswers(questions, answers);

  const check = () => {
    setChecked(true);
    (score === questions.length ? playCorrect : playWrong)();
    markPracticed(item.id, { correct: score, total: questions.length });
    onChecked();
  };

  const busy = player.state !== 'idle';
  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-start gap-1.5">
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={() => openInVoca(path)}
            className="block w-full text-left text-sm font-semibold leading-snug truncate hover:underline underline-offset-[3px] cursor-pointer"
          >
            {item.title}
          </button>
          <p className="flex flex-wrap items-center gap-x-1 text-[11px] text-white/65">
            {meta}
            {done && (
              <span className="flex items-center gap-0.5 text-accent-green">
                · <Icon icon="lucide:check" width={11} />
                {progress?.score ? `${progress.score.correct}/${progress.score.total}` : t('listening.statusAnswered')}
              </span>
            )}
          </p>
        </div>
        <button type="button" onClick={onNext} className={`shrink-0 ${glass.tool}`} aria-label={t(nextLabelId)} title={t(nextLabelId)}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={player.toggle} className={`flex items-center gap-1.5 px-3 py-1.5 ${glass.pill}`}>
          <Icon
            icon={player.state === 'loading' ? 'lucide:loader-circle' : busy ? 'lucide:square' : 'lucide:play'}
            width={14}
            className={player.state === 'loading' ? 'animate-spin' : ''}
          />
          {t(player.state === 'loading' ? 'listening.loading' : busy ? 'listening.stop' : 'listening.play')}
        </button>
        {busy && lines.length > 1 && player.at >= 0 && (
          <span className="text-[11px] tabular-nums text-white/65">
            {lines[player.at].speaker && `${lines[player.at].speaker} · `}{player.at + 1}/{lines.length}
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 pr-0.5">
        {intro && <p className="text-[12px] leading-snug text-white/65">{intro}</p>}
        {questions.map((q, qi) => (
          <div key={qi} className="flex flex-col gap-1">
            <p className="text-[13px] font-medium leading-snug">
              <span className="text-white/50 mr-1">{qi + 1}.</span>{q.question}
            </p>
            {q.options.map((opt, oi) => {
              const picked = answers[qi] === oi;
              const right = oi === q.correctIndex;
              const look = checked
                ? right ? 'border-accent-green/60 bg-accent-green/20'
                  : picked ? 'border-accent-red/60 bg-accent-red/20'
                    : 'border-white/10 text-white/50'
                : picked ? 'border-white/60 bg-white/20' : 'border-white/20 bg-white/[0.06] hover:bg-white/[0.12]';
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={checked}
                  aria-pressed={picked}
                  onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] border text-left text-[12px] leading-snug cursor-pointer disabled:cursor-default transition-colors ${look}`}
                >
                  {checked && (right || picked) && <Icon icon={right ? 'lucide:check' : 'lucide:x'} width={12} className="shrink-0" />}
                  {opt}
                </button>
              );
            })}
          </div>
        ))}

        <button type="button" onClick={() => setTranscript(!transcript)} aria-expanded={transcript} className={`self-start ${glass.link}`}>
          {t(transcript ? 'listening.hideTranscript' : 'listening.showTranscript')}
        </button>
        {transcript && (
          <div className={`px-2.5 py-1.5 flex flex-col gap-1 ${glass.field}`}>
            {lines.map((l, i) => (
              <p key={i} className={`text-[12px] leading-relaxed whitespace-pre-line ${player.at === i ? 'text-white' : 'text-white/75'}`}>
                {l.speaker && <span className="font-semibold text-white/60">{l.speaker}: </span>}
                {l.text}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {checked ? (
          <span className={`text-[13px] font-semibold ${score === questions.length ? 'text-accent-green' : ''}`}>
            {t('listening.scoreCorrect', { score, total: questions.length })}
          </span>
        ) : (
          <button
            type="button"
            onClick={check}
            disabled={answers.some((a) => a === null)}
            className={`px-3 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed ${glass.pill}`}
          >
            {t('listening.checkAnswers')}
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={() => openInVoca(path)} className={glass.link}>
          {t('widget.openWord')}
        </button>
      </div>
    </div>
  );
}
