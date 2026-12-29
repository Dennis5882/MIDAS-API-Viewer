// Copies the manual data from a MIDAS-API checkout into src/data/ (the Civil Designer manual,
// when the checkout has it, into src/data/civil-designer/) and the
// browser builds of marked and DOMPurify into src/vendor/.
//
// Source repo path: $MIDAS_API_REPO, or ../MIDAS-API next to this project.
// Everything written here is generated and gitignored; edit MIDAS-API instead.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(process.env.MIDAS_API_REPO || join(root, "..", "MIDAS-API"));
const site = join(repo, "docs", "index", "site.json");
const manual = join(repo, "docs", "manual");

if (!existsSync(site) || !existsSync(manual)) {
  console.error(`MIDAS-API data not found at ${repo}.`);
  console.error("Clone https://github.com/Dennis5882/MIDAS-API next to this project or set MIDAS_API_REPO.");
  process.exit(1);
}

const data = join(root, "src", "data");
rmSync(data, { recursive: true, force: true });
mkdirSync(join(data, "manual"), { recursive: true });

cpSync(site, join(data, "site.json"));
// Top-level files only: the canonical chapters plus INDEX.md and GLOSSARY.md, which chapters
// link to. The translated copies in docs/manual/<lang>/ are not read (readdirSync does not recurse).
const files = readdirSync(manual, { withFileTypes: true })
  .filter((d) => d.isFile() && d.name.endsWith(".md"))
  .map((d) => d.name);
for (const f of files) cpSync(join(manual, f), join(data, "manual", f));

// Translated chapter bodies: docs/manual/<lang>/<file> for every file site.json lists under
// "translations". translation_memory.json and anything unlisted stay out of the app.
const translations = JSON.parse(readFileSync(site, "utf8")).translations || {};
const translated = {};
for (const [lang, list] of Object.entries(translations)) {
  if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(lang)) continue;
  const have = list.filter((f) => /^[^/\\]+\.md$/.test(f) && existsSync(join(manual, lang, f)));
  if (!have.length) continue;
  mkdirSync(join(data, "manual", lang), { recursive: true });
  for (const f of have) cpSync(join(manual, lang, f), join(data, "manual", lang, f));
  translated[lang] = have;
}

// Civil Designer manual: docs/civil-designer/ (site.json, chapters, images). An older checkout
// does not have it; the app then offers the NX manual only.
const designer = join(repo, "docs", "civil-designer");
let civilDesigner = null;
if (existsSync(join(designer, "site.json"))) {
  const to = join(data, "civil-designer");
  const names = (dir, re) => existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile() && re.test(d.name)).map((d) => d.name).sort()
    : [];
  civilDesigner = { files: names(designer, /\.md$/), images: names(join(designer, "images"), /\.(png|jpe?g|gif|webp)$/i) };
  mkdirSync(join(to, "images"), { recursive: true });
  cpSync(join(designer, "site.json"), join(to, "site.json"));
  for (const f of civilDesigner.files) cpSync(join(designer, f), join(to, f));
  for (const f of civilDesigner.images) cpSync(join(designer, "images", f), join(to, "images", f));
}

const git = (...args) => {
  try {
    return execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
  } catch {
    return null;
  }
};
const source = {
  repo: "Dennis5882/MIDAS-API",
  commit: git("rev-parse", "HEAD"),
  date: git("log", "-1", "--format=%cs"),
  dirty: Boolean(git("status", "--porcelain", "--", "docs/manual", "docs/index/site.json", "docs/civil-designer")),
  files,
  translated,
  civilDesigner,
};
writeFileSync(join(data, "source.json"), JSON.stringify(source, null, 2) + "\n");

// Viewer version and release date shown in the header. The date is the commit date of the
// viewer checkout being built, so a tag build shows the date of its release commit.
let releaseDate = null;
try {
  releaseDate = execFileSync("git", ["-C", root, "log", "-1", "--format=%cs"], { encoding: "utf8" }).trim() || null;
} catch { /* not a git checkout */ }
// Release notes (docs/release_notes/vX.Y.Z.md) are shown in the app when the version is clicked.
const notesSrc = join(root, "docs", "release_notes");
const notes = existsSync(notesSrc)
  ? readdirSync(notesSrc).filter((f) => /^v\d+\.\d+\.\d+\.md$/.test(f)).map((f) => f.slice(0, -3))
      .sort((a, b) => {
        const [x, y] = [a, b].map((v) => v.slice(1).split(".").map(Number));
        return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
      })
  : [];
mkdirSync(join(data, "release_notes"), { recursive: true });
for (const v of notes) cpSync(join(notesSrc, `${v}.md`), join(data, "release_notes", `${v}.md`));
const app = { version: JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version, date: releaseDate, notes };
writeFileSync(join(data, "app.json"), JSON.stringify(app, null, 2) + "\n");

const vendor = join(root, "src", "vendor");
mkdirSync(vendor, { recursive: true });
const modules = join(root, "node_modules");
cpSync(join(modules, "marked", "lib", "marked.esm.js"), join(vendor, "marked.esm.js"));
cpSync(join(modules, "dompurify", "dist", "purify.es.mjs"), join(vendor, "purify.es.mjs"));

console.log(
  `Synced ${files.length} manual files` +
    Object.entries(translated).map(([l, f]) => `, ${l} ${f.length}`).join("") +
    ` and site.json` +
    (civilDesigner ? `, Civil Designer ${civilDesigner.files.length} files and ${civilDesigner.images.length} images` : ", no Civil Designer manual") +
    ` from ${repo}` +
    (source.commit ? ` @ ${source.commit.slice(0, 7)} (${source.date})${source.dirty ? " + uncommitted changes" : ""}` : ""),
);
