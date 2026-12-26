import { mergeBank, PRACTICE_BANKS, toMark, type BankProgress, type PracticeBank, type PracticeMark } from '../lib/practice';
import { listPractice, savePractice } from '../lib/practiceApi';
import { safeLocalStorage } from '../lib/safeStorage';
import {
  useComprehensionProgress, useIeltsListeningProgress, useIeltsReadingProgress, useListeningProgress, type PracticeProgressStore,
} from './useListeningProgress';
import { useSpeakingProgress } from './useSpeakingProgress';

// Carries practised and saved items between this device and the account. The
// stores stay as they are, so a page doesn't know: it reads its own bank, and a
// change here goes out a moment later.

const STORES: Record<PracticeBank, PracticeProgressStore> = {
  speaking: useSpeakingProgress,
  podcast: useListeningProgress,
  comprehension: useComprehensionProgress,
  'ielts-listening': useIeltsListeningProgress,
  'ielts-reading': useIeltsReadingProgress,
};

type Banks = Record<PracticeBank, BankProgress>;
const banks = () => Object.fromEntries(PRACTICE_BANKS.map((b) => [b, STORES[b].getState().questions])) as Banks;

/* ─── Whose they are ─────────────────────────────────────────── */

// The stores hold one learner's practice at a time. On a shared computer the
// last one's is put aside when another signs in, so neither gets the other's.
const OWNER = 'voca-practice-owner';
interface Owner { user: string; aside: Record<string, Partial<Banks>> }

function readOwner(): Owner {
  try {
    const o = JSON.parse((safeLocalStorage.getItem(OWNER) as string | null) ?? 'null');
    if (typeof o?.user === 'string' && o.aside && typeof o.aside === 'object') return o;
  } catch { /* Unreadable is the same as none. */ }
  return { user: '', aside: {} };
}

/** Makes the stores `user`'s. What was done before anyone signed in goes to the first who does. */
function claim(user: string) {
  const owner = readOwner();
  if (owner.user === user) return;
  const aside = { ...owner.aside };
  if (owner.user) {
    const theirs = aside[user] ?? {};
    aside[owner.user] = banks();
    delete aside[user];
    put((b) => theirs[b] ?? {});
  }
  safeLocalStorage.setItem(OWNER, JSON.stringify({ user, aside } satisfies Owner));
}

/* ─── Sending ────────────────────────────────────────────────── */

let active: string | null = null;
let fromSync = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const waiting = new Map<string, PracticeMark>();

/** Writes the stores without sending it all back. */
function put(questions: (bank: PracticeBank) => BankProgress) {
  fromSync = true;
  try {
    for (const b of PRACTICE_BANKS) STORES[b].setState({ questions: questions(b) });
  } finally {
    fromSync = false;
  }
}

let watching = false;
function watch() {
  if (watching) return;
  watching = true;
  for (const bank of PRACTICE_BANKS) {
    STORES[bank].subscribe(({ questions }, before) => {
      if (fromSync || !active) return;
      for (const [id, p] of Object.entries(questions)) {
        if (p !== before.questions[id]) waiting.set(`${bank}:${id}`, toMark(bank, id, p));
      }
      if (!waiting.size) return;
      // A tap and its undo are one save.
      clearTimeout(timer);
      timer = setTimeout(() => {
        const marks = [...waiting.values()];
        waiting.clear();
        void savePractice(marks);
      }, 1500);
    });
  }
}

/** Signed out: what's done now stays here until someone signs in. */
export function stopPracticeSync() {
  active = null;
  clearTimeout(timer);
  waiting.clear();
}

let last = { user: '', at: 0 };

export async function syncPractice(user: string): Promise<void> {
  if (active !== user) {
    stopPracticeSync();
    claim(user);
    active = user;
  }
  watch();
  // Signing in is announced more than once.
  if (last.user === user && Date.now() - last.at < 60_000) return;
  last = { user, at: Date.now() };
  const server = await listPractice();
  if (!server) { last.at = 0; return; }
  // Someone else may have signed in during the wait.
  if (active !== user) return;
  const mine = banks(), now = Date.now();
  const merged = Object.fromEntries(PRACTICE_BANKS.map((b) => [b, mergeBank(b, mine[b], server, now)])) as Record<PracticeBank, ReturnType<typeof mergeBank>>;
  put((b) => merged[b].all);
  const unsaved = PRACTICE_BANKS.flatMap((b) => merged[b].unsaved);
  if (unsaved.length) await savePractice(unsaved);
}
