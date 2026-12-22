import { useEffect, useState } from 'react';

/** Room the window around a table takes on a phone (title, score, buttons, hint). */
const CHROME_PX = 250;

/**
 * Sizes a landscape table (pool, foosball) to its box, and turns it on its
 * side on a phone held upright: fitted to a ~330px-wide screen lying down,
 * the balls came out a few pixels across and couldn't be aimed or hit.
 *
 * `length` is the table's long side in px, whichever way it's drawn: the
 * caller draws in landscape coordinates and, when `upright`, rotates its
 * canvas with `uprightTransform` and maps the pointer with `toLandscape`.
 *
 * Returns a ref callback for the table's box rather than taking a ref: the
 * box may mount later than the caller (foosball's, after you pick a level),
 * and a ref read once on mount never saw it — the table kept its default size.
 */
export function useTableFit(long: number, short: number, max: number) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [fit, setFit] = useState({ length: Math.min(max, 320), upright: false });
  useEffect(() => {
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const upright = w < 560 && vh > window.innerWidth;
      setFit(upright
        ? { length: Math.max(w, Math.min(max, (w * long) / short, vh - CHROME_PX)), upright }
        : { length: Math.min(max, w), upright });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [el, long, short, max]);
  return [setEl, fit] as const;
}

/** Turns landscape drawing a quarter-turn anticlockwise: its right end at the top. */
export function uprightTransform(c: CanvasRenderingContext2D, dpr: number, length: number) {
  c.setTransform(0, -dpr, dpr, 0, 0, length * dpr);
}

/** A pointer on the canvas, in the landscape px the table is drawn in. */
export function toLandscape(e: { clientX: number; clientY: number }, canvas: HTMLCanvasElement, upright: boolean, length: number) {
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  return upright ? { x: length - y, y: x } : { x, y };
}
