import { useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { PixelButton, PixelIcon } from './pixel';

// The story of the real place you're at, as a toast under the top bar's
// right corner. It shows only when asked for, from an ⓘ, and goes by itself
// after TOAST_MS: a little of the real city for someone who hasn't been,
// without standing in the way. Read more opens its memorial (PlaceMemorial):
// the story at length, and photos.

export const TOAST_MS = 10_000;

export function PlaceInfo({ id, onClose, onExpand }: { id: string; onClose: () => void; onExpand: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, TOAST_MS);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="px absolute top-[calc(3.9rem+var(--sat,0px))] left-[calc(0.5rem+var(--sal,0px))] sm:left-auto sm:top-[calc(3.75rem+var(--sat,0px))] right-[calc(0.5rem+var(--sar,0px))] z-40 sm:w-[min(340px,calc(100%-1rem))] max-h-[calc(100%-5rem)] overflow-y-auto px-in-side">
      <div className="px-notch px-frame p-3.5">
        <div className="flex items-start gap-2.5 mb-2">
          <span className="px-inset px-notch w-9 h-9 shrink-0 flex items-center justify-center text-[var(--px-sky)]">
            <PixelIcon name="info" size={2} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="px-title !text-[16px] text-[var(--px-gold)] leading-tight"><FormattedMessage id={`places.${id}`} /></p>
            <PlaceEn id={id} className="text-[12px] text-[var(--px-muted)]" />
          </div>
          <button onClick={onClose} aria-label="close" className="text-[var(--px-muted)] hover:text-[var(--px-text)] p-1">
            <PixelIcon name="close" size={2} />
          </button>
        </div>
        <p className="text-[14px] leading-snug"><FormattedMessage id={`places.${id}About`} /></p>
        <p className="text-[13px] leading-snug text-[var(--px-muted)] mt-2">
          <span className="px-title !text-[11px] text-[var(--px-accent)] mr-1.5"><FormattedMessage id="places.didYouKnow" /></span>
          <FormattedMessage id={`places.${id}Fact`} />
        </p>
        <PixelButton tone="gold" block onClick={onExpand} className="mt-3 !py-1.5 !text-[13px]">
          <FormattedMessage id="places.expand" />
        </PixelButton>
        {/* How long it has left, running down. */}
        <div className="mt-3 h-1 bg-[#0d0a08] overflow-hidden">
          <div className="h-full bg-[var(--px-gold)] origin-left" style={{ animation: `px-drain ${TOAST_MS}ms linear forwards` }} />
        </div>
      </div>
    </div>
  );
}

/** A place's English name under its name — left out where they're the same,
 *  as they are in English, so an English map never shows a name twice. */
export function PlaceEn({ id, className, as: Tag = 'p' }: { id: string; className?: string; as?: 'p' | 'span' }) {
  const intl = useIntl();
  const en = intl.formatMessage({ id: `places.${id}En` });
  if (en === intl.formatMessage({ id: `places.${id}` })) return null;
  return <Tag className={className}>{en}</Tag>;
}
