import { useMemo } from 'react';
import { diffOption } from '../../lib/textDiff';

/**
 * The improved text with what's gone struck through in red and what's new in green. `live`: still
 * being written, so the original past where it has reached isn't shown as removed.
 */
export function ImproveChanges({ original, revised, live = false }: { original: string; revised: string; live?: boolean }) {
  const parts = useMemo(() => {
    const all = diffOption(original, revised);
    if (!live) return all;
    let end = all.length;
    while (end > 0 && all[end - 1].removed) end--;
    return all.slice(0, end);
  }, [original, revised, live]);
  return parts.map((part, i) => (
    part.removed ? <del key={i} className="text-accent-red line-through decoration-2">{part.value}</del>
      : part.added ? <ins key={i} className="no-underline rounded-[4px] px-1 font-bold text-accent-green bg-accent-green/15">{part.value}</ins>
      : <span key={i}>{part.value}</span>
  ));
}
