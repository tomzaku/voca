import { useState } from 'react';
import { Icon } from '@iconify/react';
import type { ChatFix } from '../lib/chatFixes';

/** One thing to say better: your words, then the better ones. A tap shows why. */
export function ChatFixLine({ fix, open = false }: { fix: ChatFix; open?: boolean }) {
  const [shown, setShown] = useState(open);
  return (
    <button onClick={() => setShown((v) => !v)} disabled={open || !fix.why} aria-expanded={shown} className="block w-full text-left text-[13px] leading-snug cursor-pointer disabled:cursor-default">
      {fix.said && <><del className="text-text-muted decoration-accent-red/60">{fix.said}</del> <Icon icon="lucide:arrow-right" width={11} className="inline text-text-muted" aria-hidden /> </>}
      <ins className={`font-semibold no-underline ${fix.kind === 'grammar' ? 'text-accent-green' : 'text-accent-cyan'}`}>{fix.better}</ins>
      {shown && fix.why && <span className="block mt-0.5 text-xs text-text-muted">{fix.why}</span>}
    </button>
  );
}
