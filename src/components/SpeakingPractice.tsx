// "Speaking" — Pro feature on /history: pick up to MAX_WORDS words (starting
// from the same smart-sampling the Quiz button uses, then hand-adjustable)
// and an optional topic, and an AI writes a short scripted dialogue that uses
// them. An open dialogue is practised with the same player as the "Daily
// Dialogue" tab (scriptPractice.tsx): take a part and say it, or only listen.
// Generated dialogues are stored server-side
// (`speaking` resource), so reopening this view shows history instead of
// paying for a new AI call.

import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import toast from 'react-hot-toast';
import { FormattedMessage, useIntl, type IntlShape } from 'react-intl';
import { useVocabularyStore } from '../hooks/useVocabulary';
import { progressLookup } from '../lib/progress';
import { sampleSmartWords } from '../lib/smartSample';
import { parseCloze } from '../lib/wordService';
import { CONV_VOICE_A, CONV_VOICE_B } from '../lib/tts';
import { dialogueTopics } from '../data/englishDialogues';
import {
  createSpeakingDialogue,
  deleteSpeakingDialogue,
  fetchSpeakingDialogues,
  type SpeakingDialogue,
  type SpeakingDraft,
} from '../lib/speakingApi';
import {
  PlayerBar, PracticeDock, Transcript, YourTurnBar, InlineTurnSummary,
  useTurnLog, useShadowing, useHandsFree, useShowLines,
} from './scriptPractice';
import { useScriptPlayer, type Mode } from '../hooks/useScriptPlayer';
import { PeekText } from './PeekText';
import { useGameWordPool } from '../hooks/useGameWordPool';
import { FilterTabs } from './FilterTabs';

interface Props {
  /** The filtered word pool this view samples from — same pool Quiz uses.
   *  Omit to let the player pick their own list (Recent/Saved/Struggling/…)
   *  right here — History's inline row still passes its own filtered words. */
  words?: string[];
  /** Write a conversation from `words` straight away, skipping the setup. */
  startNow?: boolean;
  onBack: () => void;
}

const MIN_WORDS = 3;
/** Most words one conversation takes. */
export const MAX_SPEAKING_WORDS = 16;
const MAX_WORDS = MAX_SPEAKING_WORDS;
const SPEAKING_VOICES = { a: CONV_VOICE_A, b: CONV_VOICE_B } as const;
/** '' stands for "no preference" — the server asks the model to pick a topic. */
const TOPIC_OPTIONS = ['', ...dialogueTopics] as const;

function timeAgo(intl: IntlShape, iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  const rel = { numeric: 'auto', style: 'narrow' } as const;
  if (mins < 1) return intl.formatRelativeTime(0, 'minute', rel);
  if (mins < 60) return intl.formatRelativeTime(-mins, 'minute', rel);
  const hours = Math.round(mins / 60);
  if (hours < 24) return intl.formatRelativeTime(-hours, 'hour', rel);
  const days = Math.round(hours / 24);
  if (days < 30) return intl.formatRelativeTime(-days, 'day', rel);
  return intl.formatDate(iso, { month: 'short', day: 'numeric' });
}

/** Plain text for TTS — the `[[ ]]` target-word markers stripped. */
function plainText(text: string): string {
  return parseCloze(text).segments.map((s) => s.value).join('');
}

/** A dialogue line, every word hoverable for its definition (`PeekText` — the
 *  same word-peek popup used in the flash card's revealed definition/examples),
 *  with the `[[ ]]`-wrapped target word additionally bolded green — same
 *  bracket convention Story Gaps' AI paragraphs use (`parseCloze`). */
function DialogueLineText({ text }: { text: string }) {
  const { segments } = parseCloze(text);
  return (
    <>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <PeekText key={i} text={seg.value} />
        ) : (
          <PeekText key={i} text={seg.value} className="font-semibold text-accent-green" />
        ),
      )}
    </>
  );
}

const TONES = { a: 'green', b: 'cyan' } as const;

/**
 * One generated dialogue, practised like a daily dialogue: the script as a
 * chat, with the cast and Play docked under it. It opens with the learner as
 * the second speaker — these are their own review words, and saying them is
 * the point — and "Listen only" is one switch away.
 *
 * A finished role-play is practice only: it doesn't reschedule the words the
 * way a quiz answer does, since a line read aloud says little about recall.
 */
