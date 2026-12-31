const { BrowserWindow } = require('electron');
const path = require('path');

let win = null;

module.exports = function openCameraTest() {
  if (win) return win.focus();
  win = new BrowserWindow({
    width: 1100,
    height: 700,
    backgroundColor: '#000000',
    title: 'Camera test',
    autoHideMenuBar: true,
    icon: path.join(__dirname, '..', '..', 'icon.png')
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('closed', () => { win = null; }); // the camera turns off with the window
};
