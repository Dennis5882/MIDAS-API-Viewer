// Copies the manual data from a MIDAS-API checkout into src/data/ and the
// browser builds of marked and DOMPurify into src/vendor/.
//
// Source repo path: $MIDAS_API_REPO, or ../MIDAS-API next to this project.
// Everything written here is generated and gitignored; edit MIDAS-API instead.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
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
const files = readdirSync(manual).filter((f) => f.endsWith(".md"));
for (const f of files) cpSync(join(manual, f), join(data, "manual", f));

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
  dirty: Boolean(git("status", "--porcelain", "--", "docs/manual", "docs/index/site.json")),
  files,
};
writeFileSync(join(data, "source.json"), JSON.stringify(source, null, 2) + "\n");

const vendor = join(root, "src", "vendor");
mkdirSync(vendor, { recursive: true });
const modules = join(root, "node_modules");
cpSync(join(modules, "marked", "lib", "marked.esm.js"), join(vendor, "marked.esm.js"));
cpSync(join(modules, "dompurify", "dist", "purify.es.mjs"), join(vendor, "purify.es.mjs"));

console.log(
  `Synced ${files.length} manual files and site.json from ${repo}` +
    (source.commit ? ` @ ${source.commit.slice(0, 7)} (${source.date})${source.dirty ? " + uncommitted changes" : ""}` : ""),
);