function GeneratedDialogue({ dialogue, onDelete }: { dialogue: SpeakingDialogue; onDelete: () => void }) {
  const intl = useIntl();
  const [mode, setMode] = useState<Mode>('b');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  // Spoken and scored without the `[[ ]]` markers; the bubbles keep them, as
  // the highlight on each review word. Memoised: the player stops whenever
  // its lines change identity.
  const lines = useMemo(
    () => dialogue.lines.map((l) => ({ speaker: l.speaker, text: plainText(l.text), voice: SPEAKING_VOICES[l.speaker] })),
    [dialogue],
  );

  const log = useTurnLog();
  const { fresh: freshRun, record, finish: endRun } = log;
  const [handsFree, setHandsFree] = useHandsFree();
  const [shadow, setShadow] = useShadowing();
  const [showLines, setShowLines] = useShowLines();

  const finish = useCallback(() => {
    if (mode === 'listen') return;
    endRun();
  }, [mode, endRun]);
  const player = useScriptPlayer(lines, mode === 'listen' ? null : mode, finish, shadow);

  const reveal = (i: number) => setRevealed((prev) => new Set(prev).add(i));
  const continueTurn = () => { reveal(player.index); player.resume(); };
  const pickMode = (m: Mode) => { setMode(m); setRevealed(new Set()); freshRun(); };
  const replay = () => { freshRun(); setRevealed(new Set()); void player.playFrom(0); };

  return (
    <article className="min-w-0">
      <header className="rounded-xl border border-border bg-bg-card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-text-primary leading-tight">{dialogue.title}</h2>
            <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">{dialogue.situation}</p>
          </div>
          <button
            onClick={onDelete}
            title={intl.formatMessage({ id: 'speaking.deleteConversation' })}
            aria-label={intl.formatMessage({ id: 'speaking.deleteConversation' })}
            className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors"
          >
            <Icon icon="lucide:trash-2" />
          </button>
        </div>
        {dialogue.words.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted mr-1"><FormattedMessage id="speaking.wordsPracticed" /></span>
            {dialogue.words.map((w) => (
              <span key={w} className="text-xs px-2 py-0.5 rounded-full bg-accent-green/10 text-accent-green font-semibold">{w}</span>
            ))}
          </div>
        )}
      </header>

      <Transcript
        lines={lines}
        names={dialogue.speakers}
        tones={TONES}
        mode={mode}
        player={player}
        revealed={revealed}
        showAll={shadow || showLines}
        onReveal={(i) => (player.status === 'waiting' && player.index === i ? continueTurn() : reveal(i))}
        renderText={(_, i) => <DialogueLineText text={dialogue.lines[i].text} />}
      />

      <InlineTurnSummary log={log} lines={lines} matchScript onReplay={replay} always />

      <PracticeDock>
        {player.status === 'waiting' && (
          <YourTurnBar
            key={player.index}
            title={intl.formatMessage({ id: 'conversation.yourTurn' })}
            hint={shadow
              ? intl.formatMessage({ id: 'speaking.shadowHint' })
              : intl.formatMessage({ id: 'conversation.sayLineHint' })}
            onContinue={continueTurn}
            say={lines[player.index]?.text}
            continueLabel={shadow ? intl.formatMessage({ id: 'speaking.shadowContinue' }) : undefined}
            onAnswered={() => reveal(player.index)}
            scripted
            handsFree={handsFree}
            onResult={(r) => record(player.index, r)}
          />
        )}
        <PlayerBar
          names={dialogue.speakers}
          roles={['a', 'b']}
          mode={mode}
          onMode={pickMode}
          player={player}
          total={lines.length}
          shadow={shadow}
          onShadow={setShadow}
          showLines={showLines}
          onShowLines={setShowLines}
          handsFree={handsFree}
          onHandsFree={setHandsFree}
          onStart={freshRun}
        />
      </PracticeDock>
    </article>
  );
}

