import { useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import type { ChatFix } from '../lib/chatFixes';
import { IpaText } from './IpaText';
import { ReadAloud } from './ReadAloud';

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

/** The whole answer, the way to say it next time, and the one thing that made it
 *  better. Folded in a chat, where it would crowd the talk; `open` under a lone answer. */
export function BetterAnswer({ fix, open = false }: { fix: ChatFix; open?: boolean }) {
  const [shown, setShown] = useState(open);
  return (
    <div className="rounded-xl border border-accent-green/20 bg-accent-green/5 px-3 text-left animate-fade-in">
      <div className="flex items-center gap-1">
        <button onClick={() => setShown((v) => !v)} disabled={open} aria-expanded={shown} className="flex-1 min-h-9 flex items-center gap-1.5 text-xs font-bold text-accent-green cursor-pointer disabled:cursor-default">
          <Icon icon="lucide:sparkles" width={14} /> <FormattedMessage id="practice.betterAnswer" />
          {!open && <Icon icon={shown ? 'lucide:chevron-up' : 'lucide:chevron-down'} width={14} className="text-text-muted" />}
        </button>
        {shown && <ReadAloud text={fix.better} />}
      </div>
      {shown && (
        <div className="pb-2.5">
          <p lang="en" className="text-sm leading-relaxed text-text-primary whitespace-pre-wrap"><IpaText text={fix.better} /></p>
          {fix.why && <p className="mt-1.5 flex gap-1.5 text-xs text-text-muted"><Icon icon="lucide:lightbulb" width={13} className="mt-0.5 shrink-0 text-accent-yellow" /> {fix.why}</p>}
        </div>
      )}
    </div>
  );
}
