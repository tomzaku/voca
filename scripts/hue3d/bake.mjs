// Bakes the Huế map's pictures in 3D: serves page.js and the scene to a
// headless Chrome, which draws and lights it on the GPU and posts each
// patch back, then writes what the game loads — the detail patches, the
// list of them, and the whole map at 1×.
//
// Called by scripts/generate-hue-map.mjs once its steps have run. Needs
// Chrome (set CHROME to its binary if it isn't in the usual place).

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe } from './scene.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const here = dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const three = join(here, '../../node_modules/three/build/');
const HTML = '<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/three.module.js"}}</script><script type="module" src="/page.js"></script>';
const body = (req) => new Promise((res) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => res(Buffer.concat(c))); });
const png = (cv) => sharp(Buffer.from(cv.d.buffer), { raw: { width: cv.w, height: cv.h, channels: 4 } }).png({ compressionLevel: 3 }).toBuffer();

/** Draw the views in Chrome: a Map of `${key}:${layer}` → PNG buffer. */
async function shoot(scene, ground, art) {
  const files = new Map([['/ground.png', await png(ground)]]);
  for (const [id, cv] of art) files.set(`/art/${id}.png`, await png(cv));
  const out = new Map();
  await new Promise((resolve, reject) => {
    let chrome;
    const server = createServer(async (req, res) => {
      const url = new URL(req.url, 'http://x');
      const send = (type, data) => { res.writeHead(200, { 'content-type': type }); res.end(data); };
      if (url.pathname === '/') return send('text/html', HTML);
      if (url.pathname === '/page.js') return send('text/javascript', readFileSync(join(here, 'page.js')));
      if (url.pathname.startsWith('/three.')) return send('text/javascript', readFileSync(join(three, url.pathname.slice(1))));
      if (url.pathname === '/scene.json') return send('application/json', JSON.stringify(scene));
      if (files.has(url.pathname)) return send('image/png', files.get(url.pathname));
      if (url.pathname === '/log') {
        const msg = (await body(req)).toString();
        console.error('[bake]', msg); send('text/plain', '');
        if (/^(ERROR|REJECT)/.test(msg)) { chrome?.kill(); server.close(); reject(new Error(msg)); }
        return;
      }
      if (url.pathname === '/out') {
        out.set(`${url.searchParams.get('key')}:${url.searchParams.get('layer')}`, await body(req));
        if (url.searchParams.get('layer') === 'over') console.log(`  baked ${url.searchParams.get('key')}`);
        return send('text/plain', '');
      }
      if (url.pathname === '/done') { send('text/plain', ''); chrome?.kill(); server.close(); return resolve(); }
      res.writeHead(404); res.end();
    });
    server.listen(0, '127.0.0.1', () => {
      chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--disable-extensions', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'hue3d-'))}`,
        '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=800,600', `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' });
      chrome.on('error', (e) => { server.close(); reject(new Error(`couldn't start Chrome (${CHROME}): ${e.message}`)); });
      setTimeout(() => { chrome.kill(); server.close(); reject(new Error('the bake timed out')); }, 15 * 60 * 1000).unref();
    });
  });
  return out;
}

/** One view only, lit, as a PNG at `file` — for looking at a change without baking the whole map. */
export async function bakeView(file, [x0, y0, x1, y1]) {
  const { scene, ground, art } = describe();
  const out = await shoot({ ...scene, views: [{ key: 'view', x0, y0, x1, y1 }] }, ground, art);
  await sharp(out.get('view:ground')).composite([{ input: out.get('view:over') }]).png().toFile(file);
  console.log(`baked → ${file}`);
}

/**
 * Bake the whole map into `dir` (public/game/maps): the detail patches as
 * WebP, `hue-detail.json` listing them, and `hue-ground.webp` /
 * `hue-over.webp`, the whole map at 1× that shows until a patch streams in.
 */
export async function bake(dir) {
  const { scene, ground, art } = describe();
  const out = await shoot(scene, ground, art);
  const px = scene.px, W = scene.w * px, H = scene.h * px;
  const webp = { quality: 92, alphaQuality: 100, effort: 5 };
  const detail = [];
  for (const layer of ['ground', 'over']) {
    const parts = [];
    for (const v of scene.views) {
      const input = out.get(`${v.key}:${layer}`);
      await sharp(input).webp(webp).toFile(join(dir, `hue-detail-${v.key}-${layer}.webp`));
      parts.push({ input, left: v.x0 * px, top: v.y0 * px });
    }
    const whole = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(parts).png({ compressionLevel: 1 }).toBuffer();
    // The 1× map only shows for a moment before a patch streams in over it: it can be lighter.
    await sharp(whole).resize(W / 2, H / 2, { kernel: 'lanczos3' }).webp({ ...webp, quality: 80 }).toFile(join(dir, `hue-${layer}.webp`));
  }
  for (const v of scene.views) detail.push({ key: v.key, x: v.x0 * (px / 2), y: v.y0 * (px / 2), ground: `hue-detail-${v.key}-ground.webp`, over: `hue-detail-${v.key}-over.webp` });
  writeFileSync(join(dir, 'hue-detail.json'), JSON.stringify(detail));
}
