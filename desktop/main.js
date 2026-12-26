// English Quest desktop app (18/11: "an .exe with high graphics that does not stutter").
// The same game files run inside Chromium (Electron), but here the app decides how the graphics card is used:
// the dedicated GPU is requested, the GPU blocklist is ignored, background throttling is off, and frames are
// paced by the screen's refresh. The files are served from an app:// address (ES modules do not load from file://).
const { app, BrowserWindow, protocol, net, Menu, shell, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { toDrop } = require('./trim.js');
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';      // the page only loads its own files

// GPU: use the strong card on laptops with two, and never fall back to drawing on the CPU because of a blocklist
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

// Installed: the game sits in resources/game. While developing: the repository folder above this one.
const ROOT = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.join(__dirname, '..');

// Save file: Documents/EnglishQuest/store.json (the newest save) and backups/store-YYYY-MM-DD.json (one per day,
// the last 14 days kept). Updating or reinstalling the app never touches this folder.
const saveDir = () => path.join(app.getPath('documents'), 'EnglishQuest');
ipcMain.on('eq-save-folder', (e) => { e.returnValue = saveDir(); });
let known = '';      // (26/12, turn 163) the text of store.json that this game last read or wrote: anything else in the file came from another computer (OneDrive)
let offered = null, offers = 0;      // the text of another computer that the game was given but has not taken yet: until then nothing is written over it, however many saves come
ipcMain.on('eq-other-taken', (_e, n) => { if (offered !== null && n === offers) { known = offered; offered = null; } });
ipcMain.on('eq-read-save', (e) => {
  offered = null;
  try { known = e.returnValue = fs.readFileSync(path.join(saveDir(), 'store.json'), 'utf8'); } catch { known = e.returnValue = ''; }
});
// (26/11) the daily copies can be listed and read back from the admin panel ("Khôi phục bản sao lưu")
ipcMain.on('eq-backups', (e) => { try { e.returnValue = fs.readdirSync(path.join(saveDir(), 'backups')).filter((f) => /^store-.*\.json$/.test(f)).sort().reverse(); } catch { e.returnValue = []; } });
ipcMain.on('eq-read-backup', (e, name) => { try { e.returnValue = /^store-[\w.-]+\.json$/.test(String(name)) ? fs.readFileSync(path.join(saveDir(), 'backups', String(name)), 'utf8') : ''; } catch { e.returnValue = ''; } });
// Old copies are thrown away: 14 days and 10 of each other kind stay (desktop/trim.js). `wrote`: the file just written, never thrown away.
// A file that another program holds (OneDrive, a viewer) stays for now: it must not stop the others, nor make a copy that WAS written look failed.
function trimBackups(bk, wrote) { for (const f of toDrop(fs.readdirSync(bk), Date.now(), wrote)) try { fs.unlinkSync(path.join(bk, f)); } catch (err) { console.warn('an old copy stays', err.message); } }
// (27/11) Before the admin takes a child back from a backup, the save as it is now is put aside: a restore can be undone.
// (26/12, turn 163) kind 'rescue': the game could not read the file (broken, or written by a newer game) and is about to write over it.
ipcMain.on('eq-keep-copy', (e, kind) => {
  try { const dir = saveDir(), bk = path.join(dir, 'backups'), name = `store-${kind === 'rescue' ? 'rescue' : 'before'}-${Date.now()}.json`; fs.mkdirSync(bk, { recursive: true });
    fs.copyFileSync(path.join(dir, 'store.json'), path.join(bk, name)); trimBackups(bk, name); e.returnValue = name;
  } catch (err) { console.warn('copy before restore failed', err.message); e.returnValue = ''; }
});
ipcMain.on('eq-write-save', (e, text) => {
  try {
    const dir = saveDir(), bk = path.join(dir, 'backups'); fs.mkdirSync(bk, { recursive: true });
    const cur = path.join(dir, 'store.json');      // (26/11) never lose a save with players to an empty or unreadable one: keep a rescue copy first
    let old = ''; try { old = fs.readFileSync(cur, 'utf8'); } catch { /* no file yet */ }
    const count = (t) => { try { return (JSON.parse(t).profiles || []).length; } catch { return -1; } }, had = old ? count(old) : 0;
    // (26/12, turn 163) the file is not the one we know: another computer that shares Documents (OneDrive) has written it. It is NOT written over: the game gets it, puts all
    // children of both together (src/core/merge.js) and saves again at once. If the game closes before that, both saves are still there (the file; the page storage and the copy of the day).
    const daily = () => { const f = `store-${new Date().toISOString().slice(0, 10)}.json`; fs.writeFileSync(path.join(bk, f), text); return f; };
    if (had > 0 && old !== known && old !== text) {
      try { daily(); } catch (err) { console.warn('copy of the day failed', err.message); }
      if (old !== offered) { offered = old; offers += 1; try { e.sender.send('eq-other-save', old, known, offers); } catch { offered = null; } }      // the window is closing: the next start puts them together
      return;
    }
    if (had < 0 || (had > 0 && count(text) <= 0)) fs.writeFileSync(path.join(bk, `store-rescue-${Date.now()}.json`), old);
    const tmp = path.join(dir, 'store.json.tmp'); fs.writeFileSync(tmp, text); fs.renameSync(tmp, cur); known = text;      // never leaves half a file
    const day = daily().slice(6, 16); trimBackups(bk, `store-${day}.json`);
  } catch (err) { console.warn('save file failed', err.message); }
});

// The family's own music (18/11): audio files the parent puts in Documents/EnglishQuest/music, with the words in a .txt
// file of the same name if they have them. The game ships no songs or lyrics of its own beyond its free ones.
const musicDir = () => path.join(saveDir(), 'music');
const AUDIO = /\.(mp3|m4a|ogg|wav|aac)$/i;
ipcMain.on('eq-music-list', (e) => {
  try {
    const dir = musicDir(); fs.mkdirSync(dir, { recursive: true });
    e.returnValue = fs.readdirSync(dir).filter((f) => AUDIO.test(f)).sort().map((f) => {
      const base = f.replace(AUDIO, ''), txt = path.join(dir, base + '.txt');
      return { title: base, url: 'app://music/' + encodeURIComponent(f), lyrics: fs.existsSync(txt) ? fs.readFileSync(txt, 'utf8') : '' };
    });
  } catch { e.returnValue = []; }
});
ipcMain.on('eq-music-folder', (e) => { e.returnValue = musicDir(); });
// (27/11) The parent's review notes (F1 in the admin account): each export is one file in Documents/EnglishQuest/gop-y.
ipcMain.on('eq-save-notes', (e, name, text) => {
  try { if (!/^english-quest-gop-y-[\d-]+\.json$/.test(String(name)) || String(text).length > 40e6) { e.returnValue = ''; return; }
    const dir = path.join(saveDir(), 'gop-y'); fs.mkdirSync(dir, { recursive: true }); const file = path.join(dir, String(name)); fs.writeFileSync(file, String(text)); e.returnValue = file; shell.showItemInFolder(file);
  } catch (err) { console.warn('notes file failed', err.message); e.returnValue = ''; }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 600, backgroundColor: '#7ec3f5', title: 'English Quest', autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false, spellcheck: false, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.maximize();
  win.loadURL('app://game/index.html');
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.key === 'F5') { win.webContents.reloadIgnoringCache(); e.preventDefault(); }
    if (input.key === 'F12' && !app.isPackaged) { win.webContents.toggleDevTools(); e.preventDefault(); }      // (26/11) the installed game has no developer tools (a child could type gold in)
  });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); return { action: 'deny' }; });      // only web pages, never files or other schemes
  win.on('minimize', () => win.webContents.send('eq-hidden', true)); win.on('restore', () => win.webContents.send('eq-hidden', false));
}

// (26/11) one window only: two windows each kept the whole save in memory and the one that saved last wiped the other's progress
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const u = new URL(req.url), rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const base = u.host === 'music' ? musicDir() : ROOT, file = path.normalize(path.join(base, rel));      // app://music/… is the family's music folder
    if (!file.startsWith(base)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
