import { useCallback, useEffect, useState } from 'react';
import { ieltsCategories, ieltsWritingQuestions, onPaper, randomIeltsWritingQuestion, type IeltsTask, type IeltsWritingQuestion } from '../data/ieltsWriting';
import { warm } from '../lib/api';
import { listIeltsSubmissions, type IeltsSubmission } from '../lib/ieltsSubmissionsApi';
import { useAuth } from './useAuth';
import { useIeltsPaper } from './useIeltsPaper';

// Sitting an IELTS Writing task, headless: which question, the exam clock, and
// the essays already marked. The Writing page and the world's exam hall both
// run on these; the marking itself is useIeltsWritingScore.

/** The question on the desk, and the ways to get another. */
export function useIeltsQuestion() {
  const [paper, setPaper] = useIeltsPaper();
  const [task, setTask] = useState<IeltsTask | undefined>(undefined);
  const [category, setCategory] = useState<string | undefined>(undefined);
  // `round` goes up with every question handed out — the same one again
  // included — so a screen can key its blank sheet on it.
  const [desk, setDesk] = useState(() => ({ question: randomIeltsWritingQuestion({ paper }), round: 0 }));
  const put = (question: IeltsWritingQuestion) => setDesk((d) => ({ question, round: d.round + 1 }));

  const pick = (t: IeltsTask | undefined, c?: string) => {
    setTask(t);
    setCategory(c);
    put(randomIeltsWritingQuestion({ paper, task: t, category: c }, desk.question.id));
  };

  // The paper changed, here or in the plan: a task that isn't on it goes back.
  const [satPaper, setSatPaper] = useState(paper);
  if (satPaper !== paper) {
    setSatPaper(paper);
    const keep = task && category && ieltsCategories(paper, task).includes(category) ? category : undefined;
    setCategory(keep);
    if (!onPaper(desk.question, paper)) put(randomIeltsWritingQuestion({ paper, task, category: keep }));
  }

  return {
    ...desk, paper, setPaper, task, category, pick,
    /** Another question of the kind already chosen. */
    next: () => pick(task, category),
    /** One you've written before, on a blank sheet. */
    again: put,
  };
}

/** The exam clock: starts with the first word (`begin`), holds while `stopped`. */
export function useExamClock(minutes: number, stopped: boolean) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (startedAt === null || stopped) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt, stopped]);
  const total = minutes * 60;
  const left = startedAt === null ? total : Math.max(0, total - Math.floor((now - startedAt) / 1000));
  return {
    total,
    left,
    label: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`,
    begin: () => {
      // Called as they write, so the examiner is awake whenever they stop.
      warm('/ai-ielts-writing');
      if (startedAt === null) { const t = Date.now(); setStartedAt(t); setNow(t); }
    },
  };
}

const PAGE = 10;

/** Essays already marked, newest first. Kept for anyone signed in: they stay yours after Pro ends. */
export function useIeltsHistory() {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState<IeltsSubmission[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // The server's cursor includes the row it names, and one just marked may
  // come back in a page already on its way — so merge by id.
  const merge = (a: IeltsSubmission[], b: IeltsSubmission[]) => [...new Map([...a, ...b].map((s) => [s.id, s])).values()];

  // Someone else signed in: none of these are theirs.
  const [owner, setOwner] = useState(userId);
  if (owner !== userId) {
    setOwner(userId);
    setItems([]);
    setCursor(null);
  }
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void listIeltsSubmissions(undefined, PAGE).then((p) => {
      if (!alive) return;
      setItems((now) => merge(now, p.submissions));
      setCursor(p.hasMore ? p.cursor : null);
    });
    return () => { alive = false; };
  }, [userId]);

  const more = async () => {
    if (!cursor || loading) return;
    setLoading(true);
    const p = await listIeltsSubmissions(cursor, PAGE);
    // Offline reads as an empty page: keep the cursor, so More can be tried again.
    if (p.cursor) {
      setItems((now) => merge(now, p.submissions));
      setCursor(p.hasMore ? p.cursor : null);
    }
    setLoading(false);
  };

  const add = useCallback((s: IeltsSubmission) => setItems((now) => merge([s], now)), []);

  return { items, hasMore: !!cursor, loading, more, add };
}

/** The question an old essay answered — null if it has since left the bank. */
export const questionOf = (s: IeltsSubmission) => ieltsWritingQuestions.find((q) => q.id === s.questionId) ?? null;
