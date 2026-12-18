import { useEffect, useState } from 'react';
import { lookupWord, type LookupResult } from '../../lib/wordSearch';
import type { WordPreview } from '../../lib/wordApi';

type State = { query: string; result?: LookupResult; failed?: boolean; preview?: WordPreview };

/** Looks `query` up (cache-first, the same lookup as the app's search). Null looks nothing up. */
export function useWidgetLookup(query: string | null) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!query) return undefined;
    const controller = new AbortController();
    // A preview only stands in until the answer, never over it.
    const onPreview = (preview: WordPreview) => {
      if (preview.definition) setState((s) => (s?.query === query && (s.result || s.failed) ? s : { query, preview }));
    };
    lookupWord(query, controller.signal, onPreview).then(
      (result) => setState({ query, result }),
      () => { if (!controller.signal.aborted) setState({ query, failed: true }); },
    );
    return () => controller.abort();
  }, [query]);

  // A reply for an earlier query is not this one's.
  const current = query && state?.query === query ? state : null;
  return {
    result: current?.result,
    failed: !!current?.failed,
    /** What's finished of a word still being written, while `loading`. */
    preview: current && !current.result && !current.failed ? current.preview : undefined,
    loading: !!query && !current?.result && !current?.failed,
  };
}
