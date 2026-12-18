import { FormattedMessage } from 'react-intl';

/** Live captions: the last thing each of you said, as text. */
export function CallCaptions({ name, theirs, said, listening, canCaption, captionsOn, onToggle }: {
  name: string;
  theirs: string;
  said: string;
  listening: boolean;
  canCaption: boolean;
  captionsOn: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mt-4 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-baseline text-[14px] leading-snug text-text-secondary">
      <span className="rounded-md bg-accent-yellow/15 px-1.5 text-[11px] font-extrabold text-accent-yellow">CC</span>
      <p className="min-w-0 break-words">
        <span className="font-bold">{name}:</span> <span className={theirs ? '' : 'italic text-text-muted'}>{theirs ? `“${theirs}”` : '…'}</span>
      </p>
      <span />
      <p className="min-w-0 break-words">
        <span className="font-bold"><FormattedMessage id="world.duelYou" />:</span>{' '}
        <span className={said && listening ? '' : 'italic text-text-muted'}>
          {!canCaption ? <FormattedMessage id="world.talkCaptionsUnsupported" /> : said ? `“${said}”` : listening ? '…' : <FormattedMessage id="world.talkCaptionsOff" />}
        </span>
        {canCaption && (
          <button onClick={onToggle} className="ml-2 text-[12px] font-bold text-text-muted underline hover:text-text-primary">
            <FormattedMessage id={captionsOn ? 'world.talkCaptionsHide' : 'world.talkCaptionsShow'} />
          </button>
        )}
      </p>
    </div>
  );
}