/** A dialogue while it's being written: read along as the lines come. */
function DraftDialogue({ draft }: { draft: SpeakingDraft }) {
  return (
    <article className="min-w-0" aria-busy>
      <header className="rounded-xl border border-border bg-bg-card p-4 sm:p-5">
        <h2 className="text-lg font-extrabold text-text-primary leading-tight">{draft.title}</h2>
        <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">{draft.situation}</p>
      </header>
      <div className="mt-4 space-y-3 rounded-xl border border-border bg-bg-tertiary/30 px-3 py-4 sm:px-5">
        {draft.lines.map((l, i) => (
          <div key={i} className={`flex flex-col animate-fade-in ${l.speaker === 'b' ? 'items-end' : 'items-start'}`}>
            <span className="text-[10px] font-semibold mb-1 px-1 text-text-muted">{draft.speakers[l.speaker]}</span>
            <p className="max-w-[85%] rounded-2xl border border-border bg-bg-card px-3.5 py-2.5 text-sm leading-relaxed text-text-primary">
              <DialogueLineText text={l.text} />
            </p>
          </div>
        ))}
        <p role="status" className="flex items-center justify-center gap-2 pt-1 text-xs text-text-muted">
          <Icon icon="lucide:loader-circle" className="animate-spin" /> <FormattedMessage id="speaking.writingConversation" />
        </p>
      </div>
    </article>
  );
}

function initialCount(poolSize: number): number {
  return Math.max(MIN_WORDS, Math.min(6, poolSize));
}

