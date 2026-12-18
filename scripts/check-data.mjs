// Checks the synced data the app depends on (run `npm run sync` first):
// - every chapter in site.json exists in src/data/manual/
// - every endpoint doc reference (file#anchor) resolves to a heading id the viewer generates,
//   in the canonical chapter and in every translated copy of it
// - every translation listed in site.json was synced
// - every link between manual files (canonical and translated) resolves to a file and heading
// Exit 1 on any failure, so a MIDAS-API format change is caught before a build ships.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anchorsOf } from "../src/slug.js";
import { resolveManualLink } from "../src/links.js";

const data = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "src", "data");
if (!existsSync(join(data, "site.json"))) {
  console.error("src/data/site.json missing. Run `npm run sync` first.");
  process.exit(1);
}
const site = JSON.parse(readFileSync(join(data, "site.json"), "utf8"));
const source = existsSync(join(data, "source.json")) ? JSON.parse(readFileSync(join(data, "source.json"), "utf8")) : {};
const translated = source.translated || {};
const anchors = new Map();
// lang "" is the canonical folder.
const anchorsFor = (file, lang = "") => {
  const key = lang + "/" + file;
  if (!anchors.has(key)) {
    const path = join(data, "manual", lang, file);
    anchors.set(key, existsSync(path) ? new Set(anchorsOf(readFileSync(path, "utf8"))) : null);
  }
  return anchors.get(key);
};

const problems = [];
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

// Links inside manual files, resolved the way the viewer resolves them.
let links = 0;
const folders = [["", source.files || readdirSync(join(data, "manual")).filter((f) => f.endsWith(".md"))],
  ...Object.entries(translated)];
for (const [lang, list] of folders) {
  for (const file of list) {
    const md = readFileSync(join(data, "manual", lang, file), "utf8");
    for (const m of md.matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = m[1];
      if (/^(https?:|mailto:)/i.test(href)) continue;
      const target = resolveManualLink(href, lang, file);
      if (!target || !target.file.endsWith(".md")) continue; // other repo files open on GitHub
      links++;
      const set = anchorsFor(target.file, target.lang);
      const where = `${lang || "ko"}/${file} -> ${href}`;
      if (!set) problems.push(`link to missing file: ${where}`);
      else if (target.anchor && !set.has(target.anchor)) problems.push(`link to missing heading: ${where}`);
    }
  }
}

const langs = Object.entries(translated).map(([l, f]) => `${l} ${f.length}`).join(", ");
console.log(`chapters ${site.chapters.length}, translations [${langs || "none"}], endpoints ${site.endpoints.length}, doc refs ${refs}, manual links ${links}, problems ${problems.length}`);
for (const p of problems.slice(0, 30)) console.log("  " + p);
process.exit(problems.length ? 1 : 0);
