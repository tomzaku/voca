import { useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { SentenceScoreState } from '../../hooks/useSentenceScore';
import type { SentenceScore, SentenceWord } from '../../lib/phonemeScore';
import { MAX_SENTENCE_SECONDS } from '../../lib/pronunciation';
import { Coaching, ScoreRing, SpelledResult } from './parts';
import { lettersFor } from '../../lib/spellSounds';
import { TEXT, VERDICT_ID, tone } from './styles';

// A spoken sentence, scored: the score ring and how much of it was said, then
// the sentence itself with every word tinted by how it came out. Tap a word
// for its sounds and the coaching for the weakest one — it opens on the
// weakest word, since that's the one worth fixing first.
//
// Renders nothing on a device that doesn't score (state 'off') or before a try.

const WORD: Record<SentenceWord['status'], string> = {
  good: 'text-text-primary hover:bg-accent-green/10',
  close: 'text-accent-orange bg-accent-orange/10 hover:bg-accent-orange/20',
  wrong: 'text-accent-red bg-accent-red/10 hover:bg-accent-red/20 font-bold',
};

export function SentenceScorePanel({ state, onHearWord, className = '', folded = false }: {
  state: SentenceScoreState;
  /** Say one word on its own. */
  onHearWord: (word: string) => void;
  className?: string;
  /** Starts as one line with the score, where it's not the main thing on the page; a tap opens it. */
  folded?: boolean;
}) {
  const [open, setOpen] = useState(!folded);
  if (state.status === 'off' || state.status === 'idle') return null;
  const folds = folded && state.status === 'done';
  const title = (
    <>
      <Icon icon="lucide:audio-waveform" width={14} className="text-accent-cyan" />
      <FormattedMessage id="pron.sentenceTitle" />
    </>
  );
  return (
    <div className={`animate-fade-in ${className}`}>
      {folds ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`-my-2 w-full min-h-11 flex items-center gap-1.5 text-xs font-semibold text-text-primary cursor-pointer ${open ? 'mb-1' : ''}`}
        >
          {title}
          {!open && <span className={`ml-1 text-base font-extrabold tabular-nums ${TEXT[tone(state.result.score)]}`}>{state.result.score}</span>}
          <Icon icon={open ? 'lucide:chevron-up' : 'lucide:chevron-down'} width={16} className="ml-auto text-text-muted" />
        </button>
      ) : (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-text-primary mb-2">{title}</p>
      )}
      {state.status === 'working' ? (
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
          {state.progress !== null && state.progress < 100
            ? <FormattedMessage id="pron.downloading" values={{ pct: Math.round(state.progress) }} />
            : <FormattedMessage id="pron.checking" />}
        </div>
      ) : state.status === 'too-long' ? (
        <p className="text-xs text-text-muted"><FormattedMessage id="pron.tooLong" values={{ seconds: MAX_SENTENCE_SECONDS }} /></p>
      ) : state.status === 'empty' ? (
        <p className="text-xs text-text-muted"><FormattedMessage id="pron.nothingHeard" /></p>
      ) : state.status === 'error' ? (
        <p className="text-xs text-accent-red"><FormattedMessage id="pron.error" /></p>
      ) : folds && !open ? null : (
        <Result key={state.result.heard} result={state.result} onHearWord={onHearWord} />
      )}
    </div>
  );
}

/** Keyed by result upstream, so a new try opens on its own weakest word. */
function Result({ result, onHearWord }: { result: SentenceScore; onHearWord: (word: string) => void }) {
  const intl = useIntl();
  const scored = result.words.map((w, i) => [w, i] as const).filter(([w]) => w.phones.length);
  const weakest = scored.reduce<readonly [SentenceWord, number] | null>((m, x) => (!m || x[0].score < m[0].score ? x : m), null);
  const [picked, setPicked] = useState<number | null>(weakest && weakest[0].status !== 'good' ? weakest[1] : null);
  const word = picked !== null ? result.words[picked] : null;
  const pick = (i: number) => setPicked(i);

  return (
    <>
      <div className="flex items-center gap-4">
        <ScoreRing score={result.score} />
        <div className="min-w-0">
          <p className={`font-display font-extrabold text-lg leading-tight ${TEXT[tone(result.score)]}`}>
            <FormattedMessage id={VERDICT_ID[tone(result.score)]} />
          </p>
          <p className="text-xs text-text-muted mt-0.5">
            <FormattedMessage id="pron.completeness" values={{ pct: result.completeness }} />
            {' · '}
            <FormattedMessage id="pron.tapWord" />
          </p>
        </div>
      </div>

      <p className="mt-3 text-[15px] leading-loose">
        {result.words.map((w, i) => (
          <span key={i}>
            {w.phones.length ? (
              <button
                onClick={() => pick(i)}
                title={intl.formatMessage({ id: w.missing ? 'pron.wordMissing' : 'pron.wordScore' }, { score: w.score })}
                className={`rounded px-0.5 -mx-0.5 transition-colors cursor-pointer ${WORD[w.status]} ${w.missing ? 'line-through decoration-2' : ''} ${picked === i ? 'ring-2 ring-accent-cyan' : ''}`}
              >
                {w.text}
              </button>
            ) : (
              <span className="text-text-muted">{w.text}</span>
            )}{' '}
          </span>
        ))}
      </p>

      {word && <WordSounds key={picked} word={word} onHearWord={onHearWord} className="mt-3" />}
    </>
  );
}

/**
 * One scored word, sound by sound: hear it, see which sound slipped, and the
 * coaching for it. Opens on the weakest sound when one went wrong. Key it by
 * word so a new pick starts on its own weakest sound.
 */
export function WordSounds({ word, onHearWord, className = '' }: {
  word: SentenceWord;
  onHearWord: (word: string) => void;
  className?: string;
}) {
  const intl = useIntl();
  const [phoneIdx, setPhoneIdx] = useState<number | null>(null);
  const weakPhone = word.phones.reduce((w, p, i) => (p.score < word.phones[w].score ? i : w), 0);
  const phone = word.phones.length ? word.phones[phoneIdx ?? weakPhone] : null;
  const showPhone = !!phone && (phoneIdx !== null || phone.status !== 'good');
  /** The word as written, without the sentence's punctuation. */
  const bare = word.text.replace(/[^\p{L}\p{N}'’-]/gu, '');
  return (
    <div className={`rounded-xl border border-border bg-bg-tertiary/50 p-3 animate-fade-in ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="font-display font-bold text-text-primary">{bare}</span>
        <span className={`text-xs font-bold ${TEXT[word.status]}`}>{word.score}</span>
        <button
          onClick={() => onHearWord(bare)}
          className="ml-auto w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-accent-cyan hover:bg-bg-hover/60 cursor-pointer"
          aria-label={intl.formatMessage({ id: 'pron.hearIt' })}
          title={intl.formatMessage({ id: 'pron.hearIt' })}
        >
          <Icon icon="lucide:volume-2" width={15} />
        </button>
      </div>
      <SpelledResult
        word={bare}
        phones={word.phones}
        active={showPhone ? word.phones.indexOf(phone!) : null}
        onPick={setPhoneIdx}
      />
      {showPhone && (
        <Coaching key={phone!.ipa + word.phones.indexOf(phone!)} phone={phone!} word={bare} letters={lettersFor(bare, word.phones.map((p) => p.ipa), word.phones.indexOf(phone!))} />
      )}
    </div>
  );
}
