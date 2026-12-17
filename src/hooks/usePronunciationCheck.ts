import { scorePronunciation } from '../lib/pronunciation';
import { useCourse } from './useCourse';
import { useScoredTake } from './useScoredTake';

export type { CheckPhase } from './useScoredTake';

/** A single word is well under this; it's the stop for a forgotten tap. */
const MAX_MS = 4000;

/**
 * One try at a word, scored sound by sound against its IPA (every accent given).
 * A good enough try at `word` counts towards the plan's say-words task.
 */
export function usePronunciationCheck(ipas: string[], word?: string) {
  return useScoredTake(async (blob, onProgress) => {
    const result = await scorePronunciation(blob, ipas, onProgress);
    if (result && word) useCourse.getState().recordSaid(word, result.score);
    return result;
  }, MAX_MS);
}
