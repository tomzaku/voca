import { antikythera } from './ielts/reading/antikythera';
import { beaver } from './ielts/reading/beaver';
import { bees } from './ielts/reading/bees';
import { bicycle } from './ielts/reading/bicycle';
import { boredom } from './ielts/reading/boredom';
import { chocolate } from './ielts/reading/chocolate';
import { choice } from './ielts/reading/choice';
import { commons } from './ielts/reading/commons';
import { concrete } from './ielts/reading/concrete';
import { container } from './ielts/reading/container';
import { coral } from './ielts/reading/coral';
import { eel } from './ielts/reading/eel';
import { farms } from './ielts/reading/farms';
import { forger } from './ielts/reading/forger';
import { forgetting } from './ielts/reading/forgetting';
import { handwashing } from './ielts/reading/handwashing';
import { hans } from './ielts/reading/hans';
import { heat } from './ielts/reading/heat';
import { invention } from './ielts/reading/invention';
import { languages } from './ielts/reading/languages';
import { lift } from './ielts/reading/lift';
import { lighthouse } from './ielts/reading/lighthouse';
import { maps } from './ielts/reading/maps';
import { pencil } from './ielts/reading/pencil';
import { penguin } from './ielts/reading/penguin';
import { placebo } from './ielts/reading/placebo';
import { potato } from './ielts/reading/potato';
import { qwerty } from './ielts/reading/qwerty';
import { sleep } from './ielts/reading/sleep';
import { tambora } from './ielts/reading/tambora';
import { tea } from './ielts/reading/tea';
import { time } from './ielts/reading/time';
import type { ReadingPassage } from './ielts/reading/types';

// IELTS Academic Reading: passages written for Voca, with the test's own kinds
// of question. Static content in the bundle, like the other IELTS banks. Easier
// ones first, as the test has them.

export type { ReadingGroup, ReadingKind, ReadingPassage, ReadingQuestion } from './ielts/reading/types';

export const readingPassages: ReadingPassage[] = [
  bicycle, beaver, potato, eel, chocolate, lighthouse,
  bees, pencil, penguin, tea, tambora,

  heat, container, time, concrete, qwerty, coral,
  sleep, farms, antikythera, lift, handwashing,

  forgetting, maps, choice, languages, placebo, forger,
  hans, commons, invention, boredom,
];
