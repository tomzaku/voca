// The collection deck as a PowerPoint file, for a teacher who wants the slides
// in their own hands: to present offline, add to a lesson's deck, or edit.
// .pptx because PowerPoint, Keynote and Google Slides all open it.
//
// It follows the same setup as the deck on screen (slideFlow.ts): each word's
// parts in its flow's order, with its counts, in the theme's colours. Two
// shapes, since a file can't reveal on a click the way the deck does:
//
//   word   one slide per word, with every part the flow turns on
//   click  one slide per click — the reveals as consecutive slides, so
//          pressing "next" in PowerPoint walks through them like the deck
//
// Concept check answers go in the speaker notes, where the teacher sees them
// and the class doesn't.
//
// Positions are inches on a 13.33 × 7.5 (16:9) slide. Text is sized here to
// fit, because PowerPoint only shrinks overflowing text once someone edits it.

import { generateWordData } from './wordService';
import { fetchConceptChecks, fetchWordUsage, type ConceptCheck } from './wordApi';
import { DOODLE_BATCH_MAX, doodleKey, lookUpDoodles } from './doodles';
import { flowFor, flowSteps, type SlideFlow, type SlidePart, type SlideSetup } from './slideFlow';
import type { VocabularyWord } from '../types';

export type ExportMode = 'word' | 'click';

/** The deck's colours as hex without '#', read off the theme on screen. */
export interface ExportColors {
  bg: string;
  text: string;
  secondary: string;
  muted: string;
  accent: string;
  accent2: string;
  card: string;
}

/** Words the file needs, translated by the caller. */
export interface ExportLabels {
  synonyms: string;
  antonyms: string;
  ccq: string;
  ccqNotes: string;
  wordCount: (n: number) => string;
}

interface WordContent {
  word: string;
  data: VocabularyWord | null;
  ccqs: ConceptCheck[];
  synonyms: string[];
  picture: string | null;
}

const W = 13.333;
const H = 7.5;
const FONT = 'Arial';
/** Words fetched at once — enough to be quick, few enough not to trip a rate limit. */
const CONCURRENCY = 4;

const uniq = (xs: string[]) => {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = x.trim().toLowerCase();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

/** Any CSS colour → "RRGGBB", via the canvas, which normalizes whatever the theme wrote. */
export function cssColorToHex(css: string, fallback: string): string {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx || !css.trim()) return fallback;
  ctx.fillStyle = `#${fallback}`;
  ctx.fillStyle = css.trim();
  const v = ctx.fillStyle;
  if (v.startsWith('#')) return v.slice(1, 7).toUpperCase();
  const m = v.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return fallback;
  return m.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/**
 * A picture as PNG data for pptxgenjs ("image/png;base64,…"). Doodles are
 * WebP, which PowerPoint and Keynote don't reliably show, so every picture is
 * redrawn through a canvas — transparency kept, capped at a size that's sharp
 * on a projector without bloating the file.
 */
async function asImageData(src: string): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    await img.decode();
    const scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png').slice(5);
  } catch {
    return null;
  }
}

