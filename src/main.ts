import {
  app,
  Tray,
  Menu,
  BrowserWindow,
  globalShortcut,
  ipcMain,
  nativeImage,
  powerSaveBlocker,
  powerMonitor,
  Notification,
} from 'electron';
import path from 'path';
import fs from 'fs';
import os from 'os';
import {
  getHotkey,
  setHotkey,
  getSleeplessMode,
  setSleeplessMode,
  getReminderInterval,
  setReminderInterval,
} from './settings';
import { disableLidSleep, restoreLidSleep } from './powerLid';

let blockerId = -1;
let tray: Tray | null = null;
let settingsWin: BrowserWindow | null = null;
let currentMode: boolean = false;
let reminderTimer: ReturnType<typeof setInterval> | null = null;

// --- Tray ---

function getIconPath(active: boolean): string {
  const name = active ? 'icon-active.png' : 'icon-normal.png';
  return path.join(app.getAppPath(), 'assets', name);
}

function buildTrayMenu(): Menu {
  return Menu.buildFromTemplate([
    { label: currentMode ? 'Mode: Sleepless' : 'Mode: Normal', enabled: false },
    { type: 'separator' },
    { label: currentMode ? 'Switch to Normal' : 'Switch to Sleepless', click: () => toggleMode() },
    { label: 'Settings', click: () => openSettings() },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);
}

// --- Reminder timer ---

function stopReminderTimer(): void {
  if (reminderTimer !== null) {
    clearInterval(reminderTimer);
    reminderTimer = null;
  }
}

function startReminderTimer(): void {
  stopReminderTimer();
  const interval = getReminderInterval();
  if (interval === null) return;
  reminderTimer = setInterval(() => {
    new Notification({
      title: 'Iris — Sleepless Mode Active',
      body: `Your device has been in Sleepless mode. Switch to Normal when you're done.`,
      silent: false,
    }).show();
  }, interval * 60 * 1000);
}

// --- Power management ---

function applyMode(sleepless: boolean): void {
  currentMode = sleepless;
  setSleeplessMode(sleepless);

  if (sleepless) {
    if (blockerId === -1) {
      blockerId = powerSaveBlocker.start('prevent-display-sleep');
    }
    disableLidSleep();
    startReminderTimer();
  } else {
    if (blockerId !== -1) {
      powerSaveBlocker.stop(blockerId);
      blockerId = -1;
    }
    restoreLidSleep();
    stopReminderTimer();
  }

  if (tray) {
    tray.setImage(nativeImage.createFromPath(getIconPath(sleepless)));
    tray.setToolTip(`Iris — ${sleepless ? 'Sleepless' : 'Normal'}`);
    tray.setContextMenu(buildTrayMenu());
  }
}

function toggleMode(): void {
  applyMode(!currentMode);
}

// --- Hotkey ---

function registerHotkey(hotkey: string | null): void {
  globalShortcut.unregisterAll();
  if (hotkey) {
    const ok = globalShortcut.register(hotkey, toggleMode);
    if (!ok) console.error(`Hotkey conflict — could not register: ${hotkey}`);
  }
}

// --- Settings window ---

function openSettings(): void {
  if (settingsWin && !settingsWin.isDestroyed()) {
    settingsWin.focus();
    return;
  }

  settingsWin = new BrowserWindow({
    width: 320,
    height: 340,
    resizable: false,
    minimizable: false,
    maximizable: false,
    alwaysOnTop: true,
    title: 'Iris — Settings',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWin.setMenu(null);
  settingsWin.loadFile(path.join(__dirname, 'settings.html'));
  settingsWin.on('closed', () => { settingsWin = null; });
}

// --- App lifecycle ---

app.whenReady().then(() => {
  const autostartDir = path.join(os.homedir(), '.config', 'autostart');
  const autostartFile = path.join(autostartDir, 'iris.desktop');
  const desktopEntry = [
    '[Desktop Entry]',
    'Type=Application',
    'Name=Iris',
    `Exec=${process.execPath}`,
    'Hidden=false',
    'NoDisplay=false',
    'X-GNOME-Autostart-enabled=true',
    '',
  ].join('\n');
  try {
    fs.mkdirSync(autostartDir, { recursive: true });
    fs.writeFileSync(autostartFile, desktopEntry);
  } catch (err) {
    console.error('autostart: failed to write .desktop file:', err);
  }

  if (app.dock) app.dock.hide();

  tray = new Tray(nativeImage.createFromPath(getIconPath(false)));
  tray.setToolTip('Iris — Normal');
  tray.setContextMenu(buildTrayMenu());
  tray.on('click', () => toggleMode());

  ipcMain.handle('get-hotkey', () => getHotkey());
  ipcMain.handle('set-hotkey', (_event, hotkey: string | null) => {
    setHotkey(hotkey);
    registerHotkey(hotkey);
  });
  ipcMain.handle('get-reminder-interval', () => getReminderInterval());
  ipcMain.handle('set-reminder-interval', (_event, value: number | null) => {
    setReminderInterval(value);
    if (currentMode) startReminderTimer();
  });
  ipcMain.on('close-settings', () => { settingsWin?.close(); });

  // Re-apply blocker after system resumes from manual sleep
  powerMonitor.on('resume', () => {
    if (currentMode && blockerId === -1) {
      blockerId = powerSaveBlocker.start('prevent-display-sleep');
    }
  });

  const savedMode = getSleeplessMode();
  applyMode(savedMode);
  registerHotkey(getHotkey());
});

app.on('before-quit', () => {
  restoreLidSleep();
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  // intentionally do nothing — tray keeps the app alive
});
