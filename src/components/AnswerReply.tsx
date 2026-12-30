import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import type { ChatMessage } from '../hooks/useEnglishChat';
import { improvedIn, spokenFixes } from '../lib/chatFixes';
import { BetterAnswer, ChatFixLine } from './ChatFixLine';
import { IpaText } from './IpaText';
import { ReadAloud } from './ReadAloud';

// What the AI partner makes of a recorded answer, right under it: what to say
// better, the whole answer said better, and a line back. Recording is what everyone finds, so the AI comes to
// it instead of waiting behind a button of its own.

const ROW = 'px-3 sm:px-4 py-3 border-t border-border';

export function AnswerReply({ messages, isLoading, correcting, error, onRetry, onReply }: {
  /** The question, the answer, and the partner's line once it's here. */
  messages: ChatMessage[];
  isLoading: boolean;
  /** The line is here, its corrections aren't yet. */
  correcting: boolean;
  error: string | null;
  onRetry: () => void;
  /** Talk on from here, in the chat. */
  onReply: () => void;
}) {
  const intl = useIntl();
  const said = messages[1];
  const reply = messages[2]?.content;
  const fixes = spokenFixes(said?.fixes);
  const improved = improvedIn(said?.fixes);

  if (error) {
    return (
      <div role="alert" className={`${ROW} flex items-center gap-3 text-sm text-accent-red`}>
        <span className="flex-1">{error}</span>
        <button onClick={onRetry} className="shrink-0 font-bold underline underline-offset-2 cursor-pointer"><FormattedMessage id="practice.tryAgain" /></button>
      </div>
    );
  }
  if (isLoading || !reply) {
    return isLoading ? (
      <div role="status" aria-label={intl.formatMessage({ id: 'practice.replying' })} className={`${ROW} flex gap-1`}>
        {['[animation-delay:0ms]', '[animation-delay:150ms]', '[animation-delay:300ms]'].map((d) => <span key={d} className={`w-2 h-2 my-1.5 rounded-full bg-text-muted animate-bounce ${d}`} />)}
      </div>
    ) : null;
  }
  return (
    <div className={`${ROW} space-y-3 animate-fade-in`}>
      {fixes.length > 0 && <div className="space-y-1.5">{fixes.map((f) => <ChatFixLine key={`${f.said}>${f.better}`} fix={f} />)}</div>}
      {said?.fixes && !fixes.length && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-accent-green"><Icon icon="lucide:circle-check" width={15} /> <FormattedMessage id="practice.noMistakes" /></p>
      )}
      {improved && <BetterAnswer fix={improved} open />}
      <div className="flex items-end gap-1.5">
        <p className="rounded-2xl rounded-bl-md bg-bg-tertiary px-4 py-2.5 text-[15px] leading-relaxed text-text-primary whitespace-pre-wrap"><IpaText text={reply} /></p>
        <ReadAloud text={reply} />
      </div>
      {/* Waits for the corrections, so the chat opens with them. */}
      <button
        onClick={onReply}
        disabled={correcting}
        className="h-10 px-4 rounded-full flex items-center gap-2 text-sm font-bold bg-accent-green/10 text-accent-green hover:bg-accent-green/20 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-default"
      >
        <Icon icon={correcting ? 'lucide:loader-circle' : 'lucide:mic'} width={16} className={correcting ? 'animate-spin' : ''} />
        <FormattedMessage id="practice.reply" />
      </button>
    </div>
  );
}

/** The same place without Pro: where the reply would be, under a mask. What's
 *  blurred is only an example, so nothing here claims to be about their answer. */
export function MaskedReply() {
  return (
    <div className={`${ROW} relative overflow-hidden`}>
      <div aria-hidden lang="en" className="space-y-3 blur-[6px] select-none pointer-events-none">
        <p className="text-[13px]"><del className="text-text-muted">I very like it</del> → <b className="text-accent-green">I really like it</b></p>
        <p className="rounded-xl border border-accent-green/20 bg-accent-green/5 px-3 py-2 text-sm">I really like it because it helps me relax after a long day at work.</p>
        <p className="w-fit max-w-[88%] rounded-2xl rounded-bl-md bg-bg-tertiary px-4 py-2.5 text-[15px] leading-relaxed text-text-primary">
          That sounds lovely! What do you enjoy most about it, and who do you usually share it with?
        </p>
      </div>
      <div className="absolute inset-0 px-4 flex flex-wrap items-center justify-center content-center gap-x-4 gap-y-2 bg-bg-card/50 text-center">
        <p className="flex items-center gap-2 text-sm font-bold text-text-primary">
          <Icon icon="lucide:lock" width={15} className="shrink-0 text-accent-green" />
          <FormattedMessage id="practice.maskTitle" />
        </p>
        <Link to="/pro" className="h-9 px-4 rounded-full flex items-center text-sm font-bold bg-accent-green text-bg-primary hover:opacity-90 transition-opacity">
          <FormattedMessage id="pro.get" />
        </Link>
      </div>
    </div>
  );
}
