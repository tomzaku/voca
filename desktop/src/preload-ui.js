// The app's own small pages (ui/*.html: the bubble, the window's tabs, the reminder) talk to it on
// `ui:` channels only; they never get Node or the rest of Electron.
const { contextBridge, ipcRenderer } = require('electron');

const ok = (channel) => typeof channel === 'string' && channel.startsWith('ui:');

contextBridge.exposeInMainWorld('app', {
  send: (channel, data) => ok(channel) && ipcRenderer.send(channel, data),
  on: (channel, listener) => {
    if (ok(channel)) ipcRenderer.on(channel, (_event, data) => listener(data));
  },
  platform: process.platform,
});
