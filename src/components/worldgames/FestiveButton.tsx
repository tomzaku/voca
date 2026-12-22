import { useIntl } from 'react-intl';
import { useFestive } from '../../hooks/useFestive';
import { comingSeason, seasonAt } from '../../lib/festive';
import { PixelButton, PixelIcon } from './pixel';

// The season over Huế: a fir at Christmas, a lantern for Tết, lit while the
// decorations are up. A tap takes them down, or puts up this season's — back
// on "Auto" when there's one on now, else the next one round. (Settings →
// Festive decorations has the whole choice.)

export function FestiveButton() {
  const intl = useIntl();
  const { season, setMode } = useFestive();
  const shown = season ?? comingSeason(new Date());
  const label = intl.formatMessage({ id: `world.festive${season ? 'Off' : 'On'}.${shown}` });
  return (
    <PixelButton
      tone={season ? 'gold' : 'paper'}
      onClick={() => setMode(season ? 'off' : seasonAt(new Date()) ? 'auto' : shown)}
      title={label}
      aria-label={label}
      aria-pressed={!!season}
      className="!px-2.5 !py-0 !h-[2.6rem]"
    >
      <span className={!season ? 'opacity-50' : shown === 'christmas' ? 'text-[#1f6b42]' : 'text-[#d42a2a]'}>
        <PixelIcon name={shown === 'christmas' ? 'fir' : 'lantern'} size={2} />
      </span>
    </PixelButton>
  );
}
