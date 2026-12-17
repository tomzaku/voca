// The person's choices and the app's own memory (where the bubble sits, the last tab, the last
// reminder closed), in one small JSON file in the app's data folder.
const { app } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const file = () => path.join(app.getPath('userData'), 'settings.json');
let values;

function load() {
  if (values) return values;
  try {
    values = JSON.parse(fs.readFileSync(file(), 'utf8'));
  } catch {
    values = {};
  }
  return values;
}

function get(key, fallback) {
  const value = load()[key];
  return value === undefined ? fallback : value;
}

function set(key, value) {
  load()[key] = value;
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file(), JSON.stringify(values, null, 2));
  } catch (error) {
    console.error('voca: could not save settings', error);
  }
}

/** Whether this is the app's first run: nothing has been saved yet. */
const isNew = () => !fs.existsSync(file());

module.exports = { get, set, isNew };
