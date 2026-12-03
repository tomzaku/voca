import { useEffect, useState } from 'react';
import { lookupWord, type LookupResult } from '../../lib/wordSearch';

type State = { query: string; result?: LookupResult; failed?: boolean };

/** Looks `query` up (cache-first, the same lookup as the app's search). Null looks nothing up. */
export function useWidgetLookup(query: string | null) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!query) return undefined;
    const controller = new AbortController();
    lookupWord(query, controller.signal).then(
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
    loading: !!query && !current,
  };
}
