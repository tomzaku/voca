import { useState, type ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { useWordUsage } from '../../hooks/useWordUsage';
import { getLearnLanguage } from '../../lib/languages';
import { canScorePronunciation } from '../../lib/pronunciation';
import { playSelect } from '../../lib/sfx';
import { speakText, stopSpeaking } from '../../lib/tts';
import type { VocabularyWord } from '../../types';
import { PixelButton, PixelChip, PixelIcon } from './pixel';
import { PracticeChat } from './PracticeChat';
import { PracticeSentence } from './PracticeSentence';
import { PracticeTalk } from './PracticeTalk';
import { PxSayWord } from './PxPronunciation';

// Practising one word you looked up: how it's said (and saying it, scored),
// using it in a sentence (read examples aloud, write your own and have it
// checked), saying it in an AI-written conversation, and telling it apart from
// the words it's mixed up with. Chatting with the AI tutor comes last: it's
// there for who wants it, not a step everyone is walked through.

type Step = 'say' | 'use' | 'talk' | 'compare' | 'chat';
const STEPS: { id: Step; labelId: string; icon: 'speaker' | 'sword' | 'people' | 'search' | 'dots' }[] = [
  { id: 'say', labelId: 'world.practiceSay', icon: 'speaker' },
  { id: 'use', labelId: 'world.practiceUse', icon: 'sword' },
  { id: 'talk', labelId: 'world.practiceTalk', icon: 'people' },
  { id: 'compare', labelId: 'world.practiceCompare', icon: 'search' },
  { id: 'chat', labelId: 'world.practiceChat', icon: 'dots' },
];

export function WordPractice({ word, onBack }: { word: VocabularyWord; onBack: () => void }) {
  const [step, setStep] = useState<Step>('say');
  // The AI is only asked once its step is opened; from then on the step stays
  // mounted, so a look at another one costs neither the conversation nor a call.
  const [visited, setVisited] = useState<Step[]>(['say']);
  const usage = useWordUsage(word.word);
  const headword = word.headword || word.word;
  const canSay = getLearnLanguage().toLowerCase() === 'english' && canScorePronunciation();
  const go = (s: Step) => { playSelect(); stopSpeaking(); setStep(s); setVisited((v) => (v.includes(s) ? v : [...v, s])); };
  const following = STEPS[STEPS.findIndex((s) => s.id === step) + 1];
  const next = following?.id === 'chat' ? undefined : following;

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <button onClick={() => { stopSpeaking(); onBack(); }} className="px-title !text-[12px] text-[var(--px-muted)] hover:text-[var(--px-text)]">
          ← <FormattedMessage id="world.practiceBack" />
        </button>
        <span className="px-num text-[22px] leading-none text-[var(--px-gold)] ml-auto">{headword}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {STEPS.map((s, i) => (
          <PixelChip key={s.id} on={step === s.id} onClick={() => go(s.id)}>
            {i + 1}. <FormattedMessage id={s.labelId} />
          </PixelChip>
        ))}
      </div>

      {step === 'say' && <SayStep word={word} headword={headword} syllables={usage?.syllables ?? null} canSay={canSay} />}
      {step === 'use' && <PracticeSentence word={word} usage={usage} canSay={canSay} />}
      {visited.includes('talk') && <div hidden={step !== 'talk'}><PracticeTalk word={word} active={step === 'talk'} /></div>}
      {step === 'compare' && <CompareStep usage={usage} />}
      {visited.includes('chat') && <div hidden={step !== 'chat'}><PracticeChat word={word} active={step === 'chat'} /></div>}

      {next && (
        <PixelButton tone="paper" block className="mt-4" onClick={() => go(next.id)}>
          <FormattedMessage id="world.practiceNext" /> <FormattedMessage id={next.labelId} /> →
        </PixelButton>
      )}
    </div>
  );
}

/** Hear it (at speed and slowly), see its sounds, then say it and have each sound scored. */
function SayStep({ word, headword, syllables, canSay }: { word: VocabularyWord; headword: string; syllables: string | null; canSay: boolean }) {
  const ipas = Object.values(word.phonetics ?? {});
  const us = word.phonetics?.['en-US'];
  const uk = word.phonetics?.['en-GB'];
  const say = (speed?: number) => { stopSpeaking(); void speakText(headword, { phonetics: word.phonetics, speed }); };
  return (
    <div className="space-y-3">
      <div className="text-center">
        <p className="px-num text-[44px] leading-none text-[var(--px-gold)]">{headword}</p>
        <p className="mt-2 text-[15px] text-[var(--px-muted)] space-x-3">
          {us && <span><span className="text-[11px] mr-1 opacity-70">US</span>/{us}/</span>}
          {uk && uk !== us && <span><span className="text-[11px] mr-1 opacity-70">UK</span>/{uk}/</span>}
          {!us && !uk && ipas[0] && <span>/{ipas[0]}/</span>}
          {syllables && <span>{syllables}</span>}
        </p>
        <div className="flex justify-center gap-2 mt-3">
          <PixelButton tone="jade" onClick={() => say()}><PixelIcon name="speaker" size={2} /> <FormattedMessage id="world.practiceListen" /></PixelButton>
          <PixelButton tone="paper" onClick={() => say(0.6)}><PixelIcon name="speaker" size={2} /> <FormattedMessage id="world.practiceSlow" /></PixelButton>
        </div>
      </div>
      {canSay && ipas.length > 0
        ? <PxSayWord ipas={ipas} word={headword} />
        : <p className="text-[14px] text-[var(--px-muted)] text-center"><FormattedMessage id="world.practiceRepeat" /></p>}
    </div>
  );
}

/** The words it's mixed up with, how near-synonyms differ, and the mistakes learners make with it. */
function CompareStep({ usage }: { usage: ReturnType<typeof useWordUsage> }) {
  const pairs = [...(usage?.confusables ?? []), ...(usage?.synonymNotes ?? [])];
  const mistakes = usage?.mistakes ?? [];
  if (!pairs.length && !mistakes.length) {
    return <p className="text-[15px] text-[var(--px-muted)] text-center"><FormattedMessage id="world.practiceNoCompare" /></p>;
  }
  return (
    <div className="space-y-3">
      {usage!.confusables.length > 0 && <Pairs titleId="usage.confusables" items={usage!.confusables} />}
      {usage!.synonymNotes.length > 0 && <Pairs titleId="usage.synonymNotes" items={usage!.synonymNotes} />}
      {mistakes.length > 0 && (
        <Section titleId="usage.mistakes">
          {mistakes.map((m) => (
            <div key={m.wrong}>
              <p className="text-[15px]">
                <span className="line-through text-[var(--px-bad)]">{m.wrong}</span>{' → '}
                <span className="font-bold text-[var(--px-good)]">{m.right}</span>
              </p>
              <p className="text-[13px] text-[var(--px-muted)] leading-snug">{m.why}</p>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

function Pairs({ titleId, items }: { titleId: string; items: { word: string; difference: string }[] }) {
  return (
    <Section titleId={titleId}>
      {items.map((c) => (
        <p key={c.word} className="text-[15px] leading-snug"><span className="font-bold text-[var(--px-gold)]">{c.word}</span> — {c.difference}</p>
      ))}
    </Section>
  );
}

function Section({ titleId, children }: { titleId: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="px-title !text-[12px] text-[var(--px-muted)]"><FormattedMessage id={titleId} /></p>
      {children}
    </div>
  );
}
