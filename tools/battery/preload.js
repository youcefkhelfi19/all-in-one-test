const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('battery', {
  onData: cb => ipcRenderer.on('battery-data', (_e, data) => cb(data)),
  onError: cb => ipcRenderer.on('battery-error', (_e, message) => cb(message))
});
