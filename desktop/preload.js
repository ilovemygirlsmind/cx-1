// The only bridge between the page and the desktop shell: update controls.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cx1', {
  info: () => ipcRenderer.invoke('cx1:info'),
  check: () => ipcRenderer.invoke('cx1:check'),
  apply: () => ipcRenderer.invoke('cx1:apply'),
  installer: () => ipcRenderer.invoke('cx1:installer'),
  onUpdate: (fn) => ipcRenderer.on('cx1:update', (_e, state) => fn(state)),
});
