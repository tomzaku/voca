// The text selected in whatever app is in front, for the Look up and Write shortcuts.
//   Linux (X11, which the app runs under): the PRIMARY selection, which is the selection itself,
//     so nothing is copied.
//   Windows: there's no way to ask another app for its selection without accessibility code, so
//     the app presses Ctrl+C for it and puts the clipboard back as it was.
// Resolves to null when nothing is selected.
const { clipboard } = require('electron');
const { execFile } = require('node:child_process');
const core = require('./core');

// Waits for the shortcut's own keys to be let go (Ctrl+C with Alt still down is another
// shortcut), then copies.
const COPY_SCRIPT = [
  'Add-Type -AssemblyName System.Windows.Forms',
  '$n = 0',
  "while ([System.Windows.Forms.Control]::ModifierKeys -ne 'None' -and $n -lt 60) { Start-Sleep -Milliseconds 25; $n++ }",
  "[System.Windows.Forms.SendKeys]::SendWait('^c')",
].join('; ');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function saveClipboard() {
  const formats = clipboard.availableFormats();
  return {
    text: clipboard.readText(),
    html: formats.includes('text/html') ? clipboard.readHTML() : '',
    rtf: formats.includes('text/rtf') ? clipboard.readRTF() : '',
    image: formats.some((format) => format.startsWith('image/')) ? clipboard.readImage() : null,
    empty: formats.length === 0,
  };
}

function restoreClipboard(saved) {
  if (saved.empty) return clipboard.clear();
  const data = {};
  if (saved.text) data.text = saved.text;
  if (saved.html) data.html = saved.html;
  if (saved.rtf) data.rtf = saved.rtf;
  if (saved.image && !saved.image.isEmpty()) data.image = saved.image;
  clipboard.write(data);
}

async function readWindows() {
  const saved = saveClipboard();
  // A marker, so an app that copies nothing (no selection) isn't mistaken for the old clipboard.
  const marker = `voca-${Date.now()}-${Math.random()}`;
  clipboard.writeText(marker);
  try {
    await new Promise((resolve) => {
      execFile(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', COPY_SCRIPT],
        { windowsHide: true, timeout: 4000 },
        () => resolve(),
      );
    });
    // The app copies in its own time.
    for (let tries = 0; tries < 10; tries += 1) {
      const text = clipboard.readText();
      if (text !== marker) return core.cleaned(text);
      await sleep(40);
    }
    return null;
  } finally {
    restoreClipboard(saved);
  }
}

async function read() {
  try {
    if (process.platform === 'linux') return core.cleaned(clipboard.readText('selection'));
    if (process.platform === 'win32') return await readWindows();
  } catch (error) {
    console.error('voca: could not read the selection', error);
  }
  // On a Mac (only while developing: Voca for Mac is its own app), nothing.
  return null;
}

module.exports = { read };
