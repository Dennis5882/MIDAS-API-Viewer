# MIDAS API Manual Viewer

An offline Windows desktop viewer for the **unofficial MIDAS NX Open API JSON manual**
maintained at [Dennis5882/MIDAS-API](https://github.com/Dennis5882/MIDAS-API)
([web version](https://dennis5882.github.io/MIDAS-API/)).

**Download and overview:** https://dennis5882.github.io/MIDAS-API-Viewer/ (source: `site/`).

**Web version** (phones, tablets, any browser; reads offline after the first visit): https://dennis5882.github.io/MIDAS-API-Viewer/app/ (built from `src/` by `scripts/build-web.mjs`).

- Search endpoints by URI, request key or article title (English), with area filters.
- Read every manual chapter offline, with tables and examples rendered.
- Second manual: midas Civil Designer (Simplified Chinese), chosen from the header menu.
- Official MIDAS articles and GitHub sources open in your browser.
- Interface in 한국어 / English / 繁體中文 / 简体中文. Search terms stay in English.
- Updates: the installed app checks GitHub Releases on launch and can update itself; the portable exe is told about new versions.
- Chapter text follows the interface language when MIDAS-API has a translation (English, 繁體中文, 简体中文); the Korean original is one click away and is authoritative.

> **Unofficial.** This tool is not made or endorsed by MIDASIT. The Gen NX · Civil NX content is
> compiled from the [official MIDAS API Online Manual](https://support.midasuser.com/hc/en-us/articles/33016922742937-MIDAS-API-Online-Manual),
> and the rights to all manual content remain with MIDASIT. Always check the official article for
> authoritative behaviour.

## How it works

The viewer has no data of its own. At build time `npm run sync` copies two things from a
MIDAS-API checkout into `src/data/` (gitignored):

| From MIDAS-API | Used for |
| --- | --- |
| `docs/index/site.json` | Endpoint search, chapter list |
| `docs/manual/*.md` | Chapter pages |
| `docs/civil-designer/` (optional) | Civil Designer manual: index, chapters, images |

The MIDAS-API commit is recorded in `src/data/source.json` and shown in the title bar.
Fix manual content in MIDAS-API, never here.

## Build

Requirements: Node.js 22+, Rust (stable, MSVC toolchain), Microsoft C++ Build Tools,
WebView2 (preinstalled on Windows 10/11). See the
[Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
git clone https://github.com/Dennis5882/MIDAS-API.git            # data source, next to this repo
git clone https://github.com/Dennis5882/MIDAS-API-Viewer.git
cd MIDAS-API-Viewer
npm ci
npm run sync     # copy manual data (or set MIDAS_API_REPO=<path>)
npm run check    # every endpoint link resolves to a chapter heading; links and images exist
npm test
npm run dev      # run the app
npm run build    # installer: src-tauri/target/release/bundle/nsis/
```

CI (`.github/workflows/build.yml`) runs the checks on Linux and builds the Windows
executable and installer as an artifact.

## Layout

```text
src/              web UI (plain HTML/CSS/ES modules, no bundler)
  app.js          UI, chapter rendering, link handling
  search.js       endpoint ranking (same scoring as the MIDAS-API landing page)
  slug.js         heading anchors (same rule as MIDAS-API build_index.py)
src-tauri/        Tauri 2 shell (window, opener plugin, bundle config)
scripts/          sync-data, check-data, tests
docs/PLAN.md      roadmap
```

## License

Viewer code: [MIT](LICENSE). The license does not cover the manual content.
