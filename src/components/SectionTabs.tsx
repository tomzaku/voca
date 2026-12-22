import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useGameMode } from '../hooks/useGameMode';
import { activeItem, itemHref, rememberTab, visibleItems } from '../lib/navSections';

/**
 * A section's pages as a tab strip across the top of the page (Vocabulary:
 * Flashcards, Review, Collections…). Phones only: there the Rail is closed
 * most of the time, while on desktop it already lists every page — a strip
 * would just repeat it. It stays mounted on desktop (hidden) so the section's
 * last-opened tab is still remembered for the Rail. Shown on a section's own pages, not on detail pages like `/collections/:id`
 * (they have their own back links), and not for a one-page section.
 *
 * Same look as Tabs.tsx, but each tab is a real link: the pages are separate
 * URLs, so back, open-in-new-tab and shared links all keep working.
 */
export function SectionTabs() {
  const intl = useIntl();
  const { pathname, search } = useLocation();
  const current = activeItem(pathname, search);
  const gameEnabled = useGameMode((s) => s.enabled);
  const sectionId = current?.section.id;
  const href = current && itemHref(current.item);

  useEffect(() => {
    if (sectionId && href) rememberTab(sectionId, href);
  }, [sectionId, href]);

  const items = current ? visibleItems(current.section, gameEnabled) : [];
  if (!current || items.length < 2) return null;

  return (
    <div className="sm:hidden max-w-page mx-auto px-4 pt-4">
      {/* Vocabulary's five tabs don't fit a phone, so the strip scrolls
          sideways instead of wrapping onto a second line. Sideways only: the
          baseline is an inset shadow rather than a border the tabs overlap
          with -mb-px, because that 1px overhang made the strip scroll
          vertically too. */}
      <nav
        aria-label={intl.formatMessage({ id: current.section.labelId })}
        className="flex overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--color-border)] [scrollbar-width:none]"
      >
        {items.map((item) => {
          const href = itemHref(item);
          const active = item === current.item;
          return (
            <Link
              key={href}
              to={href}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap transition-colors ${
                active
                  ? 'border-accent-cyan text-accent-cyan'
                  : 'border-transparent text-text-muted hover:text-text-secondary'
              }`}
            >
              <Icon icon={item.icon} className="text-base" />
              {intl.formatMessage({ id: item.labelId })}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
