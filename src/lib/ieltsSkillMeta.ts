import type { IeltsSkill } from './ieltsResults';

/** How each skill looks, and where it's practised. */
export const SKILL_META: Record<IeltsSkill, { icon: string; path: string }> = {
  listening: { icon: 'lucide:headphones', path: '/listening?tab=ielts' },
  reading: { icon: 'lucide:book-open-text', path: '/reading/ielts' },
  writing: { icon: 'lucide:pen-line', path: '/writing/ielts' },
  speaking: { icon: 'lucide:mic', path: '/speaking/ielts' },
};

/** "6.5", or "6.0–6.5" where it's a range. */
export const bandLabel = ({ band, high }: { band: number; high?: number }) => (high === undefined ? band.toFixed(1) : `${band.toFixed(1)}–${high.toFixed(1)}`);
