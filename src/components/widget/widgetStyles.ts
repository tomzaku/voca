// The widget sits inside Dreamer's plugin cards (frosted glass on a video
// wallpaper), so it uses their look rather than Voca's: fixed whites, 10px
// fields, pill buttons. One place, so every tab reads as the same card.
export const glass = {
  heading: 'text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70',
  muted: 'text-[13px] text-white/65',
  field: 'rounded-[10px] border border-white/20 bg-white/[0.06]',
  pill: 'rounded-full bg-white/20 hover:bg-white/30 text-[13px] font-semibold text-white cursor-pointer transition-colors',
  tool: 'inline-flex p-1 rounded-md text-white/75 hover:bg-white/[0.14] hover:text-white cursor-pointer',
  chip: 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[11px] text-white/80',
  link: 'text-[13px] underline underline-offset-[3px] text-white/65 hover:text-white cursor-pointer',
} as const;

/** A row that scrolls sideways without a scrollbar — chips and tabs in a small card. */
export const noScrollbar = { scrollbarWidth: 'none' } as const;
