import { useCallback } from 'react';
import { create } from 'zustand';
import type { IeltsPaper } from '../lib/course';
import { useCourse } from './useCourse';

// Apart from useIeltsWriting so the plan screens can ask which paper without
// loading the whole question bank.

const PAPER_KEY = 'voca.ieltsPaper';

/** For practising without an IELTS plan — with one, the plan holds the paper. */
const useLocalPaper = create<{ paper: IeltsPaper }>(() => {
  let saved: string | null = null;
  try { saved = localStorage.getItem(PAPER_KEY); } catch { /* private mode */ }
  return { paper: saved === 'general' ? 'general' : 'academic' };
});

/** Academic or General Training, and how to change it. */
export function useIeltsPaper(): [IeltsPaper, (p: IeltsPaper) => void] {
  const course = useCourse((s) => s.course);
  const local = useLocalPaper((s) => s.paper);
  const set = useCallback((paper: IeltsPaper) => {
    useLocalPaper.setState({ paper });
    try { localStorage.setItem(PAPER_KEY, paper); } catch { /* private mode */ }
    const { course: now, setCourse } = useCourse.getState();
    if (now?.id === 'ielts') setCourse({ ...now, paper });
  }, []);
  return [(course?.id === 'ielts' && course.paper) || local, set];
}
