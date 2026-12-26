import { FormattedMessage } from 'react-intl';
import { useIeltsResults } from '../../hooks/useIeltsResults';
import type { IeltsSitting } from '../../hooks/useIeltsSitting';
import { Mock } from '../IeltsMockPage';
import { SpeakingBands } from '../IeltsSpeakingScore';
import { BAR_BUTTON, StageBar } from './StageBar';

/** The mock test's Speaking: the same one the Speak page sits, its bands kept with this test. */
export function SpeakingStage({ test, onExit }: { test: IeltsSitting; onExit: () => void }) {
  return test.sitting && <Mock choice={{}} exam={{ id: test.sitting.id, onFinished: () => test.finish('speaking'), onExit }} onAgain={onExit} />;
}

/** What the examiner said, afterwards. */
export function SpeakingReview({ mock, onExit }: { mock: string; onExit: () => void }) {
  const { results } = useIeltsResults();
  const parts = results.filter((r) => r.mock === mock && r.skill === 'speaking' && r.feedback).slice(0, 3).reverse();
  return (
    <>
      <div className="space-y-4">
        {parts.map((r) => (
          <section key={`${r.at}:${r.itemId}`} className="rounded-2xl border border-border bg-bg-card p-4 sm:p-6"><SpeakingBands saved={{ ...r.feedback!, at: r.at }} /></section>
        ))}
      </div>
      <StageBar><button onClick={onExit} className={BAR_BUTTON}><FormattedMessage id="ielts.done" /></button></StageBar>
    </>
  );
}
