import { FormattedMessage } from 'react-intl';
import { useFestive } from '../../hooks/useFestive';
import { seasonAt, type Season } from '../../lib/festive';
import { PixelIcon } from './pixel';

// The world's festive themes, a switch each in the ☰ menu: Christmas and Tết.
// Only one is up at a time, so turning one on takes the other down. Turning on
// the season it already is goes back to "Auto", which moves on with the
// calendar (Settings → Festive decorations has the whole choice).

const THEMES: { season: Season; icon: 'fir' | 'lantern'; lit: string }[] = [
  { season: 'christmas', icon: 'fir', lit: 'text-[#5fd08a]' },
  { season: 'lunar', icon: 'lantern', lit: 'text-[#ff6a4a]' },
];

export function FestiveSwitches() {
  const { season: up, setMode } = useFestive();
  return THEMES.map(({ season, icon, lit }) => {
    const on = up === season;
    return (
      <button
        key={season}
        role="switch"
        aria-checked={on}
        onClick={() => setMode(on ? 'off' : seasonAt(new Date()) === season ? 'auto' : season)}
        className="px-pick px-notch flex items-center gap-2.5 w-full text-left px-3 py-2 px-title !text-[14px]"
      >
        <span className={on ? lit : 'opacity-50'}><PixelIcon name={icon} size={2} /></span>
        <span className="flex-1"><FormattedMessage id={`world.festive.${season}`} /></span>
        <span aria-hidden className={`relative w-9 h-5 rounded-full transition-colors ${on ? 'bg-[var(--px-gold)]' : 'bg-white/15'}`}>
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${on ? 'translate-x-4' : ''}`} />
        </span>
      </button>
    );
  });
}
