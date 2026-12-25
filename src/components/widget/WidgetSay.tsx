import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useCollections } from '../../hooks/useCollections';
import { useSayWord, useSayWords } from '../../hooks/useSayWords';
import { canScorePronunciation } from '../../lib/pronunciation';
import { LevelMeter, PlayButton, SpelledResult } from '../pronunciation/parts';
import { TEXT, VERDICT_ID, tone } from '../pronunciation/styles';

/** The plan's say-words task in the widget: a word, a mic, say it — the next word comes by itself. */
export function WidgetSay() {
  const intl = useIntl();
  const [pool] = useState(() => useCollections.getState().activeWords().map((w) => w.word));
  const { word, turn, said, needed, done, next } = useSayWords(pool);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-[11px]">
        <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full rounded-full bg-accent-green transition-[width]" style={{ width: `${(said / needed) * 100}%` }} />
        </div>
        <span className="tabular-nums text-white/70">
          {done ? intl.formatMessage({ id: 'world.sayDone' }) : intl.formatMessage({ id: 'world.sayProgress' }, { said, needed })}
        </span>
      </div>
      {word
        ? <OneWord key={`${word}-${turn}`} word={word} onNext={next} />
        : <p className="text-[13px] text-white/70">{intl.formatMessage({ id: 'world.steleNoWords' })}</p>}
    </div>
  );
}

function OneWord({ word, onNext }: { word: string; onNext: () => void }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const { data, headword, ipas, take, result, passed, listen } = useSayWord(word, onNext);
  if (!data) return <p className="py-6 text-center text-[13px] text-white/70"><Icon icon="lucide:loader-circle" className="inline animate-spin mr-1.5" />{word}</p>;
  const recording = take.phase === 'recording';
  const working = take.phase === 'working';
  const ipa = data.phonetics?.['en-US'] ?? ipas[0];
  const canSay = canScorePronunciation() && ipas.length > 0;

  return (
    <div className="flex flex-col items-center text-center gap-1.5">
      <button type="button" onClick={listen} className="inline-flex items-center gap-2 text-[28px] font-black leading-tight cursor-pointer hover:text-white/80">
        {headword} <Icon icon="lucide:volume-2" width={20} className="text-white/70" />
      </button>
      {ipa && <p className="text-[12px] text-white/65">/{ipa}/</p>}
      {data.translation && <p className="text-[14px] font-semibold">{data.translation}</p>}

      {canSay ? (
        <>
          <button
            type="button"
            onClick={recording ? take.stop : take.start}
            disabled={working}
            className={`mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[14px] font-bold cursor-pointer transition-colors disabled:opacity-60 ${
              recording ? 'bg-accent-red/80' : 'bg-white/20 hover:bg-white/30'
            }`}
            style={recording ? { boxShadow: `0 0 0 ${3 + take.level * 10}px rgba(239, 68, 68, 0.2)` } : undefined}
          >
            <Icon icon={working ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} width={18} className={working ? 'animate-spin' : ''} />
            {t(recording ? 'world.sayStop' : result ? 'world.sayAgain' : 'world.sayTap')}
          </button>
          <div className="min-h-[1.5rem] text-[12px] w-full">
            {recording && <div className="flex justify-center"><LevelMeter level={take.level} /></div>}
            {working && <p className="text-white/65">{t('pron.checking')}</p>}
            {take.phase === 'denied' && <p className="text-accent-red">{t('widget.task.micDenied')}</p>}
            {take.phase === 'error' && <p className="text-accent-red">{t('pron.error')}</p>}
            {take.phase === 'idle' && take.empty && <p className="text-white/65">{t('pron.nothingHeard')}</p>}
            {result && (
              <div className="flex flex-col items-center gap-1.5">
                <p className={`text-[14px] font-bold ${TEXT[tone(result.score)]}`}>{result.score} · {t(VERDICT_ID[tone(result.score)])}</p>
                {!passed && <SpelledResult word={headword} phones={result.phones} active={null} onPick={() => {}} />}
                {!passed && take.recordingUrl && <PlayButton url={take.recordingUrl} />}
              </div>
            )}
          </div>
        </>
      ) : (
        <p className="text-[12px] text-white/65">{t('world.practiceRepeat')}</p>
      )}

      {!passed && (
        <button type="button" onClick={onNext} className="text-[12px] font-semibold text-white/65 hover:text-white cursor-pointer">
          {t('world.sayNextWord')} →
        </button>
      )}
    </div>
  );
}
