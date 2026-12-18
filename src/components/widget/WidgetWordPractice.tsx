import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { getLearnLanguage } from '../../lib/languages';
import { canScorePronunciation } from '../../lib/pronunciation';
import { speakText } from '../../lib/tts';
import type { AnswerVia, VocabularyWord } from '../../types';
import { WidgetReadSentence } from './WidgetReadSentence';
import { WidgetSayIt } from './WidgetSayIt';
import { WidgetTypeGuess } from './WidgetTypeGuess';

type Step = 'spell' | 'say' | 'read';
const STEPS: { id: Step; icon: string }[] = [
  { id: 'spell', icon: 'lucide:keyboard' },
  { id: 'say', icon: 'lucide:mic' },
  { id: 'read', icon: 'lucide:book-open-text' },
];

/** Practising one word: hear it and spell it, say it, and read it aloud in a sentence. */
export function WidgetWordPractice({ data, onBack }: { data: VocabularyWord; onBack: () => void }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string>) => intl.formatMessage({ id }, values);
  const { user } = useAuth();
  const markWord = useVocabularyStore((s) => s.markWord);
  const word = data.headword ?? data.word;
  const sentence = data.examples[0];
  // Saying it needs the word's sounds and a device that can score them, as WidgetSayIt does.
  const canSay = Object.keys(data.phonetics ?? {}).length > 0 && getLearnLanguage().toLowerCase() === 'english' && canScorePronunciation();
  const steps = STEPS.filter((s) => (s.id !== 'read' || sentence) && (s.id !== 'say' || canSay));
  const [step, setStep] = useState<Step>('spell');
  const [spelled, setSpelled] = useState<'right' | 'shown' | null>(null);
  const [done, setDone] = useState<Step[]>([]);

  const finish = (s: Step, right: boolean, via: AnswerVia) => {
    markWord(data.word, right ? 'known' : 'skipped', user?.id, right ? 0 : 1, via);
    if (right) setDone((d) => (d.includes(s) ? d : [...d, s]));
  };
  const hear = () => void speakText(word, { phonetics: data.phonetics });

  return (
    <div className="rounded-[14px] border border-white/20 bg-white/[0.06] p-3.5 space-y-3 animate-bounce-in">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={t('widget.lookup.backToWord')} title={t('widget.lookup.backToWord')}
          className="inline-flex p-1 rounded-md text-white/75 hover:bg-white/[0.14] hover:text-white cursor-pointer">
          <Icon icon="lucide:arrow-left" width={16} />
        </button>
        <p className="flex-1 text-[13px] font-bold text-white/80">{t('widget.practice.title', { word })}</p>
      </div>
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.07]" role="tablist">
        {steps.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={step === s.id} onClick={() => setStep(s.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1 rounded-lg text-[12.5px] font-bold cursor-pointer ${step === s.id ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}>
            <Icon icon={done.includes(s.id) ? 'lucide:circle-check' : s.icon} width={13} className={done.includes(s.id) ? 'text-accent-green' : ''} />
            {t(`widget.practice.${s.id}`)}
          </button>
        ))}
      </div>

      {step === 'spell' && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={hear} aria-label={t('word.readAloud')}
              className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 cursor-pointer">
              <Icon icon="lucide:volume-2" width={18} />
            </button>
            <p className="text-[12.5px] text-white/70 leading-snug">{data.shortDefinition ?? data.definition}</p>
          </div>
          {spelled ? (
            <p className={`flex items-center gap-1.5 text-[15px] font-bold ${spelled === 'right' ? 'text-accent-green' : 'text-white'}`}>
              <Icon icon={spelled === 'right' ? 'lucide:check' : 'lucide:eye'} width={16} /> {word}
            </p>
          ) : (
            <>
              <WidgetTypeGuess key={data.word} answers={[word, data.word]} onRight={() => { setSpelled('right'); finish('spell', true, 'letters'); }} />
              <button type="button" onClick={() => { setSpelled('shown'); finish('spell', false, 'letters'); }} className="text-[12px] underline text-white/60 hover:text-white cursor-pointer">
                {t('widget.practice.showSpelling')}
              </button>
            </>
          )}
          {spelled && (
            <button type="button" onClick={() => setSpelled(null)} className="text-[12px] underline text-white/60 hover:text-white cursor-pointer">
              {t('widget.practice.again')}
            </button>
          )}
        </div>
      )}
      {step === 'say' && (
        <WidgetSayIt key={data.word} data={data} word={word} />
      )}
      {step === 'read' && sentence && (
        <WidgetReadSentence key={sentence} sentence={sentence} onDone={(passed) => finish('read', passed, 'speak')} />
      )}
    </div>
  );
}
