const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

let win = null;
let quitting = false;
app.on('before-quit', () => { quitting = true; });

// Windows handles the Windows and media keys before any app, so hook.ps1 catches them
// while this window is focused and forwards them to the page.
function startWinKeyBlocker(target) {
  if (process.platform !== 'win32') return null;
  try {
    const script = fs.readFileSync(path.join(__dirname, 'hook.ps1'), 'utf8')
      .replace('[KbHook]::Run(__PID__, __HWND__)',
        `[KbHook]::Run(${process.pid}, ${target.getNativeWindowHandle().readUInt32LE(0)})`);
    const encoded = Buffer.from(script, 'utf16le').toString('base64');
    const helper = spawn('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', encoded],
      { windowsHide: true });

    let buf = '';
    helper.stdout.on('data', chunk => {
      buf += chunk.toString();
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        const m = /^(down|up) (\d+)$/.exec(line);
        if (m && !target.isDestroyed()) target.webContents.send('sys-key', m[1] === 'down', Number(m[2]));
      }
    });
    helper.stderr.on('data', () => {});
    helper.on('error', () => {});
    return helper;
  } catch (e) {
    return null; // the tester still works, the Start menu just isn't blocked
  }
}

// Builds the window hidden, so it is already loaded when the user clicks
function prepare() {
  if (win) return;
  win = new BrowserWindow({
    show: false,
    width: 1380,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#171c22',
    title: 'Keyboard tester',
    autoHideMenuBar: true,
    icon: path.join(__dirname, '..', '..', 'icon.png'),
    // keep drawing while hidden, so the keyboard is already painted when shown
    paintWhenInitiallyHidden: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  const helper = startWinKeyBlocker(win);
  // closing only hides the window, after clearing the last test
  win.on('close', e => {
    if (quitting) return;
    e.preventDefault();
    win.webContents.executeJavaScript(`
      document.getElementById('resetKeys').click();
      lastPress = null;
      for (const id of ['rKey', 'rHold', 'rGap']) document.getElementById(id).textContent = '-';
    `).catch(() => {}).finally(() => { if (win) win.hide(); });
  });
  win.on('closed', () => {
    if (helper) helper.kill();
    win = null;
  });
};

function open() {
  prepare();
  win.show();
  win.focus();
}

module.exports = { prepare, open };
