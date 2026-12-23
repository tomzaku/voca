import { useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  BACKS, COLOR_SWATCH, FACES, GARMENTS, GARMENT_IDS, HAIR_COLORS, HAIR_STYLES, HATS, SETS, SET_IDS,
  plain, wearGarment, wearsSet, type Look,
} from '../../game/wardrobe';
import { playSelect } from '../../lib/sfx';
import { LookSprite } from './LookSprite';
import { PixelButton, PixelChip, PixelIcon } from './pixel';
import { KeeperPanel } from './KeeperChat';

// The tailor's (tiệm may): where you're dressed before you first step into
// Huế, and whenever you like after (You › Wardrobe). Laid out like an avatar
// editor: a tab for whole costumes, then one per part (outfit, hair, hat, face, back), a grid of tiles showing your
// buddy wearing each option, and the colours of the one you've picked
// underneath — áo dài first, then which áo dài. Your buddy stands in the room
// wearing it all as you pick; nothing is kept until you step out.
// The shop is a keeper's panel down the right (the room and your buddy stay
// in view beside it), the shop's name on its tag, closing from its corner
// like every other screen — Done at its foot is still how you keep the look.

type Tab = 'set' | 'outfit' | 'hair' | 'hat' | 'face' | 'back';
const TABS: Tab[] = ['set', 'outfit', 'hair', 'hat', 'face', 'back'];
/** The atlas frame of a look seen from behind (idle, side, walk and front
 *  come first — see wardrobe-layers), for what's worn on the back. */
const BACK_VIEW = 9 + 8 + 9 + 8;

function Tile({ on, onClick, look, label, frame }: { on: boolean; onClick: () => void; look: Look; label: ReactNode; frame?: number }) {
  return (
    <button onClick={onClick} data-on={on} className="px-pick px-notch flex flex-col items-center gap-1 pt-2 pb-1.5 px-1">
      <LookSprite look={look} scale={3} frame={frame} />
      <span className="text-[12px] font-bold leading-tight text-center">{label}</span>
    </button>
  );
}

function Swatches({ colours, value, onPick }: { colours: readonly string[]; value: string; onPick: (c: string) => void }) {
  const intl = useIntl();
  return (
    <div className="flex flex-wrap gap-2">
      {colours.map((c) => (
        <button
          key={c}
          onClick={() => onPick(c)}
          title={intl.formatMessage({ id: `world.color.${c}` })}
          aria-label={intl.formatMessage({ id: `world.color.${c}` })}
          aria-pressed={value === c}
          className="w-8 h-8 px-notch"
          style={{
            background: COLOR_SWATCH[c],
            // Inside the swatch: the notched corners clip anything outside it.
            boxShadow: value === c
              ? 'inset 0 0 0 3px var(--px-gold), inset 0 0 0 5px var(--px-ink)'
              : 'inset 0 0 0 2px var(--px-ink)',
          }}
        />
      ))}
    </div>
  );
}

