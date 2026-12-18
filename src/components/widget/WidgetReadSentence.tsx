import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import { gradeDictation, type DictationGrade } from '../../lib/listeningRules';
import { speakText } from '../../lib/tts';

const MAX_MS = 15000;

/** Read a sentence aloud: what came through is marked word by word, as Shadowing grades it. */
export function WidgetReadSentence({ sentence, onDone }: { sentence: string; onDone: (passed: boolean) => void }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const [grade, setGrade] = useState<DictationGrade | null>(null);
  const recorder = useVoiceRecorder({
    maxMs: MAX_MS,
    onTranscript: (text) => {
      if (!text.trim()) return;
      const g = gradeDictation(sentence, text);
      setGrade(g);
      onDone(g.passed);
    },
  });
  const recording = recorder.phase === 'recording';
  const busy = recorder.phase === 'requesting' || recorder.phase === 'thinking';

  return (
    <div className="space-y-2.5">
      <p className="text-[15px] leading-relaxed">
        {grade
          ? grade.words.map((w, i) => (
            <span key={i} className={w.ok ? 'text-accent-green' : 'text-accent-red underline decoration-dotted'}>{w.word} </span>
          ))
          : sentence}
      </p>
      {recording && recorder.live && <p className="text-[12px] italic text-white/60">“{recorder.live}”</p>}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={recording ? recorder.stop : () => { setGrade(null); void recorder.start(); }}
          disabled={busy || recorder.phase === 'unsupported'}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer disabled:opacity-50 ${recording ? 'bg-accent-red/70 text-white' : 'bg-white text-bg-primary hover:opacity-90'}`}
        >
          <Icon icon={busy ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} width={14} className={busy ? 'animate-spin' : ''} />
          {t(recording ? 'widget.practice.stop' : grade ? 'widget.practice.readAgain' : 'widget.practice.readAloud')}
        </button>
        <button type="button" onClick={() => void speakText(sentence)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-bold bg-white/[0.1] hover:bg-white/[0.16] cursor-pointer">
          <Icon icon="lucide:volume-2" width={14} /> {t('widget.practice.listen')}
        </button>
        {grade && <span className={`ml-auto text-[13px] font-bold ${grade.passed ? 'text-accent-green' : 'text-white/70'}`}>{grade.accuracy}%</span>}
      </div>
      {recorder.phase === 'denied' && <p className="text-[12px] text-white/65">{t('widget.task.micDenied')}</p>}
    </div>
  );
}
