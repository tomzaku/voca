import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { PLACE_DETAILS } from '../../game/placeDetails';
import { VILLAGER_LOOKS } from '../../game/textures';
import { VENDOR_DRESS } from '../../game/vendors';
import { playSelect } from '../../lib/sfx';
import { KeeperDialog } from './KeeperDialog';
import { PixelButton } from './pixel';

// A food stall's vendor telling you about their dishes, a line at a time the
// way an old handheld game's townsfolk do: a greeting, what the dish is, then
// something worth knowing about it — with a photo of the real thing held up
// over the message box. Each stall keeps a family of dishes; tabs above the
// photo jump to any of them, and "Next" walks on through the rest. Keyed by
// stall, so walking to the next one starts its talk afresh.

export function VendorTalk({ id, onClose }: { id: string; onClose: () => void }) {
  const intl = useIntl();
  const dishes = id.split(',').filter(Boolean);
  const [pick, setPick] = useState(0);
  const [page, setPage] = useState(0);
  const dishId = dishes[pick];
  const dish = intl.formatMessage({ id: `places.${dishId}` });
  const lines = [
    intl.formatMessage({ id: 'world.vendorHello' }, { dish }),
    intl.formatMessage({ id: `places.${dishId}About` }),
    intl.formatMessage({ id: `places.${dishId}Fact` }),
  ];
  const lastLine = page === lines.length - 1;
  const lastDish = pick === dishes.length - 1;
  // The greeting once; a dish chosen after it starts at what it is.
  const show = (i: number) => { setPick(i); setPage(1); };
  const photo = PLACE_DETAILS[dishId]?.photos[0];
  return (
    <>
      <div className="px absolute left-1/2 -translate-x-1/2 pointer-events-auto px-in-up flex flex-col items-center gap-2 w-[min(520px,calc(100vw-2rem))]"
        style={{ bottom: '10.5rem' }}>
        {photo && (
          <figure className="m-0 px-notch px-frame p-1.5 w-[min(300px,calc(100vw-2rem))]">
            <img
              src={`${import.meta.env.BASE_URL}${photo.src}`}
              alt={dish}
              width={photo.w}
              height={photo.h}
              className="block w-full aspect-[4/3] object-cover"
            />
            <figcaption className="mt-1 text-[10px] leading-snug opacity-70 text-center">
              <a href={photo.page} target="_blank" rel="noreferrer" className="underline decoration-dotted">
                <FormattedMessage id="places.photoBy" values={{ author: photo.author, license: photo.license }} />
              </a>
            </figcaption>
          </figure>
        )}
        {dishes.length > 1 && (
          <div className="flex flex-wrap justify-center gap-1.5" role="tablist">
            {dishes.map((d, i) => (
              <PixelButton
                key={d}
                role="tab"
                aria-selected={i === pick}
                tone={i === pick ? 'gold' : 'paper'}
                className="!text-[12px] !px-2.5 !pt-1.5 !pb-2"
                onClick={() => { playSelect(); show(i); }}
              >
                <FormattedMessage id={`places.${d}`} />
              </PixelButton>
            ))}
          </div>
        )}
      </div>
      <KeeperDialog
        look={VILLAGER_LOOKS[0]}
        dress={VENDOR_DRESS[dishes[0]]}
        name={<>{dish} · <FormattedMessage id={`places.${dishId}En`} /></>}
        line={lines[page]}
        primary={<FormattedMessage id={lastLine && lastDish ? 'world.vendorThanks' : 'world.vendorNext'} />}
        onPrimary={() => (!lastLine ? setPage(page + 1) : lastDish ? onClose() : show(pick + 1))}
        secondary={<FormattedMessage id="world.vendorLeave" />}
        onSecondary={onClose}
      />
    </>
  );
}
