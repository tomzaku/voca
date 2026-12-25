import { beaver } from './ielts/reading/beaver';
import { bicycle } from './ielts/reading/bicycle';
import { container } from './ielts/reading/container';
import { forgetting } from './ielts/reading/forgetting';
import { heat } from './ielts/reading/heat';
import { maps } from './ielts/reading/maps';
import type { ReadingPassage } from './ielts/reading/types';

// IELTS Academic Reading: passages written for Voca, with the test's own kinds
// of question. Static content in the bundle, like the other IELTS banks. Easier
// ones first, as the test has them.

export type { ReadingGroup, ReadingKind, ReadingPassage, ReadingQuestion } from './ielts/reading/types';

export const readingPassages: ReadingPassage[] = [bicycle, beaver, heat, container, forgetting, maps];
