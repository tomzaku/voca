// Where each of the learning plan's tasks is done in the world: the activity
// (./activities/) that plays it. The plan itself is the app's — the same
// course, tasks and ticks (src/lib/course.ts, useCourse) — so the world only
// has to say where to walk. A task key with no entry here can't be opened
// from the plan; planTasks.test.ts keeps the two in step.

export const PLAN_ACTIVITY: Record<string, string> = {
  podcast: 'podcast',
  conversation: 'speak',
  grammar: 'grammar',
  dictation: 'dictation',
  dialogue: 'dialogue',
  'improve-writing': 'improve',
  'ielts-listening': 'ielts-listening',
  'ielts-speaking': 'ielts-speaking',
  'ielts-writing': 'ielts-writing',
  comprehension: 'comprehension',
  'read-aloud': 'read-aloud',
  shadowing: 'shadow',
  // Said from the word card, which the archive's desk shows.
  'say-words': 'learn',
};

/** The day's new words are learnt at the archive. */
export const WORDS_ACTIVITY = 'learn';
/** The words line's key among the plan's items — not a task key. */
export const WORDS_KEY = 'words';
