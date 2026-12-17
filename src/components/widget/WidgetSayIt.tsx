import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { usePronunciationCheck } from '../../hooks/usePronunciationCheck';
import { getLearnLanguage } from '../../lib/languages';
import { canScorePronunciation, pronunciationModelCached } from '../../lib/pronunciation';
import { PHONEME_MODEL_MB } from '../../lib/pronunciationModel';
import type { VocabularyWord } from '../../types';
import { LevelMeter, PhoneTile, PlayButton } from '../pronunciation/parts';
import { TEXT, VERDICT_ID, tone } from '../pronunciation/styles';

/** Say the word on the card: Voca's own sound-by-sound check, small enough for the widget. */
export function WidgetSayIt({ data, word }: { data: VocabularyWord; word: string }) {
  const ipas = Object.values(data.phonetics ?? {});
  if (!ipas.length || getLearnLanguage().toLowerCase() !== 'english' || !canScorePronunciation()) return null;
  return <SayIt ipas={ipas} word={word} />;
}

function SayIt({ ipas, word }: { ipas: string[]; word: string }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const { phase, progress, result, empty, level, recordingUrl, start, stop } = usePronunciationCheck(ipas, word);
  const recording = phase === 'recording';
  const working = phase === 'working';
  const micLabel = t(recording ? 'pron.stop' : 'pron.check');
  const done = result && !recording && !working;

  const status = recording
    ? t('pron.listening')
    : working
      ? progress !== null && progress < 100 ? t('pron.downloading', { pct: Math.round(progress) }) : t('pron.checking')
      : phase === 'denied' ? t('widget.task.micDenied')
      : phase === 'error' ? t('pron.error')
      : empty ? t('pron.nothingHeard')
      : result ? t('pron.tapToRetry')
      : pronunciationModelCached() ? t('pron.hint')
      : t('pron.firstTime', { mb: PHONEME_MODEL_MB });

  return (
    <div className="rounded-[10px] border border-white/20 bg-white/[0.06] p-2.5 space-y-2">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={recording ? stop : start}
          disabled={working}
          aria-label={micLabel}
          title={micLabel}
          className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors disabled:opacity-60 ${
            recording ? 'bg-accent-red/70' : 'bg-white/15 hover:bg-white/25'
          }`}
          // The halo grows with your voice: proof the mic is hearing you.
          style={recording ? { boxShadow: `0 0 0 ${3 + level * 10}px rgba(239, 68, 68, 0.2)` } : undefined}
        >
          <Icon
            icon={working ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'}
            width={16}
            className={working ? 'animate-spin' : ''}
          />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold leading-tight">
            {done
              ? <span className={TEXT[tone(result.score)]}>{result.score} · {t(VERDICT_ID[tone(result.score)])}</span>
              : t('pron.sayWord', { word })}
          </p>
          {recording ? <LevelMeter level={level} /> : <p className="text-[11px] text-white/65 leading-snug">{status}</p>}
        </div>
      </div>
      {done && (
        <div className="animate-fade-in">
          <div className="flex flex-wrap gap-1" role="list" aria-label={t('pron.sounds')}>
            {/* Tiles only: the coaching links into Voca's IPA chart, which needs the full app. */}
            {result.phones.map((p, i) => <PhoneTile key={i} phone={p} active={false} onClick={() => {}} />)}
          </div>
          {recordingUrl && <PlayButton url={recordingUrl} />}
        </div>
      )}
    </div>
  );
}
