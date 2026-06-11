# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```powershell
bun run build       # compile TypeScript → dist/
bun start           # build + launch Electron (tray icon appears in taskbar)
bun run dev         # watch mode — recompiles on save; restart Electron manually in a second terminal
```

After `bun run dev`, restart Electron in a second terminal:
```powershell
npx electron .
```

Stop a running instance:
```powershell
Stop-Process -Name "electron" -Force
```

## Architecture

**Iris** is a headless Windows tray app built on Electron + TypeScript. There is no main window — the app lives entirely in the system tray.

### Source files (`src/`)

| File | Role |
|---|---|
| `main.ts` | Entry point. Owns the `Tray`, `globalShortcut`, `powerSaveBlocker`, `powerMonitor`, and `ipcMain` handlers. Orchestrates all mode transitions via `applyMode()`. |
| `settings.ts` | Thin wrapper around `electron-store`. Typed `AppSettings` interface. Persists `hotkey`, `sleeplessMode`, `reminderInterval` to `%APPDATA%\iris\config.json`. |
| `powerLid.ts` | Calls `powercfg` CLI via `execSync` to read and override the lid-close power action (GUID `5ca83367…`). Saves original AC/DC values before overwriting so `restoreLidSleep()` can undo the change. |
| `preload.ts` | Context bridge exposing `window.napBridge` to the renderer. All renderer↔main IPC flows through this bridge (`getHotkey`, `setHotkey`, `getReminderInterval`, `setReminderInterval`, `closeSettings`). |
| `settings.html` | Renderer page for the Settings popup (hotkey + reminder interval). Communicates with main via `window.napBridge`. |

### Mode transitions

`applyMode(sleepless: boolean)` in `main.ts` is the single source of truth:
1. Starts/stops `powerSaveBlocker` (`prevent-display-sleep`)
2. Calls `disableLidSleep()` / `restoreLidSleep()` from `powerLid.ts`
3. Starts/stops the reminder notification timer
4. Updates tray icon, tooltip, and context menu

### Known pre-publish issues

See `TODO_BEFORE_PUBLISH.md`. Key broken items for a packaged build:
- `settings.html` load path hardcodes `src/` — breaks when packaged
- Tray icon paths break outside the dev source tree
- No `electron-builder` config yet — app currently runs from source only
- Tray icons are `.png`; Windows expects `.ico` for packaging
