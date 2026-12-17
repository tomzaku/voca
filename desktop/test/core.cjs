// The same truths as the Mac app's VocaCoreTests, for the rules in src/core.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../src/core.js');

test('nothing selected is nothing to use', () => {
  assert.equal(core.cleaned('  \n '), null);
  assert.equal(core.cleaned(undefined), null);
  assert.equal(core.cleaned(' serendipity\n'), 'serendipity');
});

test('a phrase is looked up and a paragraph improved', () => {
  assert.ok(core.isWord('take it easy'));
  assert.ok(!core.isWord('First line.\nSecond line.'));
  assert.ok(!core.isWord('word '.repeat(20)));
});

test('a shaky click is still a click', () => {
  const start = { x: 100, y: 100 };
  assert.ok(!core.isDrag(start, { x: 102, y: 101 }));
  assert.ok(core.isDrag(start, { x: 110, y: 100 }));
});

test('opens beside the point and on the screen', () => {
  const area = { x: 0, y: 0, width: 1000, height: 800 };
  const size = { width: 400, height: 300 };
  assert.equal(core.beside({ x: 100, y: 100 }, size, area).x, 124);
  assert.equal(core.beside({ x: 900, y: 100 }, size, area).x, 476, 'no room right');
  assert.equal(core.beside({ x: 100, y: 790 }, size, area).y, 500, 'kept on screen');
});

test('the bubble snaps to the nearer side', () => {
  const area = { x: 0, y: 0, width: 1000, height: 800 };
  const left = core.snapToEdge({ x: 300, y: 400, width: 48, height: 48 }, area);
  assert.deepEqual([left.x, left.y], [8, 400]);
  const right = core.snapToEdge({ x: 700, y: -20, width: 48, height: 48 }, area);
  assert.deepEqual([right.x, right.y], [944, 8]);
});

test('reminds at eight and two', () => {
  const slot = (hour, minute) => core.reminderSlot(new Date(2026, 11, 17, hour, minute));
  assert.equal(slot(7, 59), null);
  assert.equal(slot(8, 0), '2026-12-17 08');
  assert.equal(slot(13, 59), '2026-12-17 08', 'missed at 8, shown when the computer is back');
  assert.equal(slot(14, 0), '2026-12-17 14');
  assert.equal(slot(23, 0), '2026-12-17 14');
});
