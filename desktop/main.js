// CX-1 desktop shell: a plain window around index.html.
// The app is served from its own app:// origin (not file://) so that fetch,
// web workers and WebAssembly behave as they do on a web server.
//
// Updates: the app's files (index.html, vendor/, models/) can be replaced
// without a new installer. The shell reads version.json from the GitHub repo;
// when it is newer than what is running, it downloads only the files that
// changed, checks each against its SHA-256, and keeps them in the user-data
// folder. Files there are served instead of the ones in the installer.
// That check is the shell's only network request; images never leave the machine.
const { app, BrowserWindow, Menu, protocol, shell, ipcMain, net, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const crypto = require('node:crypto');

const SHELL = 2;   // raise when desktop/ changes in a way the page depends on: older shells then ask for a new installer
const REPO = 'ilovemygirlsmind/cx-1';
// (a development run can point the check at a test server; an installed app cannot)
const TEST_URL = !app.isPackaged && process.env.CX1_UPDATE_URL;
const INSTALLER_PAGE = 'https://github.com/ilovemygirlsmind/cx-1/releases/latest';
const CHECK_EVERY = 30 * 60 * 1000;

const ROOT = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm', '.onnx': 'application/octet-stream', '.gz': 'application/gzip',
  '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml',
};

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } },
]);

/* ------------------------------------------------------------ versions */
const readJson = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const cmp = (a, b) => {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
};
const bundled = readJson(path.join(ROOT, 'version.json')) || { version: '0', files: {} };
let contentDir = null;        // <user data>/content: downloaded files, named by their hash
let active = null;            // downloaded version being served now (null = the installer's own files)
let pending = null;           // downloaded and verified, served after the next reload
let lastState = null, checking = null, win = null;

const usable = (m) => m && m.files && m.stored && cmp(m.version, bundled.version) > 0 ? m : null;
const current = () => (active || bundled);

