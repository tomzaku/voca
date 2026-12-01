#!/usr/bin/env node
// Record one short sample per on-device voice (src/lib/voiceSamples.ts) and
// upload it to the audio bucket, so a voice picker can play a voice before
// anyone waits for its model to load.
//
// Kokoro is said here with kokoro-js on the CPU, the same model the app runs.
// Piper is said by the piper-tts Python package (through uv), from the very
// .onnx files the app downloads — piper-tts-web is browser-only. Both are
// encoded to MP3 by ffmpeg.
//
// Already-uploaded samples are skipped, so a re-run only records new voices.
// Bump SAMPLE_VERSION when the text changes to record them all again.
//
// Requires: ffmpeg, uv, and `aws login` for the voca profile.
//   npm run voices:samples                       # record + upload what's missing
//   npm run voices:samples -- --out /tmp/samples # record to a folder, upload nothing
//   npm run voices:samples -- --only af_heart,en_US-ryan-high

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { KokoroTTS } from 'kokoro-js';
import { KOKORO_MODEL_ID } from '../src/lib/ttsModel.ts';
import { KOKORO_VOICES, PIPER_VOICES } from '../src/lib/ttsVoices.ts';
import { sampleText, voiceSampleKey } from '../src/lib/voiceSamples.ts';

const args = process.argv.slice(2);
const strArg = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
const OUT = strArg('--out');
const ONLY = strArg('--only')?.split(',').map((s) => s.trim()).filter(Boolean);
const BUCKET = process.env.AUDIO_S3_BUCKET || 'trile-voca-audio';
const REGION = process.env.AUDIO_S3_REGION || 'ap-southeast-2';
const PIPER_HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main';
const PIPER_CACHE = path.join(os.homedir(), '.cache/voca-piper');

const s3 = OUT ? null : new S3Client({ region: REGION });
if (OUT) fs.mkdirSync(OUT, { recursive: true });

const run = (cmd, argv, input) => new Promise((resolve, reject) => {
  const p = spawn(cmd, argv, { stdio: ['pipe', 'pipe', 'inherit'] });
  const out = [];
  p.stdout.on('data', (d) => out.push(d));
  p.on('error', reject);
  p.on('close', (code) => (code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`${cmd} exited ${code}`))));
  p.stdin.end(input);
});

/** Any audio file ffmpeg can read → mono 48 kb/s MP3, the speech clips' format. */
const wavToMp3 = (file) =>
  run('ffmpeg', ['-loglevel', 'error', '-i', file, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3', 'pipe:1']);

async function exists(key) {
  if (!s3) return false;
  try {
    await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    return true;
  } catch (err) {
    // Only a missing object is "not there" — an expired login must stop the
    // run here, not after recording everything.
    if (err?.$metadata?.httpStatusCode === 404) return false;
    throw err;
  }
}

async function save(key, mp3) {
  if (OUT) {
    const file = path.join(OUT, key.replaceAll('/', '_'));
    fs.writeFileSync(file, mp3);
    console.log(`  → ${file}`);
    return;
  }
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET, Key: key, Body: mp3, ContentType: 'audio/mpeg',
    CacheControl: 'public, max-age=31536000, immutable',
  }));
  console.log(`  → s3://${BUCKET}/${key}`);
}

async function download(url, file) {
  if (fs.existsSync(file)) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

const wanted = (v) => !ONLY || ONLY.includes(v.id);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voca-samples-'));

// ─── Kokoro ───
const kokoro = [];
for (const v of KOKORO_VOICES.filter(wanted)) {
  if (!(await exists(voiceSampleKey('kokoro', v.id)))) kokoro.push(v);
}
if (kokoro.length) {
  console.log(`Kokoro: ${kokoro.length} voice(s) to record`);
  const tts = await KokoroTTS.from_pretrained(KOKORO_MODEL_ID, { dtype: 'fp32', device: 'cpu' });
  for (const v of kokoro) {
    console.log(`kokoro ${v.id}`);
    const audio = await tts.generate(sampleText(v.name), { voice: v.id });
    const wav = path.join(tmp, `${v.id}.wav`);
    await audio.save(wav);
    await save(voiceSampleKey('kokoro', v.id), await wavToMp3(wav));
  }
}

// ─── Piper ───
for (const v of PIPER_VOICES.filter(wanted)) {
  const key = voiceSampleKey('piper', v.id);
  if (await exists(key)) continue;
  console.log(`piper ${v.id}`);
  // en_US-hfc_female-medium → en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx
  const [locale, name, quality] = v.id.split('-');
  const rel = `${locale.split('_')[0]}/${locale}/${name}/${quality}/${v.id}.onnx`;
  const model = path.join(PIPER_CACHE, `${v.id}.onnx`);
  await download(`${PIPER_HF}/${rel}`, model);
  await download(`${PIPER_HF}/${rel}.json`, `${model}.json`);
  const wav = path.join(tmp, `${v.id}.wav`);
  await run('uv', ['run', '--quiet', '--with', 'piper-tts', 'python', '-m', 'piper', '-m', model, '-f', wav], sampleText(v.name));
  await save(key, await wavToMp3(wav));
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log('Done.');
