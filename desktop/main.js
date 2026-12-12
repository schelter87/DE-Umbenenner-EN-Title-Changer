// Umbenenner / Title Changer als Desktop-Programm (Electron) für Windows und Linux.
// Zusätzlich zur Web-Version: Dateien werden direkt umbenannt, in jedem Ordner und ohne Browser-Erlaubnis.
// Protokoll: Windows %APPDATA%\Umbenenner\logs\umbenenner.log · Linux ~/.config/Umbenenner/logs/umbenenner.log
const { app, BrowserWindow, Menu, dialog, ipcMain, nativeTheme, shell } = require('electron');
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');
const { fileURLToPath } = require('url');

const WEB_DIR = path.join(__dirname, 'web');
const MAX_ENTRIES = 200000;

/* ---------- Protokoll (nur Anzahlen und Fehler, keine Dateinamen) ---------- */
const LOG_DIR = path.join(app.getPath('userData'), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'umbenenner.log');
function log(line) {
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    try { if (fs.statSync(LOG_FILE).size > 1024 * 1024) fs.renameSync(LOG_FILE, path.join(LOG_DIR, 'umbenenner.old.log')); } catch (e) {}
    fs.appendFileSync(LOG_FILE, new Date().toISOString() + ' ' + String(line).replace(/\r?\n/g, '\n    ') + '\n');
  } catch (e) {}
}
process.on('uncaughtException', err => {
  log('FEHLER: ' + (err && err.stack || err));
  try { dialog.showErrorBox('Umbenenner – Fehler', String(err && err.message || err) + '\n\nProtokoll: ' + LOG_FILE); } catch (e) {}
});
process.on('unhandledRejection', err => log('FEHLER (Promise): ' + (err && err.stack || err)));

function isInternal(url) {
  try {
    if (!/^file:/i.test(url)) return false;
    const rel = path.relative(WEB_DIR, fileURLToPath(url.replace(/[?#].*$/, '')));
    return !!rel && !rel.startsWith('..') && !path.isAbsolute(rel);
  } catch (e) { return false; }
}
const fromOwnPage = event => { const u = event.senderFrame && event.senderFrame.url; return !!u && isInternal(u); };
const openExternal = url => { if (/^https:\/\//i.test(url)) shell.openExternal(url); };

// Nur zuletzt aufgelistete Dateien dürfen umbenannt werden
let known = new Set();

ipcMain.handle('ub:version', () => app.getVersion());
ipcMain.handle('ub:pick-folder', async event => {
  if (!fromOwnPage(event)) return null;
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), { properties: ['openDirectory'] });
  return r.canceled || !r.filePaths.length ? null : r.filePaths[0];
});

ipcMain.handle('ub:list', async (event, paths, recursive) => {
  if (!fromOwnPage(event)) return { error: 'denied', files: [] };
  const items = [];
  for (const p of paths) { try { items.push({ p, st: await fsp.stat(p) }); } catch (e) {} }
  if (!items.length) return { error: 'Nicht gefunden / not found', files: [] };
  const single = items.length === 1 && items[0].st.isDirectory();
  const files = [], next = new Set();
  const relDir = (base, absDir) => { const r = path.relative(base, absDir); return r ? r.split(path.sep).join('/') : ''; };
  async function add(abs, base) {
    try { const st = await fsp.stat(abs); files.push({ abs, name: path.basename(abs), folder: relDir(base, path.dirname(abs)), size: st.size, mtime: st.mtimeMs }); next.add(abs); } catch (e) {}
  }
  async function walk(d, base) {
    let entries; try { entries = await fsp.readdir(d, { withFileTypes: true }); } catch (e) { return; }
    for (const en of entries) {
      if (files.length >= MAX_ENTRIES) return;
      const abs = path.join(d, en.name);
      if (en.isFile()) await add(abs, base);
      else if (en.isDirectory() && recursive) await walk(abs, base);
    }
  }
  for (const { p, st } of items) {
    const base = single ? p : path.dirname(p);
    if (st.isFile()) await add(p, base);
    else if (st.isDirectory()) await walk(p, single ? p : base);
  }
  known = next;
  log('Aufgelistet: ' + files.length + ' Dateien' + (recursive ? ' (mit Unterordnern)' : ''));
  return { files, error: null };
});

const BAD_NAME = /[\\/:*?"<>|\u0000-\u001f]/;
async function sameFile(a, b) {
  try { const [x, y] = await Promise.all([fsp.stat(a, { bigint: true }), fsp.stat(b, { bigint: true })]); return x.dev === y.dev && x.ino === y.ino; }
  catch (e) { return false; }
}
ipcMain.handle('ub:rename', async (event, abs, newName) => {
  if (!fromOwnPage(event) || !known.has(abs)) return { ok: false, error: 'denied' };
  if (!newName || BAD_NAME.test(newName) || newName === '.' || newName === '..') return { ok: false, error: 'invalid name' };
  const dest = path.join(path.dirname(abs), newName);
  if (dest === abs) return { ok: true, path: abs };
  try {
    if (fs.existsSync(dest) && !(await sameFile(abs, dest))) return { ok: false, error: 'exists' };
    await fsp.rename(abs, dest);
    known.delete(abs); known.add(dest);
    return { ok: true, path: dest };
  } catch (e) {
    log('Umbenennen fehlgeschlagen: ' + (e && e.code || e));
    return { ok: false, error: e && e.code === 'EBUSY' ? 'busy (open in another program)' : e && e.code === 'EPERM' || e && e.code === 'EACCES' ? 'no permission' : String(e && e.code || e) };
  }
});
ipcMain.handle('ub:open-url', (event, u) => { if (fromOwnPage(event)) openExternal(u); });
ipcMain.handle('ub:log', (event, text) => { if (fromOwnPage(event)) log('Seite: ' + String(text).slice(0, 2000)); });

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 900, minWidth: 360, minHeight: 400, show: false,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0f1318' : '#f4f5f7',
    icon: path.join(WEB_DIR, 'icons', 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });
  const wc = win.webContents;
  win.once('ready-to-show', () => win.show());
  wc.session.setPermissionRequestHandler((_wc, permission, cb) => cb(permission === 'clipboard-sanitized-write'));
  wc.setWindowOpenHandler(({ url }) => { if (isInternal(url)) win.loadURL(url); else openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (event, url) => { if (!isInternal(url)) { event.preventDefault(); openExternal(url); } });
  wc.on('render-process-gone', (_e, d) => { log('Anzeige abgestürzt: ' + (d && d.reason)); if (!win.isDestroyed()) win.reload(); });
  win.loadFile(path.join(WEB_DIR, 'index.html'));
}

Menu.setApplicationMenu(null);
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => { log('Start: Umbenenner ' + app.getVersion() + ' (Electron ' + process.versions.electron + ') · ' + process.platform + ' ' + os.release()); createWindow(); });
  app.on('window-all-closed', () => app.quit());
}
