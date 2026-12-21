import { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { podcasts, podcastTopics, type Podcast as Episode } from '../../data/englishListening';
import { usePodcastPlayer } from '../../hooks/useEpisodePlayer';
import { clock } from '../../lib/podcastAudio';
import { splitSentences } from '../../lib/listeningRules';
import { playSelect } from '../../lib/sfx';
import { PixelButton, PixelChip, PixelIcon } from './pixel';
import { ChatCaption, ChatReply, KeeperChat } from './KeeperChat';
import { markGiven, nextInLine } from './planNext';
import { useFromPlan } from './world';

// Podcasts at the royal theatre — the Listen page's episodes, followed a
// sentence at a time (lib/listeningRules splitSentences) so the line being
// said lights up and any line can be replayed. A recorded episode streams as
// one file and its timed transcript drives the highlight (useEpisodePlayer);
// one with no recording yet is read sentence by sentence (the role-plays'
// script player). Hide the text to listen first; the key words and
// discussion questions are a tab away. A chat with the keeper (KeeperChat),
// like every activity: the episode and its script are theirs, the words and
// questions to take away yours, and the close button on their box goes back
// to the episodes.

/** What's open on your side of the chat, if anything. */
type Pane = 'words' | 'discuss' | null;

export function Podcast() {
  // From today's plan: straight into the next episode, not the list.
  const fromPlan = useFromPlan();
  const [episode, setEpisode] = useState<Episode | null>(() => (fromPlan ? nextInLine('podcast', podcasts) : null));
  const [given] = useState(episode);
  useEffect(() => { if (given) markGiven('podcast', given.id); }, [given]);
  const open = (e: Episode) => { playSelect(); setEpisode(e); };
  const random = () => {
    const pool = podcasts.filter((p) => p.id !== episode?.id);
    open(pool[Math.floor(Math.random() * pool.length)]);
  };
  if (!episode) return <Picker onPick={open} onRandom={random} />;
  return <Episode key={episode.id} episode={episode} onEpisodes={() => setEpisode(null)} onRandom={random} />;
}

function Picker({ onPick, onRandom }: { onPick: (e: Episode) => void; onRandom: () => void }) {
  const intl = useIntl();
  const [topic, setTopic] = useState<string>('all');
  const shown = topic === 'all' ? podcasts : podcasts.filter((p) => p.topic === topic);
  return (
    <KeeperChat
      skill="listening"
      caption={<ChatCaption label={<FormattedMessage id="world.podPick" />} aside={shown.length} />}
      line={intl.formatMessage({ id: 'world.podAsk' })}
      shows={(
        <div className="flex flex-wrap gap-1.5">
          <PixelChip on={topic === 'all'} onClick={() => setTopic('all')}>{intl.formatMessage({ id: 'listening.all' })}</PixelChip>
          {podcastTopics.map((t) => <PixelChip key={t} on={t === topic} onClick={() => setTopic(t)}>{t}</PixelChip>)}
        </div>
      )}
      reply={(
        <ChatReply>
          <div className="grid sm:grid-cols-2 gap-2 max-h-[38vh] overflow-y-auto p-0.5">
            {shown.map((p) => (
              <button key={p.id} onClick={() => onPick(p)} className="px-pick px-notch text-left px-3 py-2.5 bg-black/20">
                <span className="block text-[15px] font-extrabold leading-snug">{p.title}</span>
                <span className="block text-[12px] text-[var(--px-muted)] mt-1">{p.topic} · {p.level} · {p.duration}</span>
              </button>
            ))}
          </div>
          <PixelButton tone="gold" block onClick={onRandom}>
            <PixelIcon name="retry" size={2} /> <FormattedMessage id="world.rpRandom" />
          </PixelButton>
        </ChatReply>
      )}
    />
  );
}

function Episode({ episode, onEpisodes, onRandom }: { episode: Episode; onEpisodes: () => void; onRandom: () => void }) {
  const intl = useIntl();
  const sentences = useMemo(() => splitSentences(episode.script), [episode]);
  const [at, setAt] = useState(0);
  const player = usePodcastPlayer(sentences, () => setAt(0));
  const { recorded } = player;
  const [pane, setPane] = useState<Pane>(null);
  const [hidden, setHidden] = useState(false);
  // Sentences already said stay readable when the text is hidden — you hear
  // it first, then see what it was.
  const [heard, setHeard] = useState(-1);
  if (player.index > heard) setHeard(player.index);
  // Where Play picks up after a stop.
  if (player.index >= 0 && player.index !== at) setAt(player.index);

  const toggle = () => (player.running ? player.stop() : player.playFrom(at));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Keep the sentence being said in view.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector(`[data-line="${player.index}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [player.index]);

  const tabs: { id: Exclude<Pane, null>; labelId: string; show: boolean }[] = [
    { id: 'words', labelId: 'listening.keyVocabulary', show: !!episode.vocabulary?.length },
    { id: 'discuss', labelId: 'listening.discussionQuestions', show: !!episode.discussionQuestions?.length },
  ];

  return (
    <KeeperChat
      skill="listening"
      onClose={() => { player.stop(); onEpisodes(); }}
      closeLabel={intl.formatMessage({ id: 'world.podEpisodes' })}
      caption={<ChatCaption label={episode.title} aside={`${episode.topic} · ${episode.level} · ${episode.duration}`} />}
      line={episode.description}
      shows={(
        <>
          <div className="flex flex-wrap items-center gap-2">
            <PixelButton tone="sky" onClick={toggle}>
              <PixelIcon name={player.running ? 'close' : 'play'} size={2} />
              <FormattedMessage id={player.running ? 'listening.stop' : 'listening.play'} /> <span className="opacity-70 max-sm:hidden">␣</span>
            </PixelButton>
            <PixelChip on={hidden} onClick={() => setHidden((h) => !h)}>
              <span className="inline-flex items-center gap-1.5"><PixelIcon name="eye" size={2} /><FormattedMessage id="world.podHideText" /></span>
            </PixelChip>
            <span className="flex-1" />
            {player.index >= 0 && (
              <span className="text-[13px] font-bold tabular-nums text-[var(--px-muted)]">{player.index + 1} / {sentences.length}</span>
            )}
          </div>
          {recorded && <Scrubber time={player.time} duration={recorded.duration} onSeek={player.playAt} />}
          {/* Shorter while your side has the words or questions open, so the
              two boxes still fit the room together. */}
          <div ref={listRef} className={`mt-3 ${pane ? 'max-h-[16vh]' : 'max-h-[30vh]'} overflow-y-auto pr-1 text-[16px] leading-relaxed text-[#f6f1e6]`}>
            {sentences.map((text, i) => {
              const current = player.index === i;
              const masked = hidden && i > heard;
              return (
                // A span, not a button: buttons can't flow inline, and the
                // script should read as paragraphs.
                <span
                  key={i}
                  role="button"
                  tabIndex={0}
                  data-line={i}
                  title={recorded ? clock(recorded.lines[i].start) : undefined}
                  onClick={() => { setAt(i); player.playLine(i); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') { setAt(i); player.playLine(i); } }}
                  className={`cursor-pointer mr-1 px-0.5 rounded-sm ${current ? 'bg-[var(--px-gold)] text-[var(--px-ink)] [text-shadow:none]' : masked ? 'text-[var(--px-muted)] tracking-widest' : 'hover:text-[var(--px-gold)]'}`}
                >
                  {masked ? '• • • •' : text}
                </span>
              );
            })}
          </div>
        </>
      )}
      reply={(
        <ChatReply>
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.filter((t) => t.show).map((t) => (
              <PixelChip key={t.id} on={pane === t.id} onClick={() => setPane((p) => (p === t.id ? null : t.id))}><FormattedMessage id={t.labelId} /></PixelChip>
            ))}
            <span className="flex-1" />
            <PixelButton tone="paper" size="sm" onClick={() => { player.stop(); onRandom(); }}>
              <PixelIcon name="retry" size={2} /> <FormattedMessage id="world.rpRandom" />
            </PixelButton>
          </div>
          {pane === 'words' && (
            <div className="space-y-2 max-h-[22vh] overflow-y-auto pr-1">
              {episode.vocabulary?.map((v) => (
                <p key={v.word} className="text-[15px] leading-snug">
                  <span className="font-extrabold text-[var(--px-sky)] mr-2">{v.word}</span>
                  <span className="text-[var(--px-muted)]">{v.definition}</span>
                </p>
              ))}
            </div>
          )}
          {pane === 'discuss' && (
            <ol className="space-y-2 max-h-[22vh] overflow-y-auto pr-1 list-decimal pl-5 text-[15px] leading-snug">
              {episode.discussionQuestions?.map((q) => <li key={q}>{q}</li>)}
            </ol>
          )}
        </ChatReply>
      )}
    />
  );
}

/** Where the episode is, and a tap anywhere along it to jump there. */
function Scrubber({ time, duration, onSeek }: { time: number; duration: number; onSeek: (seconds: number) => void }) {
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onSeek(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * duration);
  };
  return (
    <div className="flex items-center gap-2 mt-3">
      <span className="text-[13px] font-bold tabular-nums text-[var(--px-muted)] w-10 text-right">{clock(time)}</span>
      <div onPointerDown={seek} className="flex-1 h-2 rounded-full cursor-pointer bg-black/40 relative overflow-hidden">
        <div className="absolute inset-y-0 left-0 rounded-full bg-[var(--px-gold)]" style={{ width: `${Math.min(100, (time / duration) * 100)}%` }} />
      </div>
      <span className="text-[13px] font-bold tabular-nums text-[var(--px-muted)] w-10">{clock(duration)}</span>
    </div>
  );
}
