const { BrowserWindow } = require('electron');
const path = require('path');

let win = null;

module.exports = function openScreenTest() {
  if (win) return win.focus();
  win = new BrowserWindow({
    fullscreen: true,
    frame: false,
    backgroundColor: '#000000' // black is the first color, so nothing flashes while loading
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('closed', () => { win = null; });
};
