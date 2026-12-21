import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { PixelButton } from './index';
import { PixelIcon, type PixelIconName } from './PixelIcon';

// Back, and an activity's tabs (its modes — learn the sounds, practise them),
// inside the activity's own popup rather than up in the skill bar. The open
// activity provides them (WorldGame); the popups (HudCenter, HudSide, HudTop)
// each offer to hold the row, and the first one mounted does — the next one
// taking over if it closes — so a screen built from several never shows it
// twice. A screen with none of them gets the row floating at the top left.
//
// A keeper's chat (KeeperChat) closes from a button on the keeper's own box
// instead (useChromeClose): while one is up, the row drops its Back and
// keeps only the tabs, if the activity has any.

export interface Chrome {
  back: () => void;
  modes: { id: string; label: string; icon: PixelIconName }[];
  current?: string;
  setMode: (id: string) => void;
}

interface Slot {
  chrome: Chrome;
  owner: string | null;
  claim: (id: string) => void;
  release: (id: string) => void;
  /** A screen is showing its own close button, so the row leaves Back out. */
  closed: boolean;
  closes: (on: boolean) => void;
}

const Ctx = createContext<Slot | null>(null);

export function ActivityChromeProvider({ chrome, children }: { chrome: Chrome; children: ReactNode }) {
  const [owner, setOwner] = useState<string | null>(null);
  const claimants = useRef<string[]>([]);
  const claim = useCallback((id: string) => {
    if (!claimants.current.includes(id)) claimants.current.push(id);
    setOwner(claimants.current[0]);
  }, []);
  const release = useCallback((id: string) => {
    claimants.current = claimants.current.filter((c) => c !== id);
    setOwner(claimants.current[0] ?? null);
  }, []);
  // Give the popups a moment to claim the row before floating it.
  const [settled, setSettled] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSettled(true), 0); return () => clearTimeout(t); }, []);
  const [closers, setClosers] = useState(0);
  const closes = useCallback((on: boolean) => setClosers((n) => n + (on ? 1 : -1)), []);
  const closed = closers > 0;
  const slot = useMemo(() => ({ chrome, owner, claim, release, closed, closes }), [chrome, owner, claim, release, closed, closes]);
  // Nothing left to show: no Back, and no tabs to switch.
  const bare = closed && chrome.modes.length <= 1;
  return (
    <Ctx.Provider value={slot}>
      {children}
      {settled && owner === null && !bare && (
        <div className="px absolute top-[3.75rem] left-2 z-20 px-notch px-frame px-3 py-2 pointer-events-auto">
          <ChromeRow chrome={chrome} noBack={closed} />
        </div>
      )}
    </Ctx.Provider>
  );
}

/** For a popup: the row, if this popup is the one holding it. */
export function useChromeSlot(inline = false): ReactNode {
  const slot = useContext(Ctx);
  const id = useId();
  const claim = slot?.claim, release = slot?.release;
  useLayoutEffect(() => {
    if (!claim || !release) return;
    claim(id);
    return () => release(id);
  }, [claim, release, id]);
  if (!slot || slot.owner !== id || (slot.closed && slot.chrome.modes.length <= 1)) return null;
  return <ChromeRow chrome={slot.chrome} inline={inline} noBack={slot.closed} />;
}

/** For a screen with its own close button: what it does (leave the
 *  activity), while the row gives up its Back. Null outside an activity. */
export function useChromeClose(): (() => void) | null {
  const slot = useContext(Ctx);
  const closes = slot?.closes;
  useLayoutEffect(() => {
    if (!closes) return;
    closes(true);
    return () => closes(false);
  }, [closes]);
  return slot ? slot.chrome.back : null;
}

/** Back as a game button, the modes as a game's menu tabs: chunky pixel
 *  buttons in a sunken track, the one you're on raised in gold. */
function ChromeRow({ chrome, inline = false, noBack = false }: { chrome: Chrome; inline?: boolean; noBack?: boolean }) {
  // In a tight top bar the tabs scroll; keep the one you're on in view.
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (on && tabs.current) tabs.current.scrollLeft = Math.max(0, on.offsetLeft - tabs.current.offsetLeft - 8);
  }, [chrome.current]);
  return (
    <div className={`flex items-center gap-2 ${inline ? 'min-w-0 flex-nowrap' : 'flex-wrap mb-4'}`}>
      {!noBack && (
        <PixelButton tone="paper" onClick={chrome.back} className="!px-2.5 !py-1.5 !text-[13px] shrink-0">
          <PixelIcon name="back" size={2} /> <FormattedMessage id="world.activityBack" />
        </PixelButton>
      )}
      {chrome.modes.length > 1 && (
        <div className="px-inset px-notch p-1 flex gap-1 min-w-0 max-w-full overflow-x-auto [scrollbar-width:none]" role="tablist" ref={tabs}>
          {chrome.modes.map((m) => {
            const on = m.id === chrome.current;
            return (
              <PixelButton
                key={m.id}
                tone={on ? 'gold' : 'paper'}
                onClick={() => chrome.setMode(m.id)}
                role="tab"
                aria-selected={on}
                aria-label={m.label}
                title={m.label}
                className={`!px-2.5 !py-1.5 !text-[13px] shrink-0 whitespace-nowrap ${on ? '' : 'opacity-75'}`}
              >
                {/* On a phone the other tabs are just their icons, so every
                    tab fits beside Back instead of scrolling out of the frame. */}
                <PixelIcon name={m.icon} size={2} /> <span className={on ? '' : 'max-sm:hidden'}>{m.label}</span>
              </PixelButton>
            );
          })}
        </div>
      )}
    </div>
  );
}
