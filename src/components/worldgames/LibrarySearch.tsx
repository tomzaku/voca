import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useTypedExample } from '../../hooks/useTypedExample';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { getLearnLanguage, getMotherLanguage } from '../../lib/languages';
import { lookupWord, normalizeQuery, placeholderExamples } from '../../lib/wordSearch';
import { stopSpeaking } from '../../lib/tts';
import type { VocabularyWord } from '../../types';
import { ChatCaption, ChatReply, KeeperChat } from './KeeperChat';
import { PixelButton, PixelChip, PixelIcon, PixelLoader } from './pixel';
import { WordSheet } from './WordPage';
import { WordPractice } from './WordPractice';

// The Search building — Tàng Thư Lâu, the royal library. The same lookup as
// the header's search (lib/wordSearch: query clean-up, cache-first lookup,
// "did you mean" for non-words, the typed-out examples), but asked of Chú Tư
// like every other activity: he asks which word, your reply is the search
// field, and he hands back the word's page — or practises it with you, the
// close button stepping back to the page — instead of leaving the game for
// the flash card.

type State =
  | { name: 'idle' }
  | { name: 'loading'; query: string }
  | { name: 'found'; data: VocabularyWord }
  | { name: 'unknown'; word: string; suggestions: string[] }
  | { name: 'error'; query: string };

export function LibrarySearch() {
  const intl = useIntl();
  const { user } = useAuth();
  const recordView = useVocabularyStore((s) => s.recordView);
  const [query, setQuery] = useState('');
  const [state, setState] = useState<State>({ name: 'idle' });
  const [examples] = useState(placeholderExamples);
  const typed = useTypedExample(examples, query === '');
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Which word is being practised: a search for another word closes it.
  const [practising, setPractising] = useState<string | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    return () => { abortRef.current?.abort(); stopSpeaking(); };
  }, []);

  const search = async (raw: string) => {
    const word = normalizeQuery(raw);
    if (!word) return;
    setQuery(word);
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setState({ name: 'loading', query: word });
    try {
      const result = await lookupWord(word, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (result.kind === 'unknown') {
        setState({ name: 'unknown', word: result.word, suggestions: result.suggestions });
        return;
      }
      // Opening a word's page counts as seeing it, as on the flash card.
      recordView(result.data.word, user?.id);
      setState({ name: 'found', data: result.data });
    } catch (err) {
      if ((err as Error).name === 'AbortError' || ctrl.signal.aborted) return;
      setState({ name: 'error', query: word });
    }
  };

  const fixedPlaceholder = intl.formatMessage({ id: 'common.searchPlaceholder' }, { learn: getLearnLanguage(), mother: getMotherLanguage() });

  const found = state.name === 'found' ? state.data : null;
  const inPractice = found !== null && practising === found.word;
  const leavePractice = () => { stopSpeaking(); setPractising(null); };

  const line = state.name === 'idle' ? intl.formatMessage({ id: 'world.searchAsk' })
    : state.name === 'unknown' ? intl.formatMessage({ id: 'world.searchNotFound' }, { word: state.word })
    : state.name === 'error' ? intl.formatMessage({ id: 'world.searchFailed' }, { word: state.query })
    : undefined;

  return (
    <KeeperChat
      skill="vocabulary"
      caption={<ChatCaption label={<FormattedMessage id="world.actSearch" />} />}
      line={line}
      shows={
        state.name === 'loading' ? <PixelLoader label={state.query} />
        : state.name === 'unknown' && state.suggestions.length > 0 ? (
          <>
            <p className="px-title text-[var(--px-accent)] mb-2"><FormattedMessage id="word.didYouMean" /></p>
            <div className="flex flex-wrap gap-1.5">
              {state.suggestions.map((s) => <PixelChip key={s} on={false} onClick={() => void search(s)}>{s}</PixelChip>)}
            </div>
          </>
        )
        : found && inPractice ? <WordPractice word={found} onBack={leavePractice} />
        : found ? <WordSheet data={found} onSearch={(w) => void search(w)} onPractise={() => setPractising(found.word)} />
        : undefined
      }
      // Practising a word is a step inside the lookup: closing it goes back
      // to the word's page rather than out of the library.
      onClose={inPractice ? leavePractice : undefined}
      closeLabel={inPractice ? intl.formatMessage({ id: 'world.practiceBack' }) : undefined}
      reply={(
        <ChatReply>
          <form
            className="px-inset px-notch p-1.5 flex items-center gap-2"
            onSubmit={(e) => { e.preventDefault(); void search(query); }}
          >
            <PixelIcon name="search" size={3} className="text-[var(--px-gold)] ml-1.5 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={typed === null ? fixedPlaceholder : intl.formatMessage({ id: 'common.searchTry' }, { example: `${typed}|` })}
              aria-label={fixedPlaceholder}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent px-1 py-1.5 text-[20px] font-bold text-[var(--px-text)] placeholder:text-[var(--px-muted)] placeholder:font-semibold focus:outline-none"
            />
            <PixelButton type="submit" tone="gold" disabled={!query.trim()}>
              <FormattedMessage id="navbar.search" />
            </PixelButton>
          </form>
          {state.name === 'idle' && (
            <p className="px-title !text-[12px] text-[var(--px-muted)] text-center"><FormattedMessage id="world.searchHint" /></p>
          )}
        </ChatReply>
      )}
    />
  );
}
