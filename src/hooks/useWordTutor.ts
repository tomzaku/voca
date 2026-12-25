import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { callAiAction } from '../lib/aiProviders';
import { warm } from '../lib/api';
import type { VocabularyWord } from '../types';

// `error` bubbles are app text in the UI language, not part of the tutoring
// exchange — they're shown but never sent back to the AI or read aloud.
export interface TutorMessage { role: 'ai' | 'user'; text: string; error?: boolean }

export const TUTOR_TURNS = 3;

/** The tutor bolds the word in markdown; the bubbles highlight it themselves. */
const plain = (text: string) => text.replace(/\*\*/g, '').trim();

/**
 * A short chat with the AI tutor about one word: it asks, you write a sentence,
 * it corrects, three times over. Starts on mount. Shared by the card's "Learn
 * with AI" and the world's word practice. `onReady` runs whenever it's the
 * learner's turn to type.
 */
export function useWordTutor(wordData: VocabularyWord, onReady?: (first: boolean) => void) {
  const intl = useIntl();
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  /** 0 until the tutor has started — and still 0 if it never did. */
  const [turn, setTurn] = useState(0);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (started) return;
    setStarted(true);  
    setLoading(true);
    warm('/ai-tutor-reply');

    callAiAction('tutor_start', { word: wordData.word, definition: wordData.definition })
      .then((r) => { setMessages([{ role: 'ai', text: plain(r) }]); setTurn(1); })
      .catch(() => { setMessages([{ role: 'ai', text: intl.formatMessage({ id: 'quiz.wordTest.startFailed' }), error: true }]); setDone(true); })
      .finally(() => { setLoading(false); onReady?.(true); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, wordData]);

  const send = () => {
    const text = input.trim();
    if (!text || loading) return;
    const updated: TutorMessage[] = [...messages, { role: 'user', text }];
    setMessages(updated);
    setInput('');
    setLoading(true);

    const isLast = turn >= TUTOR_TURNS;
    const history = updated.filter((m) => !m.error).map((m) => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }));

    callAiAction('tutor_reply', { word: wordData.word, definition: wordData.definition, history, isLast })
      .then((r) => {
        setMessages([...updated, { role: 'ai', text: plain(r) }]);
        if (isLast) setDone(true); else setTurn((t) => t + 1);
      })
      .catch(() => setMessages([...updated, { role: 'ai', text: intl.formatMessage({ id: 'quiz.wordTest.somethingWrong' }), error: true }]))
      .finally(() => { setLoading(false); onReady?.(false); });
  };

  return { messages, input, setInput, loading, turn, done, send };
}
