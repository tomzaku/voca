// Before any of Voca's own script, in every Voca page: the theme it reads as it starts, and the
// channel it talks to the app through (src/components/apps/macApp.ts finds it as vocaDesktop).
const { contextBridge, ipcRenderer } = require('electron');

try {
  localStorage.setItem('voca-theme', ipcRenderer.sendSync('voca:theme'));
} catch {
  // A page that can't store anything still opens, in its own default theme.
}

contextBridge.exposeInMainWorld('vocaDesktop', {
  postMessage: (message) => ipcRenderer.send('voca:message', message),
});
