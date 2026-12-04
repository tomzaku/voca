import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { dictationSentences, type DictationSentence } from '../../data/englishListening';
import { useCourse } from '../../hooks/useCourse';
import { gradeDictation } from '../../lib/listeningRules';
import { playCorrect, playWrong } from '../../lib/sfx';
import { speakText, stopSpeaking } from '../../lib/tts';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

/** Sentences checked before today's dictation counts as done — the page keeps
 *  no record of a session, so the card sets its own small bar. */
export const DICTATION_SESSION = 3;

type Level = DictationSentence['level'];
const LEVEL_OF: Record<string, Level> = {
  A1: 'Beginner', A2: 'Beginner', B1: 'Intermediate', B2: 'Intermediate', C1: 'Advanced', C2: 'Advanced',
};

/** A sentence at `level` (any level when it has none), not the one just done. */
function pick(level: Level | undefined, not?: string): DictationSentence {
  const at = dictationSentences.filter((d) => (!level || d.level === level) && d.id !== not);
  const pool = at.length ? at : dictationSentences.filter((d) => d.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Dictation in the card: hear a sentence at the plan's level, type it, see
 * which words were right — graded by the same rules as the Listening page.
 */
export function WidgetDictation() {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, number>) => intl.formatMessage({ id }, values);
  const course = useCourse((s) => s.course);
  const level = course ? LEVEL_OF[course.level] : undefined;
  const tickPlan = usePlanTick('dictation');
  const [current, setCurrent] = useState(() => pick(level));
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [done, setDone] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const play = () => {
    if (playing) { stopSpeaking(); setPlaying(false); return; }
    setPlaying(true);
    void speakText(current.text, { onEnd: () => setPlaying(false) })
      .catch(() => {})
      .finally(() => setPlaying(false));
  };

  const grade = useMemo(() => gradeDictation(current.text, typed), [current, typed]);

  const check = () => {
    if (!typed.trim() || checked) return;
    stopSpeaking();
    setChecked(true);
    (grade.passed ? playCorrect : playWrong)();
    const n = done + 1;
    setDone(n);
    if (n === DICTATION_SESSION) tickPlan();
  };

  const next = () => {
    stopSpeaking();
    setPlaying(false);
    setTyped('');
    setChecked(false);
    setCurrent(pick(level, current.id));
  };

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={play}
          className={`flex items-center gap-1.5 px-3 py-1.5 ${glass.pill} ${playing ? '!bg-white/35' : ''}`}
        >
          <Icon icon={playing ? 'lucide:square' : 'lucide:volume-2'} width={14} />
          {t(playing ? 'listening.stop' : 'listening.play')}
        </button>
        <span className={glass.chip}>{current.level}</span>
        <span className="flex-1" />
        <span className="text-[11px] tabular-nums text-white/65" title={t('widget.dictation.sessionTitle', { goal: DICTATION_SESSION })}>
          {done >= DICTATION_SESSION
            ? <span className="flex items-center gap-1 text-accent-green"><Icon icon="lucide:circle-check" width={13} />{done}</span>
            : `${done}/${DICTATION_SESSION}`}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        <textarea
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (checked) next(); else check(); }
          }}
          disabled={checked}
          rows={2}
          placeholder={t('listening.typeWhatYouHear')}
          aria-label={t('listening.typeWhatYouHear')}
          className={`w-full px-2.5 py-1.5 resize-none bg-transparent outline-none text-[13px] leading-relaxed text-white placeholder:text-white/55 disabled:opacity-70 ${glass.field}`}
        />

        {checked && (
          <div className={`px-2.5 py-1.5 ${glass.field}`}>
            <p className={`text-[11px] font-semibold ${grade.passed ? 'text-accent-green' : 'text-white/70'}`}>
              {t('listening.wordAccuracy', { accuracy: grade.accuracy / 100 })}
            </p>
            {/* The sentence itself, each word marked — tap one to hear it. */}
            <p className="text-[13px] leading-relaxed">
              {grade.words.map(({ word, ok }, i) => (
                <span key={i}>
                  <button
                    type="button"
                    onClick={() => void speakText(word)}
                    className={`cursor-pointer rounded hover:bg-white/10 ${ok ? 'text-accent-green' : 'text-accent-red underline decoration-wavy'}`}
                  >
                    {word}
                  </button>{' '}
                </span>
              ))}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {checked ? (
          <button type="button" onClick={next} className={`px-3 py-1.5 ${glass.pill}`}>
            {t('widget.dictation.next')}
          </button>
        ) : (
          <button type="button" onClick={check} disabled={!typed.trim()} className={`px-3 py-1.5 disabled:opacity-50 ${glass.pill}`}>
            {t('listening.check')}
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={next} className={glass.tool} aria-label={t('widget.dictation.skip')} title={t('widget.dictation.skip')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>
    </div>
  );
}
