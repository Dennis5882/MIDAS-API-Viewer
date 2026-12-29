# AGENTS.md

Entry point for coding agents. The full rules are in [CLAUDE.md](CLAUDE.md) (Korean); keep this
summary in step when they change.

- Tauri 2 desktop viewer for the MIDAS-API manual. Web UI in `src/` (no bundler), shell in `src-tauri/`.
- Data comes from a MIDAS-API checkout via `npm run sync` into gitignored `src/data/`. Do not edit
  manual content here; do not modify the MIDAS-API or MIDAS-API-NX-SDK repositories.
- A second manual (midas Civil Designer, zh-CN only) comes from the optional `docs/civil-designer/`;
  keep the app working without it and never mix the two manuals (see `src/manuals.js`).
- `src/slug.js` must match MIDAS-API `build_index.py` anchors; `src/search.js` must match the
  MIDAS-API landing page scoring.
- Checks: `npm run sync && npm run check && npm test`. `npm run build` needs Rust + MSVC.
- Public repository: no internal information; keep the unofficial notice and official manual link.
- Version lives in `package.json` (and `src-tauri/Cargo.toml`); user-visible pushes need a version bump
  and ko/en/zh-TW/zh-CN release notes in `docs/release_notes/`.
- Commit or push only when the user asks.