/* ------------------------------------------------------------- serving */
async function serve(request) {
  const url = new URL(request.url);
  let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  if (!rel) rel = 'index.html';
  let file = path.normalize(path.join(ROOT, rel));
  // only files that ship with the app
  if (!file.startsWith(ROOT + path.sep)) return new Response('Forbidden', { status: 403 });
  const hash = active && active.stored[rel];
  if (hash) file = path.join(contentDir, hash);
  try {
    const data = await fsp.readFile(file);
    const headers = { 'content-type': TYPES[path.extname(rel).toLowerCase()] || 'application/octet-stream', 'content-length': String(data.length), 'cache-control': 'no-store' };
    return new Response(request.method === 'HEAD' ? null : data, { status: 200, headers });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

/* ------------------------------------------------------------- updates */
// Where to download from. Files under ".../main/" are cached by GitHub for five minutes, so a check
// right after a release would still see the old version. Asking the API for the newest commit and
// reading the files at that exact commit is never stale, and every file comes from the same commit.
async function source() {
  if (TEST_URL) return TEST_URL;
  let ref = 'main';
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/commits/main`, { headers: { accept: 'application/vnd.github.sha' }, cache: 'no-store' });
    const sha = r.ok ? (await r.text()).trim() : '';
    if (/^[0-9a-f]{40}$/.test(sha)) ref = sha;
  } catch { /* fall back to main */ }
  return `https://raw.githubusercontent.com/${REPO}/${ref}/`;
}

async function get(base, rel) {
  const r = await net.fetch(base + rel, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${rel}: HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

async function runCheck() {
  let remote, base;
  try { base = await source(); remote = JSON.parse((await get(base, 'version.json')).toString('utf8')); }
  catch { return { state: 'offline', version: current().version }; }
  const have = pending || current();
  if (!remote || !remote.files || cmp(remote.version, have.version) <= 0) {
    return pending ? { state: 'ready', version: pending.version, from: current().version } : { state: 'current', version: current().version };
  }
  if ((remote.shell || 1) > SHELL) return { state: 'installer', version: remote.version, from: current().version };
  // fetch only what differs from the installer's files and is not already downloaded
  const stored = {};
  try {
    await fsp.mkdir(contentDir, { recursive: true });
    for (const [rel, hash] of Object.entries(remote.files)) {
      if (!/^[0-9a-f]{64}$/.test(hash) || rel.includes('..')) throw new Error('bad manifest');
      if (bundled.files[rel] === hash) continue;
      stored[rel] = hash;
      const blob = path.join(contentDir, hash);
      if (fs.existsSync(blob)) continue;
      const data = await get(base, rel);
      if (crypto.createHash('sha256').update(data).digest('hex') !== hash) throw new Error(`${rel}: does not match version.json yet`);
      await fsp.writeFile(blob + '.part', data); await fsp.rename(blob + '.part', blob);
    }
    const next = { version: remote.version, shell: remote.shell || 1, files: remote.files, stored };
    await fsp.writeFile(path.join(contentDir, 'version.json'), JSON.stringify(next));
    pending = next;
  } catch (e) {
    return { state: 'offline', version: current().version, detail: String(e && e.message || e) };
  }
  return { state: 'ready', version: pending.version, from: current().version };
}

function check() {
  if (!checking) {
    checking = runCheck().then((s) => { lastState = s; return s; }).finally(() => { checking = null; });
  }
  return checking;
}

async function autoCheck() {
  const s = await check();
  if ((s.state === 'ready' || s.state === 'installer') && win && !win.isDestroyed()) win.webContents.send('cx1:update', s);
}

// drop downloaded files no version refers to any more
async function tidy() {
  try {
    const keep = new Set(Object.values((pending || active || { stored: {} }).stored));
    for (const name of await fsp.readdir(contentDir)) {
      if (name !== 'version.json' && !keep.has(name)) await fsp.rm(path.join(contentDir, name), { force: true });
    }
  } catch { /* nothing downloaded yet */ }
}

/* -------------------------------------------------------------- window */
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 940, minWidth: 720, minHeight: 520,
    backgroundColor: '#000000', title: 'CX-1', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, preload: path.join(__dirname, 'preload.js') },
  });
  // links (README, licences) open in the normal browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  // The page asks to stay open while files have unexported changes. A browser shows its own
  // "leave site?" box for that; here the window would just refuse to close, so ask.
  win.webContents.on('will-prevent-unload', (e) => {
    const leave = dialog.showMessageBoxSync(win, {
      type: 'question', buttons: ['Stay', 'Leave'], defaultId: 0, cancelId: 0,
      message: 'Some files have changes that are not exported.', detail: 'Leaving now loses those regions.',
    }) === 1;
    if (leave) e.preventDefault();
  });
  win.loadURL('app://cx-1/index.html');
  win.on('focus', () => { if (!lastCheckAt || Date.now() - lastCheckAt > 10 * 60 * 1000) { lastCheckAt = Date.now(); autoCheck(); } });
}
let lastCheckAt = 0;

app.whenReady().then(() => {
  contentDir = path.join(app.getPath('userData'), 'content');
  active = usable(readJson(path.join(contentDir, 'version.json')));
  protocol.handle('app', serve);
  ipcMain.handle('cx1:info', () => ({ version: current().version, shell: SHELL, pending: pending && pending.version }));
  ipcMain.handle('cx1:check', () => { lastCheckAt = Date.now(); return check(); });
  ipcMain.handle('cx1:apply', () => {
    if (pending) { active = usable(pending); pending = null; tidy(); }
    if (win && !win.isDestroyed()) win.webContents.reload();
    return true;
  });
  ipcMain.handle('cx1:installer', () => { shell.openExternal(INSTALLER_PAGE); return true; });
  // No menu bar on Windows / Linux: Alt is an in-app modifier (draw from centre, duplicate).
  // macOS keeps the standard menu so copy / paste / quit work as expected.
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  createWindow();
  tidy();
  setTimeout(() => { lastCheckAt = Date.now(); autoCheck(); }, 2500);
  setInterval(() => { lastCheckAt = Date.now(); autoCheck(); }, CHECK_EVERY);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
