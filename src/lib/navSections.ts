// The app's sections and the pages inside each. The Rail lists both — each
// section a heading that folds open onto its pages — and SectionTabs shows a
// section's pages as tabs across the top on phones, where the drawer is
// usually closed. Both read this list, so they can't drift apart.
//
// Sections are what a learner sets out to do, not how the code is split:
// IELTS gathers the exam pages that live inside Speak, Listen and Writing,
// plus Reading, since someone preparing for it thinks "IELTS" first.

// `tab` targets a `?tab=` sub-page rather than a distinct route (Listen). That
// page canonicalizes the param on load, so this exact pair is what's in the
// URL once it's mounted, which keeps the active check exact. Speak and Writing
// give each sub-page its own path instead (`/speaking/ielts`).
// `labelId` is a message id, formatted at render time. `game` items show only
// while the World is turned on in Settings.
export type NavItem = { to: string; labelId: string; icon: string; tab?: string; game?: boolean };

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
    id: 'today',
    labelId: 'app.navToday',
    icon: 'lucide:route',
    items: [
      { to: '/plan', labelId: 'app.navPlan', icon: 'lucide:route' },
      { to: '/dashboard', labelId: 'app.navProgress', icon: 'lucide:chart-no-axes-column' },
      { to: '/mistakes', labelId: 'app.navMistakes', icon: 'lucide:list-checks' },
    ],
  },
  {
    id: 'vocabulary',
    labelId: 'app.navVocabulary',
    icon: 'lucide:book-open',
    items: [
      { to: '/', labelId: 'app.navFlashcards', icon: 'lucide:sparkles' },
      { to: '/review', labelId: 'app.navReview', icon: 'lucide:brain' },
      { to: '/collections', labelId: 'app.navCollections', icon: 'lucide:library' },
      { to: '/quizzes', labelId: 'app.navQuizzes', icon: 'lucide:clipboard-check' },
      { to: '/hunts', labelId: 'app.navHunts', icon: 'lucide:map' },
      { to: '/history', labelId: 'app.navHistory', icon: 'lucide:history' },
    ],
  },
  {
    id: 'speak',
    labelId: 'app.navSpeak',
    icon: 'lucide:mic',
    items: [
      { to: '/speaking/conversation', labelId: 'app.navConversation', icon: 'lucide:message-square' },
      { to: '/speaking/dialogue', labelId: 'app.navDialogue', icon: 'lucide:message-circle' },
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
    ],
  },
  {
    id: 'writing',
    labelId: 'app.navWriteGrammar',
    icon: 'lucide:pen-line',
    items: [
      { to: '/writing/improve', labelId: 'app.navImproveWriting', icon: 'lucide:wand-2' },
      { to: '/grammar', labelId: 'app.navGrammar', icon: 'lucide:spell-check' },
    ],
  },
  {
    id: 'ielts',
    labelId: 'app.navIelts',
    icon: 'lucide:target',
    items: [
      { to: '/ielts', labelId: 'app.navIeltsBand', icon: 'lucide:trending-up' },
      { to: '/speaking/ielts', labelId: 'app.navIeltsSpeaking', icon: 'lucide:mic' },
      { to: '/listening', tab: 'ielts', labelId: 'app.navIeltsListening', icon: 'lucide:headphones' },
      { to: '/reading/ielts', labelId: 'app.navIeltsReading', icon: 'lucide:book-open-text' },
      { to: '/writing/ielts', labelId: 'app.navIeltsWriting', icon: 'lucide:pen-line' },
      { to: '/level-test', labelId: 'app.navLevelTest', icon: 'lucide:gauge' },
    ],
  },
  {
    id: 'play',
    labelId: 'app.navPlay',
    icon: 'lucide:gamepad-2',
    items: [
      { to: '/world', labelId: 'app.navWorld', icon: 'lucide:gamepad-2', game: true },
      { to: '/companion', labelId: 'app.navCompanion', icon: 'lucide:paw-print' },
    ],
  },
];

/** A section's pages as this learner sees them — World only while it's on. */
export const visibleItems = (section: NavSection, gameEnabled: boolean) =>
  section.items.filter((i) => !i.game || gameEnabled);

export const itemHref = (item: NavItem) => (item.tab ? `${item.to}?tab=${item.tab}` : item.to);

// Items without a `tab` ignore search entirely (Flashcards keeps its own
// `?w=`/`?word=` state there, unrelated to nav); only a `tab` item needs its
// query checked too.
export function isItemActive(item: NavItem, pathname: string, search: string): boolean {
  if (pathname !== item.to) return false;
  return item.tab === undefined || item.tab === new URLSearchParams(search).get('tab');
}

/** On the item's page or something opened from it (`/speaking/ielts/<id>`). */
export function isItemOpen(item: NavItem, pathname: string, search: string): boolean {
  return isItemActive(item, pathname, search) || (item.to !== '/' && pathname.startsWith(`${item.to}/`));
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
 *  `/collections/:id`, so the rail still says where you are. An exact page
 *  match wins first: `/listening?tab=ielts` is IELTS, not Listen. */
export function activeSection(pathname: string, search = ''): NavSection | null {
  return (
    activeItem(pathname, search)?.section ??
    NAV_SECTIONS.find((s) =>
      s.items.some((i) => pathname === i.to || (i.to !== '/' && pathname.startsWith(`${i.to}/`))),
    ) ??
    null
  );
}

// The tab last opened in each section, so the rail's section link returns
// there rather than always to the first tab. In memory only: a fresh visit
// starting on the first tab is fine.
const lastHref = new Map<string, string>();
export const rememberTab = (sectionId: string, href: string) => lastHref.set(sectionId, href);
export const sectionHref = (section: NavSection) => lastHref.get(section.id) ?? itemHref(section.items[0]);
