import type { podcastTopics } from '../data/englishListening';

type Topic = (typeof podcastTopics)[number];

const TOPIC_ICON: Record<Topic, string> = {
  Technology: 'lucide:cpu',
  'Culture & Society': 'lucide:landmark',
  Science: 'lucide:flask-conical',
  Business: 'lucide:briefcase',
  Psychology: 'lucide:brain',
  Environment: 'lucide:leaf',
  Health: 'lucide:heart-pulse',
  History: 'lucide:scroll',
};
/** The icon a podcast topic is shown with. */
export const topicIcon = (t: string) => TOPIC_ICON[t as Topic] ?? 'lucide:mic';
