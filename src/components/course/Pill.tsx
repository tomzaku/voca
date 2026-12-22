import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

/** Close a menu on Escape or a tap outside `ref`. */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, onClose]);
}

/**
 * A highlighted part of the plan sentence that opens a small menu under it.
 * The parent keeps which one is open, so opening one closes the others.
 * Closes on Escape or a tap anywhere else.
 */
export function Pill({ label, open, onOpen, onClose, dashed, children }: {
  label: ReactNode;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** Not set yet ("your test date") — drawn as a gap to fill in. */
  dashed?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useDismiss(ref, open, onClose);

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={open ? onClose : onOpen}
        className={`mx-0.5 px-2 rounded-lg border-b-[3px] font-black transition-colors ${
          open
            ? 'bg-accent-purple text-white border-accent-purple'
            : dashed
              ? 'bg-transparent text-accent-purple border-dashed border-accent-purple/60 hover:bg-accent-purple/10'
              : 'bg-accent-purple/10 text-accent-purple border-accent-purple/40 hover:bg-accent-purple/20'
        }`}
      >
        {label}
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-2 z-30 w-72 max-w-[calc(100vw-2.5rem)] rounded-2xl border-2 border-border bg-bg-card p-2 shadow-xl text-left text-sm font-normal leading-normal text-text-primary">
          {children}
        </div>
      )}
    </span>
  );
}

/** A row in a pill's menu. */
export function MenuItem({ children, onClick, selected, muted }: {
  children: ReactNode;
  onClick: () => void;
  selected?: boolean;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected ?? false}
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-left transition-colors ${
        selected ? 'bg-accent-purple/10 text-accent-purple' : muted ? 'text-text-muted hover:bg-bg-tertiary' : 'hover:bg-bg-tertiary'
      }`}
    >
      {children}
    </button>
  );
}
