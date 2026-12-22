import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { PixelButton, PixelIcon, type PixelIconName } from './pixel';

// The welcome for someone new who hasn't signed in: one short page — what the
// world is, and the three things you need to get about in it. The rest the
// city says for itself, with its keepers, signs and "!"s. Start walking, or
// sign in (to keep progress and meet other players).

const POINTS: { id: string; icon: PixelIconName; color: string }[] = [
  { id: 'move', icon: 'compass', color: 'var(--px-sky)' },
  { id: 'meet', icon: 'people', color: 'var(--px-jade)' },
  { id: 'travel', icon: 'flag', color: 'var(--px-gold)' },
];

export function WorldIntro({ onSignIn, onClose }: { onSignIn: () => void; onClose: () => void }) {
  // Esc closes. Captured first, so nothing in the world takes it too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onClose();
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div className="px absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="world-intro-title"
        className="px-notch px-frame px-in-up w-[min(100%,400px)] p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="world-intro-title" className="px-title !text-[20px] leading-tight text-[var(--px-gold)] mb-1">
          <FormattedMessage id="world.intro.title" />
        </h2>
        <p className="text-[15px] leading-snug mb-3"><FormattedMessage id="world.intro.body" /></p>
        <ul className="space-y-2.5 mb-4">
          {POINTS.map((p) => (
            <li key={p.id} className="flex items-center gap-3 text-[14px] leading-snug">
              <span className="px-inset px-notch w-9 h-9 shrink-0 flex items-center justify-center" style={{ color: p.color }}>
                <PixelIcon name={p.icon} size={2} />
              </span>
              <span><FormattedMessage id={`world.intro.${p.id}`} /></span>
            </li>
          ))}
        </ul>
        <PixelButton tone="gold" block autoFocus onClick={onClose} className="mb-2">
          <FormattedMessage id="world.intro.explore" /> ▶
        </PixelButton>
        <button type="button" onClick={onSignIn} className="block w-full py-1 text-center text-[13px] text-[var(--px-muted)] underline underline-offset-2">
          <FormattedMessage id="world.intro.signIn" />
        </button>
      </div>
    </div>
  );
}
