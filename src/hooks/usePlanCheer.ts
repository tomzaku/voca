// The moment a plan task is finished, for whatever cheers it: the app's
// TaskDoneCard, the world's WorldCheer and the new-tab widget's WidgetCheer. Two sources:
//   - today's words, watched here: once a day, as the count crosses the goal
//   - every other task, which its page reports through useCourse.finishTask
// Each mounted surface consumes the cheer; the app, the world and the widget
// are never on screen together, so they never compete for one.

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { t } from '../i18n';
import { playWin } from '../lib/sfx';
import { useCourse } from './useCourse';
import { countReviewedOn, useDailyGoal } from './useDailyGoal';
import { useVocabularyStore } from './useVocabulary';
import { localDateString } from './useStreak';

/** The day the words goal was last celebrated, so a reload doesn't cheer again. */
const GOAL_MET_KEY = 'voca.goalMetDay';

export type Finished = { kind: 'words'; goal: number } | { kind: 'task'; key: string };

export function usePlanCheer(): [Finished | null, () => void] {
  const [finished, setFinished] = useState<Finished | null>(null);

  // Subscriptions, not effects on rendered values: both are events — an
  // answer given, a session reported — and a store callback is where they land.
  useEffect(() => {
    const wordsNow = () => countReviewedOn(useVocabularyStore.getState().progress, localDateString());
    let before = wordsNow();
    const offWords = useVocabularyStore.subscribe(() => {
      const words = wordsNow();
      const prev = before;
      before = words;
      const goal = useDailyGoal.getState().goal;
      // A jump of more than a couple is progress arriving from another device at
      // sign-in, not an answer given just now — nothing to celebrate here.
      if (prev >= goal || words < goal || words - prev > 2) return;
      const today = localDateString();
      try {
        if (localStorage.getItem(GOAL_MET_KEY) === today) return;
        localStorage.setItem(GOAL_MET_KEY, today);
      } catch { /* private mode: celebrate anyway */ }
      setFinished({ kind: 'words', goal });
    });
    const offTasks = useCourse.subscribe((s) => {
      if (!s.cheer) return;
      const key = s.cheer;
      s.clearCheer();
      setFinished({ kind: 'task', key });
    });
    return () => { offWords(); offTasks(); };
  }, []);

  const close = useCallback(() => setFinished(null), []);
  return [finished, close];
}

/** The cheer for a card that places it in today's plan (the app's, the
 *  world's): plays the win. Without a course there's no plan to place it in,
 *  so the words goal gets a plain toast and the card gets nothing — unless
 *  the card has something to say about the words alone (`wordsAlone`). */
export function usePlanCheerCard(wordsAlone = false): [Finished | null, () => void] {
  const [finished, close] = usePlanCheer();
  const hasCourse = useCourse((s) => !!s.course);
  useEffect(() => {
    if (!finished) return;
    playWin();
    if (hasCourse || (wordsAlone && finished.kind === 'words')) return;
    if (finished.kind === 'words') toast.success(t('flashcard.goalMet', { goal: finished.goal }), { icon: '🎯', duration: 4000 });
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);
  return [hasCourse || (wordsAlone && finished?.kind === 'words') ? finished : null, close];
}
