import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useLocale, LOCALES } from '../i18n/locale';

// The language the app speaks in, one tap from any page. The voice that reads
// words aloud lives in Settings: it's set once, and its engines and voices
// were too much for a menu in the header.

export function QuickPrefs() {
  const intl = useIntl();
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // A click-away backdrop can't be used here: the header's backdrop-blur makes
  // it the containing block for `fixed`, so the backdrop would only cover the
  // header. Listen on the document instead.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const label = intl.formatMessage({ id: 'quickPrefs.title' });

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={label}
        className="btn-3d flex items-center gap-1 h-9 pl-2.5 pr-3 rounded-full bg-bg-card text-text-secondary hover:text-text-primary"
      >
        <Icon icon={LOCALES.find((l) => l.id === locale)?.flag ?? 'lucide:languages'} className="text-base" />
        <span className="text-xs font-extrabold uppercase">{locale}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={label}
          className="absolute right-0 top-full mt-2 z-40 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border-2 border-border bg-bg-card shadow-xl p-3 animate-fade-in"
        >
          <h3 className="text-[11px] font-display font-bold text-text-muted uppercase tracking-wider mb-1.5">
            <FormattedMessage id="settings.uiLanguage" />
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {LOCALES.map((l) => {
              const on = locale === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  lang={l.id}
                  aria-pressed={on}
                  onClick={() => setLocale(l.id)}
                  className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border-2 text-xs font-bold transition-colors ${
                    on ? 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan' : 'border-border text-text-secondary hover:border-border-light'
                  }`}
                >
                  <Icon icon={l.flag} className="text-base shrink-0" />
                  {l.label}
                </button>
              );
            })}
          </div>

          <Link
            to="/settings"
            onClick={() => setOpen(false)}
            className="mt-3 pt-2.5 border-t border-border flex items-center justify-between text-xs font-bold text-text-muted hover:text-accent-cyan"
          >
            <FormattedMessage id="quickPrefs.allSettings" />
            <Icon icon="lucide:chevron-right" className="text-sm" />
          </Link>
        </div>
      )}
    </div>
  );
}
