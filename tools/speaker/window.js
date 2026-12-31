const { BrowserWindow } = require('electron');
const path = require('path');

let win = null;

module.exports = function openSpeakerTest() {
  if (win) return win.focus();
  win = new BrowserWindow({
    width: 760, height: 480, backgroundColor: '#e9edf0', title: 'Speaker test',
    autoHideMenuBar: true, icon: path.join(__dirname, '..', '..', 'icon.png'),
    webPreferences: { autoplayPolicy: 'no-user-gesture-required' }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('closed', () => { win = null; }); // the sound stops with the window
};
