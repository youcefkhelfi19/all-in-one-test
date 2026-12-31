const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('path');
const openSpeakerTest = require('./tools/speaker/window');
const openBatteryTest = require('./tools/battery/window');
const openUsbTest = require('./tools/usb/window');
const openCameraTest = require('./tools/camera/window');
const openScreenTest = require('./tools/screen/window');
const keyboard = require('./tools/keyboard/window');

ipcMain.on('open-keyboard', keyboard.open);
ipcMain.on('open-screen', openScreenTest);
ipcMain.on('open-camera', openCameraTest);
ipcMain.on('open-usb', openUsbTest);
ipcMain.on('open-battery', openBatteryTest);
ipcMain.on('open-speaker', openSpeakerTest);
// opens the Windows list of Wi-Fi networks
ipcMain.on('open-linkedin', () => shell.openExternal('https://www.linkedin.com/in/youcef-khelfi-615033191/').catch(() => {}));
ipcMain.on('open-wifi', () => shell.openExternal('ms-availablenetworks:').catch(() => {}));

function createWindow() {
  const win = new BrowserWindow({
    width: 960,
    height: 640,
    minWidth: 640,
    minHeight: 480,
    autoHideMenuBar: true,
    backgroundColor: '#e9edf0',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  // closing the main page closes the tool windows too
  win.on('closed', () => app.quit());
  win.webContents.once('did-finish-load', () => {
    setTimeout(keyboard.prepare, 5000);
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null); // so Alt and F-keys reach the keyboard tester
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
