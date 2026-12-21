import { useIntl } from 'react-intl';
import { REAL_GUESS_GAMES, type RealGuessGameMode } from '../../hooks/useGuessGame';

/** How the vocabulary keeper asks for a word (LearnRoundHud): pick it out, or
 *  say it aloud. A word you've picked out once is asked aloud the next time. */
export const PLAYABLE_GAMES: RealGuessGameMode[] = ['choice', 'speak'];

/** The name of the game being played, for a building's top bar. */
export function useGameLabel(game: RealGuessGameMode): string {
  const intl = useIntl();
  return intl.formatMessage({ id: REAL_GUESS_GAMES.find((g) => g.id === game)?.labelId ?? 'games.modeChoice' });
}
