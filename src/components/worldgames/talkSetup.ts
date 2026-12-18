import { dialogues, type Dialogue } from '../../data/englishDialogues';

export type Role = 'a' | 'b';
/** The dialogue both players will read, and which part the host reads. */
export interface TalkSetup { id: string; hostRole: Role }
export type Script = { id: string; at: number };

export const other = (r: Role): Role => (r === 'a' ? 'b' : 'a');
export const byId = (id: unknown): Dialogue | undefined => dialogues.find((d) => d.id === id);
export const TOPICS = [...new Set(dialogues.map((d) => d.topic))];

const EASY = dialogues.filter((d) => d.level === 'Easy');
export const pickDialogue = () => EASY[Math.floor(Math.random() * EASY.length)].id;

export const parseSetup = (raw: unknown): TalkSetup | null => {
  const r = raw as { id?: unknown; hostRole?: unknown } | null;
  return r && byId(r.id) ? { id: String(r.id), hostRole: r.hostRole === 'b' ? 'b' : 'a' } : null;
};