// Your name isn't the tailor's business: it's changed from your portrait in
// the HUD (ProfileCard), and asked of a guest on arrival (WorldGuestName).
export function TailorShop({ initial, firstVisit, onChange, onDone }: {
  initial: Look;
  /** The learner's first time in the world: the shop is how it starts. */
  firstVisit: boolean;
  /** Every pick, so the room can dress your buddy in it. */
  onChange: (look: Look) => void;
  onDone: (look: Look) => void;
}) {
  const intl = useIntl();
  const [look, setLook] = useState(initial);
  const [tab, setTab] = useState<Tab>('set');
  const wear = (next: Look) => {
    playSelect();
    setLook(next);
    onChange(next);
  };
  const surprise = () => {
    const any = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
    // One in four is a whole costume; the rest are everyday pieces, mixed.
    const hair = { hair: any(HAIR_STYLES), hairColor: any(HAIR_COLORS) };
    if (Math.random() < 0.25) { wear({ ...hair, ...SETS[any(SET_IDS)] }); return; }
    const or = <T extends string>(list: readonly T[]) => any([...plain(list), 'none' as T]);
    const outfit = any(plain(GARMENT_IDS));
    wear({ ...hair, outfit, outfitColor: any(GARMENTS[outfit]), hat: or(HATS), back: or(BACKS), face: or(FACES) });
  };
  const done = () => onDone(look);

  const colourTitle = (
    <p className="px-title !text-[12px] text-[var(--px-accent)] mt-1 mb-2"><FormattedMessage id="world.tailorColour" /></p>
  );

  return (
    <KeeperPanel
      skill="you"
      name={<FormattedMessage id="world.tailorTitle" />}
      side
      footer={
        <div className="flex gap-2">
          <PixelButton tone="paper" onClick={surprise} title={intl.formatMessage({ id: 'world.tailorSurprise' })} aria-label={intl.formatMessage({ id: 'world.tailorSurprise' })} className="!px-3">
            <PixelIcon name="retry" size={2} />
          </PixelButton>
          <PixelButton tone="gold" className="flex-1" onClick={done}>
            ▶ <FormattedMessage id={firstVisit ? 'world.tailorStepOut' : 'world.tailorDone'} />
          </PixelButton>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="pr-9 text-[13px] text-[var(--px-muted)] leading-snug">
          <FormattedMessage id={firstVisit ? 'world.tailorWelcome' : 'world.tailorAgain'} />
        </p>

        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <PixelChip key={t} on={tab === t} onClick={() => { playSelect(); setTab(t); }}>
              <FormattedMessage id={`world.tailorTab.${t}`} />
            </PixelChip>
          ))}
        </div>

        {/* The whole costume at once, then its colour. */}
        {tab === 'set' && (
          <div>
            <div className="grid grid-cols-3 gap-2">
              {SET_IDS.map((s) => (
                <Tile key={s} on={wearsSet(look, s)} look={{ ...look, ...SETS[s] }} onClick={() => wear({ ...look, ...SETS[s] })}
                  label={<FormattedMessage id={`world.set.${s}`} />} />
              ))}
            </div>
            {SET_IDS.some((s) => wearsSet(look, s)) && (
              <>
                {colourTitle}
                <Swatches colours={GARMENTS[look.outfit]} value={look.outfitColor} onPick={(c) => wear({ ...look, outfitColor: c })} />
              </>
            )}
          </div>
        )}

        {tab === 'outfit' && (
          <div>
            <div className="grid grid-cols-3 gap-2">
              {GARMENT_IDS.map((g) => (
                <Tile key={g} on={look.outfit === g} look={wearGarment(look, g)} onClick={() => wear(wearGarment(look, g))}
                  label={<FormattedMessage id={`world.garment.${g}`} />} />
              ))}
            </div>
            {colourTitle}
            <Swatches colours={GARMENTS[look.outfit]} value={look.outfitColor} onPick={(c) => wear({ ...look, outfitColor: c })} />
          </div>
        )}

        {tab === 'hair' && (
          <div>
            <div className="grid grid-cols-3 gap-2">
              {HAIR_STYLES.map((h) => (
                <Tile key={h} on={look.hair === h} look={{ ...look, hair: h, hat: 'none' }} onClick={() => wear({ ...look, hair: h })}
                  label={<FormattedMessage id={`world.hair.${h}`} />} />
              ))}
            </div>
            {look.hair !== 'none' && (
              <>
                {colourTitle}
                <Swatches colours={HAIR_COLORS} value={look.hairColor} onPick={(c) => wear({ ...look, hairColor: c as Look['hairColor'] })} />
              </>
            )}
          </div>
        )}

        {tab === 'hat' && (
          <div className="grid grid-cols-3 gap-2">
            {HATS.map((h) => (
              <Tile key={h} on={look.hat === h} look={{ ...look, hat: h }} onClick={() => wear({ ...look, hat: h })}
                label={<FormattedMessage id={`world.hat.${h}`} />} />
            ))}
          </div>
        )}

        {tab === 'face' && (
          <div className="grid grid-cols-3 gap-2">
            {FACES.map((f) => (
              <Tile key={f} on={(look.face ?? 'none') === f} look={{ ...look, face: f }} onClick={() => wear({ ...look, face: f })}
                label={<FormattedMessage id={`world.face.${f}`} />} />
            ))}
          </div>
        )}

        {/* Seen from behind, where it shows. */}
        {tab === 'back' && (
          <div className="grid grid-cols-3 gap-2">
            {BACKS.map((b) => (
              <Tile key={b} on={(look.back ?? 'none') === b} look={{ ...look, back: b }} frame={BACK_VIEW} onClick={() => wear({ ...look, back: b })}
                label={<FormattedMessage id={`world.back.${b}`} />} />
            ))}
          </div>
        )}
      </div>
    </KeeperPanel>
  );
}
