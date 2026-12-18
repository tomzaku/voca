import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import type { VocabularyWord } from '../../types';
import { WidgetLookupCard } from './WidgetLookupCard';
import { WidgetWordPractice } from './WidgetWordPractice';

const button = 'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer transition-colors';

/**
 * A word you looked up (picked in another app or searched): its card, with Save to keep it among
 * your words and Practise to spell it, say it and read it in a sentence.
 */
export function WidgetLookupWord({ data, onSearch }: { data: VocabularyWord; onSearch: (word: string) => void }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const { user } = useAuth();
  const saved = useVocabularyStore((s) => s.progress[data.word]?.bookmarked ?? false);
  const setBookmarked = useVocabularyStore((s) => s.setBookmarked);
  const [practising, setPractising] = useState(false);

  if (practising) return <WidgetWordPractice data={data} onBack={() => setPractising(false)} />;

  return (
    <div className="space-y-2">
      <WidgetLookupCard data={data} onSearch={onSearch} />
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => setBookmarked(data.word, !saved, user?.id)}
          aria-pressed={saved}
          className={`${button} ${saved ? 'bg-accent-green/20 text-accent-green' : 'bg-white text-bg-primary hover:opacity-90'}`}
        >
          <Icon icon={saved ? 'lucide:check' : 'lucide:plus'} width={15} />
          {t(saved ? 'flashcard.saved' : 'widget.lookup.save')}
        </button>
        <button type="button" onClick={() => setPractising(true)} className={`${button} bg-white/[0.1] hover:bg-white/[0.16]`}>
          {t('widget.lookup.practise')}
        </button>
      </div>
    </div>
  );
}
