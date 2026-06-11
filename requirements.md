# Iris — Requirements

## Overview

A Windows system tray app that toggles between two laptop power states: **Normal** and **Sleepless**. Designed for keeping the PC alive during long-running processes (downloads, AI jobs, renders, etc.) without manually adjusting power settings.

---

## Modes

### Normal Mode
- Default Windows power behavior — sleep, hibernate, and screen-off timers apply as configured in Windows settings.
- Lid-close action restored to user's original setting.

### Sleepless Mode
- Blocks all automatic power state transitions:
  - Sleep
  - Hibernate
  - Screen turn-off
  - Any other automatic state that would suspend or power down the PC
- Overrides the lid-close power action to "Do nothing" (AC and DC).
- Manual commands (Start menu shutdown/sleep, Win+X, physical power button) are **not** blocked.

---

## UI

- **System tray icon** — always present in the taskbar notification area.
  - Icon changes visually between Normal and Sleepless states.
  - Left-click to toggle mode instantly.
  - Right-click menu: toggle mode, Settings, Quit.
- **Global hotkey** — toggles between modes system-wide without clicking.
  - Configurable via Settings window. No hardcoded default.
- **Settings window** — minimal UI with two sections:
  - *Global Hotkey*: capture a key combination, clear it.
  - *Sleepless Reminder*: set notification interval in minutes, or disable reminders.

---

## Behavior

- **Autostart:** Registers itself in Windows startup on first launch.
- **State persistence:** Remembers the last active mode. Resumes in that mode on next startup.
- **Reminder notifications:** While in Sleepless mode, sends a periodic Windows notification at the configured interval reminding the user the mode is still active. Disabled if interval is set to null.
- **Sleep/resume:** Automatically restarts the power blocker after the system resumes from a manual sleep, if Sleepless mode was active.
- **Lid-close restore:** When switching back to Normal mode, the original lid-close power action (saved before override) is restored exactly.

---

## Tech Stack

- **Runtime:** Electron
- **Language:** TypeScript
- **Package manager:** bun
- **Persistence:** electron-store
- **Power blocking:** Electron built-in `powerSaveBlocker`
- **Lid override:** `powercfg` CLI via `execSync`
- **Tray:** Electron built-in `Tray`
- **Hotkey:** Electron built-in `globalShortcut`
- **Autostart:** Electron built-in `app.setLoginItemSettings()`
- **Packaging:** electron-builder (NSIS installer)

---

## File Structure

```
iris/
  package.json          — deps, scripts, electron-builder config
  tsconfig.json         — TypeScript compiler config
  LICENSE
  src/
    main.ts             — entry point; tray, hotkey, power blocker, mode transitions
    settings.ts         — electron-store wrapper; typed AppSettings interface
    powerLid.ts         — powercfg calls to override/restore lid-close action
    preload.ts          — context bridge exposing napBridge to the renderer
    settings.html       — Settings window UI (hotkey + reminder interval)
  assets/
    icon-normal.png     — tray icon, Normal mode
    icon-active.png     — tray icon, Sleepless mode
    icon.ico            — installer/app icon (generated via `bun run gen:ico`)
  scripts/
    gen-ico.js          — converts icon-normal.png → icon.ico using png-to-ico
  dist/                 — compiled output (git-ignored)
  release/              — packaged installer output (git-ignored)
```

---

## Settings Persistence

Stored at `%APPDATA%\iris\config.json` via `electron-store`.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `sleeplessMode` | boolean | `false` | Last active mode; restored on startup |
| `hotkey` | string \| null | `null` | Registered global hotkey string |
| `reminderInterval` | number \| null | `30` | Reminder interval in minutes; `null` = disabled |

---

## Out of Scope

- No support for macOS or Linux.
- No scheduling (e.g. "stay awake until 3am") — manual toggle only.
- No network or remote control.
