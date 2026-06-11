# Iris

**Windows tray app that keeps your PC awake on demand.**

Toggle between Normal and Sleepless power modes with a single click or global hotkey. No window, no taskbar entry — lives entirely in the system tray.

![Platform](https://img.shields.io/badge/platform-Windows-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Version](https://img.shields.io/badge/version-1.0.0-lightgrey)

<!-- TODO: screenshot of tray icon in both states -->

---

## Features

- **One-click toggle** — left-click the tray icon to switch modes instantly
- **Global hotkey** — toggle from any window without touching the tray
- **Sleepless Reminder** — optional periodic notification reminding you the mode is still active
- **Lid-close override** — closing the laptop lid won't sleep the PC while Sleepless is on
- **State persistence** — remembers your last mode across reboots
- **Autostart** — registers itself at login so it's always available
- **Minimal footprint** — no visible window, no taskbar entry, ~0% CPU at idle

---

## Install

1. Download the latest `Iris-Setup-x.x.x.exe` from [Releases](https://github.com/andrey/iris/releases)
2. Run the installer — it installs silently with one click
3. Iris starts immediately and adds itself to Windows startup

The tray icon appears in the notification area (bottom-right). If it's hidden, click the `^` arrow on the taskbar and drag the Iris icon out to pin it.

---

## Usage

### Tray icon

| Icon | State |
|------|-------|
| Grey circle | Normal — default Windows power behavior |
| Blue circle | Sleepless — sleep, hibernate, and screen-off are blocked |

- **Left-click** — toggle between Normal and Sleepless
- **Right-click** — open context menu

### Context menu

| Item | Action |
|------|--------|
| Mode: Normal / Mode: Sleepless | Current state (not clickable) |
| Switch to Sleepless / Switch to Normal | Toggle mode |
| Settings | Open the Settings window |
| Quit | Exit the app |

### Settings window

Open via right-click → Settings.

<!-- TODO: screenshot of Settings window -->

**Global Hotkey**
- Click the hotkey box, then press your desired key combination (must include at least one modifier: Ctrl, Alt, or Shift)
- Example: `Ctrl+Shift+S`
- Click **Clear Hotkey** to remove the hotkey entirely
- The hotkey works system-wide regardless of which window is focused

**Sleepless Reminder**
- Set an interval (in minutes) at which Iris sends a notification reminding you that Sleepless mode is still active
- Default: every 30 minutes
- Check **Disable reminders** to turn notifications off entirely

Click **Save** to apply all changes and close the window.

---

## Personalisation

### Changing the hotkey

Open Settings → click the hotkey box → press your combination → Save.

### Changing the reminder interval

Open Settings → set the number of minutes in the **Remind every** field → Save. Set to 0 or check **Disable reminders** to silence notifications.

### Editing config directly

All settings are stored in a plain JSON file:

```
C:\Users\<you>\AppData\Roaming\iris\config.json
```

| Field | Type | Description |
|-------|------|-------------|
| `sleeplessMode` | boolean | Whether Sleepless mode was active on last run. Restored on startup. |
| `hotkey` | string \| null | The registered global hotkey (e.g. `"CommandOrControl+Shift+S"`). `null` = no hotkey. |
| `reminderInterval` | number \| null | Reminder interval in minutes. `null` = reminders disabled. |

Close Iris before editing the file manually, or changes may be overwritten.

### Disabling autostart

To stop Iris from launching at login:

```powershell
Remove-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run" -Name "iris" -ErrorAction SilentlyContinue
```

Or: Task Manager → Startup apps tab → find Iris → Disable.

---

## How It Works

### Power blocking

When Sleepless mode is active, Electron's `powerSaveBlocker` API calls Windows `SetThreadExecutionState` with `ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED`. This prevents the OS from automatically transitioning to sleep, hibernate, screen-off, or any lower-power state.

Manual commands (Start menu → Sleep/Shutdown, Win+X, physical power button) bypass the blocker entirely and work as normal.

### Lid-close override

When Sleepless mode is activated, Iris calls `powercfg` to override the lid-close power action (AC and DC) to `Do nothing`. The original values are saved before the override so they can be restored exactly when switching back to Normal mode.

This means closing the laptop lid while in Sleepless mode will not sleep or hibernate the machine.

### Sleep/resume handling

If the system is manually put to sleep and then resumes, Iris automatically restarts the `powerSaveBlocker` if Sleepless mode was active. This prevents the edge case where the blocker lapses after a sleep/resume cycle.

### Autostart

On first launch, Iris calls `app.setLoginItemSettings({ openAtLogin: true })`, which writes to:

```
HKCU\Software\Microsoft\Windows\CurrentVersion\Run
```

To verify the entry:

```powershell
Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run" | Select-Object *iris*, *electron*
```

### State persistence

Uses `electron-store` to write `config.json` to `%APPDATA%\iris\`. The last active mode is restored on every startup, so if the machine is shut down or rebooted while in Sleepless mode, Iris resumes in Sleepless mode.

---

## Development

### Prerequisites

- [Node.js](https://nodejs.org) (for Electron)
- [Bun](https://bun.sh)

### Setup

```powershell
git clone https://github.com/andrey/iris
cd iris
bun install
```

### Run from source

```powershell
bun start
```

Compiles TypeScript then launches Electron. The tray icon appears in the notification area.

### Watch mode

In one terminal:
```powershell
bun run dev
```

In a second terminal (restart after each change):
```powershell
npx electron .
```

### Build only

```powershell
bun run build
```

Outputs compiled JS + copied HTML to `dist/`.

### Package for Windows

Requires `assets/icon.ico`. To generate a placeholder from the existing PNG:

```powershell
bun run gen:ico
```

Then build the installer:

```powershell
bun run dist:win
```

Outputs `release/Iris Setup x.x.x.exe`.

---

## Debugging

### Enable DevTools for the Settings window

In `src/main.ts`, after `settingsWin.loadFile(...)`, add:

```ts
settingsWin.webContents.openDevTools({ mode: 'detach' });
```

Rebuild and run.

### View console output

Run from PowerShell — stdout/stderr from the main process are visible in the terminal:

```powershell
bun start
```

### Inspect the config file

```powershell
notepad "$env:APPDATA\iris\config.json"
```

Edit `sleeplessMode`, `hotkey`, or `reminderInterval` while the app is closed.

### Verify powerSaveBlocker is active

After starting the blocker, add to `src/main.ts`:

```ts
console.log('Blocker active:', powerSaveBlocker.isStarted(blockerId));
```

### Check hotkey registration

`globalShortcut.register` returns `false` on conflict:

```ts
const ok = globalShortcut.register(hotkey, toggleMode);
console.log('Hotkey registered:', ok);
```

---

## FAQ

**The tray icon doesn't appear.**
Windows may have hidden it. Click the `^` arrow on the taskbar to reveal hidden tray icons, then drag the Iris icon to the visible area.

**The hotkey doesn't work.**
Another app may have registered the same combination. Try a different hotkey in Settings. Check console output — a failed registration logs an error.

**The app doesn't start on login.**
Verify the registry entry: `Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"`. Also check Task Manager → Startup apps — it may be listed as Disabled.

**Sleep still triggers in Sleepless mode.**
Some triggers bypass `SetThreadExecutionState`: manual lid-close if `powerLid` failed, hybrid sleep, or a "Hibernate after" timer. Check Windows power plan settings and disable "Hibernate after" and "Allow hybrid sleep" manually if needed.

**The lid-close override didn't apply.**
`powerLid.ts` calls `powercfg` via `execSync`. If the process lacks permission or `powercfg` isn't on PATH, the override silently fails. Run `bun start` from PowerShell and check for errors on mode switch.

**The app crashes silently on startup.**
Run `bun start` from PowerShell and read stderr. A common cause is a corrupted `config.json` — delete it at `%APPDATA%\iris\config.json` and relaunch.

**Settings window opens but the hotkey doesn't save.**
`dist/preload.js` must exist alongside `dist/main.js`. Run `bun run build` and confirm it's present.

**Multiple `electron.exe` processes are running.**
Normal — Electron spawns one main process and one renderer per open window. Kill the main process via Task Manager if force-stopping.

---

## License

MIT — see [LICENSE](./LICENSE).