async function pool<T, R>(items: T[], n: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

/** Everything a word's slides show, fetched the way the deck fetches it. */
async function loadWord(word: string, flow: SlideFlow, picture: string | undefined): Promise<WordContent> {
  const on = (p: SlidePart) => flow.items.some((it) => it.part === p && it.on);
  const data = await generateWordData(word).catch(() => null);
  const seed = data?.word;
  const base = data?.synonyms ?? [];
  const [ccqs, usage, pic] = await Promise.all([
    on('ccq') && seed ? fetchConceptChecks(seed) : Promise.resolve([]),
    on('synonyms') && seed && flow.counts.synonyms > base.length ? fetchWordUsage(seed) : Promise.resolve(null),
    on('picture') && picture ? asImageData(picture) : Promise.resolve(null),
  ]);
  const headword = (data?.headword || word).toLowerCase();
  const synonyms = uniq([...base, ...(usage?.synonymNotes.map((n) => n.word) ?? [])]).filter((s) => s.toLowerCase() !== headword);
  return { word, data, ccqs, synonyms, picture: pic };
}

function has(c: WordContent, flow: SlideFlow, p: SlidePart): boolean {
  if (p === 'word') return true;
  if (p === 'picture') return !!c.picture;
  const d = c.data;
  if (!d) return false;
  switch (p) {
    case 'meaning': return !!(d.shortDefinition || d.definition);
    case 'translation': return !!d.translation;
    case 'examples': return d.examples.length > 0;
    case 'synonyms': return c.synonyms.length > 0;
    case 'antonyms': return !!d.antonyms?.length;
    case 'ccq': return c.ccqs.length > 0 && flow.counts.ccq > 0;
  }
  return false;
}

/** One paragraph of the body text, sized relative to the body's base size. */
interface Para { text: string; scale: number; color: string; bold?: boolean; italic?: boolean; gapAfter?: number }

function bodyParas(c: WordContent, flow: SlideFlow, parts: SlidePart[], colors: ExportColors, labels: ExportLabels, translations: boolean): Para[] {
  const d = c.data;
  if (!d) return [];
  const out: Para[] = [];
  for (const p of parts) {
    switch (p) {
      case 'meaning':
        out.push({ text: d.shortDefinition || d.definition, scale: 1.3, color: colors.text, gapAfter: 0.6 });
        break;
      case 'translation':
        out.push({ text: d.translation ?? '', scale: 1.1, color: colors.accent, bold: true, gapAfter: 0.6 });
        break;
      case 'examples':
        d.examples.slice(0, flow.counts.examples).forEach((ex, i) => {
          const tr = translations ? d.exampleTranslations?.[i] : undefined;
          out.push({ text: `“${ex}”`, scale: 1, color: colors.secondary, italic: true, gapAfter: tr ? 0.1 : 0.4 });
          if (tr) out.push({ text: tr, scale: 0.85, color: colors.muted, gapAfter: 0.4 });
        });
        break;
      case 'synonyms':
      case 'antonyms': {
        const list = p === 'synonyms' ? c.synonyms : uniq(d.antonyms ?? []);
        out.push({ text: (p === 'synonyms' ? labels.synonyms : labels.antonyms).toUpperCase(), scale: 0.65, color: colors.muted, bold: true, gapAfter: 0.1 });
        out.push({ text: list.slice(0, flow.counts[p]).join('  ·  '), scale: 1, color: p === 'synonyms' ? colors.secondary : colors.accent2, bold: true, gapAfter: 0.5 });
        break;
      }
      case 'ccq':
        out.push({ text: labels.ccq.toUpperCase(), scale: 0.65, color: colors.muted, bold: true, gapAfter: 0.1 });
        for (const q of c.ccqs.slice(0, flow.counts.ccq)) out.push({ text: `•  ${q.question}`, scale: 1, color: colors.text, gapAfter: 0.25 });
        out[out.length - 1].gapAfter = 0.6;
        break;
    }
  }
  return out;
}

/** Rough height in inches of paragraphs at a base size in a box `width` inches wide. */
function paraHeight(paras: Para[], base: number, width: number): number {
  let pts = 0;
  for (const p of paras) {
    const size = base * p.scale;
    const perLine = Math.max(1, Math.floor((width * 72) / (size * 0.52)));
    const lines = p.text.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / perLine)), 0);
    pts += lines * size * 1.2 + (p.gapAfter ?? 0) * base;
  }
  return pts / 72;
}

/** The largest base size, 28pt down to 11pt, at which the paragraphs fit. */
function fitSize(paras: Para[], width: number, height: number): number {
  for (let s = 28; s > 11; s--) if (paraHeight(paras, s, width) <= height) return s;
  return 11;
}

/**
 * Build and download the file. `onProgress` reports words loaded, since a
 * long list takes a while — every word's entry, pictures and questions.
 */
export async function downloadSlides(opts: {
  name: string;
  description?: string | null;
  words: string[];
  setup: SlideSetup;
  mode: ExportMode;
  colors: ExportColors;
  /** The theme is dark: doodles (dark ink) get a light card to sit on. */
  dark: boolean;
  showExampleTranslations: boolean;
  labels: ExportLabels;
  onProgress?: (done: number, total: number) => void;
}): Promise<void> {
  const { name, description, words, setup, mode, colors, dark, showExampleTranslations, labels, onProgress } = opts;
  const { default: PptxGenJS } = await import('pptxgenjs');

  // Pictures already drawn, looked up in the same batches the deck uses.
  const pictures: Record<string, string> = {};
  for (let i = 0; i < words.length; i += DOODLE_BATCH_MAX) {
    Object.assign(pictures, await lookUpDoodles(words.slice(i, i + DOODLE_BATCH_MAX)).catch(() => ({})));
  }
  let done = 0;
  onProgress?.(0, words.length);
  const contents = await pool(words, CONCURRENCY, async (w) => {
    const c = await loadWord(w, flowFor(setup, w), pictures[doodleKey(w)]);
    onProgress?.(++done, words.length);
    return c;
  });

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = name;

  // Title slide.
  const title = pptx.addSlide();
  title.background = { color: colors.bg };
  title.addShape(pptx.ShapeType.rect, { x: 0, y: 2.35, w: W, h: 2.8, fill: { color: colors.card }, line: { color: colors.card } });
  title.addText(name, { x: 0.8, y: 2.5, w: W - 1.6, h: 1.4, fontFace: FONT, fontSize: 48, bold: true, color: colors.text, align: 'center', valign: 'middle', fit: 'shrink' });
  title.addText(
    [description, labels.wordCount(words.length)].filter(Boolean).join('\n'),
    { x: 0.8, y: 3.9, w: W - 1.6, h: 1.1, fontFace: FONT, fontSize: 22, color: colors.secondary, align: 'center', valign: 'top' },
  );

  for (const c of contents) {
    const flow = flowFor(setup, c.word);
    const steps = flowSteps(flow, (p) => has(c, flow, p));
    const frames = mode === 'word' ? [steps.flat()] : steps.map((_, i) => steps.slice(0, i + 1).flat());
    for (const visible of frames) addWordSlide(pptx, c, flow, visible, { colors, dark, labels, translations: showExampleTranslations });
  }

  await pptx.writeFile({ fileName: `${name.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'slides'}.pptx` });
}

