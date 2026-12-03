import { useEffect, useState } from 'react';

/**
 * The widget's own size — the iframe, so the card it's in. Dreamer's cards go
 * down to 220×160, where the full layout leaves no room for the word itself.
 */
export function useFrameSize() {
  const read = () => ({ narrow: window.innerWidth < 300, short: window.innerHeight < 300 });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize((s) => {
      const n = read();
      return n.narrow === s.narrow && n.short === s.short ? s : n;
    });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}
