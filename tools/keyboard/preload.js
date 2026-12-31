const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sysKey', {
  onKey: cb => ipcRenderer.on('sys-key', (_e, down, vk) => cb(down, vk))
});
