// The app's sections and the pages inside each. The Rail lists only the
// sections; SectionTabs shows a section's pages as tabs across the top of the
// page. With every page in the rail it ran to ~25 rows and outgrew a laptop
// screen. Both read this list, so they can't drift apart.

// `tab` targets a `?tab=` sub-page rather than a distinct route (Listen). That
// page canonicalizes the param on load, so this exact pair is what's in the
// URL once it's mounted, which keeps the active check exact. Speak and Writing
// give each sub-page its own path instead (`/speaking/ielts`).
// `labelId` is a message id, formatted at render time.
export type NavItem = { to: string; labelId: string; icon: string; tab?: string };

export interface NavSection {
  id: string;
  labelId: string;
  icon: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  // First, and not a Vocabulary tab: a day's plan covers listening, speaking,
  // writing and grammar as well as words.
  {
    id: 'plan',
    labelId: 'app.navPlan',
    icon: 'lucide:route',
    items: [
      { to: '/plan', labelId: 'app.navPlan', icon: 'lucide:route' },
    ],
  },
  {
    id: 'vocabulary',
    labelId: 'app.navVocabulary',
    icon: 'lucide:book-open',
    items: [
      { to: '/', labelId: 'app.navFlashcards', icon: 'lucide:sparkles' },
      { to: '/collections', labelId: 'app.navCollections', icon: 'lucide:library' },
      { to: '/review', labelId: 'app.navReview', icon: 'lucide:swords' },
      { to: '/history', labelId: 'app.navHistory', icon: 'lucide:history' },
      { to: '/hunts', labelId: 'app.navHunts', icon: 'lucide:map' },
    ],
  },
  {
    id: 'speak',
    labelId: 'app.navSpeak',
    icon: 'lucide:mic',
    items: [
      { to: '/speaking/conversation', labelId: 'app.navConversation', icon: 'lucide:message-square' },
      { to: '/speaking/dialogue', labelId: 'app.navDialogue', icon: 'lucide:message-circle' },
      { to: '/speaking/ielts', labelId: 'app.navIeltsSpeaking', icon: 'lucide:users' },
      { to: '/speaking/read', labelId: 'app.navReadAloud', icon: 'lucide:align-left' },
      { to: '/speaking/video', labelId: 'app.navVideoShadow', icon: 'lucide:clapperboard' },
      { to: '/ipa', labelId: 'app.navIpaSounds', icon: 'lucide:audio-lines' },
    ],
  },
  {
    id: 'listen',
    labelId: 'app.navListen',
    icon: 'lucide:headphones',
    items: [
      { to: '/listening', tab: 'podcast', labelId: 'app.navPodcast', icon: 'lucide:radio' },
      { to: '/listening', tab: 'comprehension', labelId: 'app.navComprehension', icon: 'lucide:ear' },
      { to: '/listening', tab: 'dictation', labelId: 'app.navDictation', icon: 'lucide:text-cursor-input' },
      { to: '/listening', tab: 'ielts', labelId: 'app.navIeltsListening', icon: 'lucide:users' },
    ],
  },
  {
    id: 'writing',
    labelId: 'app.navWriting',
    icon: 'lucide:pen-line',
    items: [
      { to: '/writing/improve', labelId: 'app.navImproveWriting', icon: 'lucide:wand-2' },
      { to: '/writing/ielts', labelId: 'app.navIeltsWriting', icon: 'lucide:users' },
    ],
  },
  {
    id: 'grammar',
    labelId: 'app.navGrammar',
    icon: 'lucide:spell-check',
    items: [
      { to: '/grammar', labelId: 'app.navGrammarLessons', icon: 'lucide:list-ordered' },
    ],
  },
];

export const itemHref = (item: NavItem) => (item.tab ? `${item.to}?tab=${item.tab}` : item.to);

// Items without a `tab` ignore search entirely (Flashcards keeps its own
// `?w=`/`?word=` state there, unrelated to nav); only a `tab` item needs its
// query checked too.
export function isItemActive(item: NavItem, pathname: string, search: string): boolean {
  if (pathname !== item.to) return false;
  return item.tab === undefined || item.tab === new URLSearchParams(search).get('tab');
}

/** The section page the URL is on exactly, if any: where tabs belong. */
export function activeItem(pathname: string, search: string): { section: NavSection; item: NavItem } | null {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((i) => isItemActive(i, pathname, search));
    if (item) return { section, item };
  }
  return null;
}

/** The section the URL is anywhere inside, including detail pages like
 *  `/collections/:id`, so the rail still says where you are. */
export function activeSection(pathname: string): NavSection | null {
  return (
    NAV_SECTIONS.find((s) =>
      s.items.some((i) => pathname === i.to || (i.to !== '/' && pathname.startsWith(`${i.to}/`))),
    ) ?? null
  );
}

// The tab last opened in each section, so the rail's section link returns
// there rather than always to the first tab. In memory only: a fresh visit
// starting on the first tab is fine.
const lastHref = new Map<string, string>();
export const rememberTab = (sectionId: string, href: string) => lastHref.set(sectionId, href);
export const sectionHref = (section: NavSection) => lastHref.get(section.id) ?? itemHref(section.items[0]);
