# Changelog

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
