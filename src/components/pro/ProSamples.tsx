import type { ReactNode } from 'react';
import { Icon } from '@iconify/react';

// Small, still examples of what each Pro feature gives back, for the /pro page.
// They're English in every interface language, as the real thing is, and hidden
// from screen readers: the title and text beside each one already say it.

/** The word every sample is built around, so the page reads as one learner's word. */
const WORD = 'reluctant';

/** An AI conversation, and the note it leaves in "My Learnings" when you slip. */
export function ConversationSample() {
  return (
    <div aria-hidden="true" lang="en" className="card-game p-4 sm:p-5 flex flex-col gap-3 text-sm">
      <div className="flex items-center gap-2 pb-3 border-b border-border text-xs text-text-muted">
        <span className="w-2 h-2 rounded-full bg-accent-green" />
        <span className="font-bold text-text-secondary">Work &amp; Career</span>
      </div>
      <p className="self-start max-w-[85%] rounded-2xl rounded-bl-md bg-bg-tertiary px-3.5 py-2.5 text-text-primary">
        Why did you leave your last job?
      </p>
      <p className="self-end max-w-[88%] rounded-2xl rounded-br-md bg-accent-cyan/15 px-3.5 py-2.5 text-text-primary">
        I was reluctant leaving, but I wanted to grow.
      </p>
      <p className="self-start max-w-[85%] rounded-2xl rounded-bl-md bg-bg-tertiary px-3.5 py-2.5 text-text-primary">
        That makes sense. What would you like to learn next?
      </p>
      <div className="mt-1 rounded-2xl border-2 border-accent-green/40 p-3.5 flex flex-col gap-1">
        <span className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-accent-green">
          <Icon icon="lucide:check" className="text-sm" /> Grammar
        </span>
        <s className="text-text-muted">I was reluctant leaving</s>
        <span className="text-base font-bold text-text-primary">I was reluctant <span className="text-accent-green">to leave</span></span>
        <span className="text-text-secondary">After “reluctant”, use “to” and the verb.</span>
      </div>
    </div>
  );
}

function StoryGaps() {
  return (
    <div className="flex flex-col gap-3">
      <p className="leading-relaxed text-text-secondary">
        Mai was <span className="inline-block w-20 border-b-2 border-dashed border-accent-purple align-baseline" /> to open the old letter.
      </p>
      <div className="flex flex-wrap gap-1.5 text-xs font-bold">
        <span className="px-2.5 py-1 rounded-lg bg-accent-purple text-bg-card">{WORD}</span>
        <span className="px-2.5 py-1 rounded-lg bg-bg-card text-text-secondary">grateful</span>
        <span className="px-2.5 py-1 rounded-lg bg-bg-card text-text-secondary">vivid</span>
      </div>
    </div>
  );
}

function Writing() {
  return (
    <div className="flex items-center gap-4">
      <p className="flex-1 leading-relaxed text-text-secondary">
        <s className="text-text-muted">Many people is reluctant for change.</s><br />
        Many people <b className="text-accent-green">are</b> reluctant <b className="text-accent-green">to</b> change.
      </p>
      <span className="shrink-0 text-center leading-none">
        <span className="block text-3xl font-black text-text-primary tabular-nums">6.5</span>
        <span className="block mt-1 text-[11px] text-text-muted">IELTS band</span>
      </span>
    </div>
  );
}

function Dialogue() {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-text-secondary"><b className="mr-2 text-accent-orange">A</b>Are you coming to the party?</p>
      <p className="text-text-secondary"><b className="mr-2 text-accent-cyan">B</b>I’m a bit <b className="text-text-primary">{WORD}</b>. I’m so tired!</p>
    </div>
  );
}

function MindMap() {
  const around: [x: number, y: number, word: string][] = [[46, 16, 'unwilling'], [214, 16, 'hesitant'], [46, 80, 'eager'], [214, 80, 'reluctance']];
  return (
    <svg viewBox="0 0 260 96" className="w-full max-w-[17rem] mx-auto">
      {around.map(([x, y, word]) => (
        <g key={word}>
          <path d={`M130 48 Q ${(130 + x) / 2} ${y} ${x} ${y}`} fill="none" stroke="var(--color-border-light)" strokeWidth="2" />
          <rect x={x - 42} y={y - 12} width="84" height="24" rx="12" fill="var(--color-bg-card)" />
          <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-text-secondary)">{word}</text>
        </g>
      ))}
      <rect x="86" y="33" width="88" height="30" rx="15" fill="var(--color-accent-blue)" />
      <text x="130" y="53" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--color-bg-card)">{WORD}</text>
    </svg>
  );
}

/** A cat that won't get in the bath. */
function Doodle() {
  return (
    <div className="flex items-center justify-center gap-4">
      <svg viewBox="0 0 130 84" className="h-[84px] text-text-primary" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M66 50h58M70 50c0 16 6 24 14 24h24c8 0 12-8 12-24M82 74l-3 6M110 74l3 6" />
        <path d="M76 50c4-5 8 0 12-3s7 3 12 0 8 3 14 1" stroke="var(--color-accent-cyan)" />
        <circle cx="96" cy="36" r="3.5" stroke="var(--color-accent-cyan)" /><circle cx="107" cy="29" r="2.4" stroke="var(--color-accent-cyan)" />
        <path d="M18 78c-3-16 0-26 8-31M50 78c3-14 1-25-6-31M14 80h42" />
        <path d="M21 33 19 17l10 7c4-1 8-1 12 0l9-8-1 17c1 9-5 15-14 15S20 42 21 33Z" />
        <path d="M28 33h3M40 33h3M33 40c2-2 4-2 6 0" /><path d="M14 80C4 76 4 64 10 60" />
        <path d="m57 20 4-5M60 28l6-2" stroke="var(--color-accent-orange)" />
      </svg>
      <span className="font-extrabold text-text-primary">{WORD}</span>
    </div>
  );
}

function Team() {
  const rows: [name: string, words: number, width: string][] = [['Linh', 42, 'w-full'], ['You', 38, 'w-[88%]'], ['Minh', 25, 'w-[60%]']];
  return (
    <div className="flex flex-col gap-1.5 text-xs">
      {rows.map(([name, words, width]) => (
        <div key={name} className="flex items-center gap-2">
          <span className="w-9 font-bold text-text-secondary">{name}</span>
          <span className="flex-1"><span className={`block h-3.5 rounded-full ${width} ${name === 'You' ? 'bg-accent-yellow' : 'bg-border'}`} /></span>
          <span className="w-6 text-right font-bold tabular-nums text-text-muted">{words}</span>
        </div>
      ))}
    </div>
  );
}

const SAMPLES: Record<string, () => ReactNode> = {
  rowImproveWriting: Writing,
  rowStoryGaps: StoryGaps,
  rowDialogues: Dialogue,
  rowMindMap: MindMap,
  rowDoodles: Doodle,
  rowCreateTeam: Team,
};

/** The example for one feature, by its `pro.<key>` label key. */
export function FeatureSample({ feature }: { feature: string }) {
  const Sample = SAMPLES[feature];
  return (
    <div aria-hidden="true" lang="en" className="h-36 px-4 flex flex-col justify-center bg-bg-tertiary text-sm">
      {Sample && <Sample />}
    </div>
  );
}
