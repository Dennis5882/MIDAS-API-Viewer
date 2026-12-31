# Changelog

## 0.5.2 (2026-12-31)

Release notes: [docs/release_notes/v0.5.2.md](docs/release_notes/v0.5.2.md)

- Manual data: midas Civil Designer corrections confirmed with the provider (delete warnings for
  /DB/SPAN and /DB/MEMB, /POST/TABLE, /DB/MODULE, /DB/DCOD, /DB/LCOM). No app code changes.

## 0.5.1 (2026-12-30)

Release notes: [docs/release_notes/v0.5.1.md](docs/release_notes/v0.5.1.md)

- NX start page: Base URL lists the international and the China servers (Gen NX, Civil NX each);
  China comes first when the interface is in Simplified Chinese.
- First installer release since 0.4.0, so its release notes include the 0.5.0 changes.

## 0.5.0 (2026-12-30)

Release notes: [docs/release_notes/v0.5.0.md](docs/release_notes/v0.5.0.md)

- Second manual, midas Civil Designer (Simplified Chinese), chosen from a menu in the header. Search,
  chapters, filters and Base URL belong to the current manual only (src/manuals.js).
- `npm run sync` copies docs/civil-designer/ into src/data/civil-designer/ when the MIDAS-API
  checkout has it; without it the app offers the NX manual only.
- The web version fetches the Civil Designer files once that manual is selected.

## 0.4.0 (2026-12-19)

Release notes: [docs/release_notes/v0.4.0.md](docs/release_notes/v0.4.0.md)

- Web version at /app/ on GitHub Pages, built by scripts/build-web.mjs from src/: web app manifest,
  service worker (cache first; the shell on install, chapters as read plus a background fetch of
  the interface language and the Korean originals). The update menu is removed outside Tauri.
- Below 760px the list and the document take turns (body[data-pane]); a back button and the
  browser history return to the list.
- Inline SVG icons where Segoe Fluent Icons is missing (not Windows).
- Download page: web version button and card, phone FAQ, scrollable menu on phones, screenshots
  open full size. The build workflow starts the Pages workflow after each release.

## 0.3.2 (2026-12-19)

Release notes: [docs/release_notes/v0.3.2.md](docs/release_notes/v0.3.2.md)

- Installer in 简体中文, 繁體中文, 한국어 and English. A language dialog opens first with the
  Windows display language preselected (简体中文 when it is none of these).
- About → Check for updates at startup (on by default). Off skips the launch check and notice;
  Check for updates still works.

## 0.3.1 (2026-12-19)

Release notes: [docs/release_notes/v0.3.1.md](docs/release_notes/v0.3.1.md)

- The installer installs for all users in Program Files (NSIS perMachine) instead of the user's
  AppData. Installing and updating ask for administrator approval.

## 0.3.0 (2026-12-18)

Release notes: [docs/release_notes/v0.3.0.md](docs/release_notes/v0.3.0.md)

- Chapter text in the interface language: en, zh-CN and zh-TW open docs/manual/<lang>/<file> from
  MIDAS-API when listed in site.json `translations`, else the Korean original. A note above each
  translated chapter links to the original (and back) at the same section.
- Switching the language while reading reopens the chapter at the same section.
- Links inside translated chapters resolve against their language folder; `../` links reach the
  original files.
- Update check on launch and from About → Check for updates (Tauri updater, latest.json on the
  newest release, signed installer). The installed app updates and restarts itself; the portable exe
  opens the release page. Skip this version is remembered.
- Release installer renamed to `midas-api-viewer_<ver>_x64-setup.exe`; releases also carry `latest.json`.
- Sync copies the translations (not translation_memory.json); check verifies every translation,
  endpoint anchor and manual link in every language.

## 0.2.2 (2026-12-18)

Release notes: [docs/release_notes/v0.2.2.md](docs/release_notes/v0.2.2.md)

- Manual data MIDAS-API 52172ed.
- Heading anchors use the language-neutral section id at the end of a heading (`<a id="…"></a>`),
  falling back to GitHub slugs; the tag is removed from rendered headings.
- Sync reads only top-level manual files, not the language folders.

## 0.2.1 (2026-12-18)

Release notes: [docs/release_notes/v0.2.1.md](docs/release_notes/v0.2.1.md)

- Launch splash (`MIDAS API VIEWER`, about one second, skippable); window background matches it.
- Resizable side list: drag the border, width remembered, double-click to reset.
- Menu bar is a dark band; Home is a house icon at the left.
- Start page as tiles: blue intro tile with a Start searching button, how-to tile, six API area tiles
  (icon, endpoint count, click to filter), MIDAS API basics tile.
- Segoe Fluent Icons in the menus; open-in-browser icon on external links.

## 0.2.0 (2026-12-18)

Release notes: [docs/release_notes/v0.2.0.md](docs/release_notes/v0.2.0.md)

- Windows 11-style menu bar (Home, View, Language, About) replaces the header buttons and the
  duplicate in-app title; tabs, language, version info, official manual and GitHub links are in the menus. Keyboard: Alt, arrows, Esc;
  shortcuts Alt+Home, Ctrl+K, Ctrl+1, Ctrl+2.
- First launch defaults to Chinese (Traditional for zh-TW/HK/MO Windows, Simplified otherwise).
- Window title is now `MIDAS API Manual Viewer`.
- Header shows the viewer version and release date; clicking it (or About → Release notes) shows all
  release notes in the interface language. The manual data commit moves to the tooltip.

## 0.1.1 (2026-12-18)

Release notes: [docs/release_notes/v0.1.1.md](docs/release_notes/v0.1.1.md)

- Flatter Windows-tool styling: plain result list, endpoint details as labelled rows, no pills or boxed keys.
- Home button in the header.
- Taller bottom notice bar.

## 0.1.0 (2026-12-18)

Release notes: [docs/release_notes/v0.1.0.md](docs/release_notes/v0.1.0.md)

- Start page: MIDAS API basics, how to use the viewer, endpoint counts per API area (click to filter);
  the title returns to it.
- Offline endpoint search (URI, key, title, variant values) with area filters and legacy toggle.
- Chapter list grouped by API area; chapters render offline with tables and code.
- Endpoint detail with official article links (opened in the browser) and in-app links to the
  documenting chapter section.
- Interface in Korean, English, Traditional Chinese and Simplified Chinese; the first launch follows the
  Windows language and the chosen language is remembered.
- About dialog: version, author, source and data repositories, official manual link.
- Data synced from Dennis5882/MIDAS-API at build time; the source commit is shown in the title bar.
