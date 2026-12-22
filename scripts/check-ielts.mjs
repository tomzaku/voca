#!/usr/bin/env node
// Checks the IELTS batch files in src/data/ielts/ — the same rules as
// src/data/ielts.test.ts, but in one light node process (Node strips the
// types itself), so it can run after every batch without a type check of
// the whole project. Writers of new batches run this, never `tsc` or the
// test suite: dozens of those at once is what froze the machine.
//
//   node scripts/check-ielts.mjs                 every batch file
//   node scripts/check-ielts.mjs <file> …        just these (others still count for duplicates)

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const DIRS = { speaking: join(ROOT, 'src/data/ielts/speaking'), writing: join(ROOT, 'src/data/ielts/writing') };
const TOPICS = ['Home & Living', 'Work & Study', 'Technology', 'Travel & Places', 'Health & Lifestyle', 'Media & Entertainment', 'Environment', 'Society & Culture', 'Food & Culture', 'Sports & Leisure', 'Arts & Culture'];
const TASK1 = ['line-graph', 'bar-chart', 'pie-chart', 'table', 'process', 'map', 'letter'];
const TASK2 = ['opinion', 'discussion', 'advantages-disadvantages', 'problem-solution', 'two-part'];

const only = new Set(process.argv.slice(2).map((f) => resolve(f)));
const errors = [];
const fail = (file, id, msg) => errors.push(`${relative(ROOT, file)}${id ? ` [${id}]` : ''}: ${msg}`);

// What's written inline in the two main files counts for duplicates too.
const inline = (file, re) => [...readFileSync(join(ROOT, file), 'utf8').matchAll(re)].map((m) => m[1].toLowerCase());
const seen = {
  id: new Map(inline('src/data/englishIelts.ts', /id: '([^']+)'/g).concat(inline('src/data/ieltsWriting.ts', /id: '([^']+)'/g)).map((x) => [x, 'inline'])),
  title: new Map(inline('src/data/englishIelts.ts', /title: ['"](.+?)['"],\n/g).map((x) => [x, 'inline'])),
  prompt: new Map(inline('src/data/ieltsWriting.ts', /prompt: ['"](.+?)['"],\n/g).map((x) => [x, 'inline'])),
};
const unique = (kind, value, file, id) => {
  const key = value.trim().toLowerCase();
  const prev = seen[kind].get(key);
  if (prev) fail(file, id, `${kind} repeats one in ${prev}: "${value.slice(0, 70)}"`);
  else seen[kind].set(key, relative(ROOT, file));
};

function checkTalk(c, file) {
  const id = c.id;
  if (!TOPICS.includes(c.topic)) fail(file, id, `unknown topic "${c.topic}"`);
  if (!['Part 1', 'Part 2', 'Part 3'].includes(c.part)) fail(file, id, `unknown part "${c.part}"`);
  if (!c.title || !c.description || !c.duration) fail(file, id, 'missing title, description or duration');
  unique('title', c.title ?? '', file, id);
  const ex = c.exchanges ?? [];
  if (ex.length < 2) fail(file, id, 'fewer than 2 exchanges');
  ex.forEach((e, i) => {
    if (e.role !== (i % 2 === 0 ? 'examiner' : 'candidate')) fail(file, id, `exchange ${i + 1} should be ${i % 2 === 0 ? 'examiner' : 'candidate'}`);
    if (!e.text?.trim()) fail(file, id, `exchange ${i + 1} is empty`);
  });
}

function checkQuestion(q, file) {
  const id = q.id;
  if (!(q.task === 1 ? TASK1 : TASK2).includes(q.category)) fail(file, id, `category "${q.category}" isn't a Task ${q.task} one`);
  if (q.minWords !== (q.task === 1 ? 150 : 250)) fail(file, id, 'wrong minWords');
  if (q.timeMinutes !== (q.task === 1 ? 20 : 40)) fail(file, id, 'wrong timeMinutes');
  unique('prompt', q.prompt ?? '', file, id);
  const answers = q.sampleAnswers ?? [];
  if (answers.length !== 3) fail(file, id, `${answers.length} sample answers, not 3`);
  answers.forEach((a, i) => {
    if (i && a.band < answers[i - 1].band) fail(file, id, 'sample answers not ordered low → high band');
    if ((a.text ?? '').trim().length <= 200) fail(file, id, `sample answer ${i + 1} is too short`);
    if ((a.explanation ?? '').trim().length <= 40) fail(file, id, `sample answer ${i + 1} has no real explanation`);
  });
  if (q.task === 1 && q.category !== 'letter' && !q.dataDescription) fail(file, id, 'missing dataDescription');
  const d = q.chartData;
  const wantsChart = { 'line-graph': 'line', 'bar-chart': 'bar', 'pie-chart': 'pie', table: 'table' }[q.category];
  if (wantsChart && d?.kind !== wantsChart) fail(file, id, `needs chartData of kind "${wantsChart}"`);
  if (!d) return;
  if (d.kind === 'line') d.series.forEach((s) => s.values.length !== d.xLabels.length && fail(file, id, `series "${s.name}" length ≠ xLabels`));
  if (d.kind === 'bar') d.series.forEach((s) => s.values.length !== d.categories.length && fail(file, id, `series "${s.name}" length ≠ categories`));
  if (d.kind === 'table') d.rows.forEach((r, i) => r.length !== d.columns.length && fail(file, id, `table row ${i + 1} length ≠ columns`));
  if (d.kind === 'pie') d.charts.forEach((c) => {
    const sum = c.slices.reduce((n, s) => n + s.value, 0);
    if (Math.abs(sum - 100) > 1) fail(file, id, `pie "${c.title}" sums to ${sum}`);
  });
}

const counts = { 'Part 1': 0, 'Part 2': 0, 'Part 3': 0, 'Task 1': 0, 'Task 2': 0 };
for (const [kind, dir] of Object.entries(DIRS)) {
  let files = [];
  try { files = readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'index.ts').sort(); } catch { continue; }
  // index.ts imports each batch by name (Node, which pregen-speech uses, has no import.meta.glob).
  const index = readFileSync(join(dir, 'index.ts'), 'utf8');
  for (const name of files) if (!index.includes(`'./${name}'`)) fail(join(dir, 'index.ts'), null, `doesn't import ${name}`);
  for (const name of files) {
    const file = join(dir, name);
    let items;
    try {
      items = (await import(pathToFileURL(file).href)).default;
    } catch (err) {
      fail(file, null, `doesn't load: ${String(err.message).split('\n')[0]}`);
      continue;
    }
    if (!Array.isArray(items)) { fail(file, null, 'default export is not an array'); continue; }
    const quiet = only.size && !only.has(file);
    const before = errors.length;
    for (const item of items) {
      unique('id', item.id ?? '', file, item.id);
      if (kind === 'speaking') { counts[item.part] = (counts[item.part] ?? 0) + 1; checkTalk(item, file); }
      else { counts[`Task ${item.task}`] = (counts[`Task ${item.task}`] ?? 0) + 1; checkQuestion(item, file); }
    }
    // Checking named files only: others still feed the duplicate check, but their own faults stay out of the report.
    if (quiet) errors.splice(before);
  }
}

console.log('Batch items:', Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(' · '));
if (errors.length) {
  console.log(`\n${errors.length} problem(s):`);
  for (const e of errors) console.log(`  ${e}`);
  process.exit(1);
}
console.log('All batch files pass.');
