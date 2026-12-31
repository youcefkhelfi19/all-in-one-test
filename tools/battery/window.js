const { BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

let win = null;

module.exports = function openBatteryTest() {
  if (win) return win.focus();
  win = new BrowserWindow({
    width: 760, height: 560, backgroundColor: '#f0f0f0', title: 'Battery test',
    autoHideMenuBar: true, icon: path.join(__dirname, '..', '..', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  const target = win;
  let helper = null;
  const send = (channel, data) => { if (!target.isDestroyed()) target.webContents.send(channel, data); };

  target.webContents.once('did-finish-load', () => {
    if (process.platform !== 'win32') return send('battery-error', 'This test works on Windows only.');
    const script = fs.readFileSync(path.join(__dirname, 'battery.ps1'), 'utf8').replace(/__PID__/g, String(process.pid));
    helper = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand',
      Buffer.from(script, 'utf16le').toString('base64')], { windowsHide: true });
    let buf = '';
    helper.stdout.on('data', chunk => {
      const lines = (buf + chunk).split('\n');
      buf = lines.pop();
      for (const line of lines) {
        try { send('battery-data', JSON.parse(line)); } catch (e) { /* not battery data */ }
      }
    });
    helper.stderr.on('data', () => {});
    helper.on('error', e => send('battery-error', `Could not start PowerShell (${e.code}).`));
    helper.on('exit', code => send('battery-error', `Battery reading stopped (error code ${code}).`));
  });
  target.loadFile(path.join(__dirname, 'index.html'));
  target.on('closed', () => { if (helper) helper.kill(); win = null; });
};
