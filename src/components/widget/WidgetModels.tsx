import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { getTranscriber } from '../../lib/whisperStt';
import { loadVoiceModel } from '../../lib/tts';
import { canScorePronunciation, loadPronunciationModel, pronunciationModelCached } from '../../lib/pronunciation';
import { PHONEME_MODEL_MB } from '../../lib/pronunciationModel';
import { isModelCached } from '../../lib/modelCache';
import { glass } from './widgetStyles';

const WHISPER_ID = 'onnx-community/whisper-tiny.en';

type Status = 'idle' | 'loading' | 'ready' | 'failed';

interface Model {
  id: string;
  icon: string;
  titleId: string;
  hintId: string;
  size: number;
  /** Downloads it; `onProgress` gets 0..100 where the model reports it. */
  load: (onProgress: (p: number) => void) => Promise<unknown>;
  /** Already on this device, so nothing to download. */
  cached: () => Promise<boolean>;
}

const MODELS: Model[] = [
  {
    id: 'voice',
    icon: 'lucide:volume-2',
    titleId: 'widget.models.voice',
    hintId: 'widget.models.voiceHint',
    size: 60,
    load: () => loadVoiceModel(),
    cached: async () => false,
  },
  {
    id: 'listen',
    icon: 'lucide:mic',
    titleId: 'widget.models.listen',
    hintId: 'widget.models.listenHint',
    size: 40,
    load: (onProgress) => getTranscriber(onProgress),
    cached: () => isModelCached(WHISPER_ID),
  },
  ...(canScorePronunciation()
    ? [{
      id: 'pronunciation',
      icon: 'lucide:audio-waveform',
      titleId: 'widget.models.pronunciation',
      hintId: 'widget.models.pronunciationHint',
      size: PHONEME_MODEL_MB,
      load: (onProgress: (p: number) => void) => loadPronunciationModel(onProgress),
      cached: async () => pronunciationModelCached(),
    }]
    : []),
];

/**
 * Voca's on-device speech models, downloaded ahead of time: the Mac app's
 * Speech models window. Each is otherwise fetched the first time it's needed,
 * mid-exercise; the web view keeps them like a browser does.
 */
export function WidgetModels() {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [progress, setProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    for (const model of MODELS) {
      model.cached().then((on) => {
        if (on) setStatus((s) => ({ ...s, [model.id]: s[model.id] ?? 'ready' }));
      });
    }
  }, []);

  const download = (model: Model) => {
    setStatus((s) => ({ ...s, [model.id]: 'loading' }));
    model.load((p) => setProgress((all) => ({ ...all, [model.id]: Math.round(p) }))).then(
      () => setStatus((s) => ({ ...s, [model.id]: 'ready' })),
      () => setStatus((s) => ({ ...s, [model.id]: 'failed' })),
    );
  };

  return (
    <div className="space-y-3">
      <p className={glass.muted}>{t('widget.models.intro')}</p>
      {MODELS.map((model) => {
        const state = status[model.id] ?? 'idle';
        const pct = progress[model.id];
        return (
          <div key={model.id} className={`flex items-center gap-3 p-3 ${glass.field}`}>
            <Icon icon={model.icon} width={18} className="text-white/75 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold">{t(model.titleId)}</p>
              <p className="text-[12px] text-white/60">{t(model.hintId)}</p>
            </div>
            {state === 'ready' ? (
              <span className={glass.chip}>
                <Icon icon="lucide:check" width={12} />
                {t('widget.models.ready')}
              </span>
            ) : state === 'loading' ? (
              <span className={glass.chip}>{pct === undefined ? t('widget.models.loading') : `${pct}%`}</span>
            ) : (
              <button type="button" onClick={() => download(model)} className={`px-3 py-1 ${glass.pill}`}>
                {state === 'failed' ? t('widget.models.retry') : t('widget.models.download', { mb: model.size })}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
