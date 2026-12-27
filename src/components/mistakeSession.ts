import { useCallback, useEffect, useRef, useState } from 'react';
import { finishPlanTask } from '../hooks/useCourse';
import type { Drill } from '../../supabase/functions/_shared/mistakeDrills.ts';
import { drillsFor, usePreparedDrills } from '../hooks/useMistakeDrills';
import { useMistakes } from '../hooks/useMistakes';
import { MISTAKES_KEY } from '../lib/course';
import { drillAt, mistakeKey, PER_SESSION, saidPhrase, wrotePhrase, type Mistake } from '../lib/mistakes';
import { useAnswerRecorder } from './AnswerRecorder';
import { LINE_SILENCE } from '../hooks/useVoiceRecorder';

// A round of practising your own mistakes, without its looks: which ones come
// up, what counts as right, and when today's plan is ticked. The My mistakes
// page and the world's Quốc Học both play it.

export interface Asked {
  /** The one picked from the list. */
  only?: string;
  /** Come from a result: the ones just made, before any older ones due. */
  newest?: boolean;
}

export interface MistakeTurn {
  mistake: Mistake;
  /** What to put right: theirs, or a new sentence with the same slip. */
  ask: Drill;
  /** Whether `ask` is a new sentence. */
  fresh: boolean;
  /** Times right so far, as it is now rather than when dealt. */
  step: number;
  /** The first try, or a look at the answer: what counts. */
  onFirst: (right: boolean) => void;
  onDismiss: () => void;
  onNext: () => void;
}

export type MistakeSession =
  /** `none`: nothing to practise, or every one of them was dismissed. */
  | { at: 'loading' } | { at: 'none' }
  | { at: 'card'; index: number; cards: Mistake[]; turn: MistakeTurn }
  /** `more`: how many are still due, and `again` deals them. */
  | { at: 'done'; right: number; total: number; more: number; again: () => void };

/** As asked; otherwise what's due, or older ones again. */
export function useMistakeSession({ only, newest }: Asked = {}): MistakeSession {
  const { kept, due, waiting, next, synced, answer, dismiss } = useMistakes();
  const deal = () => {
    const one = kept.find((m) => mistakeKey(m) === only);
    if (one) return [one];
    return newest && due.length ? [...due].sort((a, b) => b.at - a.at).slice(0, PER_SESSION) : next;
  };
  // Dealt once: answering one moves it out of `due`, which would shuffle the rest.
  const [cards, setCards] = useState<Mistake[] | null>(null);
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  /** Whether today's plan asked for this. */
  const [planned, setPlanned] = useState(false);
  // For this round if they come in time, or else the next.
  usePreparedDrills(cards);
  /** The card showing and its sentence: picked as it comes up, or answering it, or new ones arriving, would swap it. */
  const [face, setFace] = useState<{ card: Mistake; drill?: Drill } | null>(null);
  // With nothing due here, another device's may still be on their way.
  if (!cards && kept.length && (synced || due.length || only)) {
    setCards(deal());
    setPlanned(waiting.length > 0);
  }

  if (!cards) return { at: synced ? 'none' : 'loading' };
  if (!cards.length) return { at: 'none' };
  const card = cards[index];
  if (!card) {
    const again = () => { setCards(due.slice(0, PER_SESSION)); setIndex(0); setRight(0); };
    return { at: 'done', right, total: cards.length, more: Math.min(due.length, PER_SESSION), again };
  }
  if (face?.card !== card) setFace({ card, drill: drillAt(card.step, drillsFor(card)) });
  const drill = face?.card === card ? face.drill : undefined;
  // The plan's task is a round of the ones waiting; one picked out, or new ones, only count once none are left.
  const finish = () => {
    const left = waiting.some((m) => mistakeKey(m) !== mistakeKey(card));
    if (planned && index + 1 >= cards.length && (!left || (!only && !newest))) finishPlanTask(MISTAKES_KEY);
  };
  return {
    at: 'card', index, cards,
    turn: {
      mistake: card,
      ask: drill ?? card,
      fresh: !!drill,
      step: (kept.find((m) => mistakeKey(m) === mistakeKey(card)) ?? card).step,
      onFirst: (ok) => { answer(card, ok); if (ok) setRight((n) => n + 1); },
      onDismiss: () => { finish(); dismiss(card); setCards(cards.filter((x) => x !== card)); },
      onNext: () => { finish(); setIndex((n) => n + 1); },
    },
  };
}

/** Only the first try counts: getting it right after reading it isn't remembering it. */
function useFirstTry(onFirst: (right: boolean) => void) {
  const counted = useRef(false);
  const latest = useRef(onFirst);
  useEffect(() => { latest.current = onFirst; });
  return useCallback((ok: boolean) => { if (!counted.current) { counted.current = true; latest.current(ok); } }, []);
}

/** Saying it right. `shown`: the answer may be seen now. */
export function useSpokenTry({ ask, onFirst }: Pick<MistakeTurn, 'ask' | 'onFirst'>) {
  const [peeked, setPeeked] = useState(false);
  const rec = useAnswerRecorder(undefined, ask.better, { stopOnSilence: LINE_SILENCE });
  const { heard } = rec;
  const right = !!heard && saidPhrase(ask.better, heard);
  const [tried, setTried] = useState(false);
  if (heard && !tried) setTried(true);
  const count = useFirstTry(onFirst);
  useEffect(() => { if (heard) count(right); }, [heard, right, count]);
  return {
    rec, right,
    shown: peeked || tried,
    noMic: rec.phase === 'unsupported' || rec.phase === 'denied',
    peek: () => { setPeeked(true); count(false); },
    /** With no mic to hear them, their word is taken for it. */
    saidIt: () => { count(true); setTried(true); },
  };
}

/** Typing it right. */
export function useWrittenTry({ ask, onFirst }: Pick<MistakeTurn, 'ask' | 'onFirst'>) {
  const [text, setText] = useState('');
  const [typed, setTyped] = useState<string | null>(null);
  const [peeked, setPeeked] = useState(false);
  const count = useFirstTry(onFirst);
  return {
    text, setText, typed,
    right: typed !== null && wrotePhrase(ask.better, typed),
    shown: peeked || typed !== null,
    peek: () => { setPeeked(true); count(false); },
    check: (e: React.FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      setTyped(text);
      count(wrotePhrase(ask.better, text));
    },
  };
}
