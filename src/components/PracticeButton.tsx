import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useFabStore } from '../hooks/useFabStore';
import { useAuth } from '../hooks/useAuth';
import { useIsPro } from '../hooks/useProStatus';
import { proToast } from '../lib/proToast';

interface PracticeButtonProps {
  /** Subject of the chat — shown in the drawer, e.g. "Hometown & Travel". */
  topic: string;
  /** What it opens with: a question, or a scene to act out. */
  focus?: string;
  /** Button text. Defaults to "Practice". */
  label?: string;
  /** `sm` for the compact button used inside expanded cards; `bar` beside a Record button. */
  size?: 'sm' | 'md' | 'bar';
  /** Called once the chat actually opens. */
  onStart?: () => void;
}

/**
 * Opens the AI chat on a subject, in one tap.
 *
 * Every turn of the conversation is a live AI call, so this is Pro-only. The
 * button stays visible as a teaser; the `chat` function re-checks Pro server-side.
 */
export function PracticeButton({ topic, focus, label, size = 'md', onStart }: PracticeButtonProps) {
  const intl = useIntl();
  const startChat = useFabStore((s) => s.startChat);
  const { user } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  // Unknown Pro status (still loading) isn't treated as locked — the server has
  // the final say, and a stray toast on a Pro account would be worse.
  const locked = !proLoading && !isPro;

  const open = () => {
    if (locked) {
      proToast(intl.formatMessage({ id: user ? 'practice.proFeatureToast' : 'practice.signInProToast' }));
      return;
    }
    startChat({ topicId: 'speaking', label: topic, focus });
    onStart?.();
  };

  return (
    <button
      onClick={open}
      className={`shrink-0 flex items-center gap-1.5 rounded-full font-medium border border-accent-green/25 bg-accent-green/5 text-accent-green hover:bg-accent-green/15 transition-all cursor-pointer ${
        size === 'sm' ? 'px-2.5 py-1 text-[11px]' : size === 'bar' ? 'h-10 px-3.5 text-[13px] font-bold whitespace-nowrap' : 'px-3 py-1.5 text-xs'
      }`}
      title={intl.formatMessage({ id: locked ? 'practice.lockedTitle' : 'practice.topicTitle' }, { topic })}
    >
      <Icon icon={locked ? 'lucide:lock' : 'lucide:message-circle'} width={size === 'sm' ? 12 : 14} />
      {label ?? <FormattedMessage id="practice.button" />}
      {locked && <span className="text-[9px] px-1 py-px rounded bg-accent-green/20 font-extrabold uppercase tracking-wider">Pro</span>}
    </button>
  );
}
