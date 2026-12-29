// Checks the synced data the app depends on (run `npm run sync` first), for each manual:
// - every chapter in site.json exists
// - every endpoint doc reference (file#anchor) resolves to a heading id the viewer generates,
//   in the canonical chapter and in every translated copy of it
// - every translation listed in site.json was synced
// - every link between manual files (canonical and translated) resolves to a file and heading
// - every image of the Civil Designer manual was synced
// The Civil Designer manual is checked only when the sync found it (source.json "civilDesigner").
// Exit 1 on any failure, so a MIDAS-API format change is caught before a build ships.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { anchorsOf } from "../src/slug.js";
import { resolveManualLink } from "../src/links.js";
import { MANUALS, availableManuals } from "../src/manuals.js";

const src = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "src");

const readJson = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null);

export function checkManual(id, source = {}, root = src) {
  const manual = MANUALS[id];
  const site = readJson(join(root, manual.base, "site.json"));
  const problems = [];
  if (!site) return { id, chapters: 0, endpoints: 0, refs: 0, links: 0, images: 0, translated: {}, problems: ["site.json missing"] };
  const dir = join(root, manual.md);
  const translated = id === "nx" ? source.translated || {} : {};
  const listed = id === "nx" ? source.files : source.civilDesigner?.files;
  const anchors = new Map();
  // lang "" is the canonical folder.
  const anchorsFor = (file, lang = "") => {
    const key = lang + "/" + file;
    if (!anchors.has(key)) {
      const path = join(dir, lang, file);
      anchors.set(key, existsSync(path) ? new Set(anchorsOf(readFileSync(path, "utf8"))) : null);
    }
    return anchors.get(key);
  };

  for (const c of site.chapters) if (!anchorsFor(c.file)) problems.push(`chapter file missing: ${c.file}`);
  for (const [lang, list] of Object.entries(site.translations || {})) {
    for (const f of list) if (!translated[lang]?.includes(f)) problems.push(`${lang}: translation not synced ${f}`);
  }

  let refs = 0;
  for (const ep of site.endpoints) {
    for (const a of ep.a) {
      for (const ref of a.d) {
        refs++;
        const [file, anchor] = ref.split("#");
        const set = anchorsFor(file);
        if (!set) problems.push(`${ep.e}: file missing ${file}`);
        else if (anchor && !set.has(anchor)) problems.push(`${ep.e}: anchor not found ${ref}`);
        for (const [lang, list] of Object.entries(translated)) {
          if (anchor && list.includes(file) && !anchorsFor(file, lang).has(anchor)) problems.push(`${ep.e}: ${lang} anchor not found ${ref}`);
        }
      }
    }
  }

  // Links and images inside manual files, resolved the way the viewer resolves them.
  let links = 0;
  let images = 0;
  const folders = [["", listed || readdirSync(dir).filter((f) => f.endsWith(".md"))], ...Object.entries(translated)];
  for (const [lang, list] of folders) {
    for (const file of list) {
      const md = readFileSync(join(dir, lang, file), "utf8");
      const where = (href) => `${lang || (id === "nx" ? "ko" : id)}/${file} -> ${href}`;
      for (const m of md.matchAll(/(!?)\[[^\]\n]*\]\(([^)\s]+)\)|\]\(([^)\s]+)\)/g)) {
        const image = m[1] === "!";
        const href = m[2] || m[3];
        if (image && id !== "nx") {
          if (/^[a-z][a-z0-9+.-]*:/i.test(href)) { problems.push(`image is not a local file: ${where(href)}`); continue; }
          images++;
          if (!existsSync(join(dir, lang, decodeURIComponent(href)))) problems.push(`missing image: ${where(href)}`);
          continue;
        }
        if (/^(https?:|mailto:)/i.test(href)) continue;
        const target = resolveManualLink(href, lang, file, manual.repoDir);
        if (!target || !target.file.endsWith(".md")) continue; // other repo files open on GitHub
        links++;
        const set = anchorsFor(target.file, target.lang);
        if (!set) problems.push(`link to missing file: ${where(href)}`);
        else if (target.anchor && !set.has(target.anchor)) problems.push(`link to missing heading: ${where(href)}`);
      }
    }
  }
  return { id, chapters: site.chapters.length, endpoints: site.endpoints.length, refs, links, images, translated, problems };
}

export function checkData(root = src) {
  const source = readJson(join(root, "data", "source.json")) || {};
  return availableManuals(source).map((id) => checkManual(id, source, root));
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  if (!existsSync(join(src, "data", "site.json"))) {
    console.error("src/data/site.json missing. Run `npm run sync` first.");
    process.exit(1);
  }
  let failed = false;
  for (const r of checkData()) {
    const extra = r.id === "nx"
      ? `translations [${Object.entries(r.translated).map(([l, f]) => `${l} ${f.length}`).join(", ") || "none"}]`
      : `images ${r.images}`;
    console.log(`${r.id}: chapters ${r.chapters}, ${extra}, endpoints ${r.endpoints}, doc refs ${r.refs}, manual links ${r.links}, problems ${r.problems.length}`);
    for (const p of r.problems.slice(0, 30)) console.log("  " + p);
    failed ||= r.problems.length > 0;
  }
  process.exit(failed ? 1 : 0);
}
