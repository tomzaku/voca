import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { playSelect } from '../../lib/sfx';
import { PixelButton, PixelIcon } from './pixel';

// What tapping your own portrait (the HUD's top left) opens: a small card
// hanging under it, where you rename yourself on the spot — the name is
// yours, not the tailor's, so it isn't tucked inside the wardrobe — with the
// wardrobe and the rest of Mệ Hai's menu a tap away. Enter saves, Escape or
// a tap outside closes; the world's keys stay quiet while you type.

export function ProfileCard({ name, fallback, onRename, onWardrobe, onMore, onClose }: {
  /** The name you've given yourself ('' if none). */
  name: string;
  /** What you're called without one — your account's name, or a default. */
  fallback: string;
  onRename: (name: string) => void;
  onWardrobe: () => void;
  onMore: () => void;
  onClose: () => void;
}) {
  const intl = useIntl();
  const [draft, setDraft] = useState(name || fallback);
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const clean = draft.trim();
  const changed = clean !== (name || fallback);

  useEffect(() => { input.current?.select(); }, []);
  // A tap anywhere else closes it — the portrait's own tap toggles it, so
  // that one is left to the portrait.
  useEffect(() => {
    const away = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!box.current?.contains(t) && !t.closest('[data-profile-toggle]')) onClose();
    };
    window.addEventListener('pointerdown', away);
    return () => window.removeEventListener('pointerdown', away);
  }, [onClose]);

  const save = () => {
    if (!clean || !changed) return;
    playSelect();
    onRename(clean);
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };

  return (
    <div
      ref={box}
      className="px absolute top-[calc(4.75rem+var(--sat))] left-[calc(0.75rem+var(--sal))] z-40 w-[min(19rem,calc(100%-1.5rem))] pointer-events-auto px-in-down"
    >
      <div className="px-notch px-frame p-3.5 space-y-3">
        <label className="block">
          <span className="block mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--px-muted)]">
            <FormattedMessage id="world.tailorName" />
          </span>
          <span className="flex gap-2">
            <input
              ref={input}
              value={draft}
              onChange={(e) => { setDraft(e.target.value.slice(0, 24)); setSaved(false); }}
              onKeyDown={(e) => {
                // The world walks on these keys; typing a name mustn't.
                e.stopPropagation();
                if (e.key === 'Enter') { e.preventDefault(); save(); }
                if (e.key === 'Escape') onClose();
              }}
              placeholder={intl.formatMessage({ id: 'world.tailorNamePlaceholder' })}
              maxLength={24}
              className="px-inset px-notch flex-1 min-w-0 px-3 py-2 text-[16px] font-bold text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none"
            />
            <PixelButton
              tone={saved ? 'jade' : 'gold'}
              size="sm"
              onClick={save}
              disabled={!saved && (!clean || !changed)}
              aria-label={intl.formatMessage({ id: saved ? 'world.profileSaved' : 'world.profileSave' })}
            >
              {saved ? <PixelIcon name="check" size={2} /> : <FormattedMessage id="world.profileSave" />}
            </PixelButton>
          </span>
        </label>
        <div className="flex gap-2">
          <PixelButton tone="paper" size="sm" className="flex-1" onClick={onWardrobe}>
            <PixelIcon name="person" size={2} /> <FormattedMessage id="world.actWardrobe" />
          </PixelButton>
          <PixelButton tone="paper" size="sm" className="flex-1" onClick={onMore}>
            <PixelIcon name="dots" size={2} /> <FormattedMessage id="world.profileMore" />
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
