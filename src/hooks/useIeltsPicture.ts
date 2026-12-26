import { useMemo } from 'react';
import { ieltsPicture, mockReports } from '../lib/ieltsBand';
import type { IeltsResult } from '../lib/ieltsResults';
import { useIeltsResults } from './useIeltsResults';
import { useIeltsReadingProgress } from './useListeningProgress';

/** Where the learner stands in each skill, and the mock tests behind it. */
export function useIeltsPicture() {
  const { results, essays, synced } = useIeltsResults();
  const passages = useIeltsReadingProgress((s) => s.questions);
  return useMemo(() => {
    // Passages checked before results were kept have only their last score.
    const kept = new Set(results.flatMap((r) => (r.skill === 'reading' ? [r.itemId] : [])));
    const before = Object.entries(passages).flatMap(([itemId, p]): IeltsResult[] =>
      (p.score && p.practicedAt && !kept.has(itemId) ? [{ skill: 'reading', itemId, at: p.practicedAt, score: p.score }] : []));
    return { skills: ieltsPicture([...results, ...before], essays), mocks: mockReports(results), synced };
  }, [results, essays, passages, synced]);
}
