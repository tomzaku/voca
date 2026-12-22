// Every speaking batch, in file order. Plain imports rather than import.meta.glob,
// so scripts/pregen-speech.mjs can load this data in Node as well as Vite.
// Add a new batch file here too — node scripts/check-ielts.mjs fails if one is missing.
import type { IeltsConversation } from '../../englishIelts.ts';
import b0 from './p1-g1a.ts';
import b1 from './p1-g1b.ts';
import b2 from './p1-g2a.ts';
import b3 from './p1-g2b.ts';
import b4 from './p1-g3a.ts';
import b5 from './p1-g3b.ts';
import b6 from './p1-g4a.ts';
import b7 from './p1-g4b.ts';
import b8 from './p1-g5a.ts';
import b9 from './p1-g5b.ts';
import b10 from './p2-g1a.ts';
import b11 from './p2-g1b.ts';
import b12 from './p2-g2a.ts';
import b13 from './p2-g2b.ts';
import b14 from './p2-g3a.ts';
import b15 from './p2-g3b.ts';
import b16 from './p2-g4a.ts';
import b17 from './p2-g4b.ts';
import b18 from './p2-g5a.ts';
import b19 from './p2-g5b.ts';
import b20 from './p3-g1a.ts';
import b21 from './p3-g1b.ts';
import b22 from './p3-g2a.ts';
import b23 from './p3-g2b.ts';
import b24 from './p3-g3a.ts';
import b25 from './p3-g3b.ts';
import b26 from './p3-g4a.ts';
import b27 from './p3-g4b.ts';
import b28 from './p3-g5a.ts';
import b29 from './p3-g5b.ts';

export const batches: IeltsConversation[] = [...b0, ...b1, ...b2, ...b3, ...b4, ...b5, ...b6, ...b7, ...b8, ...b9, ...b10, ...b11, ...b12, ...b13, ...b14, ...b15, ...b16, ...b17, ...b18, ...b19, ...b20, ...b21, ...b22, ...b23, ...b24, ...b25, ...b26, ...b27, ...b28, ...b29];
