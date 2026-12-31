const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tools', {
  openKeyboard: () => ipcRenderer.send('open-keyboard'),
  openScreen: () => ipcRenderer.send('open-screen'),
  openCamera: () => ipcRenderer.send('open-camera'),
  openUsb: () => ipcRenderer.send('open-usb'),
  openBattery: () => ipcRenderer.send('open-battery'),
  openSpeaker: () => ipcRenderer.send('open-speaker'),
  openWifi: () => ipcRenderer.send('open-wifi'),
  openLinkedIn: () => ipcRenderer.send('open-linkedin')
});
