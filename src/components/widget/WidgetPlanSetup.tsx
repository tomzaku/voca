import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { GOAL_OPTIONS, useDailyGoal } from '../../hooks/useDailyGoal';
import { useCourse } from '../../hooks/useCourse';
import { localDateString } from '../../hooks/useStreak';
import { CEFR, IELTS_BANDS, makeChoice, tasksPerDay, type Cefr, type CourseId } from '../../lib/course';
import { glass } from './widgetStyles';

type Step = 'goal' | 'band' | 'level' | 'time';

/**
 * CourseSetup cut down to fit the card: what for, (which band,) what level,
 * how much a day — and the last answer starts the plan. The level test needs
 * more room than this, so it stays in Voca; picking a band here is enough.
 */
export function WidgetPlanSetup({ onLater }: { onLater: () => void }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const [step, setStep] = useState<Step>('goal');
  const [courseId, setCourseId] = useState<CourseId>('everyday');
  const [band, setBand] = useState<string>('6.5');
  const [level, setLevel] = useState<Cefr>('A1');
  const saveGoal = useDailyGoal((s) => s.setGoal);
  const saveCourse = useCourse((s) => s.setCourse);

  const steps: Step[] = courseId === 'ielts' ? ['goal', 'band', 'level', 'time'] : ['goal', 'level', 'time'];
  const at = steps.indexOf(step);

  const start = (n: number) => {
    saveGoal(n);
    saveCourse(makeChoice(courseId, level, courseId === 'ielts' ? band : undefined, localDateString()));
  };

  const title = (id: string) => <p className="text-sm font-semibold">{t(id)}</p>;
  const choice = (key: string, icon: string, label: string, hint: string, onClick: () => void) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/[0.14] cursor-pointer transition-colors ${glass.field}`}
    >
      <Icon icon={icon} width={20} className="shrink-0 text-white/80" />
      <span className="flex-1 min-w-0">
        <span className="block text-[13px] font-semibold">{label}</span>
        <span className="block text-[11px] text-white/65 truncate">{hint}</span>
      </span>
      <Icon icon="lucide:chevron-right" width={14} className="shrink-0 text-white/55" />
    </button>
  );
  const cell = (key: string, label: string, onClick: () => void, on = false) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      className={`py-1.5 rounded-[10px] text-[13px] font-semibold tabular-nums cursor-pointer transition-colors ${
        on ? 'bg-white/30' : 'bg-white/[0.08] hover:bg-white/20'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="h-full flex flex-col gap-2.5">
      <div className="flex items-center gap-2 min-h-6">
        {at > 0 ? (
          <button type="button" onClick={() => setStep(steps[at - 1])} className={`flex items-center gap-0.5 ${glass.muted} hover:text-white cursor-pointer`}>
            <Icon icon="lucide:chevron-left" width={14} /> {t('common.back')}
          </button>
        ) : (
          <span className={glass.heading}>{t('widget.setup.heading')}</span>
        )}
        <span className="flex-1" />
        <span className="flex gap-1" aria-hidden>
          {steps.map((s, i) => (
            <span key={s} className={`h-1 rounded-full transition-all ${i <= at ? 'w-4 bg-white' : 'w-1 bg-white/30'}`} />
          ))}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        {step === 'goal' && (
          <>
            {title('course.goal.title')}
            {choice('everyday', 'lucide:messages-square', t('course.everyday.name'), t('course.everyday.hint'), () => { setCourseId('everyday'); setStep('level'); })}
            {choice('ielts', 'lucide:graduation-cap', t('course.ielts.name'), t('course.ielts.hint'), () => { setCourseId('ielts'); setStep('band'); })}
          </>
        )}

        {step === 'band' && (
          <>
            {title('course.band.title')}
            <div className="grid grid-cols-3 gap-1.5">
              {IELTS_BANDS.map((b) => cell(b, b, () => { setBand(b); setStep('level'); }, band === b))}
            </div>
          </>
        )}

        {step === 'level' && (
          <>
            {title('course.level.title')}
            {choice('beginner', 'lucide:sprout', t('course.level.beginner'), t('course.level.beginnerHint'), () => { setLevel('A1'); setStep('time'); })}
            <p className={`mt-1 ${glass.heading}`}>{t('course.level.know')}</p>
            <div className="grid grid-cols-6 gap-1">
              {CEFR.map((c) => cell(c, c, () => { setLevel(c); setStep('time'); }, level === c && c !== 'A1'))}
            </div>
          </>
        )}

        {step === 'time' && (
          <>
            {title('course.time.title')}
            {GOAL_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => start(n)}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.14] cursor-pointer transition-colors ${glass.field}`}
              >
                <span className="flex-1 text-[13px] font-semibold">{t(`flashcard.start.goal${n}`)}</span>
                <span className="text-[11px] text-white/65">{t('course.time.option', { words: n, tasks: tasksPerDay(n) })}</span>
              </button>
            ))}
          </>
        )}
      </div>

      <button type="button" onClick={onLater} className={`self-center ${glass.link}`}>
        {t('widget.setup.later')}
      </button>
    </div>
  );
}
