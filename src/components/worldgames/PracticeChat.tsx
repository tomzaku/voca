import { useEffect, useRef } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { TUTOR_TURNS, useWordTutor } from '../../hooks/useWordTutor';
import type { VocabularyWord } from '../../types';
import { PixelButton, PixelLoader } from './pixel';
import { PxHighlight } from './PracticeTalk';

/** The card's short chat with the AI tutor (useWordTutor), in the world's dress. */
export function PracticeChat({ word, active }: { word: VocabularyWord; active: boolean }) {
  const intl = useIntl();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { messages, input, setInput, loading, turn, done, send } = useWordTutor(word, (first) => {
    // Not for the opening question: on a phone the keyboard would cover it.
    if (!first) setTimeout(() => inputRef.current?.focus(), 100);
  });

  useEffect(() => {
    const list = listRef.current;
    if (active && list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages, loading, active]);

  return (
    <div className="space-y-3">
      <div ref={listRef} className="space-y-2 max-h-[34vh] overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <p
            key={i}
            className={`px-notch px-3 py-2 text-[15px] leading-snug whitespace-pre-wrap ${m.role === 'user' ? 'ml-6 sm:ml-10 bg-[#16393b]' : 'mr-6 sm:mr-10 bg-[#2a221c]'} ${m.error ? 'text-[var(--px-bad)]' : ''}`}
            style={{ boxShadow: 'inset 0 0 0 2px var(--px-ink)' }}
          >
            {m.error ? m.text : <PxHighlight text={m.text} word={word.word} />}
          </p>
        ))}
        {loading && <PixelLoader label={<FormattedMessage id="world.practiceChat" />} />}
      </div>
      {done ? (
        // `turn` is still 0 when the tutor never started; that isn't a finish.
        turn > 0 && <p className="px-title text-[var(--px-good)]"><FormattedMessage id="quiz.wordTest.complete" /></p>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); send(); }}>
          <p className="px-title !text-[12px] text-[var(--px-muted)] mb-1.5">
            <FormattedMessage id="quiz.wordTest.turn" values={{ turn: Math.max(turn, 1), total: TUTOR_TURNS }} />
          </p>
          <div className="px-inset px-notch p-1.5 flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={intl.formatMessage({ id: 'quiz.wordTest.typeAnswer' })}
              aria-label={intl.formatMessage({ id: 'quiz.wordTest.typeAnswer' })}
              className="flex-1 min-w-0 bg-transparent px-2 py-1.5 text-[17px] font-semibold text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none"
            />
            <PixelButton type="submit" tone="gold" disabled={!input.trim() || loading}><FormattedMessage id="quiz.wordTest.send" /></PixelButton>
          </div>
        </form>
      )}
    </div>
  );
}
