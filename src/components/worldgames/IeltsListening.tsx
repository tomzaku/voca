import { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ieltsListeningSections, type IeltsListeningSection } from '../../data/englishListening';
import { useScriptPlayer, type ScriptLine } from '../../hooks/useScriptPlayer';
import { assignVoices, scoreAnswers } from '../../lib/listeningRules';
import { RECORDING_VOICES } from '../../lib/tts';
import { playCorrect, playSelect, playWrong } from '../../lib/sfx';
import { PixelButton, PixelChip, PixelIcon } from './pixel';
import { markGiven, nextInLine } from './planNext';
import { useFromPlan } from './world';
import { ChatCaption, ChatReply, KeeperChat } from './KeeperChat';
import { MediaBar } from './pixel/MediaBar';

// IELTS Listening in the Quốc Học exam hall — the Listen page's sections,
// sat the way the real test runs: read the questions, play the recording
// (every speaker keeps one voice, lib/listeningRules assignVoices), answer as
// you go, then hand in. Marked with the same scoreAnswers as the app; the
// transcript and the section's tips open once you've handed in. A chat with
// the keeper (KeeperChat), like every activity: the recording is theirs, the
// answer sheet yours, and the close button on their box goes back a step.

const SECTIONS = ['Section 1', 'Section 2', 'Section 3', 'Section 4'] as const;

export function IeltsListening() {
  // From today's plan: straight into the next section, not the list.
  const fromPlan = useFromPlan();
  const [section, setSection] = useState<IeltsListeningSection | null>(() => (fromPlan ? nextInLine('ielts-listening', ieltsListeningSections) : null));
  const [given] = useState(section);
  useEffect(() => { if (given) markGiven('ielts-listening', given.id); }, [given]);
  const open = (s: IeltsListeningSection) => { playSelect(); setSection(s); };
  if (!section) return <Picker onPick={open} />;
  return <Paper key={section.id} section={section} onSections={() => setSection(null)} />;
}

function Picker({ onPick }: { onPick: (s: IeltsListeningSection) => void }) {
  const intl = useIntl();
  const [part, setPart] = useState<string>('all');
  const shown = part === 'all' ? ieltsListeningSections : ieltsListeningSections.filter((s) => s.section === part);
  return (
    <KeeperChat
      skill="listening"
      caption={<ChatCaption label={<FormattedMessage id="world.ilPick" />} aside={shown.length} />}
      line={intl.formatMessage({ id: 'world.ilAsk' })}
      shows={(
        <div className="flex flex-wrap gap-1.5">
          <PixelChip on={part === 'all'} onClick={() => setPart('all')}>{intl.formatMessage({ id: 'listening.allSections' })}</PixelChip>
          {SECTIONS.map((s) => <PixelChip key={s} on={s === part} onClick={() => setPart(s)}>{s}</PixelChip>)}
        </div>
      )}
      reply={(
        <ChatReply>
          <div className="grid sm:grid-cols-2 gap-2 max-h-[38vh] overflow-y-auto p-0.5">
            {shown.map((s) => (
              <button key={s.id} onClick={() => onPick(s)} className="px-pick px-notch text-left px-3 py-2.5 bg-black/20">
                <span className="block text-[15px] font-extrabold leading-snug">{s.title.replace(/^Section \d\s*[—-]\s*/, '')}</span>
                <span className="block text-[12px] text-[var(--px-muted)] mt-1">
                  {s.section} · {s.topic} · <FormattedMessage id="listening.questionCount" values={{ count: s.questions.length }} />
                </span>
              </button>
            ))}
          </div>
          {/* Random, among the part being looked at. */}
          <PixelButton tone="gold" block onClick={() => onPick(shown[Math.floor(Math.random() * shown.length)])}>
            <PixelIcon name="retry" size={2} /> <FormattedMessage id="world.rpRandom" />
          </PixelButton>
        </ChatReply>
      )}
    />
  );
}

/** What the keeper lays out once you've handed in. */
type Pane = 'transcript' | 'tips';

