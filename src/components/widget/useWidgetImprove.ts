import { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useIsPro } from '../../hooks/useProStatus';
import { useWritingPrefs, WRITING_CORRECTION_CATEGORIES, type WritingCorrectionCategory } from '../../hooks/useWritingPrefs';
import type { AnyWritingTemplate } from '../../hooks/useWritingTemplates';
import { ApiError } from '../../lib/api';
import { improveWriting, type ImproveWritingOption } from '../../lib/improveWritingApi';
import { writingFixes } from '../../lib/writingFixes';
import { keepFixes } from '../../hooks/useMistakes';
import { usePlanTick } from './usePlanTick';

/** The page's own cap (ImproveWritingPage's MAX_TEXT). */
export const MAX_TEXT = 6000;

/**
 * Improve Writing for the card, through the same `ai-improve-writing` call the
 * page makes, with the learner's own correction prefs. Feedback coming back is
 * the session, so that's the plan's tick. Errors are returned for an inline
 * note: the widget has no toaster for the page's hook to report to.
 */
export function useWidgetImprove() {
  const intl = useIntl();
  const onDone = usePlanTick('improve-writing');
  const { user, loading: authLoading } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  const visibleCategories = useWritingPrefs((s) => s.visibleCategories);
  const [option, setOption] = useState<ImproveWritingOption | null>(null);
  // The text the option belongs to: the box may be edited afterwards.
  const [source, setSource] = useState('');
  const [error, setError] = useState<string | null>(null);
  // The improved text while it's still being written; null once it's done.
  const [draft, setDraft] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const ready = !authLoading && !proLoading;
  const signedOut = !authLoading && !user;
  const locked = !signedOut && !proLoading && !isPro;

  const submit = async (text: string, template: AnyWritingTemplate) => {
    const submitted = text.trim();
    if (!submitted || locked || signedOut) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    setDraft(null);
    setSource(submitted);
    try {
      // One option: the card only has room to show one.
      const res = await improveWriting(
        {
          instructions: template.instructions,
          text: submitted,
          categories: WRITING_CORRECTION_CATEGORIES.filter((c) => visibleCategories[c]),
          optionCount: 1,
        },
        { signal: controller.signal, onText: (soFar) => { if (abortRef.current === controller) setDraft(soFar); } },
      );
      if (abortRef.current !== controller) return;
      const first = res.options[0];
      if (!first) { setError(intl.formatMessage({ id: 'writing.aiUnreachable' })); return; }
      setOption(first);
      keepFixes(user?.id ?? '', writingFixes(submitted, first), 'writing');
      onDone();
    } catch (err) {
      if (controller.signal.aborted || (err as Error).name === 'AbortError') return;
      setError(err instanceof ApiError ? err.message : intl.formatMessage({ id: 'writing.aiUnreachable' }));
    } finally {
      if (abortRef.current === controller) { setLoading(false); setDraft(null); }
    }
  };

  /** Back to writing, with any call under way dropped. */
  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setDraft(null);
    setOption(null);
    setError(null);
  };

  // Only the kinds of change the learner chose to see, as on the page.
  const corrections = option?.corrections.filter((c) => visibleCategories[c.category as WritingCorrectionCategory]) ?? [];

  return { submit, reset, option, draft, source, corrections, error, loading, ready, signedOut, locked };
}
