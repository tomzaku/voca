// A mock IELTS Speaking test, with no UI and no audio: which questions make one
// up, and the lines the examiner says between them. Built from the same
// bank as the Speak page's conversations; `useIeltsMock` runs it.

import type { IeltsConversation } from '../data/englishIelts';
import { part3After } from '../data/ielts/part3Links';
import { parseCueCard } from './speakingRules';

type Part = IeltsConversation['part'];

export interface MockQuestion {
  /** The question on the examiner's list; what's asked may be fitted to the last answer. */
  ask: string;
  /** Said before the question: the start of a part, or a change of subject. */
  intro?: string;
  /** Part 2's long turn: a minute to prepare, then up to two minutes. */
  card?: { task: string; points: string[] };
  /** Follows straight on from the last answer, so it can be fitted to it. */
  followsOn: boolean;
}

export interface MockSection {
  part: Part;
  /** Where the questions came from — ticked off when the part is done. */
  conversationIds: string[];
  questions: MockQuestion[];
}

/** What to test: one conversation, or (nothing set) the whole test. */
export interface MockChoice {
  from?: string;
}

/** Part 1 of a whole test covers two subjects, as the real one does. */
const FULL_PART1_TOPICS = 2;
const PART1_PER_TOPIC = 4;

// English whatever the app's language: it's the examiner talking.
const INTRO: Record<Part, string> = {
  'Part 1': "Let's begin. In this first part, I'd like to ask you some questions about yourself.",
  'Part 2': "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say.",
  'Part 3': "Now I'd like to discuss some more general questions with you.",
};
/** Part 3 after its own card. */
const FOLLOWS_CARD = "We've been talking about this topic, and now I'd like to discuss some more general questions related to it.";
const NEW_TOPIC = "Let's move on to another topic.";
/** Said when the minute to prepare is over. */
export const START_TALKING = 'All right? You can start speaking now.';

/** The longest an answer may run before the examiner moves on, in seconds. */
export const MOCK_MAX_SECONDS: Record<Part, number> = { 'Part 1': 60, 'Part 2': 120, 'Part 3': 100 };

const examinerLines = (c: IeltsConversation) => c.exchanges.filter((e) => e.role === 'examiner').map((e) => e.text);

function section(part: Part, conversations: IeltsConversation[], { perTopic = Infinity, opening = INTRO[part] }: { perTopic?: number; opening?: string } = {}): MockSection {
  const questions = conversations.flatMap((c, n) => examinerLines(c).slice(0, perTopic).map((text, i): MockQuestion => {
    const card = parseCueCard(text);
    const intro = i > 0 ? undefined : n > 0 ? NEW_TOPIC : opening;
    return {
      ask: card ? card.task : text,
      ...(intro ? { intro } : {}),
      ...(card ? { card: { task: card.task, points: card.points } } : {}),
      followsOn: i > 0,
    };
  }));
  return { part, conversationIds: conversations.map((c) => c.id), questions };
}

/**
 * The test for a choice. Conversations not yet practised come first, so a mock
 * asks something new while there's anything new to ask; `random` is a parameter
 * for the tests.
 */
export function buildMock(
  bank: IeltsConversation[], choice: MockChoice, practised: (id: string) => boolean = () => false, random: () => number = Math.random,
): MockSection[] {
  const from = choice.from ? bank.find((c) => c.id === choice.from) : undefined;
  if (from) return [section(from.part, [from])];

  // Something not yet practised, while the pool has any.
  const draw = (pool: IeltsConversation[]): IeltsConversation => {
    const fresh = pool.filter((c) => !practised(c.id));
    const of = fresh.length ? fresh : pool;
    return of[Math.min(of.length - 1, Math.floor(random() * of.length))];
  };
  const inPart = (part: Part) => bank.filter((c) => c.part === part);

  const interview: IeltsConversation[] = [];
  while (interview.length < FULL_PART1_TOPICS) {
    interview.push(draw(inPart('Part 1').filter((c) => !interview.some((d) => d.topic === c.topic))));
  }
  const card = draw(inPart('Part 2'));
  // Part 3 takes up the card's own subject, practised or not: a new discussion
  // about something else would be the wrong exam.
  const after = part3After(card.id);
  const following = bank.filter((c) => after.includes(c.id));
  const discussion = draw(following.length ? following : inPart('Part 3').filter((c) => c.topic === card.topic));

  return [section('Part 1', interview, { perTopic: PART1_PER_TOPIC }), section('Part 2', [card]), section('Part 3', [discussion], { opening: FOLLOWS_CARD })];
}

/** Roughly how long it takes, in minutes, with the examiner's own talking. */
export function mockMinutes(sections: MockSection[]): number {
  const seconds = sections.reduce((n, s) => n + s.questions.reduce((m, q) => m + (q.card ? 200 : s.part === 'Part 3' ? 60 : 35), 0), 0);
  return Math.max(2, Math.round(seconds / 60));
}
