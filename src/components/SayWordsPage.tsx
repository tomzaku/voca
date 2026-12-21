import { useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { useCollections } from '../hooks/useCollections';
import { useSayWord, useSayWords } from '../hooks/useSayWords';
import { canScorePronunciation } from '../lib/pronunciation';
import { bareIpa } from '../lib/speechChunks';
import { LevelMeter, PlayButton, SpelledResult } from './pronunciation/parts';
import { TEXT, VERDICT_ID, tone } from './pronunciation/styles';

/** The plan's say-words task on the web: one word, one big mic, then the next word. */
export default function SayWordsPage() {
  const [pool] = useState(() => useCollections.getState().activeWords().map((w) => w.word));
  const intl = useIntl();
  const { word, turn, said, needed, done, next } = useSayWords(pool);

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="card-game border-accent-purple p-5 sm:p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-1">
          <Link to="/plan" className="text-text-muted hover:text-text-primary" aria-label={intl.formatMessage({ id: 'common.back' })}><Icon icon="lucide:arrow-left" /></Link>
          <h1 className="font-title font-black text-lg flex-1"><FormattedMessage id="world.actSayWords" /></h1>
          <span className="text-sm font-bold text-text-muted tabular-nums">{said}/{needed}</span>
        </div>
        <div className="h-2 rounded-full bg-bg-tertiary overflow-hidden">
          <div className="h-full bg-accent-green transition-[width]" style={{ width: `${(said / needed) * 100}%` }} />
        </div>
        {done && (
          <p className="mt-2 text-sm font-bold text-accent-green flex items-center gap-1.5">
            <Icon icon="lucide:check" /> <FormattedMessage id="world.sayDone" />
          </p>
        )}
        {word
          ? <OneWord key={`${word}-${turn}`} word={word} onNext={next} />
          : <p className="mt-6 text-center text-text-muted"><FormattedMessage id="world.steleNoWords" /></p>}
      </div>
    </div>
  );
}

function OneWord({ word, onNext }: { word: string; onNext: () => void }) {
  const intl = useIntl();
  const { data, headword, ipas, take, result, passed, listen } = useSayWord(word, onNext);
  if (!data) {
    return <p className="mt-10 mb-6 text-center text-text-muted"><Icon icon="lucide:loader-circle" className="inline animate-spin mr-2" />{word}</p>;
  }
  const recording = take.phase === 'recording';
  const working = take.phase === 'working';
  // Stored IPA carries its own slashes; drawn bare inside ours, or it reads //…//.
  const ipa = bareIpa(data.phonetics?.['en-US'] ?? ipas[0] ?? '');
  const canSay = canScorePronunciation() && ipas.length > 0;

  return (
    <div className="mt-6 text-center">
      <button onClick={listen} className="inline-flex items-center gap-3 font-title font-black text-5xl text-text-primary hover:text-accent-cyan">
        {headword} <Icon icon="lucide:volume-2" className="text-3xl text-accent-cyan" />
      </button>
      {ipa && <p className="mt-2 text-text-muted">/{ipa}/</p>}
      {data.translation && <p className="mt-1 text-lg font-bold text-accent-cyan">{data.translation}</p>}

      {canSay ? (
        <>
          <button
            onClick={recording ? take.stop : take.start}
            disabled={working}
            aria-label={intl.formatMessage({ id: recording ? 'world.sayStop' : 'world.sayTap' })}
            className={`btn-3d mt-6 inline-flex items-center gap-3 px-7 py-4 text-lg font-bold text-bg-primary disabled:opacity-60 ${recording ? 'bg-accent-red' : 'bg-accent-purple'}`}
          >
            <Icon icon={working ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} className={`text-2xl ${working ? 'animate-spin' : ''}`} />
            <FormattedMessage id={recording ? 'world.sayStop' : result ? 'world.sayAgain' : 'world.sayTap'} />
          </button>
          <div className="mt-4 min-h-[3rem] text-sm">
            {recording && <LevelMeter level={take.level} />}
            {working && <p className="text-text-muted"><FormattedMessage id="pron.checking" /></p>}
            {take.phase === 'denied' && <p className="text-accent-red"><FormattedMessage id="pron.denied" /></p>}
            {take.phase === 'error' && <p className="text-accent-red"><FormattedMessage id="pron.error" /></p>}
            {take.phase === 'idle' && take.empty && <p className="text-text-muted"><FormattedMessage id="pron.nothingHeard" /></p>}
            {result && (
              <div className="space-y-3">
                <p className={`text-lg font-black ${TEXT[tone(result.score)]}`}>{result.score} · <FormattedMessage id={VERDICT_ID[tone(result.score)]} /></p>
                {!passed && (
                  <div className="flex flex-col items-center gap-2">
                    <SpelledResult word={headword} phones={result.phones} active={null} onPick={() => {}} />
                    {take.recordingUrl && <PlayButton url={take.recordingUrl} />}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <p className="mt-5 text-sm text-text-muted"><FormattedMessage id="world.practiceRepeat" /></p>
      )}

      {!passed && (
        <button onClick={onNext} className="mt-3 text-sm font-bold text-text-muted hover:text-text-primary">
          <FormattedMessage id="world.sayNextWord" /> →
        </button>
      )}
    </div>
  );
}
