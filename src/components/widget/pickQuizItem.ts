import type { ComprehensionQuestion } from '../../data/englishListening';
import { isPracticed, type QuestionProgress } from '../../hooks/useSpeakingProgress';

export interface QuizItem { id: string; title: string; questions: ComprehensionQuestion[] }

/** An item not done yet, at random — any item once they all are. */
export function pickItem<T extends QuizItem>(items: T[], done: Record<string, QuestionProgress>, not?: string): T {
  const todo = items.filter((i) => !isPracticed(done[i.id]) && i.id !== not);
  const others = items.filter((i) => i.id !== not);
  const pool = todo.length ? todo : others.length ? others : items;
  return pool[Math.floor(Math.random() * pool.length)];
}
