const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('usb', {
  onPorts: cb => ipcRenderer.on('usb-ports', (_e, ports) => cb(ports)),
  onError: cb => ipcRenderer.on('usb-error', (_e, message) => cb(message))
});
