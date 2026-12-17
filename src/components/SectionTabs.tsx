import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { activeItem, itemHref, rememberTab } from '../lib/navSections';

/**
 * A section's pages as a tab strip across the top of the page (Vocabulary:
 * Flashcards, Collections, Review…), so the Rail only needs to list the sections.
 * Shown on a section's own pages, not on detail pages like `/collections/:id`
 * (they have their own back links), and not for a one-page section.
 *
 * Same look as Tabs.tsx, but each tab is a real link: the pages are separate
 * URLs, so back, open-in-new-tab and shared links all keep working.
 */
export function SectionTabs() {
  const intl = useIntl();
  const { pathname, search } = useLocation();
  const current = activeItem(pathname, search);
  const sectionId = current?.section.id;
  const href = current && itemHref(current.item);

  useEffect(() => {
    if (sectionId && href) rememberTab(sectionId, href);
  }, [sectionId, href]);

  if (!current || current.section.items.length < 2) return null;

  return (
    <div className="max-w-page mx-auto px-4 pt-4 sm:pt-6">
      {/* Vocabulary's five tabs don't fit a phone, so the strip scrolls
          sideways instead of wrapping onto a second line. */}
      <nav
        aria-label={intl.formatMessage({ id: current.section.labelId })}
        className="flex overflow-x-auto border-b border-border [scrollbar-width:none]"
      >
        {current.section.items.map((item) => {
          const href = itemHref(item);
          const active = item === current.item;
          return (
            <Link
              key={href}
              to={href}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 -mb-px border-b-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap transition-colors ${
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