function addWordSlide(
  // pptxgenjs's own type, without importing it eagerly.
  pptx: InstanceType<typeof import('pptxgenjs').default>,
  c: WordContent,
  flow: SlideFlow,
  visible: SlidePart[],
  o: { colors: ExportColors; dark: boolean; labels: ExportLabels; translations: boolean },
) {
  const { colors } = o;
  const slide = pptx.addSlide();
  slide.background = { color: colors.bg };
  const headword = c.data?.headword || c.word;
  const ipa = c.data?.phonetics?.['en-US'] || c.data?.phonetics?.['en-GB'];
  const showsPicture = visible.includes('picture') && !!c.picture;
  const showsWord = visible.includes('word');
  const body = visible.filter((p) => p !== 'picture' && p !== 'word');
  const paras = bodyParas(c, flow, body, colors, o.labels, o.translations);

  // Stacked when the flow says so, or — on auto — when the body still reads
  // at a decent size under the word; side by side otherwise.
  const stackedRoom = H - 0.6 - (showsPicture ? 4.4 : 2.6);
  const split = paras.length > 0 && (flow.layout === 'split'
    || (flow.layout === 'auto' && fitSize(paras, W - 2, stackedRoom) < 20));

  // The head: picture, part of speech, word, IPA — a column of its own when
  // split, the top of the slide when stacked, the whole slide when alone.
  const headX = split ? 0.4 : 0.8;
  const headW = split ? 5.0 : W - 1.6;
  const pic = split ? 2.8 : paras.length ? 2.0 : 3.2;
  const headH = (showsPicture ? pic + 0.2 : 0) + 2.1;
  let y = split || !paras.length ? (H - headH) / 2 : 0.4;

  if (showsPicture && c.picture) {
    const px = headX + (headW - pic) / 2;
    if (o.dark) {
      slide.addShape(pptx.ShapeType.roundRect, { x: px - 0.15, y: y - 0.15, w: pic + 0.3, h: pic + 0.3, fill: { color: 'FFFFFF' }, line: { color: 'FFFFFF' }, rectRadius: 0.2 });
    }
    slide.addImage({ data: c.picture, x: px, y, w: pic, h: pic, sizing: { type: 'contain', w: pic, h: pic } });
    y += pic + 0.2;
  }
  if (showsWord) {
    if (c.data?.partOfSpeech) {
      slide.addText(c.data.partOfSpeech, { x: headX, y, w: headW, h: 0.4, fontFace: FONT, fontSize: 14, italic: true, bold: true, color: colors.accent2, align: 'center' });
    }
    const wordSize = Math.max(28, Math.min(split ? 54 : 66, Math.floor((headW * 72) / (Math.max(headword.length, 6) * 0.6))));
    slide.addText(headword, { x: headX, y: y + 0.4, w: headW, h: 1.1, fontFace: FONT, fontSize: wordSize, bold: true, color: colors.text, align: 'center', valign: 'middle' });
    if (ipa) slide.addText(ipa, { x: headX, y: y + 1.5, w: headW, h: 0.5, fontFace: 'Courier New', fontSize: 18, color: colors.muted, align: 'center' });
    y += 2.1;
  } else {
    slide.addText('? ? ?', { x: headX, y, w: headW, h: 1.2, fontFace: FONT, fontSize: 54, bold: true, color: colors.muted, align: 'center', valign: 'middle' });
    y += 1.4;
  }

  if (paras.length) {
    const bx = split ? 5.9 : 1.0;
    const bw = split ? W - bx - 0.5 : W - 2;
    const by = split ? 0.5 : y + 0.2;
    const bh = split ? H - 1.0 : H - by - 0.4;
    const base = fitSize(paras, bw, bh);
    slide.addText(
      paras.map((p) => ({
        text: p.text,
        options: {
          fontSize: Math.round(base * p.scale), color: p.color, bold: p.bold, italic: p.italic,
          breakLine: true, paraSpaceAfter: Math.round((p.gapAfter ?? 0) * base),
        },
      })),
      { x: bx, y: by, w: bw, h: bh, fontFace: FONT, align: split ? 'left' : 'center', valign: split ? 'middle' : 'top' },
    );
  }

  const answers = visible.includes('ccq') ? c.ccqs.slice(0, flow.counts.ccq) : [];
  if (answers.length) {
    slide.addNotes(`${o.labels.ccqNotes}\n${answers.map((q) => `${q.question} — ${q.answer}`).join('\n')}`);
  }
}
