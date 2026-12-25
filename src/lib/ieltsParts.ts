// The three parts of IELTS Speaking: their names, what each asks for, and the
// colours that tell them apart across the Speak page and the mock test.

import type { IeltsConversation } from '../data/englishIelts';

type Part = IeltsConversation['part'];

export const IELTS_PARTS: Part[] = ['Part 1', 'Part 2', 'Part 3'];

// Spelled out in full — Tailwind only keeps classes it finds as whole strings.
export const PART_META: Record<Part, { nameId: string; blurbId: string; aimId: string; chip: string; dot: string }> = {
  'Part 1': {
    nameId: 'speaking.ieltsPart1Name',
    blurbId: 'speaking.ieltsPart1Blurb',
    aimId: 'speaking.ieltsPart1Aim',
    chip: 'text-accent-green bg-accent-green/10 border-accent-green/20',
    dot: 'bg-accent-green',
  },
  'Part 2': {
    nameId: 'speaking.ieltsPart2Name',
    blurbId: 'speaking.ieltsPart2Blurb',
    aimId: 'speaking.ieltsPart2Aim',
    chip: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
    dot: 'bg-accent-orange',
  },
  'Part 3': {
    nameId: 'speaking.ieltsPart3Name',
    blurbId: 'speaking.ieltsPart3Blurb',
    aimId: 'speaking.ieltsPart3Aim',
    chip: 'text-accent-red bg-accent-red/10 border-accent-red/20',
    dot: 'bg-accent-red',
  },
};
