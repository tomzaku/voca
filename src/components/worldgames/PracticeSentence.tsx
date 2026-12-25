import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useIsPro } from '../../hooks/useProStatus';
import { WRITING_CORRECTION_CATEGORIES } from '../../hooks/useWritingPrefs';
import { ApiError } from '../../lib/api';
import { improveWriting, type ImproveWritingOption } from '../../lib/improveWritingApi';
import { writingFixes } from '../../lib/writingFixes';
import { keepFixes } from '../../hooks/useMistakes';
import { sentenceUsesWord } from '../../lib/writingPrompt';
import { playCorrect, playSelect } from '../../lib/sfx';
import { speakText, stopSpeaking } from '../../lib/tts';
import type { VocabularyWord, WordUsage } from '../../types';
import { PixelButton, PixelIcon, PixelLoader } from './pixel';
import { PxSayExample } from './PxPronunciation';
import { PxRevision } from './PxRevision';

/** What the checker is told: this word, in this sense, used naturally. */
const instructionsFor = (w: VocabularyWord, headword: string) =>
  `The learner is practising the English word "${headword}"${w.partOfSpeech ? ` (${w.partOfSpeech})` : ''}, meaning: ${w.shortDefinition?.trim() || w.definition}. `
  + `Correct their sentence so it is natural English and uses "${headword}" correctly with that meaning. `
  + 'Keep their idea and as much of their own wording as you can. If it is already correct and natural, return it unchanged.';

