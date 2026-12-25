// Addresses inside Speak. Each sub-page has its own path, and in the three
// that are a list of scripts or questions, so does the one that's open:
//
//   /speaking/ielts            the list
//   /speaking/ielts/<id>       that conversation, open
//   /speaking/ielts/mock       a mock test (IeltsMockPage): `?from=<id>` for one conversation
//
// so the browser's Back goes from a conversation to its list, and a
// conversation can be reloaded, bookmarked or sent to someone.

export const SPEAKING_TABS = ['conversation', 'dialogue', 'ielts', 'read', 'video'] as const;
export type SpeakingTab = (typeof SPEAKING_TABS)[number];
export type ScriptTab = Extract<SpeakingTab, 'conversation' | 'dialogue' | 'ielts'>;

const isScriptTab = (tab: SpeakingTab): tab is ScriptTab => tab === 'conversation' || tab === 'dialogue' || tab === 'ielts';

export const scriptPath = (tab: ScriptTab, id?: string) => `/speaking/${tab}${id ? `/${encodeURIComponent(id)}` : ''}`;

/** A mock test on one conversation, or the whole test — `from` then only remembers
 *  which conversation it was reached from, to go back to. */
export const mockPath = ({ from, full }: { from: string; full?: boolean }) =>
  `/speaking/ielts/mock?${new URLSearchParams({ from, ...(full ? { full: '1' } : {}) })}`;

/**
 * The address a `/speaking…` URL should have, from its path pieces and query.
 * Old links keep working: `/speaking?tab=ielts`, `/speaking?text=…` (text sent
 * in with no tab is text to read aloud) and `/speaking/dialogue?d=<id>`.
 */
export function speakingAddress(rawTab: string | undefined, rawId: string | undefined, query: URLSearchParams): {
  tab: SpeakingTab; pathname: string; search: string;
} {
  const rest = new URLSearchParams(query);
  const wanted = rawTab ?? rest.get('tab');
  if (!rawTab) rest.delete('tab');
  const tab = SPEAKING_TABS.find((t) => t === wanted) ?? (rest.has('text') ? 'read' : 'conversation');
  let id = rawId;
  if (tab === 'dialogue' && rest.has('d')) {
    id ??= rest.get('d') || undefined;
    rest.delete('d');
  }
  return { tab, pathname: isScriptTab(tab) ? scriptPath(tab, id) : `/speaking/${tab}`, search: rest.toString() };
}

/** Every mistake the learner has made, to look back over. Not under Speak: it's for every skill. */
export const MISTAKES_PATH = '/mistakes';
/** A few of them, to say right. */
export const MISTAKES_PRACTICE_PATH = `${MISTAKES_PATH}/practice`;