export function SpeakingPractice({ words: explicitWords, startNow = false, onBack }: Props) {
  const intl = useIntl();
  const explicit = explicitWords !== undefined;
  const pool = useGameWordPool('recent', !explicit);
  const words = explicit ? explicitWords! : pool.words;

  const [history, setHistory] = useState<SpeakingDialogue[] | null>(null);
  const [active, setActive] = useState<SpeakingDialogue | null>(null);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(
    startNow
      ? words.slice(0, MAX_WORDS)
      : sampleSmartWords(words, initialCount(words.length), progressLookup(useVocabularyStore.getState().progress)),
  ));
  const [topic, setTopic] = useState<string>('');
  const [generating, setGenerating] = useState(startNow);
  const [draft, setDraft] = useState<SpeakingDraft | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchSpeakingDialogues().then((list) => { if (!cancelled) setHistory(list); });
    return () => { cancelled = true; };
  }, []);

  // Reset to a fresh smart-sampled batch — the same 50/50 difficult/new mix
  // the Quiz button's "Smart" select uses.
  const smartPick = () => {
    const prog = progressLookup(useVocabularyStore.getState().progress);
    setPicked(new Set(sampleSmartWords(words, initialCount(words.length), prog)));
  };

  // With no explicit list, the pool comes from a filter the player can change
  // right here — re-sample the picked batch whenever it does. Content-keyed
  // (not the array reference) so a caller re-render can't reset a mid-pick
  // selection under an explicit list.
  const wordsKey = words.join('|');
  useEffect(() => {
    if (explicit) return;
    const prog = progressLookup(useVocabularyStore.getState().progress);
    setPicked(new Set(sampleSmartWords(words, initialCount(words.length), prog)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordsKey, explicit]);

  const toggleWord = (word: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else if (next.size < MAX_WORDS) next.add(word);
      else toast(intl.formatMessage({ id: 'speaking.maxWordsToast' }, { max: MAX_WORDS }));
      return next;
    });
  };

  const generate = async () => {
    setGenerating(true);
    try {
      const dialogue = await createSpeakingDialogue([...picked], topic, setDraft);
      setHistory((h) => [dialogue, ...(h ?? [])]);
      setActive(dialogue);
    } catch (err) {
      toast.error((err as Error).message || intl.formatMessage({ id: 'speaking.generateFailed' }));
    } finally {
      setGenerating(false);
      setDraft(null);
    }
  };

  // Once per mount — StrictMode runs effects twice, and each one is an AI call.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!startNow || autoStarted.current) return;
    autoStarted.current = true;
    void generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (id: string) => {
    setHistory((h) => (h ?? []).filter((d) => d.id !== id));
    if (active?.id === id) setActive(null);
    try {
      await deleteSpeakingDialogue(id);
    } catch {
      toast.error(intl.formatMessage({ id: 'speaking.deleteFailed' }));
    }
  };

  const header = (
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={active && !startNow ? () => setActive(null) : onBack}
        className="w-10 h-10 rounded-xl bg-bg-card border border-border text-text-secondary flex items-center justify-center shrink-0 hover:border-border-light transition-colors"
      >
        <Icon icon="lucide:arrow-left" className="text-xl" />
      </button>
      <div>
        <h1 className="font-display text-2xl font-bold text-text-primary leading-none">
          <FormattedMessage id="speaking.practiceTitle" />
        </h1>
        <p className="text-xs text-text-muted font-medium mt-1">
          {active || draft ? (active ?? draft)!.topic : intl.formatMessage({ id: 'speaking.practiceSubtitle' })}
        </p>
      </div>
    </div>
  );

  // ── Viewer: one generated dialogue ──
  if (active) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        {header}
        <GeneratedDialogue key={active.id} dialogue={active} onDelete={() => remove(active.id)} />
      </div>
    );
  }

  if (draft) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        {header}
        <DraftDialogue draft={draft} />
      </div>
    );
  }

  // Started from a ready-made set: nothing to set up while it's being written.
  if (startNow && generating) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        {header}
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-sm text-text-muted">
          <Icon icon="lucide:loader-circle" className="text-4xl animate-spin" />
          <FormattedMessage id="speaking.writingConversation" />
        </div>
      </div>
    );
  }

  // ── Setup: past conversations + new-conversation builder ──
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {header}

      {history === null ? (
        <div className="py-10 flex items-center justify-center gap-2 text-sm text-text-muted">
          <div className="w-4 h-4 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
          <FormattedMessage id="speaking.loadingConversations" />
        </div>
      ) : history.length > 0 ? (
        <div className="space-y-2 mb-8">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2"><FormattedMessage id="speaking.yourConversations" /></p>
          {history.map((d) => (
            <button
              key={d.id}
              onClick={() => setActive(d)}
              className="w-full text-left px-4 py-3 rounded-lg border border-border bg-bg-card hover:bg-bg-hover/50 transition-colors flex items-center gap-3"
            >
              <span className="w-8 h-8 rounded-lg bg-accent-green/10 text-accent-green flex items-center justify-center shrink-0">
                <Icon icon="lucide:message-circle" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-text-primary truncate">{d.title}</span>
                <span className="block text-[11px] text-text-muted mt-0.5">
                  {d.topic} · <FormattedMessage id="speaking.lineCount" values={{ count: d.lines.length }} /> · {timeAgo(intl, d.createdAt)}
                </span>
              </span>
              <Icon icon="lucide:chevron-right" className="text-text-muted shrink-0" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="rounded-lg border border-border bg-bg-card p-5">
        <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3"><FormattedMessage id="speaking.newConversation" /></p>

        {/* No explicit list from the caller — pick which words this round draws from. */}
        {!explicit && (
          <div className="mb-4">
            <FilterTabs active={pool.filter} counts={pool.counts} onSelect={pool.setFilter} />
          </div>
        )}

        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-text-muted">
            <FormattedMessage
              id="speaking.pickWords"
              values={{
                max: MAX_WORDS,
                count: picked.size,
                b: (c) => <span className="text-text-secondary font-medium">{c}</span>,
              }}
            />
          </p>
          <button
            onClick={smartPick}
            title={intl.formatMessage({ id: 'speaking.smartPickTitle' })}
            className="text-xs px-2.5 py-1 rounded-full border border-border text-text-muted hover:text-text-secondary hover:border-border-light transition-colors flex items-center gap-1"
          >
            <Icon icon="lucide:shuffle" className="text-[11px]" /> <FormattedMessage id="speaking.smartPick" />
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-4 max-h-40 overflow-y-auto">
          {words.map((w) => {
            const on = picked.has(w);
            return (
              <button
                key={w}
                onClick={() => toggleWord(w)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all border ${
                  on
                    ? 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20'
                    : 'bg-bg-tertiary text-text-muted border-transparent hover:text-text-secondary'
                }`}
              >
                {on && <Icon icon="lucide:check" className="inline text-[10px] mr-1 -mt-0.5" />}
                {w}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-text-muted mb-2"><FormattedMessage id="speaking.topic" /></p>
        <div className="flex flex-wrap gap-1.5 mb-5">
          {TOPIC_OPTIONS.map((t) => (
            <button
              key={t || 'surprise'}
              onClick={() => setTopic(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                topic === t
                  ? 'bg-accent-yellow/10 text-accent-yellow border-accent-yellow/20'
                  : 'bg-bg-tertiary text-text-muted border-transparent hover:text-text-secondary'
              }`}
            >
              {t || intl.formatMessage({ id: 'speaking.surpriseMe' })}
            </button>
          ))}
        </div>

        <button
          onClick={generate}
          disabled={generating || picked.size < MIN_WORDS}
          className="w-full py-3 rounded-lg bg-accent-green text-bg-primary font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity"
        >
          {generating ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-bg-primary/30 border-t-bg-primary animate-spin" />
              <FormattedMessage id="speaking.writingConversation" />
            </>
          ) : (
            <>
              <Icon icon="lucide:sparkles" />
              <FormattedMessage id="speaking.generateConversation" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
