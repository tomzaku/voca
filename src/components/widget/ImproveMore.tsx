import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { glass } from './widgetStyles';

/** The answer's less used actions, behind "⋯": show or hide the changes, edit, open in Voca. */
export function ImproveMore({ plain, onTogglePlain, onEdit, onOpen }: {
  plain: boolean;
  onTogglePlain: () => void;
  onEdit: () => void;
  onOpen: () => void;
}) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const [open, setOpen] = useState(false);
  const item = 'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[13px] text-white/85 hover:bg-white/10 cursor-pointer';
  const pick = (action: () => void) => () => { setOpen(false); action(); };
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t('widget.improve.more')} title={t('widget.improve.more')}
        className={`${glass.tool} ${open ? 'bg-white/[0.14]' : ''}`}>
        <Icon icon="lucide:ellipsis" width={16} />
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-10 cursor-default" />
          <div role="menu" className="absolute right-0 bottom-full mb-1 z-20 min-w-44 p-1 rounded-xl bg-[var(--widget-menu)] backdrop-blur border border-white/15 shadow-lg">
            <button type="button" role="menuitem" onClick={pick(onTogglePlain)} className={item}>
              <Icon icon={plain ? 'lucide:eye' : 'lucide:eye-off'} width={14} />
              {t(plain ? 'widget.improve.showChanges' : 'widget.improve.hideChanges')}
            </button>
            <button type="button" role="menuitem" onClick={pick(onEdit)} className={item}>
              <Icon icon="lucide:pencil" width={14} /> {t('writing.edit')}
            </button>
            <button type="button" role="menuitem" onClick={pick(onOpen)} className={item}>
              <Icon icon="lucide:external-link" width={14} /> {t('widget.openWord')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
