import { useMemo, useState } from 'react';
import { playSelect } from '../lib/sfx';
import { PHASES, buildPhase, goesOn, recommendLevel } from '../lib/levelTest';

export interface LevelResult {
  collectionId: string;
  label: string;
}

/**
 * The "tap the words you know" level test, headless: three rounds sampled
 * once per run, simple → everyday → advanced. Doing well in a round unlocks
 * the next, harder one; otherwise the test ends and recommends the deepest
 * level the learner mostly knows (lib/levelTest). The onboarding and
 * Find-my-level picker and the world's climb up Ngự Bình both run on this.
 *
 * It never says whether another round is coming: that would tell a learner
 * trying their luck whether the taps they just made were believed.
 */
export function useLevelTest(onDone: (result: LevelResult) => void) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const phases = useMemo(() => PHASES.map(buildPhase), []);
  const [known, setKnown] = useState<Set<string>>(new Set());

  const words = phases[phaseIdx];
  const phase = PHASES[phaseIdx];
  const lastPhase = phaseIdx === PHASES.length - 1;

  const toggle = (word: string) => {
    playSelect();
    setKnown((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word); else next.add(word);
      return next;
    });
  };

  const submit = () => {
    if (!lastPhase && goesOn(words, known)) setPhaseIdx((i) => i + 1);
    // Only the rounds actually shown count toward the recommendation.
    else onDone(recommendLevel(phases.slice(0, phaseIdx + 1).flat(), known));
  };

  return { phase, phaseIdx, phaseCount: PHASES.length, words, known, lastPhase, toggle, submit };
}