function Paper({ section, onSections }: { section: IeltsListeningSection; onSections: () => void }) {
  const intl = useIntl();
  const lines = useMemo<ScriptLine[]>(() => {
    const voice = assignVoices(section.transcript.map((t) => t.speaker), RECORDING_VOICES);
    return section.transcript.map((t) => ({ speaker: 'a', text: t.text, voice: voice[t.speaker] }));
  }, [section]);
  const player = useScriptPlayer(lines, null, () => {});
  const [answers, setAnswers] = useState<(number | null)[]>(() => section.questions.map(() => null));
  const [handedIn, setHandedIn] = useState(false);
  const [pane, setPane] = useState<Pane>('transcript');
  const score = scoreAnswers(section.questions, answers);
  const answered = answers.filter((a) => a !== null).length;

  const answer = (q: number, i: number) => {
    if (handedIn) return;
    playSelect();
    setAnswers((a) => a.map((v, k) => (k === q ? i : v)));
  };
  const handIn = () => {
    player.stop();
    setHandedIn(true);
    (score === section.questions.length ? playCorrect : playWrong)();
  };
  const toggle = () => (player.running ? player.stop() : void player.playFrom(0));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector(`[data-line="${player.index}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [player.index]);

  return (
    <KeeperChat
      skill="listening"
      onClose={() => { player.stop(); onSections(); }}
      closeLabel={intl.formatMessage({ id: 'world.ilSections' })}
      caption={<ChatCaption label={section.title.replace(/^Section \d\s*[—-]\s*/, '')} aside={`${section.section} · ${section.topic} · ${section.duration}`} />}
      line={section.description}
      shows={(
        <>
          {/* Line by line, as the test runs it. Jumping to a line opens once
              you've handed in, with the transcript to read along. */}
          <MediaBar
            playing={player.running}
            loading={player.status === 'loading'}
            onToggle={toggle}
            progress={{ kind: 'lines', at: player.index, total: lines.length, onLine: handedIn ? (i) => void player.playLine(i) : undefined }}
          />
          <div className="flex flex-wrap items-center gap-2 mt-2.5 empty:hidden">
            {player.running && player.index >= 0 && (
              <span className="px-title !text-[12px] text-[var(--px-muted)] flex items-center gap-1.5"><PixelIcon name="speaker" size={1} /> {section.transcript[player.index]?.speaker}</span>
            )}
            {handedIn && (
              <>
                <span className="flex-1" />
                <PixelChip on={pane === 'transcript'} onClick={() => setPane('transcript')}><FormattedMessage id="listening.showTranscript" /></PixelChip>
                {!!section.tips?.length && <PixelChip on={pane === 'tips'} onClick={() => setPane('tips')}><FormattedMessage id="listening.tips" /></PixelChip>}
              </>
            )}
          </div>
          {handedIn && pane === 'transcript' && (
            <div ref={listRef} className="mt-3 space-y-2 max-h-[30vh] overflow-y-auto pr-1">
              {section.transcript.map((t, i) => (
                <button
                  key={i}
                  data-line={i}
                  onClick={() => void player.playLine(i)}
                  className="block w-full text-left px-notch px-3 py-2 bg-[#2a221c]"
                  style={{ boxShadow: `inset 0 0 0 2px var(--px-ink)${player.index === i ? ', inset 0 0 0 4px var(--px-gold)' : ''}` }}
                >
                  <span className="px-title !text-[11px] text-[var(--px-muted)] flex items-center gap-1.5 mb-0.5">
                    <PixelIcon name="speaker" size={1} /> {t.speaker}
                  </span>
                  <span className="text-[15px] leading-snug">{t.text}</span>
                </button>
              ))}
            </div>
          )}
          {handedIn && pane === 'tips' && (
            <ul className="mt-3 space-y-1.5 max-h-[30vh] overflow-y-auto pr-1 list-disc pl-5 text-[15px] leading-snug">
              {section.tips?.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          )}
        </>
      )}
      reply={(
        <ChatReply>
          <div className="space-y-3 max-h-[34vh] overflow-y-auto pr-1">
            {section.questions.map((q, qi) => (
              <div key={qi}>
                <p className="text-[15px] font-bold leading-snug mb-1.5">
                  <span className="text-[var(--px-gold)] mr-1.5">{qi + 1}.</span>{q.question}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {q.options.map((opt, oi) => {
                    const picked = answers[qi] === oi;
                    const state = !handedIn ? 'idle' : oi === q.correctIndex ? 'good' : picked ? 'bad' : 'dim';
                    return (
                      <button
                        key={oi}
                        onClick={() => answer(qi, oi)}
                        data-on={!handedIn && picked}
                        data-state={state}
                        disabled={handedIn}
                        className={`px-notch text-left px-2.5 py-1.5 text-[14px] font-bold leading-tight ${handedIn ? 'px-slot' : 'px-pick bg-black/20'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {handedIn ? (
            <p className={`px-title flex items-center gap-2 ${score === section.questions.length ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>
              <PixelIcon name="check" size={2} />
              <FormattedMessage id="listening.scoreCorrect" values={{ score, total: section.questions.length }} />
            </p>
          ) : (
            <PixelButton tone="red" block onClick={handIn} disabled={answered === 0}>
              <FormattedMessage id="world.ilHandIn" /> <span className="opacity-70">{answered}/{section.questions.length}</span>
            </PixelButton>
          )}
        </ChatReply>
      )}
    />
  );
}
