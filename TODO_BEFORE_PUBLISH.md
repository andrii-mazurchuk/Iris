# Before Publishing to GitHub

## Must Fix (broken in production)

- [x] Fix `settings.html` load path — copied to `dist/` at build time; `main.ts` loads from `__dirname/settings.html`.
- [x] Fix tray icon paths — now uses `app.getAppPath()` which resolves correctly in dev and inside asar.
- [x] Set up packaging — `electron-builder` installed, `build` config in `package.json`, `bun run dist:win` produces NSIS installer.

## Missing Essentials

- [x] `.gitignore` — excludes `node_modules/`, `dist/`, `release/`, `bun.lock`, `*.lock`
- [x] `LICENSE` — MIT, 2026, Andrey Mazurchuk
- [x] `package.json` metadata — `author`, `repository`, `homepage`, `productName`, `appId` all set
- [x] Convert tray icons to `.ico` — `assets/icon.ico` generated via `bun run gen:ico` (placeholder from icon-normal.png; replace when real icon is designed)
- [x] Finalize app name — **Iris**
- [ ] Design eye icon — closed (normal mode) / open (sleepless mode), works at 16x16 tray size and 256x256 for installer

## README for GitHub

- [x] Restructure `README.md` for public audience — feature list, install instructions, badges, full usage/personalisation/how-it-works sections
- [ ] Add screenshot of tray icon in both states — placeholder comment in README
- [ ] Add screenshot of Settings window — placeholder comment in README

## Nice to Have

- [ ] GitHub Actions workflow — auto-build `.exe` on version tag push (`v*`)
- [ ] App icon at 256x256+ for installer/About screen
- [ ] Code sign the `.exe` (prevents "unknown publisher" warning on install — requires a certificate)