/** Using the word: how it's built into a sentence, examples to read aloud, then one of your own, checked. */
export function PracticeSentence({ word, usage, canSay }: { word: VocabularyWord; usage: WordUsage | null; canSay: boolean }) {
  const intl = useIntl();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  const headword = word.headword || word.word;
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ original: string; option: ImproveWritingOption } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const uses = text.trim() ? sentenceUsesWord(text, headword, word.wordFamily?.map((f) => f.word) ?? []) : null;
  const locked = !proLoading && !isPro;
  const say = (t: string) => { stopSpeaking(); void speakText(t); };

  const check = async () => {
    if (!text.trim() || busy || locked) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    setError(null);
    const original = text.trim();
    try {
      const res = await improveWriting(
        { instructions: instructionsFor(word, headword), text: original, categories: [...WRITING_CORRECTION_CATEGORIES], optionCount: 1 },
        { signal: ctrl.signal },
      );
      const option = res.options[0];
      if (option) {
        if (option.text.trim() === original) playCorrect();
        setResult({ original, option });
        keepFixes(user?.id ?? '', writingFixes(original, option), 'writing');
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(err instanceof ApiError ? err.message : intl.formatMessage({ id: 'writing.aiUnreachable' }));
    } finally {
      setBusy(false);
    }
  };

  const patterns = usage?.patterns.slice(0, 3) ?? [];

  // One sentence at a time has the mic under it — whichever you tap, the
  // first example until then.
  const [picked, setPicked] = useState<string | null>(null);
  const speaking = picked ?? word.examples[0] ?? patterns.find((p) => p.example)?.example;
  const pick = (t: string) => { if (t !== speaking) { playSelect(); stopSpeaking(); setPicked(t); } };
  const line = (t: string, translation?: string) => (
    <Line text={t} translation={translation} onSay={say} picked={t === speaking} onPick={canSay ? pick : undefined} />
  );

  return (
    <div className="space-y-3">
      {patterns.length > 0 && (
        <div className="space-y-1.5">
          <p className="px-title !text-[12px] text-[var(--px-muted)]"><FormattedMessage id="usage.howToUse" /></p>
          {patterns.map((p) => (
            <div key={p.pattern}>
              <p className="text-[15px] font-bold">{p.pattern}</p>
              {/* Already in the list below when it's one of the word's own examples. */}
              {p.example && !word.examples.includes(p.example) && line(p.example)}
            </div>
          ))}
        </div>
      )}

      {word.examples.length > 0 && (
        <div className="space-y-1.5">
          <p className="px-title !text-[12px] text-[var(--px-muted)]"><FormattedMessage id={canSay ? 'world.practicePickAloud' : 'world.practiceReadAloud'} /></p>
          {word.examples.map((ex, i) => <div key={ex}>{line(ex, word.exampleTranslations?.[i])}</div>)}
        </div>
      )}

      <div className="pt-3 border-t-2 border-[#5a4630]/60 space-y-2">
        <p className="px-title !text-[13px] text-[var(--px-gold)]"><FormattedMessage id="world.practiceYourTurn" values={{ word: headword }} /></p>
        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); if (result) setResult(null); }}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void check(); } }}
          rows={2}
          placeholder={intl.formatMessage({ id: 'world.stelePlaceholder' })}
          className="px-inset px-notch w-full resize-none px-3 py-2.5 text-[17px] font-semibold text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none"
        />
        {uses !== null && (
          <p className={`px-title !text-[12px] flex items-center gap-1.5 ${uses ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>
            <PixelIcon name={uses ? 'check' : 'close'} size={2} />
            <FormattedMessage id={uses ? 'world.steleUsed' : 'world.steleMissing'} />
          </p>
        )}
        {error && <p className="text-[14px] text-[var(--px-bad)]">{error}</p>}
        {locked ? (
          <>
            <p className="text-[14px] text-[var(--px-gold)]"><FormattedMessage id={user ? 'writing.improveProFeature' : 'writing.improveSignInPro'} /></p>
            <PixelButton tone="gold" onClick={() => navigate('/pro')}><PixelIcon name="star" size={2} /> <FormattedMessage id="world.stelePro" /></PixelButton>
          </>
        ) : (
          <PixelButton tone="red" onClick={() => void check()} disabled={!text.trim() || busy}>
            <PixelIcon name="check" size={2} /> <FormattedMessage id="world.practiceCheck" /> <span className="max-sm:hidden">↵</span>
          </PixelButton>
        )}
        {busy && <PixelLoader label={<FormattedMessage id="world.steleCorrecting" />} />}
        {result && !busy && <PxRevision original={result.original} option={result.option} />}
      </div>
    </div>
  );
}

/** A sentence to hear — and, where speech can be scored, to pick and read aloud. */
function Line({ text, translation, onSay, picked, onPick }: {
  text: string;
  translation?: string;
  onSay: (t: string) => void;
  picked: boolean;
  /** Absent when speech can't be scored here: the line is then only for listening. */
  onPick?: (t: string) => void;
}) {
  const body = (
    <>
      <span className={`italic ${onPick && picked ? 'text-[var(--px-text)]' : 'text-[var(--px-muted)]'}`}>“{text}”</span>
      {translation && <span className="block text-[13px] text-[var(--px-muted)] opacity-80">{translation}</span>}
    </>
  );
  return (
    <div>
      <div className={`flex items-start gap-2 ${onPick ? '' : 'border-l-2 border-[#5a4630] pl-2'}`}>
        {onPick ? (
          <button
            onClick={() => onPick(text)}
            data-on={picked}
            aria-pressed={picked}
            className="px-pick px-notch flex-1 min-w-0 flex items-start gap-2 px-2.5 py-1.5 text-left text-[15px] leading-snug"
          >
            <PixelIcon name="mic" size={2} className={`shrink-0 mt-0.5 ${picked ? 'text-[var(--px-gold)]' : 'text-[var(--px-muted)]'}`} />
            <span className="min-w-0">{body}</span>
          </button>
        ) : <p className="flex-1 text-[15px] leading-snug">{body}</p>}
        <button onClick={() => onSay(text)} className={`text-[var(--px-sky)] shrink-0 ${onPick ? 'mt-2' : ''}`} aria-label={text}>
          <PixelIcon name="speaker" size={2} />
        </button>
      </div>
      {onPick && picked && <PxSayExample text={text} />}
    </div>
  );
}
